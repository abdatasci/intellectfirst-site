/* IF Heist: Escape Race · the course and how a runner moves on it. Pure numbers: no screen, no network.
   The course is one long road of three lanes (0 left, 1 middle, 2 right). It is made from a seed, so every device in a race has the same one. */
import { WORDS } from './words.js';
export const LANE = 2.2, BASE = 12, BOOST = 1.42, SLOW = .42, READ = .42, JUMP = 7.7, FALL = 21, SLIDE = .72, SKIP = 42, SHOW = 44;
export const ZONES = [{ id: 'street', name: 'Old Town' }, { id: 'roof', name: 'Rooftops' }, { id: 'park', name: 'Lantern Park' }, { id: 'hall', name: 'Lost Gallery' }];
export const LENGTHS = { quick: 230, full: 320 };
export const rng = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* → { L, zones: [{ id, a, b }], rows: [{ s, k: ['', 'low', 'high', 'block'] × 3 }], gaps: [{ a, b }], sparks: [{ s, l, y }], asks: [{ i, s, kind, … }] } */
export function course(seed, lv, len = 'full') {
  const r = rng(seed * 7 + 11), Z = LENGTHS[len] || 320, W = WORDS[lv] || WORDS.B1, zones = ZONES.map((z, i) => ({ ...z, a: i * Z, b: (i + 1) * Z })), L = Z * 4, asks = [], rows = [], gaps = [], sparks = [];
  const G = mix(r, W.gates), F = mix(r, W.forks), O = mix(r, W.orders), ask = (s, kind) => {
    const i = asks.length; if (kind === 'gate') { const g = G.pop(), o = mix(r, [0, 1, 2]); asks.push({ i, s, kind, q: g[0], o: o.map(k => g[1 + k]), a: o.indexOf(0), why: g[4] }); }
    if (kind === 'fork') { const f = F.pop(), o = r() < .5 ? [0, 1] : [1, 0]; asks.push({ i, s, kind, q: f[0], o: o.map(k => f[1 + k]), a: o.indexOf(0), why: f[3] }); }
    if (kind === 'order') { const p = O.pop(); let o = mix(r, p.map((_, k) => k)); if (o.every((k, j) => k === j)) o = o.reverse(); asks.push({ i, s, kind, q: 'Put the sentence together to open the gate.', o: o.map(k => p[k]), a: p.map((_, k) => o.indexOf(k)), why: p.join(' ') }); }
  };
  zones.forEach((z, i) => { const f = i === 1 || i === 2 ? 'fork' : 'gate'; if (len === 'quick') ask(z.a + .55 * Z, f); else { ask(z.a + (i ? .36 : .4) * Z, 'gate'); ask(z.a + .68 * Z, f); } if (i < 3) ask(z.b - 14, 'order'); });
  asks.forEach(a => { a.back = a.kind === 'fork' ? a.s + SKIP : a.s; });
  /* first lessons: one side step, one jump, one slide */
  rows.push({ s: 34, k: ['', 'block', ''], teach: 'side' }, { s: 56, k: ['low', 'low', 'low'], teach: 'jump' }, { s: 78, k: ['high', 'high', 'high'], teach: 'slide' });
  const free = s => s < L - 40 && !asks.some(a => s > a.s - SHOW - 7 && s < a.back + 13) && !zones.some(z => z.a && Math.abs(s - z.a) < 12); let safe = 1;
  for (let s = 98; s < L - 40;) {
    const z = Math.min(3, s / Z | 0), hard = s / L; if (!free(s)) { s += 4; continue; }
    if (z === 1 && r() < .34 && free(s + 6)) { gaps.push({ a: s, b: s + 4.2 }); for (let q = 0; q < 3; q++) sparks.push({ s: s + .4 + q * 1.7, l: safe, y: [1, 1.45, 1][q] }); s += 17; continue; }
    const go = r() < .6 ? Math.max(0, Math.min(2, safe + (r() < .5 ? -1 : 1))) : safe, u = r(), k = ['', '', '']; for (let l = 0; l < 3; l++) if (l !== go) k[l] = r() < .3 + hard * .35 ? 'block' : r() < .5 ? ['low', 'high'][r() * 2 | 0] : ''; if (u < .4 + hard * .2) k[go] = r() < .55 ? 'low' : 'high'; if (k.every(q => !q)) k[(go + 1) % 3] = 'block'; rows.push({ s, k });
    if (r() < .62) for (let q = 0; q < 4; q++) sparks.push({ s: s - 5.4 + q * 1.8, l: go, y: k[go] === 'low' && q > 1 ? 1.2 : .7 }); safe = go; s += 15.5 - hard * 3 + r() * 5;
  }
  return { L, Z, lv, len, seed, zones, rows, gaps, sparks, asks };
}
export const zoneAt = (C, s) => C.zones[Math.max(0, Math.min(3, Math.floor(s / C.Z)))];

