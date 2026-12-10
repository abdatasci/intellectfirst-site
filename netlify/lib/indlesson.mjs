// The director's own individual lessons (director, 10 Dec 2026): after each lesson the director and the student are told.
//   Online: the lesson room logs who is in the call once a minute (school-api classroom/here → online/<YYYY-MM>). When the
//     director and the student were both in the call (10+ minutes each) and the room has been quiet for 12 minutes, the lesson
//     is recorded on its own: lesson number in the package, the topic (the slides used) and done / half done (the last slide shown).
//   Offline: 10 minutes after a timetabled lesson with no call, the bot asks the director: held · done / half done / type the
//     topic / not held. "📗 Lesson done" (or /lesson) records an unscheduled lesson the same way.
//   The student (and parent) is told on Telegram and in the website account:
//     package (class pay.pkg): "✅ Lesson 4/12 done" + topic + done / half done + minutes;
//     per lesson (class pay.per, or no package set): only that the lesson is done.
//   Only the director gets these messages: nothing goes to the manager or other staff (the director's private students).
//   store "school": ind/rec/<id> (a lesson: ask or record) · ind/seen { '<class>|<date>[|<start>]': id } · bot/indtopic/<chatId>
//   callbacks: il:d|h|t|x|u:<id> (done · half done · type topic · not held · undo) · il:m (pick a student) · il:p:<n>
import { getStore } from '@netlify/blobs';
import { tg, tgSend, doc, getLinks, getProfile, addNote, loadChanges, DIRECTOR_TID } from './bot-core.mjs';
import { lessonsOn } from './lessons.mjs';
import { myStudents, targets } from './pkgbot.mjs';

const S = () => getStore({ name: 'school', consistency: 'strong' });
const SITE = (process.env.URL || 'https://intellectfirst.com').replace(/\/$/, '');
const kz = (t = Date.now()) => new Date(t + 5 * 3600e3).toISOString();
const today = () => kz().slice(0, 10), hmNow = () => kz().slice(11, 16);
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const dm = d => d.slice(8, 10) + '.' + d.slice(5, 7);
const DOW = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ru: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'] };
const day = (d, l) => `${DOW[l][new Date(d + 'T00:00:00Z').getUTCDay()]} ${dm(d)}`;
const L2 = l => (l === 'en' ? 'en' : 'ru');
const rid = () => Math.random().toString(36).slice(2, 10);
const DONE_AT = 0.85;   // the last slide shown at 85% of the deck or more = topic done

let IDX = null;
async function decks() { if (!IDX) { try { const r = await fetch(SITE + '/lessons/index.json'); IDX = r.ok ? (await r.json()).decks || [] : []; } catch { IDX = []; } } return IDX; }
/** The topics of a lesson: decks first taught that day and the deck open in the call, each with done / half done. */
async function topicsFor(c, date, openDeck) {
  const D = await decks(), ids = Object.entries(c.taught || {}).filter(([, v]) => v === date).map(([k]) => k);
  if (openDeck && !ids.includes(openDeck)) ids.push(openDeck);
  return ids.map(id => {
    const d = D.find(x => x.id === id), pos = +(c.pos || {})[id] || 0, slides = d ? +d.slides || 0 : 0;
    return { deck: id, title: d ? (d.unit ? `${d.unit} · ${d.title}` : d.title) : id, pos, slides, status: slides && pos ? (pos / slides >= DONE_AT ? 'done' : 'half') : 'done' };
  }).filter(t => t.title);
}
const billing = c => c.pay && +c.pay.pkg > 0 ? 'pkg' : c.pay && c.pay.per ? 'per' : 'unset';

