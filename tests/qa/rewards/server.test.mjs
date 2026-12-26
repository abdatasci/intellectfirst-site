// The reward wallet on the real server code, with storage in memory and made-up people.
// Run: node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/server.test.mjs
// The money settings below are invented for the test. REWARDS_TRY_TERMS='{…}' runs the same checks with other settings.
import { stats, delay } from '@netlify/blobs';
import api from '../../../netlify/functions/rewards-api.mjs';
import * as L from '../../../netlify/lib/rewards/ledger.mjs';
import * as R from '../../../netlify/lib/rewards/redeem.mjs';
import { clock, dayOf, get, change } from '../../../netlify/lib/rewards/store.mjs';
import { RULES, readTerms, studentLimit, schoolEvents } from '../../../netlify/lib/rewards/rules.mjs';

const TERMS = process.env.REWARDS_TRY_TERMS || JSON.stringify({ enabled: true, version: 'fx-terms', tengePerPoint: 3, minPoints: 7, studentMonthMax: 90, feeBasisPoints: 100, academyMonthMax: 150 }), T = readTerms(TERMS);
const money = on => { if (on) process.env.REWARDS_TEST_TERMS = TERMS; else delete process.env.REWARDS_TEST_TERMS; };
let pass = 0, fail = 0, off = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } }, group = t => console.log('·', t);
const real = Date.now; clock.now = () => real() + off; const quiet = console.error; console.error = () => {};
const M = globalThis.__RB, db = () => M['deploy:rewards'];
let wn = 0; const world = () => 'w' + String(++wn).padStart(6, '0');
async function call(tok, path, body, { ctx = 'dev', method = body ? 'POST' : 'GET', type = 'application/json', raw } = {}) {
  const r = await api(new Request('https://fx.invalid/api/rewards/' + path, { method, headers: { ...(tok ? { 'x-if-demo': tok } : {}), ...(method === 'POST' ? { 'content-type': type } : {}) }, body: method === 'POST' ? raw ?? JSON.stringify(body || {}) : undefined }), { deploy: { context: ctx } });
  return { s: r.status, j: await r.json() };
}
async function cast() { const w = world(), o = { w }; for (const k of ['maya', 'leo', 'teacher', 'manager', 'director']) o[k] = (await call(null, 'demo/enter', { world: w, who: k })).j.token; o.uid = k => `demo-${w}-${k}`; return o; }
/** Give a wallet points through the normal award rules, spread over old days. */
async function fund(uid, pts) { const was = delay.ms; delay.ms = 0; let left = pts, d = 60; while (left > 0) { for (let i = 0; i < 3 && left > 0; i++) { const n = Math.min(10, left), r = await L.award(uid, { id: `lesson:fund:${d}:${i}`, kind: 'lesson', day: dayOf(clock.now() - d * 864e5), points: n }, 'test'); left -= r.entry.pts; } d++; } delay.ms = was; }
const all = (n, f) => Promise.all(Array.from({ length: n }, (_, i) => f(i))), month = () => dayOf().slice(0, 7);

group('the live site and strangers get nothing');
for (const ctx of ['production', null, 'something-new']) for (const p of ['home', 'demo/enter', 'decide']) ok((await call(null, p, { world: 'abcdef', who: 'maya' }, { ctx })).s === 404, `${ctx} ${p} is off`);
ok(!db(), 'nothing was even opened on the live site');
const A = await cast();
for (const t of [null, 'x', A.maya.slice(0, -2) + 'xx', A.maya.replace('.maya.', '.director.')]) ok((await call(t, 'home')).s === 401, 'a missing or forged sign-in is refused');
off = 13 * 3600e3; ok((await call(A.maya, 'home')).s === 401, 'an old sign-in runs out'); off = 0;

group('each role opens only its own routes');
const MAY = { home: 'student', sync: 'student', 'practice/start': 'student', 'practice/finish': 'student', request: 'student', cancel: 'student', marks: 'teacher', mark: 'teacher', queue: 'manager director', wallet: 'manager director', check: 'manager', decide: 'director', reconcile: 'director' };
for (const [p, who] of Object.entries(MAY)) for (const k of ['maya', 'teacher', 'manager', 'director']) if (!who.includes(k === 'maya' ? 'student' : k)) for (const body of [null, {}]) ok((await call(A[k], p, body)).s === 403, `${k} cannot use ${p}`);
ok((await call(A.maya, 'sync')).s === 405 && (await call(A.maya, 'nope')).s === 404 && (await call(A.maya, '__proto__')).s === 404, 'wrong method and unknown paths');
ok((await call(A.maya, 'sync', null, { method: 'POST', raw: '{bad' })).s === 400 && (await call(A.maya, 'sync', {}, { type: 'text/plain' })).s === 415 && (await call(A.maya, 'sync', { x: 'a'.repeat(5000) })).s === 413, 'broken, foreign and oversized requests');

