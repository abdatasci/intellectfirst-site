// Large-text slides (demo/ge-b1-1a/) on the built site: the player, the before/after page and the repeated-question check.
//   node scripts/build.mjs && NODE_PATH=$(npm root -g) node tests/qa/large-slides/run.mjs [folder for screenshots]
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../../../', import.meta.url).pathname, out = process.argv[2]; if (out) mkdirSync(out, { recursive: true });
const json = (f) => JSON.parse(readFileSync(root + f, 'utf8'));
let ok = 0, bad = 0; const t = (name, v, more = '') => { v ? ok++ : bad++; if (!v) console.log('FAIL', name, more); };

// 1. no question comes back, in the slides or in the 30-minute session
const S = json('tools/slides/large/ge-b1-1a.json'), D = json('demo/ge-b1-1a/slides/deck.json'), R = json('demo/speaking-room/session.json');
const ask = [];
S.slides.forEach((s, i) => { if (['q', 'qa', 'race'].includes(s.k)) for (const q of s.items) ask.push(['slide ' + (i + 1), Array.isArray(q) ? q[0] : q]); });
for (const a of [...R.activities.flatMap((x) => x.prompts), ...R.extras]) for (const q of [a.q, a.easier, a.stretch, ...a.follow]) ask.push(['session', q, a.q]);
const STOP = new Set('a an the is are was were do does did you your what which who why how of to in on at for and or it that this would should can could have has had with one be i they he she his her not from give two reason reasons job jobs work office like people'.split(' '));
const key = (q) => new Set(q.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w)).map((w) => w.replace(/(ing|ed|es|s)$/, '')));
// the easier and harder forms of one session question belong together
const near = (i, j) => ask[i][2] && ask[i][2] === ask[j][2];
for (let i = 0; i < ask.length; i++) for (let j = 0; j < i; j++) {
  const a = key(ask[i][1]), b = key(ask[j][1]), both = [...a].filter((w) => b.has(w)).length, share = both / Math.min(a.size, b.size);
  if (!near(i, j)) t('different questions', !(both >= 2 && share >= .6), `\n  ${ask[j].join(': ')}\n  ${ask[i].join(': ')}`);
}
t('3 questions at most', S.slides.every((s) => !['q', 'qa', 'race'].includes(s.k) || s.items.length <= 3));
t('all eight unit words are taught', R.words.every((w) => S.slides.some((s) => s.k === 'word' && s.items.some((i) => i[0] === w))));

// 2. the page
const mt = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png' };
const srv = http.createServer((q, r) => { let p = root + 'dist' + decodeURIComponent(q.url.split('?')[0]); if (existsSync(p) && statSync(p).isDirectory()) p += 'index.html'; if (!existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mt[p.split('.').pop()] || 'text/plain' }); r.end(readFileSync(p)); });
await new Promise((y) => srv.listen(0, y)); const base = `http://localhost:${srv.address().port}/demo/ge-b1-1a/`;
const b = await chromium.launch(), errs = [];
const SIZES = [['laptop', 1366, 768], ['projector', 1920, 1080], ['old-projector', 1024, 768], ['phone', 390, 844], ['phone-turned', 844, 390]];
await Promise.all(SIZES.map(async ([name, w, h]) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: name.startsWith('phone') });
  p.on('pageerror', (e) => errs.push(name + String(e))); p.on('response', (r) => { if (r.status() > 399) errs.push(name + ' ' + r.url()); });
  await p.goto(base); await p.waitForSelector('#stage img');
  const info = () => p.evaluate(() => ({ pos: document.getElementById('pos').textContent, ims: [...document.querySelectorAll('#stage img')].every((i) => i.complete && i.naturalWidth), stage: document.getElementById('stage').getBoundingClientRect().toJSON(), wide: document.documentElement.scrollWidth, bot: document.getElementById('next').getBoundingClientRect().bottom }));
  const settle = () => p.waitForFunction(() => [...document.querySelectorAll('#stage img')].every((i) => i.complete && i.naturalWidth));
  let r = await info(); const pt = r.stage.width / 960;
  t(name + ': nothing is cut off', r.wide <= w && r.bot <= h + 1, JSON.stringify(r));
  console.log(`${name} ${w}x${h}: slide ${Math.round(r.stage.width)} px wide, questions ${(40 * pt).toFixed(1)} px, smallest text ${(28 * pt).toFixed(1)} px (old questions ${(18.7 * pt).toFixed(1)} px)`);
  let steps = 0; const total = D.n - 1 + Object.values(D.steps).reduce((a, x) => a + x.length, 0);
  while (!(await p.locator('#next').isDisabled()) && steps < 200) {
    await p.locator('#next').click(); steps++; await settle(); r = await info(); t(name + ' pictures ' + r.pos, r.ims);
    if (name === 'phone') t('phone: large text under the slide', await p.evaluate(() => { const l = document.querySelectorAll('#big li'); return l.length > 0 && [...l].every((x) => parseFloat(getComputedStyle(x).fontSize) >= 23); }));
    if (out && ['Slide 14 of 33, step 2 of 2', 'Slide 25 of 33, step 1 of 1', 'Slide 29 of 33, step 2 of 2'].includes(r.pos)) await p.screenshot({ path: `${out}/${name}-${r.pos.match(/\d+/)[0]}.png` });
  }
  t(name + ': every step reached', steps === total && r.pos.startsWith('Slide 33 of 33'), `${steps} of ${total}, ${r.pos}`);
  for (let i = 0; i < steps; i++) await p.keyboard.press('ArrowLeft');
  t(name + ': back to the start', (await info()).pos === 'Slide 1 of 33');
  if (h > 400) {
    await p.click('[data-t=compare]'); await p.waitForSelector('#compare table'); await p.waitForFunction(() => [...document.querySelectorAll('#compare img')].every((i) => i.complete && i.naturalWidth));
    t(name + ': before and after fits', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (out) await p.screenshot({ path: `${out}/${name}-compare.png`, fullPage: true });
  }
  await p.close();
}));
t('no errors', !errs.length, errs.slice(0, 5).join('\n'));
await b.close(); srv.close();
console.log(`${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
