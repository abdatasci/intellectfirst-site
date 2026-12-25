/* IF Live, race mode: the 3D picture on the teacher's screen (live/race-view.js, live/race-world.js). Made-up players, no live data.
     PLAYWRIGHT=… CHROME=… node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/race.test.mjs
   The same race is played twice, once with the classic picture and once in 3D: every score, screen and message must be the same. */
import { serve, browser } from './server.mjs';

const S = await serve(), B = await browser(); let bad = 0;
const ok = (c, m, x) => { console.log((c ? '  ok   ' : '  FAIL ') + m + (c || x === undefined ? '' : ': ' + JSON.stringify(x))); if (!c) bad++; };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, [a, b]);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 20000) => { for (const t = Date.now(); ;) { const v = await f().catch(() => 0); if (v || Date.now() - t > ms) return v; await sleep(60); } };
const NAMES = ['Maya', 'Leo', 'Sofia'];

async function device(who, w, h, opt = {}) {
  const c = await B.newContext({ viewport: { width: w, height: h }, ...opt }); c.setDefaultTimeout(30000); if (who) await c.addCookies([{ name: 'fx', value: who, url: S.url }]);
  await c.addInitScript(() => { const n = Date.now.bind(Date); let k = 0; Date.now = () => n() + k; window.__later = ms => { k += ms; }; });   // so that the last minute of a race can be tested without waiting
  const p = await c.newPage(); p.errors = []; p.asked = []; p.on('pageerror', e => p.errors.push(e.message)); p.on('request', r => p.asked.push(new URL(r.url()).pathname)); return p;
}
const game = h => h.evaluate(() => JSON.parse(localStorage.getItem('live.host')));
const scores = async h => Object.values((await game(h)).players).map(p => [p.name, p.score, p.correct, p.answered]).sort();
const phones = P => Promise.all(P.map(p => p.evaluate(() => document.querySelector('#rs')?.innerText)));
const pic = h => h.evaluate(() => { const w = LIVE.Race3D.world, s = document.querySelector('#r3slot'); return { state: LIVE.Race3D.info(), film: !!s?.querySelector('.rw canvas'), classic: !!s?.querySelector('canvas.race3d'), list: [...(s?.querySelectorAll('.rw-list li') || [])].sort((a, b) => a.style.order - b.style.order).map(l => [l.children[2].textContent, +l.children[3].textContent]), info: w && w.info() }; });
const secs = async h => { const [m, s] = (await h.innerText('#rtime')).split(':').map(Number); return m * 60 + s; };

async function race(q, mode = 'race', opt = {}) {
  const h = await device('teacher', 1280, 720, opt); await h.goto(S.url + '/live/host/' + q); await h.waitForSelector('#src'); await h.getByRole('button', { name: 'My own questions' }).click();
  await h.fill('#custom', Array.from({ length: 12 }, (_, i) => `Number ${i} | right ${i} | wrong ${i} a | wrong ${i} b`).join('\n')); await h.click(`#mode [data-v="${mode}"]`); if (await h.locator('#drv [data-v="0"]').count()) await h.click('#drv [data-v="0"]');
  await h.click('#go'); await h.waitForSelector('#begin'); return h;
}
async function join(h) {
  const pin = (await game(h)).pin, P = []; for (const n of NAMES) { const p = await device('', 390, 844); await p.goto(S.url + '/live/?pin=' + pin); await p.fill('#nm', n); await p.locator('#nm').press('Enter'); P.push(p); }
  await until(async () => (await game(h)).order.length === NAMES.length); return P;
}
const answer = async (p, right = true) => { await p.waitForSelector('.opt:not([disabled])'); await p.evaluate(w => [...document.querySelectorAll('.opt')].find(b => b.innerText.includes(w)).click(), right ? 'right' : 'wrong'); await sleep(right ? 320 : 1700); };
const shut = (...L) => Promise.all(L.map(p => p.context().close()));

