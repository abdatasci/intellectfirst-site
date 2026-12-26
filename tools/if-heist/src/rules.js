/* IF Heist · the rules. No screen and no network here: the host's device keeps one game G and calls these functions.
     create(level, minutes, seed) → G        join(G, pid, name, now) → player        start(G)        tick(G, ms, now)
     input(G, player, message, now) → what happened, [{to: seat | 'c'+crew | 'all', k, …}]
     pub(G) → what everybody may see         view(G, player) → what only this player may see
   Time inside a game is G.el, milliseconds of play: it stops when the teacher pauses or the host's page is closed. */
import { PEOPLE, FINDS, DOORS, ROUTES, STONES, PLINTHS, EVIDENCE, homeAt, adaAt, REACH, RUN, ROBOTS, robotAt, seen, blocked, clear } from './map.js';
import { text, evidence, brief } from './content.js';
export const ROLES = { nav: 'Navigator', lang: 'Language Expert', obs: 'Observer', keep: 'Key Keeper' }, MAX = 28, SIGNS = ['▲', '●', '■', '★', '◆', '✚'], CALLS = ['I have a clue!', 'Come to me, please.', 'Wait a moment.', 'Well done!'];
const SPLIT = { 1: [['nav', 'lang', 'obs', 'keep']], 2: [['nav', 'keep'], ['lang', 'obs']], 3: [['nav', 'keep'], ['lang'], ['obs']], 4: [['nav'], ['lang'], ['obs'], ['keep']] }, AWAY = 20000, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/* Ada and the green ring stand nearer to the museum as soon as this crew has lifted its piece */
export const moved = c => c.held >= 0 || !!c.drop || !!c.done; const spot = (c, id) => id === 'ada' ? adaAt(moved(c)) : PEOPLE[id];
const rand = G => { G.seed = (G.seed + 0x6d2b79f5) | 0; let t = Math.imul(G.seed ^ G.seed >>> 15, 1 | G.seed); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (G, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(G) * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const newCrew = (G, id, art) => { const t = text(G.lv), R = {}; for (const r of ROUTES) { const F = FINDS.filter(f => f.route === r); R[r] = { talk: 0, by: -1, find: F[rand(G) * F.length | 0].id, key: 0, miss: 0, put: [], slip: 0, near: 0, words: mix(G, [...t.stones[r][0], t.stones[r][1]]) }; } return { id, R, doors: {}, tokens: 0, guide: 0, art, miss: 0, held: -1, drop: null, ev: [], obj: 0, done: 0, log: [] }; };

export function create(lv = 'B1', min = 12, seed = 1) { return { v: 1, lv, min, seed, ph: 'lobby', el: 0, len: min * 60000, run: false, players: [], crews: [], truth: 0 }; }
export function join(G, pid, name, now) {
  let p = G.players.find(q => q.pid === pid); if (p) { p.seen = now; p.on = true; return p; } if (G.players.length >= MAX || G.ph === 'end') return null;
  const base = String(name || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Player'; let n = base, i = 2; while (G.players.some(q => q.name.toLowerCase() === n.toLowerCase())) n = base.slice(0, 12) + ' ' + i++;
  p = { pid, seat: G.players.length, name: n, crew: -1, roles: [], x: 0, z: 0, r: Math.PI, on: true, seen: now, mv: 0, trail: [], card: null, eng: 0, team: 0, ok: 0, tried: 0, wait: 0, safe: 0 }; G.players.push(p);
  if (G.ph === 'play') { const s = G.crews.filter(c => !c.done).map(c => [crewOf(G, c).length, c]).sort((a, b) => a[0] - b[0])[0]; if (s && s[0] < 4) enter(G, p, s[1]); else if (G.crews.length < 7) { const free = PLINTHS.map(q => q.i).filter(q => !G.crews.some(c => c.art === q)), c = newCrew(G, G.crews.length, free[0]); G.crews.push(c); enter(G, p, c); } else enter(G, p, G.crews[0]); } return p;
}
export const crewOf = (G, c) => G.players.filter(p => p.crew === c.id);
const spawn = (p, i) => { p.x = -5 + (i % 5) * 1.6; p.z = 60.5 + (i % 3) * 1.7; p.r = Math.PI; p.trail = [[p.x, p.z]]; };
function enter(G, p, c) { p.crew = c.id; deal(G, c); spawn(p, p.seat); p.mv = G.el; }
/* roles are given once; a crew that grows shares them again */
function deal(G, c) { const m = crewOf(G, c), s = SPLIT[Math.min(4, m.length)]; m.forEach((p, i) => { p.roles = s[i % s.length].slice(); }); }
export function start(G) {
  if (G.ph !== 'lobby' || !G.players.length) return; const n = Math.ceil(G.players.length / 4), P = mix(G, G.players), arts = mix(G, PLINTHS.map(p => p.i)); G.truth = rand(G) * 3 | 0; G.len = G.min * 60000; G.crews = Array.from({ length: n }, (_, i) => newCrew(G, i, arts[i])); P.forEach((p, i) => { p.crew = i % n; spawn(p, i); p.mv = 0; }); G.crews.forEach(c => deal(G, c)); G.ph = 'play'; G.run = true; G.el = 0;
}
/* the work of a crewmate who has gone away is done by the others until they come back; their own role stays theirs */
export function rolesOf(G, p) { const m = crewOf(G, G.crews[p.crew]), here = m.filter(q => q.on), r = new Set(p.roles); if (here[0] === p) for (const q of m) if (!q.on) for (const x of q.roles) if (!here.some(h => h.roles.includes(x))) r.add(x); return r; }
const words = (G, p) => { const r = rolesOf(G, p); return r.has('lang') || r.has('obs'); }, near = (p, o, d = REACH + 1.2) => dist(p, o) <= d;
const say = (p, t, tone = 'info') => ({ to: p.seat, k: 'say', t, tone }), crewSay = (c, t, tone = 'good') => ({ to: 'c' + c.id, k: 'say', t, tone });
const points = (p, miss) => { const n = [100, 50, 20][Math.min(2, miss)]; p.eng += n; return n; };
const shared = (G, p) => crewOf(G, G.crews[p.crew]).filter(q => q.on).length > 1;

export function input(G, p, m, now) {
  p.seen = now; if (!p.on) p.on = true; if (G.ph !== 'play' || !G.run || p.crew < 0) return []; const c = G.crews[p.crew], out = [], t = text(G.lv);
  if (m.x != null) place(G, p, c, +m.x, +m.z, +m.r, m.back);
  if (m.k === 'close') { p.card = null; return out; }
  if (m.k === 'call') { if (CALLS[m.i] && G.el > (p.called || 0)) { p.called = G.el + 2500; out.push({ to: 'c' + c.id, k: 'call', s: p.seat, i: +m.i }); } return out; }
  if (c.done || (m.k !== 'use' && m.k !== 'ans')) return out;
  if (m.k === 'ans') return answer(G, p, c, m, out);
  if (G.el < p.wait) return out; const id = String(m.id), route = id.split(':')[1];
  if (id === 'ada') { const home = homeAt(moved(c)); if (!near(p, spot(c, 'ada'))) return out; if (c.held < 0) out.push(say(p, 'Ada: ' + brief(G.lv))); else { const away = crewOf(G, c).filter(q => q.on && !near(q, home, home.r + 5)); if (away.length) out.push(say(p, 'Ada: Wait for your crew! ' + away.map(q => q.name).join(' and ') + (away.length > 1 ? ' are' : ' is') + ' not here yet.')); else talkCard(G, p, c, 'ada', out); } return out; }
  if (PEOPLE[id]) { if (!near(p, PEOPLE[id])) return out; if (id === 'guide' ? c.guide : c.R[id].talk > 1) { out.push(say(p, PEOPLE[id].name + ': ' + (id === 'guide' ? 'Compare your three clues and choose one piece.' : 'I have told you all I know. Share your clues with your crew.'))); return out; } talkCard(G, p, c, id, out); return out; }
  if (/^ev:\d$/.test(id)) { const e = EVIDENCE[route]; if (!e || !near(p, e) || c.ev.includes(e.id)) return out; c.ev.push(e.id); c.obj += 60; p.team += 20; out.push(crewSay(c, p.name + ' found something for your notes: ' + evidence(G.lv, G.truth, e.id))); return out; }
  if (/^find:/.test(id)) {
    const f = FINDS.find(q => q.id === route), R = f && c.R[f.route]; if (!f || !near(p, f)) return out; if (R.key || c.doors[f.route]) { out.push(say(p, 'It is empty now.')); return out; }
    if (R.talk < 2) { out.push(say(p, 'It is locked with a word. ' + PEOPLE[f.route].name + ' may know more.')); return out; }
    if (c.tokens < 1) { out.push(say(p, 'You need a word token. Speak to someone in English to earn one.')); return out; }
    p.tried++; if (f.id !== R.find) { R.miss++; p.wait = G.el + 5000; out.push({ to: p.seat, k: 'bad', t: 'Nothing here. One part of the clue does not fit this place. Ask your crew to read both parts again.' }); return out; }
    p.ok++; c.tokens--; R.key = 1; c.obj += [150, 100, 60][Math.min(2, R.miss)]; p.eng += [40, 20, 10][Math.min(2, R.miss)]; out.push(crewSay(c, p.name + ' found the stone key! Now take it to the gallery door.')); return out;
  }
  if (/^stone:/.test(id)) {
    const i = +id.split(':')[2], R = c.R[route], d = DOORS.find(q => q.id === route); if (!R || !STONES[route][i] || !near(p, STONES[route][i]) || c.doors[route]) return out;
    if (!R.key) { out.push(say(p, 'The stones are asleep. First find the stone key for this door.')); return out; } if (!rolesOf(G, p).has('keep')) { out.push(say(p, 'Only the Key Keeper can touch the stones. Tell them which sign to press.')); return out; } if (c.tokens < 1) { out.push(say(p, 'You need a word token to wake the stones.')); return out; }
    if (shared(G, p) && crewOf(G, c).filter(q => q.on && near(q, d, 15)).length < 2) { out.push(say(p, 'The door listens for two voices. Wait for a crewmate.')); return out; } if (R.put.includes(i)) return out;
    const want = t.stones[route][0][R.put.length]; p.tried++; if (R.words[i] !== want) { const w = R.words[i], last = R.put.length ? R.words[R.put[R.put.length - 1]] : ''; R.slip++; R.put = []; p.wait = G.el + 1500; for (const q of crewOf(G, c)) out.push({ to: q.seat, k: q === p ? 'bad' : 'say', tone: 'bad', t: words(G, q) ? (last ? '“' + w + '” cannot come after “' + last + '” here.' : 'The sentence does not start with “' + w + '”.') + ' Start again.' : 'The stones went dark. Ask your crew for the order and start again.' }); return out; }
    p.ok++; R.put.push(i); if (R.put.length < 5) { out.push({ to: 'c' + c.id, k: 'tick' }); return out; }
    c.doors[route] = 1; c.tokens--; c.obj += [200, 160, 120][Math.min(2, R.slip)]; for (const q of crewOf(G, c)) if (q.on && near(q, d, 15)) { q.eng += [60, 40, 20][Math.min(2, R.slip)]; if (shared(G, q)) q.team += 50; } out.push(crewSay(c, 'The door is open! ' + t.stones[route][0].join(' '))); return out;
  }
  if (/^art:/.test(id)) {
    const a = PLINTHS[route]; if (!a || !near(p, a) || c.held >= 0 || c.drop) return out; if (!c.guide) { out.push(say(p, 'Speak to Iris first. She decides who may touch the art.')); return out; } if (!rolesOf(G, p).has('keep')) { out.push(say(p, 'Only the Key Keeper can lift the art. Tell them which one is yours.')); return out; }
    p.tried++; if (a.i !== c.art) { c.miss++; p.wait = G.el + 6000; out.push({ to: p.seat, k: 'bad', t: 'Iris: Not that one. It does not match all three clues. Read them to each other again.' }); return out; }
    p.ok++; c.tokens = Math.max(0, c.tokens - 1); c.held = p.seat; c.doors.clock = 1; c.obj += [250, 180, 120][Math.min(2, c.miss)]; p.eng += [40, 20, 10][Math.min(2, c.miss)]; out.push(crewSay(c, p.name + ' has the piece! The front door is open now. Ada is coming to meet you in front of the Clock Arcade. Go together, and stay out of the lamps.')); return out;
  }
  if (id === 'drop' && c.drop && near(p, c.drop) && rolesOf(G, p).has('keep')) { c.held = p.seat; c.drop = null; out.push(crewSay(c, p.name + ' is carrying the piece.')); }
  return out;
}
const source = (G, c, id) => { const t = text(G.lv); return id === 'ada' ? ['Well done! Look at your notes. What really happened?', [t.report[G.truth], ...t.report.filter((_, i) => i !== G.truth)], Array(2).fill('Your notes do not say that. Read them again with your crew.'), c.ev.length ? 'Your notes help you.' : 'You have no notes. Look round the city for them.', ''] : id === 'guide' ? t.guide[0] : t[id][c.R[id].talk]; };
function talkCard(G, p, c, id, out) {
  const busy = crewOf(G, c).find(q => q !== p && q.on && q.card && q.card.id === id && G.el - q.card.at < 45000 && near(q, spot(c, id), 8)); if (busy) { out.push(say(p, busy.name + ' is talking to ' + PEOPLE[id].name + '. Listen and help.')); return; }
  if (!p.card || p.card.id !== id || p.card.n !== (c.R[id] ? c.R[id].talk : 0)) p.card = { id, n: c.R[id] ? c.R[id].talk : 0, order: mix(G, [0, 1, 2]), out: [], miss: 0, why: '', at: G.el }; p.card.at = G.el; out.push({ to: p.seat, k: 'card' });
}
function answer(G, p, c, m, out) {
  const k = p.card; if (!k || G.el < (k.wait || 0) || !near(p, spot(c, k.id), 8)) return out; const s = source(G, c, k.id), i = k.order[m.i]; if (i == null || k.out.includes(i)) return out;
  if (c.R[k.id] ? c.R[k.id].talk !== k.n : k.id === 'guide' && c.guide) { p.card = null; return out; }
  p.tried++; if (i) { k.out.push(i); k.miss++; k.why = s[2][i - 1]; k.wait = G.el + 3000; out.push({ to: p.seat, k: 'bad', t: '' }); return out; }
  p.ok++; const got = points(p, k.miss), who = PEOPLE[k.id].name; p.card = null;
  if (k.id === 'ada') { c.done = G.el; c.obj += 300 + Math.round(200 * Math.max(0, 1 - G.el / G.len)); out.push(crewSay(c, 'Mission complete! The piece is safe with Ada.', 'win'), { to: 'all', k: 'home', c: c.id }); if (G.crews.every(q => q.done || !crewOf(G, q).some(x => x.on))) finish(G, out); return out; }
  c.tokens++; out.push({ to: p.seat, k: 'good', t: who + ': ' + s[4], n: got }); if (k.id === 'guide') { c.guide = 1; out.push(crewSay(c, 'Iris trusts you. Each of you has a clue about your piece.')); return out; }
  const R = c.R[k.id]; R.talk++; if (R.talk === 1) { R.by = p.seat; out.push(say(p, 'You earned a word token. ' + who + ' has one more thing to say' + (shared(G, p) ? '. Let a crewmate answer for a team bonus!' : '.'))); return out; }
  if (shared(G, p) && R.by !== p.seat) { p.team += 40; const q = G.players[R.by]; if (q) q.team += 40; } c.obj += 50; out.push(crewSay(c, who + ' gave your crew a clue in two parts. Read your parts to each other.')); return out;
}
/* a phone says where it is; the host checks that a person could have walked there */
function place(G, p, c, x, z, r, back) {
  if (!isFinite(x) || !isFinite(z)) return; if (isFinite(r)) p.r = r; const q = { x, z }, d = dist(p, q);
  if (blocked(x, z, c.doors, .2)) return; const home = back && G.el > p.safe && p.trail.some(t => Math.hypot(t[0] - x, t[1] - z) < 3);
  if (!home && (d > RUN * 1.25 * (G.el - p.mv) / 1000 + 2.5 || (d < 14 && !clear(p, q, c.doors)))) return; if (home) p.safe = G.el + 4000;
  p.x = x; p.z = z; p.mv = G.el; const l = p.trail[p.trail.length - 1]; if (!l || Math.hypot(l[0] - x, l[1] - z) > 2.5) { p.trail.push([x, z]); if (p.trail.length > 12) p.trail.shift(); }
}
function finish(G, out) { G.ph = 'end'; G.run = false; for (const p of G.players) p.card = null; out.push({ to: 'all', k: 'end' }); }
export function tick(G, ms, now) {
  const out = []; for (const p of G.players) { const on = now - p.seen < AWAY; if (p.on && !on) { p.on = false; p.card = null; const c = G.crews[p.crew]; if (c && c.held === p.seat && !c.done) { c.held = -1; c.drop = { x: p.x, z: p.z }; out.push(crewSay(c, p.name + ' lost the connection. The piece is waiting on the ground.', 'info')); } } p.on = on; }
  if (G.ph !== 'play' || !G.run) return out; G.el = Math.min(G.len, G.el + ms);
  for (const c of G.crews) if (!c.done) for (const r of ROUTES) { const R = c.R[r]; if (R.talk < 2 || R.key || R.near < 0) continue; const m = crewOf(G, c).filter(q => q.on), a = m.find(q => rolesOf(G, q).has('nav')), b = m.find(q => rolesOf(G, q).has('obs')); if (a && b && a !== b && dist(a, b) < 7) { R.near += ms; if (R.near > 4000) { R.near = -1; a.team += 50; b.team += 50; out.push(crewSay(c, 'You are sharing your clues. Team bonus!')); } } }
  if (G.el >= G.len) finish(G, out); return out;
}
export const scoreOf = (G, p) => p.eng + p.team + (G.crews[p.crew] ? G.crews[p.crew].obj : 0), crewScore = (G, c) => { const m = crewOf(G, c); return c.obj + Math.round(m.reduce((s, p) => s + p.eng + p.team, 0) / Math.max(1, m.length)); };
const stage = c => c.done ? 5 : c.held >= 0 || c.drop ? 4 : Object.keys(c.doors).length ? 3 : ROUTES.some(r => c.R[r].key) ? 2 : ROUTES.some(r => c.R[r].talk > 1) ? 1 : 0;
export function pub(G) { return { lv: G.lv, ph: G.ph, el: G.el, len: G.len, run: G.run, min: G.min, P: G.players.map(p => ({ s: p.seat, n: p.name, c: p.crew, on: p.on ? 1 : 0, pt: scoreOf(G, p), ok: p.ok, tr: p.tried })), C: G.crews.map(c => ({ id: c.id, st: stage(c), pt: crewScore(G, c), ev: c.ev.length, d: ROUTES.filter(r => c.doors[r]), h: c.held, g: c.drop ? [c.drop.x, c.drop.z] : 0, a: c.held >= 0 || c.drop || c.done ? c.art : -1, done: c.done })) }; }
export const spots = G => G.players.filter(p => p.crew >= 0).map(p => [p.seat, Math.round(p.x * 100), Math.round(p.z * 100), Math.round(p.r * 100)]);
/* what one player may know. Nothing about another crew, and no answers */
export function view(G, p) {
  const c = G.crews[p.crew]; if (!c) return { seat: p.seat, crew: -1 }; const r = rolesOf(G, p), t = text(G.lv), fill = s => s.replace('{me}', p.name), clues = [], arts = PLINTHS[c.art], crew = crewOf(G, c).map(q => ({ s: q.seat, n: q.name, r: q.roles, on: q.on }));
  for (const k of ROUTES) if (c.R[k].talk > 1 && !c.R[k].key && !c.doors[k]) { const f = FINDS.find(q => q.id === c.R[k].find); if (r.has('nav')) clues.push([k, 1, t.finds[k][f.a]]); if (r.has('obs')) clues.push([k, 2, t.finds[k][f.b]]); }
  const art = []; if (c.guide && c.held < 0 && !c.drop) { if (r.has('nav')) art.push(t.art[arts.kind]); if (r.has('lang')) art.push(t.art[arts.mat]); if (r.has('obs')) art.push(t.art[arts.mark]); }
  const stones = {}; for (const k of ROUTES) if (!c.doors[k]) { const R = c.R[k]; stones[k] = { key: R.key, put: R.put, w: R.key && words(G, p) ? R.words : null, m: R.key && r.has('lang') ? t.stones[k][2] : '' }; }
  const s = p.card && source(G, c, p.card.id); return { seat: p.seat, crew: c.id, x: p.x, z: p.z, r: p.r, own: p.roles, roles: [...r], mates: crew, tokens: c.tokens, talk: Object.fromEntries(ROUTES.map(k => [k, c.R[k].talk])), key: ROUTES.filter(k => c.R[k].key && !c.doors[k]), got: ROUTES.filter(k => c.R[k].key), guide: c.guide, held: c.held, stage: stage(c), clues, art, stones, ev: c.ev.map(i => [i, evidence(G.lv, G.truth, i)]), left: r.has('obs') ? EVIDENCE.map(e => e.id).filter(i => !c.ev.includes(i)) : [], brief: brief(G.lv), pts: scoreOf(G, p), eng: p.eng, team: p.team, obj: c.obj, ok: p.ok, tried: p.tried, done: c.done,
    card: s ? { id: p.card.id, say: fill(s[0]), o: p.card.order.map(i => ({ t: fill(s[1][i]), out: p.card.out.includes(i) })), why: p.card.why, tip: crewOf(G, c).length === 1 || p.card.id === 'ada' ? s[3] : '', wait: Math.max(0, (p.card.wait || 0) - G.el) } : null,
    /* the Language Expert hears a crewmate's conversation and can help */
    help: r.has('lang') && !p.card ? (q => { if (!q) return null; const h = source(G, c, q.card.id); return { who: q.name, say: h[0].replace('{me}', q.name), tip: h[3] }; })(crewOf(G, c).find(q => q !== p && q.card && q.card.id !== 'ada')) : null };
}
export const caught = (G, p, t) => ROBOTS.some(r => seen(robotAt(r, t), p.x, p.z));
