/* IF Heist: Escape Race · the rules. The host's device keeps one race G; phones run by themselves and report. Pure: no screen, no network.
   G.el = milliseconds of the race; it starts below zero (the countdown) and stands still while the teacher pauses. */
import { course, BASE, BOOST, SKIP, runner, run, answered, act, laneOf, rng } from './course.js';
export const MAX = 28, COUNT = 4000, NAMES = ['Maya', 'Alex', 'Olivia', 'Noah', 'Aisha', 'Leo', 'Sofia', 'Daniel'], AWAY = 15000, TOP = BASE * BOOST * 1.06;
export const create = (lv = 'B1', len = 'full', seed = 1) => ({ v: 1, game: 'race', lv, len, seed, ph: 'lobby', el: -COUNT, max: len === 'quick' ? 300000 : 420000, run: false, players: [] });
const kept = {}; export const courseOf = G => { const k = [G.seed, G.lv, G.len].join(); return kept[k] || (kept[k] = course(G.seed, G.lv, G.len)); };
export function join(G, pid, name, now, bot = 0) {
  let p = G.players.find(q => q.pid === pid); if (p) { p.seen = now; p.on = true; return p; } if (G.players.length >= MAX || G.ph === 'end') return null;
  const base = String(name || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Runner'; let n = base, i = 2; while (G.players.some(q => q.name.toLowerCase() === n.toLowerCase())) n = base.slice(0, 12) + ' ' + i++;
  p = { pid, seat: G.players.length, name: n, s: 0, x: 0, a: 0, on: true, seen: now, at: 0, room: 0, ans: {}, tries: {}, ok: 0, tried: 0, eng: 0, got: 0, fin: 0, n: 0, bot }; G.players.push(p); return p;
}
export const start = G => { if (G.ph !== 'lobby' || !G.players.length) return; G.ph = 'play'; G.run = true; G.el = -COUNT; };
/* the answer again, on the host's side: phones send which button, the host decides what it is worth */
export function answer(G, p, i, o) {
  const q = courseOf(G).asks[i]; if (!q || p.ans[i] || p.fin) return null; if (p.s < q.s - 75 || courseOf(G).asks.some(b => b.i < i && !p.ans[b.i])) return null; const ok = q.kind === 'order' ? Array.isArray(o) && o.length === q.a.length && o.every((v, k) => q.o[v] === q.o[q.a[k]]) : o === q.a, n = p.tries[i] = (p.tries[i] || 0) + 1; if (q.kind !== 'order' && !(o >= 0 && o < q.o.length)) return null;
  p.tried++; if (ok) { p.ok++; p.eng += n === 1 ? 100 : 40; } if (ok || q.kind !== 'order' || n >= 3) { p.ans[i] = ok ? 1 : 2; if (ok && q.kind === 'fork') p.room += SKIP; } return ok;
}
/* m = { s, x, a (what the body does), g (sparks), b, l }. l is the list of all answers since b, so a lost message loses nothing */
export function input(G, p, m, now) {
  p.seen = now; p.on = true; if (G.ph !== 'play' || p.fin) return []; const C = courseOf(G);
  const move = () => { if (!isFinite(m.s) || m.s == null) return; /* nobody can be further than a very good runner could be, and nobody passes a gate without an answer */ const far = p.room + Math.max(0, G.el) / 1000 * TOP + 4, next = C.asks.find(a => !p.ans[a.i]), s = Math.min(+m.s, C.L, far, next ? next.s : 1e9); if (s > p.s) p.s = s; };
  move(); if (Array.isArray(m.l)) for (const [i, o] of m.l.slice(Math.max(0, p.n - (m.b | 0)), 40)) { p.n++; answer(G, p, i, o); move(); }
  if (isFinite(m.x)) p.x = Math.max(-3, Math.min(3, +m.x)); p.a = m.a | 0; if (m.g >= 0) p.got = Math.min(C.sparks.length, Math.max(p.got, m.g | 0)); if (p.s >= C.L - .01) { p.fin = Math.max(1, G.el); return [{ to: 'all', k: 'home', s: p.seat }]; } return [];
}
export const scoreOf = (G, p) => p.eng + Math.min(100, p.got) + Math.round(300 * Math.min(1, p.s / courseOf(G).L)) + (p.fin ? Math.max(0, Math.round((G.max - p.fin) / 1000)) : 0);
/* who is in front: first those who are home, by time; then by distance */
export const order = G => G.players.slice().sort((a, b) => (a.fin || 1e12) - (b.fin || 1e12) || b.s - a.s || a.seat - b.seat);
/* the same order on a phone, for one runner: P = everybody in the race (as pub sends it), seat = this runner, me = { s, f }, far = the others' distances by seat.
   Only people in P count, each once and never the runner itself, so the place is always between 1 and P.length. Level runners stand in the order of joining, as on the teacher's screen. */
export function placeOf(P, seat, me, far) {
  const dm = s => Math.round((s || 0) * 10), mine = [me.f || 1e12, -dm(me.s), seat]; let n = 1; const seen = new Set([seat]);
  for (const p of P) { if (seen.has(p.s)) continue; seen.add(p.s); const o = [p.f || 1e12, -dm(far[p.s]), p.s], k = o.findIndex((v, i) => v !== mine[i]); if (o[k] < mine[k]) n++; } return n;
}
export function tick(G, ms, now) {
  const out = []; for (const p of G.players) if (!p.bot) p.on = now - p.seen < AWAY; if (G.ph !== 'play' || !G.run) return out; G.el = Math.min(G.max, G.el + ms); for (const p of G.players) if (p.bot && !p.fin) out.push(...drive(G, p, ms / 1000, now));
  const wait = G.players.filter(p => p.on && !p.fin && (!p.bot || G.players.every(q => q.bot))); if (G.el >= G.max || (G.el > 0 && !wait.length)) { G.ph = 'end'; G.run = false; out.push({ to: 'all', k: 'end' }); } return out;
}
export const pub = G => ({ lv: G.lv, len: G.len, seed: G.seed, ph: G.ph, el: G.el, max: G.max, run: G.run, P: G.players.map(p => ({ s: p.seat, n: p.name, on: p.on ? 1 : 0, pt: scoreOf(G, p), ok: p.ok, tr: p.tried, f: p.fin })) });
export const spots = G => G.players.map(p => [p.seat, Math.round(p.s * 10), Math.round(p.x * 100), p.a]);
/* what a phone needs to go on after it was away: its own place, answers and points */
export const mine = (G, p) => ({ seat: p.seat, s: p.s, ans: p.ans, tries: p.tries, n: p.n, eng: p.eng, got: p.got, ok: p.ok, tried: p.tried, fin: p.fin, pt: scoreOf(G, p) });

/* ---- made-up runners. They run the same course with the same rules, and read and answer like a person of their speed ---- */
const live = new WeakMap();
function drive(G, p, dt, now) {
  if (G.el <= 0) return []; const C = courseOf(G); let B = live.get(p); if (!B) { const r = rng(G.seed + p.seat * 97); B = { r, R: Object.assign(runner(p.s), { l: p.seat % 3, x: (p.seat % 3 - 1) * 2.2 }), skill: p.bot.skill || .62 + r() * .3, read: p.bot.read || 1.7 + r() * 2.2, t: 0 }; live.set(p, B); } const { R } = B, out = [];
  for (let left = Math.min(dt, 1); left > 0; left -= .04) {
    const h = Math.min(.04, left), q = R.ask; if (q && B.q !== q.i) { B.q = q.i; B.t = B.read * (q.kind === 'order' ? 1.7 : 1); R.go = 0; } if (q) { B.t -= h; if (q.kind === 'order') { if (B.t <= 0 && R.st === 'wait') { const good = B.r() < B.skill || (p.tries[q.i] || 0) > 1; answer(G, p, q.i, good ? q.a : q.a.slice().reverse()); if (p.ans[q.i]) answered(R, q, p.ans[q.i] === 1, p.tries[q.i] === 1); B.t = 2.4; } } else if (B.t <= 0 && !R.go) { const good = B.r() < B.skill; R.l = laneOf(q, good ? q.a : (q.a + 1) % q.o.length); R.go = 1; } }
    else { const n = C.rows.find(o => o.s > R.s && o.s < R.s + 9); if (n && B.n !== n.s) { B.n = n.s; if (B.r() < .9) { const best = [R.l, 1, 0, 2].find(l => n.k[l] !== 'block' && Math.abs(l - R.l) < 2); if (best != null) R.l = best; B.miss = B.r() > .93; } } }
    for (const e of run(R, C, h, p.ans, !B.miss)) if (e.gate) { answer(G, p, e.gate.i, e.pick); answered(R, e.gate, p.ans[e.gate.i] === 1); R.go = 0; }
  } void act;
  return input(G, p, { s: R.s, x: R.x, a: CODE.indexOf(R.st === 'run' && R.trip ? 'trip' : R.st), g: Math.round(R.s / 14) }, now);
}
export const CODE = ['run', 'jump', 'slide', 'fall', 'wait', 'home', 'trip'];
