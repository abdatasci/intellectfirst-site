// "No double recording" (lib/payguard.mjs) together with the conflict-safe saves (lib/paybook.mjs) and the silent correction (lib/paycorrect.mjs).
// Real server code, made-up people and amounts, storage in memory, no network.
// Run: node --import ./tests/qa/payments/register.mjs tests/qa/payments/guard.test.mjs
import { net, late } from '@netlify/blobs';
const KEY = process.env.IFADMIN_SYNC_KEY = 'fx-made-up-key-for-local-tests-only-0000', B = globalThis.__B; Object.assign(process.env, { TELEGRAM_BOT_TOKEN: 'fx' }); console.error = () => {};
const put = (n, k, v) => (B[n] = B[n] || new Map()).set(k, JSON.stringify(v)), read = (n, k) => { const v = B[n]?.get(k); return v === undefined ? null : JSON.parse(v); };
const said = [], wait = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => wait(f, ms / 15, ...a);
globalThis.fetch = async (u, o) => { if (/api\.telegram/.test(String(u))) { said.push([String(u).split('/').pop(), typeof o.body === 'string' ? JSON.parse(o.body) : {}]); return Response.json({ ok: true, result: {} }); } throw new Error('offline ' + u); };
const api = (await import('../../../netlify/functions/ifadmin-api.mjs')).default, bot = await import('../../../netlify/lib/paybot.mjs'), rcp = await import('../../../netlify/lib/receipts.mjs');
let pass = 0, fail = 0; const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL', m, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } }, group = t => console.log('·', t);
const M = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 7), P = () => read('ifadmin', 'c/payments'), row = s => P()[M].rows[s], R = o => ({ d: '', disc: 0, due: 1000, m: '', note: '', paid: 0, s: 'Pending', ...o });
const who = role => { globalThis.__USER = { id: 'fx-' + role, email: 'fx@example.invalid' }; };
function reset() {
  for (const k of Object.keys(B)) B[k].clear(); said.length = 0; globalThis.__CRASH = null; net.ms = 1;
  put('ielts', 'u/fx-director/profile', { role: 'admin', teacherId: 't-abdoulie', name: 'FX Director' }); put('ielts', 'u/fx-manager/profile', { role: 'admin', name: 'FX Manager' }); put('ielts', 'directory', {}); put('school', 'classes', []); put('school', 'teachers', []); put('school', 'rcpt/base', {});
  put('ifadmin', 'c/students', Object.fromEntries(['full', 'part', 'open', 'x1', 'x2'].map(s => [s, { n: 'FX ' + s, st: 'active' }]))); put('ifadmin', 'c/groups', {});
  put('ifadmin', 'c/payments', { [M]: { rows: { full: R({ paid: 1000, m: 'Cash', d: M + '-05', s: 'Paid' }), part: R({ paid: 400, s: 'Partially' }), open: R(), x1: R(), x2: R() } } }); who('manager');
}
const web = async (path, method, body, key) => { const r = await api(new Request('https://fx.invalid/api/ifadmin/' + path, { method, headers: { 'content-type': 'application/json', ...(key ? { 'x-if-sync-key': KEY } : {}) }, body: body && JSON.stringify(body) }), {}); return { s: r.status, j: await r.json() }; };
const page = (edit, key, seen = P()[M]) => { const doc = structuredClone(seen); edit(doc.rows, doc); return web('doc/payments/' + M, 'PUT', { seen, doc }, key); };
let n = 0; const apply = (ops, key = 'fx-guard-press-' + String(++n).padStart(4, '0')) => web('ai/apply', 'POST', { ops: ops.map(([student, x]) => ({ op: 'payment', student, month: M, ...x })), seen: Object.fromEntries(ops.map(([s]) => [M + '/' + s, row(s)])), key });
let mid = 0; const tap = (data, p = { name: 'FX Manager' }, id = ++mid) => bot.payCallback({ id: 'q' + ++mid, data, message: { message_id: id, chat: { id: 1 } } }, p), last = () => said.filter(x => x[0] === 'answerCallbackQuery').at(-1)?.[1].text || '', DIR = { name: 'FX Director', teacherId: 't-abdoulie' };

