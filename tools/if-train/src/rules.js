/* The rules of The Night Train, without pictures. The whole class works together: every team searches a different carriage and has to tell the others. */
import { WHO, CARS, CASES, CLUES, WITH, ALIBI } from './data.js'; import { rnd, mix } from '../../if-guest/src/rules.js'; export { rnd, mix };
export const ROUNDS = 3, C = Object.keys(CARS);
export function game(o) {
  const g = { s: o.seed | 0, lvl: o.lvl, teams: o.teams, round: 1, t: 0, over: 0, step: 'intro', car: null, open: null, notes: Array.from({ length: o.teams }, () => []), offP: [], offC: [], case: 0 }; g.case = rnd(g) * CASES.length | 0;
  /* six passengers, no two dressed the same; one of them is the thief */
  const bits = mix(g, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 6); g.P = mix(g, WHO).slice(0, 6).map((k, i) => ({ k, b: [bits[i] & 1, bits[i] >> 1 & 1, bits[i] >> 2 & 1] })); const M = mix(g, [0, 1, 2, 3, 4, 5]), th = g.thief = M[0]; g.hide = mix(g, C)[0]; const seat = mix(g, C); g.P.forEach((p, i) => { p.c = seat[i]; });
  const A = mix(g, [0, 1, 2, 3]), al = {}, two = (i, j, k) => { al[i] = [j, k]; }; two(M[1], M[2], A[0]); two(M[2], M[1], A[0]); two(M[3], M[4], A[1]); two(M[4], M[3], A[1]); al[M[5]] = [-1, 0]; if (g.lvl) two(th, g.lvl === 1 ? M[1] : M[5], A[2]); else al[th] = [-1, 1]; g.alibi = [0, 1, 2, 3, 4, 5].map(i => al[i]);
  /* every fact about the thief and the hiding place exists three times: twice as a thing, once from a passenger */
  const val = k => k < 3 ? g.P[th].b[k] : CARS[g.hide].b[k - 3]; g.things = {}; for (const c of C) g.things[c] = [];
  let tries = 0; do { const L = mix(g, [0, 1, 2, 3, 4, 5].flatMap(k => [[k, 0], [k, 1]])); C.forEach((c, i) => { g.things[c] = [L[i], L[i + 6]]; }); } while (tries++ < 400 && C.some(c => { const [a, b] = g.things[c]; return a[0] === b[0] || spot(g, a) === spot(g, b); }));
  const W = mix(g, [0, 1, 2, 3, 4, 5]), at = W.findIndex(k => k > 2); [W[th], W[at]] = [W[at], W[th]]; g.saw = W; g.val = [0, 1, 2, 3, 4, 5].map(val); return g;
}
export const spot = (g, [k, f]) => CLUES[k][k < 3 ? g.P[g.thief].b[k] : CARS[g.hide].b[k - 3]][f][0];
export const who = (g, c) => g.P.findIndex(p => p.c === c);
/* how many things one team can look at in one visit */
export const looks = g => g.teams === 2 ? 3 : 2;
/* the four things in a carriage: two questions and two places to look. id: carriage:n */
export const seen = (g, id) => g.notes.some(L => L.includes(id));
export const list = (g, c) => ['where', 'saw', ...g.things[c].map(x => spot(g, x))].map((k, n) => ({ k, id: c + ':' + n }));
export const free = g => C.filter(c => list(g, c).some(x => !seen(g, x.id)) && !(g.now || []).includes(c));
export function text(g, id, name = i => i) {
  const [c, n] = id.split(':'), l = g.lvl, i = who(g, c); if (n === '0') { const [x, a] = g.alibi[i]; return x < 0 ? ALIBI.one[a][l] : ALIBI.two[l].replace('{x}', name(x)) + WITH[a][l]; }
  const [k, f] = n === '1' ? [g.saw[i], 2] : g.things[c][n - 2], e = CLUES[k][g.val[k]][f]; return f === 2 ? e[l] : e[l + 1];
}
export const enter = (g, c) => { g.car = c; g.left = Math.min(looks(g), list(g, c).filter(x => !seen(g, x.id)).length); g.step = 'car'; };
export const look = (g, id) => { if (seen(g, id) || !g.left) return; g.notes[g.t].push(id); g.left--; g.open = id; };
export const leave = g => { g.now = [...(g.now || []), g.car]; g.car = null; g.open = null; if (++g.t >= g.teams || !free(g).length) { g.t = 0; g.now = []; g.step = 'meet'; } else g.step = 'map'; };
export const more = g => g.round < ROUNDS && free(g).length > 0;
export const next = g => { g.round++; g.step = 'map'; };
export const accuse = (g, p, c) => { g.ans = [p, c]; const who = p === g.thief, where = c === g.hide; g.res = { who, where, stars: (who ? 2 : 0) + (where ? 1 : 0) + (who && where ? ROUNDS - g.round : 0) }; g.over = 1; g.step = 'end'; };
/* who and where are still possible with a set of clues? (for the simulator and the help) */
export function left(g, ids) {
  let P = [0, 1, 2, 3, 4, 5], H = [...C]; const say = {}; for (const id of ids) { const [c, n] = id.split(':'); if (n === '0') { say[who(g, c)] = g.alibi[who(g, c)]; continue; } const k = n === '1' ? g.saw[who(g, c)] : g.things[c][n - 2][0]; if (k < 3) P = P.filter(i => g.P[i].b[k] === g.val[k]); else H = H.filter(h => CARS[h].b[k - 3] === g.val[k]); }
  /* only the thief lies: if i is the thief, everybody else's story must be true */
  P = P.filter(i => Object.entries(say).every(([a, [x]]) => +a === i || (x !== i && (x < 0 || !say[x] || say[x][0] === +a)))); return { P, H };
}
