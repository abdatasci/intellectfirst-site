// The phone demo (branch preview/app-start-demo): nothing leads out of it, in every role, width and language.
// Run: node scripts/demo-build.mjs --local && node tests/qa/demo/run.mjs [--shots=/tmp/shots]   (PLAYWRIGHT, CHROME as in the other tests)
// Phones are simulated in Chromium; a real iPhone, Android phone, VoiceOver or TalkBack is not.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const SH = (process.argv.find(a => a.startsWith('--shots=')) || '').slice(8); if (SH) fs.mkdirSync(SH, { recursive: true });
const root = path.resolve('dist'), T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' }, hits = [];
let O; const srv = http.createServer((q, r) => { const p = q.url.split('?')[0]; hits.push(p); let f = path.join(root, p), st = 200; try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); fs.statSync(f); } catch { f = root + '/404.html'; st = 404; }
  r.writeHead(st, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'content-security-policy': /Policy: (.*)/.exec(fs.readFileSync(root + '/_headers', 'utf8'))[1].replace("connect-src 'self'", `connect-src ${O}/app/`) }); fs.createReadStream(f).pipe(r); });
await new Promise(o => srv.listen(0, o)); O = 'http://localhost:' + srv.address().port;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const ROLE = { visitor: ['/app/general/', 'ge-b1'], student: ['/app/general/', 'ge-b1'], exams: ['/app/ielts/', 'ielts'], child: ['/app/kids/', 'yl-movers'], parent: ['/app/kids/', 'yl-movers'] };
const TAG = { en: 'Not in demo', ru: 'Нет в демо', kk: 'Демода жоқ' }, SAY = { en: /is not in this demo/, ru: /недоступно/, kk: /қолжетімсіз/ };
async function open(role, lang = 'en', w = 393, { url, calm } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: 800 }, isMobile: true, hasTouch: true, reducedMotion: calm ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.err = [];
  p.on('pageerror', e => p.err.push(e.message)); await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  await p.addInitScript(([r, l]) => { if (window === top && !sessionStorage.qa) { sessionStorage.qa = 1; localStorage.setItem('demo.role', r); localStorage.setItem('if.lang', l); } }, [role, lang]);
  await p.goto(O + (url || ROLE[role][0])); await ready(p); return p;
}
const ready = p => p.waitForFunction(() => { const v = document.querySelector('#view'); return v && v.firstElementChild && !v.querySelector('.if-wait') && document.querySelector('#demo-line'); }, null, { timeout: 15000 });
const to = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(60); await ready(p); };
const opened = (p, c) => p.evaluate(c => !IFX.get(c)._lz && !document.querySelector('#lzagain') && /lesson/.test(location.hash) && document.body.classList.contains('in-lesson') || !!document.querySelector('.learn-card,.player'), c);
const end = async p => { assert.deepEqual(p.err, []); await p.context().close(); };
const look = p => p.evaluate(() => {
  const vis = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', out = [], bad = [];
  if (document.documentElement.scrollWidth > innerWidth) bad.push('sideways scroll ' + (document.documentElement.scrollWidth - innerWidth));
  document.querySelectorAll('a[href],[data-mat*="-booklet"]').forEach(a => {
    if (a.closest('#demo-line') || !vis(a)) return; const u = new URL(a.getAttribute('href') || '/x', location.href);
    const inside = !a.dataset.mat && u.origin === location.origin && (u.pathname === '/' || /^\/app\/((general|kids|ielts|business|lingo)\/)?$/.test(u.pathname)) && !(/^#\/play\//.test(u.hash) && !/^#\/play\/voc-(a1|a2|b1|b2|c1|ielts)$/.test(u.hash));
    const t = a.querySelector('.demo-tag'); if (inside === !!t) bad.push((inside ? 'marked by mistake: ' : 'not marked: ') + a.outerHTML.slice(0, 120));
    if (t) { out.push(a.dataset.demoName); const r = t.getBoundingClientRect(); if (r.width > 2 && (r.left < 0 || r.right > innerWidth + .5 || t.scrollWidth > t.clientWidth + 1)) bad.push('mark cut off: ' + a.dataset.demoName); }
  });
  document.querySelectorAll('.nav a').forEach(a => { if (vis(a)) { const r = a.getBoundingClientRect(); a.querySelectorAll('span,i').forEach(s => { const q = s.getBoundingClientRect(); if (q.width > 2 && (q.left < r.left - 1 || q.right > r.right + 1 || q.bottom > r.bottom + 1)) bad.push('menu label too wide: ' + s.textContent); }); if (r.height < 44) bad.push('menu item under 44px'); } });
  document.querySelectorAll('.focus-book').forEach(k => { if (!vis(k)) return; const g = document.createRange(); g.selectNodeContents(k); if (g.getBoundingClientRect().right > k.getBoundingClientRect().right + .5) bad.push('badge ' + k.textContent); });
  return { bad, out };
});
const tests = [], t = (n, f) => tests.push([n, f]);

for (const role of Object.keys(ROLE)) for (const lang of ['en', 'ru', 'kk']) for (const w of [320, 360, 393, 430]) t(`${role} ${lang} ${w}px: layout and marks on every screen`, async () => {
  const p = await open(role, lang, w), [, course] = ROLE[role]; let n = 0;
  for (const h of ['#/', '#/practice', '#/progress', '#/courses', '#/games', '#/more', '#/course/' + course, '#/course/ifge-b1', `#/lesson/${course}/u1/v`]) {
    await to(p, h); await p.$$eval('details', d => d.forEach(x => { x.open = true; })); const r = await look(p); assert.deepEqual(r.bad, [], h); n += r.out.length;
    if (SH && w === 320 && /practice|progress|course\//.test(h)) await p.screenshot({ path: `${SH}/${role}-${lang}-${h.replace(/\W+/g, '-')}.jpg`, type: 'jpeg', fullPage: true });
  }
  assert.ok(n > 5, 'marks seen: ' + n); assert.ok(await p.locator('.demo-tag', { hasText: TAG[lang] }).count()); await end(p);
});
for (const role of Object.keys(ROLE)) t(`${role}: every marked link says so and stays on the page`, async () => {
  const lang = { visitor: 'en', student: 'ru', exams: 'kk', child: 'ru', parent: 'kk' }[role], p = await open(role, lang), seen = new Set();
  for (const h of ['#/', '#/practice', '#/progress', '#/games', '#/more', '#/course/' + ROLE[role][1], '#/course/ifge-b1']) {
    await to(p, h); await p.$$eval('details', d => d.forEach(x => { x.open = true; })); const url = p.url(), len = await p.evaluate(() => history.length), k = await p.locator('.demo-off:visible').count(); let hit = 0;
    for (let i = 0; i < k; i++) { const a = p.locator('.demo-off:visible').nth(i), key = await a.getAttribute('href') || await a.getAttribute('data-mat'); if (seen.has(key)) continue; seen.add(key);
      await p.evaluate(() => { const s = document.querySelector('#demo-say'); if (s) { s.textContent = ''; s.hidden = true; } }); await a.dispatchEvent('click'); hit++;
      await p.waitForFunction(() => { const s = document.querySelector('#demo-say'); return s && !s.hidden && s.textContent; }, null, { timeout: 3000 }); assert.match(await p.innerText('#demo-say'), SAY[lang]); assert.equal(p.url(), url, key); }
    assert.equal(await p.evaluate(() => history.length), len); assert.equal(await p.locator('iframe').count(), 0);
  }
  assert.ok(seen.size > 4, [...seen].join()); console.log(`     ${role}: ${seen.size} different places checked`); await end(p);
});
for (const role of Object.keys(ROLE)) t(`${role}: real tap on Account, Back through a lesson, cut connection, retry`, async () => {
  const [app, course] = ROLE[role], p = await open(role); await to(p, '#/progress'); const m = await p.locator('.nav [data-k="account"]:visible').first().boundingBox(); await p.touchscreen.tap(m.x + m.width / 2, m.y + m.height / 2);   // a finger on the screen itself, so something lying on top would be noticed
   await p.waitForSelector('#demo-say:not([hidden])'); assert.match(p.url(), /#\/progress$/);
  await to(p, '#/course/' + course); await p.locator(`#view a[href^="#/lesson/${course}/u1/"]`).first().click(); await p.waitForFunction(() => /lesson/.test(location.hash)); await ready(p);
  await p.goBack(); await p.waitForFunction(() => /course/.test(location.hash)); await ready(p); await p.evaluate(() => scrollTo(0, 0)); await p.locator('.ifnav .back').click(); await p.waitForFunction(() => /progress/.test(location.hash)); await ready(p); assert.match(p.url(), /#\/progress$/); await p.goForward(); await ready(p); assert.match(p.url(), new RegExp('course/' + course));
  await p.click('#demo-line button'); await p.waitForFunction(() => /CUT/.test((document.querySelector('#demo-line') || {}).textContent)); await ready(p);
  await p.evaluate(c => { location.hash = `#/lesson/${c}/u1/v`; }, course); await p.waitForSelector('#lzagain'); await p.goBack(); await ready(p); assert.match(p.url(), new RegExp('course/' + course)); await p.goForward(); await p.waitForSelector('#lzagain');
  await p.click('#demo-line button'); await p.click('#lzagain'); await ready(p); assert.ok(await opened(p, course), 'lesson opens'); await p.locator('.pback, [aria-label^="Back"]:visible').first().click(); await p.waitForFunction(() => !/lesson/.test(location.hash)); await ready(p); await end(p);
});
for (const role of Object.keys(ROLE)) t(`${role}: keyboard only`, async () => {
  const p = await open(role); await to(p, '#/practice'); const url = p.url();
  const tab = async sel => { for (let i = 0; i < 160; i++) { await p.keyboard.press('Tab'); if (await p.evaluate(s => document.activeElement.matches(s), sel)) return; } assert.fail('cannot reach ' + sel); };
  await p.evaluate(() => { document.activeElement.blur(); scrollTo(0, 0); });
  await tab('#view .demo-off'); assert.ok(await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== 'none' || s.boxShadow !== 'none'; }), 'focus can be seen');
  await p.keyboard.press('Enter'); await p.waitForFunction(() => (document.querySelector('#demo-say') || {}).textContent); assert.equal(p.url(), url); assert.ok(await p.evaluate(() => document.activeElement.matches('.demo-off')), 'focus stays');
  await p.evaluate(() => localStorage.setItem('demo.cut', '1')); await p.reload(); await ready(p); await p.evaluate(c => { location.hash = `#/lesson/${c}/u1/v`; }, ROLE[role][1]); await p.waitForSelector('#lzagain');
  await p.evaluate(() => localStorage.removeItem('demo.cut')); await tab('#lzagain'); await p.keyboard.press('Enter'); await ready(p); assert.ok(await opened(p, ROLE[role][1]), 'lesson opens'); await end(p);
});
for (const role of Object.keys(ROLE)) t(`${role}: reduced motion`, async () => {
  const p = await open(role, 'en', 393, { calm: true }), [, course] = ROLE[role];
  for (const h of ['#/', '#/practice', '#/progress', '#/course/' + course, `#/lesson/${course}/u1/v`]) { await to(p, h); await p.waitForTimeout(150); const m = await p.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').map(a => (a.animationName || a.transitionProperty) + ' ' + ((a.effect.target || {}).className || ''))); assert.deepEqual(m, [], h); }
  await end(p);
});
t('a saved game address opens Practice with a message, not an empty frame', async () => { const p = await open('student', 'ru', 393, { url: '/app/general/#/play/kart' }); await p.waitForFunction(() => (document.querySelector('#demo-say') || {}).textContent); assert.match(p.url(), /#\/practice$/); await to(p, '#/progress'); await p.evaluate(() => { location.hash = '#/play/mind-lab'; }); await p.waitForFunction(() => /practice/.test(location.hash)); await end(p); });
t('language button: marks and the top line follow', async () => { const p = await open('student'); for (const l of ['ru', 'kk', 'en']) { await p.click('#lng'); await p.waitForFunction(x => [...document.querySelectorAll('.demo-tag')].length && [...document.querySelectorAll('.demo-tag')].every(t => t.textContent === x), TAG[l]); assert.equal(await p.getAttribute('#demo-line', 'lang'), l); } await end(p); });
t('a typed address outside the demo: a page in the chosen language with a way back', async () => { const p = await open('student', 'ru'); await p.goto(O + '/me/'); assert.match(await p.innerText('h1'), /нет в демо/); await p.click('a[href="/app/general/"]'); await ready(p); await end(p); });

let bad = 0, i = 0; const t0 = Date.now();
await Promise.all([1, 2, 3, 4].map(async () => { while (i < tests.length) { const [n, f] = tests[i++]; try { await f(); console.log('ok   ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n     ' + String(e.message).slice(0, 600)); } } }));
const out = hits.filter(x => /^\/(api|\.netlify)\//.test(x)); if (out.length) { bad++; console.log('FAIL requests to the school server: ' + out.join()); }
await b.close(); srv.close(); console.log(`${tests.length} tests, ${bad} failed, ${Math.round((Date.now() - t0) / 1000)} s; requests to /api or sign-in: ${out.length}`); process.exit(bad ? 1 : 0);
