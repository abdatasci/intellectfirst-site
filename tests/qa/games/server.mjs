/* A closed copy of the site for testing the games. Nothing here touches the live site, its data, Ably or ElevenLabs.
   - dist/ is served as it would be deployed (run  node scripts/build.mjs  first);
   - /api/live runs the real netlify/functions/live-api.mjs on in-memory storage with made-up people;
   - /api/school/me answers for the made-up people in PEOPLE, with the site's own access rule (netlify/lib/access.mjs);
   - Ably is replaced by a small message relay that checks every token's signature and rights, as Ably does;
   - every other /api/ address answers 404 and is written down in `calls`.
   Needs  node --import ./tests/qa/staff-dashboards/register.mjs . */
import http from 'node:http'; import { createHmac } from 'node:crypto'; import { readFileSync, statSync, existsSync, readdirSync, createReadStream } from 'node:fs'; import { join, extname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { AsyncLocalStorage } from 'node:async_hooks';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), DIST = join(ROOT, 'dist');
const KEY = 'test.key:made-up-secret'; process.env.ABLY_API_KEY = KEY; delete process.env.ELEVENLABS_API_KEY;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const now = new AsyncLocalStorage(); Object.defineProperty(globalThis, '__USER', { get: () => now.getStore() || null, set() {}, configurable: true });
globalThis.__B = {};
export const PEOPLE = { teacher: { id: 'fx-teacher', email: 'teacher@example.test', role: 'teacher', name: 'Test Teacher' }, student: { id: 'fx-student', email: 'student@example.test', role: 'student', name: 'Test Student' },
  /* the people of app.test.mjs: me = what /api/school/me says about them */
  free: { id: 'fx-free', me: { profile: { name: 'Free Account', role: 'guest', track: 'outside', trialUntil: '2026-01-01' } } },
  trial: { id: 'fx-trial', me: { profile: { name: 'Trial Account', role: 'guest', track: 'outside', trialUntil: '2099-01-01' } } },
  pupil: { id: 'fx-pupil', me: { profile: { name: 'Class Student', role: 'student', track: 'if', fullUntil: '2099-01-01' }, student: { level: 'B1' }, books: [{ id: 'fx-book', title: 'English File Intermediate' }], classes: [{ id: 'fx-b1', label: 'Test B1', bookId: 'fx-book' }] } },
  staff: { id: 'fx-staff', me: { profile: { name: 'Test Teacher', role: 'teacher', track: 'staff' } } } };

const RELAY = `(function(){'use strict';function R(o){var id=Math.random().toString(36).slice(2),tk=null,q=null,subs=[],on=[],me=this;
  function token(){return tk?Promise.resolve(tk):(q=q||new Promise(function(y,n){o.authCallback({},function(e,t){e||!t?n(new Error(String(e||'no token'))):y(tk=t)})}))}
  token().then(function(){on.forEach(function(f){f({current:'connected'})})},function(){on.forEach(function(f){f({current:'failed'})})});
  this.connection={state:'connected',on:function(a,b){on.push(b||a)}};
  this.channels={get:function(n,p){return{publish:function(name,data){return token().then(function(t){return fetch('/__relay/publish',{method:'POST',body:JSON.stringify({t:t,c:n,id:id,name:name,data:data})})}).then(function(r){if(!r.ok)throw new Error('publish '+r.status)})},
    subscribe:function(f){token().then(function(t){var s=new EventSource('/__relay/listen?id='+id+'&c='+encodeURIComponent(n)+'&t='+encodeURIComponent(JSON.stringify(t))+(p&&p.params&&p.params.rewind?'&rewind=1':''));s.onmessage=function(e){f(JSON.parse(e.data))};subs.push(s)})}}}};
  this.close=function(){subs.forEach(function(s){s.close()})}}
  window.AblyPubSub={createClient:function(o){return new R(o)}};window.Ably={Realtime:R}})();`;
function allowed(t, channel, right) {   // the same check Ably makes: signed by our key, and this channel with this right
  try { const [name, secret] = KEY.split(':'); if (t.keyName !== name) return false; const text = [t.keyName, t.ttl, t.capability, t.clientId, t.timestamp, t.nonce].join('\n') + '\n';
    return createHmac('sha256', secret).update(text).digest('base64') === t.mac && Date.now() < t.timestamp + t.ttl && Object.entries(JSON.parse(t.capability)).some(([k, v]) => (k === channel || (k.endsWith(':*') && channel.startsWith(k.slice(0, -1)) && channel.length > k.length - 1)) && v.includes(right)); } catch { return false; }
}

