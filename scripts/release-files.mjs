// Private course files of a release → their fingerprints (netlify/lib/release-list.mjs), and then the private stores of the site.
//   node scripts/release-files.mjs list <folder> <course>     writes the list; commit it with the release (two courses in one release: ge-b2,ge-a2)
//                                                              a file that is live in another version is listed under "replaces"
//   node scripts/release-files.mjs send <folder> <site>       after the release is live; only the listed files are accepted
// <folder>/lessons/<id>/{lesson.json,key.json,media/*} and <folder>/pdf/<name>.pdf. The folder itself never goes into this public repository.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const [what, dir, arg] = process.argv.slice(2), PIECE = 4 * 1024 * 1024, sha = b => createHash('sha256').update(b).digest('hex');
const files = [], add = (key, b) => files.push({ key, b, h: sha(b) }), pdfs = {}, lessons = [];
for (const id of readdirSync(join(dir, 'lessons')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
  lessons.push(id); for (const f of ['lesson.json', 'key.json']) add(`canvas-lessons/${id}/${f}`, readFileSync(join(dir, 'lessons', id, f)));
  for (const f of readdirSync(join(dir, 'lessons', id, 'media')).sort()) add(`canvas-lessons/${id}/media/${f}`, readFileSync(join(dir, 'lessons', id, 'media', f)));
}
for (const f of readdirSync(join(dir, 'pdf')).sort()) {
  const id = f.replace(/\.pdf$/, ''), b = readFileSync(join(dir, 'pdf', f)), v = sha(b).slice(0, 16), n = Math.ceil(b.length / PIECE);
  for (let i = 0; i < n; i++) add(`class-materials/${id}~${v}~${i}`, b.subarray(i * PIECE, (i + 1) * PIECE));
  pdfs[id] = { v, n, size: b.length };
}
if (what === 'list') {
  const all = [...lessons, ...Object.keys(pdfs)], other = all.filter(x => !String(arg || '').split(',').some(c => c && x.startsWith(c + '-'))); if (other.length) throw new Error('a file of another course: ' + other);
  // what is live now: every list that main has had, the newest first (a list names only the files of its own release)
  const live = {}, livePdf = {}, git = a => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1e8 }), F = 'netlify/lib/release-list.mjs';
  for (const c of git(['log', '--first-parent', '--format=%H', 'origin/main', '--', F]).split('\n').filter(Boolean)) {
    const R = JSON.parse(git(['show', c + ':' + F]).split('export const RELEASE = ')[1].replace(/;\s*$/, ''));
    for (const [h, k] of Object.entries(R.files)) for (const x of [].concat(k)) live[x] = live[x] || h;
    for (const [id, m] of Object.entries(R.pdfs)) livePdf[id] = livePdf[id] || m.v;
  }
  for (const [id, m] of Object.entries(pdfs)) if (livePdf[id] && livePdf[id] !== m.v) m.was = livePdf[id];   // a new edition of a live booklet
  const was = live, replaces = Object.fromEntries(files.filter(f => was[f.key] && was[f.key] !== f.h).map(f => [f.h, was[f.key]]));
  const placed = {}; for (const f of files) placed[f.h] = placed[f.h] ? [].concat(placed[f.h], f.key) : f.key;   // the same photo in two lessons: both places
  if (files.some(f => replaces[f.h] && Array.isArray(placed[f.h]))) throw new Error('a file with two places replaces a live file: check by hand');
  writeFileSync('netlify/lib/release-list.mjs', `// Made by scripts/release-files.mjs: the private files of the release, by SHA-256. No content and no answers here.\nexport const RELEASE = ${JSON.stringify({ course: arg, lessons, pdfs, files: placed, replaces }, null, 1)};\n`);
  console.log(files.length, 'files,', lessons.length, 'lessons,', Object.keys(pdfs).join(', '), '·', Object.keys(replaces).length, 'replace a live file');
} else if (what === 'send') {
  const put = async (p, body) => { for (let t = 0; ; t++) { const r = await fetch(arg + '/api/school/release/' + p, { method: 'PUT', body }).catch(e => ({ status: 599, text: async () => e.message })); if (r.status === 200) return r.json(); if (t === 3 || r.status < 500) throw new Error(p.slice(0, 12) + ': ' + r.status + ' ' + (await r.text()).slice(0, 120)); await new Promise(ok => setTimeout(ok, 1500 * (t + 1))); } };
  let i = 0; await Promise.all([1, 2, 3, 4].map(async () => { while (i < files.length) { const f = files[i++]; await put(f.h, f.b); } }));
  console.log(files.length, 'files sent.', JSON.stringify(await put('finish')));
}
