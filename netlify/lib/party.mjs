// IF Winter English Party: Game Night (Sat 26 Dec 2026, 16:00–20:15) — RSVP through the bot.
// Invitation with ✅ / ❌ buttons to every linked student (not left) and staff, in their bot language (EN, or RU for RU/KK).
// One answer per person (the other button changes it). RSVP closes Thu 24 Dec 18:00 Kostanay time.
// The director and the manager get an alert for each answer, /party (counts, names, pizza, "Paid for January ✔")
// and /party_export (CSV). Reminders (20 Dec 12:00, 25 Dec 18:00) and the admin's final count (26 Dec 10:00)
// go from the 15-minute reminders job (partyTick). State: school store 'party/gn2026'.
import { getStore } from '@netlify/blobs';
import { S, tg, tgSend, getLinks, getProfile, SCHOOL } from './bot-core.mjs';
import { isStaff, isAdminP } from './teachbot.mjs';

const KEY = 'party/gn2026';
const POSTER = (process.env.URL || 'https://intellectfirst.com').replace(/\/$/, '') + '/media/party/game-night-2026.jpg';
const CLOSE = '2026-12-24T18:00', STEPS = { remind: '2026-12-20T12:00', eve: '2026-12-25T18:00', final: '2026-12-26T10:00' };
const nowK = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 16);   // Kostanay, YYYY-MM-DDTHH:MM
const closed = () => nowK() >= CLOSE;
const L = l => (l === 'en' ? 'en' : 'ru');
const load = async () => (await S().get(KEY, { type: 'json' })) || { answers: {}, sent: {}, steps: {} };
const save = st => S().setJSON(KEY, st);
const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });

const BTN = { en: [[{ text: "✅ I'm coming", callback_data: 'gn:y' }, { text: "❌ Can't come", callback_data: 'gn:n' }]], ru: [[{ text: '✅ Я приду', callback_data: 'gn:y' }, { text: '❌ Не смогу', callback_data: 'gn:n' }]] };
const BTN_YES = { en: [[{ text: "✅ Yes, I'm coming", callback_data: 'gn:y' }, { text: "❌ Can't come", callback_data: 'gn:n' }]], ru: [[{ text: '✅ Да, приду', callback_data: 'gn:y' }, { text: '❌ Не смогу', callback_data: 'gn:n' }]] };
const T = {
  invite: {
    en: `❄️ IF Winter English Party: Game Night ❄️\n\nLet's say goodbye to 2026 together! 🎉\n📅 Saturday, 26 December\n🕓 16:00–20:15\n📍 IF Academy, ${SCHOOL.address}\n\n🎲 Board games and IF word games\n🍕 Pizza\n🎬 Movie night with popcorn\n🏆 Speak English, collect IF points, win prizes!\n\n🎟 Entry: 1,000 ₸ for pizza. FREE if you've paid for January with our December offer (until 25 Dec)!\n\nAre you coming? Tap a button below 👇`,
    ru: `❄️ Зимняя английская вечеринка IF: игровой вечер ❄️\n\nДавайте вместе проводим 2026 год! 🎉\n📅 Суббота, 26 декабря\n🕓 16:00–20:15\n📍 IF Academy, ул. Аль-Фараби 19, Костанай\n\n🎲 Настольные игры и игры на английском от IF\n🍕 Пицца\n🎬 Кино с попкорном\n🏆 Говорите по-английски, собирайте баллы IF и выигрывайте призы!\n\n🎟 Вход: 1 000 ₸ на пиццу. БЕСПЛАТНО, если вы оплатили январь по декабрьской акции (до 25 декабря)!\n\nВы придёте? Нажмите кнопку ниже 👇`
  },
  yes: { en: 'Great, see you on 26 December at 16:00! 🎉 You can bring your favourite board game.\nChanged your plans? Just tap the other button.', ru: 'Отлично, ждём вас 26 декабря в 16:00! 🎉 Можно взять с собой любимую настольную игру.\nПланы изменились? Просто нажмите другую кнопку.' },
  no: { en: 'Thanks for letting us know! We\'ll miss you 💙 If your plans change, tap "I\'m coming".', ru: 'Спасибо, что предупредили! Будем скучать 💙 Если планы изменятся, нажмите «Я приду».' },
  closed: { en: `Registration is closed. Please message the manager: ${SCHOOL.telegram} or WhatsApp ${SCHOOL.whatsapp}.`, ru: `Регистрация закрыта. Напишите менеджеру: ${SCHOOL.telegram} или WhatsApp ${SCHOOL.whatsapp}.` },
  remindYes: { en: '⏰ IF Game Night is in 6 days: Saturday 26 December, 16:00! Still coming?\nIf your plans changed, please tap "Can\'t come" so we order the right amount of pizza 🍕', ru: '⏰ До игрового вечера IF 6 дней: суббота, 26 декабря, 16:00! Вы всё ещё с нами?\nЕсли планы изменились, нажмите «Не смогу», чтобы мы заказали нужное количество пиццы 🍕' },
  remindNone: { en: "⏰ Don't forget to tell us: are you coming to IF Game Night on Saturday 26 December?", ru: '⏰ Не забудьте ответить: придёте ли вы на игровой вечер IF в субботу, 26 декабря?' },
  eve: { en: 'See you tomorrow at 16:00 at IF! 🎲🍕 Bring good mood (and a board game, if you like).', ru: 'Ждём вас завтра в 16:00 в IF! 🎲🍕 Берите хорошее настроение (и настольную игру, если хотите).' }
};

