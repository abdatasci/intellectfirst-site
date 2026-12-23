/* IF Rally: the road as numbers. A stage is one long centre line; at a fork two roads leave it and meet again. No drawing here. */
export const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/* place: [the words in the co-driver's sentence, the riddle]. Every word and riddle is a saved recording of the narrator. */
export const PLACES = {
  bridge: ['the bridge', 'You go over this to get to the other side of the river.'], waterfall: ['the waterfall', 'Water falling from high rocks'], village: ['the village', 'A very small town'], tent: ['the tent', 'You can sleep in this when you go camping.'],
  rainbow: ['the rainbow', 'You can see this in the sky after rain. It has many colours.'], giraffe: ['the giraffe', 'This animal has got a long neck.'], camel: ['the camel', 'This animal lives in hot places and can walk a long way without water.'], cinema: ['the cinema', 'People go here to watch films.'],
  market: ['the market', 'You buy fruit and vegetables outside here'], 'bus station': ['the bus station', 'Where buses start and stop'], penguin: ['the penguin', ''], balloon: ['the balloon', ''], boat: ['the boat', ''], helicopter: ['the helicopter', ''], tractor: ['the tractor', ''], rocket: ['the rocket', '']
};
export const LEVELS = [['Words', 'Olivia says one word'], ['Riddles', 'Olivia gives a clue'], ['Ears only', 'Clues with no text']];
/* what the co-driver says about the road: [easy words, longer words], and the short saved line that goes with it */
export const NOTES = {
  sheep: { say: 'Careful!', t: ['Slow down! Sheep on the road.', 'Slow down. There are sheep on the road, so let them cross.'], ok: 'Good! The sheep are safe.', no: 'Too fast! You had to stop for the sheep.' },
  rocksL: { say: 'Careful!', t: ['Keep right. Rocks on the left!', 'Keep right, because some rocks have fallen on the left.'], ok: 'Well driven!', no: 'You hit the rocks. They were on the left.' },
  rocksR: { say: 'Careful!', t: ['Keep left. Rocks on the right!', 'Keep left, because some rocks have fallen on the right.'], ok: 'Well driven!', no: 'You hit the rocks. They were on the right.' },
  jump: { say: 'Go fast!', t: ['Go fast! Jump over the river.', 'The bridge is broken. Don’t brake, or you won’t reach the other side.'], ok: 'What a jump!', no: 'Splash! You were too slow for the jump.' }
};
/* r = plain road [length, bend], f = fork, s = sheep, k = rocks, j = jump. A bend of 1 is the tightest, minus is left. */
export const STAGES = [
  { t: 'Green Valley', look: 'valley', seed: 11, p: [['r', 190, 0], ['r', 130, .6], ['f'], ['r', 120, -.7], ['s'], ['r', 110, .5], ['f'], ['r', 130, .8], ['j'], ['f'], ['r', 120, -.6], ['r', 150, .2]] },
  { t: 'Red Canyon', look: 'canyon', seed: 23, p: [['r', 190, 0], ['r', 150, -.8], ['f'], ['k'], ['r', 130, .9], ['j'], ['r', 90, -.4], ['f'], ['r', 120, -.9], ['k'], ['f'], ['r', 130, .8], ['s'], ['r', 160, -.2]] },
  { t: 'Snow Pass', look: 'snow', seed: 37, p: [['r', 180, 0], ['f'], ['r', 130, 1], ['r', 130, -1], ['k'], ['f'], ['s'], ['r', 130, .8], ['f'], ['j'], ['r', 130, -.9], ['f'], ['r', 170, .2]] },
  { t: 'Night Forest', look: 'night', seed: 51, p: [['r', 180, 0], ['r', 120, -.9], ['f'], ['j'], ['r', 130, 1], ['f'], ['k'], ['r', 120, -1], ['f'], ['s'], ['r', 120, .9], ['f'], ['r', 170, 0]] }
];
export const STEP = 2, FORK = 330, SPREAD = 26, HALF = 4.6, GAP = 15, TIGHT = 1 / 125;
const sm = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }; export { sm };
const LEN = { s: 230, k: 220, j: 270 };
export class Stage {
  constructor(def, level = 0, seed = 1, avoid = {}) {
    const r = rng(seed * 977 + def.seed), P = []; Object.assign(this, { def, level, forks: [], notes: [], P }); let x = 0, z = 0, h = 0, k = 0, s = 0;
    const pool = Object.keys(PLACES).filter(q => !level || PLACES[q][1]).map(q => [(avoid[q] || 0) + r(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]), all = Object.keys(PLACES); let used = [];
    for (const [kind, len, bend] of def.p) {
      const L = kind === 'f' ? FORK : kind === 'r' ? len : LEN[kind], want = kind === 'r' ? bend * TIGHT : kind === 'f' ? (r() - .5) * TIGHT * .5 : 0;
      if (kind === 'f') { const good = pool.shift(); used.push(good); const others = all.filter(q => !used.includes(q)), bad = others[r() * others.length | 0]; used = used.slice(-3).concat(bad); const i = r() * 2 | 0; this.forks.push({ s: s + 20, len: L - 20, good: i, land: i ? [bad, good] : [good, bad] }); }
      if (kind === 's') this.notes.push({ type: 'sheep', s: s + 110 }); if (kind === 'k') this.notes.push({ type: r() < .5 ? 'rocksL' : 'rocksR', s: s + 100 }); if (kind === 'j') this.notes.push({ type: 'jump', s: s + 120 });
      for (let i = 0; i < L / STEP; i++) { k += Math.max(-.00022, Math.min(.00022, want - k)); h += k * STEP; x += Math.sin(h) * STEP; z += Math.cos(h) * STEP; P.push([x, z, h]); } s = P.length * STEP;
    }
    this.finish = s - 60; for (let i = 0; i < 110; i++) { x += Math.sin(h) * STEP; z += Math.cos(h) * STEP; P.push([x, z, h]); } this.len = P.length * STEP;
    this.jumps = this.notes.filter(n => n.type === 'jump').map(n => n.s); const g = rng(def.seed + 3), G = this.G = Array.from({ length: 4096 }, () => g()); this.a = g() * 6; this.hill = { valley: 26, canyon: 44, snow: 36, night: 24 }[def.look];
    this.vn = (x, z) => { const a = Math.floor(x), b = Math.floor(z), f = x - a, q = z - b, u = f * f * (3 - 2 * f), v = q * q * (3 - 2 * q), H = (i, j) => G[((i & 63) * 64 + (j & 63))]; return (H(a, b) * (1 - u) + H(a + 1, b) * u) * (1 - v) + (H(a, b + 1) * (1 - u) + H(a + 1, b + 1) * u) * v; };
  }
  at(s, lat = 0) { const i = Math.max(0, Math.min(this.P.length - 2, s / STEP)), a = i | 0, f = i - a, p = this.P[a], q = this.P[a + 1], h = p[2] + (q[2] - p[2]) * f; return { x: p[0] + (q[0] - p[0]) * f - Math.cos(h) * lat, z: p[1] + (q[1] - p[1]) * f + Math.sin(h) * lat, h }; }
  fork(s) { return this.forks.find(f => s >= f.s && s <= f.s + f.len); }
  /* how far road i of a fork is from the centre line: road 0 goes left */
  off(f, i, s) { const t = (s - f.s) / f.len; return (i ? 1 : -1) * SPREAD * sm(0, .42, t) * (1 - sm(.58, 1, t)); }
  roads(s) { const f = this.fork(s); return f ? [this.off(f, 0, s), this.off(f, 1, s)] : [0]; }
  /* where on the stage is this point? near = the last answer */
  find(x, z, near) { let b = 0, bd = 1e9; const a = Math.max(0, (near / STEP | 0) - 25), e = Math.min(this.P.length - 1, (near / STEP | 0) + 35); for (let i = a; i < e; i++) { const p = this.P[i], d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < bd) { bd = d; b = i; } } const p = this.P[b], dx = x - p[0], dz = z - p[1]; return { s: b * STEP + dx * Math.sin(p[2]) + dz * Math.cos(p[2]), lat: -dx * Math.cos(p[2]) + dz * Math.sin(p[2]), h: p[2] }; }
  dist(s, lat) { return Math.min(...this.roads(s).map(o => Math.abs(lat - o))); }
  roadY(s) { let y = Math.sin(s * .011 + this.a) * 4.2 + Math.sin(s * .027 + this.a * 2) * 1.5; for (const j of this.jumps) { const d = s - j; if (d > -26 && d <= 0) y += 2.8 * ((d + 26) / 26) ** 2; else if (d > 0 && d < GAP) y -= 6; else if (d >= GAP && d < GAP + 26) y += 1.5 * (1 - (d - GAP) / 26); } return y; }
  gap(s) { return this.jumps.some(j => s > j && s < j + GAP); }
  y(s, lat, X, Z) { const d = this.dist(s, lat), ry = this.roadY(s); if (d < 8) return ry; if (X === undefined) { const p = this.at(s, lat); X = p.x; Z = p.z; } const b = sm(8, 40, d), n = this.vn(X * .017 + 9, Z * .017 + 9) * .7 + this.vn(X * .05, Z * .05) * .3, far = sm(40, 120, d); return ry + b * ((n - .3) * this.hill * (.45 + far * .75)) * (this.gap(s) ? .15 : 1); }
}
/* the car. in: {gas, brake, steer -1..1 (right is plus)}. It reports what happened in car.ev */
export const TOP = 37; export class Car {
  constructor(st) { const p = st.at(24); this.st = st; Object.assign(this, { x: p.x, z: p.z, yaw: p.h, v: 0, y: st.roadY(24), vy: 0, air: 0, s: 24, lat: 0, boost: 0, stop: 0, st0: 0, slip: 0, steer: 0, mud: 0, hit: 0, ev: [] }); }
  put(s, lat = 0, v = 14) { const p = this.st.at(s, lat); Object.assign(this, { x: p.x, z: p.z, yaw: p.h, v, y: this.st.roadY(s), vy: 0, air: 0, s, lat }); }
  step(dt, i) {
    const S = this.st, w = S.find(this.x, this.z, this.s); this.s = w.s; this.lat = w.lat; const d = this.d = S.dist(w.s, w.lat), f = S.fork(w.s), road = d < HALF + .9; this.road = road; let mud = 0;
    if (f) { const t = (w.s - f.s) / f.len, side = w.lat > 0 ? 1 : 0; if (t > .24 && f.took === undefined) { f.took = side; this.ev.push([side === f.good ? 'right' : 'wrong', f]); if (side === f.good) this.boost = 3.2; } if (f.took !== undefined && side !== f.good && t > .3 && t < .8) mud = 1; } this.mud = mud;
    let max = TOP + (this.boost > 0 ? 8 : 0); this.boost = Math.max(0, this.boost - dt); if (!road) max = 17; if (mud) max = 15.5; const gas = this.stop > 0 ? 0 : i.gas, br = this.stop > 0 ? 1 : i.brake; this.stop = Math.max(0, this.stop - dt);
    if (!this.air) { const v = this.v; let a = gas * (this.boost > 0 ? 17 : 11.5) * (1 - Math.max(0, v / max) ** 2); if (v > max) a -= (v - max) * 1.6 + 2; if (br) a -= v > .5 ? 26 : v > -6 && this.stop <= 0 ? 6 : 0; if (!gas && !br) a -= v * .22 + (v > 0 ? .8 : 0); this.v = Math.max(this.stop > 0 ? 0 : -6, v + a * dt); if (Math.abs(this.v) < .1 && !gas && !br) this.v = 0; }
    this.steer += (i.steer - this.steer) * Math.min(1, dt * 7); const v = this.v, yr = 1.6 / (1 + Math.abs(v) * .043) * Math.min(1, Math.abs(v) / 6) * Math.sign(v || 1); this.yaw -= this.steer * yr * dt * (this.air ? .25 : 1); this.slip += (this.steer * Math.min(1, Math.abs(v) / 30) * (br ? 1.6 : 1) - this.slip) * Math.min(1, dt * 5);
    const c = this.yaw + this.slip * .1; this.x += Math.sin(c) * v * dt; this.z += Math.cos(c) * v * dt; const g = S.y(w.s, w.lat, this.x, this.z), drop = S.gap(w.s);
    if (this.air) { this.vy -= 14 * dt; this.y += this.vy * dt; this.airT += dt; if (this.y <= g) { if (drop && this.y < S.roadY(w.s) + 5) { this.ev.push(['splash']); this.jumpd = 0; this.air = 0; this.vy = 0; } else if (!drop) { this.y = g; this.air = 0; if (this.airT > .35) this.ev.push(['land', this.airT]); this.vy = Math.max(-8, (S.roadY(w.s + 2) - S.roadY(w.s)) / 2 * v); } } }
    else { const ny = g, rate = (ny - this.y) / dt; if (rate < this.vy - 14 * dt * 1.6 - .8 && Math.abs(v) > 9 || drop) { this.air = 1; this.airT = 0; this.vy = Math.max(-2, Math.min(9, this.vy)); this.y += this.vy * dt; } else { this.vy = rate > 14 ? 14 : rate; this.y = ny; } }
    if (d > 34) { this.ev.push(['lost']); }
  }
}
/* the co-driver's hand on the wheel: used by the tests and by the film */
export function pilot(car, side, look = 1) { const S = car.st, a = car.s + 9 + Math.abs(car.v) * .55 * look, f = S.fork(a), o = f ? S.off(f, side === undefined ? f.good : side, a) : 0, n = S.notes.find(n => /rocks/.test(n.type) && n.s - a < 26 && n.s - car.s > -8), p = S.at(a, o + (n ? (n.type === 'rocksL' ? 2.4 : -2.4) : 0)), w = Math.atan2(p.x - car.x, p.z - car.z), e = Math.atan2(Math.sin(w - car.yaw), Math.cos(w - car.yaw)); return Math.max(-1, Math.min(1, -e * 4)); }
