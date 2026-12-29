// Two or three devices of one learner save at the same moment. Every order in which their reads and writes can reach the storage is tried,
// one by one, so the result doesn't depend on luck. Then lost answers, a storage that is down, and the app's own way of sending again.
// The real school-api.mjs and the real @netlify/blobs package; the storage is in memory and checks versions as Netlify's does. Made-up learners.
//   node --import ./tests/qa/app-scores/real-blobs.mjs tests/qa/app-scores/together.mjs
import { readFileSync, writeFileSync, rmSync } from 'node:fs'; import { join } from 'node:path'; import vm from 'node:vm';
process.env.IFADMIN_SYNC_KEY = 'fx'.repeat(20);
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ siteID: 'fx', token: 'fx', edgeURL: 'https://store.invalid', uncachedEdgeURL: 'https://store.invalid' })).toString('base64');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } }, js = JSON.stringify, sort = v => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sort(v[k])])) : v, same = (a, b) => js(sort(a)) === js(sort(b));

// the storage
const D = new Map(); let version = 0, gate = null, trouble = null, checked = 0, blind = 0, refused = 0;
const keyOf = u => decodeURIComponent(new URL(u).pathname).split('/site:')[1], put = (k, v) => D.set(k, { v: js(v), tag: '"v' + ++version + '"' }), get = k => D.has(k) ? JSON.parse(D.get(k).v) : null;
globalThis.fetch = async (url, o = {}) => {
  if (!String(url).startsWith('https://store.invalid/')) throw new Error('no network in this test: ' + url);
  const k = keyOf(url), m = (o.method || 'GET').toUpperCase(), H = new Headers(o.headers), mine = /\/(ifx|act)$/.test(k); if (gate && mine) await gate(m + ' ' + k);
  const t = trouble && mine ? trouble(m, k) : ''; if (t === 'down') return new Response('', { status: 500 }); if (t === 'cut') throw new Error('connection');
  const cur = D.get(k);
  if (m === 'GET' || m === 'HEAD') return cur ? new Response(m === 'GET' ? cur.v : null, { status: 200, headers: { etag: cur.tag } }) : new Response('', { status: 404 });
  if (m !== 'PUT') return new Response(null, { status: 204 });
  const im = H.get('if-match'), inm = H.get('if-none-match'); if (mine) { if (im || inm) checked++; else blind++; }
  if (im && (!cur || cur.tag !== im) || inm && cur) { refused++; return new Response('', { status: 412 }); }
  const v = typeof o.body === 'string' ? o.body : await new Response(o.body).text(); D.set(k, { v, tag: '"v' + ++version + '"' });
  if (t === 'lost') throw new Error('connection'); return new Response('', { status: 200, headers: { etag: D.get(k).tag } });
};

const ROOT = new URL('../../../', import.meta.url).pathname, FN = join(ROOT, 'netlify/functions/'), src = readFileSync(FN + 'school-api.mjs', 'utf8'), LIVE = readFileSync(new URL('./live-save.txt', import.meta.url), 'utf8'), PART = /    const \{ saveProgress \}[^]*?fail\(503, 'busy'\); \}.*\n/, TMP = FN + '_live-save.tmp.mjs';
ok(PART.test(src), 'the save is where this test expects it'); writeFileSync(TMP, src.replace(PART, () => LIVE)); let api, live; try { api = (await import(FN + 'school-api.mjs')).default; live = (await import(TMP)).default; } finally { rmSync(TMP, { force: true }); }
const { addProgress } = await import(ROOT + 'netlify/lib/keepsave.mjs'), { addReport, summary } = await import(ROOT + 'netlify/lib/studyact.mjs');
globalThis.__USER = { id: 'fx-a', email: 'fx-a@example.invalid' }; put('ielts/u/fx-a/profile', { name: 'FX a', approved: true, role: 'student', track: 'if' }); for (const k of ['classes', 'students', 'teachers']) put('school/' + k, []);
const IFX = 'ielts/u/fx-a/ifx', ACT = 'ielts/u/fx-a/act', send = (a, path, method, b) => a(new Request('https://fx.invalid/api/school/app/' + path, { method, body: b && js(b) })), save = (b, a = api) => send(a, 'progress', 'PUT', b), report = b => send(api, 'activity', 'POST', b);
const V = 'ifge-b1/u1/1.1v', R = 'ifge-b1/u1/1.1r', G = 'ge-b1/u1/v', bare = x => { const { at, ...r } = x || {}; return r; };

