/* Plays whole towns without pictures.  node sim.mjs */
import { town, deal, move, sign, week, next, fit, income, WEEKS, lines, stars, LOAN } from './src/rules.js'; import { PLOTS, SHOPS, ZONES, HOURS, WANTS, TALK } from './src/data.js';
let wrong = 0, n = 0; const ok = (c, m) => { n++; if (!c) { wrong++; console.log('WRONG', m); } };
for (const [k, o] of [...Object.entries(SHOPS), ...Object.entries(ZONES), ...Object.entries(HOURS), ...Object.entries(WANTS)]) ok(o.say.length === 3, k);
/* sort: 'good' reads and negotiates well, 'reader' reads well and pays the first price, 'talker' negotiates well and plans badly, 'careless' does neither */
const play = (seed, sort) => {
  const t = town(seed);
  while (!t.over) {
    const j = t.job, free = PLOTS.map((_, i) => i).filter(i => !t.shops.some(s => s.plot === i)), right = free.find(i => PLOTS[i][0] === j.zone);
    ok(right !== undefined, 'no free place in ' + j.zone); ok(j.list.includes(j.id) && new Set(j.list).size === j.list.length && j.list.length >= 3, 'list'); ok(new Set(j.who).size === 3, 'people'); ok(!t.shops.some(s => s.id === j.id), 'twice'); lines(j, 2).forEach(x => ok(x, 'line'));
    const good = sort === 'good' || sort === 'reader', plan = good ? { id: j.id, plot: right, hours: j.hours } : { id: j.list[seed % j.list.length], plot: free[seed % free.length], hours: ['early', 'day', 'late'][(seed + t.week) % 3] };
    const d = deal(j, plan.id); if (sort === 'good' || sort === 'talker') { move(d, 'ask'); move(d, 'offer', d.want); while (!d.done && !d.last) move(d, 'price', ['kind', d.ask - 200]); } if (!d.done) move(d, 'agree'); ok(d.price > 0 && d.price <= d.start, 'price');
    sign(t, plan, d); const w = week(t); ok(Number.isFinite(t.cash), 'cash'); next(t);
  } return t;
};
for (const sort of ['good', 'reader', 'talker', 'careless']) { const R = Array.from({ length: 300 }, (_, i) => play(i + 1, sort)), avg = f => R.reduce((a, t) => a + f(t), 0) / R.length; console.log(sort.padEnd(9), 'money', Math.round(avg(t => t.cash)), 'happy', Math.round(avg(t => t.happy)), 'stars', [1, 2, 3].map(s => R.filter(t => stars(t) === s).length).join('/')); }
console.log(n, 'checks,', wrong, 'wrong'); process.exit(wrong ? 1 : 0);
