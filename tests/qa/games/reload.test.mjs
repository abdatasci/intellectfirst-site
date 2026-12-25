/* IF Live: a phone or the teacher's screen is loaded again in the middle of a game, and nobody loses points. Made-up players, no live data.
     PLAYWRIGHT=… CHROME=… node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/reload.test.mjs [phone|teacher|classic|others]
   OLD=<folder with player.js and host.js> runs the same checks with other copies of the two files, for example the ones before a fix. */
import { readFileSync } from 'node:fs';
import { serve, browser } from './server.mjs';

const S = await serve(), B = await browser(), OLD = process.env.OLD; let bad = 0;
const ok = (c, m, x) => { console.log((c ? '  ok   ' : '  FAIL ') + m + (c || x === undefined ? '' : ': ' + JSON.stringify(x))); if (!c) bad++; };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, { is: a, should: b });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 12000) => { for (const t = Date.now(); ;) { const v = await f().catch(() => 0); if (v || Date.now() - t > ms) return v; await sleep(60); } };

async function page(c) {
  const p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message));
  if (OLD) for (const f of ['player.js', 'host.js']) await p.route('**/live/' + f + '*', r => r.fulfill({ contentType: 'text/javascript', body: readFileSync(OLD + '/' + f, 'utf8') })); return p;
}
async function device(who, w, h) {
  const c = await B.newContext({ viewport: { width: w, height: h } }); c.setDefaultTimeout(15000); if (who) await c.addCookies([{ name: 'fx', value: who, url: S.url }]);
  await c.addInitScript(() => { const n = Date.now.bind(Date); let k = 0; Date.now = () => n() + k; window.__later = ms => { k += ms; }; }); return page(c);
}
async function join(p, pin, n) { await p.goto(S.url + '/live/?pin=' + pin); await p.waitForSelector('#nm'); await p.fill('#nm', n); await p.locator('#nm').press('Enter'); }
const again = p => p.reload();   // the phone goes back into its game by itself
async function room(names, { mode = 'race', drive = 0, n = 12 } = {}) {
  const h = await device('teacher', 1280, 720); await h.goto(S.url + '/live/host/'); await h.waitForSelector('#src'); await h.getByRole('button', { name: 'My own questions' }).click();
  await h.fill('#custom', Array.from({ length: n }, (_, i) => `Number ${i} | right ${i} | wrong ${i} a | wrong ${i} b`).join('\n')); await h.click(`#mode [data-v="${mode}"]`); if (mode === 'race') await h.click(`#drv [data-v="${drive}"]`);
  await h.click('#go'); await h.waitForSelector('#begin'); const pin = (await game(h)).pin, P = []; for (const x of names) { const p = await device('', 390, 844); await join(p, pin, x); P.push(p); }
  await until(async () => (await game(h)).order.length === names.length); await h.click('#begin'); await Promise.all(P.map(p => p.waitForSelector('.opt'))); return { h, P, pin, close: async (...more) => { eq([h, ...P, ...more].flatMap(p => p.errors), [], 'no script errors'); await Promise.all([h, ...P, ...more].map(p => p.context().close())); } };
}
const game = h => h.evaluate(() => JSON.parse(localStorage.getItem('live.host')));
const of = async (h, n) => { const L = Object.values((await game(h)).players).filter(p => p.name === n); return L.length === 1 ? [L[0].score, L[0].correct, L[0].answered] : L.length + ' players called ' + n; };
const chip = p => p.evaluate(() => +document.querySelector('#rs')?.innerText);
const text = p => p.evaluate(() => document.getElementById('view').innerText.replace(/\s+/g, ' ').trim());
const answer = async (p, right = true) => { await p.waitForSelector('.opt:not([disabled])'); await p.evaluate(w => [...document.querySelectorAll('.opt')].find(b => b.innerText.includes(w)).click(), right ? 'right' : 'wrong'); await sleep(right ? 320 : 1700); };
const is = (h, n, v, m, ms) => until(async () => JSON.stringify(await of(h, n)) === JSON.stringify(v), ms).then(async () => eq(await of(h, n), v, m));

