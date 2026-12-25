/* The circuit: one closed road through a city, along a coast, over a bridge, through a valley and across a mountain pass. */
import * as T from 'three';

export const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

//            x     z    height
const PTS = [[-580, 170, 6], [-430, 168, 6], [-335, 80, 7], [-325, -60, 10], [-235, -165, 14], [-90, -165, 14], [10, -75, 9], [22, 70, 6], [-52, 190, 6], [-45, 315, 8],
  [60, 392, 12], [200, 402, 16], [320, 372, 18], [440, 400, 17], [560, 378, 15],
  [702, 268, 15], [735, 130, 15], [652, 18, 17], [690, -112, 24],
  [618, -238, 36], [480, -282, 50], [385, -398, 62], [225, -462, 70], [45, -432, 64], [-85, -505, 52], [-250, -535, 38], [-420, -478, 25],
  [-590, -400, 15], [-705, -262, 9], [-735, -90, 6], [-700, 70, 6]];
const curve = new T.CatmullRomCurve3(PTS.map(p => new T.Vector3(p[0], p[2], p[1])), true, 'catmullrom', 0.5); curve.arcLengthDivisions = 2400;
export const LEN = curve.getLength(), N = 1500, DS = LEN / N;
export const HALF = 8.4;                       // half the width of the asphalt: four wide lanes and a shoulder
export const LANES = [-5.25, -1.75, 1.75, 5.25];

const px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N), tx = new Float32Array(N), ty = new Float32Array(N), tz = new Float32Array(N), bank = new Float32Array(N), cx = new Float32Array(N), curv = new Float32Array(N);
{
  const v = new T.Vector3();
  for (let i = 0; i < N; i++) { const t = curve.getUtoTmapping(i / N); curve.getPoint(t, v); px[i] = v.x; py[i] = v.y; pz[i] = v.z; cx[i] = t * PTS.length; }
  for (let i = 0; i < N; i++) { const a = (i + N - 1) % N, b = (i + 1) % N; let x = px[b] - px[a], y = py[b] - py[a], z = pz[b] - pz[a]; const l = Math.hypot(x, y, z); tx[i] = x / l; ty[i] = y / l; tz[i] = z / l; }
  const raw = new Float32Array(N); for (let i = 0; i < N; i++) { const a = (i + N - 4) % N, b = (i + 4) % N; raw[i] = (tx[a] * tz[b] - tz[a] * tx[b]) / (8 * DS); }
  for (let i = 0; i < N; i++) { let s = 0; for (let k = -10; k <= 10; k++) s += raw[(i + k + N) % N]; curv[i] = s / 21; bank[i] = clamp(-curv[i] * 5.5, -0.075, 0.075); }
}
export const wrap = s => ((s % LEN) + LEN) % LEN;
const lerpAt = (A, s) => { const f = wrap(s) / DS, i = Math.floor(f) % N, j = (i + 1) % N; return A[i] + (A[j] - A[i]) * (f - Math.floor(f)); };
export const curvature = s => lerpAt(curv, s);
/* the road's own frame at distance s: p = middle of the road, t = forwards, r = right, u = up */
export function at(s, o) {
  o = o || { p: new T.Vector3(), t: new T.Vector3(), r: new T.Vector3(), u: new T.Vector3() };
  o.p.set(lerpAt(px, s), lerpAt(py, s), lerpAt(pz, s)); o.t.set(lerpAt(tx, s), lerpAt(ty, s), lerpAt(tz, s)).normalize();
  o.r.set(-o.t.z, 0, o.t.x).normalize(); const b = lerpAt(bank, s); o.r.y = Math.sin(b); o.r.normalize(); o.u.crossVectors(o.r, o.t).normalize(); return o;
}
export const point = (s, lat, y = 0, v = new T.Vector3()) => { const f = at(s, _f); return v.copy(f.p).addScaledVector(f.r, lat).addScaledVector(f.u, y); };
const _f = { p: new T.Vector3(), t: new T.Vector3(), r: new T.Vector3(), u: new T.Vector3() };

/* distance along the road where control point i is */
export const mark = i => { let best = 0, d = 1e9; for (let k = 0; k < N; k++) { const e = Math.abs(cx[k] - i); if (e < d) { d = e; best = k; } } return best * DS; };
export const M = { start: mark(1) - 40, coast0: mark(9.2), coast1: mark(14), bridge0: mark(14.12), bridge1: mark(14.9), valley1: mark(18.6), gallery0: mark(21.7), gallery1: mark(22.6), suburb: mark(26.6), city0: mark(28.3) };
/* how much of each district there is at s: [city, coast, valley, mountains], adding up to 1 */
export function zone(s) {
  s = wrap(s); const e = 90, on = (a, b) => step(a - e, a + e, s) * (1 - step(b - e, b + e, s));
  const coast = on(M.coast0, M.bridge1), valley = on(M.bridge1, M.valley1), mount = on(M.valley1, M.suburb), city = clamp(1 - coast - valley - mount); return [city, coast, valley, mount];
}
/* nearest point of the road to (x, z): { d, s, y } */
export function nearest(x, z, skipBridge) {
  let best = 1e12, k = 0;
  const b0 = (M.bridge0 + 16) / DS, b1 = (M.bridge1 - 16) / DS, look = (a, b, st) => { for (let j = a; j < b; j += st) { const i = (j + N) % N; if (skipBridge && i > b0 && i < b1) continue; const dx = px[i] - x, dz = pz[i] - z, d = dx * dx + dz * dz; if (d < best) { best = d; k = i; } } };
  look(0, N, 12); look(k - 12, k + 13, 2);
  return { d: Math.sqrt(best), s: k * DS, y: py[k] };
}

/* ---------- the land ---------- */
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
export const fbm = (x, y, o = 4) => { let a = 0.5, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= 0.5; } return s; };
export const shore = x => 452 + 16 * Math.sin(x * 0.017) + 10 * Math.sin(x * 0.041 + 1) - 75 * step(-150, -420, x) - 30 * step(700, 900, x);
const BX = 636, BZ = 322;                      // the inlet under the bridge, and the lake behind it
export function water(x, z) {                  // 0 = dry land … 1 = under water
  const sea = step(-4, 34, z - shore(x)), dx = x - BX, dz = z - BZ, along = dx * 0.61 + dz * 0.79, off = Math.abs(dx * 0.79 - dz * 0.61);
  const inlet = along > -210 ? 1 - step(26, 50, off + 8 * Math.sin(along * 0.03)) : 0, lake = 1 - step(52, 96, Math.hypot(x - 500, (z - 150) * 1.2)); return Math.max(sea, inlet, lake);
}
export function land(x, z, near) {
  const n = near || nearest(x, z, true), mt = step(-190, -430, z) * step(-860, -560, x + z * 0.1 + 60) + 0.55 * step(860, 1250, x) + 0.4 * step(-900, -1300, x);
  const ridge = 1 - Math.abs(2 * fbm(x * 0.0032 + 5, z * 0.0032 + 3, 5) - 1), far = step(-430, -900, z);
  let h = 6 + 9 * fbm(x * 0.006, z * 0.006, 3) * step(60, 200, n.d) + step(120, 420, x) * step(-330, -80, -Math.abs(z + 60)) * 26 * fbm(x * 0.008 + 3, z * 0.008, 3);
  h += mt * (24 + 150 * ridge * ridge + 190 * far * ridge) * (0.55 + 0.45 * step(20, 180, n.d));
  h = mix(h, -9, water(x, z)); if (n.d < 170) { const reach = 62 + 60 * step(30, 60, n.y); h = mix(n.y - 0.7, h, step(25, reach, n.d)); } return h;
}
/* a strip that follows the road. prof = [[sideways, height], …] from left to right */
export function ribbon(s0, s1, prof, tileV = 8, tileU = 0, every = 1) {
  const n = Math.max(2, Math.ceil((s1 - s0) / (DS * every))), k = prof.length, pos = new Float32Array((n + 1) * k * 3), uv = new Float32Array((n + 1) * k * 2), idx = [], v = new T.Vector3(); let U = [0]; for (let i = 1; i < k; i++) U[i] = U[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]); const total = U[k - 1];
  for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; for (let j = 0; j < k; j++) { point(s, prof[j][0], prof[j][1], v); const q = (i * k + j); pos.set([v.x, v.y, v.z], q * 3); uv[q * 2] = tileU ? U[j] / tileU : U[j] / total; uv[q * 2 + 1] = (s - s0) / tileV; } if (i < n) for (let j = 0; j < k - 1; j++) { const a = i * k + j, b = a + 1, c = a + k, d = c + 1; idx.push(a, b, c, b, d, c); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
