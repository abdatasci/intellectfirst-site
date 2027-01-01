// IELTS "The language of change" (ielts/u1/v) in the new design, inside the real IF English app (24 Dec 2026).
// Made-up accounts only: every /api call is answered here, nothing reaches the site, no recording is made.
// Run: node scripts/build.mjs && node tests/qa/ielts-change/run.mjs [--shots=/tmp/ielts-shots]
//   PLAYWRIGHT=<module exporting chromium> if 'playwright' is not importable from here.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const ROOT = path.resolve('dist'), SHOTS = (process.argv.find(a => a.startsWith('--shots=')) || '').slice(8); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, ok)); const B = `http://localhost:${srv.address().port}`, APP = B + '/app/', L = '#/lesson/ielts/u1/v', MAP = '#/course/ielts';
const NONE = 'Unemployment remained stable at 5%.';   // one example sentence has no kept recording
const WAV = Buffer.from('UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=', 'base64');
let bad = 0, n = 0; const ok = (c, m) => { n++; console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const STAFF = { user: { id: 'fx-teacher-1', email: 'teacher1@example.test', name: 'Test Teacher' }, profile: { role: 'teacher', name: 'Test Teacher', track: 'staff', study: ['ielts'] }, access: 'staff', membership: null };
const USER = { user: { id: 'fx-learner-1', email: 'learner1@example.test', name: 'Test Learner' }, profile: { role: 'guest', name: 'Test Learner', track: 'self', study: ['ielts'] }, access: 'member', membership: null };
const br = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });

async function page(o = {}) {
  const c = await br.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, permissions: o.mic ? ['microphone'] : [], reducedMotion: o.reduced || 'no-preference' });
  const pg = await c.newPage(); pg.log = []; pg.err = []; pg.put = []; pg.act = []; pg.server = o.server || null;
  pg.on('pageerror', e => pg.err.push(String(e)));
  await pg.addInitScript(() => {
    // the site's voice.js unlocks sound on the first tap with a silent clip and an empty utterance: those are not counted
    window.__sp = 0; try { const o = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { if (u && u.text) window.__sp++; o(u); }; } catch (e) {}
    window.__au = 0; const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (!/^data:/.test(this.src)) window.__au++; return pl.call(this); };
    window.__live = 0; if (navigator.mediaDevices) { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = c => g(c).then(st => { st.getTracks().forEach(t => { window.__live++; const s = t.stop.bind(t); t.stop = () => { if (t.readyState === 'live') window.__live--; s(); }; }); return st; }); }
  });
  await pg.route(u => !u.href.startsWith(B), r => r.abort());
  await pg.route(B + '/api/**', async r => {
    const u = new URL(r.request().url()), m = r.request().method(); pg.log.push([m, u.pathname + u.search]);
    const j = (b, s = 200) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(b) });
    if (u.pathname === '/api/voice') return u.searchParams.get('t') === NONE ? j({ error: 'not-saved' }, 404) : r.fulfill({ body: WAV, contentType: 'audio/wav' });
    if (!o.signed) return j({ error: 'auth' }, 401);
    if (u.pathname === '/api/school/me') return j(o.staff ? STAFF : USER);
    if (u.pathname === '/api/school/app/progress' && m === 'GET') return j({ progress: pg.server });
    if (u.pathname === '/api/school/app/progress' && m === 'PUT') { const b = JSON.parse(r.request().postData()); pg.put.push(b); pg.server = b; return j({ ok: true }); }
    if (u.pathname === '/api/school/app/activity') { pg.act.push(JSON.parse(r.request().postData())); return j({ ok: true }); }
    return j({}, 404);
  });
  if (o.local) await pg.addInitScript(s => { if (!sessionStorage.getItem('__seeded')) { localStorage.setItem('ifx.v1', s); sessionStorage.setItem('__seeded', 1); } }, JSON.stringify(o.local));
  await pg.goto(APP + (o.hash || L)); if ((o.hash || L) === L) await pg.waitForSelector('.lesson >> h1'); return pg;
}
const S = pg => pg.evaluate(() => JSON.parse(localStorage.getItem('ifx.v1')));
const step = pg => pg.locator('.stage').getAttribute('data-step');
const steps = pg => pg.evaluate(() => window.IXC_STEPS.map(s => ({ id: s.id, k: s.k, s: s.s || 0, a: s.a, bank: s.bank || [], bad: s.bad, fix: s.fix || [], w: s.w || '', word: s.word || '', items: s.items || [] })));
async function play(pg, wrong = []) {   // every screen; steps in `wrong` get a wrong first answer
  const seen = [], ST = Object.fromEntries((await steps(pg)).map(s => [s.id, s]));
  while (await pg.locator('.lesson:not(.end)').count()) {
    const i = await step(pg), rep = await pg.locator('.eyebrow', { hasText: 'One more try' }).count(), w = wrong.includes(i) && !rep, s = ST[i]; seen.push(i + (rep ? '~r' : ''));
    if (s.k === 'mc') await pg.click(`.opt[data-k='${w ? (s.a + 1) % await pg.locator('.opt').count() : s.a}']`);
    else if (s.k === 'slots') { for (const x of (w ? s.bank.filter(y => !s.a.includes(y)).concat([...s.a].reverse()) : s.a).slice(0, s.a.length)) await pg.click(`.chip[data-b='${x}']`); await pg.click('#nx'); }
    else if (s.k === 'order') { const ws = s.a.replace(/\.$/, '').split(' '); for (const x of (w ? [...ws].reverse() : ws)) await pg.click(`#bank .chip[data-b='${s.bank.indexOf(x)}']`); await pg.click('#nx'); }
    else if (s.k === 'repair') { await pg.click(`.tok[data-w='${s.bad}']`); await pg.click(`[data-f='${w ? s.fix.find(f => f !== s.a) : s.a}']`); await pg.click('#nx'); }
    else if (s.k === 'type') { await pg.fill('#ti', w ? 'zzz' : s.a[0]); await pg.keyboard.press('Enter'); }
    if (['mc', 'slots', 'order', 'repair', 'type'].includes(s.k) && !await pg.locator(w ? '#foot.bad' : '#foot.good').count()) throw new Error('feedback ' + i);
    await pg.click('#nx');
  }
  return seen;
}
const RUNKEY = pg => pg.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('ifx.run.')));
const seed = (pg, i, ans = {}) => pg.evaluate(([i, ans]) => { const k = Object.keys(localStorage).find(k => k.startsWith('ifx.run.')), q = window.IXC_STEPS.map(s => s.id); localStorage.setItem(k, JSON.stringify({ v: 1, key: 'ielts/u1/v', i: i === 'end' ? q.length : typeof i === 'string' ? q.indexOf(i) : i, queue: q, ans, t0: 1 })); }, [i, ans]);
async function reopen(pg) { await pg.evaluate(m => { location.hash = m; }, MAP); await pg.waitForFunction(() => !document.querySelector('#ixc-host')); await pg.evaluate(l => { location.hash = l; }, L); await pg.waitForSelector('.lesson >> h1'); }

console.log('-- the live course, the canonical address');
let pg = await page({ signed: true });
ok(await pg.evaluate(() => location.hash) === L, 'opens at the existing address ' + L);
const ST = await steps(pg), words = ['increase', 'decline', 'fluctuate', 'peak', 'remain stable', 'sharply', 'gradually', 'overall'];
const taught = new Set(ST.map(s => s.word).concat(ST.flatMap(s => s.items.map(i => i[0])))); ok(words.every(w => taught.has(w)), 'all eight words of app/courses/ielts.js are taught');
ok(ST.filter(s => s.s).every(s => words.includes(s.w)), 'every scored task tests a lesson word');
ok(await pg.evaluate(() => !!document.querySelector('#ixc-host').shadowRoot && !document.querySelector('link[href*="ielts-change/lesson.css"]')), 'the lesson styles live in a shadow root, none in the page');
ok(await pg.locator('#bk').isDisabled(), 'no Back on the first screen');

