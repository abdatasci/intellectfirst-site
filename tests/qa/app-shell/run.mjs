// IF App shell: loading screen, app switcher, languages, deep links, Back and refresh, in every app, on a computer and at
// 393 px. Real pages from dist/, every /api/* call answered by a fake school with made-up accounts; nothing is saved.
// Run: node scripts/build.mjs && node tests/qa/app-shell/run.mjs [--shots=/tmp/shots]
// Another address (for example a Deploy Preview), signed out only: BASE=https://… node tests/qa/app-shell/run.mjs
// Needs Playwright (PLAYWRIGHT=/path/to/playwright/index.mjs). Phone checks are simulated in Chromium, not a real phone.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const ROOT = path.resolve('dist'), SHOTS = (process.argv.find(a => a.startsWith('--shots=')) || '').slice(8), LIVE = process.env.BASE || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); } catch { r.writeHead(404); r.end('not found'); } });
await new Promise(ok => srv.listen(0, ok)); const BASE = LIVE || `http://localhost:${srv.address().port}`;

const P = (o) => ({ role: 'student', name: 'QA Learner', phone: '', since: '2026-12-20', study: [], level: 'B1', track: 'outside', placementPending: false, ...o });
const WHO = {
  adult:   { profile: P({ study: ['ge:B1'] }) },
  exams:   { profile: P({ study: ['ielts'] }) },
  work:    { profile: P({ study: ['be:B1'] }) },
  two:     { profile: P({ study: ['ge:B1', 'ielts'] }) },
  child:   { profile: P({ study: ['yl:movers'] }) },
  parent:  { profile: P({ role: 'guest', track: 'parent', child: 'QA Child', study: ['yl:starters'] }) },
  trial:   { profile: P({ role: 'guest', study: ['ge:B1'], trialUntil: new Date(Date.now() + 3 * 864e5).toISOString() }) },
  active:  { profile: P({ study: ['ge:B1'] }), access: 'member', activity: { need: 90, month: '2026-12', from: '2027-01', score: 72, att: { done: 3, of: 4 }, hw: { of: 2, pct: 50 }, app: { days: 2, of: 4 } } },
  staff:   { profile: P({ role: 'admin', study: [] }), access: 'staff' },
};
const APPS = { '/app/': 'IF App', '/app/general/': 'IF English', '/app/kids/': 'IF Kids', '/app/ielts/': 'IF Exams', '/app/business/': 'IF Business English', '/app/lingo/': 'IF Lingo' };
const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), ...(LIVE && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}) });
const writes = [];
async function open(who, url, { w = 393, h = 852, lang, wait = 0, hang = false, ready = '#view h1' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 }), pg = await ctx.newPage(); pg.errors = [];
  pg.on('pageerror', e => pg.errors.push(e.message)); pg.on('crash', () => pg.errors.push('page crashed'));
  if (LIVE) await pg.route(/^https:\/\/app\.netlify\.com\//, r => r.abort());
  if (!LIVE) await pg.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  if (!LIVE) await pg.route(u => /^\/(api|\.netlify)\//.test(u.pathname), async r => {
    const p = new URL(r.request().url()).pathname, A = WHO[who], json = (b, status = 200) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(b) }).catch(() => {});
    if (hang) return; if (wait && p === '/api/school/me') await new Promise(o => setTimeout(o, wait));
    if (r.request().method() !== 'GET') writes.push(r.request().method() + ' ' + p);
    if (!A) return json({ error: 'signin' }, 401);
    if (p === '/api/school/me') return json({ user: { id: 'qa-' + who, email: who + '@example.invalid' }, classes: [], teachers: [], books: [], ...A });
    return json({}, 404);
  });
  // LIVE: the preview's own server answers (signed out). Netlify's review toolbar covers the bottom of the screen: hidden.
  await pg.addInitScript(([l]) => {
    if (window !== top) return;   // not in frames (Netlify's toolbar is one)
    if (l && !sessionStorage.qaLang) { sessionStorage.qaLang = 1; localStorage.setItem('if.lang', l); }
    window.__seen = []; let last = '';
    const look = () => { const b = document.body, s = !b ? '' : document.getElementById('ifboot') ? 'loading' : document.querySelector('.side') ? 'menu:' + [...document.querySelectorAll('.side a')].map(a => a.dataset.k || 'x').join() : b.children.length ? 'empty' : ''; if (s && s !== last) window.__seen.push(last = s); requestAnimationFrame(look); }; requestAnimationFrame(look);
    if (location.host.includes('deploy-preview')) document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '[data-netlify-deploy-id]{display:none!important}'; document.head.append(s); });
  }, [lang]);
  await pg.goto(BASE + url, { waitUntil: 'domcontentloaded' }); if (ready) await pg.waitForSelector(ready, { timeout: 30000 }); return pg;
}
const shot = (pg, n, full = false) => SHOTS ? pg.screenshot({ path: `${SHOTS}/${n}.jpg`, type: 'jpeg', quality: 70, fullPage: full }) : null;
const nav = pg => pg.$$eval('.side.nav>a', a => a.map(x => x.textContent));
const fits = async pg => assert.ok(await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'no sideways scroll');
const switchTo = async (pg, app) => { await pg.click('#appsw'); await pg.waitForSelector('#appsw-m:not([hidden])'); await pg.click(`#appsw-m [data-app="${app}"]`); };
const done = async pg => { assert.deepEqual(pg.errors, []); await pg.context().close(); };

