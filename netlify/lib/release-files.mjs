// The private files of a release (interactive lessons, booklet, teacher key) come into the private stores without a password:
// the site takes only files whose SHA-256 is in release-list.mjs, and that list changes only with a reviewed release. Whoever sends
// a listed file already has exactly that file; nothing else is stored and nothing is ever sent back. A file that exists is replaced only
// by a correction that names it: "replaces" in the list says new fingerprint → the fingerprint that must be there now.
import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { RELEASE } from './release-list.mjs';

const st = name => getStore({ name, consistency: 'strong' });
const split = path => { const i = path.indexOf('/'); return [st(path.slice(0, i)), path.slice(i + 1)]; };
const has = async path => { const [s, k] = split(path); return !!(await s.getMetadata(k)); };
const sha = b => createHash('sha256').update(b).digest('hex');
const now = async path => { const [s, k] = split(path), r = await s.getWithMetadata(k, { type: 'arrayBuffer' }); return r && { h: sha(Buffer.from(r.data)), etag: r.etag }; };
const MAX = 4 * 1024 * 1024;

const own = (o, k) => o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : '';
/** One file can belong in two places (a photo that two lessons share): then the list names both. */
const each = p => p ? [].concat(p) : [];
/** PUT release/<sha-256> with the file, then PUT release/finish when all are there. */
export async function releaseFile(name, req, R = RELEASE) {
  if (name === 'finish') {
    const all = Object.entries(R.files).flatMap(([h, p]) => each(p).map(x => [h, x])), there = await Promise.all(all.map(async ([h, path]) => own(R.replaces, h) ? ((await now(path)) || {}).h === h : has(path))), missing = there.filter(x => !x).length;
    if (missing) return Response.json({ error: 'missing', missing }, { status: 409 });
    // the booklets: a new one, or a new edition of exactly the version the list names ("was"); a newer upload by the director stays
    const C = st('class-materials'); let kept = [];
    for (const [id, { was, ...m }] of Object.entries(R.pdfs)) {
      const r = await C.getWithMetadata(id + '~meta', { type: 'json' }), v = r && r.data && r.data.v; if (v === m.v) continue;
      if (r && !(was && v === was)) { kept.push(id); continue; }
      const w = await C.setJSON(id + '~meta', { ...m, at: new Date().toISOString() }, r ? { onlyIfMatch: r.etag } : { onlyIfNew: true }); if (w && w.modified === false) kept.push(id);
    }
    const L = st('canvas-lessons'), had = (await L.get('index', { type: 'json' })) || [], add = R.lessons.filter(x => !had.includes(x));
    if (add.length) await L.setJSON('index', had.concat(add));
    return Response.json({ ok: true, files: all.length, lessons: R.lessons.length, pdfs: Object.keys(R.pdfs), ...(kept.length ? { kept } : {}) });
  }
  const paths = each(own(R.files, name)), old = own(R.replaces, name); if (!paths.length) return Response.json({ error: 'none' }, { status: 404 });
  const todo = [];
  for (const path of paths) { const cur = old ? await now(path) : null; if (cur ? cur.h === name : await has(path)) continue; if (cur && cur.h !== old) return Response.json({ error: 'changed' }, { status: 409 }); todo.push([path, cur]); }   // somebody changed it since: look first
  if (!todo.length) return Response.json({ ok: true, had: true });
  if (+(req.headers.get('content-length') || 0) > MAX) return Response.json({ error: 'long' }, { status: 413 });
  const b = Buffer.from(await req.arrayBuffer());
  if (b.length > MAX || sha(b) !== name) return Response.json({ error: 'other' }, { status: 400 });
  for (const [path, cur] of todo) {
    const [s, k] = split(path), w = await s.set(k, b, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (cur && w && w.modified === false) return Response.json({ error: 'changed' }, { status: 409 });
  }
  return Response.json({ ok: true });
}
