/* IF World · people. Named characters are modelled one by one from their "look"; passers-by are instanced and walk about. */
import * as T from 'three';
import { Batch, mat4, boxGeo, cyl, ball, lathe, skin, rounded } from './kit.js';

const ring = (rx, rz, y, n = 18, k = 1) => ({ z: 0, pts: Array.from({ length: n }, (_, i) => { const a = -i / n * 6.283; const c = Math.cos(a), s = Math.sin(a), p = k; return [Math.sign(c) * Math.pow(Math.abs(c), p) * rx, y, Math.sign(s) * Math.pow(Math.abs(s), p) * rz]; }) });
/* a limb or torso from a few key outlines [y, half width, half depth, forward shift]: smoothed between them, with rounded ends */
const body = (rows, k, sub = 3) => {
  const R = [], at = (i, j) => rows[Math.min(rows.length - 1, Math.max(0, i))][j] || 0;
  for (let i = 0; i < rows.length - 1; i++) for (let q = 0; q < sub; q++) { const t = q / sub, t2 = t * t, t3 = t2 * t; R.push([0, 1, 2, 3].map(j => { const a = at(i - 1, j), b = at(i, j), c = at(i + 1, j), d = at(i + 2, j); return j ? 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3) : b + (c - b) * t; })); }
  const e = rows[rows.length - 1], f = rows[0], s0 = Math.sign(f[0] - rows[1][0]) || -1, r0 = Math.min(f[1], f[2]) * 0.35, r1 = Math.min(e[1], e[2]) * 0.35; R.push([e[0], e[1], e[2], e[3] || 0], [e[0] - s0 * r1 * 0.7, e[1] * 0.8, e[2] * 0.8, e[3] || 0], [e[0] - s0 * r1, e[1] * 0.45, e[2] * 0.45, e[3] || 0]); R.unshift([f[0] + s0 * r0, f[1] * 0.45, f[2] * 0.45, f[3] || 0], [f[0] + s0 * r0 * 0.7, f[1] * 0.8, f[2] * 0.8, f[3] || 0]);
  return skin(R.map(r => { const q = ring(Math.max(0.002, r[1]), Math.max(0.002, r[2]), r[0], 18, k); if (r[3]) q.pts.forEach(p => { p[2] += r[3]; }); return q; }), true, true);
};

/* returns { group, tick(t, talking) }; about 1.75 m tall, faces +z */
export function character(look, M) {
  const L = { top: '#335577', legs: '#223', skin: '#d8a27c', hair: '#221', ...look }, g = new T.Group(), k = L.scale || 1;
  const part = (fn, x, y, z) => { const b = new Batch(); if (L.toon) { const add = b.add; b.add = (key, ...r) => add.call(b, 'toon', ...r); } fn(b); const q = b.build(M); q.position.set(x, y, z); g.add(q); return q; };
  const torso = part(b => {
    b.add('cloth', body([[0.86, 0.165, 0.115], [0.94, 0.168, 0.118], [1.06, 0.155, 0.11], [1.2, 0.178, 0.122], [1.32, 0.2, 0.12], [1.4, 0.196, 0.104], [1.45, 0.14, 0.085], [1.49, 0.066, 0.066]], 0.86), null, L.top);
    if (L.vest) { b.add('cloth', body([[0.92, 0.186, 0.134], [1.06, 0.174, 0.126], [1.2, 0.196, 0.137], [1.32, 0.214, 0.135], [1.4, 0.2, 0.117], [1.445, 0.155, 0.1]], 0.86), null, L.vest); for (const y of [1.0, 1.13]) b.add('reflect', body([[y, 0.186, 0.133], [y + 0.045, 0.188, 0.135]], 0.86), null, '#e8ecef'); }
    if (L.apron) { b.add('cloth', body([[0.62, 0.178, 0.15], [0.95, 0.176, 0.146], [1.1, 0.163, 0.14], [1.3, 0.13, 0.146]], 0.86), mat4(0, 0, 0.022), L.apron); }
    if (L.scarf) b.add('cloth', new T.TorusGeometry(0.075, 0.032, 8, 18), mat4(0, 1.475, 0.012, 0, Math.PI / 2 - 0.25), L.scarf);
    if (L.dress) b.add('cloth', body([[0.56, 0.235, 0.2], [0.75, 0.2, 0.16], [0.95, 0.172, 0.124], [1.02, 0.165, 0.12]], 0.9), null, L.dress);
    if (L.pack) { b.add('cloth', rounded(0.3, 0.38, 0.17, 0.06), mat4(0, 1.2, -0.19), L.pack); for (const s of [1, -1]) b.box('cloth', 0.045, 0.34, 0.02, mat4(s * 0.11, 1.28, 0.118, 0, -0.08), L.pack); }
    if (!L.vest && !L.apron && !L.child && !L.toon) { b.add('cloth', boxGeo(0.06, 0.3, 0.01), mat4(0, 1.31, 0.121, 0, -0.06), '#f3f1ec'); b.add('dark', ball(0.009, 6, 5), mat4(0, 1.1, 0.114), '#111'); }
    b.add('skin', cyl(0.05, 0.058, 0.12, 12), mat4(0, 1.52, 0), L.skin); b.add('cloth', body([[0.78, 0.155, 0.112], [0.9, 0.165, 0.116]], 0.86), null, L.legs); b.add('dark', body([[0.885, 0.169, 0.121], [0.92, 0.171, 0.122]], 0.86), null, '#1a1410');
  }, 0, 0, 0);
  const head = part(b => {
    b.add('skin', body([[-0.105, 0.032, 0.04, 0.028], [-0.09, 0.052, 0.062, 0.02], [-0.045, 0.071, 0.085, 0.006], [0.01, 0.079, 0.094, 0], [0.06, 0.08, 0.097, -0.004], [0.11, 0.068, 0.082, -0.008], [0.14, 0.036, 0.045, -0.01]], 1), null, L.skin);
    b.add('skin', ball(0.014, 8, 6), mat4(0, -0.012, 0.099, 0, 0, 0, 0.9, 1.5, 1.1), L.skin);
    for (const s of [1, -1]) { b.add('skin', ball(0.018, 8, 6), mat4(s * 0.081, 0.0, -0.004, 0, 0, 0, 0.5, 1.2, 0.8), L.skin); const e = L.toon ? 1.62 : 1, ex = s * (L.toon ? 0.034 : 0.031); b.add('white', ball(0.0145, 12, 8), mat4(ex, 0.022, 0.0815, 0, 0, 0, 1.15 * e, (L.toon ? 1.05 : 0.78) * e, 0.6 * e), '#fff'); b.add('dark', ball(0.0082, 10, 8), mat4(ex, 0.022, L.toon ? 0.0925 : 0.0885, 0, 0, 0, 1.25 * e, 1.45 * e, 0.5), '#1c120b'); if (L.toon) { b.add('white', ball(0.0045, 8, 6), mat4(ex + 0.006, 0.031, 0.0975), '#fff'); b.add('skin', ball(0.016, 10, 8), mat4(s * 0.054, -0.022, 0.072, 0, 0, 0, 1, 0.7, 0.45), L.cheek || '#f08a7c'); } b.add('cloth', boxGeo(0.032, 0.006, 0.008), mat4(s * (L.toon ? 0.036 : 0.032), L.toon ? 0.057 : 0.046, L.toon ? 0.086 : 0.089, s * 0.25, 0, -s * (L.toon ? 0.16 : 0.08)), L.hair); }
    b.add('skin', new T.TorusGeometry(L.toon ? 0.026 : 0.02, 0.0045, 6, 12, Math.PI), mat4(0, -0.04 - (L.toon ? 0 : 0.006), 0.086, 0, 0, Math.PI), '#a4564c');
    const H = L.hair; b.add('cloth', body([[0.03, 0.084, 0.082, -0.024], [0.07, 0.088, 0.096, -0.012], [0.12, 0.077, 0.09, -0.01], [0.155, 0.042, 0.05, -0.012]], 1), null, H);
    if (L.hairStyle === 'long') b.add('cloth', body([[-0.17, 0.085, 0.03, -0.06], [-0.05, 0.095, 0.05, -0.05], [0.08, 0.088, 0.06, -0.035]], 1), null, H);
    if (L.hairStyle === 'bun') { b.add('cloth', ball(0.045, 12, 8), mat4(0, 0.1, -0.105), H); b.add('cloth', body([[-0.02, 0.076, 0.045, -0.045], [0.06, 0.086, 0.06, -0.035]], 1), null, H); }
    if (L.hairStyle === 'pony') { b.add('cloth', body([[-0.2, 0.012, 0.012, -0.13], [-0.08, 0.026, 0.024, -0.135], [0.06, 0.028, 0.026, -0.11]], 1), null, H); b.add('cloth', body([[-0.02, 0.076, 0.045, -0.045], [0.06, 0.086, 0.06, -0.035]], 1), null, H); }
    if (L.hairStyle === 'curly') for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26); b.add('cloth', ball(0.026, 7, 5), mat4(Math.cos(a) * r * 0.078, 0.13 - r * r * 0.06, Math.sin(a) * r * 0.085 - 0.014), H); }
    if (L.hat === 'cap') { b.add('cloth', body([[0.055, 0.093, 0.104, -0.006], [0.11, 0.088, 0.098, -0.006], [0.155, 0.05, 0.058, -0.006]], 1), null, L.hatColor || '#12305e'); b.add('cloth', body([[0.052, 0.072, 0.052, 0.112], [0.062, 0.07, 0.05, 0.11]], 1), null, L.hatColor || '#12305e'); b.add('reflect', ball(0.017, 8, 6), mat4(0, 0.1, 0.092, 0, 0, 0, 1, 1, 0.4), '#d7b05e'); }
  }, 0, 1.64, 0.005); head.scale.setScalar(L.child ? 1.78 : L.toon ? 1.3 : 1.1); const hy = L.child ? 1.7 : L.toon ? 1.66 : 1.64; head.position.y = hy;
  const arm = s => { const q = part(b => {
    b.add('cloth', body([[-0.28, 0.038, 0.04], [-0.12, 0.047, 0.05], [-0.02, 0.057, 0.06], [0.035, 0.046, 0.052]], 1), null, L.top); }, s * 0.198, 1.365, 0);
    const f = part(b => { b.add('cloth', body([[-0.22, 0.031, 0.033], [-0.02, 0.039, 0.041], [0.02, 0.03, 0.03]], 1), null, L.top); b.add('skin', body([[-0.33, 0.014, 0.026, 0.01], [-0.29, 0.02, 0.036, 0.006], [-0.24, 0.022, 0.03], [-0.21, 0.02, 0.024]], 1), null, L.skin); b.add('skin', cyl(0.009, 0.008, 0.055, 6), mat4(-s * 0.012, -0.272, 0.035, 0, 0.5), L.skin); }, 0, -0.27, 0); q.add(f); q.fore = f; return q; };
  const aR = arm(-1), aL = arm(1);
  // legs bend at the knee, so people can walk
  const leg = s => { const q = part(b => { b.add('cloth', body([[-0.44, 0.06, 0.068, 0.006], [-0.05, 0.083, 0.092], [0.03, 0.078, 0.09]], 1), null, L.legs); }, s * 0.086, 0.855, 0);
    const f = part(b => { b.add(L.shorts ? 'skin' : 'cloth', body([[-0.38, L.shorts ? 0.045 : 0.056, L.shorts ? 0.05 : 0.062], [-0.02, L.shorts ? 0.056 : 0.064, 0.068, 0.006], [0.03, 0.05, 0.055]], 1), null, L.shorts ? L.skin : L.legs); b.add('dark', body([[-0.445, 0.048, 0.125, 0.045], [-0.41, 0.05, 0.125, 0.043], [-0.36, 0.046, 0.066, 0]], 0.9), null, L.shoes || '#1d1713'); }, 0, -0.41, 0); q.add(f); q.shin = f; return q; };
  const lL = leg(1), lR = leg(-1);
  if (L.case) part(b => { b.box('trim', 0.36, 0.5, 0.2, mat4(0, 0.3, 0)); b.box('alloy', 0.2, 0.4, 0.02, mat4(0, 0.72, -0.05)); }, 0.42, 0, 0.05);
  g.scale.setScalar(k); if (L.child) { g.scale.x *= 1.14; g.scale.z *= 1.14; }
  return { group: g, tick(t, o = {}) {
    const b = Math.sin(t * 1.7); torso.scale.set(1 + b * 0.004, 1, 1 + b * 0.012); head.rotation.set(o.talk ? Math.sin(t * 5.2) * 0.05 : Math.sin(t * 0.6) * 0.02, (o.look || 0) * 0.7 + Math.sin(t * 0.43) * 0.08, o.talk ? Math.sin(t * 2.3) * 0.04 : 0);
    aL.rotation.set(o.talk ? -0.5 + Math.sin(t * 3.1) * 0.18 : 0.03 * b, 0, 0.1); aL.fore.rotation.x = o.talk ? -0.9 + Math.sin(t * 2.6) * 0.25 : -0.16;
    if (o.wave) { aR.rotation.set(0, 0, -2.45 + Math.sin(t * 7) * 0.12); aR.fore.rotation.set(0, 0, -0.35 + Math.sin(t * 7) * 0.4); } else { aR.rotation.set(o.talk ? -0.35 + Math.sin(t * 2.4 + 1) * 0.15 : -0.03 * b, 0, -0.1); aR.fore.rotation.set(o.talk ? -0.7 : -0.16, 0, 0); }
    // walking and running: o.walk 0..1, o.ph the step phase in radians
    const w = o.walk || 0, sn = Math.sin(o.ph || 0), cs = Math.cos(o.ph || 0); lL.rotation.x = -sn * 0.72 * w; lR.rotation.x = sn * 0.72 * w; lL.shin.rotation.x = Math.max(0, cs * 0.95 + 0.12) * w; lR.shin.rotation.x = Math.max(0, -cs * 0.95 + 0.12) * w;
    if (w > 0.02 && !o.hold) { aL.rotation.x = sn * 0.75 * w; aR.rotation.x = -sn * 0.75 * w; aL.fore.rotation.x = aR.fore.rotation.x = -0.25 - 0.75 * w; } if (o.hold) { aL.rotation.set(-0.75, 0, 0.02); aR.rotation.set(-0.75, 0, -0.02); aL.fore.rotation.set(-0.75, 0, 0); aR.fore.rotation.set(-0.75, 0, 0); }
    if (o.cheer) { const c = Math.sin(t * 8); aL.rotation.set(0, 0, 2.6 + c * 0.2); aR.rotation.set(0, 0, -2.6 - c * 0.2); aL.fore.rotation.x = aR.fore.rotation.x = -0.2; }
    torso.rotation.x = w * 0.09; torso.position.y = Math.abs(cs) * 0.03 * w; head.position.y = hy + torso.position.y; head.position.z = 0.005 + w * 0.12;
  } };
}