async function phone() {
  const { h, P: [maya, leo, sofia], pin, close } = await room(['Maya', 'Leo', 'Sofia']); for (let i = 0; i < 3; i++) await answer(maya); await answer(leo); await answer(sofia); await answer(sofia); await is(h, 'Maya', [360, 3, 3], 'Maya has 360 points after three right answers');
  const seen = () => sofia.evaluate(() => document.querySelector('.pq')?.innerText.replace(/^.*\n/, '')), mark = () => sofia.evaluate(() => { document.querySelector('.pq').dataset.seen = '1'; }); await sofia.waitForSelector('.opt:not([disabled])'); await sleep(400); await mark(); const q = await seen();
  await again(maya); await maya.waitForSelector('.opt'); eq(await until(() => chip(maya)), 360, 'her phone is loaded again: it still shows 360'); await is(h, 'Maya', [360, 3, 3], 'and so does the class');
  ok(await sofia.evaluate(() => document.querySelector('.pq').dataset.seen === '1') && q === await seen(), 'Sofia’s question does not jump when a classmate’s phone comes back'); await answer(maya); await is(h, 'Maya', [520, 4, 4], 'her next answer is added, streak included: 520');
  // the copy on the phone is gone: the teacher's screen gives the score back
  await maya.evaluate(p => localStorage.removeItem('live.r.' + p), pin); await again(maya); await maya.waitForSelector('.opt'); eq(await until(() => chip(maya)), 520, 'without its own copy the phone gets 520 from the teacher’s screen'); await answer(maya); await is(h, 'Maya', [620, 5, 5], 'and goes on from there');
  // another phone, same name
  await maya.close(); await h.evaluate(() => window.__later(13000)); const other = await device('', 390, 844); await join(other, pin, 'Maya'); await other.waitForSelector('.opt'); eq(await until(() => chip(other)), 620, 'Maya on another phone: 620'); await answer(other); await is(h, 'Maya', [720, 6, 6], 'the next answer is added there too');
  // wrong answers count the same
  await again(leo); await leo.waitForSelector('.opt'); await answer(leo, false); await is(h, 'Leo', [50, 1, 2], 'a wrong answer after loading again costs the usual 50'); eq(Object.keys((await game(h)).players).length, 3, 'still three players'); await close(other);
}
async function teacher() {
  const { h, P: [maya, leo], close } = await room(['Maya', 'Leo']); await answer(maya); await answer(maya); await answer(leo); await is(h, 'Leo', [100, 1, 1], 'Leo has 100 points'); const g = await game(h);
  await h.reload(); await h.waitForSelector('#resume'); await answer(leo); await answer(leo); await h.click('#resume'); await h.waitForSelector('#rtime'); await is(h, 'Leo', [360, 3, 3], 'answers given while the teacher’s screen was away arrive by themselves'); await is(h, 'Maya', [220, 2, 2], 'and nobody else changes'); const g2 = await game(h); eq([g2.raceId, g2.raceEnd, g2.pin], [g.raceId, g.raceEnd, g.pin], 'same race, end time and PIN');
  await h.reload(); await h.waitForSelector('#resume'); await h.route('**/api/live/token', r => r.abort()); await h.click('#resume'); await sleep(1200); ok(!!(await game(h)), '"Resume it" without internet: the game is kept'); ok(await h.locator('#resume').count() && /safe on this computer/.test(await h.evaluate(() => document.body.innerText)), 'and the teacher is told what to do');
  if (await h.locator('#resume').count()) { await h.unroute('**/api/live/token'); await h.click('#resume'); await h.waitForSelector('#rtime'); await is(h, 'Leo', [360, 3, 3], 'the second try opens the race with all points'); await answer(leo); await is(h, 'Leo', [520, 4, 4], 'and it goes on'); }
  await close();
}
async function classic() {
  const { h, P: [maya, leo, sofia], close } = await room(['Maya', 'Leo', 'Sofia'], { mode: 'classic', n: 3 }); await answer(maya); await until(async () => Object.keys((await game(h)).ans).length === 1);
  await again(maya); ok(await until(async () => /Answer sent/.test(await text(maya))), 'classic: a phone that already answered says so after loading again', await text(maya));
  await h.reload(); await h.waitForSelector('#resume'); await answer(leo); await h.click('#resume'); ok(await until(async () => Object.keys((await game(h)).ans).length === 2), 'classic: answers from before and during the teacher’s reload both count', (await game(h)).ans); await answer(sofia); await until(async () => (await game(h)).phase === 'reveal');
  eq(Object.values((await game(h)).players).map(p => [p.name, p.correct, p.answered]), [['Maya', 1, 1], ['Leo', 1, 1], ['Sofia', 1, 1]], 'classic: every answer is counted once'); await close();
}
async function others() {
  { const { h, P: [maya], close } = await room(['Maya'], { drive: 1 }); await answer(maya); await is(h, 'Maya', [100, 1, 1], 'driving on: 100 points'); await again(maya); await maya.waitForSelector('.opt'); const had = (await of(h, 'Maya'))[0]; await answer(maya); await is(h, 'Maya', [had + 120, 2, 2], 'driving on: the points stay after loading again'); await close(); }
  { const { h, P: [maya], close } = await room(['Maya'], { mode: 'balloon' }); await answer(maya); await sleep(900); await is(h, 'Maya', [1, 1, 1], 'Balloon: one point'); await again(maya); await maya.waitForSelector('.opt'); await answer(maya); await is(h, 'Maya', [2, 2, 2], 'Balloon: the first answer after loading again counts'); await close(); }
  { // the next game on the same phone starts from zero
    const a = await room(['Maya']); await answer(a.P[0]); await answer(a.P[0]); await is(a.h, 'Maya', [220, 2, 2], 'first game: 220 points'); await a.h.context().close(); const b = await room(['Leo']); await join(a.P[0], b.pin, 'Maya'); await a.P[0].waitForSelector('.opt'); eq(await chip(a.P[0]), 0, 'a new game starts from zero'); await answer(a.P[0]); await is(b.h, 'Maya', [100, 1, 1], 'and counts from zero'); await b.close(a.P[0]); }
}
const all = { phone, teacher, classic, others }, want = process.argv.slice(2); await Promise.all(Object.keys(all).filter(k => !want.length || want.includes(k)).map(k => all[k]().catch(e => ok(0, k + ' stopped: ' + e.message.split('\n').slice(0, 4).join(' ') + (e.stack.match(/reload.test.mjs:\d+/g) || []).join(' ')))));
await B.close(); S.close(); console.log(bad ? `\n${bad} failed` : '\nall good'); process.exit(bad ? 1 : 0);
