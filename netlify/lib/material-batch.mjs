// Uploading a release of booklets, worksheets and answer keys (the director only, checked by the caller). Nothing a visitor can
// open changes until the last step, and that step is one write: either every file of the release is on the site or none is.
//   POST material-batch              {store, manifest}   opens the release, or says how far it got
//   PUT  material-batch/<b>/<id>?part=<i>                 one 4 MB piece; refused unless its SHA-256 is the one in the manifest
//   POST material-batch/<b>/<id>                          reads the file back from the store, compares size and SHA-256, reads the
//                                                         whole PDF and writes a checkpoint
//   POST material-batch/<b>/publish                       only when every file has its checkpoint and every piece is there
//   POST material-batch/undo…                             back to a release published before, in two steps: see undo() below
//   GET  material-batch/log                               who published, undid or was refused what, and when (materials-log.mjs)
//   GET  material-batch                                   what is on the site now
// <b> is the start of the manifest's fingerprint, so repeating any step after a lost answer is safe.
import { getStore } from '@netlify/blobs';
import { current, pieceKey, storeName } from './materials.mjs';
import { PIECE, readManifest, sha256 } from './materials-manifest.mjs';
import { APPROVED } from './materials-release.mjs';
import { checkPdf } from './pdf-check.mjs';
import { audit, note, readLog } from './materials-log.mjs';

const st = () => getStore({ name: storeName(), consistency: 'strong' });
const say = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } }), no = (status, error, more) => say({ error, ...more }, status);
const mKey = b => `batch~${b}~manifest`, okKey = (b, id) => `batch~${b}~ok~${id}`;
const keysOf = async prefix => new Set((await st().list({ prefix })).blobs.map(x => x.key));
const batchOf = async b => {   // the stored list must still be the one its name was made from
  const m = /^[a-f0-9]{32}$/.test(b) ? await st().get(mKey(b), { type: 'json' }) : null; if (!m) return null;
  try { const x = readManifest(m); return x.fingerprint.startsWith(b) ? x : null; } catch { return null; }
};
const checked = async (b, m) => { const have = await keysOf(`batch~${b}~ok~`); return m.files.filter(f => have.has(okKey(b, f.id))).map(f => f.id); };
/** the published site takes only the release named in materials-release.mjs; a test version takes any */
export const allowed = (m, approved = APPROVED, store = storeName()) => store !== 'materials' || (approved.count > 0 && m.count === approved.count && m.fingerprint === approved.fingerprint);

/** Replaces 'current' if nobody else did since it was read. */
async function swap({ from, fromAt }, next) {
  const cur = await st().getWithMetadata('current', { type: 'json' });
  if ((cur?.data?.batch || null) !== from || (cur?.data?.at || null) !== (fromAt || null) || (cur && !cur.etag)) return false;   // no ETag: the write would not be conditional
  return (await st().setJSON('current', next, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true })).modified;
}
const filesOf = m => Object.fromEntries(m.files.map(({ id, ...f }) => [id, f]));

/** Reads one file of a release back from the store: every piece and the whole file against its SHA-256, then the PDF to its end. */
async function readBack(f) {
  const got = [];
  for (let i = 0; i < f.parts.length; i++) {
    const p = await st().get(pieceKey(f, i), { type: 'arrayBuffer' });
    if (!p || sha256(new Uint8Array(p)) !== f.parts[i]) return { status: 409, error: 'pieces', more: { missing: [i] } };
    got.push(Buffer.from(p));
  }
  const all = Buffer.concat(got);
  if (all.length !== f.size || sha256(all) !== f.sha256) return { status: 422, error: 'sha256' };
  try { return { pages: (await checkPdf(all)).pages }; } catch (e) { return { status: 422, error: 'pdf', more: { why: e.message } }; }
}
const same = (a, b) => a.batch === b.batch && sha256(JSON.stringify(a.files)) === sha256(JSON.stringify(b.files));

/* Undo takes two steps, so that one press, a repeated request or an old page can never change the site.
     POST undo            {store, from, to}   names the release on the site and the one to go back to (null = no files at all)
     POST undo/<plan>/<id>                    reads that release's files back from the store, one by one
     POST undo/<plan>/confirm {code}          only with every file read back, within 30 minutes, by the same person, with the code
                                              typed in, and while the site still shows the release the plan was made for
   Releases and their files are never deleted, so an undo can itself be undone. */
