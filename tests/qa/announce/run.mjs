// Tests for the class-group chooser and announcements (netlify/lib/announce.mjs) with fake data.
// Run: node tests/qa/announce/run.mjs   — exits 1 on any failure.
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'ann-'));
copyFileSync(join(here, 'mock.mjs'), join(dir, 'mock.mjs'));
writeFileSync(join(dir, 'announce.mjs'), readFileSync(join(here, '../../../netlify/lib/announce.mjs'), 'utf8')
  .replace("from './bot-core.mjs'", "from './mock.mjs'").replace("import { getStore } from '@netlify/blobs';", "import { getStore } from './mock.mjs';"));
const M = await import(join(dir, 'announce.mjs')), K = await import(join(dir, 'mock.mjs'));
let fail = 0; const ok = (c, msg) => { console.log((c ? '✓ ' : '✗ ') + msg); if (!c) fail++; };

// fake school: real groups (incl. 2-student and 1-student groups), individual/private lessons (some with several students), frozen, closed
const names = ['Zarina Fakeova', 'Timur Testov', 'Aida Sampleva', 'Liza Mockova', 'Dana Dummy', 'Oleg Example', 'Morning One', 'Morning Two', 'Solo Student', 'Adult Only', 'Karina Privateova', 'Ind Two'];
const st = {}; names.forEach((n, i) => st['s' + i] = { n, st: 'active' }); st.s5.st = 'left';
K.setData({
  profiles: { dir: { role: 'admin', teacherId: 't-abdoulie', name: 'Director' }, mgr: { manager: true, name: 'Manager' }, tch: { teacherId: 't-x', name: 'Teacher' }, u0: { studentId: 's0' }, u1: { studentId: 's1' }, u5: { studentId: 's5' } },
  links: { dir: { chatId: 900 }, mgr: { chatId: 901 }, tch: { chatId: 902 }, u0: { chatId: 100 }, u1: { chatId: 101 }, u5: { chatId: 105 } },
  classes: [
    { id: 'c-b1c', label: 'B1 Teen-C' }, { id: 'c-c1', label: 'C1 Teen' },
    { id: 'c-b1bm', label: 'B1-Teen B-Morning' },                                    // 2 active students
    { id: 'c-a2ad', label: 'A2 Adults' },                                            // 1 active student
    { id: 'c-ind', group: 'ind', label: 'Individual (local teacher)' },              // individual lessons, several students
    { id: 'c-ind-s8', group: 'ind', label: 'Solo Student', studentIds: ['s8'] },     // a student's own timetable
    { id: 'c-b1c-s9', group: 'b1c', label: 'Adult Only extra', studentIds: ['s9'] }, // per-student slot inside a group
    { id: 'c-indn', label: 'Native speaker 1-to-1' },
    { id: 'c-pv-karina', label: 'Karina Privateova', private: true },
    { id: 'c-frz', label: 'Frozen Group', frozen: true },
    { id: 'c-old', label: 'Old Group', closed: true }],
  students: [
    ...['s0', 's1', 's2'].map(id => ({ id, classes: ['B1 Teen-C'] })), ...['s3', 's4', 's2', 's5'].map(id => ({ id, classes: ['C1 Teen'] })),
    { id: 's6', classes: ['B1-Teen B-Morning'] }, { id: 's7', classes: ['B1-Teen B-Morning'] }, { id: 's9', classes: ['A2 Adults'] }, { id: 's5', classes: ['A2 Adults'] },
    ...['s8', 's10', 's11'].map(id => ({ id, classes: ['Individual (local teacher)', 'Native speaker 1-to-1', 'Karina Privateova', 'Frozen Group', 'Old Group'] }))]
});
K.mem.set('c/students', JSON.stringify(st)); K.mem.set('bot/chat/900', 'dir'); K.mem.set('bot/chat/901', 'mgr'); K.mem.set('bot/chat/902', 'tch');
// the two groups linked live today (must be kept), and one wrongly linked to an individual lesson
K.mem.set('bot/groups', JSON.stringify({ '-1': { title: 'B1 B-Morning chat', type: 'supergroup', active: true, classId: 'c-b1bm' }, '-2': { title: 'C1 chat', type: 'group', active: true, classId: 'c-c1' }, '-3': { title: 'Leaky', type: 'group', active: true, classId: 'c-ind' } }));
const GROUPS = ['A2 Adults', 'B1 Teen-C', 'B1-Teen B-Morning', 'C1 Teen'];

