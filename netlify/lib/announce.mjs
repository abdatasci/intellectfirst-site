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
// /announce_groups does the same for the linked class groups only (no private chats).
// Forum groups (topics): the bot answers /linkclass in the topic it was sent in, and announcements go to that topic.
// The same send is available to Claude through /api/ifadmin/announce (sync key, {text, dry, groupsOnly}).
import { S, tg, tgSend, getLinks, getProfile, doc, inClass, isIndividualClass } from './bot-core.mjs';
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

/* A class may be offered for a group chat only if it is a real, open GROUP class of IF Academy. The type decides,
   not the head count (a group may have 1–2 students, e.g. B1-Teen B-Morning, A2 Adults):
   - never individual or private lessons: isIndividualClass (private, kind 'individual', c-ind…, "(individual…)"),
     the IF Admin individual groups 'ind' / 'indn', and per-student timetables (id c-<group>-<student>);
   - never closed, ended, left, frozen or paused classes;
   - at least one active student enrolled (IF Admin st 'active').
   The list is only ever shown in the director's or manager's PRIVATE chat with the bot, never inside a group. */
const INDG = ['ind', 'indn'];
const indivLabel = l => /individual|индивид|private|1[-\s]?to[-\s]?1|one[-\s]?to[-\s]?one/i.test(l || '');
const gidOf = c => c.group || String(c.id || '').replace(/^c-/, '');
const perStudent = c => !!c.group && String(c.id || '').startsWith('c-' + c.group + '-');
const frozen = c => !!(c.frozen || c.paused) || /frozen|paused|заморож/i.test(c.label || '');
export const isGroupClass = c => openClass(c) && !frozen(c) && !isIndividualClass(c) && !indivLabel(c.label) && !INDG.includes(gidOf(c)) && !perStudent(c);
export async function groupClasses() {
  const [classes, students, St] = await Promise.all([doc('classes'), doc('students'), A().get('c/students', { type: 'json' }).then(x => x || {})]);
  const activeIds = new Set(Object.entries(St).filter(([, s]) => s && s.st === 'active').map(([id]) => id));
  return classes.filter(c => isGroupClass(c) && students.some(s => inClass(c, s) && activeIds.has(s.id)))
    .sort((a, b) => String(a.label).localeCompare(String(b.label)));
}
export const isGroupClassIn = (list, id) => list.some(c => c.id === id);

const TOK = t => `bot/gl/${t}`;
const newTok = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const GROUP_REPLY = {
  sent: '🔒 I have sent the class options to you in a private chat with the bot. Choose the class there.',
  noDm: '🔒 I could not message you privately. Open a private chat with the bot, press Start, then send /linkclass here again.',
  deny: 'Only the director or the manager can link this group.',
  unlinked: 'This group is no longer linked to a class. It will not get school announcements.'
};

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
  const topic = m.is_topic_message && m.message_thread_id ? m.message_thread_id : null;   // forum group: answer in the same topic
  const say = t => tgSend(c.id, t, topic ? { message_thread_id: topic } : {});
  // the bot stays silent in groups (director, 23 Dec 2026): no replies posted in the group; the command message is removed if the bot may
  tg('deleteMessage', { chat_id: c.id, message_id: m.message_id }).catch(() => {});
  const p = await profileOfUser(m.from?.id);
  if (!isAdmin(p)) return true;   // only the director or the manager can link; others are simply ignored
  if (/^\/unlinkclass/i.test(text)) { G[k].classId = null; G[k].linkedBy = p.name || ''; G[k].linkedAt = new Date().toISOString(); await saveGroups(G); await tgSend(m.from.id, `«${c.title || 'The group'}» is no longer linked to a class. ` + GROUP_REPLY.unlinked.replace(/^This group is no longer linked to a class\. /, '')).catch(() => {}); return true; }
  // the choice happens privately: nothing about classes or students is posted in the group
  const cls = await groupClasses(), t = newTok();
  await S().setJSON(TOK(t), { chatId: c.id, title: c.title || '', topic, by: m.from.id, ids: cls.map(x => x.id), exp: Date.now() + 30 * 60e3 });
  const rows = cls.map((x, i) => [{ text: x.label, callback_data: `gl:${t}:${i}` }]);
  rows.push([{ text: '🚫 Not a student group', callback_data: `gl:${t}:-` }], [{ text: '❌ Cancel', callback_data: `gl:${t}:x` }]);
  try {
    await tgSend(m.from.id, `Which class is the Telegram group «${c.title || 'this group'}» for? Only group classes are listed. School announcements will go to this group.`, { reply_markup: { inline_keyboard: rows } });
  } catch { await S().delete(TOK(t)); await say(GROUP_REPLY.noDm); }   // the only reply ever posted in a group: the admin can't be reached privately
  return true;
}

