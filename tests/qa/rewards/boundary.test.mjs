// What the wallet must never touch: the school's own records and invoices that already exist. Then: every action sent again, and everybody at once.
// Storage in memory, made-up people, invented numbers.
// Run: node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/boundary.test.mjs      ROUNDS=… for more rounds of the last part
import { readFileSync, readdirSync } from 'node:fs';
import { stats, delay } from '@netlify/blobs';
import api from '../../../netlify/functions/rewards-api.mjs';
import * as L from '../../../netlify/lib/rewards/ledger.mjs';
import * as I from '../../../netlify/lib/rewards/invoices.mjs';
import * as D from '../../../netlify/lib/rewards/demo.mjs';
import { clock, dayOf, get } from '../../../netlify/lib/rewards/store.mjs';
import { RULES } from '../../../netlify/lib/rewards/rules.mjs';

const FX = { enabled: true, version: 'fx-bound', tiers: [{ points: 60, basisPoints: 70 }, { points: 130, basisPoints: 190 }], maxTenge: 700, couponDays: 9, academyMonthMax: 900, roundStep: 1, roundMode: 'down', applyMinutes: 5 };
let pass = 0, fail = 0, off = 0; const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL', m, x === undefined ? '' : JSON.stringify(x).slice(0, 600)); } }, group = t => console.log('·', t);
const real = Date.now; clock.now = () => real() + off; console.error = () => {}; delay.ms = 0;
const M = globalThis.__RB, db = n => M['deploy:' + n] || new Map(), values = m => JSON.stringify([...m].map(([k, v]) => [k, v.v]).sort()), exact = m => JSON.stringify([...m].map(([k, v]) => [k, v.v, v.e]).sort());
const world = w => values([...db('rewards')].filter(([k]) => k.includes(w)).concat([...db('rewards-invoices')].filter(([k]) => k.includes(`/${w}/`))));
async function call(tok, path, body) { const r = await api(new Request('https://fx.invalid/api/rewards/' + path, { method: body ? 'POST' : 'GET', headers: { ...(tok ? { 'x-if-demo': tok } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) }), { deploy: { context: 'dev' } }); return { s: r.status, j: await r.json() }; }
const PEOPLE = ['maya', 'leo', 'sam', 'guest', 'teacher', 'manager', 'director'], now = dayOf().slice(0, 7), next = D.addMonth(now, 1), inv = (who, m = now) => `fx-${who}-${m}`, all = (n, f) => Promise.all(Array.from({ length: n }, (_, i) => f(i)));
let wn = 0, fn = 0;
async function cast(terms = true) { const w = 'b' + String(++wn).padStart(6, '0'), C = { w }; for (const k of PEOPLE) C[k] = (await call(null, 'demo/enter', { world: w, who: k })).j.token; await call(C.director, 'demo/start', { how: 'rehearsal' }); if (terms) await call(C.director, 'demo/terms', { terms: terms === true ? FX : { ...FX, ...terms } }); await call(C.maya, 'me'); return C; }
async function fund(C, who, pts) { const uid = `demo-${C.w}-${who}`; let left = pts, d = 60; while (left > 0) { for (let i = 0; i < 3 && left > 0; i++) left -= (await L.award(uid, { id: `lesson:fund:${++fn}`, kind: 'lesson', day: dayOf(clock.now() - d * 864e5), points: Math.min(10, left) }, 'test')).entry.pts; d++; } }
const books = async C => { const a = (await call(C.director, 'reconcile')).j; return a.ok || a.problems.join('; '); };

/* The school's stores as they could stand beside the wallet: same storage, made-up content. */
const SCHOOL = { ifadmin: { 'c/payments': { [now]: { rows: { 'fx-maya': { paid: 40000, status: 'paid' }, 'fx-leo': { paid: 0, status: 'due', disc: 1000 } } } }, 'c/receipts': [{ no: 'FX-1', sid: 'fx-maya', amount: 40000 }], 'c/students': [{ id: 'fx-maya' }, { id: 'fx-leo' }], 'c/attendance': { fxg: { 'fx-maya': { [dayOf()]: 'P' } } }, 'c/expenses': [], stamp: { payments: 1 } }, school: { 'u/fx-maya/profile': { role: 'student' }, 'u/fx-maya/progress': { xp: 640, streak: 9 } }, tests: { 't/FXT1': { by: 'fx' } }, bot: { queue: [] } };
for (const [n, o] of Object.entries(SCHOOL)) M['site:' + n] = new Map(Object.entries(o).map(([k, v], i) => [k, { v: JSON.stringify(v), e: 'old' + i }]));
const school = () => JSON.stringify(Object.keys(SCHOOL).map(n => [n, exact(M['site:' + n])])), before = school();

group('the code has no way to the school\'s records, to messages or to the network');
{ const dir = 'netlify/lib/rewards/', files = [...readdirSync(dir).filter(f => f.endsWith('.mjs')).map(f => dir + f), 'netlify/functions/rewards-api.mjs'];
  for (const f of files) { const s = readFileSync(f, 'utf8').replace(/^\s*\/\/.*$/gm, ''); ok(!/\bgetStore\b/.test(s), f + ': never opens a store of the site'); ok(!/\bfetch\s*\(|api\.telegram|sendMessage|nodemailer|web-?push/i.test(s), f + ': sends nothing'); const from = [...s.matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)].map(x => x[1]).filter(x => !/^(node:crypto|@netlify\/blobs|\.\/[\w-]+\.mjs|\.\.\/lib\/rewards\/[\w-]+\.mjs)$/.test(x)); ok(from.every(x => /investor-wall|placement|tests?-?|testcentre|grade/.test(x)), f + ': imports only its own parts and pure rules', from); } }

group('invoices that already exist: nobody can put, change or remove a discount');
{ const C = await cast(), V = db('rewards-invoices'), base = { v: 2, kind: 'renewal', fee: 40000, disc: 0, reward: null, fence: {} }, ids = [];
  await fund(C, 'maya', 200);
  const make = async (id, o, to = []) => { await I.create(C.w, { ...base, id, sid: 'fx-maya', month: now, ...o }); for (const s of to) await I.setStatus(C.w, id, s); ids.push(id); };
  await make('old-issued', {}, ['issued']); await make('old-paid', {}, ['issued', 'paid']); await make('old-refunded', {}, ['issued', 'paid', 'refunded']); await make('old-cancelled', {}, ['cancelled']); await make('old-disc', { disc: 1500 }, ['issued']); await make('old-next', { month: next }, ['issued']); await make('old-leo', { sid: 'fx-leo' }, ['issued', 'paid']);
  V.set(`i/${C.w}/old-open`, { v: JSON.stringify({ id: 'old-open', sid: 'fx-maya', month: now, kind: 'renewal', fee: 40000, disc: 0, status: 'open', reward: null }), e: 'v1' }); ids.push('old-open');
  const mine = () => exact([...V].filter(([k]) => ids.some(i => k === `i/${C.w}/${i}`))), was = mine();
  const q = (await call(C.maya, 'request', { tier: 60, key: 'key-bound-0001', invoice: inv('maya') })).j; await call(C.manager, 'check', { id: q.id }); const cp = (await call(C.director, 'decide', { id: q.id, approve: true })).j.coupon.code; ok(!!cp, 'an approved coupon exists');
  let n = 0; for (const id of ids) { for (const k of PEOPLE) for (const [p, b] of [['coupon/use', { code: cp, invoice: id }], ['request', { tier: 60, key: 'key-old-' + ++n + '-x', invoice: id }], ['invoice/discount', { id, disc: 100 }], ['invoice/discount', { id, disc: 0 }], ['cancel', { id }], ['check', { id }], ['decide', { id, approve: true }], ['invoice/status', { id, status: 'draft' }], ['invoice/status', { id, status: 'open' }], ['invoice/status', { id, status: 'issued' }]]) { if (id === 'old-open' && k === 'manager' && p === 'invoice/status') continue; const r = await call(C[k], p, b); ok(mine() === was, `${k} ${p} ${id}`, r); if (p === 'coupon/use') ok(r.s >= 400, `${k}: the coupon is refused on ${id}`, r); } }
  for (const k of ['maya', 'leo']) await call(C[k], 'sync', {}); await call(C.director, 'repair', {}); await call(C.director, 'reconcile'); off = 40 * 864e5; for (const k of PEOPLE) C[k] = (await call(null, 'demo/enter', { world: C.w, who: k })).j.token; await call(C.maya, 'sync', {}); await call(C.director, 'repair', {}); off = 0; ok(mine() === was, 'recount, Repair, the check of the books and 40 days later: not one byte'); }

group('sent again: every action once, also eight times at the same moment');
{ delay.ms = 1; const C = await cast(); await fund(C, 'maya', 200); await fund(C, 'leo', 100);
  const again = async (who, p, b, m = p) => { const first = await call(C[who], p, b); ok(first.s === 200, `${m}: works`, first); const was = world(C.w); await call(C[who], p, b); const r = await all(8, () => call(C[who], p, b)); ok(world(C.w) === was, `${m}: sent nine times more, nothing changes`, r.map(x => x.j.error || x.s)); return first.j; };
  await again('maya', 'sync', {}); await again('teacher', 'mark', { what: 'lesson', sid: 'fx-maya', day: dayOf(clock.now() - 5 * 864e5), mark: 'P' }, 'a mark'); await again('maya', 'sync', {}, 'recount after it');
  const a = await again('maya', 'request', { tier: 60, key: 'key-again-0001', invoice: inv('maya') }); await again('manager', 'check', { id: a.id }); const d = await again('director', 'decide', { id: a.id, approve: true }); await again('maya', 'coupon/use', { code: d.coupon.code, invoice: inv('maya') });
  await again('manager', 'invoice/status', { id: inv('maya'), status: 'issued' }, 'issue'); await again('manager', 'invoice/status', { id: inv('maya'), status: 'paid' }, 'pay'); await again('manager', 'invoice/status', { id: inv('maya'), status: 'refunded' }, 'refund');
  const l = await again('leo', 'request', { tier: 60, key: 'key-again-0002', invoice: inv('leo') }, 'second student'); await again('leo', 'cancel', { id: l.id }); await again('director', 'repair', {});
  const t = (await call(C.maya, 'practice/start', { set: (await call(C.maya, 'me')).j.practice[0] })).j; if (t.ticket) { const ans = { ticket: t.ticket, answers: (t.items || t.questions || []).map(() => 0) }; await call(C.maya, 'practice/finish', ans); const was = world(C.w); await all(8, () => call(C.maya, 'practice/finish', ans)); ok(world(C.w) === was, 'a practice ticket counts once'); } else ok(false, 'practice ticket', t);
  ok(await books(C) === true, 'the books agree', await books(C)); }

const ROUNDS = +process.env.ROUNDS || 25;
group(`everybody at once, beside old invoices: ${ROUNDS} rounds`);
{ let used = 0, issuedPlain = 0, capped = 0; for (let r = 0; r < ROUNDS; r++) { const cap = r % 2 ? 900 : 5000, first = r % 3 === 0, C = await cast({ academyMonthMax: cap }); await Promise.all(['maya', 'leo'].map(k => fund(C, k, 140))); const V = db('rewards-invoices');
    await I.create(C.w, { id: 'old-1', sid: 'fx-maya', month: D.addMonth(now, -1), fee: 40000 }); await I.setStatus(C.w, 'old-1', 'issued'); await I.setStatus(C.w, 'old-1', 'paid'); const old = exact([...V].filter(([k]) => k.endsWith('/old-1')));
    const one = async (who, tier) => { const rq = (await all(3, i => call(C[who], 'request', { tier, key: `key-storm-${who}${i % 2}`, invoice: inv(who) }))).map(x => x.j).filter(x => x.id); const ids = [...new Set(rq.map(x => x.id))]; ok(ids.length <= 1, `${who}: one open request`, ids); for (const id of ids) { await all(3, () => call(C.manager, 'check', { id })); const dec = (await all(3, () => call(C.director, 'decide', { id, approve: true }))).map(x => x.j).find(x => x.coupon); if (dec) { const issue = () => call(C.manager, 'invoice/status', { id: inv(who), status: 'issued' }), go = () => call(C[who], 'coupon/use', { code: dec.coupon.code, invoice: inv(who) }); if (r % 5 === 0) await issue(); await Promise.all(first ? [issue(), ...[4, 12, 30].map(ms => new Promise(z => setTimeout(z, ms + Math.random() * 20)).then(go))] : [go(), go(), go(), issue()]); } else capped++; } };
    await Promise.all([one('maya', 130), one('leo', 60), call(C.maya, 'sync', {}), call(C.director, 'repair', {}), call(C.teacher, 'marks')]); await call(C.director, 'repair', {});
    const iv = (await I.all(C.w)).filter(i => i.reward); ok(iv.every(i => i.id === inv(i.sid.slice(3))) && iv.reduce((n, i) => n + i.reward.amount, 0) <= cap, 'discounts only on the asked invoice and within the monthly limit'); used += iv.length; issuedPlain += (await I.all(C.w)).filter(i => i.status === 'issued' && !i.reward).length;
    ok(exact([...V].filter(([k]) => k.endsWith('/old-1'))) === old, 'last month\'s paid invoice: not one byte'); ok(await books(C) === true, 'the books agree', await books(C)); for (const k of ['maya', 'leo']) { const s = await L.load(`demo-${C.w}-${k}`); ok(s.pts >= 0 && s.held >= 0, `${k}: never below zero`); } }
  console.log(`  ${used} discounts written, ${issuedPlain} invoices issued first and left alone, ${capped} held back by the monthly limit`); ok(used > 0 && issuedPlain > 0, 'both really happened: a discount written, and an invoice issued before the coupon arrived'); }

ok(school() === before, 'the school\'s payments, receipts, students, attendance, accounts and scores: not one byte changed, no version changed');
ok([...stats.stores].every(s => s === 'deploy:rewards' || s === 'deploy:rewards-invoices'), 'only the two test stores were ever opened', [...stats.stores]);
console.log(`${pass} passed, ${fail} failed · ${stats.clash} collisions`); process.exit(fail ? 1 : 0);
