// Uploading a release of booklets, worksheets and answer keys (the director only, checked by the caller). Nothing a visitor can
// open changes until the last step, and that step is one write: either every file of the release is on the site or none is.
//   POST material-batch              {store, manifest}   opens the release, or says how far it got
//   PUT  material-batch/<b>/<id>?part=<i>                 one 4 MB piece; refused unless its SHA-256 is the one in the manifest
//   POST material-batch/<b>/<id>                          reads the file back from the store, compares size and SHA-256, reads the
//                                                         whole PDF and writes a checkpoint
//   POST material-batch/<b>/publish                       only when every file has its checkpoint and every piece is there
//   POST material-batch/undo         {from, to}           back to a release published before, or to none (to: null)
//   GET  material-batch                                   what is on the site now
// <b> is the start of the manifest's fingerprint, so repeating any step after a lost answer is safe.
import { getStore } from '@netlify/blobs';
import { current, pieceKey, storeName } from './materials.mjs';
import { PIECE, readManifest, sha256 } from './materials-manifest.mjs';
import { APPROVED } from './materials-release.mjs';
import { checkPdf } from './pdf-check.mjs';

const st = () => getStore({ name: storeName(), consistency: 'strong' });
const say = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } }), no = (status, error, more) => say({ error, ...more }, status);
const mKey = b => `batch~${b}~manifest`, okKey = (b, id) => `batch~${b}~ok~${id}`;
const keysOf = async prefix => new Set((await st().list({ prefix })).blobs.map(x => x.key));
const batchOf = b => /^[a-f0-9]{32}$/.test(b) ? st().get(mKey(b), { type: 'json' }) : null;
const checked = async (b, m) => { const have = await keysOf(`batch~${b}~ok~`); return m.files.filter(f => have.has(okKey(b, f.id))).map(f => f.id); };
/** the published site takes only the release named in materials-release.mjs; a test version takes any */
export const allowed = (m, approved = APPROVED, store = storeName()) => store !== 'materials' || (approved.count > 0 && m.count === approved.count && m.fingerprint === approved.fingerprint);

/** Replaces 'current' if nobody else did since it was read. */
async function swap(from, next) {
  const cur = await st().getWithMetadata('current', { type: 'json' });
  if ((cur?.data?.batch || null) !== from || (cur && !cur.etag)) return false;   // no ETag: the write would not be conditional
  return (await st().setJSON('current', next, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true })).modified;
}
const filesOf = m => Object.fromEntries(m.files.map(({ id, ...f }) => [id, f]));

export async function batchRoute(path, method, req, url, by, approved = APPROVED) {
  if (!path && method === 'GET') { const c = await current(); return say({ store: storeName(), batch: c.batch, count: Object.keys(c.files).length, history: c.history }); }
  if (!path && method === 'POST') {
    const b = await req.json().catch(() => ({}));
    if (b.store !== storeName()) return no(409, 'store', { store: storeName() });
    let m; try { m = readManifest(b.manifest); } catch (e) { return no(400, 'manifest', { why: e.message }); }
    if (!allowed(m, approved)) return no(403, 'not-approved', { fingerprint: m.fingerprint });
    const id = m.fingerprint.slice(0, 32);
    await st().setJSON(mKey(id), m, { onlyIfNew: true });
    if (readManifest(await st().get(mKey(id), { type: 'json' })).fingerprint !== m.fingerprint) return no(503, 'readback');
    return say({ ok: true, batch: id, fingerprint: m.fingerprint, count: m.count, done: await checked(id, m), live: (await current()).batch === id });
  }
  if (method !== 'POST' && method !== 'PUT') return no(405, 'method');
  if (path === 'undo') {
    if (method !== 'POST') return no(405, 'method');
    const b = await req.json().catch(() => ({})), c = await current(), to = b.to ?? null;
    if (b.from !== c.batch || to === c.batch) return no(409, 'changed', { batch: c.batch });
    if (to && !c.history.some(h => h.batch === to)) return no(404, 'batch');
    const m = to && await batchOf(to); if (to && !m) return no(404, 'batch');
    const next = { batch: to, at: new Date().toISOString(), by, files: m ? filesOf(m) : {}, history: c.history };
    return await swap(c.batch, next) ? say({ ok: true, batch: to, count: Object.keys(next.files).length }) : no(409, 'changed');
  }
  const [b, id, more] = path.split('/'), m = more === undefined && id && await batchOf(b);
  if (!m) return no(404, 'batch');
  if (!allowed(m, approved)) return no(403, 'not-approved');

  if (id === 'publish') {
    if (method !== 'POST') return no(405, 'method');
    const c = await current(); if (c.batch === b) return say({ ok: true, batch: b, count: m.count, already: true });
    const done = new Set(await checked(b, m)), missing = m.files.filter(f => !done.has(f.id)).map(f => f.id);
    if (missing.length) return no(409, 'unchecked', { missing: missing.slice(0, 20), left: missing.length });
    const have = await keysOf(''), lost = m.files.filter(f => f.parts.some((_, i) => !have.has(pieceKey(f, i)))).map(f => f.id);
    await Promise.all(lost.map(x => st().delete(okKey(b, x))));   // so choosing the folder again sends them once more
    if (lost.length) return no(409, 'pieces', { missing: lost.slice(0, 20) });
    const gone = Object.keys(c.files).filter(x => !done.has(x)).sort();   // files on the site now that this release leaves out: they must be named in it
    if (JSON.stringify(gone) !== JSON.stringify(m.removes)) return no(409, 'removes', { files: gone.slice(0, 20), named: m.removes.slice(0, 20) });
    const next = { batch: b, at: new Date().toISOString(), by, files: filesOf(m), history: [{ batch: b, at: new Date().toISOString(), count: m.count }, ...c.history.filter(h => h.batch !== b)].slice(0, 20) };
    if (!await swap(c.batch, next)) return (await current()).batch === b ? say({ ok: true, batch: b, count: m.count, already: true }) : no(409, 'changed');
    const back = await current();
    return back.batch === b && sha256(JSON.stringify(back.files)) === sha256(JSON.stringify(next.files)) ? say({ ok: true, batch: b, count: m.count }) : no(503, 'readback');
  }

  const f = m.files.find(x => x.id === id); if (!f) return no(404, 'not-in-manifest');
  if (method === 'PUT') {
    const i = Number(url.searchParams.get('part')), want = /^\d$/.test(url.searchParams.get('part') || '') && f.parts[i]; if (!want) return no(400, 'part');
    const body = new Uint8Array(await req.arrayBuffer());
    if (!body.length || body.length > PIECE || sha256(body) !== want) return no(422, 'sha256');
    await st().set(pieceKey(f, i), body.buffer); return say({ ok: true });
  }
  const got = [];
  for (let i = 0; i < f.parts.length; i++) {
    const p = await st().get(pieceKey(f, i), { type: 'arrayBuffer' });
    if (!p || sha256(new Uint8Array(p)) !== f.parts[i]) return no(409, 'pieces', { missing: [i] });
    got.push(Buffer.from(p));
  }
  const all = Buffer.concat(got);
  if (all.length !== f.size || sha256(all) !== f.sha256) return no(422, 'sha256');
  let pages; try { pages = (await checkPdf(all)).pages; } catch (e) { return no(422, 'pdf', { why: e.message }); }
  await st().setJSON(okKey(b, id), { sha256: f.sha256, size: f.size, pages, at: new Date().toISOString() });
  if ((await st().get(okKey(b, id), { type: 'json' }))?.sha256 !== f.sha256) return no(503, 'readback');
  return say({ ok: true, pages });
}
