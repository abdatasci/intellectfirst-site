// The exact list of files in a release of booklets, worksheets and keys: made by scripts/materials-manifest.mjs, checked by the server.
//   { v: 1, count, files: [{ id, size, sha256, parts: [sha256 of each 4 MB piece] }], removes: [ids that leave the site] }
import { createHash } from 'node:crypto';
export const PIECE = 4 * 1024 * 1024;      // upload size limit of a function
export const MAX_SIZE = 19e6;              // a streamed answer may be 20 MB at most
export const sha256 = b => createHash('sha256').update(b).digest('hex');
/** 'ifge-b2-booklet' → { id, key } or null when it is not a material name */
export function parse(name) {
  const m = /^([a-z0-9]+(?:-[a-z0-9]+)*)-(booklet-key|booklet|worksheet|key)$/.exec(String(name || '').replace(/\.pdf$/, ''));
  return m && m[0].length <= 80 ? { id: m[0], key: /key$/.test(m[2]) } : null;
}
export const entry = (id, b) => ({ id, size: b.length, sha256: sha256(b), parts: Array.from({ length: Math.ceil(b.length / PIECE) }, (_, i) => sha256(b.subarray(i * PIECE, (i + 1) * PIECE))) });
/** → a clean copy with its fingerprint, or throws */
export function readManifest(m) {
  const H = /^[a-f0-9]{64}$/, bad = w => { throw new Error(w); };
  if (m?.v !== 1 || !Array.isArray(m.files) || !m.files.length || m.files.length > 2000 || m.count !== m.files.length) bad('count');
  const seen = new Set(), files = m.files.map(f => {
    if (parse(f?.id)?.id !== f?.id || seen.has(f.id)) bad('name: ' + String(f?.id).slice(0, 90)); seen.add(f.id);
    if (!Number.isInteger(f.size) || f.size < 1 || f.size > MAX_SIZE) bad('size: ' + f.id);
    if (!H.test(f.sha256) || !Array.isArray(f.parts) || f.parts.length !== Math.ceil(f.size / PIECE) || !f.parts.every(p => H.test(p))) bad('sha256: ' + f.id);
    return { id: f.id, size: f.size, sha256: f.sha256, parts: f.parts.slice() };
  }).sort((a, b) => a.id < b.id ? -1 : 1);
  const removes = [...new Set(m.removes || [])].sort(); if (removes.some(id => parse(id)?.id !== id || seen.has(id))) bad('removes');
  const clean = { v: 1, count: files.length, files, removes };
  return { ...clean, fingerprint: sha256(JSON.stringify(clean)) };
}
