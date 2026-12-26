/* The rules of Twelve Districts, without pictures. Teams win districts by offering what the people there really want. */
import { DIST, PROJ, NEEDS, COND, PHRASE } from './data.js'; import { rnd, mix } from '../../if-guest/src/rules.js'; export { rnd, mix };
export const N = DIST.length, KEYS = Object.keys(PROJ), HAND = 5;
/* three rows of four hexagons; the middle row is half a step to the right */
export const place = i => { const r = i / 4 | 0; return [(i % 4) + (r === 1 ? .5 : 0), r]; };
export const near = (a, b) => { const [x, y] = place(a), [u, v] = place(b); return y === v ? Math.abs(x - u) === 1 : Math.abs(y - v) === 1 && Math.abs(x - u) === .5; };
const START = { 2: [4, 7], 3: [0, 3, 9], 4: [0, 3, 8, 11] };
export const turns = n => ({ 2: 10, 3: 9, 4: 8 }[n]);
export function game(o) {
  const g = { s: o.seed | 0, lvl: o.lvl, n: o.teams, strict:o.strict===1?1:0, length:o.length||0, turn: 0, over: 0, step: 'intro', own: Array(N).fill(-1), built: Array(N).fill(null), deck: [], hands: [], log: [], bids: [], t: 0 }; g.max = g.length===1?g.n*2:g.length===2?g.n*4:turns(g.n); START[g.n].forEach((d, i) => { g.own[d] = i; }); g.wish = Array.from({ length: N }, () => null); for (let i = 0; i < N; i++) g.wish[i] = wish(g); for (let i = 0; i < g.n; i++) { g.hands.push([]); fill(g, i); } g.first = rnd(g) * g.n | 0; return g;
}
export const score = (w, k) => { const p = PROJ[k]; return p.f.includes(w.need) && p.b[w.must] ? 3 + (p.b[w.nice] ? 2 : 0) : 0; };
/* a wish is fair only if at least one project is perfect for it */
export const wish = g => { for (;;) { const [must, nice] = mix(g, [0, 1, 2, 3]), w = { need: mix(g, Object.keys(NEEDS))[0], must, nice }; if (KEYS.some(k => score(w, k) === 5)) return w; } };
function draw(g, h) { let i = g.deck.findIndex(k => !h.includes(k)); if (i < 0) { g.deck = [...g.deck, ...mix(g, KEYS)]; i = g.deck.findIndex(k => !h.includes(k)); } return g.deck.splice(i, 1)[0]; }
const fill = (g, i) => { const h = g.hands[i]; while (h.length < HAND) h.push(draw(g, h)); };
export const active = g => (g.first + g.turn) % g.n;
/* a team can go to any district next to its own ones that belongs to nobody or to another team */
export const open = (g, t = active(g)) => { const mine = g.own.map((o, i) => o === t ? i : -1).filter(i => i >= 0), L = g.own.map((_, i) => i).filter(i => g.own[i] !== t && mine.some(m => near(m, i))); return L.length ? L : g.own.map((_, i) => i).filter(i => g.own[i] !== t); };
/* a team with nothing useful usually gets one right project before the offers, so that a turn is rarely lost */
export const go = (g, d) => { g.d = d; g.step = 'wish'; const w = g.wish[d], L = KEYS.filter(k => score(w, k)); g.hands.forEach((h, i) => { if (!g.strict && !h.some(k => score(w, k)) && rnd(g) < .65) { h[rnd(g) * h.length | 0] = mix(g, L)[0]; g.hands[i] = mix(g, h); } }); };
export const ask = g => { g.bids = Array.from({ length: g.n }, () => ({ k: null, said: 0 })); g.t = 0; g.order = Array.from({ length: g.n }, (_, i) => (active(g) + i) % g.n); g.phrase = rnd(g) * PHRASE[g.lvl].length | 0; g.step = 'pick'; };
export const who = g => g.order[g.t];
export const offer = (g, k) => { const t = who(g); g.bids[t].k = k; if (!k) { g.hands[t] = mix(g, g.hands[t]).slice(2); fill(g, t); } if (++g.t >= g.n) { g.t = 0; g.step = 'pitch'; skip(g); } };
const skip = g => { while (g.t < g.n && !g.bids[g.order[g.t]].k) g.t++; if (g.t >= g.n) judge(g); };
export const pitch = (g, said) => { g.bids[who(g)].said = said ? 1 : 0; g.t++; skip(g); };
/* the best offer wins; a good speech is worth one point. An equal offer goes to the team that lives there, then to the smaller team */
function judge(g) {
  const w = g.wish[g.d], own = g.own[g.d], cnt = t => g.own.filter(o => o === t).length; g.pts = g.bids.map(b => { const s = b.k ? score(w, b.k) : 0; return s ? s + b.said : 0; }); g.base = g.built[g.d] && own >= 0 ? score(w, g.built[g.d]) : own >= 0 ? 2 : 0;
  let best = -1; for (const t of g.order) if (g.pts[t] > 0 && (best < 0 || g.pts[t] > g.pts[best] || (g.pts[t] === g.pts[best] && best !== own && (t === own || cnt(t) < cnt(best))))) best = t; if (best >= 0 && own >= 0 && best !== own && g.pts[best] <= g.base) best = -1;
  g.win = best; g.was = own; if (best >= 0) { g.own[g.d] = best; g.built[g.d] = g.bids[best].k; } for (let t = 0; t < g.n; t++) if (g.bids[t].k) { g.hands[t] = g.hands[t].filter(k => k !== g.bids[t].k); fill(g, t); } g.log.push({ d: g.d, win: best, k: best >= 0 ? g.bids[best].k : null }); g.step = 'result';
}
export const next = g => { g.wish[g.d] = wish(g); g.turn++; if (g.turn >= g.max) { g.over = 1; g.step = 'end'; } else g.step = 'map'; };
/* two points a district, and one for every district in the longest chain */
export const chain = (g, t) => { const left = new Set(g.own.map((o, i) => o === t ? i : -1).filter(i => i >= 0)); let top = 0; while (left.size) { const q = [left.values().next().value]; left.delete(q[0]); let n = 0; while (q.length) { const a = q.pop(); n++; for (const b of [...left]) if (near(a, b)) { left.delete(b); q.push(b); } } top = Math.max(top, n); } return top; };
export const total = (g, t) => g.own.filter(o => o === t).length * 2 + chain(g, t);
