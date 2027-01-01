/* Alias, Taboo and Hot Seat with the word on private phones. pub(g) never holds the word that is being explained.
   Fair: every team has the same number of turns, the same time and the same share of new words; the clock starts when the player who explains is ready,
   it stops when the host pauses (and the word is covered), and no word comes twice. */
export const GAMES = ['alias', 'taboo', 'hotseat'], DEFAULTS = { game: 'alias', time: 60, rounds: 3, teams: 2, skip: 1, ru: 0 }, MIN = 2, MAX = 24, LEAST = 5;
export const teamsFor = (n, want) => n < 4 ? 1 : Math.min(want, Math.floor(n / 2));
export function make(set, names) {
  set = { ...DEFAULTS, ...set };
  const T = teamsFor(names.length, set.teams), deck = set.deck || [], tm = set.tm || [], g = { set: { ...set, teams: T }, names: [...names], gone: [], sn: 0, turn: 0, team: [], pts: Array(T).fill(0), next: Array(T).fill(0), deck, pos: 0, over: false, T }; delete g.set.deck; delete g.set.tm; delete g.set.seen;
  const size = t => g.team.filter(x => x === t).length; names.forEach((_, i) => { const w = tm[i]; g.team[i] = w >= 0 && w < T ? w : -1; }); g.team.forEach((t, i) => { if (t < 0) g.team[i] = g.pts.map((_, x) => x).sort((a, b) => size(a) - size(b))[0]; });
  for (let t = 0; t < T; t++) while (size(t) < 2 && names.length >= T * 2) { const big = g.pts.map((_, x) => x).sort((a, b) => size(b) - size(a))[0]; g.team[g.team.lastIndexOf(big)] = t; }          // nobody explains to an empty team
  g.max = Math.max(T, Math.min(g.set.rounds * (T === 1 ? names.length : T), Math.floor(deck.length / LEAST / T) * T)); begin(g); return g;
}
const all = g => g.names.map((_, i) => i).filter(i => !g.gone.includes(i)), mates = (g, t) => all(g).filter(i => g.team[i] === t);
const enter = (g, k, ms) => { g.k = k; g.sn++; g.t = ms ? { end: Date.now() + ms, left: ms } : null; if (k === 'end') g.over = true; };
/* in Hot Seat the player on the chair guesses, and the next one in the team counts the words */
function begin(g) { const t = g.cur = g.turn % g.T, M = mates(g, t); g.who = M[g.next[t] % M.length]; g.aid = M[(g.next[t] + 1) % M.length]; g.next[t]++; g.log = []; g.w = null; g.last = null; g.cap = Math.floor((g.deck.length - g.pos) / (g.max - g.turn)); g.used = 0; enter(g, 'ready'); }
const draw = g => { g.w = g.used < g.cap && g.pos < g.deck.length ? g.deck[g.pos++] : null; if (g.w) g.used++; return g.w; };
export const lead = g => g.set.game === 'hotseat' ? g.aid : g.who;                 // the phone with the buttons
export const sees = (g, i) => g.set.game === 'hotseat' ? g.team[i] === g.cur && i !== g.who : i === g.who || (g.set.game === 'taboo' && g.T > 1 && g.team[i] !== g.cur);
const stop = g => { if (g.w && g.T > 1) enter(g, 'last'); else review(g); }, review = g => { g.w = null; enter(g, 'review'); };
export const points = g => g.log.reduce((s, x) => s + (x.r === 1 ? 1 : x.r === -1 ? -1 : g.set.skip ? -1 : 0), 0);
function mark(g, r, n) { if (g.k !== 'play' || g.t.off || +n !== g.pos) return false; g.log.push({ w: g.w.w, r }); if (!draw(g)) review(g); return true; }       // n: the word this phone was looking at, so two quick taps can't mark two words
export const tick = g => { if (g.k !== 'play' || g.t.off || Date.now() < g.t.end) return false; stop(g); return true; };
export function act(g, i, k, v) {
  if (g.gone.includes(i)) return false; tick(g); const L = i === lead(g);
  if (k === 'go' && g.k === 'ready' && L) { draw(g); enter(g, 'play', g.set.time * 1000); return true; }
  if (k === 'got' && L) return mark(g, 1, v); if (k === 'skip' && L) return mark(g, 0, v); if (k === 'taboo' && g.set.game === 'taboo' && (g.T === 1 ? L : g.team[i] !== g.cur)) return mark(g, -1, v);
  if (k === 'last' && g.k === 'last' && L && +v >= -1 && +v < g.T) { g.last = +v >= 0 ? { w: g.w.w, t: +v } : null; review(g); return true; }
  return false;
}
export function host(g, k, v) {
  if (k === 'got' || k === 'skip') return mark(g, k === 'got' ? 1 : 0, g.pos); if (k === 'last' && g.k === 'last') return act(g, lead(g), 'last', v);
  if (k === 'flip' && g.k === 'review' && g.log[v]) { const S = g.set.game === 'taboo' ? [1, 0, -1] : [1, 0]; g.log[v].r = S[(S.indexOf(g.log[v].r) + 1) % S.length]; return true; }
  if (k === 'next') { if (g.k === 'ready') return act(g, lead(g), 'go'); if (g.k === 'play') { stop(g); return true; } if (g.k === 'last') { review(g); return true; } if (g.k === 'review') { g.pts[g.cur] += points(g); if (g.last) g.pts[g.last.t]++; g.turn++; if (g.turn >= g.max) enter(g, 'end'); else begin(g); return true; } return false; }
  if (!g.t) return false; if (k === 'pause') { if (g.t.off) { g.t.end = Date.now() + g.t.left; g.t.off = 0; } else { g.t.left = Math.max(0, g.t.end - Date.now()); g.t.off = 1; } return true; }
  return false;
}
export function leave(g, i) {
  if (g.gone.includes(i) || all(g).length < 2) return false; const t = g.team[i]; g.gone.push(i); if (g.over) return true; g.sn++;
  if (all(g).length < 2) { enter(g, 'end'); return true; } if (mates(g, t).length < 2 && g.T > 1) { const big = g.pts.map((_, x) => x).sort((a, b) => mates(g, b).length - mates(g, a).length)[0]; if (mates(g, big).length > 2) g.team[mates(g, big).filter(x => x !== g.who && x !== g.aid).pop() ?? mates(g, big).pop()] = t; else { enter(g, 'end'); return true; } }
  if ((i === g.who || i === g.aid) && g.k !== 'review') { if (g.w) g.w = null; g.next[g.cur]--; begin(g); } return true;         // the turn starts again with somebody else
}
export function join(g, name) { g.names.push(name); g.team.push(g.pts.map((_, x) => x).sort((a, b) => mates(g, a).length - mates(g, b).length)[0]); return g.names.length - 1; }
export function pub(g) {
  const o = { k: g.k, sn: g.sn, game: g.set.game, names: g.names, gone: g.gone, team: g.team, T: g.T, pts: g.pts, over: g.over, t: g.t, now: Date.now(), cur: g.cur, who: g.who, lead: lead(g), time: g.set.time, rd: [Math.floor(g.turn / g.T) + 1, Math.ceil(g.max / g.T)], c: [g.turn + 1, g.max], pen: g.set.skip, ru: g.set.ru };
  if (g.k === 'play' || g.k === 'last') { o.got = g.log.filter(x => x.r === 1).length; o.skip = g.log.filter(x => x.r === 0).length; o.tab = g.log.filter(x => x.r === -1).length; } if (g.k === 'review') Object.assign(o, { log: g.log, sum: points(g), last: g.last }); return o;
}
export function priv(g, i) { if (g.gone.includes(i)) return { sn: g.sn, out: 1 }; const o = { sn: g.sn }; if ((g.k === 'play' && !g.t.off && sees(g, i)) || (g.k === 'last' && i === lead(g))) o.w = { n: g.pos, w: g.w.w, t: g.set.game === 'taboo' ? (g.w.t && g.w.t.length ? g.w.t : []) : [], d: g.set.game === 'taboo' && !(g.w.t && g.w.t.length) ? g.w.def || '' : '', ru: g.set.ru ? g.w.ru || '' : '' }; return o; }
export const due = g => g.k === 'ready' || g.k === 'last' ? [lead(g)] : [];
