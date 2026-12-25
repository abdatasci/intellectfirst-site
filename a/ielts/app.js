/* IF Academy IELTS Centre: accounts, AI-marked Writing (practice + mock), progress, teacher view. */
(function () {
  'use strict';
  var ID = window.NFIdentity;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var view = $('#view');
  var BANK = null, ME = null, USER = null, RECOVERY = null;
  var stopFns = [];

  /* ---------------- helpers ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function words(t) { return (String(t || '').trim().match(/[A-Za-z0-9'’-]+/g) || []).length; }
  function half(x) { return Math.round(x * 2) / 2; }
  function band(b) { return typeof b === 'number' ? (b % 1 ? b.toFixed(1) : b + '.0') : '–'; }
  function when(iso) {
    if (!iso) return '–';
    var d = new Date(iso), now = new Date(), days = Math.floor((now - d) / 864e5);
    if (days < 1 && d.getDate() === now.getDate()) return 'Today ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    if (days < 7) return d.toLocaleDateString('en-GB', { weekday: 'short' }) + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 3200); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function critNames(part) { return part === 1 ? { TA: 'Task Achievement', CC: 'Coherence & Cohesion', LR: 'Lexical Resource', GRA: 'Grammar' } : { TR: 'Task Response', CC: 'Coherence & Cohesion', LR: 'Lexical Resource', GRA: 'Grammar' }; }
  function task(id) { return BANK && (BANK.task1.concat(BANK.task2)).filter(function (t) { return t.id === id; })[0]; }
  function partOf(id) { return String(id).indexOf('T1') === 0 ? 1 : 2; }
  var KIND = { bar: 'Bar chart', line: 'Line graph', pie: 'Pie charts', table: 'Table', process: 'Process', map: 'Maps', opinion: 'Opinion', discussion: 'Discussion', problem_solution: 'Problem & solution', advantages: 'Advantages & disadvantages', two_part: 'Two-part question' };

  async function api(path, opts) {
    opts = opts || {};
    var init = { method: opts.method || 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin' };
    if (opts.body) init.body = JSON.stringify(opts.body);
    var res = await fetch('/api/ielts/' + path, init);
    if (res.status === 401 && !opts.retried) {
      try { await ID.refreshSession(); } catch (e) {}
      return api(path, Object.assign({}, opts, { retried: true }));
    }
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) { var err = new Error(data.error || ('HTTP ' + res.status)); err.code = data.error; err.status = res.status; err.data = data; throw err; }
    return data;
  }
  /* Director, 11 Dec 2026: writing is saved automatically, on the device and on the server, so nothing is lost when a
     student leaves the page or the Telegram app by accident. sendDraft uses keepalive so it still arrives while the page closes. */
  var DRAFT_T = {};
  function sendDraft(key, body, now) {
    clearTimeout(DRAFT_T[key]);
    var go = function () { try { fetch('/api/ielts/draft', { method: 'POST', credentials: 'same-origin', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ key: key }, body)) }).catch(function () {}); } catch (e) {} };
    if (now) go(); else DRAFT_T[key] = setTimeout(go, 4000);
  }
  var SERVER_DRAFTS = null;
  async function serverDrafts() { if (!SERVER_DRAFTS) { try { SERVER_DRAFTS = (await api('drafts')).drafts || {}; } catch (e) { SERVER_DRAFTS = {}; } } return SERVER_DRAFTS; }
  var onLeave = [];
  function leaving() { onLeave.forEach(function (f) { try { f(); } catch (e) {} }); }
  window.addEventListener('pagehide', leaving);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leaving(); });
  async function loadBank() { if (!BANK) BANK = await (await fetch('data/writing.json?v=20261222')).json(); return BANK; }
  async function loadMe() {
    try { USER = await ID.getUser(); } catch (e) { USER = null; }
    if (!USER) { ME = null; return null; }
    try { ME = await api('me'); } catch (e) { ME = null; if (e.status === 401) USER = null; }
    return ME;
  }
  /* Preview as student (staff only, 4 Dec 2026): the Centre shows the student view, and nothing is saved: every request
     that would write (results, essays, speaking, goals, exams) is stopped here before it leaves the browser. It gives no
     extra permissions: the server still sees the staff account, and staff work is never in the student lists. */
  var PREVIEW = (function () { try { return sessionStorage.getItem('ielts.preview') === '1'; } catch (e) { return false; } })();
  function realRole() { return ME && ME.profile && ME.profile.role; }
  function role() { var r = realRole(); return PREVIEW && (r === 'admin' || r === 'teacher') ? 'student' : r; }
  function setPreview(on) { try { if (on) sessionStorage.setItem('ielts.preview', '1'); else sessionStorage.removeItem('ielts.preview'); } catch (e) {} location.hash = '#/'; location.reload(); }
  if (PREVIEW) {
    var _f = window.fetch.bind(window);
    window.fetch = function (u, o) {
      var m = ((o && o.method) || 'GET').toUpperCase();
      if (m !== 'GET' && /\/api\/ielts\//.test(String(u)) && !/\/api\/ielts\/(live|score-live)/.test(String(u))) {
        toast('Preview as student: nothing is saved.');
        return Promise.resolve(new Response(JSON.stringify({ error: 'preview' }), { status: 409, headers: { 'Content-Type': 'application/json' } }));
      }
      return _f(u, o);
    };
  }
  function roleLabel() { var r = realRole(); return r === 'admin' ? 'Admin · Teacher' : r === 'teacher' ? 'Teacher' : r === 'student' ? 'Student' : ''; }
  window.IFC = { preview: function () { return PREVIEW; }, roleLabel: function () { return roleLabel(); }, me: function () { return ME; }, api: function (p, o) { return api(p, o); }, loadMe: function () { return loadMe(); }, needAccount: function (n) { return needAccount(n); } };
  function staff() { return role() === 'teacher' || role() === 'admin'; }
  function needAccount(next) {
    if (!USER) { lsSet('ielts.next', next || location.hash); go('#/login'); return true; }
    if (!role()) { lsSet('ielts.next', next || location.hash); go('#/activate'); return true; }
    return false;
  }
  function header() {
    var who = $('#who');
    if (USER) {
      var n = (ME && ME.profile && ME.profile.name) || USER.name || USER.email;
      var rl = roleLabel();
      who.innerHTML = '<a class="chip" href="#/progress" title="' + esc(USER.email) + '">' + esc(n.split(' ')[0]) + (rl && rl !== 'Student' ? ' · ' + esc(rl) : '') + '</a><button class="btn ghost sm" id="out">Sign out</button>';
      var pb = $('#previewbar');
      if (PREVIEW && !pb) { pb = document.createElement('div'); pb.id = 'previewbar'; pb.setAttribute('role', 'status'); pb.style.cssText = 'background:#E3C77E;color:#0B2545;font-weight:700;text-align:center;padding:8px 12px;font-size:14px'; pb.innerHTML = '👁 Preview as student · nothing you do here is saved <button class="btn sm" id="pvx" style="margin-left:10px">Exit preview</button>'; document.body.insertBefore(pb, document.body.firstChild); $('#pvx').onclick = function () { setPreview(false); }; }
      $('#out').onclick = async function () { try { await ID.logout(); } catch (e) {} USER = null; ME = null; header(); go('#/'); toast('Signed out'); };
    } else who.innerHTML = '<a class="btn ghost sm" href="#/login">Sign in</a><a class="btn sm" href="#/register">Create account</a>';
    $('[data-nav=teacher]').hidden = !staff();
    setNav();
    var hb = document.querySelector('.ifnav a.home'); if (hb && !hb.dataset.ielts) { hb.dataset.ielts = 1; hb.title = 'IF Academy home page (leaves the IELTS Centre)'; var sp = hb.querySelector('span'); if (sp) sp.textContent = 'Academy'; }
  }
  /* The menu (4 Dec 2026): Overview · Skill Practice · Skill Tests · Full Mock Exams · My Progress · Study Resources (· Students).
     Which item is lit depends only on the address, so every page (also those in rl.js and full.js) lights the right one. */
  function navKey() {
    var p = location.hash.replace(/^#\/?/, '').split('/'), a = p[0];
    if (!a) return 'home';
    if (/^(practice|listening|lprac|reading|rprac|writing|write|report)$/.test(a)) return 'practice';
    if (a === 'speaking') return 'practice';
    if (a === 'speak') return p[2] === 'full' ? 'tests' : 'practice';
    if (/^(tests|lmock|rmock|mock|mockreport|speakmock)$/.test(a)) return 'tests';
    if (/^(exam|examreport|examcheck)$/.test(a)) return 'exam';
    if (a === 'vocab') return 'vocab';
    if (a === 'topics') return 'practice';
    if (a === 'progress') return 'progress';
    if (a === 'resources' || a === 'app') return 'resources';
    if (a === 'teacher') return 'teacher';
    return '';
  }
  function setNav() { var k = navKey(); document.querySelectorAll('.nav a').forEach(function (a) { var on = a.dataset.nav === k; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  window.IFNAV = setNav;
  window.addEventListener('hashchange', function () { setTimeout(setNav, 0); });
  function cleanup() { stopFns.forEach(function (f) { try { f(); } catch (e) {} }); stopFns = []; }

  /* ---------------- apps (existing IELTS tools) ---------------- */
  var APPS = [
    { slug: 'ielts-vocabulary', path: '/app/?embed=1#/course/cvi-ielts', name: 'Cambridge Vocabulary for IELTS', tag: 'Study · vocabulary course', desc: 'The coursebook unit by unit: words, a reading, a listening, speaking and a unit check, plus 5 mock tests.' },
    { slug: 'if-english-ielts', path: '/a/if-english/courses/IELTS/index.html', name: 'IELTS Grammar & Games', tag: 'Grammar · games', desc: '12 grammar topics with rule sheets and quizzes, and team word games: Alias, Charades and Taboo.' },
    { slug: 'band9-lexis', path: '/a/band9-lexis/index.html', name: 'Band 9 Lexis', tag: 'Daily words · Band 7+', desc: 'Ten minutes a day of higher-level vocabulary for writing and speaking.' },
    { slug: 'ielts-speaking', path: '/a/ielts-speaking/index.html', name: 'IELTS Speaking Lab', tag: 'Speaking practice', desc: '12 topics, cue cards and a full mock speaking test.', hidden: true }   // now the Speaking tab of the Studio; kept so old links still open
  ];
  function openApp(slug) {
    var a = APPS.filter(function (x) { return x.slug === slug; })[0];
    if (!a) return go('#/');
    var p = $('#player'), f = $('#pframe');
    p.classList.add('on'); p.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    if (f.getAttribute('src') !== a.path) f.setAttribute('src', a.path);
    $('#ptitle').textContent = a.name; $('#pnew').href = a.path; document.title = a.name + ' · IF Academy';
    stopFns.push(function () { p.classList.remove('on'); p.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; f.removeAttribute('src'); });
  }
  $('#pback').onclick = function () { go('#/resources'); };

  /* ---------------- views ---------------- */
  /* ---------------- what each result is (4 Dec 2026) ----------------
     practice  = one part, one task, one topic (hints and answers allowed)
     test      = a complete, timed test of one skill: Listening/Reading test, the 60-minute Writing paper, a full Speaking test
     full mock = all four skills in one sitting (profile.full, see full.js)
     Listening and Reading are scored with the answer key and the usual band table; Writing and Speaking are AI estimates. */
  function kindOf(a) { return a.mock || (a.skill === 'speaking' && a.part === 0) ? 'test' : 'practice'; }
  function skillOf(a) { return a.skill || 'writing'; }
  function methodOf(a) { return skillOf(a) === 'listening' || skillOf(a) === 'reading' ? 'Answer key' : 'AI-estimated'; }
  function statusOf(a) {
    if (typeof a.band === 'number') return methodOf(a) === 'Answer key' ? 'Scored' : 'AI-estimated band';
    if (a.score != null) return 'Scored (practice, no band)';
    return a.saved || a.late ? 'Saved, not marked' : 'Not marked';
  }
  var SKN = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' };
  /** Latest result of a complete skill test, per skill (practice does not count). Writing: the 60-minute paper (T1 + 2 × T2). */
  function testBands(att) {
    var out = {}, last = function (f) { var l = att.filter(f); return l.length ? l[l.length - 1] : null; };
    ['listening', 'reading'].forEach(function (k) { var a = last(function (a) { return a.skill === k && a.mock && typeof a.band === 'number'; }); out[k] = a ? { band: a.band, at: a.at, id: a.id } : null; });
    var wm = last(function (a) { return skillOf(a) === 'writing' && a.mock && typeof a.band === 'number'; });
    if (wm) { var pair = att.filter(function (a) { return a.mock === wm.mock && typeof a.band === 'number'; }), t1 = pair.filter(function (a) { return a.part === 1; })[0], t2 = pair.filter(function (a) { return a.part === 2; })[0];
      out.writing = { band: t1 && t2 ? half((t1.band + 2 * t2.band) / 3) : wm.band, at: wm.at, mock: wm.mock }; } else out.writing = null;
    var sp = last(function (a) { return a.skill === 'speaking' && a.part === 0 && typeof a.band === 'number'; }); out.speaking = sp ? { band: sp.band, at: sp.at, id: sp.id } : null;
    return out;
  }
  /** The next thing to do, from real results only. No results → a diagnostic test, never an invented weakness. */
  function nextStep(att, prof) {
    var run = window.IFFULL && IFFULL.active();
    if (run) return { href: '#/exam', title: 'Continue Full Mock Exam ' + run.n, why: 'You stopped after ' + run.step + ' of 4 sections. Your exam is waiting.' };
    var wm = lsGet('ielts.mock'); if (wm && wm.status === 'running') return { href: '#/mock/run', title: 'Finish your Writing test', why: 'Your 60-minute Writing paper is still open.' };
    var tb = testBands(att), have = Object.keys(tb).filter(function (k) { return tb[k]; });
    if (!have.length) return { href: '#/lmock/lt1', title: 'Diagnostic: Listening Test 1', why: 'You have no assessed results yet. A first test shows your starting point; Reading Test 1 is a good second step.' };
    var missing = ['listening', 'reading', 'writing', 'speaking'].filter(function (k) { return !tb[k]; });
    if (missing.length) { var m = missing[0], h = { listening: '#/lmock/lt1', reading: '#/rmock/rt1', writing: '#/tests#writing', speaking: '#/tests#speaking' }[m]; return { href: h, title: 'Take a ' + SKN[m] + ' test', why: 'You have results in ' + have.map(function (k) { return SKN[k]; }).join(', ') + '. A ' + SKN[m] + ' test completes your skill profile.' }; }
    var weak = have.sort(function (a, b) { return tb[a].band - tb[b].band; })[0];
    var full = (prof.full || []).filter(function (x) { return typeof x.overall === 'number'; });
    if (!full.length) return { href: '#/exam', title: 'Take your first Full Mock Exam', why: 'You have a result in all four skills. A full mock shows how you do across a whole test day.' };
    return { href: { listening: '#/listening', reading: '#/reading', writing: '#/writing', speaking: '#/speaking' }[weak], title: 'Practise ' + SKN[weak], why: 'Your lowest latest test result is ' + SKN[weak] + ' (' + band(tb[weak].band) + ').' };
  }
  /* IF IELTS EDGE tips (25 Dec 2026): shown on Overview, Skill Practice and Study Resources only, never in tests or mock exams */
  var TIPS_CARD = '<a class="card" href="/a/ielts/tips/"><span class="tag">Strategies · all four skills</span><h3>IF IELTS EDGE tips</h3><p>36 short strategy cards with a common trap and a quick practice task on each. For lessons and self-study.</p><span class="go">Open the tips →</span></a>';
  function entryCards() {
    return '<section class="section"><div class="grid">' +
      '<a class="card" href="#/practice"><span class="tag">Learn and improve</span><h3>1 · Practise a skill</h3><p>One part, task or topic at a time, with hints, explanations, transcripts and retries. Saved as practice.</p><span class="go">Skill Practice →</span></a>' +
      '<a class="card" href="#/tests"><span class="tag">Assess one skill</span><h3>2 · Take a skill test</h3><p>A complete, timed Listening, Reading, Writing or Speaking test. No hints; the result comes after you submit.</p><span class="go">Skill Tests →</span></a>' +
      '<a class="card" href="#/exam"><span class="tag">All four skills</span><h3>3 · Start a full mock exam</h3><p>Listening, Reading, Writing and Speaking in one sitting, about 2 h 45 min, with one overall estimated band.</p><span class="go">Full Mock Exams →</span></a>' +
      TIPS_CARD + '</div></section>';
  }
  function vHome() {
    setNav();
    var att = (ME && ME.attempts) || [], dash = '';
    if (USER && role()) {
      var nx = nextStep(att, ME.profile), fb = att.filter(function (a) { return typeof a.band === 'number' && (skillOf(a) === 'writing' || a.skill === 'speaking'); }).slice(-1)[0];
      var fbH = fb ? '<a class="card" href="#/report/' + fb.id + '" style="min-height:0"><span class="tag">Recent feedback · ' + esc(when(fb.at)) + '</span><h3 style="font-size:17px">' + esc(fb.title || SKN[skillOf(fb)]) + '</h3><p>' + SKN[skillOf(fb)] + ' · AI-estimated practice band ' + band(fb.band) + '. Open the report for corrections and the next step.</p><span class="go">Open feedback →</span></a>'
        : '<div class="card" style="min-height:0"><span class="tag">Recent feedback</span><p>Feedback appears here after your first marked essay or speaking test.</p></div>';
      dash = '<section class="section">' + ladderHtml(false) + '</section>' +
        '<section class="section"><div class="grid"><div class="card" style="min-height:0;border:2px solid var(--gold,#b08a3e)"><span class="tag">Next recommended activity</span><h3 style="font-size:19px">' + esc(nx.title) + '</h3><p>' + esc(nx.why) + '</p><a class="btn gold" href="' + nx.href + '" style="align-self:flex-start">Continue learning →</a></div>' + fbH + '</div></section>';
    } else if (!USER) {
      dash = '<section class="section"><div class="card" style="flex-direction:row;flex-wrap:wrap;align-items:center;gap:16px"><div style="flex:1;min-width:240px"><h3>Create your IELTS account</h3><p>IF students register with their class code. Your results and progress are saved to your account on any device.</p></div><div class="row"><a class="btn gold" href="#/register">Create account</a><a class="btn ghost" href="#/login">Sign in</a></div></div></section>';
    }
    view.innerHTML = '<section class="hero" style="padding-bottom:4px"><div class="eyebrow">IF Academy · Academic IELTS</div><h1>IELTS Centre</h1>' +
      '<p class="lead">Practise each skill, test one skill at a time, or sit a full mock exam. Our tests are original, written in the IELTS format; results are estimates, not official IELTS scores.</p>' +
      (staff() && !PREVIEW ? '<div class="row" style="margin-top:12px"><button class="btn ghost sm" id="pv">👁 Preview as student</button><a class="btn ghost sm" href="#/teacher">Students</a></div>' : '') + '</section>' +
      dash + entryCards();
    var pv = $('#pv'); if (pv) pv.onclick = function () { setPreview(true); };
  }
  function vPractice() {
    setNav();
    var c = function (tag, h, p, links) { return '<div class="card"><span class="tag">' + tag + '</span><h3>' + h + ' <span class="badge">Practice</span></h3><p>' + p + '</p><div class="row" style="margin-top:auto;gap:6px">' + links.map(function (l, i) { return '<a class="btn ' + (i ? 'ghost ' : '') + 'sm" href="' + l[1] + '">' + l[0] + '</a>'; }).join('') + '</div></div>'; };
    view.innerHTML = '<section class="hero"><div class="eyebrow">Learn and improve</div><h1>Skill Practice</h1><p class="lead">Work on one part, task, topic or question type at a time. Practice has hints, explanations, transcripts and retries, and it is saved separately from your tests.</p></section>' +
      '<section class="section"><div class="grid">' +
      c('Listening · by part', 'Listening', 'Practise one part (forms, maps, discussions, lectures). Replay the recording and read the transcript after checking.', [['Choose a part', '#/listening']]) +
      c('Reading · by passage', 'Reading', 'One passage at a time with every question type. Check your answers and read why each answer is right.', [['Choose a passage', '#/reading']]) +
      c('Writing · Task 1 & 2', 'Writing', 'One chart, map or essay at a time, with key features, a plan, useful phrases and a model answer. Marked with an AI-estimated practice band.', [['Task 1', '#/writing/task1'], ['Task 2', '#/writing/task2']]) +
      c('Speaking · Parts 1–3', 'Speaking', 'Answer one part on a topic out loud. You get an AI-estimated practice band and corrections.', [['Choose a topic', '#/speaking']]) +
      c('By IELTS topic', 'Practice by topic', 'Pick one of 20 IELTS topics: learn its key words, then answer Speaking and Writing questions on it.', [['Choose a topic', '#/topics']]) +
      c('Vocabulary · 1,000+ words', 'IELTS Vocabulary', 'Over 1,000 IELTS words in 20 topics with meanings, examples and Russian. Flashcards, quiz, gap-fill and spelling.', [['Start learning', '#/vocab']]) +
      TIPS_CARD + '</div></section>' +
      '<section class="section"><div class="sec-head"><div><h2>More study</h2><p>Vocabulary, grammar and lessons are in <a href="#/resources">Study Resources</a>.</p></div></div></section>';
  }
  async function vTests() {
    setNav();
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span> Loading…</p>';
    var L = await (await fetch('data/listening.json?v=20261211')).json(), R = await (await fetch('data/reading.json?v=20261211')).json(); await loadSpeak();
    var att = (ME && ME.attempts) || [], tb = testBands(att);
    var lastOf = function (sk, id) { var l = att.filter(function (a) { return a.skill === sk && a.mock === id && typeof a.band === 'number'; }); return l.length ? l[l.length - 1] : null; };
    var list = function (tests, sk, base) { return '<div class="task-list">' + tests.map(function (t) { var r = lastOf(sk, t.id); return '<a class="task" href="' + base + t.id + '"><div><span class="id">' + esc(t.id.toUpperCase()) + '</span><b>' + esc(t.name) + '</b><span class="k">' + (sk === 'listening' ? '4 parts · 40 questions · about 30 min' : '3 passages · 40 questions · 60 min') + '</span></div>' + (r ? '<div class="best"><span>Last</span><strong>' + band(r.band) + '</strong></div>' : '') + '<span class="go">Start →</span></a>'; }).join('') + '</div>'; };
    /* Director, 11 Dec 2026: the Writing tests are listed like the Reading and Listening tests (Task 1 + Task 2 each) */
    await loadBank(); var run = lsGet('ielts.mock');
    var wlist = function () { return '<div class="task-list">' + wTests().map(function (w) {
      var r = wLast(w), open = run && run.status === 'running' && run.wt === w.id;
      return '<a class="task" href="#/mock/' + w.id + '"><div><span class="id">' + w.id.toUpperCase() + '</span><b>' + esc(w.name) + '</b><span class="k">Task 1: ' + esc(w.t1.title) + ' · Task 2: ' + esc(w.t2.title) + ' · 60 min</span></div>' +
        (open ? '<div class="best"><span>Open</span><strong>Continue →</strong></div>' : r != null ? '<div class="best"><span>Last</span><strong>' + band(r) + '</strong></div>' : '<span class="k" style="white-space:nowrap">Start →</span>') + '</a>'; }).join('') + '</div>'; };
    var sec = function (id, h, rules, inner) { return '<section class="section" id="' + id + '"><div class="sec-head"><div><h2>' + h + '</h2><p>' + rules + '</p></div></div>' + inner + '</section>'; };
    view.innerHTML = '<section class="hero"><div class="eyebrow">Assess one skill</div><h1>Skill Tests</h1><p class="lead">A complete, timed test of one skill. There are no hints or answers during the test; your score and feedback come after you submit. Results are kept apart from practice and from full mock exams.</p>' +
      '<div class="stats" style="margin-top:14px">' + ['listening', 'reading', 'writing', 'speaking'].map(function (k) { return '<div class="stat"><span>' + SKN[k] + ' · latest test</span><b>' + band(tb[k] && tb[k].band) + '</b></div>'; }).join('') + '</div></section>' +
      sec('listening', 'Listening tests', 'About 30 minutes, 4 recordings, 40 questions. Each recording plays once, with reading time before each part and 2 minutes to check at the end (as in IELTS on computer). Scored with the answer key; the band comes from the usual conversion table.', list(L.tests, 'listening', '#/lmock/')) +
      sec('reading', 'Reading tests', '60 minutes, 3 passages, 40 questions. Scored with the answer key; the band comes from the usual Academic conversion table.', list(R.tests, 'reading', '#/rmock/')) +
      sec('writing', 'Writing tests', '60 minutes for Task 1 (150+ words, about 20 min) and Task 2 (250+ words, about 40 min). Submitted automatically when time runs out. Marked by AI on the four official criteria: an AI-estimated practice band, not an examiner\'s score.', wlist()) +
      sec('speaking', 'Speaking tests', '11–14 minutes: Part 1 interview, Part 2 long turn (1 minute to prepare, up to 2 minutes to speak), Part 3 discussion. Needs a microphone and Chrome, Edge or Safari. AI-estimated practice band.', '<div class="row" style="gap:6px;flex-wrap:wrap">' + SBANK.topics.map(function (t) { return '<a class="btn ghost sm" href="#/speak/' + t.id + '/full">' + esc(t.name) + '</a>'; }).join('') + '</div>');
    if (location.hash.indexOf('#', 1) > 0) { var el = document.getElementById(location.hash.split('#')[2]); if (el) el.scrollIntoView(); }
  }
  function vResources() {
    setNav();
    view.innerHTML = '<section class="hero"><div class="eyebrow">Study Resources</div><h1>Study Resources</h1><p class="lead">Courses, vocabulary, grammar and games that support your IELTS preparation.</p></section>' +
      '<section class="section"><div class="grid">' +
      '<a class="card" href="/app/ielts/"><span class="tag">Lessons · IF IELTS app</span><h3>IELTS lessons</h3><p>The IELTS course lesson by lesson, with the slides used in class.</p><span class="go">Open →</span></a>' +
      TIPS_CARD + APPS.filter(function (a) { return !a.hidden; }).map(function (a) { return '<a class="card" href="#/app/' + a.slug + '"><span class="tag">' + esc(a.tag) + '</span><h3>' + esc(a.name) + '</h3><p>' + esc(a.desc) + '</p><span class="go">Open →</span></a>'; }).join('') +
      '</div></section>' +
      '<section class="section"><div class="sec-head"><div><h2>Official free samples</h2><p>Real IELTS papers are copyrighted, so our tasks are original, written in the IELTS format. For official sample questions, use the free materials from the test owners.</p></div></div>' +
      '<div class="row"><a class="btn ghost sm" href="https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test" target="_blank" rel="noopener">IELTS.org samples ↗</a><a class="btn ghost sm" href="https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-practice-tests/writing" target="_blank" rel="noopener">British Council practice ↗</a></div></section>';
  }

  function formPanel(title, sub, inner) { return '<div class="panel"><h2>' + title + '</h2><p class="sub">' + sub + '</p>' + inner + '</div>'; }
  function showErr(el, msg) { var e = $('.err', el) || $('.ok-msg', el); if (e) e.remove(); var d = document.createElement('div'); d.className = 'err'; d.textContent = msg; el.appendChild(d); }
  function showOk(el, msg) { var e = $('.err', el) || $('.ok-msg', el); if (e) e.remove(); var d = document.createElement('div'); d.className = 'ok-msg'; d.textContent = msg; el.appendChild(d); }
  function authMsg(e) {
    var m = String((e && e.message) || e || '');
    if (/identity.*not.*enabled|MissingIdentity|404/i.test(m) || (e && e.name === 'MissingIdentityError')) return 'Accounts are not switched on for this website yet. Please tell your teacher.';
    if (/invalid_grant|Invalid login|No user found|password/i.test(m) && !/at least/i.test(m)) return 'That email and password do not match. Check them and try again.';
    if (/not confirmed|confirm/i.test(m)) return 'Please confirm your email first: open the link we sent you, then sign in.';
    if (/already registered|exists/i.test(m)) return 'An account with this email already exists. Sign in instead, or reset your password.';
    if (/at least|weak|short/i.test(m)) return 'Choose a password with at least 8 characters.';
    if (/network|fetch/i.test(m)) return 'No connection. Check your internet and try again.';
    return m || 'Something went wrong. Please try again.';
  }
  function afterAuth() { var n = lsGet('ielts.next'); lsSet('ielts.next', null); go(n && n.indexOf('#/login') < 0 && n.indexOf('#/register') < 0 ? n : '#/'); }

  function vLogin() {
    setNav('');
    view.innerHTML = formPanel('Sign in', 'Use the email and password from your IELTS Centre account.',
      '<form id="f" novalidate><label class="f" for="em">Email</label><input class="inp" id="em" type="email" autocomplete="email" required>' +
      '<label class="f" for="pw">Password</label><input class="inp" id="pw" type="password" autocomplete="current-password" required>' +
      '<button class="btn" type="submit">Sign in</button></form><p class="alt"><a href="#/forgot">Forgot password?</a> · New here? <a href="#/register">Create an account</a></p>');
    $('#f').onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, b = $('button', f);
      b.disabled = true; b.innerHTML = '<span class="spin"></span> Signing in';
      try { await ID.login($('#em').value.trim(), $('#pw').value); await loadMe(); header(); if (!role()) go('#/activate'); else afterAuth(); }
      catch (e) { showErr(f, authMsg(e)); b.disabled = false; b.textContent = 'Sign in'; }
    };
  }
  function vRegister() {
    setNav('');
    view.innerHTML = formPanel('Create your account', 'For IF Academy students. You need the class code from your teacher.',
      '<form id="f" novalidate><label class="f" for="nm">Full name</label><input class="inp" id="nm" autocomplete="name" required>' +
      '<label class="f" for="em">Email</label><input class="inp" id="em" type="email" autocomplete="email" required>' +
      '<label class="f" for="pw">Password</label><input class="inp" id="pw" type="password" autocomplete="new-password" minlength="8" required><p class="hint">At least 8 characters.</p>' +
      '<label class="f" for="cc">Class code</label><input class="inp" id="cc" autocomplete="off" required><p class="hint">Your IELTS class code from your teacher.</p>' +
      '<button class="btn" type="submit">Create account</button></form><p class="alt">Already have an account? <a href="#/login">Sign in</a></p>');
    $('#f').onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, b = $('button', f);
      var name = $('#nm').value.trim(), em = $('#em').value.trim(), pw = $('#pw').value, cc = $('#cc').value.trim();
      if (!name || !em || !cc) return showErr(f, 'Please fill in every field.');
      if (pw.length < 8) return showErr(f, 'Choose a password with at least 8 characters.');
      b.disabled = true; b.innerHTML = '<span class="spin"></span> Creating account';
      try {
        var u = await ID.signup(em, pw, { full_name: name });
        lsSet('ielts.pending', { code: cc, name: name });
        if (u && u.confirmedAt) {
          await ID.login(em, pw);
          await loadMe(); header();
          try { await activate(cc, name); }
          catch (e2) { toast(e2.code === 'code' ? 'Account created, but that class code is not right. Enter it again.' : 'Account created. Now enter your class code.'); return go('#/activate'); }
          lsSet('ielts.pending', null);
          await loadMe(); header(); toast('Account created'); afterAuth();
        } else {
          f.innerHTML = '<div class="ok-msg">Almost done. We sent a confirmation link to <b>' + esc(em) + '</b>. Open it on this device to finish creating your account.</div>';
        }
      } catch (e) {
        b.disabled = false; b.textContent = 'Create account';
        showErr(f, authMsg(e));
      }
    };
  }
  async function activate(code, name) { var r = await api('activate', { method: 'POST', body: { code: code, name: name } }); return r.profile; }
  function vActivate() {
    setNav('');
    if (!USER) return go('#/login');
    if (role()) return afterAuth();
    var pend = lsGet('ielts.pending') || {};
    view.innerHTML = formPanel('Enter your class code', 'One last step: this links your account to IF Academy so your work can be marked.',
      '<form id="f" novalidate><label class="f" for="nm">Full name</label><input class="inp" id="nm" value="' + esc(pend.name || USER.name || '') + '" required>' +
      '<label class="f" for="cc">Class code</label><input class="inp" id="cc" value="' + esc(pend.code || '') + '" autocomplete="off" required><button class="btn" type="submit">Continue</button></form>');
    $('#f').onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, b = $('button', f);
      b.disabled = true; b.innerHTML = '<span class="spin"></span> Checking';
      try { await activate($('#cc').value.trim(), $('#nm').value.trim()); lsSet('ielts.pending', null); await loadMe(); header(); toast('Welcome to the IELTS Centre'); afterAuth(); }
      catch (e) { b.disabled = false; b.textContent = 'Continue'; showErr(f, e.code === 'code' ? 'That code is not right. Check it with your teacher.' : 'Could not check the code. Please try again.'); }
    };
  }
  function vForgot() {
    setNav('');
    view.innerHTML = formPanel('Reset your password', 'We will email you a link to choose a new password.',
      '<form id="f" novalidate><label class="f" for="em">Email</label><input class="inp" id="em" type="email" autocomplete="email" required><button class="btn" type="submit">Send reset link</button></form><p class="alt"><a href="#/login">Back to sign in</a></p>');
    $('#f').onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, b = $('button', f); b.disabled = true;
      try { await ID.requestPasswordRecovery($('#em').value.trim()); showOk(f, 'If that email has an account, a reset link is on its way. Check your inbox and spam folder.'); }
      catch (e) { showErr(f, authMsg(e)); }
      b.disabled = false;
    };
  }
  function vReset() {
    setNav('');
    if (!RECOVERY) return go('#/forgot');
    view.innerHTML = formPanel('Choose a new password', 'Enter a new password for your account.',
      '<form id="f" novalidate><label class="f" for="pw">New password</label><input class="inp" id="pw" type="password" autocomplete="new-password" minlength="8" required><button class="btn" type="submit">Save password</button></form>');
    $('#f').onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, pw = $('#pw').value;
      if (pw.length < 8) return showErr(f, 'Choose a password with at least 8 characters.');
      try { await ID.recoverPassword(RECOVERY, pw); RECOVERY = null; await loadMe(); header(); toast('Password saved'); go(role() ? '#/' : '#/activate'); }
      catch (e) { showErr(f, 'This reset link has expired. Request a new one.'); }
    };
  }

  /* ---------- writing list ---------- */
  function bestByTask() {
    var best = {};
    ((ME && ME.attempts) || []).forEach(function (a) { if (typeof a.band === 'number' && (!best[a.task] || a.band > best[a.task])) best[a.task] = a.band; });
    return best;
  }
  async function vWriting(tab) {
    setNav('writing');
    await loadBank();
    tab = tab === 'task1' ? 'task1' : 'task2';
    var best = bestByTask(), list = BANK[tab];
    view.innerHTML = '<section class="hero"><div class="eyebrow">Writing · AI-estimated practice band</div><h1>Writing practice</h1>' +
      '<p class="lead">Choose a task. While you write, a live band estimate updates each time you pause; submit for a full report with corrections and a model answer.</p>' +
      '<div class="row" style="margin-top:16px"><a class="btn gold" href="#/mock">Take a full mock test (60 min)</a><a class="btn ghost" href="/app/ielts/">IELTS lessons in the IF IELTS app</a></div></section>' +
      '<div class="filters" role="group"><button data-t="task1" aria-pressed="' + (tab === 'task1') + '">Task 1 · Charts (' + BANK.task1.length + ')</button><button data-t="task2" aria-pressed="' + (tab === 'task2') + '">Task 2 · Essays (' + BANK.task2.length + ')</button></div>' +
      '<div class="task-list">' + list.map(function (t) {
        return '<a class="task" href="#/write/' + t.id + '"><div><span class="id">' + t.id + ' · ' + esc(KIND[t.kind] || t.kind) + '</span><b>' + esc(t.title) + '</b><span class="k">' + (tab === 'task1' ? '20 min · 150+ words' : '40 min · 250+ words') + '</span></div>' +
          (best[t.id] != null ? '<div class="best"><span>Best</span><strong>' + band(best[t.id]) + '</strong></div>' : '') + '</a>';
      }).join('') + '</div>';
    view.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { go('#/writing/' + b.dataset.t); }; });
  }

  /* ---------- live scorer used by practice and mock ---------- */
  function liveBox(part) {
    var n = critNames(part);
    return '<div class="live" aria-live="polite"><div class="live-head"><div class="big" data-o>–</div><div class="lbl"><b>Live band estimate</b><span data-s>Starts after 50 words. Updates when you pause.</span></div><span class="pulse" data-p></span></div>' +
      '<div class="crit">' + Object.keys(n).map(function (k) { return '<div><span>' + n[k] + '</span><b data-c="' + k + '">–</b></div>'; }).join('') + '</div><p class="tip" data-tip hidden></p></div>' +
      '<button class="livepill" type="button" data-pill>Live band <b>–</b></button>';
  }
  function makeLive(box, taskId, getText, enabled) {
    var last = '', lastWords = 0, inflight = false, timer = null, dead = false;
    function set(sel, v) { var e = box.querySelector(sel); if (e) e.textContent = v; }
    async function run() {
      if (dead || inflight || !enabled()) return;
      var text = getText(), n = words(text);
      if (n < 50 || text === last || (lastWords && Math.abs(n - lastWords) < 40)) return;
      inflight = true; box.querySelector('[data-p]').classList.add('on'); set('[data-s]', 'Updating…');
      try {
        var r = (await api('score', { method: 'POST', body: { taskId: taskId, text: text, mode: 'live' } })).result;
        if (dead) return;
        last = text; lastWords = n;
        set('[data-o]', band(r.overall));
        var pill = box.parentNode.querySelector('[data-pill] b'); if (pill) pill.textContent = band(r.overall);
        Object.keys(r.criteria).forEach(function (k) { set('[data-c="' + k + '"]', band(r.criteria[k].band)); });
        set('[data-s]', 'Based on ' + r.words + ' words · ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }));
        var tip = box.querySelector('[data-tip]'); tip.hidden = !r.tip; tip.textContent = r.tip || '';
      } catch (e) {
        if (e.code === 'quota') { set('[data-s]', 'Daily live checks used up. Submit for your full report.'); dead = true; }
        else if (e.code === 'members') { set('[data-s]', 'Live scores are part of full access. Your draft is saved.'); dead = true; }
        else if (e.code === 'activate' || e.status === 401) { set('[data-s]', 'Sign in to see live scores.'); dead = true; }
        else set('[data-s]', 'Live score unavailable just now. Keep writing.');
      } finally { inflight = false; box.querySelector('[data-p]').classList.remove('on'); }
    }
    var pillBtn = box.parentNode.querySelector('[data-pill]');
    if (pillBtn) pillBtn.onclick = function () { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    return {
      poke: function () { clearTimeout(timer); timer = setTimeout(run, 2500); },
      stop: function () { dead = true; clearTimeout(timer); }
    };
  }

  // keep the writing on the server even when it can't be marked (late, short, no full access, daily limit, AI error)
  async function keepWriting(taskId, text, extra) {
    if (!String(text || '').trim()) return null;
    try { return (await api('keep', { method: 'POST', body: Object.assign({ taskId: taskId, text: text }, extra || {}) })).attempt; } catch (e) { return null; }
  }
  function lateNote(a) { return a && a.late ? ' <span class="badge" style="background:#fbe3d6;color:#8a3b12">Late ' + a.late + ' min</span>' : ''; }
  /* Language bank (director, 11 Dec 2026): in Skill Practice every Task 1 chart, map or process and every Task 2 essay has its
     own language bank, one tap away beside the task. Tapping a phrase puts it into the answer at the cursor. Not shown in tests. */
  var KLANG = {
    line: [['Trends', ['rose steadily', 'increased sharply', 'fell gradually', 'declined dramatically', 'fluctuated', 'remained stable', 'levelled off']], ['Points', ['peaked at', 'reached a low of', 'stood at', 'overtook', 'a gradual rise in', 'a sharp fall in']]],
    bar: [['Comparing', ['the highest', 'the lowest', 'compared with', 'twice as many as', 'slightly more than', 'by far the largest']], ['Change between years', ['rose from … to …', 'fell by …', 'remained the same', 'more than doubled']]],
    pie: [['Proportions', ['accounted for', 'made up', 'the largest share', 'a quarter', 'nearly half', 'just under a third', 'the smallest proportion']], ['Comparing charts', ['rose from …% to …%', 'halved', 'remained unchanged', 'in contrast']]],
    table: [['Comparing figures', ['the highest figure', 'the lowest figure', 'compared with', 'respectively', 'whereas', 'in contrast']], ['Change', ['rose from … to …', 'fell to', 'remained stable', 'nearly doubled']]],
    process: [['Sequence', ['First,', 'Next,', 'After that,', 'Once …,', 'At the following stage,', 'Finally,']], ['Passive verbs', ['is collected', 'is transported to', 'is heated', 'is then', 'is packed', 'is distributed']]],
    map: [['Changes', ['was demolished', 'was replaced by', 'was converted into', 'was extended', 'to make way for', 'remained unchanged']], ['Location', ['to the north of', 'in the south-east corner', 'next to', 'opposite', 'along the river']]]
  };
  var ELANG = {
    opinion: [['Your opinion', ['I strongly believe that', 'In my view,', 'I partly agree with this view because', 'I disagree that']]],
    discussion: [['Both views', ['Some people argue that', 'Those who disagree believe that', 'On the one hand,', 'On the other hand,', 'In my opinion,']]],
    advantages: [['Advantages and disadvantages', ['One major advantage is that', 'Another benefit is', 'A significant drawback is', 'However, the disadvantages']]],
    problem_solution: [['Causes and solutions', ['One of the main causes is', 'This is largely because', 'One effective solution would be to', 'Governments could']]],
    two_part: [['Answering both questions', ['There are several reasons for this.', 'Firstly,', 'In answer to the second question,', 'One way to address this is']]]
  };
  var LINKERS = ['Furthermore,', 'However,', 'For example,', 'As a result,', 'In addition,', 'Nevertheless,', 'In conclusion,'];
  function langBank(t) {
    var p = partOf(t.id), L = t.lang || {}, chips = function (a, cls) { return '<div class="lb-chips">' + a.map(function (x) { return '<button type="button" class="lb-chip' + (cls ? ' ' + cls : '') + '" data-ins="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>'; };
    var sec = function (h, inner) { return '<div class="lb-sec"><h4>' + h + '</h4>' + inner + '</div>'; };
    var h = '<p class="lb-tip">Tap a word or sentence to add it to your answer.</p>';
    if (p === 1) {
      if (L.open) h += sec('1 · Introduction <small>paraphrase the question</small>', chips([L.open], 'lb-sent'));
      if (L.overview) h += sec('2 · Overview <small>the main trends, no numbers</small>', chips([L.overview, 'Overall, it is clear that', 'In general,'], 'lb-sent'));
      if (L.words) h += sec('Words for this ' + (KIND[t.kind] || 'task').toLowerCase(), chips(L.words));
      (KLANG[t.kind] || []).forEach(function (g) { h += sec(g[0], chips(g[1])); });
      if (L.sentences) h += sec('3 · Details <small>model sentences with the numbers</small>', chips(L.sentences, 'lb-sent'));
    } else {
      if (L.words || t.phrases) h += sec('Topic vocabulary', chips((L.words || []).concat(t.phrases || []).filter(function (x, i, all) { var k = x.toLowerCase().replace(/^(a|an|the) /, ''); return all.findIndex(function (y) { return y.toLowerCase().replace(/^(a|an|the) /, '') === k; }) === i; })));
      if (L.starters) h += sec('Sentence starters for this essay', chips(L.starters, 'lb-sent'));
      (ELANG[t.kind] || []).forEach(function (g) { h += sec(g[0], chips(g[1], 'lb-sent')); });
      h += sec('Linking words', chips(LINKERS));
    }
    return h;
  }
  function qPanel(t) {
    var p = partOf(t.id), extra = '';
    if (p === 1) extra = IELTSChart(t);
    // planning help (from the former IELTS Studio, 4 Dec 2026): a plan, ideas and useful phrases for Task 2, key features for Task 1
    var ul = function (l) { return '<ul class="list" style="margin:6px 0 0">' + l.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; };
    var help = '';
    if (p === 2 && (t.plan || t.ideas || t.phrases)) help = '<details class="model"><summary>Plan, ideas and useful phrases</summary><div>' + (t.plan ? '<b>Plan</b>' + ul(t.plan) : '') + (t.ideas ? '<b style="display:block;margin-top:10px">Ideas</b>' + ul(t.ideas) : '') + (t.phrases ? '<b style="display:block;margin-top:10px">Useful phrases</b>' + ul(t.phrases) : '') + '</div></details>';
    if (p === 1 && t.features && t.features.length) help = '<details class="model"><summary>Key features to report</summary><div>' + ul(t.features) + '</div></details>';
    return '<div class="eyebrow">' + (p === 1 ? 'Writing Task 1' : 'Writing Task 2') + ' · ' + esc(KIND[t.kind] || '') + '</div><h3 style="margin:6px 0 10px">' + esc(t.title) + '</h3><p class="q">' + esc(t.prompt) + '</p>' + extra + help;
  }

  function membersBox(where) {
    var d = where.querySelector('.members-box') || document.createElement('div');
    d.className = 'members-box'; d.style.cssText = 'margin-top:12px;padding:12px 14px;border-radius:12px;background:#fbf3df;border:1px solid #ecd9a8;color:#5c4511;font-size:14.5px;line-height:1.45';
    d.innerHTML = '<b style="display:block;margin-bottom:2px">Your answer is saved. AI marking needs full access.</b>IF Academy students: ask your teacher to confirm your account, or enter your class code. Then press Submit again. <a href="/me/#/upgrade" style="font-weight:700;color:inherit">Open My account →</a>';
    where.appendChild(d);
  }
  async function vWrite(id) {
    setNav('writing');
    await loadBank();
    var t = task(id); if (!t) return go('#/writing');
    if (needAccount('#/write/' + id)) return;
    var p = partOf(id), min = p === 1 ? 150 : 250, key = 'ielts.draft.' + id;
    var draft = lsGet(key) || { text: '', secs: 0 };
    view.innerHTML = '<div style="margin-top:18px" class="row"><a class="btn ghost sm" href="#/writing/' + (p === 1 ? 'task1' : 'task2') + '">← All tasks</a></div>' +
      '<div class="ws"><aside class="qbox"><div class="lb-tabs" role="tablist"><button type="button" class="on" data-lbt="q">📝 Task</button><button type="button" data-lbt="lb">💬 Language bank</button></div><div data-lbp="q">' + qPanel(t) + '</div><div data-lbp="lb" class="lbank" hidden>' + langBank(t) + '</div></aside><div><div class="editor"><div class="ed-top"><span class="wc"><strong data-wc>0</strong> words · aim for ' + min + '+</span><span class="timer" data-tm>00:00</span></div>' +
      '<textarea class="essay" id="essay" spellcheck="false" autocapitalize="sentences" placeholder="Start writing here…">' + esc(draft.text) + '</textarea>' +
      '<div class="ed-foot"><button class="btn" id="sub">Submit for full marking</button><span class="note">Spell-check is off, as in the real exam. <b>Your writing is saved automatically</b>, even if you leave the page.</span></div></div>' + liveBox(p) + '</div></div>';
    var ta = $('#essay'), secs = draft.secs || 0, started = Date.now() - secs * 1000;
    var live = makeLive(view.querySelector('.live'), id, function () { return ta.value; }, function () { return true; });
    function wc() { var n = words(ta.value); view.querySelector('[data-wc]').textContent = n; }
    var tick = setInterval(function () {
      secs = Math.floor((Date.now() - started) / 1000);
      view.querySelector('[data-tm]').textContent = String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0');
    }, 1000);
    view.querySelectorAll('[data-lbt]').forEach(function (b) { b.onclick = function () { var k = b.dataset.lbt; lsSet('ielts.lbt', k); view.querySelectorAll('[data-lbt]').forEach(function (x) { x.classList.toggle('on', x === b); }); view.querySelectorAll('[data-lbp]').forEach(function (x) { x.hidden = x.dataset.lbp !== k; }); }; });
    if (lsGet('ielts.lbt') === 'lb') { var lbb = view.querySelector('[data-lbt="lb"]'); if (lbb) lbb.click(); }
    view.querySelectorAll('[data-ins]').forEach(function (b) { b.onclick = function () {
      var x = b.dataset.ins, a = ta.selectionStart != null ? ta.selectionStart : ta.value.length, z = ta.selectionEnd != null ? ta.selectionEnd : a, before = ta.value.slice(0, a), sp = before && !/\s$/.test(before) ? ' ' : '';
      ta.value = before + sp + x + ' ' + ta.value.slice(z); var c = (before + sp + x + ' ').length; ta.focus(); try { ta.setSelectionRange(c, c); } catch (e) {}
      ta.dispatchEvent(new Event('input')); b.classList.add('used');
    }; });
    var saveT = null, typed = false;
    var saveNow = function (srv) { if (!ta.value.trim()) return; lsSet(key, { text: ta.value, secs: secs, at: Date.now() }); sendDraft(id, { text: ta.value, secs: secs }, srv); };
    ta.addEventListener('input', function () { typed = true; wc(); live.poke(); lsSet(key, { text: ta.value, secs: secs, at: Date.now() }); clearTimeout(saveT); saveT = setTimeout(function () { sendDraft(id, { text: ta.value, secs: secs }); }, 300); });
    onLeave = [function () { if (typed) saveNow(true); }];
    stopFns.push(function () { clearInterval(tick); live.stop(); onLeave = []; if (typed) saveNow(true); });
    // a newer copy on the server (another device, or the app closed before the last save reached this device) replaces the local one
    serverDrafts().then(function (D) {
      var sd = D[id]; if (!sd || !sd.text || typed || !document.body.contains(ta)) return;
      if (!draft.text || (sd.at || 0) > (draft.at || 0)) { ta.value = sd.text; secs = sd.secs || secs; started = Date.now() - secs * 1000; wc(); if (words(ta.value) >= 50) live.poke(); }
    });
    wc(); if (words(ta.value) >= 50) live.poke();
    $('#sub').onclick = async function () {
      var n = words(ta.value), b = this;
      if (n < 20) return toast('Write at least a few sentences before submitting.');
      if (n < min && !confirm('You have ' + n + ' words. The minimum is ' + min + ', and short answers lose marks. Submit anyway?')) return;
      b.disabled = true; b.innerHTML = '<span class="spin"></span> Marking… (about 20 seconds)';
      try {
        var r = await api('score', { method: 'POST', body: { taskId: id, text: ta.value, mode: 'final', seconds: secs } });
        lsSet(key, null); typed = false; onLeave = []; sendDraft(id, { clear: true }, true); if (SERVER_DRAFTS) delete SERVER_DRAFTS[id]; stopFns = stopFns.filter(function () { return false; }); clearInterval(tick); live.stop();
        await loadMe(); go('#/report/' + r.attempt.id);
      } catch (e) {
        b.disabled = false; b.textContent = 'Submit for full marking';
        var kept = await keepWriting(id, ta.value, { seconds: secs, why: e.code === 'members' || e.code === 'quota' ? e.code : 'ai' });
        if (e.code === 'members') { lsSet(key, { text: ta.value, secs: secs }); return membersBox(b.parentNode); }
        toast(e.code === 'quota' ? 'You have used today\'s full markings (' + (e.data.limit || '') + '). Your writing is saved for your teacher; try marking again tomorrow.' : kept ? 'Marking failed, but your writing is saved for your teacher. You can try marking again.' : 'Marking failed. Your text is saved on this device; please try again.');
      }
    };
  }

  /* ---------- report ---------- */
  function reportHtml(a, opts) {
    opts = opts || {};
    var r = a.result, t = task(a.taskId), n = critNames(a.part);
    if (!r) {
      var WHY = { late: 'It was handed in late.', short: 'It was too short to mark (under 20 words).', members: 'AI marking needs full access, so it was saved without a band.', quota: 'The daily marking limit was reached, so it was saved without a band.', ai: 'The AI marking did not work at that moment, so it was saved without a band.' };
      return '<div class="report-head"><div class="big"><small>AI-estimated band</small>–</div><div><div class="eyebrow" style="color:var(--gold-soft)">Writing Task ' + a.part + ' · ' + esc(a.title) + lateNote(a) + '</div><p style="margin-top:6px">Your writing is saved and your teacher can see it. ' + esc(WHY[a.saved] || '') + '</p></div></div>' +
        '<section class="section"><h3>Your answer · ' + (a.words || 0) + ' words</h3><div class="essay-view" style="margin-top:8px">' + esc(a.text || '') + '</div>' +
        (t ? '<details class="model"><summary>The question</summary><div>' + esc(t.prompt) + '</div>' + (a.part === 1 ? IELTSChart(t) : '') + '</details>' : '') + '</section>' +
        (opts.teacher ? '' : '<div class="row" style="margin-top:22px"><a class="btn" href="#/write/' + a.taskId + '">Try this task again</a><a class="btn ghost" href="#/progress">My progress</a></div>');
    }
    var h = '<div class="report-head"><div class="big"><small>AI-estimated band</small>' + band(r.overall) + '</div><div><div class="eyebrow" style="color:var(--gold-soft)">Writing Task ' + a.part + ' · ' + esc(a.title) + '</div><p style="margin-top:6px">' + esc(r.summary || '') + '</p><p style="margin-top:6px;font-size:14px">' + a.words + ' words' + (a.seconds ? ' · ' + Math.round(a.seconds / 60) + ' min' : '') + ' · ' + when(a.at) + '</p></div></div>';
    h += '<div class="rcrit">' + Object.keys(n).map(function (k) { var c = r.criteria[k] || {}; return '<div class="card"><span class="tag">' + n[k] + '</span><div class="band">' + band(c.band) + '</div><p>' + esc(c.comment || '') + '</p></div>'; }).join('') + '</div>';
    h += '<p class="hint" style="margin-top:10px">AI-estimated practice band: an AI marker\'s estimate against the four IELTS criteria. It is not an examiner\'s mark or an official IELTS score.</p>';
    if (r.strengths && r.strengths.length) h += '<section class="section"><h3>What went well</h3><ul class="list">' + r.strengths.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>';
    if (r.improve && r.improve.length) h += '<section class="section"><h3>How to raise your band</h3><ul class="list">' + r.improve.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>';
    if (r.corrections && r.corrections.length) h += '<section class="section"><h3>Corrections</h3><div class="corr">' + r.corrections.map(function (c) { return '<div><del>' + esc(c.original) + '</del> → <ins>' + esc(c.better) + '</ins><small>' + esc(c.why) + '</small></div>'; }).join('') + '</div></section>';
    h += '<section class="section"><h3>Your answer</h3><div class="essay-view" style="margin-top:8px">' + esc(a.text || '') + '</div>';
    if (t && t.model) h += '<details class="model"><summary>Band 8+ model answer</summary><div>' + esc(t.model) + '</div></details>';
    if (t) h += '<details class="model"><summary>The question</summary><div>' + esc(t.prompt) + '</div>' + (a.part === 1 ? IELTSChart(t) : '') + '</details>';
    h += '</section>';
    if (!opts.teacher) h += '<div class="row" style="margin-top:22px"><a class="btn" href="#/write/' + a.taskId + '">Try this task again</a><a class="btn ghost" href="#/writing/' + (a.part === 1 ? 'task1' : 'task2') + '">Another task</a><a class="btn ghost" href="#/progress">My progress</a></div>';
    return h;
  }
  async function vReport(id) {
    setNav('writing'); await loadBank();
    if (needAccount('#/report/' + id)) return;
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span> Loading report…</p>';
    try { var a = (await api('attempt/' + id)).attempt; if (a.skill === 'speaking') { setNav('speaking'); view.innerHTML = speakingReportHtml(a); } else if ((a.skill === 'reading' || a.skill === 'listening') && window.IFRL) { setNav(a.skill); view.innerHTML = await IFRL.reportHtml(a); } else view.innerHTML = reportHtml(a); window.scrollTo(0, 0); }
    catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">This report could not be found.</div>'; }
  }

  /* ---------- mock test ---------- */
  function pick(list, avoid) { var c = list.filter(function (t) { return (avoid || []).indexOf(t.id) < 0; }); if (!c.length) c = list; return c[Math.floor(Math.random() * c.length)]; }
  /* Writing tests: Task 1 no. n with Task 2 no. n (WT1–WT24); the other Task 1 charts stay in Skill Practice */
  function wTests() { var n = Math.min(BANK.task1.length, BANK.task2.length), out = []; for (var i = 0; i < n; i++) out.push({ id: 'wt' + (i + 1), name: 'Writing Test ' + (i + 1), t1: BANK.task1[i], t2: BANK.task2[i] }); return out; }
  function wLast(w) {
    var att = (ME && ME.attempts) || [], m2 = att.filter(function (a) { return a.task === w.t2.id && a.mock && typeof a.band === 'number'; }).pop(); if (!m2) return null;
    var m1 = att.filter(function (a) { return a.task === w.t1.id && a.mock === m2.mock && typeof a.band === 'number'; }).pop();
    return m1 ? half((m1.band + 2 * m2.band) / 3) : null;
  }
  async function vMock(wt) {
    setNav('writing'); await loadBank();
    if (needAccount('#/mock' + (wt ? '/' + wt : ''))) return;
    var m = lsGet('ielts.mock'), W = wt ? wTests().filter(function (x) { return x.id === wt; })[0] : null;
    if (!m || m.status !== 'running') { var sm = (await serverDrafts()).mock; if (sm && sm.status === 'running') { m = sm; lsSet('ielts.mock', m); } }
    if (m && m.status === 'running' && (!W || m.wt === W.id)) return vMockRun();
    if (m && m.status === 'running') {
      view.innerHTML = '<section class="hero"><div class="eyebrow">Writing · ' + esc(W.name) + '</div><h1>You have a Writing test open</h1><p class="lead">Finish it first, or close it without marking and start ' + esc(W.name) + '.</p>' +
        '<div class="row" style="margin-top:18px"><a class="btn gold" href="#/mock/run">Continue my open test</a><button class="btn ghost" id="drop">Close it and start ' + esc(W.name) + '</button><a class="btn ghost" href="#/tests#writing">← Writing tests</a></div></section>';
      $('#drop').onclick = function () { if (!confirm('Close the open test? What you wrote there is not marked.')) return; lsSet('ielts.mock', null); vMock(wt); };
      return;
    }
    var done = {}; ((ME && ME.attempts) || []).forEach(function (a) { done[a.task] = 1; });
    view.innerHTML = '<section class="hero"><div class="eyebrow">Writing · Full paper</div><h1>Writing mock test</h1>' +
      '<p class="lead">60 minutes for both tasks, as in the real exam. Spend about 20 minutes on Task 1 and 40 on Task 2. You can switch between them at any time. When time runs out, your answers are submitted automatically.</p>' +
      (W ? '<div class="steps"><span>' + esc(W.name) + '</span><span>Task 1 · ' + esc(W.t1.title) + '</span><span>Task 2 · ' + esc(W.t2.title) + '</span></div>' : '') +
      '<p style="margin-top:8px"><a href="#/tests#writing">← All Writing tests</a></p>' +
      '<div class="steps"><span>Task 1 · 150+ words</span><span>Task 2 · 250+ words</span><span>Marked together · Task 2 counts double</span></div>' +
      '<div class="row" style="margin-top:20px"><button class="btn gold" id="start">Start the 60-minute test</button><label class="switch"><input type="checkbox" id="lv" checked> Show live band estimate</label></div>' +
      '<p class="hint" style="margin-top:10px">Tip: turn the live estimate off for real exam conditions.</p></section>';
    $('#start').onclick = function () {
      var t1 = W ? W.t1 : pick(BANK.task1, Object.keys(done)), t2 = W ? W.t2 : pick(BANK.task2, Object.keys(done));
      lsSet('ielts.mock', { id: 'm' + Date.now().toString(36), wt: W ? W.id : '', t1: t1.id, t2: t2.id, start: Date.now(), dur: 3600, texts: { 1: '', 2: '' }, live: $('#lv').checked, status: 'running' });
      go('#/mock/run');
    };
  }
  async function vMockRun() {
    setNav('writing'); await loadBank();
    if (needAccount('#/mock')) return;
    var m = lsGet('ielts.mock');
    if (!m || m.status !== 'running') return go('#/mock');
    var cur = m.cur || 1;
    function render() {
      var t = task(cur === 1 ? m.t1 : m.t2), min = cur === 1 ? 150 : 250;
      view.innerHTML = '<p class="hint" style="margin:14px 0 6px"><a href="#/tests#writing">← All Writing tests</a> · ' + (m.wt ? 'Writing Test ' + esc(m.wt.slice(2)) + ' · ' : '') + 'your test keeps its time while you are away</p>' + '<div class="steps"><span class="' + (cur === 1 ? 'on' : '') + '" data-go="1" role="button" tabindex="0">Task 1 · <b data-w1>' + words(m.texts[1]) + '</b> words</span><span class="' + (cur === 2 ? 'on' : '') + '" data-go="2" role="button" tabindex="0">Task 2 · <b data-w2>' + words(m.texts[2]) + '</b> words</span></div>' +
        '<div class="ws"><aside class="qbox">' + qPanel(t) + '</aside><div><div class="editor"><div class="ed-top"><span class="wc"><strong data-wc>0</strong> words · aim for ' + min + '+</span><span class="timer" data-tm></span></div>' +
        '<textarea class="essay" id="essay" spellcheck="false" placeholder="Write your answer to Task ' + cur + ' here…">' + esc(m.texts[cur]) + '</textarea>' +
        '<div class="ed-foot">' + (cur === 1 ? '<button class="btn ghost" data-go="2">Go to Task 2 →</button>' : '<button class="btn ghost" data-go="1">← Back to Task 1</button>') + '<button class="btn" id="fin">Finish and submit both</button></div></div>' +
        (m.live ? liveBox(cur) : '') + '</div></div>';
      var ta = $('#essay');
      var live = m.live ? makeLive(view.querySelector('.live'), t.id, function () { return ta.value; }, function () { return true; }) : null;
      function upd() { m.texts[cur] = ta.value; view.querySelector('[data-wc]').textContent = words(ta.value); view.querySelector('[data-w' + cur + ']').textContent = words(ta.value); lsSet('ielts.mock', m); sendDraft('mock', { mock: m }); }
      onLeave = [function () { if (m.status === 'running') sendDraft('mock', { mock: m }, true); }];
      ta.addEventListener('input', function () { upd(); if (live) live.poke(); });
      upd(); if (live && words(ta.value) >= 50) live.poke();
      view.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { if (live) live.stop(); cur = m.cur = +b.dataset.go; lsSet('ielts.mock', m); render(); window.scrollTo(0, 0); }; });
      $('#fin').onclick = function () { if (confirm('Submit both tasks now? You cannot change them afterwards.')) finish(); };
      stopFns.push(function () { if (live) live.stop(); });
    }
    var tick = setInterval(function () {
      var left = Math.max(0, m.dur - Math.floor((Date.now() - m.start) / 1000)), el = view.querySelector('[data-tm]');
      if (el) { el.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0') + ' left'; el.classList.toggle('low', left < 300); }
      if (left <= 0) { clearInterval(tick); toast('Time is up. Submitting your answers.'); finish(); }
    }, 1000);
    stopFns.push(function () { clearInterval(tick); });
    var finishing = false;
    async function finish() {
      if (finishing) return; finishing = true; clearInterval(tick);
      m.status = 'marking'; lsSet('ielts.mock', m); onLeave = []; sendDraft('mock', { clear: true }, true); if (SERVER_DRAFTS) delete SERVER_DRAFTS.mock;
      view.innerHTML = '<div class="panel" style="text-align:center"><h2>Marking your test</h2><p class="sub">Both tasks are being marked against the four criteria. This takes about 30 seconds.</p><span class="spin"></span></div>';
      var secs = Math.min(m.dur, Math.floor((Date.now() - m.start) / 1000)), ids = m.ids || {};
      // late: the student came back (or pressed Finish) after the 60 minutes were over; the writing is still kept
      var lateSecs = Math.max(0, Math.floor((Date.now() - m.start) / 1000) - m.dur - 15);
      try {
        for (var p = 1; p <= 2; p++) {
          var txt = m.texts[p] || '', tid = p === 1 ? m.t1 : m.t2;
          var fresh = lsGet('ielts.mock'); if (fresh && fresh.id === m.id && fresh.ids && fresh.ids[p]) ids[p] = fresh.ids[p];   // another tab already saved it
          if (ids[p] || !txt.trim()) continue;
          if (words(txt) < 20) { var k = await keepWriting(tid, txt, { mockId: m.id, seconds: secs, lateSecs: lateSecs, why: 'short' }); if (k) { ids[p] = k.id; m.ids = ids; lsSet('ielts.mock', m); } continue; }
          var r;
          try { r = await api('score', { method: 'POST', body: { taskId: tid, text: txt, mode: 'final', mockId: m.id, seconds: secs, lateSecs: lateSecs } }); }
          catch (e) {
            var kk = await keepWriting(tid, txt, { mockId: m.id, seconds: secs, lateSecs: lateSecs, why: e.code === 'members' || e.code === 'quota' ? e.code : 'ai' });
            if (kk) { ids[p] = kk.id; m.ids = ids; lsSet('ielts.mock', m); continue; }
            throw e;
          }
          ids[p] = r.attempt.id; m.ids = ids; lsSet('ielts.mock', m);
        }
        m.status = 'done'; m.ids = ids; lsSet('ielts.mock', null); lsSet('ielts.mocks.' + m.id, m);
        await loadMe(); go('#/mockreport/' + m.id);
      } catch (e) {
        m.status = 'running'; lsSet('ielts.mock', m); finishing = false;
        view.innerHTML = '<div class="panel"><h2>Marking failed</h2><p class="sub">' + (e.code === 'members' ? 'AI marking is part of full access. IF Academy students: ask your teacher to confirm your account (or enter your class code in My account). Your answer is saved on this device.' : e.code === 'quota' ? 'You have used today\'s full markings. Your answers are saved: submit again tomorrow.' : 'Your answers are saved on this device. Please try again.') + '</p><button class="btn" id="again">Try again</button></div>';
        $('#again').onclick = finish;
      }
    }
    render();
  }
  async function vMockReport(mid) {
    setNav('writing'); await loadBank();
    if (needAccount('#/progress')) return;
    var att = ((ME && ME.attempts) || []).filter(function (a) { return a.mock === mid; });
    var t1 = att.filter(function (a) { return a.part === 1; })[0], t2 = att.filter(function (a) { return a.part === 2; })[0];
    var b1 = t1 ? t1.band : 0, b2 = t2 ? t2.band : 0, overall = typeof b1 === 'number' || typeof b2 === 'number' ? half(((b1 || 0) + 2 * (b2 || 0)) / 3) : null;
    if (window.IFFULL && IFFULL.done('writing', att.some(function (a) { return typeof a.band === 'number'; }) ? overall : null, mid)) {
      // in a full mock exam the marking stays hidden until the final report
      view.innerHTML = '<section class="hero"><div class="eyebrow">Full mock exam · section submitted</div><h1>Writing submitted</h1><p class="lead">Both tasks are saved and ' + (att.some(function (a) { return typeof a.band === 'number'; }) ? 'marked' : 'stored (marking could not be completed, so Writing will show as not marked)') + '. Scores and feedback for all four sections come together in the final report, after Speaking.</p><p class="hint" style="margin-top:12px">Use the bar at the bottom of the screen to start Speaking when you are ready.</p></section>';
      return;
    }
    view.innerHTML = '<div class="report-head"><div class="big"><small>AI-estimated Writing band</small>' + band(overall) + '</div><div><div class="eyebrow" style="color:var(--gold-soft)">Mock test · ' + when((t2 || t1 || {}).at) + '</div><p style="margin-top:6px">Task 1 scored ' + band(t1 ? b1 : null) + ' and Task 2 scored ' + band(t2 ? b2 : null) + '. In IELTS, Task 2 counts twice as much as Task 1.</p></div></div>' +
      '<div class="grid" style="margin-top:16px">' + [t1, t2].map(function (a, i) {
        return a ? '<a class="card" href="#/report/' + a.id + '"><span class="tag">Task ' + (i + 1) + ' · ' + a.words + ' words' + (a.saved ? ' · not marked' : '') + lateNote(a) + '</span><h3>' + esc(a.title) + '</h3><div style="font-family:var(--serif);font-size:34px;color:var(--navy);font-weight:700">' + band(a.band) + '</div><span class="go">Full report →</span></a>'
          : '<div class="card dim"><span class="tag">Task ' + (i + 1) + '</span><h3>Not answered</h3><p>An unanswered task scores 0.</p></div>';
      }).join('') + '</div><div class="row" style="margin-top:22px"><a class="btn" href="#/mock">Take another mock</a><a class="btn ghost" href="#/progress">My progress</a></div>';
  }

  /* ---------- progress ---------- */
  function trendSvg(att) {
    var pts = att.filter(function (a) { return typeof a.band === 'number' && a.skill === 'writing'; });
    if (pts.length < 2) return '<div class="empty">Your band trend appears here after two marked essays.</div>';
    var W = 680, H = 220, L = 34, R = 10, T = 12, B = 26, n = pts.length;
    var x = function (i) { return L + (W - L - R) * (n === 1 ? 0.5 : i / (n - 1)); }, y = function (b) { return T + (H - T - B) * (1 - (b - 3) / 6); };
    var g = '';
    for (var b = 3; b <= 9; b++) g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(b) + '" y2="' + y(b) + '" stroke="#e4dccd"/><text x="' + (L - 8) + '" y="' + (y(b) + 4) + '" font-size="14" text-anchor="end" fill="#5d6676">' + b + '</text>';
    [1, 2].forEach(function (part) {
      var col = part === 1 ? '#b08a3e' : '#0b1f3a', seq = [];
      pts.forEach(function (a, i) { if (a.part === part) seq.push([x(i), y(Math.max(3, a.band)), a]); });
      if (seq.length > 1) g += '<polyline fill="none" stroke="' + col + '" stroke-width="2.5" points="' + seq.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '"/>';
      seq.forEach(function (p) { g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="' + col + '"><title>' + esc(p[2].title) + ': ' + band(p[2].band) + '</title></circle>'; });
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Writing band trend">' + g + '</svg><div class="ch-legend"><span><i style="background:#0b1f3a"></i>Task 2</span><span><i style="background:#b08a3e"></i>Task 1</span></div>';
  }
  function progressHtml(prof, att, base) {
    var scored = att.filter(function (a) { return typeof a.band === 'number'; });
    var last5 = scored.slice(-5), avg = last5.length ? half(last5.reduce(function (s, a) { return s + a.band; }, 0) / last5.length) : null;
    var best = scored.reduce(function (m, a) { return Math.max(m, a.band); }, 0);
    var sp = scored.filter(function (a) { return a.skill === 'speaking'; }), wr = scored.filter(function (a) { return !a.skill || a.skill === 'writing'; });
    var rl = function (sk) { var all = att.filter(function (a) { return a.skill === sk; }), m = all.filter(function (a) { return typeof a.band === 'number'; }); return { n: all.length, last: m.length ? m[m.length - 1].band : null }; };
    var LI = rl('listening'), RE = rl('reading');
    var crit = { 'Task Ach./Resp.': [], 'Coherence': [], 'Lexis': [], 'Grammar': [] };
    wr.slice(-8).forEach(function (a) { if (!a.criteria) return; var c = a.criteria; crit['Task Ach./Resp.'].push(c.TA != null ? c.TA : c.TR); crit['Coherence'].push(c.CC); crit['Lexis'].push(c.LR); crit['Grammar'].push(c.GRA); });
    var mocks = {}; wr.forEach(function (a) { if (a.mock) (mocks[a.mock] = mocks[a.mock] || []).push(a); });
    var spAvg = sp.length ? half(sp.slice(-3).reduce(function (s, a) { return s + a.band; }, 0) / Math.min(3, sp.length)) : null;
    var wrAvg = wr.length ? half(wr.slice(-5).reduce(function (s, a) { return s + a.band; }, 0) / Math.min(5, wr.length)) : null;
    var h = '<div class="stats"><div class="stat"><span>Essays marked</span><b>' + wr.length + '</b></div><div class="stat"><span>Writing average (last 5)</span><b>' + band(wrAvg) + '</b></div><div class="stat"><span>Speaking tests</span><b>' + sp.length + '</b></div><div class="stat"><span>Speaking average (last 3)</span><b>' + band(spAvg) + '</b></div><div class="stat"><span>Best band</span><b>' + band(best || null) + '</b></div><div class="stat"><span>Writing mocks</span><b>' + Object.keys(mocks).length + '</b></div></div>' +
      '<div class="stats" style="margin-top:10px"><div class="stat"><span>Listening tests &amp; practice</span><b>' + LI.n + '</b></div><div class="stat"><span>Listening band (last mock)</span><b>' + band(LI.last) + '</b></div><div class="stat"><span>Reading tests &amp; practice</span><b>' + RE.n + '</b></div><div class="stat"><span>Reading band (last mock)</span><b>' + band(RE.last) + '</b></div></div>';
    h += '<section class="section"><h3>Band trend</h3><div class="trend">' + trendSvg(att) + '</div></section>';
    h += '<section class="section"><h3>Writing criteria (last 8 essays)</h3><div class="stats" style="margin-top:8px">' + Object.keys(crit).map(function (k) {
      var v = crit[k].filter(function (x) { return typeof x === 'number'; }); var m = v.length ? half(v.reduce(function (s, x) { return s + x; }, 0) / v.length) : null;
      return '<div class="stat"><span>' + k + '</span><b>' + band(m) + '</b></div>';
    }).join('') + '</div></section>';
    // All work, with filters (4 Dec 2026): practice, skill tests and full mock exams are kept apart; each row says how it was assessed.
    var full = (prof.full || []).slice().reverse(), KL = { practice: 'Practice', test: 'Skill test' };
    var rows = att.slice().reverse().map(function (a) {
      var k = kindOf(a), sk = skillOf(a);
      return '<tr data-k="' + k + '"><td>' + when(a.at) + '</td><td><span class="badge' + (k === 'test' ? ' ai' : '') + '">' + KL[k] + '</span></td><td>' + SKN[sk] + ' · ' + (sk === 'writing' ? 'Task ' + a.part + ' · ' : '') + esc(a.title) + lateNote(a) + '</td><td>' + (a.total ? a.score + ' / ' + a.total : (a.words ? a.words + ' words' : '–')) + '</td><td><b>' + band(a.band) + '</b></td><td><small>' + statusOf(a) + (typeof a.band === 'number' && methodOf(a) === 'Answer key' ? ' · Answer key' : '') + '</small></td><td style="white-space:nowrap"><a href="' + base + a.id + '">Report</a>' + (base === '#/report/' ? ' · <button class="linkbtn" data-del="' + a.id + '">Delete</button>' : '') + '</td></tr>';
    }).concat(full.map(function (x) {
      var st = x.overall != null ? 'Completed · all four skills' : x.status === 'in_progress' ? 'In progress' : x.status === 'interrupted' ? 'Interrupted' : 'Submitted · not all four skills';
      return '<tr data-k="full"><td>' + when(x.at) + '</td><td><span class="badge gold">Full mock</span></td><td>Mock Exam ' + x.n + ' · L ' + band(x.bands && x.bands.listening) + ' · R ' + band(x.bands && x.bands.reading) + ' · W ' + band(x.bands && x.bands.writing) + ' · S ' + band(x.bands && x.bands.speaking) + '</td><td>–</td><td><b>' + band(x.overall) + '</b></td><td><small>' + st + '</small></td><td>' + (base === '#/report/' ? '<a href="#/examreport/' + x.id + '">Report</a>' : '') + '</td></tr>';
    }));
    h += '<section class="section"><h3>All work</h3><div class="filters" role="group" aria-label="Show" id="pfilt"><button data-f="all" aria-pressed="true">All</button><button data-f="practice" aria-pressed="false">Practice</button><button data-f="test" aria-pressed="false">Skill tests</button><button data-f="full" aria-pressed="false">Full mock exams</button></div>' +
      (rows.length ? '<div class="tscroll" style="margin-top:8px"><table class="t"><thead><tr><th>Date</th><th>Type</th><th>Task</th><th>Words / score</th><th>Band</th><th>Assessment</th><th></th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>' : '<div class="empty" style="margin-top:8px">No results yet. <a href="#/practice">Start with Skill Practice</a> or <a href="#/tests">take a skill test</a>.</div>') +
      '<p class="hint" style="margin-top:8px">Listening and Reading: answer-key score, band from the usual conversion table. Writing and Speaking: AI-estimated practice band. None of these are official IELTS results. Results from before 4 Dec 2026 are kept unchanged; Writing and Speaking practice done before then is listed as practice.</p></section>';
    return h;
  }
  function wireFilters() {
    var f = view.querySelector('#pfilt'); if (!f) return;
    f.querySelectorAll('button').forEach(function (b) { b.onclick = function () {
      f.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      view.querySelectorAll('tr[data-k]').forEach(function (r) { r.hidden = b.dataset.f !== 'all' && r.dataset.k !== b.dataset.f; });
    }; });
  }
  function wireDeletes(prefix, refresh) {
    view.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = async function () {
        if (!confirm('Delete this result? This cannot be undone.')) return;
        b.disabled = true;
        try { await api(prefix + b.dataset.del, { method: 'DELETE' }); await loadMe(); toast('Result deleted'); refresh(); }
        catch (e) { b.disabled = false; toast('Could not delete. Please try again.'); }
      };
    });
  }
  /* ---------- account card and band ladder (lowest → 9.0), goal settings ---------- */
  function ladderHtml(edit) {
    if (!window.IFLadder || !ME || !ME.profile) return '';
    var d = IFLadder.compute(ME.attempts || [], ME.profile), g = ME.profile.goal || {}, days = null;
    if (g.date) { days = Math.ceil((new Date(g.date + 'T09:00:00') - Date.now()) / 864e5); if (days < 0) days = null; }
    return IFLadder.html(d, { name: ME.profile.name || (USER && USER.name) || '', email: (USER && USER.email) || ME.profile.email || '', edit: edit, daysTo: days,
      access: PREVIEW ? 'Preview as student' : role() === 'student' ? 'IF Academy student' : roleLabel(),
      cta: edit ? '<div class="ifl-cta"><a class="btn gold" href="#/exam">Full Mock Exams</a><a class="btn ghost" href="#/tests">Skill Tests</a></div>' : '' });
  }
  function wireGoal(again) {
    view.querySelectorAll('[data-goal]').forEach(function (el) {
      el.onchange = async function () {
        var b = {}; b[el.dataset.goal] = el.dataset.goal === 'target' ? (el.value ? +el.value : null) : el.value;
        try { await api('goal', { method: 'POST', body: b }); await loadMe(); toast('Saved'); again(); } catch (e) { toast('Could not save. Please try again.'); }
      };
    });
  }
  async function vProgress() {
    setNav('progress'); await loadBank();
    if (needAccount('#/progress')) return;
    await loadMe(); header();
    view.innerHTML = '<section class="hero" style="padding-bottom:6px"><div class="eyebrow">' + esc(ME.profile.name) + '</div><h1>My progress</h1><p class="lead">Every Listening and Reading test, marked essay and speaking test, your band over time and how each criterion is developing.</p></section>' +
      ladderHtml(true) +
      progressHtml(ME.profile, ME.attempts || [], '#/report/') +
      ((ME.attempts || []).length ? '<div class="row" style="margin-top:22px"><button class="btn ghost sm" id="clearall">Clear all my results</button></div>' : '');
    wireDeletes('attempt/', vProgress); wireGoal(vProgress); wireFilters();
    var ca = $('#clearall');
    if (ca) ca.onclick = async function () {
      if (!confirm('Delete ALL your marked work and progress? This cannot be undone.')) return;
      try { await api('clear', { method: 'POST' }); await loadMe(); toast('All results cleared'); vProgress(); } catch (e) { toast('Could not clear. Please try again.'); }
    };
  }

  /* ---------- teacher ---------- */
  /* The director can have an essay marked again: three separate markings, the middle one counts; saved only when confirmed */
  function wireRemark(uid, a) {
    var row = view.querySelector('.row'); if (!row) return;
    row.insertAdjacentHTML('beforeend', '<button class="btn sm" id="rmk" type="button">Mark again</button>');
    row.insertAdjacentHTML('afterend', '<div id="rmkbox"></div>');
    var url = 'teacher/student/' + uid + '/' + a.id + '/remark', btn = $('#rmk'), box = $('#rmkbox');
    btn.onclick = async function () {
      btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Marking 3 times…'; box.innerHTML = '';
      try {
        var d = await api(url, { method: 'POST', body: {} }), same = d.before === d.result.overall;
        box.innerHTML = '<div class="panel" style="margin-top:14px"><h3>New marking: band ' + band(d.result.overall) + (d.before == null ? '' : same ? ' (the same as before)' : ' (before: ' + band(d.before) + ')') + '</h3><p class="hint">Three markings: ' + d.bands.map(band).join(' · ') + '. Not saved yet: the student still sees the old report.</p>' +
          '<button class="btn sm" id="rmks" type="button">' + (same ? 'Save the new report' : 'Save and tell the student') + '</button></div>' + reportHtml(Object.assign({}, a, { result: d.result }), { teacher: true });
        $('#rmks').onclick = async function () {
          this.disabled = true;
          try { var s = await api(url, { method: 'POST', body: { save: true } }); await vTeacher(uid, a.id); toast('Saved.' + (s.told ? ' The student was told: ' + s.told.join(' and ') + '.' : ' The band did not change, so no message was sent.')); }
          catch (e) { this.disabled = false; toast('Not saved. Press "Mark again" and try once more.'); }
        };
      } catch (e) { toast('Marking failed. Please try again.'); }
      btn.disabled = false; btn.textContent = 'Mark again';
    };
  }
  async function vTeacher(uid, aid) {
    setNav('teacher'); await loadBank();
    if (needAccount('#/teacher')) return;
    if (!staff()) { view.innerHTML = '<div class="empty" style="margin-top:30px">This page is for IF Academy teachers.</div>'; return; }
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span> Loading…</p>';
    try {
      if (uid && aid) {
        var a = (await api('teacher/student/' + uid + '/' + aid)).attempt;
        view.innerHTML = '<div class="row" style="margin-top:18px"><a class="btn ghost sm" href="#/teacher/' + uid + '">← Back to student</a></div>' + (a.skill === 'speaking' ? speakingReportHtml(a, { teacher: true }) : (a.skill === 'reading' || a.skill === 'listening') && window.IFRL ? await IFRL.reportHtml(a, { teacher: true }) : reportHtml(a, { teacher: true }));
        if ((a.skill || 'writing') === 'writing' && ME && ME.profile && ME.profile.role === 'admin') wireRemark(uid, a);
      } else if (uid) {
        var d = await api('teacher/student/' + uid);
        view.innerHTML = '<div class="row" style="margin-top:18px"><a class="btn ghost sm" href="#/teacher">← All students</a></div><section class="hero" style="padding:18px 0 6px"><div class="eyebrow">Student</div><h1>' + esc(d.profile.name) + '</h1><p class="lead">' + esc(d.profile.email) + ' · joined ' + when(d.profile.since) + '</p></section>' +
          progressHtml(d.profile, d.attempts || [], '#/teacher/' + uid + '/');
        wireDeletes('teacher/student/' + uid + '/', function () { vTeacher(uid); }); wireFilters();
      } else {
        var s = (await api('teacher/students')).students;
        view.innerHTML = '<section class="hero" style="padding-bottom:6px"><div class="eyebrow">Teacher view</div><h1>Students</h1><p class="lead">' + (realRole() === 'admin' ? 'All IELTS students (you are the director)' : 'The students in your classes') + ', most recently active first. Bands are each student\'s latest result in each skill (Listening and Reading: full mock tests).</p></section>' +
          (s.length ? '<div class="tscroll"><table class="t"><thead><tr><th>Student</th><th>Work saved</th><th>Listening</th><th>Reading</th><th>Writing</th><th>Speaking</th><th>Last active</th></tr></thead><tbody>' +
            s.map(function (r) { return '<tr><td><a href="#/teacher/' + r.id + '">' + esc(r.name) + '</a><br><small style="color:var(--muted)">' + esc(r.email) + '</small></td><td>' + r.attempts + '</td>' + ['listening', 'reading', 'writing', 'speaking'].map(function (k) { return '<td><b>' + band((r.skills || {})[k]) + '</b></td>'; }).join('') + '<td>' + when(r.lastActive) + '</td></tr>'; }).join('') +
            '</tbody></table></div>' : '<div class="empty">No students have registered yet. Share this page and your class code with them.</div>');
      }
    } catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">Could not load student data. Please try again.</div>'; }
  }

  /* ---------------- speaking ---------------- */
  var SBANK = null;
  async function loadSpeak() { if (!SBANK) SBANK = await (await fetch('data/speaking.json')).json(); return SBANK; }
  function topicById(id) { return SBANK && SBANK.topics.filter(function (t) { return t.id === id; })[0]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  // iPhone/iPad and the Telegram mini-app refuse the browser's own speech recognition, so there the answer is recorded and
  // turned into text on the server (/api/stt, the same service as the test centres) when the student finishes (29 Nov 2026)
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var TGW = !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData) || /Telegram/i.test(navigator.userAgent);
  var CANREC = !!window.MediaRecorder;
  function canSpeak() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (SR || CANREC)); }
  function devId() { try { var d = localStorage.getItem('ifDev'); if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem('ifDev', d); } return d; } catch (e) { return ''; } }
  function alog(kind, x) {
    try { var b = { kind: kind, page: location.pathname + 'speaking', d: devId(), tg: TGW }; for (var k in (x || {})) b[k] = x[k];
      fetch('/api/tests/audiolog', { method: 'POST', credentials: 'same-origin', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).catch(function () {}); } catch (e) {}
  }

  /* examiner voice */
  var VOICE = null;
  function pickVoice() {
    var vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    VOICE = vs.filter(function (v) { return /en-GB/i.test(v.lang) && /Daniel|Serena|Kate|Arthur|Martha|Google UK English Female|Google UK English Male|Libby|Ryan|Sonia/i.test(v.name); })[0] ||
      vs.filter(function (v) { return /en-GB/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function say(text) {
    return new Promise(function (res) {
      if (!window.speechSynthesis) return res();
      try { speechSynthesis.cancel(); } catch (e) {}
      var u = new SpeechSynthesisUtterance(text); if (VOICE) u.voice = VOICE; u.lang = (VOICE && VOICE.lang) || 'en-GB'; u.rate = 0.95;
      var done = false, fin = function () { if (!done) { done = true; res(); } };
      u.onend = fin; u.onerror = fin; setTimeout(fin, 1500 + text.length * 90);
      speechSynthesis.speak(u);
    });
  }

  /* one microphone session for the whole test: recording, transcript and pause measurement */
  function MicSession(stream) {
    var ctx = new (window.AudioContext || window.webkitAudioContext)(), src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser();
    an.fftSize = 1024; src.connect(an);
    var buf = new Float32Array(an.fftSize), floor = 0.01, self = this;
    function rms() { an.getFloatTimeDomainData(buf); var s = 0; for (var i = 0; i < buf.length; i++) s += buf[i] * buf[i]; return Math.sqrt(s / buf.length); }
    // calibrate background noise for 600 ms
    var cal = [], calT = setInterval(function () { cal.push(rms()); }, 50);
    setTimeout(function () { clearInterval(calT); if (cal.length) { cal.sort(); floor = Math.max(0.006, cal[Math.floor(cal.length * 0.7)]); } }, 650);
    this.start = function (onText) {
      var rec = { text: '', interim: '', conf: [], started: Date.now(), speechMs: 0, pauses: 0, longPauses: 0, chunks: [] };
      var silentMs = 0, spoke = false, tick = 100, loudMs = 0, peak = 0; rec.noSR = !SR || (CANREC && (IOS || TGW));
      rec.meter = setInterval(function () {
        var lvNow = rms(), loud = lvNow > floor * 2.2; peak = Math.max(peak, lvNow); rec.peak = peak; if (loud) loudMs += tick; rec.loudMs = loudMs;
        if (rec.noSR && onText) { var el = Date.now() - rec.started; onText(el < 3000 || loudMs > 400 ? '🎙 Recording… ' + Math.round(el / 1000) + 's — I can hear you. Your words appear when you finish.' : '🔇 Too quiet: move closer to the microphone and speak louder.'); }
        if (loud) { if (spoke && silentMs >= 1000) { rec.pauses++; if (silentMs >= 3000) rec.longPauses++; } silentMs = 0; spoke = true; rec.speechMs += tick; }
        else silentMs += tick;
        rec.level = loud;
      }, tick);
      try {
        var mr = new MediaRecorder(stream, { audioBitsPerSecond: 32000 });
        mr.ondataavailable = function (e) { if (e.data && e.data.size) rec.chunks.push(e.data); }; mr.start(1000); rec.mr = mr;
      } catch (e) {}
      rec.on = true; if (rec.noSR) return rec;
      var r = new SR(); r.lang = 'en-GB'; r.continuous = true; r.interimResults = true; rec.r = r;
      r.onresult = function (ev) {
        var interim = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var res = ev.results[i];
          if (res.isFinal) { rec.text += (rec.text ? ' ' : '') + res[0].transcript.trim(); if (res[0].confidence) rec.conf.push(res[0].confidence); }
          else interim += res[0].transcript;
        }
        rec.interim = interim; if (onText) onText(rec.text + (interim ? ' ' + interim : ''));
      };
      r.onend = function () { if (rec.on) { try { r.start(); } catch (e) {} } };
      r.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { rec.on = false; rec.err = e.error; } };
      try { r.start(); } catch (e) {}
      return rec;
    };
    this.stop = function (rec) {
      return new Promise(function (res) {
        rec.on = false; clearInterval(rec.meter);
        try { if (rec.r) rec.r.stop(); } catch (e) {}
        var finish = function () {
          var text = (rec.text + (rec.interim ? ' ' + rec.interim : '')).trim();
          var blob = rec.chunks.length ? new Blob(rec.chunks, { type: (rec.chunks[0].type || 'audio/webm').split(';')[0] }) : null;
          var url = blob ? URL.createObjectURL(blob) : null, secs = (Date.now() - rec.started) / 1000;
          var out = function (t, sttErr) {
            var info = { mode: rec.noSR ? 'rec' : 'sr', secs: Math.round(secs), bytes: blob ? blob.size : 0, peak: rec.peak != null ? Math.min(1, rec.peak * 5) : null };
            if (sttErr) { info.err = String(sttErr); alog('stt-error', info); }
            else if (!t) alog(rec.loudMs < 400 ? 'quiet' : 'empty', info); else { info.words = t.split(/\s+/).length; alog('ok', info); }
            res({ text: t, secs: secs, speechSecs: rec.speechMs / 1000, pauses: rec.pauses, longPauses: rec.longPauses,
              conf: rec.conf.length ? rec.conf.reduce(function (a, b) { return a + b; }, 0) / rec.conf.length : null, audio: url, err: rec.noSR ? null : rec.err, quiet: !t && rec.loudMs < 400 });
          };
          // no words from the browser (iPhone, Telegram, or it was blocked): turn the recording into text on the server
          if ((rec.noSR || rec.err || !text) && blob && blob.size > 800) {
            fetch('/api/stt', { method: 'POST', headers: { 'Content-Type': blob.type || 'audio/webm' }, body: blob })
              .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
              .then(function (d) { out(String(d.text || '').trim()); }, function (e) { out(text, e); });
          } else out(text);
        };
        if (rec.mr && rec.mr.state !== 'inactive') { rec.mr.onstop = function () { setTimeout(finish, 400); }; try { rec.mr.stop(); } catch (e) { setTimeout(finish, 600); } }
        else setTimeout(finish, 600);
      });
    };
    this.close = function () { try { stream.getTracks().forEach(function (t) { t.stop(); }); ctx.close(); } catch (e) {} };
  }

  async function vSpeaking() {
    setNav('speaking'); await loadSpeak();
    var best = {}; ((ME && ME.attempts) || []).forEach(function (a) { if (a.skill === 'speaking' && typeof a.band === 'number' && (!best[a.task] || a.band > best[a.task])) best[a.task] = a.band; });
    view.innerHTML = '<section class="hero"><div class="eyebrow">Speaking · AI-estimated practice band</div><h1>Speaking practice</h1>' +
      '<p class="lead">An examiner voice asks the questions and you answer out loud. Your answers are transcribed as you speak, and when you finish, AI marks Fluency, Vocabulary, Grammar and Pronunciation.</p>' +
      (canSpeak() ? '' : '<div class="err" style="max-width:680px">This browser cannot listen to speech. Please use <b>Chrome</b> or <b>Edge</b> on a computer or Android phone, or <b>Safari</b> on iPhone.</div>') +
      '<p class="hint" style="margin-top:12px">Use headphones or a quiet room. Full test: about 12 minutes (Part 1 · 4 questions, Part 2 · 1 minute to prepare and up to 2 minutes to speak, Part 3 · 4 questions).</p></section>' +
      '<div class="task-list">' + SBANK.topics.map(function (t) {
        return '<div class="task" style="flex-wrap:wrap"><div style="flex:1;min-width:180px"><span class="id">Topic</span><b>' + esc(t.name) + '</b><span class="k">' + t.cues.length + ' cue cards · ' + t.p3.length + ' discussion questions</span></div>' +
          (best[t.id] != null ? '<div class="best"><span>Best</span><strong>' + band(best[t.id]) + '</strong></div>' : '') +
          '<div class="row" style="width:100%;gap:6px"><a class="btn sm" href="#/speak/' + t.id + '/full">Full test</a><a class="btn ghost sm" href="#/speak/' + t.id + '/p1">Part 1</a><a class="btn ghost sm" href="#/speak/' + t.id + '/p2">Part 2</a><a class="btn ghost sm" href="#/speak/' + t.id + '/p3">Part 3</a></div></div>';
      }).join('') + '</div>';
  }

  async function vSpeak(topicId, scope) {
    setNav('speaking'); await loadSpeak();
    var t = topicById(topicId); if (!t) return go('#/speaking');
    if (needAccount('#/speak/' + topicId + '/' + scope)) return;
    if (!canSpeak()) return vSpeaking();
    scope = ['full', 'p1', 'p2', 'p3'].indexOf(scope) >= 0 ? scope : 'full';
    var cue = t.cues[Math.floor(Math.random() * t.cues.length)];
    var steps = [];
    if (scope === 'full' || scope === 'p1') {
      steps.push({ part: 1, say: 'Good morning. This is the IELTS Speaking test. In this first part, I would like to ask you some questions about ' + t.name.toLowerCase() + '.', intro: true });
      shuffle(t.p1).slice(0, scope === 'p1' ? 6 : 4).forEach(function (q) { steps.push({ part: 1, q: q, max: 45 }); });
    }
    if (scope === 'full' || scope === 'p2') {
      steps.push({ part: 2, cue: cue, prep: 60, max: 120, q: cue.task + ' You should say: ' + cue.points.join(', ') + ', ' + cue.explain,
        say: 'Now I am going to give you a topic, and I would like you to talk about it for one to two minutes. You have one minute to think about what you are going to say. You can make some notes if you wish.' });
      if (cue.round) steps.push({ part: 2, q: cue.round, max: 30 });
    }
    if (scope === 'full' || scope === 'p3') {
      steps.push({ part: 3, say: 'We have been talking about ' + t.name.toLowerCase() + '. I would now like to ask you some more general questions about this.', intro: true });
      shuffle(t.p3).slice(0, scope === 'p3' ? 5 : 4).forEach(function (q) { steps.push({ part: 3, q: q, max: 75 }); });
    }
    var answers = [], i = 0, mic = null, rec = null, timer = null, stopped = false;
    stopFns.push(function () { stopped = true; clearInterval(timer); try { speechSynthesis.cancel(); } catch (e) {} if (rec) { rec.on = false; try { rec.r.stop(); } catch (e) {} } if (mic) mic.close(); });

    view.innerHTML = '<section class="hero" style="padding-bottom:10px"><div class="eyebrow">Speaking · ' + (scope === 'full' ? 'Full test' : 'Part ' + scope.slice(1)) + '</div><h1>' + esc(t.name) + '</h1>' +
      '<p class="lead">When you press Start, the browser will ask to use your microphone. Allow it. The examiner speaks first; answer when the microphone turns gold.</p>' +
      '<div class="row" style="margin-top:16px"><button class="btn gold" id="go">Start</button><a class="btn ghost" href="#/speaking">Back</a></div></section>';
    $('#go').onclick = async function () {
      this.disabled = true;
      try { mic = new MicSession(await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })); }
      catch (e) { toast('Microphone blocked. Allow the microphone in your browser settings and try again.'); this.disabled = false; return; }
      await say(' ');
      next();
    };
    function stage(html) {
      view.innerHTML = '<div class="steps" style="margin-top:20px">' + ['1', '2', '3'].filter(function (p) { return steps.some(function (s) { return String(s.part) === p; }); }).map(function (p) {
        var cur = steps[Math.min(i, steps.length - 1)].part;
        return '<span class="' + (String(cur) === p ? 'on' : (+p < cur ? 'done' : '')) + '">Part ' + p + '</span>';
      }).join('') + '</div><div class="spk">' + html + '</div>';
    }
    async function next() {
      if (stopped) return;
      if (i >= steps.length) return finish();
      var s = steps[i];
      if (s.intro) { stage('<div class="examiner"><span class="ex-dot on"></span> Examiner</div><p class="spk-q">' + esc(s.say) + '</p>'); await say(s.say); i++; return next(); }
      if (s.cue) {
        stage('<div class="examiner"><span class="ex-dot on"></span> Examiner</div><p class="spk-q">' + esc(s.say) + '</p>' + cueCard(s.cue));
        await say(s.say); if (stopped) return;
        var left = s.prep;
        stage(cueCard(s.cue) + '<p class="spk-time"><b data-left>' + left + '</b> seconds to prepare</p><textarea class="inp" rows="4" placeholder="Notes (optional, only for you)"></textarea><div class="row" style="margin-top:12px"><button class="btn" id="ready">I\'m ready, start speaking</button></div>');
        await new Promise(function (res) {
          timer = setInterval(function () { left--; var e = view.querySelector('[data-left]'); if (e) e.textContent = left; if (left <= 0) { clearInterval(timer); res(); } }, 1000);
          $('#ready').onclick = function () { clearInterval(timer); res(); };
        });
        if (stopped) return;
        await say('All right. Remember you have one to two minutes for this, so don\'t worry if I stop you. I\'ll tell you when the time is up. Can you start speaking now, please?');
        return answer(s, cueCard(s.cue));
      }
      stage('<div class="examiner"><span class="ex-dot on"></span> Examiner</div><p class="spk-q">' + esc(s.q) + '</p>');
      await say(s.q);
      answer(s, '<div class="examiner"><span class="ex-dot"></span> Examiner</div><p class="spk-q">' + esc(s.q) + '</p>');
    }
    function cueCard(c) { return '<div class="cue"><b>' + esc(c.task) + '</b><p>You should say:</p><ul>' + c.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul><p>' + esc(c.explain) + '</p></div>'; }
    function answer(s, head) {
      if (stopped) return;
      var left = s.max;
      stage(head + '<div class="mic on" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1"/><path d="M12 18v4"/><path d="M8 22h8"/></svg></div><p class="spk-time">Speaking… <b data-left>' + left + '</b>s</p><div class="transcript" data-tx><span class="ph">Your words appear here as you speak.</span></div>' +
        '<div class="row" style="margin-top:14px;justify-content:center"><button class="btn" id="done">' + (s.max >= 120 ? 'I\'ve finished my talk' : i === steps.length - 1 ? 'Finish answer' : 'Next question →') + '</button><button class="btn ghost" id="quit">End test</button></div>');
      rec = mic.start(function (txt) { var e = view.querySelector('[data-tx]'); if (e) e.textContent = txt; });
      var ended = false;
      async function end() {
        if (ended) return; ended = true; clearInterval(timer);
        var r = await mic.stop(rec); rec = null;
        if (r.err) toast('Speech recognition is blocked in this browser. Try Chrome or Safari.');
        else if (!r.text) toast(r.quiet ? 'I could hardly hear that answer. Hold the phone closer and speak louder for the next one.' : 'No words were heard for that answer. Speak a little slower and louder for the next one.');
        answers.push({ part: s.part, q: s.q, text: r.text, secs: r.secs, speechSecs: r.speechSecs, pauses: r.pauses, longPauses: r.longPauses, conf: r.conf, audio: r.audio });
        i++;
        if (s.max >= 120) await say('Thank you.');
        next();
      }
      timer = setInterval(function () {
        left--; var e = view.querySelector('[data-left]'); if (e) e.textContent = left;
        var m = view.querySelector('.mic'); if (m && rec) m.classList.toggle('loud', !!rec.level);
        if (left <= 0) end();
      }, 1000);
      $('#done').onclick = end;
      $('#quit').onclick = function () { if (confirm('End the test now and mark the answers you have given?')) { steps = steps.slice(0, i + 1); end(); } };
    }
    async function finish() {
      if (mic) { mic.close(); mic = null; }
      var spoken = answers.reduce(function (n, a) { return n + words(a.text); }, 0);
      if (spoken < 15) {
        view.innerHTML = '<div class="panel"><h2>We could not hear enough</h2><p class="sub">Only ' + spoken + ' words were recognised. Check that the microphone works and speak a little louder, then try again.</p><a class="btn" href="#/speak/' + topicId + '/' + scope + '">Try again</a></div>';
        return;
      }
      view.innerHTML = '<div class="panel" style="text-align:center"><h2>Marking your speaking</h2><p class="sub">The AI marker is listening back to your answers. This takes about 20 seconds.</p><span class="spin"></span></div>';
      var payload = answers.map(function (a) { var c = Object.assign({}, a); delete c.audio; return c; });
      try {
        var r = await api('speak', { method: 'POST', body: { topicId: topicId, scope: scope, answers: payload } });
        LAST_AUDIO[r.attempt.id] = answers.map(function (a) { return a.audio; });
        var inExam = window.IFFULL && scope === 'full' && IFFULL.done('speaking', r.attempt.result && r.attempt.result.overall, topicId, r.attempt.id);
        await loadMe(); if (inExam) go('#/examreport/' + ((IFFULL.current() || {}).id || '')); else go('#/report/' + r.attempt.id);
      } catch (e) {
        view.innerHTML = '<div class="panel"><h2>Marking failed</h2><p class="sub">' + (e.code === 'members' ? 'AI marking is part of full access. IF Academy students: ask your teacher to confirm your account (or enter your class code in My account). Your answer is saved on this device.' : e.code === 'quota' ? 'You have used today\'s speaking markings. Try again tomorrow.' : 'Something went wrong. Please try again.') + '</p><button class="btn" id="again">Try again</button></div>';
        $('#again').onclick = finish;
      }
    }
  }
  var LAST_AUDIO = {};

  function speakingReportHtml(a, opts) {
    opts = opts || {};
    var r = a.result, audio = LAST_AUDIO[a.id] || [];
    var h = '<div class="report-head"><div class="big"><small>AI-estimated band</small>' + band(r.overall) + '</div><div><div class="eyebrow" style="color:var(--gold-soft)">Speaking · ' + esc(a.title) + '</div><p style="margin-top:6px">' + esc(r.summary || '') + '</p><p style="margin-top:6px;font-size:14px">' + a.words + ' words spoken · ' + Math.round((a.seconds || 0) / 60) + ' min · ' + when(a.at) + '</p></div></div>';
    h += '<div class="rcrit">' + Object.keys(SNAMES).map(function (k) { var c = r.criteria[k] || {}; return '<div class="card"><span class="tag">' + SNAMES[k] + '</span><div class="band">' + band(c.band) + '</div><p>' + esc(c.comment || '') + '</p></div>'; }).join('') + '</div>';
    h += '<p class="hint" style="margin-top:10px">AI-estimated practice band, not an examiner\'s mark or an official IELTS score. Pronunciation is estimated from how clearly the speech recogniser understood you, so treat it as a guide.</p>';
    if (r.strengths && r.strengths.length) h += '<section class="section"><h3>What went well</h3><ul class="list">' + r.strengths.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>';
    if (r.improve && r.improve.length) h += '<section class="section"><h3>How to raise your band</h3><ul class="list">' + r.improve.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>';
    if (r.corrections && r.corrections.length) h += '<section class="section"><h3>Corrections</h3><div class="corr">' + r.corrections.map(function (c) { return '<div><del>' + esc(c.original) + '</del> → <ins>' + esc(c.better) + '</ins><small>' + esc(c.why) + '</small></div>'; }).join('') + '</div></section>';
    if (r.upgrades && r.upgrades.length) h += '<section class="section"><h3>Band 8 versions of your answers</h3><div class="corr">' + r.upgrades.map(function (u) { var n = parseInt(String(u.q).replace(/\D/g, ''), 10), q = a.answers && a.answers[n - 1]; return '<div><small style="margin:0 0 4px">' + esc(q ? q.q : u.q) + '</small>' + esc(u.better) + '</div>'; }).join('') + '</div></section>';
    h += '<section class="section"><h3>Your answers</h3><div class="corr">' + (a.answers || []).map(function (x, k) {
      return '<div><small style="margin:0 0 4px">Part ' + x.part + ' · ' + esc(x.q) + '</small>' + (esc(x.text) || '<i>No speech recognised</i>') +
        (audio[k] ? '<audio controls preload="none" src="' + audio[k] + '" style="display:block;width:100%;margin-top:8px"></audio>' : '') +
        '<small>' + Math.round(x.secs) + ' s · ' + words(x.text) + ' words' + (x.pauses ? ' · ' + x.pauses + ' pauses' : '') + '</small></div>';
    }).join('') + '</div></section>';
    if (!opts.teacher) h += '<div class="row" style="margin-top:22px"><a class="btn" href="#/speak/' + a.taskId + '/' + (a.scope || 'full') + '">Try again</a><a class="btn ghost" href="#/speaking">Another topic</a><a class="btn ghost" href="#/progress">My progress</a></div>';
    return h;
  }
  var SNAMES = { FC: 'Fluency & Coherence', LR: 'Lexical Resource', GRA: 'Grammar', P: 'Pronunciation' };

  /* ---------------- router ---------------- */
  async function route() {
    cleanup();
    var h = location.hash.replace(/^#\/?/, '').split('#')[0], parts = h.split('/');
    document.title = 'IELTS Centre · IF Academy';
    window.scrollTo(0, 0);
    try {
      if (window.IFRL && IFRL.route(parts)) return;
      if (window.IFFULL && IFFULL.route(parts)) return;
      if (window.IFVOC && IFVOC.route(parts)) return;
      switch (parts[0]) {
        case '': return vHome();
        case 'practice': return vPractice();
        case 'tests': return vTests();
        case 'resources': return vResources();
        case 'login': return USER && role() ? go('#/') : vLogin();
        case 'register': return USER && role() ? go('#/') : vRegister();
        case 'activate': return vActivate();
        case 'forgot': return vForgot();
        case 'reset': return vReset();
        case 'writing': return vWriting(parts[1]);
        case 'write': return vWrite(parts[1]);
        case 'report': return vReport(parts[1]);
        case 'mock': return parts[1] === 'run' ? vMockRun() : vMock(/^wt\d+$/.test(parts[1] || '') ? parts[1] : '');
        case 'mockreport': return vMockReport(parts[1]);
        case 'speaking': return vSpeaking();
        case 'speak': return vSpeak(parts[1], parts[2]);
        case 'progress': return vProgress();
        case 'teacher': return vTeacher(parts[1], parts[2]);
        case 'app': vResources(); return openApp(parts[1]);
        default: return go('#/');
      }
    } catch (e) {
      console.error(e);
      view.innerHTML = '<div class="empty" style="margin-top:30px">Something went wrong loading this page. <a href="#/">Back to the IELTS Centre</a></div>';
    }
  }

  async function boot() {
    var hash = location.hash;
    if (/recovery_token=/.test(hash)) {
      RECOVERY = new URLSearchParams(hash.replace(/^#/, '')).get('recovery_token');
      history.replaceState(null, '', location.pathname + '#/reset');
    } else if (/(confirmation_token|access_token|invite_token|email_change_token)=/.test(hash)) {
      try {
        var r = await ID.handleAuthCallback();
        history.replaceState(null, '', location.pathname + '#/');
        if (r && r.type === 'confirmation') toast('Email confirmed. Welcome!');
      } catch (e) { history.replaceState(null, '', location.pathname + '#/login'); toast('That link has expired. Please sign in.'); }
    }
    await loadMe();
    if (USER && !role()) {
      var pend = lsGet('ielts.pending');
      if (pend && pend.code) { try { await activate(pend.code, pend.name); lsSet('ielts.pending', null); await loadMe(); } catch (e) {} }
    }
    header();
    window.addEventListener('hashchange', route);
    route();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#player').classList.contains('on')) go('#/'); });
  boot();
})();
