// Serves app/graded with a fake /api/school (me, app/progress, media). Scenario from the cookie "as" (set by ?as=...).
// Usage (after node scripts/build.mjs): node tests/qa/graded/mock-server.mjs <port>   Then open /app/graded/?as=<scenario>&t=<test>
// Serves dist/ (or ROOT=<folder>).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(process.env.ROOT || path.join(HERE, '../../../dist')), PUTS = [];
const SC = {
  out: null,
  free: { profile: { role: 'guest', level: 'A2' }, access: 'free' },
  member: { profile: { role: 'guest', level: 'A1', paidUntil: '2099-01-01' }, access: 'member', done: { 'graded/a1/a1-fox': { score: 100, at: 1 }, 'graded/a1/a1-morning': { score: 67, at: 2 }, 'ge-a1/u1/l1': { score: 90, at: 3 } } },
  fresh: { profile: { role: 'student', level: 'A0' }, access: 'member', done: {} },
  almost: { profile: { role: 'student', level: 'A2' }, access: 'member', done: { 'graded/a2/a2-lion': { score: 100, at: 1 } } },
  staff: { profile: { role: 'teacher', level: '' }, access: 'staff', done: {} },
};
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), as = u.searchParams.get('as') || (req.headers.cookie || '').match(/as=(\w+)/)?.[1] || 'out', s = SC[as];
  const json = (c, b) => { res.writeHead(c, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(b)); };
  if (u.pathname === '/api/school/me') return s ? json(200, s) : json(401, { error: 'sign in' });
  if (u.pathname === '/api/school/app/progress' && req.method === 'GET') return json(200, { progress: s ? { done: s.done, xp: 5 } : null });
  if (u.pathname === '/api/school/app/progress' && req.method === 'PUT') { let b = ''; req.on('data', d => b += d); req.on('end', () => { PUTS.push(JSON.parse(b)); json(200, { ok: true }) }); return; }
  if (u.pathname === '/app/graded/audio.json' && as === 'almost') return json(200, { 'a2-phone': { key: 'graded/a2-phone.mp3' } });
  if (u.pathname === '/test/puts') return json(200, PUTS);
  if (u.pathname.startsWith('/api/school/media/')) return s && s.access !== 'free' ? (res.writeHead(200, { 'Content-Type': 'audio/mpeg' }), res.end()) : json(403, { error: 'member' });
  let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  let body = fs.readFileSync(f); const t = u.searchParams.get('t');
  if (t && f.endsWith('index.html')) body = String(body).replace('</body>', `<script>${fs.readFileSync(path.join(HERE, t.replace(/\W/g, '') + '.js'))}</script></body>`);
  res.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream', ...(u.searchParams.get('as') ? { 'Set-Cookie': 'as=' + as + '; Path=/' } : {}) });
  res.end(body);
}).listen(+process.argv[2] || 8790);
