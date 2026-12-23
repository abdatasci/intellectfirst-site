/* Plays whole trips without pictures.  node sim.mjs */
import * as R from './src/rules.js'; import { PRINT, EVENTS, JOBS, TOWNS, ROADS } from './src/data.js';
let n = 0, bad = 0, trap = 0, sets = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('WRONG', m); } };
for (const [k, p] of Object.entries(PRINT)) ok(p.say.length === 3, k); for (const e of EVENTS) { ok(e.t.length === 3, e.id); e.o.forEach(o => ok(o[0].length === 3 && o[3], e.id)); } for (const j of JOBS) ok(j.say.length === 3, j.n); for (const r of ROADS) ok(TOWNS[r[0]] && TOWNS[r[1]] && r[2].length === 3, r);
const min = (L, f) => L.reduce((a, b) => f(b) < f(a) ? b : a);
function play(seed, sort) {
  const t = R.trip(seed), good = sort === 'reader', r = R.rng(seed + 5), choice = L => { sets++; const c = min(L, o => o.price), b = min(L, o => R.worth(R.real(o, t.facts))); if (c !== b) trap++; L.forEach(o => { ok(o.print.length >= 1 || o.kind === 'hotel', 'no small print'); ok(new Set(o.print).size === o.print.length, 'same line twice'); ok(R.real(o, t.facts).cost >= 0, 'cost'); ok(!R.CLASH.some(c => c.every(k => o.print.includes(k))), 'two lines that cannot both be true'); ok(o.kind !== 'lift' || !o.print.some(k => k === 'stand' || k === 'change'), 'car'); ok(o.print.every(k => PRINT[k]), 'line'); }); return good ? b : sort === 'cheap' ? c : R.pick(r, L); }; let k = 0;
  while (!t.over && k++ < 60) {
    if (t.step === 'road') { const road = R.pick(r, R.roads(t)); R.go(t, road, choice(R.tickets(t, road))); if (!t.over) R.trouble(t); }
    else if (t.step === 'event') { for (const x of R.news(t)) t.cash += x.cash; const e = R.event(t); R.choose(t, e, good ? e.o.indexOf(min(e.o, o => -(o[1] + o[2] + (o[4] ? o[4][1] : 0)))) : (r() * e.o.length) | 0); }
    else { const j = R.job(t), g = typeof j.get === 'function' ? j.get(t.facts) : j.get; if (good ? t.cash < 260 && g >= 75 && t.day < 5 : r() < .25) R.work(t); R.sleep(t, choice(R.beds(t))); R.trouble(t); }
  } ok(t.over, 'never arrived'); ok(Number.isFinite(t.cash), 'cash'); return t;
}
for (const s of ['reader', 'cheap', 'random']) { const L = Array.from({ length: 600 }, (_, i) => play(i + 1, s)), a = f => Math.round(L.reduce((x, t) => x + f(t), 0) / L.length); console.log(s.padEnd(7), 'money', a(t => t.cash), 'energy', a(t => t.energy), 'day', (L.reduce((x, t) => x + t.day, 0) / L.length).toFixed(1), 'stars', [1, 2, 3].map(q => L.filter(t => t.final.stars === q).length).join('/')); }
console.log('the cheapest advert is a mistake in', Math.round(trap / sets * 100) + '%'); console.log(n, 'checks,', bad, 'wrong'); process.exit(bad ? 1 : 0);