group('money settings are off unless complete');
money(false);
for (const x of ['', 'x', '{}', '{"enabled":"true"}', TERMS.replace('true', '1'), ...['version', 'tengePerPoint', 'minPoints', 'studentMonthMax', 'feeBasisPoints', 'academyMonthMax'].map(k => { const o = JSON.parse(TERMS); delete o[k]; return JSON.stringify(o); }), JSON.stringify({ ...JSON.parse(TERMS), tengePerPoint: 1.5 }), JSON.stringify({ ...JSON.parse(TERMS), feeBasisPoints: 10001 })]) ok(!readTerms(x).enabled, 'off: ' + x.slice(0, 60));
{ const h = (await call(A.maya, 'home')).j; ok(h.practiceOnly === true && !('wallet' in h) && !/tenge|limit|request/i.test(JSON.stringify(h)), 'the student sees no wallet, value or request while it is off'); }
ok((await call(A.maya, 'request', { points: 50, month: month(), key: 'k-12345678' })).j.error === 'redemption-off', 'a request is refused while it is off');

group('verified events: paid once, whatever the browser says');
await call(A.maya, 'sync', { points: 1e6, events: [{ id: 'lesson:fake', points: 1e6 }], uid: A.uid('leo') });
let s = await L.load(A.uid('maya')); ok(s.pts === 40, 'two lessons, one checked homework, one test = 40, extra fields ignored: ' + s.pts); ok(!Object.keys(s.ev).some(k => /fake|fxh2/.test(k)), 'an automatic homework mark waits for the teacher');
ok((await L.load(A.uid('leo'))).n === 0, 'another student\'s wallet is untouched');
await all(12, () => call(A.maya, 'sync', {})); s = await L.load(A.uid('maya')); ok(s.pts === 40 && s.n === 4, '12 devices at once: still 4 entries');
{ const B = await cast(), was = stats.clash; await all(10, () => call(B.maya, 'sync', {})); const x = await L.audit(B.uid('maya')); ok(x.wallet.pts === 40 && x.entries.length === 4 && !x.bad.length, '10 devices on a new wallet: 4 entries, no gap'); ok(stats.clash > was, 'and they really collided'); }
{ const d = dayOf(), old = dayOf(clock.now() - 60 * 864e5), next = dayOf(clock.now() + 864e5), ev = schoolEvents('a', { attendance: { g: { a: { [old]: 'P', [next]: 'P', [d]: 'UA', bad: 'P' } } }, tests: [{ code: 'T', sid: 'a', at: d + 'T09', pct: 20, set: true }, { code: 'T', sid: 'a', at: d + 'T10', pct: 100, set: true }, { code: 'O', sid: 'a', at: d, pct: 100 }] }, d); ok(!ev.length, 'future, old and absent lessons, second attempts and self-made tests pay nothing'); }

group('corrections are new entries');
const y1 = dayOf(clock.now() - 864e5);
await call(A.teacher, 'mark', { what: 'lesson', sid: 'fx-maya', day: y1, mark: 'UA' }); await all(6, () => call(A.maya, 'sync', {}));
{ const x = await L.audit(A.uid('maya')); ok(x.wallet.pts === 30 && x.entries.length === 5 && x.entries[4].type === 'reverse' && x.entries[4].pts === -10 && !x.bad.length, 'the lesson points come back once'); }
for (const m of ['P', 'UA', 'P', 'UA', 'P']) { await call(A.teacher, 'mark', { what: 'lesson', sid: 'fx-maya', day: y1, mark: m }); await call(A.maya, 'sync', {}); } ok((await L.load(A.uid('maya'))).pts === 40, 'changing a mark back and forth never adds up');
await call(A.teacher, 'mark', { what: 'homework', sid: 'fx-maya', id: 'fxh1', mark: 'part' }); await call(A.maya, 'sync', {}); ok((await L.load(A.uid('maya'))).pts === 35, 'done → part: 10 becomes 5');
ok((await call(A.teacher, 'mark', { what: 'lesson', sid: 'someone', day: y1, mark: 'P' })).s === 400 && (await call(A.teacher, 'mark', { what: 'lesson', sid: 'fx-maya', day: '__proto__', mark: 'P' })).s === 400, 'odd marks are refused');

