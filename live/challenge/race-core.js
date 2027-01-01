/* IF Live challenges · Race: the rules of driving. The same file runs in the browser (to answer the finger at once) and on the
   server (which decides). It has no clock, no page and no network: a race is a start state, the player's inputs and a number of ticks.
   Steering, stars, cones and pads are the player's own skill. A right answer only gives a turbo charge; the player chooses when to use it. */
export const TICK = 50;                          // one step, ms
export const LEN = 2000, LANES = 3, GATES = [170, 460, 750, 1040, 1330, 1620], QN = GATES.length;
export const LIMIT = 150000 / TICK;              // the race never lasts longer than this
export const AFTER = 45000 / TICK;               // time for the others once the first car is home
export const LAG = 3000 / TICK;                  // the server waits this long for a phone's inputs, then drives on without them
const PARK = 12000 / TICK;                       // no sign of the phone for this long: its car stops until it is back
export const OPEN = 10000 / TICK;                // time to answer
const CRUISE = 22, READ = 17, PAD = 28, TURBO = 36, SLOW = 9;   // metres a second
const TURBO_T = 60, PAD_T = 18, CONE_T = 14, MAXCH = 3;
export const STAR = 10, RIGHT = 100;

export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** What lies on the road, the same for every player of the match: [{ d, l: lane, k: 'star' | 'cone' | 'pad' }] by distance. One lane is always free. */
export function track(seed) {
  const r = rng(seed), out = [];
  for (let d = 60; d < LEN - 50; d += 17 + r() * 9) {
    const near = GATES.some(g => d > g - 30 && d < g + 8), a = Math.floor(r() * 3), b = (a + 1 + Math.floor(r() * 2)) % 3, q = r();
    if (near) continue;
    const at = Math.round(d * 10) / 10;
    if (q < 0.4) { out.push({ d: at, l: a, k: 'star' }); if (r() < 0.5) out.push({ d: at, l: b, k: 'cone' }); }
    else if (q < 0.72) { out.push({ d: at, l: a, k: 'cone' }); if (r() < 0.45) out.push({ d: at, l: b, k: 'cone' }); }
    else if (q < 0.86) { out.push({ d: at, l: a, k: 'pad' }); if (r() < 0.6) out.push({ d: at, l: b, k: 'cone' }); }
    else for (let i = 0; i < 3; i++) out.push({ d: Math.round((at + i * 5) * 10) / 10, l: a, k: 'star' });
  }
  return out.sort((x, y) => x.d - y.d || x.l - y.l);
}

/** A car on the grid. t tick · d metres · v speed · lane where it steers to · x where it is · ch turbo charges · s driving points · e English points */
export const fresh = lane => ({ t: 0, d: 0, v: 0, lane, x: lane, ch: 0, tb: 0, pd: 0, cn: 0, s: 0, e: 0, ok: 0, an: 0, g: 0, q: null, safe: 0, i: 0, hit: [], fin: 0, seq: 0, c: 0 });

/* one step. inputs = those of this tick; judge(question, option) → right or wrong (only the server knows; without it the answer just closes the card) */
function step(p, trk, inputs, judge) {
  p.t++;
  for (const n of inputs) {
    p.seq = n.q; if (p.fin) continue;
    if (n.k === 'l') p.lane = Math.max(0, Math.min(LANES - 1, p.lane + (n.v < 0 ? -1 : 1)));
    else if (n.k === 't') { if (p.ch > 0 && !p.tb && !p.q) { p.ch--; p.tb = TURBO_T; p.cn = 0; } }
    else if (n.k === 'a' && p.q && p.q.i === n.i) {
      const i = p.q.i; p.q = null; p.safe = p.d + 30;
      if (judge) { p.an++; if (judge(i, n.v)) { p.ok++; p.e += RIGHT; p.ch = Math.min(MAXCH, p.ch + 1); } }
    }
  }
  if (p.fin) { p.v = Math.max(0, p.v - 0.5); return; }
  if (p.q && p.t - p.q.t >= OPEN) { p.q = null; p.safe = p.d + 30; }
  const away = p.t - p.c > PARK, to = away ? 0 : p.q ? READ : p.cn ? SLOW : p.tb ? TURBO : p.pd ? PAD : CRUISE;
  p.v = p.v < to ? Math.min(to, p.v + (p.tb || p.pd ? 1.1 : 0.55)) : Math.max(to, p.v - 0.9);
  if (p.tb) p.tb--; if (p.pd) p.pd--; if (p.cn) p.cn--;
  p.d += p.v * TICK / 1000;
  p.x = p.x < p.lane ? Math.min(p.lane, p.x + 0.17) : Math.max(p.lane, p.x - 0.17);
  while (p.i < trk.length && trk[p.i].d <= p.d) {
    const o = trk[p.i], n = p.i++;
    if (p.q || o.d < p.safe || Math.abs(p.x - o.l) > 0.55) continue;
    p.hit.push(n); if (p.hit.length > 12) p.hit.shift();
    if (o.k === 'star') p.s += STAR; else if (o.k === 'pad') p.pd = PAD_T; else if (!p.tb) { p.cn = CONE_T; p.v = Math.min(p.v, SLOW); } else p.tb = 0;
  }
  if (p.g < QN && p.d >= GATES[p.g]) { p.q = { i: p.g++, t: p.t }; p.tb = 0; }
  if (p.d >= LEN) { p.fin = p.t; p.q = null; }
}
/** Drives p on to tick `to`. Inputs that were already used (by number) are ignored, so a repeated message changes nothing. */
export function drive(p, trk, to, inputs = [], judge = null) {
  const L = inputs.filter(n => n.q > p.seq).sort((a, b) => a.q - b.q); let k = 0;
  while (p.t < to) { const now = []; while (k < L.length && L[k].t <= p.t + 1) now.push(L[k++]); step(p, trk, now, judge); }
  return p;
}
/** First over the line wins; cars that cross in the same tick share the place; then by distance. */
export function order(list) {
  const key = r => r.fin ? r.fin : 1e9 - Math.round(r.d * 10), L = list.map(r => ({ ...r })).sort((a, b) => key(a) - key(b)); let place = 0;
  L.forEach((r, i) => { if (!i || key(r) !== key(L[i - 1])) place = i + 1; r.place = place; }); return L;
}