const personal = [...names, 'Karina', 'Individual', 'individual', '1-to-1', 'Frozen Group', 'Old Group'];
const groupText = () => K.calls.filter(([m, b]) => b && b.chat_id < 0).map(([, b]) => JSON.stringify(b)).join('\n');
const gm = (from, text, id = -4, title = 'New class chat') => M.onGroupMessage({ chat: { id, type: 'group', title }, from: { id: from }, text });
const lastTo = id => [...K.calls].reverse().find(([m, b]) => m === 'sendMessage' && b.chat_id === id)?.[1];
const press = (from, data, chat = from) => M.onGroupLink({ id: 'q', data, from: { id: from }, message: { chat: { id: chat, type: chat < 0 ? 'group' : 'private' }, message_id: 7 } });

// 1. group chooser offers only real group classes
const gc = (await M.groupClasses()).map(c => c.label);
ok(JSON.stringify(gc) === JSON.stringify(GROUPS), 'chooser lists every open group class, by type not head count: ' + gc.join(', '));
ok(gc.includes('B1-Teen B-Morning') && gc.includes('A2 Adults'), 'B1-Teen B-Morning (2 students) and A2 Adults (1 student) are offered');

// 2. a student / teacher / stranger cannot start linking, and gets no class data
K.calls.length = 0;
await gm(555, '/linkclass'); await gm(902, '/linkclass@IF_Academy_bot');
ok(K.calls.filter(([m, b]) => m === 'sendMessage' && b.chat_id > 0).length === 0, 'non-admins: nothing sent privately');
ok(!K.calls.some(([, b]) => b && b.reply_markup), 'non-admins: no buttons in the group');

// 3. director: nothing about classes or students in the group; options in the private chat
K.calls.length = 0;
await gm(900, '/linkclass');
const g = groupText(), dm = lastTo(900);
ok(!personal.some(w => g.includes(w)) && !GROUPS.some(l => g.includes(l)) && !g.includes('reply_markup'), 'group gets one neutral line, no class names, no buttons');
const labels = dm.reply_markup.inline_keyboard.flat().map(b => b.text);
ok(GROUPS.every(l => labels.includes(l)) && !labels.some(l => personal.some(w => l.includes(w))), 'private chooser: group classes only, no individual/private/frozen/closed: ' + labels.join(' | '));

// 4. callbacks: the old in-group buttons and every other forgery are refused
const rowB1C = dm.reply_markup.inline_keyboard.findIndex(r => r[0].text === 'B1 Teen-C'), data = dm.reply_markup.inline_keyboard[rowB1C][0].callback_data, tok = data.split(':')[1], idx = data.split(':')[2];
const before = K.mem.get('bot/groups');
await press(900, 'gl:c-ind-1', -4);                          // old style button from inside a group
await press(555, data); await press(902, data);             // someone else
await press(901, data, 901);                                 // the manager, but not the one who asked
await press(900, data, -4);                                  // right person, pressed inside a group
await press(900, `glc:${tok}:99`);                           // index that is not on the list
await press(900, `glc:zzzzzzzz:0`);                          // unknown token
ok(K.mem.get('bot/groups') === before, 'forged, old, foreign and out-of-range buttons change nothing');