/** Buttons of the private class chooser: gl:<token>:<i|-|x> (choose), glc:<token>:<i|-> (confirm). Anything else is refused. */
export async function onGroupLink(q) {
  const ans = (text, alert) => tg('answerCallbackQuery', { callback_query_id: q.id, text, ...(alert ? { show_alert: true } : {}) });
  const clear = () => tg('editMessageReplyMarkup', { chat_id: q.message?.chat?.id, message_id: q.message?.message_id, reply_markup: { inline_keyboard: [] } }).catch(() => {});
  const mm = String(q.data || '').match(/^gl(c?):([a-z0-9]{6,20}):(\d{1,3}|-|x)$/);
  if (!mm) { await clear(); await ans('This button has expired. Send /linkclass in the group again.', true); return; }   // e.g. the old in-group buttons
  const [, confirm, t, pick] = mm, st = await S().get(TOK(t), { type: 'json' });
  const p = await profileOfUser(q.from?.id);
  if (!isAdmin(p) || !st || st.by !== q.from?.id || q.message?.chat?.type !== 'private') { await ans('Only the director or the manager who asked can choose, in their private chat with the bot.', true); return; }
  if (st.exp < Date.now()) { await S().delete(TOK(t)); await clear(); await ans('This choice has expired. Send /linkclass in the group again.', true); return; }
  if (pick === 'x') { await S().delete(TOK(t)); await clear(); await ans('Cancelled'); await tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: 'Cancelled. The group was not changed.' }).catch(() => {}); return; }
  const cls = await groupClasses(), cid = pick === '-' ? null : st.ids[+pick];
  const c = cid && cls.find(x => x.id === cid);
  if (pick !== '-' && !c) { await ans('That class can no longer be linked (closed or not a group class).', true); return; }
  if (!confirm) {
    await ans('Check and confirm');
    await tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id,
      text: c ? `Link the Telegram group «${st.title}» to the class ${c.label}?\nSchool announcements will go to this group.` : `Mark the Telegram group «${st.title}» as not a student group?\nIt will not get school announcements.`,
      reply_markup: { inline_keyboard: [[{ text: '✅ Confirm', callback_data: `glc:${t}:${pick}` }, { text: '❌ Cancel', callback_data: `gl:${t}:x` }]] } });
    return;
  }
  const G = await loadGroups(), k = String(st.chatId);
  if (!G[k] || G[k].active === false) { await S().delete(TOK(t)); await clear(); await ans('The bot is no longer in that group.', true); return; }
  G[k] = { ...G[k], classId: c ? c.id : null, notStudents: !c, topic: st.topic || null, linkedBy: p.name || '', linkedAt: new Date().toISOString() };
  await saveGroups(G); await S().delete(TOK(t));
  await ans('✓');
  await tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: c ? `✅ «${st.title}» is linked to ${c.label}.` : `✅ «${st.title}» is marked as not a student group.` }).catch(() => {});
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
  const gc = await groupClasses(), byId = Object.fromEntries(classes.map(c => [c.id, c])), groups = [], skipped = [];
  for (const [k, g] of Object.entries(G)) {
    const c = g.classId && byId[g.classId];
    if (!g.active) skipped.push({ title: g.title, why: 'the bot is no longer in it' });
    else if (!g.classId) skipped.push({ title: g.title, why: g.notStudents ? 'marked not a student group' : 'not linked to a class yet (/linkclass)' });
    else if (!openClass(c)) skipped.push({ title: g.title, why: 'its class is closed' });
    else if (!isGroupClassIn(gc, c.id)) skipped.push({ title: g.title, why: 'linked to a class that is not a group class' });
    else if (!seen.has(k)) { seen.add(k); groups.push({ chatId: Number(k), title: g.title, cls: c.label, topic: g.topic || null }); }
  }
  return { students: S1.sort((a, b) => a.name.localeCompare(b.name)), groups: groups.sort((a, b) => a.cls.localeCompare(b.cls)), skipped };
}