const PLAN_MS = 30 * 60e3, uKey = (p, x) => `undo~${p}~${x}`;
async function undo(path, req, who) {
  const b = await req.json().catch(() => ({})), c = await current();
  if (!path) {
    const to = b.to, refuse = async (status, why, more) => { await note(who, 'undo-refused', { from: b.from ?? null, to: to ?? null, why }); return no(status, why, more); };
    if (b.store !== storeName()) return refuse(409, 'store');
    if (!c.batch || b.from !== c.batch || to === c.batch) return refuse(409, 'changed', { batch: c.batch });
    if (to !== null && !c.history.some(h => h.batch === to)) return refuse(404, 'batch');
    const m = to && await batchOf(to); if (to && !m) return refuse(404, 'batch');
    const plan = { id: crypto.randomUUID(), from: c.batch, fromAt: c.at, to, uid: who.uid, until: Date.now() + PLAN_MS, count: m ? m.count : 0, code: to ? to.slice(0, 8) : 'EMPTY' };
    try { await audit(who, 'undo-prepared', { plan: plan.id, from: plan.from, to, count: plan.count }); } catch { return no(503, 'log'); }
    if (!(await st().setJSON(uKey(plan.id, 'plan'), plan, { onlyIfNew: true })).modified) return no(503, 'readback');
    return say({ ok: true, plan: plan.id, to, count: plan.count, now: Object.keys(c.files).length, code: plan.code, files: m ? m.files.map(f => f.id) : [], until: new Date(plan.until).toISOString() });
  }
  const [id, step, more] = path.split('/'), plan = more === undefined && step && /^[a-f0-9-]{36}$/.test(id) && await st().get(uKey(id, 'plan'), { type: 'json' });
  if (!plan || plan.uid !== who.uid) return no(404, 'plan');
  if (step === 'confirm' && c.plan === id) return say({ ok: true, batch: c.batch, count: Object.keys(c.files).length, already: true });   // the answer was lost
  const refuse = async (status, why, x) => { await note(who, 'undo-refused', { plan: id, from: plan.from, to: plan.to, why, ...(step === 'confirm' ? {} : { file: step }) }); return no(status, why, x); };
  if (Date.now() > plan.until) return refuse(410, 'expired');
  if (c.batch !== plan.from || c.at !== plan.fromAt) return refuse(409, 'changed', { batch: c.batch });
  const m = plan.to ? await batchOf(plan.to) : { files: [] }; if (!m) return refuse(409, 'batch');
  if (step !== 'confirm') {
    const f = m.files.find(x => x.id === step); if (!f) return no(404, 'not-in-manifest');
    const r = await readBack(f); if (r.error) return refuse(r.status, r.error, r.more);
    await st().setJSON(uKey(id, 'ok~' + f.id), { sha256: f.sha256, at: new Date().toISOString() });
    return say({ ok: true, pages: r.pages });
  }
  if (b.code !== plan.code) return refuse(400, 'code');
  const have = await keysOf(uKey(id, 'ok~')), left = m.files.filter(f => !have.has(uKey(id, 'ok~' + f.id))).map(f => f.id);
  if (left.length) return refuse(409, 'unchecked', { missing: left.slice(0, 20), left: left.length });
  if (!(await st().setJSON(uKey(id, 'used'), { at: new Date().toISOString() }, { onlyIfNew: true })).modified) return no(409, 'used');
  const next = { batch: plan.to, at: new Date().toISOString(), by: who.name, plan: id, files: filesOf(m), history: c.history };
  try { await audit(who, 'undo-start', { plan: id, from: plan.from, to: plan.to }); } catch { return no(503, 'log'); }
  if (!await swap(plan, next)) return refuse(409, 'changed');
  if (!same(await current(), next)) return refuse(503, 'readback');
  return say({ ok: true, batch: plan.to, count: m.files.length, logged: await note(who, 'undone', { plan: id, from: plan.from, to: plan.to, count: m.files.length }) });
}

