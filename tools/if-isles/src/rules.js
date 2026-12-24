/* Word Isles: the puzzle, with no picture in it. A level is a map of sea squares; words become bridges.
   Map letters: ~ sea   # rock   S start (a letter is given)   T treasure (the goal)   P person with a wish   G gem   K key   = gate   * lighthouse */
export const VAL = { a: 1, b: 3, c: 2, d: 2, e: 1, f: 4, g: 3, h: 3, i: 1, j: 8, k: 4, l: 1, m: 2, n: 1, o: 1, p: 3, q: 8, r: 1, s: 1, t: 1, u: 2, v: 5, w: 4, x: 8, y: 3, z: 8 };
const FREQ = 'eeeeeeeeeeaaaaaaaaiiiiiioooooottttttrrrrrrnnnnnnssssssllllldddduuuccchhhmmmpppgggbbyywwffkkv';
export const vowel = c => 'aeiou'.includes(c);
export function rng(seed) { let s = seed | 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export class Isles {
  constructor(level, words, seed) {
    this.L = level; this.words = words; this.W = level.map[0].length; this.H = level.map.length; this.r = rng(seed); this.cells = {}; this.spec = {}; this.hand = []; this.supply = level.letters; this.gems = 0; this.chain = 0; this.best = 0; this.score = 0; this.last = new Set(); this.made = []; this.open = false; this.found = new Set(); this.wild = 0;
    level.map.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '~') this.spec[y * this.W + x] = c; }));
    for (const k in this.spec) if (this.spec[k] === 'S') { this.cells[k] = { l: level.start, start: 1 }; this.last.add(+k); delete this.spec[k]; }
    this.fill();
  }
  xy(i) { return [i % this.W, i / this.W | 0]; }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.W && y < this.H; }
  id(x, y) { return y * this.W + x; }
  solid(i) { const s = this.spec[i]; return s === '#' || s === 'P' || s === 'T' || s === 'K' || s === '*' || (s === '=' && !this.open); }
  fill() { const need = Math.min(8, this.supply + this.hand.length); while (this.hand.length < need) { const v = this.hand.filter(vowel).length, left = need - this.hand.length; let c; do c = FREQ[this.r() * FREQ.length | 0]; while ((left <= 3 - v && !vowel(c)) || (vowel(c) && v >= 4) || this.hand.filter(h => h === c).length >= 2); this.hand.push(c); this.supply--; } }
  /* tiles: { cell: letter }. Says what words they make, and why a move is not possible. */
  check(tiles) {
    const ks = Object.keys(tiles).map(Number), at = (x, y) => { if (!this.inside(x, y)) return null; const i = this.id(x, y); return tiles[i] || (this.cells[i] && this.cells[i].l) || null; }; if (!ks.length) return { ok: false, why: '' };
    for (const k of ks) if (this.cells[k] || this.solid(k)) return { ok: false, why: 'You can’t build there.' };
    const P = ks.map(k => this.xy(k)), row = P.every(p => p[1] === P[0][1]), col = P.every(p => p[0] === P[0][0]); if (!row && !col) return { ok: false, why: 'Build in one straight line.' };
    const word = (x, y, dx, dy) => { while (at(x - dx, y - dy)) { x -= dx; y -= dy; } let w = '', c = []; while (at(x, y)) { w += at(x, y); c.push(this.id(x, y)); x += dx; y += dy; } return { w, c }; }, out = [], add = o => { if (o.w.length > 1) out.push(o); };
    const dirs = ks.length > 1 ? (row ? [[1, 0]] : [[0, 1]]) : [[1, 0], [0, 1]], main = dirs.map(d => word(...P[0], ...d)); if (ks.length > 1 && !ks.every(k => main[0].c.includes(k))) return { ok: false, why: 'There is a gap in the word.' }; main.forEach(add); if (ks.length > 1) P.forEach(p => add(word(...p, row ? 0 : 1, row ? 1 : 0)));
    if (!out.length) return { ok: false, why: 'A word needs two letters or more.' }; if (!out.some(o => o.c.some(i => this.cells[i]))) return { ok: false, words: out, why: 'Start from your bridge: use one of its letters.' };
    const bad = out.filter(o => !this.words.has(o.w)); if (bad.length) return { ok: false, words: out, bad, why: `${bad[0].w.toUpperCase()} is not in the word list.` };
    out.sort((a, b) => b.w.length - a.w.length); if (this.made.includes(out[0].w)) return { ok: false, words: out, why: `You have already built ${out[0].w.toUpperCase()}. Try a new word.` }; return { ok: true, words: out, main: out[0], chain: out.some(o => o.c.some(i => this.last.has(i))) };
  }
  near(i) { const [x, y] = this.xy(i); return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(d => this.inside(x + d[0], y + d[1])).map(d => this.id(x + d[0], y + d[1])); }
  /* builds the bridge; returns everything that happened, in order */
  build(tiles, used) {
    const r = this.check(tiles); if (!r.ok) return r; const ks = Object.keys(tiles).map(Number), ev = [], first = !this.made.length; ks.forEach(k => { this.cells[k] = { l: tiles[k] }; });
    used.slice().sort((a, b) => b - a).forEach(i => this.hand.splice(i, 1)); this.chain = r.chain ? this.chain + 1 : 1; this.best = Math.max(this.best, this.chain); const len = r.main.w.length, pts = r.words.reduce((s, o) => s + [...o.w].reduce((a, c) => a + (VAL[c] || 0), 0), 0) * Math.min(5, this.chain); this.score += pts; ev.push({ k: 'word', w: r.main.w, pts, chain: this.chain, broke: !r.chain && !first });
    this.last = new Set(r.words.flatMap(o => o.c)); r.words.forEach(o => this.made.push(o.w)); let plus = Math.max(0, len - 4); if (this.chain >= 3 && this.chain % 3 === 0) { this.wild++; this.hand.push('*'); ev.push({ k: 'wild' }); } if (plus) { this.supply += plus; ev.push({ k: 'long', n: plus }); }
    for (const k of ks) if (this.spec[k] === 'G') { delete this.spec[k]; this.gems++; this.supply += 3; ev.push({ k: 'gem', at: k }); }
    const touch = new Set(ks.flatMap(k => this.near(k))); for (const k of touch) { const s = this.spec[k]; if (this.found.has(k)) { if (s === 'P' && !this.found.has('w' + k) && this.wish(k, r)) { this.found.add('w' + k); this.supply += 6; ev.push({ k: 'wish', at: k }); } continue; } if (s === 'K') { this.found.add(k); this.open = true; ev.push({ k: 'key', at: k }); } if (s === '*') { this.found.add(k); ev.push({ k: 'light', at: k }); } if (s === 'P') { this.found.add(k); const ok = this.wish(k, r); if (ok) { this.found.add('w' + k); this.supply += 6; } else this.supply += 2; ev.push({ k: ok ? 'wish' : 'person', at: k }); } if (s === 'T') { this.found.add(k); ev.push({ k: 'treasure', at: k }); } }
    this.fill(); this.won = Object.keys(this.spec).filter(k => this.spec[k] === 'T').every(k => this.found.has(+k)); if (this.won) ev.push({ k: 'won' }); return { ...r, ev, pts };
  }
  wish(k, r) { const p = this.L.people[Object.keys(this.spec).filter(q => this.spec[q] === 'P').map(Number).sort((a, b) => a - b).indexOf(+k)]; return p && r.words.some(o => p.test(o.w)); }
  person(k) { return this.L.people[Object.keys(this.spec).filter(q => this.spec[q] === 'P').map(Number).sort((a, b) => a - b).indexOf(+k)]; }
  swap() { if (this.supply < 2) return false; this.supply -= 2; const n = this.hand.filter(c => c === '*').length, old = this.hand.filter(c => c !== '*'); this.supply += old.length; this.hand = Array(n).fill('*'); this.fill(); this.chain = 0; return true; }
  /* takes the last bridge away again, for two letters */
  keep() { return JSON.stringify({ cells: this.cells, spec: this.spec, hand: this.hand, supply: this.supply, gems: this.gems, chain: this.chain, best: this.best, score: this.score, last: [...this.last], made: this.made, open: this.open, found: [...this.found] }); }
  back(j) { const o = JSON.parse(j); Object.assign(this, o, { last: new Set(o.last), found: new Set(o.found) }); }
  /* every legal bridge with the letters in hand; list = words to try */
  moves(list, max = 400) {
    const out = [], hc = {}; let w0 = 0; this.hand.forEach(c => { if (c === '*') w0++; else hc[c] = (hc[c] || 0) + 1; }); const at = (x, y) => { if (!this.inside(x, y)) return '#'; const i = this.id(x, y); return this.cells[i] ? this.cells[i].l : this.solid(i) ? '#' : ''; };
    for (const k in this.cells) { const [cx, cy] = this.xy(+k), l = this.cells[k].l; for (const [dx, dy] of [[1, 0], [0, 1]]) for (const w of list) for (let p = w.indexOf(l); p >= 0; p = w.indexOf(l, p + 1)) { const x0 = cx - dx * p, y0 = cy - dy * p; if (at(x0 - dx, y0 - dy).length === 1 && at(x0 - dx, y0 - dy) !== '#') continue; const e = at(x0 + dx * w.length, y0 + dy * w.length); if (e && e !== '#') continue; const need = {}, tiles = {}; let wild = w0, ok = true, n = 0; for (let i = 0; i < w.length && ok; i++) { const a = at(x0 + dx * i, y0 + dy * i); if (a) { if (a !== w[i]) ok = false; continue; } need[w[i]] = (need[w[i]] || 0) + 1; if (need[w[i]] > (hc[w[i]] || 0) && --wild < 0) ok = false; tiles[this.id(x0 + dx * i, y0 + dy * i)] = w[i]; n++; } if (!ok || !n) continue; const r = this.check(tiles); if (r.ok) { out.push({ w, tiles, r }); if (out.length >= max) return out; } } }
    return out;
  }
  use(tiles) { const h = this.hand.slice(), u = []; for (const k in tiles) { let i = h.findIndex((c, j) => c === tiles[k] && !u.includes(j)); if (i < 0) i = h.findIndex((c, j) => c === '*' && !u.includes(j)); u.push(i); } return u; }
}
