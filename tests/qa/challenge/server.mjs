/* A closed copy of the site for the browser tests: static files as they are, the real challenge-api.mjs on in-memory storage. Nothing leaves this computer.
   PORT=8899 node --import ./tests/qa/challenge/register.mjs tests/qa/challenge/server.mjs */
import http from 'node:http'; import { readFileSync, existsSync, statSync } from 'node:fs'; import { join, extname } from 'node:path'; import { fileURLToPath } from 'node:url';
import handler from '../../../netlify/functions/challenge-api.mjs';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' };
export async function serve(port = 0, context = 'dev') {
  const net = { down: new Set(), drop: 0, twice: false, calls: 0 };                                     // the tests can cut a player's line or send every message twice
  const srv = http.createServer(async (q, s) => {
    const u = new URL(q.url, 'http://t'), path = decodeURIComponent(u.pathname);
    if (path.startsWith('/api/challenge')) { net.calls++; const c = []; for await (const d of q) c.push(d); const who = (q.headers['x-if-demo'] || '').split('.')[1]; if (net.down.has(who) || Math.random() < net.drop) return q.socket.destroy(); const go = () => handler(new Request('http://' + q.headers.host + q.url, { method: q.method, headers: q.headers, ...(c.length ? { body: Buffer.concat(c) } : {}) }), { deploy: { context } }); if (net.twice && path.endsWith('/sync')) await go(); const r = await go(); s.writeHead(r.status, Object.fromEntries(r.headers)); return s.end(Buffer.from(await r.arrayBuffer())); }
    let f = join(ROOT, path); if (!f.startsWith(ROOT) || /node_modules|\.git|netlify/.test(path)) { s.writeHead(404); return s.end(); } if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); if (!existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TYPE[extname(f)] || 'application/octet-stream' }); s.end(readFileSync(f));
  });
  await new Promise(r => srv.listen(port, r)); return { url: 'http://localhost:' + srv.address().port, net, close: () => { srv.closeAllConnections(); srv.close(); } };
}
if (process.env.PORT) console.log((await serve(+process.env.PORT)).url);
