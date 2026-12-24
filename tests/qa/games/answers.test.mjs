/* IF Live, classic questions: what the phones show when an answer and the teacher's next step meet (made-up players, no live data).
     PLAYWRIGHT=… CHROME=… node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/answers.test.mjs
   PLAYER_JS=<file> runs the same checks with another copy of live/player.js, for example the one before a fix. */
import { readFileSync } from 'node:fs';
import { serve, browser } from './server.mjs';

const S = await serve(), B = await browser(), OTHER = process.env.PLAYER_JS && readFileSync(process.env.PLAYER_JS, 'utf8');
let bad = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) bad++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 10000) => { for (const t = Date.now(); ;) { const v = await f(); if (v || Date.now() - t > ms) return v; await sleep(40); } };
const AFTER = 450;   // longer than the 250 ms a phone waits before it shows "Answer sent"

async function device(who, w, h, id) {
  const c = await B.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800 }); c.setDefaultTimeout(15000);
  if (who) await c.addCookies([{ name: 'fx', value: who, url: S.url }]);
  const p = await c.newPage(); p.errors = []; p.sent = []; p.hold = null;
  p.on('pageerror', e => { p.errors.push(e.message); console.log('       script error on ' + id + ': ' + e.message.slice(0, 120)); });
  if (OTHER) await p.route('**/live/player.js*', r => r.fulfill({ contentType: 'text/javascript', body: OTHER }));
  await p.route('**/__relay/publish', async r => { const m = JSON.parse(r.request().postData()); if (m.name === 'ans') { p.sent.push(m); if (p.hold) await p.hold; } await r.continue().catch(() => {}); });
  return p;
}
/** A room with these players, on its first question. */
async function room(names, questions) {
  const h = await device('teacher', 1280, 720, 'the teacher’s screen'); await h.goto(S.url + '/live/host/'); await h.waitForSelector('#src');
  await h.getByRole('button', { name: 'My own questions' }).click();
  await h.fill('#custom', Array.from({ length: questions }, (_, i) => `Question number ${i + 1} | right ${i + 1} | wrong ${i + 1} a | wrong ${i + 1} b | wrong ${i + 1} c`).join('\n'));
  await h.click('#go'); await h.waitForSelector('#begin'); const pin = (await game(h)).pin, P = [];
  for (const n of names) { const p = await device('', 390, 844, n); await p.goto(S.url + '/live/?pin=' + pin); await p.fill('#nm', n); await p.locator('#nm').press('Enter'); P.push(p); }
  await until(async () => (await game(h)).order.length === names.length); await h.click('#begin'); await Promise.all(P.map(p => p.waitForSelector('.opt')));
  return { h, P, close: () => Promise.all([h, ...P].map(p => p.context().close())) };
}
const game = h => h.evaluate(() => JSON.parse(localStorage.getItem('live.host')));                    // the teacher's own record of the game
const press = (h, ...ids) => h.evaluate(ids => ids.forEach(id => document.getElementById(id).click()), ids);   // the teacher's buttons, one straight after the other
const screen = p => p.evaluate(() => document.getElementById('view').innerText.replace(/\s+/g, ' ').trim());
const order = p => p.evaluate(() => [...document.querySelectorAll('.opt')].map(b => b.dataset.k).join());
const mark = p => p.evaluate(() => { document.getElementById('view').firstElementChild.dataset.seen = '1'; });   // is this still the same drawing later?
const same = p => p.evaluate(() => document.getElementById('view').firstElementChild.dataset.seen === '1');
const tap = (p, word) => p.evaluate(w => [...document.querySelectorAll('.opt')].find(b => b.innerText.includes(w)).click(), word);
const onQuestion = (p, n) => until(async () => new RegExp('Question ' + n + ' /').test(await screen(p)));
const player = (g, name) => Object.values(g.players).find(p => p.name === name);
const clean = (P, m) => ok(P.every(p => !p.errors.length), m + ': no script errors');