/** Runs jobs so that only one read or write is under way at a time; `order` says who goes next, and the result says who else could have. */
async function run(jobs, order) {
  const wait = [], log = []; let open = jobs.length, wake = () => {}; const poke = () => wake();
  gate = () => new Promise(go => { wait.push({ job: current, go }); poke(); }); let current = 0;
  const { AsyncLocalStorage } = await import('node:async_hooks'), als = run.als ||= new AsyncLocalStorage(); gate = () => new Promise(go => { wait.push({ job: als.getStore(), go }); poke(); });
  const all = jobs.map((f, i) => als.run(i, async () => { try { return await f(); } finally { open--; poke(); } }));
  for (let step = 0; open;) {
    while (open && wait.length < open) await new Promise(r => { wake = r; }); if (!open) break;
    wait.sort((a, b) => a.job - b.job); const n = order[step] ?? 0; log.push([n, wait.length]); step++; wait.splice(n, 1)[0].go(); await new Promise(r => setImmediate(r));
  }
  gate = null; return { log, out: await Promise.all(all) };
}
/** Every order there is. */
async function every(start, jobs, check) {
  const rnd = Math.random; Math.random = () => 0; let order = [], n = 0;
  try { for (;;) { start(); const { log, out } = await run(jobs, order); n++; check(out, log.map(x => x[0]).join('')); let i = log.length - 1; while (i >= 0 && log[i][0] + 1 >= log[i][1]) i--; if (i < 0) return n; order = log.slice(0, i).map(x => x[0]); order.push(log[i][0] + 1); } } finally { Math.random = rnd; }
}

// 1. the fault, as it is live today
const old = { done: { [G]: { score: 90, at: 10 }, [V]: { score: 95, at: 50 } }, u1: { 'ge-a2': 1 }, xp: 120, streak: 4, last: '2026-12-28', goal: 'work', level: 'B1', at: 60 };
const a = { done: { [V]: { score: 60, at: 40 }, [R]: { score: 71, at: 100 } }, u1: { 'ge-b1': 1 }, xp: 150, streak: 5, last: '2026-12-29', goal: 'work', level: 'B1' }, b = { done: { 'ge-b1/u1/g': { score: 82, at: 101 } }, u1: { 'ge-b2': 1 }, xp: 131, streak: 1, last: '2026-12-29', goal: 'work', level: 'B1' };
const want = { done: { ...old.done, ...{ [R]: a.done[R] }, ...b.done }, u1: { 'ge-a2': 1, 'ge-b1': 1, 'ge-b2': 1 }, xp: 150, streak: 5, last: '2026-12-29', goal: 'work', level: 'B1' };
let lost = 0; const liveN = await every(() => put(IFX, old), [() => save({ ...a, done: { 'ge-b1/u1/r': a.done[R] } }, live), () => save(b, live)], () => { const d = get(IFX).done; if (!d['ge-b1/u1/r'] || !d['ge-b1/u1/g']) lost++; });
ok(lost > 0, 'the live version loses a save in some orders'); console.log(`live version, two devices: a save is missing in ${lost} of ${liveN} orders`);

// 2. the repair: two devices, a learner with scores and a new learner; three devices; the same device twice
blind = 0; const good = w => (out, o) => ok(out.every(r => r.status === 200) && same(bare(get(IFX)), w), `order ${o}: ${js(get(IFX))}`);
const n2 = await every(() => put(IFX, old), [() => save(a), () => save(b)], good(want));
const fresh = { done: { ...a.done, ...b.done }, u1: { 'ge-b1': 1, 'ge-b2': 1 }, xp: 150, streak: 5, last: '2026-12-29', goal: 'work', level: 'B1' }, n0 = await every(() => D.delete(IFX), [() => save(a), () => save(b)], good(fresh));
const nr = await every(() => put(IFX, old), [() => save(a), () => save(a)], good(bare(addProgress(old, a)))), c = { done: { [R]: { score: 99, at: 90 }, 'ge-b1/u2/v': { score: 10, at: 7 } }, xp: 5 };
const n3 = await every(() => put(IFX, old), [() => save(a), () => save(b), () => save(c)], good({ ...want, done: { ...want.done, 'ge-b1/u2/v': { score: 10, at: 7 } } }));
ok(blind === 0 && checked > 0 && refused > 0, 'nothing is ever written without checking the version'); console.log(`repaired version, every order: two devices ${n2}, a new learner ${n0}, the same message twice ${nr}, three devices ${n3}; ${refused} late writes were worked out again`);
{ put(IFX, old); const many = Array.from({ length: 12 }, (_, i) => ({ done: { [`ge-b1/u3/l${i}`]: { score: i, at: 200 + i } } })); let left = many, rounds = 0; while (left.length && rounds < 6) { const r = await Promise.all(left.map(x => save(x))); left = left.filter((_, i) => r[i].status === 503); rounds++; } const d = get(IFX).done; ok(!left.length && many.every((_, i) => d[`ge-b1/u3/l${i}`].score === i) && d[G].score === 90, '12 devices at once: all scores are there'); }