/** Everyone invited: linked accounts of students who have not left, and staff. {uid, chatId, lang, name, username, sid, staff} */
export async function recipients() {
  const links = await getLinks(), St = (await A().get('c/students', { type: 'json' })) || {}, out = [];
  await Promise.all(Object.entries(links).map(async ([uid, l]) => {
    if (!l || !l.chatId) return;
    const p = await getProfile(uid).catch(() => null); if (!p) return;
    const staff = isStaff(p), sid = p.studentId || '', s = sid && St[sid];
    if (!staff && !(s && s.st !== 'left')) return;
    out.push({ uid, chatId: l.chatId, lang: L(l.lang), name: (s && s.n) || p.name || '', username: l.username || '', sid, staff, admin: isAdminP(p), phone: (s && (s.ph || s.pph)) || p.phone || '' });
  }));
  return out;
}
const sendTo = (r, text, kb) => tgSend(r.chatId, text, kb ? { reply_markup: { inline_keyboard: kb } } : {});

/** Send the invitation (poster + text + buttons) to everyone not yet invited. {dry:true} only counts. */
export async function sendInvite({ dry = false, only = null } = {}) {
  const R = (await recipients()).filter(r => !only || only.includes(r.uid)), st = await load(), todo = R.filter(r => !st.sent[r.uid]);
  if (dry) return { total: R.length, toSend: todo.length, students: R.filter(r => !r.staff).length, staff: R.filter(r => r.staff).length, en: todo.filter(r => r.lang === 'en').length, ru: todo.filter(r => r.lang === 'ru').length };
  let ok = 0; const failed = [];
  for (const r of todo) {
    try {
      await tg('sendPhoto', { chat_id: r.chatId, photo: POSTER, caption: T.invite[r.lang], reply_markup: { inline_keyboard: BTN[r.lang] } });
      st.sent[r.uid] = new Date().toISOString(); ok++;
    } catch (e) {
      try { await sendTo(r, T.invite[r.lang], BTN[r.lang]); st.sent[r.uid] = new Date().toISOString(); ok++; } catch (e2) { failed.push({ uid: r.uid, error: e2.message }); }
    }
    if (ok % 20 === 0) await save(st);
  }
  await save(st);
  return { sent: ok, failed, total: R.length };
}

async function janPaid() {
  const P = (await A().get('c/payments', { type: 'json' })) || {}, rows = (P['2027-01'] || {}).rows || {}, out = {};
  for (const [sid, r] of Object.entries(rows)) if (r && +r.paid > 0 && (!r.d || r.d <= '2026-12-25')) out[sid] = true;
  return out;
}

/** Counts and lists for the admin. */
export async function summary() {
  const [R, st, jan] = await Promise.all([recipients(), load(), janPaid()]);
  const by = Object.fromEntries(R.map(r => [r.uid, r])), yes = [], no = [], none = [];
  for (const r of R) { const a = st.answers[r.uid]; (a && a.a === 'y' ? yes : a && a.a === 'n' ? no : none).push(r); }
  for (const [uid, a] of Object.entries(st.answers)) if (!by[uid]) (a.a === 'y' ? yes : no).push({ uid, name: a.name, username: a.username, sid: a.sid, staff: a.staff });
  const pizza = Math.ceil(yes.length / 3);
  const line = r => `• ${r.name || '—'}${r.username ? ' @' + r.username : ''}${r.staff ? ' (staff)' : r.sid && jan[r.sid] ? ' — Paid for January ✔' : r.staff ? '' : ' — 1 000 ₸'}`;
  const text = `🎲 IF Game Night – 26 December\n✅ Coming: ${yes.length}\n❌ Can't come: ${no.length}\n⏳ No answer yet: ${none.length}\n🍕 Pizza to order (1 large per 3 people, staff included): ${pizza}\n` +
    `${closed() ? '🔒 RSVP closed' : '🔓 RSVP open until Thu 24 Dec 18:00'}\n\n✅ COMING (${yes.length})\n${yes.map(line).join('\n') || '—'}\n\n❌ CAN'T COME (${no.length})\n${no.map(line).join('\n') || '—'}\n\n⏳ NO ANSWER (${none.length})\n${none.map(r => `• ${r.name || '—'}${r.staff ? ' (staff)' : ''}`).join('\n') || '—'}`;
  return { text, yes, no, none, pizza, jan, answers: st.answers, recipients: R };
}
async function toAdmins(text) {
  for (const r of (await recipients()).filter(x => x.admin)) await tgSend(r.chatId, text).catch(() => {});
}
async function sendLong(chatId, text) { for (let i = 0; i < text.length; i += 3900) await tgSend(chatId, text.slice(i, i + 3900)); }

