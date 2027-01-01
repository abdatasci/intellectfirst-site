/* IF Block Quest, Word Mine: the people of the island. They say what they need in their own words; the player digs things up, listens, and chooses
   what to give. A wrong thing is cleared up in the conversation and comes back. The right one is used at once: something is built or starts to live.
   There is no question window, no microphone and no voice service: every word is on the screen, and only saved recordings are heard.

     var V = BQVillage(K)      K: what game.js lends (scene, blocks, people, sounds, save)
     V.deal(level)             { reqs: what the people need, items: what lies in the blocks (two things more than anybody needs) }
     V.shape(H)                four flat squares for the people, and no step on the island higher than one block
     V.move(G), V.tick(dt)     the people move in; every frame
     V.meet(person), V.give(item), V.bye(), V.bag()

   Where the needs come from: errands.js (A1 to C2), the words of a course or unit (word stones for the village), or the picture words of Starters, Movers and Flyers. */
window.BQVillage = function (K) {
  'use strict';
  var T3 = window.THREE, $ = function (s) { return document.querySelector(s); }, N = K.N, shuffle = K.shuffle, esc = K.esc;
  var calm = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  var FOLK = [{ name: 'Maya', look: { skin: 2, shirt: 6, pants: 0, hat: 0 }, c: '#c2307f' }, { name: 'Leo', look: { skin: 0, shirt: 3, pants: 2, hat: 1 }, c: '#12734a' }, { name: 'Sofia', look: { skin: 1, shirt: 5, pants: 1, hat: 4 }, c: '#6a3fd0' }, { name: 'Noah', look: { skin: 3, shirt: 4, pants: 0, hat: 5 }, c: '#96590a' }];
  var PADS = [[-1, -1], [1, 1], [1, -1], [-1, 1]], MID = 6;
  var bare = function (t) { return t.replace(/^\+/, '').replace(/^(an?|some) /, ''); }, Up = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

  /* ---------------- what they say ---------------- */
  var BUT = ['Thank you, but ', 'Hmm, ', 'Oh, '], turn = 0, but = function () { return BUT[turn++ % BUT.length]; };
  function errand(r) {
    var many = r[0].charAt(0) === '+', name = r[0].replace(/^\+/, '');
    var it = { w: bare(r[0]), id: 'e:' + bare(r[0]), no: (many ? 'those are ' : 'that’s ') + name.replace(/^some /, '') + '. ' + r[1] };
    return { item: it, ask: [r[2]], more: r[3], need: r[4], thanks: r[5], act: r[6], wrong: function (x) { return [Up(but() + x.no), r[4]]; } };
  }
  /* a word of the course: the people carve words into stones. A wrong word is explained with its own meaning */
  var ASK = [function (d) { return ['I’m carving a word into this stone for the village, and I can’t think of it.', 'It means “' + d + '”.']; }, function (d) { return ['My grandmother used a lovely word yesterday, and now I’ve forgotten it.', 'It means “' + d + '”.']; }, function (d) { return ['I’m writing a letter to a friend, and I’m stuck in the middle of a sentence.', 'I need the word for “' + d + '”.']; }, function (d) { return ['The storm broke one of our word stones.', 'It was the word for “' + d + '”.']; }, function (d) { return ['The children asked me for a word, and I want to get it right.', 'What do we call this: “' + d + '”?']; }];
  var YES = ['Yes, that’s it: “*”!', 'Of course, “*”! Thank you!', 'That’s exactly the word I wanted: “*”.'];
  function stone(v, k) {
    var d = v.d.trim().replace(/[.;]$/, ''), gap = v.e ? v.e.replace(new RegExp(v.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*', 'i'), '_____') : '', says = ASK.map(function (f) { return f(d); }).filter(function (L) { return L.join(' ').toLowerCase().indexOf(noun(v.w)) < 0; }), it = { w: v.w, id: 'w:' + v.w, d: d, no: '“' + v.w + '” means “' + d + '”.', stone: true };
    return { item: it, ask: (says.length ? says : [['I need a word.', 'It means “' + d + '”.']])[k % (says.length || 1)], more: gap && gap !== v.e ? 'You can use it like this: “' + gap + '”' : 'It starts with “' + v.w.replace(/^(to|an?|the) /i, '').charAt(0) + '”.', need: 'I need the word for “' + d + '”.', thanks: YES[k % 3].replace('*', v.w) + (v.e ? ' ' + Up(v.e.trim()) : ''),
      wrong: function (x) { return [x.d ? but() + x.no : Up(but() + x.no), 'I need the word for “' + d + '”.']; } };
  }
  /* young learners: the thing is a picture. Starters hear its name; Movers and Flyers get a clue */
  var MANY = /^(boots|gloves|grapes|chips|jeans|glasses|sunglasses|trousers|stairs|scissors|noodles|vegetables|sweets|pyjamas|ice skates|roller skates)$/, SOME = /^(bread|butter|cheese|chocolate|rice|milk|juice|soup|jam|honey|salt|cereal|medicine|glue|ice cream)$/;
  var art = function (w) { return MANY.test(w) || SOME.test(w) ? 'some ' + w : (/^[aeiou]/i.test(w) && w !== 'uniform' ? 'an ' : 'a ') + w; }, is = function (w) { return (MANY.test(w) ? 'those are ' + w : SOME.test(w) ? 'that’s ' + w : 'that’s ' + art(w)) + '.'; };
  var KID = {
    animal: { ask: function (w) { return 'Where is my ' + w + '? I can’t find it!'; }, need: function (w) { return 'I want my ' + w + '.'; }, clue: 'I’m looking for an animal.', yes: function (w) { return 'My ' + w + ' is back! Thank you!'; } },
    food: { ask: function (w) { return 'I’m hungry! Can I have ' + art(w) + ', please?'; }, need: function (w) { return 'I want ' + art(w) + '.'; }, clue: 'I want something for lunch.', yes: function () { return 'Yum, yum! Thank you!'; } },
    clothes: { ask: function (w) { return 'I want to go out. Where ' + (MANY.test(w) ? 'are' : 'is') + ' my ' + w + '?'; }, need: function (w) { return 'I want my ' + w + '.'; }, clue: 'I need something to wear.', yes: function () { return 'Great! Do I look nice?'; } },
    vehicle: { ask: function (w) { return 'I want to see my friends. Can I have ' + art(w) + ', please?'; }, need: function (w) { return 'I want ' + art(w) + '.'; }, clue: 'I want to go on a trip.', yes: function () { return 'Let’s go! Thank you!'; } },
    home: { ask: function (w) { return 'This is my new house. Can I have ' + art(w) + ', please?'; }, need: function (w) { return 'I want ' + art(w) + '.'; }, clue: 'I need something for my house.', yes: function () { return 'Now my house is nice. Thank you!'; } },
    thing: { ask: function (w) { return 'Can you help me? I want ' + art(w) + '.'; }, need: function (w) { return 'I want ' + art(w) + '.'; }, clue: 'I need something. Can you help me?', yes: function () { return 'That’s it! Thank you!'; } }
  };
  function picture(q, level) {
    var k = KID[IFPic.group(q.w)], w = q.w, kid = level === 'Starters', it = { w: w, id: 'p:' + w, img: IFPic.pic(w), no: is(w) };
    return { item: it, q: q, ask: kid ? [k.ask(w)] : [k.clue, q.ask], more: kid ? 'Look at the pictures in your bag. Which one is ' + (MANY.test(w) || SOME.test(w) ? w : art(w)) + '?' : 'The first letter is “' + w.charAt(0) + '”.', need: kid ? k.need(w) : q.ask, thanks: k.yes(w), wrong: function (x) { return [Up(but() + x.no), kid ? k.need(w) : 'I need something else. ' + q.ask]; } };
  }
  /** New things first: what this device has seen longest ago, or never. */
  function fresh(list, id) { var S = K.SAVE.seen || {}; return shuffle(list).sort(function (a, b) { return (S[id(a)] || 0) - (S[id(b)] || 0); }); }
  function seen(id) { var S = K.SAVE.seen = K.SAVE.seen || {}; K.SAVE.turn = (K.SAVE.turn || 0) + 1; S[id] = K.SAVE.turn; K.persist(); }
  var noun = function (w) { return w.toLowerCase().replace(/^(to|an?|the|some) /, ''); };
  function words(list) {   // words with a clear meaning that does not say the word itself; every word and every meaning once
    var W = {}, D = {}; return list.filter(function (v) { var w = v.w.toLowerCase(), d = v.d.toLowerCase(), key = w.replace(/^(to|an?|the) /, ''); if (!v.d || v.w.length > 28 || W[w] || D[d] || d.indexOf(key) >= 0) return false; return (W[w] = D[d] = 1); });
  }
  function deal(level) {
    var R = [], i;
    if (K.isKid(level)) {
      var L = IFPic.pick(K.banks(), level, 200, { mix: [level === 'Starters' ? 'find' : 'clue'] }).filter(function (q) { return KID[IFPic.group(q.w)] && !/American/.test(q.ask); }), n = {};
      L.forEach(function (q) { var g = IFPic.group(q.w); if (R.length < 12 && (n[g] || 0) < 4 && !R.some(function (r) { return IFPic.clash(r.item.w, q.w); })) { n[g] = (n[g] || 0) + 1; R.push(picture(q, level)); } });
    } else {
      var own = words(K.vocab()), E = K.course() && own.length >= 4 ? [] : fresh(window.BQ_ERRANDS[level] || [], function (r) { return 'e:' + bare(r[0]); });
      if (own.length < 4) own = words(K.vocab(level)); own = fresh(own, function (v) { return 'w:' + v.w; });
      if (E.length) { E = E.slice(0, own.length >= 4 ? 8 : 12).map(errand); var S = own.filter(function (v) { return !E.some(function (r) { return noun(r.item.w) === noun(v.w); }); }).slice(0, 12 - E.length).map(stone), some = E.slice(0, 7).concat(S.slice(0, 3)); R = shuffle(E.length === 8 ? some : E.slice(0, 10)).concat(E.length === 8 ? [E[7]].concat(S.slice(3)) : E.slice(10)); }
      else { R = own.slice(0, 12).map(stone); if (R.length < 12) { var have = R.map(function (r) { return r.item.w; }); words(K.vocab(level)).some(function (v) { if (have.indexOf(v.w) < 0 && R.length < 12) { var x = stone(v, 0); x.extra = true; R.push(x); } return R.length >= 12; }); } }
    }
    var reqs = R.filter(function (r) { return !r.extra; }).slice(0, 10), B = shuffle(Object.keys(BUILD)); i = 0; reqs.forEach(function (r) { if (!r.act) r.act = B[i++ % B.length]; });
    return { reqs: reqs, items: shuffle(R.map(function (r) { return r.item; })) };
  }

  /* ---------------- the land ---------------- */
  var padOf = function (i, j) { var b = null; PADS.forEach(function (p, k) { var d = Math.max(Math.abs(i - (N / 2 + p[0] * MID)), Math.abs(j - (N / 2 + p[1] * MID))) - 3; if (!b || d < b.d) b = { k: k, d: d }; }); return b; };
  function shape(H) {
    var i, j, h = PADS.map(function (p) { return Math.max(2, Math.min(4, H[N / 2 + p[0] * MID][N / 2 + p[1] * MID])); }), P = [];
    for (i = 0; i < N; i++) { P.push([]); for (j = 0; j < N; j++) { var b = padOf(i, j); P[i].push(b.d <= 0); H[i][j] = Math.max(h[b.k] - Math.max(0, b.d), Math.min(h[b.k] + Math.max(0, b.d), H[i][j])); } }
    for (var go = true, t = 0; go && t < 40; t++) { go = false; for (i = 0; i < N; i++) for (j = 0; j < N; j++) { if (P[i][j]) continue; var m = Math.min(i ? H[i - 1][j] : 0, j ? H[i][j - 1] : 0, i < N - 1 ? H[i + 1][j] : 0, j < N - 1 ? H[i][j + 1] : 0) + 1; if (H[i][j] > m) { H[i][j] = m; go = true; } } }
  }
  var taken = function (i, j, r) { return padOf(i, j).d <= (r || 0); };

  /* ---------------- what can happen: blocks [x, y, z, width, height, depth, colour, name], one square of 3 x 3; the person stands on the +z side ---------------- */
  var WD = 0x9a6a3f, DK = 0x6b4528, CR = 0xf4e8d4, RD = 0xd6463f, BL = 0x3d7fd6, YE = 0xffcf3f, GR = 0x4db157, ST = 0x9aa1ad, WH = 0xffffff, LIT = 'lit', WET = 'wet';
  var sz = function (m, k, ky) { var s = m.userData.s; m.scale.set(s[0] * k, s[1] * (ky || k), s[2] * k); };
  var legs = function (y, a, b, c) { return [[-a, -b], [a, -b], [-a, b], [a, b]].map(function (p) { return [p[0], y / 2, p[1], .16, y, .16, c]; }); };
  var BUILD = {
    lamp: { b: [[0, .12, 0, .8, .24, .8, ST], [0, 1.3, 0, .2, 2.2, .2, DK], [0, 2.5, 0, .9, .16, .9, DK], [0, 2.15, 0, .55, .55, .55, LIT, 'glow'], [0, 2.75, 0, .4, .3, .4, DK]], live: function (p, t) { sz(p.glow[0], 1 + Math.sin(t * 3) * .05); } },
    fire: { b: [[-.5, .15, 0, .3, .3, .9, ST], [.5, .15, 0, .3, .3, .9, ST], [0, .15, -.5, .9, .3, .3, ST], [0, .15, .5, .9, .3, .3, ST], [0, .2, 0, .9, .2, .22, DK], [0, .3, 0, .22, .2, .9, DK], [0, .6, 0, .5, .5, .5, 0xff8a2a, 'f'], [.1, .95, .05, .32, .42, .32, LIT, 'f'], [0, 1.9, 0, .22, .22, .22, 0xdfe5ec, 's'], [0, 2.6, 0, .3, .3, .3, 0xdfe5ec, 's']], live: function (p, t) { p.f.forEach(function (m, i) { sz(m, 1, 1 + Math.sin(t * 9 + i * 2) * .3); m.rotation.y = t * 2; }); p.s.forEach(function (m, i) { var k = (t * .35 + i * .5) % 1; m.position.y = 1.3 + k * 2; sz(m, .5 + k); }); } },
    crops: { b: [[0, .1, 0, 2.5, .2, 2.5, 0x6e4529]].concat([-.8, 0, .8].reduce(function (L, x) { return L.concat([-.8, 0, .8].map(function (z) { return [x, .55, z, .3, .8, .3, GR, 'p']; }), [-.8, .8].map(function (z) { return [x + .14, .85, z + .1, .24, .24, .24, x ? RD : YE]; })); }, [])), live: function (p, t) { p.p.forEach(function (m, i) { m.rotation.z = Math.sin(t * 1.6 + i) * .09; }); } },
    well: { b: [[0, .35, -.7, 1.7, .7, .3, ST], [0, .35, .7, 1.7, .7, .3, ST], [-.7, .35, 0, .3, .7, 1.1, ST], [.7, .35, 0, .3, .7, 1.1, ST], [0, .45, 0, 1.1, .1, 1.1, WET], [-.75, 1.4, 0, .16, 1.5, .16, DK], [.75, 1.4, 0, .16, 1.5, .16, DK], [0, 2.2, -.35, 2, .16, .9, RD], [0, 2.2, .35, 2, .16, .9, RD], [0, 2.4, 0, 2, .22, .5, RD], [0, 1.35, 0, .34, .34, .34, WD, 'b']], live: function (p, t) { p.b[0].position.y = 1.1 + Math.sin(t * 1.2) * .35; } },
    hut: { b: [[0, .9, -.85, 2.3, 1.8, .3, CR], [-1, .9, 0, .3, 1.8, 2, CR], [1, .9, 0, .3, 1.8, 2, CR], [-.75, .9, .85, .8, 1.8, .3, CR], [.75, .9, .85, .8, 1.8, .3, CR], [0, 1.6, .85, .8, .4, .3, CR], [0, .7, .9, .68, 1.4, .1, DK], [.75, 1.1, 1.02, .36, .36, .06, LIT], [0, 1.95, 0, 2.7, .3, 2.4, RD], [0, 2.25, 0, 2, .3, 1.8, RD], [0, 2.55, 0, 1.2, .3, 1.1, RD], [.7, 2.7, -.4, .3, .7, .3, ST], [.7, 3.3, -.4, .22, .22, .22, 0xdfe5ec, 's']], live: function (p, t) { var k = t * .3 % 1; p.s[0].position.y = 3.2 + k * 1.6; sz(p.s[0], .6 + k); } },
    bell: { b: legs(2.3, .6, .6, DK).concat([[0, 2.4, 0, 1.6, .2, 1.6, RD], [0, 2.65, 0, 1, .3, 1, RD], [0, 1.8, 0, .6, .6, .6, YE, 'b'], [0, 1.42, 0, .78, .16, .78, YE, 'b'], [0, 1.26, 0, .18, .18, .18, DK, 'b']]), live: function (p, t) { p.b.forEach(function (m) { var a = Math.sin(t * 4) * .32, r = 2.3 - m.userData.y; m.position.x = Math.sin(a) * r; m.position.y = 2.3 - Math.cos(a) * r; m.rotation.z = a; }); } },
    flag: { b: [[0, .15, 0, .9, .3, .9, ST], [0, 1.9, 0, .14, 3.4, .14, WH]].concat([0, 1, 2, 3].map(function (i) { return [.24 + i * .34, 3.1, 0, .34, .9, .07, i % 2 ? YE : RD, 'w']; })), live: function (p, t) { p.w.forEach(function (m, i) { m.position.z = Math.sin(t * 5 - i * .9) * .06 * (i + 1); }); } },
    table: { b: legs(.8, .8, .5, DK).concat([[0, .86, 0, 2, .14, 1.3, WD], [0, .96, 0, 1.2, .06, .9, WH], [-.55, 1.1, .1, .4, .26, .3, 0xe0a04a], [0, 1.1, -.1, .5, .22, .5, CR], [0, 1.27, -.1, .5, .12, .5, 0xff8fb8], [.6, 1.12, .15, .22, .3, .22, BL], [-1.15, .3, 0, .4, .6, .9, WD], [1.15, .3, 0, .4, .6, .9, WD]]) },
    sheep: { b: [[-1.2, .4, 0, .12, .8, 2.3, WD], [1.2, .4, 0, .12, .8, 2.3, WD], [0, .4, -1.2, 2.5, .8, .12, WD], [-.85, .4, 1.2, .8, .8, .12, WD], [.85, .4, 1.2, .8, .8, .12, WD], [-.35, .55, -.2, .6, .5, .85, WH, 'a'], [-.35, .65, .34, .34, .34, .3, 0x3a3540, 'a'], [.5, .45, .2, .5, .42, .7, WH, 'c'], [.5, .55, .66, .28, .28, .26, 0x3a3540, 'c']], live: function (p, t) { var hop = function (m, a) { m.position.y = m.userData.y + Math.max(0, Math.sin(t * 3 + a)) * .22; }; p.a.forEach(function (m) { hop(m, 0); }); p.c.forEach(function (m) { hop(m, 2); }); } },
    balloon: { b: [[0, .4, 0, .8, .6, .8, WD, 'u'], [-.35, 1.1, 0, .05, 1, .05, DK, 'u'], [.35, 1.1, 0, .05, 1, .05, DK, 'u'], [0, 1.8, 0, 1, .5, 1, YE, 'u'], [0, 2.4, 0, 1.6, .8, 1.6, RD, 'u'], [0, 3, 0, 1.2, .5, 1.2, YE, 'u'], [0, 3.35, 0, .7, .25, .7, RD, 'u']], live: function (p, t, age) { var up = Math.min(1, age / 5), e = up * up * (3 - 2 * up); p.u.forEach(function (m) { m.position.y = m.userData.y + e * 3.2 + Math.sin(t * .9) * .25 * e; m.position.x = m.userData.x + Math.sin(t * .4) * .5 * e; }); } },
    tent: { b: [[-.75, .45, 0, .7, .9, 2.1, 0xf0a030], [.75, .45, 0, .7, .9, 2.1, 0xf0a030], [-.5, 1.05, 0, .6, .4, 2.1, 0xf7b94c], [.5, 1.05, 0, .6, .4, 2.1, 0xf7b94c], [0, 1.4, 0, .6, .36, 2.1, 0xf0a030], [0, .1, .2, .76, .14, 1.6, 0x5b7fd0], [0, .24, -.5, .6, .18, .4, WH], [0, 1.75, 1, .1, .5, .1, DK], [.2, 1.9, 1, .34, .2, .05, RD]] },
    tree: { b: [[0, .8, 0, .45, 1.6, .45, DK], [0, 2, 0, 2.1, .8, 2.1, 0x3b9a48], [0, 2.7, 0, 1.5, .7, 1.5, GR], [0, 3.2, 0, .8, .4, .8, 0x5fc268], [-.8, 1.8, 1.05, .26, .26, .26, RD], [.5, 2.2, 1.08, .26, .26, .26, RD], [1.08, 2, .2, .26, .26, .26, RD], [-.3, 2.7, .8, .26, .26, .26, RD], [.9, .15, .9, .6, .3, .5, WD], [.9, .36, .9, .44, .16, .36, RD]] },
    sign: { b: [[0, 1.1, 0, .2, 2.2, .2, DK], [.35, 1.9, .06, 1.3, .36, .12, WD], [-.35, 1.45, .06, 1.3, .36, .12, 0xb9854f], [1.08, 1.9, .06, .2, .2, .12, WD], [-1.08, 1.45, .06, .2, .2, .12, 0xb9854f], [0, .1, 0, .7, .2, .7, ST], [.35, 1.9, .14, .8, .06, .04, CR], [-.35, 1.45, .14, .8, .06, .04, CR]] },
    chest: { b: [[0, .4, 0, 1.5, .8, 1, WD], [0, .4, .51, .24, .8, .05, YE], [-.6, .4, .51, .14, .8, .05, DK], [.6, .4, .51, .14, .8, .05, DK], [0, .82, 0, 1.3, .08, .8, LIT], [-.3, .95, 0, .24, .24, .24, YE, 'g'], [.15, .95, .1, .24, .24, .24, BL, 'g'], [.4, .95, -.15, .24, .24, .24, RD, 'g'], [0, 1.25, -.5, 1.5, .8, .16, WD]], live: function (p, t) { p.g.forEach(function (m, i) { m.position.y = 1.1 + Math.abs(Math.sin(t * 2 + i)) * .3; m.rotation.y = t + i; }); } },
    tower: { b: [[0, .2, 0, 2.1, .4, 2.1, ST], [0, .9, 0, 1.6, 1, 1.6, CR], [0, 1.8, 0, 1.4, .8, 1.4, RD], [0, 2.6, 0, 1.25, .8, 1.25, CR], [0, 3.1, 0, 1.7, .2, 1.7, ST], [0, 3.5, 0, .8, .6, .8, LIT, 'glow'], [0, 3.95, 0, 1.3, .3, 1.3, RD], [0, .8, .82, .5, .9, .06, DK]], live: function (p, t) { p.glow[0].rotation.y = t * 1.5; sz(p.glow[0], 1 + Math.sin(t * 2) * .06); } }
  };
  var M_LIT, M_WET;
  /** One thing in the village. The pieces come down one after another; with reduced motion they are simply there. */
  function build(r, v) {
    var g = new T3.Group(), d = BUILD[r.act], s = v.sites.shift(), now = calm(); M_LIT = M_LIT || IFLook.mat({ color: 0xffe2a0, emissive: 0xffb84a, emissiveIntensity: 1.7 }); M_WET = M_WET || IFLook.mat({ color: 0x49b6e6, roughness: .15 });
    g.position.set(s[0], v.y, s[1]); g.rotation.y = Math.atan2(v.x - s[0], v.z - s[1]); K.scene().add(g); var P = {}, L = d.b.map(function (b, i) { var m = K.put(g, K.CUBE, b[6] === LIT ? M_LIT : b[6] === WET ? M_WET : K.mat(b[6]), b[0], b[1], b[2], [b[3], b[4], b[5]]); m.userData = { x: b[0], y: b[1], s: [b[3], b[4], b[5]], at: i * .09 }; m.visible = now; if (b[7]) (P[b[7]] = P[b[7]] || []).push(m); return m; });
    if (r.item.stone || r.item.img) { var big = !!r.item.img, pl = big ? K.picPlane(r.item.img, 1.5, '#ffcf3f') : K.textPlane(r.item.w, 2, .62, { bg: '#e9edf3', color: '#1b2333', border: '#8f96a3', size: 74 }), f = new T3.Group(); K.put(f, K.CUBE, K.mat(big ? WD : ST), 0, big ? .8 : .45, -.08, big ? [1.7, 1.7, .12] : [2.15, .8, .14]); pl.position.set(0, big ? .8 : .45, 0); f.add(pl); f.position.set(0, 0, 1.45); f.visible = now; f.userData = { at: L.length * .09, s: [1, 1, 1], y: 0 }; g.add(f); L.push(f); }
    L.forEach(function (m, i) { var n = d.b[i] && d.b[i][7]; if (n && d.live) m.userData.live = true; });
    var o = { g: g, L: L, P: P, live: d.live, act: r.act, item: r.item.w, t: 0, age: 0, n: 0, end: now ? 0 : L.length * .09 + .5, x: s[0], z: s[1], mesh: { position: new T3.Vector3(s[0], v.y + 1.4, s[1]) } }; V.built.push(o); if (now) settle(o); return o;
  }
  function settle(o) { o.ready = true; o.L.forEach(function (m) { var u = m.userData; m.visible = true; m.scale.set(u.s[0], u.s[1], u.s[2]); m.position.y = u.y; }); IFLook.merge(o.g, 1e4); }   // one mesh per colour group from now on; the moving parts stay free
  function grow(o, dt) {
    if (o.ready) { o.age += dt; if (o.live && !calm()) o.live(o.P, V.t, o.age); return; }
    o.t += dt; o.L.forEach(function (m) { var u = m.userData, k = Math.max(0, Math.min(1, (o.t - u.at) / .3)), q = .4 + .6 * k; if (!k) return; if (!m.visible) { m.visible = true; if (o.n++ % 2 === 0) K.beep('dig'); } m.scale.set(u.s[0] * q, u.s[1] * q, u.s[2] * q); m.position.y = u.y + (1 - k) * (1 - k) * 2.2; });
    if (o.t >= o.end) settle(o);
  }

  /* ---------------- the people ---------------- */
  var V = { deal: deal, shape: shape, taken: taken, built: [], folk: [], t: 0, who: null, yes: 0 };
  V.move = function (reqs) {
    V.built = []; V.folk = []; V.who = null; V.t = 0; V.yes = 0; V.bagOpen = false; draw();
    FOLK.forEach(function (f, k) {
      var q = PADS[k], x = q[0] * MID + .5, z = q[1] * MID + .5, y = K.height(x, z), g = K.person(f.look); g.position.set(x, y, z); g.scale.setScalar(1.06); K.scene().add(g);
      var tag = K.textPlane(f.name, 1.15, .36, { bg: f.c, color: '#ffffff', border: '#ffffff', size: 40 }); K.scene().add(tag);
      var mark = new T3.Group(), gold = K.mat(0xffcf3f, { emissive: 0xffa51e, emissiveIntensity: .9 }); K.put(mark, K.CUBE, gold, 0, .34, 0, [.17, .46, .17]); K.put(mark, K.CUBE, gold, 0, -.02, 0, [.17, .16, .17]); K.scene().add(mark);
      V.folk.push({ name: f.name, c: f.c, g: g, tag: tag, mark: mark, x: x, y: y, z: z, px: x, pz: z, turn: Math.atan2(x, z), hand: k % 2 ? 1 : -1, sites: [[2, 2], [2, -2], [-2, 2]].map(function (s) { return [x + s[0] * q[0], z + s[1] * q[1]]; }), reqs: reqs.filter(function (r, i) { return i % 4 === k; }), n: 0, work: null, met: false });
    });
  };
  var req = function (v) { return v.reqs[v.n] || null; };
  V.need = function (v) { var r = req(v); return r && r.heard ? r : null; };
  /** The person the player can talk to from here. */
  V.near = function (p) { var b = null, best = 2.5; V.folk.forEach(function (v) { var d = Math.hypot(v.g.position.x - p.x, v.g.position.z - p.z); if (d < best && Math.abs(v.y - p.y) < 1.6) { best = d; b = v; } }); return b && { v: b, d: best }; };
  /** Kids: where the arrow points. First to somebody who needs help, then to a block, then back to the person whose thing is in the bag. */
  V.goal = function (p) {
    var bag = K.bag(), best = null, far = 1e9, look = function (t) { V.folk.forEach(function (v) { var r = req(v); if (!r || !t(v, r)) return; var d = Math.hypot(v.x - p.x, v.z - p.z); if (d < far) { far = d; best = v; } }); };
    look(function (v, r) { return r.heard && bag.indexOf(r.item) >= 0; }); if (!best && !V.folk.some(function (v) { return V.need(v); })) look(function () { return true; }); return best && best.g.position;
  };
  V.tick = function (dt, p, cam) {
    V.t += dt; var still = calm();
    V.folk.forEach(function (v, i) {
      var g = v.g, w = v.work, tx = v.x, tz = v.z, talk = V.who === v, face = null, walk = 0;
      if (w) { var wx = (w.x - v.x) / 2.83, wz = (w.z - v.z) / 2.83; tx = v.x + wx * 1.1 - wz * 1.3 * v.hand; tz = v.z + wz * 1.1 + wx * 1.3 * v.hand; if (w.ready && w.age > (w.live ? 2.2 : 1)) v.work = null; }
      var dx = tx - v.px, dz = tz - v.pz, d = Math.hypot(dx, dz); if (d > .04) { var s = Math.min(d, dt * 2); v.px += dx / d * s; v.pz += dz / d * s; walk = 1; face = Math.atan2(-dx, -dz); }
      if (!walk && w) face = Math.atan2(-(w.x - v.px), -(w.z - v.pz)); else if (!walk && (talk || Math.hypot(p.x - v.px, p.z - v.pz) < 5)) face = Math.atan2(-(p.x - v.px), -(p.z - v.pz)); else if (!walk) face = v.turn;
      var t = face - g.rotation.y; while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI; g.rotation.y += t * Math.min(1, dt * 7);
      g.position.set(v.px, v.y + (still ? 0 : w && w.ready ? Math.abs(Math.sin(V.t * 7)) * .22 : 0), v.pz);
      var L = g.userData.legs, A = g.userData.arms, sw = walk ? Math.sin(V.t * 10) * .6 : 0; L[0].rotation.x = sw; L[1].rotation.x = -sw; A[0].rotation.x = -sw; A[1].rotation.x = sw;
      if (!still) { if (w && !w.ready && !walk) A[1].rotation.x = 1.2 + Math.sin(V.t * 13) * .9; else if (w && w.ready) A[0].rotation.x = A[1].rotation.x = 2.7; else if (talk && !walk) { A[0].rotation.x = Math.max(0, Math.sin(V.t * 2.6)) * .7; } else if (req(v) && !walk && !talk) A[1].rotation.z = 0, A[1].rotation.x = Math.max(0, Math.sin(V.t * .8 + i)) > .8 ? 2.4 + Math.sin(V.t * 9) * .3 : 0; }
      v.tag.position.set(v.px, v.y + 2.5, v.pz); v.tag.lookAt(cam.position); v.tag.visible = !talk;
      v.mark.visible = !!req(v) && !w && !talk; v.mark.position.set(v.px, v.y + 3 + (still ? 0 : Math.sin(V.t * 2.4 + i) * .1), v.pz); v.mark.rotation.y = still ? 0 : V.t * 1.4;
    });
    V.built.forEach(function (o) { grow(o, dt); });
    if (V.fly) fly(dt);
  };
  /** Nobody walks through people or buildings. */
  V.push = function (p) {
    var out = function (x, z, r) { var dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d >= r) return; if (d < .01) { dx = 1; dz = 0; d = 1; } var nx = x + dx / d * r, nz = z + dz / d * r; if (K.height(nx, nz) <= p.y + .6) { p.x = nx; p.z = nz; } };
    V.folk.forEach(function (v) { if (Math.abs(p.y - v.y) < 2) out(v.px, v.pz, .75); }); V.built.forEach(function (o) { if (p.y < o.mesh.position.y + 1) out(o.x, o.z, 1.55); });
  };
  /** Somebody between the camera and the new building? */
  var shade = function (w, a, p) { var dx = p.x - w.x, dz = p.z - w.z, on = dx * Math.sin(a) + dz * Math.cos(a), off = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)); return on > 0 && off < 1.3 ? (1.3 - off) * 4 : 0; };
  /** While two people talk the camera stands beside them, and looks at what is being built. The talk sits at the bottom (or the right) of the screen, so the picture moves the other way. */
  V.cam = function (p, free) {
    var v = V.who, w = v.show, P = T3.Vector3, mid = new P((p.x + v.px) / 2, v.y + 1.2, (p.z + v.pz) / 2), a0 = Math.atan2(p.x - v.px, p.z - v.pz), far = innerHeight > innerWidth ? 6.4 : 5.2, side = innerWidth > innerHeight && innerHeight < 520;
    if (w) { mid.set(w.x * .6 + v.px * .4, v.y + 1.5, w.z * .6 + v.pz * .4); far = innerHeight > innerWidth ? 8.5 : 6.5; a0 = Math.atan2(v.x - w.x, v.z - w.z); }
    if (!v.cam || v.cam.w !== w) { var best = -1, list = w ? [-v.hand * .75, -v.hand * 1.1, v.hand * .5, v.hand * 1.2, 0] : [1.25, -1.25, .8, -.8, .45, -.45, 0]; list.forEach(function (k, n) { var a = a0 + k, s = free(Math.sin(a) * .93, .37, Math.cos(a) * .93, far) - n * .1 - (w ? shade(w, a, p) : 0); if (s > best + .3) { best = s; v.cam = { w: w, a: a }; } }); }
    var a = v.cam.a, c = new P(mid.x + Math.sin(a) * far * .93, mid.y + far * .37, mid.z + Math.cos(a) * far * .93), R = new P(Math.cos(a), 0, -Math.sin(a)), look = mid.clone();
    if (side) look.addScaledVector(R, far * .32); else look.y -= far * (innerHeight > innerWidth ? .27 : .2); return { at: c, look: look };
  };

  /* ---------------- the conversation ---------------- */
  var box = $('#talk');
  function chip(x, k) { return '<button type="button" class="it' + (x.stone ? ' st' : '') + (x.img ? ' pc' : '') + '" data-it="' + k + '"' + (x.img ? ' aria-label="' + esc(x.w) + '"><img src="' + esc(x.img) + '" alt=""><span>' + (K.level() === 'Starters' ? '' : esc(x.w)) + '</span>' : '><i>' + (k < 9 ? k + 1 : '') + '</i>' + esc(x.w)) + '</button>'; }
  /** lines: what the person says. you: what the player has just said. */
  function draw(lines, you, done) {
    var v = V.who; document.body.classList.toggle('talking', !!v || !!V.bagOpen); if (!v && !V.bagOpen) { box.hidden = true; box.innerHTML = ''; return; }
    var bag = K.bag(), r = v && req(v), kid = K.isKid(K.level()); box.className = 'talk' + (kid ? ' kid' : ''); box.style.setProperty('--c', v ? v.c : '#0b1f3a');
    var say = '', own = '', acts = '';
    if (v) {
      say = lines.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
      if (done) acts = r ? '<button type="button" class="go" data-do="next">You’re welcome! Anything else?</button><button type="button" data-do="bye">You’re welcome! Bye!</button>' : '<button type="button" class="go" data-do="bye">You’re welcome! Bye!</button>';
      else if (r) { own = bag.length ? '<div class="own"><b>Your bag: what do you give?</b><div class="its">' + bag.map(chip).join('') + '</div></div>' : '<p class="emp">Your bag is empty. The glowing blocks have things in them.</p>'; acts = (r.asked ? '' : '<button type="button" data-do="more">Sorry, can you explain?</button>') + '<button type="button" data-do="bye">' + (bag.length ? 'I’ll come back. Bye!' : 'I’ll look for it. Bye!') + '</button>'; }
      else acts = '<button type="button" class="go" data-do="bye">Bye!</button>';
    } else {
      var N1 = V.folk.filter(V.need); own = (bag.length ? '<div class="its">' + bag.map(chip).join('').replace(/<button type="button"/g, '<span').replace(/<\/button>/g, '</span>') + '</div>' : '<p class="emp">Your bag is empty. The glowing blocks have things in them.</p>') + (N1.length ? '<ul>' + N1.map(function (q) { return '<li><b style="--c:' + q.c + '">' + q.name + '</b> ' + esc(req(q).need) + '</li>'; }).join('') + '</ul>' : '<p class="emp">Talk to the people with a yellow “!”. They need your help.</p>'); acts = '<button type="button" class="go" data-do="bye">Close</button>';
    }
    box.innerHTML = '<div class="head"><div class="who">' + (v ? v.name : 'My bag') + '</div>' + (you ? '<p class="you">' + esc(you) + '</p>' : '') + '</div><div class="say" aria-live="polite">' + say + '</div>' + own + '<div class="do">' + acts + '</div>'; box.hidden = false; box.scrollTop = 0;
    [].forEach.call(box.querySelectorAll('[data-it]'), function (b) { if (b.tagName === 'BUTTON') b.onclick = function () { V.give(bag[+b.dataset.it]); }; });
    [].forEach.call(box.querySelectorAll('[data-do]'), function (b) { b.onclick = function () { ({ bye: V.bye, next: function () { V.meet(v, true); }, more: V.more })[b.dataset.do](); }; });
  }
  V.meet = function (v, again) {
    if (V.fly) return; V.bagOpen = false; V.who = v; v.cam = v.show = null; var r = req(v), hi = v.met ? again ? [] : ['Hello again!'] : ['Hi! I’m ' + v.name + '.']; v.met = true; K.still();
    if (!r) return draw([v.work ? 'Look what we made!' : 'Everything is ready here. Thank you for your help!']);
    var old = r.heard; r.heard = true; r.asked = false; var words = old ? [r.need] : again ? [K.isKid(K.level()) ? 'Yes, please!' : 'Well, yes, there is one more thing.'].concat(r.ask) : r.ask.slice(); if (hi[0]) words[0] = hi[0] + ' ' + words[0]; draw(words); K.changed(); if (K.isKid(K.level())) K.say(r.ask[r.ask.length - 1]);
  };
  V.more = function () { var v = V.who, r = v && req(v); if (!r || V.fly) return; r.asked = true; draw([r.more], 'Sorry, can you explain?'); };
  V.bye = function () { if (V.fly) return; V.who = null; V.bagOpen = false; draw(); K.changed(); };
  V.bag = function () { if (V.who) return; V.bagOpen = !V.bagOpen; K.still(); draw(); };
  /** The thing goes from hand to hand where everybody can see it. A wrong one comes back, and the person says why. */
  V.give = function (item) {
    var v = V.who, r = v && req(v), p = K.player(); if (!r || V.fly || !item) return; var good = item === r.item, pl = item.img ? K.picPlane(item.img, .85, '#ffcf3f') : K.textPlane(item.w, 1.5, .5, { bg: item.stone ? '#e9edf3' : '#fffdf7', color: '#1b2333', border: item.stone ? '#8f96a3' : '#c9a24e', size: 46 });
    K.scene().add(pl); [].forEach.call(box.querySelectorAll('button'), function (b) { b.disabled = true; }); K.beep('jump');
    V.fly = { m: pl, t: 0, a: new T3.Vector3(p.x, p.y + 1.5, p.z), b: new T3.Vector3(v.px, v.y + 1.6, v.pz), good: good, r: r, item: item, v: v };
  };
  function fly(dt) {
    var f = V.fly; f.t += dt / (calm() ? .25 : .55); var k = Math.min(1, f.t), q = f.back ? 1 - k : k; f.m.position.lerpVectors(f.a, f.b, q); f.m.position.y += Math.sin(q * Math.PI) * .7; f.m.lookAt(K.camera().position); if (k < 1) return;
    if (!f.good && !f.back) { f.back = true; f.t = 0; f.r.missed = true; K.beep('bad'); draw(f.r.wrong(f.item), 'Is this what you need?'); [].forEach.call(box.querySelectorAll('button'), function (b) { b.disabled = true; }); return; }
    K.drop(f.m); V.fly = null; if (!f.good) { [].forEach.call(box.querySelectorAll('button'), function (b) { b.disabled = false; }); return; }
    var v = f.v, r = f.r; v.n++; V.yes++; seen(r.item.id); v.work = v.show = build(r, v);   // the camera stays with it until the conversation goes on
    K.beep('ok'); K.right(r, !r.missed); draw([r.thanks], 'Here you are!', true); K.say(r.item.w);
  }
  addEventListener('keydown', function (e) { if (!V.who && !V.bagOpen) return; if (e.code === 'Escape') { e.preventDefault(); V.bye(); } var n = '123456789'.indexOf(e.key); if (V.who && e.key.length === 1 && n >= 0) { var b = box.querySelector('button[data-it="' + n + '"]'); if (b && !b.disabled) b.click(); } });
  ['pointerdown', 'pointermove'].forEach(function (n) { box.addEventListener(n, function (e) { e.stopPropagation(); }); });
  V.close = function () { V.fly = null; V.who = null; V.bagOpen = false; draw(); };
  return V;
};
