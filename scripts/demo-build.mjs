// DEMO COPY of the IF App for reviewing on a phone. Used only for the preview of the branch preview/app-start-demo.
// It has no server code, no sign-in, no other page of the site, and every /api/ answer is made up in the browser (scripts/demo/fake.js),
// so it cannot reach real accounts, progress, attendance or payments. On any other branch this runs the normal build and changes nothing.
import { execFileSync } from 'node:child_process';
import { readdirSync, rmSync, readFileSync, writeFileSync, cpSync, existsSync } from 'node:fs';
execFileSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' });
const LOCAL = process.argv.includes('--local'), DEMO = LOCAL || process.env.HEAD === 'preview/app-start-demo';
if (!DEMO) { console.log('Not the demo branch: normal build'); process.exit(0); }
if (!existsSync('dist/app/content')) throw new Error('demo: the app pages were not split');

const KEEP = new Set(['app', 'brand', 'tg.js', 'voice.js', 'class-access.js', 'if-nav.js', 'robots.js']);
for (const n of readdirSync('dist')) if (!KEEP.has(n)) rmSync('dist/' + n, { recursive: true });
for (const n of ['lessons', 'audiobooks']) rmSync('dist/app/' + n, { recursive: true, force: true });
// Netlify bundles functions after this command: with none left, nothing of the school's server goes online.
if (!LOCAL) for (const n of readdirSync('netlify/functions')) rmSync('netlify/functions/' + n, { recursive: true });

for (const f of ['fake.js', 'index.html', '404.html']) cpSync('scripts/demo/' + f, 'dist/' + (f === 'fake.js' ? 'demo-school.js' : f));
for (const a of ['', 'general/', 'kids/', 'ielts/', 'business/', 'lingo/']) {
  const p = `dist/app/${a}index.html`, s = readFileSync(p, 'utf8').replace(/<link rel="(manifest|canonical)"[^>]*>\n?/g, '').replace(/<!-- Yandex\.Metrika counter -->[\s\S]*?<!-- \/Yandex\.Metrika counter -->\n?/, '');
  const t = s.replace('<script src="/tg.js', '<script src="/demo-school.js"></script>\n<script src="/tg.js');   // before every other script
  if (t === s || t.indexOf('demo-school') > t.search(/<script src="\/(tg|voice)/)) throw new Error('demo: made-up school missing in ' + p);
  if (/yandex/i.test(t)) throw new Error('demo: visitor counter still in ' + p);
  writeFileSync(p, t);
}
// The browser itself may only ask for the app's own files: /api/, /.netlify/ (sign-in) and other sites are refused even if a script tried.
const own = [...new Set([process.env.DEPLOY_PRIME_URL, process.env.DEPLOY_URL].filter(Boolean))].flatMap(u => [u + '/app/']);
const csp = ["default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", 'font-src https://fonts.gstatic.com', "img-src 'self' data: blob: https://unsplash.com https://images.unsplash.com",
  "media-src 'self' data: blob:", 'frame-src https://www.youtube-nocookie.com', `connect-src ${LOCAL ? "'self'" : own.join(' ')}`, "form-action 'none'", "object-src 'none'", "base-uri 'none'"].join('; ');
writeFileSync('dist/_headers', `/*\n  Content-Security-Policy: ${csp}\n  X-Robots-Tag: noindex, nofollow\n  Referrer-Policy: no-referrer\n`);
writeFileSync('dist/_redirects', '/api/* /404.html 404\n');
writeFileSync('dist/robots.txt', 'User-agent: *\nDisallow: /\n');
console.log('Demo copy ready:', readdirSync('dist').join(', '));