/** /party for the director and the manager. */
export async function sendSummary(chatId) { await sendLong(chatId, (await summary()).text); }
/** /party_export: CSV file. */
export async function sendExport(chatId) {
  const { yes, no, none, jan, answers } = await summary(), q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['name', 'username', 'phone', 'answer', 'time of answer', 'staff', 'paid for January']];
  for (const [list, lab] of [[yes, 'coming'], [no, "can't come"], [none, 'no answer']]) for (const r of list) { const a = answers[r.uid] || {}; rows.push([r.name, r.username ? '@' + r.username : '', r.phone || '', lab, a.at ? new Date(Date.parse(a.at) + 5 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : '', r.staff ? 'yes' : '', r.sid && jan[r.sid] ? 'yes' : '']); }
  const csv = '﻿' + rows.map(r => r.map(q).join(',')).join('\n');
  const tok = process.env.TELEGRAM_BOT_TOKEN, fd = new FormData();
  fd.append('chat_id', String(chatId)); fd.append('caption', `IF Game Night RSVPs · ${yes.length} coming`);
  fd.append('document', new Blob([csv], { type: 'text/csv' }), 'IF-Game-Night-RSVP.csv');
  await fetch(`https://api.telegram.org/bot${tok}/sendDocument`, { method: 'POST', body: fd });
}

/** ✅ / ❌ under the invitation or a reminder. */
export async function partyCallback(q) {
  const chatId = q.message?.chat?.id, links = await getLinks(), ent = Object.entries(links).find(([, l]) => l.chatId === chatId);
  const uid = ent?.[0], lang = L(ent?.[1]?.lang), a = q.data === 'gn:y' ? 'y' : 'n';
  if (closed()) { await tg('answerCallbackQuery', { callback_query_id: q.id }).catch(() => {}); await tgSend(chatId, T.closed[lang]); return; }
  if (!uid) { await tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Please connect your IF account first.' }).catch(() => {}); return; }
  const st = await load(), prev = st.answers[uid];
  await tg('answerCallbackQuery', { callback_query_id: q.id, text: a === 'y' ? '✅' : '❌' }).catch(() => {});
  if (prev && prev.a === a) { await tgSend(chatId, a === 'y' ? T.yes[lang] : T.no[lang]); return; }
  const p = await getProfile(uid).catch(() => null), St = (await A().get('c/students', { type: 'json' })) || {}, s = p?.studentId && St[p.studentId];
  st.answers[uid] = { a, at: new Date().toISOString(), name: (s && s.n) || p?.name || '', username: ent[1].username || q.from?.username || '', sid: p?.studentId || '', staff: isStaff(p), ...(prev ? { was: prev.a } : {}) };
  await save(st);
  await tgSend(chatId, a === 'y' ? T.yes[lang] : T.no[lang]);
  const total = Object.values(st.answers).filter(x => x.a === 'y').length, x = st.answers[uid];
  await toAdmins(`${a === 'y' ? '✅ COMING' : '❌ NOT COMING'} – ${x.name || '—'}${x.username ? ', @' + x.username : ''}${prev ? ' (changed)' : ''}   (total coming: ${total})`);
}

/** From the reminders job every 15 minutes: each step once, at or after its time. */
export async function partyTick() {
  const now = nowK(), st = await load(); st.steps = st.steps || {};
  const due = Object.entries(STEPS).filter(([k, t]) => now >= t && !st.steps[k] && now < t.slice(0, 10) + 'T23:59');
  if (!due.length) return 0;
  const R = await recipients(); let n = 0;
  for (const [k] of due) {
    st.steps[k] = new Date().toISOString(); await save(st);
    if (k === 'remind') {
      for (const r of R) { const a = st.answers[r.uid]; if (a && a.a === 'n') continue; await sendTo(r, a ? T.remindYes[r.lang] : T.remindNone[r.lang], a ? BTN_YES[r.lang] : BTN[r.lang]).then(() => n++).catch(() => {}); }
      st.remindAt = st.steps[k]; await save(st);
    }
    if (k === 'eve') for (const r of R) if ((st.answers[r.uid] || {}).a === 'y') await sendTo(r, T.eve[r.lang]).then(() => n++).catch(() => {});
    if (k === 'final') { const S1 = await summary(); await toAdmins(`🎲 Game Night today at 16:00 — final count\n✅ Coming: ${S1.yes.length}\n🍕 Pizza to order: ${S1.pizza}\n\nSend /party for the door list.`); }
  }
  return n;
}
