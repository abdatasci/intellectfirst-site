/* IF World · every surface is painted by this code when the game loads: no image files, nothing to license.
   Tileable noise -> colour, relief (normal map) and roughness. */
import * as T from 'three';

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* tileable value noise, several octaves; returns 0..1 */
export function noise(n, cells, oct, seed, gain = 0.5) {
  const out = new Float32Array(n * n); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) {
    const c = Math.min(n, cells << o), r = rng(seed + o * 101), g = new Float32Array(c * c); for (let i = 0; i < g.length; i++) g[i] = r();
    const xi = new Int32Array(n), xj = new Int32Array(n), xf = new Float32Array(n);
    for (let x = 0; x < n; x++) { const u = x / n * c, i = Math.floor(u), f = u - i; xi[x] = i % c; xj[x] = (i + 1) % c; xf[x] = f * f * (3 - 2 * f); }
    for (let y = 0; y < n; y++) { const a = xi[y] * c, b = xj[y] * c, v = xf[y]; for (let x = 0; x < n; x++) { const u = xf[x], p = g[a + xi[x]], q = g[a + xj[x]], s = g[b + xi[x]], t = g[b + xj[x]]; const l = p + (q - p) * u; out[y * n + x] += amp * (l + (s + (t - s) * u - l) * v); } }
    tot += amp; amp *= gain;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
let ANISO = 4; export const setAniso = a => { ANISO = a; };
export function tex(c, srgb, rx = 1, ry = rx) { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ANISO; return t; }
function paint(n, fn) { const c = canvas(n), g = c.getContext('2d'), im = g.createImageData(n, n), d = im.data, o = [0, 0, 0]; for (let i = 0; i < n * n; i++) { fn(i, i % n, (i / n) | 0, o); d[i * 4] = o[0]; d[i * 4 + 1] = o[1]; d[i * 4 + 2] = o[2]; d[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return c; }
function normalOf(h, n, k) { return paint(n, (i, x, y, o) => { const l = h[y * n + (x + n - 1) % n], r = h[y * n + (x + 1) % n], u = h[((y + n - 1) % n) * n + x], d = h[((y + 1) % n) * n + x]; let a = (l - r) * k, b = (d - u) * k; const q = 1 / Math.hypot(a, b, 1); o[0] = (a * q * 0.5 + 0.5) * 255; o[1] = (b * q * 0.5 + 0.5) * 255; o[2] = (q * 0.5 + 0.5) * 255; }); }
const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const step = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };

export function surfaces(N) {
  const S = {};
  { // asphalt: dark binder, pale stones, hairline cracks
    const f = noise(N, N / 2, 1, 3), m = noise(N, 4, 4, 9), c1 = noise(N, 5, 4, 21), h = new Float32Array(N * N);
    const crack = i => { const v = Math.abs(c1[i] - 0.5); return v < 0.004 && m[i] > 0.56 ? 1 : 0; };
    S.asphalt = { map: tex(paint(N, (i, x, y, o) => { const s = f[i], k = crack(i); h[i] = s * 0.5 - k * 0.6; let v = 84 + (s - 0.5) * 36 + (m[i] - 0.5) * 30; if (s > 0.9) v += 22; v -= k * 24; o[0] = v; o[1] = v * 1.0; o[2] = v * 1.03; }), 1), rough: tex(paint(N, (i, x, y, o) => { o[0] = o[1] = o[2] = 205 + (m[i] - 0.5) * 80; })) };
    S.asphalt.normal = tex(normalOf(h, N, 1.6));
  }
  { // concrete apron: 6 m slabs with joints, stains
    const f = noise(N, N / 4, 2, 5), m = noise(N, 3, 5, 15), st = noise(N, 7, 3, 44), h = new Float32Array(N * N), q = N / 2;
    S.concrete = { map: tex(paint(N, (i, x, y, o) => { const jx = Math.min(x % q, q - x % q), jy = Math.min(y % q, q - y % q), j = Math.min(jx, jy) < N / 340 ? 1 : 0, sl = ((x / q | 0) + (y / q | 0) * 2) * 3; let v = 150 + sl + (f[i] - 0.5) * 26 + (m[i] - 0.5) * 46; v -= step(0.62, 0.8, st[i]) * 26; if (j) v = 84; h[i] = f[i] * 0.25 - j * 1.4; o[0] = v; o[1] = v * 0.985; o[2] = v * 0.955; }), 1), rough: tex(paint(N, (i, x, y, o) => { o[0] = o[1] = o[2] = 215 - step(0.62, 0.8, st[i]) * 70; })) };
    S.concrete.normal = tex(normalOf(h, N, 1.4));
  }
  { // paving: running-bond stone
    const f = noise(N, N / 4, 2, 6), m = noise(N, 4, 4, 16), h = new Float32Array(N * N), r = rng(8), tone = Array.from({ length: 256 }, () => r());
    S.paving = { map: tex(paint(N, (i, x, y, o) => { const rh = N / 8, cw = N / 4, row = y / rh | 0, xx = (x + (row % 2) * cw / 2) % N, col = xx / cw | 0, ex = Math.min(xx % cw, cw - xx % cw), ey = Math.min(y % rh, rh - y % rh), j = Math.min(ex, ey) < N / 170 ? 1 : 0; const t = tone[row * 4 + col]; let v = 158 + (t - 0.5) * 34 + (f[i] - 0.5) * 26 + (m[i] - 0.5) * 24; if (j) v = 98; h[i] = f[i] * 0.3 - j; o[0] = v * 1.03; o[1] = v * 0.97; o[2] = v * 0.88; }), 1) };
    S.paving.normal = tex(normalOf(h, N, 2)); S.paving.rough = null;
  }
  { const f = noise(N, N / 4, 2, 7), m = noise(N, 6, 4, 17), h = f;
    S.grass = { map: tex(paint(N, (i, x, y, o) => { const a = f[i], b = m[i]; const dry = step(0.5, 0.75, b); o[0] = mix(78, 128, dry * 0.8) * (0.62 + a * 0.76); o[1] = mix(94, 116, dry * 0.8) * (0.62 + a * 0.76); o[2] = mix(46, 66, dry * 0.8) * (0.62 + a * 0.76); }), 1), normal: tex(normalOf(h, N, 2.4)), rough: null }; }
  { const f = noise(N, 6, 6, 31, 0.6), g = noise(N, 3, 3, 32), h = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; h[i] = Math.abs(f[i] - 0.5) * 2 + 0.25 * Math.abs(Math.sin((y / N * 9 + g[i] * 1.6) * Math.PI)); }
    S.rock = { map: tex(paint(N, (i, x, y, o) => { const v = 78 + h[i] * 88 + (g[i] - 0.5) * 40; o[0] = v * 1.06; o[1] = v * 0.98; o[2] = v * 0.87; }), 1), normal: tex(normalOf(h, N, 5)), rough: null }; }
  { const f = noise(N, 8, 5, 41), st = noise(N, N / 8, 2, 42), h = new Float32Array(N * N); for (let i = 0; i < h.length; i++) h[i] = f[i] * 0.7 + (st[i] > 0.7 ? 0.5 : 0);
    S.dirt = { map: tex(paint(N, (i, x, y, o) => { const v = 88 + f[i] * 62 + (st[i] > 0.7 ? 22 : 0); o[0] = v * 1.16; o[1] = v * 0.96; o[2] = v * 0.74; }), 1), normal: tex(normalOf(h, N, 2.6)), rough: null }; }
  { // corrugated sheet: relief only, colour comes from the wall
    const M = 128, h = new Float32Array(M * M); for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) h[y * M + x] = Math.pow(0.5 + 0.5 * Math.cos(x / M * Math.PI * 8), 0.6);
    S.corrugated = { normal: tex(normalOf(h, M, 5)) }; const m = noise(N / 2, 3, 5, 77);
    S.corrugated.map = tex(paint(N / 2, (i, x, y, o) => { const v = 226 + (m[i] - 0.5) * 60 - step(0.86, 1, y / (N / 2)) * 24; o[0] = v; o[1] = v; o[2] = v; }), 1);
  }
  S.macro = tex(paint(256, (() => { const a = noise(256, 4, 5, 90), b = noise(256, 11, 4, 91); return (i, x, y, o) => { o[0] = a[i] * 255; o[1] = b[i] * 255; o[2] = 0; }; })()));
  { // worn road paint: alpha
    const f = noise(256, 64, 2, 61), m = noise(256, 6, 4, 62); S.wear = tex(paint(256, (i, x, y, o) => { o[0] = o[1] = o[2] = clamp(1.25 - step(0.5, 0.78, m[i]) * 0.75 - (f[i] > 0.68 ? 0.5 : 0)) * 255; })); }
  return S;
}

