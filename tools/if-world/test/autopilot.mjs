/* A small self-driving player for the tests: finds a route round the buildings (A*), then follows it with the same
   throttle, brake and steering a learner has. It only ever uses car.input, never teleports. */
import { SOLIDS, BARRIERS, RAMPS, PARK, BOUNDS } from '../src/world.js';
const G = 2, NX = Math.ceil((BOUNDS.x1 - BOUNDS.x0) / G), NZ = Math.ceil((BOUNDS.z1 - BOUNDS.z0) / G);
const wx = i => BOUNDS.x0 + (i + 0.5) * G, wz = j => BOUNDS.z0 + (j + 0.5) * G;
const cost = new Float32Array(NX * NZ).fill(1);
const near = (x, z, b, m) => Math.abs(x - b.x) < b.w / 2 + m && Math.abs(z - b.z) < b.d / 2 + m;
const blocks = [...SOLIDS.map(s => ({ x: s.x, z: s.z, w: s.w, d: s.d })), ...BARRIERS.map(([a, b, c, d]) => ({ x: (a + c) / 2, z: (b + d) / 2, w: Math.abs(c - a) + 0.6, d: Math.abs(d - b) + 0.6 }))];
for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
  const x = wx(i), z = wz(j), k = i * NZ + j;
  for (const b of blocks) { if (near(x, z, b, 1.7)) { cost[k] = Infinity; break; } if (near(x, z, b, 3.4)) cost[k] = Math.max(cost[k], 4); }
  if (x > PARK.x0 && x < PARK.x1 && z > PARK.z0 && z < PARK.z1) cost[k] = Math.max(cost[k], 9);
  for (const r of RAMPS) if (Math.hypot(x - r.x, z - r.z) < 7) cost[k] = Math.max(cost[k], 25);
  if (x < BOUNDS.x0 + 3 || x > BOUNDS.x1 - 3 || z < BOUNDS.z0 + 2 || z > BOUNDS.z1 - 2) cost[k] = Infinity;
}
const cell = (x, z) => [Math.min(NX - 1, Math.max(0, Math.floor((x - BOUNDS.x0) / G))), Math.min(NZ - 1, Math.max(0, Math.floor((z - BOUNDS.z0) / G)))];
export function route(from, to, avoid = []) {
  const [si, sj] = cell(from.x, from.z), [ti, tj] = cell(to.x, to.z), g = new Map(), prev = new Map(), open = [[0, si * NZ + sj]]; g.set(si * NZ + sj, 0);
  const goal = ti * NZ + tj;
  const bad = k => avoid.some(b => near(wx((k / NZ) | 0), wz(k % NZ), b, 0.5));
  while (open.length) {
    let b = 0; for (let q = 1; q < open.length; q++) if (open[q][0] < open[b][0]) b = q;
    const [, k] = open.splice(b, 1)[0]; if (k === goal) break;
    const i = (k / NZ) | 0, j = k % NZ;
    for (const [di, dj, c] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]]) {
      const a = i + di, e = j + dj; if (a < 0 || e < 0 || a >= NX || e >= NZ) continue; const n = a * NZ + e; if (cost[n] === Infinity && n !== goal) continue;
      const w = g.get(k) + c * cost[n] * (bad(n) ? 60 : 1); if (w < (g.get(n) ?? Infinity)) { g.set(n, w); prev.set(n, k); open.push([w + Math.hypot(a - ti, e - tj), n]); }
    }
  }
  if (!g.has(goal)) throw new Error('no route to ' + JSON.stringify(to));
  const path = [{ x: to.x, z: to.z }]; let k = prev.get(goal); while (k !== undefined) { path.unshift({ x: wx((k / NZ) | 0), z: wz(k % NZ) }); k = prev.get(k); }
  return path;
}
export class Pilot {
  constructor(drive) { this.d = drive; this.stuck = 0; this.rev = 0; }
  go(to, stop, avoid) { this.path = route(this.d.state(), to, avoid); this.stop = stop; this.p = 0; }
  tick() {
    const s = this.d.state(), I = this.d.input, P = this.path;
    while (this.p < P.length - 1 && Math.hypot(P[this.p].x - s.x, P[this.p].z - s.z) < 4 + Math.abs(s.speed) * 0.25) this.p++;
    const t = P[this.p], end = P[P.length - 1], left = Math.hypot(end.x - s.x, end.z - s.z);
    let a = Math.atan2(t.x - s.x, t.z - s.z) - s.yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
    if (this.rev > 0) { this.rev--; I.throttle = 0; I.brake = 1; I.steer = a > 0 ? -1 : 1; return; }
    const want = this.stop ? Math.min(11, left * 0.8) : 11, v = Math.max(3.2, want * (1 - Math.min(0.75, Math.abs(a) * 0.9)));
    I.steer = Math.max(-1, Math.min(1, a * 2.2));
    if (this.stop && left < 2.6) { I.throttle = 0; I.brake = s.speed > 0.8 ? 1 : 0; return; }
    if (Math.abs(a) > 2 && Math.abs(s.speed) < 4) { this.rev = 50; return; }
    I.throttle = s.speed < v ? 0.6 : 0; I.brake = s.speed > v + 2 ? 0.6 : 0;
    this.stuck = Math.abs(s.speed) < 0.4 ? this.stuck + 1 : 0; if (this.stuck > 60) { this.stuck = 0; this.rev = 70; }
  }
}
