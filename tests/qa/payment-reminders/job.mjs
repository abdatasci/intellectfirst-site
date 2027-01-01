// Automatic payment reminders are paused unless PAYMENT_REMINDERS = on (payReminders() in netlify/lib/bot-core.mjs).
// The real reminder job with a local blobs server, made-up students and stand-ins for Telegram and WhatsApp, stepped through
// 2–12 January 2027 three times: switched on, paused, paused and then on again. Nothing leaves this computer.
//   node --import ./tests/qa/homework-upload/register.mjs tests/qa/payment-reminders/job.mjs
import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { BlobsServer } from '@netlify/blobs/server'; import { getStore } from '@netlify/blobs';
const RealDate = Date, real = globalThis.fetch;
const srv = new BlobsServer({ directory: mkdtempSync(join(tmpdir(), 'hwr-')), token: 'fx' }), { port } = await srv.start(), edge = `http://localhost:${port}`;
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: edge, uncachedEdgeURL: edge, token: 'fx', siteID: 'fx' })).toString('base64');
for (const k of Object.keys(process.env)) if (/^WA_|KASPI|RESEND|ANTHROPIC/i.test(k)) delete process.env[k];
Object.assign(process.env, { TELEGRAM_BOT_TOKEN: '1:fx', WA_INSTANCE: 'fx', WA_TOKEN: 'fx' });
let at = 0, dieAfter = Infinity, line = Promise.resolve(); const sent = [], other = new Set(), ETAG = {};
const one = f => { const r = line.then(f); line = r.catch(() => {}); return r; };
globalThis.fetch = async (u, o) => {
  const s = String(u.url || u);
  // as in homework-upload/run.mjs: the local server's conditional write is made atomic, and its reads get their ETag back
  if (s.startsWith(edge)) return one(async () => {
    if (sent.length >= dieAfter) throw new Error('the job was stopped');
    const k = s.split('?')[0], r = await real(u, o), m = ((o && o.method) || 'GET').toUpperCase();
    if (m === 'PUT' && r.ok) ETAG[k] = r.headers.get('etag');
    if (m !== 'GET' || !r.ok || !ETAG[k]) return r;
    const h = new Headers(r.headers); h.set('etag', ETAG[k]); return new Response(r.body, { status: r.status, headers: h });
  });
  const tg = s.match(/api\.telegram\.org\/bot[^/]+\/(\w+)/), b = (() => { try { return JSON.parse(o.body); } catch { return {}; } })();
  if (tg) { if (tg[1] === 'sendMessage') sent.push({ at, to: String(b.chat_id), text: b.text }); return Response.json({ ok: true, result: tg[1] === 'getWebhookInfo' ? {} : { message_id: sent.length } }); }
  if (/green-api/.test(s)) { sent.push({ at, to: 'wa' + String(b.chatId || '').replace(/\D/g, ''), text: b.message || '' }); return Response.json({ idMessage: 'fx' }); }
  other.add(new URL(s).host); return Response.json({}, { status: 503 });
};
const S = getStore({ name: 'school', consistency: 'strong' }), U = getStore({ name: 'ielts', consistency: 'strong' }), A = getStore({ name: 'ifadmin', consistency: 'strong' });
const kid = (id, cls, x = {}) => ({ id: 'fx-' + id, first: 'FX', last: id, status: 'active', classes: [cls], uid: 'u-' + id, ...x });
const docs = {
  // month, parent: a payment row due on 8 January; parent: no account, WhatsApp only
  students: [kid('pk1', 'FX Group 1'), kid('pk2', 'FX Group 2'), kid('month', 'FX Group 3')],
  teachers: [{ id: 't-1', name: 'FX Teacher', uid: 'u-teacher' }, { id: 't-abdoulie', name: 'FX Director', uid: 'u-director' }],
  classes: [{ id: 'c-g1', group: 'g1', label: 'FX Group 1', teacherId: 't-1', schedule: 'Tue, Thu 15:30–17:00' }, { id: 'c-g2', group: 'g2', label: 'FX Group 2', teacherId: 't-1', schedule: 'Tue, Thu 15:30–17:00' },
    { id: 'c-g3', group: 'g3', label: 'FX Group 3', teacherId: 't-1', schedule: 'Wed 15:30–17:00' },
    { id: 'c-pv-1', label: 'FX Private (individual)', private: true, teacherId: 't-abdoulie', uids: ['u-private'], schedule: 'Mon 12:00–13:00', pay: { pkg: 8, done: 7, asOf: '2027-01-01', fee: 50000 } }],
  homework: [{ id: 'h1', classId: 'c-g1', classLabel: 'FX Group 1', kind: 'hw', text: 'Workbook p. 24', due: '2027-01-05', time: '', at: '2027-01-01T10:00:00.000Z', checks: {} }], lessonchanges: {},
};
const jan = ['05', '07', '12', '14', '19', '21', '26', '28'].map(d => '2027-01-' + d);
const held1 = ['2026-12-01', '2026-12-03', '2026-12-08', '2026-12-10', '2026-12-15', '2026-12-17', '2026-12-22', '2026-12-24'], held2 = held1.slice(2);   // group 1 pays on 5 January, group 2 on 12 January
const admin = { groups: { g1: { n: 'FX Group 1', dates: [...held1, ...jan], ps: held1[0] }, g2: { n: 'FX Group 2', dates: [...held2, ...jan], ps: held2[0] }, g3: { n: 'FX Group 3', dates: [] } }, students: { 'fx-pk1': { n: 'FX pk1', st: 'active', g: 'g1' }, 'fx-pk2': { n: 'FX pk2', st: 'active', g: 'g2' }, 'fx-month': { n: 'FX month', st: 'active', g: 'g3' }, 'fx-parent': { n: 'FX parent', st: 'active', g: 'g3', pph: '+7 700 000 00 01' } },
  attendance: {}, payments: { '2027-01': { rows: Object.fromEntries(['fx-month', 'fx-parent'].map(id => [id, { due: 30000, paid: 0, dd: '2027-01-08' }])) } } };
