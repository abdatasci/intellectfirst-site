/* IF World · the airport town used by Mission Drive. Pure data (no graphics): the 3D view, the 2D map view,
   the physics and the missions all read this one description, so they can never disagree.
   Metres. x = east, z = south, y = up. A car with yaw 0 faces +z (south); yaw PI/2 faces east. */

export const BOUNDS = { x0: -150, x1: 150, z0: -81, z1: 81 };

export const ROAD_W = 14;
export const ROADS = [
  { id: 'airport', name: 'Airport Road', x0: -146, z0: 0, x1: 146, z1: 0 },
  { id: 'terminal', name: 'Terminal Road', x0: -97, z0: -72, x1: 104, z1: -72 },
  { id: 'market', name: 'Market Street', x0: -97, z0: 72, x1: 97, z1: 72 },
  { id: 'green', name: 'Green Avenue', x0: -90, z0: -72, x1: -90, z1: 72 },
  { id: 'blue', name: 'Blue Avenue', x0: 0, z0: -72, x1: 0, z1: 72 },
  { id: 'yellow', name: 'Yellow Avenue', x0: 90, z0: -72, x1: 90, z1: 72 }
];

/* Solid boxes: centre x,z · size w (x), d (z), h · optional y (bottom) and yaw. `look` tells the 3D view what to draw. */
export const SOLIDS = [
  // hangar: two side walls, a back wall and short front returns beside the open door
  { id: 'hangar-w', x: -68, z: -44, w: 1, d: 34, h: 10 }, { id: 'hangar-e', x: -22, z: -44, w: 1, d: 34, h: 10 },
  { id: 'hangar-n', x: -45, z: -61, w: 47, d: 1, h: 10 },
  { id: 'hangar-fw', x: -65.5, z: -27, w: 5, d: 1, h: 10 }, { id: 'hangar-fe', x: -24.5, z: -27, w: 5, d: 1, h: 10 },
  { id: 'cabinet-orange', x: -27, z: -56, w: 6, d: 2, h: 2.6 }, { id: 'cabinet-green', x: -62, z: -56, w: 6, d: 2, h: 2.6 },
  { id: 'propplane', x: -45, z: -52, w: 3, d: 11, h: 3 },
  // terminal, tower, depot
  { id: 'terminal', x: 45, z: -94, w: 116, d: 20, h: 13 }, { id: 'tower', x: -62, z: -95, w: 16, d: 16, h: 6 },
  { id: 'depot', x: -126, z: -27, w: 30, d: 20, h: 7 },
  // town
  { id: 'hotel', x: -62, z: 23, w: 28, d: 18, h: 22 }, { id: 'cafe', x: -21, z: 24, w: 18, d: 14, h: 6 },
  { id: 'post', x: -65, z: 55, w: 22, d: 12, h: 8 }, { id: 'market', x: -25, z: 55, w: 26, d: 12, h: 7 },
  { id: 'fountain', x: -39, z: 23, w: 5, d: 5, h: 1 },
  // jet on its stand
  { id: 'jet-body', x: 53, z: -38, w: 32, d: 3.4, h: 6 }, { id: 'jet-eng1', x: 50, z: -31.5, w: 4, d: 2, h: 3 }, { id: 'jet-eng2', x: 50, z: -44.5, w: 4, d: 2, h: 3 },
  { id: 'jet-stairs', x: 41, z: -33.5, w: 2.4, d: 5, h: 3 },
  // apron vehicles
  { id: 'fueltruck', x: 120, z: -64, w: 9.5, d: 2.6, h: 3.2 }, { id: 'apronbus', x: 20, z: -58, w: 11, d: 2.8, h: 3.1 },
  { id: 'lugtug', x: 66, z: -17, w: 3, d: 1.7, h: 1.6 }, { id: 'lugcart1', x: 70.2, z: -17, w: 3, d: 1.8, h: 2 }, { id: 'lugcart2', x: 74, z: -17, w: 3, d: 1.8, h: 2 },
  // cargo yard: two rows of containers with a lane between them
  { id: 'cont-a1', x: 109, z: -44, w: 2.6, d: 12.2, h: 5.2 }, { id: 'cont-a2', x: 109, z: -29, w: 2.6, d: 12.2, h: 2.6 },
  { id: 'cont-b1', x: 123, z: -44, w: 2.6, d: 12.2, h: 2.6 }, { id: 'cont-b2', x: 123, z: -29, w: 2.6, d: 12.2, h: 5.2 },
  { id: 'cont-c1', x: 140, z: -34, w: 2.6, d: 12.2, h: 7.8 }, { id: 'cont-c2', x: 136.6, z: -34, w: 2.6, d: 12.2, h: 5.2 },
  // building site in the south-east
  { id: 'site-frame', x: 124, z: 36, w: 24, d: 20, h: 12 }
];

