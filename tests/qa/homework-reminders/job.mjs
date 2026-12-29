// The real reminder job (netlify/functions/reminders.mjs) with a local blobs server, made-up students and stand-ins for
// Telegram and WhatsApp, stepped through two days. Nothing leaves this computer.
//   node --import ./tests/qa/homework-upload/register.mjs tests/qa/homework-reminders/job.mjs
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
const S = getStore({ name: 'school', consistency: 'strong' }), U = getStore({ name: 'ielts', consistency: 'strong' });
const B1 = ['FX B1'], kid = (id, x = {}) => ({ id: 'fx-' + id, first: 'FX', last: id, status: 'active', classes: B1, uid: 'u-' + id, ...x });
const base = {
  students: [kid('en'), kid('ru'), kid('kk'), kid('done'), kid('claimed'), kid('left', { status: 'withdrawn' }), kid('frozen', { status: 'frozen' }), kid('finished', { status: 'finished' }), kid('otherclass', { classes: ['FX B2'] }), kid('cancelled'),
    kid('byphone', { uid: undefined }), kid('parent', { uid: undefined, parentPhone: '+7 700 000 00 01' })],
  teachers: [{ id: 't-1', name: 'FX Teacher', uid: 'u-teacher' }],
  classes: [{ id: 'c-1', label: 'FX B1', teacherId: 't-1', schedule: 'Tue, Thu 15:30–17:00' }, { id: 'c-2', label: 'FX B2', teacherId: 't-1', schedule: 'Tue 15:30–17:00' }],
  homework: [{ id: 'h1', classId: 'c-1', classLabel: 'FX B1', kind: 'hw', text: 'Workbook p. 24', due: '2027-01-12', time: '', at: '2027-01-08T10:00:00.000Z', checks: { 'fx-done': { s: 'done' }, 'fx-claimed': { s: 'claimed' } } }],
  cancels: { 'c-1|2027-01-12|15:30|fx-cancelled': { sid: 'fx-cancelled', date: '2027-01-12' } }, lessonchanges: {},
};
const chats = { 'u-en': 'en', 'u-ru': 'ru', 'u-kk': 'kk', 'u-done': 'en', 'u-claimed': 'en', 'u-left': 'en', 'u-frozen': 'en', 'u-finished': 'en', 'u-otherclass': 'en', 'u-cancelled': 'en', 'sid:fx-byphone': 'ru', 'u-teacher': 'en' };
for (const s of base.students) if (s.uid) await U.setJSON(`u/${s.uid}/profile`, { role: 'student', studentId: s.id, name: 'FX' });
await U.setJSON('u/u-teacher/profile', { role: 'teacher', teacherId: 't-1', name: 'FX Teacher' });
const { default: job } = await import('../../../netlify/functions/reminders.mjs');
const { saveLinks } = await import('../../../netlify/lib/bot-core.mjs');
class FakeDate extends RealDate { constructor(...a) { a.length ? super(...a) : super(at); } static now() { return at; } }
globalThis.Date = FakeDate;
const T = s => RealDate.parse(`2027-01-${s}:00+05:00`), want3 = ['en', 'ru', 'kk', 'fx-byphone', 'wa77000000001'];
async function fresh(x = {}) { at = T('11T12:00'); for (const [k, v] of Object.entries({ ...base, ...x })) await S.setJSON(k, v); await saveLinks(Object.fromEntries(Object.entries(chats).map(([u, lang]) => [u, { chatId: u.replace(/^(u-|sid:)/, ''), lang }]))); await S.delete('bot/sent/2027-01'); sent.length = 0; }
async function step(a, b, runs = 1) { for (let t = T(a); t <= T(b); t += 15 * 60000) { at = t + 4000; await Promise.all(Array.from({ length: runs }, () => job())); } }
const hw = () => sent.filter(x => x.text.includes('Workbook')), clock = t => new RealDate(t + 5 * 3600e3).toISOString().slice(8, 16);
const got = () => { const o = {}; for (const x of hw()) (o[clock(x.at)] = o[clock(x.at)] || []).push(x.to); for (const l of Object.values(o)) l.sort(); return o; };
let bad = 0; const same = (a, b, m) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) bad++; console.log((ok ? '✓ ' : '✗ ') + m + (ok ? '' : `\n    got ${JSON.stringify(a)}`)); };
const all = [...want3].sort(), old = [...want3, 'cancelled'].sort();   // old: the 5-hour rule also wrote the evening before to a student who had cancelled that lesson
const quiet = console.log; const mute = async f => { const e = console.error; console.log = () => {}; console.error = () => {}; try { await f(); } finally { console.log = quiet; console.error = e; } };

