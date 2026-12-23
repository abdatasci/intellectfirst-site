/* The rules of All Aboard, without pictures and without a network. Every ship has a crew; everybody has a panel, and orders that belong to somebody else’s panel. */
import { CTL, EVENTS } from './data.js'; import { rnd, mix } from '../../if-guest/src/rules.js'; export { rnd, mix };
export const KEYS = Object.keys(CTL), PER = 4, LEGS = 5, LIMIT = 420, PACE = { calm: 1.45, normal: 1, fast: .75 };
/* players are shared out between ships of three to six */
export const shares = n => { const k = n < 6 ? 1 : Math.min(6, Math.ceil(n / 5)); return Array.from({ length: k }, (_, i) => Math.floor(n / k) + (i < n % k ? 1 : 0)); };
export function fleet(o) {
  const g = { s: o.seed | 0, lvl: o.lvl, pace: o.pace || 'normal', solo: !!o.solo, t: 0, over: 0, id: 0, ships: [] }; let k = 0; for (const n of shares(o.crew.length)) { const c = mix(g, KEYS), sh = { crew: [], v: {}, km: 0, air: 100, leg: 0, ev: null, low: 0, done: 0, miss: 0, slip: 0, lands: 0, at: 0, evs: mix(g, EVENTS.map((_, i) => i)) }; for (let i = 0; i < n; i++) sh.crew.push({ ...o.crew[k++], ctl: c.splice(0, PER), ord: null, ok: 0 }); for (const p of sh.crew) for (const id of p.ctl) sh.v[id] = rnd(g) * CTL[id].v.length | 0; sh.need = g.solo ? 40 : 10 + n * 13; g.ships.push(sh); }
  for (const sh of g.ships) sh.crew.forEach((_, i) => { give(g, sh, i); }); return g;
}
export const secs = (g, sh) => (g.solo ? 30 : [20, 22, 25][g.lvl]) * PACE[g.pace] * (1 - sh.leg * .06);
/* a new order for one person: usually about a control on somebody else’s panel, and never one that is already wanted */
export function give(g, sh, i, want) { const busy = sh.crew.flatMap(p => p.ord ? [p.ord.c] : []), me = sh.crew[i].ctl, all = sh.crew.flatMap(p => p.ctl).filter(c => !busy.includes(c)), L = all.filter(want || (c => !me.includes(c))), c = mix(g, L.length ? L : all)[0], v = mix(g, CTL[c].v.map((_, k) => k).filter(k => k !== sh.v[c]))[0], T = secs(g, sh); return sh.crew[i].ord = { id: ++g.id, c, v, left: T, max: T }; }
export const text = (g, o) => CTL[o.c].s[o.v][g.lvl];
export const owner = (sh, c) => sh.crew.findIndex(p => p.ctl.includes(c));
const hurt = (sh, n) => { sh.air -= n; if (sh.air <= 0) { sh.air = 0; sh.low = 7; sh.lands++; sh.ev = null; } };
/* somebody moves a control. If anybody on the ship is waiting for exactly that, the ship flies on */
export function set(g, sh, p, c, v, want) {
  if (sh.done || sh.low || sh.ev || !sh.crew[p] || !sh.crew[p].ctl.includes(c) || !(v >= 0 && v < CTL[c].v.length) || sh.v[c] === v) return null; sh.v[c] = v; const i = sh.crew.findIndex(q => q.ord && q.ord.c === c);
  if (i < 0) { sh.slip++; hurt(sh, 2); return { ok: 0 }; } const o = sh.crew[i].ord; if (o.v !== v) { hurt(sh, 2); sh.slip++; return { ok: 0, i }; }
  sh.crew[i].ok++; sh.crew[p].ok++; sh.km = Math.min(100, sh.km + 100 / sh.need); sh.air = Math.min(100, sh.air + 1); give(g, sh, i, want && want(i)); arrive(g, sh); return { ok: 1, i };
}
function arrive(g, sh) { if (sh.km >= 99.9) { sh.km = 100; sh.done = 1; sh.at = g.t; sh.ev = null; sh.crew.forEach(p => { p.ord = null; }); } else if (sh.km >= (sh.leg + 1) * 20) { const e = sh.evs[sh.leg % EVENTS.length]; sh.leg++; const T = 9 * PACE[g.pace]; sh.ev = { e, left: T, max: T, a: {}, o: mix(g, [0, 1, 2]) }; } }
export const act = (sh, p, a) => { if (sh.ev && sh.ev.a[p] == null) sh.ev.a[p] = a; };
/* the clock. It returns what has happened, for sounds and pictures */
export function tick(g, dt, want) {
  const E = []; if (g.over) return E; g.t += dt; g.ships.forEach((sh, k) => {
    if (sh.done) return; if (sh.low) { sh.low = Math.max(0, sh.low - dt); if (!sh.low) { sh.air = 50; sh.crew.forEach((_, i) => give(g, sh, i, want && want(i))); E.push([k, 'up']); } return; }
    if (sh.ev) { sh.ev.left -= dt; if (sh.ev.left <= 0 || sh.crew.every((_, i) => sh.ev.a[i] != null)) { const bad = sh.crew.filter((_, i) => sh.ev.a[i] !== 0).length; E.push([k, bad ? 'evbad' : 'evok', bad]); sh.ev = null; if (bad) hurt(sh, Math.min(24, bad * 6)); else sh.air = Math.min(100, sh.air + 10); if (sh.low) E.push([k, 'down']); } return; }
    sh.crew.forEach((p, i) => { if (!p.ord || sh.low) return; p.ord.left -= dt; if (p.ord.left <= 0) { sh.miss++; hurt(sh, 9); E.push([k, 'miss', i]); if (sh.low) E.push([k, 'down']); else give(g, sh, i, want && want(i)); } });
  }); if (g.ships.every(s => s.done) || g.t >= LIMIT * PACE[g.pace]) g.over = 1; return E;
}
export const stars = sh => sh.done ? sh.lands ? 1 : sh.miss + sh.slip > 6 ? 2 : 3 : 0;
/* what the phones may know: only the things that belong on them */
export const share = (g, ph) => ({ ph, lvl: g.lvl, over: g.over, ships: g.ships.map(s => ({ km: s.km, air: s.air, low: s.low, done: s.done, st: stars(s), ev: s.ev && { e: s.ev.e, o: s.ev.o, left: s.ev.left, max: s.ev.max, a: Object.keys(s.ev.a).map(Number) }, v: s.v, crew: s.crew.map(p => ({ id: p.id, n: p.n, ctl: p.ctl, ord: p.ord })) })) });