group('the payments page');
reset(); { const was = JSON.stringify(P()); let r = await page(d => { d.full.paid = 2000; }); ok(r.s === 409 && r.j.error === 'payment-paid' && /FX full/.test(r.j.message) && /already paid in full/.test(r.j.message) && /ask the director/.test(r.j.message) && JSON.stringify(P()) === was, 'manager: a full month paid again is refused, with the reason', r);
  r = await page(d => { d.part.paid = 1400; }); ok(r.s === 409 && r.j.error === 'payment-paid' && JSON.stringify(P()) === was, 'manager: more than is owed is refused', r);
  r = await page(d => { d.open.note = 'FX'; d.full.paid = 2000; }); ok(r.s === 409 && JSON.stringify(P()) === was, 'one refused row: nothing of that save is kept', r); }
ok((await page(d => { d.part.paid = 1000; })).s === 200 && row('part').paid === 1000, 'manager: the rest of a part payment');
ok((await page(d => { Object.assign(d.open, { due: 1500, paid: 1500 }); })).s === 200 && row('open').paid === 1500, 'manager: a higher fee and its payment together');
ok((await page(d => { d.full.note = 'FX'; d.part.paid = 0; })).s === 200 && row('full').note === 'FX' && row('part').paid === 0, 'manager: a note on a full month, and a payment taken back');
ok((await page((d) => { d.new1 = R({ due: 500, paid: 500 }); })).s === 200 && row('new1').paid === 500, 'manager: a new row');
{ const seen = P()[M], doc = structuredClone(seen); doc.rows.x1.paid = 1000; const send = () => web('doc/payments/' + M, 'PUT', { seen, doc }); ok((await send()).s === 200 && (await send()).s === 200 && row('x1').paid === 1000, 'manager: the same save sent twice is one payment, not an error'); }
reset(); who('director'); ok((await page(d => { d.full.paid = 2000; })).s === 200 && row('full').paid === 2000, 'director: a real second payment'); reset(); globalThis.__USER = null; ok((await page(d => { d.full.paid = 2000; }, true)).s === 200 && row('full').paid === 2000, 'the director\'s assistant (sync key): as in PR 242, not stopped');
reset(); { const old = P()[M]; who('director'); await page(d => { d.open.paid = 1000; }); who('manager'); const r = await page(d => { d.open.paid = 1000; d.open.m = 'Cash'; }, false, old); ok(r.s === 409 && r.j.error === 'payment-stale' && row('open').paid === 1000, 'manager with an old page, the same money already entered: refused', r); }

group('the IF Admin assistant');
reset(); { const was = JSON.stringify(P()); let r = await apply([['full', { add_paid: 1000 }]]); ok(r.s === 409 && r.j.error === 'payment-paid' && /FX full/.test(r.j.message) && JSON.stringify(P()) === was, 'manager: refused with the reason', r); r = await apply([['open', { paid: 1000 }], ['full', { add_paid: 1 }]]); ok(r.s === 409 && JSON.stringify(P()) === was, 'manager: one bad line, nothing is saved', r);
  ok(![...B.ifadmin.keys()].some(k => k.startsWith('undo/')), 'and no undo record is left'); r = await apply([['open', { add_paid: 600 }], ['open', { add_paid: 600 }]]); ok(r.s === 409 && row('open').paid === 0, 'manager: two lines that together are more than the fee', r); }
{ const r = await apply([['part', { add_paid: 600 }]], 'fx-guard-repeat-0001'), q = await web('ai/apply', 'POST', { ops: [{ op: 'payment', student: 'part', month: M, add_paid: 600 }], seen: { [M + '/part']: R({ paid: 400, s: 'Partially' }) }, key: 'fx-guard-repeat-0001' }); ok(r.s === 200 && q.s === 200 && row('part').paid === 1000, 'manager: one press sent twice is one payment, not "already paid"', [r, q]); ok((await web('ai/undo', 'POST', { id: r.j.undo })).s === 200 && row('part').paid === 400, 'and can be undone'); }
who('director'); ok((await apply([['full', { add_paid: 1000 }]])).s === 200 && row('full').paid === 2000, 'director: allowed');

