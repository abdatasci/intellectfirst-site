// IF App loader (scripts/app-boot.js), service worker and account loading on a bad connection.
// Run after node scripts/build.mjs: node tests/qa/app-start/boot.mjs   Made-up account, fake school, nothing is saved. Playwright as in run.mjs.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.bin': 'application/octet-stream' };
const at = Date.parse('2026-12-20T10:00:00Z');
/** A site of its own for every test: rules decide what each address does. */
async function site() {
  const S = { rules: [], log: [], put: [], signed: false, swap: {}, progress: { done: { 'ge-b1/u1/v': { score: 90, at } }, xp: 120, streak: 9, last: '2026-12-26' } };
  const srv = http.createServer(async (q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]); let body = ''; for await (const c of q) body += c; S.log.push(q.method + ' ' + u);
    const rule = S.rules.find(x => x[0].test(u)), what = rule && rule[1];
    if (what === 'hang') return; if (what === 'cut') return q.socket.destroy(); if (what === '502') { r.writeHead(502, { 'content-type': 'text/html' }); return r.end('<h1>Bad gateway</h1>'); }
    if (what === 'html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html><p>not here</p>'); } if (typeof what === 'number') await new Promise(o => setTimeout(o, what));
    const json = (o, s = 200) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)); };
    if (u.startsWith('/api/')) {
      if (!S.signed) return json({ error: 'signin' }, 401);
      if (u === '/api/school/me') return json({ user: { id: 'qa', email: 'qa@example.invalid' }, profile: { role: 'student', name: 'QA Learner', study: ['ge:B1'], level: 'B1', track: 'outside' }, classes: [], teachers: [], books: [], access: 'member' });
      if (u === '/api/school/app/progress') { if (q.method === 'PUT') { S.put.push(JSON.parse(body)); return json({ ok: true }); } return json({ progress: S.progress }); }
      return json({}, 404);
    }
    let f = path.join('dist', u); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); let b = fs.readFileSync(f); if (S.swap[u]) b = S.swap[u](b); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); } catch { const b = S.swap[u] && S.swap[u](null); r.writeHead(b ? 200 : 404, { 'content-type': b ? 'application/octet-stream' : 'text/html' }); r.end(b || 'not found'); }
  });
  await new Promise(o => srv.listen(0, o)); S.base = `http://localhost:${srv.address().port}`; S.close = () => { srv.closeAllConnections(); srv.close(); }; return S;
}
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function open(S, url, { lang, sw = 'block', init, local = {} } = {}) {
  const c = await browser.newContext({ viewport: { width: 800, height: 1280 }, isMobile: true, hasTouch: true, serviceWorkers: sw }), p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message));
  await c.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  await c.addInitScript(o => { if (window !== top || sessionStorage.qa) return; sessionStorage.qa = 1; for (const k in o) localStorage.setItem(k, o[k]); }, { ...(lang ? { 'if.lang': lang } : {}), ...local }); if (init) await c.addInitScript(init);
  p.goto(S.base + url, { waitUntil: 'commit' }).catch(() => {}); return p;
}
const drawn = (p, t = 30000) => p.waitForFunction(() => document.querySelector('.nav a') && document.querySelector('#view').firstElementChild, null, { timeout: t });
const ready = p => p.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 60000 });
const tests = []; const test = (n, f) => tests.push([n, f]);

