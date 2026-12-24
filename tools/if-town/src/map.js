/* Sunny Harbour: the Kids Quest town as plain data. Metres; x = east, z = south. The picture, the walking and the missions all read this. */
export const BOUNDS = { x0: -47, x1: 47, z0: -25, z1: 41 };
export const PLACES = {   // the door or counter of each place: where you hand things over
  library: { x: -31, z: -20.5, name: 'Library' }, cafe: { x: -12, z: -20.5, name: 'Café' }, school: { x: 31, z: -20.5, name: 'School' }, toys: { x: 9, z: -20.5, name: 'Toy shop' },
  market: { x: -29.5, z: 2, name: 'Market' }, bus: { x: 39.5, z: -8, name: 'Bus stop' }, beach: { x: -30, z: 25.5, name: 'Beach' }, fountain: { x: 0, z: 4.6, name: 'Fountain' }, harbour: { x: 13, z: 25, name: 'Harbour' }
};
/* solid boxes: centre x, z, width, depth, height (the camera also avoids the tall ones) */
export const SOLIDS = [
  [-31, -29, 18, 14, 11], [-12, -29, 15, 14, 9], [9, -29, 21, 14, 11], [31, -29, 19, 14, 11],
  [-34.5, 2, 5, 17, 2.6],
  [43, -8, 2.4, 6, 2.6], [30, 10, 4.2, 4.2, 3], [22.5, -2.5, 2, 0.8, 1], [35, 18.6, 2, 0.8, 1], [-7.5, 9.5, 2, 0.8, 1], [8, -8, 2, 0.8, 1]
].map(([x, z, w, d, h]) => ({ x, z, w, d, h }));
export const ROUND = [{ x: 0, z: 0, r: 2.9 }];   // fountain
export const TREES = [[-19, -14, 1], [-3, -15, .9], [19.5, -14, 1], [-41, -15, 1.1], [42, -17, 1], [17, -6, 1], [14.5, 14.5, 1.05], [40, 3, 1.1], [41, 13, 1], [38, 20, .95], [19, 20, .9], [-16, 14, 1], [-20, -4, .9], [-41, 14, 1.05], [-18, 20, .9], [28, -12, .9], [-43, -2, 1]];
export const BENCHES = [[22.5, -2.5, 0], [35, 18.6, Math.PI], [-7.5, 9.5, Math.PI], [8, -8, 0]];
export const LAMPS = [[-9, -9], [9, 9], [-9, 9], [9, -10], [-24, -10], [24, -14], [-24, 15], [14, 21], [-6, 21], [36, -2]];
/* the pier, a wooden walk over the water */
export const PIER = { x0: 9.5, x1: 16.5, z0: 24, z1: 40 };
export const SEA = 28;   // the sand ends and the water begins
/* the orchard: Bolt's puzzle field, 5 by 4 squares of 2.6 m */
export const FIELD = { x: 21, z: 6, n: 5, m: 4, s: 2.7 };
export function walkable(x, z, r = 0.36) {
  if (x < BOUNDS.x0 + r || x > BOUNDS.x1 - r || z < BOUNDS.z0 + 3 || z > BOUNDS.z1) return false;
  if (z > SEA - r && !(x > PIER.x0 + r && x < PIER.x1 - r && z < PIER.z1 - r)) return false;
  return true;
}
/* moves a round body out of everything solid; returns [x, z] */
export function push(x, z, r = 0.36) {
  for (const s of SOLIDS) { const dx = x - s.x, dz = z - s.z, ox = s.w / 2 + r - Math.abs(dx), oz = s.d / 2 + r - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) x += Math.sign(dx) * ox; else z += Math.sign(dz) * oz; } }
  for (const c of [...ROUND, ...TREES.map(t => ({ x: t[0], z: t[1], r: .3 }))]) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + r; if (c.r && d < m && d > 1e-4) { x = c.x + dx / d * m; z = c.z + dz / d * m; } }
  return [x, z];
}
