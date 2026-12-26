/* IF Heist · the city of Porto Lumen, in metres. x goes east, z goes south. Everything that draws, checks a wall or finds a way reads this one file. */
export const BOUNDS = { x0: -98, z0: -69, x1: 98, z1: 68 }, BODY = .45, REACH = 3.4, RUN = 4.3, CARRY = 3.8;
const B = (id, x0, z0, x1, z1, h, k, o) => ({ id, x0, z0, x1, z1, h, k, ...o });
/* boxes nobody can walk through. k says how it looks */
export const BOXES = [
  // the old town, west and north of the plaza
  B('w1', -97, 17, -54, 34, 13, 'house', { c: 'coral' }), B('w2', -97, 42, -54, 60, 10, 'house', { c: 'cream' }), B('n1', -46, -13, -11, 8, 14, 'house', { c: 'brick' }), B('n2', 11, -13, 46, 8, 14, 'house', { c: 'plaster' }),
  // the museum: outer walls with three doorways, two inner walls
  B('m1', -44, -69, -43, -53.5, 7, 'museum'), B('m2', -44, -46.5, -43, -31, 7, 'museum'), B('m3', 43, -69, 44, -53.5, 7, 'museum'), B('m4', 43, -46.5, 44, -31, 7, 'museum'), B('m5', -44, -31, -3.5, -30, 7, 'museum'), B('m6', 3.5, -31, 44, -30, 7, 'museum'),
  B('i1', -17, -69, -16, -57, 5, 'inner'), B('i2', -17, -50, -16, -30, 5, 'inner'), B('i3', 16, -69, 17, -57, 5, 'inner'), B('i4', 16, -50, 17, -30, 5, 'inner'), B('i5', -9, -43, 9, -42, 5, 'inner'),
  B('mg1', -98, -69.5, -44, -68.5, 3, 'wall'), B('mg2', 44, -69.5, 98, -68.5, 3, 'wall'),
  // closed lanes beside the museum: the side doors are reached through the garden or over the canal
  B('l1', -52, -31, -44, -30, 3.4, 'wall'), B('l2', 44, -31, 55, -30, 3.4, 'wall'),
  // the glasshouse garden
  B('g2', -91, 7, -52, 8, 2, 'hedge'), B('g3', -53, -46, -52, 8, 2, 'hedge'), B('g4', -53, -68, -52, -54, 2, 'hedge'), B('g5', -92, -7, -72, -5.8, 2, 'hedge'), B('g6', -76, -31, -53, -29.8, 2, 'hedge'), B('g7', -98, -47, -80, -45.8, 2, 'hedge'), B('g8', -72, -58, -70.8, -40, 2, 'hedge'), B('glass', -92, -39, -76, -23, 6, 'glass'),
  // the canal, open only at three bridges, and the east bank
  B('c1', 56, 32, 66, 60, -1, 'water'), B('c2', 56, -40, 66, 22, -1, 'water'), B('c3', 56, -69, 66, -50, -1, 'water'),
  B('boat', 82, -21, 97, 1, 7, 'house', { c: 'wood' }), B('e1', 80, 30, 97, 50, 9, 'house', { c: 'brick' }), B('e2', 72, -68, 97, -58, 8, 'house', { c: 'corr' }), B('e3', 72, 8, 78, 16, 2.6, 'crates'), B('e4', 70, -34, 76, -29, 2.6, 'crates'), B('e5', 90, -46, 95, -38, 2.6, 'crates'),
  // small things in the streets
  B('kiosk1', -30, 24, -25, 28, 3, 'kiosk', { c: '#b5473a' }), B('kiosk2', 28, 46, 33, 50, 3, 'kiosk', { c: '#2f6f8f' }), B('cafe', 30, 14, 44, 18, 3.2, 'kiosk', { c: '#c98a2e' }), B('van', 7, 60.5, 13, 63.5, 2.6, 'van'), B('stage', -44, 50, -36, 57, 1, 'stage')
];
/* round things: a fountain, a pond, trees, plinths */
const C = (id, x, z, r, k) => ({ id, x, z, r, k });
export const ROUNDS = [C('fountain', 0, 34, 5, 'fountain'), C('pond', -66, -14, 5.5, 'pond'), ...[[-38, 40], [-20, 48], [20, 52], [38, 30], [-24, 16], [22, 22], [-88, 1], [-60, -2], [-62, -38], [-88, -56], [-60, -60], [-84, -14], [-56, -24], [70, 40], [70, -8], [92, 20], [-40, -22], [40, -22], [-22, -20], [22, -20], [50, -20], [-49, 12]].map(([x, z], i) => C('tree' + i, x, z, .7, 'tree')),
  ...[[-32, -62], [-32, -38], [-10, -63], [10, -63], [0, -52], [32, -62], [32, -38], [0, -36.5]].map(([x, z], i) => C('plinth' + i, x, z, .9, 'plinth'))];
