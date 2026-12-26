/* Puts the app's pages together in www/: the hub, the six finished games copied from this repository, and local fonts.
   Stops with an error if anything in the result would need the internet. Changes nothing outside this folder. */
import { build } from 'esbuild'; import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync, existsSync, statSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url'; import { GAMES } from './src/games.js';
const here = dirname(fileURLToPath(import.meta.url)), repo = join(here, '../..'), out = join(here, 'www'), bad = [];
rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, 'fonts'), { recursive: true });
const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'self' 'unsafe-inline' blob:;style-src 'self' 'unsafe-inline';img-src 'self' data: blob:;font-src 'self';media-src 'self' data: blob:;connect-src 'self';worker-src 'self' blob:;base-uri 'none';form-action 'none'">`;
await build({ entryPoints: { hub: join(here, 'src/hub.js'), bridge: join(here, 'src/bridge.js') }, bundle: true, minify: true, format: 'iife', target: ['safari16'], outdir: out, legalComments: 'none' });
writeFileSync(join(out, 'index.html'), readFileSync(join(here, 'src/index.html'), 'utf8').replace('<!--CSP-->', CSP)); cpSync(join(here, 'src/hub.css'), join(out, 'hub.css')); cpSync(join(here, 'src/art'), join(out, 'art'), { recursive: true });
const FONTS = { 'Baloo 2': ['baloo-2', 'wght', '400 800'], Bitter: ['bitter', 'wght', '100 900'], Figtree: ['figtree', 'wght', '300 900'], Fraunces: ['fraunces', 'opsz', '100 900'], 'Space Grotesk': ['space-grotesk', 'wght', '300 700'] };
let css = '', lic = 'IF Games uses this open-source software.\n';
for (const [name, [pkg, axis, w]] of Object.entries(FONTS)) { const dir = join(here, 'node_modules/@fontsource-variable', pkg); for (const [set, range] of [['latin-ext', 'U+0100-02BA,U+1E00-1E9F,U+20A0-20C0'], ['latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215']]) { const f = `${pkg}-${set}-${axis}-normal.woff2`; cpSync(join(dir, 'files', f), join(out, 'fonts', f)); css += `@font-face{font-family:"${name}";font-weight:${w};font-display:block;src:url(${f}) format("woff2");unicode-range:${range}}\n`; } lic += `\n--- ${name} (font) ---\n${readFileSync(join(dir, 'LICENSE'), 'utf8')}\n`; }
writeFileSync(join(out, 'fonts/fonts.css'), css);
for (const g of GAMES) {
  const from = join(repo, g.from), to = join(out, 'games', g.id); cpSync(from, to, { recursive: true });
  let h = readFileSync(join(to, 'index.html'), 'utf8').replace(/<link rel="preconnect"[^>]*>/g, '').replace(/<link[^>]*fonts\.googleapis\.com[^>]*>/g, '<link rel="stylesheet" href="../../fonts/fonts.css">').replace(/<!--[\s\S]*?-->/g, '').replace(/((?:src|href)="[^"?]+)\?v=[^"]*"/g, '$1"');
  h = h.replace(/<meta charset="utf-8">/i, m => m + '\n' + CSP).replace('</head>', `<script src="../../bridge.js" data-game="${g.id}"></script>\n</head>`); writeFileSync(join(to, 'index.html'), h);
  const refs = [...h.matchAll(/(?:src|href)="([^"]*)"/g)].map(m => m[1]).filter(r => r && !/^(#|data:)/.test(r)); for (const r of refs) if (/^(https?:|\/)/.test(r) || !existsSync(join(to, r))) bad.push(`${g.id}: ${r}`);
  if (!h.includes('Content-Security-Policy') || !h.includes('bridge.js')) bad.push(g.id + ': page not prepared'); const js = readdirSync(to).filter(f => f.endsWith('.js')).map(f => readFileSync(join(to, f), 'utf8')).join('\n'); if (/\/api\/|speechSynthesis/.test(js)) bad.push(g.id + ': calls the site or the device voice'); if (!js.includes(g.save)) bad.push(g.id + ': save name not found');
  for (const f of readdirSync(to).filter(f => f === 'licenses.txt')) { lic += '\n' + readFileSync(join(to, f), 'utf8') + '\n'; rmSync(join(to, f)); }
}
lic += '\n--- Capacitor ---\n' + readFileSync(join(here, 'node_modules/@capacitor/core/LICENSE'), 'utf8'); writeFileSync(join(out, 'licences.txt'), lic);
if (bad.length) { console.error('Not ready for the app:\n  ' + bad.join('\n  ')); process.exit(1); }
const size = d => readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(join(d, e.name)) : statSync(join(d, e.name)).size), 0); console.log(`www/ ready: ${GAMES.length} games, ${(size(out) / 1048576).toFixed(1)} MB, nothing loaded from the internet`);
