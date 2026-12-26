// The demo speaking session (demo/speaking-room/), tested on the built site. Made-up people only; nothing leaves this computer.
//   node scripts/build.mjs && NODE_PATH=$(npm root -g) node tests/qa/speaking-demo/run.mjs [folder for screenshots]
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../../../', import.meta.url).pathname, out = process.argv[2]; if (out) mkdirSync(out, { recursive: true });
const json = (f) => JSON.parse(readFileSync(root + f, 'utf8'));
const D = json('demo/speaking-room/session.json'), G = json('demo/speaking-room/teacher.json'), OLD = json('online/speaking-decks.json')['ge-b1/u1'];
let ok = 0, bad = 0; const t = (name, v, more = '') => { v ? ok++ : bad++; if (!v) console.log('FAIL', name, more); };

// 1. the lesson itself
t('30 minutes', D.activities.reduce((a, x) => a + x.mins, 0) === 30);
t('3+5+5+6+7+4', D.activities.map((a) => a.mins).join() === '3,5,5,6,7,4');
t('student speaks 65%', D.activities.reduce((a, x) => a + x.talk, 0) / 30 === 0.65);
for (const p of [...D.activities.flatMap((a) => a.prompts), ...D.extras]) t('3 follow-ups, easier and harder: ' + p.q, p.follow.length >= 3 && p.easier && p.stretch);
for (const a of D.activities) t('output and guide: ' + a.id, a.output && ['say', 'listen', 'quiet', 'fast', 'time'].every((k) => G.activities[a.id][k]));
t('same unit, title and words as the current room', D.id === 'ge-b1/u1' && D.title === OLD.title && D.words.join() === OLD.words.join());
const all = [...D.activities.flatMap((a) => a.prompts), ...D.extras].flatMap((p) => [p.q, p.easier, p.stretch, ...p.follow]);
t('no question twice, none from the old deck', new Set(all).size === all.length && !all.some((q) => [...OLD.warm, ...OLD.discuss].includes(q)));

const mt = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png' };
const srv = http.createServer((q, r) => { let p = root + 'dist' + decodeURIComponent(q.url.split('?')[0]); if (existsSync(p) && statSync(p).isDirectory()) p += 'index.html'; if (!existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mt[p.split('.').pop()] || 'application/octet-stream' }); r.end(readFileSync(p)); });
await new Promise((y) => srv.listen(0, y)); const base = `http://localhost:${srv.address().port}/demo/speaking-room/`;
const b = await chromium.launch(), errs = [];
async function open(ctx, view = '', w = 1440, h = 900, clock) {
  const p = await ctx.newPage(); p.reqs = []; await p.setViewportSize({ width: w, height: h });
  p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) errs.push(m.text()); }); p.on('request', (r) => p.reqs.push(r.url()));
  await p.route(/googleapis|gstatic/, (r) => r.abort());
  await p.addInitScript(() => { window.__used = []; const n = navigator.mediaDevices; if (n) n.getUserMedia = () => { window.__used.push('camera'); return Promise.reject(new Error('no')); }; const s = Storage.prototype.setItem; Storage.prototype.setItem = function (...a) { window.__used.push('storage'); return s.apply(this, a); }; });
  if (clock) await p.clock.install({ time: new Date('2026-12-25T10:00:00Z') });
  await p.goto(base + view); await p.waitForSelector('#sslide h3', { state: 'attached' }); return p;
}
const txt = (p, q) => p.locator(q).innerText(), secrets = [...Object.values(G.activities).flatMap((g) => Object.values(g)), G.sample.private];

