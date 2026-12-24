/* The thinking part. build.mjs wraps it, together with the Game Room's chess engine and search, in one function: IFBrain(post).
   It runs in a Web Worker, or in the page when a browser does not allow workers. It adds styles of play, plans in words and advice. */
/* global Chess, search, evalW, nm, deadline, post */
const W = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }, side = (fen, c) => { const p = fen.split(' '); p[1] = c; p[3] = '-'; return p.join(' '); };
const val = (g, me) => (me === 'w' ? 1 : -1) * evalW(g), time = ms => { deadline = Date.now() + ms; };
/* the best thing `me` could do now if it were their turn: a capture that really wins something, or checkmate */
function threat(fen, me) {
  let g; try { g = new Chess(side(fen, me)); } catch (e) { return null; } const foe = me === 'w' ? 'b' : 'w'; { const q = new Chess(side(fen, foe)); if (q.in_check()) return null; } const ms = g.moves({ verbose: true }); for (const m of ms) if (/#/.test(m.san)) return { k: 'mate', from: m.from, to: m.to, piece: m.piece, captured: m.captured };
  const base = val(g, me); let best = null; time(350); for (const m of ms) if (m.captured) { g.move(m); let v; try { v = -nm(g, 1, -Infinity, Infinity, 1); } catch (e) { v = -9999; } while (g.undo()); if (v - base > 80 && (!best || v > best.v)) best = { k: 'cap', from: m.from, to: m.to, piece: m.piece, captured: m.captured, v }; } return best;
}
const strip = m => m && { from: m.from, to: m.to, promotion: m.promotion, piece: m.piece, captured: m.captured, flags: m.flags, san: m.san };
const STYLE = {
  sofia: { d: 1, noise: 60, slip: .22, plan: 90 }, noah: { d: 2, noise: 25, slip: .1, plan: 55, like: m => m.piece === 'n' ? 18 : 0 }, leo: { d: 2, noise: 15, slip: .05, plan: 60, like: m => (m.san.includes('+') ? 30 : 0) + (m.piece === 'q' || m.piece === 'r' ? 10 : 0) + (m.captured ? 8 : 0) }, daniel: { d: 2, noise: 12, slip: .03, plan: 45 }, olivia: { d: 3, noise: 6, slip: 0, plan: 22 }
};
function choose(g, who, told, me) {
  const s = STYLE[who], ms = g.moves({ verbose: true }); let L = null; for (const m of ms) if (/#/.test(m.san)) return m; if (Math.random() < s.slip) { const q = ms.filter(m => !m.captured); if (q.length) return q[Math.random() * q.length | 0]; }
  for (let d = s.d; d > 0 && !L; d--) { time(d === 3 ? 1900 : 1500); try { L = search(g, d); } catch (e) { while (g.undo()); L = null; } } if (!L) return ms[Math.random() * ms.length | 0];
  for (const x of L) x.v += (s.like ? s.like(x.m) : 0) + Math.random() * s.noise; L.sort((a, b) => b.v - a.v); if (told) { const t = L.find(x => x.m.from === told.from && x.m.to === told.to); if (t && t.v > L[0].v - 90) return t.m; }
  // people here like to have a plan: among moves that are nearly as good, take one that threatens something
  if (!L[0].m.captured) for (const x of L.slice(0, 5)) { if (x.v < L[0].v - s.plan) break; g.move(x.m); const p = g.in_check() ? null : threat(g.fen(), me); g.undo(); if (p) return x.m; }
  return L[0].m;
}
function ask(q) {
  const g = new Chess(q.fen), me = g.turn(), out = { id: q.id };
  if (q.do === 'move') {
    const told = q.told && !q.told.bluff ? q.told : null; if (told && told.k !== 'go') { const t = threat(q.fen, me); out.saved = !(t && t.from === told.from && t.to === told.to) && !(g.moves({ verbose: true }).some(m => m.from === told.from && m.to === told.to && m.captured === told.captured && W[m.captured] > W[m.piece])); }
    const m = choose(g, q.who, told, me); out.m = strip(m); g.move({ from: m.from, to: m.to, promotion: m.promotion }); out.kept = !!(told && m.from === told.from && m.to === told.to);
    if (!g.game_over() && !g.in_check()) { out.plan = threat(g.fen(), me); if (q.who === 'daniel' && !out.plan && Math.random() < .6) out.plan = lie(g, me); if (!out.plan) { try { time(400); const h = new Chess(side(g.fen(), me)), t = search(h, 1).filter(x => !x.m.captured && x.m.piece !== 'k' && x.m.san !== 'O-O' && x.m.san !== 'O-O-O'); if (t.length) out.plan = { k: 'go', ...strip(t[0].m) }; } catch (e) { /* no plan to talk about */ } } }
  } else if (q.do === 'help') { const foe = me === 'w' ? 'b' : 'w'; out.danger = threat(q.fen, foe); for (let d = 3; d > 0 && !out.best; d--) { time(d === 3 ? 1800 : 1200); try { out.best = strip(search(new Chess(q.fen), d)[0].m); } catch (e) { /* try a shorter look */ } } if (!out.best) out.best = strip(g.moves({ verbose: true })[0]); }
  if (out.plan) out.plan.other = !/[pqk]/.test(out.plan.piece) && out.plan.piece === out.m.piece && out.plan.from !== out.m.to;
  post(out);
}
/* Daniel's bluff: a capture that is not possible now */
function lie(g, me) { const B = g.board(), mine = [], his = [], sq = (r, c) => 'abcdefgh'[c] + (8 - r); B.forEach((row, r) => row.forEach((p, c) => { if (!p || p.type === 'k') return; (p.color === me ? mine : his).push({ s: sq(r, c), t: p.type }); })); const legal = new Set(new Chess(side(g.fen(), me)).moves({ verbose: true }).map(m => PT(m.piece) + m.to)); const L = []; for (const a of mine) if (a.t !== 'p') for (const b of his) if (b.t !== 'p' && !legal.has(PT(a.t) + b.s)) L.push({ k: 'cap', from: a.s, to: b.s, piece: a.t, captured: b.t, bluff: 1 }); return L.length ? L[Math.random() * L.length | 0] : null; }
function PT(t) { return t + ':'; }
