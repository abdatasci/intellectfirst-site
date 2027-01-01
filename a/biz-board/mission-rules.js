/* The rules of the short mission games (City Tycoon, Money Map), without pictures. A game has rounds; in each round everybody
   gets their monthly money, makes one decision, negotiates one deal with a partner, and answers one surprise in the budget.
   Nobody can go out: when money is short the bank lends it, and the loan costs 10% each round. Everybody has a mission that they can reach. */
(function (root) {
  'use strict';
  var M = root.BBM = {}, shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  /* missions: how much is needed grows with the number of rounds */
  M.MISSIONS = [
    { id: 'save', n: 'Safe hands', d: function (G, v) { return 'Finish with $' + v.toLocaleString('en-US') + ' or more after your loans are paid back.'; }, need: function (r, g) { return M.data(g).cash - 100 + (g === 'city' ? 75 : 95) * r; }, have: function (p) { return p.cash - p.debt; } },
    { id: 'earn', n: 'Steady growth', d: function (G, v) { return 'Finish with $' + v.toLocaleString('en-US') + ' or more coming in every ' + M.data(G.game).unit + '.'; }, need: function (r, g) { return M.data(g).base + 70 * r; }, have: function (p) { return p.inc; } },
    { id: 'heart', n: function (g) { return g === 'city' ? 'Good neighbour' : 'A good life'; }, d: function (G, v) { return 'Finish with ' + v + ' or more ' + M.data(G.game).heart.toLowerCase() + ' points.'; }, need: function (r) { return 3 + 2 * r; }, have: function (p) { return p.heart; } }
  ];
  M.data = function (g) { return root.BBMDATA[g]; };
  /* about 80 seconds for each player and three minutes for the deals */
  M.rounds = function (min, n) { return Math.max(1, Math.min(4, Math.round((min - 2) / (n * 1.35 + 3)))); };
  M.make = function (o) {   // o: { game, players: [{name, ai, color}], min, lv (0 or 1) }
    var D = M.data(o.game), n = o.players.length, ms = shuffle([0, 1, 2]), jobs = shuffle(D.jobs), seen = o.seen || {}, order = function (L, k) { var ids = shuffle(L.map(function (_, i) { return i; })), s = seen[k] || []; return ids.filter(function (i) { return s.indexOf(L[i].id) < 0; }).concat(ids.filter(function (i) { return s.indexOf(L[i].id) >= 0; })); };
    var G = { v: 1, game: o.game, lv: o.lv ? 1 : 0, min: o.min, rounds: M.rounds(o.min, n), r: 0, step: 'start', turn: 0, deck: { decide: order(D.decide, 'decide'), deal: order(D.deal, 'deal'), budget: order(D.budget, 'budget') }, used: { decide: [], deal: [], budget: [] }, log: [], first: Math.floor(Math.random() * n) };
    G.players = o.players.map(function (p, i) { var j = jobs[i % jobs.length], m = M.MISSIONS[ms[i % 3]]; return { name: p.name, ai: !!p.ai, color: p.color, job: j[0], cash: D.cash + j[1], inc: D.base + j[2], heart: 1, debt: 0, deals: 0, mission: m.id, need: m.need(G.rounds, o.game) }; }); return G;
  };
  var draw = function (G, k) { if (!G.deck[k].length) G.deck[k] = shuffle(M.data(G.game)[k].map(function (_, i) { return i; })); var i = G.deck[k].shift(); G.used[k].push(M.data(G.game)[k][i].id); return i; };
  M.card = function (G, k, i) { return M.data(G.game)[k][i]; };
  M.mission = function (p) { return M.MISSIONS.filter(function (m) { return m.id === p.mission; })[0]; };
  M.who = function (G) { return (G.turn + G.first) % G.players.length; };
  var money = function (p, n) { p.cash += n; if (p.cash < 0) { p.debt += -p.cash; p.last = -p.cash; p.cash = 0; } };
  M.change = function (G, i, c) { var p = G.players[i]; p.last = 0; money(p, c[1]); p.inc += c[2]; p.heart = Math.max(0, p.heart + c[3]); return p.last; };
  M.repay = function (p, n) { n = Math.min(n, p.debt, p.cash); if (n <= 0) return 0; p.cash -= n; p.debt -= n; return n; };
  function payday(G) { G.pay = G.players.map(function (p) { var fee = Math.round(p.debt / 10); money(p, p.inc - fee); return [p.inc, fee]; }); }
  function pairs(G) { var L = shuffle(G.players.map(function (_, i) { return i; })), P = []; if (G.players.length === 2) L = G.r % 2 ? [G.first, 1 - G.first] : [1 - G.first, G.first]; while (L.length > 1) P.push({ s: L.shift(), b: L.shift(), c: draw(G, 'deal'), price: null }); if (L.length) P[0].m = L[0]; G.pairs = P; G.pi = 0; }
  /* go to the next step. start > pay > decide (everybody) > secret (every pair) > talk > price (every pair) > budget (everybody) > pay … > end */
  M.next = function (G) {
    var n = G.players.length;
    if (G.step === 'start' || (G.step === 'budget' && G.turn >= n - 1)) { if (G.r >= G.rounds) { G.step = 'end'; return G; } G.r++; G.step = 'pay'; payday(G); return G; }
    if (G.step === 'pay') { G.step = 'decide'; G.turn = 0; G.c = draw(G, 'decide'); G.done = null; return G; }
    if (G.step === 'decide' && G.turn < n - 1) { G.turn++; G.c = draw(G, 'decide'); G.done = null; return G; }
    if (G.step === 'decide') { pairs(G); G.step = 'secret'; return G; }
    if (G.step === 'secret') { if (G.pi < G.pairs.length - 1) G.pi++; else { G.step = 'talk'; G.pi = 0; } return G; }
    if (G.step === 'talk') { G.step = 'price'; G.pi = 0; return G; }
    if (G.step === 'price' && G.pi < G.pairs.length - 1) { G.pi++; return G; }
    if (G.step === 'price') { G.step = 'budget'; G.turn = 0; G.c = draw(G, 'budget'); G.done = null; return G; }
    if (G.step === 'budget') { G.turn++; G.c = draw(G, 'budget'); G.done = null; return G; } return G;
  };
  M.choose = function (G, k) { if ((G.step !== 'decide' && G.step !== 'budget') || G.done) return false; var o = M.card(G, G.step, G.c).o[k], i = M.who(G); if (!o) return false; var loan = M.change(G, i, o); G.done = { k: k, loan: loan, bonus: null }; return true; };
  /* the others liked the reason: one more point */
  M.agree = function (G, yes) { if (!G.done || G.done.bonus !== null) return false; G.done.bonus = yes ? 1 : 0; if (yes) G.players[M.who(G)].heart++; return true; };
  /* price: a number, or 0 for no deal */
  M.deal = function (G, price) {
    var P = G.pairs[G.pi], c = M.card(G, 'deal', P.c); if (G.step !== 'price' && G.step !== 'talk' || P.price !== null) return false; price = Math.max(0, Math.round(price) || 0); P.price = price; if (!price) return true;
    var s = G.players[P.s], b = G.players[P.b]; s.cash += price; M.change(G, P.b, ['', -price, c.inc, c.use]); s.heart++; s.deals++; b.deals++; if (P.m != null) G.players[P.m].heart++; P.fair = price >= c.low && price <= c.high; return true;
  };
  M.result = function (G) { return G.players.map(function (p, i) { var m = M.mission(p), h = m.have(p); return { i: i, have: h, need: p.need, ok: h >= p.need }; }); };
  /* the computer: it looks at its own mission, and it answers an offer */
  M.aiPick = function (G) { var p = G.players[M.who(G)], left = G.rounds - G.r + (G.step === 'decide' ? .5 : 0), O = M.card(G, G.step, G.c).o; var v = O.map(function (o) { return p.mission === 'save' ? o[1] + o[2] * left + o[3] * 5 : p.mission === 'earn' ? o[2] * 3 + o[1] / 6 : o[3] * 100 + o[1] / 20 + o[2] / 5; }); return v.indexOf(Math.max.apply(null, v)); };
  M.aiAnswer = function (G, P, price, tries) { var c = M.card(G, 'deal', P.c), sell = G.players[P.s].ai, room = c.high - c.low, want = sell ? c.low + room * Math.max(0, .55 - tries * .18) : c.high - room * Math.max(0, .55 - tries * .18); var ok = sell ? price >= want : price <= want; return { ok: ok, counter: Math.round(want / 10) * 10 + (sell && Math.round(want / 10) * 10 < c.low ? 10 : 0) }; };
})(typeof window === 'undefined' ? globalThis : window);