// 5. choose → confirm step (nothing saved yet) → confirm saves
await press(900, data);
ok(K.mem.get('bot/groups') === before && /Confirm/.test(JSON.stringify(K.calls.at(-1))), 'choosing asks for confirmation first and saves nothing');
await M.onGroupMessage({ chat: { id: -4, type: 'group', title: 'New class chat' }, from: { id: 1 }, text: 'hi' });   // registers -4 as active (normally my_chat_member)
await press(900, `glc:${tok}:${idx}`);
const G = JSON.parse(K.mem.get('bot/groups'));
ok(G['-4'].classId === 'c-b1c' && G['-1'].classId === 'c-b1bm' && G['-2'].classId === 'c-c1' && G['-3'].classId === 'c-ind', 'confirmed link saved; existing links are kept as they were');
ok(!K.mem.get('bot/gl/' + tok), 'used choice cannot be replayed');
await press(900, `glc:${tok}:0`);
ok(JSON.parse(K.mem.get('bot/groups'))['-4'].classId === 'c-b1c', 'replaying the confirm button changes nothing');

// 6. no private chat with the bot yet → neutral group message, nothing leaked
K.calls.length = 0; K.noDm.add(901);
await gm(901, '/linkclass', -5, 'Another chat');
ok(!personal.some(w => groupText().includes(w)) && !groupText().includes('reply_markup'), 'manager without a private chat: neutral message only');

// 7. announcements: exact text, students privately + valid groups only, once each
const T = 'Hi everyone! For IF Game Night… exact text 🎲\nLine 2';
const dry = await M.announce(T, { dry: true });
ok(dry.students === 2 && dry.groups.map(x => x.chatId).sort().join() === '-1,-2,-4', 'audience: 2 active students (not staff, not left) + 3 group chats incl. B1-Teen B-Morning');
ok(dry.skipped.some(s => s.title === 'Leaky' && /not a group class/.test(s.why)), 'a group linked to an individual lesson is skipped');
K.calls.length = 0;
const r1 = await M.announce(T);
const sends = K.calls.filter(([m]) => m === 'sendMessage');
ok(sends.length === 5 && sends.every(([, b]) => b.text === T), 'sent once to each of 5 chats, text unchanged');
K.calls.length = 0;
const r2 = await M.announce(T);
ok(K.calls.filter(([m]) => m === 'sendMessage').length === 0 && r2.alreadySent === 5, 'sending the same text again sends nothing (receipts kept)');

// 8. group chats only: no private messages at all
const T2 = 'Game Night: please bring a board game!';
const dry2 = await M.announce(T2, { dry: true, groupsOnly: true });
ok(dry2.students === 0 && dry2.toSend === 3, 'groups only (dry): 0 private chats, 3 group chats');
K.calls.length = 0;
const r3 = await M.announce(T2, { groupsOnly: true });
const s3 = K.calls.filter(([m]) => m === 'sendMessage');
ok(s3.length === 3 && s3.every(([, b]) => b.chat_id < 0 && b.text === T2) && r3.studentsSent === 0, 'groups only: sent to the 3 groups, no student chat, exact text');
K.calls.length = 0; await M.announce(T2, { groupsOnly: true });
ok(K.calls.filter(([m]) => m === 'sendMessage').length === 0, 'groups only: a repeat sends nothing');