// 3. adding is the same in any order, any grouping and any number of times
{ let s = 7; const r = n => (s = (s * 1103515245 + 12345) % 2147483648) % n, one = () => ({ done: Object.fromEntries(Array.from({ length: r(5) }, () => [`ge-b1/u${r(2)}/${'vgr'[r(3)]}`, { score: r(101), at: 1 + r(4) }])), u1: r(2) ? { ['c' + r(3)]: 1 } : {}, xp: r(200), streak: r(5), last: '2026-12-2' + (5 + r(4)) }), N = Date.parse('2026-12-29T00:00:00Z'), add = (...x) => x.reduce((o, p) => addProgress(o, p, N), null); let bad = 0;
  for (let i = 0; i < 3000; i++) { const [x, y, z] = [one(), one(), one()], w = add(x, y, z); if (![add(z, y, x), add(y, x, z), add(x, y, z, x, y), add(x, x, z, y, z)].every(q => same(q, w))) bad++; const kept = add(w, one()); if (Object.keys(w.done).some(k => !kept.done[k] || kept.done[k].at < w.done[k].at) || kept.xp < w.xp) bad++; } ok(!bad, `3000 made-up mixes: ${bad} differ`); }
ok(addProgress({ streak: 3, last: '2026-12-28' }, { streak: 9, last: '2999-01-01' }).streak === 3, 'a device with a wrong clock does not freeze the streak');

// 4. trouble on the way: a write that arrived without an answer, a write that never arrived, a read that failed
for (const [name, kind, m] of [['the answer to the write got lost', 'lost', 'PUT'], ['the write was refused by a server error', 'down', 'PUT'], ['the write was cut off', 'cut', 'PUT'], ['the read failed', 'cut', 'GET']]) for (const times of [1, 3, 9]) { put(IFX, old); let left = times; trouble = x => x === m && left-- > 0 ? kind : ''; const r = await save(a); trouble = null; ok(r.status === 200 && same(bare(get(IFX)), bare(addProgress(old, a))), `${name}, ${times} times: ${r.status}`); }
{ put(IFX, old); trouble = m => m === 'PUT' ? 'down' : ''; const r = await save(a); trouble = null; ok(r.status === 503 && same(get(IFX), old), 'storage down: the app is told, and the account is as it was'); ok((await save(a)).status === 200 && same(bare(get(IFX)), bare(addProgress(old, a))), 'and the next try saves everything'); }
{ const before = js(get(IFX)); for (const x of ['{no', ' '.repeat(300001)]) ok([400, 413].includes((await api(new Request('https://fx.invalid/api/school/app/progress', { method: 'PUT', body: x }))).status) && js(get(IFX)) === before, 'a broken message changes nothing'); for (const x of [{}, { done: null }, [], 5, 'text']) ok((await save(x)).status === 200 && same(get(IFX).done, JSON.parse(before).done), 'an empty message takes nothing away: ' + js(x)); }

// 5. study minutes and finished items: added once each, from both devices, also when a report is sent again
const x1 = { id: 'device-one-1', secs: 60, ev: [{ k: 'vocab', id: V, t: 'One', s: 71 }] }, x2 = { id: 'device-two-1', secs: 45, ev: [{ k: 'grammar', id: G, t: 'Two', s: 82 }] }, day = () => Object.values(get(ACT)?.days || {})[0] || { s: 0, n: 0, ev: [] };
const na = await every(() => D.delete(ACT), [() => report(x1), () => report(x2)], (out, o) => { const d = day(); ok(out.every(r => r.status === 200) && d.s === 105 && d.n === 2 && d.ev.length === 2, `activity, order ${o}: ${js(d)}`); });
const nb = await every(() => D.delete(ACT), [() => report(x1), () => report(x1)], (out, o) => ok(day().s === 60 && day().n === 1, `the same report twice, order ${o}: ${js(day())}`));
for (const kind of ['lost', 'down', 'cut']) { D.delete(ACT); let left = 1; trouble = m => m === 'PUT' && left-- > 0 ? kind : ''; await report(x1); trouble = null; ok(day().s === 60 && day().n === 1, `activity, ${kind}: ${js(day())}`); }
D.delete(ACT); await report({ secs: 30 }); await report({ secs: 30 }); ok(day().s === 60, 'an app that is still open in the older version, without report ids, counts as before'); const oldDoc = { days: { '2026-12-01': { s: 600, h: { 9: 600 }, n: 3, ev: [] } }, at: 1 }; put(ACT, oldDoc); await report(x2); ok(same(get(ACT).days['2026-12-01'], oldDoc.days['2026-12-01']) && (await summary('fx-a')).month.mins >= 1, 'earlier days stay as they were'); ok(addReport(get(ACT), { secs: 45, evs: [], id: 'device-two-1', t: Date.now() }) === null, 'a report that is there is not written again');
console.log(`study activity, every order: two devices ${na}, the same report twice ${nb}`);

