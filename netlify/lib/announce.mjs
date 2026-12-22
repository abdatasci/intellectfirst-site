// School announcements through the IF bot: one message, sent once to every active student privately AND to
// every class group chat the bot is in that is linked to an active class.
//
// Group chats: the bot remembers each group it is added to or hears a command in (school store 'bot/groups':
// { [chatId]: { title, type, active, classId, linkedBy, linkedAt, seenAt } }). The director or the manager sends
// /linkclass in a group and picks its class from buttons; "Not a student group" keeps it out of announcements.
// Removing the bot from a group marks it inactive. Only linked, active groups of open classes get announcements.
//
// Sending: the director sends /announce in the bot, then the exact text. The bot shows who will get it
// (students privately, class groups by name) with ✅ Send / ❌ Cancel. The text goes out unchanged, once per chat:
// receipts are kept per text ('bot/ann/<hash>'), so sending the same text again only reaches chats that missed it.
// The same send is available to Claude through /api/ifadmin/announce (sync key).
import { S, tg, tgSend, getLinks, getProfile, doc, inClass } from './bot-core.mjs';
import { getStore } from '@netlify/blobs';

const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const GK = 'bot/groups', PEND = id => `bot/ann/pending/${id}`, REC = h => `bot/ann/${h}`;
const loadGroups = async () => (await S().get(GK, { type: 'json' })) || {};
const saveGroups = g => S().setJSON(GK, g);
const isGroup = c => c && (c.type === 'group' || c.type === 'supergroup');
const openClass = c => c && !c.closed && !c.endDate && !c.left && !/closed/i.test(c.label || '');
const isDirector = p => !!p && p.role === 'admin';
const isAdmin = p => !!p && (p.role === 'admin' || !!p.manager);
async function hash(text) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Buffer.from(h).toString('hex').slice(0, 24);
}
/** The profile of a Telegram user, from their private chat with the bot (private chat id = user id). */
async function profileOfUser(userId) {
  const uid = userId && await S().get(`bot/chat/${userId}`);
  return uid ? getProfile(uid).catch(() => null) : null;
}

/* ---------------- group registry ---------------- */
/** Bot added to / removed from a group (my_chat_member update). */
export async function onMyChatMember(u) {
  const c = u?.chat; if (!isGroup(c)) return;
  const G = await loadGroups(), k = String(c.id), st = u.new_chat_member?.status;
  const on = ['member', 'administrator', 'creator', 'restricted'].includes(st);
  G[k] = { ...(G[k] || { classId: null }), title: c.title || G[k]?.title || '', type: c.type, active: on, seenAt: new Date().toISOString() };
  await saveGroups(G);
}

const classButtons = cls => [...cls.map(c => [{ text: c.label, callback_data: 'gl:' + c.id }]), [{ text: '🚫 Not a student group', callback_data: 'gl:-' }]];

/** Any message the bot sees in a group (commands, service messages). Returns true when handled. */
export async function onGroupMessage(m) {
  const c = m?.chat; if (!isGroup(c)) return false;
  const G = await loadGroups(), k = String(c.id);
  if (m.migrate_to_chat_id) {   // a group became a supergroup: it gets a new id
    const n = String(m.migrate_to_chat_id); G[n] = { ...(G[k] || {}), type: 'supergroup', active: true, seenAt: new Date().toISOString() }; delete G[k];
    await saveGroups(G); return true;
  }
  const left = m.left_chat_member && m.left_chat_member.is_bot && m.left_chat_member.username && (await tg('getMe').catch(() => ({}))).username === m.left_chat_member.username;
  G[k] = { ...(G[k] || { classId: null }), title: c.title || '', type: c.type, active: !left, seenAt: new Date().toISOString() };
  await saveGroups(G);
  const text = String(m.text || '').trim();
  if (!/^\/(linkclass|unlinkclass)(@\w+)?\b/i.test(text)) return true;
  const p = await profileOfUser(m.from?.id);
  if (!isAdmin(p)) { await tgSend(c.id, 'Only the director or the manager can link this group to a class (connect your own chat with the bot first).'); return true; }
  if (/^\/unlinkclass/i.test(text)) { G[k].classId = null; G[k].linkedBy = p.name || ''; G[k].linkedAt = new Date().toISOString(); await saveGroups(G); await tgSend(c.id, 'This group is no longer linked to a class. It will not get school announcements.'); return true; }
  const cls = (await doc('classes')).filter(openClass).sort((a, b) => String(a.label).localeCompare(String(b.label)));
  const cur = G[k].classId && cls.find(x => x.id === G[k].classId);
  await tgSend(c.id, `${cur ? `This group is linked to ${cur.label}. ` : ''}Which class is this group for? Announcements from the school will come here.`, { reply_markup: { inline_keyboard: classButtons(cls) } });
  return true;
}

