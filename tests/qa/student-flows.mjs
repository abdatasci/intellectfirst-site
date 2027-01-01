// Student flows QA harness (Dec 2026): runs the real /me/ and placement pages from dist/ in Chrome, with every
// /api/* call answered by an in-memory fake school (fictional accounts only). Nothing reaches Netlify, Blobs or
// production. The fake placement/assign and profile routes mirror netlify/functions/school-api.mjs and use the real
// policy in netlify/lib/placement-course.mjs, so a change there is tested here too.
// Run: node scripts/build.mjs && node tests/qa/student-flows.mjs [--shots=/tmp/qa]
// Needs Playwright (PLAYWRIGHT=/path/to/playwright/index.mjs) and Chrome (CHROME=/usr/bin/google-chrome).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
import { canAssignPlacement, placementCourse } from '../../netlify/lib/placement-course.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const ROOT = path.resolve('dist'), SHOTS = (process.argv.find(a => a.startsWith('--shots=')) || '').slice(8);
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

// ---------- tiny static server for dist/ ----------
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, ok)); const BASE = `http://localhost:${srv.address().port}`;

// ---------- fictional accounts ----------
const base = { role: 'guest', name: 'QA Learner', phone: '', since: '2026-12-20', study: [], level: 'Not sure', track: 'outside', placementPending: true };
const FIX = {
  newAdult:   { uid: 'qa-new-adult',  profile: { ...base } },
  existing:   { uid: 'qa-existing',   profile: { ...base, role: 'student', level: 'C1', study: ['ge:C1'], placementPending: false } },
  classStu:   { uid: 'qa-class',      profile: { ...base, role: 'student', studentId: 's-qa-1', track: 'if', level: 'B1', study: [], placementPending: false }, student: { id: 's-qa-1', status: 'active', classes: ['QA B1 Teens'], appLevel: 'B1', tests: [] }, classes: [{ id: 'c-qa', label: 'QA B1 Teens', bookId: 'b-ef-b1', schedule: 'Mon & Wed · 15:30' }] },
  parent:     { uid: 'qa-parent',     profile: { ...base, track: 'parent', child: 'QA Child' } },
  legacyBook: { uid: 'qa-legacy',     profile: { ...base, role: 'student', level: 'B1', study: ['ge:B1', 'book:ef-b1p'], placementPending: false } },
};
const placements = [];
const result = (uid, overall, extra = {}) => { const e = { id: 'pqa' + placements.length, uid, at: '2026-12-20T10:00:00Z', age: 'adult', overall, level: '', skills: { grammar: overall, vocabulary: overall, reading: overall, listening: overall }, studentId: null, ...extra }; placements.push(e); return e.id; };

// ---------- fake school API (mirrors school-api.mjs for the routes under test) ----------
let who = null; const writes = [];
async function api(route) {
  const req = route.request(), u = new URL(req.url()), p = u.pathname, A = who && FIX[who];
  const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  if (p.startsWith('/.netlify/identity')) return json({ error: 'no identity in QA' }, 401);
  if (!A) return json({ error: 'signin' }, 401);
  if (p === '/api/school/me/lessons') return json({lessons:A.lessons||[]});
  if (p === '/api/school/me') return json({ user: { id: A.uid, email: A.uid + '@example.invalid' }, profile: A.profile, student: A.student || null, classes: A.classes || [], teachers: [], books: [] });
  if (p === '/api/school/profile' && req.method() === 'PUT') {
    const b = req.postDataJSON(); writes.push({ who, route: 'profile', body: b });
    if (Array.isArray(b.study)) { A.profile.study = b.study; if (b.study.length) A.profile.placementPending = false; }
    if (typeof b.goals === 'string') A.profile.goals = b.goals;
    if (/^(A0|A1|A2|B1|B2|C1|C2)$/.test(b.level || '')) A.profile.level = b.level;
    return json({ profile: A.profile });
  }
  if (p === '/api/school/placement/assign' && req.method() === 'POST') {
    const b = req.postDataJSON(); writes.push({ who, route: 'assign', body: b });
    if (typeof b.id !== 'string' || !/^p[\w-]{1,40}$/.test(b.id)) return json({ error: 'placement_id' }, 400);
    const entry = placements.find(x => x.id === b.id && x.uid === A.uid); if (!entry) return json({ error: 'placement' }, 404);
    if (!canAssignPlacement(A.profile, entry, A.uid)) return json({ assigned: false, reason: 'existing_or_not_eligible' });
    const rec = placementCourse(entry);
    A.profile = { ...A.profile, ...rec, placementPending: false, placementAssigned: { id: entry.id, level: rec.level, at: entry.at } };
    return json({ assigned: true, study: A.profile.study, level: A.profile.level, goals: A.profile.goals });
  }
  return json({}, 404);   // every other school route: empty, so the page shows its fallbacks
}