test('a normal start: two packs, no other script or style of ours except tg.js', async S => {
  const p = await open(S, '/app/general/'); await ready(p); const own = S.log.filter(x => /\.(js|css|bin|txt)$/.test(x) && !/identity\.js/.test(x))   // identity.js: tg.js asks for it after "not signed in", as before
    .map(x => x.replace(/\.\w+\.bin/, '.bin')).sort();
  assert.deepEqual(own.slice(0, 3), ['GET /app/_v/core.bin', 'GET /app/_v/outline-general.bin', 'GET /tg.js']); assert.deepEqual(p.errors, []);
  await p.waitForSelector('.ifnav', { state: 'attached', timeout: 3000 }); assert.ok(await p.evaluate(() => speechSynthesis.__ifVoice), 'recorded voices');
});
test('a browser that cannot unpack gets the plain copies', async S => {
  const p = await open(S, '/app/kids/', { init: () => { delete window.DecompressionStream; } }); await ready(p); assert.ok(!S.log.some(x => /\.bin$/.test(x))); assert.ok(S.log.includes('GET /app/content/core.txt')); 
  await p.evaluate(() => { location.hash = '#/lesson/yl-movers/u1/v'; }); await p.waitForSelector('.learn-card, .player'); assert.deepEqual(p.errors, []);
});
for (const what of ['cut', '502', 'html']) test(`first download fails once (${what}): it is tried again by itself`, async S => {
  S.rules.push([/_v\/core/, what]); const p = await open(S, '/app/'); await p.waitForTimeout(900); S.rules = []; await ready(p); assert.deepEqual(p.errors, []);
});
test('packs that never arrive whole: the plain copy is used', async S => { S.rules.push([/_v\//, 'html']); const p = await open(S, '/app/'); await ready(p); assert.ok(S.log.includes('GET /app/content/core.txt')); });
for (const [lang, re, again] of [['en', /connection is too weak/, 'Try again'], ['ru', /слишком слабое соединение/, 'Попробовать ещё раз'], ['kk', /байланыс тым әлсіз/, 'Қайталап көру']])
  test(`no connection at the start: message and button in ${lang}, then it opens the same page`, async S => {
    S.rules.push([/_v\/|content\//, 'cut']); const p = await open(S, '/app/general/#/course/ge-b1', { lang }); await p.waitForSelector('#ifboot button:not([hidden])', { timeout: 20000 });
    assert.match(await p.innerText('#ifboot span'), re); assert.equal(await p.innerText('#ifboot button'), again); assert.ok((await p.locator('#ifboot button').boundingBox()).height >= 48);
    S.rules = []; await p.click('#ifboot button'); await ready(p); assert.equal(await p.evaluate(() => location.hash), '#/course/ge-b1'); assert.deepEqual(p.errors, []);
  });
test('a connection that opens and then says nothing: a button after 20 seconds, a clear message in under a minute, never an endless logo', async S => {
  S.rules.push([/_v\/|content\//, 'hang']); const t = Date.now(), p = await open(S, '/app/'); await p.waitForFunction(() => /slow/.test(document.querySelector('#ifboot span').textContent), null, { timeout: 12000 });
  await p.waitForSelector('#ifboot button:not([hidden])', { timeout: 24000 }); await p.waitForFunction(() => /too weak/.test(document.querySelector('#ifboot span').textContent), null, { timeout: 40000 }); console.log(`     message after ${Math.round((Date.now() - t) / 1000)} s`);
});
test('fonts and statistics that never answer do not hold the app', async S => {
  const p = await open(S, '/app/'); await p.context().unroute(/^https?:\/\/(?!localhost)/); await p.context().route(/^https?:\/\/(?!localhost)/, () => {}); await p.goto(S.base + '/app/?again=1', { waitUntil: 'commit' }); await ready(p);
});
test('the account does not answer: the app is open, says so, and gets the account later by itself', async S => {
  S.signed = true; S.rules.push([/api\/school\/me$/, '502']); const p = await open(S, '/app/general/', { lang: 'ru', local: { 'gotrue.user': '{}' } }); await drawn(p, 6000); await p.waitForSelector('#menote'); assert.match(await p.innerText('#menote'), /прогресс сохранён/);
  assert.equal(S.put.length, 0); S.rules = []; await p.click('#menote button'); await p.waitForSelector('.acct'); assert.equal(await p.locator('#menote').count(), 0); assert.equal(await p.innerText('#stX'), '120');
});
test('a visitor on a bad line gets no message about an account', async S => { S.rules.push([/api\/school\/me$/, '502']); const p = await open(S, '/app/'); await ready(p); assert.equal(await p.locator('#menote').count(), 0); });
test('saved progress is never written over before it has been read', async S => {
  S.signed = true; S.rules.push([/app\/progress$/, '502']); const p = await open(S, '/app/general/', { local: { 'gotrue.user': '{}' } }); await ready(p); await p.waitForTimeout(2500); assert.equal(S.put.length, 0, 'nothing sent'); assert.ok(!S.log.includes('PUT /api/school/app/progress'));
  S.rules = []; await p.evaluate(() => { location.reload(); }); await p.waitForTimeout(400); await ready(p); await p.waitForFunction(() => document.querySelector('#stX').textContent === '120'); await p.waitForTimeout(2200);
  assert.ok(S.put.length); assert.ok(S.put[0].done['ge-b1/u1/v']); assert.equal(S.put[0].xp, 120); assert.equal(S.put[0].streak, 9);
});
test('a lesson the learner has started is not drawn again when the account arrives late', async S => {
  S.signed = true; S.rules.push([/api\/school\/me$/, 5000]); const p = await open(S, '/app/general/'); await drawn(p); await p.evaluate(() => { location.hash = '#/lesson/ge-b1/u1/v'; }); await p.waitForFunction(() => document.body.classList.contains('in-lesson'));
  await p.touchscreen.tap(400, 700); await p.evaluate(() => { document.querySelector('#view').firstElementChild.dataset.mine = 1; }); await p.waitForTimeout(6500);
  assert.equal(await p.locator('#view [data-mine]').count(), 1, 'same lesson on screen'); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForSelector('.acct');
});
const worker = async p => { await p.evaluate(async () => { await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r)); }); };
const saved = p => p.evaluate(async () => (await (await caches.open('if-original-brand-v3')).keys()).map(k => new URL(k.url).pathname).filter(x => /_v\//.test(x)).sort());
test('service worker: a second visit asks for no pack again, and opens without internet', async S => {
  const p = await open(S, '/app/general/', { sw: 'allow' }); await ready(p); await worker(p); await p.reload(); await ready(p); await p.waitForFunction(async () => (await (await caches.open('if-original-brand-v3')).keys()).filter(k => /_v\/(core|outline-general)/.test(k.url)).length === 2);
  S.log.length = 0; await p.reload(); await ready(p); assert.ok(!S.log.some(x => /_v\/(core|outline)/.test(x)), 'from the saved copy'); assert.ok(S.log.includes('GET /app/general/'), 'the page itself is asked for');
  S.rules.push([/./, 'cut']); await p.reload(); await ready(p); assert.ok(await p.locator('.nav a').count());
});
test('service worker: a new version is used at once, the old one is removed, and it is the reserve without internet', async S => {
  const p = await open(S, '/app/general/', { sw: 'allow' }); await ready(p); await worker(p); await p.reload(); await ready(p); await p.waitForTimeout(500);
  const old = (await saved(p)).find(x => /core/.test(x)), neu = old.replace(/core\.\w+/, 'core.0123456789'); S.swap['/app/general/'] = b => Buffer.from(b.toString().replace(old.slice(8, -4), neu.slice(8, -4)));
  S.rules.push([/core\.0123456789/, 'cut']); await p.reload(); await ready(p);   // new page, but its pack cannot be reached: the older one opens
  S.rules = []; S.swap[neu] = () => fs.readFileSync('dist' + old); S.log.length = 0; await p.reload(); await ready(p); assert.ok(S.log.includes('GET ' + neu)); await p.waitForTimeout(500); assert.deepEqual((await saved(p)).filter(x => /core/.test(x)), [neu]);
});
test('service worker: a slow page opens from its saved copy; an error page is not saved', async S => {
  const p = await open(S, '/app/general/', { sw: 'allow' }); await ready(p); await worker(p); await p.reload(); await ready(p); await p.waitForTimeout(400);
  S.rules = [[/^\/app\/general\/$/, '502']]; await p.reload(); await ready(p); S.rules = [[/^\/app\/general\/$/, 'hang']]; const t = Date.now(); await p.reload({ waitUntil: 'commit' }); await ready(p); const s = (Date.now() - t) / 1000; assert.ok(s > 5 && s < 12, 'seconds: ' + s);
});
test('service worker: sign-in and school data are never kept', async S => {
  S.signed = true; const p = await open(S, '/app/general/', { sw: 'allow' }); await ready(p); await worker(p); await p.reload(); await ready(p); await p.waitForTimeout(300);
  assert.deepEqual(await p.evaluate(async () => (await (await caches.open('if-original-brand-v3')).keys()).map(k => k.url).filter(u => /\/api\/|\.netlify/.test(u))), []);
});
test('service worker: /me/ tries again, and a saved copy of it says that it is one', async S => {
  const P = /^\/me\/$/, asked = () => S.log.filter(x => x === 'GET /me/').length, fresh = b => Buffer.from(b.toString().replace('<title>', '<title>New ')), note = p => p.locator('#swOld');
  S.signed = true; const p = await open(S, '/me/', { sw: 'allow' }); await p.waitForTimeout(2000); /* if-lock.js opens the page once more after sign-in */ await worker(p); await p.reload(); await p.waitForTimeout(500); assert.equal(await note(p).count(), 0, 'a normal visit shows no line');
  S.swap['/me/'] = fresh;   // a new version is on the site
  for (const how of ['502', 'cut']) { S.rules = [[P, how]]; S.log.length = 0; await p.reload(); await note(p).waitFor(); assert.ok(how === '502' ? asked() === 2 : asked() >= 2, how + ': asked again, ' + asked());   /* the browser itself repeats a cut request */ assert.equal((await p.title()).startsWith('New'), false); }
  await p.setViewportSize({ width: 320, height: 640 }); const box = await note(p).boundingBox(), btn = await note(p).locator('button').first().boundingBox(); assert.ok(box.x >= 0 && box.x + box.width <= 320 && btn.height >= 44, 'fits a small phone');
  assert.ok(!await p.evaluate(async () => (await (await caches.match('/me/')).text()).includes('swOld')), 'the line itself is never saved');
  await note(p).getByLabel('Close this message').click(); assert.equal(await note(p).count(), 0, 'it can be closed'); await p.reload(); await note(p).waitFor();
  S.rules = []; await Promise.all([p.waitForEvent('load'), note(p).locator('button').first().click()]); assert.ok((await p.title()).startsWith('New'), 'its button brings the new page'); assert.equal(await note(p).count(), 0);
  S.swap['/me/'] = b => Buffer.from(fresh(b).toString().replace('New ', 'Newer ')); S.rules = [[P, '502']]; S.log.length = 0; const once = setInterval(() => { if (asked()) { S.rules = []; clearInterval(once); } }, 20);
  await p.reload(); assert.ok((await p.title()).startsWith('Newer'), 'one short failure: the second try brings the new page'); assert.equal(await note(p).count(), 0); assert.deepEqual(p.errors, []);
});
let bad = 0, next = 0; const only = process.argv[2], list = tests.filter(t => !only || t[0].includes(only)), t0 = Date.now();
await Promise.all([1, 2, 3, 4].map(async () => { while (next < list.length) { const [n, f] = list[next++], S = await site(); try { await f(S); console.log('ok   ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n     ' + String(e.message).slice(0, 500)); } S.close(); } }));
await browser.close(); console.log(`${list.length - bad} of ${list.length} passed in ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(bad ? 1 : 0);