/* the three doors into the lost gallery. A closed door is a wall; every crew opens its own */
export const DOORS = [{ id: 'garden', x0: -44, z0: -53.5, x1: -43, z1: -46.5, x: -47, z: -50 }, { id: 'clock', x0: -3.5, z0: -31, x1: 3.5, z1: -30, x: 0, z: -27 }, { id: 'canal', x0: 43, z0: -53.5, x1: 44, z1: -46.5, x: 47, z: -50 }];
export const ROUTES = ['garden', 'clock', 'canal'], ROUTE_NAME = { garden: 'Glasshouse Garden', clock: 'Clock Arcade', canal: 'Old Canal' };
/* people to talk to. look = how they are drawn */
export const PEOPLE = {
  ada: { x: 4, z: 59.5, name: 'Ada', job: 'mission leader', look: { top: '#1f3c66', skin: '#8a5636', hair: '#1d100b', hairStyle: 'bun' } },
  garden: { x: -60, z: 12, name: 'Rosa', job: 'gardener', look: { top: '#4a7a3a', skin: '#c98a5e', hair: '#2a1710', hairStyle: 'pony' } },
  clock: { x: 0, z: -3, name: 'Emil', job: 'clockmaker', look: { top: '#6a4a86', skin: '#efcfb4', hair: '#8c8780' } },
  canal: { x: 50, z: 9, name: 'Nadia', job: 'boat captain', look: { top: '#c4642e', skin: '#7a4a2e', hair: '#17100c', hairStyle: 'curly' } },
  guide: { x: 0, z: -46, name: 'Iris', job: 'night guide', look: { top: '#2f7f7a', skin: '#e9bd98', hair: '#b9853f', hairStyle: 'long' } }
};
/* four places to look in every district: two words describe each one (a and b), and one clue gives a, the other gives b */
const F = (id, route, x, z, a, b) => ({ id, route, x, z, a, b });
export const FINDS = [
  F('g0', 'garden', -58, -17, 'owl', 'water'), F('g1', 'garden', -73, -18, 'turtle', 'water'), F('g2', 'garden', -73.5, -36, 'owl', 'glass'), F('g3', 'garden', -94.5, -30, 'turtle', 'glass'),
  F('k0', 'clock', -49, 4, 'round', 'bread'), F('k1', 'clock', -49, -26, 'square', 'bread'), F('k2', 'clock', 49, -8, 'round', 'book'), F('k3', 'clock', 50, -26, 'square', 'book'),
  F('c0', 'canal', 69, 57, 'striped', 'bridge'), F('c1', 'canal', 80, 55, 'starry', 'bridge'), F('c2', 'canal', 79, -4, 'striped', 'boat'), F('c3', 'canal', 79, -17, 'starry', 'boat')
];
/* word stones stand in a half circle in front of each door */
export const STONES = {}; for (const d of DOORS) STONES[d.id] = Array.from({ length: 6 }, (_, i) => { const a = (i - 2.5) * .42, side = d.id === 'garden' ? -1 : d.id === 'canal' ? 1 : 0; return side ? { x: d.x + side * ((i % 2 ? 1.5 : -.5)), z: d.z + Math.sin(a) * 3.6 } : { x: d.x + Math.sin(a) * 7.6, z: d.z + Math.cos(a) * 7 - 4 }; });
export const PLINTHS = ROUNDS.filter(r => r.k === 'plinth').map((r, i) => ({ ...r, i, kind: ['heron', 'boat', 'lantern', 'clock'][i % 4], mat: i < 4 ? 'glass' : 'bronze', mark: [0, 1, 1, 0, 1, 0, 0, 1][i] ? 'sun' : 'moon' }));
/* things that tell the story: nobody needs them, but the last report is much easier with them */
export const EVIDENCE = [{ id: 0, x: -90, z: 12.5 }, { id: 1, x: -76, z: -62 }, { id: 2, x: -36, z: 34 }, { id: 3, x: 90, z: 24 }, { id: 4, x: 84, z: -34 }, { id: 5, x: 40, z: -14.8 }];
export const HOME = { x: 0, z: 63, r: 6 };
/* when a crew has its piece, Ada comes up to meet them on the north side of the plaza: the walk home is about 20 seconds, not 40. Nothing new is saved: it follows from "has the piece" */
export const MEET = { x: 0, z: 12, r: 6 }, homeAt = moved => moved ? MEET : HOME, adaAt = moved => moved ? { ...PEOPLE.ada, x: 3.6, z: 10.5 } : PEOPLE.ada;
/* robots with lamps walk the same way for everyone: the place depends only on the game clock */
export const ROBOTS = [
  { v: 1.9, p: [[-94, -10.5], [-72, -10.5]] }, { v: 2.1, p: [[-68, -58], [-56, -42]] }, { v: 2.2, p: [[-34, -25], [-8, -25]] }, { v: 2.2, p: [[34, -25], [8, -25]] }, { v: 2, p: [[70, -24], [79, -24]] }, { v: 2.1, p: [[72, -46], [86, -52]] }, { v: 1.8, p: [[-12, -20], [12, -20]] }, { v: 1.7, p: [[-24, 38], [-10, 38], [-10, 50]] }
].map((r, i) => { const s = []; let L = 0; for (let k = 1; k < r.p.length; k++) { const d = Math.hypot(r.p[k][0] - r.p[k - 1][0], r.p[k][1] - r.p[k - 1][1]); s.push([L, d, r.p[k - 1], r.p[k]]); L += d; } return { ...r, i, s, L }; });
export function robotAt(r, t) {   // t in seconds. It waits 2.5 s at each end and turns round
  const rest = 2.5, leg = r.L / r.v, T = 2 * (leg + rest), u = ((t + r.i * 3.7) % T + T) % T, back = u >= leg + rest, w = back ? u - leg - rest : u, d = Math.min(w, leg) * r.v, at = back ? r.L - d : d, g = r.s.find(q => at <= q[0] + q[1] + 1e-6) || r.s[r.s.length - 1], f = (at - g[0]) / g[1];
  return { x: g[2][0] + (g[3][0] - g[2][0]) * f, z: g[2][1] + (g[3][1] - g[2][1]) * f, r: Math.atan2(g[3][0] - g[2][0], g[3][1] - g[2][1]) + (back ? Math.PI : 0), rest: w > leg };
}
/* by the word stones nobody is sent away: that is the place to read and talk */
const quiet = (x, z) => ROUTES.some(r => STONES[r].some(s => Math.hypot(s.x - x, s.z - z) < 4));
export const LAMP = 6.2, seen = (R, x, z) => { const dx = x - R.x, dz = z - R.z, d = Math.hypot(dx, dz); if (d > LAMP || quiet(x, z)) return false; if (d < 1.3) return true; let a = Math.atan2(dx, dz) - R.r; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) < .5; };
/* ---- walls ---- */
const inBox = (b, x, z, r) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r;
export const blocked = (x, z, open = {}, r = BODY) => x < BOUNDS.x0 + r || x > BOUNDS.x1 - r || z < BOUNDS.z0 + r || z > BOUNDS.z1 - r || BOXES.some(b => inBox(b, x, z, r)) || ROUNDS.some(c => (x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + r) ** 2) || DOORS.some(d => !open[d.id] && inBox(d, x, z, r));
/* one small step with sliding: along a wall you keep moving */
export function step(p, dx, dz, open) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .2)); let { x, z } = p;
  for (let i = 0; i < n; i++) { const ax = dx / n, az = dz / n; if (!blocked(x + ax, z + az, open)) { x += ax; z += az; } else if (ax && !blocked(x + ax, z, open)) x += ax; else if (az && !blocked(x, z + az, open)) z += az; else {
    const c = ROUNDS.find(q => Math.hypot(x + ax - q.x, z + az - q.z) < q.r + BODY); if (!c) break; const nx = x - c.x, nz = z - c.z, l = Math.hypot(nx, nz) || 1, s = Math.sign(-nz * ax + nx * az) || 1, tx = -nz / l * s * Math.hypot(ax, az), tz = nx / l * s * Math.hypot(ax, az); if (!blocked(x + tx, z + tz, open)) { x += tx; z += tz; } else break; } }
  return { x, z };
}
/* a straight move from a to b does not go through a wall */
export const clear = (a, b, open) => { const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(L / .4); for (let i = 1; i <= n; i++) if (blocked(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, open, .1)) return false; return true; };
/* the shortest way on a one-metre grid (tests, computer players) → [{x,z}…] or null */
export function way(a, b, open = {}, near = 1.2) {
  const W = 200, X = v => Math.round(v) + 100, Z = v => Math.round(v) + 75, k = (x, z) => z * W + x, ok = (x, z) => !blocked(x - 100, z - 75, open, BODY + .05), D = new Float64Array(W * 150).fill(1e9), P = new Int32Array(W * 150).fill(-1), H = [], push = (n, f) => { let i = H.push([f, n]) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= f) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= H[i][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return t; };
  let sx = X(a.x), sz = Z(a.z); if (!ok(sx, sz)) { let q = null; for (let r = 1; r < 4 && !q; r++) for (let i = -r; i <= r && !q; i++) for (let j = -r; j <= r && !q; j++) if (ok(sx + i, sz + j)) q = [sx + i, sz + j]; if (!q) return null; [sx, sz] = q; }
  const s = k(sx, sz), h = n => Math.hypot(n % W - 100 - b.x, (n / W | 0) - 75 - b.z); D[s] = 0; push(s, h(s));
  while (H.length) { const [f, n] = pop(); if (f > D[n] + h(n) + 1e-6) continue; if (h(n) <= near) { const o = []; for (let q = n; q >= 0; q = P[q]) o.push({ x: q % W - 100, z: (q / W | 0) - 75 }); return o.reverse(); } const x = n % W, z = n / W | 0;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (i || j) { const nx = x + i, nz = z + j; if (nx < 0 || nz < 0 || nx >= W || nz >= 150 || !ok(nx, nz) || (i && j && (!ok(nx, z) || !ok(x, nz)))) continue; const m = k(nx, nz), d = D[n] + Math.hypot(i, j); if (d < D[m] - 1e-9) { D[m] = d; P[m] = n; push(m, d + h(m)); } } }
  return null;
}
export const wayLength = w => w ? w.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - w[i].x, p.z - w[i].z), 0) : Infinity;
export const district = (x, z) => x > -43 && x < 43 && z < -31 ? 'The Lost Gallery' : x < -52 && z < 8 ? 'Glasshouse Garden' : x > 54 ? 'Old Canal' : z < 14 && x > -52 ? 'Clock Arcade' : z > 58 ? 'Harbour Steps' : x < -52 ? 'Old Town' : 'Lumen Plaza';