group('day and month limits');
{ const u = 'demo-cap-a', d = dayOf(); await all(12, i => L.award(u, { id: 'lesson:c:' + i, kind: 'lesson', day: d, points: 10 }, 't')); const x = await L.audit(u); ok(x.wallet.pts === RULES.dayMax && !x.bad.length, '12 at once on one day stop at the day limit'); await L.award(u, { id: 'lesson:c:0', kind: 'lesson', day: d, points: 10 }, 't'); ok((await L.load(u)).n === 12, 'events over the limit are closed, not saved for later'); }
{ const u = 'demo-cap-b'; for (let k = 0; k < 14; k++) for (let i = 0; i < 3; i++) await L.award(u, { id: `lesson:m:${k}:${i}`, kind: 'lesson', day: '2026-03-' + String(k + 1).padStart(2, '0'), points: 10 }, 't'); ok((await L.load(u)).pts === RULES.monthMax, 'the month limit holds'); }

group('practice: single-use tickets, marked by the server');
{ const B = await cast(), go = async () => (await call(B.maya, 'practice/start', { set: 'everyday' })).j, right = [0, 1, 2, 0, 1]; let t = await go(); ok(t.questions.length === 5 && !/answer|right/i.test(JSON.stringify(t)), 'the answers are not sent to the page');
  ok((await call(B.maya, 'practice/finish', { ticket: t.ticket, answers: right })).j.error === 'fast', 'too fast is refused'); off += 20e3;
  ok((await call(B.leo, 'practice/finish', { ticket: t.ticket, answers: right })).s === 404, 'someone else\'s ticket');
  const rs = await all(8, () => call(B.maya, 'practice/finish', { ticket: t.ticket, answers: right, pct: 100 })); ok(rs.filter(r => r.s === 200).length === 1 && rs.filter(r => r.j.error === 'used').length === 7, '8 sends of one ticket: one result'); ok((await L.load(B.uid('maya'))).pts === 3, 'paid once');
  t = await go(); off += 20e3; const again = (await call(B.maya, 'practice/finish', { ticket: t.ticket, answers: right })).j; ok(again.pct === 100 && !again.counted && (await L.load(B.uid('maya'))).pts === 3, 'the same set again that day pays nothing');
  t = (await call(B.maya, 'practice/start', { set: 'past' })).j; off += 20e3; ok((await call(B.maya, 'practice/finish', { ticket: t.ticket, answers: [2, 2, 2, 2, 2] })).j.counted === false, 'guessing pays nothing');
  t = await go(); off += 31 * 60e3; ok((await call(B.maya, 'practice/finish', { ticket: t.ticket, answers: right })).j.error === 'late', 'an old ticket is refused'); ok((await call(B.maya, 'practice/finish', { ticket: 'x'.repeat(24), answers: right })).s === 404 && (await call(B.maya, 'practice/start', { set: '__proto__' })).s === 400, 'invented tickets and sets');
  for (let i = 0; i < 12; i++) await go(); ok((await call(B.maya, 'practice/start', { set: 'past' })).s === 429, 'a daily limit on rounds'); off = 0; }