/** who: { uid, name } of the director */
export async function batchRoute(path, method, req, url, who, approved = APPROVED) {
  if (path === 'log') return method === 'GET' ? say({ store: storeName(), log: await readLog() }) : no(405, 'method');
  if (!path && method === 'GET') { const c = await current(); return say({ store: storeName(), batch: c.batch, at: c.at || null, by: c.by || '', count: Object.keys(c.files).length, history: c.history }); }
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
  if (path === 'undo' || path.startsWith('undo/')) return method === 'POST' ? undo(path.slice(5), req, who) : no(405, 'method');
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
    const at = new Date().toISOString(), next = { batch: b, at, by: who.name, files: filesOf(m), history: [{ batch: b, at, count: m.count, by: who.name }, ...c.history.filter(h => h.batch !== b)] };
    try { await audit(who, 'publish-start', { from: c.batch, to: b, count: m.count }); } catch { return no(503, 'log'); }
    if (!await swap({ from: c.batch, fromAt: c.at }, next)) { if ((await current()).batch === b) return say({ ok: true, batch: b, count: m.count, already: true }); await note(who, 'publish-refused', { from: c.batch, to: b, why: 'changed' }); return no(409, 'changed'); }
    if (!same(await current(), next)) { await note(who, 'publish-refused', { from: c.batch, to: b, why: 'readback' }); return no(503, 'readback'); }
    return say({ ok: true, batch: b, count: m.count, logged: await note(who, 'published', { from: c.batch, to: b, count: m.count }) });
  }

  const f = m.files.find(x => x.id === id); if (!f) return no(404, 'not-in-manifest');
  if (method === 'PUT') {
    const i = Number(url.searchParams.get('part')), want = /^\d$/.test(url.searchParams.get('part') || '') && f.parts[i]; if (!want) return no(400, 'part');
    const body = new Uint8Array(await req.arrayBuffer());
    if (!body.length || body.length > PIECE || sha256(body) !== want) return no(422, 'sha256');
    await st().set(pieceKey(f, i), body.buffer); return say({ ok: true });
  }
  const r = await readBack(f); if (r.error) return no(r.status, r.error, r.more);
  await st().setJSON(okKey(b, id), { sha256: f.sha256, size: f.size, pages: r.pages, at: new Date().toISOString() });
  if ((await st().get(okKey(b, id), { type: 'json' }))?.sha256 !== f.sha256) return no(503, 'readback');
  return say({ ok: true, pages: r.pages });
}

/* The release named in materials-release.mjs may also be delivered by the person who publishes the site, without the director's
   sign-in (director, 30 Dec 2026: no upload by hand): PUT/POST material-delivery/… with the same steps as above, in the same order.
   It takes that one release only: its list must have the approved fingerprint and each piece the SHA-256 in that list, so whoever
   sends a file already has exactly that file. It gives nothing back, cannot undo, and is closed for good once the release has been
   published, also after an undo. */
export async function delivery(path, method, req, url, approved = APPROVED) {
  if (!(approved.count > 0) || !/^[a-f0-9]{64}$/.test(approved.fingerprint)) return no(404, 'none');
  const B = approved.fingerprint.slice(0, 32), [b, id, more] = path.split('/'), who = { uid: 'site-release', name: 'Website release' };
  if (more !== undefined || (path && (b !== B || !id)) || !(method === 'POST' || (method === 'PUT' && path && id !== 'publish'))) return no(404, 'none');
  if (+(req.headers.get('content-length') || 0) > PIECE) return no(413, 'long');
  const c = await current();
  if (c.batch === B || c.history.some(h => h.batch === B)) return c.batch === B && (!path || id === 'publish') ? say({ ok: true, batch: B, count: Object.keys(c.files).length, already: true }) : no(410, 'closed');
  if (path) return batchRoute(path, method, req, url, who, approved);
  let m; try { m = readManifest((await req.json()).manifest); } catch { return no(400, 'manifest'); }
  if (m.fingerprint !== approved.fingerprint || m.count !== approved.count) return no(403, 'not-approved');
  return batchRoute('', 'POST', new Request(req.url, { method: 'POST', body: JSON.stringify({ store: storeName(), manifest: m }) }), url, who, approved);
}