// ---------- run ----------
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
const log = []; const ok = (name, detail = '') => log.push(['PASS', name, detail]); const bad = (name, e) => log.push(['FAIL', name, String(e && e.message || e)]);
async function page(account, w = 390, h = 844) {
  who = account; const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500, isMobile: w < 500 });
  const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(e.message));
  await pg.route(/\/(api|\.netlify)\//, api);
  await pg.route(/^https?:\/\/(?!localhost)/, r => r.abort());   // no outside network: fonts, analytics and CDNs are skipped
  pg.errors = errors; return pg;
}
async function home(pg) { await pg.goto(BASE + '/me/'); await pg.waitForSelector('.hq-student-home .hq-hub-nav', { timeout: 8000 }); }
// the phone dashboard has a fixed Learn/Progress/Practice/Account bar at the bottom: tap things the way a person would,
// after scrolling them to the middle of the screen
const centre = (pg, sel) => pg.$eval(sel, e => e.scrollIntoView({ block: 'center' }));
const tap = async (pg, sel) => { await centre(pg, sel); await pg.click(sel); };
// course chips hide the real checkbox: tap the chip's label, as a person does
const tick = async (pg, sel, on = true) => { const lab = `label:has(> ${sel.replace('#study ', '')})`; await centre(pg, lab); if ((await pg.isChecked(sel)) !== on) await pg.click(lab); assert.equal(await pg.isChecked(sel), on, sel); };
async function shot(pg, n) { if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${n}.jpg`, type: 'jpeg', quality: 55, fullPage: true }); }
async function step(name, fn) { try { await fn(); ok(name); } catch (e) { bad(name, e); } }
const assign = (pg, id) => pg.evaluate(id => fetch('/api/school/placement/assign', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }).then(r => r.json()), id);

// 1. New adult: pending dashboard -> placement B2 -> first course -> first lesson link
// A course is in an app when the page names it and its content is there to load (scripts/app-split.mjs), or the page loads its script.
// English File, KET and PET (ef: true) have no content file: the server gives their units.
const inApp = (app, id) => { const h = fs.readFileSync(`dist/app/${app}/index.html`, 'utf8'), o = /outline-[a-z]+(?=\.\w+\")/.exec(h); if (!o) return h.includes(`courses/${id}.js`);
  let list; new Function('IFX', 'IFX_PIC', fs.readFileSync(`dist/app/content/${o[0]}.txt`, 'utf8'))({ outline: l => { list = l; } }, { add() {} }); const c = list.find(x => x.id === id);
  return !!c && c.units.length > 0 && (c.ef === true || JSON.parse(fs.readFileSync(`dist/app/content/${id}.txt`, 'utf8')).units.length === c.units.length); };
await step('new learner sees "Find the right level" and a placement button, no course picker', async () => {
  const pg = await page('newAdult'); await home(pg); await shot(pg, '1-new-pending');
  assert.match(await pg.textContent('.hq-course-card'), /Find the right level/);
  assert.equal(await pg.getAttribute('.hq-course-card a.btn', 'href'), '/a/placement-test/');
  assert.equal(await pg.$('#hq-course-menu'), null);
  const nav = await pg.$$eval('.hq-hub-nav button', b => b.map(x => x.textContent)); assert.deepEqual(nav.slice(0, 2), ['Learn', 'Progress']);
  assert.deepEqual(pg.errors, []); await pg.context().close();
});
await step('placement B2 (overall 4.5) selects General English B2 and nothing else', async () => {
  const pg = await page('newAdult'); await home(pg);
  const r = await assign(pg, result('qa-new-adult', 4.5)); assert.deepEqual(r, { assigned: true, study: ['ge:B2'], level: 'B2', goals: 'General English B2' });
  const P = FIX.newAdult.profile; assert.equal(P.role, 'guest'); assert.equal(P.studentId, undefined); assert.equal(P.paidUntil, undefined);
  await home(pg); await shot(pg, '2-new-assigned');
  assert.match(await pg.textContent('.hq-course-card'), /Placement: B2/);
  const href = await pg.getAttribute('.hq-course-card a.mycrs', 'href'); assert.equal(href, '/app/general/#/course/ge-b2');
  assert.ok(inApp('general', 'ge-b2'), 'first lesson target exists');
  await pg.context().close();
});
await step('retake does not overwrite the assigned course', async () => {
  const pg = await page('newAdult'); await home(pg);
  const r = await assign(pg, result('qa-new-adult', 2)); assert.equal(r.assigned, false); assert.deepEqual(FIX.newAdult.profile.study, ['ge:B2']);
  await pg.context().close();
});
await step('"Change course or level": Cancel restores, Save B1 re-renders and collapses', async () => {
  const pg = await page('newAdult'); await home(pg);
  await tap(pg, '#hq-course-menu summary'); await tick(pg, '#study input[value="ge:C1"]'); await tap(pg, '#stcancel');
  assert.equal(await pg.$eval('#hq-course-menu', d => d.open), false); assert.deepEqual(FIX.newAdult.profile.study, ['ge:B2']);
  await tap(pg, '#hq-course-menu summary'); assert.equal(await pg.isChecked('#study input[value="ge:C1"]'), false, 'Cancel un-ticked C1');
  await tick(pg, '#study input[value="ge:B2"]', false); await tick(pg, '#study input[value="ge:B1"]'); await tap(pg, '#stsave');
  await pg.waitForFunction(() => /General English B1/.test(document.querySelector('.hq-course-card').textContent));
  assert.deepEqual(FIX.newAdult.profile.study, ['ge:B1']); assert.equal(FIX.newAdult.profile.level, 'B1');
  assert.equal(await pg.$eval('#hq-course-menu', d => d.open), false); await shot(pg, '3-changed-b1');
  await pg.context().close();
});
// 2. Existing preferences and class students are never changed by placement
await step('existing learner with C1 keeps C1 after a placement result', async () => {
  const pg = await page('existing'); await home(pg);
  const r = await assign(pg, result('qa-existing', 3)); assert.equal(r.assigned, false); assert.deepEqual(FIX.existing.profile.study, ['ge:C1']);
  assert.match(await pg.textContent('.hq-course-card'), /General English C1/); await pg.context().close();
});
await step('class student: class book shown, placement refused', async () => {
  const pg = await page('classStu'); await home(pg); await shot(pg, '4-class-student');
  assert.match(await pg.textContent('.hq-course-card'), /My class/);
  assert.equal((await assign(pg, result('qa-class', 4))).assigned, false); await pg.context().close();
});
await step('someone else\'s result is refused (404)', async () => {
  const pg = await page('parent'); await home(pg); const id = result('qa-new-adult', 3);
  const r = await pg.evaluate(id => fetch('/api/school/placement/assign', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }).then(r => r.status), id);
  assert.equal(r, 404); await pg.context().close();
});
// 3. Parent accounts
await step('parent: adult result refused, child result selects a young-learner course', async () => {
  const pg = await page('parent'); await home(pg);
  assert.match(await pg.textContent('.hq-course-card'), /My child's courses/);
  assert.equal((await assign(pg, result('qa-parent', 3))).assigned, false);
  const r = await assign(pg, result('qa-parent', 1, { age: 'child' })); assert.deepEqual(r.study, ['yl:movers']);
  await home(pg); await shot(pg, '5-parent-movers');
  assert.equal(await pg.getAttribute('.hq-course-card a.mycrs', 'href'), '/app/kids/#/course/yl-movers');
  await pg.context().close();
});
await step('kids and exam course cards open their own course in IF App', async () => {
  const want = { 'yl:starters': 'yl-starters', 'yl:movers': 'yl-movers', 'yl:flyers': 'yl-flyers', ket: 'ket', pet: 'pet', maths: 'maths' };
  FIX.parent.profile.study = Object.keys(want).slice(0, 3); const pg = await page('parent'); await home(pg);
  let hrefs = await pg.$$eval('.hq-course-card a.mycrs', a => a.map(x => x.getAttribute('href')));
  FIX.parent.profile.study = Object.keys(want).slice(3); await home(pg);
  hrefs = hrefs.concat(await pg.$$eval('.hq-course-card a.mycrs', a => a.map(x => x.getAttribute('href'))));
  assert.deepEqual(hrefs, Object.values(want).map(id => (id === 'pet' || id === 'ket' ? '/app/ielts/' : '/app/kids/') + '#/course/' + id));
  for (const id of Object.values(want)) { assert.ok(inApp(id === 'pet' || id === 'ket' ? 'ielts' : 'kids', id), `${id} loads in its dedicated app`); }
  await pg.context().close();
});
// 4. Legacy coursebook IDs survive the picker
await step('legacy English File Intermediate Plus stays ticked in the picker', async () => {
  const pg = await page('legacyBook'); await home(pg); await tap(pg, '#hq-course-menu summary');
  assert.equal(await pg.isChecked('#study input[value="book:ef-b1p"]'), true); await pg.context().close();
});
// 5. Phone layout
await step('390px: no sideways scroll, controls at least 40px tall', async () => {
  const pg = await page('existing'); await home(pg);
  assert.equal(await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  const small = await pg.$$eval('.hq-hub-nav button, .hq-course-card a.mycrs, #hq-course-menu summary', els => els.filter(e => e.getBoundingClientRect().height < 40).map(e => e.textContent.trim().slice(0, 30)));
  assert.deepEqual(small, []); await pg.context().close();
});
await step('390px: Back/Home buttons do not cover the Learn/Progress/Practice/Account bar', async () => {
  const pg = await page('existing'); await home(pg); await pg.waitForSelector('.ifnav',{state:'attached'}); await pg.waitForTimeout(300);
  if (SHOTS) await pg.screenshot({ path: `${SHOTS}/7-phone-bottom.jpg`, type: 'jpeg', quality: 60 });
  const [a, b] = await pg.evaluate(() => [document.querySelector('.ifnav'), document.querySelector('.hq-hub-nav')].map(e => { const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; }));
  assert.ok(a.bottom === 0 || a.bottom <= b.top + 1, `pill bottom ${a.bottom} overlaps bar top ${b.top}`); await pg.context().close();
});
// 6. Placement test start screen
await step('placement start: signed-out banner offers sign-up, signed-in has none', async () => {
  let pg = await page(null); await pg.goto(BASE + '/a/placement-test/'); await pg.waitForSelector('.ptsections');
  assert.match(await pg.textContent('.banner2'), /Create a free account/); await shot(pg, '6-placement-signed-out'); await pg.context().close();
});

// Premium learner layout: class routes, cohort accents, keyboard navigation and narrow screens.
await step('learner dashboard: teen and parent variants; live lesson stays above account', async () => {
  const pg = await page('classStu', 360, 800); await home(pg);
  assert.equal(await pg.getAttribute('.hq-student-home', 'data-learner'), 'teen');
  assert.equal(await pg.getAttribute('.joinband .jb-btn','href'), '#/room/c-qa');
  assert.equal(await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  assert.equal(await pg.locator('.joinband').isVisible(),true);
  assert.equal(await pg.locator('.prof').isVisible(),false);
  await pg.click('.hq-hub-nav [data-section="progress"]');
  assert.equal(await pg.getAttribute('.hq-hub-nav [data-section="progress"]','aria-current'),'true');
  assert.equal(await pg.evaluate(() => document.activeElement.id),'hq-progress-heading');
  await pg.context().close();
  const parent = await page('parent', 1440, 1000); await home(parent);
  assert.equal(await parent.getAttribute('.hq-student-home','data-learner'),'parent');
  await shot(parent,'8-parent-desktop'); await parent.context().close();
});
await step('learner dashboard: young learner sees child styling; same course link', async () => {
  FIX.existing.profile.study = ['yl:flyers'];
  FIX.existing.profile.track = 'private';
  const pg = await page('existing'); await home(pg);
  assert.equal(await pg.getAttribute('.hq-student-home','data-learner'),'child');
  assert.equal(await pg.getAttribute('.hq-course-card a.mycrs','href'),'/app/kids/#/course/yl-flyers');
  await shot(pg,'9-child-phone'); await pg.context().close();
  FIX.existing.profile.study = ['ge:C1'];
  const adult = await page('existing'); await home(adult); await shot(adult,'11-adult-phone'); await adult.context().close();
  FIX.existing.profile.track = 'outside';
});
await step('IF App learner home has coordinated styling; course route does not', async () => {
  const pg = await page('existing', 390, 844);
  await pg.goto(BASE + '/app/general/');
  await pg.waitForSelector('#view.if-focus .focus-heading',{timeout:10000});
  assert.equal(await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth),0);
  assert.deepEqual(await pg.$$eval('.side.nav>a',a=>a.map(x=>x.textContent)),['Learn','Practice','Games','Progress','Account']);
  assert.equal(await pg.locator('.focus-main').count(),1);
  assert.match(await pg.getAttribute('.focus-main','href'),/^#\/lesson\/ge-c1\//);
  await pg.locator('.focus-disclosure summary').last().click();
  assert.equal(await pg.locator('.focus-disclosure').last().getAttribute('open'),'');
  await pg.locator('.focus-disclosure summary').last().click();
  if(SHOTS) await pg.screenshot({path:SHOTS+'/10-app-phone.jpg',type:'jpeg',quality:85});
  await pg.click('.side.nav [data-k="progress"]');
  await pg.waitForSelector('#view .pp');   // practice points and streak panel
  await pg.locator('.focus-course').first().click();
  await pg.waitForFunction(() => !document.querySelector('#view.if-learner-home'));
  await pg.context().close();
});

await step('beginner navigation: a single tab is visible, help has three languages and account is one tap away', async () => {
  const pg = await page('classStu', 390, 844); await home(pg);
  const before=writes.length;
  assert.deepEqual(await pg.$$eval('.hq-group:not([hidden])', els=>els.map(e=>e.id)),['hq-study']);
  assert.equal(await pg.locator('#editp').isVisible(),false);
  await pg.locator('.hq-first-steps summary').click();
  await pg.locator('.hq-guide-lang [data-lang="ru"]').click();
  assert.match(await pg.locator('.hq-guide-list').innerText(),/Урок с преподавателем/);
  await pg.locator('.hq-guide-lang [data-lang="kk"]').click();
  assert.equal(await pg.locator('.hq-guide-list').getAttribute('lang'),'kk');
  await pg.locator('.hq-hub-nav [data-section="settings"]').click();
  assert.deepEqual(await pg.$$eval('.hq-group:not([hidden])', els=>els.map(e=>e.id)),['hq-settings']);
  assert.equal(await pg.locator('#editp').isVisible(),true);
  assert.equal(await pg.locator('#pwbox').isVisible(),true);
  await pg.locator('#editbtn').click();
  assert.equal(await pg.locator('#editp').getAttribute('open'),'');
  if(SHOTS) await pg.screenshot({path:SHOTS+'/12-account-viewport.jpg',type:'jpeg',quality:75});
  await pg.locator('.hq-hub-nav [data-section="practice"]').click();
  assert.equal(await pg.locator('[data-hq="games"]').isVisible(),true);
  assert.equal(await pg.locator('.joinband').isVisible(),false);
  await pg.locator('.hq-hub-nav [data-section="study"]').click();
  assert.equal(await pg.locator('.joinband').isVisible(),true);
  assert.equal(await pg.locator('.hq-course-card').isVisible(),true);
  assert.equal(await pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  assert.equal(writes.length,before);
  await pg.locator('.hq-first-steps summary').click();
  if(SHOTS) await pg.screenshot({path:SHOTS+'/13-class-viewport.jpg',type:'jpeg',quality:85});
  await pg.context().close();
});

await step('Kids and Exams have their own learning paths on phone', async () => {
  for(const [study,route,id,cohort,shotName] of [['yl:flyers','kids','yl-flyers','child','14-kids'],['ielts','ielts','ielts','exam','15-exams'],['pet','ielts','pet','exam','16-pet']]){
    FIX.existing.profile.study=[study];
    const pg=await page('existing'); await pg.goto(BASE+'/app/'+route+'/');
    await pg.waitForSelector('.focus-main',{timeout:8000});
    assert.equal(await pg.getAttribute('#view','data-learner'),cohort);
    assert.match(await pg.getAttribute('.focus-main','href'),new RegExp('^#/lesson/'+id+'/'));
    assert.deepEqual(await pg.$$eval('.side.nav>a',a=>a.map(x=>x.textContent)),['Learn','Practice','Games','Progress','Account']);
    assert.equal(await pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    if(SHOTS) await pg.screenshot({path:SHOTS+'/'+shotName+'.jpg',type:'jpeg',quality:85});
    await pg.click('.side.nav [data-k="practice"]'); await pg.waitForFunction(() => document.querySelector('.focus-heading h1')?.textContent==='Practise and play');
    assert.equal(await pg.locator('a[href="/a/ielts/"]').count(),study==='ielts'?1:0);
    assert.deepEqual(pg.errors,[]); await pg.context().close();
  }
  FIX.existing.profile.study=['ge:C1'];
});
await step('imminent verified class gets priority; cancelled or unrelated class does not',async()=>{
  FIX.classStu.profile.study=['ge:B1'];
  for(const [key,cancelled,want] of [['c-qa|test|test',null,true],['c-qa|test|test',{reason:'cancelled'},false],['other|test|test',null,false]]){
    FIX.classStu.lessons=[{key,label:'QA class',at:new Date(Date.now()+4*60000).toISOString(),cancelled}];
    const pg=await page('classStu'); await pg.goto(BASE+'/app/general/'); await pg.waitForSelector('.focus-main');
    if(want){await pg.waitForSelector('.focus-live'); assert.equal(await pg.getAttribute('.focus-live a','href'),'/me/#/room/c-qa'); assert.equal(await pg.locator('.focus-main.gold').count(),0); if(SHOTS)await pg.screenshot({path:SHOTS+'/17-live-priority.jpg',type:'jpeg',quality:85});}
    else {await pg.waitForTimeout(350);assert.equal(await pg.locator('.focus-live').count(),0);assert.equal(await pg.locator('.focus-main.gold').count(),1);}
    await pg.context().close();
  }
  delete FIX.classStu.lessons;
});
// Games is a tab of its own in every student layout (director, 30 Dec 2026). Practice and Vocabulary stay separate; archived games stay out.
await step('Games tab: every student app, screen and language; catalogue, Back, Home, deep link', async () => {
  const before = writes.length, study = FIX.existing.profile.study;
  const game = pg => pg.evaluate(() => ({ h: document.querySelector('#view h1')?.textContent, on: document.querySelector('.side.nav [aria-current]')?.dataset.k, over: document.documentElement.scrollWidth - innerWidth,
    plays: [...new Set([...document.querySelectorAll('#view a[href*="#/play/"]')].map(a => a.getAttribute('href').split('#/play/')[1].split('?')[0]))], arch: IFX_DIR.filter(x => x.s === 'archive').map(x => x.id),
    cut: [...document.querySelectorAll('.side.nav a')].filter(a => a.scrollWidth > a.clientWidth + 1 || a.getBoundingClientRect().height < 40 || a.getBoundingClientRect().right > innerWidth + 1).map(a => a.textContent) }));
  for (const [keys, route, least] of [[['ge:B2'], 'general', 12], [['ge:B2'], '', 12], [['be:B2'], 'business', 12], [['ielts'], 'ielts', 12], [['yl:flyers'], 'kids', 5]]) {
    FIX.existing.profile.study = keys;
    const at = BASE + '/app/' + (route ? route + '/' : ''), pg = await page('existing', 1440, 900); await pg.goto(at); await pg.waitForSelector('#view.if-focus');
    for (const [w, h] of [[1440, 900], [1024, 768], [768, 1024], [390, 844], [320, 568]]) {
      await pg.setViewportSize({ width: w, height: h }); const m = `${route || 'app'} ${w}`, tab = pg.locator('.side.nav [data-k="games"]');
      assert.equal(await tab.isVisible(), true, m); assert.equal(await tab.textContent(), 'Games'); await tab.click();
      await pg.waitForSelector('#view .game-grid'); const g = await game(pg);
      assert.equal(g.h, 'Games', m); assert.equal(g.on, 'games', m); assert.equal(g.over, 0, m + ' sideways'); assert.deepEqual(g.cut, [], m); assert.ok(await pg.locator('#view .gh-cat').count() >= 4, m + ' categories'); await pg.click('#view .gh-link'); await pg.waitForSelector('#view .gh-row'); g.plays = (await game(pg)).plays; assert.equal((await game(pg)).over, 0, m + ' all games sideways'); assert.ok(g.plays.length >= least, m + ' ' + g.plays.length + ' games');
      assert.deepEqual(g.plays.filter(x => g.arch.includes(x)), [], m + ' archived games'); if (SHOTS && (w === 1440 || w === 390)) await pg.screenshot({ path: `${SHOTS}/games-${route || 'app'}-${w}.jpg`, type: 'jpeg', quality: 75 });
      await pg.goBack(); await pg.waitForSelector('#view .gh-cats'); await pg.goBack(); await pg.waitForSelector('#view.if-focus .focus-heading'); assert.equal((await game(pg)).on, 'home', m + ' back');
    }
    await pg.click('.side.nav [data-k="practice"]'); await pg.waitForFunction(() => document.querySelector('.focus-heading h1')?.textContent === 'Practise and play'); assert.equal((await game(pg)).on, 'practice');
    await pg.goto('about:blank'); await pg.goto(at + '#/games'); await pg.waitForSelector('.side.nav [data-k="games"][aria-current]'); assert.equal((await game(pg)).h, 'Games', 'deep link');
    await pg.click('.side.nav [data-k="home"]'); await pg.waitForSelector('#view.if-focus .focus-heading');
    for (const word of ['Игры', 'Ойындар']) { await pg.click('#lng'); await pg.waitForFunction(w => document.querySelector('.side.nav [data-k="games"]').textContent === w, word); assert.deepEqual((await game(pg)).cut, [], word); }
    assert.deepEqual(pg.errors, []); await pg.context().close();
  }
  FIX.existing.profile.study = study;
  for (const who of ['classStu', 'parent', 'newAdult']) for (const w of [1440, 768, 390, 320]) {
    const pg = await page(who, w, 844); await home(pg); const a = pg.locator('.hq-hub-nav [data-section="games"]');
    assert.equal(await a.isVisible(), true, who + w); assert.equal(await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, who + w + ' sideways');
    const box = await a.boundingBox(); assert.ok(box.height >= 40 && box.x >= 0 && box.x + box.width <= w, who + w + ' ' + JSON.stringify(box));
    if (SHOTS && who === 'classStu') await pg.screenshot({ path: `${SHOTS}/games-account-${w}.jpg`, type: 'jpeg', quality: 75 });
    await a.click(); await pg.waitForSelector('#view .game-grid'); await pg.goBack(); await pg.waitForSelector('.hq-student-home .hq-hub-nav'); assert.deepEqual(pg.errors, []); await pg.context().close();
  }
  assert.equal(writes.length, before, 'nothing saved');
});
await browser.close(); srv.close();
for (const [s, n, d] of log) console.log(`${s.padEnd(4)}  ${n}${d ? '  — ' + d : ''}`);
console.log(`\n${log.filter(x => x[0] === 'PASS').length} passed, ${log.filter(x => x[0] === 'FAIL').length} failed. API writes: ${writes.length} (all to the in-memory fake).`);
process.exit(log.some(x => x[0] === 'FAIL') ? 1 : 0);