const tests = [];
const test = (name, fn, live = false) => { if (!LIVE || live) tests.push([name, fn]); };
const NEW = 'menu:home,practice,games,progress,account';

for (const [who, url] of [['child', '/app/kids/'], ['parent', '/app/kids/'], ['adult', '/app/general/'], [null, '/app/kids/']]) for (const w of [320, 360, 393, 430])
  test(`${who || 'visitor'} ${url} at ${w}px: the level badge ("Movers", "Ages 6–10", "B1") holds its word and does not touch the title`, async () => {
    const pg = await open(who, url, { w }); let n = 0;
    for (const h of ['#/progress', '#/courses', '#/']) {
      await pg.evaluate(x => { location.hash = x; }, h); await pg.waitForTimeout(80);
      const bad = await pg.$$eval('.focus-book', l => l.filter(b => b.offsetWidth).map(b => { const r = document.createRange(); r.selectNodeContents(b); const t = r.getBoundingClientRect(), k = b.getBoundingClientRect(), n = b.nextElementSibling.getBoundingClientRect(); return [b.textContent, t.left >= k.left && t.right <= k.right + .5 && k.right <= n.left]; }));
      n += bad.length; assert.deepEqual(bad.filter(x => !x[1]), [], h); await fits(pg);
    }
    assert.ok(n > 0, 'badges seen'); await done(pg);
  });