/* passers-by: six instanced body parts, any number of people */
export class Crowd {
  constructor(paths, n, M, rand) {
    this.g = new T.Group(); this.p = [];
    const cols = { top: ['#7c2d2d', '#2d4f7c', '#d9d2c3', '#3f5b45', '#c58a2e', '#4b4453', '#a9b7c4', '#8a4b6b'], leg: ['#23262d', '#3c4b63', '#5b5145', '#2a2f3a'], skin: ['#e9c0a0', '#c98f63', '#8d5a3b', '#5b3a26', '#efcfb4'], hair: ['#1b1310', '#3a2417', '#8c6239', '#c9a467', '#55504c'] };
    const mk = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, n); m.castShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.g.add(m); return m; };
    const torso = body([[0.84, 0.16, 0.115], [1.06, 0.155, 0.11], [1.3, 0.2, 0.125], [1.42, 0.17, 0.1], [1.49, 0.06, 0.06]], 0.86), limb = (l, a, b) => body([[-l, a, a * 1.1], [0.03, b, b * 1.1]], 1), leg = body([[-0.86, 0.05, 0.12, 0.04], [-0.79, 0.055, 0.075], [-0.4, 0.062, 0.07], [0.03, 0.08, 0.09]], 1), head = body([[-0.1, 0.04, 0.045, 0.02], [0, 0.08, 0.095], [0.1, 0.07, 0.085], [0.14, 0.035, 0.045]], 1), hair = body([[-0.03, 0.082, 0.06, -0.045], [0.06, 0.09, 0.098, -0.014], [0.155, 0.045, 0.05, -0.01]], 1);
    this.m = { torso: mk(torso, M.crowd), head: mk(head, M.crowd), hair: mk(hair, M.crowd), la: mk(limb(0.56, 0.032, 0.052), M.crowd), ra: mk(limb(0.56, 0.032, 0.052), M.crowd), ll: mk(leg, M.crowd), rl: mk(leg.clone(), M.crowd) };
    const c = new T.Color(), pick = a => a[(rand() * a.length) | 0];
    for (let i = 0; i < n; i++) {
      const path = paths[i % paths.length]; this.p.push({ path, t: rand(), dir: rand() > 0.5 ? 1 : -1, v: 1 + rand() * 0.5, ph: rand() * 6, off: (rand() - 0.5) * 2.2, s: 0.92 + rand() * 0.13, stand: rand() < 0.22 });
      const top = pick(cols.top), l = pick(cols.leg); this.m.torso.setColorAt(i, c.set(top)); this.m.la.setColorAt(i, c); this.m.ra.setColorAt(i, c); this.m.ll.setColorAt(i, c.set(l)); this.m.rl.setColorAt(i, c); const sk = pick(cols.skin); this.m.head.setColorAt(i, c.set(sk)); this.m.hair.setColorAt(i, c.set(pick(cols.skin.indexOf(sk) === 2 || cols.skin.indexOf(sk) === 3 ? cols.hair.slice(0, 2) : cols.hair)));
    }
    this.r = new T.Matrix4(); this.a = new T.Matrix4(); this.count = n;
  }
  tick(dt, t) {
    this.p.forEach((p, i) => {
      const [x0, z0, x1, z1] = p.path, L = Math.hypot(x1 - x0, z1 - z0); if (!p.stand) { p.t += p.dir * p.v * dt / L; if (p.t > 1) { p.t = 1; p.dir = -1; } if (p.t < 0) { p.t = 0; p.dir = 1; } }
      const ux = (x1 - x0) / L, uz = (z1 - z0) / L, x = x0 + (x1 - x0) * p.t - uz * p.off, z = z0 + (z1 - z0) * p.t + ux * p.off, yaw = Math.atan2(ux * p.dir, uz * p.dir), f = t * p.v * 5.4 + p.ph, sw = p.stand ? 0 : Math.sin(f) * 0.5;
      this.r.copy(mat4(x, p.stand ? 0 : Math.abs(Math.cos(f)) * 0.03, z, yaw, 0, 0, p.s));
      const set = (k, m) => this.m[k].setMatrixAt(i, this.a.multiplyMatrices(this.r, m));
      set('torso', mat4()); set('head', mat4(0, 1.635, 0.005)); set('hair', mat4(0, 1.635, 0.005)); set('la', mat4(0.2, 1.38, 0, 0, sw * 0.8, 0.08)); set('ra', mat4(-0.2, 1.38, 0, 0, -sw * 0.8, -0.08)); set('ll', mat4(0.085, 0.86, 0, 0, -sw)); set('rl', mat4(-0.085, 0.86, 0, 0, sw));
    });
    for (const k in this.m) this.m[k].instanceMatrix.needsUpdate = true;
  }
}
