/* Plays thousands of games without pictures.  node sim.mjs */
import * as R from './src/rules.js'; import { ROOMS, JOBS, CREW, NAMES, FOUND } from './src/data.js';
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c && bad++ < 15) console.log('WRONG', m); }, W = {}, len = {};
for (const k in ROOMS) { const r = ROOMS[k]; ok(r.s.length === 5 && r.bad.length === 3 && r.job.every(j => JOBS[j]), k); for (const s of r.s) { ok(s.length === 3, k); for (const [t, ...a] of s) ok(t && a.length === 3 && new Set(a).size === 3, k + ': ' + t); } }
for (let s = 0; s < 9000; s++) { const N = 4 + s % 9, g = R.game({ names: NAMES.slice(0, N), lvl: s % 3, seed: s * 13 + 1 }); ok(R.bads(g).length === CREW[N][0], 'saboteurs'); let guard = 0;
  while (!g.over && guard++ < 300) {
    if (g.step === 'cards') R.dawn(g); else if (g.step === 'report') { ok(JOBS[g.want], 'job'); ok(g.P.length > 7 || !R.room(g).job.some(j => g.P.some(p => p.job === j)) || g.P.some(p => p.job === g.want), 'nobody has the job'); g.step = 'team'; }
    else if (g.step === 'team') { ok(R.size(g) <= g.P.filter((_, i) => R.canGo(g, i)).length, 'too few people'); let k = 0; while (g.team.length < R.size(g) && k++ < 500) { const i = Math.random() * N | 0; if (!g.team.includes(i)) R.pick(g, i); } ok(g.team.length === R.size(g) && new Set(g.team).size === g.team.length && !g.team.includes(g.lobby), 'team'); g.step = 'agree'; }
    else if (g.step === 'agree') R.agree(g, Math.random() < .6); else if (g.step === 'work') { const w = g.work[g.i]; ok(new Set(g.work.map(x => x.k)).size === Math.min(5, g.work.length), 'the same step twice'); R.act(g, g.P[w.p].bad ? (Math.random() < .75 ? 1 : 0) : Math.random() < .04 ? 2 : 0); }
    else if (g.step === 'result') { const c = g.res.clue; if (c) { ok(g.P[c.x].bad + g.P[c.y].bad === 1, 'clue'); ok(FOUND[c.k], 'clue kind'); ok(c.x !== g.res.by && c.y !== g.res.by, 'clue about the finder'); } if (R.done(g)) R.end(g); else { ok(g.day < 4, 'too long'); R.stay(g, Math.random() < .5 ? Math.random() * N | 0 : -1); } }
  } ok(g.over, 'end'); W[N] = W[N] || [0, 0]; W[N][g.win === 'bad' ? 1 : 0]++; len[g.day + 1] = (len[g.day + 1] || 0) + 1; JSON.stringify(g); }
console.log(n, 'checks,', bad, 'wrong; with random teams the guests win', Object.entries(W).map(([k, v]) => `${k}: ${v[0] / (v[0] + v[1]) * 100 | 0}%`).join(', '), 'days', JSON.stringify(len));
