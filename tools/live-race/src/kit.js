/* IF Live race · small modelling kit (shared with the other IF worlds). Shapes are collected by material and merged, so a street costs a few draw calls. */
import * as T from 'three';
const _c = new T.Color(), _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler();
export const mat4 = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz));

export class Batch {
  constructor() { this.k = {}; }
  add(key, geo, m, color = '#ffffff') {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m);
    (this.k[key] = this.k[key] || []).push([g, _c.set(color).clone()]); return this;
  }
  /* a box with its texture in metres (tile = size of one texture repeat) */
  box(key, w, h, d, m, color, tile = 0) { return this.add(key, boxGeo(w, h, d, tile), m, color); }
  build(mats, opts = {}) {
    const out = new T.Group();
    for (const key in this.k) {
      const L = this.k[key]; let n = 0; for (const [g] of L) n += g.attributes.position.count;
      const p = new Float32Array(n * 3), no = new Float32Array(n * 3), uv = new Float32Array(n * 2), co = new Float32Array(n * 3); let o = 0;
      for (const [g, c] of L) { const a = g.attributes, k = a.position.count; p.set(a.position.array, o * 3); no.set(a.normal.array, o * 3); if (a.uv) uv.set(a.uv.array, o * 2); if (a.color) co.set(a.color.array, o * 3); else for (let i = 0; i < k; i++) { co[(o + i) * 3] = c.r; co[(o + i) * 3 + 1] = c.g; co[(o + i) * 3 + 2] = c.b; } o += k; g.dispose(); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(no, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(co, 3));
      if (!mats[key]) throw new Error('no material ' + key);
      const me = new T.Mesh(g, mats[key]); me.name = key; me.castShadow = opts.cast !== false && !/glow|decal|ground/.test(key); me.receiveShadow = opts.receive !== false; out.add(me);
    }
    this.k = {}; return out;
  }
}
export function boxGeo(w, h, d, tile) {
  const g = new T.BoxGeometry(w, h, d);
  if (tile) { const u = g.attributes.uv, s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const f = s[(i / 4) | 0]; u.setXY(i, u.getX(i) * f[0] / tile, u.getY(i) * f[1] / tile); } }
  return g;
}
export const cyl = (r0, r1, h, n = 12, open) => new T.CylinderGeometry(r0, r1, h, n, 1, open);
export const ball = (r, a = 12, b = 8) => new T.SphereGeometry(r, a, b);
export const rounded = (w, h, d, r) => { w -= r * 1.2; h -= r * 1.2; r = Math.min(r, w / 2, h / 2); const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -h / 2); s.lineTo(a, -h / 2); s.absarc(a, -b, r, -Math.PI / 2, 0); s.lineTo(w / 2, b); s.absarc(a, b, r, 0, Math.PI / 2); s.lineTo(-a, h / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.lineTo(-w / 2, -b); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r * 0.6, bevelSize: r * 0.6, bevelThickness: r * 0.6, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -d / 2 + r * 0.6); return g; };
/* a flat patch of ground with texture coordinates in world metres */
export function patch(x0, z0, x1, z1, y, tile) {
  const g = new T.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / tile, -p.getZ(i) / tile); return g;
}
export function lathe(pts, n = 20) { return new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n); }
/* skin through rings of points: [{z, pts:[[x,y]...]}] */
export function skin(rings, capA, capB) {
  const p = [], idx = [], n = rings[0].pts.length;
  for (const r of rings) for (const q of r.pts) p.push(q[0], q[1], q.length > 2 ? q[2] : r.z);
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; idx.push(a, b, c, b, d, c); }
  for (const [on, k, flip] of [[capA, 0, 1], [capB, rings.length - 1, 0]]) if (on) { const c = p.length / 3; let x = 0, y = 0, z = 0; for (let j = 0; j < n; j++) { x += p[(k * n + j) * 3]; y += p[(k * n + j) * 3 + 1]; z += p[(k * n + j) * 3 + 2]; } p.push(x / n, y / n, z / n); for (let j = 0; j < n; j++) { const a = k * n + j, b = k * n + (j + 1) % n; flip ? idx.push(c, b, a) : idx.push(c, a, b); } }
  let vol = 0; for (let i = 0; i < idx.length; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3; vol += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); }
  if (vol < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }   // always face outwards
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