const ST = { en: { done: 'done ✅', half: 'half done ◐ (we continue next lesson)' }, ru: { done: 'пройдена ✅', half: 'пройдена наполовину ◐ (продолжим на следующем занятии)' } };
function studentText(r, lang) {
  const l = L2(lang);
  if (r.bill !== 'pkg') return l === 'en' ? `✅ Your lesson on ${day(r.date, 'en')} is done. Thank you!` : `✅ Ваше занятие ${day(r.date, 'ru')} проведено. Спасибо!`;
  const top = (r.topics || []).map(t => (l === 'en' ? `📖 Topic: ${t.title} — ${ST.en[t.status]}` : `📖 Тема: ${t.title} — ${ST.ru[t.status]}`)).join('\n');
  const mins = r.mins ? (l === 'en' ? `\n⏱ ${r.mins} minutes` : `\n⏱ ${r.mins} мин`) : '';
  const last = r.n >= r.N ? (l === 'en' ? '\n\nThis was the last lesson of your package.' : '\n\nЭто было последнее занятие вашего пакета.') : '';
  return (l === 'en' ? `✅ Lesson ${r.n}/${r.N} done · ${day(r.date, 'en')}` : `✅ Занятие ${r.n}/${r.N} проведено · ${day(r.date, 'ru')}`) + (top ? '\n' + top : '') + mins + last;
}
function directorText(r) {
  const head = `📗 ${r.name} · ${day(r.date, 'en')}${r.start ? ' ' + r.start : ''} · ${r.online ? '💻 online' : '🏫 in person'}`;
  const bill = r.bill === 'pkg' ? `Lesson ${r.n}/${r.N} (package)${r.n >= r.N ? ' — the last of the package' : ''}` : r.bill === 'per' ? 'Pays per lesson: the student is told only that the lesson is done' : '⚠️ No package size set: the student is told only that the lesson is done';
  const mins = r.online ? `\n⏱ ${r.first} ${r.mins} min · you ${r.myMins} min` : '';
  const top = (r.topics || []).length ? '\n' + r.topics.map(t => `📖 ${t.title}${t.slides ? ` — slide ${t.pos}/${t.slides}` : ''} → ${t.status === 'done' ? 'done ✅' : 'half done ◐'}`).join('\n') : '\n📖 Topic: — (no slides used; tap ✍️ to type it)';
  const sent = r.undone ? '\n\n↩️ Undone: not counted as a lesson.' : `\n\nSent to the student: ${r.tg ? `Telegram ✓${r.tg > 1 ? ' (' + r.tg + ')' : ''}` : 'Telegram ✗ (not on the bot)'} · ${r.acc ? 'website ✓' : 'website ✗'}`;
  return head + '\n' + bill + mins + top + sent;
}
const recKb = (r) => r.undone ? { inline_keyboard: [] } : { inline_keyboard: [
  [{ text: '✅ Topic done', callback_data: 'il:d:' + r.id }, { text: '◐ Half done', callback_data: 'il:h:' + r.id }, { text: '✍️ Topic', callback_data: 'il:t:' + r.id }],
  [{ text: '↩️ Not a lesson (undo)', callback_data: 'il:u:' + r.id }]] };
const askKb = id => ({ inline_keyboard: [
  [{ text: '✅ Held · topic done', callback_data: 'il:d:' + id }, { text: '◐ Held · half done', callback_data: 'il:h:' + id }],
  [{ text: '✍️ Held · type the topic', callback_data: 'il:t:' + id }, { text: '❌ Not held', callback_data: 'il:x:' + id }]] });

async function directorChats() {
  const links = await getLinks(), out = [];
  for (const [u, l] of Object.entries(links)) {
    if (!l?.chatId || u.startsWith('sid:')) continue;
    const p = u === 'tid:' + DIRECTOR_TID ? { teacherId: DIRECTOR_TID, role: 'admin' } : await getProfile(u).catch(() => null);
    if (p && p.teacherId === DIRECTOR_TID) out.push(l.chatId);
  }
  return [...new Set(out)];
}
const getRec = id => S().get('ind/rec/' + id, { type: 'json' });
const putRec = r => S().setJSON('ind/rec/' + r.id, r);
async function seen() { return (await S().get('ind/seen', { type: 'json' })) || {}; }
async function markSeen(k, id) { const M = await seen(); M[k] = id; const cut = addDays(today(), -60); for (const x of Object.keys(M)) if ((x.split('|')[1] || '') < cut) delete M[x]; await S().setJSON('ind/seen', M); }

