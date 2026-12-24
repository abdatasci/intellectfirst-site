/* The Secret Guest, drawn with the IF World kit: a big round table with a small model of every place, and the players standing around it. */
import * as T from 'three';
import { Stage, FACES, PI } from '../../if-class/stage.js'; import { MODEL } from '../../if-class/places.js'; import { cyl, ball } from '../../if-world/src/kit.js';
import { PLACES, FACE, COLORS } from './data.js';
const P = o => ({ toon: 1, legs: '#33456b', ...o });
export const LOOK = { ...FACES, emma: P({ skin: '#efcfb4', hair: '#c4572a', hairStyle: 'long' }), omar: P({ skin: '#b98258', hair: '#17100c' }), zara: P({ skin: '#a9714a', hair: '#17100c', hairStyle: 'bun' }), lucas: P({ skin: '#efc9a8', hair: '#d9b45a' }) }; FACE.forEach((k, i) => { LOOK[k] = { ...LOOK[k], top: COLORS[i] }; });
const SLOT = n => n === 8 ? [[-7.8, -7.4], [0, -8.4], [7.8, -7.4], [-9.2, .4], [0, .2], [9.2, .4], [-4.6, 8], [4.6, 8]] : [[-7.8, -8.4], [0, -9.6], [7.8, -8.4], [-11, -.4], [-3.75, -1.2], [3.75, -1.2], [11, -.4], [-7.8, 7.2], [0, 7], [7.8, 7.2]];
export class View extends Stage {
  constructor(c, q) { super(c, q, { sky: ['#27365e', '#141a38'], ground: '#8a6a5a', fog: [80, 190], sun: [-22, 46, 26], area: 32, fov: 28, spark: .5 }); this.home = { x: 0, y: 1, z: 0, d: 62, yaw: 0, pitch: .78 }; Object.assign(this.look, this.home); Object.assign(this.goal, this.home); this.speed = 3.2; }
  build(n = 5) {
    this.setup(); const s = this.scene, wood = (g, c, y) => { const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: .6 })); m.position.y = y; m.receiveShadow = true; s.add(m); };
    const f = new T.Mesh(new T.CircleGeometry(90, 48).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#7a5a8a', roughness: .95 })); f.position.y = -8; f.receiveShadow = true; s.add(f); const rug = new T.Mesh(new T.RingGeometry(20, 31, 64).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#d9a03a', roughness: 1 })); rug.position.y = -7.95; rug.receiveShadow = true; s.add(rug); wood(cyl(16.6, 16.2, 1.2, 72), '#8a5230', -.95); wood(cyl(16.1, 16.1, .5, 72), '#2f6a5e', -.55); this.add(a => { a(new T.TorusGeometry(16.4, .32, 8, 80), '#a86a3c', 0, -.35, 0, 0, PI / 2); a(cyl(3, 5, 7, 16), '#6a3c22', 0, -4.8, 0); for (let i = 0; i < 64; i++) { const q = i / 64 * PI * 2; if (Math.cos(q) < .5) a(cyl(3.4, 3.7, 44, 9), i % 2 ? '#3a4a7a' : '#445689', Math.sin(q) * 58, 13, Math.cos(q) * 58); } for (let i = 0; i < 18; i++) { const q = i / 18 * PI * 2; a(ball(1.1, 10, 8), '#ffe0a0', Math.sin(q + .17) * 50, 13, Math.cos(q + .17) * 50, 0, 0, 0, 1, 1, 1, 'lant'); a(cyl(.06, .06, 14, 4), '#22242c', Math.sin(q + .17) * 50, 21, Math.cos(q + .17) * 50); } });
    this.mini = {}; for (const k in PLACES) { const g = this.mini[k] = this.make(a => { a(cyl(3.3, 3.45, .34, 44), '#e0b272', 0, -.15, 0); a(cyl(3.12, 3.12, .1, 44), '#c08a4c', 0, 0, 0); MODEL[k](a); }); g.visible = false; s.add(g); }
    FACE.forEach(k => this.person(k, LOOK[k], 7)); this.ring = this.add(a => a(new T.TorusGeometry(3.5, .1, 8, 60), '#ffc531', 0, 0, 0, 0, PI / 2, 0, 1, 1, 1, 'lant')); this.ring.visible = false; this.lay(Object.keys(PLACES).slice(0, 8)); this.crew(FACE.slice(0, n).map((_, i) => i));
  }
  lay(T0) { const L = SLOT(T0.length); this.at = {}; for (const k in this.mini) this.mini[k].visible = false; T0.forEach((k, i) => { const m = this.mini[k]; m.visible = true; this.at[k] = L[i]; m.position.set(L[i][0], .02, L[i][1]); m.rotation.y = -L[i][0] * .022; }); }
  /* the players stand in an arc behind the table, so nobody hides the models */
  crew(F) { this.F = F; for (const k of FACE) this.people[k].g.visible = false; const n = F.length, span = Math.min(3.9, .52 * n + .6); this.pos = F.map((f, i) => { const q = PI + (n > 1 ? (i / (n - 1) - .5) * span : 0), r = 19.4, x = -Math.sin(q) * r, z = Math.cos(q) * r, c = this.people[FACE[f]]; c.g.visible = true; c.g.position.set(x, -7.9, z); c.g.rotation.y = Math.atan2(-x, -z); c.o = {}; return [x, z]; }); this.show(1); }
  show(on) { this.F.forEach(f => { this.people[FACE[f]].g.visible = !!on; }); }
  talk(a, b) { this.F.forEach((f, i) => { this.people[FACE[f]].o = i === a ? { talk: 1 } : i === b ? { hold: 0, look: 0 } : {}; }); }
  all(o = {}) { this.show(1); this.role(); this.ring.visible = false; this.to({ ...this.home, ...o }); }
  /* closer to two of the players */
  pair(i, j) { const a = this.pos[i], b = this.pos[j ?? i]; this.talk(i, j); this.ring.visible = false; if (this.wh[0] < this.wh[1]) return this.to({ x: b[0] * .86, y: 2.2, z: b[1] * .8, d: 30, yaw: 0, pitch: .4 }); this.to({ x: (a[0] + b[0]) / 2 * .62, y: 1.4, z: (a[1] + b[1]) / 2 * .62, d: 40 + Math.hypot(a[0] - b[0], a[1] - b[1]) * .35, yaw: 0, pitch: .42 }); }
  /* down to one model; a player in the clothes of their job stands in it */
  visit(k, o = {}) { const [x, z] = this.at[k]; this.show(0); this.to({ x, y: 1.1, z, d: 15.5, yaw: .12, pitch: .46, ...o }); }
  role(face, k, dress) { if (this.act) { this.scene.remove(this.act.g); this.act.g.traverse(m => m.geometry && m.geometry.dispose()); delete this.people.act; this.act = null; } if (face == null) return; const [x, z] = this.at[k], c = this.person('act', { ...LOOK[FACE[face]], ...dress }, .92); this.act = c; c.g.visible = true; c.g.position.set(x + 1.1, .08, z + 2.15); c.g.rotation.y = .1; c.o = { wave: 1 }; }
  mark(k) { this.ring.visible = !!k; if (k) this.ring.position.set(this.at[k][0], .1, this.at[k][1]); }
  models() { const o = {}, cam = new T.PerspectiveCamera(26, 1, .1, 60); cam.position.set(2.6, 8.4, 13.4); cam.lookAt(0, .85, 0); for (const k in PLACES) { const m = this.mini[k].clone(); m.visible = true; m.position.set(0, 0, 0); m.rotation.y = 0; o[k] = this.shoot(m, cam, 240, '#33456b'); } return o; }
  frame(dt) { this.ring.rotation.y = this.t * .4; this.step(dt); }
}
