/* Question bank: choosing questions for consecutive matches. Made-up players, no network. node tests/qa/question-bank/select.test.mjs */
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import '../../../live/bank/select.js';
const B = globalThis.IFBank, DAY = 864e5, T0 = Date.UTC(2027, 0, 4, 9); let bad = 0;
const ok = (c, m, x) => { console.log((c ? '  ok   ' : '  FAIL ') + m + (c || x === undefined ? '' : ': ' + JSON.stringify(x))); if (!c) bad++; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const bank = l => B.unpack(JSON.parse(fs.readFileSync(new URL(`../../../live/bank/${l.toLowerCase()}.json`, import.meta.url))));
const LEVELS = [...B.LEVELS, ...B.KIDS, ...B.EXAM], ALL = Object.fromEntries(LEVELS.map(l => [l, bank(l)])), play = l => B.filter(ALL[l], {});
const twice = a => a.length !== new Set(a).size;

console.log('The files');
const every = LEVELS.flatMap(l => ALL[l]); ok(!twice(every.map(q => q.id)), `${every.length} questions, every id is used once`);
ok(!twice(every.map(q => [q.txt || (q.r && q.r.say) || '', q.p, q.o[0]].join('|').toLowerCase())), 'no question is there twice');
ok(every.every(q => q.id && q.l && q.s && q.u && q.t && [1, 2, 3].includes(q.d) && q.o.length >= 3 && !twice(q.o)), 'every question has its level, unit, topic, skill, difficulty and 3 or 4 different answers');
for (const l of LEVELS) ok(play(l).length >= 500, `${l}: ${play(l).length} can be played without a recording`);
ok(LEVELS.every(l => play(l).every(q => q.s !== 'l')), 'listening is left out unless a game asks for it');
{ const L = LEVELS.flatMap(l => B.filter(ALL[l], { audio: true, skills: ['l'] })), no = every.filter(q => q.s === 'l' && !B.plays(q)), file = q => new URL(`../../../listen/audio/${q.r.f}.mp3`, import.meta.url);
  ok(L.length > 0 && L.every(q => fs.existsSync(file(q)) && q.r.n > 0 && q.r.n <= 30), `a game that asks for listening gets ${L.length} questions, each with a recording that is on the site`);
  ok(no.length > 0 && !no.some(q => L.includes(q)) && no.every(q => !q.r.f), `${no.length} listening questions without a published recording are never chosen`); }
{ const like = JSON.parse(fs.readFileSync(new URL('../../../tools/question-bank/src/likeness.json', import.meta.url))), by = Object.fromEntries(every.map(q => [q.id, q])), full = q => /___/.test(q.p) ? q.p.replace('___', q.o[0]) : q.p + ' ' + q.o[0];
  ok(createHash('sha256').update(every.map(q => q.id + full(q)).sort((a, b) => a < b ? -1 : 1).join('\n')).digest('hex').slice(0, 16) === like.checked, 'the check by meaning has seen every question as it is now');
  ok(like.pairs.every(([a, b, s]) => by[a].l !== by[b].l ? s < like.across : s < like.same && by[a].c && by[a].c === by[b].c), `${like.pairs.length} pairs with a close meaning: none nearly the same, and never two in one match`); }
const heist = LEVELS.flatMap(l => B.filter(ALL[l], { mission: 'heist' })); ok(heist.filter(q => q.w).every(q => { const v = B.toLive(q, 's'); return v.w.every((r, i) => (i === v.a) === !r); }), 'mission clues: every wrong answer has its reason, the right one has none');

console.log('Two competitors');
for (const l of LEVELS) {
  const p = play(l), H = [{}, { [p[3].id]: [T0 - DAY, 1] }], o = { pool: p, n: 12, seed: 'm-' + l, now: T0, history: H }, a = B.pick(o), b = B.pick({ ...o, pool: [...p].reverse(), history: [...H].reverse() });
  if (!same(a, b) || a.ids.includes(p[3].id)) ok(false, l + ': the two devices do not agree, or one player had seen a question');
}
ok(true, 'both devices choose the same questions, order and answer places, from any file order; what one of them saw yesterday is left out');
ok(!same(B.pick({ pool: play('B1'), n: 12, seed: 'a', now: T0 }).ids, B.pick({ pool: play('B1'), n: 12, seed: 'b', now: T0 }).ids), 'another match gets other questions');

console.log('Consecutive matches, 10 questions, two players');
for (const l of LEVELS) {
  let H = [{}, {}], seen = new Set(), first = 0, inMatch = 0, close = 0, bal = 0; const p = play(l), by = Object.fromEntries(ALL[l].map(q => [q.id, q])), games = 60;
  for (let m = 0; m < games; m++) {
    const now = T0 + m * 36e5, r = B.pick({ pool: p, n: 10, seed: l + m, now, history: H }), Q = r.ids.map(i => by[i]);
    if (twice(r.ids) || r.ids.length !== 10) inMatch++; if (twice(Q.map(q => q.c).filter(Boolean)) || twice(Q.map(q => q.g).filter(Boolean))) close++;
    if (!first && r.ids.some(i => seen.has(i))) first = m + 1; r.ids.forEach(i => seen.add(i));
    H = H.map(h => B.mark(h, r.ids, now)); if (new Set(Q.map(q => q.s)).size >= 3) bal++;
  }
  ok(!inMatch && !close, `${l}: ${games} matches, no repeat inside a match; first question seen before in match ${first || '—'}; ${seen.size} of ${p.length} used`);
  ok(first === 0 || first > 40, `${l}: more than 40 matches without a repeat`, first);
}
{ const p = play('B1'); let H = [{}], last = {}, min = Infinity;
  for (let m = 0; m < 120; m++) { const r = B.pick({ pool: p, n: 10, seed: 'z' + m, now: T0 + m * DAY, history: H }); r.ids.forEach(i => { if (last[i] !== undefined) min = Math.min(min, m - last[i]); last[i] = m; }); H = [B.mark(H[0], r.ids, T0 + m * DAY)]; }
  ok(min >= 14, `one match a day for 120 days: a question comes back after ${min} days at the earliest`); }

console.log('Fairness');
{ const n = 40, a = B.order(n, 's', 'Maya', 6), b = B.order(n, 's', 'Leo', 6), set = (x, k) => [...x.slice(0, k)].sort((p, q) => p - q);
  ok([6, 12, 18, 24, 36, 40].every(k => same(set(a, k), set(b, k))) && !same(a, b) && same(a, B.order(n, 's', 'Maya', 6)), 'after every six questions two phones have had the same six, in their own order; loading again gives the same order');
  let diff = 0; for (const l of B.LEVELS) for (let m = 0; m < 50; m++) { const q = B.pick({ pool: play(l), n: 24, seed: 'f' + m, now: T0 }).qs, avg = x => x.reduce((s, y) => s + y.d, 0) / x.length; diff = Math.max(diff, Math.abs(avg(q.slice(0, 12)) - avg(q.slice(12)))); }
  ok(diff <= .26, 'the first and the second half of a game are equally hard', diff);
  const at = [0, 0, 0, 0]; let four = 0; for (const l of B.LEVELS) for (const q of play(l)) if (q.o.length === 4) { at[B.toLive(q, 'pos').a]++; four++; } ok(at.every(x => Math.abs(x / four - .25) < .03), 'the right answer is in each place equally often', at.map(x => +(x / four).toFixed(2))); }

console.log('Reload and history');
{ const r = B.pick({ pool: play('A2'), n: 15, seed: 'r1', now: T0 }), again = B.restore(ALL.A2, JSON.parse(JSON.stringify(r.ids)), r.seed); ok(same(again, r.qs), 'a match loaded again has the same questions and answer places');
  const h = B.mark({}, r.ids, T0); ok(same(B.mark(h, r.ids, T0), h), 'the same match noted twice counts once');
  const big = B.mark({}, play('B1').map(q => q.id), T0), t = B.trim(B.mark(big, r.ids, T0 + 1), 100); ok(Object.keys(t).length === 100 && r.ids.every(i => t[i]), 'a long history keeps the newest entries'); }
{ const p = play('C1').slice(0, 7), r = B.pick({ pool: p, n: 20, seed: 'x', now: T0 }); ok(r.ids.length <= 7 && !twice(r.ids), 'a small pool gives a shorter match, never a repeat'); ok(B.pick({ pool: [], n: 5, seed: 'x' }).ids.length === 0, 'an empty pool gives nothing'); }
console.log(bad ? `\n${bad} FAILED` : '\nAll checks passed'); process.exit(bad ? 1 : 0);
