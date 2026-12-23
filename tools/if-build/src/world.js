/* IF Block Quest · Builders' Bay: the block world itself. No drawing here, so check.mjs can play it in Node. */
export const W = 64, H = 24, D = 64, SEA = 4;   // ground blocks end at y 4, people stand at y 5
export const B = { air: 0, grass: 1, dirt: 2, sand: 3, rock: 4, clay: 5, log: 6, leaf: 7, ore: 8, water: 9, wood: 10, stone: 11, brick: 12, glass: 13, lamp: 14, soil: 16, plaster: 17, tile: 18, path: 19, hay: 20, beam: 21, base: 22, red: 30, yellow: 31, tuft: 32, sprout: 33, wheat: 34 };
/* what a dug block gives you, and what you can put back */
export const GIVES = { [B.grass]: ['earth', 1], [B.dirt]: ['earth', 1], [B.sand]: ['sand', 2], [B.rock]: ['stone', 2], [B.clay]: ['clay', 2], [B.log]: ['wood', 3], [B.ore]: ['lamp', 1], [B.wood]: ['wood', 1], [B.stone]: ['stone', 1], [B.brick]: ['brick', 1], [B.glass]: ['glass', 1], [B.lamp]: ['lamp', 1] };
export const PUTS = { wood: B.wood, stone: B.stone, brick: B.brick, glass: B.glass, lamp: B.lamp, earth: B.dirt, sand: B.sand, clay: B.clay };
export const solid = b => b > 0 && b !== B.water && b < 30, plant = b => b >= 30, clear = b => b === 0 || b === B.water || b >= 30 || b === B.glass;
export const rng = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* places that the jobs talk about */
export const AT = { bridge: { x0: 30, x1: 34, z0: 31, z1: 34, y: 5 }, pen: { x0: 4, x1: 11, z0: 25, z1: 32 }, field: { x0: 48, x1: 56, z0: 34, z1: 40 }, gate: 41, tower: { x0: 23, x1: 25, z0: 46, z1: 48 }, house: { x0: 48, x1: 52, z0: 45, z1: 49 }, square: { x0: 13, x1: 17, z0: 37, z1: 41 }, kiln: [22, 24], start: [19.5, 33.5] };
export const GAPS = [{ name: 'tree', cells: [[7, 25]] }, { name: 'hay', cells: [[11, 28], [11, 29]] }, { name: 'pond', cells: [[7, 32], [8, 32]] }];

