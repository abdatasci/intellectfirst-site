// Copies the static website into dist/ for Netlify, leaving out build-only files
// (node_modules, serverless function sources, package files) so they are never published.
import { cpSync, rmSync, readdirSync, readFileSync, writeFileSync, statSync, renameSync, existsSync } from 'node:fs';
const SKIP = new Set(['private-materials', 'node_modules', 'netlify', 'dist', 'scripts', '.git', '.gitignore', '.netlify',
  'package.json', 'package-lock.json', 'netlify.toml', 'README.md', 'tools', 'CLAUDE.md']);   // tools = lesson sources: served only through the API
rmSync('dist', { recursive: true, force: true });
for (const name of readdirSync('.')) {
  if (SKIP.has(name)) continue;
  cpSync(name, `dist/${name}`, { recursive: true });
}
console.log('Static site copied to dist/');
// Booklets, worksheets and answer keys are not public files: signed-in people get them from /api/school/material/<name>
// (netlify/lib/materials.mjs). Anything of the kind still in lessons/ stays out of the site.
let kept = 0;
for (const n of readdirSync('dist/lessons', { withFileTypes: true })) {
  if (n.isFile() && /-booklet(-key)?\.pdf$/.test(n.name)) { rmSync('dist/lessons/' + n.name); kept++; }
  if (n.isDirectory()) for (const f of ['worksheet.pdf', 'key.pdf']) if (existsSync(`dist/lessons/${n.name}/${f}`)) { rmSync(`dist/lessons/${n.name}/${f}`); kept++; }
}
console.log('Kept off the public site:', kept, 'booklets, worksheets and answer keys');
// The homepage is landing/home.html. The root index.html is the source of /learn (scripts/seo.mjs turns it into index-learn.html).
renameSync('dist/index.html', 'dist/learn-source.html');
renameSync('dist/landing/home.html', 'dist/index.html');

// Cache-busting: give the IELTS Centre's scripts, styles and data a version tag that changes
// with every deploy, so phones never keep running an older copy from the offline cache.
const V = (process.env.COMMIT_REF || Date.now().toString(36)).slice(0, 10);
for (const f of ['dist/index.html', 'dist/learn-source.html', 'dist/online/index.html', 'dist/a/ielts/index.html', 'dist/a/ielts/app.js', 'dist/a/ielts/rl.js', 'dist/me/index.html', 'dist/a/placement-test/index.html', 'dist/a/placement-test/pt.js']) {
  let s = readFileSync(f, 'utf8');
  s = s.replace(/((?:src|href)=")((?:\/[a-z0-9\/-]+\/)?[a-z0-9-]+\.(?:js|css))(")/g, `$1$2?v=${V}$3`)
       .replace(/fetch\('data\/([a-z]+\.json)'\)/g, `fetch('data/$1?v=${V}')`);
  writeFileSync(f, s);
}
console.log('Homepage, portal and IELTS Centre assets stamped with version', V);

// One look for everyone: pages follow the light IF design even when the student's computer is in dark mode
// (the dark colours only applied on devices set to dark mode, so students saw a different design from the director).
let lightCount = 0;
(function walk(dir) {
  for (const n of readdirSync(dir)) {
    const p = `${dir}/${n}`;
    if (n === 'node_modules') continue;
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(css|html|js)$/.test(n)) continue;
    const s = readFileSync(p, 'utf8');
    if (!/prefers-color-scheme\s*:\s*dark/.test(s)) continue;
    writeFileSync(p, s.replace(/prefers-color-scheme\s*:\s*dark/g, 'prefers-color-scheme: no-dark')); lightCount++;
  }
})('dist');
console.log('Light design forced on', lightCount, 'files');