/** A button under /linkclass. */
export async function onGroupLink(q) {
  const c = q.message?.chat, cid = String(q.data || '').slice(3);
  const p = await profileOfUser(q.from?.id);
  if (!isGroup(c) || !isAdmin(p)) { await tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Only the director or the manager can do this.', show_alert: true }); return; }
  const G = await loadGroups(), k = String(c.id), cls = cid === '-' ? null : (await doc('classes')).find(x => x.id === cid);
  if (cid !== '-' && !cls) { await tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Class not found.' }); return; }
  G[k] = { ...(G[k] || {}), title: c.title || '', type: c.type, active: true, classId: cls ? cls.id : null, notStudents: !cls, linkedBy: p.name || '', linkedAt: new Date().toISOString() };
  await saveGroups(G);
  await tg('answerCallbackQuery', { callback_query_id: q.id, text: '✓' });
  await tg('editMessageText', { chat_id: c.id, message_id: q.message.message_id, text: cls ? `✅ This group is linked to ${cls.label}. School announcements will come here.` : '✅ Marked as not a student group. It will not get school announcements.' }).catch(() => {});
}

/* ---------------- who gets an announcement ---------------- */
/** {students:[{chatId,name}], groups:[{chatId,title,cls}], skipped:[{title,why}]} — every chat once. */
export async function audience() {
  const [links, St, classes, G] = await Promise.all([getLinks(), A().get('c/students', { type: 'json' }).then(x => x || {}), doc('classes'), loadGroups()]);
  const students = [], seen = new Set();
  await Promise.all(Object.entries(links).map(async ([uid, l]) => {
    if (!l || !l.chatId) return;
    const p = await getProfile(uid).catch(() => null), sid = p && p.studentId, s = sid && St[sid];
    if (!s || s.st !== 'active' || p.role === 'admin' || p.teacherId) return;   // active students only, never staff
    students.push({ chatId: l.chatId, name: s.n || p.name || sid, sid });
  }));
  const S1 = students.filter(r => !seen.has(String(r.chatId)) && seen.add(String(r.chatId)));
  const byId = Object.fromEntries(classes.map(c => [c.id, c])), groups = [], skipped = [];
  for (const [k, g] of Object.entries(G)) {
    const c = g.classId && byId[g.classId];
    if (!g.active) skipped.push({ title: g.title, why: 'the bot is no longer in it' });
    else if (!g.classId) skipped.push({ title: g.title, why: g.notStudents ? 'marked not a student group' : 'not linked to a class yet (/linkclass)' });
    else if (!openClass(c)) skipped.push({ title: g.title, why: 'its class is closed' });
    else if (!seen.has(k)) { seen.add(k); groups.push({ chatId: Number(k), title: g.title, cls: c.label }); }
  }
  return { students: S1.sort((a, b) => a.name.localeCompare(b.name)), groups: groups.sort((a, b) => a.cls.localeCompare(b.cls)), skipped };
}

/** Send `text` exactly as written, once per chat. dry: only who would get it. */
export async function announce(text, { dry = false, by = '' } = {}) {
  text = String(text || ''); if (!text.trim()) throw new Error('empty');
  const h = await hash(text), rec = (await S().get(REC(h), { type: 'json' })) || { text, by, sent: {}, failed: {} };
  const aud = await audience(), all = [...aud.groups.map(g => ({ ...g, kind: 'group', name: g.title })), ...aud.students.map(s => ({ ...s, kind: 'student' }))];
  const todo = all.filter(r => !rec.sent[r.chatId]), already = all.length - todo.length;
  if (dry) return { hash: h, groups: aud.groups, students: aud.students.length, skipped: aud.skipped, toSend: todo.length, alreadySent: already };
  const res = { groupsSent: [], studentsSent: 0, failed: [], alreadySent: already, skipped: aud.skipped };
  for (const r of todo) {
    try {
      const msg = await tg('sendMessage', { chat_id: r.chatId, text: text.slice(0, 4096), disable_web_page_preview: true });
      rec.sent[r.chatId] = { at: new Date().toISOString(), msgId: msg.message_id, kind: r.kind, name: r.kind === 'group' ? `${r.title} (${r.cls})` : r.sid };
      delete rec.failed[r.chatId];
      if (r.kind === 'group') res.groupsSent.push(`${r.title} (${r.cls})`); else res.studentsSent++;
    } catch (e) {
      rec.failed[r.chatId] = { at: new Date().toISOString(), error: e.message, kind: r.kind };
      res.failed.push({ kind: r.kind, name: r.kind === 'group' ? `${r.title} (${r.cls})` : r.name, error: e.message });
      if (r.kind === 'group' && /kicked|not a member|chat not found/i.test(e.message)) { const G = await loadGroups(); if (G[r.chatId]) { G[r.chatId].active = false; await saveGroups(G); } }
    }
    if ((res.studentsSent + res.groupsSent.length) % 20 === 0) await S().setJSON(REC(h), rec);
    await new Promise(z => setTimeout(z, 60));   // stay well under Telegram's 30 messages a second
  }
  await S().setJSON(REC(h), rec);
  return { hash: h, ...res };
}

/* ---------------- director: /announce in the bot ---------------- */
const preview = d => [
  `📣 Announcement preview — it goes out exactly as below.`,
  `👥 ${d.students} active students privately`,
  `💬 ${d.groups.length} class group chats${d.groups.length ? ':\n' + d.groups.map(g => `   • ${g.title} (${g.cls})`).join('\n') : ' (none linked yet: send /linkclass in each class group)'}`,
  d.alreadySent ? `↩️ ${d.alreadySent} chats already got this exact text and will be skipped.` : '',
  d.skipped.length ? `⏭ Not sent to: ${d.skipped.map(s => `${s.title} (${s.why})`).join('; ')}` : ''
].filter(Boolean).join('\n');

/** Returns true when the message was part of the /announce flow. */
export async function announceText(chatId, me, m) {
  if (!isDirector(me)) return false;
  const text = String(m.text || '');
  if (/^\/announce\b/i.test(text.trim())) {
    const rest = text.trim().replace(/^\/announce(@\w+)?\s*/i, '');
    if (!rest) { await S().setJSON(PEND(chatId), { exp: Date.now() + 30 * 60e3 }); await tgSend(chatId, '📣 Send me the announcement text now, exactly as it should go out. It goes to every active student privately and to every linked class group. /cancel to stop.'); return true; }
    return showPreview(chatId, rest);
  }
  const p = await S().get(PEND(chatId), { type: 'json' });
  if (!p || p.exp < Date.now() || p.text) return false;
  if (/^\/cancel\b/i.test(text.trim())) { await S().delete(PEND(chatId)); await tgSend(chatId, 'Cancelled. Nothing was sent.'); return true; }
  if (!text.trim()) { await tgSend(chatId, 'Please send the announcement as text.'); return true; }
  return showPreview(chatId, text);
}
async function showPreview(chatId, text) {
  const d = await announce(text, { dry: true });
  await S().setJSON(PEND(chatId), { exp: Date.now() + 30 * 60e3, text });
  await tgSend(chatId, text);
  await tgSend(chatId, preview(d), { reply_markup: { inline_keyboard: [[{ text: `✅ Send to ${d.toSend} chats`, callback_data: 'an:go' }, { text: '❌ Cancel', callback_data: 'an:no' }]] } });
  return true;
}
/** ✅ Send / ❌ Cancel under the preview. */
export async function announceCallback(q, me) {
  const chatId = q.message?.chat?.id;
  if (!isDirector(me)) { await tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Only the director can send announcements.', show_alert: true }); return; }
  const p = await S().get(PEND(chatId), { type: 'json' });
  await tg('editMessageReplyMarkup', { chat_id: chatId, message_id: q.message.message_id, reply_markup: { inline_keyboard: [] } }).catch(() => {});
  if (q.data === 'an:no' || !p?.text || p.exp < Date.now()) { await S().delete(PEND(chatId)); await tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Cancelled' }); if (q.data !== 'an:no') await tgSend(chatId, 'This preview has expired. Send /announce again.'); return; }
  await S().delete(PEND(chatId));
  await tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Sending…' });
  const r = await announce(p.text, { by: me.name || 'director' });
  await tgSend(chatId, [
    `✅ Announcement sent.`,
    `💬 Groups (${r.groupsSent.length}): ${r.groupsSent.join(', ') || 'none'}`,
    `👥 Students privately: ${r.studentsSent}`,
    r.alreadySent ? `↩️ Skipped, already had it: ${r.alreadySent}` : '',
    r.failed.length ? `⚠️ Failed (${r.failed.length}): ${r.failed.map(f => `${f.name} — ${f.error}`).join('; ')}` : '',
    r.skipped.length ? `⏭ Not sent to: ${r.skipped.map(s => `${s.title} (${s.why})`).join('; ')}` : ''
  ].filter(Boolean).join('\n'));
}
