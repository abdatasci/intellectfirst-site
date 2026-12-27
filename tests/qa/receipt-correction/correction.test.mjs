// Silent correction of a paid amount, on the real server code with made-up people and amounts. Nothing leaves this machine.
// Run: node --import ./tests/qa/payments/register.mjs tests/qa/receipt-correction/correction.test.mjs
import { net, late } from '@netlify/blobs'; import http from 'node:http'; import https from 'node:https'; import { readFileSync } from 'node:fs';
const KEY = process.env.IFADMIN_SYNC_KEY = 'fx-made-up-key-for-local-tests-only-0000', B = globalThis.__B; Object.assign(process.env, { TELEGRAM_BOT_TOKEN: 'fx', WA_INSTANCE: 'fx', WA_TOKEN: 'fx', RESEND_API_KEY: 'fx', RESEND_FROM: 'fx@example.invalid' }); console.error = () => {};
const put = (n, k, v) => (B[n] = B[n] || new Map()).set(k, JSON.stringify(v)), read = (n, k) => { const v = B[n]?.get(k); return v === undefined ? null : JSON.parse(v); };
// every way out of this process is counted: Telegram, WhatsApp, e-mail or anything else
const out = []; globalThis.fetch = async u => { out.push(String(u)); return Response.json({ ok: true, result: {}, messages: [{ id: 'x' }] }); };
for (const m of [http, https]) for (const f of ['request', 'get']) m[f] = (...a) => { out.push('http ' + a[0]); throw new Error('no network'); };
const wait = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => wait(f, ms / 15, ...a);
const api = (await import('../../../netlify/functions/ifadmin-api.mjs')).default, prc = await import('../../../netlify/lib/payreceipt.mjs'), fix = await import('../../../netlify/lib/paycorrect.mjs'), book = await import('../../../netlify/lib/paybook.mjs');
let pass = 0, fail = 0; const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL', m, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } }, group = t => console.log('·', t);
const today = new Date(Date.now() + 5 * 3600e3).toISOString(), M = today.slice(0, 7), Y = M.slice(0, 4), D = M + '-01', OLD = `IF-${Y}-0007`, NEXT = `IF-${Y}-0051`, URL0 = 'https://fx.invalid/api/ifadmin/';
const ROW = { d: D, disc: 0, due: 20000, m: 'Kaspi Invoice', note: 'FX', paid: 23000, s: 'Paid' };
const ACC = { director: { role: 'admin', teacherId: 't-abdoulie' }, manager: { role: 'admin', teacherId: 't-fx-m' }, admin2: { role: 'admin' }, teacher: { role: 'teacher', teacherId: 't-fx-t' }, faketeacher: { role: 'teacher', teacherId: 't-abdoulie' }, student: { role: 'student', studentId: 's1' }, investor: { role: 'investor' }, guest: { role: 'guest' } };
let expected = false;
function reset(row = ROW, rec = {}) {
  if (out.length && !expected) ok(false, 'a message went out before this point', out); expected = false;   // every case is checked, also those without a check of their own
  for (const k of Object.keys(B)) B[k].clear(); out.length = 0; globalThis.__CRASH = null; late.list = []; net.plain = []; net.ms = 1;
  for (const [k, p] of Object.entries(ACC)) put('ielts', `u/fx-${k}/profile`, { name: 'FX ' + k, ...p }); put('ielts', 'directory', {}); put('school', 'classes', []); put('school', 'teachers', []);
  put('school', 'bot/links', { 'sid:s1': { chatId: 11, lang: 'en' }, 'fx-student': { chatId: 12 }, 'fx-director': { chatId: 13 }, 'fx-manager': { chatId: 14 } }); put('school', 'studentOverlay', { s1: { parentPhone: '+70000000000' } });
  put('ifadmin', 'c/students', { s1: { n: 'FX Learner', st: 'active', g: 'fxg', ph: '+70000000001', pph: '+70000000000' }, s2: { n: 'FX Two', st: 'active', g: 'fxg' } }); put('ifadmin', 'c/groups', { fxg: { n: 'FX Group' } });
  put('ifadmin', 'c/payments', { [M]: { rows: { s1: row, s2: { ...ROW, paid: 0, s: 'Pending', d: '', m: '' } } }, '2000-01': { rows: { s1: { ...ROW, note: 'other month' } } } });
  put('school', 'rcpt/base', { '2000-01': { s1: 23000 } }); put('school', 'rcpt/seq', { [Y]: 50 }); put('school', 'rcpt/list', [{ no: OLD, sid: 's1', month: M, amount: 23000, method: 'Kaspi Invoice', payDate: D, date: D, name: 'FX Learner', lessons: 8, ...rec }]); B.receipts ||= new Map(); B.receipts.set('pdf/' + OLD, 'old-pdf');
}
const P = () => read('ifadmin', 'c/payments'), row = (s = 's1') => P()[M].rows[s], list = () => read('school', 'rcpt/list'), old = () => list().find(x => x.no === OLD), valid = () => list().filter(x => x.sid === 's1' && x.month === M && !x.void);
const bare = r => { const { ops, ...x } = r; return x; }, SEEN = { paid: 23000, due: 20000, disc: 0, d: D, m: 'Kaspi Invoice', s: 'Paid' }; let seq = 0;
const ask = (o = {}) => ({ id: 'fx-request-number-' + ++seq, sid: 's1', month: M, receipt: OLD, seen: SEEN, paid: 20000, reason: 'FX typed the old fee by mistake', ...o });
const call = async (who, body, { key, method = body ? 'POST' : 'GET', headers = {}, q = `?sid=s1&month=${M}` } = {}) => { globalThis.__USER = who ? { id: 'fx-' + who, email: 'fx@example.invalid' } : null; const r = await api(new Request(URL0 + 'receipt/silent-correct' + (method === 'GET' ? q : ''), { method, headers: { 'content-type': 'application/json', ...(key ? { 'x-if-sync-key': key } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined }), {}); return { s: r.status, j: await r.json() }; };
const go = q => fix.silentCorrect(q, { uid: 'fx-director' });
const isDone = () => row().paid === 20000 && valid().length === 1 && valid()[0].amount === 20000 && old().superseded && old().replacedBy === valid()[0].no && !read('school', `rcpt/fix/s1~${M}`), isBefore = () => JSON.stringify(bare(row())) === JSON.stringify(ROW) && valid().length === 1 && valid()[0].no === OLD && !old().superseded && !old().replacedBy && !old().voidReason && list().length === 1 && !read('school', `rcpt/fix/s1~${M}`);
const quiet = async t => { await prc.sweep(); await prc.sweep(); ok(!out.length, t + ': no message, also not from the 15-minute check', out); };

group('the correction');
reset(); { const other = JSON.stringify([P()['2000-01'], row('s2')]), look = await call('director'); ok(look.s === 200 && look.j.paid === 20000 && look.j.receipt === OLD && JSON.stringify(look.j.seen) === JSON.stringify(SEEN), 'the page sees old and new', look); ok(isBefore() && !read('school', 'rcpt/fixed'), 'looking changes nothing');
  const q = ask(), r = await call('director', q); ok(r.s === 200 && r.j.ok && isDone(), 'saved', r); const n = valid()[0], a = row().audit.at(-1);
  ok(row().d === D && row().m === 'Kaspi Invoice' && row().due === 20000 && row().s === 'Paid' && row().note === 'FX', 'date, method, fee, status and note as before', row()); ok(n.payDate === D && n.method === 'Kaspi Invoice' && n.lessons === 8 && n.no === NEXT && n.corrects === OLD && n.internal && n.sent === 0, 'corrected receipt: same payment date and method', n);
  ok(a.was.paid === 23000 && a.now.paid === 20000 && a.reason === q.reason && a.uid === 'fx-director' && a.at && a.receipt.old === OLD && a.receipt.new === NEXT, 'audit: old, new, who, when, why', a); ok(old().amount === 23000 && old().payDate === D && old().voidReason === q.reason && B.receipts.get('pdf/' + OLD) === 'old-pdf', 'the old receipt and its PDF are kept', old());
  ok(B.receipts.get('pdf/' + NEXT)?.length > 1000, 'there is a new PDF'); ok(JSON.stringify([P()['2000-01'], row('s2')]) === other, 'no other month or student changed'); ok(!net.plain.some(k => ['ifadmin|c/payments', 'school|rcpt/list', 'school|rcpt/seq'].includes(k)), 'nothing shared was saved blindly', net.plain);
  await quiet('correction'); ok(isDone() && list().length === 2, 'and the check changes nothing');
  ok(/Replaced/.test(await prc.verifyPage(OLD, prc.verifyToken(OLD))) && !new RegExp(NEXT).test(await prc.verifyPage(OLD, prc.verifyToken(OLD))) && /Valid receipt/.test(await prc.verifyPage(NEXT, prc.verifyToken(NEXT))), 'QR check: old is replaced, new is valid');
  const s = JSON.stringify([P(), list()]), again = await call('director', q); ok(again.s === 200 && again.j.already && again.j.receipt.new === NEXT && JSON.stringify([P(), list()]) === s, 'the same request again changes nothing', again); ok((await go({ ...q, reason: 'FX quite another reason' })).error === 'id-used', 'its number cannot be used for something else'); ok((await go(ask())).error === 'stale' && JSON.stringify([P(), list()]) === s, 'a second correction from an old screen is refused'); await quiet('repeats'); }
reset({ ...ROW, due: 25000, disc: 5000 }); ok((await go(ask({ seen: { ...SEEN, due: 25000, disc: 5000 } }))).ok && isDone(), 'with a discount');

group('who may do it');
for (const [who, s] of [[null, 401], ['manager', 403], ['admin2', 403], ['teacher', 403], ['faketeacher', 403], ['student', 403], ['investor', 403], ['guest', 403], ['nobody', 403]]) { reset(); const a = await call(who), b = await call(who, ask()); ok(a.s === s && b.s === s && isBefore() && !a.j.seen, `${who || 'signed out'}: ${s}`, [a, b]); }
reset(); for (const key of [KEY, 'wrong']) for (const who of ['director', null]) { const a = await call(who, null, { key }), b = await call(who, ask(), { key }); ok([401, 403].includes(a.s) && [401, 403].includes(b.s) && isBefore(), 'the sync key does not open it, right or wrong', [a, b]); }
ok((await call('director', ask(), { headers: { origin: 'https://evil.invalid' } })).s === 403 && isBefore(), 'not from another website'); ok((await call('director', ask(), { headers: { 'content-type': 'text/plain' } })).s === 415 && isBefore(), 'not as a plain form'); ok((await call('director', null, { method: 'DELETE' })).s === 405, 'no other method'); ok((await call('director', ask(), { headers: { origin: 'https://fx.invalid' } })).s === 200, 'from the own website it works');
await quiet('roles');

group('what is refused');
reset(); for (const [t, o] of [['no reason', { reason: '' }], ['short reason', { reason: 'typo' }], ['blank reason', { reason: ' '.repeat(40) }], ['long reason', { reason: 'x'.repeat(301) }], ['no number', { id: '' }], ['nothing seen', { seen: null }], ['part of what was seen', { seen: { paid: 23000 } }], ['zero', { paid: 0 }], ['minus', { paid: -1 }], ['text', { paid: '20000' }], ['part of a tenge', { paid: 19999.5 }], ['strange student', { sid: '../x' }], ['strange month', { month: M.slice(0, 5) + '13' }], ['strange receipt', { receipt: 'x' }]]) { const r = await call('director', ask(o)); ok(r.s === 400 && isBefore(), t, r); }
for (const [t, o, e] of [['higher', { paid: 24000 }, 'amount'], ['the same', { paid: 23000 }, 'amount'], ['not the fee', { paid: 19000 }, 'fee'], ['another receipt', { receipt: NEXT }, 'stale'], ['no such row', { sid: 's9' }, 'stale']]) { const r = await call('director', ask(o)); ok(r.s === 409 && r.j.error === e && isBefore(), t, r); }
for (const [k, v] of Object.entries({ paid: 22000, due: 21000, disc: 100, d: M + '-02', m: 'Cash', s: 'Pending' })) { reset(); const r = await call('director', ask({ seen: { ...SEEN, [k]: v } })); ok(r.s === 409 && r.j.error === 'stale' && isBefore(), 'seen with another ' + k, r); }
for (const [t, rec, e] of [['receipt with another amount', { amount: 22000 }, 'receipt-amount'], ['another method', { method: 'Cash' }, 'receipt-details'], ['another date', { payDate: M + '-02' }, 'receipt-details'], ['receipt already cancelled', { void: 'x' }, 'receipts']]) { reset(ROW, rec); const s = JSON.stringify([P(), list()]), r = await go(ask()); ok(r.error === e && JSON.stringify([P(), list()]) === s, t, r); }
reset(); put('school', 'rcpt/list', [...list(), { ...list()[0], no: OLD.replace('0007', '0008'), amount: 1 }]); ok((await go(ask())).error === 'receipts', 'two valid receipts'); reset(); put('school', 'rcpt/base', { [M]: { s1: 23000 } }); ok((await go(ask())).error === 'older', 'older than the receipts');
ok(!out.length, 'refusals: no message', out);

group('at the same moment');
for (let i = 0; i < 12; i++) { reset(); net.ms = 4; const q = ask(), r = await Promise.all([go(q), go(q), go(ask()), go(ask({ reason: 'FX another person, another reason' }))]); ok(r.filter(x => x.ok && !x.already).length === 1 && isDone() && list().length === 2 && row().audit.length === 1, 'four at once: one correction, one new receipt', r); await quiet('four at once'); }
for (let i = 0; i < 12; i++) { reset(); net.ms = 4; put('ifadmin', 'c/payments', (() => { const p = P(); p[M].rows.s2 = { ...p[M].rows.s2, paid: 20000, s: 'Paid', d: D, m: 'Cash' }; return p; })()); put('school', 'bot/links', {}); const [r] = await Promise.all([go(ask()), prc.settle('s2', M, { quiet: true }), prc.settle('s1', M), book.changeRow('2000-01', 's1', 'fx-op', (p, w) => { w.note = 'changed'; })]); const nos = list().map(x => x.no); ok(P()['2000-01'].rows.s1.note === 'changed' && list().some(x => x.sid === 's2') && new Set(nos).size === nos.length && (r.ok ? isDone() : r.error === 'busy' && valid()[0].no === OLD), 'beside another payment and another receipt: nothing lost, no number twice', [r, nos]); }
{ reset(); let hit = 0; globalThis.__CRASH = (s, k) => { if (k === 'rcpt/list' && !hit++) { const p = P(); p[M].rows.s1.note = 'FX somebody else'; put('ifadmin', 'c/payments', p); } return null; }; const r = await go(ask()); globalThis.__CRASH = null; ok(r.error === 'stale' && row().paid === 23000 && row().note === 'FX somebody else' && !row().ops && valid()[0].no === OLD && list().length === 1 && !old().superseded && !B.receipts.has('pdf/' + NEXT), 'the row changed halfway: refused, put back, the other change stays', [r, row(), list()]); await quiet('changed halfway'); }
{ reset(); let hit = 0; globalThis.__CRASH = (s, k) => { if (k.startsWith('rcpt/fix/') && !hit++) { const l = list(); l[0].void = 'x'; put('school', 'rcpt/list', l); } return null; }; const r = await go(ask()); globalThis.__CRASH = null; ok(r.error === 'stale' && row().paid === 23000 && list().length === 1, 'the receipt was cancelled halfway: refused', r); }

group('the storage fails at every step');
const STEPS = ['pdf/', 'rcpt/seq', 'rcpt/fix/', 'rcpt/list', 'c/payments', 'stamp', 'rcpt/fixed/'];
for (const step of STEPS) for (const how of ['down', 'lost', 'late']) for (const times of [1, 99]) {
  reset(); net.ms = 0; const q = ask(); let n = 0; globalThis.__CRASH = (s, k) => k.startsWith(step) && n++ < times ? how : null; const r = await go(q), mid = `${step} ${how} ×${times}`;
  ok(r.ok ? isDone() : r.error === 'unfinished' ? !!read('school', `rcpt/fix/s1~${M}`) || how !== 'down' : isBefore(), mid + ': all, nothing, or marked as open', [r, row(), list()]);
  await prc.settle('s1', M); await prc.sweep(); ok(!out.length, mid + ': no message while it fails', out);
  globalThis.__CRASH = null; const lateFirst = how === 'late' && times === 1; if (lateFirst) late.flush(); await prc.settle('s1', M); ok(isDone() || isBefore(), mid + ': the next check ends it one way or the other', [row(), list(), read('school', `rcpt/fix/s1~${M}`)]);
  late.flush(); await prc.settle('s1', M); ok(isDone() || isBefore(), mid + ': a very late save cannot split it', [row(), list()]);
  const again = await go(q); ok(again.ok && isDone() && list().length === 2 && row().audit.length === 1, mid + ': sent again, done once', [again, row(), list()]); await quiet(mid);
}

group('the server stops at every step');
for (let stop = 1; stop <= 14; stop++) {   // from a certain save on, nothing is written any more, as if the process had died; two minutes later the lock is open
  reset(); net.ms = 0; const q = ask(); let n = 0; globalThis.__CRASH = (s, k) => ++n > stop ? 'down' : null; const r = await go(q); globalThis.__CRASH = null; const cut = n > stop; B.school.set(`rcpt/lock/s1~${M}`, String(Date.now() - 130e3));
  await prc.sweep(); await prc.settle('s1', M); ok(isDone() || isBefore(), `stopped after ${stop} saves: whole or nothing`, [r, row(), list()]); ok(!out.length, `stopped after ${stop} saves: no message`, out); B.school.delete(`rcpt/lock/s1~${M}`); const a = await go(q); ok(a.ok && isDone() && row().audit.length === 1, `stopped after ${stop} saves: sent again${cut ? '' : ' (was already complete)'}`, a); await quiet('stopped after ' + stop);
}

group('proof that the counter works, and the old behaviour is as it was');
reset(); { const p = P(); p[M].rows.s1.paid = 20000; put('ifadmin', 'c/payments', p); await prc.settle('s1', M); await prc.settle('s1', M); ok(out.some(u => /telegram/.test(u)) && out.some(u => /green-api/.test(u)), 'the ordinary way (just lowering the amount) does send Telegram and WhatsApp messages, and they are counted', out); expected = true; }
reset(); { const p = P(); p[M].rows.s2 = { ...ROW, paid: 20000 }; put('ifadmin', 'c/payments', p); const o = await prc.settle('s2', M); ok(o.issued[0]?.no === NEXT && list().length === 2 && out.length > 0, 'an ordinary payment still gets its receipt and message', o); expected = true; }
{ const src = readFileSync('netlify/lib/paycorrect.mjs', 'utf8'); ok(!/tgSend|sendPdf|deliver|whatsapp|activity|fetch\(|mail|resend/i.test(src.replace(/^\s*\/\/.*$/gm, '')), 'the correction file has no way to send'); }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
