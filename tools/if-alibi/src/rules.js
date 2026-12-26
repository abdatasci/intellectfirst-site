/* The rules of Alibi · One Evening, without pictures. Two suspects tell the story of one evening. In some games one hour of it is a lie. */
import { PLACES, CASES, SET, MAYBE } from './data.js';
import { rnd, mix } from '../../if-guest/src/rules.js'; export { rnd, mix };
export const ELSE = 4, FORGOT = 5;
export const game = o => { const g = { s: o.seed | 0, lvl: o.lvl, rounds: o.rounds, investigation:o.investigation===1?1:0, round: 0, over: 0, cases: [], was: o.names.map(() => 0), P: o.names.map((n, i) => ({ n, f: i, pts: 0 })) }; deal(g); return g; };
export function deal(g) {
  const L = SET[g.lvl]; g.round++; g.case = mix(g, CASES.map((_, i) => i).filter(i => !g.cases.includes(i)))[0]; g.cases.push(g.case); const c = CASES[g.case], P = mix(g, Object.keys(PLACES).filter(k => k !== c.p));
  const O = mix(g, g.P.map((_, i) => i)).sort((a, b) => g.was[a] - g.was[b]); g.sus = O.slice(0, 2); g.sus.forEach(i => g.was[i]++); const guilty = rnd(g) < .58;
  g.day = P.slice(0, L.stops).map(p => { const F = mix(g, [0, 1, 2, 3]).slice(0, L.facts).sort(); return { p, f: F, v: F.map(() => rnd(g) * 4 | 0) }; });
  g.lie = guilty ? rnd(g) * L.stops | 0 : -1; g.fake = P.slice(L.stops, L.stops + 3); g.told = null; if (guilty) g.day[g.lie] = { p: null, f: [], v: [] };
  g.step = 'case'; g.left = L.time; g.asked = []; g.i = 0; g.q = null; g.call = null; g.calls = []; g.verdict = null; g.hour = null; g.res = null; g.happy = null;
}
/* the suspects choose which place they will talk about instead of the truth */
export const invent = (g, p) => { const F = mix(g, [0, 1, 2, 3]).slice(0, SET[g.lvl].facts).sort(); g.day[g.lie] = { p, f: F, v: F.map(() => -1) }; g.told = p; };
export const max = g => Math.min(g.day.reduce((n,d)=>n+(d.f.length||SET[g.lvl].facts),0),SET[g.lvl].ask+(g.investigation?2:0));
export const open = g => g.day.map((d, h) => d.f.map((_, k) => k).filter(k => !g.asked.some(a => a.h === h && a.k === k)));
export const ask = (g, h, k) => { if (!open(g)[h].includes(k)) return 0; g.q = { h, k }; return 1; };
export const said = (g, v) => { if (g.step === 'one') { g.asked.push({ ...g.q, a: v, b: null }); g.q = null; if (g.asked.length >= max(g)) g.step = 'swap'; } else { g.asked[g.i].b = v; if (++g.i >= g.asked.length) g.step = 'call'; } };
/* same, different, or not clear */
export const cmp = x => x.b == null ? '' : x.a >= ELSE || x.b >= ELSE ? 'dk' : x.a === x.b ? 'same' : 'diff';
/* one phone call to one of the places. A true hour is usually confirmed; the lie never is */
export const call = (g, h) => { if(g.investigation && (g.calls||[]).some(c=>c.h===h))return false; if(g.investigation && (g.calls||[]).length>=2)return false; const d = g.day[h]; const sure = h !== g.lie && rnd(g) < .7; const L = d.f.map((_, k) => k), asked = L.filter(k => g.asked.some(a => a.h === h && a.k === k)); g.call = { h, k: sure ? mix(g, asked.length ? asked : L)[0] : -1, m: rnd(g) * MAYBE.length | 0 }; if(g.investigation)(g.calls||(g.calls=[])).push(g.call); return true; };
export function judge(g, did, hour) {
  const guilty = g.lie >= 0, right = did === guilty, add = g.P.map(() => 0); g.verdict = did; g.hour = did ? hour : null; const exact = right && did && hour === g.lie; g.P.forEach((_, i) => { if (g.sus.includes(i)) add[i] = did ? 0 : guilty ? 3 : 2; else add[i] = right ? 2 + exact : 0; });
  g.P.forEach((p, i) => { p.pts += add[i]; }); g.res = { guilty, right, exact, add }; g.step = 'truth';
}
export const clever = (g, i) => { if (g.happy != null) g.P[g.happy].pts--; g.happy = g.happy === i ? null : i; if (g.happy != null) g.P[i].pts++; };
export const next = g => { if (g.round >= g.rounds) { g.step = 'end'; g.over = 1; } else deal(g); };
export const rank = g => g.P.map((p, i) => ({ ...p, i })).sort((a, b) => b.pts - a.pts);
