// Sends the approved release of booklets, worksheets and keys (netlify/lib/materials-release.mjs) after the site has been published.
//   node scripts/materials-deliver.mjs <private-materials folder with manifest.json> <site>
// The site takes exactly that release and nothing else; visitors see the files only after the last step, all at once.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PIECE, parse, readManifest, sha256 } from '../netlify/lib/materials-manifest.mjs';
const [dir, site] = process.argv.slice(2), m = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')), { fingerprint } = readManifest(m), F = {};
for (const e of readdirSync(dir, { recursive: true, withFileTypes: true })) { if (!e.isFile() || !e.name.endsWith('.pdf')) continue; const n = e.name.slice(0, -4), id = n === 'worksheet' || n === 'key' ? e.parentPath.split('/').pop() + '-' + n : n; if (parse(id)) F[id] = join(e.parentPath, e.name); }
const call = async (p, method, body) => { for (let t = 0; ; t++) { const r = await fetch(site + '/api/school/material-delivery' + p, { method, body }).catch(e => ({ status: 599, text: async () => e.message })), x = await r.text(); if (r.status === 200) return JSON.parse(x); if (t === 4 || (r.status < 500 && r.status !== 429)) throw new Error(p + ': ' + r.status + ' ' + x.slice(0, 200)); await new Promise(ok => setTimeout(ok, 1500 * (t + 1))); } };
const o = await call('', 'POST', JSON.stringify({ manifest: m })); if (o.already) { console.log('Already on the site:', o.count); process.exit(); }
const done = new Set(o.done), todo = m.files.filter(f => !done.has(f.id)); let i = 0, n = 0;
await Promise.all([1, 2, 3, 4, 5, 6].map(async () => { while (i < todo.length) { const f = todo[i++], b = readFileSync(F[f.id]); if (sha256(b) !== f.sha256) throw new Error('another file: ' + f.id);
  for (let k = 0; k < f.parts.length; k++) await call(`/${o.batch}/${f.id}?part=${k}`, 'PUT', b.subarray(k * PIECE, (k + 1) * PIECE));
  await call(`/${o.batch}/${f.id}`, 'POST'); n++; if (n % 50 === 0) console.log(n, 'of', todo.length); } }));
console.log(JSON.stringify(await call(`/${o.batch}/publish`, 'POST')), fingerprint.slice(0, 16));
