/* The rules of IF Detective, without pictures. The host's screen keeps the whole game (g) and nobody else does.
   pub(g)     what everybody may see: it never holds the solution, a private card or who voted for what
   priv(g, i) what player i may see on their own phone
   act(g, i, kind, value) a player's move · host(g, kind, value) the teacher's move. Both answer true when something changed. */
import { CASE } from './case-trophy.js';
export const CASES = { trophy: CASE };
export const LEVELS = ['A2', 'B1', 'B2', 'C1', 'C2'], LENGTHS = [15, 25, 40];
export const MIN = 1, MAX = 12;
export const DEFAULTS = { case: 'trophy', lv: 1, len: 25 };
/* minutes for each kind of step. Each length adds up to the lesson time (see plan) */
const TIME = { 15: { brief: 1, share: 4, talk: 2.5, find: .75, clash: 1.25, theory: 1.5, debate: 1, reveal: 1 }, 25: { brief: 1.5, share: 5.5, talk: 3, find: 1, clash: 1.5, theory: 2, debate: 2, reveal: 1.5 }, 40: { brief: 2, share: 8, talk: 3.5, find: 1.5, clash: 2.5, pick: .5, call: 2.5, theory: 2.5, debate: 2, reveal: 1.5 } };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const C = g => CASES[g.set.case], tx = (g, a) => Array.isArray(a) ? a[g.set.lv] : a;
export function plan(len, c = CASE) {
  const who = Object.keys(c.people).filter(k => !c.people[k].call && c.people[k].from <= len), S = [['brief'], ['share'], ['talk', who[0]], ['find', 'photo']];
  who.slice(1).forEach(w => S.push(['talk', w])); S.push(['find', 'receipt']); c.clashes.forEach((x, i) => { if (x.from <= len) S.push(['clash', i]); });
  if (len === 40) S.push(['pick'], ['call']); S.push(['theory'], ['debate'], ['reveal']); return S;
}
export const minutes = len => plan(len).reduce((n, s) => n + TIME[len][s[0]], 0);
export function make(set, names, helper) {   // helper: the seat (a teacher) who always plays the people that are questioned, or -1
  const g = { set: { ...DEFAULTS, ...set }, names: [...names], helper: helper ?? -1, gone: [], at: -1, sn: 0, steps: [], board: [], facts: [], used: [], was: names.map(() => 0), clash: [], pick: {}, final: {}, over: false };
  g.steps = plan(g.set.len, C(g)); g.ring = shuffle(names.map((_, i) => i)); g.turn = 0; enter(g, 0); return g;
}
const live = g => g.ring.filter(i => !g.gone.includes(i));
const solo = g => live(g).length === 1;
const step = g => g.steps[g.at];
function enter(g, at) {
  g.at = at; g.sn++; const [k, x] = step(g), L = live(g), N = L.length; g.s = { k, x }; const s = g.s, turn = n => L[(g.turn + n) % N];
  g.roles = { lead: turn(0), sceptic: turn(1) }; g.turn++;
  g.t = { left: TIME[g.set.len][k] * 60000, end: Date.now() + TIME[g.set.len][k] * 60000 };
  if (k === 'share') { const E = C(g).evidence, ids = shuffle(Object.keys(E).filter(e => E[e].from <= g.set.len && !E[e].pic && !E[e].doc)); s.q = ids.map((e, i) => ({ e, by: L[i % N] })); s.n = 0; s.p = 'tell'; keeper(g); }
  if (k === 'talk' || k === 'call') {
    if (k === 'call') { s.x = x || g.called || C(g).calls[0]; }
    const min = Math.min(...L.map(i => g.was[i]));
    s.wit = N === 1 ? -1 : L.includes(g.helper) ? g.helper : L.filter(i => g.was[i] === min && i !== g.roles.lead)[0] ?? L.filter(i => i !== g.roles.lead)[0];
    if (s.wit >= 0) g.was[s.wit]++; const D = L.filter(i => i !== s.wit), from = g.asker || 0; s.q = D.map((_, i) => D[(from + i) % D.length]); s.n = 0;
    s.max = k === 'call' ? 2 : N === 1 ? 4 : Math.max(g.set.len === 40 ? 6 : 5, Math.min(8, D.length)); g.asker = (from + s.max) % D.length; ideas(g);
  }
  if (k === 'find') { put(g, x); s.by = turn(0); }
  if (k === 'clash') s.v = {}; if (k === 'theory') s.done = {}; if (k === 'debate') g.final = {};
  if (k === 'pick') s.v = null; if (k === 'reveal') { g.over = true; g.res = result(g); }
}
const keeper = g => { const s = g.s, L = live(g), by = s.q[s.n].by; s.keep = L.length === 1 ? by : L[(L.indexOf(by) + 1 + s.n % (L.length - 1)) % L.length]; if (s.keep === by && L.length > 1) s.keep = L[(L.indexOf(by) + 1) % L.length]; s.slot = null; s.bad = 0; };
const put = (g, e, at) => { if (!g.board.some(b => b.e === e)) g.board.push({ e, at: at ?? C(g).evidence[e].at }); };
/* two questions for the person who asks now: never one that has been shown before, first those that lead to a fact nobody has found */
function ideas(g) {
  const s = g.s, all = C(g).questions.map((q, i) => i).filter(i => C(g).questions[i][0] === s.x), open = all.filter(i => !g.facts.includes(C(g).questions[i][1]));
  if (s.wit < 0) { s.ideas = open; return; } const fresh = shuffle(open.filter(i => !g.used.includes(i))); s.ideas = fresh.concat(shuffle(open.filter(i => g.used.includes(i)))).slice(0, 2); g.used.push(...s.ideas);
}
const found = (g, f) => { if (!g.facts.includes(f)) g.facts.push(f); };
const factOf = (g, f) => { for (const [w, p] of Object.entries(C(g).people)) if (p.facts[f]) return [w, p, p.facts[f]]; };
function forward(g) { if (g.at + 1 < g.steps.length) enter(g, solo(g) && g.steps[g.at + 1][0] === 'debate' ? g.at + 2 : g.at + 1); }
function shared(g) { const s = g.s, q = s.q[s.n]; put(g, q.e, s.slot); if (++s.n >= s.q.length) forward(g); else { s.p = 'tell'; keeper(g); } }
export function act(g, i, k, v) {
  const s = g.s, E = C(g).evidence; if (!live(g).includes(i)) return false;
  if (s.k === 'share') {
    const q = s.q[s.n];
    if (k === 'told' && s.p === 'tell' && i === q.by) { s.p = 'place'; return true; }
    if (k === 'slot' && s.p === 'place' && i === s.keep && C(g).slots[+v]) { s.slot = +v; if (solo(g)) { if (s.slot === E[q.e].at) shared(g); else s.bad = 1; } else s.p = 'check'; return true; }
    if (k === 'right' && s.p === 'check' && i === q.by) { if (s.slot === E[q.e].at) shared(g); else { s.bad = 1; s.p = 'place'; } return true; }
    if (k === 'wrong' && s.p === 'check' && i === q.by) { s.bad = 1; s.p = 'place'; return true; }
  }
  if (s.k === 'talk' || s.k === 'call') {
    const F = C(g).people[s.x].facts;
    if (k === 'fact' && F[v] && i === s.wit) { if (g.facts.includes(v)) g.facts = g.facts.filter(f => f !== v); else found(g, v); return true; }
    if (k === 'solo' && s.wit < 0 && s.ideas.includes(+v)) { s.said = C(g).questions[+v][1]; found(g, s.said); s.n++; ideas(g); return true; }
    if (k === 'asked' && i === s.q[s.n % s.q.length] && s.n < s.max) { s.n++; ideas(g); return true; }
  }
  if (s.k === 'clash' && k === 'vote' && ['mistake', 'both', 'lie', 'unsure'].includes(v)) { if (s.open) return false; s.v[i] = v; if (live(g).every(j => s.v[j])) opened(g); return true; }
  if (s.k === 'pick' && k === 'call' && i === g.roles.lead && C(g).calls.includes(v)) { g.called = v; forward(g); return true; }
  if (s.k === 'theory' && k === 'theory') {
    if (s.done[i] || !v || !C(g).theories.some(t => t.id === v.t) || !['sure', 'think', 'maybe'].includes(v.c)) return false; const ok = [...new Set(Array.isArray(v.e) ? v.e : [])].filter(e => g.board.some(b => b.e === e) || g.facts.includes(e)).slice(0, 2); if (ok.length < 2) return false;
    s.done[i] = 1; g.pick[i] = { t: v.t, e: ok, c: v.c }; g.final[i] = v.t; return true;
  }
  if (s.k === 'debate' && k === 'final' && C(g).theories.some(t => t.id === v) && !s.open) { g.final[i] = v; if (live(g).every(j => g.final[j])) s.open = 1; return true; }
  return false;
}
export function host(g, k, v) {
  const s = g.s;
  if (k === 'next') { if (s.k === 'reveal') return false; if (s.k === 'clash' && !s.open && Object.keys(s.v).length) { opened(g); return true; } if (s.k === 'share') s.q.slice(s.n).forEach(q => put(g, q.e)); forward(g); return true; }
  if (k === 'skip' && s.k === 'share') { s.slot = C(g).evidence[s.q[s.n].e].at; shared(g); return true; }          // somebody's phone is off: the card goes straight on the board
  if (k === 'skip' && (s.k === 'talk' || s.k === 'call') && s.n < s.max) { s.n++; ideas(g); return true; }
  if (k === 'more') { g.t[g.t.off ? 'left' : 'end'] += 60000; return true; }
  if (k === 'pause') { if (g.t.off) { g.t.end = Date.now() + g.t.left; g.t.off = 0; } else { g.t.left = Math.max(0, g.t.end - Date.now()); g.t.off = 1; } return true; }
  return false;
}
/* somebody leaves: their cards, and the person they were playing, go to the others */
export function leave(g, i) {
  if (!live(g).includes(i) || live(g).length < 2) return false; g.gone.push(i); const s = g.s, L = live(g); g.sn++;
  for (const r of Object.keys(g.roles)) if (g.roles[r] === i) g.roles[r] = L[0];
  if (s.k === 'share') { s.q.slice(s.n).forEach((q, n) => { if (q.by === i) q.by = L[n % L.length]; }); if (s.keep === i || s.keep === s.q[s.n].by) keeper(g); if (s.p === 'check') s.p = 'place'; }
  if (s.k === 'talk' || s.k === 'call') { s.q = s.q.filter(x => x !== i); if (s.wit === i) { if (L.length === 1) s.wit = -1; else { s.wit = L.find(x => x !== g.roles.lead) ?? L[0]; s.q = L.filter(x => x !== s.wit); } } if (!s.q.length) s.q = L.filter(x => x !== s.wit); if (!s.q.length) { s.wit = -1; s.q = [...L]; } ideas(g); }
  delete g.final[i]; delete g.pick[i]; if (s.k === 'clash') { delete s.v[i]; if (!s.open && Object.keys(s.v).length && L.every(j => s.v[j])) opened(g); } if (s.k === 'find' && s.by === i) s.by = L[0];
  return true;
}
export function join(g, name) { g.names.push(name); const i = g.names.length - 1; g.was.push(0); g.ring.push(i); const s = g.s; if ((s.k === 'talk' || s.k === 'call') && s.wit >= 0) s.q.push(i); return i; }
const opened = g => { const s = g.s; s.open = 1; g.clash.push({ i: s.x, v: count(s.v, live(g)) }); };      // the votes are shown only when all of them are in
const count = (o, L) => L.reduce((r, i) => { if (o[i]) r[o[i]] = (r[o[i]] || 0) + 1; return r; }, {});
function result(g) {
  const c = C(g), L = live(g), F = count(g.final, L), max = Math.max(0, ...Object.values(F)), top = Object.keys(F).filter(k => F[k] === max && max), agreed = top.length === 1 && max * 2 > L.length ? top[0] : null;
  const P = L.map(i => g.pick[i]).filter(Boolean), fits = P.reduce((n, p) => n + p.e.filter(e => c.theories.find(t => t.id === p.t).fits.includes(e)).length, 0), of = P.length * 2;
  const fair = g.clash.length > 0 && g.clash.every(x => { const m = Math.max(...Object.values(x.v)); return (x.v.lie || 0) < m; });
  return { agreed, right: agreed === c.truth, fits, of, linked: of > 0 && fits * 2 >= of, fair, stars: (agreed === c.truth ? 1 : 0) + (of > 0 && fits * 2 >= of ? 1 : 0) + (fair ? 1 : 0) };
}
const cards = g => [...g.board].sort((a, b) => a.at - b.at).map(b => ({ id: b.e, at: b.at, h: C(g).evidence[b.e].h, kind: C(g).evidence[b.e].kind }));
const notes = g => g.facts.map(f => { const [w, p, x] = factOf(g, f); return { id: f, who: p.name, w, h: x[1] }; });
export function pub(g) {
  const s = g.s, c = C(g), lv = g.set.lv, L = live(g), o = { k: s.k, sn: g.sn, at: g.at, n: g.steps.length, title: c.title, place: c.place, lv: LEVELS[lv], len: g.set.len, names: g.names, gone: g.gone, roles: g.roles, solo: solo(g), over: g.over, t: g.t, now: Date.now(), slots: c.slots, board: cards(g), facts: notes(g) };
  const say = { share: 'share', talk: 'ask', call: 'ask', find: 'share', clash: 'clash', theory: 'theory', debate: 'theory' }[s.k]; if (say) o.say = c.say[say][lv];
  if (s.k === 'brief') o.brief = c.brief[lv];
  if (s.k === 'share') Object.assign(o, { p: s.p, by: s.q[s.n].by, keep: s.keep, slot: s.slot, bad: s.bad, c: [s.n + 1, s.q.length] });
  if (s.k === 'talk' || s.k === 'call') Object.assign(o, { who: c.people[s.x].name, role: c.people[s.x].role, wit: s.wit, ask: s.n < s.max ? s.q[s.n % s.q.length] : -1, nxt: s.n + 1 < s.max ? s.q[(s.n + 1) % s.q.length] : -1, c: [Math.min(s.n + 1, s.max), s.max], done: s.n >= s.max });
  if (s.k === 'find') Object.assign(o, { by: s.by, kind: c.evidence[s.x].kind, pic: !!c.evidence[s.x].pic, doc: c.evidence[s.x].doc ? c.receipt : null, tx: tx(g, c.evidence[s.x].tx) });
  if (s.k === 'clash') { const x = c.clashes[s.x], T = g.steps.filter(z => z[0] === 'clash'); Object.assign(o, { a: x.a, b: x.b, c: [T.findIndex(z => z[1] === s.x) + 1, T.length], voted: Object.keys(s.v).length, of: L.length, res: s.open ? count(s.v, L) : null }); }
  if (s.k === 'pick') o.calls = c.calls.map(k => ({ id: k, n: c.people[k].name }));
  if (s.k === 'theory' || s.k === 'debate' || s.k === 'reveal') o.theories = c.theories.map(t => ({ id: t.id, h: tx(g, t.tx) }));
  if (s.k === 'theory') { o.done = Object.keys(s.done).length; o.of = L.length; }
  if (s.k === 'debate') { o.first = count(Object.fromEntries(Object.entries(g.pick).map(([i, p]) => [i, p.t])), L); o.sure = count(Object.fromEntries(Object.entries(g.pick).map(([i, p]) => [i, p.c])), L); o.voted = Object.keys(g.final).length; o.of = L.length; o.res = s.open ? count(g.final, L) : null; }
  if (s.k === 'reveal') Object.assign(o, { truth: c.truth, solution: c.solution[lv], res: count(g.final, L), score: g.res, why: g.steps.filter(z => z[0] === 'clash').map(z => ({ a: c.clashes[z[1]].a, b: c.clashes[z[1]].b, why: c.clashes[z[1]].why[lv], v: (g.clash.find(x => x.i === z[1]) || {}).v || null })), missed: Object.entries(c.people).filter(([, p]) => !p.call && p.from <= g.set.len).flatMap(([, p]) => Object.entries(p.facts).filter(([f]) => !g.facts.includes(f)).map(([, x]) => `${p.name}: ${x[1]}.`)) });
  return o;
}
export function priv(g, i) {
  const s = g.s, c = C(g), lv = g.set.lv, o = { sn: g.sn, role: Object.keys(g.roles).find(r => g.roles[r] === i) || '' }; if (!live(g).includes(i)) return { sn: g.sn, out: 1 };
  if (s.k === 'share') { o.cards = s.q.map((q, n) => [q, n]).filter(([q, n]) => q.by === i && n >= s.n).map(([q]) => ({ id: q.e, kind: c.evidence[q.e].kind, tx: tx(g, c.evidence[q.e].tx) })); o.now = s.q[s.n].by === i; o.keep = s.keep === i; }
  if (s.k === 'talk' || s.k === 'call') {
    if (s.wit === i) o.wit = { name: c.people[s.x].name, role: c.people[s.x].role, facts: Object.entries(c.people[s.x].facts).map(([f, x]) => ({ f, when: x[0], tx: tx(g, x[2]), on: g.facts.includes(f) })) };
    else if (s.wit < 0) { o.solo = s.n < s.max ? s.ideas.map(q => ({ q, tx: tx(g, c.questions[q][2]) })) : []; o.said = s.said ? { q: '', tx: tx(g, c.people[s.x].facts[s.said][2]) } : null; }
    else if (s.n < s.max && s.q[s.n % s.q.length] === i) o.ideas = s.ideas.map(q => tx(g, c.questions[q][2]));
  }
  if (s.k === 'clash') o.v = s.v[i] || null; if (s.k === 'pick') o.pick = g.roles.lead === i; if (s.k === 'theory') o.done = !!s.done[i];
  if (s.k === 'debate' || s.k === 'reveal') { o.mine = g.pick[i] || null; o.final = g.final[i] || null; }
  return o;
}
/* who has something to do on their own phone at this moment */
export function due(g) {
  const s = g.s, L = live(g); if (s.k === 'share') return [s.p === 'place' ? s.keep : s.q[s.n].by]; if (s.k === 'talk' || s.k === 'call') return s.n < s.max ? [s.wit, s.q[s.n % s.q.length]].filter(i => i >= 0) : [];
  if (s.k === 'clash') return s.open ? [] : L.filter(i => !s.v[i]); if (s.k === 'pick') return [g.roles.lead]; if (s.k === 'theory') return L.filter(i => !s.done[i]); if (s.k === 'debate') return s.open ? [] : L.filter(i => !g.final[i]); return [];
}