await fresh(); await mute(() => step('11T18:30', '14T16:00'));
same(got(), { '11T19:00': all, '12T12:30': all }, 'switch not set: 19:00 the evening before and 3 hours before, once each; only this class — not done, claimed, left, frozen, finished, another class, or a student who cancelled; a parent on WhatsApp too');
await fresh({ lessonchanges: { moves: { 'c-1|2027-01-12|15:30': { date: '2027-01-13', start: '18:00', end: '19:30' } } }, cancels: {} }); await mute(() => step('11T18:30', '14T16:00'));
same(got(), { '12T19:00': [...all, 'cancelled'].sort(), '13T15:00': [...all, 'cancelled'].sort() }, 'lesson moved to Wednesday 18:00: Tuesday 19:00 and Wednesday 15:00');
await fresh({ lessonchanges: { cancel: { 'c-1|2027-01-12|15:30': {} } }, cancels: {} }); await mute(() => step('11T18:30', '14T16:00'));
same(got(), { '13T19:00': [...all, 'cancelled'].sort(), '14T12:30': [...all, 'cancelled'].sort() }, 'lesson called off: before the next lesson instead');
await fresh(); await mute(() => step('11T18:45', '12T13:00', 2));
same(got(), { '11T19:00': all, '12T12:30': all }, 'the job runs twice at the same moment, every time: still once each');
await fresh(); process.env.HOMEWORK_REMINDERS_3H = 'off'; await mute(() => step('11T18:45', '12T11:45')); delete process.env.HOMEWORK_REMINDERS_3H; await mute(() => step('12T12:00', '12T15:30'));
same(got(), { '11T19:00': old, '12T10:30': all }, 'release after the 5-hour reminder went out: no second one that day');
await fresh(); process.env.HOMEWORK_REMINDERS_3H = 'off'; await mute(() => step('11T18:45', '12T10:15')); delete process.env.HOMEWORK_REMINDERS_3H; await mute(() => step('12T10:30', '12T15:30'));
same(got(), { '11T19:00': old, '12T12:30': all }, 'release just before the 5-hour reminder: the 3-hour one comes');
await fresh(); process.env.HOMEWORK_REMINDERS_3H = 'off'; await mute(() => step('11T18:45', '12T09:00')); delete process.env.HOMEWORK_REMINDERS_3H; await mute(() => step('12T14:00', '12T15:30'));
same(got(), { '11T19:00': old, '12T14:00': all }, 'release 90 minutes before a lesson, no 5-hour reminder sent: one reminder at once');
await fresh(); await mute(() => step('11T18:45', '12T12:45')); process.env.HOMEWORK_REMINDERS_3H = 'off'; await mute(() => step('12T13:00', '12T15:30')); delete process.env.HOMEWORK_REMINDERS_3H;
same(got(), { '11T19:00': all, '12T12:30': all }, 'switched off after the 3-hour reminder: no 5-hour one follows');
{ // 30 students; the job is stopped halfway through the evening messages, the next run goes on
  const many = Array.from({ length: 30 }, (_, i) => kid('m' + i, { uid: undefined, phone: '+7 701 000 00 ' + String(10 + i) }));
  await fresh({ students: many, cancels: {} }); dieAfter = 33; await mute(() => step('11T19:00', '11T19:00').catch(() => {})); dieAfter = Infinity; await mute(() => step('11T19:15', '11T20:45'));
  const n = {}; for (const x of sent) n[x.to + x.text] = (n[x.to + x.text] || 0) + 1;
  const twice = Object.values(n).filter(v => v > 1).length, missed = 60 - Object.keys(n).length;
  same([twice, missed <= 10], [0, true], `the job is stopped halfway (30 students): nobody gets a message twice (${missed} of 60 lost)`);
}
same([...other], [], 'no other address was called');
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
