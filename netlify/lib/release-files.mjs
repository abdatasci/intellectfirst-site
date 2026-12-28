// The private files of a release (interactive lessons, booklet, teacher key) come into the private stores without a password:
// the site takes only files whose SHA-256 is in release-list.mjs, and that list changes only with a reviewed release. Whoever sends
// a listed file already has exactly that file; nothing else is stored, nothing is ever sent back, and nothing that exists is replaced.
import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { RELEASE } from './release-list.mjs';

const st = name => getStore({ name, consistency: 'strong' });
const split = path => { const i = path.indexOf('/'); return [st(path.slice(0, i)), path.slice(i + 1)]; };
const has = async path => { const [s, k] = split(path); return !!(await s.getMetadata(k)); };
const MAX = 4 * 1024 * 1024;

/** PUT release/<sha-256> with the file, then PUT release/finish when all are there. */
export async function releaseFile(name, req, R = RELEASE) {
  if (name === 'finish') {
    const all = Object.values(R.files), there = await Promise.all(all.map(has)), missing = there.filter(x => !x).length;
    if (missing) return Response.json({ error: 'missing', missing }, { status: 409 });
    for (const [id, m] of Object.entries(R.pdfs)) await st('class-materials').setJSON(id + '~meta', { ...m, at: new Date().toISOString() }, { onlyIfNew: true });   // a newer upload by the director stays
    const L = st('canvas-lessons'), had = (await L.get('index', { type: 'json' })) || [], add = R.lessons.filter(x => !had.includes(x));
    if (add.length) await L.setJSON('index', had.concat(add));
    return Response.json({ ok: true, files: all.length, lessons: R.lessons.length, pdfs: Object.keys(R.pdfs) });
  }
  const path = Object.prototype.hasOwnProperty.call(R.files, name) ? R.files[name] : ''; if (!path) return Response.json({ error: 'none' }, { status: 404 });
  if (await has(path)) return Response.json({ ok: true, had: true });
  if (+(req.headers.get('content-length') || 0) > MAX) return Response.json({ error: 'long' }, { status: 413 });
  const b = Buffer.from(await req.arrayBuffer());
  if (b.length > MAX || createHash('sha256').update(b).digest('hex') !== name) return Response.json({ error: 'other' }, { status: 400 });
  const [s, k] = split(path); await s.set(k, b, { onlyIfNew: true });
  return Response.json({ ok: true });
}
