// Questions for a challenge, taken from the existing IF Live banks (live/banks.json is only read). Short ones, so they can be read on a phone.
import data from '../../../live/banks.json';
import { rng } from '../../../live/challenge/race-core.js';
const FROM = { Starters: ['y-starters'], Movers: ['y-movers'], Flyers: ['y-flyers'], A1: ['v-A1', 'v-ge-a1', 'g-ge-a1'], A2: ['v-A2', 'g-A2', 'v-KET', 'g-ge-a2'], B1: ['v-B1', 'g-B1', 'v-PET', 'g-ge-b1'], B2: ['v-B2', 'g-B2', 'v-ge-b2', 'g-ge-b2'], C1: ['v-C1', 'g-C1', 'v-ge-c1', 'g-ge-c1'], C2: ['v-ge-c2', 'g-ge-c2'] };
export const LEVELS = Object.keys(FROM);
export const levelFor = p => { const t = String(p.level || ''); return LEVELS.find(l => t.toLowerCase().includes(l.toLowerCase())) || (p.young ? 'Movers' : 'B1'); };
export const mix = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** n questions { p, o: [options], a: index of the right one, x: why } */
export function pick(level, n, seed) {
  const r = rng(seed ^ 0x5bd1e995), v = [], g = [], fits = (p, o) => p.length <= 95 && o.length >= 3 && o.every(x => x.length <= 26) && new Set(o.map(x => x.toLowerCase())).size === o.length;
  for (const id of FROM[level] || FROM.B1) {
    const b = data.banks.find(x => x.id === id); if (!b) continue;
    if (b.kind === 'v') for (const u of b.units) for (const w of u.w) v.push([w, u.w]);
    else for (const u of b.units) for (const q of u.q) if (!q[0].includes('⟦')) g.push(q);
  }
  const out = [], used = new Set(), V = mix(v, r), G = mix(g, r);
  const add = (p, o, right, x) => { if (used.has(p) || !fits(p, o)) return false; used.add(p); const s = mix(o, r); out.push({ p, o: s, a: s.indexOf(right), x: String(x || '').slice(0, 110) }); return true; };
  while (out.length < n && (V.length || G.length)) {
    if (G.length && (out.length % 2 || !V.length)) { const q = G.pop(); add(q[0], q[1], q[1][q[2]], q[3]); }
    else { const [w, unit] = V.pop(), others = mix(unit.filter(x => x[0].toLowerCase() !== w[0].toLowerCase() && x[1] !== w[1]), r).slice(0, 3).map(x => x[0]); add(w[1], [w[0], ...others], w[0], ''); }
  }
  return out;
}
/** The same questions for everybody, but in an own order with the options in an own order, so that a friend cannot call out "it's the first one". */
export function deal(qs, seed) { const r = rng(seed); return mix(qs.map((_, i) => i), r).map(i => ({ i, o: mix(qs[i].o.map((_, k) => k), r) })); }
