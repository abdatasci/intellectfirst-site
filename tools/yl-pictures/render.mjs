/* Renders the word pictures. node render.mjs [out folder] [word,word…|new|sheet]
   Needs: npm install in tools/star-karts (three, esbuild), CHROME and PLAYWRIGHT set. */
import { build } from '../star-karts/node_modules/esbuild/lib/main.js';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.resolve(process.argv[2] || 'out'), want = process.argv[3] || '';
fs.mkdirSync(out, { recursive: true });
const js = (await build({ entryPoints: [here + '/src/studio.js'], bundle: true, write: false, format: 'iife', nodePaths: [here + '/../star-karts/node_modules'] })).outputFiles[0].text;
const { chromium } = (await import(pathToFileURL(process.env.PLAYWRIGHT + '/index.js').href)).default;
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('pageerror', e => console.log('page error', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
const dir = here + '/../../a/_shared/ifg/fonts/', font = 'baloo2-latin.woff2';
await p.setContent(`<style>@font-face{font-family:"IFG Kids";font-weight:400 800;src:url(data:font/woff2;base64,${fs.readFileSync(dir + font).toString('base64')})}</style>`);
await p.addScriptTag({ content: js }); await p.waitForFunction(() => window.ready, null, { timeout: 20000 });
let names = await p.evaluate(() => window.names); if (want) names = names.filter(n => want.split(',').includes(n));
const [k, n] = (process.env.PART || '0/1').split('/').map(Number); names = names.filter((_, i) => i % n === k);
for (const w of names) { const t = Date.now(); try { const u = await p.evaluate(w => window.shot(w), w); fs.writeFileSync(`${out}/${w.replace(/ /g, '-')}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log(w, Date.now() - t); } catch (e) { console.log('FAILED', w, e.message.split('\n')[0]); } }
await b.close();
