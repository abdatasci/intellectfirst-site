/* The rules of The Secret Guest, without pictures. Everybody knows the place except one guest. */
import { PLACES, CLUES, ASK, EVENTS } from './data.js';
export const rnd = g => { g.s = g.s + 0x6d2b79f5 | 0; let t = Math.imul(g.s ^ g.s >>> 15, 1 | g.s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const mix = (g, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(g) * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const game = o => { const g = { s: o.seed | 0, lvl: o.lvl, stops: o.stops, pace: o.pace === 1 ? 1 : 0, stop: 0, over: 0, been: [], guests: [], asked: [], seen: [], P: o.names.map((n, i) => ({ n, f: o.faces ? o.faces[i] : i, pts: 0 })) }; deal(g); return g; };
const fits = (g, t) => g.table.filter(k => PLACES[k].tags.includes(t)).length;
export function deal(g) {
  g.stop++; const N = g.P.length, all = Object.keys(PLACES), easy = all.filter(k => PLACES[k].a), odd = all.filter(k => !PLACES[k].a), left = L => L.filter(k => !g.been.includes(k));
  g.place = mix(g, left(g.lvl ? all : easy))[0]; g.table = mix(g, [g.place, ...(g.lvl ? [...mix(g, odd.filter(k => k !== g.place)).slice(0, 4), ...mix(g, easy.filter(k => k !== g.place)).slice(0, 5)] : mix(g, easy.filter(k => k !== g.place)).slice(0, 7))]); g.been.push(g.place);
  const w = g.P.map((_, i) => g.guests.filter(x => x === i).length), low = Math.min(...w); g.guest = mix(g, g.P.map((_, i) => i).filter(i => rnd(g) < .25 || w[i] === low))[0] ?? 0; g.guests.push(g.guest);
  const R = mix(g, [0, 1, 2, 3, 4]); g.roles = g.P.map((_, i) => i === g.guest ? -1 : R[i % 5]);
  /* the clue leaves several places possible, and is never wrong */
  const T = mix(g, PLACES[g.place].tags.filter(t => CLUES[t] && fits(g, t) >= 3 && fits(g, t) <= (g.lvl ? 7 : 6))); g.clue = T[0] || mix(g, PLACES[g.place].tags).sort((a, b) => fits(g, b) - fits(g, a))[0];
  g.step = 'deal'; g.i = 0; g.q = 0; g.max = Math.max(4, N + (g.pace ? 4 : 1)); g.from = rnd(g) * N | 0; g.last = -1; g.to = null; g.count = g.P.map(() => 0); g.half = Math.ceil(g.max / 2); g.event = null; g.vote = null; g.guess = null; g.res = null; g.happy = null;
}
/* who may answer: not yourself, not the person who has just asked you, and people who have answered less come first */
export const can = g => { const L = g.P.map((_, i) => i).filter(i => i !== g.from && (i !== g.last || g.P.length < 3)), m = Math.min(...L.map(i => g.count[i])); const none = g.count.filter(c => !c).length; return L.filter(i => g.count[i] <= (none >= g.max - g.q ? m : m + 1)); };
const fresh = (g, L, seen, n) => { let a = L.map((_, i) => i).filter(i => !seen.includes(i)); if (a.length < n) { seen.length = 0; a = L.map((_, i) => i); } return mix(g, a).slice(0, n); };
export const ideas = g => { if (!g.idea) { g.idea = fresh(g, ASK[g.lvl], g.asked, 3); g.asked.push(...g.idea); } return g.idea; };
export const ask = (g, to) => { if (!can(g).includes(to)) return 0; g.to = to; ideas(g); return 1; };
export const answered = g => { g.count[g.to]++; g.last = g.from; g.from = g.to; g.to = null; g.idea = null; g.q++; if (g.q === g.half && g.event == null) { g.event = fresh(g, EVENTS, g.seen, 1)[0]; g.seen.push(g.event); g.step = 'event'; } else if (g.q >= g.max) g.step = 'vote'; };
export const afterEvent = g => { g.step = 'talk'; };
/* points. Found: everybody who isn't the guest gets 2. Not found: the guest gets 3. The guest names the place: 2 more. A guest who names it before the vote gets 4, but a wrong early answer gives everybody else 2 */
export const vote = (g, i) => { g.vote = i; g.step = 'guess'; };
export const early = g => { g.vote = 'early'; g.step = 'guess'; };
export function guess(g, k) {
  g.guess = k; const right = k === g.place, found = g.vote === g.guest, e = g.vote === 'early', add = g.P.map(() => 0); if (e) { if (right) add[g.guest] = 4; } else { if (!found) add[g.guest] += 3; if (right) add[g.guest] += 2; } if (found || (e && !right)) g.P.forEach((_, i) => { if (i !== g.guest) add[i] += 2; });
  g.P.forEach((p, i) => { p.pts += add[i]; }); g.res = { right, found, early: e, add }; g.step = 'result';
}
export const clever = (g, i) => { if (g.happy != null) { g.P[g.happy].pts--; } g.happy = g.happy === i ? null : i; if (g.happy != null) g.P[i].pts++; };
export const next = g => { if (g.stop >= g.stops) { g.step = 'end'; g.over = 1; } else deal(g); };
export const rank = g => g.P.map((p, i) => ({ ...p, i })).sort((a, b) => b.pts - a.pts);
