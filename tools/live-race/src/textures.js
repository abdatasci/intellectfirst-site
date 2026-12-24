/* Every texture is drawn here, on a canvas. Nothing is downloaded. */
import * as T from 'three';
import { rng } from './track.js';
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export const tex = (c, o = {}) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = o.clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping; t.anisotropy = o.aniso || 8; if (o.color !== false) t.colorSpace = T.SRGBColorSpace; return t; };
const speck = (x, w, h, n, a, r, light = 255) => { for (let i = 0; i < n; i++) { const v = r() < 0.5 ? 0 : light; x.fillStyle = `rgba(${v},${v},${v},${a * r()})`; const s = 1 + r() * 2; x.fillRect(r() * w, r() * h, s, s); } };

/* 16.8 m of road width × 24 m of road length: worn asphalt, patches, cracks, tyre marks, lane lines */
export function asphalt() {
  const W = 1024, H = 1024, r = rng(77), m = W / 16.8, lane = 3.5 * m, mid = W / 2;
  return cv(W, H, x => {
    x.fillStyle = '#4b4d52'; x.fillRect(0, 0, W, H); speck(x, W, H, 52000, 0.2, r, 210);
    for (let i = -2; i <= 1; i++) for (const o of [0.27, 0.73]) { const X = mid + (i + o) * lane, g = x.createLinearGradient(X - 34, 0, X + 34, 0); g.addColorStop(0, 'rgba(18,19,22,0)'); g.addColorStop(0.5, 'rgba(18,19,22,.34)'); g.addColorStop(1, 'rgba(18,19,22,0)'); x.fillStyle = g; x.fillRect(X - 34, 0, 68, H); }
    x.fillStyle = 'rgba(28,29,33,.5)'; x.fillRect(mid + lane * 0.12, 620, lane * 0.75, 210); x.fillStyle = 'rgba(95,97,102,.25)'; x.fillRect(mid - lane * 1.9, 120, lane * 0.8, 150);
    x.strokeStyle = 'rgba(16,16,18,.55)'; x.lineWidth = 1.6; for (let i = 0; i < 9; i++) { let X = r() * W, Y = r() * H; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 9; k++) { X += (r() - 0.5) * 60; Y += r() * 40; x.lineTo(X, Y); } x.stroke(); }
    x.strokeStyle = 'rgba(10,10,12,.3)'; x.lineWidth = 9; for (const o of [0, 58]) { x.beginPath(); x.moveTo(mid - lane * 0.7 + o, 340); x.quadraticCurveTo(mid - lane * 0.5 + o, 560, mid + lane * 0.2 + o, 800); x.stroke(); }
    const paint = (X, Y, w, h, c) => { x.fillStyle = c; x.fillRect(X - w / 2, Y, w, h); x.fillStyle = 'rgba(60,62,66,.5)'; for (let i = 0; i < h * w / 26; i++) x.fillRect(X - w / 2 + r() * w, Y + r() * h, 2, 2); };
    for (const s of [-1, 1]) { paint(mid + s * lane, 0, 11, 340, '#eef0f1'); paint(mid + s * lane, 512, 11, 340, '#eef0f1'); paint(mid + s * lane * 2.06, 0, 13, H, '#f1f2f2'); }
    paint(mid - 9, 0, 9, H, '#f0b63a'); paint(mid + 9, 0, 9, H, '#f0b63a');
    x.fillStyle = 'rgba(110,104,92,.4)'; x.fillRect(0, 0, 26, H); x.fillRect(W - 26, 0, 26, H);
  });
}
export const paving = () => cv(256, 256, (x, W, H) => { const r = rng(5); x.fillStyle = '#a9a59d'; x.fillRect(0, 0, W, H); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const v = 150 + r() * 34 | 0; x.fillStyle = `rgb(${v},${v - 4},${v - 12})`; x.fillRect(i * 64 + (j % 2) * 32 - 32 + 1, j * 32 + 1, 62, 30); } speck(x, W, H, 2500, 0.12, r); });
export const grain = (base, n, a, s) => cv(256, 256, (x, W, H) => { x.fillStyle = base; x.fillRect(0, 0, W, H); speck(x, W, H, n, a, rng(s)); });
export const ground = () => cv(512, 512, (x, W, H) => { const r = rng(9); x.fillStyle = '#d6d6d6'; x.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 40); const v = r() < 0.5 ? 150 : 255; g.addColorStop(0, `rgba(${v},${v},${v},.16)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); x.fillStyle = g; const X = r() * W, Y = r() * H; for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) { x.setTransform(1, 0, 0, 1, X + ox, Y + oy); x.fillRect(-40, -40, 80, 80); } } x.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 9000; i++) { const v = 120 + r() * 135 | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.fillRect(r() * W, r() * H, 1.5, 3 + r() * 4); } });

/* fronts of buildings: [day picture, lit windows at dusk]. One picture = 4 windows × 4 floors = 14 × 14 m */
export function facade(kind) {
  const W = 512, r = rng(100 + kind * 13), day = document.createElement('canvas'), lit = document.createElement('canvas'); day.width = day.height = lit.width = lit.height = W; const a = day.getContext('2d'), b = lit.getContext('2d'), q = W / 4; b.fillStyle = '#000'; b.fillRect(0, 0, W, W);
  a.fillStyle = ['#e9e4da', '#cfd6dd', '#e0cdb6', '#c9ccd2', '#d9d9d6'][kind]; a.fillRect(0, 0, W, W); speck(a, W, W, 5000, 0.07, r);
  const warm = () => ['#ffd08a', '#ffe2b0', '#ffc070', '#dfeaff'][r() * 4 | 0];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const X = i * q, Y = j * q; let w, h, ox, oy; if (kind === 0) [w, h, ox, oy] = [62, 84, 33, 20]; else if (kind === 1) [w, h, ox, oy] = [122, 104, 3, 6]; else if (kind === 2) [w, h, ox, oy] = [48, 82, 40, 22]; else if (kind === 3) [w, h, ox, oy] = [120, 118, 4, 5]; else[w, h, ox, oy] = [104, 58, 12, 30];
    const g = a.createLinearGradient(X, Y + oy, X + w * 0.5, Y + oy + h), tone = 0.8 + r() * 0.4, c = (p, k) => `rgb(${p.map(v => Math.min(255, v * k * tone) | 0)})`; g.addColorStop(0, c(kind === 3 ? [92, 132, 160] : [78, 98, 118], 1.1)); g.addColorStop(0.5, c([48, 66, 86], 1)); g.addColorStop(1, c([30, 40, 54], 1)); a.fillStyle = g; a.fillRect(X + ox, Y + oy, w, h);
    a.strokeStyle = 'rgba(255,255,255,.10)'; a.lineWidth = 6; a.beginPath(); a.moveTo(X + ox + w * 0.15, Y + oy + h); a.lineTo(X + ox + w * 0.55, Y + oy); a.stroke();
    a.strokeStyle = kind === 1 || kind === 3 ? '#7f8a96' : '#f6f3ec'; a.lineWidth = kind === 3 ? 3 : 5; a.strokeRect(X + ox, Y + oy, w, h); if (kind !== 3) { a.beginPath(); a.moveTo(X + ox + w / 2, Y + oy); a.lineTo(X + ox + w / 2, Y + oy + h); a.stroke(); }
    if (kind === 0 || kind === 2) { a.fillStyle = 'rgba(60,50,40,.35)'; a.fillRect(X + ox - 7, Y + oy + h + 4, w + 14, 5); a.fillStyle = '#f2efe8'; a.fillRect(X + ox - 8, Y + oy + h - 2, w + 16, 7); if (r() < 0.35) { a.fillStyle = '#3d4148'; a.fillRect(X + ox - 12, Y + oy + h - 30, w + 24, 3); for (let k = 0; k < 12; k++) a.fillRect(X + ox - 12 + k * (w + 24) / 11.5, Y + oy + h - 30, 2, 32); } }
    if (r() < 0.46) { b.fillStyle = warm(); b.globalAlpha = 0.45 + r() * 0.55; b.fillRect(X + ox + 3, Y + oy + 3, w - 6, h - 6); b.globalAlpha = 1; b.fillStyle = 'rgba(0,0,0,.55)'; if (r() < 0.6) b.fillRect(X + ox + 3, Y + oy + 3, w * 0.24, h - 6); b.fillRect(X + ox + w / 2 - 2, Y + oy, 4, h); }
  }
  return [day, lit];
}
/* street level: shop windows and doors, 14 m × 4.4 m */
export function shops() {
  const W = 1024, H = 320, r = rng(31), day = document.createElement('canvas'), lit = document.createElement('canvas'); day.width = lit.width = W; day.height = lit.height = H; const a = day.getContext('2d'), b = lit.getContext('2d'); b.fillStyle = '#000'; b.fillRect(0, 0, W, H); a.fillStyle = '#3a3c42'; a.fillRect(0, 0, W, H);
  const names = ['BAKERY', 'BOOKS', 'CAFÉ', 'FLOWERS'], cols = ['#b5452f', '#1f5a8a', '#2f7a55', '#8a3f78']; for (let i = 0; i < 4; i++) { const X = i * 256; a.fillStyle = cols[i]; a.fillRect(X + 6, 0, 244, 62); a.fillStyle = '#fff'; a.font = '700 36px Arial'; a.textAlign = 'center'; a.fillText(names[i], X + 128, 45); b.fillStyle = 'rgba(255,240,210,.8)'; b.font = a.font; b.textAlign = 'center'; b.fillText(names[i], X + 128, 45);
    const g = a.createLinearGradient(0, 70, 0, H); g.addColorStop(0, '#ffdca0'); g.addColorStop(1, '#8d6a44'); for (const [o, w] of [[12, 150], [178, 66]]) { a.fillStyle = g; a.fillRect(X + o, 74, w, H - 84); b.fillStyle = 'rgba(255,205,130,.85)'; b.fillRect(X + o, 74, w, H - 84); for (let k = 0; k < 7; k++) { const c = `hsl(${r() * 360},45%,45%)`, x0 = X + o + r() * (w - 20), h = 20 + r() * 60; a.fillStyle = c; a.fillRect(x0, H - 14 - h, 18, h); b.fillStyle = 'rgba(0,0,0,.6)'; b.fillRect(x0, H - 14 - h, 18, h); } a.strokeStyle = '#22242a'; a.lineWidth = 6; a.strokeRect(X + o, 74, w, H - 84); } }
  return [day, lit];
}
/* signs, banners and boards: one picture with 8 rows */
export const SIGNS = ['IF ACADEMY', 'ENGLISH CITY GRAND PRIX', 'KEEP GOING!', 'HARBOUR ROAD', 'SPEAK UP', 'INTELLECT FIRST', 'BLUE COAST 2', 'PINE PASS 1450 m'];
export function signs() { const C = [['#0b2a5b', '#f3cf72'], ['#0f1624', '#ffffff'], ['#d23a2e', '#ffffff'], ['#0f6a4a', '#ffffff'], ['#f3b63a', '#14223f'], ['#ffffff', '#0b2a5b'], ['#0f6a4a', '#ffffff'], ['#1a4f94', '#ffffff']]; return cv(1024, 1024, x => { SIGNS.forEach((s, i) => { x.fillStyle = C[i][0]; x.fillRect(0, i * 128, 1024, 128); x.fillStyle = C[i][1]; let f = 92; do { x.font = `800 ${f}px Arial, sans-serif`; f -= 4; } while (x.measureText(s).width > 940); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 512, i * 128 + 68); }); }); }
export const chequer = () => cv(256, 64, (x, W, H) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) { x.fillStyle = (i + j) % 2 ? '#101114' : '#f4f4f2'; x.fillRect(i * 32, j * 32, 32, 32); } });
export const glow = () => cv(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
export const blob = () => cv(64, 128, x => { x.scale(1, 2); const g = x.createRadialGradient(32, 32, 8, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(0.55, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
/* gentle waves as a normal map */
export function waves() { const n = 256, c = cv(n, n, () => { }), x = c.getContext('2d'), im = x.createImageData(n, n), P = 6.2832 / n, h = (i, j) => { let v = 0; for (const [a, b, m, p] of [[3, 2, 1, 0], [-2, 5, 0.7, 1], [7, -4, 0.45, 2], [5, 9, 0.35, 4], [-11, 6, 0.24, 3], [13, 11, 0.16, 5], [-17, 9, 0.12, 1.5]]) v += m * Math.sin((a * i + b * j) * P + p); return v; }; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dx = h(i + 1, j) - h(i - 1, j), dy = h(i, j + 1) - h(i, j - 1), l = Math.hypot(dx, dy, 1), k = (j * n + i) * 4; im.data[k] = 128 - dx / l * 127; im.data[k + 1] = 128 - dy / l * 127; im.data[k + 2] = 128 + 127 / l; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); return c; }
