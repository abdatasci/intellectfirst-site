// My progress (practice points and streak) in the real app, and the wallet's test page on the real server code. Made-up people only.
//   node scripts/build.mjs && PLAYWRIGHT=<playwright/index.mjs> CHROME=<chromium> OUT=/tmp/shots node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/pages.test.mjs
import http from 'node:http'; import { readFileSync, statSync, mkdirSync } from 'node:fs'; import { join, extname } from 'node:path';
import api from '../../../netlify/functions/rewards-api.mjs'; import * as L from '../../../netlify/lib/rewards/ledger.mjs';
import { open, close, PHONE } from '../vocab/harness.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright'), OUT = process.env.OUT || '/tmp/rewards'; mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const day = n => new Date(Date.now() + 5 * 3600e3 - n * 864e5).toISOString().slice(0, 10), WIDE = { width: 1280, height: 900 };
const fits = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.pp *:not(.pp-sr)')].every(x => x.getBoundingClientRect().right <= document.querySelector('.pp').getBoundingClientRect().right + .5));

/* ---- 1. My progress ---- */
const S = o => ({ goal: '', level: 'A2', xp: 0, streak: 0, last: '', today: { d: '', xp: 0 }, done: {}, words: {}, v: 1, ...o });
for (const [name, path, st, size, want, opt = {}] of [
  ['progress-kids-phone', '/app/kids/', S({ xp: 1240, streak: 4, last: day(0), today: { d: day(0), xp: 22 } }), PHONE, /1,240[\s\S]*4 days in a row[\s\S]*You practised today/, { study: ['yl:movers'], coins: 320 }],
  ['progress-kids-wide', '/app/kids/', S({ xp: 1240, streak: 4, last: day(0), today: { d: day(0), xp: 36 } }), WIDE, /Today’s goal is done/, { study: ['yl:movers'] }],
  ['progress-yesterday', '/app/general/', S({ xp: 95, streak: 2, last: day(1), today: { d: day(1), xp: 14 } }), PHONE, /2 days in a row[\s\S]*One short lesson today/],
  ['progress-missed', '/app/general/', S({ xp: 640, streak: 9, last: day(3), today: { d: day(3), xp: 14 } }), PHONE, /Your streak[\s\S]*Start a new streak today. Your points are safe/],
  ['progress-new', '/app/general/', S({}), PHONE, /Finish one lesson/],
  ['progress-kk', '/app/general/', S({ xp: 95, streak: 2, last: day(0), today: { d: day(0), xp: 14 } }), { width: 320, height: 700 }, /Бұл ақша емес/, { lang: 'kk' }],
  ['progress-ru', '/app/general/', S({ xp: 95, streak: 1, last: day(0), today: { d: day(0), xp: 14 } }), PHONE, /Это не деньги/, { lang: 'ru' }]
]) {
  const store = { 'ifx.v1': JSON.stringify(st) }; if (opt.coins) store['B1|ifp:p:IF English · B1'] = JSON.stringify({ coins: opt.coins, total: opt.coins }); if (opt.lang) { store['ifx.lang'] = opt.lang; store['if.lang'] = opt.lang; }
  const o = await open({ size, study: opt.study || ['ge:A2'], store }), p = o.p; await p.goto(new URL(path + '#/progress', (await import('../vocab/harness.mjs')).BASE).href); try { await p.waitForSelector('.pp'); } catch { ok(false, name + ': no panel: ' + (await p.innerText('body')).slice(0, 200)); await o.close(); continue; }
  await p.waitForTimeout(500); const t = await p.innerText('.pp'); ok(want.test(t), name + ': ' + t.replace(/\n/g, ' | ')); ok(!/₸|tenge|discount|tuition|wallet|скидк|тенге/i.test(t), name + ': no money or discount words'); ok(await fits(p) && !o.log.errors.length, name + ': fits, no errors ' + o.log.errors);
  const now = await o.S(); ok(now.xp === st.xp && now.streak === st.streak && now.last === st.last, name + ': opening the page changes no score'); if (opt.coins) ok(/320/.test(t) && JSON.parse(await p.evaluate(() => localStorage.getItem('B1|ifp:p:IF English · B1'))).coins === 320, 'old arcade coins are shown and kept');
  ok(await p.locator('.pp-week li').count() === 7, name + ': seven days'); if (name === 'progress-kids-phone') ok(await p.locator('.pp-week li.on').count() === 4, 'four days marked');
  await p.screenshot({ path: `${OUT}/${name}.png` }); await o.close();
}
await close();

