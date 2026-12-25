/* Front Page without pictures: papers, rounds, phone calls, words and readers. All state is plain data, so a game can be saved at any moment. */
import { PLACES, VALUE } from './data.js';
export const rng = s => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const shuffle = (r, L) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
export const ROUNDS = { short: 3, normal: 4, long: 5 }, MIX = [['A'], ['A', 'B'], ['B', 'C']], SKIP = 3;
export function game(o) { const g = { ...o, rounds: Math.min(ROUNDS[o.len], o.teams.length > 3 ? 4 : 5), round: 1, turn: 0, step: 'calls', used: [], papers: o.teams.map(n => ({ n, readers: 0, words: 0, taboo: 0, page: [] })), calls: null, place: null, log: null, told: {}, over: 0 }; g.calls = calls(g); return g; }
/* the papers take turns to choose first */
export const order = g => g.papers.map((_, i) => (i + g.round - 1) % g.papers.length), now = g => order(g)[g.turn], paper = g => g.papers[now(g)];
/* one more call than there are papers: one big story, one that is not worth the trip, the rest are good. Nobody hears the same call twice */
export function calls(g) {
  const r = rng(g.seed * 17 + g.round * 131), n = g.papers.length + 1, key = Object.keys(PLACES), left = s => key.filter(p => !g.told[p + s]); let best = [];
  for (let t = 0; t < 600 && best.length < n; t++) { const out = [], used = p => out.some(c => c.p === p); for (const s of ['big', 'small', 'mid', 'mid', 'mid'].slice(0, n)) for (const q of s === 'mid' ? ['mid', 'small'] : [s]) { const L = (t < 500 ? left(q) : key).filter(p => !used(p)); if (L.length) { const rest = p => ['big', 'mid', 'small'].filter(k => !g.told[p + k]).length + r() * (t < 20 ? .9 : 2.5); out.push({ p: L.map(p => [p, rest(p)]).sort((a, b) => b[1] - a[1])[0][0], s: q, by: -1 }); break; } } if (out.length > best.length) best = out; }
  for (const c of best) g.told[c.p + c.s] = 1; return shuffle(r, best);
}
export const free = g => g.calls.filter(c => c.by < 0), call = g => g.calls.find(c => c.p === g.place);
export function choose(g, p) { g.place = p; call(g).by = now(g); g.log = []; g.step = 'play'; }
export function cards(g, decks, n = 40) { const mix = MIX[g.lvl], r = rng(g.seed * 31 + g.round * 101 + g.turn * 7), all = PLACES[g.place].topics.flatMap(t => (decks[t] || []).map(x => ({ w: x[0], lv: x[1], t: x[2], tag: t }))).filter((x, i, a) => x.t && x.t.length > 2 && a.findIndex(y => y.w === x.w) === i), ok = all.filter(x => mix.includes(x.lv)), seen = new Set(g.used), a = shuffle(r, ok.filter(x => !seen.has(x.w))), b = shuffle(r, all.filter(x => !mix.includes(x.lv) && !seen.has(x.w))), c = ok.filter(x => seen.has(x.w)); return [...a, ...b, ...c].slice(0, n); }
/* m: 1 guessed, 0 skipped, -1 taboo. Every line of the story brings a thousand readers for its size */
export function count(g) { const v = VALUE[call(g).s], ok = g.log.filter(x => x.m > 0).length, tb = g.log.filter(x => x.m < 0).length, lines = Math.max(0, ok - tb); return { v, ok, tb, lines, readers: lines * v * 1000 }; }
/* ends a turn: head {w, text, good} */
export function end(g, head) { const c = count(g), p = paper(g), extra = head && head.good ? 2000 : 0; for (const x of g.log) g.used.push(x.w); p.words += c.ok; p.taboo += c.tb; p.readers += c.readers + extra; p.page.push({ place: g.place, s: call(g).s, lines: c.lines, readers: c.readers + extra, w: head ? head.w : '', text: head ? head.text : '', good: !!(head && head.good) }); g.last = { ...c, extra }; g.step = 'printed'; }
export function next(g) { g.place = g.log = null; g.turn++; if (g.turn < g.papers.length) { g.step = 'choose'; return; } g.turn = 0; if (g.round >= g.rounds) { g.over = 1; g.step = 'end'; return; } g.round++; g.calls = calls(g); g.step = 'calls'; }
export const rank = g => g.papers.map((t, i) => ({ ...t, i })).sort((a, b) => b.readers - a.readers || b.words - a.words);
