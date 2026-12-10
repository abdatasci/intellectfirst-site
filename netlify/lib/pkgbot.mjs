// "🔔 Package reminder" in the staff bot (the director, 30 Nov 2026): tell one of the director's individual students
// that a lesson is the last of their package and when to pay for the next one, e.g.
//   "Your lesson on Thursday 03.12 is lesson 8/8, the last of your package. Please pay for the new package before Sunday 06.12."
// It goes to the student's (and parent's) Telegram chats with the bot AND to the notifications in their website account.
// Steps: pick the student → the last lesson (their next lessons from the timetable) → the package size → pay before
// (their lessons after it, or "before the next lesson") → see the message → Send.
//   callbacks: nb (list) · nb:<class> · nl:<class>:<date> · nz:<class>:<date>:<size> · nd:<class>:<date>:<size>:<payBy|n> · ns (send) · nx (close)
//   store "school": bot/nb/<chatId> (the message waiting to be sent) · bot/nb-log (what was sent)
import { getStore } from '@netlify/blobs';
import { tg, tgSend, doc, getLinks, getProfile, addNote, loadChanges, DIRECTOR_TID, isIndividualClass } from './bot-core.mjs';
import { lessonsOn } from './lessons.mjs';

const S = () => getStore({ name: 'school', consistency: 'strong' });
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const dm = d => d.slice(8, 10) + '.' + d.slice(5, 7);
const DAY = { en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ru: ['воскресенье', 'понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу'], kk: ['жексенбі', 'дүйсенбі', 'сейсенбі', 'сәрсенбі', 'бейсенбі', 'жұма', 'сенбі'] };
const RU_ON = ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'];
const dow = d => new Date(d + 'T00:00:00Z').getUTCDay();
const short = d => DAY.en[dow(d)].slice(0, 3) + ' ' + dm(d);
const answer = (q, text, alert) => q.id ? tg('answerCallbackQuery', { callback_query_id: q.id, text, show_alert: !!alert }).catch(() => {}) : null;
const edit = (q, text, kb) => q.message?.message_id ? tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text, reply_markup: kb || { inline_keyboard: [] } }).catch(() => tgSend(q.message.chat.id, text, { reply_markup: kb })) : tgSend(q.message.chat.id, text, { reply_markup: kb });

export const NB_BUTTON = '🔔 Package reminder';
export const isNbData = d => /^(nb$|nb:|nl:|nz:|nd:|ns$|nx$)/.test(String(d || ''));

const TXT = {
  en: (f, last, n, by) => `🔔 Hi ${f}! A reminder: your lesson on ${DAY.en[dow(last)]} ${dm(last)} is lesson ${n}/${n}, the last of your package.\nPlease pay for the new package ${by ? `before ${DAY.en[dow(by)]} ${dm(by)}` : 'before your next lesson'}. Thank you!\n— Abdoulie, IF Academy`,
  kk: (f, last, n, by) => `🔔 Сәлеметсіз бе, ${f}! Еске саламын: ${dm(last)} (${DAY.kk[dow(last)]}) сабағы — ${n}/${n}, пакеттегі соңғы сабақ.\nЖаңа пакетті ${by ? `${dm(by)} (${DAY.kk[dow(by)]}) дейін` : 'келесі сабаққа дейін'} төлеңіз. Рақмет!\n— Abdoulie, IF Academy`
};
// ru: «до» + the day in the genitive
const RU_GEN = ['воскресенья', 'понедельника', 'вторника', 'среды', 'четверга', 'пятницы', 'субботы'];
TXT.ru = (f, last, n, by) => `🔔 Здравствуйте, ${f}! Напоминаю: занятие ${RU_ON[dow(last)]} ${dm(last)} — ${n}/${n}, последнее в вашем пакете.\nПожалуйста, оплатите новый пакет ${by ? `до ${RU_GEN[dow(by)]} ${dm(by)}` : 'до следующего занятия'}. Спасибо!\n— Abdoulie, IF Academy`;