// 6. the way back: the live version reads and goes on with what the repaired one saved
put(IFX, old); await save(a); await save({ done: { 'ge-b1/u4/v': { score: 50, at: 400 } }, xp: 1 }, live); { const d = get(IFX); ok(Object.keys(d.done).length === 4 && d.done[V].score === 95 && d.done[R].score === 71 && d.xp === 150, 'going back to the live version loses no saved score'); }

// 7. the app itself (its own code from app/ifx.js, with a clock in the test's hand)
{ const app = readFileSync(join(ROOT, 'app/ifx.js'), 'utf8'), cut = (x, y) => { const i = app.indexOf(x), j = app.indexOf(y, i); if (i < 0 || j < 0) throw new Error('not found: ' + x); return app.slice(i, j); };
  const code = cut('  var pushN = 0;', '  /** Courses whose Unit 1') + cut('  function actSend() {', '  function actPlayEnd()'), mk = answers => { const timers = [], sent = [], on = {}; const c = vm.createContext({ ME: { profile: {} }, S: { done: { [G]: { score: 1, at: 1 } } }, ACT: { secs: 30, ev: [{ k: 'vocab' }], busy: false }, synced: true, pushT: 0, location: { hash: '#/x' }, window: { addEventListener: (n, f) => { on[n] = f; } }, hdrs: h => h, unit1Done: () => ({}), loadGate() { c.gate = (c.gate || 0) + 1; }, syncProgress: async () => { c.asked = (c.asked || 0) + 1; if (c.asked > 1) c.synced = true; }, showMe() {}, setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length; }, clearTimeout: n => { if (timers[n - 1]) timers[n - 1].f = null; }, fetch: async (u, o) => { sent.push([u.split('/').pop(), JSON.parse(o.body)]); const s = answers.length ? answers.shift() : 200; if (!s) throw new Error('offline'); return { ok: s < 400, status: s }; } }); vm.runInContext(code, c);
    const tick = async () => { const t = timers.filter(x => x.f).pop(); if (!t) return null; const f = t.f; t.f = null; await f(); await new Promise(r => setTimeout(r, 5)); return t.ms; }; return { c, timers, sent, on, tick, go: s => vm.runInContext(s, c) }; };
  let m = mk([0, 503, 200]); m.go('pushSoon()'); const ms = [await m.tick(), await m.tick(), await m.tick(), await m.tick()]; ok(ms[0] === 1500 && ms[1] >= 5000 && ms[1] <= 6000 && ms[2] >= 10000 && ms[2] <= 11000 && ms[3] === null && m.sent.length === 3 && same(m.sent[0], m.sent[2]) && m.c.gate === 1, 'offline, busy, then saved: the same progress goes three times, and then no more: ' + js(ms));
  m = mk([400]); m.go('pushSoon()'); await m.tick(); ok(await m.tick() === null, 'a message the server will never take is not sent again and again');
  m = mk(Array(40).fill(0)); m.go('pushSoon()'); let k = 0; while (await m.tick() !== null && k < 40) k++; ok(k === 9, 'without a connection it stops after a while: ' + k); m.c.fetch = async () => ({ ok: true, status: 200 }); m.on.online(); await m.tick(); ok(m.c.pushN === 0 && m.c.gate === 1, 'and starts again when the connection is back');
  m = mk([200]); m.c.synced = false; m.go('pushSoon()'); await m.tick(); ok(!m.sent.length, 'before the account has been read nothing is written'); await m.tick(); ok(m.sent.length === 1, 'and it is read again, then saved');
  m = mk([0, 200, 200]); m.go('actSend()'); await new Promise(r => setTimeout(r, 5)); m.c.ACT.secs += 15; m.go('actSend()'); await new Promise(r => setTimeout(r, 15)); const s = m.sent.map(x => x[1]); ok(s.length === 3 && s[0].id && same(s[0], s[1]) && s[2].id !== s[0].id && s[2].secs === 15 && !m.c.ACT.wait, 'a study report without an answer goes again with the same id, new minutes in a new one: ' + js(s)); }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
