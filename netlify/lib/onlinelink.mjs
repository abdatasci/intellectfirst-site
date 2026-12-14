// Online lessons (1 Dec 2026): students who join a lesson online get the lesson room link from the bot 15 minutes before.
// Who joins online:
//   - every student of a class marked "💻 Online class" (the teacher ticks it in the live room: classroom/online), or
//   - a student who said so for that lesson: after 📅 in the bot they tap "💻 Online · Thu 03.12 15:00" (toggle).
// The message has one button (14 Dec 2026): it opens the bot for a moment, which opens the room in the phone's own browser
// (Safari/Chrome) already signed in, because inside Telegram the camera does not work on iPhone/iPad.
// Sent once per lesson and student; the lesson-watch run every 5 minutes calls sendOnlineLinks().
//   store "school": online/plan { '<lessonKey>': { uids: [..] } } · online/sent { '<lessonKey>|<uid>': at } · bot/olx/<chatId>
import { getStore } from '@netlify/blobs';
import { tg, tgSend, doc, getLinks, getProfile, inClass, loadChanges } from './bot-core.mjs';
import { lessonsOn, today as todayStr } from './lessons.mjs';

const S = () => getStore({ name: 'school', consistency: 'strong' });
const SITE = 'https://intellectfirst.com';
const roomUrl = id => `${SITE}/me/#/room/${encodeURIComponent(id)}`;
const appUrl = id => `${SITE}/me/?go=room/${encodeURIComponent(id)}`;
const joinUrl = id => appUrl(id) + '&ext=1';   // the Mini App opens the room in the browser at once (me/app.js)
const DAY = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], kk: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'] };
const when = (l, lang) => `${(DAY[lang] || DAY.en)[new Date(l.date + 'T00:00:00Z').getUTCDay()]} ${l.date.slice(8)}.${l.date.slice(5, 7)} ${l.start}`;
const T = {
  en: { ask: '💻 Joining a lesson online? Tap it and I will send you the lesson link 15 minutes before (tap again to undo):', on: 'Online ✓ — the link comes 15 minutes before', off: 'Back to in person',
    link: (l) => `💻 Your online lesson starts in 15 minutes: ${l.label}, ${l.start}.\nOpen the lesson room: video, slides and chat on one page. Allow the camera and microphone when asked.`, b1: '▶ Join the lesson (opens in your browser)', b2: 'Open in Telegram' },
  ru: { ask: '💻 Будете на занятии онлайн? Нажмите на занятие — я пришлю ссылку за 15 минут до начала (нажмите ещё раз, чтобы отменить):', on: 'Онлайн ✓ — ссылка придёт за 15 минут', off: 'Снова очно',
    link: (l) => `💻 Ваше онлайн-занятие начнётся через 15 минут: ${l.label}, ${l.start}.\nОткройте комнату занятия: видео, слайды и чат на одной странице. Разрешите камеру и микрофон, когда браузер спросит.`, b1: '▶ Войти на занятие (откроется в браузере)', b2: 'Открыть в Telegram' },
  kk: { ask: '💻 Сабаққа онлайн қатысасыз ба? Сабақты басыңыз — сілтемені басталардан 15 минут бұрын жіберемін (бас тарту үшін қайта басыңыз):', on: 'Онлайн ✓ — сілтеме 15 минут бұрын келеді', off: 'Қайтадан бетпе-бет',
    link: (l) => `💻 Онлайн сабағыңыз 15 минуттан кейін басталады: ${l.label}, ${l.start}.\nСабақ бөлмесін ашыңыз: бейне, слайдтар және чат бір бетте. Браузер сұрағанда камера мен микрофонға рұқсат беріңіз.`, b1: '▶ Сабаққа кіру (браузерде ашылады)', b2: 'Telegram-да ашу' }
};
const tx = lang => T[lang] || T.ru;

async function plan() { return (await S().get('online/plan', { type: 'json' })) || {}; }

/** After 📅 in the student bot: buttons to say "I join this lesson online". ctx.lessons come from the bot context. */
export async function offerOnline(chatId, ctx, lang) {
  if (!ctx || ctx.role !== 'student' || !ctx.lessons?.length) return;
  const classes = await doc('classes'), P = await plan(), L = ctx.lessons.slice(0, 4).filter(l => !(classes.find(c => c.id === l.classId) || {}).online);
  if (!L.length) return;
  await S().setJSON('bot/olx/' + chatId, { keys: L.map(l => l.key), exp: Date.now() + 24 * 3600e3 });
  await tgSend(chatId, tx(lang).ask, { reply_markup: { inline_keyboard: L.map((l, i) => [{ text: `${(P[l.key]?.uids || []).includes(ctx.uid) ? '✅' : '💻'} ${l.label} · ${when(l, lang)}`.slice(0, 60), callback_data: 'ol:' + i }]) } });
}

