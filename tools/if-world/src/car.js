/* IF World · the IF Pathfinder, an original small off-roader, plus the simpler bodies used for parked cars. */
import * as T from 'three';
import { Batch, mat4, boxGeo, cyl, lathe, skin, rounded, ball } from './kit.js';
import { board } from './textures.js';

/* Body skin: at each point along the car, a closed outline [half width, y]. Built once per kind. */
function shell(st) {
  return skin(st.map(s => {
    const [z, w, y0, y1, r, t] = s, n = 6, pts = [];   // t = how much narrower the top is
    const corner = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
    corner(w - r, y1 - r, 0); corner(-(w - r), y1 - r, Math.PI / 2); corner(-(w - r), y0 + r, Math.PI); corner(w - r, y0 + r, Math.PI * 1.5);
    for (const p of pts) { const k = (p[1] - y0) / Math.max(0.01, y1 - y0); p[0] *= 1 - t * k * k; }
    return { z, pts };
  }).reverse(), true, true);
}
const arc = (r, w, d, a0 = -0.02, a1 = Math.PI + 0.02) => { const s = new T.Shape(); s.absarc(0, 0, r + w, a0, a1, false); s.absarc(0, 0, r, a1, a0, true); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 16 }); g.rotateY(Math.PI / 2); return g; };

