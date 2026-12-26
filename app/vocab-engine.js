/* IF vocabulary practice engine (26 Dec 2026): used by every vocabulary lesson and study mode in app/ifx.js.
   No screen code here, so tests/qa/vocab/engine.test.mjs can run it over every word of every course.
   What it guarantees:
   - a word is never asked straight after its introduction: other words come in between (Run);
   - a word comes back in a different kind of task (forms), chosen by word, level and earlier attempts;
   - wrong answers are the same part of speech and, where possible, the same topic (distract);
   - nothing visible or spoken before the answer gives the answer away (mask, gap, leaks). */
(function (root) {
  'use strict';
  var shuffle = function (a, rnd) { a = a.slice(); rnd = rnd || Math.random; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var low = function (s) { return String(s == null ? '' : s).toLowerCase().replace(/[’‘`]/g, "'"); };
  var norm = function (s) { return low(s).replace(/[-–]/g, ' ').replace(/[^\u0030-\u0039A-Za-z\u00C0-\u024F\u0400-\u052F\u0600-\u06FF\u3400-\u9FFF' ]/g, ' ').replace(/\s+/g, ' ').trim(); };
  var hash = function (s) { s = String(s); for (var h = 5381, i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h; };
  var rxe = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var LT = 'A-Za-z\\u00C0-\\u024F\\u0400-\\u052F\\u0600-\\u06FF\\u3400-\\u9FFF';   // letters (a plain range: the Unicode letter class is slow to compile and missing in old phone browsers)
  var memo = function (f) { var m = {}; return function (k) { k = String(k); return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : (m[k] = f(k)); }; };   // the same few hundred words are looked at again and again
  var LATIN = /^[A-Za-zÀ-ɏ0-9'’\-\s.,!?()\/&+…:]+$/;

  /* ---------- the word itself ---------- */
  // "depend on sb / rely on" -> "depend on"; "(to) go out" -> "go out"
  var clean = memo(cleanOf);
  function cleanOf(w) { return String(w || '').split(/\s*\/\s*/)[0].replace(/\(.*?\)/g, ' ').replace(/\s+/g, ' ').replace(/\s*(…|\.{3})\s*/g, ' ').trim(); }
  var SMALL = /^(to|a|an|the|be|sb|sth|someone|something|somebody|one's|your|my|his|her|their|yourself|oneself|and|or|of|in|on|at|for|with|from|by|up|out|off|down|over|into|about|away|back|it|is|are|do|have|get|go|make|take|not|no|as|so)$/i;
  var parts0 = memo(function (w) { return norm(clean(w)).split(' ').filter(Boolean); }), parts = function (w) { return parts0(w).slice(); };
  var IRREG = { be: 'am|is|are|was|were|been', have: 'has|had', go: 'goes|went|gone', get: 'gets|got|gotten', make: 'made', take: 'took|taken', wake: 'woke|woken', do: 'does|did|done', eat: 'ate|eaten', run: 'ran', swim: 'swam|swum', sing: 'sang|sung', draw: 'drew|drawn', drive: 'drove|driven', ride: 'rode|ridden', give: 'gave|given', come: 'came', become: 'became', see: 'saw|seen', buy: 'bought', bring: 'brought', catch: 'caught', teach: 'taught', think: 'thought', find: 'found', keep: 'kept', leave: 'left', lose: 'lost', meet: 'met', pay: 'paid', say: 'said', sell: 'sold', send: 'sent', sleep: 'slept', speak: 'spoke|spoken', spend: 'spent', stand: 'stood', tell: 'told', wear: 'wore|worn', win: 'won', write: 'wrote|written', break: 'broke|broken', choose: 'chose|chosen', fall: 'fell|fallen', feel: 'felt', fly: 'flew|flown', grow: 'grew|grown', hold: 'held', know: 'knew|known', rise: 'rose|risen', throw: 'threw|thrown', build: 'built', deal: 'dealt', fight: 'fought', forget: 'forgot|forgotten', hide: 'hid|hidden', lead: 'led', mean: 'meant', shake: 'shook|shaken', steal: 'stole|stolen', stick: 'stuck', strike: 'struck', swear: 'swore|sworn', tear: 'tore|torn', bear: 'bore|borne|born', bite: 'bit|bitten', blow: 'blew|blown', begin: 'began|begun', drink: 'drank|drunk', sink: 'sank|sunk', seek: 'sought', child: 'children', person: 'people', man: 'men', woman: 'women', foot: 'feet', tooth: 'teeth', mouse: 'mice' };
  function stem(t) { return t.length > 3 ? t.replace(/(e|y)$/, '') : t; }
  // every form of one word: commute -> commut + letters; busy -> bus(y|i…) without catching "bus"
  function formRx(t) {
    var irr = IRREG[t] ? '|' + IRREG[t] : '', st = stem(t), dbl = /[^aeiou][aeiou][bdgklmnprt]$/.test(t) ? t.slice(-1) + '?' : '';
    if (t.length <= 3) return '(?:' + rxe(t) + dbl + "(?:s|es|ed|d|ing|er|est|'s)?" + irr + ')';
    if (/y$/.test(t)) return '(?:' + rxe(st) + "(?:y|i)[" + LT + "']*" + irr + ')';
    if (/e$/.test(t)) return '(?:' + rxe(st) + "(?:e[" + LT + "']*|ing[" + LT + "]*|abl[ey]|or|ion|ions|ation|ations)" + irr + ')';
    return '(?:' + rxe(t) + dbl + "[" + LT + "']*" + irr + ')';
  }
  var phraseRx = memo(function (w) { return phraseOf(w, 'i'); }), headRx = memo(function (h) { try { return new RegExp('(^|[^' + LT + '])' + formRx(h) + '(?![' + LT + '])', 'i'); } catch (e) { return null; } });
  function phraseOf(w, flags) {
    var p = parts(w); while (p.length > 1 && /^(to|a|an|the)$/.test(p[0])) p.shift();
    p = p.filter(function (x) { return !/^(sb|sth|someone|something|somebody|one's|your|my)$/.test(x); });
    if (!p.length) return null;
    var body = p.map(formRx).join("(?:[\\s\\-]+(?:(?:a|an|the|my|your|his|her|its|our|their|him|them|it|me|us|you|very|quite|really)[\\s\\-]+)?)");
    try { return new RegExp('(^|[^' + LT + '])(' + body + ")(?![" + LT + "'])", flags); } catch (e) { return null; }
  }
  // the words of a phrase that would give it away on their own ("free time": free, time; "wake up": wake)
  var heads = memo(headsOf);
  function headsOf(w) { var p = parts(w), big = p.filter(function (x) { return !SMALL.test(x) && x.length > 2; }); return big.length ? big : p.filter(function (x) { return x.length > 1; }).slice(0, 1); }
  function has(text, w) {   // does this text show the word, or the word inside it?
    var r = phraseRx(w); if (r && r.test(' ' + low(text))) return true;
    if (parts(w).length > 1) return false;
    text = low(text); return heads(w).some(function (h) { var q = headRx(h); return !!q && q.test(text); });
  }
  // a meaning that uses the word itself ("a busy person: someone who is busy") gets a dash there
  function mask(text, w) {
    var out = String(text || ''), r = phraseOf(w, 'gi'); if (r) out = out.replace(r, '$1—');
    heads(w).forEach(function (h) { if (h.length < 4 && parts(w).length > 1) return; try { out = out.replace(new RegExp('(^|[^' + LT + '])' + formRx(h) + '(?![' + LT + '])', 'gi'), '$1—'); } catch (e) {} });
    return out;
  }
  // the sentence with the word taken out; '' when it cannot be done cleanly
  function gap(w, e) {
    var r = phraseRx(w), s = String(e || '').replace(/’/g, "'"); if (!r || !s) return null;
    var m = r.exec(s); if (!m) return null;
    var out = s.slice(0, m.index + m[1].length) + '_____' + s.slice(m.index + m[0].length);
    if (heads(w).some(function (h) { return h.length > 2 && headRx(h).test(out); })) return null;
    if (out.replace(/_____/, '').replace(/[^A-Za-z\u00C0-\u024F]/g, '').length < 6) return null;
    // "a / an" before the gap would point at one answer
    out = out.replace(/\b(a|an) _____/i, function (x, a) { return (a[0] === 'A' ? 'A(n)' : 'a(n)') + ' _____'; });
    return { q: out, hit: m[2], exact: norm(m[2]) === norm(clean(w)).replace(/^(to|a|an|the) /, '') };
  }

  /* ---------- part of speech: from the course, or worked out for English File words, which come without one ---------- */
  function pos(w) {
    if (w._pos) return w._pos;
    var p = low(w.p), t = low(clean(w.w)), d = low(w.d), ru = low(String(w.ru || '').split(/[,;(]/)[0]).trim(), r = '';
    if (/phrasal|verb/.test(p) && !/adverb/.test(p)) r = 'verb';
    else if (/adverb/.test(p)) r = 'adverb'; else if (/adject/.test(p)) r = 'adjective'; else if (/noun|shape/.test(p)) r = 'noun';
    else if (/linker|conj|prepos/.test(p)) r = 'linker';
    if (!r) {
      if (/^to /.test(t) || /^to /.test(d)) r = 'verb';
      else if (/^(get|go|have|do|make|take|wake|play|watch|listen|read|write|ride|run|put|turn|give|come|look|find|keep|leave|meet|pay|set|break|bring|catch) /.test(t)) r = 'verb';
      else if (/ть(ся)?( |$)|[дй]ти( |$)|чь( |$)/.test(ru)) r = 'verb';
      else if (/^\S+(ый|ий|ой|ая|ое|ые)$/.test(ru)) r = 'adjective';
      else if (/ly$/.test(t) && /о$/.test(ru)) r = 'adverb';
      else if (/^(a|an|the) /.test(t) || /^(a|an|the|someone|somebody|a person|people|something you|things) ?/.test(d)) r = 'noun';
      else if (/^(very|not |feeling|having|full of|able to|easily|likely|shows?|always|their|able|used to describe)/.test(d)) r = 'adjective';
      else r = p === 'phrase' ? 'phrase' : 'noun';
    }
    try { Object.defineProperty(w, '_pos', { value: r, enumerable: false, configurable: true }); } catch (e) {}
    return r;
  }
  var shape = memo(shapeOf);
  function shapeOf(w) { var t = parts(w), x = t[t.length - 1] || ''; return (t.length > 1 ? 'm' : '1') + (/ing$/.test(x) ? 'ing' : /ed$/.test(x) ? 'ed' : /ly$/.test(x) ? 'ly' : /[^s]s$/.test(x) ? 's' : ''); }
  var STOP = /^(a|an|the|to|of|or|and|in|on|at|for|with|that|which|who|is|are|you|your|it|something|someone|somebody|very|by|from|when|not|be|do|have|people|person|thing|things|make|more|than|because)$/;
  var keyWords = memo(keysOf);
  function keysOf(d) { return norm(d).split(' ').filter(function (x) { return x && !STOP.test(x); }).map(stem); }
  function alike(a, b) {   // two words a student could fairly mix up: never offered together
    if (norm(clean(a.w)) === norm(clean(b.w)) || has(a.w, b.w) || has(b.w, a.w)) return true;
    if (a.d && b.d) { var x = keyWords(a.d), y = keyWords(b.d); if (low(a.d) === low(b.d)) return true; if (x.length && y.length) { var c = x.filter(function (k) { return y.indexOf(k) >= 0; }).length; if (c / Math.min(x.length, y.length) >= .67 && c > 1) return true; } if (has(a.d, b.w) || has(b.d, a.w)) return true; }
    if (a.ru && b.ru && low(a.ru) === low(b.ru)) return true;
    return false;
  }
  /* wrong answers: same topic and part of speech first, then the same part of speech elsewhere in the course, then the topic */
  function distract(w, unit, pool, n, o) {
    o = o || {}; var P = pos(w), sh = shape(w.w), seen = {}, out = [];
    var fit = function (y) { return y && y.w && y !== w && (!o.def || y.d) && (!o.pic || o.pic(y)); };   // the slower check (alike) waits until a word is about to be used
    var tiers = [[], [], [], [], []];
    (unit || []).forEach(function (y) { if (fit(y)) tiers[pos(y) === P ? (shape(y.w) === sh ? 0 : 1) : 4].push(y); });
    (pool || []).forEach(function (y) { if (!fit(y) || (unit || []).indexOf(y) >= 0) return; if (y.d ? pos(y) === P : shape(y.w) === sh) tiers[shape(y.w) === sh ? 2 : 3].push(y); });
    if (P === 'verb') tiers[0] = tiers[0].concat(tiers[1]), tiers[1] = [];   // "commute" next to "get dressed": both are things you do
    var text = low(o.text || '');
    tiers.forEach(function (t) { shuffle(t, o.rnd).forEach(function (y) { var k = norm(clean(y.w)); if (out.length >= n || seen[k] || alike(w, y)) return; if (text && has(text, y.w)) return; if (out.some(function (z) { return alike(z, y); })) return; seen[k] = 1; out.push(y); }); });
    return out;
  }

  /* ---------- sentences to practise with ---------- */
  function sentences(t) { return String(t || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+["”’)]*/g) || []; }
  /* New sentences first: the ones written for practice (app/vocab-bank.js), the second example, then the unit's own reading
     and listening. The introduction's example comes last: the student has just seen it. */
  function contexts(w, unit, bank) {
    var out = [], add = function (s, k) { var g = gap(w.w, s); if (g) out.push({ q: g.q, full: String(s).trim(), hit: g.hit, exact: g.exact, src: k }); };
    ((bank && bank.g) || []).forEach(function (s) { add(s, 'bank'); });
    if (w.ce) add(w.ce, 'second');
    if (unit && unit.lessons && !w.pic) {
      var tx = []; unit.lessons.forEach(function (l) { if (l.type === 'reading' && l.text) tx = tx.concat(sentences(l.text)); });
      tx.forEach(function (s) { s = s.trim(); var n = s.split(' ').length; if (n >= 5 && n <= 22 && !/["“”]/.test(s) && !/^(She|He|They|It|This|That|These|Those|But|And|So|Then)\b/.test(s)) add(s, 'unit'); });
    }
    if (w.e) add(w.e, 'example');
    return out;
  }
  function dialogues(w, unit, bank) {
    var out = [], add = function (A, B, k) {
      var g = gap(w.w, B[1]); if (g && !has(A[1], w.w)) out.push({ lines: [A, [B[0], g.q]], full: [A, B], hit: g.hit, exact: g.exact, src: k });
      else { g = gap(w.w, A[1]); if (g && !has(B[1], w.w)) out.push({ lines: [[A[0], g.q], B], full: [A, B], hit: g.hit, exact: g.exact, src: k }); }
    };
    ((bank && bank.d) || []).forEach(function (x) { add(x[0], x[1], 'bank'); });
    if (unit && unit.lessons) unit.lessons.forEach(function (l) { var s = l.script || []; for (var i = 1; i < s.length; i++) if (s[i].t.length < 130 && s[i - 1].t.length < 130 && s[i].s !== s[i - 1].s) add([s[i - 1].s, s[i - 1].t], [s[i].s, s[i].t], 'unit'); });
    return out;
  }

  /* ---------- tasks ----------
     gap      choose the word for a sentence          dialogue  the same in a two-line conversation
     scene    a situation: which word fits?           pic       a picture: which word?
     pics     a sentence or meaning: which picture?   hearpic   listen: which picture?
     hear     listen (no text): which meaning?        mean      a meaning: which word?
     build    put letters or words in order           type      type the word from its meaning */
  var LEVEL = function (lv) { lv = String(lv || ''); return /Start|Mover|Flyer|Ages/i.test(lv) ? 'kid' : /^(PA1|A0|A1|A2)/.test(lv) ? 'low' : /^B/.test(lv) ? 'mid' : /^C/.test(lv) ? 'high' : 'mid'; };
  var FIRST = { kid: ['pic', 'hearpic', 'pics', 'gap', 'build'], low: ['gap', 'pic', 'scene', 'hear', 'dialogue', 'mean'], mid: ['gap', 'dialogue', 'scene', 'hear', 'mean'], high: ['gap', 'dialogue', 'scene', 'hear', 'mean'] };
  var LAST = { kid: ['build', 'pics', 'hearpic', 'pic', 'gap'], low: ['build', 'dialogue', 'hear', 'scene', 'gap', 'pic', 'mean'], mid: ['type', 'dialogue', 'scene', 'hear', 'gap', 'mean'], high: ['type', 'gap', 'scene', 'dialogue', 'hear', 'mean'] };
  var LABEL = { gap: 'COMPLETE THE SENTENCE', dialogue: 'COMPLETE THE CONVERSATION', scene: 'WHICH WORD FITS?', pic: 'LOOK AND CHOOSE', pics: 'CHOOSE THE PICTURE', hearpic: 'LISTEN AND CHOOSE', hear: 'LISTEN AND CHOOSE', mean: 'FIND THE WORD', build: 'BUILD THE WORD', type: 'WRITE THE WORD' };
  function pickOne(list, rnd) { return list[Math.floor((rnd || Math.random)() * list.length)]; }
  /* ctx: { words, pool, unit, level, bank(w), lang, rnd, n } */
  function make(w, form, ctx) {
    var bank = (ctx.bank && ctx.bank(w)) || {}, rnd = ctx.rnd, lv = LEVEL(ctx.level), n = ctx.n || (lv === 'kid' ? 2 : 3), picOf = function (y) { var b = ctx.bank && ctx.bank(y); return (b && b.pic) || y.pic || ''; }, pc = picOf(w), T = { form: form, label: LABEL[form], w: w, clue: '' }, bs, c, o, text = '';
    var known = function (y) { var t = typeof y === 'string' ? y : y[0]; return (ctx.words || []).filter(function (z) { return z.w === t; })[0] || { w: t, d: typeof y === 'string' ? '' : y[1] }; };
    var words = function (o2) { var d = T.own && bank.x ? shuffle(bank.x.map(known), rnd).slice(0, n) : distract(w, ctx.words, ctx.pool, n, Object.assign({ rnd: rnd, text: text }, o2)); if (d.length < Math.min(2, n)) return false; o = shuffle([w].concat(d), rnd); T.words = o; T.a = o.indexOf(w); return true; };
    var asWords = function () { T.kind = 'mc'; T.o = o.map(function (y) { return y.w; }); };
    var best = function (list) { if (!list.length) return null; var fresh = list.filter(function (x) { return x.src !== 'example'; }), a = fresh.length ? fresh : list, b = a.filter(function (x) { return x.src === 'bank'; }); a = b.length ? b : a; var ex = a.filter(function (x) { return x.exact; }); return pickOne(ex.length ? ex : a, rnd); };
    if (ctx.lang && !/^(mean|hear)$/.test(form) && !(form === 'type' && ctx.free)) return null;
    if (ctx.mute && /^hear/.test(form)) return null;   // "I can't listen now"   // IF Lingo: the word is Russian, Chinese, Arabic…
    if (form === 'gap' || form === 'dialogue') {
      c = best(form === 'gap' ? contexts(w, ctx.unit, bank) : dialogues(w, ctx.unit, bank)); if (!c) return null; T.own = c.src === 'bank';
      text = form === 'gap' ? c.q : c.lines.map(function (x) { return x[1]; }).join(' ');
      if (!words()) return null; asWords();
      if (form === 'gap') T.q = c.q; else { T.q = 'What is missing?'; T.lines = c.lines; }
      T.src = c.src; T.full = c.full; if (!c.exact) T.note = 'The form can change in the sentence.';
      if (c.src !== 'bank') T.clue = mask(w.d, w.w);   // two words of one topic can both fit a sentence: the meaning decides
    } else if (form === 'scene') {
      bs = bank.s; if (!bs || !bs.length) return null; text = T.q = pickOne(bs, rnd); T.own = true; if (!words()) return null; asWords(); T.src = 'bank';
    } else if (form === 'pic') {
      T.own = !!bank.pic; if (!pc || !words()) return null; asWords(); T.q = lv === 'kid' ? 'What is in the picture?' : 'Which word matches the picture?'; T.pic = pc; T.alt = mask(w.d, w.w);
    } else if (form === 'pics' || form === 'hearpic') {
      if (!pc || !words({ pic: picOf })) return null; T.kind = 'pics'; T.o = o.map(picOf); T.alts = o.map(function (y) { return mask(y.d, y.w); });
      if (form === 'hearpic') { T.q = 'Listen. Which picture is it?'; T.audio = clean(w.w); } else { T.q = 'Which picture is it?'; T.clue = mask(w.d, w.w); }
    } else if (form === 'hear') {
      if (!words({ def: true })) return null; T.kind = 'mc'; T.o = o.map(function (y) { return mask(y.d, y.w); }); T.q = 'Listen. What does the word mean?'; T.audio = ctx.lang ? w.w : clean(w.w);
      if (T.o.some(function (x, i) { return T.o.indexOf(x) !== i; })) return null;
    } else if (form === 'mean') {
      if (!w.d) return null; text = w.d; if (!words()) return null; asWords(); T.q = mask(w.d, w.w);
    } else if (form === 'build') {
      var t = clean(w.w).replace(/^(to|a|an|the) /i, ''), ps = t.split(' '), ch = t.replace(/ /g, '').length;
      if (!LATIN.test(t) || /[.,!?…:&+\d]/.test(t) || ch < 3) return null;
      T.kind = 'build'; T.clue = mask(w.d, w.w); T.pic = lv === 'kid' ? pc : ''; T.alt = T.clue; if (T.pic) T.clue = '';
      if (ch <= (lv === 'kid' ? 8 : 11)) { T.mode = 'letters'; T.q = 'Put the letters in order.'; T.sizes = ps.map(function (x) { return x.length; }); T.tiles = ps.join('').split(''); T.answer = T.tiles.slice(); }
      else if (ps.length > 1) {
        T.mode = 'words'; T.q = 'Build the phrase. Two words are extra.'; T.answer = ps.slice(); var extra = [];
        distract(w, ctx.words, ctx.pool, 6, { rnd: rnd }).forEach(function (y) { clean(y.w).replace(/^(to|a|an|the) /i, '').split(' ').forEach(function (z) { if (extra.length < 2 && LATIN.test(z) && ps.map(low).indexOf(low(z)) < 0 && extra.map(low).indexOf(low(z)) < 0) extra.push(z); }); });
        if (extra.length < 2) return null; T.tiles = ps.concat(extra);
      } else return null;
      var tries = 0, mixed; do { mixed = shuffle(T.tiles, rnd); } while (++tries < 20 && low(mixed.join('')).indexOf(low(T.answer.join(''))) >= 0);
      if (low(mixed.join('')).indexOf(low(T.answer.join(''))) >= 0) return null; T.tiles = mixed;
    } else if (form === 'type') {
      var ty = clean(w.w).replace(/^(to|a|an|the) /i, ''); if (!ctx.free && (!LATIN.test(ty) || ty.length < 3)) return null;
      T.kind = 'type'; T.q = 'Write the word or phrase.'; T.clue = mask(w.d, w.w); T.first = ty.split(' ').map(function (x) { return x[0] + x.slice(1).replace(/[^'\-]/g, ' _'); }).join('   '); T.accept = accepts(w.w);
      c = contexts(w, ctx.unit, bank).filter(function (x) { return x.src !== 'example'; })[0]; if (c && c.exact) { T.ctx = c.q; }
    } else return null;
    if (leaks(T)) return null;
    return T;
  }
  function accepts(w) { var out = []; String(w).split(/\s*\/\s*/).forEach(function (x) { [x.replace(/\((.*?)\)/g, ' '), x.replace(/[()]/g, ' ')].forEach(function (y) { y = norm(y); if (!y) return; [y, y.replace(/^(to|a|an|the) /, '')].forEach(function (z) { if (z && out.indexOf(z) < 0) out.push(z); }); }); }); return out; }
  function typed(T, v) { var a = norm(v), b = a.replace(/^(to|a|an|the) /, ''); if (T.accept.indexOf(a) >= 0 || T.accept.indexOf(b) >= 0 || T.accept.some(function (x) { return x.replace(/ /g, '') === a.replace(/ /g, ''); })) return 'ok'; return T.accept.some(function (x) { return x.length >= 5 && near(x, b); }) ? 'near' : 'no'; }
  function near(a, b) { if (Math.abs(a.length - b.length) > 1) return false; for (var i = 0; i < Math.min(a.length, b.length) && a[i] === b[i]; i++); return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)); }
  /* everything a student can see or read with a screen reader before answering; the choices themselves are listed apart */
  function visible(T) { return [T.label, T.q, T.clue, T.note, T.alt, T.ctx].concat((T.lines || []).map(function (x) { return x[0] + ' ' + x[1]; })).filter(Boolean).join(' · '); }
  function leaks(T) {
    var v = low(visible(T)).replace(low(LABEL[T.form]), ''), plain = low([T.clue, T.alt, T.ctx, /^(gap|scene|mean)$/.test(T.form) ? T.q : ''].concat((T.lines || []).map(function (x) { return x[1]; })).filter(Boolean).join(' · '));
    if (plain && has(plain, T.w.w)) return 'word';
    if (T.w.ru && v.indexOf(low(T.w.ru)) >= 0) return 'russian';
    if (T.form === 'hear' && T.o.some(function (d, i) { return has(d, T.words[i].w); })) return 'option';
    if (T.kind === 'pics' && T.alts.some(function (d, i) { return has(d, T.words[i].w); })) return 'alt';
    if (T.kind === 'mc' && T.form !== 'hear' && T.w.d && T.o.some(function (x, i) { return i !== T.a && low(x) === low(T.o[T.a]); })) return 'twice';
    return '';
  }
  function eligible(w, ctx, stage) { var lv = LEVEL(ctx.level); return (stage === 2 ? LAST : FIRST)[lv].filter(function (f) { return !!make(w, f, ctx); }); }
  /* used: how often each kind of task has come in this run. avoid: the kind this word had last time. */
  function task(w, ctx, stage, used, avoid, at) {
    var list = eligible(w, ctx, stage), other = list.filter(function (f) { return f !== avoid && !(avoid === 'pic' && f === 'pics' && list.length > 2); });
    if (!other.length) other = (stage === 2 ? FIRST : LAST)[LEVEL(ctx.level)].filter(function (f) { return f !== avoid && !!make(w, f, ctx); });
    if (other.length) list = other;
    if (other.length > 1) list = list.filter(function (f) { return f !== 'mean'; });   // meaning -> word is the plain fallback
    if (!list.length) return make(w, 'mean', ctx) || plain(w, ctx);
    var spin = (hash(clean(w.w)) + (at || 0)) % list.length; used = used || {};
    var f = list.map(function (x, i) { return { f: x, k: (used[x] || 0) * 100 + ((i - spin + list.length) % list.length) }; }).sort(function (a, b) { return a.k - b.k; })[0].f;
    return make(w, f, ctx) || make(w, 'mean', ctx) || plain(w, ctx);
  }
  function plain(w, ctx) {   // last resort: a tiny set or a word nothing else fits. Still never shows the answer.
    var d = (ctx.words || []).concat(ctx.pool || []).filter(function (y) { return y !== w && y.w && norm(y.w) !== norm(w.w); }), o = shuffle([w].concat(shuffle(d, ctx.rnd).slice(0, 2)), ctx.rnd);
    return { form: 'mean', kind: 'mc', label: LABEL.mean, w: w, q: mask(w.d || w.e || '', w.w), clue: '', words: o, o: o.map(function (y) { return y.w; }), a: o.indexOf(w) };
  }

  /* ---------- a lesson run: introductions, spaced questions, resume. Plain data only, so it can be saved as JSON ----------
     q: [{k:'new',w}, {k:'ask',w,r}]   r: 1 first recall, 2 mixed recall at the end, 'k' quick check of a word marked as known, 'x' another try */
  var Run = {
    sig: function (words) { return hash(words.map(function (w) { return w.w + '|' + w.d; }).join('\n')).toString(36); },
    start: function (words, o) {
      o = o || {}; var ids = words.map(function (_, i) { return i; }); if (o.mix) ids = shuffle(ids, o.rnd);
      var R = { v: 1, sig: Run.sig(words), at: Date.now(), t0: Date.now(), n: ids.length, size: o.size || 4, g: 0, left: ids, wait: [], done1: [], known: [], later: [], q: [], i: 0, right: 0, total: 0, used: {}, last: {}, miss: {}, end: 0 };
      Run.fill(R, o.rnd); return R;
    },
    ok: function (R, words) { return !!(R && R.v === 1 && R.sig === Run.sig(words) && Array.isArray(R.q) && R.i >= 0 && R.i < R.q.length && !R.over && Date.now() - R.at < 30 * 864e5); },
    now: function (R) { return R.q[R.i] || null; },
    recent: function (R) { return R.q.slice(Math.max(0, R.q.length - 2)).map(function (x) { return x.w; }); },
    // an order for the questions in which a word never comes back until two others have been seen (one other, in a very small set)
    space: function (items, recent, rnd) {
      var best = items, bs = 1e9; rnd = rnd || Math.random;
      for (var k = 0; k < 24 && bs > 0; k++) {
        var left = shuffle(items, rnd), seen = recent.slice(), out = [], bad = 0;
        while (left.length) {
          var near = seen.slice(-2), count = function (w) { return left.filter(function (x) { return x.w === w; }).length; };
          var free = left.filter(function (x) { return near.indexOf(x.w) < 0; });
          if (!free.length) { free = left.filter(function (x) { return near[near.length - 1] !== x.w; }); bad += free.length ? 1 : 10; if (!free.length) free = left; }
          var most = Math.max.apply(null, free.map(function (x) { return count(x.w); })), pick = (most > 1 ? free.filter(function (x) { return count(x.w) === most; }) : free)[0];
          left.splice(left.indexOf(pick), 1); out.push(pick); seen.push(pick.w);
        }
        if (bad < bs) { bs = bad; best = out; }
      }
      // a first recall comes before the second one of the same word
      best.forEach(function (x, i) { if (x.r !== 2) return; for (var j = i + 1; j < best.length; j++) if (best[j].w === x.w && best[j].r === 1) { best[i] = best[j]; best[j] = x; return; } });
      return best;
    },
    fill: function (R, rnd) {   // called when the queue has run out: what comes next?
      if (R.i < R.q.length || R.end) return;
      if (R.left.length && (R.g < R.size || R.wait.length < 3)) { R.g++; R.q.push({ k: 'new', w: R.left.shift() }); return; }
      var ask = function (r) { return function (w) { return { k: 'ask', w: w, r: r }; }; }, list = R.wait.map(ask(1)).concat(R.later);
      if (R.wait.length < 3) {   // the end: words marked as known (one check each), the words still waiting, then everything once more, mixed
        R.end = 1; list = list.concat(R.known.map(ask('k')), R.done1.map(ask(2)), R.wait.map(ask(2)));
      }
      R.done1 = R.done1.concat(R.wait); R.wait = []; R.later = []; R.g = 0;
      R.q = R.q.concat(Run.space(list, Run.recent(R), rnd));
    },
    learn: function (R, rnd) { var it = Run.now(R); R.wait.push(it.w); R.undo = null; R.i++; Run.fill(R, rnd); },
    know: function (R, rnd) {
      var it = Run.now(R); R.undo = { w: it.w, i: R.i, q: R.q.length, left: R.left.slice(), wait: R.wait.slice(), later: R.later.slice(), done1: R.done1.slice(), known: R.known.slice(), g: R.g };
      R.known.push(it.w); R.i++; Run.fill(R, rnd);
    },
    canUndo: function (R) { return !!(R.undo && R.i === R.undo.i + 1); },
    undo: function (R) {   // back to the card, as if it had not been marked
      if (!Run.canUndo(R)) return; var U = R.undo; R.q.length = U.q; R.i = U.i; R.end = 0; R.undo = null;
      ['left', 'wait', 'later', 'done1', 'known', 'g'].forEach(function (k) { R[k] = U[k]; });
    },
    // form: the kind of task it was. Returns true when this answer counts (first try)
    answer: function (R, ok, form, rnd) {
      var it = Run.now(R), counts = it.r !== 'x'; if (it.a) return false; it.a = ok ? 1 : 2; R.used[form] = (R.used[form] || 0) + 1; R.last[it.w] = form;
      if (counts) { R.total++; if (ok) R.right++; else R.miss[it.w] = 1; }
      if (!ok) { if (it.r === 'k') { R.known = R.known.filter(function (x) { return x !== it.w; }); }
        if (it.r !== 'x' || !it.t) Run.again(R, { k: 'ask', w: it.w, r: 'x', t: it.r === 'x' ? 1 : 0 }, rnd); }
      return counts;
    },
    // how many times a word would come back too soon
    tight: function (list, recent) { var seen = recent.slice(), n = 0; list.forEach(function (x) { if (seen.slice(-2).indexOf(x.w) >= 0) n++; seen.push(x.w); }); return n; },
    // a missed word comes back after at least two other questions; at the very end other words are asked once more to make that space
    again: function (R, x, rnd) {
      var tail = R.q.slice(R.i + 1), recent = R.q.slice(Math.max(0, R.i - 1), R.i + 1).map(function (y) { return y.w; });
      if (!R.end) { if (tail.length < 2) { R.later.push(x); return; } }
      else if (tail.some(function (y) { return y.w === x.w; })) return;   // it is still to come anyway
      var put = Run.space(tail.concat(x), recent, rnd);
      if (!R.end && Run.tight(put, recent)) { R.later.push(x); return; }
      var used = tail.map(function (y) { return y.w; }).concat(x.w), rest = R.done1.concat(R.known).filter(function (w) { return used.indexOf(w) < 0 && recent.indexOf(w) < 0; });
      rest.sort(function (a, b) { return (R.miss[b] || 0) - (R.miss[a] || 0); });
      while (Run.tight(put, recent) && rest.length) { tail.push({ k: 'ask', w: rest.shift(), r: 'x', t: 1 }); put = Run.space(tail.concat(x), recent, rnd); }
      R.q.length = R.i + 1; R.q = R.q.concat(put);
    },
    next: function (R, rnd) { R.i++; Run.fill(R, rnd); if (R.i >= R.q.length) R.over = 1; },
    pct: function (R) { var all = R.n + (R.n - R.known.length) * 2 + R.known.length, extra = R.q.filter(function (x) { return x.r === 'x'; }).length; return Math.max(0, Math.min(99, Math.round(R.i / (all + extra) * 100))); }
  };

  /* ---------- what a student has shown, apart from what a student has said ----------
     vself[w] = when they said "I know it"; vp[w] = { r: right first tries, n: tries, f: last kind, at }. Two right = mastered.
     vk[w] stays as it always was ("known"), so older progress keeps its meaning. */
  var Know = {
    say: function (S, w) { S.vself = S.vself || {}; S.vk = S.vk || {}; S.vself[w] = Date.now(); S.vk[w] = 1; },
    unsay: function (S, w) { if (S.vself) delete S.vself[w]; if (!Know.mastered(S, w) && S.vk) delete S.vk[w]; },
    forget: function (S, w) { if (S.vself) delete S.vself[w]; if (S.vk) delete S.vk[w]; if (S.vp) delete S.vp[w]; },
    seen: function (S, w, ok, form) { S.vp = S.vp || {}; S.vk = S.vk || {}; var p = S.vp[w] || { r: 0, n: 0 }; p.n++; p.r = ok ? Math.min(9, p.r + 1) : Math.max(0, p.r - 1); p.f = form; p.at = Date.now(); S.vp[w] = p; if (p.r >= 2) S.vk[w] = 1; if (!ok && S.vself && S.vself[w]) { delete S.vself[w]; if (p.r < 2) delete S.vk[w]; } },
    mastered: function (S, w) { return !!(S.vp && S.vp[w] && S.vp[w].r >= 2); },
    self: function (S, w) { return !!(S.vself && S.vself[w]) && !Know.mastered(S, w); },
    tries: function (S, w) { return (S.vp && S.vp[w] && S.vp[w].n) || 0; }
  };
  root.IFVocab = { clean: clean, mask: mask, has: has, gap: gap, pos: pos, alike: alike, distract: distract, contexts: contexts, dialogues: dialogues, make: make, task: task, accepts: accepts, eligible: eligible, leaks: leaks, visible: visible, typed: typed, level: LEVEL, shuffle: shuffle, hash: hash, Run: Run, Know: Know };
})(typeof window !== 'undefined' ? window : globalThis);