for (const u of ['pk1', 'pk2', 'month', 'private']) await U.setJSON(`u/u-${u}/profile`, { role: 'student', studentId: u === 'private' ? '' : 'fx-' + u, name: 'FX' });
await U.setJSON('u/u-teacher/profile', { role: 'teacher', teacherId: 't-1', name: 'FX Teacher' });
await U.setJSON('u/u-director/profile', { role: 'admin', teacherId: 't-abdoulie', name: 'FX Director' });
await U.setJSON('directory', { 'u-private': { name: 'FX Private', role: 'student' } });
const { default: job } = await import('../../../netlify/functions/reminders.mjs');
const { saveLinks } = await import('../../../netlify/lib/bot-core.mjs');
class FakeDate extends RealDate { constructor(...a) { a.length ? super(...a) : super(at); } static now() { return at; } }
globalThis.Date = FakeDate;
const T = s => RealDate.parse(`2027-01-${s}:00+05:00`), say = console.log;
const allNotes = async () => { const o = []; for (const b of (await S.list()).blobs) { if (/^bot\/(sent|paysoon)/.test(b.key)) continue; const t = await S.get(b.key); if (t && t.includes('💳')) o.push(b.key); } for (const b of (await U.list()).blobs) { const t = await U.get(b.key); if (t && t.includes('💳')) o.push(b.key); } return o; };
async function run(...parts) {
  at = T('02T08:00'); sent.length = 0;
  for (const b of (await S.list()).blobs) await S.delete(b.key);
  for (const b of (await U.list()).blobs) if (/note/i.test(b.key)) await U.delete(b.key);
  for (const [k, v] of Object.entries(docs)) await S.setJSON(k, v);
  for (const [k, v] of Object.entries(admin)) await A.setJSON('c/' + k, v);
  await saveLinks(Object.fromEntries(['pk1', 'pk2', 'month', 'private', 'teacher', 'director'].map(u => ['u-' + u, { chatId: u, lang: 'en' }])));
  console.log = () => {}; const e = console.error, errs = []; console.error = (...a) => errs.push(a.join(' '));
  try { for (const [a, b, on] of parts) { if (on === undefined) delete process.env.PAYMENT_REMINDERS; else process.env.PAYMENT_REMINDERS = on; for (let t = T(a); t <= T(b); t += 15 * 60000) { const h = new RealDate(t + 5 * 3600e3).getUTCHours(); if (h < 9 || h > 20) continue; at = t + 4000; await job(); } } } finally { console.log = say; console.error = e; }
  const fam = sent.filter(x => x.to !== 'teacher' && x.to !== 'director'), day = x => new RealDate(x.at + 5 * 3600e3).toISOString().slice(8, 10);
  return { pay: fam.filter(x => x.text.includes('💳')).map(x => `${day(x)} ${x.to}`).sort(), rest: fam.filter(x => !x.text.includes('💳')).map(x => `${x.at} ${x.to} ${x.text}`).sort(), dir: sent.filter(x => x.to === 'director' && x.text.includes('Your private student')).map(x => x.text), notes: await allNotes(), errs };
}
let bad = 0; const same = (a, b, m) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) bad++; say((ok ? '✓ ' : '✗ ') + m + (ok ? '' : `\n    got ${JSON.stringify(a)}`)); };

const on = await run(['02T09:45', '12T13:00', 'on']);
same(on.pay, ['02 pk1', '03 private', '04 private', '05 month', '05 pk2', '05 wa77000000001', '08 month', '08 wa77000000001', '09 pk2', '11 month', '11 wa77000000001'].sort(), 'switched on: packages 7 and 3 days before, monthly 3 days before, on the day and 3 days after, the private package (the test can see them all)');
same(on.notes.length > 0, true, 'switched on: they are in the website notifications too');
const off = await run(['02T09:45', '12T13:00']);
same(off.pay, [], 'paused (no variable set): no payment message on Telegram or WhatsApp to any student or parent');
same(off.notes, [], 'paused: no payment message in the website notifications');
same([off.rest.length > 0, off.rest.some(x => x.includes('Workbook'))], [true, true], 'paused: lesson and homework reminders still go out');
same(off.rest, on.rest, 'paused: those reminders are exactly the same as before, to the minute');
same(off.dir.map(x => /package finished|1 lesson left/.test(x) && /paused, so they have not been told/.test(x)), [true, true], 'paused: the director still hears about the private package, and that the student was not told');
const back = await run(['02T09:45', '08T09:00'], ['08T09:15', '12T13:00', 'on']);
same(back.pay, ['08 month', '08 private', '08 wa77000000001', '09 pk2', '11 month', '11 wa77000000001'].sort(), 'on again on 8 January: from then on as usual, nothing missed is sent late except the private package that is still unpaid');
same([...on.errs, ...off.errs, ...back.errs], [], 'no errors in the job');
same([...other], [], 'no other address was called');
say(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
