/* Night at the Museum: the exhibits (word, riddle) and the six nights. Every word and riddle here has a saved natural recording (narrator). */
export const EX = {
  bee: 'This insect makes honey.', octopus: 'This animal has eight legs and lives in the sea.', whale: 'This animal lives in the sea and it is very, very big.', giraffe: 'This animal has got a long neck.', tent: 'You can sleep in this when you go camping.', rainbow: 'You can see this in the sky after rain. It has many colours.', pineapple: 'This yellow fruit is sweet. It has a green top.', hat: 'You wear this on your head.', gloves: 'You wear these on your hands when it is cold.', helmet: 'A hard hat for riding a bike', toothbrush: 'You clean your teeth with it', cup: 'You drink tea from it', guitar: 'You can play music with this.', bike: 'It has two wheels and you ride it', cage: 'A box where birds or animals live', chair: 'Something you sit on', towel: 'You dry yourself with it', bed: 'You sleep in this.',
  banana: '', moon: '', star: '', rocket: '', penguin: '', duck: '', robot: '', umbrella: '', snail: '', kite: '', balloon: '', clock: '', fish: '', teddy: ''
};
/* # wall, E a plinth with an exhibit, S the door where you start, letters a to h = the places the guard visits, in order (capitals: a second guard) */
export const NIGHTS = [
  { t: 'The first night', color: '#4b6cb7', find: 3, map: ['#############', '#..E..#..E..#', '#.....#.....#', '#.....#.....#', '#.E.......E.#', '#.....#.....#', '#..E..#..E..#', '#.....S.....#', '#############'] },
  { t: 'Bolt wakes up', color: '#2f8f83', find: 3, map: ['################', '#..E...#...E...#', '#......#.......#', '#.a....#....b..#', '#..............#', '#..E...##..E...#', '#......##......#', '####..####..####', '#..............#', '#.E.d..S...c.E.#', '#..............#', '################'] },
  { t: 'The long hall', color: '#a0528f', find: 4, map: ['##################', '#..E..#..E..#..E.#', '#.....#.....#....#', '#.....#.....#....#', '###..###..###..###', '#a..............b#', '#................#', '###..###..###..###', '#.....#.....#....#', '#.E...#..E..#..E.#', '#..S..#.....#....#', '##################'] },
  { t: 'Round and round', color: '#c07a35', find: 4, map: ['#################', '#a..E.......E..b#', '#...............#', '#..####..####...#', '#..#E......E#..E#', '#..#........#...#', '#.E.....S.......#', '#..#........#...#', '#..#E......E#..E#', '#..####..####...#', '#d.............c#', '#...E.......E...#', '#################'] },
  { t: 'Two robots', color: '#3f7fae', find: 5, map: ['####################', '#a..E..#....#..E..A#', '#......#.E..#......#', '#......#....#......#', '#.E..b...........E.#', '#......##..##......#', '####..##....##..####', '#......#....#......#', '#.E..............E.#', '#...c..#.S..#..B...#', '#......#....#......#', '#..E...######...E..#', '####################'] },
  { t: 'The great party', color: '#8a4fb0', find: 6, map: ['######################', '#..E...#..E...#...E..#', '#......#......#......#', '#a.....#......#.....b#', '#......#......#......#', '###..####.##.####..###', '#A...................#', '#.E...##..E...##...E.#', '#.....##......##....B#', '###..####.##.####..###', '#......#......#......#', '#d.....#......#.....c#', '#..E...#..S...#...E..#', '#......#......#......#', '######################'] },
];
export const LEVELS = [['Words', 'You hear a word'], ['Riddles', 'You hear a riddle'], ['Ears only', 'Riddles without the words']];
export const PRAISE = ['Well done!', 'Great!', 'Correct!'];
/* which exhibits stand in the museum tonight and which of them you look for */
export function deal(night, lvl, met, rnd = Math.random) {
  const n = night.map.join('').split('E').length - 1, all = Object.keys(EX), sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, ok = lvl ? all.filter(k => EX[k]) : all, fresh = sh(ok).sort((a, b) => (met[a] || 0) - (met[b] || 0)), find = fresh.slice(0, night.find); return { find, all: sh([...find, ...sh(all.filter(k => !find.includes(k))).slice(0, n - find.length)]) };
}
/* ---------- the floor plan: walking, seeing and finding the way ---------- */
export const CELL = 2;
export class Plan {
  constructor(map) { this.m = map; this.h = map.length; this.w = map[0].length; this.ex = []; this.g = {}; map.forEach((r, z) => [...r].forEach((c, x) => { if (c === 'E') this.ex.push([x, z]); if (c === 'S') this.start = [x, z]; if (/[a-hA-D]/.test(c)) (this.g[c < 'a' ? 1 : 0] = this.g[c < 'a' ? 1 : 0] || {})[c.toLowerCase()] = [x, z]; })); this.guards = Object.keys(this.g).map(k => Object.keys(this.g[k]).sort().map(q => this.g[k][q])); }
  at(x, z) { return (this.m[z] || '')[x] || '#'; } free(x, z) { return !/[#E]/.test(this.at(x, z)); }
  pos([x, z]) { return [(x - (this.w - 1) / 2) * CELL, (z - (this.h - 1) / 2) * CELL]; } cell(X, Z) { return [Math.round(X / CELL + (this.w - 1) / 2), Math.round(Z / CELL + (this.h - 1) / 2)]; }
  /* can a round person of size r stand here? plinths are smaller than their square */
  ok(X, Z, r = .42) { const [cx, cz] = this.cell(X, Z); for (let z = cz - 1; z <= cz + 1; z++) for (let x = cx - 1; x <= cx + 1; x++) { const c = this.at(x, z); if (c !== '#' && c !== 'E') continue; const [px, pz] = this.pos([x, z]), k = c === '#' ? 1 : .72, dx = Math.max(0, Math.abs(X - px) - k), dz = Math.max(0, Math.abs(Z - pz) - k); if (dx * dx + dz * dz < r * r) return false; } return true; }
  see(ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .3); for (let i = 1; i < n; i++) { const [x, z] = this.cell(ax + (bx - ax) * i / n, az + (bz - az) * i / n); if (this.at(x, z) === '#') return false; if (this.at(x, z) === 'E') { const [px, pz] = this.pos([x, z]), X = ax + (bx - ax) * i / n, Z = az + (bz - az) * i / n; if (Math.abs(X - px) < .7 && Math.abs(Z - pz) < .7) return false; } } return true; }
  clear(a, b, r) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .12); for (let i = 1; i <= n; i++) if (!this.ok(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, r)) return false; return true; }
  /* the shortest way as a list of points, corners cut where there is room */
  way(A, B, r = .42) {
    let a = this.cell(...A), b = this.cell(...B); if (!this.free(...b)) { let best = null; for (let z = b[1] - 2; z <= b[1] + 2; z++) for (let x = b[0] - 2; x <= b[0] + 2; x++) if (this.free(x, z)) { const p = this.pos([x, z]), d = Math.hypot(p[0] - B[0], p[1] - B[1]) + Math.hypot(p[0] - A[0], p[1] - A[1]) * .02; if (!best || d < best.d) best = { d, c: [x, z] }; } if (!best) return []; b = best.c; B = this.pos(b); } if (!this.ok(...B, r)) B = this.pos(b);
    const K = (x, z) => z * this.w + x, prev = new Map([[K(...a), null]]), q = [a]; while (q.length) { const c = q.shift(); if (c[0] === b[0] && c[1] === b[1]) break; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c[0] + dx, z = c[1] + dz; if (this.free(x, z) && !prev.has(K(x, z))) { prev.set(K(x, z), c); q.push([x, z]); } } } if (!prev.has(K(...b))) return [];
    const P = [B]; for (let c = prev.get(K(...b)); c; c = prev.get(K(...c))) P.unshift(this.pos(c)); const out = []; let at = A; for (let i = 0; i < P.length;) { let j = P.length - 1; while (j > i && !this.clear(at, P[j], r + .05)) j--; out.push(P[j]); at = P[j]; i = j + 1; } return out;
  }
}
