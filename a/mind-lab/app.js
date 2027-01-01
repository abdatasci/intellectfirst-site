/* IF Brain Training (IF Mind Lab until 1 Jan 2027; the address, the save keys and the ids are the same) — 28 English brain-training games. Seven original IF Academy games (B1–C2) and seventeen word games
   on every word of the IF App courses (Pre A1–C2). Every game keeps its own level, which moves with the answers.
   SIGNAL LOCK (focus) · HYPERREAD (reading speed) · ECHO (listening) · GLYPH FORGE (spelling & writing)
   PRECISION (vocabulary) · FAULT LINE (grammar) · VOICE GATE (speaking).
   Scores, best scores, a skill rating per area and the daily session are kept on this device. */
(function () {
  'use strict';
  var D = window.ML_DATA, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var view = $('#view');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  // ?kids=1: IF Mind Lab for young learners (Pre A1 Starters, A1 Movers, A2 Flyers). Teens and adults: A1–C2 (A0 Beginners start at A1).
  var KIDS = /[?&]kids=1/.test(location.search);
  var LEVELS = KIDS ? ['PA1', 'A1', 'A2'] : ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  var SPD = function (lv) { return Math.max(0, ['B1', 'B2', 'C1', 'C2'].indexOf(lv)); };   // speed steps start at B1
  // General English (by level), Business English and IELTS (their own words, texts and sentences; the level sets the speed)
  var TRACKS = { general: 'General', business: 'Business', ielts: 'IELTS' };
  var T = window.ML_TRACKS || {};
  function data(kind, lv) { return (S.tr !== 'general' && T[S.tr] && T[S.tr][kind]) || D[kind][lv]; }
  var trk = function () { return S.tr === 'general' ? '' : TRACKS[S.tr] + ' · '; };
  var gkey = function (id) { return (S.tr === 'general' ? '' : S.tr + ':') + id; };
  // every game keeps its own level and moves it with the answers (3 right in a row: up · 2 wrong in a row: down)
  var glevel = function (id) { var v = S.glv[gkey(id)], g = byId(id); if (v != null) return KIDS ? Math.min(v, kidOpen()) : v; return g && g.words ? Math.max(0, ['PA1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(S.lv)) : Math.max(0, LEVELS.indexOf(S.lv)); };
  var bkey = function (lv, id) { return (S.tr === 'general' ? '' : S.tr + ':') + lv + ':' + id; };
  var day = function () { return new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); };

  /* ---------- saved state ---------- */
  var KEY = KIDS ? 'ifml.kids.v1' : 'ifml.v1', S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  (function () { var q = ((location.search.match(/[?&]lv=([A-Za-z0-9]+)/) || [])[1] || '').toUpperCase(); if (q === 'A0' || q === 'PREA1') q = KIDS ? 'PA1' : 'A1'; if (LEVELS.indexOf(q) >= 0 && !S.lvSet) S.lv = q; })();   // opened from IF App with the student's level
  // saved game levels from before A1/A2 existed (B1 was the first level): move them up two places, once
  if (!KIDS && S.glv && !S.lv2) { Object.keys(S.glv).forEach(function (k) { if (!/:w:|^w:/.test(k)) S.glv[k] = S.glv[k] + 2; }); }
  S.lv2 = 1;
  S.lv = LEVELS.indexOf(S.lv) >= 0 ? S.lv : (KIDS ? 'PA1' : 'B1'); S.tr = KIDS ? 'general' : TRACKS[S.tr] ? S.tr : 'general';
  (function () { var q = (location.search.match(/[?&]track=([a-z]+)/) || [])[1]; if (q && TRACKS[q]) S.tr = q; })();   // opened from IF App IELTS / Business
  S.best = S.best || {}; S.rate = S.rate || {}; S.days = S.days || {}; S.plays = S.plays || 0; S.glv = S.glv || {}; S.wlv = S.wlv || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- the games ---------- */
  var SK = { focus: 'Focus', speed: 'Reading speed', listen: 'Listening', write: 'Writing', vocab: 'Vocabulary', grammar: 'Grammar', speak: 'Speaking' };
  var GAMES = [
    { id: 'signal', t: 'SIGNAL LOCK', sk: 'focus', c1: '#22d3ee', c2: '#6366f1', p: 'Words stream down three lanes. Lock on to the ones that fit the rule — ignore the rest. Speed rises as you go.', run: signal },
    { id: 'hyper', t: 'HYPERREAD', sk: 'speed', c1: '#a78bfa', c2: '#22d3ee', p: 'Short texts flash a few words at a time, faster each round. Catch the meaning, then answer.', run: hyper },
    { id: 'echo', t: 'ECHO', sk: 'listen', c1: '#38bdf8', c2: '#f472b6', p: 'Nova and Atlas say a sentence once. Rebuild it from the word tiles — two of them are traps.', run: echo },
    { id: 'rapid', t: 'RAPID EAR', sk: 'listen', c1: '#38bdf8', c2: '#a78bfa', p: 'Fast speech. Nova and Atlas talk quickly, with no text on the screen. Catch the meaning, then answer. Every right answer makes them faster.', run: rapid },
    { id: 'glyph', t: 'GLYPH FORGE', sk: 'write', c1: '#f472b6', c2: '#a78bfa', p: 'Hear a word, read its meaning, forge the spelling. Long and tricky words score more.', run: glyph },
    { id: 'precise', t: 'PRECISION', sk: 'vocab', c1: '#fbbf24', c2: '#f472b6', p: 'Replace the vague words with the sharpest choice. Fast, precise answers build a combo.', run: precise },
    { id: 'fault', t: 'FAULT LINE', sk: 'grammar', c1: '#fb7185', c2: '#fbbf24', p: 'One word breaks the sentence — or none does. Find the fault before the clock runs out.', run: fault },
    { id: 'voice', t: 'VOICE GATE', sk: 'speak', c1: '#34d399', c2: '#22d3ee', p: 'Read the sentence aloud. The gate opens when every word comes through clearly.', run: voice }
  ];
  (window.ML_EXT_GAMES || []).forEach(function (g) { GAMES.push(g); });
  var byId = function (id) { return GAMES.filter(function (g) { return g.id === id; })[0]; };
  var LVS = function (g) { if (KIDS) return LEVELS.slice(0, kidOpen() + 1); return g && g.words ? ['PA1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] : LEVELS; };
  var LVN = function (x) { return KIDS ? ({ PA1: 'Starters', A1: 'Movers', A2: 'Flyers' }[x] || x) : x === 'PA1' ? 'Pre A1' : x; };

  /* neon emblems, one per game (original line art) */
  function emblem(id, c1, c2) {
    var g = '<defs><linearGradient id="e' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>', s = 'stroke="url(#e' + id + ')" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
    var art = {
      signal: '<circle cx="32" cy="32" r="22" ' + s + '/><circle cx="32" cy="32" r="12" ' + s + ' opacity=".7"/><path d="M32 4v12M32 48v12M4 32h12M48 32h12" ' + s + '/><circle cx="32" cy="32" r="3.5" fill="' + c1 + '"/>',
      hyper: '<path d="M8 20h24M8 32h36M8 44h20" ' + s + '/><path d="M40 14l14 18-14 18" ' + s + '/><path d="M30 14l14 18-14 18" ' + s + ' opacity=".5"/>',
      echo: '<path d="M14 26v12M22 18v28M30 24v16M38 12v40M46 22v20M54 28v8" ' + s + '/>',
      glyph: '<path d="M12 50L32 10l20 40" ' + s + '/><path d="M20 36h24" ' + s + '/><path d="M8 56h48" ' + s + ' opacity=".6"/>',
      precise: '<path d="M32 6l6 20 20 6-20 6-6 20-6-20-20-6 20-6z" ' + s + '/><circle cx="32" cy="32" r="4" fill="' + c1 + '"/>',
      fault: '<path d="M6 32h14l6-14 8 28 6-18 4 8h14" ' + s + '/><path d="M10 52h44" ' + s + ' opacity=".5"/>',
      rapid: '<path d="M6 32h6M16 22v20M24 14v36M32 24v16" ' + s + '/><path d="M40 18l10 14-10 14" ' + s + '/><path d="M50 18l10 14-10 14" ' + s + ' opacity=".5"/>',
      voice: '<rect x="24" y="8" width="16" height="30" rx="8" ' + s + '/><path d="M14 30a18 18 0 0036 0M32 48v8M22 56h20" ' + s + '/>'
    }[id] || ((byId(id) && byId(id).art) ? byId(id).art(s, c1) : '');
    return '<svg class="em" viewBox="0 0 64 64" aria-hidden="true">' + g + '<g style="filter:drop-shadow(0 0 6px ' + c1 + ')">' + art + '</g></svg>';
  }

  /* ---------- sound (tiny synth, no files) ---------- */
  var AC = null;
  function tone(f, d, type, vol) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f, n); g.gain.setValueAtTime(vol || .06, n); g.gain.exponentialRampToValueAtTime(.0001, n + (d || .15)); o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n + (d || .15)); } catch (e) {} }
  var sfx = { ok: function (k) { tone(660 + (k || 0) * 40, .12, 'triangle'); setTimeout(function () { tone(990 + (k || 0) * 40, .14, 'triangle'); }, 60); }, bad: function () { tone(170, .22, 'sawtooth', .04); }, tick: function () { tone(1200, .04, 'square', .02); }, end: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, .2, 'triangle'); }, i * 110); }); } };

  /* ---------- voice: saved natural recordings only (a/_shared/speech.js). With no recording, the words are shown. ---------- */
  function words(t) { toast(t); clearTimeout(toast.t); toast.t = setTimeout(function () { $('#toast').classList.remove('on'); }, 1500 + t.length * 70); }
  function speak(text, g, onEnd) { IFSay(text, { g: g, rate: .95, onEnd: function (ok) { if (!ok) words(text); if (onEnd) onEnd(); } }); }
  /* the same voices at an exact speed (1 = normal). onEnd always runs once, even if the voice fails. */
  function speakAt(text, g, rate, onEnd, A) {
    var done = false, fin = function () { if (done) return; done = true; if (onEnd) onEnd(); };
    IFSay(text, { g: g, rate: rate, exact: true, onEnd: function (ok) { if (ok) return fin(); words(text); (A ? A.later : setTimeout)(fin, 1500 + text.length * 70); } });
    (A ? A.later : setTimeout)(fin, text.split(/\s+/).length * 650 / rate + 5000);
  }
  function hush() { IFSay.stop(); }

  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 2400); }
  function floatTxt(el, txt, color, x, y) { var f = document.createElement('div'); f.className = 'float'; f.textContent = txt; f.style.color = color; var r = el.getBoundingClientRect(); f.style.left = (x == null ? r.width / 2 : x) + 'px'; f.style.top = (y == null ? r.height / 2 : y) + 'px'; el.appendChild(f); setTimeout(function () { f.remove(); }, 900); }
  function flash(el, ok) { el.classList.remove('flash-ok', 'flash-bad'); void el.offsetWidth; el.classList.add(ok ? 'flash-ok' : 'flash-bad'); }

  /* ---------- levels ---------- */
  var LVNAME = KIDS ? { PA1: 'Starters', A1: 'Movers', A2: 'Flyers' } : { A1: 'A0–A1', A2: 'A2', B1: 'B1', B2: 'B2', C1: 'C1', C2: 'C2' };

  /* ---------- WORD GAMES: the IF Arcade games, with words chosen for you ----------
     Every word from every IF App course (words.js, Pre A1–C2). No units to pick: each game has its own level.
     After each round the level moves: 80% or more right → up, under 50% → down. */
  var WL = ['PA1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'], WMAX = KIDS ? 2 : 6, WLN = { PA1: 'Pre A1', A1: 'A1', A2: 'A2', B1: 'B1', B2: 'B2', C1: 'C1', C2: 'C2' };
  var WG = [
    { id: 'learn', t: 'LEARN', e: '🧠', sk: 'vocab', n: 8, p: 'Meet new words: choose the meaning, then type the word until you master it.' },
    { id: 'write', t: 'WRITE', e: '✍️', sk: 'write', n: 10, p: 'Read the meaning and write the word.' },
    { id: 'spell', t: 'SPELL', e: '🔤', sk: 'write', n: 10, p: 'Listen to the word and type what you hear.' },
    { id: 'scramble', t: 'SCRAMBLE', e: '🔀', sk: 'write', n: 10, p: 'Put the letters back in the right order.' },
    { id: 'speed', t: 'Speed QUIZ', e: '⏱️', sk: 'speed', n: 80, p: '60 seconds. How many meanings can you match?' },
    { id: 'gravity', t: 'GRAVITY', e: '🪐', sk: 'speed', n: 60, p: 'Type the word before its meaning hits the ground.' },
    { id: 'search', t: 'WORD SEARCH', e: '🔎', sk: 'focus', n: 10, p: 'Find the hidden words in the grid — across, down and diagonal.' },
    { id: 'memory', t: 'MEMORY', e: '🃏', sk: 'focus', n: 8, p: 'Turn two cards at a time and pair each word with its meaning.' },
    { id: 'blast', t: 'BLAST', e: '🚀', sk: 'vocab', n: 120, p: 'Shoot the asteroid that matches the meaning.' },
    { id: 'treasure', t: 'TREASURE HUNT', e: '💰', sk: 'vocab', n: 60, p: 'Answer to open chests. Beat three bots to the most gold.' },
    { id: 'fishing', t: 'FISHING', e: '🎣', sk: 'vocab', n: 60, p: 'Answer to cast. Catch the heaviest fish in 2½ minutes.' },
    { id: 'race', t: 'RACE', e: '🏎️', sk: 'vocab', n: 60, p: 'Every right answer moves your car. Beat three bots to the line.' },
    { id: 'factory', t: 'FACTORY', e: '🏭', sk: 'vocab', n: 25, p: 'Answer to earn cash, build machines and get rich.' },
    { id: 'cafe', t: 'CAFÉ', e: '☕', sk: 'vocab', n: 25, p: 'Answer to restock. Serve customers before they leave.' },
    { id: 'defense', t: 'MONSTER DEFENSE', e: '🛡️', sk: 'vocab', n: 25, p: 'Answer to fire at monsters before they reach your castle.' },
    { id: 'boss', t: 'BOSS BATTLE', e: '🐉', sk: 'vocab', n: 25, p: 'Answer to hit the dragon before it hits you.' },
    { id: 'balloon', t: 'BALLOON POP', e: '🎈', sk: 'vocab', n: 25, p: 'Pop the balloon with the right word.' }
  ];
  var wgById = function (id) { return WG.filter(function (g) { return g.id === id; })[0]; };
  var wkey = function (id) { return (S.tr === 'general' ? '' : S.tr + ':') + 'w:' + id; };
  var wlevel = function (id) { var v = S.wlv[wkey(id)]; return v == null ? Math.max(0, WL.indexOf(S.lv)) : Math.min(v, KIDS ? kidOpen() : WMAX); };   // teens and adults start at B1; it adapts from the first round
  /* Words for one round. The games that keep going until you lose (Blast, Gravity, Speed quiz…) get a long list, so a word
     does not come round twice in one game; and each new round starts with words you have not had yet at this level
     (SEEN, kept while the page is open), in a fresh random order. */
  var SEEN = {};
  function wordsFor(id, lvi) {
    var B = window.ML_WORDS || { levels: {} }, L = B.levels[WL[lvi]] || [], n = wgById(id).n, all = L;
    if (S.tr === 'ielts' && lvi >= 3) all = (B.ielts || []).concat(lvi >= 5 ? L : []);
    if (S.tr === 'business') { var bz = B.business || {}, k = ['A2', 'A2', 'A2', 'B1', 'B2', 'C1', 'C1'][lvi], own = bz[k] || []; all = own.concat(shuffle(L).slice(0, Math.max(20, n - own.length))); }
    var uniq = {}, pool = all.filter(function (x) { var w = x[0].toLowerCase(); if (uniq[w]) return false; uniq[w] = 1; return true; });
    var sk = S.tr + ':' + lvi, seen = SEEN[sk] || (SEEN[sk] = {}), fresh = pool.filter(function (x) { return !seen[x[0].toLowerCase()]; });
    if (fresh.length < Math.min(n, pool.length)) { seen = SEEN[sk] = {}; fresh = pool; }   // every word at this level has been used: start again
    var pick = shuffle(fresh); if (KIDS && window.IFG_WORD) pick.sort(function (a, b) { return !!IFG_WORD(b[0]) - !!IFG_WORD(a[0]); });   // words with a picture come first
    if (KIDS && window.IFG_WORD) { var drawn = pick.filter(function (x) { return IFG_WORD(x[0]); }); if (drawn.length >= 12) pick = drawn; }
    pick = pick.slice(0, n);
    pick.forEach(function (x) { seen[x[0].toLowerCase()] = 1; });
    // no: pictures that could both be right (a glass and milk) are never offered together
    var near = function (w) { var P = KIDS && window.IFPic, a = P && P.word(w); return a ? pick.map(function (y) { return y[0]; }).filter(function (v) { var b = P.word(v); return v !== w && b && P.clash(a, b); }) : []; };
    return pick.map(function (x) { return { w: x[0], d: x[1], ru: '', dr: '', no: near(x[0]), img: KIDS && window.IFG_WORD ? IFG_WORD(x[0]) || '' : '' }; });
  }
  function bankAt(lv) {
    var B = window.ML_WORDS || { levels: {} }, L = (B.levels[lv] || []).filter(function (x) { return x[0].length <= 22; }), i = WL.indexOf(lv);
    if (S.tr === 'ielts' && i >= 3) return (B.ielts || []).concat(i >= 5 ? L : []);
    if (S.tr === 'business') { var bz = B.business || {}; return (bz[['A2', 'A2', 'A2', 'B1', 'B2', 'C1', 'C1'][i]] || []).concat(L); }
    return L;
  }
  function vWord(id) {
    var g = wgById(id); if (!g || !window.IFStudy) return go('#/');
    hush(); RUN = null; document.body.classList.add('ingame'); S.open = { id: id, d: day() }; save();
    var lvi = wlevel(id), words = wordsFor(id, lvi), reported = false;
    view.innerHTML = '<div class="hud"><a class="quit" href="#/" aria-label="Leave the game">✕</a><div class="gt"><b>' + nm(id) + '</b><small>' + trk() + SK[g.sk] + '</small></div>' +
      '<div class="num lvl"><b>' + LVN(WL[lvi]) + '</b><small>Level</small></div></div><div id="wres"></div><div class="glass ifs-host" id="wg"></div>';
    window.IFResults = { report: function (r) {
      if (reported || !r || !(r.total > 0)) return; reported = true;
      var acc = Math.max(0, Math.min(1, r.score / r.total)), nl = acc >= .8 ? Math.min(KIDS ? kidOpen() : WMAX, lvi + 1) : acc < .5 ? Math.max(0, lvi - 1) : lvi;
      S.wlv[wkey(id)] = nl;
      var k = wkey(id), sc = Math.round(acc * 100), rec = sc > (S.best[k] || 0); if (rec) S.best[k] = sc;
      var target = acc * (300 + lvi * 120), old = S.rate[g.sk] || 0; S.rate[g.sk] = old ? old * .75 + target * .25 : target;
      note(id, g.sk, r.score, r.total, WL[lvi]); var won = kidRound(lvi, sc, r.total);
      S.days[day()] = S.days[day()] || {}; S.days[day()][id] = 1; S.plays++; S.open = null; save();
      $('#wres').innerHTML = '<div class="result"><div class="big">' + sc + '%</div><p class="sub">' + r.score + ' of ' + r.total + ' right</p>' + lvlChange(lvi, nl, WL.map(LVN)) + won + after('#/w/' + id + '?r=' + Date.now()) + '</div>';
      $('#wres').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } };
    IFStudy.mount($('#wg'), { words: words, key: 'ml:' + id + ':' + WL[lvi], ru: false, mode: id, title: LVN(WL[lvi]) + ' words' });
  }
  function lvlChange(a, b, names) {
    if (a === b) return '<span class="lvchip">Level ' + names[b] + '</span>';
    return '<span class="lvchip ' + (b > a ? 'up' : 'down') + '">' + (b > a ? 'Level up: ' : 'Easier next time: ') + names[b] + '</span>';
  }

  /* ---------- Today, Games and Progress (1 Jan 2027) ----------
     The page has three parts and a small menu at the bottom; a game fills the screen. New keys in the save are added next to the old
     ones (plan, open, seen, acc, log, kopen, kpass): best results, levels, ratings and days are read and written as before. */
  S.acc = S.acc || {}; S.log = Array.isArray(S.log) ? S.log : []; S.seen = S.seen || {}; S.kpass = S.kpass || {};
  var MAP = {}; ((window.IFG_MAP || {}).games || []).forEach(function (g) { if (g.mini) MAP[g.go.split('/')[1]] = g; });
  var ALL = function () { return GAMES.map(function (g) { return { id: g.id, t: g.t, sk: g.sk, kind: 'mind', g: g }; }).concat(WG.map(function (g) { return { id: g.id, t: g.t, sk: g.sk, kind: 'word', g: g }; })); };
  var find = function (id) { return ALL().filter(function (x) { return x.id === id; })[0]; };
  var nm = function (id) { return MAP[id] ? MAP[id].t : (find(id) || { t: id }).t; };
  var hrefOf = function (x) { return x.kind === 'word' ? '#/w/' + x.id : '#/play/' + x.id; };
  var bestOf = function (x) { return S.best[x.kind === 'word' ? wkey(x.id) : gkey(x.id)]; };
  var levelOf = function (x) { return x.kind === 'mind' ? LVN(LVS(x.g)[glevel(x.id)]) : LVN(WL[wlevel(x.id)]); };
  /* rules: what to do, one step a line, and an example (+ right, - wrong, others plain). Times are the games' own. */
  var RULES = {
    signal: ['Read the rule at the top.|Words fall. Tap only the words that fit the rule.|It lasts 45 seconds.', 'Rule: food|+bread|-chair|+rice'],
    hyper: ['A short text flashes past, a few words at a time.|Look at the centre and read.|Then answer one question. There are four texts.', 'The train|was late|so we walked'],
    echo: ['Listen to one sentence.|Tap the words in the right order.|Two words are extra. There are five sentences.', '+She|+works|+here|-working'],
    rapid: ['Listen to fast speech. There is no text.|Answer one question about it.|A right answer makes the next one faster.', 'Listen|Choose|+Right'],
    glyph: ['Read the meaning and listen to the word.|Type the word.|Spell as many words as you can in 75 seconds.', 'a large sea|+o|+c|+e|+a|+n'],
    precise: ['Read the sentence. Some words are marked.|Choose the word that says it exactly.|It lasts 60 seconds.', 'very tired|+exhausted|-sleepy'],
    fault: ['Read the sentence.|Tap the one wrong word, or choose No error.|It lasts 60 seconds.', 'She|-go|to school'],
    voice: ['Press the microphone and read the sentence aloud.|Words you say clearly turn green.|There are four sentences. Your browser asks to use the microphone.', '+I|+like|+music'],
    skyline: ['A floor slides over the tower. Tap to drop it.|The part that hangs over is cut off.|Every third floor asks a word question. A right answer repairs the tower.', 'Tap|Drop|+Build'],
    fusion: ['Slide the tiles up, down, left or right.|Two tiles with the same number become one.|Word questions clean the broken tiles.', '2|2|+4'],
    cipher: ['Read the meaning.|Letters fall. Tap them in the right order to spell the word.|Wrong letters cost a life.', 'a pet that barks|+d|+o|+g'],
    learn: ['Read a new word and choose its meaning.|Then type the word.|There are eight words in a round.', 'choose|type|+learnt'],
    write: ['Read the meaning.|Type the word.|There are ten words.', 'a place to sleep|+bed'],
    spell: ['Listen to the word.|Type what you hear.|There are ten words.', 'Listen|+type'],
    scramble: ['Read the meaning.|Put the letters in the right order.|There are ten words.', 't|a|c|+cat'],
    speed: ['Read the word and choose its meaning.|Be quick: you have 60 seconds.', 'big|+large|-small'],
    gravity: ['A meaning falls down.|Type the word before it lands.', 'a yellow fruit|+banana'],
    search: ['Words hide in the grid: across, down and diagonal.|Drag from the first letter to the last, or tap both.', 'c|a|t|+cat'],
    memory: ['Turn two cards.|Find each word and its meaning.|There are eight pairs.', 'dog|+a pet that barks'],
    blast: ['Read the meaning.|Shoot the asteroid with the right word.', 'very cold|+freezing|-boiling'],
    treasure: ['Answer a question to open a chest.|Collect more gold than the three computer players.', 'Answer|Open|+Gold'],
    fishing: ['Answer a question to cast your line.|Catch the heaviest fish in two and a half minutes.', 'Answer|Cast|+Fish'],
    race: ['A right answer moves your car.|Reach the line before the three computer cars.', 'Answer|+Go'],
    factory: ['Answer questions to earn money.|Buy machines. They earn money too.', 'Answer|Earn|+Build'],
    cafe: ['Answer questions to get food and drinks.|Serve the customers before they leave.', 'Answer|+Serve'],
    defense: ['Monsters walk to your castle.|A right answer stops the nearest one.', 'Answer|+Stop the monster'],
    boss: ['A right answer hits the dragon.|A wrong answer lets it hit you.', 'Answer|+Hit'],
    balloon: ['Read the meaning.|Pop the balloon with the right word.', 'an orange vegetable|+carrot|-apple']
  };
  /* young learners: IF's own word pictures; teens and adults: line drawings */
  var PIC = (window.IFG_MAP || {}).words || {};
  var WART = {
    learn: '<path d="M12 50V16l20 6 20-6v34l-20 6z"/><path d="M32 22v34"/>', write: '<path d="M14 50l4-14 26-26 10 10-26 26z"/><path d="M38 16l10 10"/>', spell: '<path d="M12 26h8l12-10v32L20 38h-8z"/><path d="M42 24c5 5 5 11 0 16"/>', scramble: '<path d="M8 20h12l20 24h14M8 44h12l6-7M34 27l6-7h14"/><path d="M48 14l6 6-6 6M48 38l6 6-6 6"/>',
    speed: '<circle cx="32" cy="36" r="20"/><path d="M32 36V24M26 8h12M32 8v8"/>', gravity: '<path d="M32 8v34M20 32l12 12 12-12"/><path d="M12 56h40"/>', search: '<circle cx="28" cy="28" r="17"/><path d="M41 41l14 14"/>', memory: '<rect x="10" y="16" width="20" height="30" rx="3"/><rect x="34" y="16" width="20" height="30" rx="3"/><path d="M40 31h8"/>',
    blast: '<path d="M32 8c9 8 10 20 8 32H24c-2-12-1-24 8-32zM24 32l-8 10 8 0M40 32l8 10-8 0M28 48v8M36 48v8"/>', treasure: '<path d="M10 30a22 14 0 0144 0v22H10zM10 32h44M28 28h8v10h-8z"/>', fishing: '<path d="M8 34c10-14 26-14 36 0-10 14-26 14-36 0zM44 34l12-10v20z"/><path d="M18 32h1"/>', race: '<path d="M8 42V32l8-4 6-10h20l8 10 6 4v10z"/><circle cx="20" cy="44" r="5"/><circle cx="46" cy="44" r="5"/>',
    factory: '<path d="M8 54V30l14 8v-8l14 8V14h10l4 40z"/>', cafe: '<path d="M12 22h32v18a12 12 0 01-12 12h-8a12 12 0 01-12-12zM44 26h6a6 6 0 010 14h-6"/><path d="M22 8v6M32 8v6"/>', defense: '<path d="M32 8l20 7v15c0 13-9 21-20 26-11-5-20-13-20-26V15z"/>', boss: '<path d="M12 52c0-20 6-34 20-34 10 0 20 6 20 16-6 2-10 2-14 0 2 8 0 14-6 18M32 18l4-10 4 11"/><path d="M38 27h1"/>', balloon: '<ellipse cx="32" cy="26" rx="15" ry="18"/><path d="M32 44v14M28 46h8"/>'
  };
  function icon(x, big) {
    if (KIDS) return '<img class="ico" src="/a/_shared/ifg/words/' + PIC[x.id] + '.webp" alt="" width="160" height="160"' + (big ? '' : ' loading="lazy"') + '>';
    return '<span class="ico">' + (x.kind === 'mind' ? emblem(x.g.id, x.g.c1, x.g.c2) : '<svg class="em" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="#e5bd6a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + WART[x.id] + '</svg>') + '</span>';
  }

  /* today's plan: 4 games (young learners 3) from different skills. The skill with the lowest recent accuracy, or not
     practised for longest, comes first. The microphone game joins only for somebody who has used it. It stays the same all day. */
  function recent(sk) { var r = S.log.filter(function (e) { return e.s === sk; }).slice(-10); return r.length ? Math.round(r.reduce(function (a, e) { return a + e.a; }, 0) / r.length) : null; }
  function lastDay(f) { for (var i = S.log.length - 1; i >= 0; i--) if (f(S.log[i])) return S.log[i].d; return ''; }
  function ago(d) { return d ? Math.round((Date.parse(day()) - Date.parse(d)) / 864e5) : 99; }
  function plan() {
    var d = day(), P = S.plan; if (P && P.d === d && P.tr === S.tr && P.ids && P.ids.every(find)) return P.ids.map(find);
    var seed = 7; (d + S.tr).split('').forEach(function (c) { seed = (seed * 31 + c.charCodeAt(0)) % 99991; }); var rnd = function () { seed = (seed * 137 + 29) % 99991; return seed / 99991; };
    var all = ALL().filter(function (x) { return x.sk !== 'speak' || bestOf(x); }), sks = []; all.forEach(function (x) { if (sks.indexOf(x.sk) < 0) sks.push(x.sk); });
    var need = sks.map(function (sk) { var a = recent(sk), g = ago(lastDay(function (e) { return e.s === sk; })); return { sk: sk, v: (a == null ? 62 : a) - Math.min(14, g) * 2 + rnd() * 6 }; }).sort(function (a, b) { return a.v - b.v; }).map(function (x) { return x.sk; });
    var n = KIDS ? 3 : 4, pick = need.slice(0, n); if (pick.indexOf('focus') < 0 && pick.indexOf('speed') < 0) pick[n - 1] = need.filter(function (k) { return k === 'focus' || k === 'speed'; })[0];   // always one for attention or speed
    var ids = pick.map(function (sk) { return all.filter(function (x) { return x.sk === sk; }).map(function (x) { return { x: x, v: Math.min(30, ago(lastDay(function (e) { return e.g === x.id; }))) + rnd() * 3 }; }).sort(function (a, b) { return b.v - a.v; })[0].x.id; });
    S.plan = { d: d, tr: S.tr, ids: ids }; save(); return ids.map(find);
  }
  function planState() { var p = plan(), done = S.days[day()] || {}, left = p.filter(function (x) { return !done[x.id]; }), o = S.open && S.open.d === day() && left.filter(function (x) { return x.id === S.open.id; })[0]; return { p: p, done: done, left: left, next: o || left[0], again: !!o, n: p.length - left.length }; }
  function nextAfter() { var s = planState(); return s.next; }
  function dayKey(k) { return new Date(Date.now() + 5 * 3600e3 - k * 864e5).toISOString().slice(0, 10); }
  function streak() { var n = 0, k = S.days[dayKey(0)] ? 0 : 1; while (S.days[dayKey(k)]) { n++; k++; } return n; }
  function week() {
    var h = ''; for (var k = 6; k >= 0; k--) { var d = dayKey(k), on = S.days[d], w = new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }); h += '<li class="' + (on ? 'on' : '') + (k ? '' : ' now') + '"><i>' + (on ? '✓' : '') + '</i><span>' + w + '</span><b class="sr">' + (on ? 'practised' : 'no practice') + '</b></li>'; }
    var st = streak(); return '<section class="card"><h2>This week</h2><ol class="week">' + h + '</ol>' + (st > 1 ? '<p class="dim">' + st + ' days in a row.</p>' : '') + '</section>';
  }
  /* one skill result, kept for the plan and the Progress page */
  function note(g, sk, right, total, lv) { if (total < 1) return; var a = S.acc[sk] || (S.acc[sk] = { n: 0, r: 0, t: 0 }); a.n++; a.r += right; a.t += total; S.log.push({ d: day(), g: g, s: sk, a: Math.round(right / total * 100), l: lv }); S.log = S.log.slice(-150); }

  /* ---------- young learners: Starters, then Movers, then Flyers ----------
     Three rounds with 80% or more at the top open level open the next one. Levels a child had already reached, and the level of
     the class, stay open; a teacher or parent can open the others. */
  function kidOpen() {
    if (!KIDS) return 2; var m = Math.max(S.kopen || 0, LEVELS.indexOf(S.lv)); if (S.kopen == null) { Object.keys(S.wlv).forEach(function (k) { m = Math.max(m, S.wlv[k]); }); Object.keys(S.glv).forEach(function (k) { m = Math.max(m, S.glv[k]); }); }
    return S.kopen = Math.min(2, m);
  }
  if (KIDS) { kidOpen(); save(); }
  function kidRound(lvi, acc, total) {
    if (!KIDS || lvi !== kidOpen() || lvi >= 2 || total < 4 || acc < 80) return ''; var k = LEVELS[lvi]; S.kpass[k] = (S.kpass[k] || 0) + 1;
    if (S.kpass[k] < 3) return '<p class="won">' + S.kpass[k] + ' of 3 great rounds for ' + LVNAME[LEVELS[lvi + 1]] + '</p>';
    S.kopen = lvi + 1; return '<p class="won big">' + LVNAME[LEVELS[lvi + 1]] + ' is open!</p>';
  }

  var home = function (tab, h) {
    hush(); RUN = null; document.body.classList.remove('ingame'); view.innerHTML = '<div class="home">' + h + '</div>';
    $$('.tabs a').forEach(function (a) { if (a.dataset.t === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('[data-lv]').forEach(function (b) { b.onclick = levels; });
  };
  var lvBtn = function () { return '<button class="lvbtn" data-lv>' + (KIDS ? '' : 'Level ') + '<b>' + LVNAME[S.lv] + '</b>' + (KIDS || S.tr === 'general' ? '' : ' · ' + TRACKS[S.tr]) + '<span>Change</span></button>'; };
  function vToday() {
    var s = planState(), all = !s.left.length, mean = all ? Math.round(s.p.reduce(function (a, x) { var e = S.log.filter(function (y) { return y.g === x.id && y.d === day(); }).pop(); return a + (e ? e.a : 0); }, 0) / s.p.length) : 0;
    home('today', '<div class="hh"><h1>' + (all ? 'Done for today' : 'Today’s training') + '</h1>' + lvBtn() + '</div>' +
      '<p class="lead">' + (all ? 'You finished all ' + s.p.length + ' games.' + (mean ? ' Your average accuracy was ' + mean + '%.' : '') + ' New games come tomorrow.' : s.p.length + ' short games, about ' + s.p.length * 2 + ' minutes. ' + (S.log.length ? 'We chose skills you need to practise.' : 'They follow your level as you play.')) + '</p>' +
      '<ol class="plan">' + s.p.map(function (x) { var d = s.done[x.id], now = s.next && s.next.id === x.id; return '<li class="' + (d ? 'done' : now ? 'now' : '') + '"><a href="' + hrefOf(x) + '">' + icon(x, 1) + '<span><b>' + nm(x.id) + '</b><small>' + SK[x.sk] + ' · ' + levelOf(x) + '</small></span><em>' + (d ? '✓<span class="sr"> done</span>' : now ? (s.again ? 'Not finished' : 'Next') : '') + '</em></a></li>'; }).join('') + '</ol>' +
      (all ? '<a class="btn wide ghost" href="#/games">Play one more game</a>' : '<a class="btn wide gold" id="start" href="' + hrefOf(s.next) + '">' + (s.n || s.again ? 'Continue: ' + nm(s.next.id) : 'Start') + '</a>') + week() + (KIDS ? '' : '<a class="card caselink" href="cases/' + (/^(B2|C)/.test(S.lv) ? '?lv=B2' : '?lv=B1') + '"><span><b>Case Files</b><small>A detective game: one case, about 20 minutes</small></span><i>›</i></a>'));
  }
  var FILT = ''; 
  function vGames() {
    var all = ALL(), sec = [['focus', 'Focus and memory'], ['speed', 'Speed'], ['vocab', 'Vocabulary'], ['write', 'Spelling and writing'], ['listen', 'Listening'], ['grammar', 'Grammar'], ['speak', 'Speaking']];
    home('games', '<div class="hh"><h1>All games</h1>' + lvBtn() + '</div><div class="chips" role="group" aria-label="Skill"><button data-f="" aria-pressed="' + !FILT + '">All</button>' + sec.map(function (s) { return '<button data-f="' + s[0] + '" aria-pressed="' + (FILT === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      sec.filter(function (s) { return !FILT || s[0] === FILT; }).map(function (s) { return '<h2 id="s-' + s[0] + '">' + s[1] + '</h2><div class="list">' + all.filter(function (x) { return x.sk === s[0]; }).map(function (x) { var b = bestOf(x); return '<div class="row"><a href="' + hrefOf(x) + '">' + icon(x) + '<span><b>' + nm(x.id) + '</b><small class="d">' + esc(MAP[x.id] ? MAP[x.id].d : x.g.p) + '</small><small>' + levelOf(x) + (b ? ' · Best ' + b + (x.kind === 'word' ? '%' : '') : '') + '</small></span></a><a class="inf" href="#/rules/' + x.id + '" aria-label="How to play ' + nm(x.id) + '">?</a></div>'; }).join('') + '</div>'; }).join(''));
    $$('.chips button').forEach(function (b) { b.onclick = function () { FILT = b.dataset.f; var x = $('.chips').scrollLeft; vGames(); $('.chips').scrollLeft = x; var on = $('.chips [aria-pressed=true]'); on.focus({ preventScroll: true }); }; });
  }
  function vProgress() {
    var w = S.log.filter(function (e) { return ago(e.d) < 7; }), mean = w.length ? Math.round(w.reduce(function (a, e) { return a + e.a; }, 0) / w.length) : null;
    home('progress', '<h1>Progress</h1><div class="two"><div class="card"><b>' + w.length + '</b><small>rounds in 7 days</small></div><div class="card"><b>' + (mean == null ? '–' : mean + '%') + '</b><small>average accuracy</small></div></div>' + week() +
      '<section class="card"><h2>Accuracy by skill</h2><p class="dim">Your last 10 rounds in each skill.</p><ul class="skills">' + Object.keys(SK).map(function (k) { var a = recent(k), n = (S.acc[k] || {}).n || 0, e = S.log.filter(function (x) { return x.s === k; }).pop(); return '<li><div><b>' + SK[k] + '</b><span>' + (a == null ? (S.rate[k] ? 'Starts with your next round' : 'Not played yet') : a + '%') + '</span></div><i><u style="width:' + (a || 0) + '%"></u></i>' + (a == null ? '' : '<small>' + n + (n === 1 ? ' round' : ' rounds') + ' · now ' + LVN(e.l) + '</small>') + '</li>'; }).join('') + '</ul></section>' +
      (KIDS ? '<section class="card"><h2>Levels</h2>' + kidLevels(0) + '</section>' : '') + '<p class="dim foot">These are practice results from the games on this device. They are not a medical or intelligence test, and not an English exam result.</p>');
  }
  function kidLevels(btn) { var o = kidOpen(); return '<ul class="klv">' + LEVELS.map(function (l, i) { var n = Math.min(3, S.kpass[LEVELS[i - 1]] || 0), t = '<b>' + LVNAME[l] + '</b><small>' + (i <= o ? (l === S.lv ? 'Your level' : 'Open') : i === o + 1 ? n + ' of 3 great rounds in ' + LVNAME[LEVELS[i - 1]] : 'Opens after ' + LVNAME[LEVELS[i - 1]]) + '</small>'; return '<li>' + (btn ? '<button data-l="' + l + '" aria-pressed="' + (l === S.lv) + '"' + (i > o ? ' disabled' : '') + '>' + t + '</button>' : '<div class="' + (i > o ? 'off' : '') + '">' + t + '</div>') + '</li>'; }).join('') + '</ul>'; }
  function levels() {
    var d = document.createElement('dialog'), close = function () { d.close(); }, back = document.activeElement; d.className = 'sheet'; d.setAttribute('aria-labelledby', 'lvh');
    d.innerHTML = '<h2 id="lvh">Choose your level</h2><p class="dim">' + (KIDS ? 'Three rounds with 80% open the next level.' : 'Every game starts here. Right answers make it harder, mistakes make it easier.') + '</p>' + (KIDS ? kidLevels(1) + (kidOpen() < 2 ? '<button class="txt" id="adult">For a teacher or parent: open all levels</button>' : '') :
      '<div class="lvs">' + LEVELS.map(function (l) { return '<button data-l="' + l + '" aria-pressed="' + (l === S.lv) + '">' + LVNAME[l] + '</button>'; }).join('') + '</div><h3>Words and texts</h3><div class="lvs trk">' + Object.keys(TRACKS).map(function (k) { return '<button data-tr="' + k + '" aria-pressed="' + (k === S.tr) + '">' + TRACKS[k] + '</button>'; }).join('') + '</div>') + '<button class="btn wide" id="lvx">Done</button>';
    document.body.appendChild(d);
    d.onclick = function (e) {
      var b = e.target.closest('button'); if (e.target === d || b && b.id === 'lvx') return close(); if (!b) return;
      if (b.id === 'adult') { S.kopen = 2; save(); $('.klv', d).outerHTML = kidLevels(1); b.remove(); $('.klv button', d).focus(); return; }
      if (b.dataset.l) { S.lv = b.dataset.l; S.lvSet = 1; S.glv = {}; S.wlv = {}; } if (b.dataset.tr) S.tr = b.dataset.tr; save();
      $$('button[data-l],button[data-tr]', d).forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.l ? x.dataset.l === S.lv : x.dataset.tr === S.tr); });
    };
    d.onclose = function () { d.remove(); route(1); var b = $('[data-lv]'); if (b) b.focus({ preventScroll: true }); }; d.showModal();
  }

  /* before a game: what it is, an example, Start. Shown the first time; later it is behind the "?" in the list. */
  function rules(id, start) {
    var x = find(id); if (!x) return go('#/'); hush(); RUN = null; document.body.classList.add('ingame'); var R = RULES[id];
    view.innerHTML = '<div class="pre"><a class="quit" href="' + (planState().p.some(function (y) { return y.id === id; }) ? '#/' : '#/games') + '" aria-label="Back">✕</a>' + icon(x, 1) + '<h1>' + nm(id) + '</h1><p class="lv">' + SK[x.sk] + ' · ' + levelOf(x) + '</p><ol>' + R[0].split('|').map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
      '<div class="ex"><small>Example</small>' + R[1].split('|').map(function (w) { var c = w[0]; return c === '+' ? '<span class="y">' + w.slice(1) + ' ✓</span>' : c === '-' ? '<span class="n">' + w.slice(1) + ' ✗</span>' : '<span>' + w + '</span>'; }).join('') + '</div><button class="btn gold wide" id="go1">Start</button></div>';
    $('#go1').onclick = function () { S.seen[id] = 1; save(); tone(1, .01, 'sine', .0001); if (start) start(); else location.replace(hrefOf(x) + '?r=' + Date.now()); }; $('#go1').focus({ preventScroll: true });
  }
  var knows = function (id) { var x = find(id); return S.seen[id] || bestOf(x); };
  /* after a round: what comes next */
  function after(again) {
    var s = planState(), inPlan = s.p.length, h = '<p class="steps" aria-label="' + s.n + ' of ' + inPlan + ' games done today">' + s.p.map(function (x) { return '<i class="' + (s.done[x.id] ? 'on' : '') + '"></i>'; }).join('') + '<span>' + s.n + ' of ' + inPlan + ' today</span></p>';
    return h + (s.next ? '<a class="btn gold wide" id="next" href="' + hrefOf(s.next) + '?r=' + Date.now() + '">Next: ' + nm(s.next.id) + '</a>' : '<a class="btn gold wide" id="next" href="#/">Today’s training is done</a>') + '<div class="pair"><a class="btn ghost" href="' + again + '">Play again</a><a class="btn ghost" href="#/">Today</a></div>';
  }

  /* ---------- game runner ---------- */
  var RUN = null;
  function vPlay(id) {
    var g = byId(id); if (!g) return go('#/');
    hush(); RUN = { g: g, L: LVS(g), lvi: glevel(id), lvi0: glevel(id), up: 0, down: 0, used: {}, score: 0, combo: 1, maxCombo: 1, right: 0, wrong: 0, log: [], timers: [], alive: true };
    document.body.classList.add('ingame'); S.open = { id: id, d: day() }; save();
    view.innerHTML = '<div class="hud"><button class="quit" id="qt" aria-label="Leave the game">✕</button><div class="gt"><b>' + nm(id) + '</b><small>' + trk() + SK[g.sk] + '</small></div>' +
      '<div class="num lvl"><b id="lvn">' + LVN(RUN.L[RUN.lvi]) + '</b><small>Level</small></div><div class="num combo"><b id="cb">×1</b><small>Combo</small></div><div class="num"><b id="sc">0</b><small>Score</small></div>' +
      '<svg class="ring" viewBox="0 0 60 60" id="rg"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + g.c1 + '"/><stop offset="1" stop-color="' + g.c2 + '"/></linearGradient></defs><circle class="bgc" cx="30" cy="30" r="25"/><circle class="fg" id="rf" cx="30" cy="30" r="25" stroke-dasharray="157.1" stroke-dashoffset="0" transform="rotate(-90 30 30)"/><text x="30" y="35" text-anchor="middle" id="rt">–</text></svg></div>' +
      '<div class="glass arena" id="ar"></div>';
    $('#qt').onclick = function () { stop(); go('#/'); };
    var ar = $('#ar'), n = 3;
    ar.innerHTML = '<div class="countdown" id="cd" aria-hidden="true">3</div>';
    var cd = setInterval(function () { if (!RUN || RUN.g !== g) return clearInterval(cd); n--; sfx.tick(); if (n > 0) { $('#cd').textContent = n; $('#cd').style.animation = 'none'; void $('#cd').offsetWidth; $('#cd').style.animation = ''; } else { clearInterval(cd); g.run(ar, api()); } }, 750);
    RUN.timers.push(cd);
  }
  function api() {
    var R = RUN;
    function adapt(ok) {
      if (ok) { R.up++; R.down = 0; if (R.up >= 3 && R.lvi < R.L.length - 1) { R.lvi++; R.up = 0; lvlShow(true); } }
      else { R.down++; R.up = 0; if (R.down >= 2 && R.lvi > 0) { R.lvi--; R.down = 0; lvlShow(false); } }
    }
    function lvlShow(up) { var b = $('#lvn'); if (b) { b.textContent = LVN(R.L[R.lvi]); b.parentNode.classList.remove('up', 'down'); void b.offsetWidth; b.parentNode.classList.add(up ? 'up' : 'down'); } toast(up ? 'Level up: ' : 'A little easier: ') + LVN(R.L[R.lvi]); if (up) sfx.end(); }
    return {
      get lv() { return R.L[R.lvi]; },
      // word-bank games: a word at the current level ({w, d}), and wrong options for it from the same level
      word: function (ok) { var B = bankAt(R.L[R.lvi]), key = 'w' + R.lvi, u = R.used[key] || (R.used[key] = {}), c = B.filter(function (x) { return !u[x[0]] && (!ok || ok(x[0])); }); if (!c.length) { u = R.used[key] = {}; c = B.filter(function (x) { return !ok || ok(x[0]); }); } var x = c[Math.floor(Math.random() * c.length)] || ['word', 'a unit of language']; u[x[0]] = 1; return { w: x[0], d: x[1] }; },
      others: function (w, n, ok) { var B = shuffle(bankAt(R.L[R.lvi])), out = []; for (var i = 0; i < B.length && out.length < n; i++) if (B[i][0].toLowerCase() !== w.toLowerCase() && (!ok || ok(B[i][0])) && out.indexOf(B[i][0]) < 0) out.push(B[i][0]); return out; },
      score: function (n) { R.score += n; hud(); },
      H: { $: $, $$: $$, esc: esc, shuffle: shuffle, sfx: sfx, flash: flash, floatTxt: floatTxt, speak: speak, toast: toast },
      // the next item at the current level (a fresh one each time until the level's set is used up)
      next: function (kind) { var lv = R.L[R.lvi], pool = data(kind, lv), u = R.used[kind + lv] || (R.used[kind + lv] = []); var left = pool.filter(function (x) { return u.indexOf(x) < 0; }); if (!left.length) { u.length = 0; left = pool.slice(); } var it = left[Math.floor(Math.random() * left.length)]; u.push(it); return it; },
      add: function (pts, el, x, y) { if (!R.alive) return; adapt(true); var p = Math.round(pts * R.combo); R.score += p; R.right++; R.combo = Math.min(5, R.combo + .25); R.maxCombo = Math.max(R.maxCombo, R.combo); hud(); sfx.ok(Math.floor(R.combo)); if (el) floatTxt(el, '+' + p, '#34d399', x, y); },
      miss: function (pen, el, x, y) { if (!R.alive) return; adapt(false); R.score = Math.max(0, R.score - (pen || 0)); R.wrong++; R.combo = 1; hud(); sfx.bad(); if (el && pen) floatTxt(el, '−' + pen, '#fb7185', x, y); },
      log: function (ok, txt) { R.log.push({ ok: ok, t: txt }); },
      clock: function (sec, onEnd) { var t0 = Date.now(), iv = setInterval(function () { if (!R.alive) return clearInterval(iv); var left = Math.max(0, sec - (Date.now() - t0) / 1000); ring(left / sec, Math.ceil(left)); if (left <= 0) { clearInterval(iv); onEnd ? onEnd() : finish(); } }, 100); R.timers.push(iv); },
      steps: function (i, n) { ring(1 - i / n, (i + 1 > n ? n : i + 1) + '/' + n); },
      later: function (f, ms) { var t = setTimeout(function () { if (R.alive) f(); }, ms); R.timers.push(t); return t; },
      end: function () { finish(); },
      alive: function () { return R.alive && RUN === R; }
    };
  }
  function hud() { $('#sc').textContent = RUN.score; $('#cb').textContent = '×' + (Math.round(RUN.combo * 4) / 4).toString().replace(/\.0+$/, ''); }
  function ring(f, txt) { var rf = $('#rf'), rt = $('#rt'); if (rf) rf.style.strokeDashoffset = (157.1 * (1 - f)).toFixed(1); if (rt) { rt.textContent = txt; rt.style.fontSize = String(txt).length > 3 ? '12px' : '15px'; } }
  function stop() { if (!RUN) return; RUN.alive = false; RUN.timers.forEach(function (t) { clearInterval(t); clearTimeout(t); }); if (RUN.raf) cancelAnimationFrame(RUN.raf); if (RUN.rec) try { RUN.rec.abort(); } catch (e) {} hush(); }
  function finish() {
    if (!RUN || !RUN.alive) return;
    var R = RUN, g = R.g; stop();
    var tries = R.right + R.wrong, acc = tries ? Math.round(R.right / tries * 100) : 0, k = gkey(g.id), rec = R.score > (S.best[k] || 0);
    if (rec) S.best[k] = R.score;
    // skill rating 0–1000: harder levels count for more; a moving average so one bad round doesn't wipe progress
    var perf = Math.min(1, (acc / 100) * .7 + Math.min(1, R.score / (({ signal: 900, hyper: 700, echo: 600, glyph: 700, precise: 900, fault: 800, voice: 450, serpent: 600, skyline: 700, fusion: 2500, cipher: 700 }[g.id] || 800))) * .3);
    S.glv[gkey(g.id)] = R.lvi;
    var target = perf * (!g.words ? 550 + R.lvi * 150 : 300 + R.lvi * 120), old = S.rate[g.sk] || 0;
    S.rate[g.sk] = old ? old * .65 + target * .35 : target;
    S.days[day()] = S.days[day()] || {}; S.days[day()][g.id] = 1; S.plays++; S.open = null; note(g.id, g.sk, R.right, tries, R.L[R.lvi]); var won = kidRound(R.lvi, acc, tries);
    save(); sfx.end();
    view.innerHTML = '<div class="result"><h1 class="nm">' + nm(g.id) + '</h1>' + (tries ? '<div class="big">' + acc + '%</div><p class="sub">' + R.right + ' of ' + tries + ' right</p>' : '<div class="big">' + R.score + '</div><p class="sub">points</p>') + lvlChange(R.lvi0, R.lvi, R.L.map(LVN)) + won +
      '<p class="pts">' + (rec ? '<b class="rec">New best score: ' + R.score + '</b>' : 'Score ' + R.score + ' · Best ' + S.best[k]) + '</p>' + after('#/play/' + g.id + '?r=' + Date.now()) +
      (R.log.some(function (x) { return !x.ok; }) ? '<h2>Look again</h2><ul class="review">' + R.log.filter(function (x) { return !x.ok; }).slice(0, 6).map(function (x) { return '<li>' + x.t + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    RUN = null;
  }

  /* ===== 1. SIGNAL LOCK — focus ===== */
  function signal(ar, A) {
    var set = shuffle(data('focus', A.lv))[0], yes = shuffle(set.y), no = shuffle(set.n), drops = [], lane = 0, spawnEvery = 1150, last = 0, t0 = performance.now();
    ar.innerHTML = '<div class="rule">Tap only<b>' + esc(set.r) + '</b></div><div class="lanes" id="ln"></div><div class="floor"></div>';
    var ln = $('#ln'), H = function () { return ln.clientHeight; }, W = function () { return ln.clientWidth; };
    var pool = function () { var w = Math.random() < .5 ? yes : no; if (!w.length) w = yes.length ? yes : no; if (!w.length) { yes = shuffle(set.y); no = shuffle(set.n); w = yes; } return { w: w.shift(), ok: w === yes || set.y.indexOf(w[0]) >= 0 }; };
    function spawn() {
      var it = pool(); it.ok = set.y.indexOf(it.w) >= 0; lane = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
      var el = document.createElement('button'); el.className = 'drop'; el.textContent = it.w; el.style.left = ((lane + .5) / 3 * 100) + '%';
      var d = { el: el, y: -50, v: 0.05 + (performance.now() - t0) / 45000 * .05 + SPD(A.lv) * .006, ok: it.ok, w: it.w, gone: false };
      el.onpointerdown = function (ev) { ev.preventDefault(); if (d.gone) return; d.gone = true; var r = el.getBoundingClientRect(), ar2 = ar.getBoundingClientRect();
        if (d.ok) { el.classList.add('hit'); A.add(10, ar, r.left - ar2.left + r.width / 2, r.top - ar2.top); A.log(true, d.w); }
        else { el.classList.add('miss'); A.miss(5, ar, r.left - ar2.left + r.width / 2, r.top - ar2.top); flash(ar, false); A.log(false, '<b>' + esc(d.w) + '</b> does not fit “' + esc(set.r) + '”'); }
        setTimeout(function () { el.remove(); }, 350); };
      ln.appendChild(el); drops.push(d);
    }
    var prev = performance.now();
    function loop(now) {
      if (!A.alive()) return; var dt = Math.min(50, now - prev); prev = now;
      if (now - last > spawnEvery) { spawn(); last = now; spawnEvery = Math.max(560, spawnEvery - 12); }
      var h = H();
      drops.forEach(function (d) { if (d.gone) return; d.y += d.v * dt; d.el.style.transform = 'translate(-50%,' + d.y.toFixed(1) + 'px)';
        if (d.y > h - 10) { d.gone = true; d.el.classList.add(d.ok ? 'miss' : 'hit'); setTimeout(function () { d.el.remove(); }, 350); if (d.ok) { A.miss(0); A.log(false, 'Missed <b>' + esc(d.w) + '</b> — it fits “' + esc(set.r) + '”'); } } });
      drops = drops.filter(function (d) { return !d.gone || d.el.isConnected; });
      RUN.raf = requestAnimationFrame(loop);
    }
    RUN.raf = requestAnimationFrame(loop);
    A.clock(45);
  }

  /* ===== 2. HYPERREAD — reading speed ===== */
  function hyper(ar, A) {
    var N = 4, i = 0, wpm = (KIDS ? 120 : A.lv === 'A1' ? 150 : A.lv === 'A2' ? 185 : 220) + SPD(A.lv) * 30;
    function next() {
      if (i >= N) return A.end();
      A.steps(i, N);
      var tx = A.next('read'), words = tx.t.split(/\s+/), chunks = []; for (var k = 0; k < words.length; k += 3) chunks.push(words.slice(k, k + 3).join(' '));
      ar.innerHTML = '<p class="wpm">TEXT ' + (i + 1) + ' / ' + N + ' · ' + A.lv + ' · ' + wpm + ' words a minute</p><div class="reticle"><span class="w" id="w">Ready…</span></div><p class="sub">Keep your eyes on the centre.</p>';
      var c = 0, per = 60000 / wpm * 3;
      A.later(function show() { var w = $('#w'); if (!w) return; if (c >= chunks.length) return ask(); w.textContent = chunks[c++]; A.later(show, per + (/[.,;:]$/.test(chunks[c - 1]) ? 120 : 0)); }, 900);
      function ask() {
        var o = tx.o.map(function (x, k) { return { x: x, k: k }; }), sh = shuffle(o), t1 = Date.now();
        ar.innerHTML = '<p class="wpm">' + wpm + ' WPM</p><p class="prompt">' + esc(tx.q) + '</p><div class="opts">' + sh.map(function (x) { return '<button class="opt" data-k="' + x.k + '">' + esc(x.x) + '</button>'; }).join('') + '</div>';
        $$('.opt', ar).forEach(function (b) { b.onclick = function () {
          var ok = +b.dataset.k === tx.a; $$('.opt', ar).forEach(function (x) { x.disabled = true; if (+x.dataset.k === tx.a) x.classList.add('ok'); }); if (!ok) b.classList.add('bad');
          if (ok) { A.add(100 + Math.round(wpm / 5) + Math.max(0, 40 - Math.round((Date.now() - t1) / 250)), ar); wpm += 45; } else { A.miss(0); wpm = Math.max(160, wpm - 30); A.log(false, '<b>' + esc(tx.q) + '</b> → ' + esc(tx.o[tx.a])); }
          flash(ar, ok); i++; A.later(next, 1100);
        }; });
      }
    }
    next();
  }

  /* ===== 3. ECHO — listening ===== */
  function echo(ar, A) {
    var N = 5, i = 0;
    function next() {
      if (i >= N) return A.end();
      A.steps(i, N);
      var it = A.next('echo'), g = IFSay.voiceOf(it.s, i % 2 ? 'm' : 'f'), words = it.s.replace(/[.?!]$/, '').split(' '), punct = (it.s.match(/[.?!]$/) || ['.'])[0], replays = 0, pick = [];
      var tiles = shuffle(words.map(function (w, k) { return { w: w, k: k } }).concat(it.x.map(function (w) { return { w: w, k: -1 }; })));
      ar.innerHTML = '<div class="echohost">' + (window.IFBots ? IFBots.html(g, g === 'm' ? 'Atlas' : 'Nova', true) : '') + '</div><p class="sub">Listen, then build the sentence. <button class="btn ghost" id="rp" style="padding:6px 12px;font-size:13px;margin-left:6px">🔊 Replay (−20)</button></p><div class="built" id="bt"></div><div class="bank" id="bk"></div><p style="margin-top:18px"><button class="btn" id="ck" disabled>Check</button></p>';
      function draw() {
        $('#bt').innerHTML = pick.map(function (t, p) { return '<button class="tile" data-p="' + p + '">' + esc(t.w) + '</button>'; }).join('') || '<span class="sub" style="margin:0">Tap the tiles in order</span>';
        $('#bk').innerHTML = tiles.map(function (t, k) { return '<button class="tile' + (pick.indexOf(t) >= 0 ? ' used' : '') + '" data-k="' + k + '">' + esc(t.w) + '</button>'; }).join('');
        $$('#bk .tile').forEach(function (b) { b.onclick = function () { var t = tiles[+b.dataset.k]; if (pick.indexOf(t) < 0) { pick.push(t); sfx.tick(); draw(); } }; });
        $$('#bt .tile').forEach(function (b) { b.onclick = function () { pick.splice(+b.dataset.p, 1); draw(); }; });
        $('#ck').disabled = pick.length < words.length - 1;
      }
      draw();
      A.later(function () { speak(it.s, g); }, 500);
      $('#rp').onclick = function () { replays++; speak(it.s, g); };
      $('#ck').onclick = function () {
        var got = pick.map(function (t) { return t.w; }), right = 0; words.forEach(function (w, k) { if (got[k] === w) right++; });
        var exact = got.join(' ') === words.join(' ');
        $$('#bt .tile').forEach(function (b, p) { b.classList.add(got[p] === words[p] ? 'ok' : 'bad'); });
        if (exact) A.add(Math.max(40, 120 - replays * 20), ar); else { A.miss(0); if (right / words.length > .6) { RUN.score += Math.round(right / words.length * 40); hud(); } A.log(false, '<b>' + esc(it.s) + '</b>'); }
        flash(ar, exact);
        $('#ck').disabled = true; $('#rp').disabled = true;
        var bt = $('#bt'); bt.insertAdjacentHTML('afterend', '<p class="fix">' + (exact ? '<b>Perfect echo.</b>' : 'It was: <b>' + esc(it.s) + '</b>') + '</p>');
        i++; A.later(next, exact ? 1200 : 2600);
      };
    }
    next();
  }

  /* ===== RAPID EAR — fast speech =====
     A short text is spoken quickly, with nothing to read. Then one question. Right: the next clip is faster. Wrong: a little slower.
     Uses the level's short texts, so it works at every level, for young learners and in the Business and IELTS tracks. */
  function rapid(ar, A) {
    var N = 4, i = 0, base = KIDS ? ({ PA1: .95, A1: 1.05, A2: 1.15 }[A.lv] || 1) : ({ A1: 1.05, A2: 1.15 }[A.lv] || 1.25) + SPD(A.lv) * .08, top = KIDS ? 1.5 : 2, rate = base;
    var X = function (r) { return '×' + r.toFixed(2).replace(/0$/, ''); };
    function next() {
      if (i >= N) return A.end();
      A.steps(i, N);
      var tx = A.next('read'), g = IFSay.voiceOf(tx.t, i % 2 ? 'm' : 'f'), cost = 0;
      ar.innerHTML = '<p class="wpm">CLIP ' + (i + 1) + ' / ' + N + ' · ' + LVN(A.lv) + ' · speed ' + X(rate) + '</p><div class="echohost">' + (window.IFBots ? IFBots.html(g, g === 'm' ? 'Atlas' : 'Nova', true) : '') + '</div><p class="sub" id="rs">Listen carefully. There is no text.</p>';
      A.later(function () { speakAt(tx.t, g, rate, ask, A); }, 700);
      function ask() {
        if (!$('#rs', ar)) return;
        var o = tx.o.map(function (x, k) { return { x: x, k: k }; }), sh = shuffle(o), t1 = Date.now();
        ar.innerHTML = '<p class="wpm">SPEED ' + X(rate) + '</p><p class="prompt">' + esc(tx.q) + '</p><div class="opts">' + sh.map(function (x) { return '<button class="opt" data-k="' + x.k + '">' + esc(x.x) + '</button>'; }).join('') + '</div>' +
          '<p style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" id="ra" style="padding:6px 12px;font-size:13px">🔊 Again (−20)</button><button class="btn ghost" id="rw" style="padding:6px 12px;font-size:13px">🐢 Slowly (−40)</button></p>';
        $('#ra').onclick = function () { cost += 20; speakAt(tx.t, g, rate, null, A); };
        $('#rw').onclick = function () { cost += 40; speakAt(tx.t, g, KIDS ? .85 : .95, null, A); };
        $$('.opt', ar).forEach(function (b) { b.onclick = function () {
          var ok = +b.dataset.k === tx.a; hush(); $$('.opt', ar).forEach(function (x) { x.disabled = true; if (+x.dataset.k === tx.a) x.classList.add('ok'); }); if (!ok) b.classList.add('bad');
          $('#ra').disabled = true; $('#rw').disabled = true;
          if (ok) { A.add(Math.max(40, 90 + Math.round(rate * 40) + Math.max(0, 30 - Math.round((Date.now() - t1) / 300)) - cost), ar); if (!cost) rate = Math.min(top, rate + .15); }
          else { A.miss(0); rate = Math.max(base - .1, rate - .1); A.log(false, '<b>' + esc(tx.q) + '</b> → ' + esc(tx.o[tx.a])); }
          ar.insertAdjacentHTML('beforeend', '<p class="fix" style="text-align:left"><b>They said:</b> ' + esc(tx.t) + '</p>');
          flash(ar, ok); i++; A.later(next, ok ? 2600 : 4200);
        }; });
      }
    }
    next();
  }

  /* ===== 4. GLYPH FORGE — spelling and writing ===== */
  function glyph(ar, A) {
    function next() {
      if (!A.alive()) return;
      var it = A.next('spell'), w = it[0], hint = 0;
      ar.innerHTML = '<p class="eyebrow">Meaning</p><p class="prompt">' + esc(it[1]) + '</p><div class="slots" id="sl">' + w.split('').map(function () { return '<i></i>'; }).join('') + '</div>' +
        '<input class="ginput" id="gi" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type the word" maxlength="' + (w.length + 4) + '">' +
        '<p style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" id="sy">🔊 Hear it</button><button class="btn ghost" id="hn">💡 Letter (−10)</button><button class="btn" id="go">Forge ↵</button></p>';
      var gi = $('#gi'), sl = $$('#sl i');
      var paint = function () { var v = gi.value.toLowerCase(); sl.forEach(function (s, k) { s.textContent = k < hint ? w[k] : (v[k] || ''); s.classList.toggle('f', k < hint || !!v[k]); }); };
      gi.oninput = paint; setTimeout(function () { gi.focus(); }, 30);
      speak(w, Math.random() < .5 ? 'f' : 'm');
      $('#sy').onclick = function () { speak(w, 'f'); gi.focus(); };
      $('#hn').onclick = function () { if (hint < w.length - 1) { hint++; RUN.score = Math.max(0, RUN.score - 10); hud(); if (gi.value.length < hint) gi.value = w.slice(0, hint); paint(); } gi.focus(); };
      var check = function () {
        var v = gi.value.trim().toLowerCase(); if (!v) return; var ok = v === w.toLowerCase();
        $('#sl').classList.add(ok ? 'ok' : 'bad'); sl.forEach(function (s, k) { s.textContent = w[k]; });
        if (ok) A.add(Math.max(10, w.length * 9 - hint * 5), ar); else { A.miss(0); A.log(false, 'You wrote <b>' + esc(v) + '</b> → <b>' + esc(w) + '</b>'); }
        flash(ar, ok); gi.disabled = true; A.later(next, ok ? 650 : 1700);
      };
      $('#go').onclick = check; gi.onkeydown = function (e) { if (e.key === 'Enter') check(); };
    }
    A.clock(75); next();
  }

  /* ===== 5. PRECISION — vocabulary ===== */
  function precise(ar, A) {
    function next() {
      if (!A.alive()) return;
      var it = A.next('precise'), t1 = Date.now(), o = shuffle(it.o.map(function (x, k) { return { x: x, k: k }; }));
      ar.innerHTML = '<p class="eyebrow">Replace the highlighted words</p><p class="prompt">' + esc(it.s).replace(/\[(.+?)\]/, '<span class="hl">$1</span>') + '</p><div class="opts">' + o.map(function (x) { return '<button class="opt" data-k="' + x.k + '">' + esc(x.x) + '</button>'; }).join('') + '</div>';
      $$('.opt', ar).forEach(function (b) { b.onclick = function () {
        var ok = +b.dataset.k === it.a; $$('.opt', ar).forEach(function (x) { x.disabled = true; if (+x.dataset.k === it.a) x.classList.add('ok'); }); if (!ok) b.classList.add('bad');
        if (ok) A.add(40 + Math.max(0, 30 - Math.round((Date.now() - t1) / 150)), ar); else { A.miss(10, ar); A.log(false, esc(it.s.replace(/\[(.+?)\]/, '“$1”')) + ' → <b>' + esc(it.o[it.a]) + '</b>'); }
        flash(ar, ok); A.later(next, ok ? 550 : 1300);
      }; });
    }
    A.clock(60); next();
  }

  /* ===== 6. FAULT LINE — grammar ===== */
  function fault(ar, A) {
    function next() {
      if (!A.alive()) return;
      var it = A.next('fault'), ws = it.s.split(' '), t1 = Date.now();
      ar.innerHTML = '<p class="eyebrow">Tap the wrong word</p><div class="sent">' + ws.map(function (w, k) { return '<button data-k="' + k + '">' + esc(w) + '</button>'; }).join('') + '</div><p style="margin-top:20px"><button class="btn ghost" data-k="-1">✓ No error</button></p><p class="fix" id="fx"></p>';
      $$('[data-k]', ar).forEach(function (b) { b.onclick = function () {
        var k = +b.dataset.k, ok = k === it.b;
        $$('[data-k]', ar).forEach(function (x) { x.disabled = true; }); b.classList.add(ok ? 'ok' : 'bad'); if (!ok && it.b >= 0) $$('.sent button', ar)[it.b].classList.add('ok');
        $('#fx').innerHTML = it.b < 0 ? (ok ? '<b>Correct — this sentence has no error.</b>' : 'This sentence was correct.') : 'Correction: <b>' + esc(it.f) + '</b>';
        if (ok) A.add(50 + Math.max(0, 30 - Math.round((Date.now() - t1) / 200)), ar); else { A.miss(10, ar); A.log(false, esc(it.s) + (it.b >= 0 ? ' → <b>' + esc(it.f) + '</b>' : ' → <b>no error</b>')); }
        flash(ar, ok); A.later(next, ok ? 1100 : 2200);
      }; });
    }
    A.clock(60); next();
  }

  /* ===== 7. VOICE GATE — speaking ===== */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var norm = function (s) { return String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean); };
  function voice(ar, A) {
    var N = 4, i = 0;
    var micSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>';
    function next() {
      if (i >= N) return A.end();
      A.steps(i, N);
      var s = A.next('speak'), want = norm(s), tries = 0;
      ar.innerHTML = '<p class="eyebrow">Read it aloud</p><p class="prompt">' + esc(s) + '</p><button class="mic" id="mc" aria-label="Speak">' + micSvg + '</button><p class="heard" id="hd">' + (SR ? 'Press the button, then read the sentence clearly.' : 'Your browser cannot listen. Read the sentence aloud, then rate yourself.') + '</p>' +
        '<p style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px"><button class="btn ghost" id="md">🔊 Hear the model</button>' + (SR ? '<button class="btn ghost" id="sk">Skip</button>' : '<button class="btn" id="ys">I said it clearly</button><button class="btn ghost" id="sk">Needs practice</button>') + '</p>';
      $('#md').onclick = function () { speak(s, i % 2 ? 'm' : 'f'); };
      $('#sk').onclick = function () { A.miss(0); A.log(false, 'Practise: <b>' + esc(s) + '</b>'); i++; next(); };
      if (!SR) { $('#ys').onclick = function () { A.add(60, ar); i++; A.later(next, 500); }; $('#mc').onclick = function () { $('#hd').textContent = 'Read it aloud, then choose below.'; }; return; }
      $('#mc').onclick = function () {
        var mc = this, r = new SR(); RUN.rec = r; r.lang = 'en-GB'; r.interimResults = false; r.maxAlternatives = 3; mc.classList.add('live'); mc.disabled = true; var t1 = Date.now();
        $('#hd').textContent = 'Listening…';
        r.onresult = function (ev) {
          var best = null, bs = -1;
          for (var k = 0; k < ev.results[0].length; k++) { var said = norm(ev.results[0][k].transcript), hit = want.filter(function (w) { return said.indexOf(w) >= 0; }).length / want.length; if (hit > bs) { bs = hit; best = said; } }
          var pct = Math.round(bs * 100); tries++;
          $('#hd').innerHTML = want.map(function (w) { return '<span class="' + (best.indexOf(w) >= 0 ? 'w-ok' : 'w-no') + '">' + esc(w) + '</span>'; }).join(' ') + ' · <b>' + pct + '%</b>';
          if (pct >= 80) { A.add(Math.round(pct * .9) + Math.max(0, 30 - Math.round((Date.now() - t1) / 400)), ar); flash(ar, true); i++; A.later(next, 1500); }
          else if (tries >= 3) { A.miss(0); A.log(false, 'Practise: <b>' + esc(s) + '</b>'); flash(ar, false); i++; A.later(next, 1800); }
          else { sfx.bad(); RUN.combo = 1; hud(); $('#hd').innerHTML += '<br>Almost — try again (' + (3 - tries) + ' left).'; }
        };
        r.onerror = function (ev) { $('#hd').textContent = ev.error === 'not-allowed' ? 'The microphone is blocked. Allow it in the address bar, or press Skip.' : 'I could not hear you. Try again.'; };
        r.onend = function () { mc.classList.remove('live'); mc.disabled = false; };
        try { r.start(); } catch (e) { mc.classList.remove('live'); mc.disabled = false; }
      };
    }
    next();
  }

  /* ---------- routing ---------- */
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function route(keep) {
    var h = location.hash.replace(/^#\/?/, '').split('?')[0], p = h.split('/');
    stop(); RUN = null; if (keep !== 1) window.scrollTo(0, 0); try { if (window.IFStudy) IFStudy.stop(); } catch (e) {}
    if (p[0] === 'play' && byId(p[1])) return knows(p[1]) ? vPlay(p[1]) : rules(p[1], function () { vPlay(p[1]); });
    if (p[0] === 'w' && wgById(p[1])) return knows(p[1]) ? vWord(p[1]) : rules(p[1], function () { vWord(p[1]); });
    if (p[0] === 'rules' && find(p[1])) return rules(p[1]);
    if (p[0] === 'games' || p[0] === 'arcade') return vGames();   // #/arcade: old links
    if (p[0] === 'progress') return vProgress();
    vToday();
  }
  addEventListener('hashchange', route);
  // inside IF App the cross leaves the game there; on its own page it is a normal link to the Games page
  $('.exit').onclick = function (e) { try { if (parent !== window && parent.IF_BACK && parent.IF_BACK()) e.preventDefault(); } catch (x) {} };
  route();
})();