// 9. /announce_groups in the director's chat: preview says no private chats; Send goes to groups only
K.calls.length = 0;
const D = { role: 'admin', name: 'Director' }, T3 = 'Exact Saturday text 🎲';
await M.announceText(900, D, { text: '/announce_groups' }); await M.announceText(900, D, { text: T3 });
const pv = K.calls.filter(([m, b]) => m === 'sendMessage' && b.chat_id === 900).map(([, b]) => b.text).join('\n');
ok(/Students privately: none/.test(pv) && /Send to 3 chats/.test(JSON.stringify(K.calls)), 'preview: "Students privately: none", 3 chats');
K.calls.length = 0;
await M.announceCallback({ id: 'q', data: 'an:go', message: { chat: { id: 900 }, message_id: 9 } }, D);
const s4 = K.calls.filter(([m, b]) => m === 'sendMessage' && b.text === T3).map(([, b]) => b.chat_id);
ok(s4.length === 3 && s4.every(id => id < 0), 'Send: only the 3 group chats got it');
const MG = { manager: true, name: 'Manager' }; K.noDm.delete(901);
K.calls.length = 0;
await M.announceText(901, MG, { text: '/announce' });
ok(!K.mem.get('bot/ann/pending/901') && /Only the director/.test(lastTo(901).text), 'manager: /announce (private chats) refused');
await M.announceText(901, MG, { text: 'Manager text' });
ok(!K.mem.get('bot/ann/pending/901'), 'manager: no private-chat draft is started');
await M.announceText(901, MG, { text: '/announce_groups Manager group text' });
ok(JSON.parse(K.mem.get('bot/ann/pending/901')).groupsOnly === true, 'manager: /announce_groups opens a group-only preview');
K.calls.length = 0;
await M.announceCallback({ id: 'q', data: 'an:go', message: { chat: { id: 901 }, message_id: 3 } }, MG);
const s5 = K.calls.filter(([m, b]) => m === 'sendMessage' && b.text === 'Manager group text').map(([, b]) => b.chat_id);
ok(s5.length === 3 && s5.every(id => id < 0), 'manager: Send reaches the 3 groups only');
K.mem.set('bot/ann/pending/901', JSON.stringify({ exp: Date.now() + 60000, text: 'forged full send' }));
K.calls.length = 0;
await M.announceCallback({ id: 'q', data: 'an:go', message: { chat: { id: 901 }, message_id: 4 } }, MG);
ok(!K.calls.some(([m, b]) => m === 'sendMessage' && b.text === 'forged full send'), 'manager: cannot confirm a send that includes private chats');
const stTry = await M.announceText(100, { studentId: 's0' }, { text: '/announce_groups hi' });
ok(stTry === false, 'a student cannot announce');

// 10. forum groups: /linkclass in a topic → replies in that topic; announcements go to that topic
K.calls.length = 0; K.noDm.delete(901);
await M.onGroupMessage({ chat: { id: -6, type: 'supergroup', title: 'B1 Teen A forum', is_forum: true }, from: { id: 1 }, text: 'x' });
await M.onGroupMessage({ chat: { id: -6, type: 'supergroup', title: 'B1 Teen A forum', is_forum: true }, from: { id: 900 }, text: '/linkclass', is_topic_message: true, message_thread_id: 77 });
const inGroup = K.calls.filter(([m, b]) => m === 'sendMessage' && b.chat_id === -6);
ok(inGroup.length === 1 && inGroup[0][1].message_thread_id === 77, 'reply goes to the topic where /linkclass was sent');
const dm6 = lastTo(900), row6 = dm6.reply_markup.inline_keyboard.find(r => r[0].text === 'C1 Teen')[0].callback_data, [, tk6, ix6] = row6.split(':');
await press(900, row6); await press(900, `glc:${tk6}:${ix6}`);
const conf = K.calls.filter(([m, b]) => m === 'sendMessage' && b.chat_id === -6).at(-1)[1];
ok(JSON.parse(K.mem.get('bot/groups'))['-6'].topic === 77 && conf.message_thread_id === 77, 'link saved with its topic; confirmation in the topic');
K.calls.length = 0; await M.announce('Topic test', { groupsOnly: true });
const tsend = K.calls.find(([m, b]) => m === 'sendMessage' && b.chat_id === -6);
ok(tsend && tsend[1].message_thread_id === 77 && K.calls.filter(([m, b]) => m === 'sendMessage' && b.chat_id !== -6).every(([, b]) => !b.message_thread_id), 'announcement goes to that topic; other groups unchanged');

console.log(fail ? `\n${fail} FAILED` : '\nAll passed'); process.exit(fail ? 1 : 0);
