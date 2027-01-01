/* The road: an open road that bends gently and never crosses itself. Every place on it is (s, u): s metres along, u metres to the right.
   No three.js here, so the rules, the 2D picture and the tests use the same road as the 3D picture. */
export const HALF = 6.6, LANES = [-4.2, 0, 4.2];
export const rng = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/* shape: how much the road bends, how high the hills are, which side the sea is on */
export const SHAPES = { park: { bend: .42, hill: 2.2, seed: 3 }, wood: { bend: .5, hill: 5, seed: 11 }, sea: { bend: .4, hill: 1.6, seed: 23, sea: 1 }, snow: { bend: .46, hill: 4.4, seed: 37 } };
export function makeTrack(place, length) {
  const S = SHAPES[place], r = rng(S.seed), PAD = 60, n = Math.ceil(length) + PAD + 420, X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), H = new Float32Array(n), C = new Float32Array(n);
  const a = [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28], k1 = 2 * Math.PI / (520 + r() * 80), k2 = 2 * Math.PI / (300 + r() * 60);
  const head = s => smooth(20, 160, s) * S.bend * (.72 * Math.sin(k1 * s + a[0]) + .34 * Math.sin(k2 * s + a[1]));
  const high = s => smooth(10, 180, s) * S.hill * (.6 * Math.sin(s * .0125 + a[2]) + .4 * Math.sin(s * .021 + a[3]));
  let x = 0, z = 0; for (let i = 0; i < n; i++) { const s = i - PAD; H[i] = head(s); X[i] = x; Z[i] = z; Y[i] = high(s); x += Math.sin(H[i]); z -= Math.cos(H[i]); }
  for (let i = 1; i < n - 1; i++) C[i] = (H[i + 1] - H[i - 1]) / 2;
  const get = (A, s) => { const f = clamp(s + PAD, 0, n - 1.001), i = f | 0, t = f - i; return A[i] + (A[i + 1] - A[i]) * t; };
  /* height of the ground beside the road: flat near it, soft hills further away; on the sea side it goes down to the beach */
  const land = (s, u) => { const d = Math.abs(u), base = get(Y, s); if (S.sea && u > 0) return mix(base, -3.2, smooth(13, 40, d)); const w = smooth(HALF + 3, 60, d), y = base + w * (3.2 * Math.sin(s * .031 + u * .05 + a[1]) + 2.4 * Math.sin(u * .083 + s * .012)) + smooth(55, 135, d) * (S.sea ? 9 : 12); return S.sea ? Math.max(y, -1.7) : y; };
  return { place, length, sea: S.sea, end: n - PAD - 2, at(s, u = 0, o = {}) { const h = get(H, s); o.h = h; o.x = get(X, s) + Math.cos(h) * u; o.z = get(Z, s) + Math.sin(h) * u; o.y = Math.abs(u) <= HALF + 1.6 ? get(Y, s) : land(s, u); return o; }, curve: s => get(C, s), slope: s => (get(Y, s + 2) - get(Y, s - 2)) / 4, land };
}
