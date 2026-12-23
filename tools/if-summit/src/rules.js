/* Summit Day without pictures: teams, days, weather, steps and gear. All state is plain data, so a game can be saved at any moment. */
import { PATHS, WEATHER, GEAR } from './data.js';
export const rng = s => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const shuffle = (r, L) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
export const TOP = { short: 24, normal: 40, long: 60 }, camps = g => [.25, .5, .75].map(q => Math.round(g.top * q));
/* o: { teams:[names], lvl, time, len, topics, seed } */
export function game(o) { const r = rng(o.seed), w = shuffle(r, WEATHER.map((_, i) => i)); return { ...o, top: TOP[o.len], day: 1, turn: 0, step: 'news', weather: [w.find(i => WEATHER[i].on), ...w.filter(i => i !== w.find(k => WEATHER[k].on))], used: [], teams: o.teams.map(n => ({ n, at: 0, gear: [], camp: 0, words: 0, best: '' })), log: null, path: null, item: null, over: 0 }; }
export const today = g => WEATHER[g.weather[(g.day - 1) % g.weather.length]];
export const team = g => g.teams[g.turn];
/* what the day really does to a path */
export function terms(g, path, item) { const p = PATHS[path], w = today(g), on = w.on === path; return { up: Math.max(.5, p.up + (on && w.up || 0)), down: item === 'rope' ? 0 : Math.max(0, p.down + (on && w.down || 0)), s: Math.max(20, g.time + (w.s || 0) + (item === 'tea' ? 20 : 0)), first: item === 'boots' ? 3 : 0 }; }
/* cards for one turn: words of the path that nobody has seen yet; when they run out the oldest come back */
export function cards(g, decks, path, n = 40) {
  const mix = PATHS[path].mix[g.lvl], r = rng(g.seed * 31 + g.day * 101 + g.turn * 7 + path.length), all = g.topics.flatMap(t => (decks[t] || []).filter(x => mix.includes(x[1])).map(x => ({ w: x[0], t: x[2], tag: t }))).filter((x, i, a) => a.findIndex(y => y.w === x.w) === i), seen = new Set(g.used), fresh = shuffle(r, all.filter(x => !seen.has(x.w))); if (fresh.length >= n) return fresh.slice(0, n);
  const old = all.filter(x => seen.has(x.w)).sort((a, b) => g.used.indexOf(a.w) - g.used.indexOf(b.w)); return [...fresh, ...old].slice(0, n);
}
export function choose(g, path, item) { g.path = path; g.item = item || null; if (item) { const t = team(g); t.gear.splice(t.gear.indexOf(item), 1); } g.log = []; g.step = 'play'; }
/* steps for the words of a turn: never lower than the last camp you reached */
export function count(g) { const k = terms(g, g.path, g.item); let up = 0, down = 0, n = 0; for (const x of g.log) if (x.ok) { up += k.up + (n < k.first ? 1 : 0); n++; } else down += k.down; return { up: Math.floor(up), down, n, sum: Math.floor(up) - down }; }
export const floor = (g, t) => camps(g).filter(c => c <= t.at).pop() || 0;
/* ends a turn. last: team that guessed the last word (or -1). Returns the climbs to show and whether a camp was reached */
export function end(g, last = -1) {
  const t = team(g), c = count(g), out = [], low = floor(g, t), mv = (i, d) => { const q = g.teams[i], a = q.at; q.at = Math.max(floor(g, q), Math.min(g.top, q.at + d)); if (q.at !== a) out.push([i, a, q.at]); }; t.words += c.n; for (const x of g.log) { g.used.push(x.w); if (x.ok && x.w.length > t.best.length) t.best = x.w; }
  mv(g.turn, Math.max(low - t.at, c.sum)); if (last >= 0) { const two = g.item === 'radio' && last !== g.turn; mv(last, 2); if (two) mv(g.turn, 2); }
  g.moves = out; g.sum = c; g.find = g.teams.map((q, i) => { const k = camps(g).filter(x => x <= q.at).length; if (k > q.camp && q.at < g.top) { q.camp = k; return i; } return -1; }).filter(i => i >= 0).map(i => ({ i, pick: shuffle(rng(g.seed + g.day * 13 + i), Object.keys(GEAR)).slice(0, 2) })); g.step = 'moved'; return out;
}
export function take(g, item) { const f = g.find.shift(); g.teams[f.i].gear.push(item); }
export function next(g) { g.path = g.item = g.log = null; g.turn++; if (g.turn >= g.teams.length) { g.turn = 0; if (g.teams.some(t => t.at >= g.top)) { g.over = 1; g.step = 'end'; return; } g.day++; g.step = 'news'; } else g.step = 'path'; }
export const rank = g => g.teams.map((t, i) => ({ ...t, i })).sort((a, b) => b.at - a.at || b.words - a.words);
