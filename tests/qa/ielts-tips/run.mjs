// IF IELTS EDGE tips page and the links to it (25 Dec 2026). Every /api call is answered here; nothing reaches the site.
// Run: node scripts/build.mjs && node tests/qa/ielts-tips/run.mjs [--base=https://deploy-preview-N--…netlify.app] [--shots=/tmp/x]
//   PLAYWRIGHT=<module exporting chromium> if 'playwright' is not importable from here.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const SHOTS = arg('shots'); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
let B = arg('base'), srv; const ROOT = path.resolve('dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.pdf': 'application/pdf' };
if (!B) {
  srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); } catch { r.writeHead(404); r.end(); } });
  await new Promise(ok => srv.listen(0, ok)); B = `http://localhost:${srv.address().port}`;
}
let bad = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const data = JSON.parse(fs.readFileSync('a/ielts/tips/tips.json', 'utf8')), T = data.tips, COUNT = { listening: 9, reading: 9, writing: 11, speaking: 7 };
ok(T.length === 36 && new Set(T.map(t => t.id)).size === 36, '36 tips with their own IDs');
ok(T.every(t => Object.keys(t).every(k => ['id', 'skill', 'topic', 'title', 'move', 'why', 'trap', 'seconds', 'task', 'answer', 'sources', 'inClass'].includes(k))), 'public JSON has student fields only (no teacher notes)');
const br = await chromium.launch({ executablePath: process.env.CHROME || undefined, proxy: arg('base') && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
await Promise.all([['desktop', 1280, 850], ['mobile', 375, 740]].map(async ([name, w, h]) => {
  const c = await br.newContext({ viewport: { width: w, height: h }, isMobile: name === 'mobile', hasTouch: name === 'mobile', ignoreHTTPSErrors: !!arg('base') });
  const pg = await c.newPage(), err = []; pg.on('pageerror', e => err.push(String(e)));
  pg.on('requestfailed', r => { if (r.url().startsWith(B) && !/ERR_ABORTED/.test(r.failure().errorText)) console.log('note ' + name + ': request failed ' + r.url().slice(B.length) + ' ' + r.failure().errorText); });
  await pg.route(u => !u.href.startsWith(B) && !/^data:/.test(u.href), r => r.abort());
  await pg.route(B + '/api/**', r => r.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"auth"}' }));
  const P = B + '/a/ielts/tips/', vis = () => pg.locator('.tip:visible').count(), say = m => `${name}: ${m}`;
  await pg.goto(P);
  ok(await vis() === 36, say('all 36 cards show'));
  ok(await pg.locator('details[open]').count() === 0 && await pg.locator('details > p:visible').count() === 0, say('every answer is closed'));
  ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), say('no sideways scrolling'));
  if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${name}-top.png` });
  for (const [k, v] of Object.entries(COUNT)) { await pg.click(`[data-f=${k}]`); ok(await vis() === v && pg.url().endsWith('?skill=' + k), say(`${k} filter shows ${v}`)); }
  await pg.fill('#q', 'overview'); const sp = await vis(); await pg.click('[data-f=all]'); const all = await vis();
  ok(sp < all && all > 0 && all < 36, say(`search works with filters (${sp} in Speaking, ${all} in All)`));
  await pg.fill('#q', "DON'T"); ok(await vis() > 0, say('search ignores capitals and apostrophe style'));
  await pg.fill('#q', 'zzzz'); ok(await vis() === 0 && /No tips match/.test(await pg.textContent('#count')), say('a search with no result says so'));
  await pg.fill('#q', ''); await pg.click('#R-03 summary'); ok(await pg.locator('#R-03 details > p').isVisible() && await pg.locator('details[open]').count() === 1, say('one tap opens one answer'));
  const inView = id => pg.evaluate(i => { const r = document.getElementById(i).getBoundingClientRect(), t = document.querySelector('.tools').getBoundingClientRect(); return r.top >= t.bottom - 2 && r.top < innerHeight; }, id);
  await pg.goto('about:blank'); await pg.goto(P + '#W-07'); await pg.waitForTimeout(400); ok(await inView('W-07') && await pg.locator('#W-07.target').count() === 1, say('link #W-07 opens that card, not hidden by the search bar'));
  if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${name}-W07.png` });
  await pg.goto('about:blank'); await pg.goto(P + '?skill=reading#s-02'); await pg.waitForTimeout(400); ok(await vis() === 36 && await inView('S-02'), say('a link to a card outside the filter still shows it'));
  await pg.goto('about:blank'); await pg.goto(P + '?skill=writing'); ok(await vis() === 11, say('?skill=writing opens filtered'));
  const pdf = pg.locator('a.pdf');
  if (await pdf.count()) { const r = await c.request.get(new URL(await pdf.getAttribute('href'), P).href); ok(r.status() === 200 && (await r.body()).subarray(0, 4).toString() === '%PDF', say('PDF downloads')); } else console.log('note ' + say('no PDF button yet'));
  const link = 'a[href="/a/ielts/tips/"]';
  for (const [r, want] of [['#/', 1], ['#/practice', 1], ['#/resources', 1], ['#/tests', 0], ['#/exam', 0], ['#/lmock/lt1', 0], ['#/rmock/rt1', 0], ['#/mock', 0], ['#/mock/run', 0], ['#/speak/hometown/full', 0], ['#/listening', 0], ['#/writing', 0], ['#/vocab', 0], ['#/progress', 0]]) {
    await pg.goto('about:blank'); await pg.goto(B + '/a/ielts/' + r); await pg.waitForFunction(() => document.querySelector('#view').textContent.trim().length > 40); await pg.waitForTimeout(500);
    ok(await pg.locator(link).count() === want, say(`IELTS Centre ${r}: ${want ? 'one tips card' : 'no tips'}`));
    if (SHOTS && want) await pg.screenshot({ path: `${SHOTS}/${name}-centre-${r.slice(2) || 'home'}.png`, fullPage: true });
  }
  await pg.goto(B + '/a/ielts/#/practice'); await pg.click(link); await pg.waitForURL(P); ok(await vis() === 36, say('the card opens the tips page'));
  await pg.goto(B + '/app/ielts/'); await pg.waitForSelector(link, { timeout: 15000 }).catch(() => {}); ok(await pg.locator(link).count() === 1, say('IF IELTS self-study home has the tips card'));
  if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${name}-selfstudy.png`, fullPage: true });
  ok(!err.length, say('no page errors ' + err.slice(0, 2).join(' | '))); await c.close();
}));
await br.close(); if (srv) srv.close();
console.log(`${n - bad}/${n} checks passed`); process.exit(bad ? 1 : 0);