// Every page gets the shared Back / Home buttons and the 3D-shield tilt (if-nav.js decides what to show).
let navCount = 0, voiceCount = 0;
(function walk(dir) {
  for (const n of readdirSync(dir)) {
    const p = `${dir}/${n}`;
    if (n === 'lessons' || n === 'node_modules') continue;
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!n.endsWith('.html')) continue;
    let s = readFileSync(p, 'utf8');
    // Real voices: every page that speaks gets /voice.js in <head> (before any page script runs).
    if (!s.includes('/voice.js') && /<head(\s[^>]*)?>/i.test(s)) { s = s.replace(/<head(\s[^>]*)?>/i, m => m + `\n<script src="/voice.js?v=${V}"></script>`); writeFileSync(p, s); voiceCount++; }
    // Inside the Telegram bot (Mini App): /tg.js signs people in through the bot connection; first in <head>, before any sign-in check.
    if (!s.includes('/tg.js') && /<head(\s[^>]*)?>/i.test(s)) { s = s.replace(/<head(\s[^>]*)?>/i, m => m + `\n<script src="/tg.js?v=${V}"></script>`); writeFileSync(p, s); }
    if (s.includes('if-nav.js') || s.includes('data-no-nav') || !/<\/body>/i.test(s)) continue;
    s = s.replace(/<\/body>(?![\s\S]*<\/body>)/i, `<script src="/if-nav.js?v=${V}" defer></script>\n</body>`);
    writeFileSync(p, s); navCount++;
  }
})('dist');
console.log('Back/Home navigation added to', navCount, 'pages; real voices on', voiceCount, 'pages');

// Public AI assistant: refresh its knowledge from /learn's source on every deploy, so prices and courses never go stale.
// Only public page text is used (sections below + class timetable), never student data.
try {
  const page = readFileSync('index.html', 'utf8');
  const clean = h => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<(br|\/p|\/li|\/h\d|\/tr|\/div)[^>]*>/g, '\n').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–')
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  const parts = [];
  for (const id of ['courses', 'teachers', 'join', 'levels', 'pricing', 'ecosystem', 'faqs', 'about', 'trial', 'location']) {
    const m = page.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`));
    if (m) parts.push(`## ${id}\n${clean(m[0])}`);
  }
  const seed = JSON.parse(readFileSync('netlify/lib/school-seed.json', 'utf8'));
  const old = JSON.parse(readFileSync('netlify/lib/public-kb.json', 'utf8')).text;
  const tail = old.slice(old.indexOf('## contacts'), old.indexOf('## current group timetable'));
  const cls = seed.classes.map(c => `- ${c.label}: ${c.schedule || 'by arrangement'}`).join('\n');
  if (parts.length >= 5 && tail.startsWith('## contacts')) {
    writeFileSync('netlify/lib/public-kb.json', JSON.stringify({ updated: new Date().toISOString().slice(0, 10), text: parts.join('\n\n') + '\n\n' + tail + `## current group timetable (local Kostanay time; ask the school to confirm a place in a group)\n${cls}` }));
    console.log('Public assistant knowledge refreshed from index.html (/learn)');
  }
} catch (e) { console.log('Public assistant knowledge not refreshed:', e.message); }

// SEO: /ru and /kk homepages with their text in the HTML, and sitemap.xml (scripts/seo.mjs).
await import('./seo.mjs');

// IF App pages: names first, the content of a course when it is opened (scripts/app-split.mjs).
(await import('./app-split.mjs')).trySplit('dist');

// One General English course per level: one switch, "on" in lessons/ge-one.json, for the library, the server and the IF App. The app needs only the switch.
writeFileSync('dist/lessons/ge-switch.json', JSON.stringify({ on: JSON.parse(readFileSync('lessons/ge-one.json', 'utf8')).on === true }));
// Test versions only (never the live site): the same pages signed in with made-up accounts.
if (process.env.CONTEXT === 'deploy-preview' || process.env.IF_PREVIEW === '1') await import('./preview-one-course.mjs').catch(e => { console.log('No test version with made-up accounts:', e.message); if (process.env.HEAD === 'draft/ge-one-course') throw e; });   // on its own branch the build must fail, so a finished preview is proof of the page

// Separate Russian tutoring page: generated after shared app scripts, no forms or checkout.
(await import('./ru-tutoring.mjs')).writeRussianTutoringPage();
