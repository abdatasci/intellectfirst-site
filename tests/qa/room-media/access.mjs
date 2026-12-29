// Who may play a course-book clip, asked of the real school-api.mjs with made-up people (no browser, nothing is sent anywhere).
//   TELEGRAM_BOT_TOKEN=1:test-only MEDIA=<folder with s/*.webp> CLIP=<any mp4> MP3=<any mp3> node --import ./tests/qa/room-media/register.mjs tests/qa/room-media/access.mjs
import { createHmac, createHash } from 'node:crypto'; import { readFile } from 'node:fs/promises';
process.env.IFADMIN_SYNC_KEY = 'test-only-'.repeat(4); process.env.TELEGRAM_BOT_TOKEN = '1:test-only'; process.env.PORT = process.env.PORT || '8843';
const S = await import('./serve.mjs'), { getStore } = await import('./stub-blobs.mjs'), C = await import('../../../netlify/lib/clips.mjs');
let pass = 0, fail = 0; const ok = (c, m, x = '') => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'FAIL', m, x); };
const K = S.CLIP, MP3 = 'ef/b1/english_file_fifth_edition_intermediate_student_book_7-1.mp3', R = { range: 'bytes=0-99' }, play = (who, h = {}, q = '') => S.call(who, 'media/' + K + q, { headers: { ...R, ...h } });
const sign = async (who, keys, h = {}) => { const r = await S.call(who, 'media-sign', { method: 'POST', body: { keys }, headers: { 'content-type': 'application/json', ...h } }); return { status: r.status, cookie: r.headers.get('set-cookie') || '', ...(await r.json().catch(() => ({}))) }; };
const classes = async f => { const st = getStore('school'), l = await st.get('classes', { type: 'json' }); f(l); await st.setJSON('classes', l); await st.setJSON('version', Date.now()); await new Promise(r => setTimeout(r, 20)); };
// 1. each person
for (const [who, want, what] of [['director', 206, 'the director'], ['emma', 206, 'the class\'s teacher'], ['maya', 206, 'a student of the class'], ['boris', 206, 'a student of the class, by school record'], ['nora', 403, 'a student of another class'], ['olga', 403, 'a teacher of another class'], ['outsider', 403, 'a student without a class'], ['wanda', 403, 'a student who left'], [null, 401, 'nobody signed in']]) {
  const r = await play(who); ok(r.status === want, what + ': ' + want, r.status); if (want !== 206) ok((await r.arrayBuffer()).byteLength < 200 && !/video/.test(r.headers.get('content-type')), '   no part of the clip in the answer'); }