console.log('-- signed-in account: finish once, XP, streak, account progress');
pg = await page({ signed: true, server: { xp: 500, streak: 0, last: '', done: { 'ielts/u1/g': { score: 80, at: 5 } }, words: {}, today: { d: '', xp: 0 } } });
ok(await pg.evaluate(() => JSON.parse(localStorage.getItem('ifx.v1')).xp) === 500, 'account progress loaded first (500 XP)');
const seen = await play(pg, ['q-by', 'r-peak']); const NS = ST.filter(s => s.s).length;
ok(seen.length === ST.length + 2 && seen.slice(-2).join() === 'q-by~r,r-peak~r', 'missed tasks come back once at the end');
const sc = Math.round((NS - 2) / NS * 100), xp1 = 10 + Math.round(sc / 20); let s1 = await S(pg);
ok(s1.done['ielts/u1/v'].score === sc && s1.xp === 500 + xp1 && s1.streak === 1 && words.every(w => s1.words[w]), `first finish: ${sc}%, +${xp1} XP, streak 1, 8 words`);
ok(await pg.locator('.kpis').innerText().then(t => t.includes('+' + xp1) && t.includes(sc + '%')), 'end screen shows the same XP and score');
await pg.waitForTimeout(1900); ok(pg.put.length >= 1 && pg.put.at(-1).done['ielts/u1/v'].score === sc && pg.put.at(-1).xp === 500 + xp1, 'the account gets the result (PUT /api/school/app/progress)');
await pg.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await pg.waitForTimeout(300);
const evs = () => pg.act.flatMap(a => a.ev || []).filter(e => e.id === 'ielts/u1/v'); ok(evs().length === 1 && evs()[0].s === sc, 'one finished-lesson event for the teacher activity list');
await pg.reload(); await pg.waitForSelector('.lesson.end'); await pg.waitForTimeout(1900); ok((await S(pg)).xp === 500 + xp1 && evs().length === 1, 'reloading the end screen: no second XP, no second event');
await pg.click('#again'); const rv = await play(pg); ok(rv.join() === 'q-by~r,r-peak~r' && (await S(pg)).xp === 500 + xp1, 'review repeats only the missed tasks, without XP');
await pg.click('#done'); await pg.waitForFunction(m => location.hash === m && !document.querySelector('#ixc-host'), MAP); ok(!await pg.locator('#ixc-host').count(), 'Finish goes to the course map');
ok(await pg.evaluate(k => localStorage.getItem(k), (await RUNKEY(pg))[0] || 'x') === null, 'Finish clears the saved place');
await pg.evaluate(l => { location.hash = l; }, L); await pg.waitForSelector('.lesson >> h1'); ok(await step(pg) === 'd-increase', 'a finished lesson starts again from the beginning');
await play(pg); s1 = await S(pg); ok(s1.xp === 500 + xp1 + 4 + 5 && s1.done['ielts/u1/v'].score === 100 && s1.streak === 1, 'practise again: +9 XP (as every app lesson), best score kept, same-day streak unchanged');
ok(!pg.err.length, 'no page errors ' + pg.err.slice(0, 1));

console.log('-- double taps cannot finish twice');
pg = await page({ signed: true, server: { xp: 0, streak: 0, last: '', done: {}, words: {}, today: { d: '', xp: 0 } } });
const last = ST.at(-1); await seed(pg, ST.length - 1); await reopen(pg); await pg.fill('#ti', last.a[0]); await pg.keyboard.press('Enter');
await pg.evaluate(() => { const b = document.querySelector('#ixc-host').shadowRoot.querySelector('#nx'); b.click(); b.click(); b.click(); });
await pg.waitForSelector('.lesson.end'); const x2 = (await S(pg)).xp, one = 10 + Math.round(Math.round(1 / NS * 100) / 20); ok(x2 === one && (await S(pg)).today.xp === one, `three taps on the last Continue: one XP award (${x2})`);

