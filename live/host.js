/* IF Live — teacher host screen (setup, lobby with QR, questions, live leaderboard), and watch mode for other staff. */
(function () {
  'use strict';
  var L = window.LIVE, $ = L.$, esc = L.esc, view = $('#view');
  var qsp = new URLSearchParams(location.search);
  var BANKS = null, ROOMS = null, GROUPS = [], H = null, BUS = null, ST = null, WATCH = null, timers = {};
  var CFG = Object.assign({ source: 'gen', level: 'B1', focus: 'mix', topic: '', ai: true, bank: 'v-A2', units: [], qtype: 'def', count: '15', mode: 'classic', time: 20, race: 5, teams: 0, custom: '', title: '', drive: true }, L.ls.get('live.cfg') || {});

  if (qsp.get('bank')) { var pb = qsp.get('bank'); CFG.bank = pb; CFG.source = /^y-/.test(pb) ? 'y' : /^g-/.test(pb) ? 'g' : 'v'; CFG.units = qsp.get('units') ? qsp.get('units').split(',') : []; if (CFG.source === 'y' && ['classic', 'race', 'tug', 'boss', 'balloon', 'kart'].indexOf(CFG.mode) < 0) CFG.mode = 'tug'; }
  function stage(on) { document.body.classList.toggle('light', !on); $('#fs').hidden = !on; if ($('#narr')) $('#narr').hidden = !on; $('#back').hidden = !!on; }
  (function () { var nb = $('#narr'); if (!nb) return; var draw = function () { nb.textContent = (L.narr.on ? '🗣 Narrator on' : '🔇 Narrator off'); }; draw(); nb.onclick = function () { L.narr.on = !L.narr.on; L.ls.set('live.narr', L.narr.on); if (!L.narr.on && window.speechSynthesis) speechSynthesis.cancel(); draw(); if (L.narr.on) L.narrate('Narrator on.', true); }; })();
  $('#fs').onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () {}); };
  function joinUrl(pin) { return location.origin + '/live/?pin=' + pin + (L.local ? '&bus=local' : ''); }

  /* ================= setup ================= */
  async function vSetup() {
    stage(false); $('#pinpill').hidden = true;
    view.innerHTML = '<div class="hwrap"><div class="panel"><span class="mini">Loading…</span></div></div>';
    try {
      if (!BANKS) BANKS = (await (await fetch('/live/banks.json')).json()).banks;
      ROOMS = L.local ? { ready: true, rooms: [], recent: [], classes: [] } : await L.api('rooms');
      GROUPS = ROOMS.classes || []; if (CFG.cls && !groupOf(CFG.cls)) CFG.cls = '';
    } catch (e) {
      view.innerHTML = '<div class="hwrap"><div class="panel"><h2>IF Multiplayer</h2><p class="sub">' + (e.status === 401 ? 'Please sign in with your teacher account first.' : e.status === 403 ? 'Hosting live games is for teachers and staff. Ask the director to give your account the Teacher role.' : 'Could not load. Check the connection and try again.') + '</p><a class="btn navy" href="/me/#/login?next=/live/host/">Sign in</a></div></div>';
      return;
    }
    var saved = L.ls.get('live.host');
    var resume = saved && Date.now() - saved.created < 4 * 3600e3 && saved.phase !== 'end' ? saved : null;
    var h = '<div class="hwrap">';
    if (!ROOMS.ready) h += '<div class="note"><b>Live games need one setting before the first game.</b> Create a free account at ably.com, copy the API key from your app\'s <i>API Keys</i> tab (it looks like <code>xVLyHw.A-pwh7w:…</code>) and add it in Netlify → Project configuration → Environment variables as <code>ABLY_API_KEY</code>. Then redeploy the site.</div>';
    if (resume) h += '<div class="note">Your game <b>' + esc(resume.title) + '</b> (PIN ' + resume.pin + ') is still open. <button class="linkbtn" id="resume">Resume it</button> · <button class="linkbtn" id="drop">Close it</button></div>';
    h += '<div class="grid2"><div class="panel"><h2>Host a game</h2><p class="sub">Players join on their phones with the PIN or the QR code. You run the game from this screen.</p>' +
      (GROUPS.length ? '<label class="f">Which group is playing?</label><select class="inp" id="cls"><option value="">Choose a group…</option>' + GROUPS.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === CFG.cls ? ' selected' : '') + '>' + esc(c.label) + (c.cover ? ' (cover)' : '') + (c.book ? ' · ' + esc(c.book) : '') + '</option>'; }).join('') + '<option value="-">Another group or a mixed class</option></select><div id="clsbox"></div>' : '') +
      '<label class="f">Questions from</label><div class="seg" id="src">' + [['gen', 'General English ✨'], ['v', 'Book vocabulary'], ['vg', 'Vocabulary + Grammar'], ['g', 'Grammar'], ['y', 'Young Learners 🧸'], ['chess', 'Chess ♟️'], ['custom', 'My own questions']].map(function (s) { return '<button data-v="' + s[0] + '" class="' + (CFG.source === s[0] ? 'on' : '') + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      '<div id="srcbox"></div>' +
      '<label class="f">Game mode</label><div class="modes" id="mode">' + Object.keys(L.MODES).map(function (k) { var m = L.MODES[k]; return '<button data-v="' + k + '" class="' + (CFG.mode === k ? 'on' : '') + '"><span class="mi">' + m.icon + '</span><b>' + esc(m.name) + '</b><small>' + esc(m.tag) + '</small></button>'; }).join('') + '</div>' +
      '<p class="mini" id="modehelp" style="margin-top:6px"></p>' +
      '<div id="timebox"></div>' +
      '<details class="more" id="more"' + (innerWidth > 700 || +CFG.teams ? ' open' : '') + '><summary>Teams and title</summary><label class="f">Teams</label><div class="seg" id="teams">' + [[0, 'Everyone for themselves'], [2, '2 teams'], [3, '3 teams'], [4, '4 teams']].map(function (s) { return '<button data-v="' + s[0] + '" class="' + (+CFG.teams === s[0] ? 'on' : '') + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      '<label class="f">Game title</label><input class="inp" id="title" maxlength="80" placeholder="Shown on the screen"></details>' +
      '<div class="gobar"><button class="btn navy big" id="go"' + (ROOMS.ready ? '' : ' disabled') + '>Open the game room</button><span class="mini" id="qcount"></span></div><div class="err" id="err" style="color:var(--bad)"></div><details class="more"><summary>Games without a PIN</summary>' +
      '<label class="f">Board games (on this screen, no PIN)</label><div class="seg">' + [['🏙️ City Tycoon', '/a/city-tycoon/'], ['💰 Money Map', '/a/money-map/'], ['🔤 Word Tiles', '/a/word-tiles/'], ['♟️ Chess', '/a/if-english/gameroom/index.html?only=chess#chess'], ['💬 Alias', '/a/if-english/gameroom/index.html?only=alias#alias'], ['🚫 Taboo', '/a/if-english/gameroom/index.html?only=taboo#taboo'], ['🕵️ Spyfall', '/a/if-english/gameroom/index.html?only=spy#spy'], ['🔎 Alibi', '/a/if-english/gameroom/index.html?only=alibi#alibi']].map(function (g) { return '<a class="bgame" href="' + g[1] + '" target="_blank" rel="noopener">' + g[0] + '</a>'; }).join('') + '</div>' +
      '<p class="mini" style="margin:6px 0 0">Full 3D games to play on their own (homework or a free lesson): <a href="/a/kids-quest/" target="_blank" rel="noopener">🏎️ IF Kids Quest</a> (Young Learners) · <a href="/a/block-quest/" target="_blank" rel="noopener">⛏️ IF Block Quest</a> (teens and adults).</p>' + '</details></div>';
    h += '<div><div class="panel"><h2>Live now</h2><p class="sub">Games running at the school. Any teacher can watch the live scoreboard.</p><div class="list">' +
      (ROOMS.rooms.length ? ROOMS.rooms.map(function (r) { return '<div class="row"><div style="flex:1"><b>' + esc(r.title) + '</b><div class="mini">' + esc(r.hostName || '') + ' · PIN ' + r.pin + ' · ' + (r.status === 'playing' ? 'playing' : 'waiting for players') + (r.players ? ' · ' + r.players + ' players' : '') + '</div></div><a class="btn sm navy" href="?watch=' + r.pin + '">Watch</a></div>'; }).join('') : '<p class="mini">No games running right now.</p>') + '</div></div>' +
      '<div class="panel"><h2>Recent results</h2><div class="list" id="recent">' + (ROOMS.recent.length ? ROOMS.recent.map(function (r) { return '<div class="row"><div style="flex:1"><b>' + esc(r.title) + '</b><div class="mini">' + new Date(r.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' · ' + esc(r.hostName || '') + ' · ' + r.players + ' players' + (r.top.length ? ' · 🏆 ' + esc(r.top[0]) : '') + '</div></div><button class="linkbtn" data-res="' + esc(r.key) + '">Scores</button></div>'; }).join('') : '<p class="mini">Finished games appear here with every student\'s score.</p>') + '</div><div id="resbox"></div></div></div></div></div>';
    view.innerHTML = h;
    if (resume) { $('#resume').onclick = function () { resumeGame(resume); }; $('#drop').onclick = function () { L.ls.set('live.host', null); if (!L.local) L.api('state', { pin: resume.pin, status: 'ended' }).catch(function () {}); vSetup(); }; }
    segs(); srcBox(); timeBox();
    if ($('#cls')) { $('#cls').onchange = function () { pickGroup(this.value === '-' ? '' : this.value); }; drawGroup(); }
    view.querySelectorAll('[data-res]').forEach(function (b) { b.onclick = function () { showResult(b.dataset.res); }; });
    $('#go').onclick = start;
  }
  function segs() {
    ['src', 'mode', 'teams'].forEach(function (id) {
      $('#' + id).querySelectorAll('button').forEach(function (b) {
        b.onclick = function () {
          $('#' + id).querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
          var v = b.dataset.v;
          if (id === 'src') { CFG.source = v; var kd = v === 'vg' ? 'v' : v; if (v !== 'custom' && v !== 'gen' && v !== 'chess' && (bankOf(CFG.bank) || {}).kind !== kd) { CFG.bank = BANKS.filter(function (x) { return x.kind === kd; })[0].id; CFG.units = []; } srcBox(); }
          if (id === 'mode') { CFG.mode = v; timeBox(); }
          if (id === 'teams') CFG.teams = +v;
          count();
        };
      });
    });
  }
  /* ---- the group that is playing, and its course: the group's coursebook, or General English at the group's level ---- */
  function groupOf(id) { return GROUPS.filter(function (c) { return c.id === id; })[0]; }
  var BOOK_BANK = { 'ef-a0': 'v-A0', 'ef-b1p': 'v-B1p', 'ef-c2': 'v-C2', 'ef-a1': 'v-A1', 'ef-a2': 'v-A2', 'ef-b1': 'v-B1', 'ef-b2': 'v-B2', 'ef-c1': 'v-C1', 'teens-b1': 'v-TeensB1', 'teens-b2': 'v-TeensB2' };
  var BOOK_LEVEL = { 'ef-a0': 'A1', 'ef-a1': 'A1', 'ef-a2': 'A2', 'ef-b1': 'B1', 'ef-b1p': 'B1', 'ef-b2': 'B2', 'ef-c1': 'C1', 'ef-c2': 'C1', 'teens-b1': 'B1', 'teens-b2': 'B2' };
  /** {bank, level, kids} for a group: bank is the question bank of its coursebook ('' when IF Live has none for that book). */
  function planFor(c) {
    var book = c.book || '', label = c.label || '', both = (book + ' ' + label).toLowerCase(), I = window.IFClass || {}, m, bank = '', lv = '', kids = false;
    var yl = ['starters', 'movers', 'flyers'].filter(function (y) { return label.toLowerCase().indexOf(y) >= 0; })[0];
    if (yl) { bank = 'y-' + yl; kids = true; }
    else if (/young learners/i.test(book)) { bank = 'y-starters'; kids = true; }
    else if ((m = book.match(/General English (A1|A2|B1|B2|C1|C2)/i))) { bank = 'v-ge-' + m[1].toLowerCase(); lv = m[1].toUpperCase(); }
    else if (/a2 english for teens/i.test(book)) { bank = 'v-teens-a2'; lv = 'A2'; }
    else if (/\bpet\b|preliminary/.test(both)) { bank = 'v-PET'; lv = 'B1'; }
    else if (/\bket\b|a2 key/.test(both)) { bank = 'v-KET'; lv = 'A2'; }
    else if (/ielts/.test(both)) { bank = 'v-IELTS'; lv = 'B2'; }
    else { var k = I.bookKey ? I.bookKey(book) : ''; if (k) { bank = BOOK_BANK[k] || ''; lv = BOOK_LEVEL[k] || ''; } }
    if (!lv && !kids && I.level) lv = I.level(book) || I.level(label);
    if (lv === 'A0') lv = 'A1'; if (lv === 'C2') lv = 'C1';
    if (bank && !bankOf(bank)) bank = '';
    return { bank: bank, level: L.LEVELS.indexOf(lv) >= 0 ? lv : '', kids: kids };
  }
  function pickGroup(id) {
    CFG.cls = id; var c = groupOf(id);
    if (c) { var p = planFor(c), want = (CFG.clsPick || {})[id]; useCourse(want === 'gen' && p.level ? 'gen' : p.bank ? 'book' : p.level ? 'gen' : '', true); }
    drawGroup(); var t = $('#title'); if (t && !t.dataset.touched) t.placeholder = defaultTitle();
  }
  /** Set the questions to the group's coursebook ('book') or to General English at its level ('gen'). */
  function useCourse(kind, quiet) {
    var c = groupOf(CFG.cls); if (!c || !kind) return;
    var p = planFor(c);
    if (kind === 'book' && p.bank) {
      var b = bankOf(p.bank); if (CFG.bank !== b.id) CFG.units = [];
      CFG.bank = b.id; CFG.source = b.kind === 'v' && CFG.source === 'vg' ? 'vg' : b.kind;
      if (b.kind === 'y' && ['classic', 'race', 'tug', 'boss', 'balloon', 'kart'].indexOf(CFG.mode) < 0) { CFG.mode = 'tug'; $('#mode').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.dataset.v === 'tug'); }); timeBox(); }
    } else if (kind === 'gen' && p.level) { CFG.source = 'gen'; CFG.level = p.level; }
    else return;
    if (!quiet) { CFG.clsPick = CFG.clsPick || {}; CFG.clsPick[c.id] = kind; }
    $('#src').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.dataset.v === CFG.source); });
    srcBox();
  }
  function drawGroup() {
    var box = $('#clsbox'); if (!box) return;
    var c = groupOf(CFG.cls); if (!c) { box.innerHTML = '<p class="mini" style="margin:6px 0 0">Choose your group and IF Multiplayer sets the questions to its course. You can still change everything below.</p>'; return; }
    var p = planFor(c), b = p.bank && bankOf(p.bank), onBook = b && (CFG.source === b.kind || (b.kind === 'v' && CFG.source === 'vg')) && CFG.bank === b.id, onGen = p.level && CFG.source === 'gen' && CFG.level === p.level;
    var btns = (b ? '<button type="button" data-v="book" class="' + (onBook ? 'on' : '') + '">' + (p.kids ? '🧸 ' : '📘 ') + esc(b.name) + '</button>' : '') + (p.level ? '<button type="button" data-v="gen" class="' + (onGen ? 'on' : '') + '">✨ General English ' + p.level + '</button>' : '');
    box.innerHTML = (btns ? '<label class="f">Course for this group</label><div class="seg" id="clsc">' + btns + '</div>' : '') +
      '<p class="mini" style="margin:6px 0 0">' + (c.book ? 'Coursebook on the school record: <b>' + esc(c.book) + '</b>.' : 'No coursebook is set for this group on the school record.') +
      (!b && c.book ? ' IF Multiplayer has no question set for this book yet' + (p.level ? ', so General English ' + p.level + ' is offered.' : '; choose the questions below.') : !btns ? ' Choose the questions below.' : !onBook && !onGen ? ' You have chosen something else below.' : '') + '</p>';
    box.querySelectorAll('#clsc button').forEach(function (x) { x.onclick = function () { useCourse(x.dataset.v); drawGroup(); }; });
  }
  /** The grammar set that goes with a book: the IF course's own grammar, or the grammar of the book's level. */
  function grammarFor(id) {
    var own = id.replace(/^v-/, 'g-'); if (bankOf(own)) return own;
    var lv = { 'v-A0': 'ge-a1', 'v-B1p': 'B1', 'v-C2': 'C1', 'v-A1': 'ge-a1', 'v-Movers': 'ge-a1', 'v-A2': 'A2', 'v-Flyers': 'A2', 'v-KET': 'A2', 'v-B1': 'B1', 'v-PET': 'B1', 'v-TeensB1': 'B1', 'v-B2': 'B2', 'v-TeensB2': 'B2', 'v-C1': 'C1', 'v-IELTS': 'IELTS' }[id];
    return bankOf('g-' + lv) ? 'g-' + lv : BANKS.filter(function (x) { return x.kind === 'g'; })[0].id;
  }
  /** A combined round is two ordinary choices: the book's words and the grammar set. */
  function halves() { return [Object.assign({}, CFG, { source: 'v' }), Object.assign({}, CFG, { source: 'g', bank: CFG.gbank, units: CFG.gunits || [] })]; }
  function mixed(a, b, n) {   // half and half, topped up from the other side when one is short
    a = L.shuffle(a); b = L.shuffle(b); if (!n) return L.shuffle(a.concat(b));
    var na = Math.min(a.length, Math.ceil(n / 2)), nb = Math.min(b.length, n - na); na = Math.min(a.length, n - nb);
    return L.shuffle(a.slice(0, na).concat(b.slice(0, nb)));
  }
  function buildQs() {
    if (CFG.source === 'gen') { if (bankOn()) { var fresh = L.bank.pick(CFG, CFG.count === 'all' ? 30 : +CFG.count, CFG.cls, SEED, Date.now()); if (fresh.length) return fresh; } return L.general(CFG, BANKS); }
    if (CFG.source !== 'vg') return L.build(CFG, BANKS);
    var h = halves(), all = function (c) { return L.build(Object.assign({}, c, { count: 'all' }), BANKS); };
    return mixed(all(h[0]), all(h[1]), CFG.count === 'all' ? 0 : +CFG.count);
  }
  /* General English comes from the IF question bank: unseen by this class first, never the same one twice in a game */
  var SEED = newSeed();
  function newSeed() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function bankOn() { return !!L.bank && L.bank.wants(CFG) && L.bank.ready(CFG); }
  function noteShown() {   // which questions this class has really seen: classic by the question number, timed games by the phone that is furthest
    if (!H || !L.bank || !H.qs.some(function (q) { return q.id; })) return;
    var n = 0; if (H.phase === 'lobby') return;
    if (H.mode === 'match') n = (H.tm || []).reduce(function (m, T) { return Math.max(m, T.k + 1); }, 0);
    else if (L.mode(H.mode).self) n = H.order.reduce(function (m, pid) { return Math.max(m, H.players[pid].answered || 0, H.players[pid].lastN || 0); }, 0) + 1;
    else n = H.i + 1;
    if (H.mode === 'match' || L.mode(H.mode).self) n = Math.ceil(n / L.bank.BLOCK) * L.bank.BLOCK;
    n = Math.min(n, H.qs.length); if (n <= (H.shown || 0)) return;
    H.shown = n; L.bank.mark(H.cls, H.qs.slice(0, n), H.created);
  }
  function poolQs() {
    if (CFG.source === 'gen' && bankOn()) {
      var own = L.bank.timed(CFG, CFG.cls, SEED, Date.now());
      return own.length >= 150 || (CFG.focus !== 'mix' && own.length >= 40) ? own : own.concat(L.bigPool(CFG, BANKS).slice(0, 150 - own.length));   // a small level is topped up from the older lists
    }
    if (CFG.source !== 'vg') return L.bigPool(CFG, BANKS);
    var h = halves(), g = L.bigPool(h[1], BANKS), v = L.bigPool(h[0], BANKS);
    return L.shuffle(v.slice(0, Math.max(120, 240 - g.length)).concat(g)).slice(0, 240);
  }
  function bankOf(id) { return BANKS.filter(function (b) { return b.id === id; })[0]; }
  function srcBox() {
    var box = $('#srcbox');
    if (CFG.source === 'gen') {
      var only = L.bank && L.bank.ONLY.indexOf(CFG.level) >= 0, own = L.bank && L.bank.wants(CFG), redraw = function () { var was = [only, own].join(), now = [L.bank && L.bank.ONLY.indexOf(CFG.level) >= 0, L.bank && L.bank.wants(CFG)].join(); if (was !== now && document.activeElement !== $('#gtx')) return srcBox(); count(); };
      box.innerHTML = L.genForm(CFG) + (L.bank ? '<label class="f">Questions written by</label><div class="seg" id="gby"><button type="button" data-v="bank" class="' + (own ? 'on' : '') + '">IF question bank</button>' + (only ? '' : '<button type="button" data-v="ai" class="' + (own ? '' : 'on') + '">✨ AI, new every time</button>') + '</div><p class="mini" style="margin:6px 0 0">' + (own ? 'Checked questions. Your class gets the ones it has not seen yet first.' : 'AI writes them now. A topic you type yourself always uses AI.') + '</p><div id="lsn"></div>' : '') + '<label class="f">Number of questions</label><div class="seg" id="cnt">' + ['10', '15', '20', '30'].map(function (s) { return '<button data-v="' + s + '" class="' + (CFG.count === s ? 'on' : '') + '">' + s + '</button>'; }).join('') + '</div>';
      L.genWire(box, CFG, redraw);
      if ($('#gby')) $('#gby').querySelectorAll('button').forEach(function (b) { b.onclick = function () { CFG.by = b.dataset.v; if (CFG.by === 'bank' && !L.bank.known(CFG)) CFG.topic = ''; srcBox(); }; });
      var c0 = $('#cnt'); c0.querySelectorAll('button').forEach(function (bt) { bt.onclick = function () { c0.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === bt); }); CFG.count = bt.dataset.v; count(); }; });
      return count();
    }
    if (CFG.source === 'chess') {   // chess: puzzles on a real board, pieces & rules, chess words (any game mode)
      if (!CFG.chess) CFG.chess = 'mix';
      box.innerHTML = '<label class="f">Chess questions</label><div class="seg" id="chf">' + L.CHESS_FOCUS.map(function (s) { return '<button data-v="' + s[0] + '" class="' + (CFG.chess === s[0] ? 'on' : '') + '">' + s[1] + '</button>'; }).join('') + '</div>' +
        '<p class="mini" style="margin-top:6px">Puzzles show the board on the big screen and on every phone; students choose the move said in English (“Rook to a8”). Good with any mode. For a full lesson first, open <a href="/a/if-english/gameroom/index.html?only=chess#chesslessons" target="_blank" rel="noopener">📘 Chess lessons and tips</a>.</p>' +
        '<label class="f">Number of questions</label><div class="seg" id="cnt">' + ['10', '15', '20', '30', 'all'].map(function (s) { return '<button data-v="' + s + '" class="' + (CFG.count === s ? 'on' : '') + '">' + (s === 'all' ? 'All' : s) + '</button>'; }).join('') + '</div>';
      [['chf', 'chess'], ['cnt', 'count']].forEach(function (p) { var el = $('#' + p[0]); el.querySelectorAll('button').forEach(function (bt) { bt.onclick = function () { el.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === bt); }); CFG[p[1]] = bt.dataset.v; count(); }; }); });
      return count();
    }
    if (CFG.source === 'custom') {
      box.innerHTML = '<label class="f">Your questions · one per line</label><textarea class="inp" id="custom" placeholder="Question | correct answer | wrong answer | wrong answer | wrong answer\nShe ___ to school every day. | goes | go | going\nThe opposite of &quot;cheap&quot; | expensive | easy | early">' + esc(CFG.custom) + '</textarea><p class="mini" style="margin-top:6px">Write the correct answer first; the order is mixed for the students. 2–4 answers per question.</p>';
      $('#custom').oninput = function () { CFG.custom = this.value; count(); };
      return count();
    }
    var VG = CFG.source === 'vg', kind = VG ? 'v' : CFG.source;
    var list = BANKS.filter(function (b) { return b.kind === kind; });
    if (!bankOf(CFG.bank) || bankOf(CFG.bank).kind !== kind) CFG.bank = list[0].id;
    var b = bankOf(CFG.bank), gb = null, ghtml = '';
    if (!CFG.units.length || !CFG.units.every(function (u) { return b.units.some(function (x) { return x.id === u; }); })) CFG.units = [b.units[0].id];
    if (VG) {   // one round from the book's words and a grammar set (the set that goes with the book, unless the teacher picks another)
      if (!bankOf(CFG.gbank) || bankOf(CFG.gbank).kind !== 'g' || CFG.gfor !== b.id) { CFG.gbank = grammarFor(b.id); CFG.gfor = b.id; CFG.gunits = []; CFG.gtouch = false; }
      gb = bankOf(CFG.gbank);
      // an IF course has the same units in both: the grammar follows the units ticked above until the teacher ticks grammar units
      var same = CFG.units.filter(function (u) { return gb.units.some(function (x) { return x.id === u; }); }), follow = !CFG.gtouch && same.length; if (follow) CFG.gunits = same;
      if (!(CFG.gunits || []).length || !CFG.gunits.every(function (u) { return gb.units.some(function (x) { return x.id === u; }); })) CFG.gunits = gb.units.map(function (u) { return u.id; });
      ghtml = '<label class="f">Grammar set</label><select class="inp" id="gbank">' + BANKS.filter(function (x) { return x.kind === 'g'; }).map(function (x) { return '<option value="' + x.id + '"' + (x.id === gb.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' +
        (gb.units.length > 1 ? '<label class="f">Grammar units <button class="linkbtn" id="allg" style="text-transform:none;letter-spacing:0;margin-left:8px">select all</button></label><div class="units" id="gunits">' + gb.units.map(function (u) { return '<label><input type="checkbox" value="' + esc(u.id) + '"' + (CFG.gunits.indexOf(u.id) >= 0 ? ' checked' : '') + '> <b>' + esc(u.id) + '</b> ' + esc(u.t) + '<small>' + u.q.length + '</small></label>'; }).join('') + '</div>' : '') +
        '<p class="mini" style="margin:6px 0 0">Half of the round is vocabulary from the book, half is grammar.</p>';
    }
    box.innerHTML = '<label class="f">' + (CFG.source === 'g' ? 'Grammar set' : CFG.source === 'y' ? 'Level' : 'Book or course') + '</label><select class="inp" id="bank">' + list.map(function (x) { return '<option value="' + x.id + '"' + (x.id === CFG.bank ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' +
      '<label class="f">Units <button class="linkbtn" id="allu" style="text-transform:none;letter-spacing:0;margin-left:8px">select all</button></label><div class="units" id="vunits">' + b.units.map(function (u) { return '<label><input type="checkbox" value="' + esc(u.id) + '"' + (CFG.units.indexOf(u.id) >= 0 ? ' checked' : '') + '> <b>' + esc(u.id === 'all' ? '' : u.id) + '</b> ' + esc(u.t) + '<small>' + (u.w || u.q).length + '</small></label>'; }).join('') + '</div>' +
      (kind === 'v' ? '<label class="f">' + (VG ? 'Vocabulary question type' : 'Question type') + '</label><div class="seg" id="qtype">' + [['def', 'Definition → word'], ['word', 'Word → meaning'], ['ru', 'Russian → English'], ['mix', 'Mixed']].map(function (s) { return '<button data-v="' + s[0] + '" class="' + (CFG.qtype === s[0] ? 'on' : '') + '">' + s[1] + '</button>'; }).join('') + '</div>' : '') +
      ghtml + '<label class="units" style="display:flex;gap:10px;align-items:flex-start;margin-top:14px;max-height:none;cursor:pointer"><input type="checkbox" id="aitog"' + (CFG.ai ? ' checked' : '') + ' style="margin-top:4px"> <span><b>✨ AI writes fresh questions from these units</b><br><span class="mini">New sentences and question types every game (gap-fills, synonyms, collocations, dialogues) with a short explanation after each answer. Untick to use the plain word list.</span></span></label>' +
      '<label class="f">Number of questions</label><div class="seg" id="cnt">' + ['10', '15', '20', '30', 'all'].map(function (s) { return '<button data-v="' + s + '" class="' + (CFG.count === s ? 'on' : '') + '">' + (s === 'all' ? 'All' : s) + '</button>'; }).join('') + '</div>';
    $('#aitog').onchange = function () { CFG.ai = this.checked; count(); };
    $('#bank').onchange = function () { CFG.bank = this.value; CFG.units = []; srcBox(); };
    $('#allu').onclick = function (e) { e.preventDefault(); var all = CFG.units.length === b.units.length; CFG.units = all ? [b.units[0].id] : b.units.map(function (u) { return u.id; }); srcBox(); };
    if (VG) {
      $('#gbank').onchange = function () { CFG.gbank = this.value; CFG.gunits = []; CFG.gtouch = false; srcBox(); };
      if ($('#allg')) $('#allg').onclick = function (e) { e.preventDefault(); var all = CFG.gunits.length === gb.units.length; CFG.gunits = all ? [gb.units[0].id] : gb.units.map(function (u) { return u.id; }); CFG.gtouch = true; srcBox(); };
      box.querySelectorAll('#gunits input').forEach(function (c) { c.onchange = function () { CFG.gunits = Array.prototype.filter.call(box.querySelectorAll('#gunits input'), function (x) { return x.checked; }).map(function (x) { return x.value; }); CFG.gtouch = true; count(); }; });
    }
    box.querySelectorAll('#vunits input').forEach(function (c) { c.onchange = function () { CFG.units = Array.prototype.filter.call(box.querySelectorAll('#vunits input'), function (x) { return x.checked; }).map(function (x) { return x.value; }); if (VG && !CFG.gtouch && CFG.units.length) { var sy = box.querySelector('#vunits').scrollTop; srcBox(); box.querySelector('#vunits').scrollTop = sy; } else count(); }; });
    [['qtype', 'qtype'], ['cnt', 'count']].forEach(function (p) { var el = $('#' + p[0]); if (!el) return; el.querySelectorAll('button').forEach(function (bt) { bt.onclick = function () { el.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === bt); }); CFG[p[1]] = bt.dataset.v; count(); }; }); });
    count();
  }
  function timeBox() {
    var M = L.mode(CFG.mode), race = !!(M.self || M.team);
    $('#modehelp').textContent = M.blurb + (M.team ? ' Teams are made automatically if you choose "Everyone for themselves".' : '');
    $('#timebox').innerHTML = race ? '<label class="f">' + (M.team ? 'Time limit' : 'Game length') + '</label><div class="seg" id="tm">' + [3, 5, 8, 10, 15, 20, 30, 45].map(function (m) { return '<button data-v="' + m + '" class="' + (+CFG.race === m ? 'on' : '') + '">' + m + ' min</button>'; }).join('') + '<label class="seg-own" style="display:inline-flex;align-items:center;gap:6px;margin-left:6px">Other <input id="tmown" type="number" min="1" max="120" inputmode="numeric" style="width:70px;padding:8px;border-radius:10px;border:1px solid var(--line,#ccd)" value="' + ([3, 5, 8, 10, 15, 20, 30, 45].indexOf(+CFG.race) < 0 && CFG.race ? CFG.race : '') + '"> min</label></div><p class="small" style="margin:6px 0 0;opacity:.75">You can add time during the game too (+1 / +5 min).</p>'
      : '<label class="f">Time per question</label><div class="seg" id="tm">' + [10, 20, 30, 45, 60, 90, 120].map(function (s) { return '<button data-v="' + s + '" class="' + (+CFG.time === s ? 'on' : '') + '">' + (s >= 90 ? (s / 60) + ' min' : s + ' s') + '</button>'; }).join('') + '</div>';
    if (CFG.mode === 'race') {   // Race: students can drive their own car between questions
      $('#timebox').insertAdjacentHTML('beforeend', '<label class="f" style="margin-top:12px">Driving between questions</label><div class="seg" id="drv"><button data-v="1" class="' + (CFG.drive !== false ? 'on' : '') + '">🏎️ On</button><button data-v="0" class="' + (CFG.drive === false ? 'on' : '') + '">Off (questions only)</button></div><p class="small" style="margin:6px 0 0;opacity:.75">On: after each answer the student steers a car on the phone for a few seconds. Right answer = turbo, wrong answer = slow car.</p>');
      $('#drv').querySelectorAll('button').forEach(function (b) { b.onclick = function () { CFG.drive = b.dataset.v === '1'; $('#drv').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    }
    $('#tm').querySelectorAll('button').forEach(function (b) { b.onclick = function () { $('#tm').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); CFG[race ? 'race' : 'time'] = +b.dataset.v; }; });
    var own = $('#tmown'); if (own) own.oninput = function () { var v = Math.round(+own.value); if (v >= 1 && v <= 120) { CFG.race = v; $('#tm').querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); }); } };
  }
  /* more time while a timed game is running: +1 / +5 minutes for everyone */
  function ADDT() { return '<button class="btn ghost sm" data-addmin="1">+1 min</button><button class="btn ghost sm" data-addmin="5">+5 min</button>'; }
  function addTime(m) {
    if (!H || !(H.phase === 'race' || H.phase === 'match' || (H.raceEnd && H.raceEnd > Date.now() && H.phase !== 'end'))) return;
    H.raceEnd = Math.max(H.raceEnd, Date.now()) + m * 60000; H.race = (+H.race || 0) + m;
    save(); render(); push(true); try { L.sfx('tick'); } catch (e) {}
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-addmin]'); if (b) addTime(+b.dataset.addmin); });
  function listenBox() {   // listening questions are played by this computer, so the teacher can leave them out
    var bx = $('#lsn'); if (!bx) return;
    var n = CFG.mode === 'classic' && CFG.focus !== 'vocab' && CFG.focus !== 'grammar' && CFG.focus !== 'speaking' && CFG.focus !== 'exam' && bankOn() ? L.bank.recordings(CFG) : 0;
    if (!n) { bx.innerHTML = ''; return; }
    bx.innerHTML = '<label class="f">Listening questions</label><div class="seg"><button type="button" data-v="1" class="' + (CFG.listen !== false ? 'on' : '') + '">On</button><button type="button" data-v="0" class="' + (CFG.listen === false ? 'on' : '') + '">Off</button></div><p class="mini" style="margin:6px 0 0">Short recordings, played by this computer. Turn the sound on, or choose Off.</p>';
    bx.querySelectorAll('button').forEach(function (b) { b.onclick = function () { CFG.listen = b.dataset.v === '1'; count(); }; });
  }
  function count() {
    var el = $('#qcount'); drawGroup(); listenBox();
    if (L.bank && L.bank.wants(CFG) && !L.bank.ready(CFG)) { if (el) el.textContent = 'Loading the questions…'; var lv = CFG.level; return L.bank.load(CFG).then(function (ok) { if (CFG.level === lv && $('#qcount')) { if (ok) count(); else $('#qcount').textContent = buildQs().length + ' questions ready'; } }); }
    if (bankOn()) { var c1 = L.bank.count(CFG), tm1 = L.mode(CFG.mode).self || L.mode(CFG.mode).team; if (el) el.textContent = (CFG.topic ? (c1.topic || 'No') + ' questions on this topic, ' : '') + c1.all + ' at this level' + (tm1 ? ' — everyone gets the same questions, each phone in its own order' : ''); }
    else if (useAI()) { if (el) el.textContent = '✨ AI will write ' + (CFG.count === 'all' ? 30 : CFG.count) + ' new questions (takes a few seconds)' + (L.mode(CFG.mode).self || L.mode(CFG.mode).team ? ' + ' + poolQs().length + ' from the course, shuffled' : ''); }
    else { var tm = L.mode(CFG.mode).self || L.mode(CFG.mode).team, n = (tm ? poolQs() : buildQs()).length; if (el) el.textContent = n ? n + ' questions ready' + (tm ? ' — shuffled for each student, every word asked in different ways' : '') : 'No questions yet'; }
    var t = $('#title'); if (t && !t.dataset.touched) t.placeholder = defaultTitle();
    if (t) t.oninput = function () { t.dataset.touched = 1; };
  }
  function defaultTitle() { var g = groupOf(CFG.cls), t = courseTitle(); return g && g.label ? (g.label + ' · ' + t).slice(0, 80) : t; }
  function courseTitle() {
    if (CFG.source === 'custom') return 'Class quiz';
    if (CFG.source === 'chess') return 'Chess ♟️' + ({ puzzles: ' · Puzzles', rules: ' · Pieces & rules', words: ' · Chess words' }[CFG.chess] || '');
    if (CFG.source === 'gen') return L.genTitle(CFG);
    var b = bankOf(CFG.bank); if (!b) return 'Live game';
    var u = b.units.filter(function (x) { return CFG.units.indexOf(x.id) >= 0; });
    return b.name.replace(/^Grammar · /, 'Grammar ') + (u.length === 1 && u[0].id !== 'all' ? ' · ' + u[0].id + ' ' + u[0].t : u.length > 1 ? ' · ' + u.length + ' units' : '') + (CFG.source === 'vg' ? ' + Grammar' : '');
  }
  async function showResult(key) {
    var box = $('#resbox'); box.innerHTML = '<p class="mini">Loading…</p>';
    try {
      var r = await L.api('result/' + key);
      box.innerHTML = '<h3 style="margin:14px 0 6px;color:var(--navy)">' + esc(r.title) + '</h3>' + (r.teams && r.teams.length ? '<p class="mini">' + r.teams.map(function (t) { return esc(t.name) + ' ' + t.score; }).join(' · ') + '</p>' : '') +
        '<table class="tbl" style="color:var(--ink)"><thead><tr><th>#</th><th>Name</th><th>Score</th><th>Correct</th></tr></thead><tbody>' + r.players.map(function (p, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(p.name) + (p.team ? ' <span class="mini">' + esc(p.team) + '</span>' : '') + '</td><td>' + p.score + '</td><td>' + p.correct + '/' + p.answered + '</td></tr>'; }).join('') + '</tbody></table>';
    } catch (e) { box.innerHTML = '<p class="mini">Could not load these scores.</p>'; }
  }

  function useAI() { return (CFG.source === 'gen' && !(L.bank && L.bank.wants(CFG))) || (CFG.ai && (CFG.source === 'v' || CFG.source === 'g' || CFG.source === 'vg')); }
  var CFG0 = CFG;
  function aiRequest(c, n) {
    var CFG = c || CFG0; n = n || (CFG.count === 'all' ? 30 : +CFG.count);
    if (CFG.source === 'gen') return { level: CFG.level, focus: CFG.focus, topic: CFG.topic, count: n };
    var b = bankOf(CFG.bank), units = b.units.filter(function (u) { return CFG.units.indexOf(u.id) >= 0; });
    var lv = ((b.id.match(/A1|A2|B1|B2|C1/i) || [])[0] || '').toUpperCase() || (/c2$/i.test(b.id) ? 'C1' : '') || { 'v-A0': 'A1', 'v-Movers': 'A1', 'v-Flyers': 'A2', 'v-KET': 'A2', 'v-PET': 'B1', 'v-TeensB1': 'B1', 'v-TeensB2': 'B2', 'v-IELTS': 'C1', 'g-IELTS': 'C1' }[b.id] || 'B1';
    if (b.kind === 'g') return { level: lv, focus: 'grammar', topic: units.map(function (u) { return u.id === 'all' ? lv + ' grammar' : u.t; }).join('; ') + (b.id === 'g-IELTS' ? ' (IELTS academic writing context)' : ''), count: n };
    var words = []; units.forEach(function (u) { u.w.forEach(function (w) { words.push(w[0]); }); });
    return { level: lv, focus: 'vocab', topic: units.map(function (u) { return u.t; }).slice(0, 4).join('; '), words: L.shuffle(words).slice(0, 60), count: n };
  }

  /* ================= running a game ================= */
  async function start() {
    var err = $('#err'); err.textContent = '';
    if (CFG.source !== 'custom' && CFG.source !== 'gen' && CFG.source !== 'chess' && (!CFG.units.length || (CFG.source === 'vg' && !(CFG.gunits || []).length))) { err.textContent = 'Choose at least one unit.'; return; }
    var title = ($('#title').value.trim() || defaultTitle());
    L.ls.set('live.cfg', Object.assign({}, CFG, { title: '' }));
    $('#go').disabled = true;
    var qs = null; SEED = newSeed(); while (L.bank && L.bank.wants(CFG) && !L.bank.ready(CFG)) if (!await L.bank.load(CFG)) break;   // again if the level was changed meanwhile
    if (useAI()) {
      err.style.color = 'var(--navy)'; err.textContent = '✨ AI is writing your questions…';
      try {
        if (CFG.source === 'vg') {   // two requests at the same time: words from the book, grammar from the set
          var n = CFG.count === 'all' ? 30 : +CFG.count, h = halves(), two = await Promise.allSettled([L.api('generate', aiRequest(h[0], Math.max(5, Math.ceil(n / 2)))), L.api('generate', aiRequest(h[1], Math.max(5, Math.floor(n / 2))))]);
          var part = function (i) { return two[i].status === 'fulfilled' ? two[i].value.qs || [] : []; }, all = function (i) { return L.build(Object.assign({}, h[i], { count: 'all' }), BANKS); };
          if (two.every(function (t) { return t.status === 'rejected' && t.reason && t.reason.status === 401; })) { var e401 = new Error('login'); e401.status = 401; throw e401; }
          qs = part(0).length || part(1).length ? mixed(part(0).length ? part(0) : all(0), part(1).length ? part(1) : all(1), n) : null;
        } else qs = (await L.api('generate', aiRequest())).qs;
      } catch (e) { qs = null; if (e.status === 401) { $('#go').disabled = false; err.style.color = ''; err.innerHTML = 'Your sign-in has expired. <a href="/me/#/login" target="_blank" rel="noopener">Sign in again</a>, then press the button again — your settings are kept.'; return; } }
      err.style.color = '';
      if (!qs || !qs.length) err.textContent = 'AI is busy right now, so this game uses the ready-made questions instead.';
      else err.textContent = '';
    }
    var timed = L.mode(CFG.mode).self || L.mode(CFG.mode).team;
    if (timed) {   // self-paced modes: the AI questions plus the whole pool of the chosen units, so questions rarely repeat
      var seenQ = {}; qs = (qs || []).concat(poolQs()).filter(function (q) { var k = q.p + '|' + q.o[q.a]; if (seenQ[k]) return false; seenQ[k] = 1; return true; }).slice(0, 260);
    }
    if (!qs || !qs.length) qs = buildQs();
    if (!qs.length) { $('#go').disabled = false; err.textContent = CFG.source === 'custom' ? 'Write at least one question: question | right answer | wrong answer.' : 'No questions found for this choice.'; return; }
    try {
      var r = L.local ? { room: { pin: String(100000 + Math.floor(Math.random() * 899999)), created: Date.now() }, token: null } : await L.api('host', { title: title, mode: CFG.mode });
      H = { pin: r.room.pin, created: r.room.created, title: title, mode: CFG.mode, drive: CFG.mode === 'race' && CFG.drive !== false, time: +CFG.time, race: +CFG.race, teamsN: +CFG.teams, source: CFG.source === 'custom' ? 'My questions' : courseTitle(),
        seed: SEED, cls: CFG.cls || '', qs: qs, i: -1, phase: 'lobby', players: {}, order: [], ans: {}, qStart: 0, raceEnd: 0, raceId: 0, salt: Math.floor(Math.random() * 1000), feed: [], evn: 0, fzAt: 0, fzEnd: 0 };
      await connect(r.token);
      save(); lobby();
    } catch (e) { $('#go').disabled = false; err.innerHTML = e.code === 'not-configured' ? 'Live games are not switched on yet (see the note above).' : e.status === 401 ? 'Your sign-in has expired. <a href="/me/#/login" target="_blank" rel="noopener">Sign in again</a>, then press the button again — your settings are kept.' : 'Could not open the game room. Try again.'; }
  }
  async function resumeGame(saved) {
    H = saved;
    try { var r = L.local ? { token: null } : await L.api('token', { pin: H.pin, as: 'host' }); await connect(r.token); }
    catch (e) {
      H = null; if (e.code === 'room') { L.ls.set('live.host', null); return vSetup(); }   // the room is closed: nothing to go back to
      await vSetup(); var rb = $('#resume'); if (rb) rb.parentNode.insertAdjacentHTML('beforeend', '<div class="err" role="alert">No connection. The game and all scores are safe on this computer: check the internet and press "Resume it" again.</div>'); return;
    }
    if (H.phase === 'q') { var sent = H.ans; H.i--; next(); H.ans = sent || {}; save(); if (Object.keys(H.ans).length >= activeCount()) return reveal(); render(); return push(true); }   // the question starts again, answers already given count
    render(); push(true);
    if (H.phase === 'race' || H.phase === 'match') raceLoop();
  }
  async function connect(first) {
    var pin = H.pin;
    BUS = await L.connect({ pin: pin, clientId: 'host', token: async function () { if (first) { var t = first; first = null; return t; } return (await L.api('token', { pin: pin, as: 'host' })).token; } });
    BUS.sub('p', onPlayer);
    clearInterval(timers.beat); timers.beat = setInterval(function () { noteShown(); push(true); }, 5000);
  }
  function save() { if (H && !H.arena) L.ls.set('live.host', H); }
  function list() { return H.order.map(function (pid) { return Object.assign({ pid: pid }, H.players[pid]); }); }
  L.narrNames = function () { return list().map(function (p) { return p.name; }); };   // sentences with these are one-off (not recorded ahead)
  function ranked() { return list().sort(function (a, b) { return b.score - a.score || b.correct - a.correct; }); }
  function teamSizes() { var s = []; for (var t = 0; t < H.teamsN; t++) s.push(0); list().forEach(function (p) { if (p.team >= 0) s[p.team]++; }); return s; }
  function teamBoard() {
    if (!H.teamsN) return [];
    if (H.mode === 'tug' && H.tug) return [0, 1].map(function (t) { return [L.TEAMS[t], H.tug[t], t, members(t).length, 0]; }).sort(function (a, b) { return b[1] - a[1]; });
    if (H.mode === 'match' && H.tm) return H.tm.map(function (T, t) { return [L.TEAMS[t], T.prog, t, members(t).length, T.best]; }).sort(function (a, b) { return b[1] - a[1] || b[4] - a[4]; });
    var tot = [], n = [];
    for (var t = 0; t < H.teamsN; t++) { tot.push(0); n.push(0); }
    list().forEach(function (p) { if (p.team >= 0 && p.team < H.teamsN) { tot[p.team] += p.score; n[p.team]++; } });
    return tot.map(function (s, t) { return [L.TEAMS[t], n[t] ? Math.round(s / n[t]) : 0, t, n[t]]; }).sort(function (a, b) { return b[1] - a[1]; });
  }

  function onPlayer(name, d, from) {
    if (!H || !d) return;
    var pid = L.local ? d.pid : from; if (!pid || (!L.local && d.pid && d.pid !== from)) return;
    var p = H.players[pid];
    if (p) p.seen = Date.now();
    if (name === 'join') {
      if (!p) {
        // a student who left and came back on a new connection (closed the browser, another phone): same name and the old
        // player has been silent for a while → they continue with their own score instead of starting from zero
        var nm = String(d.name || '').trim().toLowerCase(), oldPid = nm && H.order.filter(function (o) { var q = H.players[o]; return q && !q.kicked && q.name.trim().toLowerCase() === nm && Date.now() - (q.seen || 0) > 12000; })[0];
        if (oldPid) {
          H.players[pid] = H.players[oldPid]; delete H.players[oldPid]; H.order[H.order.indexOf(oldPid)] = pid; H.players[pid].seen = Date.now();
          if (H.ans && H.ans[oldPid]) { H.ans[pid] = H.ans[oldPid]; delete H.ans[oldPid]; }
          feed('↩️ ' + H.players[pid].name + ' is back', pid, null, ''); save();
          if (H.phase === 'race') sendQs();
          render(); push(true); return;
        }
        if (H.order.length >= 120) return;
        var sizes = teamSizes(), team = H.teamsN ? sizes.indexOf(Math.min.apply(null, sizes)) : -1;
        H.players[pid] = { name: String(d.name || 'Player').slice(0, 24), uid: d.uid || null, team: team, score: 0, correct: 0, answered: 0, streak: 0, gain: 0, ok: null, kicked: false, seen: Date.now() };
        H.order.push(pid); save();
        if (!L.local) L.api('state', { pin: H.pin, players: H.order.length }).catch(function () {});
      } else if (p.kicked) return;
      else p.name = String(d.name || p.name).slice(0, 24);
      if (H.phase === 'race') sendQs();
      if (H.phase === 'match' && H.players[pid].team >= 0 && H.tm[H.players[pid].team]) round(H.players[pid].team);
      render(); push(); return;
    }
    if (!p || p.kicked) return;
    if (name === 'ready') { p.ready = !!d.on; if (H.phase === 'lobby') { save(); render(); push(); } return; }   // ready check: for information, the host starts when they like
    if (name === 'ans' && H.phase === 'q' && d.q === H.i && !H.ans[pid]) {
      H.ans[pid] = { c: +d.c, ms: Date.now() - H.qStart };
      var n = Object.keys(H.ans).length; save();
      if (n >= activeCount()) reveal(); else { render(); push(); }
      return;
    }
    if (name === 'race' && H.phase === 'race') {
      if ((+d.n || 0) < p.answered) { if (Date.now() - (p.told || 0) > 5000) { p.told = Date.now(); sendQs(); } return; }   // a phone that started again from zero: it gets its score back instead of wiping it
      p.score = Math.max(0, Math.min(+d.s || 0, 100000));
      p.correct = Math.max(p.correct, +d.ok || 0); p.answered = Math.max(p.answered, +d.n || 0); scheduleRender(); return;
    }
    if (name === 'need' && H.phase === 'race') sendQs();
    if (H.phase === 'race' && L.mode(H.mode).power) return power(name, d, pid, p);
    if (name === 'pick' && H.phase === 'match') return matchPick(d, pid, p);
  }

  /* ---------- power modes: Treasure Hunt, Cyber Heist, Fishing Frenzy ---------- */
  function ip(n) { var h = 0; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0; return '10.' + (h & 255) + '.' + (h >> 8 & 255) + '.' + (h >> 16 & 255); }
  var ROWC = ['#e8513d', '#f28c1b', '#d9a90f', '#2fa65a', '#1aa3b8', '#3f6fe0', '#8a4fd6', '#d6449a', '#16a085', '#c0392b'];
  var M_UNIT = function () { return L.mode(H.mode).cur || ''; };
  function feed(text, a, b, k, extra) {
    var e = Object.assign({ id: ++H.evn, t: text, a: a || null, b: b || null, k: k || '' }, extra || {});
    H.feed.push(e); if (H.feed.length > 12) H.feed.shift();
    if (L.narrate && (e.k === 'big' || e.k === 'steal' || e.k === 'hack')) L.narrate(e.t);
    BUS.pub('h', 'ev', e);
  }
  function pwOptions(pw) {
    var pool = L.PASSWORDS.filter(function (x) { return x !== pw; });
    return L.shuffle([pw].concat(L.shuffle(pool).slice(0, 3)));
  }
  /* Cyber Heist (made livelier, director 10 Dec 2026). Hacking stays anonymous until it works; then the name is shown.
     - Every 60 seconds the network resets every password (a countdown on the big screen), so shared passwords go stale.
     - A hacked player's firewall reboots with a new password and a 12-second shield.
     - Hacking the same classmate again before the next reset pays less (60%, then 35%) — no punishment any more.
     - Bounty: hacking the player in 1st place pays 50% more, so nobody can hide at the top.
     - No strike back (removed by the director, 20 Dec 2026).
     - A failed attempt sends the target an anonymous alert ("someone tried your password"). */
  function newPw(P, why) {
    var pool = L.PASSWORDS.filter(function (x) { return x !== P.pw; });
    P.pw = pool[Math.floor(Math.random() * pool.length)]; P.pwo = pwOptions(P.pw); P.pwAt = Date.now();
  }
  function power(name, d, pid, p) {
    var cur = M_UNIT(), T = d.to && H.players[d.to], live = T && !T.kicked && d.to !== pid;
    if (name === 'res') {
      // one result per question: ignore repeats (double taps, resent messages) and anything faster than a person can answer
      var nowT = Date.now();
      if (d.n != null && +d.n === p.lastN) return;
      if (nowT - (p.lastRes || 0) < 900) return;
      p.lastRes = nowT; if (d.n != null) p.lastN = +d.n;
      p.answered++; if (d.ok) { p.correct++; p.streak++; } else p.streak = 0;
      // a wrong answer costs money: 10% of what you have (at least 25), never below zero (not in the team games)
      if (!d.ok && H.mode !== 'tug' && H.mode !== 'boss') { var fine = Math.min(p.score, H.mode === 'balloon' || H.mode === 'kart' ? 1 : Math.max(25, Math.round(p.score * 0.1))); p.score -= fine; p.lost = (p.lost || 0) + fine; }
      if (d.ok && H.mode === 'tug' && p.team >= 0 && H.tug) {
        H.tug[p.team]++; p.score++;
        if (Math.abs(H.tug[0] - H.tug[1]) >= H.tugGoal) { H.tugWin = H.tug[0] > H.tug[1] ? 0 : 1; feed('🪢 ' + L.TEAMS[H.tugWin] + ' pulled the rope over the line!', null, null, 'big'); save(); return finish(); }
      }
      if (d.ok && H.mode === 'boss' && H.boss && H.boss.hp > 0) {
        var dmg = 1 + (p.streak >= 3 ? 1 : 0) + (p.streak >= 6 ? 1 : 0);
        H.boss.hp = Math.max(0, H.boss.hp - dmg); p.score += dmg;
        if (dmg >= 3 && p.streak % 3 === 0) feed('⚡ ' + p.name + ' hit Mumbleclaw for ' + dmg + '!', pid, null, 'big');
        if (H.boss.hp <= 0) { H.bossWin = true; feed('🏆 The class beat Mumbleclaw!', null, null, 'big'); save(); return finish(); }
      }
      if (d.ok && H.mode === 'balloon') { p.score += p.streak >= 3 ? 2 : 1; }
      if (d.ok && H.mode === 'kart') { p.score += p.streak >= 3 ? 2 : 1; if (p.streak === 3 || p.streak === 6) feed('🚀 ' + p.name + ' got a turbo boost!', pid, null, 'big'); if (p.score >= H.kartGoal && !H.kartWin) { H.kartWin = p.name; feed('🏁 ' + p.name + ' crossed the finish line first!', pid, null, 'big'); save(); return finish(); } }
      scheduleRender(); return;
    }
    if (name === 'spend' && H.mode === 'cash') { var c = Math.round(+d.v || 0); if (c > 0 && c <= p.score) { p.score -= c; if (d.item) feed(p.name + ' bought ' + String(d.item).slice(0, 30) + '!', pid, null, ''); } scheduleRender(); return; }
    if (name === 'pw') { var pw = String(d.pw || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14); if (pw.length >= 3) { p.pw = pw; p.pwo = pwOptions(pw); } scheduleRender(); return; }
    if (name === 'gain') {
      var v = +d.v || 0, before = p.score;
      if (d.k === 'add') p.score += Math.max(0, Math.min(v, H.mode === 'fish' ? 400 : (H.mode === 'cash' || H.mode === 'hack') ? 1e12 : 1000));
      else if (d.k === 'mul' && (v === 2 || v === 3)) p.score *= v;
      else if (d.k === 'lose' && v > 0 && v <= .5) p.score = Math.round(p.score * (1 - v));
      p.score = Math.max(0, Math.min(Math.round(p.score), 1e15));
      if (d.k === 'mul' && v === 3 && p.score > 0) feed(p.name + ' tripled to ' + L.fmtN(p.score) + ' ' + cur + '!', pid, null, 'big');
      if (d.k === 'lose' && before > 0) feed(p.name + ' lost ' + L.fmtN(before - p.score) + ' ' + cur, pid, null, 'bad');
      if (H.mode === 'mine' && d.ore && v >= 60) feed(p.name + ' mined ' + String(d.ore).slice(0, 30) + ' (+' + Math.round(v) + ' 💎)!', pid, null, 'big');
      if (H.mode === 'fish' && d.fish) p.lf = String(d.fish).slice(0, 30);
      if (H.mode === 'fish' && d.fish && v >= 25) feed(p.name + ' caught ' + String(d.fish).slice(0, 30) + ' (' + Math.round(v) + ' kg)!', pid, null, 'big');
      scheduleRender(); return;
    }
    if (name === 'steal' && live) {
      var pct = Math.max(.1, Math.min(+d.pct || .1, .5)), amt = Math.round(T.score * pct);
      T.score -= amt; p.score += amt;
      feed(p.name + ' took ' + L.fmtN(amt) + ' ' + cur + ' from ' + T.name + '!', pid, d.to, 'steal', { v: amt });
      scheduleRender(); return;
    }
    if (name === 'swap' && live) {
      var a = p.score; p.score = T.score; T.score = a;
      feed(p.name + ' swapped totals with ' + T.name + '!', pid, d.to, 'swap', { v: p.score });
      scheduleRender(); return;
    }
    if (name === 'hack' && live) {
      var nowH = Date.now(), fail = function (why) { BUS.pub('h', 'ev', { id: ++H.evn, t: '', a: pid, b: d.to, k: 'hack', ok: 0, v: 0, quiet: 1, why: why, rev: d.revenge ? 1 : 0 }); scheduleRender(); };
      if (d.revenge) return fail('off');   // strike back removed (director, 20 Dec 2026)
      if (T.shield && T.shield > nowH) return fail('shield');                         // just hacked: firewall up
      var ok = !!T.pw && String(d.guess || '') === T.pw;
      if (!T.pw) ok = Math.random() < .5;
      if (!ok) return fail('');
      H.pairs = H.pairs || {}; var pk = pid + '>' + d.to, times = (H.pairs[pk] || 0) + 1; H.pairs[pk] = times;
      var lead = list().filter(function (x) { return !x.kicked; }).sort(function (a, b) { return b.score - a.score; })[0];
      var bounty = lead && lead.pid === d.to && H.order.length >= 3 && T.score > 0;
      var amt2 = Math.round(T.score * (.15 + Math.random() * .25) * [1, .6, .35][Math.min(times, 3) - 1] * (bounty ? 1.5 : 1));
      amt2 = Math.min(amt2, T.score);
      T.score -= amt2; p.score += amt2;
      newPw(T); T.shield = nowH + 12000;   // the victim's firewall reboots: new password, shield for 12 seconds
      feed((bounty ? '💰 BOUNTY! ' : '') + p.name + ' hacked ' + T.name + ' and took ' + L.fmtN(amt2) + ' ₿!' + (times > 1 ? ' (again: ' + (times === 2 ? '60%' : '35%') + ')' : '') + ' 🔒 New password set.', pid, d.to, 'hack', { v: amt2, ok: 1 });
      scheduleRender(); return;
    }
  }

  /* ---------- Team Match (answers split across teammates' phones) ---------- */
  function members(t) { return H.order.filter(function (pid) { var P = H.players[pid]; return !P.kicked && P.team === t; }); }
  function startMatch() {
    var act = H.order.filter(function (pid) { return !H.players[pid].kicked; });
    if (!H.teamsN) {
      H.teamsN = act.length < 4 ? 1 : Math.min(4, Math.max(2, Math.round(act.length / 3)));
      L.shuffle(act).forEach(function (pid, i) { H.players[pid].team = i % H.teamsN; });
    }
    H.goal = Math.min(10, Math.max(4, H.qs.length));
    H.tm = []; for (var t = 0; t < H.teamsN; t++) { H.tm.push({ order: H.seed && window.IFBank ? IFBank.order(H.qs.length, H.seed, 'team' + t, 6) : L.shuffle(H.qs.map(function (_, i) { return i; })), k: 0, prog: 0, best: 0, seq: 0, last: null }); round(t); }
    H.phase = 'match'; H.raceEnd = Date.now() + H.race * 60000; save(); render(); push(true); raceLoop();
  }
  function round(t) {
    var T = H.tm[t], m = L.shuffle(members(t)), q = H.qs[T.order[T.k % T.order.length]];
    T.seq++; T.p = q.p; T.right = q.o[q.a]; T.a = {};
    if (!m.length) return;
    var per = m.length === 1 ? 4 : 3, others = q.o.filter(function (_, i) { return i !== q.a; });
    var decoys = L.shuffle(H.qs.map(function (x) { return x.o[x.a]; }).filter(function (x, i, arr) { return arr.indexOf(x) === i && q.o.indexOf(x) < 0; }));
    m.forEach(function (pid) { T.a[pid] = []; });
    T.a[m[0]].push(T.right);
    others.forEach(function (o, i) { T.a[m[(i + 1) % m.length]].push(o); });
    m.forEach(function (pid) { while (T.a[pid].length < per && decoys.length) T.a[pid].push(decoys.shift()); T.a[pid] = L.shuffle(T.a[pid]).slice(0, Math.max(per, T.a[pid].length)); });
  }
  function matchPick(d, pid, p) {
    var t = p.team, T = H.tm && H.tm[t]; if (!T || d.seq !== T.seq) return;
    var ok = String(d.v) === T.right; p.answered++;
    if (ok) { T.prog++; T.best = Math.max(T.best, T.prog); p.correct++; p.score += 100; T.last = { ok: 1, by: p.name, w: T.right, seq: T.seq }; }
    else { T.last = { ok: 0, by: p.name, w: String(d.v).slice(0, 80), r: T.right, seq: T.seq, lost: T.prog }; T.prog = 0; }
    T.k++;
    if (T.prog >= H.goal) { T.won = true; save(); return finish(); }
    round(t); save(); render(); push(true);
  }
  function reround() { if (H && H.phase === 'match') { H.tm.forEach(function (_, t) { round(t); }); save(); render(); push(true); } }
  function activeCount() { return list().filter(function (p) { return !p.kicked; }).length; }
  var rt = null; function scheduleRender() { if (rt) return; rt = setTimeout(function () { rt = null; save(); render(); push(); }, 700); }

  /* the state every phone and watcher receives */
  function snapshot(full) {
    var rk = ranked().filter(function (p) { return !p.kicked; }), you = {}, roster = {};
    rk.forEach(function (p, i) { you[p.pid] = [p.score, i + 1, p.gain, p.ok, p.streak]; roster[p.pid] = [p.name, p.team]; });
    var s = { phase: H.phase, mode: H.mode, title: H.title, pin: H.pin, i: H.i, n: H.qs.length, teams: L.TEAMS.slice(0, H.teamsN), roster: roster, you: you,
      board: rk.slice(0, full ? 40 : 10).map(function (p) { return [p.name, p.score, p.team, p.correct, p.answered, p.lf || '', p.pid]; }), tboard: teamBoard(), count: rk.length };
    var q = H.qs[H.i];
    if (H.phase === 'lobby') s.ready = rk.filter(function (p) { return p.ready; }).map(function (p) { return p.pid; });
    if (H.phase === 'q') { s.q = { p: q.p, o: q.o }; s.left = Math.max(0, qTime() - (Date.now() - H.qStart)); s.dur = qTime(); s.got = Object.keys(H.ans); s.answered = s.got.length; }
    if (H.phase === 'reveal' || H.phase === 'board') {
      var counts = q.o.map(function () { return 0; }); Object.values(H.ans).forEach(function (a) { if (counts[a.c] != null) counts[a.c]++; });
      s.q = { p: q.p, o: q.o }; s.reveal = { a: q.a, counts: counts, x: q.x || '' }; s.answered = Object.keys(H.ans).length;
    }
    if (H.phase === 'race' || H.phase === 'match') { s.left = Math.max(0, H.raceEnd - Date.now()); s.dur = H.race * 60000; }
    if (H.drive) s.drive = 1;
    if (L.mode(H.mode).power) {
      s.all = rk.map(function (p) { return [p.pid, p.name, p.score, p.team, H.mode === 'hack' ? (p.pwo || pwOptions(L.PASSWORDS[p.name.length % L.PASSWORDS.length])) : 0]; });
      s.feed = H.feed.slice(-6); if (H.mode === 'hack') { s.haspw = rk.filter(function (p) { return p.pw; }).map(function (p) { return p.pid; }); s.pwr = H.pwResetAt ? Math.max(0, H.pwResetAt - Date.now()) : 60000; s.bounty = rk.length >= 3 && rk[0].score > 0 ? rk[0].name : ''; }
      if (H.mode === 'fish') s.fz = Math.max(0, H.fzEnd - Date.now());
      if (H.mode === 'kart') s.kartGoal = H.kartGoal;
    }
    if (H.tug) { s.tug = H.tug; s.tugGoal = H.tugGoal; s.tugWin = H.tugWin; }
    if (H.boss) { s.boss = H.boss; s.bossWin = !!H.bossWin; }
    if (H.tm) { s.goal = H.goal; s.tm = H.tm.map(function (T) { return { prog: T.prog, best: T.best, seq: T.seq, p: T.p, a: T.a, last: T.last, won: !!T.won }; }); }
    return s;
  }
  var pt = null;
  function push(now) {
    if (!BUS || !H) return;
    var go = function () { pt = null; ST = snapshot(); BUS.pub('h', 'st', ST); };
    if (now) return go();
    if (!pt) pt = setTimeout(go, 120);
  }
  function sendQs() {
    var had = {}; H.order.forEach(function (pid) { var p = H.players[pid], n = Math.max(p.answered, p.lastN || 0); if (n) had[pid] = [p.score, p.correct, n, p.streak]; });   // so that a phone that comes back continues with its score
    BUS.pub('h', 'qs', { id: H.raceId, seed: H.seed ? H.seed + '|' + H.raceId : '', salt: H.salt, had: had, qs: H.qs.map(function (q) { return { p: q.p, o: q.o, h: L.hide(q.a, H.salt) }; }) });
  }

  function lobby() { H.phase = 'lobby'; save(); render(); push(true); }
  function begin() {
    if (!activeCount()) return;
    if (L.narrate) L.narrate(L.mode(H.mode).self ? 'Ready, steady, go! Answer on your phones.' : 'The game starts now. Good luck!', true);
    if (!L.local) L.api('state', { pin: H.pin, status: 'playing', players: H.order.length }).catch(function () {});
    if (H.mode === 'match') return startMatch();
    var act0 = H.order.filter(function (pid) { return !H.players[pid].kicked; });
    if (H.mode === 'tug') {
      if (H.teamsN !== 2) { H.teamsN = 2; L.shuffle(act0).forEach(function (pid, i) { H.players[pid].team = i % 2; }); }
      H.tug = [0, 0]; H.tugGoal = Math.max(12, Math.min(40, act0.length * 3));
    }
    if (H.mode === 'kart') { H.kartGoal = Math.max(20, Math.round(H.race * 4)); H.kartWin = null; }
    if (H.mode === 'boss') { var hp = Math.max(30, act0.length * 14); H.boss = { hp: hp, max: hp }; }
    if (L.mode(H.mode).self) { H.phase = 'race'; H.raceId = Date.now(); H.raceEnd = Date.now() + H.race * 60000; save(); sendQs(); render(); push(true); raceLoop(); }
    else next();
  }
  /* Listening questions: the recording plays on this computer only. Everybody gets a few seconds to read, then the recording, then the
     whole time to answer. The clock for points starts when the recording ends. */
  var READ = 4000, HEAR = null;
  function hearing() { var q = H && H.qs[H.i]; return q && q.r && q.r.f ? READ + q.r.n * 1000 : 0; }
  function qTime() { return H.time * 1000 + hearing() + (H.more || 0); }
  function hush() { clearTimeout(timers.hear); if (HEAR) { HEAR.onended = HEAR.onerror = HEAR.onplaying = null; HEAR.pause(); HEAR = null; } if (L.Music && L.Music.duck) L.Music.duck(false); }
  function hearBox(st) { var b = $('#hear'); if (!b) return; b.dataset.st = st; b.textContent = st === 'wait' ? '🎧 Read the question…' : st === 'on' ? '🔊 Listen…' : st === 'stop' ? '▶ Play the recording' : st === 'bad' ? '↻ The recording did not load. Try again' : '↻ Play again'; b.disabled = st === 'wait' || st === 'on'; }
  function hear(first) {
    var q = H.qs[H.i]; hush(); if (!q || !q.r || !q.r.f) return;
    var a = HEAR = new Audio('/listen/audio/' + q.r.f + '.mp3'), i = H.i, mine = function () { return HEAR === a && H && H.i === i; };
    var stop = function (st) { return function () { if (!mine()) return; if (first && H.phase === 'q') H.held = 1; HEAR = null; if (L.Music && L.Music.duck) L.Music.duck(false); hearBox(st); }; };
    a.preload = 'auto'; a.onerror = stop('bad'); a.onended = function () { if (mine()) { hush(); hearBox('again'); } };
    a.onplaying = function () { if (!mine()) return; if (H.held) { H.held = 0; H.qStart = Date.now() - READ; save(); push(true); } hearBox('on'); };   // the clock waited for the recording
    if (L.Music && L.Music.duck) L.Music.duck(true);
    var go = function () { if (!mine()) return; var p = a.play(); if (p && p.catch) p.catch(stop(a.error ? 'bad' : 'stop')); };
    hearBox('wait'); if (first && !H.held) timers.hear = setTimeout(go, Math.max(0, READ - (Date.now() - H.qStart))); else go();
  }
  function replay() {
    if (H.phase === 'q' && !H.held) { var q = H.qs[H.i], left = qTime() - (Date.now() - H.qStart), need = q.r.n * 1000 + 5000; if (left < need) { H.more = (H.more || 0) + need - left; save(); push(true); } }   // never cut off by the clock
    hear(H.phase === 'q' && !!H.held);
  }
  function next() {
    hush(); H.more = 0; H.held = 0;
    H.i++;
    if (H.i >= H.qs.length) return finish();
    H.phase = 'q'; H.ans = {}; H.qStart = Date.now();
    list().forEach(function (p) { H.players[p.pid].gain = 0; H.players[p.pid].ok = null; });
    noteShown(); save(); render(); push(true); hear(true);
    clearInterval(timers.q); timers.q = setInterval(function () {
      if (H.phase !== 'q') return clearInterval(timers.q);
      if (H.held) H.qStart = Date.now() - READ;
      var left = qTime() - (Date.now() - H.qStart);
      var el = $('#timer'); if (el) { el.style.setProperty('--p', Math.max(0, left / qTime() * 100) + '%'); el.querySelector('span').textContent = Math.max(0, Math.ceil(left / 1000)); }
      if (left <= 0) reveal();
    }, 200);
  }
  function reveal() {
    if (H.phase !== 'q') return;
    clearInterval(timers.q); hush(); H.held = 0;
    var q = H.qs[H.i], lim = H.time * 1000, heard = hearing();
    list().forEach(function (p) {
      var P = H.players[p.pid], a = H.ans[p.pid];
      if (!a) { P.ok = -1; P.gain = 0; P.streak = 0; return; }
      P.answered++;
      if (a.c === q.a) { P.streak++; P.correct++; P.gain = Math.round(1000 * (1 - Math.min(Math.max(0, a.ms - heard), lim) / lim / 2)) + Math.min(P.streak - 1, 5) * 50; P.score += P.gain; P.ok = 1; }
      else { P.ok = 0; P.gain = -Math.min(P.score, 200); P.score += P.gain; P.streak = 0; }   // wrong answer: −200 points
    });
    H.phase = 'reveal'; save(); render(); push(true);
  }
  function board() { hush(); H.phase = 'board'; save(); render(); push(true); }
  function raceLoop() {
    clearInterval(timers.race);
    timers.race = setInterval(function () {
      if (H.phase !== 'race' && H.phase !== 'match') return clearInterval(timers.race);
      var now = Date.now(), left = H.raceEnd - now, el = $('#rtime'); if (el) el.textContent = fmt(left);
      if (H.mode === 'hack') {   // network reset: every 60 seconds all passwords change, so shared passwords go stale
        if (!H.pwResetAt) H.pwResetAt = now + 60000;
        if (now >= H.pwResetAt) { H.pwResetAt = now + 60000; H.pairs = {}; H.order.forEach(function (id) { var P = H.players[id]; if (P && !P.kicked && P.pw) newPw(P); }); feed('🔄 NETWORK RESET — every password just changed!', null, null, 'big'); push(true); }
        var pr = $('#pwr'); if (pr) pr.textContent = fmt(Math.max(0, H.pwResetAt - now));
      }
      if (H.mode === 'fish') {   // a 20-second Frenzy about every 75 seconds
        if (!H.fzAt) H.fzAt = now + 45000;
        if (now >= H.fzAt && now > H.fzEnd) { H.fzEnd = now + 20000; H.fzAt = now + 75000; feed('🌊 FRENZY! Every catch is doubled for 20 seconds!', null, null, 'fz'); push(true); render(); }
        var fz = $('#fzbar'); if (fz) fz.hidden = now > H.fzEnd;
      }
      if (left <= 0) finish();
    }, 500);
    clearInterval(timers.racepush); timers.racepush = setInterval(function () { if (H.phase === 'race' || H.phase === 'match') push(); else clearInterval(timers.racepush); }, 2000);
  }
  function fmt(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  async function finish() {
    try { var w1 = ranked().filter(function (p) { return !p.kicked; })[0]; if (L.narrate && w1 && H.phase !== 'end') L.narrate(H.teamsN || H.mode === 'boss' || H.mode === 'tug' ? 'Time is up! Well done, everyone!' : 'Time is up! The winner is ' + w1.name + '. Well done, everyone!', true); } catch (e) {}
    clearInterval(timers.q); clearInterval(timers.race);
    if (H.phase === 'end') return;
    noteShown(); hush(); H.phase = 'end'; L.sfx('win'); save(); render(); push(true);
    if (L.local || H.saved) return;
    try {
      await L.api('end', { pin: H.pin, mode: H.mode, source: H.source, questions: H.mode === 'classic' ? H.qs.length : 0,
        players: ranked().filter(function (p) { return !p.kicked; }).map(function (p) { return { name: p.name, uid: p.uid, team: p.team >= 0 ? L.TEAMS[p.team] : null, score: p.score, correct: p.correct, answered: p.answered }; }),
        teams: teamBoard().map(function (t) { return { name: t[0], score: t[1], size: t[3] }; }) });
      H.saved = true; save();
      var m = $('#savedmsg'); if (m) m.textContent = 'Scores saved to Recent results.';
    } catch (e) { var m2 = $('#savedmsg'); if (m2) m2.textContent = 'Could not save the scores (they are still on this screen).'; }
  }
  function closeGame() { noteShown(); hush(); clearInterval(timers.beat); if (BUS) BUS.close(); BUS = null; H = null; L.ls.set('live.host', null); history.replaceState(null, '', location.pathname + (L.local ? '?bus=local' : '')); vSetup(); }

  /* inviting: the link always; Telegram only for an open game with a real PIN on the live site (no test rooms, no previews) */
  function invite(s, url) {
    var tg = !L.local && s.phase === 'lobby' && /^\d{6}$/.test(String(s.pin)) && /(^|\.)intellectfirst\.com$/.test(location.hostname);
    return '<div class="inv"><button class="btn navy sm" id="cplink">Copy link</button>' + (tg ? '<a class="btn navy sm" id="tglink" target="_blank" rel="noopener" href="https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent('Join my IF Multiplayer game. PIN: ' + s.pin) + '">Send in Telegram</a>' : '') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#cplink'); if (!b || !H) return; var u = joinUrl(H.pin), say = function (t) { var x = $('#cplink'); if (x) { x.textContent = t; setTimeout(function () { var y = $('#cplink'); if (y) y.textContent = 'Copy link'; }, 2000); } };
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { say('Copied'); }, function () { prompt('Copy the link', u); }); else prompt('Copy the link', u);
  });

  /* ================= stage rendering (host and watchers) ================= */
  function render() {
    if (WATCH) return renderStage(ST, false);
    if (!H) { if (L.Music) L.Music.follow('setup'); return; }
    var snap = snapshot(true);
    if (L.Music) { L.Music.ui($('#back')); L.Music.follow(H.phase, H.mode, H.phase === 'q' ? H.qStart + qTime() - Date.now() : snap.left); }
    renderStage(snap, true);
  }
  /* Fishing Frenzy: a lagoon at sunset. Every student has a boat; the more kilos they catch, the deeper their line goes,
     with their latest catch on the hook. Animations keep their phase across re-draws (negative delays from the clock). */
  var LAKE_PREV = {};
  var FISHE = { 'an old boot': '👢', 'a sardine': '🐟', 'a clownfish': '🐠', 'a pufferfish': '🐡', 'a squid': '🦑', 'an octopus': '🐙', 'a dolphin': '🐬', 'a shark': '🦈', 'a whale': '🐋', 'a crab': '🦀', 'a lobster': '🦞', 'a turtle': '🐢', 'a golden mermaid': '🧜' };
  function fishIcon(n) { n = String(n || '').toLowerCase(); if (FISHE[n]) return FISHE[n]; for (var k in FISHE) if (n.indexOf(k.replace(/^an? /, '')) >= 0) return FISHE[k]; return n ? '🐟' : ''; }
  function lake(s, top) {
    var n = Math.max(1, top.length), mx = Math.max(1, top.length ? top[0][1] : 1), t = Date.now() / 1000, ph = function (p) { return '-' + (t % p).toFixed(2) + 's'; };
    var h = '<div class="lake' + (s.fz ? ' fz' : '') + '" style="--n:' + n + '">' +
      '<div class="lk-sky"><i class="lk-sun"></i><i class="lk-cloud c1" style="animation-delay:' + ph(70) + '"></i><i class="lk-cloud c2" style="animation-delay:' + ph(95) + '"></i><span class="lk-gull" style="animation-delay:' + ph(28) + '">〰</span></div>' +
      '<div class="lk-water"><i class="lk-wave w1" style="animation-delay:' + ph(9) + '"></i><i class="lk-wave w2" style="animation-delay:' + ph(13) + '"></i>' +
      '<div class="lk-deco">' + ['🐟', '🐠', '🐡', '🐟', '🦑'].map(function (e, i) { return '<span style="top:' + (30 + i * 13) + '%;animation-duration:' + (18 + i * 5) + 's;animation-delay:' + ph(18 + i * 5) + '">' + e + '</span>'; }).join('') + '</div>' +
      '<i class="lk-weed l"></i><i class="lk-weed r"></i><div class="lk-sand"></div></div>' +
      '<div class="lk-lanes">';
    h += top.map(function (p, i) {
      var key = p[0], d = Math.round(12 + 52 * Math.sqrt(p[1] / mx)), from = LAKE_PREV[key] == null ? d : LAKE_PREV[key]; LAKE_PREV[key] = d;
      var fishE = fishIcon(p[5]) || '🪝', hue = (i * 47 + 8) % 360;
      return '<div class="lk-lane' + (i === 0 && p[1] > 0 ? ' lead' : '') + '">' +
        '<div class="lk-boat" style="--h:' + hue + 'deg;animation-delay:' + ph(3.2 + (i % 3) * .4) + '">' + (i === 0 && p[1] > 0 ? '<span class="lk-crown">👑</span>' : '') +
        '<span class="lk-who">🎣</span><svg viewBox="0 0 120 44" aria-hidden="true"><path d="M4 12h112l-14 26a8 8 0 0 1-7 4H25a8 8 0 0 1-7-4z" fill="hsl(var(--h) 70% 52%)"/><path d="M4 12h112l-3 6H7z" fill="#fff" opacity=".85"/><rect x="52" y="2" width="16" height="10" rx="2" fill="hsl(var(--h) 45% 35%)"/></svg>' +
        '<b class="lk-name">' + esc(p[0]) + '</b><span class="lk-kg">' + L.fmtN(p[1]) + ' kg</span></div>' +
        '<div class="lk-line" style="--from:' + from + '%;--to:' + d + '%"><span class="lk-hook">' + fishE + '</span></div></div>';
    }).join('');
    return h + '</div></div>';
  }
  function teamColor(t) { return t >= 0 ? L.HEX[t] : 'rgba(255,255,255,.4)'; }
  /* Cyber Heist: a sci-fi hacking screen (digital rain of letters, scanlines, neon nodes, terminal feed) */
  var RAIN = null;
  function cyber(on) {
    document.body.classList.toggle('cyber', on);
    if (on && !RAIN) {
      var c = document.createElement('canvas'); c.id = 'cyrain'; document.body.prepend(c);
      var x = c.getContext('2d'), cols = [], fs = 16, CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#@%&<>/{}[]=+*';
      var size = function () { c.width = innerWidth; c.height = innerHeight; cols = Array.from({ length: Math.ceil(c.width / fs) }, function () { return Math.random() * c.height / fs; }); };
      size(); addEventListener('resize', size);
      RAIN = setInterval(function () {
        x.fillStyle = 'rgba(2,8,6,.12)'; x.fillRect(0, 0, c.width, c.height); x.font = fs + 'px ui-monospace,Menlo,Consolas,monospace';
        cols.forEach(function (y, i) { x.fillStyle = Math.random() < .03 ? '#d8fff0' : i % 7 === 0 ? '#22d3ee' : '#00ff9c'; x.fillText(CH[Math.floor(Math.random() * CH.length)], i * fs, y * fs); cols[i] = y * fs > c.height && Math.random() > .975 ? 0 : y + 1; });
      }, 55);
    } else if (!on && RAIN) { clearInterval(RAIN); RAIN = null; var old = document.getElementById('cyrain'); if (old) old.remove(); }
  }
  function renderStage(s, host) {
    if (!s) return;
    stage(true);
    cyber(s.mode === 'hack' && (s.phase === 'race' || s.phase === 'end' || s.phase === 'lobby'));
    document.body.classList.toggle('treasure', s.mode === 'gold' && (s.phase === 'race' || s.phase === 'end' || s.phase === 'lobby'));
    document.body.classList.toggle('heist', s.mode === 'cash' && (s.phase === 'race' || s.phase === 'end' || s.phase === 'lobby'));
    var pp = $('#pinpill'); pp.hidden = s.phase === 'lobby' || s.phase === 'end'; pp.innerHTML = 'PIN <b>' + s.pin + '</b> · ' + s.count + ' players';
    var h = '<div class="stage">';
    if (s.phase === 'lobby') {
      var url = joinUrl(s.pin);
      h += '<div class="lobby"><div class="joincard"><div class="url">Go to <b>' + esc(location.host) + '/live</b></div><div class="pin">' + s.pin + '</div><div class="qr">' + (window.qrcode ? L.qr(url) : '') + '</div><div class="url">or scan with your phone camera</div>' + (host ? invite(s, url) : '') + '</div>' +
        '<div><h1>' + esc(s.title) + '</h1><div class="count">' + s.count + ' player' + (s.count === 1 ? '' : 's') + ' joined' + (host && s.count && s.ready ? ' · ' + s.ready.length + ' ready' : '') + '</div>';
      var rost = Object.entries(s.roster);
      if (s.teams.length) {
        h += '<div class="teams">' + s.teams.map(function (tn, t) { var mem = rost.filter(function (e) { return e[1][1] === t; }); return '<div class="team" style="box-shadow:inset 0 4px 0 ' + L.HEX[t] + '"><h3><span>' + esc(tn) + '</span><span>' + mem.length + '</span></h3><div class="chips">' + mem.map(function (e) { return chip(e, host, s.ready); }).join('') + '</div></div>'; }).join('') + '</div>';
      } else h += '<div class="chips">' + rost.map(function (e) { return chip(e, host, s.ready); }).join('') + '</div>';
      if (host) h += '<div class="ctrl" style="margin-top:24px"><button class="btn big" id="begin"' + (s.count ? '' : ' disabled') + '>Start game</button><button class="btn ghost sm" id="cancel">Close room</button><span style="opacity:.7;font-size:14px">' + (s.teams.length ? 'Tap a name to move them to another team. ' : 'Tap a name to remove it. ') + (L.mode(H.mode).self || L.mode(H.mode).team ? L.mode(H.mode).icon + ' ' + L.mode(H.mode).name + ' · ' + H.race + ' min' : H.qs.length + ' questions · ' + H.time + ' s each') + '</span></div>';
      h += '</div></div>';
    } else if (s.phase === 'q' || s.phase === 'reveal') {
      var rv = s.reveal, tot = Math.max(1, s.answered || 0);
      h += '<div class="qhead"><span class="num">Question ' + (s.i + 1) + ' of ' + s.n + '</span><span class="spacer"></span>' +
        (s.phase === 'q' ? '<span class="pill">' + s.answered + ' / ' + s.count + ' answered</span><div class="timer" id="timer" style="--p:' + (s.left / s.dur * 100) + '%"><span>' + Math.ceil(s.left / 1000) + '</span></div>' : '<span class="pill">' + s.answered + ' answered</span>') + '</div>' +
        '<div class="qtext">' + L.qhtml(s.q.p, esc, s.q.o) + '</div>' +
        '<div class="answers' + L.ocls(s.q) + '">' + s.q.o.map(function (o, k) {
          var cls = rv ? (k === rv.a ? ' right' : ' dim') : '';
          return '<div class="opt o' + k + cls + '"><span class="sh">' + L.SHAPES[k] + '</span>' + L.ohtml(s.q, k, esc) + (rv ? '<span class="cnt">' + (k === rv.a ? '✓ ' : '') + rv.counts[k] + '</span><span class="bar" style="width:' + (rv.counts[k] / tot * 100) + '%"></span>' : '') + '</div>';
        }).join('') + '</div>' +
        '<div class="expl">' + (rv && rv.x ? esc(rv.x) : '') + '</div>';
      if (host) h += '<div class="ctrl" style="justify-content:flex-end">' + (hearing() ? '<button class="btn ghost sm" id="hear"' + (HEAR ? ' disabled' : '') + ' style="margin-right:auto">' + (H.held ? '▶ Play the recording' : !HEAR ? '↻ Play again' : HEAR.paused ? '🎧 Read the question…' : '🔊 Listen…') + '</button>' : '') + (s.phase === 'q' ? '<button class="btn ghost sm" id="skip">Show answer now</button>' : '<button class="btn big" id="toboard">Scores →</button>') + '</div>';
    } else if (s.phase === 'race' && (s.mode === 'tug' || s.mode === 'boss' || s.mode === 'balloon' || s.mode === 'kart')) {
      var M2 = L.mode(s.mode);
      h += '<div class="board kid"><h2>' + M2.icon + ' ' + esc(s.title) + '</h2><div style="text-align:center;margin-bottom:10px"><span class="pill" style="font-size:22px">⏱ <span id="rtime">' + fmt(s.left) + '</span></span></div>';
      if (s.mode === 'tug' && s.tug) {
        var diff = s.tug[0] - s.tug[1], pos = Math.max(-1, Math.min(1, diff / s.tugGoal)) * 40;   // % from the centre
        h += '<div class="tugwrap"><div class="tugteam" style="--c:' + L.HEX[0] + '"><b>' + esc(s.teams[0] || 'Team 1') + '</b><span>' + s.tug[0] + ' pulls</span></div><div class="tugfield"><div class="tugline l"></div><div class="tugline r"></div><div class="tugrope" style="transform:translateX(' + (-pos) + '%)"><span class="pl l">🧒🧒🧒</span><span class="knot">🎀</span><span class="pl r">🧒🧒🧒</span></div></div><div class="tugteam" style="--c:' + L.HEX[1] + '"><b>' + esc(s.teams[1] || 'Team 2') + '</b><span>' + s.tug[1] + ' pulls</span></div></div><p class="mini" style="text-align:center;color:rgba(255,255,255,.7)">Pull the knot ' + s.tugGoal + ' pulls past the other team to win.</p>';
      } else if (s.mode === 'boss' && s.boss) {
        var pc = Math.round(s.boss.hp / s.boss.max * 100);
        h += '<div class="bosswrap"><div class="monster' + (pc < 35 ? ' weak' : '') + '">👾</div><div class="bossname">Mumbleclaw the Word Monster</div><div class="hpbar"><i style="width:' + pc + '%"></i><span>' + s.boss.hp + ' / ' + s.boss.max + ' HP</span></div></div>';
        h += '<div class="hitters">' + s.board.slice(0, 8).map(function (p, i) { return '<span>' + (i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '⚔️') + ' ' + esc(p[0]) + ' <b>' + p[1] + '</b></span>'; }).join('') + '</div>';
      } else {   // Kart Quest and Balloon Race: the 3D race (live/race3d.js)
        if (s.mode === 'kart') h += '<p class="mini" style="text-align:center;color:rgba(255,255,255,.75);margin:-4px 0 6px">🏁 First to ' + (s.kartGoal || 30) + ' laps wins</p>';
        h += '<div class="r3slot" id="r3slot"></div>';
      }
      if (s.feed && s.feed.length) h += '<div class="kidfeed">' + s.feed.slice(-3).reverse().map(function (e) { return '<span>' + esc(e.t) + '</span>'; }).join('') + '</div>';
      h += '</div>';
      if (host) h += '<div class="ctrl" style="justify-content:flex-end">' + ADDT() + '<button class="btn ghost sm" id="endnow">End game</button></div>';
    } else if (s.phase === 'board' || s.phase === 'race') {
      var race = s.phase === 'race', MM = L.mode(s.mode), cur = MM.power ? ' ' + MM.cur : '', top = s.board.slice(0, race ? (MM.power ? 10 : 12) : 6), max = Math.max(1, s.board.length ? s.board[0][1] : 1);
      var cy = s.mode === 'hack' && race;
      if (cy) h += '<div class="cyhud"><span>▣ IF-NET // SECURE SERVER CLUSTER</span><span class="blink">● LIVE INTRUSION MONITOR</span><span>NODES ONLINE: ' + s.board.length + '</span></div>';
      if (MM.power) h += '<div class="pgrid">';
      h += '<div class="board' + (race && s.mode === 'race' && L.Race3D ? ' r3' : '') + '"><h2' + (cy ? ' class="glitch" data-t="' + esc('> ' + s.title.toUpperCase()) + '"' : '') + '>' + (cy ? esc('> ' + s.title.toUpperCase()) : (race ? (MM.power ? MM.icon + ' ' : '') + esc(s.title) : 'Scoreboard')) + '</h2>' + (race ? '<div style="text-align:center;margin-bottom:6px"><span class="pill" style="font-size:22px">⏱ <span id="rtime">' + fmt(s.left) + '</span></span>' + (s.mode === 'hack' ? ' <span class="pill" title="Every password changes when this reaches zero">🔄 Reset <span id="pwr">' + fmt(s.pwr || 60000) + '</span></span>' + (s.bounty ? ' <span class="pill">💰 Bounty on ' + esc(s.bounty) + '</span>' : '') : '') + (s.mode === 'fish' ? ' <span class="pill fz" id="fzbar"' + (s.fz ? '' : ' hidden') + '>🌊 FRENZY ×2</span>' : '') + '</div>' : '');
      if (s.tboard.length) { var tm = Math.max(1, s.tboard[0][1]); h += s.tboard.map(function (t, i) { return '<div class="brow t" style="--c:' + L.HEX[t[2]] + '"><span class="fill" style="width:' + (t[1] / tm * 100) + '%;background:' + L.HEX[t[2]] + '40"></span><span class="r">' + (i + 1) + '</span><span class="n">' + esc(t[0]) + ' <small style="opacity:.6">· ' + t[3] + ' players · average</small></span><span class="s">' + t[1] + '</span></div>'; }).join('') + '<div style="height:8px"></div>'; }
      if (race && s.mode === 'fish') h += lake(s, s.board.slice(0, 10)); else
      if (race && (s.mode === 'race' || s.mode === 'mine' || s.mode === 'gold' || s.mode === 'cash') && L.Race3D) h += '<div class="r3slot" id="r3slot"></div></div>'; else
      h += top.map(function (p, i) { return '<div class="brow' + (i === 0 ? ' first' : '') + '" style="--k:' + ROWC[i % ROWC.length] + '"><span class="fill" style="width:' + (p[1] / max * 100) + '%"></span><span class="r">' + (cy ? ('0' + (i + 1)).slice(-2) : i + 1) + '</span><span class="n">' + (cy ? esc(p[0].toUpperCase().replace(/\s+/g, '_')) + '<small class="ip">' + ip(p[0]) + '</small>' : esc(p[0])) + (p[2] >= 0 && s.teams.length ? ' <small style="color:' + teamColor(p[2]) + '">●</small>' : '') + '</span><span class="s">' + (MM.power ? L.fmtN(p[1]) + cur : p[1]) + '</span></div>'; }).join('') + '</div>';
      if (MM.power) h += '<div class="feed"><h3>' + (cy ? 'root@if-net:~$ tail -f breach.log' : s.mode === 'gold' ? '📜 Captain’s log' : s.mode === 'cash' ? '🚨 Police scanner' : 'Live feed') + '</h3>' + ((s.feed || []).slice().reverse().map(function (e) { return '<div class="fe ' + esc(e.k) + '">' + (cy ? (e.k === 'hack' || e.k === 'steal' ? '<b>ACCESS GRANTED</b> ' : '<b class="ok">&gt;</b> ') : '') + esc(e.t) + '</div>'; }).join('') || '<p class="mini" style="color:rgba(255,255,255,.6)">' + (s.mode === 'gold' ? 'Steals and swaps appear here…' : s.mode === 'hack' ? 'Hacks appear here…' : s.mode === 'mine' ? 'Gold and diamonds appear here…' : 'Big catches appear here…') + '</p>') + '</div></div>';
      if (host) h += '<div class="ctrl" style="justify-content:flex-end">' + (race ? ADDT() + '<button class="btn ghost sm" id="endnow">End race now</button>' : '<button class="btn big" id="nextq">' + (s.i + 1 >= s.n ? 'Final results →' : 'Next question →') + '</button><button class="btn ghost sm" id="endnow">End game</button>') + '</div>';
    } else if (s.phase === 'match') {
      h += '<div class="board" style="max-width:1000px"><h2>🤝 ' + esc(s.title) + '</h2><div style="text-align:center;margin-bottom:8px"><span class="pill" style="font-size:22px">⏱ <span id="rtime">' + fmt(s.left) + '</span></span> <span class="pill">First team to ' + s.goal + ' right in a row wins</span></div>';
      h += s.tm.map(function (T, t) {
        var mem = Object.entries(s.roster).filter(function (e) { return e[1][1] === t; }).map(function (e) { return e[1][0]; });
        var lt = T.last, msg = lt ? (lt.ok ? '✓ ' + esc(lt.by) + ' found “' + esc(lt.w) + '”' : '✗ ' + esc(lt.by) + ' chose “' + esc(lt.w) + '” — back to zero!') : 'Talk to your team!';
        return '<div class="lane" style="--c:' + L.HEX[t] + '"><div class="lh"><b>' + esc(s.teams[t]) + '</b><span class="mini" style="color:rgba(255,255,255,.65)">' + mem.map(esc).join(', ') + '</span><span class="spacer"></span><span class="lp">' + T.prog + ' / ' + s.goal + '</span></div>' +
          '<div class="track">' + Array.from({ length: s.goal }, function (_, i) { return '<span class="' + (i < T.prog ? 'on' : '') + '"></span>'; }).join('') + '<i style="left:calc(' + (T.prog / s.goal * 100) + '% - 18px)">' + ['🦊', '🐬', '🦉', '🐢'][t] + '</i></div>' +
          '<div class="lm ' + (lt ? lt.ok ? 'ok' : 'no' : '') + '">' + msg + '</div></div>';
      }).join('') + '</div>';
      if (host) h += '<div class="ctrl" style="justify-content:flex-end"><button class="btn ghost sm" id="reround" title="Use this if a team is stuck, e.g. a student left">New question for every team</button>' + ADDT() + '<button class="btn ghost sm" id="endnow">End game</button></div>';
    } else if (s.phase === 'end') {
      var b = s.board, order = [1, 0, 2], hts = [210, 150, 110];
      h += '<div class="board"><h2>' + (s.mode === 'boss' ? (s.bossWin ? '🏆 The class beat Mumbleclaw!' : '👾 Mumbleclaw got away… next time!') : s.tboard.length ? esc(s.tboard[0][0]) + ' wins!' : 'Winners') + '</h2><div class="podium">' + order.map(function (k) { var p = b[k]; return p ? '<div class="p"><b>' + esc(p[0]) + '</b><small>' + (L.mode(s.mode).power ? L.fmtN(p[1]) + ' ' + L.mode(s.mode).unit : p[1] + ' points') + '</small><div class="blk" style="height:' + hts[k] + 'px">' + (k + 1) + '</div></div>' : ''; }).join('') + '</div>';
      if (s.tboard.length) h += s.tboard.map(function (t, i) { return '<div class="brow t" style="--c:' + L.HEX[t[2]] + '"><span class="r">' + (i + 1) + '</span><span class="n">' + esc(t[0]) + '</span><span class="s">' + t[1] + (s.mode === 'match' ? ' in a row' : ' avg') + '</span></div>'; }).join('');
      h += '<table class="tbl" style="margin-top:14px"><thead><tr><th>#</th><th>Player</th><th>Points</th><th>Correct</th></tr></thead><tbody>' + b.map(function (p, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(p[0]) + (p[2] >= 0 && s.teams.length ? ' <small style="color:' + teamColor(p[2]) + '">' + esc(s.teams[p[2]]) + '</small>' : '') + '</td><td>' + p[1] + '</td><td>' + p[3] + ' / ' + p[4] + '</td></tr>'; }).join('') + '</tbody></table></div>';
      if (host) h += '<div class="ctrl" style="justify-content:center"><span id="savedmsg" style="opacity:.75">' + (L.local ? '' : H.saved ? 'Scores saved to Recent results.' : 'Saving scores…') + '</span><button class="btn big" id="again">New game</button></div>';
      else h += '<div class="ctrl" style="justify-content:center"><a class="btn" href="/live/host/">Back to IF Multiplayer</a></div>';
    }
    h += '</div>';
    view.innerHTML = h;
    if (L.Race3D) { var r3 = $('#r3slot'); if (r3) L.Race3D.show(r3, s.board.slice(0, 12).map(function (p, i) { return { id: p[6] || p[0] + '#' + i, name: p[0], score: p[1], color: ROWC[H && H.order && p[6] ? Math.max(0, H.order.indexOf(p[6])) % ROWC.length : i % ROWC.length] }; }), s.mode === 'balloon' ? { kind: 'balloon', per: 2.6, unit: 'm' } : s.mode === 'kart' ? { per: 2.6, unit: 'laps' } : s.mode === 'mine' ? { kind: 'mine', per: .5, unit: '💎' } : s.mode === 'gold' ? { kind: 'treasure', per: .05, unit: '🪙' } : s.mode === 'cash' ? { kind: 'heist', per: .05, unit: '💰' } : null); else L.Race3D.stop(); }
    if (!host) return;
    var on = function (id, fn) { var el = $('#' + id); if (el) el.onclick = fn; };
    on('begin', begin); on('cancel', function () { if (!L.local) L.api('state', { pin: H.pin, status: 'ended' }).catch(function () {}); H.phase = 'end'; push(true); closeGame(); });
    on('reround', reround); on('skip', reveal); on('hear', replay); on('toboard', board); on('nextq', next); on('endnow', finish); on('again', closeGame);
    view.querySelectorAll('[data-pid]').forEach(function (b) {
      b.onclick = function () {
        var P = H.players[b.dataset.pid]; if (!P) return;
        if (H.teamsN) P.team = (P.team + 1) % H.teamsN;
        else { P.kicked = true; }
        save(); render(); push();
      };
    });
  }
  function chip(e, host, ready) { var on = ready && ready.indexOf(e[0]) >= 0 ? ' ✓<span class="sr"> ready</span>' : ''; return host ? '<button class="chip' + (on ? ' rd' : '') + '" data-pid="' + esc(e[0]) + '" title="' + (H.teamsN ? 'Move to the next team' : 'Remove') + '">' + esc(e[1][0]) + on + '</button>' : '<span class="chip">' + esc(e[1][0]) + '</span>'; }

  /* ================= watch mode ================= */
  async function vWatch(pin) {
    // This browser started the game: watching it would leave the game with no host screen (students play on, but
    // nothing is counted or shown). Take the host screen back instead.
    var mine = L.ls.get('live.host');
    if (mine && String(mine.pin) === String(pin)) { history.replaceState(null, '', location.pathname); return resumeGame(mine); }
    WATCH = pin;
    setTimeout(function () { if (!ST && WATCH) view.innerHTML = '<div class="stage"><h2>No picture from this game yet</h2><p>The scoreboard is sent by the screen that started the game. That screen is closed, asleep or offline.</p><p>On the computer that started the game, open <b>intellectfirst.com/live/host/</b> and press <b>Resume it</b>. This page will show the game by itself as soon as it is back.</p><p><a class="btn" href="/live/host/">Back</a></p></div>'; }, 9000);
    var wb = $('#wbar'); wb.hidden = false; wb.textContent = 'Watching game ' + pin + ' live';
    view.innerHTML = '<div class="stage"><p>Connecting…</p></div>'; stage(true);
    try {
      var r = L.local ? { token: null, room: { title: '' } } : await L.api('token', { pin: pin, as: 'watch' });
      var first = r.token;
      BUS = await L.connect({ pin: pin, token: async function () { if (first) { var t = first; first = null; return t; } return (await L.api('token', { pin: pin, as: 'watch' })).token; } });
      BUS.sub('h', function (name, d) { if (name === 'st') { ST = d; render(); } });
      setInterval(function () { if (ST && (ST.phase === 'race' || ST.phase === 'match' || ST.phase === 'q')) { var el = $('#rtime'); if (el) { ST.left = Math.max(0, ST.left - 1000); el.textContent = fmt(ST.left); } } }, 1000);
    } catch (e) { view.innerHTML = '<div class="stage"><p>' + (e.code === 'room' ? 'This game has finished.' : e.status === 401 ? 'Please sign in with your teacher account.' : 'Could not open this game.') + '</p><p><a class="btn" href="/live/host/">Back</a></p></div>'; }
  }

  /* IF Arena party: /play/ opens this page in a hidden frame on the challenger's phone. It runs the game for the invited
     players (General English at their level, a self-paced mode), tells the page the PIN, starts when the page says so,
     and reports the players and the final ranking. */
  async function arenaHost(A) {
    var up = function (m) { try { parent.postMessage(Object.assign({ arena: 1 }, m), location.origin); } catch (e) {} };
    L.narr.on = false; L.sfx.off = true;
    try {
      BANKS = (await (await fetch('/live/banks.json')).json()).banks;
      CFG = Object.assign({}, CFG, { source: 'gen', level: A.level || 'B1', focus: 'mix', topic: '', ai: false, mode: A.mode, race: Math.max(2, Math.min(10, +A.mins || 4)), teams: 0, count: 'all', drive: false, time: 20, by: 'bank', cls: 'arena' });
      if (L.bank) await L.bank.load(CFG);
      var qs = poolQs(); if (!qs.length) qs = buildQs();
      var title = 'IF Arena · ' + L.mode(A.mode).name;
      var r = L.local ? { room: { pin: String(100000 + Math.floor(Math.random() * 899999)), created: Date.now() }, token: null } : await L.api('host', { title: title, mode: A.mode, arena: true });
      H = { pin: r.room.pin, created: r.room.created, title: title, mode: A.mode, drive: false, time: 20, race: CFG.race, teamsN: 0, source: 'IF Arena · General English ' + CFG.level, arena: true, seed: SEED, cls: 'arena',
        qs: qs, i: -1, phase: 'lobby', players: {}, order: [], ans: {}, qStart: 0, raceEnd: 0, raceId: 0, salt: Math.floor(Math.random() * 1000), feed: [], evn: 0, fzAt: 0, fzEnd: 0 };
      await connect(r.token); lobby();
      up({ t: 'room', pin: H.pin });
    } catch (e) { up({ t: 'error', code: e.code || e.status || 'x' }); return; }
    addEventListener('message', function (e) { if (e.origin !== location.origin || !e.data || !e.data.arena) return; if (e.data.t === 'begin' && H && H.phase === 'lobby') begin(); if (e.data.t === 'close' && H) { H.phase = 'end'; push(true); } });
    setInterval(function () { if (!H) return; up({ t: 'st', phase: H.phase, left: H.raceEnd ? Math.max(0, H.raceEnd - Date.now()) : 0, players: ranked().filter(function (p) { return !p.kicked; }).map(function (p) { return { name: p.name, uid: p.uid || null, score: p.score, correct: p.correct }; }) }); }, 1000);
  }
  if (qsp.get('arena')) { try { arenaHost(JSON.parse(qsp.get('arena'))); } catch (e) {} }
  else if (qsp.get('watch')) vWatch(qsp.get('watch').replace(/\D/g, ''));
  else vSetup();
})();
