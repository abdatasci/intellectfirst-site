/* Plays thousands of games without pictures.  node sim.mjs */
import * as R from './src/rules.js'; import { PLACES, CASES, SET, NAMES } from './src/data.js';
import { readFileSync } from 'node:fs'; const src = readFileSync(new URL('../if-class/places.js', import.meta.url), 'utf8'), MODEL = { includes: k => src.includes('\n  ' + k + ': a =>') };
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c && bad++ < 15) console.log('WRONG', m); }, st = { games: 0, guilty: 0, sure: 0, calls: 0 };
for (const k in PLACES) { ok(MODEL.includes(k), 'no model of ' + k); ok(PLACES[k].facts.length === 4, k); for (const f of PLACES[k].facts) ok(f.q.length === 3 && f.o.length === 4 && new Set(f.o).size === 4 && f.s.includes('{o}'), k + ' ' + f.q[0]); } CASES.forEach(c => ok(MODEL.includes(c.p) && c.g && c.i, c.t));
for (let s = 0; s < 6000; s++) { const lvl = s % 3, N = 3 + s % 10, g = R.game({ names: NAMES.slice(0, N), lvl, rounds: 1 + s % 4, seed: s * 91 + 3 }); let guard = 0;
  while (!g.over && guard++ < 300) { const S = SET[lvl];
    if (g.step === 'case') { st.games++; if (g.lie >= 0) st.guilty++; ok(new Set(g.sus).size === 2, 'suspects'); ok(g.day.length === S.stops, 'stops'); ok(new Set(g.day.map(d => d.p)).size === S.stops, 'same place twice'); ok(!g.day.some(d => d.p === CASES[g.case].p) && !g.fake.includes(CASES[g.case].p), 'the place of the crime is in the alibi'); ok(g.fake.length === 3 && !g.fake.some(p => g.day.some(d => d.p === p)), 'invented places'); ok(Math.max(...g.was) - Math.min(...g.was) <= 1, 'fair turns'); g.step = 'study'; }
    else if (g.step === 'study') { if (g.lie >= 0) R.invent(g, g.fake[Math.random() * 3 | 0]); g.step = 'one'; }
    else if (g.step === 'one') { const O = R.open(g), h = O.map((x, i) => x.length ? i : -1).filter(i => i >= 0); ok(h.length, 'no questions'); const H = h[Math.random() * h.length | 0], k = O[H][Math.random() * O[H].length | 0]; ok(R.ask(g, H, k), 'ask'); ok(!R.ask({ ...g, asked: [{ h: H, k }] }, H, k), 'twice'); R.said(g, Math.random() * 6 | 0); }
    else if (g.step === 'swap') { ok(g.asked.length === S.ask, 'asked'); g.step = 'two'; }
    else if (g.step === 'two') R.said(g, Math.random() * 6 | 0);
    else if (g.step === 'call') { const h = Math.random() * S.stops | 0; R.call(g, h); if (h !== g.lie) { st.calls++; if (g.call.k >= 0) st.sure++; } else ok(g.call.k < 0, 'the lie is confirmed'); g.step = 'judge'; }
    else if (g.step === 'judge') { ok(g.asked.every(x => R.cmp(x)), 'compare'); R.judge(g, Math.random() < .5, Math.random() * S.stops | 0); ok(g.res.add.every(a => a >= 0 && a <= 3), 'points'); }
    else if (g.step === 'truth') { R.clever(g, 0); R.clever(g, 0); R.next(g); }
  } ok(g.over, 'end'); JSON.stringify(g); }
console.log(n, 'checks,', bad, 'wrong; guilty', (st.guilty / st.games * 100 | 0) + '%, a true hour confirmed', (st.sure / st.calls * 100 | 0) + '%');