group('the bot');
reset(); await tap(`pm:full:${M}:C:1000:s`); ok(row('full').paid === 1000 && /already paid in full/.test(last()) && !said.some(x => /✅/.test(x[1].text || '')), 'manager: refused with the reason', last()); await tap(`pm:part:${M}:C:700:s`); ok(row('part').paid === 400 && /more than is still owed/.test(last()), 'manager: more than is owed', last());
await tap(`pm:part:${M}:C:600:s`, undefined, 501); await tap(`pm:part:${M}:C:600:s`, undefined, 501); ok(row('part').paid === 1000 && /Already saved/.test(last()), 'manager: the rest; the same button again changes nothing', last()); await tap(`pm:part:${M}:C:600:s`, undefined, 502); ok(row('part').paid === 1000 && /already paid in full/.test(last()), 'manager: the same payment from a new message is refused', last());
await tap(`pm:full:${M}:C:1000:s`, DIR); ok(row('full').paid === 2000, 'director: allowed');
for (const [p, want] of [[{ name: 'FX Manager' }, 1000], [DIR, 1300]]) { reset(); await tap(`pm:full:${M}:C:300`, p); await bot.payText(1, '3 lessons'); ok(row('full').paid === want, `with a typed note, ${p.name}`, row('full')); }

group('storage without an answer');
for (const how of ['down', 'lost', 'late']) { reset(); let k0 = 0; globalThis.__CRASH = (s, k) => k === 'c/payments' && !k0++ ? how : null; await tap(`pm:part:${M}:C:600:s`, undefined, 700); globalThis.__CRASH = null; late.flush(); ok(row('part').paid === 1000 && !/already paid/.test(last()), `bot, ${how}: saved once and not called a second payment`, [row('part'), last()]);
  reset(); k0 = 0; const seen = P()[M], doc = structuredClone(seen); doc.rows.part.paid = 1000; globalThis.__CRASH = (s, k) => k === 'c/payments' && !k0++ ? how : null; const r = await web('doc/payments/' + M, 'PUT', { seen, doc }); globalThis.__CRASH = null; late.flush(); ok(r.s === 200 && row('part').paid === 1000, `page, ${how}: the same`, r); }

group('two people, the same money, the same moment');
for (let i = 0; i < 12; i++) { reset(); net.ms = 3; const was = P()[M], doc = structuredClone(was); Object.assign(doc.rows.open, { paid: 1000, m: 'Cash', s: 'Paid' });
  await Promise.all([tap(`pm:open:${M}:C:1000:s`), tap(`pm:open:${M}:K:1000:s`), web('doc/payments/' + M, 'PUT', { seen: was, doc }), apply([['open', { add_paid: 1000 }]])]); ok(row('open').paid === 1000, `round ${i}: recorded once`, row('open')); }
reset(); put('school', 'receipts/list', [{ id: 'r1', studentId: 'full', name: 'FX', month: M, amount: 300, status: 'pending' }]); await rcp.decideReceipt('r1', true, 'FX'); ok(row('full').paid === 1300, 'a real receipt is not stopped (as in PR 242)');

group('after a silent correction');
reset(); { put('ifadmin', 'c/payments', { [M]: { rows: { full: R({ paid: 1200, m: 'Kaspi Invoice', d: M + '-08', s: 'Paid' }) } } }); put('school', 'rcpt/list', [{ no: 'IF-2026-0001', sid: 'full', month: M, amount: 1200, payDate: M + '-08', method: 'Kaspi Invoice', at: M + '-08T05:00:00.000Z' }]); put('school', 'rcpt/seq', { [M.slice(0, 4)]: 1 });
  who('manager'); ok((await web(`receipt/silent-correct?sid=full&month=${M}`, 'GET')).s === 403, 'the manager cannot open it'); who('director'); const look = await web(`receipt/silent-correct?sid=full&month=${M}`, 'GET'); ok(look.s === 200 && look.j.paid === 1000, 'the director can', look);
  const r = await web('receipt/silent-correct', 'POST', { id: 'fx-guard-correction-1', sid: 'full', month: M, paid: look.j.paid, receipt: look.j.receipt, seen: look.j.seen, reason: 'FX typed too high in a test' }); ok(r.s === 200 && row('full').paid === 1000 && !said.length, 'corrected, no message', [r, said]);
  who('manager'); const q = await page(d => { d.full.paid = 1200; }), z = await apply([['full', { add_paid: 200 }]]); await tap(`pm:full:${M}:C:200:s`); ok(q.j.error === 'payment-paid' && z.j.error === 'payment-paid' && row('full').paid === 1000, 'nobody but the director can put the old amount back by mistake', [q, z, row('full')]); }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