/* Low concrete barriers: from x0,z0 to x1,z1. Gaps between them are the entrances to the apron. */
export const BARRIERS = [
  [-82, -8.4, -57, -8.4], [-33, -8.4, -8.6, -8.4], [-8.6, -8.4, -8.6, -63],
  [8.6, -8.4, 36, -8.4], [56, -8.4, 82, -8.4], [8.6, -8.4, 8.6, -34], [8.6, -50, 8.6, -63],
  [98.5, -8.4, 108, -8.4], [124, -8.4, 146, -8.4], [98.5, -8.4, 98.5, -62], [98.5, 8.4, 146, 8.4], [98.5, 8.4, 98.5, 62]
];

/* Jump ramps: x,z of the centre, yaw of travel, size. Height at the lip = h. */
export const RAMPS = [
  { x: 24, z: -22, yaw: -Math.PI / 2, w: 6, l: 9, h: 1.9 }, { x: -76, z: -36, yaw: 0, w: 6, l: 9, h: 1.7 },
  { x: 60, z: 72, yaw: Math.PI / 2, w: 5, l: 10, h: 2.2 }, { x: 130, z: -18, yaw: 0, w: 6, l: 9, h: 1.7 }
];

export const SIGNS = [
  { id: 'sign-green', x: -99.5, z: 9.5, yaw: -Math.PI / 2, color: '#0e7a44', lines: ['Green Avenue', '↑ Hangar · Airport', '→ Hotel · Post office'] },
  { id: 'sign-blue', x: -9.8, z: 9.8, yaw: -Math.PI / 2, color: '#1257b8', lines: ['Blue Avenue', '← Terminal · Gates 1–4', '→ Café · Market'] },
  { id: 'sign-yellow', x: 80.2, z: 9.8, yaw: -Math.PI / 2, color: '#f2b705', ink: '#15181d', lines: ['Yellow Avenue', '← Terminal', '↑ Cargo yard'] },
  { id: 'sign-terminal', x: 9.6, z: -64, yaw: 0, color: '#12305e', lines: ['Terminal Road', '→ Gates 1–4', '← Control tower'] },
  { id: 'sign-hotel', x: -80.4, z: 40, yaw: -Math.PI / 2, color: '#6b3a1e', lines: ['Hotel Saryarka', 'Courtyard →'] }
];

export const GATES = [14, 36, 58, 80];

const box = (x, z, w, d) => ({ x, z, w, d });
const ring = (x, z, w, d, m) => [box(x, z - d / 2 - m / 2, w + 2 * m, m), box(x, z + d / 2 + m / 2, w + 2 * m, m), box(x - w / 2 - m / 2, z, m, d), box(x + w / 2 + m / 2, z, m, d)];
const arms = (n, x, z) => ({ [n]: [box(x, z, 15, 15)], [n + '_north']: [box(x, z - 17, 16, 9)], [n + '_south']: [box(x, z + 17, 16, 9)], [n + '_east']: [box(x + 17, z, 9, 16)], [n + '_west']: [box(x - 17, z, 9, 16)] });

