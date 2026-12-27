// IF App faster start: the split pages in dist/ must show exactly what the full source pages show, and only wait where content is opened.
// Two copies of the app run side by side: dist/ (names first, content on demand) and the repository itself (everything at the start).
// Made-up accounts, a fake school for every /api/* call; nothing is saved.
// Run: node scripts/build.mjs && node tests/qa/app-start/run.mjs [part]     parts: content, screens, lessons, loading
// (they do not depend on each other and can run at the same time). Needs Playwright (PLAYWRIGHT=/path/to/playwright/index.mjs).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const ONLY = process.argv[2] || '', types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const serve = async root => { const s = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); } catch { r.writeHead(404); r.end(); } }); await new Promise(ok => s.listen(0, ok)); return s; };
const servers = [await serve('.'), await serve('dist')], [FULL, SPLIT] = servers.map(s => `http://localhost:${s.address().port}`);
const P = o => ({ role: 'student', name: 'QA Learner', phone: '', since: '2026-12-20', study: [], level: 'B1', track: 'outside', placementPending: false, ...o });
const WHO = {
  visitor: null,
  adult: { profile: P({ study: ['ge:B1'] }), access: 'member' },
  free: { profile: P({ study: ['ge:B2'] }) },
  exams: { profile: P({ study: ['ielts'] }), access: 'member' },
  child: { profile: P({ study: ['yl:movers'] }), access: 'member' },
  parent: { profile: P({ role: 'guest', track: 'parent', child: 'QA Child', study: ['yl:starters'] }) },
  staff: { profile: P({ role: 'admin' }), access: 'staff' },
};
const at = Date.parse('2026-12-26T10:00:00Z'), DONE = Object.fromEntries(['ge-b1/u1/v', 'ge-b1/u1/g', 'ifge-b1/u1/v', 'ielts/u1/v', 'yl-movers/u1/v', 'yl-starters/u1/v', 'ge-b2/u1/v'].map(k => [k, { score: 90, at }]));
const APPS = ['/app/', '/app/general/', '/app/kids/', '/app/ielts/', '/app/business/', '/app/lingo/'];
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function open(base, who, url, { lang, before, w = 393 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 852 } }), pg = await ctx.newPage(); pg.errors = []; pg.asked = [];
  pg.on('pageerror', e => pg.errors.push(e.message)); pg.on('request', r => pg.asked.push(new URL(r.url()).pathname));
  await pg.route(/^https?:\/\/(?!localhost)/, r => r.request().resourceType() === 'image' ? r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"/>' }) : r.abort());
  await pg.route(u => /^\/(api|\.netlify)\//.test(u.pathname), r => {
    const p = new URL(r.request().url()).pathname, A = WHO[who], json = (b, status = 200) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(b) }).catch(() => {});
    if (!A && !p.startsWith('/api/ef/')) return json({ error: 'signin' }, 401);
    if (p === '/api/school/me') return json({ user: { id: 'qa-' + who, email: who + '@example.invalid' }, classes: [], teachers: [], books: [], ...A });
    if (p === '/api/school/app/progress') return json({ progress: { done: DONE, xp: 120, streak: 2, last: '2026-12-26' } });
    if (/^\/api\/ef\/[^/]+$/.test(p)) return json({ open: ['1A', '1B', '1'], mode: A && A.access === 'staff' ? 'staff' : 'free', classes: [] });
    return json({}, 404);
  });
  await pg.addInitScript(l => {
    if (window !== top) return;   // not inside video frames
    if (l) localStorage.setItem('if.lang', l);
    let seed = 7; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // the same "random" order in both copies
    addEventListener('hashchange', () => { seed = 7; }, true);
    window.__missed = [];       // a screen that reads content which has not arrived yet is a mistake, even if it looks right
    const install = () => {
      const watch = (c, o, keys, name) => keys.forEach(k => { if (!(k in o)) Object.defineProperty(o, k, { configurable: true, enumerable: false, get() { if (c._lz) __missed.push(name + '.' + k + ' ' + location.hash); }, set(v) { Object.defineProperty(o, k, { configurable: true, enumerable: true, writable: true, value: v }); } }); });
      IFX.all().forEach(c => { if (c._lz && !c.daily) c.units.forEach(u => { watch(c, u, ['xw', 'talk', 'wu', 'sp', 'task'], c.id + '/' + u.id); u.lessons.forEach(l => watch(c, l, ['words', 'ex', 'rule', 'text', 'script', 'chart', 'intro'], c.id + '/' + u.id + '/' + l.id)); }); });
    };
    let ifx; Object.defineProperty(window, 'IFX', { configurable: true, get: () => ifx, set(v) { ifx = v; const o = v.outline; v.outline = (...a) => { o(...a); install(); }; } });
  }, lang);
  if (before) await before(pg);
  await pg.goto(base + url, { waitUntil: 'domcontentloaded' }); await settled(pg); return pg;
}
const settled = pg => pg.waitForFunction(() => { const v = document.querySelector('#view'); return document.documentElement.dataset.ready && v && v.firstElementChild && !v.querySelector('.if-wait') && !document.querySelector('#ifboot') && !/^Loading…$/.test(v.textContent.trim()) && !(document.querySelector('#arthome') && !document.querySelector('#arthome').firstChild); }, null, { timeout: 9000, polling: 20 });
const show = async (pg, hash) => { await pg.evaluate(h => { if (location.hash === h) dispatchEvent(new Event('hashchange')); else location.hash = h; }, hash); await pg.evaluate(() => new Promise(r => setTimeout(r, 5))); await settled(pg).catch(e => { throw new Error(hash + ' never finished: ' + e.message); }); };
const html = pg => pg.evaluate(() => { const c = document.querySelector('#view').cloneNode(true); c.querySelectorAll('style,canvas').forEach(x => x.remove()); 
  c.querySelectorAll('#vcap,#vbig,#vtime').forEach(x => { x.textContent = ''; }); c.querySelectorAll('.player button').forEach(x => { x.disabled = false; }); c.querySelectorAll('.ifbots').forEach(x => { x.innerHTML = [...x.children].map(y => y.dataset.s).join(); x.className = ''; }); c.querySelectorAll('svg [style]').forEach(x => x.removeAttribute('style'));   // clocks, moving pictures, and voices that get ready in their own time
  return document.body.className + '\n' + c.innerHTML.replace(/(id="|#)rough\d+/g, '$1rough').replace(/(numOctaves="1" seed=")\d+/g, '$1'); });   // charts are numbered by how often one was drawn
