/* The rules of The Secret Guest, without pictures. Everybody knows the place except one guest, and the only way to find out is to talk.
   Same shape as live/detective/rules.js: pub(g) for everybody, priv(g, i) for one phone, act(g, i, …) a player's move, host(g, …) the host's.
   pub never holds the place or the guest before the votes are counted. */
import { PLACES, CLUES, ASK, EVENTS } from './places.js';
export const LEVELS = ['A2', 'B1', 'B2', 'C1'], MIN = 3, MAX = 12, TABLE = 12, DEFAULTS = { lv: 1, rounds: 2 };
const TIME = { card: .75, talk: 5, event: 1, vote: .75, guess: .5, result: 1 };
export const minutes = r => r * Object.values(TIME).reduce((a, b) => a + b, 0);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const band = g => Math.min(2, g.set.lv);
export const pool = lv => Object.keys(PLACES).filter(k => PLACES[k].lv <= Math.min(2, lv));
export function make(set, names) {
  const g = { set: { ...DEFAULTS, ...set }, names: [...names], gone: [], rd: 0, sn: 0, pts: names.map(() => 0), was: names.map(() => 0), asked: [], ev: [], over: false }; const all = pool(g.set.lv), old = (set.seen || []).filter(k => all.includes(k)); delete g.set.seen;
  /* a place comes back only when all the others of this level have been played */
  const fresh = shuffle(all.filter(k => !old.includes(k))); g.plan = fresh.concat(old).slice(0, g.set.rounds + 2); g.keep = (set.seen || []).filter(k => !g.plan.slice(0, g.set.rounds).includes(k)).concat(g.plan.slice(0, g.set.rounds)); deal(g); return g;
}
const all = g => g.names.map((_, i) => i).filter(i => !g.gone.includes(i)), live = g => g.in.filter(i => !g.gone.includes(i));
const enter = (g, k) => { g.k = k; g.sn++; g.t = TIME[k] ? { end: Date.now() + TIME[k] * 60000, left: TIME[k] * 60000 } : null; if (k === 'end') g.over = true; };
function deal(g, again) {
  if (!again) g.rd++; g.in = all(g); const L = g.in, place = g.place = g.plan.shift(), P = PLACES[place], A = shuffle(pool(g.set.lv).filter(k => k !== place));
  const T = shuffle(P.tags.filter(t => A.filter(k => PLACES[k].tags.includes(t)).length >= 3)); g.clue = T[0]; const same = A.filter(k => PLACES[k].tags.includes(g.clue)).slice(0, 4), rest = A.filter(k => !PLACES[k].tags.includes(g.clue)); g.table = [place, ...same, ...rest].slice(0, TABLE).sort((a, b) => PLACES[a].n.localeCompare(PLACES[b].n));
  const m = Math.min(...L.map(i => g.was[i])); g.guest = shuffle(L.filter(i => g.was[i] === m))[0]; g.was[g.guest]++; const R = shuffle(P.roles); g.roles = {}; L.filter(i => i !== g.guest).forEach((i, n) => { g.roles[i] = R[n % R.length]; });
  g.ready = {}; g.q = 0; g.max = Math.max(5, Math.min(12, L.length + 2)); g.half = Math.ceil(g.max / 2); g.from = shuffle(L)[0]; g.to = -1; g.last = -1; g.count = {}; g.done = 0; g.event = null; g.v = {}; g.guess = null; g.res = null; g.early = 0; enter(g, 'card'); ideas(g);
}
const ideas = g => { const A = ASK[g.set.lv], key = i => g.set.lv + '.' + i; let f = A.map((_, i) => i).filter(i => !g.asked.includes(key(i))); if (f.length < 3) { g.asked = []; f = A.map((_, i) => i); } g.idea = shuffle(f).slice(0, 3); g.asked.push(...g.idea.map(key)); };
/* who may be asked: not yourself, not the person who has just asked you, and first those who have said least */
export const can = g => { const L = live(g).filter(i => i !== g.from && (i !== g.last || live(g).length < 3)), m = Math.min(...L.map(i => g.count[i] || 0)); return L.filter(i => (g.count[i] || 0) <= m + (live(g).filter(x => !g.count[x]).length >= g.max - g.q ? 0 : 1)); };
function answered(g) { g.count[g.to] = (g.count[g.to] || 0) + 1; g.last = g.from; g.from = g.to; g.to = -1; g.q++; ideas(g); if (g.q === g.half && g.event == null) { let f = EVENTS.map((_, i) => i).filter(i => !g.ev.includes(i)); if (!f.length) { g.ev = []; f = EVENTS.map((_, i) => i); } g.event = shuffle(f)[0]; g.ev.push(g.event); const t = g.t; enter(g, 'event'); g.rest = t.off ? t.left : t.end - Date.now(); } else if (g.q >= g.max) enter(g, 'vote'); }
const count = (o, L) => L.reduce((r, i) => { if (o[i] != null) r[o[i]] = (r[o[i]] || 0) + 1; return r; }, {});
const open = g => { const c = count(g.v, live(g)), m = Math.max(0, ...Object.values(c)), top = Object.keys(c).filter(k => c[k] === m && m); g.votes = c; g.top = top.length === 1 ? +top[0] : -1; g.found = g.top === g.guest; enter(g, 'guess'); };
/* points: guest found, everybody else 2. Not found, the guest 3. The guest names the place, 2 more. Before the vote: right 4 for the guest, wrong 2 for everybody else */
function finish(g, k) { const right = k === g.place, add = {}; live(g).forEach(i => { add[i] = i === g.guest ? (g.early ? (right ? 4 : 0) : (g.found ? 0 : 3) + (right ? 2 : 0)) : (g.early ? !right : g.found) ? 2 : 0; g.pts[i] += add[i]; }); g.guess = k; g.res = { right, add }; enter(g, 'result'); }
export function act(g, i, k, v) {
  if (!live(g).includes(i)) return false;
  if (g.k === 'card' && k === 'ready') { g.ready[i] = 1; if (live(g).every(x => g.ready[x])) enter(g, 'talk'); return true; }
  if (g.k === 'talk' && i === g.guest && k === 'early') { g.early = 1; enter(g, 'guess'); return true; }
  if (g.k === 'talk' && i === g.from && k === 'to' && g.to < 0 && can(g).includes(+v)) { g.to = +v; return true; }
  if (g.k === 'talk' && (i === g.from || i === g.to) && k === 'said' && g.to >= 0) { answered(g); return true; }
  if (g.k === 'vote' && k === 'vote' && +v !== i && live(g).includes(+v)) { g.v[i] = +v; if (live(g).every(x => g.v[x] != null)) open(g); return true; }
  if (g.k === 'guess' && k === 'place' && i === g.guest && g.table.includes(v)) { finish(g, v); return true; }
  return false;
}
export function host(g, k, v) {
  if (k === 'to' && g.k === 'talk' && g.to < 0 && can(g).includes(+v)) { g.to = +v; return true; }          // somebody's phone is off, or the game is played on one device
  if (k === 'said' && g.k === 'talk' && g.to >= 0) { answered(g); return true; }
  if (k === 'next') { if (g.k === 'card') enter(g, 'talk'); else if (g.k === 'talk') enter(g, 'vote'); else if (g.k === 'event') { enter(g, 'talk'); g.t.end = Date.now() + Math.max(60000, g.rest); g.t.left = Math.max(60000, g.rest); } else if (g.k === 'vote') { if (!Object.keys(g.v).length) return false; open(g); } else if (g.k === 'guess') finish(g, null); else if (g.k === 'result') { if (g.rd >= g.set.rounds || all(g).length < MIN) enter(g, 'end'); else deal(g); } else return false; return true; }
  if (!g.t) return false; if (k === 'more') { g.t[g.t.off ? 'left' : 'end'] += 60000; return true; }
  if (k === 'pause') { if (g.t.off) { g.t.end = Date.now() + g.t.left; g.t.off = 0; } else { g.t.left = Math.max(0, g.t.end - Date.now()); g.t.off = 1; } return true; }
  return false;
}
export function leave(g, i) {
  if (g.gone.includes(i) || all(g).length < 2) return false; const was = live(g).includes(i); g.gone.push(i); if (!was) return true; g.sn++; if (g.k === 'result' || g.k === 'end') return true;
  if (all(g).length < MIN) { enter(g, 'end'); return true; } if (i === g.guest || live(g).length < MIN) { if (!g.plan.length) g.plan.push(shuffle(pool(g.set.lv).filter(k => k !== g.place))[0]); deal(g, 1); return true; }        // without the guest the round makes no sense: a new place for everybody
  const L = live(g); if (g.from === i) { g.from = g.to >= 0 ? L.find(x => x !== g.to) : L[0]; } if (g.to === i) g.to = -1; if (g.last === i) g.last = -1; delete g.v[i]; for (const x of L) if (g.v[x] === i) delete g.v[x];
  if (g.k === 'card' && L.every(x => g.ready[x])) enter(g, 'talk'); if (g.k === 'vote' && L.every(x => g.v[x] != null)) open(g); return true;
}
export function join(g, name) { g.names.push(name); g.pts.push(0); g.was.push(Math.max(0, Math.min(...g.was))); return g.names.length - 1; }       // plays from the next round
export function pub(g) {
  const L = live(g), o = { k: g.k, sn: g.sn, rd: g.rd, rounds: g.set.rounds, lv: LEVELS[g.set.lv], names: g.names, gone: g.gone, in: L, over: g.over, one: g.one, t: g.t, now: Date.now(), pts: g.pts };
  if (g.k !== 'end') o.table = g.table.map(k => [k, PLACES[k].n]); if (g.k === 'card') { o.done = L.filter(i => g.ready[i]).length; o.of = L.length; }
  if (g.k === 'talk') Object.assign(o, { from: g.from, to: g.to, c: [g.q + 1, g.max], can: can(g), said: L.map(i => g.count[i] || 0) }); if (g.k === 'talk' && g.one) o.idea = g.idea.map(i => ASK[g.set.lv][i]);
  if (g.k === 'event') o.event = [EVENTS[g.event][0], EVENTS[g.event][1][band(g)]]; if (g.k === 'vote') { o.voted = Object.keys(g.v).length; o.of = L.length; }
  if (g.k === 'guess' || g.k === 'result') Object.assign(o, { guest: g.guest, early: !!g.early, votes: g.votes && !g.early ? g.votes : null, top: g.early ? -1 : g.top, found: !g.early && g.found }); if (g.k === 'result') Object.assign(o, { place: PLACES[g.place].n, guess: g.guess ? PLACES[g.guess].n : null, right: g.res.right, add: g.res.add, roles: g.roles, clue: CLUES[g.clue][band(g)], last: g.rd >= g.set.rounds }); return o;
}
export function priv(g, i) {
  if (g.gone.includes(i)) return { sn: g.sn, out: 1 }; if (!live(g).includes(i)) return { sn: g.sn, wait: 1 }; const o = { sn: g.sn }, guest = i === g.guest; if (['card', 'talk', 'event', 'vote'].includes(g.k)) o.card = guest ? { guest: 1, clue: CLUES[g.clue][band(g)] } : { at: PLACES[g.place].at, place: PLACES[g.place].n, role: g.roles[i] };
  if (g.k === 'card') o.ready = !!g.ready[i]; if (g.k === 'talk' && g.from === i) o.idea = g.idea.map(x => ASK[g.set.lv][x]); if (g.k === 'vote') o.v = g.v[i] ?? null; if (g.k === 'guess') o.pick = guest; return o;
}
/* who has something to do on their own screen. On one device the questions are asked round the table, so nobody needs a private screen for them */
export function due(g) { const L = live(g); return g.k === 'card' ? L.filter(i => !g.ready[i]) : g.k === 'vote' ? L.filter(i => g.v[i] == null) : g.k === 'guess' ? [g.guest] : g.k === 'talk' && !g.one ? [g.from] : []; }
