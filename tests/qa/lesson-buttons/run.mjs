// The bot's lesson buttons (Reschedule, Clock in, Cancel, Register) for lessons with long keys: a moved lesson of a private
// student. Runs the REAL telegram-background function with in-memory data; Telegram is a stand-in that, like the real one,
// refuses button data over 64 bytes. All records are made up ("FX"); nothing is sent anywhere.
//   npm install
//   node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/lesson-buttons/run.mjs
process.env.TELEGRAM_BOT_TOKEN = 'fx-token';
const calls = [];
globalThis.fetch = async (u, o) => {
  const m = String(u).split('/').pop(), b = JSON.parse(o?.body || '{}'), rows = b.reply_markup?.inline_keyboard || [];
  const bad = rows.flat().some(x => x.callback_data != null && (Buffer.byteLength(x.callback_data) > 64 || !x.callback_data));
  calls.push({ m, b, bad });
  return new Response(JSON.stringify(bad ? { ok: false, error_code: 400, description: 'Bad Request: BUTTON_DATA_INVALID' } : { ok: true, result: { message_id: calls.length } }), { headers: { 'content-type': 'application/json' } });
};
const B = globalThis.__B = {}, store = n => (B[n] = B[n] || new Map());
const put = (n, k, v) => store(n).set(k, typeof v === 'string' ? v : JSON.stringify(v));
const get = (n, k) => JSON.parse(store(n).get(k) ?? 'null');

const { tgSecret, local } = await import('../../../netlify/lib/bot-core.mjs');
const { lessonData } = await import('../../../netlify/lib/teachbot.mjs');
const { default: bot } = await import('../../../netlify/functions/telegram-background.mjs');

const day = n => { const d = local(); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], wd = d => D[new Date(d + 'T00:00:00Z').getUTCDay()];
const PV = 'c-pv-00000000-1111-4222-8333-444444444444', CHAT = 900, orig = `${PV}|${day(2)}|19:00`;
put('ielts', 'u/fx-dir/profile', { role: 'admin', teacherId: 't-abdoulie', name: 'FX Director' });
put('school', 'classes', [
  { id: PV, label: 'FX Private (individual)', private: true, uids: [], teacherId: 't-abdoulie', schedule: `${wd(day(2))} 19:00–20:00` },
  { id: 'c-fx', label: 'FX Group', teacherId: 't-abdoulie', schedule: `${wd(day(1))} 16:00–17:30` }]);
put('school', 'teachers', [{ id: 't-abdoulie', name: 'FX Director' }]); put('school', 'students', []);
put('school', 'bot/links', { 'fx-dir': { chatId: CHAT, lang: 'en' } }); store('school').set(`bot/chat/${CHAT}`, 'fx-dir');
put('school', 'lessonchanges', { cancel: {}, extra: [], cover: {}, moves: { [orig]: { date: day(3), start: '17:30', end: '18:30' } } });

let fail = 0, up = 1; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
const secret = await tgSecret();
const send = async body => { calls.length = 0; await bot(new Request('http://fx.test', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': secret }, body: JSON.stringify({ update_id: up++, ...body }) })); };
const say = text => send({ message: { chat: { id: CHAT, type: 'private' }, from: { id: CHAT, language_code: 'en' }, text } });
const press = data => send({ callback_query: { id: 'q', data, from: { id: CHAT }, message: { chat: { id: CHAT, type: 'private' }, message_id: 5 } } });
const said = t => calls.some(c => !c.bad && String(c.b.text || '').includes(t));
await say('/menu');   // the menu is sent once before anything else

const movedKey = `${PV}|${day(3)}|17:30|m~${day(2)}~19:00`;
ok(Buffer.byteLength('mv:' + movedKey) > 64, 'the made-up moved lesson really has a key too long for a button');
await say('↪️ Reschedule a lesson');
ok(said('Which lesson do you want to move?') && !said('could not answer'), 'Reschedule answers with the list of lessons, not the error');
const list = calls.find(c => String(c.b.text || '').includes('Which lesson'))?.b.reply_markup.inline_keyboard.flat() || [];
const mv = list.find(b => b.text.includes('FX Private')), grp = list.find(b => b.text.includes('FX Group'));
ok(mv && grp, 'both the moved private lesson and the ordinary group lesson are listed');
ok(grp?.callback_data === `mv:c-fx|${day(1)}|16:00`, 'ordinary lessons keep the same button data as before (old messages still work)');

await press(mv?.callback_data); ok(said('Reschedule FX Private') && said('Which day?'), 'pressing the moved lesson opens that lesson');
await press('md:' + day(4)); await press('mt:18:00'); await press('mn:no');
const mvs = get('school', 'lessonchanges')?.moves || {};
ok(Object.keys(mvs).length === 1 && mvs[orig]?.date === day(4) && mvs[orig]?.start === '18:00', 'it is saved as one move of the original lesson');

const now = `${PV}|${day(4)}|18:00|m~${day(2)}~19:00`;
await press(lessonData('lx', now)); ok(said('Cancel FX Private'), 'Cancel finds the lesson');
await press(lessonData('ci', now)); ok(calls.some(c => String(c.b.text || '').startsWith('Too early')), 'Clock in finds the lesson');
for (const p of ['ci', 'ro', 'lx', 'mv']) ok(Buffer.byteLength(lessonData(p, now)) <= 64, `${p}: button data is within Telegram's limit`);
await press('mv:#' + day(4) + '|' + '0'.repeat(20)); ok(calls.some(c => String(c.b.text || '').includes('not on the timetable')), 'an unknown short key is refused politely');
console.log(fail ? `${fail} failed` : 'All passed'); process.exit(fail ? 1 : 0);