const clean = async (...pgs) => { for (const pg of pgs) { assert.deepEqual(pg.errors, []); assert.deepEqual(await pg.evaluate(() => [...new Set(__missed)]), [], 'reads content before it is there'); await pg.context().close(); } };
const diff = (a, b, what) => { if (a === b) return; let i = 0; while (a[i] === b[i]) i++; assert.fail(`${what}: differs at ${i}\n full:  …${a.slice(Math.max(0, i - 80), i + 160)}\n split: …${b.slice(Math.max(0, i - 80), i + 160)}`); };
const tests = []; const test = (part, name, fn) => { if (!ONLY || ONLY === part) tests.push([part + ': ' + name, fn]); };

for (const url of APPS) test('content', `${url} has the same courses, content and counts as the full page`, async () => {
  assert.ok(!/courses\/ge-a1\.js/.test(fs.readFileSync(`dist${url}index.html`, 'utf8')), 'the page is split');
  const [a, b] = await Promise.all([FULL, SPLIT].map(x => open(x, 'staff', url)));
  const outline = await b.evaluate(() => IFX.all().map(c => [c.id, c._vn, c._lz && !c.daily ? c.units.map(u => u._wn) : 0]));
  await show(b, '#/articles'); await show(b, '#/search?q=water');
  const all = pg => pg.evaluate(() => { const s = o => Array.isArray(o) ? o.map(s) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).filter(k => k !== '_vs').sort().map(k => [k, s(o[k])])) : typeof o === 'function' ? String(o) : o; return IFX.all().map(c => [c.id, JSON.stringify(s(c))]); });
  const A = await all(a), B = await all(b); assert.deepEqual(A.map(x => x[0]), B.map(x => x[0]), 'the same courses in the same order');
  A.forEach(([id, t], i) => diff(t, B[i][1], id));
  assert.equal(await b.evaluate(() => IFX.all().filter(c => c._lz).length), 0, 'nothing left unfilled');
  const real = JSON.parse(`[${A.map(x => x[1]).join()}]`); outline.forEach(([id, vn, wn], i) => { if (!wn) return; const c = real[i]; const n = c.units.map(u => { const s = new Set(); u.lessons.forEach(l => l.type === 'vocab' && (l.words || []).forEach(w => w.w && w.d && s.add(w.w))); (u.xw || []).forEach(w => s.add(w.w)); return s.size; }); assert.deepEqual(wn, n, id + ' word counts'); });
  await clean(a, b);
});