const T = {
  async last() {
    const { h, P: [a, b], close } = await room(['Maya', 'Leo'], 3);
    await tap(a, 'right'); await sleep(AFTER); ok(/Answer sent/.test(await screen(a)), 'first to answer: the phone says “Answer sent” and waits');
    await tap(b, 'right'); await until(async () => (await game(h)).phase === 'reveal'); await sleep(AFTER);
    ok(/Correct!/.test(await screen(a)), 'last answer in: the first phone shows its result'); ok(/Correct!/.test(await screen(b)), 'last answer in: the phone that answered last keeps its result (' + (await screen(b)).slice(0, 40) + ')');
    clean([h, a, b], 'last answer'); await close();
  },
  async next() {
    const { h, P: [a, b], close } = await room(['Maya', 'Leo'], 4);
    await tap(a, 'right'); await until(async () => Object.keys((await game(h)).ans).length === 1); await press(h, 'skip', 'toboard', 'nextq');
    ok(await onQuestion(a, 2), 'teacher moves on at once: the phone is on question 2'); const o = await order(a); await mark(a); await sleep(AFTER);
    ok(await same(a) && await order(a) === o, 'teacher moves on at once: question 2 is not drawn again and its answers do not change places'); ok(await onQuestion(b, 2), 'the phone that had not answered is on question 2 too');
    await tap(a, 'right'); await tap(b, 'wrong'); await until(async () => (await game(h)).phase === 'reveal'); await sleep(AFTER);
    const g = await game(h); ok(player(g, 'Maya').answered === 2 && player(g, 'Maya').correct === 2 && player(g, 'Leo').answered === 1 && player(g, 'Leo').correct === 0, 'answers after a quick step are counted once each');
    ok(/Correct!/.test(await screen(a)) && /Not this time/.test(await screen(b)), 'both phones show their own result');
    clean([h, a, b], 'quick next'); await close();
  },
  async scores() {
    const { h, P: [a, b], close } = await room(['Maya', 'Leo'], 2);
    await tap(a, 'wrong'); await until(async () => Object.keys((await game(h)).ans).length === 1); await press(h, 'skip'); await sleep(AFTER); ok(/Not this time/.test(await screen(a)), 'teacher shows the answer at once: the phone keeps its result');
    ok(/Time.s up/.test(await screen(b)), 'the phone with no answer says that time is up'); await press(h, 'toboard', 'nextq'); await onQuestion(a, 2);
    await tap(a, 'right'); await until(async () => Object.keys((await game(h)).ans).length === 1); await press(h, 'skip', 'toboard', 'nextq'); await until(async () => (await game(h)).phase === 'end'); await sleep(200); const end = await screen(a); await sleep(AFTER);
    ok(!/Answer sent|Question \d/.test(end) && !/Answer sent|Question \d/.test(await screen(a)), 'teacher ends the game at once: the final screen stays (' + (await screen(a)).slice(0, 50) + ')');
    clean([h, a, b], 'quick end'); await close();
  },
  async rapid() {
    const { h, P: [a, b], close } = await room(['Maya', 'Leo'], 3);
    await a.evaluate(() => { const o = [...document.querySelectorAll('.opt')], r = o.find(b => /right/.test(b.innerText)); r.click(); r.click(); o.forEach(b => b.click()); r.click(); });
    await until(async () => Object.keys((await game(h)).ans).length === 1); await sleep(AFTER);
    let g = await game(h); ok(a.sent.length === 1, 'seven quick taps send one answer (' + a.sent.length + ')'); ok(g.phase === 'q' && Object.keys(g.ans).length === 1 && Object.values(g.ans)[0].c === g.qs[0].a, 'the first tap is the one that counts');
    await tap(b, 'right'); await until(async () => (await game(h)).phase === 'reveal'); await press(h, 'toboard', 'nextq'); await onQuestion(a, 2);
    await tap(a, 'right'); await tap(b, 'right'); await until(async () => (await game(h)).phase === 'reveal'); await press(h, 'toboard', 'nextq'); await onQuestion(a, 3); await onQuestion(b, 3); await tap(a, 'right'); await sleep(AFTER);
    g = await game(h); ok(player(g, 'Maya').answered === 2 && player(g, 'Maya').correct === 2 && a.sent.length === 3, 'three questions in quick succession: one answer each'); ok(/Answer sent/.test(await screen(a)), 'and the phone says “Answer sent” on the third');
    clean([h, a, b], 'rapid taps'); await close();
  },
  async late() {
    const { h, P: [a, b], close } = await room(['Maya', 'Leo'], 3); let go; a.hold = new Promise(r => { go = r; });
    await tap(a, 'right'); await press(h, 'skip', 'toboard', 'nextq'); await onQuestion(a, 2); await mark(a); a.hold = null; go(); await sleep(AFTER);
    let g = await game(h); ok(a.sent.length === 1 && g.phase === 'q' && g.i === 1 && !Object.keys(g.ans).length, 'an answer that arrives after the next question has started is not counted for it'); ok(player(g, 'Maya').answered === 0 && player(g, 'Maya').score === 0, 'and it gives no points');
    ok(await same(a), 'the phone stays on question 2'); await tap(a, 'right'); await until(async () => Object.keys((await game(h)).ans).length === 1); await sleep(AFTER); ok(/Answer sent/.test(await screen(a)), 'the student can still answer question 2');
    await tap(b, 'right'); await until(async () => (await game(h)).phase === 'reveal'); g = await game(h); ok(player(g, 'Maya').answered === 1 && player(g, 'Maya').correct === 1, 'question 2 is counted normally');
    clean([h, a, b], 'late answer'); await close();
  },
  async twice() {
    const { h, P: [a, b], close } = await room(['Maya', 'Leo'], 2);
    await tap(a, 'right'); await until(async () => Object.keys((await game(h)).ans).length === 1); const first = JSON.stringify((await game(h)).ans), m = a.sent[0];
    const again = c => fetch(S.url + '/__relay/publish', { method: 'POST', body: JSON.stringify({ ...m, id: 'again', data: { ...m.data, c } }) }).then(r => r.status);
    ok(await again(m.data.c) === 204 && await again((m.data.c + 1) % 4) === 204, 'the same message is delivered again, then once more with another answer'); await sleep(200); ok(JSON.stringify((await game(h)).ans) === first, 'repeated messages change nothing');
    await a.reload(); await a.fill('#nm', 'Maya').catch(() => {}); if (await a.locator('#nm').count()) await a.locator('#nm').press('Enter'); await a.waitForSelector('.opt'); await tap(a, 'wrong'); await sleep(AFTER);
    const g = await game(h); ok(a.sent.length === 2 && g.order.length === 2 && JSON.stringify(g.ans) === first, 'a student who reloads the page and answers again keeps the first answer'); await tap(b, 'wrong'); await until(async () => (await game(h)).phase === 'reveal'); await sleep(AFTER);
    ok(player(await game(h), 'Maya').answered === 1 && /Correct!/.test(await screen(a)), 'the result is for the first answer'); clean([h, a, b], 'duplicate answers'); await close();
  }
};
const want = process.argv.slice(2);
for (const k of want.length ? want : Object.keys(T)) { console.log(k); await T[k]().catch(e => ok(false, k + ' stopped: ' + e.message.split('\n')[0])); }
ok(!S.refused.length, 'the message service refused nothing it should have allowed'); await B.close(); S.close(); console.log(bad ? bad + ' problem(s)' : 'all good'); process.exit(bad ? 1 : 0);