/* Building fronts. One tile = 4 window bays x 4 floors. Returns colour, roughness/metal and night lights. */
export function facade(kind, seed, N = 512) {
  const c = canvas(N), g = c.getContext('2d'), r2 = canvas(N), q = r2.getContext('2d'), e = canvas(N / 2), w = e.getContext('2d'), r = rng(seed), b = N / 4;
  const P = { plaster: ['#d9c6a3', '#cbb590', '#e8dcc2'], brick: ['#96523a', '#7c402c', '#c9b9a0'], concrete: ['#b9b6ae', '#a5a29a', '#8d8b84'], glass: ['#3b4a58', '#2c3844', '#8a949c'], cream: ['#efe6d2', '#dccfb4', '#ffffff'], coral: ['#c97a5c', '#b0654a', '#ecd9c4'] }[kind];
  g.fillStyle = P[0]; g.fillRect(0, 0, N, N); q.fillStyle = 'rgb(0,225,0)'; q.fillRect(0, 0, N, N); w.fillStyle = '#000'; w.fillRect(0, 0, N, N);
  if (kind === 'brick') { for (let y = 0; y < N; y += N / 64) for (let x = 0; x < N; x += N / 32) { const o = (y / (N / 64)) % 2 ? N / 64 : 0; g.fillStyle = `rgba(${r() > 0.5 ? '40,10,0' : '255,190,150'},${r() * 0.16})`; g.fillRect((x + o) % N, y, N / 32 - 1, N / 64 - 1); g.fillStyle = 'rgba(225,205,180,.16)'; g.fillRect(x, y, N / 32, 1); } }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.035})`; const s = r() * N / 5; g.fillRect(r() * N, r() * N, s * 0.4, s); }
  for (let fy = 0; fy < 4; fy++) {
    if (kind !== 'glass') { g.fillStyle = P[1]; g.fillRect(0, fy * b, N, b * 0.05); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, fy * b + b * 0.05, N, b * 0.018); }
    for (let fx = 0; fx < 4; fx++) {
      const gl = kind === 'glass', x = fx * b + (gl ? 2 : b * 0.24), y = fy * b + (gl ? 2 : b * 0.24), W = gl ? b - 4 : b * 0.52, H = gl ? b * 0.8 : b * 0.6;
      if (!gl) { g.fillStyle = P[2]; g.fillRect(x - b * 0.045, y - b * 0.045, W + b * 0.09, H + b * 0.09); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - b * 0.045, y + H + b * 0.045, W + b * 0.09, b * 0.025); }
      const gr = g.createLinearGradient(x, y, x + W * 0.5, y + H); gr.addColorStop(0, '#5a6d7d'); gr.addColorStop(0.5, '#25313c'); gr.addColorStop(1, '#161d25'); g.fillStyle = gr; g.fillRect(x, y, W, H);
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, y, W, H * 0.07); g.fillRect(x, y, W * 0.05, H);
      if (!gl && r() < 0.55) { g.fillStyle = ['rgba(235,226,205,.75)', 'rgba(190,120,90,.6)', 'rgba(230,235,240,.6)'][(r() * 3) | 0]; const cw = W * (0.14 + r() * 0.16); g.fillRect(x, y, cw, H); g.fillRect(x + W - cw, y, cw, H); }
      g.fillStyle = gl ? '#77828b' : P[2]; g.fillRect(x + W / 2 - 1.5, y, 3, H); if (!gl) g.fillRect(x, y + H * 0.36, W, 3);
      q.fillStyle = 'rgb(0,26,150)'; q.fillRect(x, y, W, H);
      if (r() < 0.5) { const t = 0.5 + r() * 0.5; w.fillStyle = `rgb(${255 * t | 0},${(190 + r() * 40) * t | 0},${(110 + r() * 60) * t | 0})`; w.fillRect(x / 2, y / 2, W / 2, H / 2); }
    }
    if (kind === 'glass') { g.fillStyle = '#59646e'; g.fillRect(0, fy * b + b * 0.8, N, b * 0.2); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, fy * b + b * 0.8, N, 2); q.fillStyle = 'rgb(0,110,110)'; q.fillRect(0, fy * b + b * 0.8, N, b * 0.2); }
  }
  return { map: tex(c, 1), rm: tex(r2), em: tex(e, 1) };
}
export function board(lines, o = {}) {   // a sign, poster or number painted on a panel
  const w = o.w || 512, h = o.h || 256, c = canvas(w, h), g = c.getContext('2d'); if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); }
  if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = h * 0.03; const k = h * 0.045; g.beginPath(); g.roundRect(k, k, w - 2 * k, h - 2 * k, h * 0.07); g.stroke(); }
  g.fillStyle = o.ink || '#fff'; g.textAlign = o.align || 'left'; g.textBaseline = 'middle'; const n = lines.length, pad = w * 0.07;
  lines.forEach((t, i) => { const s = (i === 0 && o.head ? 1.18 : 1) * (o.size || h / (n + 1.1)); g.font = `${o.weight || 700} ${s}px "Inter Tight",Inter,"Segoe UI",Arial,sans-serif`; g.fillText(t, o.align === 'center' ? w / 2 : pad, h * (i + 0.5 + 0.12) / (n + 0.24), w - 2 * pad); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ANISO; return t;
}
export function leaves(seed, tint, needle) {   // a cluster of leaves on a transparent card
  const n = 256, c = canvas(n), g = c.getContext('2d'), r = rng(seed);
  for (let i = 0; i < (needle ? 620 : 420); i++) { const a = r() * 6.283, d = Math.sqrt(r()) * n * 0.44, x = n / 2 + Math.cos(a) * d, y = n / 2 + Math.sin(a) * d, l = 0.5 + r() * 0.6 - (y / n) * 0.18; g.save(); g.translate(x, y); g.rotate(r() * 6.283); g.fillStyle = `rgb(${tint[0] * l | 0},${tint[1] * l | 0},${tint[2] * l | 0})`; g.beginPath(); if (needle) g.rect(-1, -9, 2.4, 18); else g.ellipse(0, 0, 4 + r() * 3, 8 + r() * 5, 0, 0, 7); g.fill(); g.restore(); }
  const t = tex(c, 1); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t;
}
export function soft() { const c = canvas(64), g = c.getContext('2d'), k = g.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(0.5, 'rgba(255,255,255,.45)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }
