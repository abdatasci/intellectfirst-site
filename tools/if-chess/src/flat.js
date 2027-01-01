/* The Chess Club in 2D: a board seen from above, for devices without 3D (WebGL 2) or players who prefer it.
   It answers the same calls as View (view.js), so the people, their plans, the clues, the clock and the save are the same game. */
import { FOLK, SETS } from './view.js';
const PI = Math.PI, F = 'abcdefgh', at = sq => [F.indexOf(sq[0]), 8 - +sq[1]], ease = u => u * u * (3 - 2 * u);
/* half outlines, the same turned shapes as the 3D pieces: [half width, height] */
const FOOT = [[.37, 0], [.38, .08], [.33, .13], [.31, .18], [.25, .24]], PROFILE = {
  p: [...FOOT, [.13, .34], [.11, .5], [.22, .57], [.22, .62], [.11, .65]], r: [...FOOT, [.23, .36], [.2, .7], [.31, .78], [.32, 1.04]], b: [...FOOT, [.14, .4], [.11, .74], [.24, .82], [.23, .87], [.13, .9], [.21, 1.02], [.19, 1.15], [.08, 1.3]],
  q: [...FOOT, [.16, .42], [.12, .92], [.26, 1.02], [.25, 1.08], [.15, 1.1], [.22, 1.24], [.36, 1.52]], k: [...FOOT, [.17, .44], [.13, .98], [.28, 1.08], [.27, 1.14], [.16, 1.17], [.29, 1.44], [.24, 1.52], [.1, 1.56]] }, TALL = { p: 1, r: 1.08, n: 1.14, b: 1.4, q: 1.64, k: 1.84 }, HIGH = { p: .64, r: .7, n: .76, b: .8, q: .84, k: .88 };
