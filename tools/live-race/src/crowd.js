/* Spectators: small people who stand on the pavement behind barriers, clap, wave and jump. The movement is done by the graphics card. */
import * as T from 'three';
import { rng } from './track.js';
let geo = null;
function person() {   // part: 0 trousers, 1 top, 2 skin, 3 hair, 4 left arm, 5 right arm, 6 left hand, 7 right hand
  if (geo) return geo; const P = [], N = [], A = [], add = (g, part) => { g = g.index ? g.toNonIndexed() : g; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) A.push(part); };
  for (const s of [-1, 1]) { add(new T.CylinderGeometry(0.078, 0.062, 0.86, 5, 1, true).translate(s * 0.09, 0.43, 0), 0); add(new T.BoxGeometry(0.1, 0.07, 0.24).translate(s * 0.09, 0.035, 0.04), 3); }
  add(new T.CylinderGeometry(0.19, 0.155, 0.5, 7, 1, true).scale(1, 1, 0.66).translate(0, 1.12, 0), 1); add(new T.SphereGeometry(0.19, 7, 2, 0, 7, 0, 1.57).scale(1, 0.5, 0.66).translate(0, 1.37, 0), 1); add(new T.CylinderGeometry(0.05, 0.055, 0.12, 5, 1, true).translate(0, 1.5, 0), 2);
  add(new T.SphereGeometry(0.105, 7, 5).scale(0.92, 1.18, 1).translate(0, 1.64, 0.005), 2); add(new T.SphereGeometry(0.118, 7, 3, 0, 7, 0, 1.75).scale(0.95, 1.12, 1.02).translate(0, 1.665, -0.018), 3);
  for (const s of [-1, 1]) { add(new T.CylinderGeometry(0.052, 0.042, 0.52, 5, 1, true).translate(s * 0.225, 1.1, 0), s < 0 ? 4 : 5); add(new T.SphereGeometry(0.05, 4, 3).translate(s * 0.225, 0.81, 0), s < 0 ? 6 : 7); }
  geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('aPart', new T.Float32BufferAttribute(A, 1)); return geo;
}
export const clock = { value: 0 }, calm = { value: 1 };
let mat = null;
function material() {
  if (mat) return mat; mat = new T.MeshLambertMaterial({ color: '#fff' });
  mat.onBeforeCompile = s => {
    s.uniforms.uT = clock; s.uniforms.uK = calm;
    s.vertexShader = 'attribute float aPart; attribute vec3 iTop; attribute vec3 iLeg; attribute vec3 iSkin; attribute vec3 iHair; attribute vec4 iAct; uniform float uT; uniform float uK; varying vec3 vTint;\nvec3 bend(vec3 p, float sd, float a, float o){ p -= vec3(sd*.2,1.36,0.); float c=cos(o),s=sin(o); p = vec3(p.x*c-p.y*s, p.x*s+p.y*c, p.z); c=cos(a); s=sin(a); p = vec3(p.x, p.y*c-p.z*s, p.y*s+p.z*c); return p + vec3(sd*.2,1.36,0.); }\n' + s.vertexShader
      .replace('#include <begin_vertex>', `vec3 transformed = position; float w = uT * iAct.y + iAct.x; float hop = max(0., sin(w)) * iAct.z * uK;
        if (aPart > 3.5) { float sd = (aPart < 4.5 || (aPart > 5.5 && aPart < 6.5)) ? -1. : 1.; float a, o; if (iAct.w < .42) { a = -2.75 + .3 * sin(w * 1.3 + sd); o = sd * (.2 + .22 * sin(w * 1.3)); } else if (iAct.w < .6) { a = -1.15; o = -sd * (.25 + .2 * sin(w * 2.6)); } else { a = sd > 0. ? -2.9 : -.15; o = sd > 0. ? .35 * sin(w * 1.7) : .08; } transformed = bend(transformed, sd, a, o); }
        transformed.x += .05 * sin(w * .5) * smoothstep(.3, 1.6, transformed.y) * uK; transformed.y += hop;
        vTint = aPart < .5 ? iLeg : (aPart < 1.5 || (aPart > 3.5 && aPart < 5.5)) ? iTop : aPart > 2.5 && aPart < 3.5 ? iHair : iSkin;`);
    s.fragmentShader = 'varying vec3 vTint;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= vTint;');
  }; return mat;
}
const TOP = ['#e8402f', '#f5f5f2', '#1f5fb8', '#f4c132', '#2f9a5f', '#222a3a', '#e07aa8', '#7a4fc0', '#f08a2c', '#9fd3e8', '#c9c4b8', '#0f7f8c'], LEG = ['#27364f', '#1c1e24', '#6a6f78', '#a08a66', '#3c4a68', '#e0dcd2'], SKIN = ['#f1c9a5', '#dba37a', '#b97a50', '#8a5636', '#5e3a26', '#f5d6bb'], HAIR = ['#1b1410', '#3a2414', '#6d4526', '#b98a48', '#0f0f12', '#8c8a88', '#a4482a'];
/* spots = [[x, y, z, heading], …] */
export function crowd(spots, seed) {
  const n = spots.length, r = rng(seed), g = new T.InstancedBufferGeometry(), b = person(); for (const k in b.attributes) g.setAttribute(k, b.attributes[k]);
  const A = { iTop: [], iLeg: [], iSkin: [], iHair: [], iAct: [] }, c = new T.Color(), put = (k, L) => { c.set(L[r() * L.length | 0]); A[k].push(c.r, c.g, c.b); }, m = new T.InstancedMesh(g, material(), n), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), s = new T.Vector3();
  spots.forEach((p, i) => { const child = r() < 0.14, k = child ? 0.66 + r() * 0.12 : 0.93 + r() * 0.15; m.setMatrixAt(i, M.compose(v.set(p[0], p[1], p[2]), q.setFromAxisAngle(up, p[3] + (r() - 0.5) * 0.6), s.set(k * (0.92 + r() * 0.2), k, k))); put('iTop', TOP); put('iLeg', LEG); put('iSkin', SKIN); put('iHair', HAIR); A.iAct.push(r() * 6.28, 4.6 + r() * 3.4, r() < 0.55 ? 0.05 + r() * 0.2 : 0.012, r()); });
  for (const k in A) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(A[k]), k === 'iAct' ? 4 : 3)); m.computeBoundingSphere(); m.name = 'crowd'; return m;
}