/* Places a mission can talk about. Each is one or more rectangles on the ground. */
export const ZONES = {
  ...arms('greenSign', -90, 0), ...arms('blueSign', 0, 0), ...arms('yellowSign', 90, 0),
  terminalEast: [box(90, -72, 15, 15)], terminalWest: [box(-90, -72, 15, 15)],
  hangarFront: [box(-45, -17.5, 40, 15)],
  orangeCabinet: [box(-29, -48, 11, 12)], greenCabinet: [box(-61, -48, 11, 12)],
  nextToPlane: ring(53, -38, 34, 17, 9),
  nextToBus: ring(20, -58, 12, 3.4, 5),
  cafe: [box(-21, 11.5, 20, 11)], fountain: ring(-39, 23, 6, 6, 5.5).concat([box(-39, 10, 14, 6)]),
  tower: [box(-62, -78, 26, 17)],
  gate1: [box(14, -74, 13, 19)], gate2: [box(36, -74, 13, 19)], gate3: [box(58, -74, 13, 19)], gate4: [box(80, -74, 13, 19)],
  between12: [box(25, -74, 8.6, 19)], between23: [box(47, -74, 8.6, 19)], between34: [box(69, -74, 8.6, 19)], pastGate4: [box(95, -74, 14, 19)],
  hotelFront: [box(-62, 10.5, 26, 7)], hotelBehind: [box(-62, 40.5, 28, 15)],
  postFront: [box(-65, 66, 22, 9)], marketFront: [box(-25, 66, 26, 9)],
  containers: [box(116, -36, 11, 24)],
  truckBehind: [box(131, -64, 12, 14)], truckFront: [box(109, -64, 12, 14)], truckBeside: [box(120, -56, 10, 9)],
  hilltop: [box(49, 37, 14, 14)]
};

/* Rock Park: a hill the car can climb. Returns the ground height anywhere in town (0 on roads and aprons). */
export const PARK = { x0: 9, x1: 81, z0: 9, z1: 63 };
export function height(x, z) {
  if (x <= PARK.x0 || x >= PARK.x1 || z <= PARK.z0 || z >= PARK.z1) return 0;
  const s = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  const dx = (x - 49) / 27, dz = (z - 37) / 21, r = Math.sqrt(dx * dx + dz * dz);
  const top = 7.2 * (1 - s(0.24, 1, r));
  const steep = 1 + 0.22 * Math.sin(x * 0.42 + 1.7) * Math.cos(z * 0.5) * s(0.2, 0.55, r);
  const edge = Math.min(s(0, 5, x - PARK.x0), s(0, 5, PARK.x1 - x), s(0, 5, z - PARK.z0), s(0, 5, PARK.z1 - z));
  // a smoother track climbs from the west side, so there is an easy way up
  const track = Math.exp(-Math.pow((z - 37) / 5, 2)) * s(9, 14, x) * (1 - s(42, 48, x));
  const easy = 7.2 * s(12, 44, x);
  const h = top * steep;
  return Math.max(0, (h * (1 - track) + easy * track) * edge);
}

/* Loose things that can be knocked about. */
export const LOOSE = [
  ...[[-52, -11], [-38, -11], [-52, -14], [-38, -14], [12, -30], [12, -24], [30, -26], [30, -18], [104, -12], [126, -12], [-70, -30], [-82, -30], [52, 66.5], [52, 77.5]].map(p => ({ k: 'cone', x: p[0], z: p[1] })),
  ...[[-31, -33], [-30, -35.4], [-32.5, -35], [-104, -12], [-106, -13.5], [103, -55], [104.5, -53], [133, -48], [76, -24]].map(p => ({ k: 'crate', x: p[0], z: p[1] })),
  ...[[-60, -33], [-61.3, -34], [136, -53], [137.4, -52]].map(p => ({ k: 'barrel', x: p[0], z: p[1] }))
];

/* Gold IF stars: free pick-ups for exploring (some need a jump). */
export const STARS = [
  [-110, 0, 0], [15, -22, 3.2], [-76, -29, 3], [49, 37, 0], [68, 72, 3.4], [130, -9.5, 3], [-39, 34, 0], [-90, 45, 0], [90, 40, 0], [-45, -36, 0], [116, -36, 0], [74, -52, 0]
];

export const START = { x: -128, z: 0, yaw: Math.PI / 2 };

export function inZone(id, x, z) {
  const q = ZONES[id]; if (!q) throw new Error('Unknown place: ' + id);
  return q.some(b => Math.abs(x - b.x) <= b.w / 2 && Math.abs(z - b.z) <= b.d / 2);
}
export function zoneCentre(id) { const b = ZONES[id][0]; return { x: b.x, z: b.z, w: b.w, d: b.d }; }
