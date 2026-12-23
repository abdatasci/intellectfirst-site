/* IF World · the mission engine. Pure logic: it is given the car's position and tells the game what happened.
   The 3D view, the map view and the automatic tests all use this same file. */
import { inZone, ZONES } from './world.js';

const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
/* Replace {name} everywhere (keys too). A string that is only "{name}" becomes the value itself, so numbers and lists survive. */
export function resolve(o, v) {
  if (typeof o === 'string') { const m = /^\{(\w+)\}$/.exec(o); if (m && m[1] in v) return v[m[1]]; const once = fill(o, v); return fill(once, v); }
  if (Array.isArray(o)) return o.map(x => resolve(x, v));
  if (o && typeof o === 'object') { const r = {}; for (const k in o) r[fill(k, v)] = resolve(o[k], v); return r; }
  return o;
}
export function build(mission, variantId) {
  const va = mission.variants.find(x => x.id === variantId) || mission.variants[0], m = resolve({ ...mission, variants: undefined }, va.vars);
  m.variant = va.id; m.vars = va.vars;
  m.steps = m.steps.filter(s => !s.when || Object.keys(s.when).every(k => va.vars[k] === s.when[k]));
  m.items = (m.items || []).map((it, i) => ({ id: i, group: it.group, kind: it.kind, color: it.color, x: it.at[0], z: it.at[1] * (it.flip || 1), taken: false }));
  return m;
}
export const cap = s => s.replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase());   // every sentence, also after a filled-in word

/* Every line one version of a mission can say: add(part, who, words). The recording list and the game's early loading both use it. */
export function spoken(run, add) {
  const m = run.m; add('brief', m.brief.who, run.text(m.brief)); add('finish', m.finish.who, run.text(m.finish));
  for (const s of m.steps) {
    add(s.id, s.who, run.text(s));
    if (s.do !== 'talk') add(s.id + '-well', s.who, s.well || 'Well done.');
    for (const z in s.wrong || {}) if (z !== s.goal) add(s.id + '-wrong', s.who, s.wrong[z]);
    if (s.wrongItem) for (const c of new Set(m.items.filter(i => i.group === s.group && i.color !== s.want.color).map(i => i.color))) add(s.id + '-wrong', s.who, s.wrongItem.replace('{got}', c));
    for (const o of s.options || []) { add(s.id + '-reply', s.who, o.reply); add(s.id + '-choice', 'player', o.t); }
  }
}

export class Run {
  /* on(type, data): 'step' | 'say' | 'well' | 'wrong' | 'take' | 'bump' | 'done' */
  constructor(mission, level, variantId, on) {
    this.m = build(mission, variantId); this.level = this.m.levels.includes(level) ? level : this.m.levels[0]; this.on = on || (() => {});
    this.i = -1; this.xp = 0; this.stars = 0; this.log = []; this.inside = new Set(); this.over = false; this.still = 0; this.elapsed = 0;
  }
  get step() { return this.m.steps[this.i]; }
  text(o) { return cap((o.say || o)[this.level] || Object.values(o.say || o)[0]); }
  start(car) { this.next(car); }
  next(car) {
    this.i++; this.wrongs = 0; this.hints = 0; this.count = 0; this.still = 0; this.revealed = false;
    if (this.i >= this.m.steps.length) { this.over = true; this.xp += 40; this.on('done', this.result()); return; }
    this.checkpoint = { x: car.x, z: car.z, yaw: car.yaw };
    const s = this.step;
    this.inside = new Set(Object.keys(s.wrong || {}).filter(z => ZONES[z] && inZone(z, car.x, car.z)));   // already standing there: not a mistake
    this.on('step', { step: s, n: this.i + 1, of: this.m.steps.length, text: this.text(s) });
  }
  finishStep(car, extra) {
    const s = this.step, first = this.wrongs === 0 && this.hints < 2;
    const gain = 20 + (first ? 10 : 0); this.xp += gain;
    this.log.push({ id: s.id, skill: s.skill, focus: s.focus, first, wrongs: this.wrongs, text: this.text(s), who: s.who });
    this.on('well', { step: s, first, gain, text: cap(extra || s.well || 'Well done.') });
    this.next(car);
  }
  mistake(text, why) { this.wrongs++; this.revealed = this.wrongs > 0; this.on('wrong', { step: this.step, text: cap(text), why, wrongs: this.wrongs, example: this.step.example, reset: !!this.step.reset, beacon: this.wrongs >= 2 }); }
  /* Help the player asked for: first the clue in words, then a light on the target. */
  hint() { this.hints++; this.revealed = true; return { clue: this.step.clue, example: this.step.example, beacon: this.hints >= 2 }; }
  get beacon() { return !this.over && (this.wrongs >= 2 || this.hints >= 2); }
  target() {
    const s = this.step; if (!s) return null;
    if (s.goal) return ZONES[s.goal].length > 1 && s.goal !== 'nextToPlane' ? ZONES[s.goal][ZONES[s.goal].length - 1] : ZONES[s.goal][s.goal === 'nextToPlane' ? 2 : 0];
    if (s.do === 'collect') { const it = this.m.items.find(o => o.group === s.group && !o.taken && o.color === s.want.color); return it ? { x: it.x, z: it.z, w: 3, d: 3 } : null; }
    return null;
  }
  update(dt, car) {
    if (this.over || this.i < 0) return;
    this.elapsed += dt;
    const s = this.step; if (s.do === 'talk') return;
    const slow = Math.abs(car.speed) < 1.3 && car.grounded >= 3; this.still = slow ? this.still + dt : 0;
    if (s.do === 'collect') {
      for (const it of this.m.items) {
        if (it.group !== s.group || it.taken) continue;
        const near = Math.hypot(it.x - car.x, it.z - car.z) < 2.1, key = 'item' + it.id;
        if (!near) { this.inside.delete(key); continue; }
        if (this.inside.has(key)) continue; this.inside.add(key);
        if (it.color === s.want.color) { it.taken = true; this.count++; this.on('take', { item: it, count: this.count, of: s.count }); if (this.count >= s.count) return this.finishStep(car); }
        else { this.on('bump', { item: it }); this.mistake(s.wrongItem.replace('{got}', it.color), it.color); }
      }
      return;
    }
    const at = inZone(s.goal, car.x, car.z);
    if (at && (s.do === 'pass' || this.still > 0.5)) return this.finishStep(car);
    if (at) return;
    for (const z in s.wrong || {}) {
      if (z === s.goal) continue;
      const here = inZone(z, car.x, car.z);
      if (!here) { this.inside.delete(z); continue; }
      if (this.inside.has(z) || (s.do === 'stop' && this.still < 0.7)) continue;
      this.inside.add(z); this.mistake(s.wrong[z], z); return;
    }
  }
  choose(k, car) {
    const s = this.step, o = s.options[k]; if (!o) return null;
    if (o.ok) { this.finishStep(car, o.reply); return true; }
    this.mistake(o.reply, 'choice'); return false;
  }
  star() { this.stars++; this.xp += 3; }
  result() { const f = this.log.filter(l => l.first).length; return { mission: this.m.id, variant: this.m.variant, level: this.level, xp: this.xp, stars: this.stars, steps: this.log.length, first: f, time: Math.round(this.elapsed), log: this.log }; }
}
