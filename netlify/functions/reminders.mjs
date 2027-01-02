// Every 15 minutes: lesson reminders (evening before, 2 hours before), homework (evening before and 3 hours before the lesson), tests
// (evening before and that morning) and tuition reminders (3 days before, due day, 3 days overdue; held back while a
// receipt waits for confirmation; all payment reminders are PAUSED since 1 Jan 2027, see payReminders() in bot-core.mjs). Saved as website notifications for students with an account, sent on Telegram to students who
// connected the bot, and on WhatsApp to the student's (and parent's) phone number from IF Admin.
const JOIN = {
  en: ["💻 Can't come in person? You can join this lesson online.", '💻 Join online'],
  ru: ['💻 Не получается прийти? К занятию можно подключиться онлайн.', '💻 Подключиться онлайн'],
  kk: ['💻 Келе алмайсыз ба? Сабаққа онлайн қосылуға болады.', '💻 Онлайн қосылу'],
};
import { S, doc, getLinks, getProfile, uidsByStudent, loadChanges, dueReminders, homework3h, payReminders, isPayReminder, claimSent, reminderText, tgSend, tgToken, tg, tgSecret, addNote, ymd, hidePrivate, isPrivateClass, DIRECTOR_TID, money } from '../lib/bot-core.mjs';
import { waReady, waSend, waNumber } from '../lib/whatsapp.mjs';
import { loadHomework } from '../lib/homework.mjs';
import { migrate } from '../lib/migrate.mjs';
import { lessonsOn, loadLog, today as todayStr } from '../lib/lessons.mjs';
import { getStore } from '@netlify/blobs';
import { chaseManager } from '../lib/tasks.mjs';
import { kaspiReady, kaspiTexts, syncOpen } from '../lib/kaspi.mjs';
import { sendDayDigest } from '../lib/daydigest.mjs';
import { lessonButtons, isStaff, ensureStaffKb, KBV } from '../lib/teachbot.mjs';

/** Once: the webhook also gets "bot added to / removed from a group" (my_chat_member) for the class-group list (lib/announce.mjs). */
async function groupUpdates() {
  if (!tgToken() || (await S().get('bot/whv-groups')) === '1') return;
  try {
    const w = await tg('getWebhookInfo', {});
    const list = w.allowed_updates || [];
    if (w.url && list.length && !list.includes('my_chat_member')) await tg('setWebhook', { url: w.url, secret_token: await tgSecret(), allowed_updates: [...new Set([...list, 'message', 'callback_query', 'poll_answer', 'my_chat_member'])] });
    await S().set('bot/whv-groups', '1');
  } catch (e) { console.error('webhook groups', e.message); }
}
/** Once: let the existing webhook also receive button presses (receipt Confirm / Not right). */
async function upgradeWebhook() {
  if (!tgToken() || (await S().get('bot/whv')) === '2') return;
  try {
    const w = await tg('getWebhookInfo', {});
    if (w.url && !(w.allowed_updates || []).includes('callback_query')) await tg('setWebhook', { url: w.url, secret_token: await tgSecret(), allowed_updates: ['message', 'callback_query'] });
    await S().set('bot/whv', '2');
  } catch (e) { console.error('webhook upgrade', e.message); }
}

