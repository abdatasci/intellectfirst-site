// The lesson room on this computer only, with four made-up people. Nothing is sent anywhere.
//   LESSONS=/path/to/lessons node --import ./tests/qa/lesson-canvas/register.mjs tests/qa/lesson-canvas/serve.mjs
//   then open http://localhost:8790 (each person has an address of their own, so all of them fit in one browser)
import http from 'node:http';
import { AsyncLocalStorage } from 'node:async_hooks';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
process.env.IF_CANVAS = process.env.IF_CANVAS || 'on';
const ROOT = new URL('../../../', import.meta.url).pathname, LESSONS = process.env.LESSONS, PORT = +process.env.PORT || 8790;
const als = new AsyncLocalStorage(); Object.defineProperty(globalThis, '__USER', { get: () => als.getStore() || null });
const blocked = []; globalThis.fetch = async u => { blocked.push(String(u).slice(0, 60)); return new Response('{"ok":true,"result":{}}', { status: 200, headers: { 'content-type': 'application/json' } }); };
const { getStore } = await import('./stub-blobs.mjs'), { default: school } = await import('../../../netlify/functions/school-api.mjs');
export const PEOPLE = { emma: 'Emma', maya: 'Maya', daniel: 'Daniel', sofia: 'Sofia', outsider: 'Oscar' };
export const CLASS = 'fx-room';
const S = getStore('ielts'), C = getStore('canvas-lessons'); const FIX = new URL('./fixture', import.meta.url).pathname, DIR = {}; for (const d of [process.env.FIXTURE || !LESSONS ? FIX : '', LESSONS]) if (d) for (const x of await readdir(d)) if (/^[a-z0-9-]+$/.test(x)) DIR[x] = d;
export const ids = Object.keys(DIR), dirOf = id => join(DIR[id], id);
const idx = JSON.parse(await readFile(join(ROOT, 'lessons/index.json'), 'utf8')); let more = { decks: [] }; try { more = JSON.parse(await readFile(join(ROOT, 'lessons/index-more.json'), 'utf8')); } catch {}
const known = idx.decks.concat(more.decks).map(d => d.id);
for (const id of ids) { for (const f of ['lesson.json', 'key.json']) await C.set(id + '/' + f, await readFile(join(DIR[id], id, f), 'utf8')); for (const f of await readdir(join(DIR[id], id, 'media')).catch(() => [])) await C.set(id + '/media/' + f, await readFile(join(DIR[id], id, 'media', f))); }
await C.setJSON('index', ids);
for (const [u, name] of Object.entries(PEOPLE)) await S.setJSON('u/fx-' + u + '/profile', u === 'emma' ? { role: 'teacher', teacherId: 't-fx', name, approved: true } : { role: 'student', name, track: 'private', approved: true });
await getStore('school').setJSON('teachers', [{ id: 't-fx', name: 'Emma' }]); await getStore('school').setJSON('version', 1e6);
await getStore('school').setJSON('classes', [{ id: CLASS, label: 'Test class', teacherId: 't-fx', meet: 'fx-meet', schedule: '', uids: ['fx-maya', 'fx-daniel', 'fx-sofia'], studentIds: [], bookId: '', deckBook: 'b-ge-c1', deckBooks: ['b-ge-c1', 'b-ge-b2', 'b-ge-a2', 'b-ge-b1', 'b-ge-a1', 'b-ge-a0', 'b-ge-b1p', 'b-ge-c2'], own: ['b-ge-c1', 'b-ge-b2', 'b-ge-a2', 'b-ge-b1', 'b-ge-a1', 'b-ge-a0', 'b-ge-b1p', 'b-ge-c2'], ownFor: { t: 't-fx', u: 'fx-emma' }, online: true, lastDeck: ids[0] || '' }]);
/** One request to the real school-api.mjs as one of the made-up people. */
export async function api(who, body, more = '', cls = CLASS) { const r = await als.run(who ? { id: 'fx-' + who, email: who + '@example.invalid' } : null, () => school(new Request('http://fx.test/api/school/classroom/canvas?class=' + cls + more, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }))); const j = /json/.test(r.headers.get('content-type') || '') ? await r.json() : null; return { s: r.status, j, r }; }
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
    if (p.startsWith('/api/school/')) { const r = await als.run(who ? { id: 'fx-' + who, email: who + '@example.invalid' } : null, () => school(new Request('http://' + host + req.url, { method: req.method, headers: { 'content-type': req.headers['content-type'] || 'application/json', ...(req.headers.range ? { range: req.headers.range } : {}) }, body }))); res.writeHead(r.status, { ...Object.fromEntries(r.headers), 'cache-control': 'no-store' }); return res.end(Buffer.from(await r.arrayBuffer())); }
    if (p.startsWith('/api/') || p.startsWith('/.netlify/')) return end(404, '{}');
    if (p === '/live/vendor/ably.min.js') return end(200, await readFile(new URL('./live.js', import.meta.url)), TYPES['.js']);
    if (p === '/lessons/index.json' && !process.env.LIVE && ids.some(i => !known.includes(i))) { const x = structuredClone(idx); for (const id of ids.filter(i => !known.includes(i))) { const L = JSON.parse(await readFile(join(DIR[id], id, 'lesson.json'), 'utf8')); x.decks.push({ id, book: L.course, unit: L.unit, title: L.title, slides: 1, w: 2880, h: 1620, v: '1', plain: true }); } return end(200, JSON.stringify(x)); }
    if (p === '/' && !who) return end(200, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Lesson room test</title><style>body{font:18px/1.5 system-ui;max-width:640px;margin:8vh auto;padding:0 20px;color:#0B1930}a{color:#0E7A74}li{margin:8px 0}</style><h1>Lesson room test</h1><p>Made-up people, on this computer only. Open the teacher first, press “Interactive”, and then open the students in other tabs or windows.</p>${ids.map(id => `<h2>${id}</h2><ul>${['emma', 'maya', 'daniel', 'sofia'].map(k => `<li><a target="_blank" href="http://${k}.localhost:${PORT}/me/#/room/${CLASS}/${id}">${PEOPLE[k]}, ${k === 'emma' ? 'teacher' : 'student'}</a></li>`).join('')}</ul>`).join('')}`, TYPES['.html']);
    let f = normalize(join(ROOT, p)); if (!f.startsWith(ROOT) || /\/(netlify|\.git|tools)\//.test(f)) return end(404, 'no'); if ((await stat(f)).isDirectory()) f = join(f, 'index.html');
    let d = await readFile(f); if (f.endsWith('/me/index.html')) d = Buffer.from(String(d).replace('<head>', '<head>' + inject(who))); end(200, d, TYPES[extname(f)] || 'application/octet-stream');
  } catch (e) { if (e.code !== 'ENOENT') console.error(p, e); end(e.code === 'ENOENT' ? 404 : 500, '{}'); }
});
await new Promise(r => server.listen(PORT, r)); export const outside = blocked;
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) console.log('Open http://localhost:' + PORT);