group('redemption (invented terms, switched on for this test only)');
money(true);
const fee = 30000, lim = studentLimit(T, fee), max = Math.floor(lim / T.tengePerPoint), small = T.minPoints;
ok(studentLimit(T, 100) === Math.floor(100 * T.feeBasisPoints / 10000) && studentLimit(T, 1e9) === T.studentMonthMax && studentLimit(T, 0) === 0, 'the limit is the lower of the two');
const C = await cast(); await call(C.maya, 'home'); await fund(C.uid('maya'), max + small); const start = max + small, ask = (tok, points, key, m = month()) => call(tok, 'request', { points, month: m, key, tenge: 1, uid: C.uid('leo') });
for (const [p, m, k, e] of [[0, , , 'amount'], [-5, , , 'amount'], [small - 1, , , 'amount'], [small + .5, , , 'amount'], ['50', , , 'amount'], [small, '2020-01', , 'month'], [small, , 'x', 'key'], [max + 1, , , 'student-limit']]) ok((await ask(C.maya, p, k ?? 'key-bad-' + p, m)).j.error === e, `refused: ${p} ${m || ''} ${e}`);
ok((await ask(C.leo, small, 'key-leo-001')).j.error === 'points', 'no points, no request');
{ const rs = await all(8, () => ask(C.maya, max, 'key-same-001')); ok(rs.every(r => r.s === 200 && r.j.id === rs[0].j.id), 'one request sent 8 times is one request'); const x = await L.load(C.uid('maya')); ok(x.held === max && x.pts === start - max, 'the points are on hold once'); ok(rs[0].j.tenge === max * T.tengePerPoint, 'the server sets the amount'); }
ok((await ask(C.maya, small, 'key-same-001')).j.error === 'key-used', 'the same key for another amount'); ok((await ask(C.maya, small, 'key-more-001')).j.error === 'student-limit', 'the month limit counts requests that are waiting');
const one = (await R.requests(C.w)).find(r => r.state === 'waiting');
ok((await call(C.leo, 'cancel', { id: one.id })).s === 404, 'a student cannot touch another\'s request'); ok((await call(C.director, 'decide', { id: one.id, approve: true })).j.error === 'state', 'no approval before the manager\'s check'); ok((await call(C.manager, 'decide', { id: one.id, approve: true })).s === 403, 'the manager cannot give the final approval'); ok((await call(C.director, 'decide', { id: one.id, approve: 'yes' })).s === 400, 'approve must be true or false');
await call(C.manager, 'check', { id: one.id });
if (one.tenge <= T.academyMonthMax) { const rs = await all(6, () => call(C.director, 'decide', { id: one.id, approve: true })); ok(rs.every(r => r.s === 200), '6 clicks on approve ' + JSON.stringify(rs.map(r => r.j.error))); const x = await L.load(C.uid('maya')); ok(x.spent === max && x.held === 0 && x.pts === start - max, 'spent once'); const r = await get(`r/${C.w}/${one.id}`); ok(r.result.simulated && r.result.billing === 'not changed', 'marked as simulated'); ok((await call(C.director, 'decide', { id: one.id, approve: false, why: 'too late' })).j.error === 'state', 'an approved request stays approved'); }
ok((await call(C.director, 'reconcile')).j.ok, 'the books balance');
{ await call(C.teacher, 'marks'); const D = await cast(); await call(D.maya, 'sync', {}); const f = Math.max(0, small - 40), p = Math.min(40 + f, max); await fund(D.uid('maya'), f); await ask(D.maya, p, 'key-neg-0001'); const r = (await R.requests(D.w))[0]; await call(D.manager, 'check', { id: r.id }); await call(D.director, 'decide', { id: r.id, approve: true }); await call(D.teacher, 'mark', { what: 'lesson', sid: 'fx-maya', day: y1, mark: 'UA' }); await call(D.teacher, 'mark', { what: 'homework', sid: 'fx-maya', id: 'fxh1', mark: 'not' }); await call(D.maya, 'sync', {}); const x = await L.load(D.uid('maya')); ok(x.pts === 20 + f - p, 'points taken back after they were used leave a minus, not a gift: ' + x.pts); ok((await call(D.director, 'reconcile')).j.ok, 'still balanced'); }

group('two devices, two different requests');
{ const D = await cast(); await call(D.maya, 'home'); const each = Math.max(small, Math.floor(max * .6)); await fund(D.uid('maya'), each + small - 1); const rs = await all(5, i => ask(D.maya, each, 'key-dev-000' + i)); ok(rs.filter(r => r.s === 200).length === 1, 'the same points cannot be promised twice'); const x = await L.load(D.uid('maya')); ok(x.pts === small - 1 && x.held === each, 'no minus'); ok((await call(D.director, 'reconcile')).j.ok, 'balanced'); }

group('refuse, cancel, and approve at the same moment');
for (let i = 0; i < 8; i++) { const D = await cast(); await call(D.maya, 'home'); await fund(D.uid('maya'), small); await ask(D.maya, small, 'key-race-001'); const r = (await R.requests(D.w))[0]; await call(D.manager, 'check', { id: r.id });
  await Promise.all([call(D.director, 'decide', { id: r.id, approve: true }), call(D.director, 'decide', { id: r.id, approve: false, why: 'changed my mind' }), call(D.maya, 'cancel', { id: r.id })]);
  const st = (await get(`r/${D.w}/${r.id}`)).state, x = await L.load(D.uid('maya')); ok(['approved', 'refused', 'cancelled'].includes(st) && x.held === 0 && x.pts === (st === 'approved' ? 0 : small), `race ${i}: ${st}, points ${x.pts}`); const a = (await call(D.director, 'reconcile')).j; ok(a.ok, 'balanced ' + a.problems); }
{ const D = await cast(); await call(D.maya, 'home'); await fund(D.uid('maya'), small); await ask(D.maya, small, 'key-off-0001'); const r = (await R.requests(D.w))[0]; await call(D.manager, 'check', { id: r.id }); const o = JSON.parse(TERMS);
  process.env.REWARDS_TEST_TERMS = JSON.stringify({ ...o, tengePerPoint: o.tengePerPoint + 1 }); ok((await call(D.director, 'decide', { id: r.id, approve: true })).j.error === 'terms-changed', 'other terms: ask again'); money(false); ok((await call(D.director, 'decide', { id: r.id, approve: true })).j.error === 'redemption-off', 'switched off: no approval'); ok((await call(D.director, 'decide', { id: r.id, approve: false })).j.error === 'why', 'a refusal needs a reason'); ok((await call(D.director, 'decide', { id: r.id, approve: false, why: 'not open yet' })).j.state === 'refused' && (await L.load(D.uid('maya'))).pts === small, 'refusing still works and gives the points back'); money(true); }