/* BASE=https://deploy-preview-… tests a real preview instead; only for the parts that need no sign-in (rooms: pass, solo, guestpass, print; phase2) */
export async function serve() {
  if (process.env.BASE) return { url: process.env.BASE, refused: [], calls: [], close() {} };
  const live = (await import('../../../netlify/functions/live-api.mjs')).default, { tier } = await import('../../../netlify/lib/access.mjs');
  const { getStore } = await import('../online-apply-intl/stub-blobs.mjs');
  for (const p of Object.values(PEOPLE)) if (p.role) await getStore({ name: 'ielts' }).setJSON(`u/${p.id}/profile`, { name: p.name, role: p.role, tier: 'member' });
  const calls = [], refused = [], last = {}, ears = {};
  const srv = http.createServer((q, s) => {
    const u = new URL(q.url, 'http://games.test'), path = decodeURIComponent(u.pathname), body = () => new Promise(r => { const c = []; q.on('data', d => c.push(d)); q.on('end', () => r(Buffer.concat(c))); });
    const answer = async res => { s.writeHead(res.status, Object.fromEntries(res.headers)); s.end(Buffer.from(await res.arrayBuffer())); };
    const run = async (fn, person) => { const b = await body(); await now.run(person || null, async () => answer(await fn(new Request('http://games.test' + q.url, { method: q.method, headers: { 'content-type': 'application/json' }, ...(b.length ? { body: b } : {}) })))); };
    const oops = e => { console.error(path, e); s.writeHead(500); s.end(); };
    if (path === '/live/vendor/ably.min.js') { s.writeHead(200, { 'content-type': 'text/javascript' }); return s.end(RELAY); }
    if (path === '/__relay/listen') {
      const c = u.searchParams.get('c'); if (!allowed(JSON.parse(u.searchParams.get('t')), c, 'subscribe')) { refused.push('listen ' + c); s.writeHead(403); return s.end(); }
      s.writeHead(200, { 'content-type': 'text/event-stream' }); s.write(':ok\n\n'); const e = { s, id: u.searchParams.get('id') }; (ears[c] = ears[c] || new Set()).add(e); q.on('close', () => ears[c].delete(e)); if (u.searchParams.get('rewind') && last[c]) s.write('data: ' + last[c] + '\n\n'); return;
    }
    if (path === '/__relay/publish') return void body().then(b => { const m = JSON.parse(b); if (!allowed(m.t, m.c, 'publish')) { refused.push('publish ' + m.c); s.writeHead(403); return s.end(); } const d = JSON.stringify({ name: m.name, data: m.data, clientId: m.t.clientId }); last[m.c] = d; for (const e of ears[m.c] || []) if (e.id !== m.id) e.s.write('data: ' + d + '\n\n'); s.writeHead(204); s.end(); }).catch(oops);
    if (path.startsWith('/api/live')) return void run(live, PEOPLE[(q.headers.cookie || '').match(/fx=(\w+)/)?.[1]]).catch(oops);
    const me = PEOPLE[(q.headers.cookie || '').match(/fx=(\w+)/)?.[1]]?.me; if (path === '/api/school/me' && me) { s.writeHead(200, { 'content-type': 'application/json' }); return s.end(JSON.stringify({ user: { id: 'fx' }, access: tier(me.profile), ...me })); }
    if (path.startsWith('/api/') || path.startsWith('/.netlify/')) { calls.push(path + u.search); s.writeHead(404, { 'content-type': 'application/json' }); return s.end('{"error":"test"}'); }
    let f = join(DIST, path); if (!f.startsWith(DIST)) { s.writeHead(404); return s.end(); } if (existsSync(f) && statSync(f).isDirectory()) { if (!path.endsWith('/')) { s.writeHead(301, { location: path + '/' + u.search }); return s.end(); } f = join(f, 'index.html'); }
    if (!existsSync(f)) { s.writeHead(404); return s.end('missing'); }
    const n = statSync(f).size, h = { 'content-type': TYPE[extname(f)] || 'application/octet-stream', 'accept-ranges': 'bytes' }, m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
    if (m) { const a = +m[1], z = m[2] ? Math.min(+m[2], n - 1) : n - 1; s.writeHead(206, { ...h, 'content-range': `bytes ${a}-${z}/${n}`, 'content-length': z - a + 1 }); return createReadStream(f, { start: a, end: z }).on('error', () => s.end()).pipe(s); }
    s.writeHead(200, { ...h, 'content-length': n }); createReadStream(f).pipe(s);
  });
  await new Promise(r => srv.listen(0, r)); return { url: 'http://localhost:' + srv.address().port, calls, refused, stores: globalThis.__B, close() { srv.closeAllConnections(); srv.close(); } };
}
/* Playwright and Chrome are not part of the site: PLAYWRIGHT and CHROME say where they are. */
export async function browser() {
  const { createRequire } = await import('node:module'), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
  return chromium.launch({ ...(process.env.BASE && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}), ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
}