console.log('-- yesterday\'s streak, guest vs account places');
const day = d => new Date(d.getTime() + 5 * 3600e3).toISOString().slice(0, 10), y = day(new Date(Date.now() - 864e5));
pg = await page({ signed: true, server: { xp: 240, streak: 6, last: y, today: { d: y, xp: 30 }, done: { 'ielts/u1/v': { score: 95, at: 1 } }, words: {} } });
await play(pg); s1 = await S(pg); ok(s1.streak === 7 && s1.done['ielts/u1/v'].score === 100 && s1.xp === 240 + 4 + 5, 'returning learner (done before at 95%): streak 6 → 7, +9 XP, new best 100%');
const k1 = await RUNKEY(pg); ok(k1.length === 1 && /^ifx\.run\.u[0-9a-z]+\.ielts\/u1\/v$/.test(k1[0]) && !k1[0].includes('fx-learner') && !k1[0].includes('@'), 'the saved place is per account, keyed by a short code (no name or e-mail)');
const pgG = await page({}); await pgG.click('#nx'); const kg = await RUNKEY(pgG); ok(kg.length === 1 && kg[0] === 'ifx.run.guest.ielts/u1/v', 'a visitor without an account keeps a separate place');

console.log('-- back, leave, resume');
pg = await page({ signed: true });
await pg.click('#nx'); await pg.click('#nx'); await pg.click(".opt[data-k='1']"); await pg.click('#nx'); ok(await step(pg) === 'say', 'Next moves one screen');
await pg.click('#bk'); ok(await step(pg) === 'q-stress' && await pg.locator('.opt:disabled').count() === 2 && await pg.locator('#foot.bad').count() === 1, 'Back shows the answer given; it cannot be changed');
await pg.click('#nx'); await pg.click('#nx'); await pg.reload(); await pg.waitForSelector('.lesson >> h1'); ok(await step(pg) === 'd-decline', 'reload: the same screen');
await pg.click('#px'); await pg.waitForFunction(m => location.hash === m && !document.querySelector('#ixc-host'), MAP); ok(!await pg.locator('#ixc-host').count() && !await pg.evaluate(() => document.body.classList.contains('in-lesson')), 'the close button leaves to the course map, the app frame comes back');
await pg.evaluate(l => { location.hash = l; }, L); await pg.waitForSelector('.lesson >> h1'); ok(await step(pg) === 'd-decline', 'opening the lesson again resumes the saved screen');
await pg.goBack(); await pg.waitForFunction(() => !document.querySelector('#ixc-host')); ok(true, 'the browser Back button leaves the lesson');
await seed(pg, 3); await pg.evaluate(() => { const k = Object.keys(localStorage).find(k => k.startsWith('ifx.run.')); localStorage.setItem(k, '{"v":1,"i":99}'); }); await reopen(pg); ok(await step(pg) === 'd-increase' && !pg.err.length, 'a damaged saved place starts a clean run');
await seed(pg, 'write'); await reopen(pg); await pg.fill('#ta', 'Overall, car use fell from 34'); ok(await pg.locator('.checks .on').count() === 3, 'writing: three of four points found');
await pg.reload(); await pg.waitForSelector('#ta'); ok(await pg.inputValue('#ta') === 'Overall, car use fell from 34', 'the draft text is kept');