group('the academy\'s monthly limit');
{ const D = await cast(); await call(D.maya, 'home'); for (const k of ['maya', 'leo']) await fund(D.uid(k), small); await ask(D.maya, small, 'key-aca-0001'); await ask(D.leo, small, 'key-aca-0002'); const rs = await R.requests(D.w); for (const r of rs) await call(D.manager, 'check', { id: r.id });
  await change(`b/${D.w}/${month()}`, () => ({ earlier: T.academyMonthMax - small * T.tengePerPoint })); const x = await Promise.all(rs.map(r => call(D.director, 'decide', { id: r.id, approve: true }))); ok(x.filter(r => r.s === 200).length === 1 && x.filter(r => r.j.error === 'academy-limit').length === 1, 'room for one: two approvals at once, one goes through'); }

group('a crash at any step can be repeated');
for (const where of ['e/', 'h/', 'r/', 'b/']) for (let nth = 1; nth <= 3; nth++) { const D = await cast(); await call(D.maya, 'home'); await fund(D.uid('maya'), small); let n = 0; const crash = () => { n = 0; globalThis.__RCRASH = k => k.startsWith(where) && ++n === nth; }, calm = () => { globalThis.__RCRASH = null; };
  crash(); await ask(D.maya, small, 'key-crash-01'); calm(); await ask(D.maya, small, 'key-crash-01'); const r = (await R.requests(D.w))[0]; await call(D.manager, 'check', { id: r.id }); crash(); await call(D.director, 'decide', { id: r.id, approve: true }); calm(); const z = await call(D.director, 'decide', { id: r.id, approve: true }), x = await L.load(D.uid('maya')), a = (await call(D.director, 'reconcile')).j; ok(z.j.state === 'approved' && x.spent === small && x.pts === 0 && a.ok, `crash at write ${nth} to ${where} ` + JSON.stringify([z.j.error, a.problems])); }

group('the history cannot be changed quietly');
{ const tamper = async (f, name) => { const D = await cast(); await call(D.maya, 'sync', {}); const u = D.uid('maya'), key = n => `e/${u}/${String(n).padStart(6, '0')}`, edit = (k, g) => { const v = db().get(k), o = JSON.parse(v.v); g(o); db().set(k, { v: JSON.stringify(o), e: v.e + 'x' }); }; f(key, edit, u); const a = (await call(D.director, 'reconcile')).j; ok(!a.ok && a.problems.length, name + ' is found'); return call(D.maya, 'practice/start', { set: 'past' }).then(() => L.award(u, { id: 'lesson:z', kind: 'lesson', day: dayOf(), points: 10 }, 't').then(() => true, e => e.code)); };
  await tamper((k, ed) => ed(k(2), o => { o.pts = 999; }), 'a changed entry'); ok(await tamper((k, ed) => ed(k(4), o => { o.pts = 999; }), 'a changed last entry') === 'integrity', 'and the wallet stops'); await tamper(k => db().delete(k(2)), 'a missing entry'); ok(await tamper(k => db().delete(k(4)), 'a missing last entry') === 'integrity', 'and the wallet stops'); ok(await tamper((k, ed, u) => ed('h/' + u, o => { o.pts += 500; }), 'a changed total') === 'integrity', 'and the wallet stops');
  const D = await cast(); await call(D.maya, 'sync', {}); db().delete('h/' + D.uid('maya')); ok((await L.load(D.uid('maya'))).pts === 40 && (await L.audit(D.uid('maya'))).bad.length === 0, 'a lost total is rebuilt from the entries'); }

ok([...stats.stores].every(x => x === 'deploy:rewards'), 'only the test store was ever opened: ' + [...stats.stores]);
console.error = quiet; console.log(`${pass} passed, ${fail} failed · ${stats.clash} collisions between devices`); process.exit(fail ? 1 : 0);