export class World {
  constructor() { this.b = new Uint8Array(W * H * D); this.lock = new Uint8Array(W * H * D); this.edits = {}; this.flow = []; this.make(); }
  i(x, y, z) { return x + W * (z + D * y); }
  in(x, y, z) { return x >= 0 && z >= 0 && y >= 0 && x < W && z < D && y < H; }
  get(x, y, z) { return this.in(x, y, z) ? this.b[this.i(x, y, z)] : y <= SEA && y >= 0 ? B.water : 0; }
  raw(x, y, z, b, lock = 0) { if (!this.in(x, y, z)) return; const i = this.i(x, y, z); this.b[i] = b; this.lock[i] = lock; }
  set(x, y, z, b) { const i = this.i(x, y, z); this.b[i] = b; this.edits[i] = b; this.wake(x, y, z); if (this.on) this.on(x, y, z); }
  box(x0, y0, z0, x1, y1, z1, b, lock = 0) { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) this.raw(x, y, z, b, lock); }
  top(x, z) { for (let y = H - 1; y >= 0; y--) if (solid(this.get(x, y, z))) return y; return 0; }
  hill(x, z) { const f = (a, b, r, h) => Math.max(0, h * (1 - Math.hypot(x - a, (z - b) * 1.1) / r)); return Math.round(Math.max(f(54, 9, 13, 13), f(45, 6, 8, 6), f(60, 16, 8, 7), f(25, 8, 3.4, 4)) + Math.sin(x * .9 + z * .7) * .35); }
  make() {
    const r = rng(77);
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const river = x >= 30 + (z > 44 ? -((z - 44) >> 3) : 0) && x <= 34 + (z > 44 ? (z - 44) >> 3 : 0), e = Math.min(x, z, W - 1 - x) + Math.sin(x * .7) * .6 + Math.cos(z * .6) * .6, sea = e < 1.4 || z > 54 + Math.sin(x * .45) * 1.2, beach = !sea && (z > 49 + Math.sin(x * .3) || e < 3), pond = Math.hypot((x - 8) / 2.6, (z - 36.2) / 1.7) < 1, h = this.hill(x, z);
      this.raw(x, 0, z, B.rock, 1); this.box(x, 1, z, x, 2, z, B.rock, 1); const wet = river || sea || pond;
      if (wet) { this.raw(x, 2, z, B.sand, 1); this.raw(x, 3, z, B.water); this.raw(x, 4, z, B.water); continue; }
      const clay = Math.hypot((x - 38.5) / 3.2, (z - 26) / 3) < 1; this.raw(x, 3, z, B.dirt); this.raw(x, 4, z, beach ? B.sand : clay ? B.clay : h ? B.rock : B.grass); if (clay) this.raw(x, 3, z, B.clay);
      for (let y = 5; y < 5 + h; y++) this.raw(x, y, z, h > 6 && y === 4 + h && h < 10 ? B.grass : B.rock);
      if (!h && !beach && !clay) { const q = r(); if (q < .1) this.raw(x, 5, z, B.tuft); else if (q < .125) this.raw(x, 5, z, q < .112 ? B.red : B.yellow); }
    }
    // a cave with crystals, open to the south
    this.box(50, 5, 8, 54, 7, 18, 0); this.box(49, 5, 9, 55, 7, 13, 0); for (const [x, y, z] of [[48, 5, 10], [48, 6, 12], [56, 5, 11], [56, 6, 9], [50, 5, 7], [52, 6, 7], [54, 5, 7], [49, 7, 8], [55, 5, 14], [49, 6, 14], [51, 8, 11], [53, 8, 9]]) this.raw(x, y, z, B.ore); for (const [x, z] of [[46, 12], [48, 16], [56, 16], [58, 18], [44, 8], [60, 19], [57, 12]]) { const y = this.top(x, z); if (y > 4) this.raw(x, y, z, B.ore); }
    const tree = (x, z, h = 5) => { for (let y = 5; y < 5 + h; y++) this.raw(x, y, z, B.log); for (let y = 3 + h; y <= 6 + h; y++) { const q = y < 5 + h ? 2 : 1; for (let a = -q; a <= q; a++) for (let c = -q; c <= q; c++) if ((Math.abs(a) + Math.abs(c) < q * 2 || q === 2 && r() < .4 && y < 4 + h) && !(a === 0 && c === 0 && y < 5 + h) && !this.get(x + a, y, z + c)) this.raw(x + a, y, z + c, B.leaf); } };
    for (const [x, z, h] of [[6, 8, 5], [11, 6, 6], [16, 9, 5], [9, 13, 5], [14, 15, 6], [20, 13, 5], [5, 18, 5], [21, 6, 5], [18, 19, 5], [37, 14, 5], [40, 19, 6], [58, 27, 5], [37, 50, 5], [44, 47, 5], [59, 38, 5], [58, 44, 5], [7, 47, 5]]) tree(x, z, h);
    // the old bridge: only the ends are left
    this.box(28, 5, 31, 29, 5, 34, B.base, 1); this.box(35, 5, 31, 36, 5, 34, B.base, 1); this.box(24, 4, 32, 27, 4, 33, B.path, 1); this.box(37, 4, 32, 40, 4, 33, B.path, 1);
    // Leo's sheep wall with three gaps, and what stands beside each gap
    { const p = AT.pen; for (let z = p.z0; z <= p.z1; z++) for (let x = p.x0; x <= p.x1; x++) { const w = x === p.x0 || x === p.x1 || z === p.z0 || z === p.z1; for (const y of [5, 6]) this.raw(x, y, z, w ? B.base : 0, w ? 1 : 0); } for (const g of GAPS) for (const [x, z] of g.cells) for (const y of [5, 6]) this.raw(x, y, z, 0); this.box(6, 5, 21, 9, 12, 24, 0); tree(7, 22, 5); for (let y = 5; y < 10; y++) this.lock[this.i(7, y, 22)] = 1; this.box(14, 5, 28, 15, 6, 30, B.hay, 1); this.raw(14, 7, 29, B.hay, 1); }
    // houses of the village
    const house = (x, z, w, d, h, col = B.plaster) => { this.box(x, 4, z, x + w - 1, 4, z + d - 1, B.base, 1); this.box(x, 5, z, x + w - 1, 4 + h, z + d - 1, 0); for (let y = 5; y < 5 + h; y++) for (let a = 0; a < w; a++) for (let c = 0; c < d; c++) if (!a || !c || a === w - 1 || c === d - 1) this.raw(x + a, y, z + c, (!a || a === w - 1) && (!c || c === d - 1) ? B.beam : col, 1); this.box(x + (w >> 1), 5, z + d - 1, x + (w >> 1), 6, z + d - 1, 0, 1); for (const [a, c] of [[0, d >> 1], [w - 1, d >> 1], [w - 2, d - 1]]) this.raw(x + a, 6, z + c, B.glass, 1); };
    house(20, 38, 5, 5, 3); this.box(19, 8, 37, 25, 8, 43, B.tile, 1); this.box(20, 9, 38, 24, 9, 42, B.tile, 1); this.box(21, 10, 39, 23, 10, 41, B.tile, 1); this.box(22, 5, 41, 22, 6, 43, 0); this.box(22, 5, 42, 22, 6, 42, 0, 1);
    this.box(28, 4, 45, 28, 4, 45, B.grass); house(16, 45, 4, 4, 4); this.box(16, 9, 45, 19, 9, 48, B.tile, 1);   // Sofia's house: five blocks high
    // the kiln
    this.box(21, 4, 22, 24, 4, 25, B.path, 1); this.box(21, 5, 21, 24, 6, 22, B.brick, 1); this.box(22, 7, 21, 23, 8, 21, B.brick, 1); this.raw(22, 5, 22, B.lamp, 1); this.raw(23, 5, 22, B.lamp, 1);
    // the square
    { const s = AT.square; this.box(s.x0 - 1, 4, s.z0 - 1, s.x1 + 1, 4, s.z1 + 1, B.path, 1); this.box(s.x0, 4, s.z0, s.x1, 4, s.z1, B.base, 1); this.box(s.x0 - 1, 5, s.z0 - 1, s.x1 + 1, 12, s.z1 + 1, 0); }
    { const t = AT.tower; this.box(t.x0, 4, t.z0, t.x1, 4, t.z1, B.base, 1); this.box(t.x0 - 1, 5, t.z0 - 1, t.x1 + 1, 16, t.z1 + 1, 0); }
    // Noah's field, and the three things on the way to it
    { const f = AT.field; this.box(f.x0 - 1, 5, f.z0 - 1, f.x1 + 1, 11, f.z1 + 1, 0); this.box(f.x0, 4, f.z0, f.x1, 4, f.z1, B.soil, 1); this.box(f.x0, 5, f.z0, f.x1, 5, f.z1, B.sprout, 1); this.box(35, 5, 29, 47, 11, 44, 0); this.box(37, 4, 32, 40, 4, 33, B.path, 1); this.box(35, 5, 31, 36, 5, 34, B.base, 1); tree(41, 32, 5); for (let y = 5; y < 10; y++) this.lock[this.i(41, y, 32)] = 1; this.box(40, 4, 36, 42, 5, 38, B.base, 1); this.raw(41, 5, 37, B.water, 1); this.box(40, 5, 42, 42, 5, 44, B.red, 1); for (const [x, z] of [[40, 43], [41, 42], [41, 44], [42, 43]]) this.raw(x, 5, z, B.yellow, 1); this.box(40, 4, 42, 42, 4, 44, B.soil, 1); }
    // Daniel's house: whole walls, no roof, no door, no window
    { const h = AT.house; this.box(h.x0 - 2, 5, h.z0 - 2, h.x1 + 2, 12, h.z1 + 2, 0); this.box(h.x0, 4, h.z0, h.x1, 4, h.z1, B.base, 1); for (let y = 5; y < 8; y++) for (let z = h.z0; z <= h.z1; z++) for (let x = h.x0; x <= h.x1; x++) { const a = x === h.x0 || x === h.x1, c = z === h.z0 || z === h.z1; if (a || c) this.raw(x, y, z, a && c ? B.beam : B.plaster, a && c ? 1 : 0); } this.box(57, 5, 46, 58, 6, 48, B.hay, 1); }
  }
  load(e) { for (const k in e) { this.b[k] = e[k]; this.edits[k] = e[k]; } for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) for (let y = 3; y <= 4; y++) if (!this.b[this.i(x, y, z)]) this.wake(x, y, z); }
  /* water runs sideways and down into holes at river height, one step at a time */
  wake(x, y, z) { for (const [a, b, c] of [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0]]) this.flow.push([x + a, y + b, z + c]); }
  run() {
    const L = this.flow, add = []; this.flow = []; for (const [x, y, z] of L) { if (y > SEA || y < 1 || !this.in(x, y, z)) continue; const b = this.b[this.i(x, y, z)]; if (b && !plant(b)) continue; if ([[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]].some(([a, c, d]) => y + c <= SEA && this.get(x + a, y + c, z + d) === B.water)) add.push([x, y, z]); }
    for (const [x, y, z] of add) if (this.b[this.i(x, y, z)] !== B.water) this.set(x, y, z, B.water); return add.length;
  }
  can(x, y, z) { return this.in(x, y, z) && y > 2 && x > 1 && z > 1 && x < W - 2 && z < D - 2 && !this.lock[this.i(x, y, z)]; }
  dig(x, y, z) { const b = this.get(x, y, z); if (!b || b === B.water || !this.can(x, y, z)) return null; this.set(x, y, z, 0); if (plant(this.get(x, y + 1, z)) && this.can(x, y + 1, z)) this.set(x, y + 1, z, 0); return GIVES[b] || []; }
  put(x, y, z, b) { const c = this.get(x, y, z); if (solid(c) || !this.can(x, y, z) || y > H - 3) return false; if (![[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]].some(([a, d, e]) => solid(this.get(x + a, y + d, z + e)))) return false; this.set(x, y, z, b); return true; }
}