/** The director's individual students: [{cls, name, first, uids, sids}] */
export async function myStudents() {
  const [classes, roster, dir] = await Promise.all([doc('classes'), doc('students'), getStore({ name: 'ielts', consistency: 'strong' }).get('directory', { type: 'json' }).catch(() => null)]);
  const out = [];
  for (const c of classes) {
    if (!isIndividualClass(c) || c.teacherId !== DIRECTOR_TID || c.left || c.paused) continue;
    const sids = Array.isArray(c.studentIds) ? c.studentIds : [], uids = [...(c.uids || [])];
    let name = String(c.label || '').replace(/\s*\(individual.*$/i, '').trim();
    for (const sid of sids) { const r = roster.find(x => x.id === sid); if (r) { if (/withdrawn|finished/i.test(r.status || '')) continue; name = `${r.first || ''} ${r.last || ''}`.trim() || name; if (r.uid) uids.push(r.uid); } }
    if (!name && uids[0]) name = (dir || {})[uids[0]]?.name || 'Student';
    out.push({ cls: c.id, name, first: name.split(/\s+/)[0] || name, uids: [...new Set(uids)], sids });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
/** Where the message goes: Telegram chats (student + parents) and website accounts. */
export async function targets(st) {
  const links = await getLinks(), chats = new Map(), accounts = new Set(st.uids);
  for (const [u, l] of Object.entries(links)) {
    if (!l?.chatId) continue;
    if (st.uids.includes(u)) { chats.set(l.chatId, l.lang || 'ru'); continue; }
    if (st.sids.some(s => u === 'sid:' + s)) { chats.set(l.chatId, l.lang || 'ru'); continue; }
    if (u.startsWith('sid:') || u.startsWith('tid:') || !st.sids.length) continue;
    const p = await getProfile(u).catch(() => null);
    if (p?.studentId && st.sids.includes(p.studentId)) { chats.set(l.chatId, l.lang || 'ru'); accounts.add(u); }
  }
  return { chats: [...chats.entries()].map(([chatId, lang]) => ({ chatId, lang })), accounts: [...accounts] };
}
/** The class's lessons from today on (cancelled and moved ones left out). */
async function upcoming(clsId, days = 35) {
  const classes = await doc('classes'), c = classes.find(x => x.id === clsId), CH = await loadChanges(), out = [];
  if (!c) return out;
  for (let i = 0; i <= days; i++) { const d = addDays(today(), i); for (const l of lessonsOn([c], d, CH)) if (!l.cancelled && !l.movedTo) out.push(d); }
  return [...new Set(out)];
}

export async function nbCallback(q, p) {
  const data = String(q.data || ''), chatId = q.message?.chat?.id;
  if (!p || p.role !== 'admin' || p.teacherId !== DIRECTOR_TID) { await answer(q, 'Only the director can send package reminders.', true); return true; }
  if (data === 'nx') { await S().delete('bot/nb/' + chatId).catch(() => {}); await answer(q, ''); await edit(q, '🔔 Closed.'); return true; }
  if (data === 'nb') {
    await answer(q, '');
    const L = await myStudents(), rows = [];
    for (const s of L) { const t = await targets(s); rows.push([{ text: `${t.chats.length ? '✈️' : t.accounts.length ? '🌐' : '⚪'} ${s.name}`.slice(0, 60), callback_data: 'nb:' + s.cls }]); }
    rows.push([{ text: '✖ Close', callback_data: 'nx' }]);
    const txt = `🔔 Package reminder — which student?\n✈️ on the bot (+ account) · 🌐 website account only · ⚪ not connected`;
    if (q.id) await edit(q, txt, { inline_keyboard: rows }); else await tgSend(chatId, txt, { reply_markup: { inline_keyboard: rows } });
    return true;
  }
  if (data.startsWith('nb:')) {
    const cls = data.slice(3), st = (await myStudents()).find(x => x.cls === cls), U = await upcoming(cls);
    await answer(q, '');
    if (!st) { await edit(q, 'Student not found.'); return true; }
    if (!U.length) { await edit(q, `${st.name} has no lessons on the timetable in the next 5 weeks.`, { inline_keyboard: [[{ text: '↩ Back', callback_data: 'nb' }]] }); return true; }
    const rows = []; for (let i = 0; i < Math.min(U.length, 8); i += 2) rows.push(U.slice(i, i + 2).map(d => ({ text: short(d), callback_data: `nl:${cls}:${d}` })));
    rows.push([{ text: '↩ Back', callback_data: 'nb' }, { text: '✖ Close', callback_data: 'nx' }]);
    await edit(q, `🔔 ${st.name}\nWhich lesson is the LAST of the package?`, { inline_keyboard: rows }); return true;
  }
  if (data.startsWith('nl:')) {
    const [, cls, d] = data.split(':'); await answer(q, '');
    await edit(q, `🔔 Last lesson: ${short(d)}. Which lesson number is it?`, { inline_keyboard: [[8, 12, 16].map(n => ({ text: `${n}/${n}`, callback_data: `nz:${cls}:${d}:${n}` })), [{ text: '↩ Back', callback_data: 'nb:' + cls }]] });
    return true;
  }
  if (data.startsWith('nz:')) {
    const [, cls, d, n] = data.split(':'), U = (await upcoming(cls)).filter(x => x > d).slice(0, 4); await answer(q, '');
    const rows = [U.map(x => ({ text: 'before ' + short(x), callback_data: `nd:${cls}:${d}:${n}:${x}` }))].filter(r => r.length);
    for (let i = 1; i <= 5; i++) { const x = addDays(d, i); if (!U.includes(x) && dow(x) === 0) rows.push([{ text: 'before Sunday ' + dm(x), callback_data: `nd:${cls}:${d}:${n}:${x}` }]); }
    rows.push([{ text: 'before the next lesson (no date)', callback_data: `nd:${cls}:${d}:${n}:n` }], [{ text: '↩ Back', callback_data: `nl:${cls}:${d}` }]);
    await edit(q, `🔔 Last lesson ${short(d)} = ${n}/${n}. Pay for the new package before…`, { inline_keyboard: rows.map(r => r.slice(0, 2)) });
    return true;
  }
  if (data.startsWith('nd:')) {
    const [, cls, d, n, by0] = data.split(':'), by = by0 === 'n' ? '' : by0, st = (await myStudents()).find(x => x.cls === cls);
    await answer(q, ''); if (!st) { await edit(q, 'Student not found.'); return true; }
    const t = await targets(st), langs = [...new Set(t.chats.map(c => c.lang))];
    await S().setJSON('bot/nb/' + chatId, { cls, d, n: +n, by, at: Date.now() });
    const where = [t.chats.length ? `Telegram (${t.chats.length} chat${t.chats.length > 1 ? 's' : ''})` : '', t.accounts.length ? 'website account' : ''].filter(Boolean).join(' + ') || 'nowhere: not connected';
    await edit(q, `🔔 To ${st.name} · ${where}\n\n${TXT[langs[0] && TXT[langs[0]] ? langs[0] : 'ru'](st.first, d, +n, by)}`, { inline_keyboard: [[{ text: '✅ Send', callback_data: 'ns' }, { text: '↩ Change', callback_data: `nz:${cls}:${d}:${n}` }], [{ text: '✖ Cancel', callback_data: 'nx' }]] });
    return true;
  }
  if (data === 'ns') {
    const w = await S().get('bot/nb/' + chatId, { type: 'json' });
    if (!w || Date.now() - w.at > 3600e3) { await answer(q, 'Expired. Start again.', true); return true; }
    const st = (await myStudents()).find(x => x.cls === w.cls); if (!st) { await answer(q, 'Student not found.', true); return true; }
    const t = await targets(st); let tgN = 0, accN = 0;
    for (const c of t.chats) { try { await tgSend(c.chatId, (TXT[c.lang] || TXT.ru)(st.first, w.d, w.n, w.by)); tgN++; } catch (e) { console.error('package reminder', e.message); } }
    const links = await getLinks();
    for (const u of t.accounts) { const lang = TXT[links[u]?.lang] ? links[u].lang : 'ru'; try { await addNote(u, { kind: 'payBefore', text: TXT[lang](st.first, w.d, w.n, w.by) }); accN++; } catch (e) { console.error('package note', e.message); } }
    await S().delete('bot/nb/' + chatId).catch(() => {});
    const log = (await S().get('bot/nb-log', { type: 'json' })) || []; log.push({ cls: w.cls, d: w.d, n: w.n, by: w.by, tg: tgN, acc: accN, at: new Date().toISOString() }); await S().setJSON('bot/nb-log', log.slice(-300));
    await answer(q, 'Sent ✓');
    await edit(q, `✅ ${st.name}: reminder sent — ${tgN ? `Telegram ✓ (${tgN})` : 'Telegram ✗ (not on the bot)'} · ${accN ? 'website account ✓' : 'website account ✗ (no account)'}.\nLast lesson ${short(w.d)} (${w.n}/${w.n}), pay ${w.by ? 'before ' + short(w.by) : 'before the next lesson'}.`, { inline_keyboard: [[{ text: '🔔 Another student', callback_data: 'nb' }]] });
    return true;
  }
  return false;
}