// 2. the answer itself
const full = await readFile(process.env.CLIP), a = await play('maya'); ok(/no-store/.test(a.headers.get('cache-control')) && /private/.test(a.headers.get('cache-control')), 'not kept in a cache', a.headers.get('cache-control')); ok(a.headers.get('cross-origin-resource-policy') === 'same-origin', 'no other site may show it');
{ const h = createHash('sha256'); let at = 0, n = 0; while (at < full.length) { const r = await play('maya', { range: `bytes=${at}-` }), b = Buffer.from(await r.arrayBuffer()); if (r.status !== 206 || !b.length) break; h.update(b); at += b.length; n++; } ok(h.digest('hex') === createHash('sha256').update(full).digest('hex'), 'the whole clip arrives byte for byte', n + ' parts, ' + at + ' bytes'); }
{ const p = Math.floor(full.length * .7), r = await play('maya', { range: `bytes=${p}-${p + 999}` }), b = Buffer.from(await r.arrayBuffer()); ok(b.equals(full.subarray(p, p + 1000)) && r.headers.get('content-range') === `bytes ${p}-${p + 999}/${full.length}`, 'a jump into the middle gives the right part'); }
{ const r = await play('maya', { range: 'bytes=0-1' }); ok(r.status === 206 && r.headers.get('content-length') === '2', 'the two-byte question that Safari asks first'); }
ok((await play('maya', { range: `bytes=${full.length}-` })).status === 416, 'past the end: 416');
// 3. a copied address
ok((await play('maya', { 'sec-fetch-dest': 'document' })).status === 403, 'pasted into the address bar, even by a student of the class: 403');
ok((await play('maya', { 'sec-fetch-dest': 'video', 'sec-fetch-site': 'cross-site' })).status === 403, 'shown on another site: 403');
const m = await sign('maya', [K, MP3]); ok(!m.s[K] && m.no.length === 0, 'the site gives no signed link for a clip', JSON.stringify(m.no)); ok(!!m.s[MP3], 'recordings still get theirs'); ok(!m.cookie, 'a normal browser gets no ticket');
const exp = Math.floor(Date.now() / 1000) + 3600, old = exp + '.' + createHmac('sha256', process.env.IFADMIN_SYNC_KEY).update('media|' + K + '|' + exp).digest('hex').slice(0, 32);
for (const [who, want] of [[null, 401], ['nora', 403], ['outsider', 403]]) ok((await play(who, {}, '?s=' + old)).status === want, `a link signed the old way, ${who || 'signed out'}: ${want}`);
ok((await S.call(null, 'media/' + MP3 + '?s=' + m.s[MP3], { headers: R })).status < 300, 'a recording\'s signed link works as before');
for (const v of ['EF/b1/x.mp4', 'ef/b1/../b1/' + K.split('/').pop(), 'ef//b1/' + K.split('/').pop(), K + '~0', K + '~meta', K.replace('.mp4', '.MP4'), K.replace('.mp4', '%2Emp4')]) { const r = await S.call('nora', 'media/' + v, { headers: R }); ok(r.status >= 400, 'another spelling of the address: refused', v.slice(0, 24) + ' ' + r.status); }
{ const n = await sign('nora', [K]); ok(n.no && n.no[0] === K && !n.s[K], 'the other class is told that it may not play it'); }
// 4. Telegram's window: a ticket in a cookie, no key in the address
const init = id => { const u = new URLSearchParams({ auth_date: String(Math.floor(Date.now() / 1000)), user: JSON.stringify({ id, first_name: 'Test' }) }), d = [...u].map(([k, v]) => k + '=' + v).sort().join('\n'); u.set('hash', createHmac('sha256', createHmac('sha256', 'WebAppData').update(process.env.TELEGRAM_BOT_TOKEN).digest()).update(d).digest('hex')); return { 'x-tg-init': u.toString() }; };
await getStore('school').set('bot/chat/71', 'fx-maya'); await getStore('school').set('bot/chat/72', 'fx-nora');
const t = await sign(null, [K], init(71)), jar = t.cookie.split(';')[0]; ok(t.status === 200 && /HttpOnly/.test(t.cookie) && /Secure/.test(t.cookie) && /Path=\/api\/school\/media;/.test(t.cookie), 'a student of the class gets a ticket that scripts can\'t read', t.status);
ok((await play(null, { cookie: jar })).status === 206, 'with the ticket the clip plays'); ok((await play(null)).status === 401, 'the same address without the ticket: 401'); ok((await play('nora', { cookie: jar })).status === 403, 'another student\'s own sign-in counts, not a ticket found on the device: 403');
{ const n = await sign(null, [K], init(72)); ok(n.status === 200 && !n.cookie && n.no.length === 1, 'the other class gets no ticket in Telegram'); }
ok((await S.call(null, 'media/' + MP3, { headers: { ...R, cookie: jar } })).status === 401 && (await S.call(null, 'me', { headers: { cookie: jar } })).status === 401, 'a ticket opens nothing but clips');
{ const bad = jar.slice(0, -1) + (jar.endsWith('0') ? '1' : '0'), other = jar.replace('fx-maya', 'fx-emma'); ok((await play(null, { cookie: bad })).status === 401 && (await play(null, { cookie: other })).status === 401, 'a changed ticket: 401'); }
{ const late = C.ticketCookie('fx-maya', Date.now() - (C.TICKET_S + 60) * 1000).split(';')[0]; ok((await play(null, { cookie: late })).status === 401, 'a ticket older than two hours: 401'); }
// 5. changes count at once
await classes(l => { l[0].uids = l[0].uids.filter(u => u !== 'fx-maya'); }); ok((await play('maya')).status === 403 && (await play(null, { cookie: jar })).status === 403, 'taken out of the class: 403 at the next request, with a ticket too');
await classes(l => { l[0].uids.push('fx-maya'); }); ok((await play('maya')).status === 206, 'back in the class: plays');
await classes(l => { l[1].lastDeck = 'ef-b1-7a'; }); ok((await play('nora')).status === 206 && (await play('olga')).status === 206, 'the other class\'s teacher opens a lesson of this book: that class may play its clips');
await classes(l => { l[1].lastDeck = 'ef-b1p-7a'; }); ok((await play('nora')).status === 403, 'Intermediate Plus is another book: 403'); await classes(l => { l[1].lastDeck = 'ef-a2-7a'; }); ok((await play('nora')).status === 403, 'their own lesson again: 403');
await classes(l => { l[0].left = true; }); ok((await play('maya')).status === 403, 'a closed class: 403'); await classes(l => { delete l[0].left; });
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
