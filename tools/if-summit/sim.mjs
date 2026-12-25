/* Plays whole climbs without pictures.  node sim.mjs */
import * as R from './src/rules.js'; import { PATHS, WEATHER, GEAR } from './src/data.js'; import { words } from '../if-class/words.mjs';
const { decks, topics } = words(); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('WRONG', m); } };
for (const w of WEATHER) ok(w.t.length === 3 && w.why, w.id); for (const k in PATHS) ok(PATHS[k].say.length === 3 && PATHS[k].mix.length === 3, k); for (const k in GEAR) ok(GEAR[k].say.length === 3, k); ok(Object.keys(topics).length >= 15, 'topics');
/* how often a word is guessed on each path, by level of its cards */
const HIT = { forest: .9, ridge: .74, wall: .55 }, PACE = { forest: 8, ridge: 11, wall: 15 };
function value(g, p, item) { const k = R.terms(g, p, item), tries = k.s / PACE[p]; return tries * (HIT[p] * k.up - (1 - HIT[p]) * k.down); }
const stat = { days: [], won: { read: 0, forest: 0, wall: 0, ridge: 0 }, rep: 0 };
for (let s = 1; s <= 1500; s++) {
  const kinds = ['read', 'forest', 'ridge', 'wall'], r = R.rng(s + 9), g = R.game({ teams: kinds, lvl: s % 3, time: 60, len: ['short', 'normal', 'long'][s % 3], topics: Object.keys(topics).slice(0, 3 + s % 12), seed: s }); let k = 0; const rd = R.shuffle(r, kinds); g.teams.forEach((t, i) => { t.n = rd[i]; });
  while (!g.over && k++ < 400) {
    if (g.step === 'news') { ok(R.today(g).t[g.lvl], 'news'); g.step = 'path'; }
    const t = R.team(g), P = Object.keys(PATHS), item = t.gear[0], path = t.n === 'read' ? P.reduce((a, b) => value(g, b, item) > value(g, a, item) ? b : a) : t.n, L = R.cards(g, decks, path); ok(new Set(L.map(x => x.w)).size === L.length, 'same card twice'); ok(L.length >= 6, `few cards ${L.length} ${path} lv${g.lvl}`); const seen = L.slice(0, 5).filter(x => g.used.includes(x.w)).length; stat.rep += seen;
    const low = R.floor(g, t), was = t.at; R.choose(g, path, item); let left = R.terms(g, path, item).s; for (const x of L) { left -= PACE[path] * (.6 + r() * .8); if (left < 0) break; g.log.push({ w: x.w, ok: r() < HIT[path] }); } R.end(g, r() < .5 ? (r() * 4) | 0 : -1);
    ok(t.at >= low, 'below a camp'); ok(t.at <= g.top && Number.isInteger(t.at), 'step ' + t.at); while (g.find.length) R.take(g, g.find[0].pick[r() < .5 ? 0 : 1]); ok(JSON.stringify(JSON.parse(JSON.stringify(g))) === JSON.stringify(g), 'save'); R.next(g);
  } ok(g.over, 'never finished'); stat.days.push([g.len, g.day]); stat.won[R.rank(g)[0].n]++;
}
for (const l of ['short', 'normal', 'long']) { const L = stat.days.filter(d => d[0] === l).map(d => d[1]); console.log(l, 'days', (L.reduce((a, b) => a + b) / L.length).toFixed(1), 'longest', Math.max(...L)); }
console.log('wins', JSON.stringify(stat.won), 'repeated cards', stat.rep); console.log(n, 'checks,', bad, 'wrong'); process.exit(bad ? 1 : 0);
