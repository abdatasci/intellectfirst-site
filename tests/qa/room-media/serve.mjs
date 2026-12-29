// The lesson room on this computer only, with four made-up people. Nothing is sent anywhere.
//   LESSONS=/path/to/lessons node --import ./tests/qa/lesson-canvas/register.mjs tests/qa/lesson-canvas/serve.mjs
//   then open http://localhost:8790 (each person has an address of their own, so all of them fit in one browser)
import http from 'node:http';
import { AsyncLocalStorage } from 'node:async_hooks';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';

const ROOT = new URL('../../../', import.meta.url).pathname, LESSONS = process.env.LESSONS, PORT = +process.env.PORT || 8790;
const als = new AsyncLocalStorage(); Object.defineProperty(globalThis, '__USER', { get: () => als.getStore() || null });
const blocked = []; globalThis.fetch = async u => { blocked.push(String(u).slice(0, 60)); return new Response('{"ok":true,"result":{}}', { status: 200, headers: { 'content-type': 'application/json' } }); };
const { getStore } = await import('./stub-blobs.mjs'), { default: school } = await import('../../../netlify/functions/school-api.mjs');
export const PEOPLE = { director: 'Dina', emma: 'Emma', maya: 'Maya', daniel: 'Daniel', sofia: 'Sofia', outsider: 'Oscar', nora: 'Nora', olga: 'Olga', boris: 'Boris', wanda: 'Wanda' };   // Nora: a student of another course; Olga: a teacher of another course; Boris: a school-record student of this class; Wanda: a student who left
export const CLASS = 'fx-room';
const S = getStore('ielts'); export const M = getStore('media'), MEDIA = process.env.MEDIA;
export const ids = ['ef-b1-7a'];
const idx = JSON.parse(await readFile(join(ROOT, 'lessons/index.json'), 'utf8')); let more = { decks: [] }; try { more = JSON.parse(await readFile(join(ROOT, 'lessons/index-more.json'), 'utf8')); } catch {}
const known = idx.decks.concat(more.decks).map(d => d.id);
export const B1 = idx.decks.filter(d => d.book === 'b-ef-b1').map(d => d.id);   // every Intermediate lesson gets the same stand-in slides
for (const f of await readdir(MEDIA + '/s')) { const b = await readFile(MEDIA + '/s/' + f); for (const d of B1) await M.set('lessons/' + d + '/g2/' + f, b); }
export const CLIP = 'ef/b1/ef5e_int_7a_1a_vocabulary.mp4', putClip = async f => { const b = await readFile(f), cs = 4 * 1024 * 1024; await M.delete(CLIP); if (process.env.PIECES || b.length > cs) { const c = b.length > cs ? cs : cs; for (let i = 0; i * c < b.length; i++) await M.set(CLIP + '~' + i, b.subarray(i * c, (i + 1) * c)); await M.setJSON(CLIP + '~meta', { n: Math.ceil(b.length / c), size: b.length, cs: c }); } else await M.set(CLIP, b); };
export const dropClip = async () => { for (const k of ['', '~meta', '~0', '~1', '~2', '~3', '~4', '~5', '~6']) await M.delete(CLIP + k); };
if (!process.env.NOCLIP) await putClip(process.env.CLIP || MEDIA + '/h264.mp4');
await M.set('ef/b1/english_file_fifth_edition_intermediate_student_book_7-1.mp3', await readFile(process.env.MP3)); await getStore('ielts').setJSON('contentKey', { key: Buffer.alloc(32, 7).toString('base64') });
for (const [u, name] of Object.entries(PEOPLE)) await S.setJSON('u/fx-' + u + '/profile', u === 'director' ? { role: 'admin', teacherId: 't-abdoulie', name, approved: true } : u === 'emma' ? { role: 'teacher', teacherId: 't-fx', name, approved: true } : { role: 'student', name, track: 'private', approved: true });
await S.setJSON('u/fx-olga/profile', { role: 'teacher', teacherId: 't-olga', name: 'Olga', approved: true });
for (const w of ['boris', 'wanda']) await S.setJSON('u/fx-' + w + '/profile', { role: 'student', name: PEOPLE[w], studentId: 's-' + w, approved: true });
await getStore('school').setJSON('students', [{ id: 's-boris', first: 'Boris', last: 'Test', status: 'active', groups: ['fxg'] }, { id: 's-wanda', first: 'Wanda', last: 'Test', status: 'withdrawn', groups: ['fxg'] }]);
await getStore('school').setJSON('teachers', [{ id: 't-fx', name: 'Emma' }, { id: 't-olga', name: 'Olga' }]); await getStore('school').setJSON('version', 1e6);
await getStore('school').setJSON('classes', [{ id: CLASS, label: 'Test class', teacherId: 't-fx', meet: 'fx-meet', schedule: '', uids: ['fx-maya', 'fx-daniel', 'fx-sofia'], studentIds: ['s-boris', 's-wanda'], bookId: 'b-ef-b1', deckBook: 'b-ef-b1', pos: { 'ef-b1-7a': 9 }, online: true, lastDeck: ids[0] || '' },
  { id: 'fx-other', label: 'Other class', teacherId: 't-olga', meet: 'fx-meet2', schedule: '', uids: ['fx-nora'], studentIds: [], bookId: 'b-ef-a2', deckBook: 'b-ef-a2', online: true, lastDeck: 'ef-a2-7a' }]);