export class Flat {
  constructor(canvas) { this.canvas = canvas; this.x = canvas.getContext('2d'); this.t = 0; this.scale = 1; this.men = {}; this.out = []; this.o = {}; this.lit = 0; this.mode = 'club'; this.mk = {}; this.bits = []; this.flat = true; }
  build() { this.skin(0); this.resize(); }
  skin(i) { this.col = { w: SETS[i][1], b: SETS[i][2] }; this.art = {}; }
  place(mode, who) { this.mode = mode; this.who = who; this.ground = null; this.resize(); }
  lamp(n) { this.lit = n; }
  mark(m) { this.mk = m; }
  set(board) { this.men = {}; this.out = []; board.forEach((row, y) => row.forEach((p, x) => { if (p) this.men[F[x] + (8 - y)] = { p, x, y, a: 1 }; })); }
  capture(sq) { const m = this.men[sq]; if (!m) return; delete this.men[sq]; this.out.push(m); m.tw = { a: [m.x, m.y], b: [m.x, m.y], t: -.25, d: .3, fade: 1 }; }
  go(m) {
    const a = m.from, b = m.to; if (m.flags.includes('e')) this.capture(b[0] + a[1]); else if (m.captured) this.capture(b); const q = this.men[a]; if (!q) return; delete this.men[a]; this.men[b] = q;
    q.tw = { a: at(a), b: at(b), t: 0, d: .4, end: () => { if (m.promotion) { q.p = { type: m.promotion, color: q.p.color }; this.pop(at(b), ['#ffd23f', '#ffffff', '#7fe3ff'], 24); } else if (m.captured) this.pop(at(b), ['#ffffff', '#ffe2a8'], 10); } };
    if (/[kq]/.test(m.flags)) { const r = a[1], K = m.flags.includes('k'), f = (K ? 'h' : 'a') + r, t = (K ? 'f' : 'd') + r, R = this.men[f]; if (R) { delete this.men[f]; this.men[t] = R; R.tw = { a: at(f), b: at(t), t: -.2, d: .4 }; } }
  }
  fall(sq) { const m = this.men[sq]; if (m) m.fall = .001; }
  busy() { return Object.values(this.men).some(m => m.tw); }
  pop([x, y], cols, n) { if (globalThis.IFG?.calm()) return; for (let i = 0; i < n; i++) { const a = Math.random() * 2 * PI, v = 1 + Math.random() * 2.4; this.bits.push({ x: x + .5, y: y + .5, u: Math.cos(a) * v, v: Math.sin(a) * v - 1.5, l: 1, c: cols[i % cols.length] }); } }
  burst(p, cols, n = 20) { this.pop([3.5, 3.5], cols, n); }
  pick(x, y) { const q = this.q, X = Math.floor((x - this.bx) / q), Y = Math.floor((y - this.by) / q); return X >= 0 && Y >= 0 && X < 8 && Y < 8 ? F[X] + (8 - Y) : null; }
  resize() {
    const c = this.canvas, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight, r = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); this.ground = null; this.art = {}; } this.r = r; this.wh = [w, h];
    const b = this.inset ? this.inset() : { l: 0, r: 0, t: 0, b: 0 }, aw = Math.max(120, w - b.l - b.r), ah = Math.max(120, h - b.t - b.b), rim = Math.max(14, Math.min(aw, ah) * .035), q = Math.floor((Math.min(aw, ah) - rim * 2 - 6) / 8), tray = ah - q * 8 - rim * 2 > q * 1.5; if (q !== this.q) this.art = {}; const X = Math.round(b.l + (aw - q * 8) / 2), Y = Math.round(b.t + (ah - q * 8) / 2);
    if (q !== this.q || X !== this.bx || Y !== this.by) this.ground = null; if (this.hide !== b.hide) { this.hide = b.hide; this.ground = null; } this.q = q; this.bx = X; this.by = Y; this.rim = rim; this.tray = tray ? 'rows' : (aw - q * 8 - rim * 2) / 2 > Math.min(q * .62, 34) * 1.7 + 8 ? 'sides' : '';
  }
  /* the room and the board, drawn once and kept */
  floor() {
    const [w, h] = this.wh, r = this.r, c = document.createElement('canvas'), x = c.getContext('2d'), { q, bx, by, rim } = this, club = this.mode === 'club', C = club ? { a: '#4a2c1b', b: '#1d0f0a', l: '#d9b17b', d: '#7b4428', f: '#38200f', t: '#ffe3ae' } : { a: '#35594a', b: '#14261f', l: '#c3c9ae', d: '#4f7d69', f: '#35483f', t: '#fff6de' }; c.width = this.canvas.width; c.height = this.canvas.height; x.scale(r, r);
    const g = x.createRadialGradient(bx + q * 4, by + q * 2, q, bx + q * 4, by + q * 4, Math.max(w, h) * .8); g.addColorStop(0, C.a); g.addColorStop(1, C.b); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalAlpha = .12; x.fillStyle = '#000'; for (let i = 0; i < w; i += 74) x.fillRect(i, 0, 2, h); x.globalAlpha = 1; if (this.hide) return c;
    x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 30; x.shadowOffsetY = 12; x.fillStyle = C.f; this.round(x, bx - rim, by - rim, q * 8 + rim * 2, q * 8 + rim * 2, 8); x.fill(); x.restore();
    let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 64; i++) { const X = i % 8, Y = i >> 3, dk = (X + Y) % 2; x.fillStyle = dk ? C.d : C.l; x.fillRect(bx + X * q, by + Y * q, q, q); x.save(); x.beginPath(); x.rect(bx + X * q, by + Y * q, q, q); x.clip(); x.globalAlpha = .1; x.strokeStyle = dk ? '#1c1009' : '#8a5f30'; for (let k = 0; k < 6; k++) { const o = by + Y * q + rnd() * q; x.lineWidth = .6 + rnd(); x.beginPath(); x.moveTo(bx + X * q, o); x.quadraticCurveTo(bx + X * q + q / 2, o + rnd() * 8 - 4, bx + X * q + q, o + rnd() * 6 - 3); x.stroke(); } x.restore(); }
    x.fillStyle = C.t; x.font = `700 ${Math.max(12, rim * .72)}px "IFG Text",Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 8; i++) { x.fillText(F[i], bx + (i + .5) * q, by + q * 8 + rim / 2 + .5); x.fillText(8 - i, bx - rim / 2, by + (i + .5) * q); } return c;
  }
  round(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  /* one piece as a picture, kept for its size and colour */
  piece(p, q) {
    const key = p.type + p.color + Math.round(q); if (this.art[key]) return this.art[key]; const r = this.r, n = Math.ceil(q * r), c = document.createElement('canvas'), x = c.getContext('2d'), k = p.type, H = HIGH[k] / TALL[k], W = k === 'p' ? .78 : .9, base = this.col[p.color], light = p.color === 'w', edge = light ? '#3b2413' : '#f3dfb4', line = light ? '#6d4a2b' : '#f3dfb4'; c.width = c.height = n;
    x.translate(n / 2, n * .94); x.scale(n, -n); x.lineJoin = x.lineCap = 'round'; const sx = v => v * W, sy = v => v * H, g = x.createLinearGradient(-.32, 0, .34, 0); g.addColorStop(0, shade(base, light ? 1.06 : 1.5)); g.addColorStop(.45, base); g.addColorStop(1, shade(base, light ? .74 : .72));
    const body = f => { x.beginPath(); f(); x.lineWidth = .045; x.strokeStyle = edge; x.stroke(); x.fillStyle = g; x.fill(); }, dot = (X, Y, R) => body(() => x.arc(sx(X), sy(Y), R * W, 0, 7)), rule = (y, w) => { x.beginPath(); x.moveTo(-sx(w), sy(y)); x.lineTo(sx(w), sy(y)); x.lineWidth = .02; x.strokeStyle = line; x.stroke(); };
    if (k === 'n') {
      body(() => { FOOT.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](sx(a), sy(b))); x.lineTo(sx(-.25), sy(.24)); [...FOOT].reverse().forEach(([a, b]) => x.lineTo(sx(-a), sy(b))); x.closePath(); });
      body(() => { const m = (a, b) => [sx(a), sy(b + .2)]; x.moveTo(...m(.24, 0)); x.lineTo(...m(-.22, 0)); x.bezierCurveTo(...m(-.24, .22), ...m(-.16, .32), ...m(-.04, .42)); x.bezierCurveTo(...m(-.14, .46), ...m(-.24, .42), ...m(-.3, .36)); x.bezierCurveTo(...m(-.42, .36), ...m(-.44, .48), ...m(-.38, .54)); x.bezierCurveTo(...m(-.32, .68), ...m(-.2, .8), ...m(-.06, .86)); x.lineTo(...m(-.03, 1)); x.lineTo(...m(.08, .88)); x.bezierCurveTo(...m(.32, .78), ...m(.4, .45), ...m(.24, 0)); x.closePath(); }); x.beginPath(); x.arc(sx(-.12), sy(.86), .022, 0, 7); x.fillStyle = line; x.fill(); x.beginPath(); x.moveTo(sx(.12), sy(1)); x.quadraticCurveTo(sx(.28), sy(.76), sx(.16), sy(.34)); x.lineWidth = .022; x.strokeStyle = line; x.stroke(); rule(.24, .24);
    } else {
      const L = PROFILE[k]; body(() => { L.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](sx(a), sy(b))); if (k === 'r') [[.18, 1.04], [.18, .94], [.08, .94], [.08, 1.04], [-.08, 1.04], [-.08, .94], [-.18, .94], [-.18, 1.04]].forEach(([a, b]) => x.lineTo(sx(a), sy(b))); if (k === 'q') [[.17, 1.36], [.1, 1.56], [0, 1.36], [-.1, 1.56], [-.17, 1.36]].forEach(([a, b]) => x.lineTo(sx(a), sy(b))); [...L].reverse().forEach(([a, b]) => x.lineTo(sx(-a), sy(b))); x.closePath(); });
      if (k === 'p') dot(0, .8, .2); if (k === 'b') { dot(0, 1.34, .055); x.beginPath(); x.moveTo(sx(.02), sy(1.08)); x.lineTo(sx(.12), sy(1.22)); x.lineWidth = .032; x.strokeStyle = line; x.stroke(); } if (k === 'q') [[.36, 1.55], [.11, 1.6], [-.11, 1.6], [-.36, 1.55]].forEach(([a, b]) => dot(a, b, .05)); if (k === 'k') { body(() => { [[-.05, 1.54], [.05, 1.54], [.05, 1.64], [.15, 1.64], [.15, 1.74], [.05, 1.74], [.05, 1.84], [-.05, 1.84], [-.05, 1.74], [-.15, 1.74], [-.15, 1.64], [-.05, 1.64]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](sx(a), sy(b))); x.closePath(); }); } rule(.24, .25); if (k === 'q' || k === 'k') rule(1.11, .2); if (k === 'r') rule(.78, .28);
    }
    return this.art[key] = c;
  }
  frame(dt) {
    this.t += dt; const step = m => { const w = m.tw; if (!w) return; w.t += dt; const u = ease(Math.max(0, Math.min(1, w.t / w.d))); m.x = w.a[0] + (w.b[0] - w.a[0]) * u; m.y = w.a[1] + (w.b[1] - w.a[1]) * u; m.up = Math.sin(u * PI) * .12; if (w.fade) m.a = 1 - u; if (w.t >= w.d) { m.tw = null; m.up = 0; if (w.fade) { m.a = 1; m.gone = 1; } w.end && w.end(); } }; for (const k in this.men) { const m = this.men[k]; step(m); if (m.fall) m.fall = Math.min(1, m.fall + dt * 1.3); } this.out.forEach(step);
    this.bits = this.bits.filter(b => { b.l -= dt * 1.1; b.v += 5 * dt; b.x += b.u * dt; b.y += b.v * dt; return b.l > 0; });
  }
  render() {
    const x = this.x, { q, bx, by, r } = this, K = this.mk, T = this.t; if (!this.ground) this.ground = this.floor(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.ground, 0, 0); x.setTransform(r, 0, 0, r, 0, 0); if (this.hide) return; const calm = globalThis.IFG?.calm(), beat = calm ? 0 : Math.sin(T * 5), cell = (sq, c, a) => { if (!sq) return; const [X, Y] = at(sq); x.globalAlpha = a; x.fillStyle = c; x.fillRect(bx + X * q, by + Y * q, q, q); x.globalAlpha = 1; }, mid = sq => { const [X, Y] = at(sq); return [bx + (X + .5) * q, by + (Y + .5) * q]; };
    const last = K.last || []; last.forEach(s => cell(s, '#ffd34d', .42)); cell(K.sel, '#46dda0', .62 + beat * .1); cell(K.chk, '#ff4b34', .66 + beat * .14); cell(K.hint, '#4aa8ff', .55 + beat * .14);
    if (last.length === 2) { const a = mid(last[0]), b = mid(last[1]); x.strokeStyle = 'rgba(255,194,75,.8)'; x.lineWidth = Math.max(3, q * .08); x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
    const man = m => { if (m.gone) return; const im = this.piece(m.p, q), X = bx + m.x * q, Y = by + (m.y - (m.up || 0)) * q; x.globalAlpha = m.a == null ? 1 : m.a; x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(X + q / 2, by + (m.y + .92) * q, q * .33, q * .07, 0, 0, 7); x.fill(); if (m.fall) { const e = ease(m.fall); x.save(); x.translate(X + q / 2, Y + q * (.92 - .2 * e)); x.rotate(e * PI / 2 * .95); x.drawImage(im, -q / 2, -q * .92 + q * .3 * e, q, q); x.restore(); } else x.drawImage(im, X, Y - (this.mk.sel && this.men[this.mk.sel] === m ? q * .06 : 0), q, q); x.globalAlpha = 1; };
    this.out.forEach(man); Object.values(this.men).sort((a, b) => !!a.tw - !!b.tw).forEach(man);
    (K.to || []).forEach(m => { const [X, Y] = mid(m.to); x.lineWidth = Math.max(3, q * .09); if (m.captured) { x.strokeStyle = '#ff5a45'; x.beginPath(); x.arc(X, Y, q * .43, 0, 7); x.stroke(); x.lineWidth = 1.5; x.strokeStyle = '#fff'; x.beginPath(); x.arc(X, Y, q * .48, 0, 7); x.stroke(); } else { x.fillStyle = '#2fc98a'; x.strokeStyle = '#0c3b29'; x.lineWidth = 1.5; x.beginPath(); x.arc(X, Y, q * (.17 + beat * .01), 0, 7); x.fill(); x.stroke(); } });
    if (K.cur) { const [X, Y] = at(K.cur); x.strokeStyle = '#fff'; x.lineWidth = 3; x.strokeRect(bx + X * q + 2, by + Y * q + 2, q - 4, q - 4); }
    if (this.tray && !this.title) ['w', 'b'].forEach(c => { const L = this.out.filter(m => m.p.color === c && m.gone), s = Math.min(q * .62, 34); L.forEach((m, i) => { const [X, Y] = this.tray === 'rows' ? [bx + Math.min(s * .62, (q * 8 - s) / Math.max(1, L.length - 1)) * i, c === 'b' ? by + q * 8 + this.rim + 4 : by - this.rim - s - 4] : [c === 'b' ? bx + q * 8 + this.rim + 6 + (i % 2) * s * .7 : bx - this.rim - s - 6 - (i % 2) * s * .7, by + (i >> 1) * s * .9]; x.drawImage(this.piece(m.p, s), X, Y, s, s); }); });
    if (this.mode === 'garden' && !this.title) for (let i = 0; i < 12; i++) { const X = bx + (i + .5) * q * 8 / 12, Y = by - this.rim / 2, on = i < this.lit, R = Math.min(5, this.rim * .28); x.beginPath(); x.arc(X, Y, R, 0, 7); x.fillStyle = on ? '#ffd36b' : 'rgba(255,255,255,.22)'; if (on) { x.shadowColor = '#ffc45a'; x.shadowBlur = 12; } x.fill(); x.shadowBlur = 0; }
    this.bits.forEach(b => { x.globalAlpha = Math.min(1, b.l * 1.6); x.fillStyle = b.c; x.beginPath(); x.arc(bx + b.x * q, by + b.y * q, q * .07, 0, 7); x.fill(); }); x.globalAlpha = 1;
  }
  /* the people, drawn flat: the same skin, hair and clothes as their 3D figures */
  portraits() { const o = {}; for (const id in FOLK) o[id] = face(FOLK[id]); return o; }
}
function shade(h, k) { const n = parseInt(h.slice(1), 16), f = s => Math.min(255, Math.round((n >> s & 255) * k)); return `rgb(${f(16)},${f(8)},${f(0)})`; }
function face(p) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), d = (a, b, r, s, col, t = 0) => { x.beginPath(); x.ellipse(a, b, r, s, t, 0, 7); x.fillStyle = col; x.fill(); }, hs = p.hairStyle || ''; c.width = c.height = 160; x.fillStyle = '#e8d3ad'; x.fillRect(0, 0, 160, 160); x.fillStyle = '#d9b98a'; x.fillRect(0, 112, 160, 48);
  if (hs === 'long') { d(80, 88, 43, 54, p.hair); } if (hs === 'pony') d(124, 86, 14, 34, p.hair, -.3); if (hs === 'bun') d(80, 22, 18, 16, p.hair); if (hs === 'curly') [[42, 62], [118, 62], [38, 86], [122, 86], [52, 40], [108, 40], [80, 30]].forEach(([a, b]) => d(a, b, 18, 18, p.hair));
  d(80, 160, 54, 40, p.top); if (p.vest) { x.fillStyle = p.vest; x.fillRect(36, 130, 24, 30); x.fillRect(100, 130, 24, 30); } x.fillStyle = shade(p.skin, .86); x.fillRect(68, 108, 24, 22); if (p.scarf) d(80, 126, 28, 11, p.scarf); d(80, 76, 35, 41, p.skin); d(44, 80, 6, 9, p.skin); d(116, 80, 6, 9, p.skin);
  x.save(); x.beginPath(); x.rect(0, 0, 160, 62); x.clip(); d(80, 68, 38, 38, p.hair); x.restore(); d(66, 54, 22, 10, p.hair, -.25); if (p.hat) { x.save(); x.beginPath(); x.rect(0, 0, 160, 54); x.clip(); d(80, 58, 41, 34, p.hatColor); x.restore(); d(80, 54, 48, 7, shade(p.hatColor, .8)); }
  [65, 95].forEach(a => { d(a, 80, 5, 6.5, '#23160f'); d(a + 1.6, 77.5, 1.7, 1.7, '#fff'); x.beginPath(); x.moveTo(a - 8, 68); x.quadraticCurveTo(a, 64, a + 8, 68); x.lineWidth = 3; x.lineCap = 'round'; x.strokeStyle = p.hair; x.stroke(); }); x.beginPath(); x.moveTo(68, 97); x.quadraticCurveTo(80, 107, 92, 97); x.lineWidth = 3.4; x.strokeStyle = '#7a3527'; x.stroke(); d(80, 89, 4, 3, shade(p.skin, .84)); return c.toDataURL('image/png');
}
