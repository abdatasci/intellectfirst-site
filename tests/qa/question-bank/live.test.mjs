/* IF Live with the question bank: a class of three made-up students plays game after game. Closed copy of the site, no live data.
     node scripts/build.mjs && PLAYWRIGHT=… CHROME=… node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/question-bank/live.test.mjs <part> [folder for pictures]
   part = classic, timed or other: they do not depend on each other and can run at the same time. */
import { serve, browser } from '../games/server.mjs';
const S = await serve(), B = await browser(), PART = process.argv[2] || 'classic', PICS = process.argv[3]; let bad = 0;
const ok = (c, m, x) => { console.log((c ? '  ok   ' : '  FAIL ') + m + (c || x === undefined ? '' : ': ' + JSON.stringify(x))); if (!c) bad++; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 20000) => { for (const t = Date.now(); ;) { const v = await f().catch(() => 0); if (v || Date.now() - t > ms) return v; await sleep(50); } };
const NAMES = ['Maya', 'Leo', 'Sofia'], errors = [];
async function device(who, w, h) {
  const c = await B.newContext({ viewport: { width: w, height: h } }); c.setDefaultTimeout(9000); if (who) await c.addCookies([{ name: 'fx', value: who, url: S.url }]);
  await c.addInitScript(() => { const n = Date.now.bind(Date); let k = 0; Date.now = () => n() + k; window.__later = ms => { k += ms; }; });
  const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); return p;
}
const game = h => h.evaluate(() => JSON.parse(localStorage.getItem('live.host')));
const seen = (h, k = 'live.seen.all') => h.evaluate(k => Object.keys(JSON.parse(localStorage.getItem(k)) || {}), k);
async function setup(h, o) {
  await h.goto(S.url + '/live/host/'); await h.waitForSelector('#src'); await h.click(`#src [data-v="${o.src || 'gen'}"]`);
  if (o.level) await h.click(`#glv [data-v="${o.level}"]`); if (o.focus) await h.click(`#gfo [data-v="${o.focus}"]`); if (o.topic !== undefined) await h.click(`#gtp [data-v="${o.topic}"]`); if (o.count) await h.click(`#cnt [data-v="${o.count}"]`);
  await h.click(`#mode [data-v="${o.mode || 'classic'}"]`); if (await h.locator('#drv [data-v="0"]').count()) await h.click('#drv [data-v="0"]');
  await until(async () => /\d/.test(await h.innerText('#qcount')));
}
const open = async h => { await h.click('#go'); await h.waitForSelector('#begin'); return game(h); };
async function join(h) { const pin = (await game(h)).pin; const P = await Promise.all(NAMES.map(async n => { const p = await device('', 390, 844); await p.goto(S.url + '/live/?pin=' + pin); await p.fill('#nm', n); await p.locator('#nm').press('Enter'); return p; })); await until(async () => (await game(h)).order.length === 3); return P; }
const shut = L => Promise.all(L.map(p => p.context().close()));
const shot = (p, n) => PICS && p.screenshot({ path: `${PICS}/${n}.png` });
const twice = a => a.length !== new Set(a).size;