for (const [url, name] of Object.entries(APPS)) for (const w of [1440, 393]) {
  test(`${name} at ${w}px: loading screen, then the final menu, never the old one; switcher works`, async () => {
    const pg = await open(null, url, { w, h: w < 500 ? 852 : 900, wait: 300 });
    const seen = await pg.evaluate(() => window.__seen); assert.ok(!seen.includes('empty'), 'no empty screen: ' + seen);
    assert.equal(seen.filter(s => s.startsWith('menu')).length, 1, 'one menu only: ' + seen);
    if (url !== '/app/lingo/') assert.equal(seen.at(-1), NEW);
    await fits(pg); const b = await pg.locator('#appsw').boundingBox(); assert.ok(b.height >= 44 && b.x >= 0 && b.x + b.width <= w, 'switcher on screen');
    assert.match(await pg.locator('#appsw').innerText(), /Other IF Apps/);
    await pg.click('#appsw'); assert.equal(await pg.getAttribute('#appsw', 'aria-expanded'), 'true');
    const box = await pg.locator('#appsw-m').boundingBox(); assert.ok(box.x >= 0 && box.x + box.width <= w && box.y + box.height <= 900, 'list on screen');
    assert.deepEqual(await pg.$$eval('#appsw-m a', a => a.map(x => x.dataset.app)), ['ge', 'kids', 'ielts', 'be', 'lang', 'app']);
    assert.equal(await pg.locator('#appsw-m a[aria-current] strong').innerText(), url === '/app/' ? 'IF App home' : name);
    await shot(pg, `switch-${url.split('/')[2] || 'app'}-${w}`);
    await pg.keyboard.press('Escape'); assert.equal(await pg.locator('#appsw-m').isVisible(), false); assert.equal(await pg.evaluate(() => document.activeElement.id), 'appsw');
    await pg.click('#appsw'); await pg.mouse.click(w - 5, 840); assert.equal(await pg.locator('#appsw-m').isVisible(), false, 'a click outside closes it');
    await done(pg);
  }, true);
}
test('phone tour: hub card, then switcher through every app, then browser Back all the way', async () => {
  const pg = await open(null, '/app/'); const at = p => pg.waitForFunction(p => location.pathname === p && document.querySelector('#view h1') && !document.getElementById('ifboot'), p);
  await pg.click('.focus-product[data-product="ge"]'); await at('/app/general/');
  const way = [['kids', '/app/kids/'], ['ielts', '/app/ielts/'], ['be', '/app/business/'], ['lang', '/app/lingo/'], ['app', '/app/'], ['ge', '/app/general/']];
  for (const [k, p] of way) { await switchTo(pg, k); await at(p); }
  for (const p of ['/app/', '/app/lingo/', '/app/business/', '/app/ielts/', '/app/kids/', '/app/general/', '/app/']) { await pg.goBack(); await at(p); assert.equal(await pg.locator('#appsw-m').isVisible(), false); }
  await done(pg);
}, true);
for (const card of ['ge', 'kids', 'ielts']) for (const w of [1440, 393]) test(`hub card ${card} opens its app at ${w}px`, async () => {
  const pg = await open(null, '/app/', { w }); await pg.click(`.focus-product[data-product="${card}"]`);
  await pg.waitForFunction(p => location.pathname === p && document.querySelector('.focus-heading h1'), { ge: '/app/general/', kids: '/app/kids/', ielts: '/app/ielts/' }[card]);
  assert.ok((await pg.locator('#view').innerText()).length > 80); await done(pg);
}, true);
test('Practice, Progress, courses: tap, refresh on the route, Back', async () => {
  const pg = await open('adult', '/app/general/'); assert.deepEqual(await nav(pg), ['Learn', 'Practice', 'Games', 'Progress', 'Account']);
  const h1 = t => pg.waitForFunction(t => document.querySelector('#view h1')?.textContent === t, t);
  await pg.click('.nav [data-k="practice"]'); await h1('Practise and play'); await pg.reload(); await h1('Practise and play'); assert.equal(await pg.getAttribute('.nav [data-k="practice"]', 'aria-current'), 'page');
  await pg.click('.nav [data-k="progress"]'); await h1('My progress'); await pg.reload(); await h1('My progress');
  await pg.goBack(); await h1('Practise and play'); await pg.goBack(); await h1('Hello, QA!');
  assert.equal(await pg.getAttribute('.nav [data-k="account"]', 'href'), '/me/#/'); await done(pg);
});
for (const [url, want] of [['/app/general/#/course/ge-b1', /Intermediate/], ['/app/kids/#/course/yl-movers', /Movers/], ['/app/ielts/#/course/ielts', /IELTS/], ['/app/business/#/course/be-b1', /Business/], ['/app/general/#/practice', /Practise and play/], ['/app/ielts/#/progress', /My progress/], ['/app/#/courses', /My courses/], ['/app/general/#/vocab', /./]])
  test('direct link and refresh: ' + url, async () => { const pg = await open('active', url, { ready: '#view :is(h1,h2)' }); assert.match(await pg.locator('#view').innerText(), want); await pg.reload(); await pg.waitForSelector('#view :is(h1,h2)'); assert.match(await pg.locator('#view').innerText(), want); assert.equal(new URL(pg.url()).hash, url.slice(url.indexOf('#'))); await done(pg); });
test('direct link to a lesson opens the lesson', async () => { const pg = await open('active', '/app/general/', {}); const href = await pg.getAttribute('.focus-main', 'href'); await done(pg); const p2 = await open('active', '/app/general/' + href, { ready: '.player,.learn-card' }); await done(p2); });
/* director, 28 Dec 2026: a student sees the app of their own course; the rest waits under "Other IF Apps" */
for (const [who, own, name] of [['adult', ['ge'], 'IF English'], ['work', ['be'], 'IF Business English'], ['exams', ['ielts'], 'IF Exams'], ['two', ['ge', 'ielts'], 'IF English'], ['child', ['kids'], 'IF Kids'], ['parent', ['kids'], 'IF Kids']]) for (const w of [1440, 393])
  test(`${who} at ${w}px: the home shows only ${own.join(' and ')}, everything else is one tap away`, async () => {
    const pg = await open(who, '/app/', { w }), kid = own[0] === 'kids'; assert.match(await pg.locator('.focus-heading').innerText(), new RegExp(name, 'i'));
    assert.deepEqual(await pg.$$eval('.focus-product', a => a.map(x => x.dataset.product)), own.slice(1)); assert.equal(await pg.locator('#view a[href="/app/lingo/"]').count(), 0);
    assert.match(await pg.locator('#appsw').innerText(), kid ? /My IF apps/ : /Other IF Apps/); await shot(pg, `own-${who}-${w}`, true); await pg.click('#appsw');
    assert.deepEqual(await pg.$$eval('#appsw-m > *', a => a.map(x => x.dataset.app || x.textContent)), kid ? ['kids', 'app'] : ['For your course', ...own, 'app', 'Other IF Apps', ...['ge', 'kids', 'ielts', 'be', 'lang'].filter(k => !own.includes(k))]);
    await fits(pg); await shot(pg, `own-${who}-${w}-open`); await done(pg);
  });