/** Send `text` exactly as written, once per chat. dry: only who would get it. */
export async function announce(text, { dry = false, by = '', groupsOnly = false } = {}) {
  text = String(text || ''); if (!text.trim()) throw new Error('empty');
  const h = await hash(text), rec = (await S().get(REC(h), { type: 'json' })) || { text, by, sent: {}, failed: {} };
  const aud = await audience(), all = [...aud.groups.map(g => ({ ...g, kind: 'group', name: g.title })), ...(groupsOnly ? [] : aud.students.map(s => ({ ...s, kind: 'student' })))];
  const todo = all.filter(r => !rec.sent[r.chatId]), already = all.length - todo.length;
  if (dry) return { hash: h, groupsOnly, groups: aud.groups, students: groupsOnly ? 0 : aud.students.length, skipped: aud.skipped, toSend: todo.length, alreadySent: already };
  const res = { groupsOnly, groupsSent: [], studentsSent: 0, failed: [], alreadySent: already, skipped: aud.skipped };
  for (const r of todo) {
    try {
      const msg = await tg('sendMessage', { chat_id: r.chatId, text: text.slice(0, 4096), disable_web_page_preview: true, ...(r.kind === 'group' && r.topic ? { message_thread_id: r.topic } : {}) });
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
  d.groupsOnly ? `👥 Students privately: none (class group chats only)` : `👥 ${d.students} active students privately`,
  `💬 ${d.groups.length} class group chats${d.groups.length ? ':\n' + d.groups.map(g => `   • ${g.title} (${g.cls})`).join('\n') : ' (none linked yet: send /linkclass in each class group)'}`,
  d.alreadySent ? `↩️ ${d.alreadySent} chats already got this exact text and will be skipped.` : '',
  d.skipped.length ? `⏭ Not sent to: ${d.skipped.map(s => `${s.title} (${s.why})`).join('; ')}` : ''
].filter(Boolean).join('\n');

/** Returns true when the message was part of the /announce flow. */
// /announce (students privately + groups): director only. /announce_groups (group chats only): director or manager.
export async function announceText(chatId, me, m) {
  if (!isAdmin(me)) return false;
  const text = String(m.text || '');
  const cmd = text.trim().match(/^\/announce(_?groups)?(@\w+)?(?:\s+|$)/i);
  if (cmd) {
    const groupsOnly = !!cmd[1], rest = text.trim().slice(cmd[0].length);
    if (!groupsOnly && !isDirector(me)) { await tgSend(chatId, 'Only the director can send to students privately. For the class group chats, use /announce_groups.'); return true; }
    if (!rest) { await S().setJSON(PEND(chatId), { exp: Date.now() + 30 * 60e3, groupsOnly }); await tgSend(chatId, groupsOnly ? '📣 Send me the announcement text now, exactly as it should go out. It goes ONLY to the linked class group chats (no private messages). /cancel to stop.' : '📣 Send me the announcement text now, exactly as it should go out. It goes to every active student privately and to every linked class group. For group chats only, use /announce_groups instead. /cancel to stop.'); return true; }
    return showPreview(chatId, rest, groupsOnly);
  }
  const p = await S().get(PEND(chatId), { type: 'json' });
  if (!p || p.exp < Date.now() || p.text || (!p.groupsOnly && !isDirector(me))) return false;
  if (/^\/cancel\b/i.test(text.trim())) { await S().delete(PEND(chatId)); await tgSend(chatId, 'Cancelled. Nothing was sent.'); return true; }
  if (!text.trim()) { await tgSend(chatId, 'Please send the announcement as text.'); return true; }
  return showPreview(chatId, text, !!p.groupsOnly);
}
async function showPreview(chatId, text, groupsOnly = false) {
  const d = await announce(text, { dry: true, groupsOnly });
  await S().setJSON(PEND(chatId), { exp: Date.now() + 30 * 60e3, text, groupsOnly });
  await tgSend(chatId, text);
  await tgSend(chatId, preview(d), { reply_markup: { inline_keyboard: [[{ text: `✅ Send to ${d.toSend} chats`, callback_data: 'an:go' }, { text: '❌ Cancel', callback_data: 'an:no' }]] } });
  return true;
}
/** ✅ Send / ❌ Cancel under the preview. */
export async function announceCallback(q, me) {
  const chatId = q.message?.chat?.id;
  const p = await S().get(PEND(chatId), { type: 'json' });
  if (!isAdmin(me) || (!(p && p.groupsOnly) && !isDirector(me))) { await tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Only the director (or the manager, for group chats) can send announcements.', show_alert: true }); return; }
  await tg('editMessageReplyMarkup', { chat_id: chatId, message_id: q.message.message_id, reply_markup: { inline_keyboard: [] } }).catch(() => {});
  if (q.data === 'an:no' || !p?.text || p.exp < Date.now()) { await S().delete(PEND(chatId)); await tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Cancelled' }); if (q.data !== 'an:no') await tgSend(chatId, 'This preview has expired. Send /announce again.'); return; }
  await S().delete(PEND(chatId));
  await tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Sending…' });
  const r = await announce(p.text, { by: me.name || 'director', groupsOnly: !!p.groupsOnly });
  await tgSend(chatId, [
    `✅ Announcement sent.`,
    `💬 Groups (${r.groupsSent.length}): ${r.groupsSent.join(', ') || 'none'}`,
    r.groupsOnly ? `👥 Students privately: none (group chats only)` : `👥 Students privately: ${r.studentsSent}`,
    r.alreadySent ? `↩️ Skipped, already had it: ${r.alreadySent}` : '',
    r.failed.length ? `⚠️ Failed (${r.failed.length}): ${r.failed.map(f => `${f.name} — ${f.error}`).join('; ')}` : '',
    r.skipped.length ? `⏭ Not sent to: ${r.skipped.map(s => `${s.title} (${s.why})`).join('; ')}` : ''
  ].filter(Boolean).join('\n'));
}
