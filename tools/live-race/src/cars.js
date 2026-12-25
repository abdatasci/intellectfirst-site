/* The cars: two original bodies (a low coupé and a fast hatchback), drawn as instances so that twelve cars cost no more than one. */
import * as T from 'three';
import { Batch, mat4, boxGeo, cyl, lathe, skin, rounded } from './kit.js';
import { blob, signs, tex } from './textures.js';

/* body skin: at each point along the car a rounded outline [z, half width, bottom, top, corner, how much narrower the top is] */
const shell = st => skin(st.map(([z, w, y0, y1, r, t]) => {
  const n = 6, pts = [], corner = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  corner(w - r, y1 - r, 0); corner(r - w, y1 - r, Math.PI / 2); corner(r - w, y0 + r, Math.PI); corner(w - r, y0 + r, Math.PI * 1.5); for (const p of pts) { const k = (p[1] - y0) / Math.max(0.01, y1 - y0); p[0] *= 1 - t * k * k; } return { z, pts };
}).reverse(), true, true);
/* more rings between the given ones, so that the light runs smoothly over the body */
const smooth = (rows, sub = 4) => { const R = [], g = (i, j) => rows[Math.min(rows.length - 1, Math.max(0, i))][j]; for (let i = 0; i < rows.length - 1; i++) for (let q = 0; q < sub; q++) { const t = q / sub, t2 = t * t, t3 = t2 * t; R.push(rows[0].map((_, j) => { const a = g(i - 1, j), b = g(i, j), c = g(i + 1, j), d = g(i + 2, j); return j ? 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3) : b + (c - b) * t; })); } R.push(rows[rows.length - 1]); return R; };
export const RAD = 0.35, AXLE = [1.42, -1.36], TRACK = 0.85, ARCH = 0.425;
/* real wheel arches: the round opening is cut out of the painted body, with a dark well behind it */
const arches = m => { m.onBeforeCompile = h => { h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBody;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBody = position;'); h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBody;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif (abs(vBody.x) > 0.6 && (length(vBody.yz - vec2(${RAD.toFixed(3)}, ${AXLE[0].toFixed(3)})) < ${ARCH.toFixed(3)} || length(vBody.yz - vec2(${RAD.toFixed(3)}, ${AXLE[1].toFixed(3)})) < ${ARCH.toFixed(3)})) discard;`); }; return m; };
function wells(b) { for (const z of AXLE) for (const s of [1, -1]) { b.add('well', new T.CylinderGeometry(ARCH + 0.004, ARCH + 0.004, 0.22, 28, 1, true), mat4(s * 0.71, RAD, z, 0, 0, Math.PI / 2), '#08090b'); b.add('well', new T.CircleGeometry(ARCH + 0.004, 28), mat4(s * 0.61, RAD, z, s * Math.PI / 2), '#08090b'); } }

function coupe(b) {
  const B = (k, w, h, d, x, y, z, c, ry = 0, rx = 0, rz = 0) => b.add(k, boxGeo(w, h, d), mat4(x, y, z, ry, rx, rz), c);
  b.add('paint', shell(smooth([[2.3, 0.66, 0.34, 0.5, 0.07, 0], [2.22, 0.8, 0.24, 0.58, 0.12, 0.02], [2.0, 0.915, 0.19, 0.69, 0.14, 0.06], [1.45, 0.97, 0.17, 0.835, 0.15, 0.1], [0.8, 0.945, 0.17, 0.845, 0.13, 0.14], [0, 0.93, 0.17, 0.85, 0.12, 0.11], [-0.7, 0.945, 0.17, 0.88, 0.13, 0.12], [-1.35, 0.985, 0.18, 0.93, 0.15, 0.17], [-1.9, 0.955, 0.24, 0.925, 0.13, 0.16], [-2.18, 0.89, 0.34, 0.9, 0.1, 0.1], [-2.27, 0.82, 0.42, 0.85, 0.08, 0.04]])));
  b.add('glass', shell(smooth([[1.02, 0.6, 0.78, 0.83, 0.02, 0], [0.55, 0.71, 0.78, 1.07, 0.05, 0.14], [0.16, 0.745, 0.78, 1.22, 0.07, 0.2], [-0.45, 0.745, 0.78, 1.265, 0.08, 0.21], [-1.05, 0.715, 0.78, 1.17, 0.07, 0.2], [-1.6, 0.65, 0.78, 0.985, 0.05, 0.12], [-1.86, 0.58, 0.78, 0.92, 0.03, 0]])));
  b.add('paint', shell(smooth([[0.2, 0.5, 1.19, 1.222, 0.014, 0], [0, 0.565, 1.2, 1.262, 0.026, 0.04], [-0.45, 0.585, 1.22, 1.288, 0.03, 0.04], [-0.95, 0.55, 1.15, 1.215, 0.026, 0.04], [-1.12, 0.51, 1.11, 1.16, 0.016, 0]], 2)));
  for (const s of [1, -1]) {
    B('paint', 0.045, 0.045, 0.98, s * 0.645, 1.03, 0.62, '#fff', s * 0.1, 0.52, 0); B('dark', 0.035, 0.36, 0.07, s * 0.7, 1.0, -0.42, '#0b0c0f', 0, 0, s * 0.27); B('paint', 0.05, 0.05, 0.86, s * 0.605, 1.055, -1.42, '#fff', -s * 0.09, -0.4, 0);
    b.add('paint', rounded(0.2, 0.13, 0.1, 0.045), mat4(s * 0.99, 0.94, 0.62)); B('dark', 0.14, 0.025, 0.05, s * 0.87, 0.89, 0.62, '#111');
    b.add('lamp', rounded(0.36, 0.075, 0.05, 0.03), mat4(s * 0.6, 0.56, 2.155, s * 0.32, -0.25)); b.add('dark', rounded(0.44, 0.13, 0.05, 0.05), mat4(s * 0.6, 0.55, 2.13, s * 0.32, -0.25), '#101216'); B('lamp', 0.12, 0.018, 0.03, s * 0.74, 0.44, 2.13, '#fff', s * 0.5);
    b.add('dark', rounded(0.36, 0.18, 0.05, 0.05), mat4(s * 0.6, 0.31, 2.17, s * 0.25), '#0b0c0f'); b.add('alloy', cyl(0.058, 0.058, 0.12, 14), mat4(s * 0.44, 0.29, -2.27, 0, Math.PI / 2)); b.add('dark', cyl(0.045, 0.045, 0.125, 12), mat4(s * 0.44, 0.29, -2.275, 0, Math.PI / 2), '#050506');
    B('dark', 0.06, 0.1, 2.0, s * 0.94, 0.17, 0.02, '#0e0f12'); B('dark', 0.05, 0.13, 0.34, s * 0.905, 0.56, -0.8, '#0b0c0f'); B('dark', 0.006, 0.5, 0.012, s * 0.936, 0.56, 0.72, '#050506'); B('dark', 0.006, 0.46, 0.012, s * 0.94, 0.58, -0.56, '#050506'); B('alloy', 0.012, 0.022, 0.16, s * 0.945, 0.7, -0.4);
    B('dark', 0.035, 0.17, 0.12, s * 0.62, 1.0, -2.06, '#101114'); B('dark', 0.03, 0.12, 0.3, s * 0.87, 1.09, -2.12, '#101114');
  }
  B('tail', 1.5, 0.04, 0.03, 0, 0.73, -2.265); for (const s of [1, -1]) b.add('tail', rounded(0.34, 0.085, 0.04, 0.03), mat4(s * 0.62, 0.73, -2.252, -s * 0.2));
  b.add('dark', rounded(1.56, 0.2, 0.18, 0.06), mat4(0, 0.29, -2.17), '#0d0e11'); for (let i = -2; i <= 2; i++) B('dark', 0.022, 0.14, 0.24, i * 0.17, 0.24, -2.2, '#1a1b20'); B('dark', 1.6, 0.03, 0.34, 0, 0.2, 2.14, '#0d0e11'); b.add('dark', rounded(0.78, 0.16, 0.05, 0.05), mat4(0, 0.34, 2.25), '#0b0c0f');
  b.add('paint', rounded(1.78, 0.045, 0.3, 0.02), mat4(0, 1.1, -2.12, 0, 0.1)); B('dark', 0.5, 0.012, 0.32, 0.26, 0.845, 1.2, '#14161a', 0, 0.12); B('dark', 0.5, 0.012, 0.32, -0.26, 0.845, 1.2, '#14161a', 0, 0.12); B('plate', 0.5, 0.115, 0.012, 0, 0.52, -2.29);
}
function hatch(b) {
  const B = (k, w, h, d, x, y, z, c, ry = 0, rx = 0, rz = 0) => b.add(k, boxGeo(w, h, d), mat4(x, y, z, ry, rx, rz), c);
  b.add('paint', shell(smooth([[2.2, 0.7, 0.36, 0.62, 0.08, 0], [2.12, 0.84, 0.24, 0.72, 0.13, 0.02], [1.9, 0.92, 0.2, 0.8, 0.14, 0.05], [1.42, 0.955, 0.19, 0.89, 0.14, 0.09], [0.85, 0.94, 0.19, 0.96, 0.12, 0.09], [0, 0.93, 0.19, 0.97, 0.11, 0.07], [-0.8, 0.94, 0.19, 0.99, 0.12, 0.08], [-1.36, 0.965, 0.2, 1.01, 0.13, 0.09], [-1.85, 0.93, 0.26, 1.0, 0.12, 0.07], [-2.03, 0.86, 0.36, 0.95, 0.1, 0.04]])));
  b.add('glass', shell(smooth([[1.12, 0.62, 0.9, 0.96, 0.02, 0], [0.7, 0.74, 0.9, 1.22, 0.05, 0.1], [0.32, 0.77, 0.9, 1.4, 0.07, 0.15], [-0.4, 0.775, 0.9, 1.46, 0.08, 0.16], [-1.25, 0.76, 0.9, 1.42, 0.08, 0.16], [-1.72, 0.71, 0.9, 1.24, 0.06, 0.12], [-1.93, 0.66, 0.9, 1.0, 0.03, 0]])));
  b.add('paint', shell(smooth([[0.36, 0.55, 1.38, 1.41, 0.013, 0], [0.1, 0.625, 1.39, 1.46, 0.03, 0.04], [-0.5, 0.64, 1.41, 1.487, 0.034, 0.04], [-1.3, 0.62, 1.37, 1.44, 0.03, 0.04], [-1.78, 0.6, 1.31, 1.37, 0.02, 0]], 2)));
  for (const s of [1, -1]) {
    B('paint', 0.05, 0.05, 0.93, s * 0.68, 1.18, 0.74, '#fff', s * 0.1, 0.52, 0); B('dark', 0.035, 0.44, 0.09, s * 0.735, 1.16, -0.35, '#0b0c0f', 0, 0, s * 0.24); B('paint', 0.05, 0.5, 0.2, s * 0.7, 1.16, -1.58, '#fff', 0, 0.42, s * 0.24);
    b.add('paint', rounded(0.2, 0.15, 0.11, 0.05), mat4(s * 0.99, 1.06, 0.72)); B('dark', 0.14, 0.025, 0.05, s * 0.87, 1.0, 0.72, '#111');
    b.add('dark', rounded(0.42, 0.2, 0.05, 0.06), mat4(s * 0.62, 0.66, 2.06, s * 0.34, -0.12), '#101216'); b.add('lamp', rounded(0.32, 0.11, 0.05, 0.04), mat4(s * 0.62, 0.67, 2.082, s * 0.34, -0.12)); b.add('dark', rounded(0.32, 0.16, 0.05, 0.05), mat4(s * 0.62, 0.36, 2.09, s * 0.25), '#0b0c0f'); B('lamp', 0.1, 0.05, 0.02, s * 0.62, 0.36, 2.125, '#fff', s * 0.25);
    b.add('tail', rounded(0.2, 0.26, 0.05, 0.05), mat4(s * 0.72, 0.8, -1.985, -s * 0.24)); b.add('alloy', cyl(0.05, 0.05, 0.1, 14), mat4(s * 0.55, 0.3, -2.03, 0, Math.PI / 2)); B('dark', 0.06, 0.11, 1.95, s * 0.935, 0.2, 0.03, '#0e0f12'); for (const z of [0.78, -0.38, -1.0]) B('dark', 0.006, 0.6, 0.012, s * 0.935, 0.62, z, '#050506'); for (const z of [0, -0.76]) B('alloy', 0.014, 0.026, 0.17, s * 0.94, 0.84, z);
  }
  b.add('dark', rounded(0.92, 0.17, 0.05, 0.05), mat4(0, 0.6, 2.15), '#0b0c0f'); for (let i = 0; i < 3; i++) B('alloy', 0.86, 0.012, 0.02, 0, 0.555 + i * 0.045, 2.18); b.add('dark', rounded(1.6, 0.22, 0.16, 0.07), mat4(0, 0.31, -1.94), '#0d0e11'); B('dark', 1.55, 0.04, 0.2, 0, 0.21, 2.06, '#0d0e11'); b.add('paint', rounded(1.2, 0.05, 0.28, 0.02), mat4(0, 1.4, -1.86, 0, 0.16)); B('plate', 0.5, 0.115, 0.012, 0, 0.6, -2.045); B('tail', 1.2, 0.022, 0.02, 0, 0.9, -2.02);
}
function wheel(b) {   // axle along x, outside = +x
  const M = mat4(0, 0, 0, 0, 0, -Math.PI / 2), R = RAD; b.add('rubber', lathe([[0.245, -0.12], [R - 0.03, -0.125], [R - 0.004, -0.1], [R, -0.05], [R, 0.05], [R - 0.004, 0.1], [R - 0.03, 0.125], [0.245, 0.12]], 30), M, '#17181a');
  b.add('alloy', lathe([[0.0, 0.085], [0.05, 0.09], [0.06, 0.05]], 14), M, '#d8dade'); b.add('alloy', lathe([[0.215, 0.0], [0.235, 0.1], [0.258, 0.118], [0.262, 0.1], [0.24, -0.1]], 30), M, '#d8dade'); b.add('dark', lathe([[0, -0.03], [0.235, -0.03]], 20), M, '#121316'); b.add('dark', lathe([[0, 0.004], [0.165, 0.006], [0.17, -0.02]], 22), M, '#5b5e64'); b.add('dark', boxGeo(0.06, 0.09, 0.16), mat4(0.02, 0.0, 0.15), '#c22f22');
  for (let i = 0; i < 5; i++) for (const o of [-0.13, 0.13]) { const a = i / 5 * 6.2832 + o; b.add('alloy', boxGeo(0.03, 0.19, 0.026), mat4(0.075, Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0, a), '#c9ccd2'); }
}
export function fleet(n, env, fine) {
  const S = T.MeshStandardMaterial, sign = tex(signs()); sign.repeat.set(1, 0.125); sign.offset.y = 0.875;
  const paint = fine ? new T.MeshPhysicalMaterial({ color: '#fff', metalness: 0.35, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.25 }) : new S({ color: '#fff', metalness: 0.4, roughness: 0.28, envMapIntensity: 1.3 });
  arches(paint);
  const mats = { paint, well: new S({ vertexColors: true, roughness: 1, side: T.DoubleSide }), glass: new S({ color: '#0b1016', metalness: 0.9, roughness: 0.06, envMapIntensity: 1.5 }), dark: new S({ vertexColors: true, roughness: 0.6 }), rubber: new S({ vertexColors: true, roughness: 0.92 }), alloy: new S({ color: '#cfd2d7', metalness: 1, roughness: 0.26, envMapIntensity: 1.4 }), lamp: new S({ color: '#fff', emissive: '#fff3d8', emissiveIntensity: 2.4 }), tail: new S({ color: '#7a0d08', emissive: '#ff2616', emissiveIntensity: 2.2 }), plate: new S({ map: sign, roughness: 0.5 }) };
  const group = new T.Group(), kinds = [coupe, hatch].map(f => { const b = new Batch(); f(b); wells(b); return b.build(mats).children.map(m => inst(m, n)); }), wb = new Batch(); wheel(wb); const wheels = wb.build(mats).children.map(m => inst(m, n * 4));
  function inst(m, k) { const i = new T.InstancedMesh(m.geometry, m.material, k); i.name = m.name; i.frustumCulled = false; i.castShadow = m.name === 'paint' || m.name === 'glass' || m.name === 'rubber'; i.receiveShadow = false; i.count = k; i.instanceMatrix.setUsage(T.DynamicDrawUsage); if (m.name === 'paint') for (let q = 0; q < k; q++) i.setColorAt(q, new T.Color('#fff')); group.add(i); return i; }
  const shade = new T.InstancedMesh(new T.PlaneGeometry(2.5, 5.3).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tex(blob(), { clamp: true }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), n); shade.frustumCulled = false; shade.renderOrder = 2; group.add(shade);
  const fire = new T.InstancedMesh(new T.ConeGeometry(0.075, 0.95, 10, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -0.45), new T.MeshBasicMaterial({ color: '#7fc4ff', transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false }), n * 2); fire.frustumCulled = false; group.add(fire);
  const zero = new T.Matrix4().makeScale(0, 0, 0), a = new T.Matrix4(), q = new T.Matrix4(), col = new T.Color();
  return {
    group, mats,
    /* place car i: m = its frame on the road; roll and pitch of the body; steer; spin of the wheels; boost 0…1 */
    set(i, m, kind, color, roll, pitch, steer, spin, boost) {
      a.copy(m).multiply(q.makeRotationFromEuler(new T.Euler(pitch, 0, roll))); kinds.forEach((L, k) => L.forEach(x => { x.setMatrixAt(i, k === kind ? a : zero); if (x.name === 'paint') x.setColorAt(i, col.set(color)); }));
      const w = q; for (let k = 0; k < 4; k++) { const left = k % 2 ? -1 : 1, front = k < 2; w.compose(new T.Vector3(left * TRACK, RAD, AXLE[front ? 0 : 1]), new T.Quaternion().setFromEuler(new T.Euler(0, (front ? steer : 0) + (left < 0 ? Math.PI : 0), 0, 'YXZ')).multiply(new T.Quaternion().setFromEuler(new T.Euler(left * spin, 0, 0))), new T.Vector3(1, 1, 1)); const f = new T.Matrix4().multiplyMatrices(m, w); wheels.forEach(x => x.setMatrixAt(i * 4 + k, f)); }
      shade.setMatrixAt(i, a.copy(m).multiply(q.makeTranslation(0, 0.03, 0)));
      for (const s of [0, 1]) fire.setMatrixAt(i * 2 + s, boost > 0.02 ? a.copy(m).multiply(q.makeTranslation((s ? -1 : 1) * (kind ? 0.55 : 0.44), 0.29, kind ? -2.05 : -2.3)).multiply(q.makeScale(0.6 + boost * 0.6, 0.6 + boost * 0.6, boost * (0.8 + Math.random() * 0.5))) : zero);
    },
    hide(i) { kinds.forEach(L => L.forEach(x => x.setMatrixAt(i, zero))); for (let k = 0; k < 4; k++) wheels.forEach(x => x.setMatrixAt(i * 4 + k, zero)); shade.setMatrixAt(i, zero); fire.setMatrixAt(i * 2, zero); fire.setMatrixAt(i * 2 + 1, zero); },
    flush() { group.children.forEach(x => { x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true; }); }
  };
}
