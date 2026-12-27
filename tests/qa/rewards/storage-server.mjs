/* An isolated stand-in for Netlify Blobs on this computer, for the REAL @netlify/blobs client. Nothing here can reach Netlify: the test refuses to start
   when Netlify settings are present, and every request to another address is refused. What it copies from the real service (seen in the client 11.1.9 and
   its documentation): a version (etag) with every read, if-match and if-none-match checked and written in one step (412 when it does not fit), lists in pages.
   What it cannot prove: that the real service checks and writes in one step under load, its delays, limits and outages. See README.md, "Still to be shown". */
import http from 'node:http'; import { createHash } from 'node:crypto';
const NAMES = ['NETLIFY', 'NETLIFY_BLOBS_CONTEXT', 'NETLIFY_AUTH_TOKEN', 'NETLIFY_API_TOKEN', 'SITE_ID', 'DEPLOY_ID', 'NETLIFY_SITE_ID'];
/** Throws when this process could reach a real store. */
export function refuseReal(env = process.env) { const on = NAMES.filter(k => env[k]); if (on.length || globalThis.netlifyBlobsContext) throw new Error('Netlify settings are present, so this test does not run: ' + (on.join(', ') || 'netlifyBlobsContext')); }
export const outside = []; const local = u => new URL(u).hostname === '127.0.0.1', real = globalThis.fetch;
export function onlyLocal() { globalThis.fetch = (u, o) => { const url = String(u.url || u); if (local(url)) return real(u, o); outside.push(url); return Promise.reject(new Error('outside address refused: ' + url)); }; }
export const useStore = c => { process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify(c)).toString('base64'); };
export async function start({ page = 3 } = {}) {
  const data = new Map(), log = [], S = { data, log, fault: null, etags: true, max: 0 }; let busy = 0;
  const handle = cached => async (q, r) => {
    const u = new URL(q.url, 'http://x'), [, region, site, store, ...rest] = u.pathname.split('/').map(decodeURIComponent), key = rest.join('/'), body = []; for await (const b of q) body.push(b);
    S.max = Math.max(S.max, ++busy); await new Promise(z => setTimeout(z, Math.random() * 2)); busy--;
    const id = store + '|' + key, end = (s, h = {}, b = '') => { r.writeHead(s, h); r.end(b); }, rec = { m: q.method, store, key, cached, region, site, if: q.headers['if-match'], none: q.headers['if-none-match'], auth: q.headers.authorization }; log.push(rec);
    if (cached) return end(200, { etag: '"old"' }, '{"old":true}');   // the fast copy may be behind: the wallet must never ask it
    const how = S.fault?.(rec); if (how === 'down') return end(503); if (how === 'busy') return end(429, { 'x-ratelimit-reset': '1' });
    if (q.method === 'GET' && !key) { const p = u.searchParams.get('prefix') || '', all = [...data.keys()].filter(k => k.startsWith(store + '|' + p)).sort(), from = +(u.searchParams.get('cursor') || 0); return end(200, { 'content-type': 'application/json' }, JSON.stringify({ blobs: all.slice(from, from + page).map(k => ({ key: k.slice(store.length + 1), etag: data.get(k).etag })), directories: [], ...(all.length > from + page ? { next_cursor: String(from + page) } : {}) })); }
    const had = data.get(id); if (q.method === 'GET') return had ? end(200, S.etags ? { etag: had.etag } : {}, had.v) : end(404);
    if (q.method !== 'PUT') return end(405);
    const put = () => { const now = data.get(id); if ((rec.none === '*' && now) || (rec.if && (!now || now.etag !== rec.if))) return rec.did = 412; const v = Buffer.concat(body).toString(); data.set(id, { v, etag: '"' + createHash('md5').update(v + log.length).digest('hex') + '"' }); return rec.did = 200; };
    if (how === 'late') { S.later = put; return q.socket.destroy(); }
    const did = put(); if (how === 'lost') return q.socket.destroy(); end(did, did === 200 ? { etag: data.get(id).etag } : {});
  };
  const listen = h => new Promise(z => { const s = http.createServer((q, r) => h(q, r).catch(() => r.destroy())); s.listen(0, '127.0.0.1', () => z(s)); }), a = await listen(handle(false)), b = await listen(handle(true)), at = s => `http://127.0.0.1:${s.address().port}`;
  return Object.assign(S, { context: (deployID = 'fxdeploy1') => ({ siteID: 'fx-site', deployID, token: 'fx-not-a-token', primaryRegion: 'fx-region', edgeURL: at(b), uncachedEdgeURL: at(a) }), stop: () => { for (const s of [a, b]) { s.closeAllConnections(); s.close(); } } });
}
