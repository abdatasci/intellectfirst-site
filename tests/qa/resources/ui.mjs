// The Resources panel in the built site: app lesson, classroom slides and the live room (demo lesson). Every /api/ answer is made up here.
//   NODE_PATH=$(npm root -g) node tests/qa/resources/ui.mjs [screenshot folder]       (needs dist/: node scripts/build.mjs)
import { createRequire } from 'node:module'; import { createServer } from 'node:http'; import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs'; import { extname, join } from 'node:path';
import { answer } from '../staff-dashboards/fixtures.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), OUT = process.argv[2]; if (OUT) mkdirSync(OUT, { recursive: true });
const MT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const srv = createServer((q, r) => { const f = /^\/api\/school\/material\/([\w-]+)$/.exec(q.url);   // a real download goes past page.route, so the server answers it
  if (f) { r.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="IF Academy - ${f[1]}.pdf"` }); return r.end(PDF); }
  let p = join('dist', decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html'); if (!existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MT[extname(p)] || 'application/octet-stream' }); r.end(readFileSync(p)); }).listen(0);
const BASE = 'http://localhost:' + srv.address().port, PDF = Buffer.from('%PDF-1.4 made-up worksheet');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const REG = JSON.parse(readFileSync('netlify/lib/resources.json', 'utf8')).lessons['ge-b1/u1/a'];
const list = (role, ready) => ({ key: 'ge-b1/u1/a', title: REG.title, course: REG.course, app: REG.app, deck: REG.deck, speaking: REG.speaking, files: REG.files.filter(f => role !== 'student' || !/key$/.test(f.id)).map(f => ({ id: f.id, title: f.title, note: f.note, ready: ready[f.id] !== false, ...(/key$/.test(f.id) ? { teacher: true } : {}) })), ...(role === 'director' ? { canAdd: true } : {}) });
const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
async function page(role, w, h, o = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, locale: o.locale || 'en-GB', isMobile: w < 900, hasTouch: w < 900, reducedMotion: 'reduce', acceptDownloads: true, permissions: ['camera', 'microphone'] }), p = await c.newPage(), S = p.S = { ready: o.ready || {}, calls: [], errs: [], down: true }; p.setDefaultTimeout(9000);
  p.on('pageerror', e => S.errs.push(String(e.message)));
  await c.route(u => !u.href.startsWith(BASE) && !u.href.startsWith('blob:'), r => r.abort()); await c.route(BASE + '/.netlify/**', r => r.fulfill({ status: 401, body: '{}' }));
  await c.route(BASE + '/api/**', r => {
    const u = new URL(r.request().url()), q = u.pathname.replace(/^\/api\/(school\/)?/, ''), J = (x, s = 200) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(x) }); S.calls.push(r.request().method() + ' ' + q);
    if (q === 'resources/ge-b1/u1/a') return role ? J(list(role, S.ready)) : J({}, 401);
    if (q.startsWith('material-admin/')) { const id = q.slice(15); if (u.searchParams.get('parts')) S.ready[id] = true; return J({ ok: true }); }
    if (q.startsWith('material/')) { const id = q.slice(9); return !S.down ? J({}, 500) : u.searchParams.get('check') ? J({ ok: true }) : r.continue(); }
    if (!role) return J({}, 401);
    if (q === 'me') return J({ user: { id: 'fx', email: 'fx@example.invalid' }, access: role === 'student' ? 'member' : 'staff', profile: { role: role === 'director' ? 'admin' : role, name: 'FX ' + role, teacherId: role === 'director' ? 't-abdoulie' : role === 'teacher' ? 't-fx-teacher' : '', studentId: role === 'student' ? 'fx-s1' : '' }, teaching: [], teachers: [], books: ['b-ge-b1'] });
    const a = answer(role === 'student' ? 'teacher' : role, q); return Array.isArray(a) && typeof a[0] === 'number' ? J(a[1], a[0]) : J(a);
  });
  return p;
}
const APP = '/app/#/lesson/ge-b1/u1/v', PRES = '/me/#/present/ge-b1-1a', shot = (p, n) => OUT && p.screenshot({ path: `${OUT}/${n}.png` });
const vis = (p, s) => p.locator(s).first().isVisible(), over = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const saved = async (p, sel) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.click(sel)]); return { name: d.suggestedFilename(), same: readFileSync(await d.path()).equals(PDF) }; };
const parts = [];
for (const [w, h] of [[1440, 900], [1180, 800], [1024, 768], [768, 1024], [390, 844], [360, 640]]) for (const [where, url, sel] of [['app', APP, '.player'], ['slides', PRES, '#pres']]) for (const role of ['student', 'teacher']) parts.push([`${where} ${role} ${w}`, async t => {
  const p = await page(role, w, h); await p.goto(BASE + url); await p.waitForSelector(sel); await p.waitForSelector('.ifres', { state: 'attached' }); await p.waitForTimeout(500);
  const wide = w >= 1180; ok(await vis(p, '.ifres') === wide, t + ' panel open only on wide screens');
  if (!wide) { ok(await vis(p, '.ifres-o'), t + ' button shown'); await shot(p, t.replaceAll(' ', '-') + '-closed'); await p.click('.ifres-o'); ok(await vis(p, '.ifres'), t + ' opens'); ok(await p.evaluate(() => document.activeElement.className) === 'ifres-x', t + ' focus moves in'); }
  const r = await p.evaluate(s => { const B = document.querySelector('.ifres'), q = B.getBoundingClientRect(), m = document.querySelector(s).getBoundingClientRect(); return { txt: B.innerText, in: q.left >= -1 && q.right <= innerWidth + 1 && q.top >= -1 && q.bottom <= innerHeight + 1, cover: m.right > q.left + 1, small: [...B.querySelectorAll('a,button')].filter(e => e.getBoundingClientRect().height < 43).length }; }, sel);
  ok(r.in, t + ' panel inside the screen'); ok(!r.small, t + ' buttons 44 px'); if (wide) ok(!r.cover, t + ' panel does not cover the lesson');
  ok(/Student worksheet/.test(r.txt), t + ' worksheet'); ok(/answer key/.test(r.txt) === (role === 'teacher'), t + ' teacher key for teachers only'); ok(!/Add the PDF|Replace/.test(r.txt), t + ' no add button'); ok(await over(p) <= 0, t + ' no sideways scroll ' + await over(p));
  await shot(p, t.replaceAll(' ', '-'));
  const d = await saved(p, '[data-f=ge-b1-1a-worksheet]'); ok(d.same && d.name === 'IF Academy - ge-b1-1a-worksheet.pdf', t + ' worksheet downloads ' + d.name);
  if (role === 'teacher') { const k = await saved(p, '[data-f=ge-b1-1a-key]'); ok(k.same && k.name === 'IF Academy - ge-b1-1a-key.pdf', t + ' key downloads'); }
  p.S.down = false; await p.click('[data-f=ge-b1-1a-worksheet]'); await p.waitForFunction(() => /did not download/.test(document.querySelector('.ifres-m').textContent)); ok(true, t); 
  if (!wide) { await p.keyboard.press('Escape'); ok(!await vis(p, '.ifres'), t + ' Escape closes'); ok(await p.evaluate(() => document.activeElement.className) === 'ifres-o', t + ' focus returns'); }
  ok(!p.S.errs.length, t + ' errors ' + p.S.errs); await p.context().close();
}]);
parts.push(['wide: close, remember, open, leave', async t => {
  const p = await page('student', 1440, 900); await p.goto(BASE + APP); await p.waitForSelector('.ifres-x'); await p.click('.ifres-x'); ok(!await vis(p, '.ifres') && await vis(p, '.ifres-o'), t + ' closed'); ok(await p.evaluate(() => !document.body.classList.contains('ifres-on')), t + ' width returns'); await shot(p, 'app-1440-closed'); const L = await p.evaluate(() => { const n = document.querySelector('.side.nav').getBoundingClientRect(), m = document.querySelector('.player').getBoundingClientRect(); return m.left >= n.right && Math.abs(m.top - n.top) < 120; }); ok(L, t + ' page layout as before');
  await p.reload(); await p.waitForSelector('.ifres-o'); ok(!await vis(p, '.ifres'), t + ' stays closed after reload'); await p.click('.ifres-o'); ok(await vis(p, '.ifres'), t + ' open again');
  const steps = await p.locator('.player button').count(); ok(steps > 0, t + ' lesson works beside it'); await p.click('.player .btn >> nth=-1').catch(() => {}); await p.waitForTimeout(300); ok(await vis(p, '.ifres'), t + ' stays while the lesson moves on');
  await p.evaluate(() => { location.hash = '#/course/ge-b1'; }); await p.waitForTimeout(400); ok(await p.locator('.ifres,.ifres-bar').count() === 0 && await p.evaluate(() => !document.body.classList.contains('ifres-on')), t + ' gone on other pages');
  const n = p.S.calls.filter(c => c.includes('resources')).length; await p.evaluate(() => { location.hash = '#/lesson/ge-b1/u2/v'; }); await p.waitForTimeout(500); ok(await p.locator('.ifres').count() === 0 && p.S.calls.filter(c => c.includes('resources')).length === n, t + ' lessons without resources ask nothing');
  ok(!p.S.errs.length, t + ' errors ' + p.S.errs); await p.context().close();
}]);
for (const w of [1440, 390]) parts.push([`general page ${w}`, async t => {   // the General English app has its own address
  const p = await page('student', w, 844); await p.goto(BASE + APP.replace('/app/', '/app/general/')); await p.waitForSelector('.player'); await p.waitForSelector('.ifres', { state: 'attached' }); await p.waitForTimeout(500);
  ok(await vis(p, w > 1000 ? '.ifres' : '.ifres-o'), t + ' panel or button'); ok(await over(p) <= 0, t + ' fits'); ok(!p.S.errs.length, t + ' errors ' + p.S.errs); await p.context().close();
}]);
parts.push(['signed out', async t => { const p = await page(null, 1440, 900); await p.goto(BASE + APP); await p.waitForSelector('.player'); await p.waitForTimeout(600); ok(await p.locator('.ifres,.ifres-bar').count() === 0, t + ': no panel, the lesson opens'); ok(!p.S.errs.length, t + ' ' + p.S.errs); await p.context().close(); }]);
parts.push(['director adds a file', async t => {
  const p = await page('director', 1440, 900, { ready: { 'ge-b1-1a-worksheet': false } }); await p.goto(BASE + PRES); await p.waitForSelector('.ifres-add'); ok(/Not added yet/.test(await p.innerText('.ifres')), t + ' says not added'); await shot(p, 'director-missing');
  await p.setInputFiles('[data-add=ge-b1-1a-worksheet]', { name: 'x.pdf', mimeType: 'application/pdf', buffer: PDF }); await p.waitForSelector('[data-f=ge-b1-1a-worksheet]'); ok(p.S.calls.includes('PUT material-admin/ge-b1-1a-worksheet'), t + ' sent'); ok((await saved(p, '[data-f=ge-b1-1a-worksheet]')).same, t + ' then downloads'); await p.context().close();
}]);
parts.push(['Russian', async t => { const p = await page('student', 390, 844, { locale: 'ru-RU' }); await p.goto(BASE + APP); await p.waitForSelector('.ifres-o'); await p.click('.ifres-o'); ok(/Рабочий лист ученика/.test(await p.innerText('.ifres')), t); ok(await over(p) <= 0, t + ' fits'); await shot(p, 'russian-390'); await p.context().close(); }]);
for (const [w, h] of [[1440, 900], [390, 844]]) for (const view of ['student', 'teacher']) parts.push([`live room ${view} ${w}`, async t => {
  const p = await page(view, w, h); await p.goto(BASE + '/demo/online-class/?view=' + view); await p.waitForSelector('.rm-join'); if (!await p.evaluate(() => !!window.IFRes)) await p.addScriptTag({ url: '/resources.js' });
  await p.evaluate(j => { IFRes.lessons['ge-b1/u1/a'][1] = 'demo-missed-flight'; const f = window.fetch; window.fetch = (u, o) => String(u).includes('/school/resources/') ? Promise.resolve(new Response(JSON.stringify(j), { status: 200 })) : f(u, o); IFRes.room('demo-missed-flight'); }, list(view, {}));
  await p.click('.rm-join'); await p.waitForSelector('#jaas .ifc-tile', { timeout: 20000 }); await p.waitForSelector('.ifres-rb'); await p.waitForTimeout(500); await shot(p, t.replaceAll(' ', '-') + '-closed');
  const q = await p.evaluate(() => { const R = [...document.querySelectorAll('#room>.pvbar>*')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => [e.className, e.getBoundingClientRect()]); const bad = []; R.forEach(([n, a], i) => { if (a.right > innerWidth + 1 || a.left < -1) bad.push(n + ' outside'); R.slice(i + 1).forEach(([m, c]) => { if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 2 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 2) bad.push(n + ' over ' + m); }); }); return bad; });
  ok(!q.length, t + ' top bar: ' + q.join()); await p.click('.ifres-rb'); ok(await vis(p, '.ifres.sheet'), t + ' opens over the lesson'); ok(/answer key/.test(await p.innerText('.ifres')) === (view === 'teacher'), t + ' role'); await shot(p, t.replaceAll(' ', '-')); await p.keyboard.press('Escape'); ok(!await vis(p, '.ifres'), t + ' closes'); ok(await over(p) <= 0, t + ' fits'); ok(!p.S.errs.length, t + ' errors ' + p.S.errs); await p.context().close();
}]);
const pick = (process.env.ONLY || '').split(',').filter(Boolean), todo = parts.filter(([n]) => !pick.length || pick.some(x => n.includes(x)));
await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) { const [n, f] = todo.shift(); try { await f(n); } catch (e) { fail++; console.log('FAIL', n, String(e.message).split('\n')[0]); } } }));
await b.close(); srv.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