console.log('-- inside the Telegram app: its Back button leaves the lesson');
{ const c = await br.newContext({ viewport: { width: 390, height: 844 } }), tg = await c.newPage(); tg.err = [];
  tg.on('pageerror', e => tg.err.push(String(e)));
  await tg.addInitScript(() => { window.Telegram = { WebApp: { initData: 'fx-telegram-test', ready() {}, expand() {}, BackButton: { onClick(f) { window.__bb = f; }, show() { window.__bbShown = 1; }, hide() { window.__bbShown = 0; } } } }; });
  await tg.route(u => !u.href.startsWith(B), r => r.abort());
  await tg.route(B + '/api/**', r => { const u = new URL(r.request().url()); if (u.pathname === '/api/school/me') return r.fulfill({ contentType: 'application/json', body: JSON.stringify(USER) }); if (u.pathname === '/api/school/app/progress' && r.request().method() === 'GET') return r.fulfill({ contentType: 'application/json', body: '{"progress":null}' }); return r.fulfill({ contentType: 'application/json', body: '{}' }); });
  await tg.goto(APP + L); await tg.waitForSelector('.lesson >> h1'); await tg.click('#nx');
  ok(await tg.evaluate(() => window.__bbShown === 1 && typeof window.__bb === 'function'), 'Telegram Back button is shown in the lesson');
  await tg.evaluate(() => window.__bb()); await tg.waitForFunction(m => location.hash === m && !document.querySelector('#ixc-host'), MAP);
  ok(true, 'Telegram Back leaves to the course map'); await tg.evaluate(l => { location.hash = l; }, L); await tg.waitForSelector('.lesson >> h1');
  ok(await step(tg) === 'd-stress' && !tg.err.length, 'and the lesson resumes on the same screen');
  await c.close(); }

console.log('-- sound: kept recordings only, words shown when there is none');
pg = await page({ signed: true }); ok(await pg.evaluate(() => __au) === 0, 'no sound before a tap');
await pg.click('.snd.big'); await pg.waitForTimeout(300); ok(await pg.evaluate(() => __au) === 1 && !await pg.locator('.tx').count(), 'a kept recording plays on tap');
await pg.click('.snd.big'); await pg.click('.snd.big'); await pg.waitForTimeout(200); ok(pg.log.filter(x => x[1].startsWith('/api/voice')).length === 1, 'each recording is fetched once (cached)');
await seed(pg, 'd-stable'); await reopen(pg); await pg.click('.ex .snd'); await pg.waitForSelector('.tx'); ok((await pg.locator('.tx').innerText()).includes(NONE), 'missing recording: the words are shown (transcript)');
ok(pg.log.filter(x => x[1].startsWith('/api/voice')).every(x => /[?&]peek=1/.test(x[1]) && /[?&]v=am/.test(x[1])), 'every sound request only asks for a kept recording (peek=1, one saved voice)');
ok(await pg.evaluate(() => __sp) === 0, "the browser's own voice is never used");
const code = fs.readFileSync('app/lessons/ielts-change/lesson.js', 'utf8'); ok(!/speechSynthesis|\/api\/stt|autoplay=|\.autoplay/.test(code), 'no browser voice, no speech service, no autoplay in the lesson code');
pg = await page({ signed: true, hash: L + '?audio=off' }); await pg.waitForSelector('.lesson >> h1'); await pg.click('.snd.big'); await pg.waitForSelector('.tx'); await play(pg); ok(await pg.locator('.lesson.end').count() === 1, 'the lesson can be finished with no sound at all');