const ROUTES = ['', 'practice', 'progress', 'courses', 'vocab', 'grammar', 'games', 'tests', 'ielts', 'more', 'level', 'onboard', 'articles', 'course/ge-b1', 'course/ifge-b1', 'course/ielts', 'course/yl-movers', 'course/be-b1', 'course/ef-b1', 'course/ge-c2', 'words/ge-b1', 'words/ge-b1/u1', 'words/ifge-c1', 'words/yl-movers', 'words/ef-b1', 'articles/C1', 'search?q=water', 'course/none', 'lesson/ge-b1/none/v', 'lesson/ge-b1/u6/v', 'lesson/be-c1/u5/g'];
for (const [who, urls] of [['visitor', APPS], ['adult', ['/app/', '/app/general/']], ['free', ['/app/general/']], ['exams', ['/app/ielts/']], ['child', ['/app/', '/app/kids/']], ['parent', ['/app/kids/']], ['staff', APPS]]) for (const url of urls)
  test('screens', `${who} sees the same on ${url}, on every screen`, async () => {
    const [a, b] = await Promise.all([FULL, SPLIT].map(x => open(x, who, url)));
    for (const r of ROUTES) { await Promise.all([a, b].map(p => show(p, '#/' + r))); const h = await Promise.all([a, b].map(p => p.evaluate(() => location.hash))); assert.equal(h[0], h[1], '#/' + r + ' ends on the same page'); diff(await html(a), await html(b), `#/${r}`); }
    await clean(a, b);
  });

for (const [url, part, of] of [['/app/', 0, 3], ['/app/', 1, 3], ['/app/', 2, 3], ['/app/lingo/', 0, 1]]) test('lessons', `every lesson opens the same (${url}, part ${part + 1} of ${of})`, async () => {
  const [a, b] = await Promise.all([FULL, SPLIT].map(x => open(x, 'staff', url)));
  const list = (await a.evaluate(() => IFX.all().filter(c => !c.ef && !c.daily && (window.IFX_APP === 'lang' ? c.lang : true)).flatMap(c => c.units.flatMap(u => u.lessons.map(l => `#/lesson/${c.id}/${u.id}/${l.id}`))))).filter((_, i) => i % of === part);
  assert.ok(list.length > 80, 'lessons: ' + list.length);
  for (const h of list) { await Promise.all([a, b].map(p => show(p, h))); diff(await html(a), await html(b), h); }
  console.log(`     ${list.length} lessons compared`); await clean(a, b);
});

