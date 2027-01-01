// The games that can be played as a student challenge. Invitations, lobby, reconnecting and rematch (match.mjs) know nothing about a game;
// a game knows nothing about invitations. A mode is:
//   title, max            name, and the most players
//   limit                 ms after the start when the match ends at the latest
//   create(m)             → what the server keeps for the whole match, secrets included (questions, map…)
//   join(m, seat)         → one player's own state at the start
//   sync(m, st, msg, ms)  → changes st: the player's inputs, ms after the start. Must ignore inputs it has already used.
//   own(m, st)            → what this player's phone may see of its own state
//   pub(m, st, ms)        → what the others may see (no secrets, no answers)
//   done(st)              → this player has finished
//   over(m, list, ms)     → the match is over although somebody has not finished
//   rank(m, list, ms)     → final table [{ p, place, … }], equal results share a place. Nothing in it can lower another player's score.
import * as R from '../../../live/challenge/race-core.js';
import { pick, deal } from './questions.mjs';

const card = (m, st, n) => { const c = st.deal[n], q = c && m.g.qs[c.i]; return q ? { n, p: q.p, o: c.o.map(k => q.o[k]) } : null; };
const right = (m, st, n, v) => { const c = st.deal[n]; return !!c && c.o[v] === m.g.qs[c.i].a; };
const why = (m, st, n, v) => { const c = st.deal[n], q = m.g.qs[c.i]; return { n, ok: right(m, st, n, v), v, r: c.o.indexOf(q.a), x: q.x }; };
const tracks = new Map(), trackOf = seed => { if (!tracks.has(seed)) { if (tracks.size > 50) tracks.clear(); tracks.set(seed, R.track(seed)); } return tracks.get(seed); };

const race = {
  title: 'Race', max: 4, limit: R.LIMIT * R.TICK,
  create: m => ({ qs: pick(m.level, R.QN, m.seed) }),
  join: (m, seat) => ({ c: R.fresh(seat % 3), deal: deal(m.g.qs, m.seed + 101 * (seat + 1)), fb: null }),
  sync(m, st, msg, ms) {
    const now = Math.floor(ms / R.TICK), end = Math.min(now, R.LIMIT), T = trackOf(m.seed), floor = Math.min(end, now - R.LAG);
    if (st.c.t < floor) R.drive(st.c, T, floor);                                      // the phone was away: its car went on (or parked) without it
    const at = st.c.t, to = Math.max(at, Math.min(end, Number.isFinite(msg.to) ? Math.floor(msg.to) : at));
    const all = (Array.isArray(msg.in) ? msg.in : []).slice(0, 60).filter(n => n && Number.isInteger(n.q) && Number.isInteger(n.t) && ['l', 't', 'a'].includes(n.k) && n.q > st.c.seq && n.t <= to);
    const good = all.filter(n => n.t > at);
    st.c.c = to;
    R.drive(st.c, T, to, good, (n, v) => { st.fb = why(m, st, n, v); return st.fb.ok; });
    for (const n of all) if (n.t <= at) st.c.seq = Math.max(st.c.seq, n.q);           // too late to count, but not to be sent again
  },
  own: (m, st) => ({ c: st.c, cards: [st.c.q ? st.c.q.i : -1, st.c.g].filter(n => n >= 0 && n < R.QN).map(n => card(m, st, n)), fb: st.fb }),
  pub(m, st, ms) { const f = Math.min(R.LIMIT, Math.floor(ms / R.TICK) - R.LAG), c = st.c.t < f ? R.drive(structuredClone(st.c), trackOf(m.seed), f) : st.c; return { t: c.t, d: Math.round(c.d * 10) / 10, v: Math.round(c.v * 10) / 10, x: Math.round(c.x * 100) / 100, tb: c.tb ? 1 : 0, q: c.q ? 1 : 0, s: c.s, e: c.e, ok: c.ok, fin: c.fin }; },
  done: st => !!st.c.fin,
  over(m, list, ms) { const f = Math.min(...list.map(x => x.st.c.fin || 1e9)); return ms / R.TICK > f + R.AFTER + R.LAG; },
  rank: (m, list, ms) => R.order(list.map(x => { const q = race.pub(m, x.st, ms); return { p: x.p, d: q.d, fin: q.fin, s: q.s, e: q.e, ok: q.ok, n: R.QN }; }))
};

/* Classic: the same questions at your own speed. Small on purpose: it shows that another mode needs only this and its own screen. */
const N = 8, classic = {
  title: 'Classic', max: 4, limit: 120000,
  create: m => ({ qs: pick(m.level, N, m.seed) }),
  join: (m, seat) => ({ seq: 0, i: 0, s: 0, ok: 0, at: 0, end: 0, deal: deal(m.g.qs, m.seed + 101 * (seat + 1)), fb: null }),
  sync(m, st, msg, ms) {
    for (const n of (Array.isArray(msg.in) ? msg.in : []).slice(0, 10)) {
      if (!n || !Number.isInteger(n.q) || n.q <= st.seq || ms > classic.limit) continue; st.seq = n.q; if (st.end || n.i !== st.i) continue;
      st.fb = why(m, st, st.i, n.v); if (st.fb.ok) { st.ok++; st.s += 100 + Math.max(0, 50 - Math.floor((ms - st.at) / 200)); } st.at = ms; if (++st.i >= m.g.qs.length) st.end = ms;
    }
  },
  own: (m, st) => ({ seq: st.seq, i: st.i, s: st.s, ok: st.ok, card: card(m, st, st.i), fb: st.fb, n: m.g.qs.length }),
  pub: (m, st) => ({ i: st.i, s: st.s, ok: st.ok, fin: st.end ? 1 : 0 }),
  done: st => !!st.end,
  over: () => false,
  rank(m, list) { const L = list.map(x => ({ p: x.p, s: x.st.s, ok: x.st.ok, n: m.g.qs.length })).sort((a, b) => b.s - a.s); L.forEach((r, i) => { r.place = i && r.s === L[i - 1].s ? L[i - 1].place : i + 1; }); return L; }
};
export const MODES = { race, classic };
