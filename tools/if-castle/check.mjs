/* Checks every storm: doing nothing must fail, the model answer must be perfect, and no shorter answer may exist.  node check.mjs */
import { run, LINK, MA } from './src/rules.js'; import { LEVELS } from './src/levels.js';
const O = (link, ev, m, on = true) => ({ link, ev, m, on });
export const MODEL = { rain: [O('while', 'rain', 'pump')], tide: [O('before', 'wave', 'gate'), O('after', 'wave', 'gate', false)], glass: [O('before', 'hail', 'roof'), O('after', 'hail', 'roof', false), O('while', 'rain', 'pump')], mast: [O('before', 'bolt', 'mast'), O('after', 'bolt', 'mast', false)], fog: [O('while', 'fog', 'lamp'), O('while', 'rain', 'pump')], snow: [O('unless', 'rain', 'fire')], maybe: [O('before', 'wave', 'gate'), O('after', 'wave', 'gate', false), O('unless', 'sun', 'roof')], great: [O('while', 'fog', 'lamp'), O('while', 'rain', 'pump'), O('before', 'bolt', 'mast'), O('before', 'wave', 'gate'), O('after', 'wave', 'gate', false), O('unless', 'sun', 'roof')] };
let bad = 0; const rolls = L => L.ev.some(e => e.may) ? [0, 1, 2, 3].map(b => { const q = L.ev.map((e, i) => e.may ? i : -1).filter(i => i >= 0); return i => !!(b >> q.indexOf(i) & 1); }) : [() => true];
for (const L of LEVELS) {
  const R = rolls(L), ok = o => R.every(r => run(L, o, r).result(9, 1).perfect), none = R.map(r => run(L, [], r)), kinds = [...new Set(L.ev.map(e => e.k))], C = []; for (const l of L.links) for (const e of kinds) for (const m of L.ma) for (const on of [true, false]) C.push(O(l, e, m, on));
  const m = ok(MODEL[L.id]), one = C.filter(c => ok([c])).length; let two = 0; if (L.id !== 'great') for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) if (ok([C[i], C[j]])) { two++; if (two < 4) L.two = (L.two || '') + ` [${[C[i], C[j]].map(c => `${c.link} ${c.ev} ${c.m} ${c.on ? 1 : 0}`)}]`; }
  if (MODEL[L.id].length > L.par) { console.log('par too low', L.id); bad++; }
  console.log(L.id.padEnd(6), 'nothing:', none.map(s => s.hearts + 'h/' + s.boats.lost + 'b').join(' '), '| model', MODEL[L.id].length, m ? 'perfect' : 'FAILS ' + JSON.stringify(R.map(r => run(L, MODEL[L.id], r)).map(s => [s.hearts, s.boats, s.garden, s.log.filter(l => l.why).map(l => l.t + l.why)])), '| answers with 1:', one, 'with 2:', two, L.two || ''); if (!m) bad++;
}
process.exit(bad ? 1 : 0);
