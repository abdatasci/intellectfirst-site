/* IF Academy IELTS Centre: IELTS Vocabulary 1000+ and Practice by IELTS topic (director, 18 Dec 2026).
   #/vocab                 overview: progress, topics, review
   #/vocab/<topic>         one topic: word list and four ways to learn
   #/vocab/<topic>/<mode>  cards | quiz | gaps | spell  (<topic> may be "review": words due today, or "all")
   #/topics, #/topics/<id> practise one IELTS topic: its words, Speaking Parts 1–3 and Writing Task 2 questions
   Words: data/vocab.json (built by tools/ielts-vocab/build.py, IF Academy's own examples). Progress per word
   [box 0–5, due day] is kept on this device and, when signed in, on the server (/api/ielts/vocab). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var view = $('#view');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function go(h) { location.hash = h; }
  function nav() { if (window.IFNAV) window.IFNAV(); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var V = null, SP = null, WR = null, RD = null;
  async function loadV() { if (!V) V = await (await fetch('data/vocab.json?v=20261218a')).json(); return V; }
  async function loadSW() {
    if (!SP) { try { SP = await (await fetch('data/speaking.json')).json(); } catch (e) { SP = { topics: [] }; } }
    if (!WR) { try { WR = await (await fetch('data/writing.json?v=20261222')).json(); } catch (e) { WR = { task1: [], task2: [] }; } }
  }
  async function loadRD() { if (!RD) { try { RD = await (await fetch('data/vocab-reading.json?v=20261222a')).json(); } catch (e) { RD = { topics: {}, passages: {} }; } } return RD; }
  // the topic's words marked in a reading text (longest first, so phrases win over single words)
  function markWords(text, words) {
    var list = words.map(function (w) { return w.w.split('/')[0].replace(/\(.*?\)/g, '').trim(); }).filter(function (w) { return w.length > 2; }).sort(function (a, b) { return b.length - a.length; });
    var out = esc(text);
    if (!list.length) return out;
    var re = new RegExp('\\b(' + list.map(function (w) { return esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'); }).join('|') + ')(s|es|d|ed|ing)?\\b', 'gi');
    return out.replace(re, '<mark class="vmk">$&</mark>');
  }
  function topic(id) { return V.topics.filter(function (t) { return t.id === id; })[0]; }
  function allWords() { var seen = {}, out = []; V.topics.forEach(function (t) { t.words.forEach(function (w) { var k = key(w); if (!seen[k]) { seen[k] = 1; out.push(Object.assign({ t: t.id }, w)); } }); }); return out; }
  function key(w) { return w.w.toLowerCase(); }

  /* ---------- progress: Leitner boxes. 0 = seen / learning, 3+ = learned ---------- */
  var LS = 'ielts.vocab.v1', P = lsGet(LS) || {}, dirty = {}, saveT = null, synced = false;
  var GAP = [0, 1, 3, 7, 16, 35];
  function today() { return Math.floor(Date.now() / 864e5); }
  function st(w) { return P[key(w)] || null; }
  function learned(w) { var s = st(w); return !!s && s[0] >= 3; }
  function learning(w) { var s = st(w); return !!s && s[0] < 3; }
  function due(w) { var s = st(w); return !!s && s[1] <= today(); }
  function mark(w, right) {
    var k = key(w), s = P[k] || [0, 0], box = right ? Math.min(5, s[0] + 1) : 1;
    P[k] = [box, today() + (right ? GAP[box] : 0)]; dirty[k] = P[k]; lsSet(LS, P); queueSave();
  }
  // "I know it" is what a student says, not what a student has shown: the word comes back for review, but only a quiz,
  // a gap-fill or a spelling answer can make it "learned" (box 3 and up). A saved box is never lowered.
  function markSaid(w) {
    var k = key(w), s = P[k] || [0, 0], box = Math.max(s[0], Math.min(2, s[0] + 1));
    P[k] = [box, Math.max(s[1], today() + GAP[box])]; dirty[k] = P[k]; lsSet(LS, P); queueSave();
  }
  function signedIn() { return !!(window.IFC && IFC.me && IFC.me()); }
  function queueSave() {
    if (!signedIn()) return;
    clearTimeout(saveT); saveT = setTimeout(function () {
      var send = dirty; dirty = {}; if (!Object.keys(send).length) return;
      IFC.api('vocab', { method: 'POST', body: { v: send, replace: true } }).catch(function () { Object.assign(dirty, send); });
    }, 1500);
  }
  async function sync() {
    if (synced || !signedIn()) return; synced = true;
    try {
      var srv = (await IFC.api('vocab')).v || {}, up = {};
      Object.keys(srv).forEach(function (k) { if (!P[k] || srv[k][0] > P[k][0]) P[k] = srv[k]; });
      Object.keys(P).forEach(function (k) { if (!srv[k] || P[k][0] > srv[k][0]) up[k] = P[k]; });
      lsSet(LS, P);
      if (Object.keys(up).length) IFC.api('vocab', { method: 'POST', body: { v: up } }).catch(function () {});
    } catch (e) { synced = false; }
  }
  window.addEventListener('pagehide', function () {
    if (!Object.keys(dirty).length || !signedIn()) return;
    try { fetch('/api/ielts/vocab', { method: 'POST', credentials: 'same-origin', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v: dirty, replace: true }) }); } catch (e) {}
  });

  function counts(words) {
    var c = { total: words.length, learned: 0, learning: 0, due: 0 };
    words.forEach(function (w) { if (learned(w)) c.learned++; else if (learning(w)) c.learning++; if (due(w)) c.due++; });
    return c;
  }
  function bar(c) { var a = c.total ? Math.round(100 * c.learned / c.total) : 0, b = c.total ? Math.round(100 * c.learning / c.total) : 0; return '<div class="vbar" title="' + c.learned + ' learned · ' + c.learning + ' learning"><i style="width:' + a + '%"></i><u style="width:' + b + '%"></u></div>'; }
  function ruOn() { return lsGet('ielts.vocab.ru') !== false; }
  function say(text) {
    try { var u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 0.9; var v = speechSynthesis.getVoices().filter(function (x) { return /en-GB/i.test(x.lang); })[0]; if (v) u.voice = v; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {}
  }
  var CSS = '<style>.vbar{height:9px;border-radius:9px;background:#edf0f5;overflow:hidden;display:flex}.vbar i{background:#2f8f5b}.vbar u{background:var(--gold-soft,#e9dcc0)}' +
    '.vtop{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:16px 0}.vtop .stat b{font-size:28px}' +
    '.vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}.vt{display:flex;flex-direction:column;gap:8px;text-decoration:none;color:inherit}.vt .ico{font-size:28px}.vt h3{margin:0;font-size:19px}.vt p{margin:0;color:var(--muted,#5b6678);font-size:14px}.vt .k{font-size:13px;color:var(--muted,#5b6678)}' +
    '.vmodes{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:14px 0 22px}.vmodes a{display:flex;flex-direction:column;gap:4px;padding:16px;border:1px solid var(--line);border-radius:16px;background:#fff;text-decoration:none;color:var(--navy)}.vmodes a b{font-size:17px}.vmodes a span{font-size:13px;color:var(--muted,#5b6678)}.vmodes a:hover{border-color:var(--gold)}' +
    '.vlist{display:grid;gap:8px}.vrow{display:grid;grid-template-columns:14px minmax(140px,1.1fr) 2fr;gap:12px;align-items:start;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:#fff}.vrow .dot{width:10px;height:10px;border-radius:50%;background:#d5dbe5;margin-top:7px}.vrow .dot.l{background:#2f8f5b}.vrow .dot.p{background:var(--gold)}.vrow b{color:var(--navy)}.vrow .pos{font-size:12px;color:var(--muted,#5b6678);font-style:italic}.vrow .ex{font-size:14px;color:#3a4558;margin-top:3px}.vrow .ru{font-size:13px;color:var(--gold);margin-top:2px}.vrow button{border:0;background:none;cursor:pointer;font-size:15px;padding:0 4px}' +
    '@media(max-width:620px){.vrow{grid-template-columns:12px 1fr}.vrow>div:last-child{grid-column:2}}' +
    '.vplay{max-width:720px;margin:10px auto 40px}.vcard{min-height:280px;border-radius:24px;background:linear-gradient(160deg,var(--navy),var(--navy-2));color:#fff;padding:30px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:10px;cursor:pointer;box-shadow:0 18px 40px rgba(11,31,58,.18)}.vcard .w{font-family:var(--serif);font-size:clamp(30px,6vw,46px);line-height:1.1}.vcard .pos{color:var(--gold-soft);font-style:italic}.vcard .m{font-size:19px;max-width:560px}.vcard .ex{font-size:16px;color:#dfe6f2;max-width:560px}.vcard .ru{color:var(--gold-soft);font-size:16px}.vcard .hint{font-size:13px;color:#aab6c9}' +
    '.vq{font-size:20px;color:var(--navy);background:#fff;border:1px solid var(--line);border-radius:18px;padding:22px;margin-bottom:14px;line-height:1.45}.vq small{display:block;font-size:13px;color:var(--muted,#5b6678);margin-bottom:6px;letter-spacing:.06em;text-transform:uppercase}' +
    '.vopts{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:560px){.vopts{grid-template-columns:1fr}}.vopts button{padding:15px;border-radius:14px;border:1px solid var(--line);background:#fff;font-size:17px;color:var(--navy);cursor:pointer;text-align:left}.vopts button:hover{border-color:var(--gold)}.vopts button.ok{background:#e6f4ec;border-color:#2f8f5b}.vopts button.no{background:#fbe9e7;border-color:#c0392b}' +
    '.vprog{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;color:var(--muted,#5b6678);font-size:14px}.vfb{margin-top:12px;padding:12px 14px;border-radius:12px;font-size:15px}.vfb.ok{background:#e6f4ec}.vfb.no{background:#fbe9e7}' +
    '.vspell{display:flex;gap:10px}.vspell input{flex:1;font-size:20px;padding:12px 14px;border-radius:12px;border:1px solid var(--line)}' +
    '.vchips{display:flex;flex-wrap:wrap;gap:8px}.vchips span{padding:6px 12px;border-radius:999px;background:#fff;border:1px solid var(--line);font-size:14px;color:var(--navy)}' +
    '.vqs{margin:6px 0 0;padding-left:20px;line-height:1.6}.vrtext p{line-height:1.7;margin:0 0 10px}mark.vmk{background:#f3e7c9;color:inherit;border-radius:4px;padding:0 2px;font-weight:600}.vrq{padding-left:22px;margin:12px 0 0}.vrq li{margin:0 0 10px;line-height:1.5}.vrq li>span:first-child{display:block;margin-bottom:5px}.vrc{display:inline-flex;gap:6px;flex-wrap:wrap}.vrc button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:5px 12px;font:inherit;font-size:14px;cursor:pointer}.vrc button.on{background:var(--navy,#14213d);color:#fff;border-color:transparent}.vrc button.ok{background:#2f8f5b;color:#fff;border-color:transparent}.vrc button.no{background:#c0392b;color:#fff;border-color:transparent}.vbox{background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px;margin-bottom:14px}.vbox h3{margin:0 0 6px}' +
    '.vtools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0 14px}.vtools input{padding:9px 12px;border-radius:999px;border:1px solid var(--line);min-width:200px}</style>';

  /* ---------- overview ---------- */
  async function vHome() {
    nav(); view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span> Loading…</p>';
    await loadV(); await sync();
    var all = allWords(), c = counts(all);
    view.innerHTML = CSS + '<section class="hero"><div class="eyebrow">IELTS Vocabulary 1000+</div><h1>Learn ' + all.length.toLocaleString('en') + ' IELTS words</h1>' +
      '<p class="lead">' + V.topics.length + ' IELTS topics, each word with its meaning, an example sentence and Russian. Learn with flashcards, a quiz, gap-fill and spelling. Words you know come back less often; words you miss come back sooner.</p>' +
      '<div class="vtop"><div class="stat"><span>Learned</span><b>' + c.learned + '</b></div><div class="stat"><span>Learning</span><b>' + c.learning + '</b></div><div class="stat"><span>Due today</span><b>' + c.due + '</b></div><div class="stat"><span>Not started</span><b>' + (c.total - c.learned - c.learning) + '</b></div></div>' +
      bar(c) +
      '<div class="row" style="gap:8px;margin-top:16px;flex-wrap:wrap">' + (c.due ? '<a class="btn" href="#/vocab/review/cards">Review ' + c.due + ' due word' + (c.due > 1 ? 's' : '') + '</a>' : '') +
      '<a class="btn ' + (c.due ? 'ghost' : '') + '" href="#/vocab/all/quiz">Mixed quiz</a><a class="btn ghost" href="#/topics">Practise by IELTS topic →</a></div>' +
      (signedIn() ? '' : '<p class="hint" style="margin-top:10px">Your progress is kept on this device. <a href="#/login">Sign in</a> to keep it on every device.</p>') + '</section>' +
      '<section class="section"><div class="sec-head"><div><h2>Topics</h2><p>About 50 words each. Start with the topics of your next lessons, or the ones you find hardest in Writing and Speaking.</p></div></div><div class="vgrid">' +
      V.topics.map(function (t) { var tc = counts(t.words); return '<a class="card vt" href="#/vocab/' + t.id + '"><span class="ico">' + t.icon + '</span><h3>' + esc(t.name) + '</h3><p>' + esc(t.blurb) + '</p>' + bar(tc) + '<span class="k">' + tc.learned + ' / ' + tc.total + ' learned' + (tc.due ? ' · ' + tc.due + ' due' : '') + '</span></a>'; }).join('') + '</div></section>';
  }

  /* ---------- one topic ---------- */
  async function vTopic(id) {
    nav(); await loadV(); await sync();
    var t = topic(id); if (!t) return go('#/vocab');
    var c = counts(t.words), ru = ruOn();
    view.innerHTML = CSS + '<p style="margin-top:18px"><a href="#/vocab">← All topics</a></p><section class="hero" style="padding-top:6px"><div class="eyebrow">IELTS Vocabulary · ' + c.total + ' words</div><h1>' + t.icon + ' ' + esc(t.name) + '</h1><p class="lead">' + esc(t.blurb) + '.</p>' + bar(c) +
      '<p class="hint" style="margin-top:6px">' + c.learned + ' learned · ' + c.learning + ' learning · ' + c.due + ' due today</p></section>' +
      '<div class="vmodes">' +
      '<a href="#/vocab/' + id + '/cards"><b>🃏 Flashcards</b><span>See the word, guess the meaning, then turn the card</span></a>' +
      '<a href="#/vocab/' + id + '/quiz"><b>✅ Meaning quiz</b><span>Read the meaning, choose the word</span></a>' +
      '<a href="#/vocab/' + id + '/gaps"><b>✍️ Gap-fill</b><span>Complete the sentence with the right word</span></a>' +
      '<a href="#/vocab/' + id + '/spell"><b>🔤 Spelling</b><span>Type the word from its meaning</span></a>' +
      '<a href="#/topics/' + id + '"><b>🎤 Use the words</b><span>Reading, Speaking and Writing on ' + esc(t.name) + '</span></a></div>' +
      '<div class="vtools"><input id="vf" type="search" placeholder="Find a word"><label class="hint"><input type="checkbox" id="vru"' + (ru ? ' checked' : '') + '> Show Russian</label></div>' +
      '<div class="vlist" id="vl"></div>';
    var draw = function () {
      var f = ($('#vf').value || '').trim().toLowerCase(), r = ruOn();
      $('#vl').innerHTML = t.words.filter(function (w) { return !f || (w.w + ' ' + w.m + ' ' + w.ru).toLowerCase().indexOf(f) >= 0; }).map(function (w) {
        var d = learned(w) ? 'l' : learning(w) ? 'p' : '';
        return '<div class="vrow"><span class="dot ' + d + '" title="' + (d === 'l' ? 'Learned' : d === 'p' ? 'Learning' : 'Not started') + '"></span><div><b>' + esc(w.w) + '</b> <button data-say="' + esc(w.w) + '" title="Listen">🔊</button><div class="pos">' + esc(w.p) + '</div></div>' +
          '<div>' + esc(w.m) + '<div class="ex">' + esc(w.e) + '</div>' + (r ? '<div class="ru">' + esc(w.ru) + '</div>' : '') + '</div></div>';
      }).join('') || '<div class="empty">No word matches.</div>';
    };
    draw();
    $('#vf').oninput = draw;
    $('#vru').onchange = function () { lsSet('ielts.vocab.ru', this.checked); draw(); };
    $('#vl').onclick = function (e) { var b = e.target.closest('[data-say]'); if (b) say(b.dataset.say); };
  }

  /* ---------- a round of practice ---------- */
  function pick(words, n) {
    // due words first, then learning, then new, then learned (so a round is always useful)
    var dueW = shuffle(words.filter(due)), lrn = shuffle(words.filter(function (w) { return learning(w) && !due(w); })), neu = shuffle(words.filter(function (w) { return !st(w); })), old = shuffle(words.filter(function (w) { return learned(w) && !due(w); }));
    return dueW.concat(lrn, neu, old).slice(0, n);
  }
  async function vPlay(id, mode) {
    nav(); await loadV(); await sync();
    var all = allWords(), t = topic(id), pool = id === 'review' ? all.filter(due) : id === 'all' ? all : t ? t.words : null;
    if (!pool) return go('#/vocab');
    if (!pool.length) { view.innerHTML = CSS + '<div class="vplay"><p><a href="#/vocab">← IELTS Vocabulary</a></p><div class="vbox"><h3>Nothing to review today</h3><p>Every word you have practised is up to date. Learn new words in a topic, or try a mixed quiz.</p><a class="btn" href="#/vocab/all/quiz">Mixed quiz</a></div></div>'; return; }
    var name = id === 'review' ? 'Review' : id === 'all' ? 'All topics' : t.name, back = t ? '#/vocab/' + id : '#/vocab';
    var round = pick(pool, mode === 'cards' ? 15 : 10), i = 0, right = 0, wrong = [], ru = ruOn();
    var others = function (w) { var src = (t ? t.words : all).filter(function (x) { return key(x) !== key(w) && x.p.split(' ')[0] === w.p.split(' ')[0]; }); if (src.length < 3) src = (t ? t.words : all).filter(function (x) { return key(x) !== key(w); }); return shuffle(src).slice(0, 3); };
    var head = function () { return '<p style="margin-top:18px"><a href="' + back + '">← ' + esc(name) + '</a></p><div class="vprog"><span>' + { cards: '🃏 Flashcards', quiz: '✅ Meaning quiz', gaps: '✍️ Gap-fill', spell: '🔤 Spelling' }[mode] + ' · ' + esc(name) + '</span><span>' + (i + 1) + ' / ' + round.length + '</span></div>'; };
    var next = function () { i++; if (i < round.length) show(); else finish(); };
    var show = function () {
      var w = round[i];
      if (mode === 'cards') {
        view.innerHTML = CSS + '<div class="vplay">' + head() + '<div class="vcard" id="vc"><div class="w">' + esc(w.w) + '</div><div class="pos">' + esc(w.p) + '</div><div class="hint">What does it mean? Say it, then tap to turn the card.</div></div>' +
          '<div class="row" style="justify-content:center;gap:10px;margin-top:16px" id="vb"><button class="btn ghost" data-say="' + esc(w.w) + '">🔊 Listen</button><button class="btn ghost" id="vknow">I know it / Next →</button><button class="btn" id="vturn">Turn the card</button></div></div>';
        $('#vknow').onclick = function () { markSaid(w); right++; next(); };
        var turn = function () {
          $('#vc').innerHTML = '<div class="w" style="font-size:30px">' + esc(w.w) + '</div><div class="m">' + esc(w.m) + '</div><div class="ex">“' + esc(w.e) + '”</div>' + (ru ? '<div class="ru">' + esc(w.ru) + '</div>' : '');
          $('#vb').innerHTML = '<button class="btn ghost" id="vno">Still learning</button><button class="btn" id="vyes">I knew it ✓</button>';
          $('#vno').onclick = function () { mark(w, false); wrong.push(w); next(); };
          $('#vyes').onclick = function () { markSaid(w); right++; next(); };
        };
        $('#vc').onclick = function () { if ($('#vturn')) turn(); };
        $('#vturn').onclick = turn;
        $('[data-say]').onclick = function () { say(w.w); };
        return;
      }
      if (mode === 'spell') {
        var hint = w.w.replace(/[A-Za-z]/g, function (ch, k) { return k === 0 ? ch : '_'; });
        view.innerHTML = CSS + '<div class="vplay">' + head() + '<div class="vq"><small>Type the word · ' + esc(w.p) + '</small>' + esc(w.m) + '<div style="margin-top:10px;font-size:22px;letter-spacing:3px;font-family:monospace">' + esc(hint) + '</div></div>' +
          '<form class="vspell" id="vsf" autocomplete="off"><input id="vin" autocapitalize="off" spellcheck="false" placeholder="Type here"><button class="btn">Check</button></form><div id="vfb"></div></div>';
        var inp = $('#vin'); inp.focus();
        $('#vsf').onsubmit = function (e) {
          e.preventDefault(); if ($('#vgo')) return;
          var norm = function (s) { return s.toLowerCase().replace(/[\s-]+/g, ' ').replace(/[^a-z ]/g, '').trim(); }, ok = norm(inp.value) === norm(w.w);
          mark(w, ok); if (ok) right++; else wrong.push(w);
          $('#vfb').innerHTML = '<div class="vfb ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ Correct: ' : '✗ The answer is ') + '<b>' + esc(w.w) + '</b>. “' + esc(w.e) + '”</div><div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn" id="vgo">Next →</button></div>';
          say(w.w); $('#vgo').onclick = next; $('#vgo').focus();
        };
        return;
      }
      // quiz and gap-fill: four choices
      var opts = shuffle([w].concat(others(w))), q = mode === 'gaps' ? '<small>Complete the sentence</small>' + esc(w.g).replace('_____', '<b style="letter-spacing:2px">_____</b>') : '<small>Which word means… · ' + esc(w.p) + '</small>' + esc(w.m);
      view.innerHTML = CSS + '<div class="vplay">' + head() + '<div class="vq">' + q + '</div><div class="vopts">' + opts.map(function (o, k) { return '<button data-k="' + k + '">' + esc(o.w) + '</button>'; }).join('') + '</div><div id="vfb"></div></div>';
      $$('.vopts button').forEach(function (b) {
        b.onclick = function () {
          if ($('#vgo')) return;
          var o = opts[+b.dataset.k], ok = key(o) === key(w);
          mark(w, ok); if (ok) right++; else wrong.push(w);
          $$('.vopts button').forEach(function (x) { if (key(opts[+x.dataset.k]) === key(w)) x.classList.add('ok'); });
          if (!ok) b.classList.add('no');
          $('#vfb').innerHTML = '<div class="vfb ' + (ok ? 'ok' : 'no') + '"><b>' + esc(w.w) + '</b> (' + esc(w.p) + '): ' + esc(w.m) + (mode === 'gaps' ? '' : '<br>“' + esc(w.e) + '”') + (ru ? ' <span style="color:var(--gold)">· ' + esc(w.ru) + '</span>' : '') + '</div><div class="row" style="margin-top:12px;justify-content:flex-end"><button class="btn" id="vgo">Next →</button></div>';
          $('#vgo').onclick = next;
        };
      });
    };
    var finish = function () {
      var n = round.length;
      view.innerHTML = CSS + '<div class="vplay"><p style="margin-top:18px"><a href="' + back + '">← ' + esc(name) + '</a></p><div class="vbox" style="text-align:center"><div class="eyebrow">Round finished</div><h2 style="margin-top:6px">' + right + ' / ' + n + '</h2><p>' + (mode === 'cards' ? 'You said you know ' + right + ' of these words. A quiz, a gap-fill or a spelling round shows if you can use them, and only those rounds make a word “learned”.' : right === n ? 'Excellent: every word right.' : right >= n * 0.7 ? 'Good work. The words you missed will come back soon.' : 'Keep going: the words you missed will come back in your next rounds.') + '</p>' +
        '<div class="row" style="justify-content:center;gap:8px;margin-top:10px;flex-wrap:wrap"><a class="btn" href="#/vocab/' + id + '/' + mode + '" id="vagain">Another round</a><a class="btn ghost" href="' + back + '">Back</a></div></div>' +
        (wrong.length ? '<div class="vbox"><h3>Words to look at again</h3><div class="vlist">' + wrong.map(function (w) { return '<div class="vrow"><span class="dot p"></span><div><b>' + esc(w.w) + '</b><div class="pos">' + esc(w.p) + '</div></div><div>' + esc(w.m) + '<div class="ex">' + esc(w.e) + '</div>' + (ru ? '<div class="ru">' + esc(w.ru) + '</div>' : '') + '</div></div>'; }).join('') + '</div></div>' : '') + '</div>';
      $('#vagain').onclick = function (e) { e.preventDefault(); vPlay(id, mode); };
    };
    show();
  }

  /* ---------- practice by IELTS topic ---------- */
  async function vTopics() {
    nav(); await loadV();
    view.innerHTML = CSS + '<section class="hero"><div class="eyebrow">Practice by IELTS topic</div><h1>Choose a topic</h1><p class="lead">Everything for one IELTS topic in one place: the key words, a reading with questions, Speaking Part 1, 2 and 3 questions, and Writing Task 2 essays. Learn the words, meet them in a text, then use them when you speak and write.</p></section>' +
      '<div class="vgrid">' + V.topics.map(function (t) { var tc = counts(t.words); return '<a class="card vt" href="#/topics/' + t.id + '"><span class="ico">' + t.icon + '</span><h3>' + esc(t.name) + '</h3><p>' + esc(t.blurb) + '</p><span class="k">' + t.words.length + ' words' + (t.sp.length ? ' · Speaking' : '') + (t.wt.length ? ' · ' + t.wt.length + ' essay' + (t.wt.length > 1 ? 's' : '') : '') + ' · ' + tc.learned + ' learned</span></a>'; }).join('') + '</div>';
  }
  async function vTopicPractice(id) {
    nav(); await loadV(); await loadSW(); await loadRD();
    var t = topic(id); if (!t) return go('#/topics');
    var c = counts(t.words), key8 = t.words.filter(function (w) { return !learned(w); }).slice(0, 12);
    if (key8.length < 12) key8 = key8.concat(t.words.filter(learned).slice(0, 12 - key8.length));
    var sp = t.sp.map(function (x) { return SP.topics.filter(function (y) { return y.id === x; })[0]; }).filter(Boolean);
    var wt = t.wt.map(function (x) { return (WR.task2 || []).filter(function (y) { return y.id === x; })[0]; }).filter(Boolean);
    var h = CSS + '<p style="margin-top:18px"><a href="#/topics">← All topics</a></p><section class="hero" style="padding-top:6px"><div class="eyebrow">Practice by IELTS topic</div><h1>' + t.icon + ' ' + esc(t.name) + '</h1><p class="lead">' + esc(t.blurb) + '.</p></section>';
    h += '<div class="vbox"><h3>1 · Learn the key words</h3><p class="hint">' + c.learned + ' of ' + c.total + ' learned. Try to use these in your answers:</p><div class="vchips" style="margin:10px 0 14px">' + key8.map(function (w) { return '<span title="' + esc(w.m) + '">' + esc(w.w) + '</span>'; }).join('') + '</div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn sm" href="#/vocab/' + id + '/cards">Flashcards</a><a class="btn ghost sm" href="#/vocab/' + id + '/quiz">Quiz</a><a class="btn ghost sm" href="#/vocab/' + id + '/gaps">Gap-fill</a><a class="btn ghost sm" href="#/vocab/' + id + '">All ' + c.total + ' words</a></div></div>';
    var rd = RD.topics[id], rp = RD.passages[id] || [];
    if (rd) {
      h += '<div class="vbox" id="vread"><h3>2 · Reading: ' + esc(rd.title) + '</h3><p class="hint">Read the text. The words from this topic are <mark class="vmk">marked</mark>. Then decide: True, False or Not given?</p>' +
        '<div class="vrtext">' + rd.text.map(function (x) { return '<p>' + markWords(x, t.words) + '</p>'; }).join('') + '</div>' +
        '<ol class="vrq">' + rd.q.map(function (q, i) { return '<li><span>' + esc(q[0]) + '</span><span class="vrc" data-i="' + i + '">' + ['T', 'F', 'NG'].map(function (o) { return '<button type="button" data-o="' + o + '">' + { T: 'True', F: 'False', NG: 'Not given' }[o] + '</button>'; }).join('') + '</span></li>'; }).join('') + '</ol>' +
        '<div class="row" style="gap:8px;margin-top:10px"><button class="btn sm" id="vrchk">Check answers</button><span class="hint" id="vrres"></span></div>' +
        (rp.length ? '<p class="hint" style="margin-top:16px"><b>Full IELTS passage' + (rp.length > 1 ? 's' : '') + ' on this topic</b> · exam-style questions, about 20 minutes</p><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:6px">' + rp.map(function (x) { return '<a class="btn ghost sm" href="#/rprac/' + x[0] + '">' + esc(x[1]) + '</a>'; }).join('') + '</div>' : '') + '</div>';
    }
    var N = rd ? 1 : 0;
    if (sp.length) sp.forEach(function (s) {
      h += '<div class="vbox"><h3>' + (2 + N) + ' · Speaking: ' + esc(s.name) + '</h3>' +
        '<p class="hint" style="margin-top:8px"><b>Part 1</b> · short answers with a reason or example</p><ul class="vqs">' + (s.p1 || []).slice(0, 6).map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>' +
        ((s.cues || [])[0] ? '<p class="hint" style="margin-top:12px"><b>Part 2</b> · 1 minute to prepare, up to 2 minutes to speak</p><div style="border-left:3px solid var(--gold);padding:4px 12px;margin-top:6px">' + esc(typeof s.cues[0] === 'string' ? s.cues[0] : (s.cues[0].task || s.cues[0].title || '')) + (s.cues[0].points ? '<ul class="vqs">' + s.cues[0].points.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>' : '') + (s.cues[0].explain ? '<p style="margin:4px 0 0">' + esc(s.cues[0].explain) + '</p>' : '') + '</div>' : '') +
        '<p class="hint" style="margin-top:12px"><b>Part 3</b> · longer answers: give reasons, compare, speculate</p><ul class="vqs">' + (s.p3 || []).slice(0, 5).map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px"><a class="btn sm" href="#/speak/' + s.id + '/p1">Answer Part 1 aloud</a><a class="btn ghost sm" href="#/speak/' + s.id + '/p2">Part 2</a><a class="btn ghost sm" href="#/speak/' + s.id + '/p3">Part 3</a><a class="btn ghost sm" href="#/speak/' + s.id + '/full">Full speaking test</a></div><p class="hint" style="margin-top:8px">An examiner voice asks the questions and AI gives a practice band.</p></div>';
    });
    else if (id !== 'data') h += '<div class="vbox"><h3>' + (2 + N) + ' · Speaking Part 3: talk about it</h3><p class="hint">Answer in 3–4 sentences: your view, a reason, an example, and what might change.</p><ul class="vqs">' + discuss(t).map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul><p class="hint" style="margin-top:8px">Practise aloud with a partner or record yourself, using at least three words from the list above.</p></div>';
    if (wt.length) h += '<div class="vbox"><h3>' + (3 + N) + ' · Writing Task 2</h3>' + wt.map(function (w) { return '<div style="margin:10px 0 14px"><b>' + esc(w.title) + '</b><p style="margin:6px 0;white-space:pre-line">' + esc(String(w.prompt || '').split('\n\nWrite at least')[0]) + '</p><a class="btn sm" href="#/write/' + w.id + '">Write this essay</a></div>'; }).join('') + '<p class="hint">Plan first: your position, two main ideas with examples, then a conclusion. AI gives a practice band on the four criteria.</p></div>';
    if (id === 'data') h += '<div class="vbox"><h3>' + (2 + N) + ' · Writing Task 1</h3><p>Use these words to describe charts, graphs, tables, maps and processes.</p><a class="btn sm" href="#/writing/task1">Choose a Task 1 chart</a></div>';
    if (id === 'linking') h += '<div class="vbox"><h3>' + (2 + N) + ' · Writing Task 2</h3><p>Use these phrases to connect ideas and give your opinion in any essay.</p><a class="btn sm" href="#/writing/task2">Choose a Task 2 essay</a></div>';
    view.innerHTML = h;
    if (rd) {
      var pick = {};
      $$('#vread .vrc').forEach(function (g) { g.onclick = function (e) { var b = e.target.closest('button'); if (!b || g.dataset.done) return; pick[g.dataset.i] = b.dataset.o; $$('button', g).forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
      $('#vrchk').onclick = function () {
        var ok = 0;
        $$('#vread .vrc').forEach(function (g) { var i = g.dataset.i, want = rd.q[i][1]; g.dataset.done = 1; if (pick[i] === want) ok++; $$('button', g).forEach(function (x) { x.classList.toggle('ok', x.dataset.o === want); x.classList.toggle('no', x.dataset.o === pick[i] && pick[i] !== want); }); });
        $('#vrres').textContent = ok + ' / ' + rd.q.length + ' correct'; this.hidden = true;
      };
    }
  }
  // topics without Speaking questions in the bank: discussion questions written by IF Academy for this page
  function discuss(t) {
    return ({
      crime: ['Why do some young people turn to crime?', 'Is prison the best way to reduce crime? Why or why not?', 'How can technology help the police?', 'Should punishments for online crime be as strict as for street crime?'],
      science: ['Which scientific discovery has changed our lives the most?', 'Is space exploration worth the money?', 'Should governments or private companies pay for research?', 'How can schools make young people more interested in science?'],
      global: ['Is globalisation good for small countries?', 'Why is English so widely used around the world?', 'What happens when a language disappears?', 'Do people today feel more like global citizens than before?'],
      sport: ['Why are professional athletes paid so much?', 'Should PE be compulsory at every age?', 'What makes a sports event successful for a country?', 'Is watching sport as good as playing it?'],
      government: ['What should governments spend more money on?', 'Is volunteering a duty or a choice?', 'How can young people take part in decisions in their city?', 'Should some unhealthy products be banned?'],
      nature: ['Are zoos good or bad for animals?', 'Why should we protect animals that few people ever see?', 'How can cities be made better for wildlife?', 'Should animals be used in medical research?']
    })[t.id] || [];
  }

  function route(parts) {
    if (parts[0] === 'vocab') { if (!parts[1]) vHome(); else if (parts[2]) vPlay(parts[1], /^(cards|quiz|gaps|spell)$/.test(parts[2]) ? parts[2] : 'cards'); else vTopic(parts[1]); return true; }
    if (parts[0] === 'topics') { if (parts[1]) vTopicPractice(parts[1]); else vTopics(); return true; }
    return false;
  }
  window.IFVOC = { route: route };
})();