/* one whole race, the same steps for both pictures */
async function play(name, q) {
  const film = name === '3D', out = {}, h = await race(q), P = await join(h), say = m => name + ': ' + m; await h.click('#begin'); await Promise.all(P.map(p => p.waitForSelector('.opt')));
  if (film) ok(await until(async () => (await pic(h)).film, 60000), say('the 3D world is on the screen'));
  else { await sleep(1500); const s = await pic(h); ok(s.classic && !s.film && !h.asked.some(u => /race-world/.test(u)), say('the classic picture, nothing extra downloaded')); }
  for (const [i, r] of [[0, 1], [0, 1], [0, 1], [1, 1], [1, 1], [2, 1], [2, 0]]) await answer(P[i], !!r); await until(async () => (await scores(h)).reduce((n, x) => n + x[3], 0) === 7);
  out.first = await scores(h); eq((await phones(P)).map(Number), NAMES.map(n => out.first.find(x => x[0] === n)[1]), say('phones and class score are the same'));
  if (film) ok(await until(async () => JSON.stringify((await pic(h)).list) === JSON.stringify(out.first.map(x => [x[0], x[1]]).sort((a, b) => b[1] - a[1]))), say('names, order and scores in the 3D picture match the game'), await pic(h));
  // another teacher watches
  const g = await game(h), w = await device('teacher', 1280, 720); await w.goto(S.url + '/live/host/?watch=' + g.pin + q.replace('?', '&')); ok(await until(() => w.locator(film ? '#r3slot .rw canvas' : '#r3slot canvas.race3d').count(), 60000), say('a watching teacher sees the same picture')); await shut(w);
  // the teacher's screen is loaded again
  await h.reload(); await h.waitForSelector('#resume'); eq(await scores(h), out.first, say('scores are kept while the teacher’s screen reloads')); await h.click('#resume'); await h.waitForSelector('#rtime'); const g2 = await game(h);
  eq([g2.raceId, g2.raceEnd, g2.order, g2.pin], [g.raceId, g.raceEnd, g.order, g.pin], say('after "Resume it": same race, end time, students and PIN')); eq(await scores(h), out.first, say('after "Resume it": same scores'));
  if (film) ok(await until(async () => (await pic(h)).film, 60000), say('the 3D world comes back')); await answer(P[1]); await until(async () => (await scores(h)).reduce((n, x) => n + x[3], 0) === 8); out.again = await scores(h);
  // a phone loses the connection for a moment and comes back
  await P[2].context().setOffline(true); await sleep(1200); await P[2].context().setOffline(false); await sleep(800); await answer(P[2]); ok(await until(async () => (await scores(h)).find(x => x[0] === 'Sofia')[3] === 3), say('a phone that lost the connection keeps its score and goes on'), await scores(h)); out.back = await scores(h);
  // the last seconds
  const a = await secs(h), t = Date.now(); await sleep(2500); const b = await secs(h), real = (Date.now() - t) / 1000; ok(Math.abs(a - b - real) < 1.7, say('the timer runs at the right speed'), [a, b, real]);
  await h.evaluate(ms => window.__later(ms), (g.raceEnd - Date.now()) - 7000); await P[0].waitForSelector('.opt:not([disabled])'); await answer(P[0]); out.last = null; ok(await until(async () => (await game(h)).phase === 'end', 25000), say('the race ends when the time is over'));
  out.last = await scores(h); eq(out.last.find(x => x[0] === 'Maya')[3], 4, say('the answer in the last seconds counts')); await sleep(1200); out.end = await Promise.all(P.map(p => p.evaluate(() => document.getElementById('view').innerText.replace(/\s+/g, ' ').trim())));
  ok(!(await h.locator('.rw, canvas.race3d').count()), say('the picture is gone from the results screen')); eq([h, ...P].flatMap(p => p.errors), [], say('no script errors')); await shut(h, ...P); return out;
}