/* ---- 2. the test page ---- */
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png' }; let ctx = 'dev';
const srv = http.createServer(async (q, r) => { const u = new URL(q.url, 'http://t');
  if (u.pathname.startsWith('/api/rewards')) { const c = []; for await (const d of q) c.push(d); const x = await api(new Request('http://t' + q.url, { method: q.method, headers: q.headers, ...(c.length ? { body: Buffer.concat(c) } : {}) }), { deploy: { context: ctx } }); r.writeHead(x.status, Object.fromEntries(x.headers)); return r.end(Buffer.from(await x.arrayBuffer())); }
  if (u.pathname.startsWith('/api/')) { r.writeHead(404); return r.end('{}'); }
  try { let f = join('dist', decodeURIComponent(u.pathname)); if (statSync(f).isDirectory()) f = join(f, 'index.html'); r.writeHead(200, { 'content-type': TYPE[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(z => srv.listen(0, z)); const BASE = 'http://localhost:' + srv.address().port, b = await chromium.launch({ executablePath: process.env.CHROME });
const page = async (as, w, size = WIDE) => { const c = await b.newContext({ viewport: size, reducedMotion: 'reduce' }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e))); p.setDefaultTimeout(8000); await p.goto(`${BASE}/app/rewards/test/?w=${w}&as=${as}`); await p.waitForSelector('section'); return p; };
const shot = (p, n) => p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }), money = on => { if (on) process.env.REWARDS_TEST_TERMS = JSON.stringify({ enabled: true, version: 'fx-terms', tengePerPoint: 3, minPoints: 7, studentMonthMax: 90, feeBasisPoints: 100, academyMonthMax: 150 }); else delete process.env.REWARDS_TEST_TERMS; };
money(false);
{ let p = await page('maya', 'pageoff1', PHONE), t = await p.innerText('main'); ok(/My progress/.test(t) && !/₸|credit|on hold|Ask for/.test(t), 'off: the student sees practice only'); await p.click('[data-s=everyday]'); await p.waitForSelector('#f'); ok(await fits(p), 'fits a phone'); await shot(p, 'test-student-off'); ok(!p.errs.length, 'no errors ' + p.errs); await p.context().close();
  p = await page('director', 'pageoff1'); ok(/switched off/.test(await p.innerText('main')), 'off: the director sees it is off'); await p.click('[data-w=maya]'); await p.waitForSelector('#hist li'); ok(/Lesson attended/.test(await p.innerText('#hist')), 'history'); await p.click('#rec'); await p.waitForSelector('#recout .ok'); await shot(p, 'test-director-off'); await p.context().close();
  p = await page('teacher', 'pageoff1', PHONE); await p.locator('select').first().selectOption('UA'); await p.waitForFunction(() => /Saved/.test(document.querySelector('#msg').textContent)); await shot(p, 'test-teacher'); await p.context().close();
  p = await page('maya', 'pageoff1'); await p.click('[data-k=director]'); await p.click('[data-w=maya]'); await p.waitForSelector('#hist li'); ok(/Taken back/.test(await p.innerText('#hist')), 'a corrected mark shows in the history'); await p.context().close(); }
money(true);
{ const p = await page('maya', 'pageon01', PHONE); ok(/40/.test(await p.innerText('.big')), 'on: checked points'); await p.fill('#pts', '20'); ok(/₸60/.test(await p.innerText('#calc')), 'the exact credit is shown before asking'); await p.click('#ask'); await p.waitForSelector('[data-c]'); ok(await fits(p), 'fits'); await shot(p, 'test-student-on'); await p.context().close();
  const m = await page('manager', 'pageon01'); ok(await m.locator('[data-no]').count() === 0 && !/Approve/.test(await m.innerText('main')), 'the manager has no approve button'); await m.click('[data-yes]'); await m.waitForFunction(() => /waiting for the director/.test(document.body.innerText)); await m.context().close();
  const d = await page('director', 'pageon01'); await shot(d, 'test-director-on'); await d.click('[data-yes]'); await d.waitForFunction(() => /Approved \(test only\)/.test(document.body.innerText)); await d.click('#rec'); await d.waitForSelector('#recout .ok'); await d.click('[data-w=maya]'); await d.waitForSelector('#hist li'); await shot(d, 'test-director-approved'); ok(!d.errs.length && !m.errs.length, 'no errors'); ok((await L.load('demo-pageon01-maya')).spent === 20, 'spent once'); await d.context().close(); }
ctx = 'production'; { const p = await page('maya', 'pagelive'); ok(/Not open/.test(await p.innerText('main')), 'live site: not open'); }
await b.close(); srv.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
