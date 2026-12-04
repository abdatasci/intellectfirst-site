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
      var e = exam(i), mine = R.filter(function (x) { return x.n === i && x.status !== 'in_progress'; }), last = mine[mine.length - 1], run = s && s.n === i && !s.finished;
      cards += '<div class="card"><span class="tag">Full mock exam · 4 skills</span><h3>Mock Exam ' + i + '</h3>' +
        '<p style="font-size:14px">Listening Test ' + i + ' · Reading Test ' + i + ' · Writing: ' + esc(e.t1Title) + ' + ' + esc(e.t2Title) + ' · Speaking: ' + esc(e.topicName) + '</p>' +
        (last ? '<div style="font-family:var(--serif);font-size:34px;color:var(--navy);font-weight:700;margin:4px 0">' + band(last.overall) + '<small style="font-size:14px;color:var(--muted);font-family:inherit"> overall' + (last.overall == null ? ' · no overall band (not all four skills)' : ' · estimated') + '</small></div>' : '') +
        '<div class="row" style="margin-top:auto">' + (run ? '<button class="btn gold sm" data-cont>Continue: ' + NAME[ORDER[s.step]] + ' →</button>' : '<button class="btn ' + (last ? 'ghost ' : 'gold ') + 'sm" data-start="' + i + '">' + (last ? 'Take it again' : 'Start the exam') + '</button>') +
        (last ? '<a class="btn ghost sm" href="#/examreport/' + last.id + '">Result</a>' : '') + '</div></div>';
    }
    view.innerHTML = '<section class="hero"><div class="eyebrow">IF Academy · Academic IELTS</div><h1>Full mock exams</h1>' +
      '<p class="lead">All four skills in one sitting, in the IELTS Academic order and timing (IELTS on computer): Listening, Reading, Writing, then Speaking. No answers or scores are shown until the end; then you get a result for each skill and one estimated overall band.</p>' +
      '<div class="steps"><span>1 · Listening · about 30 min</span><span>2 · Reading · 60 min</span><span>3 · Writing · 60 min</span><span>4 · Speaking · 11–14 min</span></div>' +
      '<p class="hint" style="margin-top:10px">About 2 hours 45 minutes. Before you start you check your sound and microphone. You can take a break between sections; if the page reloads or the connection drops, Listening and Reading continue from where they were saved on this device. Listening and Reading are scored with the answer key; Writing and Speaking get AI-estimated bands (full access). These are practice results, not official IELTS scores.</p></section>' +
      (s && !s.finished ? '<section class="section"><div class="panel wide"><h2>Mock Exam ' + s.n + ' is ' + (Date.now() - (s.last || s.at) > 3 * 3600e3 ? 'interrupted' : 'in progress') + '</h2><p class="sub">Submitted: ' + (ORDER.slice(0, s.step).map(function (k) { return NAME[k]; }).join(', ') || 'nothing yet') + '. Next: ' + NAME[ORDER[s.step]] + '.</p><div class="row"><button class="btn gold" data-cont>Continue: ' + NAME[ORDER[s.step]] + ' →</button><button class="btn ghost" data-quit>Stop this exam</button></div></div></section>' : '') +
      '<section class="section"><div class="sec-head"><div><h2>Choose an exam</h2><p>' + n + ' complete exams. Each one is a different paper.</p></div></div><div class="grid">' + cards + '</div></section>' +
      (R.length ? '<section class="section"><div class="sec-head"><div><h2>Your full mock exams</h2></div></div><div class="tscroll"><table class="t"><tr><th>Started</th><th>Exam</th><th>Status</th><th>L</th><th>R</th><th>W</th><th>S</th><th>Overall</th><th></th></tr>' +
        R.slice().reverse().map(function (x) { var st = statusText(x), fin = x.status !== 'in_progress'; return '<tr><td>' + esc(String(x.at).slice(0, 10)) + '</td><td>Mock Exam ' + x.n + '</td><td><small>' + st + '</small></td>' + ORDER.map(function (k) { return '<td>' + (fin ? band(x.bands[k]) : '·') + '</td>'; }).join('') + '<td><b>' + (fin ? band(x.overall) : '–') + '</b></td><td>' + (fin ? '<a href="#/examreport/' + x.id + '">Report</a>' : '') + '</td></tr>'; }).join('') + '</table></div></section>' : '');
    view.querySelectorAll('[data-start]').forEach(function (b) { b.onclick = function () { start(+b.dataset.start); }; });
    view.querySelectorAll('[data-cont]').forEach(function (b) { b.onclick = function () { next(); }; });
    view.querySelectorAll('[data-quit]').forEach(function (b) { b.onclick = function () { if (confirm('Stop this exam? Sections you finished stay in your progress.')) { lsSet(null); vExam(); bar(); } }; });
  }
  function statusText(x) {
    if (x.status === 'in_progress') return Date.now() - Date.parse(x.updated || x.at) > 3 * 3600e3 ? 'Interrupted after ' + (x.step || 0) + ' of 4 sections' : 'In progress (' + (x.step || 0) + ' of 4 sections)';
    if (x.overall != null) return 'Completed · estimated overall band';
    return 'Submitted · not all four sections have a result';
  }
  function start(n) {
    var s = lsGet();
    if (s && !s.finished && !confirm('Mock Exam ' + s.n + ' is still in progress. Start Mock Exam ' + n + ' instead? The unfinished exam stays in your list as interrupted.')) return;
    if (C().needAccount && C().needAccount('#/exam')) return;
    go('#/examcheck/' + n);
  }
  function begin(n) {
    var e = exam(n), s = { id: 'x' + Date.now().toString(36), n: n, e: e, step: 0, bands: {}, refs: {}, ready: true, at: Date.now(), last: Date.now() };
    lsSet(s); save(s, 'in_progress');
    next();
  }
  /** The exam's server record (one id for all four sections): status and the sections submitted so far. */
  async function save(s, status) {
    try { if (C().api) await C().api('full', { method: 'POST', body: { id: s.id, n: s.n, step: s.step, status: status, bands: status === 'in_progress' ? {} : s.bands, refs: s.refs } }); return true; } catch (e) { return false; }
  }
  /* ---------------- before the exam: rules, sound and microphone ---------------- */
  async function vCheck(n) {
    var view = $('#view'); await data(); n = +n || 1;
    if (C().needAccount && C().needAccount('#/examcheck/' + n)) return;
    var e = exam(n), ok = { sound: false, mic: false };
    view.innerHTML = '<section class="hero"><div class="eyebrow">Mock Exam ' + n + ' · before you start</div><h1>Check your sound and microphone</h1>' +
      '<ol class="list" style="margin-top:10px"><li><b>Listening</b> (about 30 min): Listening Test ' + n + '. Each recording plays once; reading time before each part; 2 minutes to check at the end.</li><li><b>Reading</b> (60 min): Reading Test ' + n + ', 3 passages, 40 questions. Submitted when time runs out.</li><li><b>Writing</b> (60 min): ' + esc(e.t1Title) + ' (Task 1) and ' + esc(e.t2Title) + ' (Task 2). Submitted when time runs out.</li><li><b>Speaking</b> (11–14 min): topic ' + esc(e.topicName) + '. Part 1, Part 2 (1 minute to prepare, up to 2 to speak), Part 3.</li></ol>' +
      '<p class="hint">No answers, scores or feedback appear until the final report. You can take a break between sections. Use headphones, a quiet room and Chrome, Edge or Safari.</p></section>' +
      '<section class="section"><div class="grid">' +
      '<div class="card" id="cs"><span class="tag">1 · Sound</span><h3>Can you hear this?</h3><p>Press play, then confirm you heard a voice clearly.</p><div class="row"><button class="btn sm" id="play">▶ Play test sound</button><button class="btn ghost sm" id="heard" disabled>I heard it clearly</button></div><p class="hint" id="sst"></p></div>' +
      '<div class="card" id="cm"><span class="tag">2 · Microphone</span><h3>Can we hear you?</h3><p>Allow the microphone when the browser asks, then say a few words.</p><button class="btn sm" id="mic">🎙 Test microphone</button><div style="height:10px;border-radius:9px;background:#e6ebf2;overflow:hidden;margin-top:10px"><i id="lvl" style="display:block;height:100%;width:0;background:#2E9B6E;transition:width .1s"></i></div><p class="hint" id="mst"></p></div>' +
      '</div><label style="margin-top:14px;display:flex;gap:10px;align-items:flex-start"><input type="checkbox" id="agree" style="width:22px;height:22px;flex:none"> <span>I understand: no answers or scores until the end, and the results are practice estimates, not official IELTS scores.</span></label>' +
      '<div class="row" style="margin-top:14px"><button class="btn gold" id="beg" disabled>Start Mock Exam ' + n + '</button><a class="btn ghost" href="#/exam">Back</a></div><p class="hint" id="why" aria-live="polite"></p></section>';
    var upd = function () { var a = $('#agree').checked; $('#beg').disabled = !(ok.sound && a); $('#why').textContent = !ok.sound ? 'Check your sound first.' : !a ? 'Tick the box to confirm the rules.' : ok.mic ? '' : 'Your microphone has not been checked: Speaking may not work, and you can skip it in the exam.'; };
    $('#agree').onchange = upd;
    $('#play').onclick = function () {
      $('#heard').disabled = false; $('#sst').textContent = 'Playing…';
      try { var u = new SpeechSynthesisUtterance('This is your sound check for the IF Academy mock exam. If you can hear this clearly, you are ready.'); u.lang = 'en-GB'; u.onend = function () { var x = $('#sst'); if (x) x.textContent = 'Did you hear it? If not, check your volume and headphones, then play it again.'; }; speechSynthesis.cancel(); speechSynthesis.speak(u); }
      catch (err) { $('#sst').textContent = 'This browser cannot play the test sound. Please use Chrome, Edge or Safari.'; }
    };
    $('#heard').onclick = function () { ok.sound = true; $('#sst').textContent = '✓ Sound works.'; $('#cs').style.borderColor = '#2E9B6E'; upd(); };
    $('#mic').onclick = async function () {
      try {
        var st = await navigator.mediaDevices.getUserMedia({ audio: true }), ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(), src = ac.createMediaStreamSource(st), buf = new Uint8Array(an.fftSize), peak = 0, t0 = Date.now();
        src.connect(an); $('#mst').textContent = 'Listening… say a few words.';
        (function tick() {
          if (!document.getElementById('lvl')) { st.getTracks().forEach(function (t) { t.stop(); }); return; }
          an.getByteTimeDomainData(buf); var m = 0; for (var i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i] - 128));
          peak = Math.max(peak, m); $('#lvl').style.width = Math.min(100, m * 2) + '%';
          if (Date.now() - t0 < 5000) return requestAnimationFrame(tick);
          st.getTracks().forEach(function (t) { t.stop(); }); try { ac.close(); } catch (e) {}
          ok.mic = peak > 8; $('#mst').textContent = ok.mic ? '✓ Microphone works.' : 'We could not hear you. Check that the right microphone is selected and try again.'; if (ok.mic) $('#cm').style.borderColor = '#2E9B6E'; upd();
        })();
      } catch (err) { $('#mst').textContent = 'The microphone is blocked or missing. Allow it in the browser settings (the lock icon next to the address), then try again.'; upd(); }
    };
    $('#beg').onclick = function () { begin(n); };
    upd();
  }
  /** Open the next section of the exam in progress. */
  function next() {
    var s = lsGet(); if (!s || s.finished) return;
    var k = ORDER[s.step]; s.ready = false; s.last = Date.now(); lsSet(s); bar();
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
    s.bands[k] = null; s.refs[k] = 'skipped'; s.step++; s.ready = true; s.last = Date.now(); lsSet(s); after(s);
  }
  /** Called by each mock test when it finishes. Counts only if it is the section the exam is waiting for. */
  function done(skill, b, ref) {
    var s = lsGet(); if (!s || s.finished || ORDER[s.step] !== skill) return false;
    var want = skill === 'listening' ? s.e.lt : skill === 'reading' ? s.e.rt : skill === 'writing' ? s.wid : s.e.topic;
    if (ref !== want) return false;
    s.bands[skill] = typeof b === 'number' ? b : null; s.refs[skill] = String(arguments[3] || ref || ''); s.step++; s.ready = true; s.last = Date.now(); lsSet(s); after(s);
    return true;
  }
  async function after(s) {
    if (s.step >= ORDER.length) {
      s.finished = true; s.overall = overallOf(s.bands); lsSet(s);
      // submitted: all four sections done; the server sets "completed" (and the overall band) only when all four have a result
      if (await save(s, 'submitted')) { if (C().loadMe) await C().loadMe(); } else { s.unsaved = true; lsSet(s); }
    } else save(s, 'in_progress');
    bar();
  }

  /* ---------------- the bar at the bottom while an exam is on ---------------- */
  function bar() {
    var s = lsGet(), el = $('#fullbar'), h = location.hash;
    if (!s || /^#\/(exam|examreport|examcheck)/.test(h)) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'fullbar'; el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#0B2545;color:#fff;padding:10px 14px calc(10px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:center;flex-wrap:wrap;box-shadow:0 -6px 20px rgba(0,0,0,.18);font-size:14px'; document.body.appendChild(el); document.body.style.paddingBottom = '76px'; }
    var dots = ORDER.map(function (k, i) { var c = i < s.step ? (typeof s.bands[k] === 'number' ? '#2E9B6E' : '#7a889a') : i === s.step && !s.finished ? '#E3C77E' : 'rgba(255,255,255,.25)'; return '<span title="' + NAME[k] + '" style="display:inline-block;width:26px;height:6px;border-radius:9px;background:' + c + ';margin-right:3px"></span>'; }).join('');
    var btn = 'border:0;border-radius:10px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer;';
    var html;
    if (s.finished) html = '<b>Mock Exam ' + s.n + ' submitted' + (s.unsaved ? ' · not yet saved to your account (check your connection)' : '') + '</b><span style="flex:1"></span><a href="#/examreport/' + s.id + '" style="' + btn + 'background:#E3C77E;color:#0B2545;text-decoration:none" data-res>See your result →</a>';
    else if (s.ready) { var prev = ORDER[s.step - 1]; html = '<span>' + dots + '</span><b>' + (prev ? '✓ ' + NAME[prev] + ' submitted · ' : '') + 'Next: ' + NAME[ORDER[s.step]] + ' (' + TIME[ORDER[s.step]] + ')</b><span style="flex:1"></span><button style="' + btn + 'background:#E3C77E;color:#0B2545" data-next>Start ' + NAME[ORDER[s.step]] + ' →</button>'; }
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
    var weak = have.slice().sort(function (x, y) { return b[x] - b[y]; })[0], strong = have.slice().sort(function (x, y) { return b[y] - b[x]; })[0];
    var p = (me() && me().profile) || {}, tgt = p.goal && typeof p.goal.target === 'number' ? p.goal.target : null;
    var link = function (k) { var r = row.refs && row.refs[k]; return k === 'writing' && r ? '#/mockreport/' + r : k === 'speaking' && r ? '#/report/' + r : k === 'listening' ? '#/listening' : '#/reading'; };
    var METHOD = { listening: 'Answer key · band from the Listening conversion table', reading: 'Answer key · band from the Academic Reading conversion table', writing: 'AI-estimated practice band (four IELTS criteria; Task 2 counts double)', speaking: 'AI-estimated practice band (four IELTS criteria)' };
    var NEXT = { listening: 'Practise one Listening part a day, then read the transcript for the answers you missed.', reading: 'Practise one Reading passage a day under 20 minutes, and read why each answer is right.', writing: 'Write one Task 2 essay a week and act on the corrections in its report.', speaking: 'Do Part 2 and Part 3 practice on two topics a week, and extend every answer with a reason and an example.' };
    var head = ov != null ? '<div class="big"><small>Estimated overall band</small>' + band(ov) + '</div>' : '<div class="big"><small>Overall band</small>–</div>';
    view.innerHTML = '<div class="report-head">' + head + '<div><div class="eyebrow" style="color:var(--gold-soft)">Mock Exam ' + row.n + ' · ' + esc(String(row.at).slice(0, 10)) + ' · ' + statusText(row) + '</div>' +
      '<p style="margin-top:6px">' + (ov != null ? DESC[Math.floor(ov)] + '. The overall band is the average of the four skills, rounded as IELTS does: .25 up to .5, .75 up to the next whole band.' : 'There is no overall band because ' + (4 - have.length) + ' section' + (4 - have.length === 1 ? ' has' : 's have') + ' no result (skipped, or marking failed). An overall band needs all four.') +
      (tgt != null && ov != null ? ' Your target is ' + band(tgt) + (ov >= tgt ? ': reached. 🎉' : ': ' + band(tgt - ov) + ' to go.') : '') + '</p><p style="margin-top:6px;font-size:13px;opacity:.85">A practice estimate from IF Academy, not an official IELTS result.</p></div></div>' +
      '<div class="grid" style="margin-top:16px">' + ORDER.map(function (k) { var r = row.refs && row.refs[k]; return '<a class="card" href="' + link(k) + '"><span class="tag">' + NAME[k] + '</span><div style="font-family:var(--serif);font-size:38px;color:var(--navy);font-weight:700">' + band(b[k]) + '</div><p>' + (typeof b[k] === 'number' ? DESC[Math.floor(b[k])] : r === 'skipped' ? 'Skipped' : 'No result (not marked)') + '</p><p class="hint" style="margin:0">' + METHOD[k] + '</p><span class="go">' + (k === 'writing' || k === 'speaking' ? 'Feedback →' : 'Practise →') + '</span></a>'; }).join('') + '</div>' +
      (weak ? '<section class="section"><div class="panel wide"><h2>Next steps</h2><p class="sub">' + (strong && strong !== weak ? 'Your strongest skill was <b>' + NAME[strong] + ' (' + band(b[strong]) + ')</b> and your weakest <b>' + NAME[weak] + ' (' + band(b[weak]) + ')</b>. ' : '') + NEXT[weak] + ' Take the next full mock in about two weeks; half a band up or down between two exams is normal variation.</p></div></section>' : '') +
      '<div class="row" style="margin-top:20px"><a class="btn" href="#/exam">Full mock exams</a><a class="btn ghost" href="#/progress">My band ladder</a></div>';
  }

  function route(parts) {
    if (parts[0] === 'exam') { vExam(); return true; }
    if (parts[0] === 'examreport') { vReport(parts[1]); return true; }
    if (parts[0] === 'examcheck') { vCheck(parts[1]); return true; }
    return false;
  }
  window.IFFULL = { route: route, done: done, bar: bar, active: function () { var s = lsGet(); return s && !s.finished ? s : null; }, current: function () { return lsGet(); } };
})();