/* which picture is chosen, and that nothing else changes */
async function choices() {
  { const h = await race(''), P = await join(h); await h.click('#begin'); await P[0].waitForSelector('.opt'); await answer(P[0]); await sleep(900); const s = await pic(h); ok(s.classic && !s.film && !h.asked.some(u => /race-world/.test(u)), 'computer without a graphics card: classic picture, 3D is not downloaded', s); await shut(h, ...P); }
  { const h = await race('?race=low', 'mine'), P = await join(h); await h.click('#begin'); await sleep(2500); const s = await pic(h); ok(!s.film && !(await h.locator('.r3view').count()) && !h.asked.some(u => /race-world/.test(u)), 'Block Mine keeps its own picture', s); await shut(h, ...P); }
}
async function faults() {
  const h = await race('?race=low'), P = await join(h); await h.route('**/live/race-world.js*', r => r.abort()); await h.click('#begin'); await P[0].waitForSelector('.opt'); await answer(P[0]); await sleep(1200); const s = await pic(h);
  ok(s.classic && !s.film, 'the 3D file cannot be downloaded: classic picture', s); eq((await scores(h)).find(x => x[0] === 'Maya')[1], +(await phones(P))[0], 'and the score is right'); eq(h.errors, [], 'and no script errors'); await shut(h, ...P);
}
async function views() {
  const h = await race('?race=low', 'race', { reducedMotion: 'reduce' }), P = await join(h); await h.click('#begin'); await until(async () => (await pic(h)).film, 60000); let s = await pic(h);
  ok(s.info.calm && s.state.mode === 'calm' && s.info.shot.view === 'pack', 'a computer set to less motion gets the calm view with one steady camera', s.info); const before = await game(h);
  await h.click('.r3view'); s = await pic(h); ok(s.classic && !s.film, 'the button changes to the simple picture'); await h.click('.r3view'); ok(await until(async () => { const q = await pic(h); return q.film && !q.info.calm; }), 'and to the cinematic one');
  const after = await game(h); eq([after.raceId, after.raceEnd, after.order], [before.raceId, before.raceEnd, before.order], 'changing the picture does not touch the race');
  await h.evaluate(() => document.querySelector('.rw canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()); ok(await until(async () => { const q = await pic(h); return q.classic && !q.film; }), 'the graphics card gives up: the classic picture comes at once'); await answer(P[0]); await sleep(900); eq((await scores(h)).find(x => x[0] === 'Maya')[1], +(await phones(P))[0], 'and the race goes on with the right score'); eq(h.errors, [], 'and no script errors'); await shut(h, ...P);
}
/* the sentences on the picture are read aloud: one full round of camera shots (23 s) must say the same things, as often, as before */
async function voice() {
  const said = async q => { const h = await race(q), P = await join(h); await h.click('#begin'); await P[0].waitForSelector('.opt'); await answer(P[0]); await until(async () => { const s = await pic(h); return q === '?race=low' ? s.film : s.classic; }, 60000); await h.evaluate(() => { window.__said = []; const f = LIVE.narrate; LIVE.narrate = (t, u) => { __said.push(t); return f(t, u); }; }); await sleep(24500); const L = await h.evaluate(() => __said); await shut(h, ...P); return L; };
  const [a, b] = await Promise.all([said('?race=classic'), said('?race=low')]); eq([...new Set(b)].sort(), [...new Set(a)].sort(), 'the narrator says the same sentences'); ok(b.length <= a.length + 1 && b.length <= 3, 'and not more often than before', [a, b]);
}

const only = process.argv[2], part = (n, f) => !only || only === n ? f() : null;
const two = await part('same', () => Promise.all([play('classic', '?race=classic'), play('3D', '?race=low')])); await Promise.all([part('choices', choices), part('faults', faults)]); await Promise.all([part('views', views), part('voice', voice)]);
if (two) { const [a, b] = two; for (const [k, m] of [['first', 'after seven answers'], ['again', 'after the reload'], ['back', 'after the lost connection'], ['last', 'at the end']]) eq(b[k], a[k], 'the same scores with both pictures ' + m); eq(b.end, a.end, 'the same results on the phones'); }
await B.close(); S.close(); console.log(bad ? `\n${bad} failed` : '\nall passed'); process.exit(bad ? 1 : 0);
