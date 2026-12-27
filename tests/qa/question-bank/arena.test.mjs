/* The question bank in IF Arena (Word Duel, Quiz Chess, party levels) and IF Kart: two made-up players in a closed copy of the site.
     node scripts/build.mjs && PLAYWRIGHT=… CHROME=… node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/question-bank/arena.test.mjs <duel|chess|kart> */
import { serve, browser } from '../games/server.mjs';
const S = await serve(), B = await browser(), PART = process.argv[2] || 'duel', errors = []; let bad = 0;
const ok = (c, m, x) => { console.log((c ? '  ok   ' : '  FAIL ') + m + (c || x === undefined ? '' : ': ' + JSON.stringify(x))); if (!c) bad++; };
const twice = a => a.length !== new Set(a).size, C = await B.newContext({ viewport: { width: 1100, height: 850 } }); C.setDefaultTimeout(15000);
const page = async url => { const p = await C.newPage(); p.on('pageerror', e => errors.push(e.message)); await p.goto(S.url + url); return p; };
const seen = p => p.evaluate(() => IFQuick.seen());
async function challenge(a, b, game, lv) {
  await a.click('[data-ch]'); await a.click(`.sheet [data-g="${game}"]`); await a.selectOption('#lv', lv); await a.click('#send'); await b.click('#tok');
}
/** Both players answer the ten questions; returns what they saw. */
async function duel(P) {
  return Promise.all(P.map(async p => { const L = [];
    for (let i = 1; i <= 10; i++) {
      await p.waitForFunction(i => new RegExp('Question ' + i + ' of 10').test(document.querySelector('.duel')?.textContent || '') && document.querySelector('.os button:not([disabled])'), i);
      L.push(await p.evaluate(() => [document.querySelector('.q').textContent, ...[...document.querySelectorAll('.os button')].map(b => b.textContent)].join('|'))); await p.click('.os button');
    }
    await p.waitForSelector('#again', { timeout: 90000 }); return L;   // full Chrome slows the tab behind: that player needs 3 to 4 seconds an answer
    }));
}
if (PART !== 'kart') {
  const P = [await page('/play/?local=Maya'), await page('/play/?local=Leo')];
  if (PART === 'duel') {
    await challenge(P[0], P[1], 'duel', 'v-B1'); const [a, b] = await duel(P);
    ok(a.join() === b.join() && !twice(a), 'Word Duel: both players had the same ten different questions'); ok(Object.keys(await seen(P[0])).length === 10, 'the ten questions are in the history');
    await P[1].click('#again'); await P[0].waitForTimeout(300); await P[0].click('#again'); const [c, d] = await duel(P); ok(c.join() === d.join() && !twice([...a, ...c]), 'rematch: the same questions for both, none from the first game');
    await P[0].click('#lobby'); await P[1].click('#lobby'); await C.route(/live\/bank\/\w+\.json/, r => r.abort());
    await P[0].reload(); await challenge(P[0], P[1], 'duel', 'v-B2'); await P[0].waitForFunction(() => /Which word means/.test(document.body.textContent)).catch(async e => { console.log(await P[0].innerText('main, body')); throw e; }); ok(true, 'if the bank cannot be loaded, the old word list is used');
  } else {
    const lv = await P[0].evaluate(async () => { const out = {}; for (const l of ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Starters', 'Movers', 'Flyers', 'IELTS']) { const q = await IFQuick.get(l, 120, {}); out[l] = [q.length, new Set(q.map(x => x.id)).size, new Blob([JSON.stringify(q)]).size, (await IFQuick.get(l, 10, { short: 28 })).length]; } return out; });
    ok(Object.values(lv).every(x => x[0] === x[1] && x[0] >= 90 && x[2] < 45000 && x[3] === 10), 'every level: enough different questions, small enough for one message', lv); console.log('       ' + JSON.stringify(lv));
    await challenge(P[0], P[1], 'qchess', 'v-C2'); const me = await Promise.race(P.map(p => p.waitForSelector('[data-qa]').then(() => p))); ok(/answer the question first/.test(await me.innerText('#status')), 'Quiz Chess: a bank question before the move');
    ok(Object.keys(await seen(me)).length === 0, 'questions not yet asked are not counted as seen'); await me.click('[data-qa]'); const h = Object.keys(await seen(me)); ok(h.length === 1 && /^c2-/.test(h[0]), 'the answered question is', h);
    await P[0].reload(); await P[1].reload(); await P[0].waitForSelector('[data-ch]:not([disabled])'); await P[0].click('#party'); const L = await P[0].$$eval('#plv option', l => l.map(x => x.textContent)); ok(['A0', 'C2', 'Starters', 'IELTS'].every(x => L.includes(x)) && L.length === 11, 'party games offer all eleven levels', L);
  }
} else {
  const p = await page('/a/if-kart/?level=movers'); let before = [];
  for (const lv of ['movers', 'movers', 'pet']) {
    const q = await p.evaluate(async lv => { await IFKART.start(lv); const s = IFKART.state(); return s.QS.map(x => [x.id || '', x.o.length, x.o[x.a]]); }, lv), ids = q.map(x => x[0]).filter(Boolean);
    ok(ids.length === 60 && !twice(ids) && q.every(x => x[1] === 3 || !x[0]) && q.every(x => x[2]), `IF Kart ${lv}: 60 bank questions with three answers, mixed with ${q.length - ids.length} of its own`, [ids.length, q.length]);
    if (lv === 'movers') { ok(!ids.slice(0, 5).some(i => before.includes(i)), 'questions from the last race do not come back first'); }
    const asked = await p.evaluate(async () => { for (let i = 0; i < 6; i++) { IFKART.ask(); document.querySelector('#qo button').click(); } return Object.keys(IFQuick.seen()); }); before = asked;
    ok(asked.length >= 3, 'questions that were asked are in the history', asked);
  }
}
ok(errors.length === 0, 'no script errors', errors); console.log(bad ? `\n${bad} checks FAILED` : '\nAll checks passed'); await B.close(); S.close(); process.exit(bad ? 1 : 0);