/** ol:<i> toggles "online" for that lesson. */
export async function onlineCallback(q, uid, lang) {
  const chatId = q.message?.chat?.id, i = +String(q.data || '').slice(3);
  const st = await S().get('bot/olx/' + chatId, { type: 'json' }), key = st && st.exp > Date.now() && st.keys[i];
  if (!key || !uid) { await tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Please open 📅 again.', show_alert: true }).catch(() => {}); return; }
  const P = await plan(), e = P[key] || (P[key] = { uids: [] }), on = !e.uids.includes(uid);
  e.uids = on ? [...e.uids, uid] : e.uids.filter(x => x !== uid);
  const today = todayStr(); for (const k of Object.keys(P)) if ((k.split('|')[1] || '9999') < today) delete P[k];   // forget past lessons
  await S().setJSON('online/plan', P);
  await tg('answerCallbackQuery', { callback_query_id: q.id, text: on ? tx(lang).on : tx(lang).off }).catch(() => {});
  // redraw the buttons with the new ticks
  const kb = (q.message?.reply_markup?.inline_keyboard || []).map((row, j) => row.map(b => j === i ? { ...b, text: (on ? '✅' : '💻') + b.text.replace(/^(✅|💻)/, '') } : b));
  if (q.message) await tg('editMessageReplyMarkup', { chat_id: chatId, message_id: q.message.message_id, reply_markup: { inline_keyboard: kb } }).catch(() => {});
}

/** The students of a class with their bot chats: [{uid, chatId, lang}] (website accounts and phone-linked students). */
async function chatsOfClass(c, links, roster) {
  const out = new Map(), sids = new Set(roster.filter(s => inClass(c, s)).map(s => s.id));
  for (const [u, l] of Object.entries(links)) {
    if (!l?.chatId) continue;
    if (u.startsWith('sid:')) { if (sids.has(u.slice(4))) out.set(l.chatId, { uid: u, chatId: l.chatId, lang: l.lang || 'ru' }); continue; }
    if (u.startsWith('tid:')) continue;
    if ((c.uids || []).includes(u)) { out.set(l.chatId, { uid: u, chatId: l.chatId, lang: l.lang || 'ru' }); continue; }
    if (!sids.size) continue;
    const p = await getProfile(u).catch(() => null);
    if (p && p.role === 'student' && p.studentId && sids.has(p.studentId)) out.set(l.chatId, { uid: u, chatId: l.chatId, lang: l.lang || 'ru' });
  }
  return [...out.values()];
}

/** Every 5 minutes (lesson-watch): lessons starting in 10–16 minutes → the room link to their online students. */
export async function sendOnlineLinks(classes, links) {
  const now = Date.now(), date = todayStr();
  const soon = lessonsOn(classes, date, await loadChanges()).filter(l => !l.cancelled && !l.movedTo && (() => { const t = Date.parse(l.at) - now; return t <= 16 * 60000 && t > 9 * 60000; })());
  if (!soon.length) return 0;
  const P = await plan(), sent = (await S().get('online/sent', { type: 'json' })) || {}, roster = await doc('students');
  let n = 0;
  for (const l of soon) {
    const c = classes.find(x => x.id === l.classId); if (!c) continue;
    const planned = P[l.key]?.uids || [];
    if (!c.online && !planned.length) continue;
    for (const s of await chatsOfClass(c, links, roster)) {
      if (!c.online && !planned.includes(s.uid)) continue;
      const k = l.key + '|' + s.uid; if (sent[k]) continue;
      try { await tgSend(s.chatId, tx(s.lang).link(l), { reply_markup: { inline_keyboard: [[{ text: tx(s.lang).b1, web_app: { url: joinUrl(c.id) } }]] } }); sent[k] = now; n++; }
      catch (e) { console.error('online link', e.message); }
    }
  }
  for (const [k, at] of Object.entries(sent)) if (now - at > 3 * 86400e3) delete sent[k];
  await S().setJSON('online/sent', sent);
  return n;
}