/** One request to the real school-api.mjs. */
export const call = (who, path, { method = 'GET', body, headers = {} } = {}) => als.run(who ? { id: 'fx-' + who, email: who + '@example.invalid' } : null, () => school(new Request('http://fx.test/api/school/' + path, { method, headers, body: body && JSON.stringify(body) })));
export const media = (who, key, range) => call(who, 'media/' + key, { headers: range ? { range } : {} });
/** Test switches: out = people whose sign-in has run out for the clip; slow = bytes a second for a person's clip; log = clip requests. */
export const ctl = { out: new Set(), slow: {}, log: [] };
/* ---- the live connection ---- */
const live = new Map(), last = {};
const can = (t, ch, what) => { const c = (t.cap || {})[ch.replace(/\|p$/, '')]; return !!c && c.includes(/\|p$/.test(ch) ? 'presence' : what); };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const inject = who => `<script>(function(){var u=${JSON.stringify(who ? { id: 'fx-' + who, email: who + '@example.invalid', confirmedAt: '2026-12-01T00:00:00Z', user_metadata: {}, app_metadata: {} } : null)},no=async function(){return null};try{localStorage.setItem('if.lang','en')}catch(e){}Object.defineProperty(window,'NFIdentity',{get:function(){return{getUser:async function(){return u},refreshSession:no,handleAuthCallback:no,login:no,signup:no,logout:no,updateUser:no}},set:function(){}})})()</script><script src="/demo/online-class/people.js"></script><script>(function(){var n=${JSON.stringify(PEOPLE[who] || 'Maya')};if(!window.DemoPeople||DemoPeople.names.indexOf(n)<0)return;var P=DemoPeople.person(n),md=navigator.mediaDevices;if(!md)return;md.getUserMedia=async function(c){var s=P.stream(),o=new MediaStream();if(c.video)o.addTrack(s.getVideoTracks()[0].clone());if(c.audio&&s.getAudioTracks()[0])o.addTrack(s.getAudioTracks()[0].clone());return o};md.enumerateDevices=async function(){return[{kind:'audioinput',deviceId:'m',label:'Test microphone'},{kind:'videoinput',deviceId:'c',label:'Drawn camera'}]}})()</script>`;
export const server = http.createServer(async (req, res) => {
  const host = String(req.headers.host || ''), who = Object.keys(PEOPLE).find(k => host.startsWith(k + '.')) || '', u = new URL(req.url, 'http://' + host), p = decodeURIComponent(u.pathname), end = (s, b, t) => { res.writeHead(s, { 'content-type': t || 'application/json', 'cache-control': 'no-store' }); res.end(b); };
  try {
    if (p === '/__live/sub') { const t = JSON.parse(u.searchParams.get('t')), r = JSON.parse(u.searchParams.get('r') || '{}'), id = u.searchParams.get('id'); res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); res.write(':ok\n\n'); live.set(id, { t, res });
      for (const ch in r) if (can(t, ch, 'subscribe')) (last[ch] || []).slice(-r[ch]).forEach(m => res.write('data: ' + JSON.stringify(m) + '\n\n')); req.on('close', () => { if ((live.get(id) || {}).res === res) live.delete(id); }); return; }
    const body = ['GET', 'HEAD'].includes(req.method) ? undefined : await new Promise(r => { const b = []; req.on('data', x => b.push(x)); req.on('end', () => r(Buffer.concat(b))); });
    if (p === '/__live/pub') { const c = live.get(u.searchParams.get('id')), m = JSON.parse(body); if (!c || !can(c.t, m.ch, 'publish')) return end(403, '{}'); m.clientId = c.t.clientId; if (!/\|p$/.test(m.ch)) (last[m.ch] = (last[m.ch] || []).slice(-49)).push(m); for (const [id, x] of live) if (id !== u.searchParams.get('id') && can(x.t, m.ch, 'subscribe')) x.res.write('data: ' + JSON.stringify(m) + '\n\n'); return end(200, '{}'); }
    if (p.startsWith('/api/school/')) { const clip = p.endsWith('.mp4'), t0 = Date.now(), r = await als.run(who && !(clip && ctl.out.has(who)) ? { id: 'fx-' + who, email: who + '@example.invalid' } : null, () => school(new Request('http://' + host + req.url, { method: req.method, headers: { 'content-type': req.headers['content-type'] || 'application/json', ...Object.fromEntries(['range', 'cookie', 'sec-fetch-dest', 'sec-fetch-site', 'x-tg-init'].filter(k => req.headers[k]).map(k => [k, req.headers[k]])) }, body }))); res.writeHead(r.status, { ...Object.fromEntries(r.headers), 'cache-control': 'no-store' }); const buf = Buffer.from(await r.arrayBuffer());
      if (clip) ctl.log.push({ who, status: r.status, range: req.headers.range || '', url: req.url, n: buf.length });
      if (clip && ctl.slow[who]) { let i = 0, gone = false; res.on('close', () => { gone = true; }); while (i < buf.length && !gone) { const n = Math.round((ctl.slow[who] || 1e9) / 20); if (!res.write(buf.subarray(i, i + n))) await Promise.race([new Promise(k => res.once('drain', k)), new Promise(k => setTimeout(k, 3000))]); i += n; await new Promise(k => setTimeout(k, 50)); } }
      else res.write(buf);
      return res.end(); }
    if (p.startsWith('/api/') || p.startsWith('/.netlify/')) return end(404, '{}');
    if (p === '/live/vendor/ably.min.js') return end(200, await readFile(new URL('./live.js', import.meta.url)), TYPES['.js']);
    if (p === '/' && !who) return end(200, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Lesson room test</title><style>body{font:18px/1.5 system-ui;max-width:640px;margin:8vh auto;padding:0 20px;color:#0B1930}a{color:#0E7A74}li{margin:8px 0}</style><h1>Lesson room test</h1><p>Made-up people, on this computer only. Open the teacher first, and then open the students in other tabs or windows.</p>${ids.map(id => `<h2>${id}</h2><ul>${['emma', 'maya', 'daniel', 'sofia'].map(k => `<li><a target="_blank" href="http://${k}.localhost:${PORT}/me/#/room/${CLASS}/${id}">${PEOPLE[k]}, ${k === 'emma' ? 'teacher' : 'student'}</a></li>`).join('')}</ul>`).join('')}`, TYPES['.html']);
    let f = normalize(join(ROOT, p)); if (!f.startsWith(ROOT) || /\/(netlify|\.git|tools)\//.test(f)) return end(404, 'no'); if ((await stat(f)).isDirectory()) f = join(f, 'index.html');
    let d = await readFile(f); if (f.endsWith('/me/index.html')) d = Buffer.from(String(d).replace('<head>', '<head>' + inject(who))); end(200, d, TYPES[extname(f)] || 'application/octet-stream');
  } catch (e) { if (e.code !== 'ENOENT') console.error(p, e); end(e.code === 'ENOENT' ? 404 : 500, '{}'); }
});
await new Promise(r => server.listen(PORT, r)); export const outside = blocked;
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) console.log('Open http://localhost:' + PORT);