/* one runner. st = what is happening: run · jump · slide · fall · wait (at a closed gate) · home */
export const runner = (s = 0) => ({ s, l: 1, x: 0, y: 0, vy: 0, v: 0, st: 'run', slide: 0, boost: 0, trip: 0, safe: 0, fall: 0, wait: 0, got: 0, hits: 0, seen: {}, buf: '', bufT: 0 });
export const act = (R, a) => { if (a === 'left' || a === 'right') { R.l = Math.max(0, Math.min(2, R.l + (a === 'left' ? -1 : 1))); return; } R.buf = a; R.bufT = .28; };
/* the answer has been given. ok: a faster stretch; not ok: the runner loses speed for a moment, and the race goes on */
export function answered(R, q, ok, first = true) { if (q.kind === 'fork' && ok) { R.skip = q.back; } if (ok) { R.boost = Math.max(R.boost, first ? 3.4 : 1.6); R.trip = 0; } else if (q.kind !== 'order') { R.trip = 1.5; R.boost = 0; } R.wait = 0; }
/* dt in seconds. ans = { question number: 1 } for finished questions. easy = the runner jumps and slides alone. → events */
export function run(R, C, dt, ans, easy = false) {
  const E = []; if (R.st === 'home') return E; const q = C.asks.find(a => !ans[a.i] && R.s <= a.s + .01), far = q ? q.s - R.s : 1e9; R.ask = q && far < SHOW ? q : null;
  R.safe = Math.max(0, R.safe - dt); R.boost = Math.max(0, R.boost - dt); R.trip = Math.max(0, R.trip - dt); R.bufT -= dt;
  if (R.fall > 0) { R.fall -= dt; R.v = 0; R.y -= dt * 9; if (R.fall <= 0) { R.y = 0; R.vy = 0; R.st = 'run'; R.safe = 1.6; R.s = R.back; E.push('up'); } return E; }
  let want = BASE; if (R.trip) want *= SLOW; else if (R.boost) want *= BOOST; if (R.ask && !R.go) want *= easy ? .3 : READ; R.v += (want - R.v) * Math.min(1, dt * (R.trip ? 9 : 4)); const from = R.s; let to = from + R.v * dt;
  if (easy) { const n = C.rows.find(o => o.s > from && o.s < from + 4.2), k = n && n.k[R.l], g = C.gaps.find(o => o.a > from && o.a < from + 2.2); if (R.y <= 0 && !R.slide) { if (g || k === 'low') { R.buf = 'jump'; R.bufT = .1; } if (k === 'high' && n.s - from < 2.6) { R.buf = 'slide'; R.bufT = .1; } } }
  if (R.bufT > 0 && R.buf === 'jump' && R.y <= 0) { R.vy = JUMP; R.y = .001; R.slide = 0; R.bufT = 0; E.push('jump'); } if (R.bufT > 0 && R.buf === 'slide') { if (R.y > 0) R.vy = Math.min(R.vy, -9); else { R.slide = SLIDE; R.bufT = 0; E.push('slide'); } }
  if (R.y > 0 || R.vy > 0) { R.y += R.vy * dt; R.vy -= FALL * dt; if (R.y <= 0) { R.y = 0; R.vy = 0; E.push('land'); } } R.slide = Math.max(0, R.slide - dt); R.st = R.y > 0 ? 'jump' : R.slide ? 'slide' : 'run';
  const tx = (R.l - 1) * LANE; R.x += Math.max(-dt * 13, Math.min(dt * 13, tx - R.x));
  if (q && to >= q.s - .6) { if (q.kind === 'order') { to = Math.min(to, Math.max(from, q.s - 2.4)); if (to >= q.s - 2.41) { R.st = 'wait'; R.v = 0; } } else if (to >= q.s) { E.push({ gate: q, pick: pickOf(q, R) }); to = q.s; } }
  for (const o of C.rows) { if (o.s <= from || o.s > to) continue; const l = Math.max(0, Math.min(2, Math.round(R.x / LANE + 1))), k = o.k[l]; if (!k || R.safe) continue; if ((k === 'low' && R.y > .42) || (k === 'high' && (R.slide > 0))) { E.push('clear'); continue; } R.trip = 1.15; R.boost = 0; R.safe = 1.7; R.hits++; E.push({ hit: k }); }
  for (const g of C.gaps) if (R.y <= 0 && !R.safe && to > g.a + .5 && to < g.b - .3) { R.fall = .95; R.hits++; R.back = g.b + .6; R.st = 'fall'; R.s = to; E.push('fall'); return E; }
  if (!easy) C.sparks.forEach((p, i) => { if (p.s > from && p.s <= to && !R.seen[i] && Math.abs((p.l - 1) * LANE - R.x) < 1.1 && Math.abs(p.y - .7 - R.y) < .8) { R.seen[i] = 1; R.got++; E.push('spark'); } });
  R.s = to; if (R.skip && !R.ask) { R.s = R.skip; R.skip = 0; E.push('short'); } if (R.s >= C.L) { R.s = C.L; R.st = 'home'; E.push('home'); } return E;
}
/* gates have three doors, one for each lane; a fork has two: the left lane and the right lane, and the middle lane goes to the nearer side */
export const pickOf = (q, R) => q.kind === 'fork' ? (R.l === 1 ? (R.x < 0 ? 0 : 1) : R.l >> 1) : R.l, laneOf = (q, i) => q.kind === 'fork' ? i * 2 : i;
