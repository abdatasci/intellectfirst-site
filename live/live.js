/* IF Live — shared helpers: messaging (Ably, or BroadcastChannel with ?bus=local for one-device tests), questions. */
(function () {
  'use strict';
  var LIVE = window.LIVE = {};
  LIVE.COLORS = ['var(--a0)', 'var(--a1)', 'var(--a2)', 'var(--a3)'];
  LIVE.HEX = ['#c9972e', '#3f7fd0', '#2f9a68', '#c4513d'];
  LIVE.SHAPES = ['▲', '◆', '●', '■'];
  LIVE.TEAMS = ['Team Gold', 'Team Blue', 'Team Green', 'Team Red'];
  LIVE.local = /[?&]bus=local\b/.test(location.search);
  LIVE.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  LIVE.$ = function (s, r) { return (r || document).querySelector(s); };
  LIVE.ls = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  LIVE.api = async function (path, body, again) {
    var res = await fetch('/api/live/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' } : { credentials: 'same-origin' });
    // the 1-hour sign-in token runs out during long lessons: renew it and try again (every time, not just once per page)
    // A request sent at the same moment may have just renewed the sign-in: wait a moment for its new cookie, then try once more.
    if (res.status === 401 && !again) { try { if (window.NFIdentity) await NFIdentity.refreshSession(); } catch (e) {} await new Promise(function (r) { setTimeout(r, 1200); }); return LIVE.api(path, body, true); }
    var d = await res.json().catch(function () { return {}; });
    if (!res.ok) { var e = new Error(d.error || res.status); e.code = d.error; e.free = !!d.free; e.status = res.status; throw e; }
    return d;
  };
  LIVE.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  /* ---- messaging ----
     LIVE.connect({pin, token: async () => tokenRequest, clientId}) → {pub(ch, name, data), sub(ch, fn(name, data, from)), close()}
     ch is 'h' (host → all) or 'p' (players → host). */
  LIVE.connect = async function (o) {
    if (LIVE.local) {
      var chans = {}, me = o.clientId || ('x' + Math.random().toString(36).slice(2, 8));
      var get = function (ch) { return chans[ch] || (chans[ch] = new BroadcastChannel('live-' + o.pin + '-' + ch)); };
      return {
        pub: function (ch, name, data) { get(ch).postMessage({ name: name, data: data, from: me }); },
        sub: function (ch, fn) { get(ch).addEventListener('message', function (e) { fn(e.data.name, e.data.data, e.data.from); }); },
        close: function () { Object.values(chans).forEach(function (c) { c.close(); }); },
        onState: function () {}
      };
    }
    var A = window.AblyPubSub || window.Ably, opts = {
      authCallback: function (p, cb) { o.token().then(function (t) { cb(null, t); }, function (e) { cb(e.message || String(e), null); }); },
      echoMessages: false, disconnectedRetryTimeout: 2000
    };
    var client = A.createClient ? A.createClient(opts) : new A.Realtime(opts);   // @ably/pubsub-device (needed since Ably's MAU pricing; old SDKs get error 80019/40168)
    var ch = function (c) { return client.channels.get('live:' + o.pin + ':' + c, c === 'h' ? { params: { rewind: '1' } } : undefined); };
    return {
      pub: function (c, name, data) { ch(c).publish(name, data).catch(function (e) { console.warn('publish', e); }); },
      sub: function (c, fn) { ch(c).subscribe(function (m) { fn(m.name, m.data, m.clientId); }); },
      close: function () { try { client.close(); } catch (e) {} },
      onState: function (fn) { client.connection.on(function (s) { fn(s.current); }); }
    };
  };

  /* ---- question building (host) ----
     Question = {p: prompt, o: [options], a: correct index, x: explanation, k: 'v'|'g'|'c'} */
  function pick(pool, n, not) { return LIVE.shuffle(pool.filter(function (w) { return not.indexOf(w) < 0; })).slice(0, n); }
  LIVE.build = function (cfg, banks) {
    var qs = [];
    if (cfg.source === 'chess') return LIVE.chess(cfg);
    if (cfg.source === 'custom') {
      String(cfg.custom || '').split(/\n+/).forEach(function (line) {
        var parts = line.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
        if (parts.length < 3) return;
        var opts = parts.slice(1, 5), right = opts[0], o = LIVE.shuffle(opts);
        qs.push({ p: parts[0], o: o, a: o.indexOf(right), x: '', k: 'c' });
      });
      return cfg.shuffle === false ? qs : LIVE.shuffle(qs);
    }
    var bank = banks.filter(function (b) { return b.id === cfg.bank; })[0]; if (!bank) return [];
    var units = bank.units.filter(function (u) { return cfg.units.indexOf(u.id) >= 0; });
    if (bank.kind === 'g' || bank.kind === 'y') {
      units.forEach(function (u) { u.q.forEach(function (q) { var right = q[1][q[2]], o = LIVE.shuffle(q[1]); qs.push({ p: q[0], o: o, a: o.indexOf(right), x: q[3] || '', k: 'g' }); }); });
    } else {
      var words = [], seen = {};
      units.forEach(function (u) { u.w.forEach(function (w) { var k = w[0].toLowerCase(); if (!seen[k]) { seen[k] = 1; words.push(w); } }); });
      var all = []; if (words.length < 8) bank.units.forEach(function (u) { all = all.concat(u.w); });
      var pool = words.concat(all.filter(function (w) { return !seen[w[0].toLowerCase()]; }));
      words.forEach(function (w) {
        var type = cfg.qtype === 'mix' ? ['def', 'def', 'word', 'ru'][Math.floor(Math.random() * 4)] : cfg.qtype;
        if (type === 'ru' && !w[2]) type = 'def';
        var others = pick(pool, 3, [w]).filter(function (x) { return x[0].toLowerCase() !== w[0].toLowerCase() && (type !== 'word' || x[1] !== w[1]); });
        if (others.length < 2) return;
        var set = LIVE.shuffle([w].concat(others)), q;
        if (type === 'word') q = { p: w[0], o: set.map(function (x) { return x[1]; }), x: w[2] ? w[0] + ' — ' + w[2] : '' };
        else if (type === 'ru') q = { p: w[2], o: set.map(function (x) { return x[0]; }), x: w[1] };
        else q = { p: w[1], o: set.map(function (x) { return x[0]; }), x: w[2] ? w[0] + ' — ' + w[2] : '' };
        q.a = set.indexOf(w); q.k = 'v'; q.t = type; qs.push(q);
      });
    }
    qs = LIVE.shuffle(qs);
    return cfg.count && cfg.count !== 'all' ? qs.slice(0, +cfg.count) : qs;
  };
  /** Timed (self-paced) modes need many questions so they do not repeat: every chosen word in every question type
      (definition → word, word → meaning, Russian → English), and if the units give fewer than 60, the rest of the
      book as review. Duplicates removed, shuffled, at most 240. */
  LIVE.bigPool = function (cfg, banks) {
    var qs = [], seen = {};
    function add(list) { list.forEach(function (q) { var k = q.p + '|' + q.o[q.a]; if (!seen[k]) { seen[k] = 1; qs.push(q); } }); }
    if (cfg.source === 'chess') return LIVE.chess(Object.assign({}, cfg, { count: 'all' }));
    if (cfg.source === 'custom') return LIVE.build(Object.assign({}, cfg, { count: 'all' }), banks);
    var ids = cfg.source === 'gen' ? (LEVEL_BANKS[cfg.level] || LEVEL_BANKS.B1).filter(function (id) { var b = banks.filter(function (x) { return x.id === id; })[0]; return b && !(cfg.focus === 'grammar' && b.kind !== 'g') && !(cfg.focus === 'vocab' && b.kind !== 'v'); }) : [cfg.bank];
    ids.forEach(function (id) {
      var b = banks.filter(function (x) { return x.id === id; })[0]; if (!b) return;
      var units = cfg.source === 'gen' ? b.units.map(function (u) { return u.id; }) : cfg.units;
      var one = function (us, t) { return LIVE.build({ bank: id, units: us, qtype: t, count: 'all' }, banks); };
      if (b.kind === 'v') ['def', 'word', 'ru'].forEach(function (t) { add(one(units, t)); }); else add(one(units, 'def'));
      if (qs.length < 60 && cfg.source !== 'gen') { var rest = b.units.map(function (u) { return u.id; }).filter(function (u) { return units.indexOf(u) < 0; }); if (rest.length) add(one(rest, 'mix')); }
    });
    return LIVE.shuffle(qs).slice(0, 240);
  };
  LIVE.isLong = function (o) { return o.some(function (s) { return String(s).length > 34; }); };

  /* light obfuscation of answers sent to phones in race mode (keeps the answer out of plain sight) */
  LIVE.hide = function (a, salt) { return (a + 7 * (salt % 13) + 3) % 97; };
  LIVE.unhide = function (h, salt) { return ((h - 3 - 7 * (salt % 13)) % 97 + 97) % 97; };

  /* ---- General English (any level / topic, not tied to a book) ---- */
  LIVE.LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
  LIVE.FOCUS = [['mix', 'Mixed'], ['vocab', 'Vocabulary'], ['grammar', 'Grammar'], ['speaking', 'Everyday English'], ['exam', 'Exam practice']];
  LIVE.TOPICS = ['Daily life', 'Food & drink', 'Travel', 'Family & friends', 'School & study', 'Work & jobs', 'Technology', 'Health & sport', 'Shopping & money', 'Nature & environment', 'Cities & places', 'Films, music & art', 'Feelings', 'Holidays & celebrations'];
  var LEVEL_BANKS = { A1: ['v-A1', 'v-Movers', 'v-ge-a1', 'g-ge-a1'], A2: ['v-A2', 'v-Flyers', 'v-KET', 'g-A2', 'v-ge-a2', 'g-ge-a2', 'v-teens-a2', 'g-teens-a2'], B1: ['v-B1', 'v-PET', 'v-TeensB1', 'g-B1', 'v-ge-b1', 'g-ge-b1'], B2: ['v-B2', 'v-TeensB2', 'g-B2', 'v-ge-b2', 'g-ge-b2'], C1: ['v-C1', 'v-IELTS', 'g-C1', 'g-IELTS', 'v-ge-c1', 'g-ge-c1'], C2: ['v-ge-c2', 'g-ge-c2', 'v-C1', 'g-C1'] };
  function seg(id, items, on) { return '<div class="seg" id="' + id + '">' + items.map(function (s) { return '<button type="button" data-v="' + LIVE.esc(s[0]) + '" class="' + (on === s[0] ? 'on' : '') + '">' + LIVE.esc(s[1]) + '</button>'; }).join('') + '</div>'; }
  LIVE.genForm = function (c) {
    var t = LIVE.TOPICS.indexOf(c.topic) >= 0 || !c.topic ? c.topic : '';
    return '<label class="f">Level</label>' + seg('glv', LIVE.LEVELS.map(function (l) { return [l, l]; }), c.level) +
      '<label class="f">Focus</label>' + seg('gfo', LIVE.FOCUS, c.focus) +
      '<label class="f">Topic</label>' + seg('gtp', [['', 'Any topic']].concat(LIVE.TOPICS.map(function (x) { return [x, x]; })), t) +
      '<input class="inp" id="gtx" maxlength="100" style="margin-top:8px" placeholder="…or type any topic: Christmas, phrasal verbs with get, job interviews" value="' + LIVE.esc(t ? '' : c.topic || '') + '">';
  };
  LIVE.genWire = function (box, c, changed) {
    [['glv', 'level'], ['gfo', 'focus'], ['gtp', 'topic']].forEach(function (p) {
      var el = box.querySelector('#' + p[0]);
      el.querySelectorAll('button').forEach(function (b) { b.onclick = function () { el.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); c[p[1]] = b.dataset.v; if (p[0] === 'gtp') box.querySelector('#gtx').value = ''; if (changed) changed(); }; });
    });
    box.querySelector('#gtx').oninput = function () { c.topic = this.value.trim(); box.querySelectorAll('#gtp button').forEach(function (x) { x.classList.toggle('on', !c.topic && x.dataset.v === ''); }); if (changed) changed(); };
  };
  LIVE.genTitle = function (c) { var f = LIVE.FOCUS.filter(function (x) { return x[0] === c.focus; })[0]; return 'General English ' + (c.level || '') + (c.topic ? ' · ' + c.topic : '') + (f && c.focus !== 'mix' ? ' · ' + f[1] : ''); };
  /* without AI: mix the school's own word lists and grammar sets for that level */
  LIVE.general = function (c, banks) {
    var ids = LEVEL_BANKS[c.level] || LEVEL_BANKS.B1, qs = [];
    ids.forEach(function (id) {
      var b = banks.filter(function (x) { return x.id === id; })[0]; if (!b) return;
      if (c.focus === 'grammar' && b.kind !== 'g') return;
      if (c.focus === 'vocab' && b.kind !== 'v') return;
      qs = qs.concat(LIVE.build({ bank: id, units: b.units.map(function (u) { return u.id; }), qtype: 'mix', count: 'all' }, banks));
    });
    return LIVE.shuffle(qs).slice(0, +c.count || 15);
  };

  /* ---- Chess (22 Nov 2026): a question set for every IF Live mode. Puzzles show a real board on the big screen and
     on the phones (the prompt starts with ⟦FEN⟧, drawn by LIVE.qhtml); options are moves said in English.
     Puzzle answers were checked with chess.js. Format: [fen, prompt, [right, wrong, wrong, wrong], explanation]. */
  LIVE.CHESS_PUZ = [["6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1", "White to move. Which move is checkmate?", ["Rook to a8", "Rook to a7", "Rook to b1", "King to f2"], "Back-rank mate: the black king is trapped behind its own pawns."], ["6k1/8/6K1/8/8/8/8/Q7 w - - 0 1", "White to move. Which move is checkmate?", ["Queen to a8", "Queen to a7", "Queen to b2", "King to f6"], "The queen checks along the 8th rank and the white king covers f7, g7 and h7."], ["k7/8/1K6/8/8/8/8/7R w - - 0 1", "White to move. Which move is checkmate?", ["Rook to h8", "Rook to h7", "King to c6", "Rook to b1"], "The rook checks on the 8th rank; the white king covers a7 and b7."], ["6rk/6pp/8/6N1/8/8/8/K7 w - - 0 1", "White to move. Which move is checkmate?", ["Knight to f7", "Knight to h3", "Knight to e6", "King to b2"], "A smothered mate: the king is surrounded by its own pieces and the knight jumps in."], ["r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", "White to move. Which move is checkmate?", ["Queen takes f7", "Queen takes e5", "Bishop takes f7", "Knight to f3"], "The famous Scholar’s Mate: the bishop on c4 protects the queen on f7."], ["7k/8/8/8/1b6/8/8/4Q2K w - - 0 1", "White to move. Which move wins a piece for free?", ["Queen takes b4", "Queen to e8", "Queen to e5", "King to g2"], "The queen moves diagonally to b4 and takes the bishop."], ["7k/8/8/8/5r2/8/8/2B4K w - - 0 1", "White to move. What is the best move?", ["Bishop takes f4", "Bishop to b2", "King to g2", "Bishop to a3"], "The bishop takes the rook on the diagonal: a rook is worth 5 pawns."], ["7k/8/8/8/3q4/8/8/3R3K w - - 0 1", "White to move. What is the best move?", ["Rook takes d4", "Rook to d3", "Rook to a1", "King to g2"], "The rook takes the queen in a straight line."], ["r3k3/8/8/1N6/8/8/8/7K w - - 0 1", "White to move. Which move is a fork?", ["Knight to c7", "Knight to d6", "Knight to a7", "Knight to d4"], "A fork: the knight attacks the king and the rook at the same time."], ["7k/8/8/8/4q3/8/3N4/K7 w - - 0 1", "White to move. What is the best move?", ["Knight takes e4", "Knight to b3", "Knight to f3", "King to a2"], "Always check every capture: the knight can take the queen."], ["r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4", "White to move. Which move is castling?", ["Castle kingside", "King to f1", "Rook to g1", "King to e2"], "Castling: the king moves two squares towards the rook, and the rook jumps over."], ["7k/4P3/8/8/8/8/8/K7 w - - 0 1", "White to move. What is the best move?", ["Pawn to e8 and promotes to a queen", "King to a2", "King to b2", "King to b1"], "The pawn reaches the last rank and becomes a queen."], ["7k/8/8/3pP3/8/8/8/K7 w - d6 0 1", "Black just played d7–d5. Which special capture can White make?", ["Pawn takes d6", "Pawn to e6", "King to a2", "King to b2"], "En passant: the pawn on e5 takes the d5 pawn as if it had moved only one square."], ["4k3/8/8/8/8/8/8/R3K3 w Q - 0 1", "White to move. Which move gives check?", ["Rook to a8", "Rook to a7", "Rook to b1", "King to d2"], "The rook attacks the king along the 8th rank."], ["4r2k/8/8/8/8/8/3R4/4K3 w - - 0 1", "White is in check. Which move blocks the check?", ["Rook to e2", "King to f2", "King to f1", "King to d1"], "The rook moves between the black rook and the white king."], ["7k/8/8/8/8/8/8/r5K1 w - - 0 1", "White is in check from the rook. Which move is legal?", ["King to g2", "King to f1", "King to h1", "Stay and do nothing"], "The king must leave the 1st rank: f1 and h1 are still attacked by the rook."]];
  LIVE.CHESS_RULES = [
    ['Which piece moves in an L shape?', ['Knight', 'Bishop', 'Rook', 'King'], 'Two squares one way, then one square to the side.'],
    ['Which piece is the strongest?', ['Queen', 'King', 'Rook', 'Knight'], 'The queen moves like a rook and a bishop together.'],
    ['Which piece can jump over other pieces?', ['Knight', 'Queen', 'Bishop', 'Pawn'], 'Only the knight can jump.'],
    ['Which piece always stays on squares of one colour?', ['Bishop', 'Rook', 'Knight', 'King'], 'A bishop moves only diagonally, so it never changes colour.'],
    ['Which piece moves only one square in any direction?', ['King', 'Queen', 'Knight', 'Bishop'], 'The king is slow, but the game is about him.'],
    ['Which piece moves in straight lines along files and ranks?', ['Rook', 'Bishop', 'Knight', 'Pawn'], 'The rook goes up, down, left and right.'],
    ['How many squares are there on a chessboard?', ['64', '32', '48', '100'], '8 files × 8 ranks = 64 squares.'],
    ['Who moves first in chess?', ['White', 'Black', 'The older player', 'The younger player'], 'White always makes the first move.'],
    ['How does a pawn capture?', ['Diagonally forward', 'Straight forward', 'Sideways', 'Backwards'], 'A pawn moves forward but captures one square diagonally.'],
    ['On its first move, how far can a pawn go?', ['One or two squares', 'Only one square', 'Three squares', 'As far as it likes'], 'After the first move, only one square at a time.'],
    ['The king is attacked and there is no way out. This is…', ['checkmate', 'check', 'stalemate', 'castling'], 'Checkmate ends the game.'],
    ['A player has no legal move, but the king is not in check. This is…', ['stalemate', 'checkmate', 'check', 'en passant'], 'Stalemate is a draw.'],
    ['A pawn reaches the last rank. What happens?', ['It becomes another piece', 'It goes back to the start', 'It leaves the board', 'It becomes a king'], 'This is called promotion. Most players choose a queen.'],
    ['Castling is a special move of the king and…', ['a rook', 'a knight', 'the queen', 'a pawn'], 'The king moves two squares towards the rook, and the rook jumps over the king.'],
    ['About how many pawns is a rook worth?', ['5', '3', '9', '1'], 'Pawn 1, knight 3, bishop 3, rook 5, queen 9.'],
    ['About how many pawns is a queen worth?', ['9', '5', '3', '12'], 'Pawn 1, knight 3, bishop 3, rook 5, queen 9.'],
    ['About how many pawns is a knight worth?', ['3', '1', '5', '9'], 'Knights and bishops are worth about 3 pawns.'],
    ['The rows of the board (1 to 8) are called…', ['ranks', 'files', 'diagonals', 'lines'], 'Rows are ranks; columns (a to h) are files.'],
    ['The columns of the board (a to h) are called…', ['files', 'ranks', 'diagonals', 'rows'], 'Columns are files; rows are ranks.'],
    ['Your king is in check. What must you do?', ['Get out of check at once', 'Nothing', 'Give up the game', 'Move any piece you like'], 'Move the king, block the check, or capture the attacker.'],
    ['Can a king move to a square where it is in check?', ['No, never', 'Yes, always', 'Only once a game', 'Only when castling'], 'A king can never move into check.'],
    ['One piece attacks two enemy pieces at the same time. This is called…', ['a fork', 'a pin', 'a castle', 'a draw'], 'Knights are very good at forks.'],
    ['Which is a good idea in the opening?', ['Bring out knights and bishops', 'Move only the queen', 'Move the king forward', 'Move the same piece again and again'], 'Develop your pieces and castle early.'],
    ['Which squares are the centre of the board?', ['d4, d5, e4, e5', 'a1, a8, h1, h8', 'a4, b5, g4, h5', 'c1, d1, e1, f1'], 'Pieces in the centre control more squares.']
  ];
  LIVE.CHESS_WORDS = [['шах', 'check'], ['мат', 'checkmate'], ['пат', 'stalemate'], ['ничья', 'a draw'], ['ладья', 'rook'], ['слон', 'bishop'], ['ферзь', 'queen'], ['конь', 'knight'], ['пешка', 'pawn'], ['король', 'king'],
    ['рокировка', 'castling'], ['доска', 'board'], ['клетка, поле', 'square'], ['взятие на проходе', 'en passant'], ['превращение пешки', 'promotion'], ['ход', 'a move'], ['брать (фигуру)', 'to capture'], ['соперник', 'opponent'], ['сдаваться', 'to resign'], ['вилка', 'a fork']];
  LIVE.CHESS_NOTE = [['Nf3', 'Knight to f3'], ['Bxe5', 'Bishop takes e5'], ['O-O', 'Castle kingside'], ['O-O-O', 'Castle queenside'], ['Qh5+', 'Queen to h5, check'], ['Rxa8#', 'Rook takes a8, checkmate'], ['e4', 'Pawn to e4'], ['Kd2', 'King to d2'], ['exd5', 'Pawn takes d5'], ['e8=Q', 'Pawn to e8, promotes to a queen']];
  LIVE.chess = function (c) {
    var f = c.chess || 'mix', qs = [], mk = function (p, o, x, k) { var right = o[0], s = LIVE.shuffle(o); qs.push({ p: p, o: s, a: s.indexOf(right), x: x || '', k: k || 'c' }); };
    if (f === 'mix' || f === 'puzzles') LIVE.CHESS_PUZ.forEach(function (q) { mk('⟦' + q[0] + '⟧' + q[1], q[2], q[3]); });
    if (f === 'mix' || f === 'rules') LIVE.CHESS_RULES.forEach(function (q) { mk('♟️ ' + q[0], q[1], q[2]); });
    if (f === 'mix' || f === 'words') {
      var W = LIVE.CHESS_WORDS, N = LIVE.CHESS_NOTE;
      W.forEach(function (w) { var o = [w[1]].concat(LIVE.shuffle(W.filter(function (x) { return x !== w; })).slice(0, 3).map(function (x) { return x[1]; })); mk('How do you say «' + w[0] + '» in English?', o, w[0] + ' — ' + w[1], 'v'); });
      N.forEach(function (n) { var o = [n[1]].concat(LIVE.shuffle(N.filter(function (x) { return x !== n; })).slice(0, 3).map(function (x) { return x[1]; })); mk('How do you say the move “' + n[0] + '” in English?', o, n[0] + ' = ' + n[1], 'v'); });
    }
    qs = LIVE.shuffle(qs);
    return c.count && c.count !== 'all' ? qs.slice(0, +c.count) : qs;
  };
  LIVE.CHESS_FOCUS = [['mix', 'Mixed'], ['puzzles', 'Puzzles on the board'], ['rules', 'Pieces & rules'], ['words', 'Chess words & moves']];
  var CHG = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  LIVE.board = function (fen) {
    var rows = String(fen).split(' ')[0].split('/'), h = '<span class="qboard">';
    rows.forEach(function (row, r) {
      var c = 0;
      row.split('').forEach(function (ch) {
        var cell = function (inner) { h += '<i class="' + ((r + c) % 2 ? 'dk' : '') + '">' + inner + (c === 0 ? '<s class="rk">' + (8 - r) + '</s>' : '') + (r === 7 ? '<s class="fl">' + 'abcdefgh'[c] + '</s>' : '') + '</i>'; c++; };
        if (/\d/.test(ch)) { for (var i = 0; i < +ch; i++) cell(''); return; }
        if (CHG[ch.toLowerCase()]) cell('<b class="' + (ch === ch.toUpperCase() ? 'w' : 'k') + '">' + CHG[ch.toLowerCase()] + '</b>');
      });
    });
    return h + '</span>';
  };
  /* ---- game modes ----
     self: everyone plays at their own speed during a timed round (phase 'race'); power modes add rewards after right answers.
     The host decides anything that touches another player (steal, swap, hack) so totals stay fair. */
  /* Original IF Multiplayer vector art; decorative only, no network assets. */
  LIVE.modeArt = function (mode) {
    var illustrations = {"classic":["#24416E","#6D96FB","<path d=\"M22 65h136\" stroke=\"#7195c9\" stroke-width=\"2\" opacity=\".6\"/><rect x=\"56\" y=\"12\" width=\"70\" height=\"59\" rx=\"8\" fill=\"#eaf2ff\"/><path d=\"M69 27h39M69 36h27\" stroke=\"#365d91\" stroke-width=\"4\" stroke-linecap=\"round\"/><rect x=\"69\" y=\"47\" width=\"28\" height=\"12\" rx=\"3\" fill=\"#6d96fb\"/><path d=\"m105 51 4 5 9-12\" fill=\"none\" stroke=\"#28b985\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M35 21l8 3m-6 28 9-2m96-22 8-7\" stroke=\"#e8b94f\" stroke-width=\"3\" stroke-linecap=\"round\"/>"],"race":["#26345B","#F2B74A","<path d=\"M0 74h180M90 14 27 84M90 14l63 70\" stroke=\"#8195be\" stroke-width=\"2\" opacity=\".65\"/><path d=\"M11 70 52 54m82 0 35 16M30 43l25-5\" stroke=\"#e8b94f\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M53 51l12-17q5-6 13-6h29q8 0 13 8l9 15 13 7v12H40V58z\" fill=\"#E8B94F\" stroke=\"#ffdd87\" stroke-width=\"2\"/><path d=\"m68 40 7-7h34l10 15H61z\" fill=\"#102442\"/><rect x=\"48\" y=\"65\" width=\"18\" height=\"13\" rx=\"6\" fill=\"#0c172d\"/><rect x=\"119\" y=\"65\" width=\"18\" height=\"13\" rx=\"6\" fill=\"#0c172d\"/><path d=\"M46 59h18m57 0h17\" stroke=\"#fffae5\" stroke-width=\"4\" stroke-linecap=\"round\"/>"],"kart":["#23465F","#4CD0AB","<path d=\"M0 78h180M23 70l40-20m61 0 34 20\" stroke=\"#95c6d5\" stroke-width=\"2\"/><circle cx=\"61\" cy=\"68\" r=\"13\" fill=\"#101b32\" stroke=\"#77a6c0\" stroke-width=\"3\"/><circle cx=\"125\" cy=\"68\" r=\"13\" fill=\"#101b32\" stroke=\"#77a6c0\" stroke-width=\"3\"/><path d=\"M39 59h80l21 8v-9l-19-9-33 2-17-10H50z\" fill=\"#4cd0ab\"/><circle cx=\"87\" cy=\"31\" r=\"14\" fill=\"#E8B94F\"/><path d=\"M77 27h24v7H79z\" fill=\"#101b32\"/><path d=\"M105 42l13 6m-2-15 9 10\" stroke=\"#fef0c8\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M145 17v25m0-24h22l-5 8h-17\" stroke=\"#e8b94f\" stroke-width=\"3\" fill=\"#e8b94f\"/>"],"balloon":["#283B67","#9BAAF8","<path d=\"M0 68q26-17 54 0t56 0 70-2\" stroke=\"#b3d4ff\" fill=\"none\" opacity=\".55\" stroke-width=\"4\"/><path d=\"M76 59C44 31 58 7 91 5s46 29 13 54z\" fill=\"#e8b94f\"/><path d=\"M91 6C72 21 70 41 83 58m8-52c20 17 20 34 7 52\" stroke=\"#a96837\" stroke-width=\"3\" fill=\"none\"/><path d=\"M79 57l5 13m19-13-6 13\" stroke=\"#fff4d8\" stroke-width=\"2\"/><rect x=\"80\" y=\"70\" width=\"19\" height=\"9\" rx=\"2\" fill=\"#aa714d\"/><path d=\"M20 39q6-10 15 0t16 0M125 22q6-10 15 0t16 0\" fill=\"none\" stroke=\"#dff1ff\" stroke-width=\"4\" stroke-linecap=\"round\"/>"],"gold":["#3E344C","#F6BD5F","<ellipse cx=\"92\" cy=\"74\" rx=\"52\" ry=\"7\" fill=\"#101b32\" opacity=\".75\"/><path d=\"M50 43q3-26 40-30 37 4 40 30z\" fill=\"#ce9848\" stroke=\"#f4d28a\" stroke-width=\"2\"/><rect x=\"49\" y=\"40\" width=\"83\" height=\"33\" rx=\"5\" fill=\"#75503c\" stroke=\"#f4d28a\" stroke-width=\"3\"/><path d=\"M55 50h71M69 41v31m44-31v31\" stroke=\"#e8b94f\" stroke-width=\"3\"/><rect x=\"84\" y=\"51\" width=\"13\" height=\"17\" rx=\"3\" fill=\"#e8b94f\"/><circle cx=\"44\" cy=\"72\" r=\"8\" fill=\"#f8d877\"/><circle cx=\"140\" cy=\"65\" r=\"10\" fill=\"#e8b94f\"/><path d=\"M30 28l4 9 10 2-10 4-4 9-4-9-10-4 10-2z\" fill=\"#fef4bd\"/>"],"mine":["#244A50","#5BD9B3","<path d=\"m40 45 29-19 31 18-31 19z\" fill=\"#89c4aa\"/><path d=\"m40 45 29 18v19L40 63zm29 18 31-19v19L69 82z\" fill=\"#45675e\"/><path d=\"m89 40 30-22 30 19-30 21z\" fill=\"#75e8d0\"/><path d=\"m89 40 30 18v21L89 60zm30 18 30-21v24l-30 18z\" fill=\"#2a9589\"/><path d=\"m108 13 18-8 14 12-14 14-18-11z\" fill=\"#E8B94F\"/><path d=\"m31 16 28 20m-5-27-14 22\" stroke=\"#e8b94f\" stroke-width=\"6\" stroke-linecap=\"round\"/>"],"fish":["#235671","#70D8E9","<path d=\"M0 50q16-10 33 0t34 0 33 0 33 0 47 0v34H0z\" fill=\"#287e97\"/><path d=\"M0 63q12-8 27 0t29 0 30 0 29 0 33 0 34 0M8 77q13-7 27 0t28 0 28 0 28 0 28 0\" fill=\"none\" stroke=\"#85dce7\" stroke-width=\"2\" opacity=\".85\"/><path d=\"M55 35h72l-12 15H70z\" fill=\"#e8b94f\"/><path d=\"M57 35h69\" stroke=\"#fff0ba\" stroke-width=\"3\"/><path d=\"M84 35V8l26 22H84\" fill=\"#eaf2ff\"/><path d=\"M125 34q22 0 16 25\" fill=\"none\" stroke=\"#e9eaff\" stroke-width=\"2\"/><path d=\"M122 69q13-10 23 0l11-8v16l-11-8q-10 11-23 0z\" fill=\"#ffb965\"/><circle cx=\"129\" cy=\"68\" r=\"2\" fill=\"#101b32\"/>"],"hack":["#243250","#6AD9D7","<rect x=\"34\" y=\"16\" width=\"112\" height=\"61\" rx=\"9\" fill=\"#101b32\" stroke=\"#78e4db\" stroke-width=\"2\"/><rect x=\"45\" y=\"26\" width=\"90\" height=\"39\" rx=\"4\" fill=\"#1d4b5c\"/><path d=\"m57 39 10 7-10 7m18 0h17\" stroke=\"#87f3dc\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><rect x=\"106\" y=\"37\" width=\"17\" height=\"19\" rx=\"4\" fill=\"#E8B94F\"/><path d=\"M109 37v-5q0-9 5-9t5 9v5\" fill=\"none\" stroke=\"#f6d990\" stroke-width=\"3\"/><rect x=\"18\" y=\"77\" width=\"144\" height=\"3\" rx=\"2\" fill=\"#75c5d0\"/>"],"cash":["#34354C","#E8B94F","<rect x=\"38\" y=\"11\" width=\"105\" height=\"68\" rx=\"11\" fill=\"#101b32\" stroke=\"#b4c6d9\" stroke-width=\"3\"/><rect x=\"49\" y=\"21\" width=\"81\" height=\"49\" rx=\"6\" fill=\"#708095\"/><circle cx=\"88\" cy=\"45\" r=\"20\" fill=\"#263951\" stroke=\"#d2dfec\" stroke-width=\"3\"/><circle cx=\"88\" cy=\"45\" r=\"5\" fill=\"#e8b94f\"/><path d=\"M88 25v15m0 10v15M68 45h15m10 0h15\" stroke=\"#e8b94f\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M59 27v33m66-31v26\" stroke=\"#a6bdc9\" stroke-width=\"3\"/><path d=\"M23 64l13 7-5-16zm132-46 6 6 11-4-8-7z\" fill=\"#e8b94f\"/>"],"tug":["#34446C","#FFA66C","<path d=\"M28 43h124\" stroke=\"#fff2cb\" stroke-width=\"5\" stroke-dasharray=\"6 3\"/><path d=\"M90 21v42\" stroke=\"#E8B94F\" stroke-width=\"3\" stroke-dasharray=\"5 5\"/><path d=\"M90 24v-10l13 6-13 6\" fill=\"#E8B94F\"/><circle cx=\"46\" cy=\"28\" r=\"9\" fill=\"#83d3f5\"/><circle cx=\"134\" cy=\"28\" r=\"9\" fill=\"#fba26a\"/><path d=\"m44 39 10 12-9 12-12 8m21-20 8 19m-18-25 16-2\" stroke=\"#83d3f5\" stroke-width=\"7\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"m136 39-10 12 9 12 12 8m-21-20-8 19m18-25-16-2\" stroke=\"#fba26a\" stroke-width=\"7\" stroke-linecap=\"round\" fill=\"none\"/>"],"boss":["#433457","#DE91BE","<path d=\"M55 63V39Q55 13 90 13t35 26v28l-13-9-12 13-10-12-10 12-12-13z\" fill=\"#b794e8\" stroke=\"#e3c9f8\" stroke-width=\"2\"/><path d=\"M59 31 47 13l21 6m53 12 12-18-21 6\" fill=\"#e8b94f\"/><rect x=\"68\" y=\"33\" width=\"14\" height=\"12\" rx=\"4\" fill=\"#101b32\"/><rect x=\"98\" y=\"33\" width=\"14\" height=\"12\" rx=\"4\" fill=\"#101b32\"/><path d=\"M77 52q13 8 26 0\" stroke=\"#654582\" stroke-width=\"3\" fill=\"none\"/><path d=\"M17 53l12-13 5 10 13-5-15 18-4-9zM163 39l-15 9 7 6-8 13 18-13-8-6z\" fill=\"#e8b94f\"/>"],"match":["#30466B","#B7CCFF","<rect x=\"24\" y=\"17\" width=\"75\" height=\"39\" rx=\"12\" fill=\"#d9e7ff\"/><path d=\"m38 52-5 13 17-11\" fill=\"#d9e7ff\"/><rect x=\"81\" y=\"32\" width=\"75\" height=\"39\" rx=\"12\" fill=\"#e8b94f\"/><path d=\"m142 67 5 13-17-11\" fill=\"#e8b94f\"/><path d=\"M41 32h39M41 41h25\" stroke=\"#496a9a\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"101\" cy=\"52\" r=\"3\" fill=\"#263951\"/><circle cx=\"118\" cy=\"52\" r=\"3\" fill=\"#263951\"/><circle cx=\"135\" cy=\"52\" r=\"3\" fill=\"#263951\"/>"]};
    var item = Object.prototype.hasOwnProperty.call(illustrations, mode) ? illustrations[mode] : illustrations.classic;
    return '<svg class="mode-art-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="180" height="84" rx="10" fill="' + item[0] + '"/><circle cx="151" cy="19" r="33" fill="' + item[1] + '" opacity=".12"/><circle cx="25" cy="76" r="40" fill="' + item[1] + '" opacity=".1"/>' + item[2] + '</svg>';
  };
  LIVE.MODES = {
    classic: { name: 'Class Quiz', icon: '🎯', tag: 'Teacher-paced', blurb: 'One question at a time on the big screen. Students answer on their phones; faster right answers score more.' },
    race: { name: 'Turbo Race', icon: '🏁', tag: 'Self-paced', self: true, unit: 'points', blurb: 'Everyone answers at their own speed. The screen shows a live 3D race. With driving on, students steer their own car on the phone for a few seconds after every answer: a right answer gives turbo, a wrong answer a slow car. A wrong answer freezes the player for a moment.' },
    gold: { name: 'Treasure Hunt', icon: '🪙', tag: 'Self-paced · chests', self: true, power: true, unit: 'gold', cur: '🪙', blurb: 'Every right answer opens a treasure chest: gold, double, triple… or steal from a classmate, or swap totals! Most gold wins.' },
    hack: { name: 'Cyber Heist', icon: '💻', tag: 'Fictional code/vault challenge', self: true, power: true, unit: 'crypto', cur: '₿', blurb: 'Students pick a secret password. Right answers mine crypto; hack classmates by guessing their password and steal their coins. Fair play built in: hacked servers reboot with a new password and a shield, the whole network resets every 90 seconds, honeypot servers trap hackers, and hacking the same classmate again earns less until their firewall traces you back — so teaming up does not pay.' },
    fish: { name: 'Fishing Frenzy', icon: '🎣', tag: 'Self-paced · catches', self: true, power: true, unit: 'kg', cur: 'kg', blurb: 'Every right answer casts a line. Catch heavier and rarer fish; Frenzy time doubles every catch. The heaviest haul wins.' },
    tug: { name: 'Tug of War', icon: '🪢', tag: '2 teams · great for kids', self: true, power: true, unit: 'pulls', cur: '💪', blurb: 'Two teams pull a rope on the big screen. Every right answer is a pull for your team. The first team to pull the rope over its line wins!' },
    boss: { name: 'Boss Battle', icon: '👾', tag: 'Whole class together', self: true, power: true, unit: 'hits', cur: '⚔️', blurb: 'The whole class fights Mumbleclaw the Word Monster. Every right answer is a hit; streaks hit harder. Beat the monster before time runs out!' },
    balloon: { name: 'Balloon Race', icon: '🎈', tag: 'Self-paced · great for kids', self: true, power: true, unit: 'm', cur: 'm', blurb: 'Every right answer lifts your hot-air balloon higher. The screen shows everyone floating up. Highest balloon wins!' },
    kart: { name: 'Kart Race', icon: '🏎️', tag: 'Self-paced · great for kids', self: true, power: true, unit: 'laps', cur: '🏁', blurb: 'From IF Kids Quest: every right answer drives your kart forward, and 3 in a row gives a turbo boost. The big screen shows the whole class racing to the finish flag. A wrong answer makes your kart spin out!' },
    mine: { name: 'Gem Mine', icon: '⛏️', tag: 'Self-paced · like Minecraft', self: true, power: true, unit: 'gems', cur: '💎', blurb: 'From IF Block Quest: every right answer lets you mine one of three blocks — stone, coal, iron, gold or diamond… or TNT! Collect the most gems to win. A wrong answer drops some of your gems.' },
    cash: { name: 'Vault Heist', icon: '💰', tag: 'Self-paced · crew upgrades', self: true, power: true, unit: 'coins', cur: '💰', blurb: 'Break into the IF National Bank! Every right answer grabs cash for your money bag. Spend it in the crew shop on bigger bags, streak bonuses and getaway multipliers. The richest robber wins!' },
    match: { name: 'Team Talk', icon: '🤝', tag: 'Teams · talk together', team: true, unit: 'points', blurb: 'Played in teams. The answers are split across teammates\' phones, so they must talk to find the right one. A wrong answer sends the team back to zero!' }
  };
  /* a question that starts with a picture (emoji) shows the picture big: Young Learners questions */
  LIVE.qhtml = function (p, esc) {
    var t = String(p || ''), bd = t.match(/^⟦([^⟧]+)⟧\s*/);
    if (bd) return LIVE.board(bd[1]) + '<span class="qbt">' + esc(t.slice(bd[0].length)) + '</span>';
    var m = t.match(/^((?:\p{Extended_Pictographic}|\p{Emoji_Presentation}|\u200d|\ufe0f)+)\s*(.*)$/u);
    return m ? '<span class="qpic">' + esc(m[1]) + '</span>' + esc(m[2]) : esc(t);
  };
  LIVE.mode = function (m) { return LIVE.MODES[m] || LIVE.MODES.classic; };
  LIVE.PASSWORDS = ['pancake', 'dragon42', 'lemonade', 'galaxy', 'tiger7', 'banana', 'rocket', 'snowball', 'pizza99', 'thunder', 'unicorn', 'cactus',
    'falcon', 'meteor', 'pixel88', 'cobra', 'jupiter', 'waffle', 'blizzard', 'panda', 'neon77', 'avocado', 'vortex', 'koala', 'laser', 'mango', 'nebula', 'penguin',
    'quantum', 'raptor', 'saturn', 'tornado', 'violet', 'wizard', 'yeti', 'zebra', 'comet', 'donut', 'ember', 'glacier', 'hydra', 'icicle', 'jaguar', 'kiwi',
    'lynx', 'matrix', 'ninja', 'orbit', 'phoenix', 'robot', 'shadow', 'turbo', 'volcano', 'whale'];
  LIVE.fmtN = function (n) { n = Math.round(+n || 0); var A = Math.abs(n), T = [[1e12, 'tn'], [1e9, 'bn'], [1e6, 'M']]; for (var i = 0; i < 3; i++) if (A >= T[i][0]) return (n / T[i][0]).toFixed(A / T[i][0] >= 100 ? 0 : A / T[i][0] >= 10 ? 1 : 2).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '') + T[i][1]; return A >= 10000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n); };

  /* little sound effects (no files): ok, no, coin, bad, win, hack, splash */
  var AC = null;
  /* The narrator on the big screen: reads what happens in the game aloud, in English. One line at a time, with a
     pause between lines so it never talks non-stop. Switched on and off with the Narrator button (kept on this device). */
  LIVE.narr = { on: LIVE.ls.get('live.narr') !== false, last: 0, text: '' };
  /* Speak one sentence at a time (/voice.js gives each sentence the recorded IF voice, kept on the server for ever).
     Sentences without a player's name are the same every game, so they are recorded once and then play even when there is
     no ElevenLabs credit; a sentence with a name is marked one-off (ifTemp) and uses the browser voice if it cannot be recorded.
     tools/voice/live-lines.mjs lists the fixed sentences so they can be recorded ahead (split the same way as here). */
  LIVE.sentences = function (t) { return String(t || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-Z0-9‘'"“(])/).filter(Boolean); };
  LIVE.speak = function (text, names, o) {
    if (!window.speechSynthesis) return; o = o || {};
    var ns = (names || []).map(function (n) { return String(n || '').trim().toLowerCase(); }).filter(function (n) { return n.length > 1; });
    LIVE.sentences(text).forEach(function (s) {
      var u = new SpeechSynthesisUtterance(s), low = s.toLowerCase(); u.lang = 'en-GB'; u.rate = o.rate || 1; if (o.pitch) u.pitch = o.pitch;
      if (ns.some(function (n) { return low.indexOf(n) >= 0; })) u.ifTemp = true;
      speechSynthesis.speak(u);
    });
  };
  LIVE.narrate = function (text, urgent) {
    if (!LIVE.narr.on || !window.speechSynthesis) return;
    var t = String(text || '').replace(/[^\w\s.,!?'’:;-]/g, ' ').replace(/\s+/g, ' ').trim(), now = Date.now();
    if (!t || t === LIVE.narr.text && now - LIVE.narr.last < 20000) return;
    if (!urgent && (now - LIVE.narr.last < 5000 || speechSynthesis.speaking)) return;
    try { if (urgent) speechSynthesis.cancel(); LIVE.speak(t, typeof LIVE.narrNames === 'function' ? LIVE.narrNames() : [], { rate: 1.02, pitch: 1.05 }); LIVE.narr.last = now; LIVE.narr.text = t; } catch (e) {}
  };
  LIVE.sfx = function (kind) {
    if (LIVE.sfx.off) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var notes = { ok: [[660, .08], [880, .12]], no: [[220, .18]], coin: [[988, .06], [1319, .14]], bad: [[330, .12], [247, .2]], win: [[523, .1], [659, .1], [784, .1], [1047, .25]], hack: [[1200, .04], [900, .04], [1200, .04], [900, .08]], splash: [[180, .06], [140, .12]] }[kind] || [[600, .1]];
      var t = AC.currentTime;
      notes.forEach(function (n) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = kind === 'no' || kind === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = n[0];
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + n[1]);
        o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + n[1] + .02); t += n[1] * .9;
      });
    } catch (e) {}
  };
  LIVE.sfx.off = !!LIVE.ls.get('live.mute');

  LIVE.qr = function (text) { var q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); };
})();
