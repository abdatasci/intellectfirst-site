// Makes manifest.json for a folder of booklets, worksheets and keys. Nothing is sent anywhere.
//   node scripts/materials-manifest.mjs <private-materials folder> --expect <number of PDFs> [--removes id,id]
// Reads every PDF completely and stops at the first problem. The folder may hold nothing but the PDFs and manifest.json.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { entry, parse, readManifest } from '../netlify/lib/materials-manifest.mjs';
import { checkPdf } from '../netlify/lib/pdf-check.mjs';
const args = process.argv.slice(2), opt = n => { const i = args.indexOf('--' + n); return i < 0 ? '' : args[i + 1] || ''; }, dir = args[0], expect = +opt('expect');
const stop = w => { console.error('STOPPED, no manifest written: ' + w); process.exit(1); };
if (!dir || !expect) stop('give the folder and --expect <number of PDFs>');
const files = [];
for (const e of readdirSync(dir, { recursive: true, withFileTypes: true })) {
  if (e.isDirectory()) continue;
  const p = join(e.parentPath, e.name).slice(join(dir, '/').length).split('/'), name = p.pop();
  if (!p.length && name === 'manifest.json') continue;
  if (/^(\.DS_Store|Thumbs\.db|desktop\.ini)$/.test(name)) continue;
  const n = name.replace(/\.pdf$/, ''), id = n === 'worksheet' || n === 'key' ? (p[p.length - 1] || '') + '-' + n : n;
  if (!e.isFile() || !name.endsWith('.pdf') || parse(id)?.id !== id) stop('unexpected file ' + [...p, name].join('/'));
  const b = readFileSync(join(e.parentPath, name)); try { await checkPdf(b); } catch (x) { stop(id + ': ' + x.message); }
  files.push(entry(id, b));
}
if (files.length !== expect) stop(`${files.length} PDFs found, ${expect} expected`);
let m; try { m = readManifest({ v: 1, count: files.length, files, removes: opt('removes').split(',').filter(Boolean) }); } catch (x) { stop(x.message); }
const { restricted } = await import('../netlify/lib/materials-policy.mjs'), { courseOf } = await import('../netlify/lib/material-course.mjs');
const by = {}; for (const f of m.files) { const c = courseOf(f.id); by[c] = (by[c] || 0) + 1; }
for (const [t, want] of [['Paid plans and classes', false], ['Only classes with this book', true]]) console.log(`${t}: ` + (Object.entries(by).filter(([c]) => restricted(c) === want).map(([c, n]) => `${c} (${n})`).join(', ') || 'none'));
const { fingerprint, ...out } = m; writeFileSync(join(dir, 'manifest.json'), JSON.stringify(out));
console.log(`manifest.json written: ${m.count} files\nfingerprint ${fingerprint}`);
