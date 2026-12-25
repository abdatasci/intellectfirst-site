/* Plays whole weeks without pictures.  node sim.mjs */
import * as R from './src/rules.js'; import { PLACES, VALUE } from './src/data.js'; import { words } from '../if-class/words.mjs';
const { decks, topics } = words(); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('WRONG', m); } };
for (const k in PLACES) for (const s in VALUE) ok(PLACES[k][s].length === 3 && new Set(PLACES[k][s]).size === 3, k + s); ok(Object.keys(topics).every(t => Object.values(PLACES).some(p => p.topics.includes(t))), 'every topic has a place');
const won = { reader: 0, first: 0 }; let few = 99, again = 0, turns = 0;
for (let s = 1; s <= 1500; s++) {
  const k = 2 + s % 3, r = R.rng(s + 3), g = R.game({ teams: Array.from({ length: k }, (_, i) => i ? 'first' : 'reader'), lvl: s % 3, time: 60, len: ['short', 'normal', 'long'][s % 3], seed: s }); let q = 0; const saw = new Set();
  while (!g.over && q++ < 200) {
    if (g.step === 'calls') { ok(g.calls.length === k + 1, 'calls'); ok(new Set(g.calls.map(c => c.p)).size === k + 1, 'two calls from one place'); ok(g.calls.filter(c => c.s === 'big').length === 1, 'one big story'); for (const c of g.calls) { ok(!saw.has(c.p + c.s), 'same call twice'); saw.add(c.p + c.s); } g.step = 'choose'; }
    const F = R.free(g), p = R.paper(g); ok(F.length >= 2, 'a choice'); const c = p.n === 'reader' ? F.reduce((a, b) => VALUE[b.s] > VALUE[a.s] ? b : a) : F[(r() * F.length) | 0]; R.choose(g, c.p); const L = R.cards(g, decks); few = Math.min(few, L.length); ok(new Set(L.map(x => x.w)).size === L.length, 'same card twice'); turns++; if (L.slice(0, 7).some(x => g.used.includes(x.w))) again++;
    const m = 4 + (r() * 5 | 0); for (const x of L.slice(0, m)) g.log.push({ w: x.w, m: r() < .7 ? 1 : r() < .5 ? 0 : -1 }); const was = p.readers; R.end(g, r() < .8 ? { w: L[0].w, text: '', good: r() < .7 } : null); ok(p.readers >= was && p.readers % 1000 === 0, 'readers'); ok(JSON.stringify(JSON.parse(JSON.stringify(g))) === JSON.stringify(g), 'save'); R.next(g);
  } ok(g.over && g.papers.every(p => p.page.length === g.rounds), 'every paper has a full page'); if (k === 2) won[R.rank(g)[0].n]++;
}
console.log('two papers, wins', JSON.stringify(won), 'fewest cards', few, 'turns with an old card', again, 'of', turns); console.log(n, 'checks,', bad, 'wrong'); process.exit(bad ? 1 : 0);
