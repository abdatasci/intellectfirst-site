/* Right (and, on request, wrong) answers for every job, built block by block. Used by check.mjs and by the browser test. */
import { AT, B, GAPS, SEA } from './src/world.js'; import { wall } from './src/jobs.js';
export const flood = w => { for (let i = 0; i < 60 && w.run(); i++); }, force = (w, x, y, z, b) => { if (!b) { if (!w.dig(x, y, z)) throw new Error('cannot dig ' + [x, y, z]); } else if (!w.put(x, y, z, b)) throw new Error('cannot put ' + [x, y, z]); };
export const build = {
  bridge(w, j, k = {}) { for (let z = 31; z < 31 + (k.n || j.n); z++) for (let x = 30; x <= 34; x++) if (!(k.hole && x === 34 && z === 31)) force(w, x, 5, z, k.m || j.need); },
  pen(w, j, k = {}) { GAPS.forEach((g, i) => { if (i === (k.o ?? j.o)) return; for (const [x, z] of g.cells) for (const y of k.low ? [5] : [5, 6]) force(w, x, y, z, k.m || j.need); }); },
  canal(w, j, k = {}) { const z = [35, 40, 30][k.g ?? j.g]; for (let x = 35; x <= (k.short ? 45 : 47); x++) force(w, x, SEA, z, 0); if (z === 30 && !k.short) for (let q = 31; q <= 34; q++) force(w, 47, SEA, q, 0); flood(w); },
  tower(w, j, k = {}) { const h = k.n || j.n; for (let y = 5; y < 5 + h; y++) force(w, 24, y, 47, k.m || j.need); if (!k.dark) force(w, 24, 5 + h, 47, B.lamp); },
  house(w, j, k = {}) { const [x, z] = wall(k.d ?? j.d, 2), [a, c] = wall(k.g ?? j.g, 2), h = AT.house; force(w, x, 5, z, 0); if (!k.low) force(w, x, 6, z, 0); force(w, a, 6, c, 0); if (!k.noglass) force(w, a, 6, c, B.glass); if (!k.sky) { const L = []; for (let q = h.x0; q <= h.x1; q++) for (let v = h.z0; v <= h.z1; v++) if (!(k.hole && q === h.x0 + 2 && v === h.z0 + 2)) L.push([q, v]); L.sort((a, b) => Math.max(Math.abs(b[0] - 50), Math.abs(b[1] - 47)) - Math.max(Math.abs(a[0] - 50), Math.abs(a[1] - 47))); for (const [q, v] of L) force(w, q, 8, v, k.m || j.need); } },
  square(w, j, k = {}) { for (const p of Object.keys(j.want).sort((a, b) => a.split(',')[1] - b.split(',')[1])) { const [x, y, z] = p.split(',').map(Number); if (k.skip && x === 13 && z === 37) continue; force(w, x, y, z, k.m && j.want[p] === j.need ? k.m : j.want[p]); } if (k.extra) force(w, 14, 5, 38, B.wood); }
};