const run = {
  async moving() {
    const c = await b.newContext(), p = await open(c);
    t('starts on the opener, Back is off', await p.locator('#back').isDisabled() && (await txt(p, '#sslide h3')) === D.activities[0].title);
    t('follow-ups closed at the start', !(await p.locator('#fol').evaluate((e) => e.open)));
    for (let i = 0; i < 6; i++) {
      const a = D.activities[i]; if (i) await p.click('#next');
      const s = await txt(p, '#S');
      t(a.id + ': both screens', s.includes(a.title) && (await txt(p, '#tslide')).includes(a.title));
      t(a.id + ': the goal is on the screen', s.includes(a.output));
      t(a.id + ': no teacher notes on the student screen', !secrets.some((x) => s.includes(x)) && !s.includes('Follow-up questions') && !s.includes('Extra activities'));
      t(a.id + ': pictures load', await p.locator('#S .slide img').evaluateAll((l) => l.every((x) => x.complete && x.naturalWidth > 1000 && x.alt.length > 40)));
      for (let n = 1; n < a.prompts.length; n++) { await p.click(`[data-q="${n}"]`); t(a.id + ' question ' + (n + 1), (await txt(p, '#S .q')) === a.prompts[n].q); }
    }
    t('Next is off at the end', await p.locator('#next').isDisabled());
    await p.click('#back'); t('Back', (await txt(p, '#sslide h3')) === D.activities[4].title);
    await p.click('[data-go="1"]'); t('jump to a part', (await txt(p, '#sslide h3')) === D.activities[1].title);
    await p.click('#fol summary'); const f = D.activities[1].prompts[0]; t('five steps in the ladder', await p.locator('#folb li').count() === 5);
    for (const q of [f.easier, ...f.follow, f.stretch]) { await p.locator('#folb li', { hasText: q }).locator('button').click(); t('shown: ' + q, (await txt(p, '#S .push')).includes(q) && (await p.locator('#said').textContent()) === q); }
    await p.locator('#folb li', { hasText: f.stretch }).locator('button').click(); t('hidden again', await p.locator('#S .push').count() === 0);
    await p.click('#exd summary');
    for (const e of D.extras) { await p.click(`[data-ex="${e.id}"]`); const s = await txt(p, '#S'); t('extra: ' + e.id, s.includes(e.title) && s.includes(e.q)); if (e.note) t('headline is marked as invented', s.includes('Invented story')); await p.locator('#tslide [data-ex=""]').click(); t('back from ' + e.id, (await txt(p, '#sslide h3')) === D.activities[1].title); }
    await p.locator('body').press('ArrowRight'); t('right arrow key', (await txt(p, '#sslide h3')) === D.activities[2].title);
    await p.fill('#n-private', 'abc'); await p.press('#n-private', 'ArrowRight'); t('arrow keys in a note do not move the lesson', (await txt(p, '#sslide h3')) === D.activities[2].title);
    await p.locator('#wd button').first().click(); await p.locator('#wd button').nth(4).click(); t('words counted', (await txt(p, '#wl')).includes('2 of 8'));
    t('no camera, microphone or storage', (await p.evaluate(() => window.__used)).length === 0);
    // tg.js and voice.js are added to every page by the build
    const far = p.reqs.filter((u) => !u.startsWith(base) && !/\/demo\/online-class\/people\.js|\/brand\/|\/(tg|voice)\.js\?|^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u)); t('no server calls, only page files and fonts', !far.length, far.join(' '));
    await c.close();
  },
  async feedback() {
    const c = await b.newContext(), p = await open(c);
    await p.click('[data-go="5"]'); t('student waits', (await txt(p, '#S')).includes('getting your feedback ready'));
    await p.click('#share'); t('asks for the missing notes', (await txt(p, '#nmsg')).includes('first') && (await txt(p, '#S')).includes('getting your feedback ready'));
    await p.click('#sample'); t('not shown before the teacher shows it', !(await txt(p, '#S')).includes(G.sample.next));
    await p.click('[data-go="4"]'); await p.click('#share'); const s = await txt(p, '#S');
    t('opens the feedback screen with phrase, 2 corrections, next step', [G.sample.strong, G.sample.next, ...G.sample.fix.flat()].every((x) => s.includes(x)));
    t('private notes stay private', !s.includes(G.sample.private) && !(await p.locator('#S').innerHTML()).includes(G.sample.private.slice(0, 20)));
    await p.fill('#n-strong', '<img src=x onerror="window.hacked=1">'); await p.click('#share'); t('notes are text, not code', !(await p.evaluate(() => window.hacked)) && (await txt(p, '#S')).includes('<img src=x'));
    await c.close();
  },
  async timers() {
    const c = await b.newContext(), p = await open(c, '', 1440, 900, true), num = async () => [(await txt(p, '#S [data-timer] b')), (await txt(p, '#tslide [data-timer] b'))].join();
    await p.click('#go'); await p.clock.runFor(130e3); t('session clock', (await txt(p, '#tot')) === '2:10', await txt(p, '#tot'));
    await p.click('#go'); await p.clock.runFor(30e3); t('session clock pauses', (await txt(p, '#tot')) === '2:10'); await p.click('#go');
    await p.clock.runFor(60e3); t('late part is marked', await p.locator('#tsteps .on.over').count() === 1 && (await txt(p, '#tsteps .on')).includes('3:10 of 3:00'), await txt(p, '#tsteps .on'));
    await p.click('[data-go="3"]'); t('cue card ready', (await num()) === '1:00,1:00');
    await p.fill('#plan', 'my first'); await p.click('[data-cue="run"]'); await p.clock.runFor(20e3); t('planning', (await num()) === '0:40,0:40', await num());
    t('the plan is kept', (await p.inputValue('#plan')) === 'my first' && !(await txt(p, '#T')).includes('my first'));
    await p.click('[data-cue="run"]'); await p.clock.runFor(10e3); t('pause', (await num()) === '0:40,0:40' && (await txt(p, '#S [data-timer]')).includes('paused'));
    await p.click('[data-cue="run"]'); await p.clock.runFor(41e3); t('speaking starts by itself', (await txt(p, '#S [data-timer]')).includes('Speak now') && /^1:5\d/.test(await num()), await num());
    await p.clock.runFor(62e3); t('after one minute', (await txt(p, '#S [data-timer]')).includes('You may finish'));
    await p.clock.runFor(60e3); t('time is up', (await txt(p, '#S [data-timer]')).includes('Time. Thank you!') && (await num()) === '0:00,0:00');
    await p.click('[data-cue="reset"]'); t('reset', (await num()) === '1:00,1:00'); await p.click('[data-cue="talk"]'); await p.clock.runFor(5e3); t('go to speaking', (await num()).startsWith('1:55'), await num());
    await p.click('#next'); await p.clock.runFor(20e3); await p.click('#back'); t('leaving the card pauses it', (await num()).startsWith('1:55'), await num());
    await p.click('#zero'); t('clock reset', (await txt(p, '#tot')) === '0:00');
    await c.close();
  },
  async windows() {
    const c = await b.newContext(), T = await open(c, '?view=teacher'), s = await open(c, '?view=student', 390, 844);
    t('the student window never loads the teacher notes', !s.reqs.some((u) => u.includes('teacher.json')) && await s.locator('#T').count() === 0);
    await T.click('#next'); await s.waitForFunction((x) => document.querySelector('#sslide h3').textContent === x, D.activities[1].title); t('the second window follows', true);
    const l = await open(c, '?view=student', 390, 844); await l.waitForFunction((x) => document.querySelector('#sslide h3').textContent === x, D.activities[1].title); t('someone who joins late sees the same screen', true);
    await T.click('[data-go="3"]'); await T.click('[data-cue="run"]'); await s.waitForFunction(() => /0:5\d/.test(document.querySelector('[data-timer] b').textContent)); t('the timer runs in both windows', true);
    await T.fill('#n-private', 'SECRET'); await T.click('#sample'); await T.fill('#n-private', 'SECRET'); await T.click('#share'); await s.waitForSelector('.fb'); t('private notes are not sent', !(await s.content()).includes('SECRET'));
    await c.close();
  },
};
for (const [w, h] of [[360, 740], [390, 844], [768, 1024], [1024, 768], [1366, 768], [1920, 1080]]) run['size' + w] = async () => {
  const c = await b.newContext({ reducedMotion: 'reduce' }), p = await open(c, '', w, h);
  await p.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
  for (const v of w < 900 ? ['teacher', 'student'] : ['both', 'teacher', 'student']) for (let i = 0; i < 6; i++) {
    if (w < 900 || v !== 'both') { await p.click('[data-v=' + (w < 900 ? 'teacher' : 'both') + ']'); } await p.click(`[data-go="${i}"]`); if (i === 1) await p.locator('#folb button').nth(1).click(); if (i === 5) { await p.click('#sample'); await p.click('#share'); }
    await p.click(`[data-v=${v}]`);
    if (w < 900 && v === 'teacher') await p.click('[data-v=teacher]');
    const r = await p.evaluate(() => {
      const seen = (e) => e.offsetParent && e.getClientRects().length, wide = [], low = [], tiny = [];
      if (document.documentElement.scrollWidth > innerWidth) wide.push('page');
      document.querySelectorAll('.pane').forEach((q) => { if (!seen(q)) return; const box = q.getBoundingClientRect(); q.querySelectorAll('*').forEach((e) => { if (!seen(e) || e.closest('.sr')) return; const x = e.getBoundingClientRect(); if (x.right > box.right + 1 || x.left < box.left - 1 || (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && !/TEXTAREA|INPUT/.test(e.tagName) && e.clientWidth)) wide.push(e.tagName + '.' + e.className + ' ' + e.textContent.slice(0, 30)); const f = parseFloat(getComputedStyle(e).fontSize); if (f && f < 12 && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) tiny.push(e.textContent); }); });
      document.querySelectorAll('button,summary,input').forEach((e) => { if (seen(e) && e.getBoundingClientRect().height < 43.5) low.push(e.textContent || e.id); });
      return { wide, low, tiny };
    });
    t(`${w} ${v} part ${i + 1}: nothing cut off`, !r.wide.length, r.wide.slice(0, 3).join(' | ')); t(`${w} ${v} part ${i + 1}: buttons 44 px`, !r.low.length, r.low.slice(0, 3).join(' | ')); t(`${w} ${v} part ${i + 1}: readable text`, !r.tiny.filter((x) => x.length > 0).length || (w < 500), r.tiny.slice(0, 2).join('|'));
    if (out) { await p.evaluate(() => document.querySelectorAll('.work').forEach((x) => { x.scrollTop = 0; })); await p.screenshot({ path: `${out}/${w}-${v}-${i + 1}.png` }); }
  }
  await c.close();
};
const only = (process.env.ONLY || '').split(',').filter(Boolean);   // ONLY=timers,size360 runs just those
await Promise.all(Object.entries(run).filter(([n]) => !only.length || only.includes(n)).map(([n, f]) => f().catch((e) => t(n, false, String(e).slice(0, 400)))));
t('no errors on the page', !errs.length, errs.slice(0, 3).join(' | '));
console.log(`${ok} passed, ${bad} failed`); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