const h = await device('teacher', 1280, 900), before = [];
if (PART === 'classic') {
console.log('Teacher, setup');
await setup(h, { level: 'B1', count: '10' }); await shot(h, 'setup');
ok(await h.locator('#gby [data-v="bank"].on').count() === 1 && /503 at this level/.test(await h.innerText('#qcount')), 'General English uses the question bank and says how many it has', await h.innerText('#qcount'));
await h.fill('#gtx', 'phrasal verbs with get'); await sleep(100); ok(/AI will write/.test(await h.innerText('#qcount')), 'a topic typed by hand still goes to the AI'); await h.fill('#gtx', '');
await h.click('#glv [data-v="Movers"]'); ok(await h.locator('#gby [data-v="ai"]').count() === 0, 'kids levels: only the bank');
await h.click('#glv [data-v="B1"]'); await h.click('#gby [data-v="ai"]'); ok(/AI will write/.test(await h.innerText('#qcount')), 'the teacher can choose the AI'); await h.click('#gby [data-v="bank"]');

console.log('Three classic games in a row, played to the end');
for (let g = 1; g <= 3; g++) {
  await setup(h, { level: 'B1', topic: '', focus: 'mix', count: '10' }); await open(h); const P = await join(h); await h.click('#begin');
  for (let i = 0; i < 10; i++) {
    await until(async () => { const s = await game(h); return s.phase === 'q' && s.i === i; }); const q = (await game(h)).qs[i], T = [];
    for (const p of P) { await p.waitForSelector('.opt:not(.dim):not(.pick)').catch(async e => { console.log('phone', P.indexOf(p), 'question', i, await p.innerText('body')); throw e; }); T.push(await p.evaluate(() => [document.querySelector('.prompt').innerText.replace(/\s+/g, ' '), [...document.querySelectorAll('.opt')].map(b => b.lastChild.textContent).sort()])); }
    if (!same(T[0], T[1]) || !same(T[0], T[2])) ok(false, 'the three phones do not show the same question', T);
    if (g === 1 && i === 4) { await P[1].reload(); await P[1].waitForSelector('.opt, #nm'); if (await P[1].locator('#nm').count()) { await P[1].fill('#nm', 'Leo'); await P[1].locator('#nm').press('Enter'); } await P[1].waitForSelector('.opt'); await h.reload(); await h.click('#resume'); await until(async () => (await game(h)).phase === 'q'); const q2 = (await game(h)); ok(same(q2.qs[q2.i], q), 'phone and teacher screen loaded again: the same question, the same order of answers'); }
    await Promise.all(P.map(p => p.evaluate(r => [...document.querySelectorAll('.opt')].find(b => b.lastChild.textContent === r).click(), q.o[q.a])));
    await until(async () => (await game(h)).phase === 'reveal'); if (g === 1 && i === 0) { await sleep(900); await shot(h, 'classic'); }
    await until(async () => { await h.keyboard.press('Escape'); const b = h.locator('#toboard, #nextq').first(); if (await b.count()) await b.click({ timeout: 500 }); const s = await game(h); return s.i > i || s.phase === 'end'; });
  }
  await until(async () => (await game(h)).phase === 'end'); const s = await game(h), ids = s.qs.map(q => q.id);
  ok(ids.length === 10 && !twice(ids) && !ids.some(i => before.includes(i)), `game ${g}: ten different questions, none from the games before`); before.push(...ids);
  ok(s.order.length === 3 && Object.values(s.players).every(p => p.correct === 10 && p.answered === 10), `game ${g}: three students, all ten answers counted`, Object.values(s.players).map(p => [p.name, p.correct, p.answered]));
  await shut(P);
}
ok(same((await seen(h)).sort(), [...before].sort()), 'the class history holds exactly the 30 questions that were shown');

}
if (PART === 'timed') {
console.log('A timed game after a classic one');
await setup(h, { level: 'B1', topic: '', focus: 'mix', count: '30' }); { const g = await open(h), p = await join(h); await h.click('#begin'); await until(async () => (await game(h)).phase === 'q'); before.push(g.qs[0].id); await shut(p); }
await setup(h, { level: 'B1', topic: '', focus: 'mix', mode: 'race' }); let s = await open(h); const bytes = await h.evaluate(() => { const H = JSON.parse(localStorage.getItem('live.host')); return new Blob([JSON.stringify(H.qs.map(q => ({ p: q.p, o: q.o, h: 1 })))]).size; });
ok(s.qs.length >= 150 && !twice(s.qs.map(q => q.id || q.p)) && !s.qs.some(q => before.includes(q.id)), `${s.qs.length} different questions, none seen before`); ok(bytes < 56000, `the message to the phones is ${Math.round(bytes / 1000)} KB`);
let P = await join(h); await h.click('#begin'); const got = [[], [], []], step = async (k, n) => { const p = P[k]; for (let i = 0; i < n; i++) { await p.waitForSelector('.opt:not(.dim):not(.pick)'); const t = await p.evaluate(() => { const R = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(x => x.startsWith('live.r.'))) || 'null'); return R ? R.order[R.i] : null; }), text = await p.evaluate(() => document.querySelector('.prompt').innerText.replace(/\s+/g, ' ')); const i2 = s.qs.findIndex((q, j) => q.p.replace(/\s+/g, ' ') === text && (t === null || t === j)); got[k].push(i2); const q = s.qs[i2]; await p.evaluate(r => [...document.querySelectorAll('.opt')].find(b => b.lastChild.textContent === r).click(), q.o[q.a]); await until(() => p.evaluate(x => document.querySelector('.prompt')?.innerText.replace(/\s+/g, ' ') !== x, text), 8000); } };
await Promise.all([step(0, 12), step(1, 12), step(2, 6)]); const set = (a, n) => [...a.slice(0, n)].sort((x, y) => x - y);
ok(same(set(got[0], 12), set(got[1], 12)) && same(set(got[0], 6), set(got[2], 6)), 'fast and slow phones: the same questions after every six', got); ok(!same(got[0], got[1]) || !same(got[0].slice(0, 6), got[2]), 'each phone in its own order');
await P[0].reload(); await P[0].waitForSelector('.opt, #nm'); if (await P[0].locator('#nm').count()) { await P[0].fill('#nm', 'Maya'); await P[0].locator('#nm').press('Enter'); } await P[0].waitForSelector('.opt'); await step(0, 6); ok(!twice(got[0]) && got[0].length === 18, 'the phone loaded again: it goes on, no question twice', got[0]);
await P[1].evaluate(() => { Object.keys(localStorage).filter(k => k.startsWith('live.r.')).forEach(k => localStorage.removeItem(k)); }); await P[1].reload(); await P[1].waitForSelector('.opt, #nm'); if (await P[1].locator('#nm').count()) { await P[1].fill('#nm', 'Leo'); await P[1].locator('#nm').press('Enter'); } await P[1].waitForSelector('.opt'); await sleep(600); await step(1, 6); ok(!twice(got[1]) && got[1].length === 18, 'a phone that lost its own copy: still no question twice', got[1]);
await sleep(700); await h.evaluate(() => window.__later(3600e3)); await until(async () => (await game(h)).phase === 'end'); const now = await seen(h); ok(s.qs.slice(0, 18).every(q => now.includes(q.id)) && now.length <= 1 + 24, `history: only the questions that were reached (${now.length - 1}), not the whole list of ${s.qs.length}`); await shut(P);

}
if (PART === 'other') {
console.log('Other levels, modes and sources');
for (const o of [{ level: 'A0', count: '15' }, { level: 'C2', count: '30' }, { level: 'Starters', count: '10' }, { level: 'Flyers', mode: 'race' }, { level: 'IELTS', count: '20' }, { level: 'A2', topic: 'Travel', count: '15' }, { level: 'B2', focus: 'speaking', count: '10' }, { level: 'B1', mode: 'match' }, { level: 'A1', mode: 'tug' }]) {
  await setup(h, { topic: '', focus: 'mix', ...o }); const g = await open(h), T = g.qs.map(q => q.id || q.p), n = +o.count || 1, own = g.qs.filter(q => q.id);
  ok(T.length >= n && !twice(T) && own.every(q => q.l === o.level) && own.length >= Math.min(n, T.length) && g.qs.every(q => q.o[q.a]) && (!o.topic || own.slice(0, 10).every(q => q.t === o.topic)), `${o.level} ${o.mode || 'classic'}${o.topic ? ', ' + o.topic : ''}${o.focus ? ', ' + o.focus : ''}: ${T.length} questions`, T.length); }
for (const [src, kind] of [['v', 'v'], ['g', 'g'], ['vg', 'vg'], ['y', 'y']]) { await setup(h, { src, level: '', mode: 'classic' }); if (await h.locator('#aitog').isChecked()) await h.uncheck('#aitog'); const g = await open(h); ok(g.qs.length >= 5 && g.qs.every(q => !q.id), `source “${kind}”: the book questions, unchanged (${g.qs.length})`); }

{ await setup(h, { level: 'B2', topic: '', focus: 'exam', count: '30' }); const p0 = await open(h), P = await join(h); await h.click('#begin'); let done = 0; for (let i = 0; i < 12 && done < 2; i++) { await until(async () => (await game(h)).i === i); const text = p0.qs[i].s === 'r', px = await h.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.stage .qtext, .qtext')).fontSize)); if (px < 24) ok(false, 'the question on the big screen is too small', px); if (text) { done++; await shot(h, 'reading-big'); ok(await h.evaluate(() => { const a = document.querySelector('.qtext'), b = document.querySelector('.qpass'); return a.scrollHeight <= a.clientHeight + 2 && b.getBoundingClientRect().bottom < innerHeight; }), 'the text and the question fit the big screen'); } await h.click('#skip'); await h.click('#toboard'); await h.click('#nextq'); } ok(done === 2, 'reading on the big screen: question and text at full size'); await shut(P); }
console.log('Practise English'); { const p = await device('', 390, 844); await p.goto(S.url + '/live/?practice'); await p.click('#glv [data-v="A2"]'); await p.click('#gfo [data-v="exam"]'); await p.click('#pgo'); await p.waitForSelector('.opt'); let r = false; for (let i = 0; i < 10; i++) { if (await p.locator('.qpass').count()) { r = true; await shot(p, 'reading'); ok(await p.evaluate(() => { const a = document.querySelector('.qpass').getBoundingClientRect(); return a.width > 200 && a.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth; }), 'a reading text fits the phone'); break; } await p.click('.opt'); await p.click('#nx'); } ok(r, 'reading questions show their text'); ok((await seen(p, 'live.seen.practice')).length > 0, 'the phone remembers what it has seen'); await shut([p]); }
}
ok(!errors.length, 'no script errors', errors); ok(!S.refused.length, 'nothing refused by the message service', S.refused);
await B.close(); S.close(); console.log(bad ? `\n${bad} FAILED` : '\nAll checks passed'); process.exit(bad ? 1 : 0);
