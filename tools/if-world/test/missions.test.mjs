import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { Drive, STEP } from '../src/physics.js'; import { Run, build } from '../src/mission.js'; import { ZONES, START, inZone, height, SOLIDS } from '../src/world.js';
import { load, record, pickVariant, unlocked, dueCount } from '../src/save.js'; import { Pilot } from './autopilot.mjs';
const pack = JSON.parse(readFileSync(new URL('../content/missions.json', import.meta.url))), schema = JSON.parse(readFileSync(new URL('../content/schema.json', import.meta.url)));

/* the parts of JSON Schema that schema.json uses */
function check(s, v, at, out) {
  if (s.$ref) return check(s.$ref.split('/').slice(1).reduce((o, k) => o[k], schema), v, at, out);
  const type = Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
  if (s.type && s.type !== type) return out.push(`${at}: ${type}, expected ${s.type}`);
  if ('const' in s && v !== s.const) out.push(`${at}: must be ${s.const}`);
  if (s.enum && !s.enum.includes(v)) out.push(`${at}: "${v}" is not allowed`);
  if (s.pattern && !new RegExp(s.pattern).test(v)) out.push(`${at}: bad format`);
  if (type === 'string' && v.length < (s.minLength || 0)) out.push(`${at}: too short`);
  if (type === 'array') { if (v.length < (s.minItems || 0)) out.push(`${at}: needs ${s.minItems}`); if (s.items) v.forEach((x, i) => check(s.items, x, `${at}[${i}]`, out)); }
  if (type === 'object') {
    for (const k of s.required || []) if (!(k in v)) out.push(`${at}: missing ${k}`);
    for (const k in v) { if (s.propertyNames) check(s.propertyNames, k, `${at}.${k}`, out); const p = s.properties?.[k] || (typeof s.additionalProperties === 'object' && s.additionalProperties); if (p) check(p, v[k], `${at}.${k}`, out); }
  }
}
test('mission pack matches the schema', () => { const out = []; check(schema, pack, 'pack', out); assert.deepEqual(out, []); });

test('every variant: places exist, texts are complete for each level, talk has one right answer', () => {
  for (const m of pack.missions) for (const va of m.variants) {
    const b = build(m, va.id), at = `${m.id}/${va.id}`;
    assert.ok(!/\{(?!got)\w+\}/.test(JSON.stringify(b)), at + ': unfilled {name}');
    for (const s of b.steps) {
      if (s.goal) { assert.ok(ZONES[s.goal], `${at}/${s.id}: ${s.goal}`); for (const z in s.wrong || {}) assert.ok(ZONES[z], `${at}/${s.id}: ${z}`); }
      for (const l of m.levels) assert.ok(s.say[l], `${at}/${s.id}: no ${l} text`);
      if (s.do === 'talk') { assert.equal(s.options.filter(o => o.ok).length, 1); assert.ok(s.options.length >= 3); }
      if (s.do === 'collect') assert.ok(b.items.filter(i => i.group === s.group && i.color === s.want.color).length >= s.count, at + ': not enough items');
      assert.ok(pack.characters[s.who]);
    }
    for (const n of b.npcs) for (const s of SOLIDS) assert.ok(!(Math.abs(n.at[0] - s.x) < s.w / 2 && Math.abs(n.at[1] - s.z) < s.d / 2), `${at}: ${n.who} stands inside ${s.id}`);
  }
});

function play(m, level, va) {
  const d = new Drive(); d.place(START.x, START.z, START.yaw); const ev = []; const run = new Run(m, level, va, (t, x) => ev.push([t, x])); const p = new Pilot(d); run.start(d.state());
  let step = null, count = -1, t = 0;
  while (!run.over && t < 400) {
    const s = run.step, car = d.state();
    if (s !== step || run.count !== count) {
      step = s; count = run.count;
      if (s.do !== 'talk') p.go(run.target(), s.do === 'stop', run.m.items.filter(i => i.group === s.group && !i.taken && i.color !== s.want?.color).map(i => ({ x: i.x, z: i.z, w: 5, d: 5 })));
    }
    if (s.do === 'talk') { d.input.throttle = 0; d.input.brake = Math.abs(car.speed) > 0.8 ? 1 : 0; run.choose(s.options.findIndex(o => o.ok), car); continue; }
    p.tick(); d.tick(); t += STEP; run.update(STEP, d.state()); d.events.length = 0;
  }
  return { run, ev, t };
}
for (const m of pack.missions) for (const va of m.variants) for (const level of m.levels.slice(0, 1)) test(`drive ${m.id} · ${va.id} · ${level} from start to finish`, () => {
  const { run, ev, t } = play(m, level, va.id), wrong = ev.filter(e => e[0] === 'wrong').map(e => e[1].step.id + ':' + e[1].why);
  assert.ok(run.over, `stopped at step "${run.step?.id}" after ${t.toFixed(0)} s, wrong: ${wrong}`);
  assert.deepEqual(wrong, [], 'a correct drive must not be marked wrong'); console.log(`   ${m.id}/${va.id}: ${t.toFixed(0)} s of driving, ${run.xp} XP`);
});