/** Count the lesson (package counter on the class), tell the student and the director. */
async function record(r) {
  const classes = await doc('classes'), c = classes.find(x => x.id === r.cls); if (!c) return r;
  r.bill = billing(c);
  if (r.bill === 'pkg') {
    const N = +c.pay.pkg, done = +c.pay.done || 0; r.prevDone = done; r.prevAsOf = c.pay.asOf || ''; r.N = N; r.n = done >= N ? 1 : done + 1;
    c.pay.done = r.n; c.pay.asOf = r.date; await S().setJSON('classes', classes);
  }
  const st = (await myStudents()).find(x => x.cls === r.cls) || { name: r.name, first: r.name.split(' ')[0], uids: c.uids || [], sids: c.studentIds || [] };
  r.name = st.name; r.first = st.first;
  const t = await targets(st), links = await getLinks(); r.msgs = []; r.tg = 0; r.acc = 0;
  for (const ch of t.chats) { try { const m = await tgSend(ch.chatId, studentText(r, ch.lang)); r.msgs.push({ chatId: ch.chatId, id: m?.message_id || m?.result?.message_id, lang: ch.lang }); r.tg++; } catch (e) { console.error('ind lesson student', e.message); } }
  for (const u of t.accounts) { try { await addNote(u, { kind: 'lesson', text: studentText(r, links[u]?.lang || 'ru') }); r.acc++; } catch (e) { console.error('ind lesson note', e.message); } }
  r.state = 'rec'; r.at = new Date().toISOString();
  return r;
}
async function showDirector(r, q) {
  if (q?.message?.message_id) { await tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: directorText(r), reply_markup: recKb(r) }).catch(() => {}); return; }
  for (const chatId of await directorChats()) await tgSend(chatId, directorText(r), { reply_markup: recKb(r) }).catch(() => {});
}
/** After a change of topic or status: the student's message is edited in place. */
async function updateStudent(r) {
  for (const m of r.msgs || []) if (m.id) await tg('editMessageText', { chat_id: m.chatId, message_id: m.id, text: studentText(r, m.lang) }).catch(() => {});
}

/** Every 5 minutes (lesson-watch): online lessons that ended, and offline lessons to ask about. */
export async function indWatch() {
  const now = Date.now(), date = today(), classes = await doc('classes');
  const mine = classes.filter(c => c.teacherId === DIRECTOR_TID && !c.left && !c.paused && !(c.endDate && date >= c.endDate));
  const students = await myStudents(), byCls = Object.fromEntries(students.map(s => [s.cls, s]));
  const M = await seen(); let n = 0;
  // online: today's and yesterday's call records
  for (const d of [addDays(date, -1), date]) {
    const R = (await S().get('online/' + d.slice(0, 7), { type: 'json' })) || {};
    for (const [k, rec] of Object.entries(R)) {
      const [cls, rd] = k.split('|'); if (rd !== d || !byCls[cls] || M[k]) continue;
      const P = Object.values(rec.people || {}), staff = P.filter(p => p.staff), stu = P.filter(p => !p.staff);
      const me = staff.sort((a, b) => b.mins - a.mins)[0], s = stu.sort((a, b) => b.mins - a.mins)[0];
      if (!me || !s || me.mins < 10 || s.mins < 10) continue;
      if (now - Math.max(...P.map(p => p.at || 0)) < 12 * 60000) continue;   // still in the call
      const c = classes.find(x => x.id === cls); if (!c) continue;
      const r = { id: rid(), cls, date: d, start: s.first || me.first || '', online: true, mins: Math.round(s.mins), myMins: Math.round(me.mins), name: byCls[cls].name, topics: await topicsFor(c, d, me.deck || s.deck) };
      await markSeen(k, r.id); M[k] = r.id;
      await record(r); await putRec(r); await showDirector(r); n++;
    }
  }
  // offline: a timetabled lesson that ended 10+ minutes ago with no call → ask the director
  const CH = await loadChanges(), onl = (await S().get('online/' + date.slice(0, 7), { type: 'json' })) || {};
  for (const c of mine) {
    if (!byCls[c.id]) continue;
    for (const l of lessonsOn([c], date, CH)) {
      if (l.cancelled || l.movedTo) continue;
      const end = Date.parse(l.endAt); if (now < end + 10 * 60000 || now > end + 6 * 3600e3) continue;
      const k = `${c.id}|${date}|${l.start}`, ko = `${c.id}|${date}`;
      if (M[k] || M[ko]) continue;
      const rec = onl[ko]; if (rec && Object.values(rec.people || {}).some(p => !p.staff && p.mins >= 5)) continue;   // there was a call: the online check records it
      const r = { id: rid(), cls: c.id, date, start: l.start, end: l.end, online: false, name: byCls[c.id].name, topics: await topicsFor(c, date, null), state: 'ask' };
      await markSeen(k, r.id); M[k] = r.id; await putRec(r);
      const sug = r.topics.length ? `\nSlides used today: ${r.topics.map(t => t.title).join('; ')}` : '\nNo slides were used today.';
      for (const chatId of await directorChats()) await tgSend(chatId, `📋 ${r.name} · ${day(date, 'en')} ${l.start}–${l.end}\nWas the lesson held?${sug}`, { reply_markup: askKb(r.id) }).catch(() => {});
      n++;
    }
  }
  return n;
}