test('young learner and parent: only their own apps, no Business, Lingo or IELTS', async () => {
  for (const who of ['child', 'parent']) { const pg = await open(who, '/app/kids/'); await pg.click('#appsw'); assert.deepEqual(await pg.$$eval('#appsw-m a', a => a.map(x => x.dataset.app)), ['kids', 'app']);
    assert.equal(await pg.locator('.focus-ielts').count(), 0); await pg.click('.nav [data-k="practice"]'); await pg.waitForSelector('.game-section', { state: 'attached' }); assert.equal(await pg.locator('#view a[href^="/a/ielts"]').count(), 0); await shot(pg, 'kids-' + who); await done(pg); }
});
test('student and parent screens have no staff, manager, director or investor links or teaching controls', async () => {
  for (const who of ['adult', 'exams', 'child', 'parent']) for (const u of ['/app/', '/app/general/', '/app/kids/', '/app/ielts/']) {
    const pg = await open(who, u); const bad = await pg.$$eval('a[href]', a => a.map(x => x.getAttribute('href')).filter(h => /\/(bi|investor|report)\b|#\/(teacher|admin|hq|staff|finance|manager)|ifadmin|-key\b/.test(h))); assert.deepEqual(bad, []);
    assert.equal(await pg.locator('#tm').count(), 0); await done(pg); }
});
test('staff keep their original menu', async () => { const pg = await open('staff', '/app/general/', { w: 1440, h: 900 }); assert.deepEqual(await nav(pg), ['Home', 'Courses', 'Vocabulary', 'Grammar', 'Tests', 'Other IF Apps']); assert.equal(await pg.locator('body.focused-learner').count(), 0); await done(pg); });
test('IF Exams home: four IELTS skills and the exam centre, and each link opens that page', async () => {
  const pg = await open('exams', '/app/ielts/'); assert.deepEqual(await pg.$$eval('.focus-ielts>div a', a => a.map(x => x.getAttribute('href'))), ['listening', 'reading', 'writing', 'speaking'].map(k => '/a/ielts/#/' + k));
  assert.equal(await pg.locator('.focus-ielts a[href="/a/ielts/"]').isVisible(), true); await fits(pg); await shot(pg, 'exams-home', true);
  for (const k of ['Listening', 'Reading', 'Writing', 'Speaking']) { await pg.click(`.focus-ielts a:has-text("${k}")`); await pg.waitForFunction(() => /^\/a\/ielts\//.test(location.pathname) && (document.body?.innerText || '').length > 120, null, { timeout: 15000 }); await pg.waitForTimeout(400); assert.match(await pg.evaluate(() => document.body.innerText), new RegExp(k, 'i')); await pg.goBack(); await pg.waitForSelector('.focus-ielts'); }
  await pg.context().close();
});
// names of courses, exams, apps and games stay in English; any other run of three or more English words is untranslated
const english = pg => pg.evaluate(() => { const out = []; const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (walk.nextNode()) { const n = walk.currentNode, e = n.parentElement; if (!e || /SCRIPT|STYLE|NOSCRIPT/.test(e.tagName) || e.closest('h3,h3+p:has(+.game-desc),.focus-hero,.focus-course,.appsw-a strong,.focus-product strong,.game-classic,.brand,.focus-heading>p')) continue; if (!/[А-Яа-яӘәҒғҚқҢңӨөҰұҮүҺһІі]/.test(n.data) && /[A-Za-z]{2,}(\s+[A-Za-z]{2,}){2,}/.test(n.data)) out.push(n.data.trim()); } return out.filter(s => !/^(IF Business English|IELTS Exam Centre)/.test(s)); });
for (const lang of ['ru', 'kk']) for (const [who, url] of [[null, '/app/'], [null, '/app/general/'], [null, '/app/kids/'], [null, '/app/ielts/'], [null, '/app/business/'], ['adult', '/app/general/#/practice'], ['exams', '/app/ielts/'], ['exams', '/app/ielts/#/practice'], ['exams', '/app/ielts/#/progress'], ['child', '/app/kids/#/practice'], ['trial', '/app/general/'], ['active', '/app/general/'], [null, '/app/#/onboard'], [null, '/app/general/#/play/word-tiles']])
  test(`${lang.toUpperCase()} ${who || 'visitor'} ${url}: shell text is translated and fits`, async () => {
    const pg = await open(who, url, { lang, ready: '#view :is(h1,h2)' }); await pg.evaluate(() => document.querySelectorAll('#view details').forEach(d => d.open = true)); assert.deepEqual(await english(pg), []); await fits(pg);
    assert.equal(await pg.evaluate(() => document.documentElement.lang), lang); await pg.click('#appsw'); assert.deepEqual(await english(pg), []);
    const b = await pg.locator('#appsw').boundingBox(), q = await pg.locator('#q').boundingBox(); if (q) assert.ok(b.x + b.width <= q.x && q.width >= 120, 'switcher and search share a row'); await shot(pg, `${lang}-${who || 'visitor'}-${url.replace(/\W+/g, '_')}`); await done(pg);
  }, !who);
test('language button: EN, RU, KK, EN; Back/Home labels follow; choice survives a refresh and another app', async () => {
  const pg = await open(null, '/app/general/'); const lab = () => pg.getAttribute('.ifnav .back', 'aria-label'), one = '.nav [data-k="home"]';
  await pg.waitForSelector('.ifnav', { state: 'attached' });
  for (const [l, back] of [['Учёба', 'Назад'], ['Оқу', 'Артқа'], ['Learn', 'Back'], ['Учёба', 'Назад']]) { await pg.click('#lng'); assert.equal(await pg.textContent(one), l); assert.equal(await lab(), back); }
  await pg.reload(); await pg.waitForSelector('#view h1'); assert.equal(await pg.textContent(one), 'Учёба'); await switchTo(pg, 'ielts'); await pg.waitForFunction(() => location.pathname === '/app/ielts/' && document.querySelector('#view h1')); assert.equal(await pg.textContent(one), 'Учёба'); await done(pg);
}, true);
test('phone: controls are at least 44px and the bottom menu is not covered', async () => {
  const pg = await open('adult', '/app/general/'); await pg.waitForSelector('.ifnav', { state: 'attached' }); await pg.waitForTimeout(300);
  const small = await pg.$$eval('.top :is(button,.acct,.btn), .side a, .focus-main, #view summary, .focus-actions a', e => e.filter(x => { const r = x.getBoundingClientRect(); return r.height && (r.height < 44 || r.width < 44); }).map(x => x.id || x.textContent.slice(0, 30))); assert.deepEqual(small, []);
  const [a, b] = await pg.evaluate(() => ['.ifnav', '.side'].map(s => document.querySelector(s).getBoundingClientRect()).map(r => [r.top, r.bottom])); assert.ok(a[1] <= b[0] + 1, 'Back/Home above the menu'); await shot(pg, 'home-adult'); await done(pg);
});
test('server never answers: the loading screen gives way to the app after 4 seconds; no crash', async () => {
  const pg = await open(null, '/app/general/#/practice', { hang: true, ready: '#ifboot' }); await pg.evaluate(() => { location.hash = '#/progress'; }); await pg.waitForTimeout(1500); assert.equal(await pg.locator('#ifboot').count(), 1, 'no old menu before that');
  await pg.waitForSelector('.nav a', { timeout: 8000, state: 'attached' }); assert.equal(await pg.locator('#ifboot').count(), 0); await shot(pg, 'slow'); await done(pg);
});
test('the list stays open when the page finishes loading late', async () => {
  const pg = await open(null, '/app/general/'); await pg.click('#appsw'); await pg.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: false }))); assert.equal(await pg.locator('#appsw-m').isVisible(), true);
  await pg.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))); assert.equal(await pg.locator('#appsw-m').isVisible(), false); await done(pg); });
test('embedded lesson view still opens', async () => { const pg = await open('active', '/app/general/?embed=1#/course/ge-b1', { ready: '#view :is(h1,h2)' }); assert.equal(await pg.locator('.top').isVisible(), false); await done(pg); });

const log = []; let i = 0;
await Promise.all([0, 1, 2, 3].map(async () => { while (i < tests.length) { const [n, f] = tests[i++]; try { await f(); log.push(['PASS', n]); } catch (e) { log.push(['FAIL', n + '\n        ' + String(e.message || e).split('\n').slice(0, 14).join('\n        ')]); } } }));
await browser.close(); srv.close();
for (const [s, n] of log.sort()) console.log(s, n);
const bad = log.filter(x => x[0] === 'FAIL').length; console.log(`\n${log.length - bad} passed, ${bad} failed. Writes answered by the fake school: ${writes.length}.`); process.exit(bad ? 1 : 0);
