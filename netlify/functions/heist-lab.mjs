// TEST ONLY. Room service for the Escape Race acceptance test (/live/heist/race/lab/). It never belongs in a release.
// - Answers only on a Netlify deploy preview; on the live site every address is 404.
// - Storage: a store of this one deploy (getDeployStore). It cannot open the site's stores (accounts, classes, "live" results).
// - No sign-in, no Ably, no environment variables, no other library of the site. Only made-up names are accepted.
// Rights as in a real room: the host writes to everyone, a player writes only to the host, and neither can use the other's key.
import { getDeployStore } from '@netlify/blobs';
import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
const NAMES = ['Maya', 'Leo', 'Noah', 'Sofia'], HOURS = 2, ROOMS = 200, KEEP = 14;
const B = () => getDeployStore({ name: 'heist-lab', consistency: 'strong' });
const json = (d, s = 200) => Response.json(d, { status: s, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }), fail = (s, error) => json({ error }, s);
const str = (v, n) => (v == null ? '' : String(v)).replace(/\s+/g, ' ').trim().slice(0, n), num = v => (Number.isFinite(+v) ? +v : 0);
const madeUp = n => NAMES.includes(str(n, 40).replace(/ \d$/, ''));
const key = (room, who) => createHmac('sha256', room.secret).update(who).digest('hex');
const same = (a, b) => typeof a === 'string' && a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const alive = r => r && r.status !== 'ended' && Date.now() - r.created < HOURS * 3600e3;
/* change the room without losing somebody else's change */
async function change(pin, f) { for (let i = 0; i < 12; i++) { const r = await B().getWithMetadata('r/' + pin, { type: 'json' }); if (!r) return null; f(r.data); const { modified } = await B().setJSON('r/' + pin, r.data, { onlyIfMatch: r.etag }); if (modified) return r.data; await new Promise(q => setTimeout(q, 30 + Math.random() * 90)); } throw new Error('busy'); }
/* a box has one writer. The newest message of each repeating kind is enough, as in the game */
async function put(where, out, from) { const list = (Array.isArray(out) ? out : []).slice(0, 12).filter(m => m && /^[a-z]{2,5}$/.test(m.n)); if (!list.length) return true; if (JSON.stringify(list).length > 60000) return false; const b = (await B().get(where, { type: 'json' })) || { seq: 0, m: [] }; for (const m of list) { if (['mv', 'pos', 'pub', 'hb'].includes(m.n)) b.m = b.m.filter(x => x.n !== m.n); b.m.push({ q: ++b.seq, n: m.n, d: m.d, from }); } b.m = b.m.slice(-KEEP); await B().setJSON(where, b); return true; }

export default async (req, context) => {
  if (context?.deploy?.context !== 'deploy-preview') return fail(404, 'unknown');
  const url = new URL(req.url), path = url.pathname.replace(/^\/api\/heist-lab\/?/, ''), body = req.method === 'POST' ? await req.json().catch(() => ({})) : {}, pin = str(body.pin ?? url.searchParams.get('pin'), 8).replace(/\D/g, '');
  if (path === 'results') { const keys = (await B().list({ prefix: 'res/' })).blobs.map(b => b.key).sort().slice(-10).reverse(); return json({ store: 'heist-lab, only of this deploy', results: (await Promise.all(keys.map(k => B().get(k, { type: 'json' })))).filter(Boolean).filter(r => !pin || r.pin === pin) }); }
  if (req.method !== 'POST') return fail(405, 'post');
  if (path === 'host') {
    if ((await B().list({ prefix: 'r/' })).blobs.length >= ROOMS) return fail(429, 'busy'); const p = String(randomInt(100000, 999999)); if (await B().get('r/' + p)) return fail(500, 'busy');
    const room = { pin: p, title: str(body.title, 120), mode: 'heist', test: true, created: Date.now(), status: 'lobby', secret: randomBytes(24).toString('hex'), players: [] }; await B().setJSON('r/' + p, room); return json({ room: { pin: p, title: room.title, mode: room.mode }, token: key(room, 'host') });
  }
  const room = pin && await B().get('r/' + pin, { type: 'json' }); if (!room) return fail(404, 'room'); const host = same(body.token, key(room, 'host'));
  if (path === 'join') {
    if (!alive(room)) return fail(404, 'room'); const pid = /^p-[a-z0-9]{6,16}$/.test(body.pid || '') ? body.pid : 'p-' + randomBytes(5).toString('hex');
    if (!room.players.includes(pid)) { if (room.players.length >= 8) return fail(429, 'full'); await change(pin, r => { if (!r.players.includes(pid) && r.players.length < 8) r.players.push(pid); }); } return json({ pid, title: room.title, mode: room.mode, token: key(room, pid), account: null });
  }
  if (path === 'token') return host && alive(room) ? json({ room: { pin, title: room.title, mode: room.mode }, token: body.token }) : fail(403, 'host');
  if (path === 'sync') {
    if (host) { if (!(await put('h/' + pin, body.out, 'host'))) return fail(413, 'big'); const at = body.at || {}, got = [], next = {}; await Promise.all(room.players.map(async p => { const b = await B().get(`p/${pin}/${p}`, { type: 'json' }); if (!b) return; next[p] = b.seq; if (!body.first) for (const m of b.m) if (m.q > (at[p] || 0)) got.push(m); })); return json({ at: next, in: got }); }
    const pid = str(body.pid, 20); if (!room.players.includes(pid) || !same(body.token, key(room, pid))) return fail(403, 'key'); if ((body.out || []).some(m => m && m.n === 'hi' && !madeUp(m.d && m.d.name))) return fail(400, 'made-up names only');
    const [ok, b] = await Promise.all([put(`p/${pin}/${pid}`, body.out, pid), B().get('h/' + pin, { type: 'json' })]); if (!ok) return fail(413, 'big'); if (!b) return json({ at: 0, in: [] }); return json({ at: b.seq, in: body.first ? b.m.slice(-1) : b.m.filter(m => m.q > num(body.at)) });
  }
  if (!host) return fail(403, 'host');
  if (path === 'state') { await change(pin, r => { r.status = ['lobby', 'playing', 'ended'].includes(body.status) ? body.status : r.status; }); return json({ ok: true }); }
  if (path === 'end') {   // the same record as /api/live/end writes, in the test store
    if (!(body.players || []).every(p => madeUp(p.name))) return fail(400, 'made-up names only'); const at = new Date().toISOString();
    await B().setJSON(`res/${at.slice(0, 19).replace(/[:T]/g, '-')}-${pin}`, { pin, test: true, title: room.title, mode: 'heist', source: str(body.source, 160), questions: num(body.questions), host: 'test-teacher', hostName: 'Test Teacher', at, players: body.players.slice(0, 8).map(p => ({ name: str(p.name, 40), uid: null, team: null, score: num(p.score), correct: num(p.correct), answered: num(p.answered) })), teams: [] }); await change(pin, r => { r.status = 'ended'; }); return json({ ok: true });
  }
  return fail(404, 'unknown');
};
export const config = { path: '/api/heist-lab/*' };
