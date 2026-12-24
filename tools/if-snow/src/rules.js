/* The rules of Snowed In, without pictures. Five days, five repairs. A few guests are secret saboteurs, and nobody is ever hurt or sent home. */
import { ROOMS, JOBS, CREW, FOUND } from './data.js'; import { rnd, mix } from '../../if-guest/src/rules.js'; export { rnd, mix };
export function game(o) {
  const N = o.names.length, g = { s: o.seed | 0, lvl: o.lvl, day: 0, over: 0, fixed: 0, broken: 0, log: [], P: o.names.map((n, i) => ({ n, f: i, bad: 0, job: '' })) }; mix(g, g.P).slice(0, CREW[N][0]).forEach(p => { p.bad = 1; }); const J = Object.keys(JOBS); let L = []; g.P.forEach(p => { if (!L.length) L = mix(g, J); p.job = L.pop(); });
  g.rooms = mix(g, Object.keys(ROOMS)).slice(0, 5); g.boss = rnd(g) * N | 0; g.lobby = -1; g.step = 'cards'; g.i = 0; return g;
}
export const bads = g => g.P.map((_, i) => i).filter(i => g.P[i].bad), size = g => CREW[g.P.length][1][g.day], room = g => ROOMS[g.rooms[g.day]], helper = g => g.want;
/* with many workers on days 4 and 5, one broken step is not enough */
export const need = g => size(g) >= 5 ? 2 : 1;
export const dawn = g => { const have = room(g).job.filter(j => g.P.some(p => p.job === j)); g.want = (have.length ? mix(g, have) : room(g).job)[0]; g.no = 0; g.team = []; g.step = 'report'; };
export const canGo = (g, i) => i !== g.lobby;
export const pick = (g, i) => { if (!canGo(g, i)) return; g.team = g.team.includes(i) ? g.team.filter(x => x !== i) : g.team.length < size(g) ? [...g.team, i] : g.team; };
export const agree = (g, yes) => { if (!yes && g.no < 2) { g.no++; g.boss = (g.boss + 1) % g.P.length; g.team = []; g.step = 'team'; return; } const T = mix(g, [0, 1, 2, 3, 4]); g.work = mix(g, g.team).map((p, k) => ({ p, k: T[k % 5], o: mix(g, [0, 1, 2]), a: null })); g.i = 0; g.step = 'work'; };
/* the answer 0 is the right one. A wrong answer breaks something, on purpose or not */
export const act = (g, a) => { g.work[g.i].a = a; if (++g.i >= g.work.length) finish(g); };
function finish(g) {
  const w = g.work.filter(x => x.a !== 0).length, ok = w < need(g), help = g.work.find(x => g.P[x.p].job === g.want); g[ok ? 'fixed' : 'broken']++; g.res = { ok, w, n: g.work.length, by: help ? help.p : -1, clue: null };
  if (help) { const B = bads(g).filter(i => i !== help.p), H = g.P.map((_, i) => i).filter(i => !g.P[i].bad && i !== help.p); if (B.length && H.length) { const two = mix(g, [mix(g, B)[0], mix(g, H)[0]]); g.res.clue = { k: mix(g, Object.keys(FOUND))[0], x: two[0], y: two[1] }; } }
  g.log.push({ r: g.rooms[g.day], ok, w, t: g.work.map(x => x.p) }); g.lobby = -1; g.step = 'result';
}
/* the guests choose somebody who stays in the lobby tomorrow, or nobody */
export const stay = (g, i) => { g.lobby = i; if (g.P.length - (i >= 0) < CREW[g.P.length][1][g.day + 1]) g.lobby = -1; next(g); };
export const done = g => g.fixed >= 3 || g.broken >= 3;
function next(g) { g.day++; g.boss = (g.boss + 1) % g.P.length; dawn(g); }
export const end = g => { g.win = g.fixed >= 3 ? 'guests' : 'bad'; g.over = 1; g.step = 'end'; };