const answer = (q, text, alert) => q.id ? tg('answerCallbackQuery', { callback_query_id: q.id, text: text || '', show_alert: !!alert }).catch(() => {}) : null;
export const isIlData = d => /^il:/.test(String(d || ''));
export async function ilCallback(q, p) {
  const data = String(q.data || ''), chatId = q.message?.chat?.id;
  if (!p || p.teacherId !== DIRECTOR_TID) { await answer(q, 'Only the director can do this.', true); return true; }
  if (data === 'il:m') {   // 📗 Lesson done: pick the student
    await answer(q); const L = await myStudents();
    const rows = []; for (let i = 0; i < L.length; i += 2) rows.push(L.slice(i, i + 2).map((s, j) => ({ text: s.name.slice(0, 30), callback_data: 'il:p:' + (i + j) })));
    rows.push([{ text: '✖ Close', callback_data: 'il:c' }]);
    const txt = '📗 Lesson done — which student? (today, now)';
    if (q.id && q.message?.message_id) await tg('editMessageText', { chat_id: chatId, message_id: q.message.message_id, text: txt, reply_markup: { inline_keyboard: rows } }).catch(() => {}); else await tgSend(chatId, txt, { reply_markup: { inline_keyboard: rows } });
    return true;
  }
  if (data === 'il:c') { await answer(q); await tg('editMessageText', { chat_id: chatId, message_id: q.message.message_id, text: '📗 Closed.' }).catch(() => {}); return true; }
  if (data.startsWith('il:p:')) {
    const s = (await myStudents())[+data.slice(5)]; await answer(q); if (!s) return true;
    const c = (await doc('classes')).find(x => x.id === s.cls), date = today();
    const r = { id: rid(), cls: s.cls, date, start: hmNow(), online: false, name: s.name, topics: c ? await topicsFor(c, date, null) : [], state: 'ask', manual: true };
    await putRec(r); await markSeen(`${s.cls}|${date}`, r.id);
    await tg('editMessageText', { chat_id: chatId, message_id: q.message.message_id, text: `📗 ${s.name} · ${day(date, 'en')}${r.topics.length ? `\nSlides used today: ${r.topics.map(t => t.title).join('; ')}` : '\nNo slides were used today.'}\nHow did it go?`, reply_markup: askKb(r.id) }).catch(() => {});
    return true;
  }
  const [, act, id] = data.split(':'), r = await getRec(id);
  if (!r) { await answer(q, 'Not found (expired).', true); return true; }
  if (r.state === 'ask') {
    if (act === 'x') { r.state = 'not'; await putRec(r); await answer(q, 'Not counted'); await tg('editMessageText', { chat_id: chatId, message_id: q.message.message_id, text: `❌ ${r.name} · ${day(r.date, 'en')} ${r.start || ''} — not held. Nothing sent.` }).catch(() => {}); return true; }
    if (act === 't') { await answer(q); await S().setJSON('bot/indtopic/' + chatId, { id, at: Date.now(), msg: q.message.message_id }); await tgSend(chatId, `✍️ Type the topic of ${r.name}'s lesson (e.g. "Unit 6A · Present perfect"). Add "half" at the end if it is half done.`); return true; }
    if (act === 'h' && !r.topics.length) { await answer(q); await S().setJSON('bot/indtopic/' + chatId, { id, at: Date.now(), msg: q.message.message_id, half: true }); await tgSend(chatId, `✍️ Type the topic of ${r.name}'s lesson (it will show as half done).`); return true; }
    if (act === 'd' || act === 'h') { r.topics = r.topics.map(t => ({ ...t, status: act === 'd' ? 'done' : 'half' })); await answer(q, 'Recorded ✓'); await record(r); await putRec(r); await showDirector(r, q); return true; }
    await answer(q); return true;
  }
  if (r.state !== 'rec' || r.undone) { await answer(q, 'Already closed.'); return true; }
  if (act === 'u') {
    if (r.bill === 'pkg') { const classes = await doc('classes'), c = classes.find(x => x.id === r.cls); if (c?.pay && +c.pay.done === r.n) { c.pay.done = r.prevDone; c.pay.asOf = r.prevAsOf; await S().setJSON('classes', classes); } }
    for (const m of r.msgs || []) if (m.id) await tg('deleteMessage', { chat_id: m.chatId, message_id: m.id }).catch(() => {});
    r.undone = true; await putRec(r); await answer(q, 'Undone'); await showDirector(r, q); return true;
  }
  if (act === 'd' || act === 'h') {
    if (!r.topics.length) { await answer(q, 'No topic yet: tap ✍️ Topic first.', true); return true; }
    r.topics = r.topics.map((t, i) => i === r.topics.length - 1 ? { ...t, status: act === 'd' ? 'done' : 'half' } : t);
    await putRec(r); await updateStudent(r); await answer(q, 'Updated ✓'); await showDirector(r, q); return true;
  }
  if (act === 't') { await answer(q); await S().setJSON('bot/indtopic/' + chatId, { id, at: Date.now(), msg: q.message.message_id }); await tgSend(chatId, `✍️ Type the topic of ${r.name}'s lesson. Add "half" at the end if it is half done.`); return true; }
  await answer(q); return true;
}

/** The director's typed topic after ✍️. */
export async function ilText(chatId, text) {
  const w = await S().get('bot/indtopic/' + chatId, { type: 'json' }); if (!w) return false;
  await S().delete('bot/indtopic/' + chatId).catch(() => {});
  if (Date.now() - w.at > 3 * 3600e3 || /^\//.test(text)) return false;
  const r = await getRec(w.id); if (!r) return false;
  let title = String(text).trim().slice(0, 120), status = w.half ? 'half' : 'done';
  const m = title.match(/[\s,;·-]*(half( done)?|наполовину)\s*$/i); if (m) { status = 'half'; title = title.slice(0, m.index).trim(); }
  r.topics = [{ title, status }];
  const q = { message: { chat: { id: chatId }, message_id: w.msg } };
  if (r.state === 'ask') { await record(r); await putRec(r); await showDirector(r, q); await tgSend(chatId, '✓ Recorded and sent to the student.'); }
  else { await putRec(r); await updateStudent(r); await showDirector(r, q); await tgSend(chatId, '✓ Topic updated; the student\'s message is corrected.'); }
  return true;
}