test('wrong turns, wrong objects and wrong stops give help and a retry, never a dead end', () => {
  const kid = pack.missions[0], ev = []; let r = new Run(kid, 'A1', 'red-left', (t, x) => ev.push([t, x])); const car = (x, z, speed = 5) => ({ x, z, yaw: 0, speed, grounded: 4 });
  r.start(car(-120, 0)); r.update(0.1, car(-90, 0)); assert.equal(r.step.id, 'box');
  r.update(0.1, car(-52, 0)); assert.equal(ev.at(-1)[0], 'wrong'); assert.match(ev.at(-1)[1].text, /blue.*red/); const n = ev.length; r.update(0.1, car(-52, 0)); assert.equal(ev.length, n, 'one mistake is reported once');
  r.update(0.1, car(-52, -4.6)); assert.equal(r.step.id, 'turn'); r.update(0.1, car(0, 17)); assert.equal(ev.at(-1)[0], 'wrong'); assert.ok(ev.at(-1)[1].reset);
  r.update(0.1, car(0, 0)); r.update(0.1, car(17, 0)); assert.ok(r.beacon, 'second mistake lights the target'); r.update(0.1, car(0, -17)); assert.equal(r.step.id, 'bags'); assert.equal(r.log.at(-1).first, false);
  const ad = pack.missions[2]; r = new Run(ad, 'B2', 'gate-4', (t, x) => ev.push([t, x])); r.start(car(-120, 0));
  r.update(0.1, car(36, -74, 8)); assert.notEqual(ev.at(-1)[0], 'wrong', 'driving past a gate is not a mistake'); for (let i = 0; i < 12; i++) r.update(0.1, car(36, -74, 0)); assert.match(ev.at(-1)[1].text, /original gate/);
  for (let i = 0; i < 12; i++) r.update(0.1, car(80, -74, 0)); assert.equal(r.step.id, 'ngozi'); assert.equal(r.choose(0), false); assert.equal(r.step.id, 'ngozi'); assert.equal(r.choose(1, car(80, -74, 0)), true); assert.equal(r.step.id, 'hotel');
});

test('progress: XP, paint unlocks and spaced recall choose the version that needs practice', () => {
  const store = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; } }, s = load(store), m = pack.missions[0], day = 864e5;
  const focus = v => build(m, v).steps.map(x => x.focus);
  const first = pickVariant(s, m, focus, 0); const log = first => focus('red-left').map(f => ({ focus: f, first }));
  assert.equal(first, 'red-left'); const news = record(s, { mission: m.id, variant: 'red-left', level: 'A1', xp: 190, stars: 0, steps: 5, first: 5, log: log(true) }, 0);
  assert.deepEqual(news.map(p => p.id), ['sunset']); assert.ok(unlocked(s).includes('sunset')); assert.notEqual(pickVariant(s, m, focus, 0), 'red-left'); assert.equal(dueCount(s, m.id, 0), 0); assert.equal(dueCount(s, m.id, 2 * day), 5);
  store.setItem('ifworld.v1', '{broken'); assert.equal(load(store).xp, 0);
});

test('vehicle: accelerates, brakes, jumps a ramp, climbs the hill and rights itself', () => {
  const d = new Drive(), go = (n, i) => { Object.assign(d.input, { throttle: 0, brake: 0, steer: 0 }, i); let y = 0, air = 0; for (let k = 0; k < n; k++) { d.tick(); y = Math.max(y, d.body.position.y); air = Math.max(air, d.air); } return { ...d.state(), top: y, air }; };
  d.place(-128, 0, Math.PI / 2); go(60, {}); let r = go(120, { throttle: 1 }); assert.ok(r.speed > 13, 'speed ' + r.speed); r = go(110, { brake: 1 }); assert.ok(r.speed < 1);
  d.place(-76, -58, 0); r = go(230, { throttle: 1 }); assert.ok(r.air > 0.4 && r.top > 2.5, 'air ' + r.air); r = go(60, {}); assert.ok(r.upright);
  d.place(12, 37, Math.PI / 2); r = go(200, { throttle: 0.9 }); assert.ok(r.top > 6.5, 'hill ' + r.top);
  d.place(-128, 0, 0); d.body.quaternion.setFromEuler(0, 0, Math.PI); r = go(240, {}); assert.ok(r.upright, 'rights itself');
  assert.equal(height(0, 0), 0); assert.ok(height(49, 37) > 6); assert.ok(inZone('cafe', -21, 11));
});