console.log('-- microphone: optional, always switched off');
pg = await page({ signed: true, hash: L + '?mic=denied' }); await pg.waitForSelector('.lesson >> h1'); for (const x of ['#nx', '#nx', ".opt[data-k='0']", '#nx', '#rec']) await pg.click(x);
ok((await pg.locator('#rm').innerText()).includes('The microphone is off') && await pg.locator('#rec').isHidden() && await pg.isEnabled('#nx'), 'blocked microphone: clear message, the lesson goes on');
pg = await page({ signed: true, mic: true }); for (const x of ['#nx', '#nx', ".opt[data-k='0']", '#nx']) await pg.click(x); ok(await pg.locator('#nx').innerText() === 'Skip', 'speaking can be skipped');
await pg.click('#rec'); await pg.waitForTimeout(600); ok(await pg.evaluate(() => __live) === 1, 'recording: the microphone is on');
await pg.click('#rec'); await pg.waitForSelector('#mine:visible'); ok(await pg.evaluate(() => __live) === 0 && !pg.log.some(x => x[1].includes('stt')), 'stop: the microphone is off, the recording stays on the phone');
await pg.click('#rec'); await pg.waitForTimeout(500); ok(await pg.evaluate(() => __live) === 1, 'recording again'); await pg.click('#px'); await pg.waitForTimeout(400); ok(await pg.evaluate(() => __live) === 0, 'leaving the lesson while recording switches the microphone off');
await pg.evaluate(l => { location.hash = l; }, L); await pg.waitForSelector('#rec'); await pg.click('#rec'); await pg.waitForTimeout(500); await pg.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }); await pg.waitForTimeout(400);
ok(await pg.evaluate(() => __live) === 0, 'switching to another app while recording switches the microphone off');

console.log('-- English only, styles kept apart, other lessons and the mock tests unchanged');
pg = await page({ signed: true }); const txt = []; for (let i = 0; i < ST.length; i++) { await seed(pg, i); await reopen(pg); txt.push(await pg.locator('#app').innerText()); }
ok(!txt.some(t => /[\u0400-\u04FF]/.test(t)) && !txt.some(t => /Show Russian/.test(t)), 'English only: no Russian on any screen');
await pg.evaluate(m => { location.hash = m; }, MAP); await pg.waitForSelector('.top'); ok(await pg.evaluate(() => !document.querySelector('style#ixccss') || document.querySelector('style#ixccss').textContent.trim().startsWith('.ixc-host{')), 'the only page-level rule is for the lesson holder (.ixc-host)');
await pg.evaluate(() => { location.hash = '#/lesson/ielts/u1/g'; }); await pg.waitForSelector('.player'); ok(!await pg.locator('#ixc-host').count(), 'the next IELTS lesson (grammar) still opens in the usual player');
await pg.evaluate(l => { location.hash = l + '?teach=1'; }, L); await pg.waitForSelector('.lesson >> h1'); ok(await pg.locator('#ixc-host').count() === 1, 'a learner who adds ?teach=1 still gets the new lesson');
const pgT = await page({ signed: true, staff: true, hash: '#/course/ielts' }); await pgT.waitForTimeout(800); await pgT.evaluate(l => { location.hash = l + '?teach=1'; }, L); await pgT.waitForSelector('.player'); ok(!await pgT.locator('#ixc-host').count(), 'a teacher\'s teach mode keeps the usual player for presenting');
ok(!pg.err.length, 'no page errors ' + pg.err.slice(0, 1));

