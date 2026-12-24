/* Plays thousands of games without pictures.  node sim.mjs */
import * as R from './src/rules.js'; import { PLACES, CLUES, ASK, EVENTS, NAMES } from './src/data.js';
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c && bad++ < 15) console.log('WRONG', m); }, one = {}, guests = [0, 0, 0, 0, 0];
for (const k in PLACES) { const p = PLACES[k]; ok(p.roles.length === 5 && p.words.length === 4 && p.tags.every(t => CLUES[t]?.length === 3), k); for (const r of p.roles) for (const w of [...p.n.toLowerCase().split(' ')]) ok(!`${r[1]} ${r[2]}`.toLowerCase().includes(w), k + ' name in ' + r[0]); }
ok(ASK.every(a => new Set(a).size === 14), 'questions'); ok(EVENTS.every(e => e[1].length === 3), 'events');
for (let s = 0; s < 6000; s++) { const lvl = s % 3, N = 3 + s % 10, stops = 3 + s % 3, g = R.game({ names: NAMES.slice(0, N), lvl, stops, seed: s * 77 }); let guard = 0; const seen = new Set();
  while (!g.over && guard++ < 500) {
    if (g.step === 'deal') { ok(!seen.has(g.place), 'place again'); seen.add(g.place); ok(new Set(g.table).size === (lvl ? 10 : 8) && g.table.includes(g.place), 'table'); ok(lvl || g.table.every(k => PLACES[k].a), 'level'); const f = g.table.filter(k => PLACES[k].tags.includes(g.clue)); ok(f.includes(g.place), 'clue is false'); ok(f.length >= 2, 'clue too easy ' + g.place + ' ' + g.clue + f.length); one[f.length] = (one[f.length] || 0) + 1; ok(g.roles.filter(r => r < 0).length === 1 && g.roles[g.guest] === -1, 'guest'); if (N === 5) guests[g.guest]++; g.step = 'talk'; }
    else if (g.step === 'talk') { const L = R.can(g); ok(L.length, 'nobody can answer'); const t = L[Math.random() * L.length | 0]; ok(t !== g.from && t !== g.last, 'who'); ok(R.ask(g, t), 'ask'); ok(new Set(g.idea).size === 3, 'ideas'); R.answered(g); if (Math.random() < .04) R.early(g); }
    else if (g.step === 'event') R.afterEvent(g);
    else if (g.step === 'vote') { if (N < 9) ok(g.count.filter(c => !c).length <= 2, 'somebody never answered ' + g.count); R.vote(g, Math.random() < .2 ? null : Math.random() * N | 0); }
    else if (g.step === 'guess') { R.guess(g, g.table[Math.random() * g.table.length | 0]); ok(g.res.add.every(a => a >= 0 && a <= 5), 'points'); }
    else if (g.step === 'result') { const t = g.P.reduce((a, p) => a + p.pts, 0); R.clever(g, 0); R.clever(g, 1); ok(g.P.reduce((a, p) => a + p.pts, 0) === t + 1, 'clever'); R.next(g); }
  } ok(g.over && seen.size === stops, 'end'); JSON.parse(JSON.stringify(g)); }
console.log(n, 'checks,', bad, 'wrong; places that fit a clue', JSON.stringify(one), 'guest with 5 players', guests.join(' '));