export function wheelBatch(b, m) {   // axle along x, outside = +x
  const M = g => mat4(0, 0, 0, 0, 0, -Math.PI / 2).premultiply(m);
  b.add('rubber', lathe([[0.25, -0.13], [0.37, -0.135], [0.415, -0.11], [0.43, -0.06], [0.43, 0.06], [0.415, 0.11], [0.37, 0.135], [0.25, 0.13]], 28), M(), '#ffffff');
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; for (const s of [-1, 1]) b.add('rubber', boxGeo(0.09, 0.028, 0.055), mat4(s * 0.075, Math.cos(a + s * 0.07) * 0.432, Math.sin(a + s * 0.07) * 0.432, 0, a + s * 0.07).premultiply(m), '#cfcfcf'); }
  b.add('alloy', lathe([[0.0, 0.06], [0.07, 0.075], [0.08, 0.05], [0.1, 0.03]], 16), M()); b.add('alloy', lathe([[0.2, 0.0], [0.245, 0.1], [0.262, 0.125], [0.268, 0.125], [0.262, 0.09], [0.24, -0.1]], 28), M()); b.add('dark', lathe([[0.0, -0.05], [0.24, -0.05]], 20), M(), '#15171a');
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.add('alloy', boxGeo(0.045, 0.2, 0.062), mat4(0.05, Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0, a).premultiply(m)); }
  b.add('dark', cyl(0.15, 0.15, 0.03, 18), M().multiply(mat4(0, -0.02, 0)), '#6d6f73');
}
/* everything that does not move on the car; origin = middle of the car, ground at y = -0.47 (ride height) */
export function bodyBatch(b, m, paint, o = {}) {
  const A = (k, g, mm, c) => b.add(k, g, (mm || mat4()).premultiply(m), c), B = (k, w, h, d, x, y, z, c, ry = 0, rx = 0, rz = 0) => A(k, boxGeo(w, h, d), mat4(x, y, z, ry, rx, rz), c);
  // main body: nose, bonnet, waist, tail
  A('paint', shell([[2.06, 0.74, 0.08, 0.52, 0.09, 0], [2.0, 0.83, -0.02, 0.64, 0.12, 0.01], [1.86, 0.88, -0.06, 0.72, 0.13, 0.03], [1.3, 0.91, -0.08, 0.8, 0.12, 0.05], [0.86, 0.92, -0.08, 0.85, 0.11, 0.05], [0.3, 0.93, -0.08, 0.86, 0.1, 0.045], [-0.9, 0.93, -0.08, 0.87, 0.1, 0.045], [-1.5, 0.92, -0.07, 0.87, 0.11, 0.05], [-1.9, 0.89, -0.02, 0.85, 0.12, 0.05], [-2.03, 0.8, 0.08, 0.76, 0.12, 0.04]]), null, paint);
  // cabin glass and roof
  A('glass', shell([[0.98, 0.76, 0.76, 0.84, 0.03, 0], [0.62, 0.78, 0.76, 1.16, 0.05, 0.08], [0.3, 0.79, 0.76, 1.42, 0.07, 0.12], [-0.4, 0.8, 0.76, 1.455, 0.08, 0.13], [-1.3, 0.8, 0.76, 1.44, 0.08, 0.13], [-1.78, 0.78, 0.76, 1.36, 0.08, 0.12], [-1.92, 0.74, 0.76, 0.86, 0.04, 0]]), null, '#ffffff');
  A('paint', shell([[0.36, 0.67, 1.4, 1.44, 0.018, 0.02], [0.2, 0.71, 1.4, 1.485, 0.035, 0.03], [-0.6, 0.72, 1.4, 1.505, 0.04, 0.03], [-1.5, 0.71, 1.4, 1.485, 0.035, 0.03], [-1.84, 0.68, 1.36, 1.43, 0.025, 0.02]]), null, o.roof || paint);
  for (const s of [1, -1]) {
    // pillars, sills, arches, doors, mirrors
    B('paint', 0.05, 0.78, 0.075, s * 0.735, 1.11, 0.655, paint, 0, -0.83, s * 0.17); B('paint', 0.045, 0.64, 0.1, s * 0.755, 1.12, -0.38, paint, 0, 0, s * 0.14); B('paint', 0.05, 0.62, 0.2, s * 0.745, 1.11, -1.55, paint, 0, 0.2, s * 0.14);
    B('trim', 0.14, 0.15, 1.5, s * 0.87, -0.03, 0.01); B('trim', 0.022, 0.05, 2.2, s * 0.935, 0.44, 0);
    for (const z of [1.3, -1.28]) { A('trim', arc(0.5, 0.075, 0.13), mat4(s > 0 ? 0.83 : -0.96, 0.0, z)); A('dark', cyl(0.5, 0.5, o.open ? 0.3 : 0.36, 20), mat4(s * (o.open ? 0.4 : 0.76), 0.0, z, 0, 0, Math.PI / 2), '#0b0c0e'); if (o.open) A('cloth', cyl(0.505, 0.505, 0.4, 24, true), mat4(s * 0.74, 0, z, 0, 0, Math.PI / 2), '#08090a'); }
    for (const z of [0.84, -0.38, -1.02]) B('dark', 0.012, 0.66, 0.012, s * 0.928, 0.46, z, '#0a0b0d');
    for (const z of [0.0, -0.72]) B('alloy', 0.03, 0.035, 0.17, s * 0.942, 0.63, z);
    A('paint', rounded(0.2, 0.17, 0.11, 0.05), mat4(s * 1.02, 0.92, 0.66), paint); B('dark', 0.12, 0.03, 0.05, s * 0.9, 0.87, 0.66, '#111'); B('mirror', 0.16, 0.12, 0.01, s * 1.02, 0.92, 0.6);
    // lights
    A('lamp', cyl(0.115, 0.115, 0.05, 20), mat4(s * 0.6, 0.47, 2.045, 0, Math.PI / 2), '#ffffff'); A('alloy', new T.TorusGeometry(0.125, 0.018, 8, 24), mat4(s * 0.6, 0.47, 2.065)); B('amber', 0.13, 0.045, 0.03, s * 0.6, 0.27, 2.05);
    B('tail', 0.1, 0.27, 0.04, s * 0.73, 0.55, -2.03); B('amber', 0.1, 0.07, 0.042, s * 0.73, 0.36, -2.03);
  }
  // front: grille, bumper, plate; bonnet lines; wipers
  A('trim', rounded(0.8, 0.3, 0.06, 0.05), mat4(0, 0.46, 2.04)); for (let i = 0; i < 6; i++) B('alloy', 0.035, 0.21, 0.03, -0.3 + i * 0.12, 0.46, 2.075);
  A('trim', rounded(1.72, 0.22, 0.26, 0.07), mat4(0, 0.02, 2.02)); A('trim', rounded(1.72, 0.22, 0.24, 0.07), mat4(0, 0.03, -2.03)); B('alloy', 0.9, 0.05, 0.05, 0, -0.08, 2.13); B('plate', 0.46, 0.11, 0.012, 0, 0.05, 2.165); B('plate', 0.46, 0.11, 0.012, 0, 0.06, -2.165, '#ffffff', Math.PI);
  for (const s of [1, -1]) { B('dark', 0.012, 0.012, 0.92, s * 0.52, 0.79, 1.35, '#0a0b0d', 0, 0.07); B('dark', 0.44, 0.014, 0.014, s * 0.3, 0.9, 0.92, '#0c0c0c', 0, 0, s * 0.1); }
  B('dark', 1.0, 0.012, 0.012, 0, 0.752, 1.84, '#0a0b0d'); B('trim', 0.5, 0.03, 0.2, 0, 0.83, 1.18);
  // interior hint
  B('dark', 0.44, 0.5, 0.12, 0.36, 0.92, -0.28, '#23262b'); B('dark', 0.44, 0.5, 0.12, -0.36, 0.92, -0.28, '#23262b'); B('dark', 1.3, 0.14, 0.24, 0, 0.84, 0.62, '#17191c');
  if (o.rack !== false) {   // roof rack with light bar
    for (const s of [1, -1]) { A('trim', cyl(0.02, 0.02, 1.85, 8), mat4(s * 0.6, 1.585, -0.65, 0, Math.PI / 2)); for (const z of [0.15, -0.65, -1.45]) B('trim', 0.03, 0.09, 0.03, s * 0.6, 1.54, z); }
    for (let i = 0; i < 7; i++) A('trim', cyl(0.013, 0.013, 1.2, 6), mat4(0, 1.58, 0.2 - i * 0.28, 0, 0, Math.PI / 2)); A('trim', rounded(1.0, 0.1, 0.09, 0.03), mat4(0, 1.62, 0.32)); for (let i = 0; i < 6; i++) B('lamp', 0.12, 0.06, 0.02, -0.38 + i * 0.152, 1.62, 0.37);
  }
  if (o.spare !== false) wheelBatch({ add: (k, g, mm, c) => b.add(k, g, mm, c) }, mat4(0, 0.62, -2.13, Math.PI / 2, 0, 0, 0.86).premultiply(m));
}
export function playerCar(M, paint) {
  const g = new T.Group(), b = new Batch(), mats = { ...M, paint: M.carpaint }; bodyBatch(b, mat4(), '#ffffff', { open: true }); const body = b.build(mats); g.add(body);
  const wheels = [0, 1, 2, 3].map(i => { const w = new Batch(); wheelBatch(w, mat4(0, 0, 0, i % 2 ? Math.PI : 0)); const h = w.build(mats); g.add(h); return h; });
  // the battery case that travels on the rack in Drone Rescue
  const c = new Batch(); c.add('trim', rounded(0.8, 0.34, 0.56, 0.05), mat4(0, 1.79, -1.2), '#ffffff'); c.box('alloy', 0.84, 0.03, 0.05, mat4(0, 1.79, -1.2)); const box = c.build({ ...mats, trim: M.casing }); const led = new T.Mesh(ball(0.085, 14, 10), new T.MeshBasicMaterial({ color: '#ff2a1a', toneMapped: false })); led.position.set(0, 1.86, -1.5); const halo = new T.Sprite(new T.SpriteMaterial({ map: M.soft, color: '#ff2a1a', transparent: true, blending: T.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(1); halo.position.copy(led.position).z -= 0.1; box.add(led, halo); box.visible = false; g.add(box);
  M.carpaint.onBeforeCompile = s => {   // real wheel openings: the painted skin is cut away around each wheel
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(abs(vO.x)>.5&&min(length(vO.yz-vec2(0.,1.3)),length(vO.yz-vec2(0.,-1.28)))<.5)discard;');
  };
  M.carpaint.color.set(paint);
  return { group: g, body, wheels, box, light(c) { led.material.color.set(c); halo.material.color.set(c); } };
}
export function plateTexture() { return board(['IF 318 KZ'], { w: 256, h: 64, bg: '#f4f4f0', ink: '#14202f', align: 'center', edge: '#14202f', size: 40 }); }