pg = await page({ signed: true, hash: '#/courses' }); await pg.goto(B + '/app/ielts/' + L); await pg.waitForSelector('.lesson >> h1'); ok(await step(pg) === 'd-increase' && !pg.err.length, 'the IF IELTS app (/app/ielts/) opens the same lesson');
console.log('-- mock tests: same code, same result');
import { execSync } from 'node:child_process';
const fnText = (src, name) => { const i = src.indexOf('  function ' + name + '('); return src.slice(i, src.indexOf('\n  }\n', i)); };
const mainSrc = execSync('git show origin/main:app/ifx.js', { encoding: 'utf8', maxBuffer: 1 << 26 }), nowSrc = fs.readFileSync('app/ifx.js', 'utf8');
const still = t => t.replace("behavior: calm() ? 'auto' : 'smooth'", "behavior: 'smooth'");   // the only difference allowed: no sliding when the device asks for less motion
ok(still(fnText(mainSrc, 'drawMock')) === still(fnText(nowSrc, 'drawMock')), 'the mock-test player (drawMock) is unchanged, apart from the reduce-motion setting');
ok(!execSync('git diff --name-only origin/main -- a/ ielts/ app/courses/', { encoding: 'utf8' }).trim(), 'no IELTS mock or practice-test page and no course file changed (a/, ielts/, app/courses/)');
pg = await page({ signed: true, hash: '#/courses' }); await pg.goto(B + '/app/lingo/#/lesson/es-a1/t1/t'); await pg.waitForSelector('.mopt');
const nq = await pg.locator('.mq').count(); const keys = await pg.evaluate(() => { const r = []; document.querySelectorAll('.mq').forEach((q, i) => r.push(i)); return r; });
for (const i of keys) await pg.click(`.mopt[data-q='${i}'][data-k='0']`); await pg.click('#msub'); await pg.waitForSelector('.done-box');
const ms = await S(pg), md = ms.done['es-a1/t1/t']; ok(md && ms.xp === 10 + Math.round(md.score / 20) && ms.streak === 1, `a mock test still finishes the usual way: ${nq} questions, ${md && md.score}%, +${ms.xp} XP, streak 1`);
ok(!pg.err.length, 'no page errors in the mock test ' + pg.err.slice(0, 1));

console.log('-- phone and desktop layout');
const AX = () => { const R = document.querySelector('#ixc-host').shadowRoot, v = e => e.checkVisibility({ visibilityProperty: true }), out = [];
  R.querySelectorAll('button,a,input,textarea').forEach(e => { if (!v(e)) return; const r = e.getBoundingClientRect(), nm = (e.getAttribute('aria-label') || e.innerText || (e.labels && e.labels[0] && e.labels[0].innerText) || '').trim(); if (!nm) out.push('no name ' + e.outerHTML.slice(0, 60)); if (r.height < 44 || r.width < 44) out.push('small ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + nm); });
  if (R.querySelectorAll('h1').length !== 1) out.push('h1 count'); const h = document.querySelector('#ixc-host'); if (h.scrollWidth > h.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth) out.push('sideways scroll'); return out; };
for (const [w, h, nm] of [[390, 844, 'phone'], [360, 640, 'small-phone'], [1280, 800, 'desktop']]) {
  pg = await page({ signed: true, w, h }); let iss = [];
  for (let i = 0; i < ST.length; i++) { await seed(pg, i); await reopen(pg); await pg.waitForTimeout(300); iss.push(...(await pg.evaluate(AX)).map(x => ST[i].id + ': ' + x)); if (SHOTS && ['d-increase', 'q-fluctuate', 'q-fromto', 'say', 'write'].includes(ST[i].id)) await pg.screenshot({ path: `${SHOTS}/${nm}-${ST[i].id}.png` }); }
  await seed(pg, 'end', Object.fromEntries(ST.filter(s => s.s).map((s, k) => [s.id, { ok: k % 3 > 0, v: 0 }]))); await reopen(pg); await pg.waitForSelector('.lesson.end'); await pg.waitForTimeout(500); iss.push(...(await pg.evaluate(AX)).map(x => 'end: ' + x)); if (SHOTS) await pg.screenshot({ path: `${SHOTS}/${nm}-end.png` });
  ok(!iss.length, `${nm} ${w}x${h}: names, 44px targets, one heading, no sideways scroll on ${ST.length + 1} screens ${[...new Set(iss)].slice(0, 5)}`);
}
pg = await page({ signed: true, reduced: 'reduce' }); ok(!await pg.locator('.chart.draw').count(), 'reduced motion: the finished chart, no animation');
ok(await pg.evaluate(() => ![...document.scripts].some(s => /three|babylon|gltf|model-viewer/i.test(s.src)) && !document.querySelector('canvas')), 'no 3D library and no canvas at run time');
await br.close(); srv.close();
console.log(`\n${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
