/* IF Word Tiles — an original crossword tile game for the English class (like Scrabble, with IF's own board, letter
   values and tiles). 2–4 players on one screen (pass and play, e.g. on the projector) or 1 player against the computer.
   Words are checked against an English word list (SCOWL, levels 10–60: common words, no names; see WORDLIST-COPYRIGHT.txt).
   Class extras: every word links to a dictionary, and "Sentence bonus" (optional) gives +5 when the player says a
   sentence with their word and the class agrees. Director, 10 Dec 2026. */
(function () {
  'use strict';
  var N = 15, C = 7, RACK = 7, BINGO = 40, SENT = 5;
  var MISSIONS = [
    {n:'Word builder',d:'Create a word of five letters or more.',check:function(t,e){return e.words.some(function(w){return w.w.length>=5;});}},
    {n:'Crossfire',d:'Form two or more valid words in one move.',check:function(t,e){return e.words.length>=2;}},
    {n:'Rare find',d:'Place a J, Q, X or Z tile.',check:function(t,e){return Object.keys(t).some(function(k){return /[jqxz]/.test(t[k].l)&&!t[k].b;});}},
    {n:'Big step',d:'Place four or more tiles in the same move.',check:function(t,e){return Object.keys(t).length>=4;}}
  ];
  function mission(){return G&&G.opt&&G.opt.missions?MISSIONS[Math.floor(G.log.length/G.players.length)%MISSIONS.length]:null;}
  function missionBonus(t,e){var m=mission();return m&&e.ok&&m.check(t,e)?8:0;}
  // IF letter values and tile counts (100 tiles, 2 blanks)
  var VAL = { a: 1, b: 3, c: 2, d: 2, e: 1, f: 4, g: 3, h: 3, i: 1, j: 9, k: 5, l: 1, m: 2, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 2, v: 5, w: 4, x: 8, y: 3, z: 10 };
  var CNT = { a: 9, b: 2, c: 3, d: 4, e: 12, f: 2, g: 3, h: 3, i: 8, j: 1, k: 1, l: 4, m: 3, n: 6, o: 8, p: 2, q: 1, r: 6, s: 5, t: 6, u: 3, v: 2, w: 2, x: 1, y: 2, z: 1, '?': 2 };
  // IF board: one eighth of it, mirrored eight ways. 3W/2W = word ×3/×2, 3L/2L = letter ×3/×2
  var OCT = { '0,3': '3W', '1,7': '3W', '3,7': '2L', '0,0': '2L', '1,1': '2W', '2,2': '2W', '4,4': '2W', '6,6': '2L', '5,5': '2L', '3,3': '3L', '1,5': '3L', '5,7': '3L', '0,7': '2L', '2,6': '2L' };
  var BONUS = {};
  Object.keys(OCT).forEach(function (k) {
    var r = +k.split(',')[0], c = +k.split(',')[1], m = N - 1;
    [[r, c], [c, r], [m - r, c], [r, m - c], [m - r, m - c], [c, m - r], [m - c, r], [m - c, m - r]].forEach(function (p) { BONUS[p[0] * N + p[1]] = OCT[k]; });
  });
  BONUS[C * N + C] = 'ST';

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var toast = function (t, bad) { var el = $('#toast'); el.textContent = t; el.className = 'toast show' + (bad ? ' bad' : ''); clearTimeout(toast.t); toast.t = setTimeout(function () { el.className = 'toast'; }, 2600); };

  var DICT = null, BYLEN = null;
  function loadDict() {
    return fetch('words.txt?v=1').then(function (r) { return r.text(); }).then(function (t) {
      DICT = new Set(t.split('\n').filter(Boolean)); BYLEN = {};
      DICT.forEach(function (w) { (BYLEN[w.length] = BYLEN[w.length] || []).push(w); });
    });
  }

  /* ---------- state ---------- */
  var G = null;   // { players:[{name, ai, rack:[{l,b}], score}], bag:[], board:[{l, b(blank)}|null], turn, passes, log:[], opt:{sentence, level}, over }
  var place = [];  // tiles placed this turn: { i (rack index), cell, l, b }
  var sel = -1;    // selected rack index
  function save() { try { localStorage.setItem('wordtiles', JSON.stringify(G)); } catch (e) {} }
  function bagNew() { var b = []; Object.keys(CNT).forEach(function (l) { for (var i = 0; i < CNT[l]; i++) b.push(l); }); return shuffle(b); }
  function draw(p) { while (p.rack.length < RACK && G.bag.length) p.rack.push(G.bag.pop()); }
  function start(players, opt) {
    G = { players: players.map(function (p) { return { name: p.name, ai: !!p.ai, rack: [], score: 0 }; }), bag: bagNew(), board: new Array(N * N).fill(null), turn: 0, passes: 0, log: [], opt: opt, over: false, first: true };
    G.players.forEach(draw); place = []; sel = -1; pos = null; save(); play();
  }
  var cur = function () { return G.players[G.turn]; };

  /* ---------- rules ---------- */
  var at = function (r, c, extra) { if (r < 0 || c < 0 || r >= N || c >= N) return null; var i = r * N + c; return G.board[i] || (extra && extra[i]) || null; };
  // check a move: tiles = { cell: {l, b} }. Returns { ok, words:[{w, score, cells}], score, why }
  function evaluate(tiles) {
    var cells = Object.keys(tiles).map(Number);
    if (!cells.length) return { ok: false, why: 'Put some tiles on the board first.' };
    var rows = cells.map(function (i) { return Math.floor(i / N); }), cols = cells.map(function (i) { return i % N; });
    var sameR = rows.every(function (r) { return r === rows[0]; }), sameC = cols.every(function (c) { return c === cols[0]; });
    if (!sameR && !sameC) return { ok: false, why: 'All your tiles must be in one row or one column.' };
    var horiz = cells.length === 1 ? null : sameR;
    if (G.first && cells.indexOf(C * N + C) < 0) return { ok: false, why: 'The first word must cover the ★ in the middle.' };
    // no gaps along the line
    if (cells.length > 1) {
      var lo = Math.min.apply(null, horiz ? cols : rows), hi = Math.max.apply(null, horiz ? cols : rows);
      for (var k = lo; k <= hi; k++) if (!at(horiz ? rows[0] : k, horiz ? k : cols[0], tiles)) return { ok: false, why: 'There is a gap in your word.' };
    }
    var words = [], seen = {};
    function wordAt(r, c, dr, dc) {
      while (at(r - dr, c - dc, tiles)) { r -= dr; c -= dc; }
      var w = '', s = 0, mul = 1, cl = [], hasNew = false;
      while (at(r, c, tiles)) {
        var i = r * N + c, t = at(r, c, tiles), v = t.b ? 0 : VAL[t.l], isNew = !!tiles[i] && !G.board[i];
        if (isNew) { hasNew = true; var bb = BONUS[i]; if (bb === '2L') v *= 2; else if (bb === '3L') v *= 3; else if (bb === '2W' || bb === 'ST') mul *= 2; else if (bb === '3W') mul *= 3; }
        w += t.l; s += v; cl.push(i); r += dr; c += dc;
      }
      return { w: w, score: s * mul, cells: cl, hasNew: hasNew };
    }
    function add(x) { if (x.w.length < 2) return; var key = x.cells.join(','); if (seen[key]) return; seen[key] = 1; words.push(x); }
    var dirs = horiz === null ? [[0, 1], [1, 0]] : horiz ? [[0, 1]] : [[1, 0]];
    dirs.forEach(function (d) { add(wordAt(rows[0], cols[0], d[0], d[1])); });
    cells.forEach(function (i) { var r = Math.floor(i / N), c = i % N; (horiz === null ? [] : horiz ? [[1, 0]] : [[0, 1]]).forEach(function (d) { add(wordAt(r, c, d[0], d[1])); }); });
    if (!words.length) return { ok: false, why: 'A word needs at least two letters.' };
    if (!G.first) {
      var touches = words.some(function (x) { return x.cells.some(function (i) { return !!G.board[i]; }); });
      if (!touches) return { ok: false, why: 'Your word must join a word already on the board.' };
    }
    var bad = words.filter(function (x) { return !DICT.has(x.w); });
    var score = words.reduce(function (a, x) { return a + x.score; }, 0) + (cells.length === RACK ? BINGO : 0);
    if (bad.length) return { ok: false, bad: bad.map(function (x) { return x.w.toUpperCase(); }), why: 'Not in the word list: ' + bad.map(function (x) { return x.w.toUpperCase(); }).join(', '), words: words, score: score };
    return { ok: true, words: words, score: score, bingo: cells.length === RACK };
  }

  /* ---------- computer player: tries every row and column, the best-scoring legal word wins ---------- */
  function aiMove(p, level) {
    var rack = p.rack.slice(), letters = rack.filter(function (x) { return x !== '?'; }), blanks = rack.length - letters.length, moves = [];
    var rc = {}; letters.forEach(function (l) { rc[l] = (rc[l] || 0) + 1; });
    for (var line = 0; line < 2 * N; line++) {
      var horiz = line < N, idx = line % N, cellsOf = function (k) { return horiz ? idx * N + k : k * N + idx; };
      var pat = []; for (var k = 0; k < N; k++) { var t = G.board[cellsOf(k)]; pat.push(t ? t.l : null); }
      var lineHas = pat.some(Boolean); if (!lineHas && !G.first) {
        // an empty line can still be used if a placed tile touches a neighbour line
        var near = false; for (k = 0; k < N && !near; k++) { var r0 = horiz ? idx : k, c0 = horiz ? k : idx; near = !!(at(r0 - 1, c0) || at(r0 + 1, c0) || at(r0, c0 - 1) || at(r0, c0 + 1)); }
        if (!near) continue;
      }
      if (G.first && !(horiz && idx === C)) continue;
      for (var len = 2; len <= Math.min(N, 15); len++) {
        var list = BYLEN[len]; if (!list) continue;
        for (var s = 0; s + len <= N; s++) {
          if (s > 0 && pat[s - 1]) continue; if (s + len < N && pat[s + len]) continue;
          var fixed = 0, empty = 0; for (k = s; k < s + len; k++) { if (pat[k]) fixed++; else empty++; }
          if (!empty || empty > rack.length) continue;
          if (!G.first && !fixed) { var adj = false; for (k = s; k < s + len && !adj; k++) { var rr = horiz ? idx : k, cc = horiz ? k : idx; adj = horiz ? !!(at(rr - 1, cc) || at(rr + 1, cc)) : !!(at(rr, cc - 1) || at(rr, cc + 1)); } if (!adj) continue; }
          if (G.first && !(s <= C && C < s + len)) continue;
          for (var wi = 0; wi < list.length; wi++) {
            var w = list[wi], ok = true, need = {}, nb = 0;
            for (k = 0; k < len; k++) { var ch = w.charCodeAt(k), pk = pat[s + k]; if (pk) { if (pk.charCodeAt(0) !== ch) { ok = false; break; } } else { var L = w[k]; need[L] = (need[L] || 0) + 1; if (need[L] > (rc[L] || 0)) { nb++; if (nb > blanks) { ok = false; break; } } } }
            if (!ok) continue;
            var tiles = {}, used = {}; for (k = 0; k < len; k++) if (!pat[s + k]) { var L2 = w[k]; used[L2] = (used[L2] || 0) + 1; tiles[cellsOf(s + k)] = { l: L2, b: used[L2] > (rc[L2] || 0) }; }
            var ev = evaluate(tiles); if (ev.ok) moves.push({ tiles: tiles, score: ev.score + missionBonus(tiles,ev), ev: ev });
            if (moves.length > 4000) break;
          }
        }
      }
    }
    if (!moves.length) return null;
    moves.sort(function (a, b) { return b.score - a.score; });
    if (level === 'easy') return moves[Math.floor(moves.length * (.25 + Math.random() * .35))] || moves[moves.length - 1];
    if (level === 'normal') return moves[Math.floor(Math.random() * Math.min(5, moves.length)) + Math.floor(moves.length * .15)] || moves[0];
    return moves[0];
  }

  /* ---------- turns ---------- */
  function commit(tiles, ev, who) {
    var p = cur();
    Object.keys(tiles).forEach(function (i) { G.board[i] = tiles[i]; var k = p.rack.indexOf(tiles[i].b ? '?' : tiles[i].l); if (k >= 0) p.rack.splice(k, 1); });
    var extra=missionBonus(tiles,ev); p.score += ev.score+extra; G.first = false; G.passes = 0;
    G.log.unshift({ p: G.turn, words: ev.words.map(function (x) { return x.w; }), score: ev.score, mission: extra, bingo: ev.bingo });
    draw(p);
    if (!p.rack.length && !G.bag.length) return finish();
    if (G.opt.sentence && !p.ai) return sentence(ev.words[0].w, next); else next();
  }
  function next() { place = []; sel = -1; G.turn = (G.turn + 1) % G.players.length; save(); play(); }
  function pass(why) { G.passes++; G.log.unshift({ p: G.turn, pass: why || 'passed', score: 0 }); place = []; if (G.passes >= 2 * G.players.length) return finish(); next(); }
  function finish() {
    var out = G.players.filter(function (p) { return !p.rack.length; })[0], left = 0;
    G.players.forEach(function (p) { var v = p.rack.reduce(function (a, l) { return a + (l === '?' ? 0 : VAL[l]); }, 0); p.score -= v; left += v; });
    if (out) out.score += left;
    G.over = true; save(); play();
  }
  function sentence(w, then) {
    modal('<h2>💬 Sentence bonus</h2><p>Say a sentence in English with <b>' + esc(w.toUpperCase()) + '</b>. Does the class agree it is a good sentence?</p><div class="row"><button class="btn gold" id="sy">Yes, +' + SENT + '</button><button class="btn ghost" id="sn">No</button></div>');
    $('#sy').onclick = function () { cur().score += SENT; G.log[0].sent = true; closeModal(); then(); };
    $('#sn').onclick = function () { closeModal(); then(); };
  }

  /* ---------- screens ---------- */
  var view = function () { return $('#view'); };
  function modal(h) { var m = $('#modal'); m.innerHTML = '<div class="mbox">' + h + '</div>'; m.hidden = false; }
  function closeModal() { $('#modal').hidden = true; }
  function setup() {
    var saved = null; try { saved = JSON.parse(localStorage.getItem('wordtiles')); } catch (e) {}
    view().innerHTML = '<div class="setup"><h1>IF Word Tiles</h1><p class="lead">Build crossing English words on the board. Long words and coloured squares score more.</p><div id="gcard" data-game-card="word-tiles"></div>' +
      (saved && !saved.over ? '<p><button class="btn gold" id="resume">▶ Continue the last game</button></p>' : '') +
      '<div class="card"><h3>Players</h3><div class="seg" id="mode"><button data-v="ai" class="on">Me vs the computer</button><button data-v="2">2 players</button><button data-v="3">3 players</button><button data-v="4">4 players</button></div>' +
      '<div id="names"></div>' +
      '<div id="lvl"><h3>Computer</h3><div class="seg" id="level"><button data-v="easy" class="on">Easy</button><button data-v="normal">Normal</button><button data-v="hard">Hard</button></div></div>' +
      '<label class="chk"><input type="checkbox" id="missions"> Mission cards: eight bonus points for the round challenge (also available to the computer)</label>'+
      '<label class="chk"><input type="checkbox" id="sent"> Sentence bonus: +' + SENT + ' when you say a good sentence with your word (for class)</label>' +
      '<p><button class="btn gold big" id="go">Start the game</button></p></div>' +
      '<details class="card"><summary>How to play</summary><ol><li>Tap a tile on your rack, then tap a square on the board. Tap a placed tile to take it back.</li><li>The first word must cover the ★. After that, every word must join the words on the board, in one row or one column.</li><li>Every new word you make (also the short words across) must be English. Coloured squares: <b class="b2l">2L</b> letter ×2, <b class="b3l">3L</b> letter ×3, <b class="b2w">2W</b> word ×2, <b class="b3w">3W</b> word ×3.</li><li>Use all 7 tiles in one turn: +' + BINGO + '. A blank tile (?) can be any letter and scores 0.</li><li>Stuck? Swap tiles or pass. The game ends when the bag is empty and someone uses their last tile.</li></ol></details></div>';
    if (window.IFCard) IFCard.mount($('#gcard'), 'word-tiles');
    var mode = 'ai', level = 'easy';
    function names() { var n = mode === 'ai' ? 1 : +mode; $('#names').innerHTML = Array.from({ length: n }, function (_, i) { return '<input class="field" data-n="' + i + '" maxlength="16" placeholder="Player ' + (i + 1) + ' name" value="' + esc((JSON.parse(localStorage.getItem('wordtiles.names') || '[]')[i]) || '') + '">'; }).join(''); $('#lvl').hidden = mode !== 'ai'; }
    names();
    $('#mode').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; mode = b.dataset.v; this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); names(); };
    $('#level').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; level = b.dataset.v; this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); };
    $('#go').onclick = function () {
      var ns = Array.prototype.map.call(document.querySelectorAll('[data-n]'), function (x, i) { return x.value.trim() || 'Player ' + (i + 1); });
      try { localStorage.setItem('wordtiles.names', JSON.stringify(ns)); } catch (e) {}
      var ps = ns.map(function (n) { return { name: n }; }); if (mode === 'ai') ps.push({ name: 'Computer', ai: true });
      start(ps, { sentence: $('#sent').checked, missions: $('#missions').checked, level: level });
    };
    var rs = $('#resume'); if (rs) rs.onclick = function () { G = saved; place = []; sel = -1; play(); };
  }

  /* The board can be small (all of it) or large (squares of 48 px, easy to tap). On a phone it starts large, on the square where the game is. */
  var zoom = null, pos = null, focus = C * N + C;
  var big = function () { if (zoom === null) { var z = null; try { z = localStorage.getItem('wordtiles.zoom'); } catch (e) {} zoom = z === null ? innerWidth < 700 : z === '1'; } return zoom; };
  function centre(i) { var w = $('#bwrap'), b = w && w.querySelector('[data-c="' + i + '"]'); if (b) { w.scrollLeft = b.offsetLeft + b.offsetWidth / 2 - w.clientWidth / 2; w.scrollTop = b.offsetTop + b.offsetHeight / 2 - w.clientHeight / 2; pos = [w.scrollLeft, w.scrollTop]; } }
  function boardUi() {
    var w = $('#bwrap'), bd = $('#board'); if (!w || !bd) return; if (big()) { if (pos) { w.scrollLeft = pos[0]; w.scrollTop = pos[1]; } else centre(G.lastCells && G.lastCells.length ? G.lastCells[0] : C * N + C); } w.onscroll = function () { pos = [w.scrollLeft, w.scrollTop]; };
    var z = $('#zoom'); if (z) z.onclick = function () { zoom = !zoom; pos = null; try { localStorage.setItem('wordtiles.zoom', zoom ? '1' : '0'); } catch (e) {} play(); $('#zoom').focus(); };
    bd.onkeydown = function (e) { var d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -N, ArrowDown: N }[e.key], c = +(e.target.dataset || {}).c; if (!d || isNaN(c)) return; e.preventDefault(); if ((d === -1 && c % N === 0) || (d === 1 && c % N === N - 1) || c + d < 0 || c + d >= N * N) return; focus = c + d; var o = bd.querySelector('[tabindex="0"]'); if (o) o.tabIndex = -1; var n = bd.querySelector('[data-c="' + focus + '"]'); n.tabIndex = 0; n.focus(); };
  }
  var BN = { '2L': 'letter times 2', '3L': 'letter times 3', '2W': 'word times 2', '3W': 'word times 3', ST: 'the star, word times 2' };
  function boardHtml(check) {
    var mark = {}; if (check && check.words) { check.words.forEach(function (x) { x.cells.forEach(function (i) { if (DICT.has(x.w)) mark[i] = mark[i] || 'good'; else mark[i] = 'bad'; }); }); }
    var mine = {}; place.forEach(function (t) { mine[t.cell] = t; });
    var last = {}; if (G.lastCells) G.lastCells.forEach(function (i) { last[i] = 1; });
    var h = '<div class="bwrap' + (big() ? ' big' : '') + '" id="bwrap"' + (big() ? ' tabindex="0" role="group" aria-label="The board. Move it with your finger or the scroll bars"' : '') + '><div class="board" id="board">';
    for (var i = 0; i < N * N; i++) {
      var t = G.board[i] || mine[i], b = BONUS[i] || '';
      h += '<button class="sq ' + (b ? 'b' + b.toLowerCase() : '') + (t ? ' has' : '') + (mine[i] ? ' mine' : '') + (last[i] ? ' last' : '') + (mark[i] ? ' ' + mark[i] : '') + '" data-c="' + i + '" tabindex="' + (i === focus ? 0 : -1) + '"><span class="sro">Row ' + (Math.floor(i / N) + 1) + ', column ' + (i % N + 1) + ': ' + (t ? t.l.toUpperCase() : BN[b] || 'empty') + '</span>' +
        (t ? '<span aria-hidden="true" class="tile' + (t.b ? ' blank' : '') + '">' + t.l.toUpperCase() + '<small>' + (t.b ? '' : VAL[t.l]) + '</small></span>' : (b === 'ST' ? '<em aria-hidden="true">★</em>' : b ? '<em aria-hidden="true">' + b + '</em>' : '')) + '</button>';
    }
    return h + '</div></div>';
  }
  function rackHtml(p) {
    var used = {}; place.forEach(function (t) { used[t.i] = 1; });
    return '<div class="rack" id="rack">' + p.rack.map(function (l, i) { return '<button class="tile r' + (used[i] ? ' used' : '') + (sel === i ? ' sel' : '') + (l === '?' ? ' blank' : '') + '" data-i="' + i + '" aria-pressed="' + (sel === i) + '"' + (used[i] ? ' disabled' : '') + '><span class="sro">' + (l === '?' ? 'Blank tile' : 'Letter ' + l.toUpperCase() + ', ' + VAL[l] + (VAL[l] === 1 ? ' point' : ' points')) + '</span><span aria-hidden="true">' + (l === '?' ? '?' : l.toUpperCase()) + '</span><small aria-hidden="true">' + (l === '?' ? '' : VAL[l]) + '</small></button>'; }).join('') + '</div>';
  }
  /* every new word is checked at once, before you play it: green and ✓ if it is in the list, red and ✗ if not */
  function feedback(e) {
    if (!e) return cur().ai ? '' : '<span class="hintline">' + (sel >= 0 ? 'Now tap a square on the board.' : 'Tap a letter, then tap a square.') + '</span>'; var t = tilesNow();
    var W = (e.words || []).map(function (x) { var y = DICT.has(x.w); return '<span class="wchk ' + (y ? 'y' : 'n') + '"><b>' + (y ? '✓ ' : '✗ ') + esc(x.w.toUpperCase()) + '</b> ' + (y ? x.score + (x.score === 1 ? ' point' : ' points') : 'isn’t in the word list') + '</span>'; }).join('');
    return W + (e.ok ? '<span class="sum">' + (e.score + missionBonus(t, e)) + ' points' + (e.bingo ? ', with +' + BINGO + ' for all 7 tiles' : '') + (missionBonus(t, e) ? ', with +8 for the mission' : '') + '</span>' : e.bad ? '<span class="hintline">Move a letter, or take your tiles back.</span>' : '<span class="hintline">' + esc(e.why) + '</span>');
  }
  function play() {
    if (G.over) return end();
    var p = cur(), preview = place.length ? evaluate(tilesNow()) : null, missionNow=mission();
    view().innerHTML = '<div class="game"><div class="side">' +
      '<div class="scores">' + G.players.map(function (q, i) { return '<div class="sc' + (i === G.turn ? ' on' : '') + '"><b>' + esc(q.name) + (q.ai ? ' 🤖' : '') + '</b><span>' + q.score + '</span></div>'; }).join('') + '</div>' +
      '<p class="mini">🎒 ' + G.bag.length + ' tiles left in the bag</p>' +
      '<div class="log"><h3>Moves</h3>' + (G.log.slice(0, 12).map(function (m) { return '<div><b>' + esc(G.players[m.p].name) + '</b> ' + (m.pass ? '<i>' + esc(m.pass) + '</i>' : m.words.map(function (w) { return '<a href="https://dictionary.cambridge.org/dictionary/english/' + encodeURIComponent(w) + '" target="_blank" rel="noopener" title="Look it up">' + esc(w.toUpperCase()) + '</a>'; }).join(', ') + ' <span class="pts">+' + m.score + (m.bingo ? ' 🎉' : '') + (m.mission ? ' · Mission +'+m.mission : '') + (m.sent ? ' 💬+' + SENT : '') + '</span>') + '</div>'; }).join('') || '<p class="mini">No moves yet.</p>') + '</div>' +
      '<p><button class="btn ghost sm" id="quit">New game</button></p></div>' +
      '<div class="main">' + (missionNow?'<div class="mission-card"><b>'+esc(missionNow.n)+' · +8</b><span>'+esc(missionNow.d)+'</span></div>':'') + '<div class="bbar"><button class="btn ghost sm" id="zoom" aria-pressed="' + big() + '">' + (big() ? 'Show the whole board' : 'Make the board larger') + '</button></div>' + boardHtml(preview) +
      '<div class="turn"><b>' + esc(p.name) + '</b>, your turn</div><div class="check" role="status">' + feedback(preview) + '</div>' +
      (p.ai ? '<div class="thinking">🤖 Thinking…</div>' : rackHtml(p) +
        '<div class="ctrl"><button class="btn gold" id="ok"' + (preview && preview.ok ? '' : ' disabled') + '>Play word</button><button class="btn ghost" id="back">↩ Take back</button><button class="btn ghost" id="mix">🔀 Shuffle</button><button class="btn ghost" id="hint">💡 Hint</button><button class="btn ghost" id="swap"' + (G.bag.length >= RACK ? '' : ' disabled') + '>Swap</button><button class="btn ghost" id="pass">Pass</button></div>') +
      '</div></div>';
    if (G.players.filter(function (x) { return !x.ai; }).length > 1 && !p.ai && !place.length && G.log.length && !play.shown) { play.shown = true; }
    $('#quit').onclick = function () { if (confirm('Stop this game and start a new one?')) { localStorage.removeItem('wordtiles'); setup(); } };
    var keep = play.at; play.at = null; boardUi(); if (keep) { var fe = document.querySelector(keep); if (fe) fe.focus({ preventScroll: true }); }
    if (p.ai) return setTimeout(aiTurn, 500);
    bind(p);
  }
  function tilesNow() { var t = {}; place.forEach(function (x) { t[x.cell] = { l: x.l, b: x.b }; }); return t; }
  function bind(p) {
    $('#rack').onclick = function (e) { var b = e.target.closest('[data-i]'); if (!b || b.classList.contains('used')) return; sel = sel === +b.dataset.i ? -1 : +b.dataset.i; play.at = '#rack [data-i="' + b.dataset.i + '"]'; play(); };
    $('#board').onclick = function (e) {
      var b = e.target.closest('[data-c]'); if (!b) return; var c = +b.dataset.c; focus = c; play.at = '#board [data-c="' + c + '"]';
      var k = place.findIndex(function (x) { return x.cell === c; });
      if (k >= 0) { place.splice(k, 1); return play(); }
      if (G.board[c] || sel < 0) { if (sel < 0 && !G.board[c]) toast('First tap a tile on your rack.'); return; }
      var l = p.rack[sel], i = sel;
      var put = function (letter, blank) { place.push({ i: i, cell: c, l: letter, b: blank }); sel = -1; var nx = p.rack.findIndex(function (_, j) { return !place.some(function (t) { return t.i === j; }); }); play(); };
      if (l === '?') { modal('<h2>Blank tile</h2><p>Which letter should it be?</p><div class="abc">' + 'abcdefghijklmnopqrstuvwxyz'.split('').map(function (x) { return '<button class="tile" data-l="' + x + '">' + x.toUpperCase() + '</button>'; }).join('') + '</div>'); $('#modal').onclick = function (ev) { var bb = ev.target.closest('[data-l]'); if (!bb) return; closeModal(); $('#modal').onclick = null; put(bb.dataset.l, true); }; return; }
      put(l, false);
    };
    $('#ok').onclick = function () { var t = tilesNow(), ev = evaluate(t); if (!ev.ok) return toast(ev.why, true); G.lastCells = Object.keys(t).map(Number); toast('+' + (ev.score+missionBonus(t,ev)) + (ev.bingo ? ' — all 7 tiles! 🎉' : '')); commit(t, ev); };
    $('#back').onclick = function () { place = []; sel = -1; play(); };
    $('#mix').onclick = function () { if (place.length) return toast('Take your tiles back first.'); shuffle(p.rack); play(); };
    $('#hint').onclick = function () { if (place.length) { place = []; } var m = aiMove(p, 'hard'); if (!m) return toast('No word found — try swapping tiles.', true); var w = m.ev.words[0].w; toast('💡 Try a word with ' + w.length + ' letters that starts with ' + w[0].toUpperCase() + ' (' + m.score + ' points).'); };
    $('#pass').onclick = function () { if (confirm('Pass this turn?')) pass(); };
    $('#swap').onclick = function () {
      place = []; var pick = {};
      modal('<h2>Swap tiles</h2><p>Choose the tiles to put back in the bag. You lose this turn.</p><div class="rack">' + p.rack.map(function (l, i) { return '<button class="tile r" data-s="' + i + '">' + (l === '?' ? '?' : l.toUpperCase()) + '</button>'; }).join('') + '</div><div class="row"><button class="btn gold" id="sw">Swap</button><button class="btn ghost" id="sc">Cancel</button></div>');
      $('#modal').onclick = function (ev) { var b = ev.target.closest('[data-s]'); if (b) { pick[b.dataset.s] = !pick[b.dataset.s]; b.classList.toggle('sel', !!pick[b.dataset.s]); } };
      $('#sc').onclick = function () { $('#modal').onclick = null; closeModal(); };
      $('#sw').onclick = function () {
        var idx = Object.keys(pick).filter(function (k) { return pick[k]; }).map(Number).sort(function (a, b) { return b - a; }); if (!idx.length) return;
        var back = idx.map(function (k) { return p.rack.splice(k, 1)[0]; }); draw(p); G.bag = shuffle(G.bag.concat(back));
        $('#modal').onclick = null; closeModal(); pass('swapped ' + back.length + ' tile' + (back.length > 1 ? 's' : ''));
      };
    };
  }
  function aiTurn() {
    var p = cur(), m = aiMove(p, G.opt.level || 'normal'); pos = null;
    if (!m) { if (G.bag.length >= RACK) { var back = p.rack.splice(0, 3); draw(p); G.bag = shuffle(G.bag.concat(back)); return pass('swapped 3 tiles'); } return pass(); }
    G.lastCells = Object.keys(m.tiles).map(Number); commit(m.tiles, m.ev);
  }
  function end() {
    var rk = G.players.slice().sort(function (a, b) { return b.score - a.score; });
    var words = []; G.log.forEach(function (m) { if (m.words) words = words.concat(m.words); });
    var longest = words.slice().sort(function (a, b) { return b.length - a.length; })[0] || '';
    view().innerHTML = '<div class="setup"><h1>🏆 ' + esc(rk[0].name) + ' wins!</h1><div class="card">' + rk.map(function (q, i) { return '<div class="sc' + (i === 0 ? ' on' : '') + '"><b>' + (i + 1) + '. ' + esc(q.name) + '</b><span>' + q.score + '</span></div>'; }).join('') + '</div>' +
      (longest ? '<p>Longest word: <b>' + esc(longest.toUpperCase()) + '</b></p>' : '') + boardHtml() +
      '<p><button class="btn gold big" id="again">Play again</button></p></div>'; boardUi();
    $('#again').onclick = function () { localStorage.removeItem('wordtiles'); setup(); };
  }

  view().innerHTML = '<p class="loading">Loading the word list…</p>';
  loadDict().then(setup, function () { view().innerHTML = '<p class="loading">Could not load the word list. Check the internet and reload the page.</p>'; });
  window.__wt = { evaluate: function (t) { return evaluate(t); }, G: function () { return G; }, aiMove: function (l) { return aiMove(cur(), l); } };
})();