export default async () => {
  // teachers still showing the students' keyboard (connected before the teacher menu existed): send them the teacher menu once
  try {
    if (tgToken() && (await S().get('bot/kbv-all')) !== KBV) {
      const links = await getLinks();
      for (const [uid, l] of Object.entries(links)) { if (!l || !l.chatId || uid.startsWith('sid:')) continue; const p = await getProfile(uid).catch(() => null); if (isStaff(p)) await ensureStaffKb(l.chatId, p).catch(e => console.error('staff kb', e.message)); }
      await S().set('bot/kbv-all', KBV);
    }
  } catch (e) { console.error('staff kb', e.message); }

  await migrate();
  await upgradeWebhook(); await groupUpdates();
  // lesson clock-in nudges, late alerts and register reminders: every 5 minutes in lesson-watch.mjs
  try { const n = await sendDayDigest(); if (n) console.log('day digest sent', n); } catch (e) { console.error('day digest', e.message); }
  try { const r = await chaseManager(); if (r.sent) console.log('manager tasks', r.open, 'open,', r.sent, 'messages'); } catch (e) { console.error('manager tasks', e.message); }
  try { const { sweep } = await import('../lib/payreceipt.mjs'); const n = await sweep(); if (n) console.log('payment receipts', n); } catch (e) { console.error('payment receipts', e.message); }
  try { const n = await syncOpen(); if (n) console.log('kaspi invoices checked', n); } catch (e) { console.error('kaspi sync', e.message); }
  const now = new Date();
  const [students, classes, links, homework, receipts] = await Promise.all([doc('students'), doc('classes'), getLinks(), loadHomework(), S().get('receipts/pending', { type: 'json' }).then(x => x || {})]);
  const bySid = await uidsByStudent(links);
  // the director's private students: one entry per account in a private class (lessons + monthly payment from class.pay)
  const dirX = (await getStore({ name: 'ielts', consistency: 'strong' }).get('directory', { type: 'json' }).catch(() => null)) || {};
  const priv = [];
  for (const c of classes.filter(isPrivateClass)) for (const u of (c.uids || [])) {
    const d = dirX[u] || {};
    priv.push({ id: 'pv:' + u, first: d.name || 'Student', last: '', uid: u, phone: d.phone || '', status: c.paused || c.left ? 'withdrawn' : 'active', classes: [c.label], pay: c.pay && +c.pay.dueDay ? c.pay : null, private: true });
  }
  const changes = await loadChanges();
  const skip = await (await import('../lib/cancel.mjs')).cancelledSet().catch(() => null);
  // packages: a reminder 7 and 3 days before the next payment date (lib/paysoon.mjs)
  try {
    const { packageReminders } = await import('../lib/paysoon.mjs');
    const n = await packageReminders({ links, bySid, roster: students, note: addNote,
      send: (chat, txt, kb) => tgToken() ? tgSend(chat, txt, kb ? { reply_markup: kb } : {}) : null,
      button: kaspiReady() ? lang => ({ inline_keyboard: [[{ text: kaspiTexts(lang).btn, callback_data: 'kp:start' }]] }) : null });
    if (n) console.log('package payment reminders', n);
  } catch (e) { console.error('package reminders', e.message); }
  const due = dueReminders({ changes, students: [...students.map(s => s.uid || !bySid[s.id] ? s : { ...s, uid: bySid[s.id] }), ...priv], classes, homework, receipts, now, skip, hw3h: homework3h() });
  if (!due.length) return new Response('nothing due');
  const month = ymd(now).slice(0, 7);
  const sent = (await S().get(`bot/sent/${month}`, { type: 'json' })) || {};
  const prefs = (await S().get('waPrefs', { type: 'json' })) || {};   // {studentId: {off: true, lang}}
  const wa = waReady();
  let tgCount = 0, siteCount = 0, waCount = 0;
  const whoOf = r => r.uid || 'sid:' + r.studentId;
  // the 5-hour and the 3-hour homework reminder are the same reminder: whoever got one before the change does not get the other
  const twin = r => r.kind === 'hw3h' ? `h:5:${r.hw.id}:${r.hw.lessonAt}` : r.kind === 'hw5h' ? `h:3:${r.hw.id}:${r.hw.due}:${r.hw.at}` : '';
  const payOn = payReminders();   // off: nothing about payment goes to students or parents; the director still gets his own copies below
  const todo = due.filter(r => { if (!payOn && isPayReminder(r)) return false; const l = sent[whoOf(r)] || []; return !l.includes(r.key) && !l.includes(twin(r)); });
  // ten at a time: marked as sent first, then sent, so that a second run at the same moment or a run that stops halfway repeats nothing
  for (let i = 0; i < todo.length; i++) {
    if (i % 10 === 0) { const got = new Set((await claimSent(month, todo.slice(i, i + 10).map(r => [whoOf(r), r.key]))).map(x => x.join('|'))); for (let j = i; j < Math.min(i + 10, todo.length); j++) todo[j].mine = got.delete(whoOf(todo[j]) + '|' + todo[j].key); }
    const r = todo[i]; if (!r.mine) continue;
    const l = r.uid && links[r.uid], lang = l?.lang || prefs[r.studentId]?.lang || 'ru';
    if (r.uid) try { await addNote(r.uid, { kind: r.kind, text: reminderText(r, l ? lang : 'en') }); siteCount++; } catch (e) { console.error('note', r.uid, e.message); }
    if (l && tgToken()) {
      // in-class groups (director, 5 Dec 2026): the lesson reminder also says the student may join online, with the room button
      const cl = /^lesson(2h|Eve)$/.test(r.kind) && r.lesson && classes.find(c => c.id === r.lesson.classId);
      const jo = cl && !cl.online ? (JOIN[lang] || JOIN.ru) : null;
      const kb = /^pay/.test(r.kind) && kaspiReady() ? { reply_markup: { inline_keyboard: [[{ text: kaspiTexts(lang).btn, callback_data: 'kp:start' }]] } }
        : jo ? { reply_markup: { inline_keyboard: [[{ text: jo[1], web_app: { url: `https://intellectfirst.com/me/?go=room/${encodeURIComponent(cl.id)}&ext=1` } }]] } } : {};
      try { await tgSend(l.chatId, reminderText(r, lang) + (jo ? '\n' + jo[0] : ''), kb); tgCount++; }
      catch (e) { console.error('reminder send failed', r.uid, e.message); }
    }
    if (wa && !prefs[r.studentId]?.off) {
      const nums = [...new Set((r.phones || []).map(waNumber).filter(Boolean))];
      for (const n of nums) {
        try { await waSend(n, 'IF Academy\n' + reminderText(r, lang)); waCount++; }
        catch (e) { console.error('whatsapp send failed', r.studentId, e.message); }
      }
    }
  }
  // the director's private students pay per package (class.pay = {pkg, done, asOf}): lessons since asOf are counted from the
  // timetable; at one lesson left and when the package is finished the student is reminded (once) and the director gets a copy
  try {
    const CH = await loadChanges(), nowL = new Date(), d0 = todayStr(), dUid = ((await doc('teachers')).find(t => t.id === DIRECTOR_TID) || {}).uid, dl = dUid && links[dUid];
    const hourL = (nowL.getUTCHours() + 5) % 24;
    for (const c of classes.filter(c => isPrivateClass(c) && !c.left && !c.paused && c.pay && +c.pay.pkg > 0 && /^\d{4}-\d{2}-\d{2}$/.test(c.pay.asOf || ''))) {
      let done = +c.pay.done || 0;
      for (let t = Date.parse(c.pay.asOf + 'T12:00:00Z') + 86400000; t <= Date.parse(d0 + 'T12:00:00Z'); t += 86400000) {
        const day = new Date(t).toISOString().slice(0, 10);
        for (const l of lessonsOn([c], day, CH)) {
          if (l.cancelled || l.movedTo) continue;
          if (day < d0 || (l.end && Date.parse(day + 'T' + l.end + ':00+05:00') <= nowL.getTime())) done++;
        }
      }
      const pkg = +c.pay.pkg, state = done >= pkg ? 'finished' : done === pkg - 1 ? 'oneLeft' : null;
      if (!state || hourL < 10 || hourL >= 21) continue;
      const key = `pvpkg:${state}:${c.id}:${c.pay.asOf}${payOn ? '' : ':paused'}`;   // own key while paused, so the student is still reminded once it is back on
      for (const u of (c.uids || [])) {
        const mine = sent[u] || (sent[u] = []); if (mine.includes(key)) continue; mine.push(key);
        const l = links[u], lang = l?.lang || 'ru', name = ((dirX[u] || {}).name || '').split(' ')[0];
        const fee = c.pay.fee ? ' (' + money(c.pay.fee) + ')' : '';
        const txt = lang === 'en'
          ? (state === 'oneLeft' ? `💳 Hi ${name}! One lesson is left in your package (${pkg - 1} of ${pkg} done). Please pay for the next package${fee} before your last lesson. Thank you!` : `💳 Hi ${name}! Your package of ${pkg} lessons is finished. Please pay for the next package${fee} to continue. Thank you!`)
          : (state === 'oneLeft' ? `💳 Здравствуйте, ${name}! В вашем абонементе осталось одно занятие (${pkg - 1} из ${pkg}). Пожалуйста, оплатите следующий абонемент${fee} до последнего занятия. Спасибо!` : `💳 Здравствуйте, ${name}! Ваш абонемент из ${pkg} занятий закончился. Пожалуйста, оплатите следующий абонемент${fee}, чтобы продолжить. Спасибо!`);
        if (payOn && l && tgToken()) await tgSend(l.chatId, txt).catch(e => console.error('pv pay', e.message));
        if (payOn) await addNote(u, { kind: 'payDue', text: txt }).catch(() => {});
        if (dl && tgToken()) await tgSend(dl.chatId, `💳 Your private student ${(dirX[u] || {}).name || ''}: ${state === 'oneLeft' ? `1 lesson left (${pkg - 1}/${pkg})` : `package finished (${done}/${pkg})`}. ${!payOn ? 'Payment reminders are paused, so they have not been told.' : l ? 'They have been reminded on Telegram.' : 'Not on the bot yet — please remind them.'}`).catch(() => {});
      }
    }
  } catch (e) { console.error('private packages', e.message); }
  // a copy of each private payment reminder goes to the director (only him)
  try {
    const dUid = ((await doc('teachers')).find(t => t.id === DIRECTOR_TID) || {}).uid, dl = dUid && links[dUid];
    const done = sent['director:pv'] || (sent['director:pv'] = []);
    for (const r of due.filter(x => x.pay && String(x.studentId).startsWith('pv:'))) {
      if (!dl || !tgToken() || done.includes(r.key + '|' + r.studentId)) continue;
      done.push(r.key + '|' + r.studentId);
      const who = (priv.find(x => x.id === r.studentId) || {}).first || 'Private student';
      const what = { payBefore: 'payment due in 3 days', payDue: 'payment due today', payLate: 'payment 3 days overdue' }[r.kind] || 'payment';
      await tgSend(dl.chatId, `💳 Your private student ${who}: ${what}${r.pay.fee ? ' — ' + money(r.pay.fee) : ''} for ${r.pay.month}. ${payOn ? 'They have been reminded.' : 'Payment reminders are paused, so they have not been told.'}`).catch(() => {});
    }
  } catch (e) { console.error('private copy', e.message); }
  try { await (await import('../lib/party.mjs')).partyTick(); } catch (e) { console.error('party tick', e.message); }   // Game Night reminders (20, 25, 26 Dec)
  const extra = Object.entries(sent).flatMap(([who, l]) => l.map(k => [who, k])); if (extra.length) await claimSent(month, extra);   // the private payment notes above
  return new Response(`sent ${tgCount} telegram, ${waCount} whatsapp, ${siteCount} website`);
};

export const config = { schedule: '*/15 * * * *' };