const LINKS = ['/app/#/lesson/ge-b1/u1/v', '/app/general/#/lesson/ifge-b1/u1/v', '/app/kids/#/lesson/yl-movers/u1/v', '/app/kids/#/lesson/maths/u1/n', '/app/kids/#/lesson/maths/u1/li', '/app/ielts/#/lesson/ielts/u1/v', '/app/business/#/lesson/be-b1/u1/g', '/app/lingo/#/lesson/ru-a1/u1/v', '/app/general/#/words/ge-b1/u1/test', '/app/general/#/words/ge-b1/u1/match'];
for (const link of LINKS) test('loading', `deep link ${link}`, async () => {
  const [a, b] = await Promise.all([FULL, SPLIT].map(x => open(x, 'staff', link))); if (/words/.test(link)) await Promise.all([a, b].map(p => show(p, link.slice(link.indexOf('#')))));   // the page is drawn again for the account; the same random order for both
  diff(await html(a), await html(b), link); assert.equal(await b.evaluate(() => location.hash), await a.evaluate(() => location.hash)); await clean(a, b);
});
test('loading', 'the start gets no course content; a lesson gets only its own course', async () => {
  const pg = await open(SPLIT, 'visitor', '/app/general/'), big = () => pg.asked.filter(p => /_v\/(?!outline|core)|content\/|courses\/|vocab-/.test(p));
  assert.deepEqual(big(), []); await show(pg, '#/course/ge-b1'); await show(pg, '#/lesson/ge-b1/u1/v');
  assert.deepEqual([...new Set(big())].map(p => p.replace(/\.\w+\.bin$/, '')).sort(), ['/app/_v/ge-b1', '/app/_v/tools']); await clean(pg);
});
test('loading', 'after a quiet moment the learner\'s own next course is ready, and nothing else', async () => {
  const pg = await open(SPLIT, 'adult', '/app/general/'); await pg.waitForFunction(() => window.IFVocab && !IFX.get('ge-b1')._lz, null, { timeout: 8000 }); await pg.waitForTimeout(300);
  assert.ok(new Set(pg.asked.filter(p => /_v\/(?!outline|core|tools|articles)/.test(p))).size <= 2); const n = pg.asked.length;
  await pg.evaluate(() => { location.hash = '#/lesson/ge-b1/u1/v'; }); assert.equal(await pg.evaluate(() => new Promise(r => setTimeout(() => r(document.querySelectorAll('.if-wait').length), 30))), 0, 'opens at once');
  assert.equal(pg.asked.slice(n).filter(p => /_v|content/.test(p)).length, 0); await clean(pg);
});
for (const [lang, wait, sorry, again] of [['en', 'Loading…', /could not be loaded/, 'Try again'], ['ru', 'Загрузка…', /Не удалось/, 'Попробовать ещё раз'], ['kk', 'Жүктелуде…', /жүктелмеді/, 'Қайталап көру']])
  test('loading', `a lost connection: message and button in ${lang}, then it works`, async () => {
    let down = true, hold; const held = new Promise(r => { hold = r; });
    const pg = await open(SPLIT, 'visitor', '/app/general/', { lang, before: p => p.route(/\/(_v|content)\/ge-b1\./, async r => { await held; return down ? r.abort() : r.continue(); }) });
    await pg.evaluate(() => { location.hash = '#/lesson/ge-b1/u1/v'; }); await pg.waitForSelector('.if-wait[role=status]'); assert.equal(await pg.innerText('.if-wait'), wait);
    hold(); await pg.waitForSelector('#lzagain'); assert.match(await pg.innerText('.if-wait'), sorry); assert.equal(await pg.innerText('#lzagain'), again); assert.ok((await pg.locator('#lzagain').boundingBox()).height >= 44);
    down = false; await pg.click('#lzagain'); await settled(pg); assert.ok(await pg.locator('.learn-card').count()); await clean(pg);
  });
test('loading', 'a server page in place of content counts as a failure, not as a lesson', async () => {
  let bad = true; const pg = await open(SPLIT, 'visitor', '/app/general/', { before: p => p.route(/\/(_v|content)\/ge-b1\./, r => bad ? r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html>' }) : r.continue()) });
  await pg.evaluate(() => { location.hash = '#/lesson/ge-b1/u1/v'; }); await pg.waitForSelector('#lzagain'); bad = false; await pg.click('#lzagain'); await settled(pg); assert.ok(await pg.locator('.learn-card').count()); await clean(pg);
});
test('loading', 'leaving while a lesson loads: the late answer does not pull the learner back', async () => {
  let hold; const held = new Promise(r => { hold = r; }); const pg = await open(SPLIT, 'visitor', '/app/general/', { before: p => p.route(/\/(_v|content)\/ge-b1\./, async r => { await held; return r.continue(); }) });
  await pg.evaluate(() => { location.hash = '#/lesson/ge-b1/u1/v'; }); await pg.waitForSelector('.if-wait'); await pg.evaluate(() => { location.hash = '#/practice'; }); await settled(pg); const h = await html(pg);
  hold(); await pg.waitForFunction(() => !IFX.get('ge-b1')._lz); await pg.waitForTimeout(100); assert.equal(await html(pg), h); await clean(pg);
});

let bad = 0, next = 0; const t0 = Date.now();
await Promise.all([1, 2, 3].map(async () => { while (next < tests.length) { const [name, fn] = tests[next++]; try { await fn(); console.log('ok   ' + name); } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).slice(0, 700)); } } }));
await browser.close(); servers.forEach(s => s.close()); console.log(`${tests.length - bad} of ${tests.length} passed in ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(bad ? 1 : 0);
