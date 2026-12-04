/* IF IELTS Centre: full mock exams. One exam = Listening (about 30 min) → Reading (60) → Writing (60) → Speaking
   (11–14), as on the real test day, with one overall band at the end (the average of the four, rounded to the nearest
   half band as IELTS does). Director, 3 Dec 2026: "Mock exams should include all the 4 skills in one mock exam."
   Each section is the existing mock test (#/lmock, #/rmock, #/mock/run, #/speak/<topic>/full); the exam in progress is
   kept on this device (localStorage "ielts.full") and a bar at the bottom of the screen moves the student on. When the
   fourth section is done the result is saved to the account (POST /api/ielts/full) and shown on the band ladder.
   app.js calls IFFULL.route(parts) for #/exam and #/examreport/<id>; the four mock tests call IFFULL.done(...). */
(function () {
  var KEY = 'ielts.full', ORDER = ['listening', 'reading', 'writing', 'speaking'];
  var NAME = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' };
  var TIME = { listening: 'about 30 minutes', reading: '60 minutes', writing: '60 minutes', speaking: '11–14 minutes' };
  var D = null;
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsGet() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function lsSet(v) { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) {} }
  function half(x) { return Math.round(x * 2) / 2; }
  function band(x) { return typeof x === 'number' ? (x % 1 ? x.toFixed(1) : x + '.0') : '–'; }
  function go(h) { location.hash = h; }
  function C() { return window.IFC || {}; }
  function me() { return (C().me && C().me()) || null; }

  async function data() {
    if (D) return D;
    var r = await Promise.all(['listening', 'reading', 'writing', 'speaking'].map(function (k) { return fetch('data/' + k + '.json').then(function (x) { return x.json(); }); }));
    D = { L: r[0], R: r[1], W: r[2], S: r[3] };
    return D;
  }
  /** Exam n: its Listening and Reading tests, two writing tasks and a speaking topic (fixed, so every student's Exam 3 is the same paper). */
  function exam(n) {
    // exams 1–6 use tasks 0, 3, 6 … / 0, 4, 8 … / topics 0, 2, 4 …; exams 7+ take the ones in between, so no two exams share a task
    var W = D.W, S = D.S.topics, k = n > 6 ? 1 : 0;
    var n1 = Math.min(16, W.task1.length), n2 = Math.min(24, W.task2.length);   // the first 16 / 24 tasks, so exams keep the same paper when tasks are added
    var a = W.task1[((n - 1) * 3 + 2 * k) % n1], b = W.task2[((n - 1) * 4 + 2 * k) % n2], c = S[((n - 1) * 2 + k) % S.length];
    return { n: n, lt: 'lt' + n, rt: 'rt' + n, t1: a.id, t2: b.id, topic: c.id, t1Title: a.title, t2Title: b.title, topicName: c.name };
  }
  function count() { return Math.min(D.L.tests.length, D.R.tests.length); }
  function results() { var p = me() && me().profile; return (p && p.full) || []; }
  function overallOf(b) { var v = ORDER.map(function (k) { return b[k]; }).filter(function (x) { return typeof x === 'number'; }); return v.length === 4 ? half(v.reduce(function (a, x) { return a + x; }, 0) / 4) : null; }

  /* ---------------- the exam list ---------------- */
  async function vExam() {
    var view = $('#view'); document.querySelectorAll('.nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.nav === 'exam'); });
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span> Loading…</p>';
    await data();
    var s = lsGet(), R = results(), n = count();
    var cards = '';
    for (var i = 1; i <= n; i++) {
      var e = exam(i), mine = R.filter(function (x) { return x.n === i; }), last = mine[mine.length - 1], run = s && s.n === i && !s.finished;
      cards += '<div class="card"><span class="tag">Full mock exam · 4 skills</span><h3>Mock Exam ' + i + '</h3>' +
        '<p style="font-size:14px">Listening Test ' + i + ' · Reading Test ' + i + ' · Writing: ' + esc(e.t1Title) + ' + ' + esc(e.t2Title) + ' · Speaking: ' + esc(e.topicName) + '</p>' +
        (last ? '<div style="font-family:var(--serif);font-size:34px;color:var(--navy);font-weight:700;margin:4px 0">' + band(last.overall) + '<small style="font-size:14px;color:var(--muted);font-family:inherit"> overall' + (last.overall == null ? ' (not all four skills)' : '') + '</small></div>' : '') +
        '<div class="row" style="margin-top:auto">' + (run ? '<button class="btn gold sm" data-cont>Continue: ' + NAME[ORDER[s.step]] + ' →</button>' : '<button class="btn ' + (last ? 'ghost ' : 'gold ') + 'sm" data-start="' + i + '">' + (last ? 'Take it again' : 'Start the exam') + '</button>') +
        (last ? '<a class="btn ghost sm" href="#/examreport/' + last.id + '">Result</a>' : '') + '</div></div>';
    }
    view.innerHTML = '<section class="hero"><div class="eyebrow">IF Academy · Academic IELTS</div><h1>Full mock exams</h1>' +
      '<p class="lead">All four skills in one sitting, in the real order: Listening, Reading, Writing, then Speaking. You get a band for each skill and one overall band, and your place on the band ladder moves.</p>' +
      '<div class="steps"><span>1 · Listening · 30 min</span><span>2 · Reading · 60 min</span><span>3 · Writing · 60 min</span><span>4 · Speaking · 11–14 min</span></div>' +
      '<p class="hint" style="margin-top:10px">About 2 hours 45 minutes in total. You can take a break between sections: the exam waits on this device until you continue. Writing and Speaking are marked by AI examiners (full access). Speaking needs a microphone and Chrome or Safari.</p></section>' +
      (s && !s.finished ? '<section class="section"><div class="panel wide"><h2>Mock Exam ' + s.n + ' is in progress</h2><p class="sub">Done: ' + (ORDER.slice(0, s.step).map(function (k) { return NAME[k] + ' ' + band(s.bands[k]); }).join(' · ') || 'nothing yet') + '</p><div class="row"><button class="btn gold" data-cont>Continue: ' + NAME[ORDER[s.step]] + ' →</button><button class="btn ghost" data-quit>Stop this exam</button></div></div></section>' : '') +
      '<section class="section"><div class="sec-head"><div><h2>Choose an exam</h2><p>' + n + ' complete exams. Each one is a different paper.</p></div></div><div class="grid">' + cards + '</div></section>' +
      (R.length ? '<section class="section"><div class="sec-head"><div><h2>Your full exam results</h2></div></div><table class="tbl"><tr><th>Date</th><th>Exam</th><th>L</th><th>R</th><th>W</th><th>S</th><th>Overall</th><th></th></tr>' +
        R.slice().reverse().map(function (x) { return '<tr><td>' + esc(String(x.at).slice(0, 10)) + '</td><td>Mock Exam ' + x.n + '</td>' + ORDER.map(function (k) { return '<td>' + band(x.bands[k]) + '</td>'; }).join('') + '<td><b>' + band(x.overall) + '</b></td><td><a href="#/examreport/' + x.id + '">Result</a></td></tr>'; }).join('') + '</table></div></section>' : '');
    view.querySelectorAll('[data-start]').forEach(function (b) { b.onclick = function () { start(+b.dataset.start); }; });
    view.querySelectorAll('[data-cont]').forEach(function (b) { b.onclick = function () { next(); }; });
    view.querySelectorAll('[data-quit]').forEach(function (b) { b.onclick = function () { if (confirm('Stop this exam? Sections you finished stay in your progress.')) { lsSet(null); vExam(); bar(); } }; });
  }
  function start(n) {
    var s = lsGet();
    if (s && !s.finished && !confirm('Mock Exam ' + s.n + ' is still in progress. Start Mock Exam ' + n + ' instead?')) return;
    if (C().needAccount && C().needAccount('#/exam')) return;
    var e = exam(n);
    lsSet({ id: 'x' + Date.now().toString(36), n: n, e: e, step: 0, bands: {}, refs: {}, ready: true, at: Date.now() });
    next();
  }
  /** Open the next section of the exam in progress. */
  function next() {
    var s = lsGet(); if (!s || s.finished) return;
    var k = ORDER[s.step]; s.ready = false; lsSet(s); bar();
    if (k === 'listening') go('#/lmock/' + s.e.lt);
    else if (k === 'reading') go('#/rmock/' + s.e.rt);
    else if (k === 'writing') {
      var w = { id: 'm' + Date.now().toString(36), t1: s.e.t1, t2: s.e.t2, start: Date.now(), dur: 3600, texts: { 1: '', 2: '' }, live: false, status: 'running', full: s.id };
      try { localStorage.setItem('ielts.mock', JSON.stringify(w)); } catch (e) {}
      s.wid = w.id; lsSet(s); go('#/mock/run');
    }
    else if (k === 'speaking') go('#/speak/' + s.e.topic + '/full');
  }
  function skip() {
    var s = lsGet(); if (!s || s.finished) return;
    var k = ORDER[s.step];
    if (!confirm('Skip ' + NAME[k] + '? It will have no band, and the exam will not get an overall band.')) return;
    s.bands[k] = null; s.step++; s.ready = true; lsSet(s); after(s);
  }
  /** Called by each mock test when it finishes. Counts only if it is the section the exam is waiting for. */
  function done(skill, b, ref) {
    var s = lsGet(); if (!s || s.finished || ORDER[s.step] !== skill) return false;
    var want = skill === 'listening' ? s.e.lt : skill === 'reading' ? s.e.rt : skill === 'writing' ? s.wid : s.e.topic;
    if (ref !== want) return false;
    s.bands[skill] = typeof b === 'number' ? b : null; s.refs[skill] = String(arguments[3] || ref || ''); s.step++; s.ready = true; lsSet(s); after(s);
    return true;
  }
  async function after(s) {
    if (s.step >= ORDER.length) {
      s.finished = true; s.overall = overallOf(s.bands); lsSet(s);
      try { if (C().api) { await C().api('full', { method: 'POST', body: { id: s.id, n: s.n, bands: s.bands, refs: s.refs } }); if (C().loadMe) await C().loadMe(); } } catch (e) { s.unsaved = true; lsSet(s); }
    }
    bar();
  }

  /* ---------------- the bar at the bottom while an exam is on ---------------- */
  function bar() {
    var s = lsGet(), el = $('#fullbar'), h = location.hash;
    if (!s || /^#\/(exam|examreport)/.test(h)) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'fullbar'; el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#0B2545;color:#fff;padding:10px 14px calc(10px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:center;flex-wrap:wrap;box-shadow:0 -6px 20px rgba(0,0,0,.18);font-size:14px'; document.body.appendChild(el); document.body.style.paddingBottom = '76px'; }
    var dots = ORDER.map(function (k, i) { var c = i < s.step ? (typeof s.bands[k] === 'number' ? '#2E9B6E' : '#7a889a') : i === s.step && !s.finished ? '#E3C77E' : 'rgba(255,255,255,.25)'; return '<span title="' + NAME[k] + '" style="display:inline-block;width:26px;height:6px;border-radius:9px;background:' + c + ';margin-right:3px"></span>'; }).join('');
    var btn = 'border:0;border-radius:10px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer;';
    var html;
    if (s.finished) html = '<b>Mock Exam ' + s.n + ' complete · Overall ' + band(s.overall) + '</b><span style="flex:1"></span><a href="#/examreport/' + s.id + '" style="' + btn + 'background:#E3C77E;color:#0B2545;text-decoration:none" data-res>See your result →</a>';
    else if (s.ready) { var prev = ORDER[s.step - 1]; html = '<span>' + dots + '</span><b>' + (prev ? '✓ ' + NAME[prev] + ' ' + band(s.bands[prev]) + ' · ' : '') + 'Next: ' + NAME[ORDER[s.step]] + ' (' + TIME[ORDER[s.step]] + ')</b><span style="flex:1"></span><button style="' + btn + 'background:#E3C77E;color:#0B2545" data-next>Start ' + NAME[ORDER[s.step]] + ' →</button>'; }
    else html = '<span>' + dots + '</span><b>Mock Exam ' + s.n + ' · Section ' + (s.step + 1) + ' of 4: ' + NAME[ORDER[s.step]] + '</b><span style="flex:1"></span><button style="' + btn + 'background:transparent;color:#cfd8e3;border:1px solid rgba(255,255,255,.3)" data-skip>Skip section</button>';
    el.innerHTML = html;
    var n = el.querySelector('[data-next]'); if (n) n.onclick = next;
    var k = el.querySelector('[data-skip]'); if (k) k.onclick = skip;
    var r = el.querySelector('[data-res]'); if (r) r.onclick = function () { setTimeout(function () { var x = lsGet(); if (x && x.finished && !x.unsaved) lsSet(null); bar(); }, 50); };
  }
  window.addEventListener('hashchange', function () { setTimeout(bar, 30); });
  window.addEventListener('load', function () { setTimeout(bar, 300); });

  /* ---------------- the result ---------------- */
  var DESC = { 9: 'Expert user', 8: 'Very good user', 7: 'Good user', 6: 'Competent user', 5: 'Modest user', 4: 'Limited user', 3: 'Extremely limited user', 2: 'Intermittent user', 1: 'Non-user', 0: 'Did not attempt' };
  async function vReport(id) {
    var view = $('#view'); await data();
    var row = results().filter(function (x) { return x.id === id; })[0], s = lsGet();
    if (!row && s && s.id === id && s.finished) row = { id: s.id, n: s.n, at: new Date(s.at).toISOString(), bands: s.bands, overall: s.overall, refs: s.refs };
    if (!row) { view.innerHTML = '<div class="empty" style="margin-top:30px">This exam result could not be found. <a href="#/exam">Full mock exams</a></div>'; return; }
    var b = row.bands || {}, ov = row.overall, have = ORDER.filter(function (k) { return typeof b[k] === 'number'; });
    var est = have.length ? half(have.reduce(function (a, k) { return a + b[k]; }, 0) / have.length) : null;
    var weak = have.slice().sort(function (x, y) { return b[x] - b[y]; })[0], strong = have.slice().sort(function (x, y) { return b[y] - b[x]; })[0];
    var p = (me() && me().profile) || {}, tgt = p.goal && typeof p.goal.target === 'number' ? p.goal.target : null;
    var link = function (k) { var r = row.refs && row.refs[k]; return k === 'writing' && r ? '#/mockreport/' + r : k === 'speaking' && r ? '#/report/' + r : k === 'listening' ? '#/listening' : '#/reading'; };
    view.innerHTML = '<div class="report-head"><div class="big"><small>Overall band</small>' + band(ov != null ? ov : est) + '</div><div><div class="eyebrow" style="color:var(--gold-soft)">Mock Exam ' + row.n + ' · ' + esc(String(row.at).slice(0, 10)) + '</div>' +
      '<p style="margin-top:6px">' + (ov != null ? DESC[Math.floor(ov)] + '. The overall band is the average of the four skills, rounded to the nearest half band.' : 'Not all four skills were taken, so this is an estimate from ' + have.length + ' skill' + (have.length === 1 ? '' : 's') + ', not an overall band.') +
      (tgt != null && (ov != null ? ov : est) != null ? ' Your target is ' + band(tgt) + (((ov != null ? ov : est)) >= tgt ? ': reached. 🎉' : ': ' + band(tgt - (ov != null ? ov : est)) + ' to go.') : '') + '</p></div></div>' +
      '<div class="grid" style="margin-top:16px">' + ORDER.map(function (k) { return '<a class="card" href="' + link(k) + '"><span class="tag">' + NAME[k] + '</span><div style="font-family:var(--serif);font-size:38px;color:var(--navy);font-weight:700">' + band(b[k]) + '</div><p>' + (typeof b[k] === 'number' ? DESC[Math.floor(b[k])] : 'Skipped') + '</p><span class="go">' + (k === 'writing' || k === 'speaking' ? 'Examiner report →' : 'Practise more →') + '</span></a>'; }).join('') + '</div>' +
      (weak && strong && weak !== strong ? '<section class="section"><div class="panel wide"><h2>What to work on</h2><p class="sub">Your strongest skill was <b>' + NAME[strong] + ' (' + band(b[strong]) + ')</b> and your weakest was <b>' + NAME[weak] + ' (' + band(b[weak]) + ')</b>. Raising ' + NAME[weak] + ' by one band adds a quarter of a band to your overall score. Practise it this week, then take the next full exam in about two weeks.</p></div></section>' : '') +
      '<div class="row" style="margin-top:20px"><a class="btn" href="#/exam">Full mock exams</a><a class="btn ghost" href="#/progress">My band ladder</a></div>';
  }

  function route(parts) {
    if (parts[0] === 'exam') { vExam(); return true; }
    if (parts[0] === 'examreport') { vReport(parts[1]); return true; }
    return false;
  }
  window.IFFULL = { route: route, done: done, bar: bar, active: function () { var s = lsGet(); return s && !s.finished ? s : null; } };
})();
