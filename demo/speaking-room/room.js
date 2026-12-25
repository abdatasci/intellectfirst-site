/* Demo of the 30-minute speaking session (B1 Unit 1). Made-up people and a made-up lesson: no sign-in, no server, no call, no saving.
   The teacher's side owns the state S. The student's side only ever gets pub(): the current screen, what the teacher chose to show,
   and the cue-card timer. Teacher notes come from teacher.json, which a student-only screen never loads.
   Open ?view=teacher and ?view=student in two windows of one browser and they stay together (BroadcastChannel). */
(async function () {
  'use strict';
  var $ = function (q, el) { return (el || document).querySelector(q); }, $$ = function (q, el) { return [].slice.call((el || document).querySelectorAll(q)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var mmss = function (ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  var small = matchMedia('(max-width:899px)'), want = new URLSearchParams(location.search).get('view');
  var alone = want === 'student';                       // a student-only window follows the teacher's window
  var get = async function (f) { var r = await fetch(f + '?v=1'); if (!r.ok) throw new Error(f); return r.json(); };
  var D, G = null;
  try { D = await get('session.json'); if (!alone) G = await get('teacher.json'); } catch (e) { $('main').innerHTML = '<p style="color:#fff;padding:24px">The demo lesson did not load. Please refresh the page.</p>'; return; }
  var A = D.activities, bc = null; try { bc = new BroadcastChannel('if-speaking-demo'); } catch (e) {}
  var PLAN = 60e3, TALK = 120e3;

  /* ---------- state (teacher's side) ---------- */
  var S = { i: 0, p: 0, push: null, extra: null, cue: { phase: 'ready', left: PLAN, at: 0 }, fb: null };
  var clock = { on: false, at: 0, sum: 0, used: A.map(function () { return 0; }) };
  function pub() { return JSON.parse(JSON.stringify({ i: S.i, p: S.p, push: S.push, extra: S.extra, cue: S.cue, fb: S.fb })); }
  function cueLeft(c) { return c.at ? Math.max(0, c.at - Date.now()) : c.left; }

  /* ---------- the shared lesson card: the same for both, the student's one is larger ---------- */
  function timer(c) {
    var end = c.phase === 'talk' ? TALK : PLAN, l = cueLeft(c), t = c.phase === 'ready' ? 'Planning time: one minute' : c.phase === 'plan' ? 'Plan your talk' : c.phase === 'talk' ? (l > TALK / 2 ? 'Speak now' : 'You may finish, or go on') : 'Time. Thank you!';
    return { cls: 'timer ' + (c.phase === 'talk' ? 'talk' : c.phase === 'end' ? 'end' : ''), num: mmss(c.phase === 'end' ? 0 : l), txt: t + (c.phase !== 'ready' && c.phase !== 'end' && !c.at ? ' (paused)' : ''), w: c.phase === 'ready' ? 0 : c.phase === 'end' ? 100 : 100 * (1 - l / end) };
  }
  function timerHtml(c) { var t = timer(c); return '<div class="' + t.cls + '" data-timer><b role="timer">' + t.num + '</b><span>' + t.txt + '</span><i style="--w:' + t.w + '%"></i></div>'; }
  function pics(list, one) { return '<div class="pics' + (one ? ' one' : '') + '">' + list.map(function (x) { return '<figure><img src="' + esc(x.src) + '" alt="' + esc(x.alt) + '">' + (x.cap ? '<figcaption>' + esc(x.cap) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div>'; }
  function lang(l) { return '<div class="lang"><h4>Phrases that help</h4><ul>' + l.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>'; }
  function card(s, who) {
    var a = A[s.i], x = s.extra && D.extras.filter(function (e) { return e.id === s.extra; })[0], src = x || a, pr = x || a.prompts[s.p];
    var push = '<div class="live">' + (s.push ? '<div class="push"><b>' + esc(s.push.k) + '</b>' + esc(s.push.t) + '</div>' : '') + '</div>';
    if (x) return '<div>' + (x.note ? '<span class="note">' + esc(x.note) + '</span>' : '') + '<h3>' + esc(x.title) + '</h3></div>' + (x.pic ? pics([x.pic], true) : '') + '<div class="q">' + esc(x.q) + '</div>' + push;
    var h = '<div><h3>' + esc(a.title) + '</h3><p class="do">' + esc(a.do) + '</p></div>';
    if (a.card) h += '<div class="role"><div class="full">' + esc(a.card.who) + '</div><div><h4>Now</h4><ul>' + a.card.now.map(function (z) { return '<li>' + esc(z) + '</li>'; }).join('') + '</ul></div><div class="want"><h4>What you want</h4><ul>' + a.card.want.map(function (z) { return '<li>' + esc(z) + '</li>'; }).join('') + '</ul></div><div class="full">' + esc(a.card.must) + '</div></div>';
    if (a.cue) {
      h += timerHtml(s.cue);
      if (who === 't') { var r = !!s.cue.at, ph = s.cue.phase; h += '<div class="row"><button type="button" class="b gold" data-cue="run">' + (r ? 'Pause' : ph === 'ready' ? 'Start planning' : ph === 'end' ? 'Start again' : 'Continue') + '</button><button type="button" class="b" data-cue="talk"' + (ph === 'talk' ? ' disabled' : '') + '>Go to speaking</button><button type="button" class="b" data-cue="reset">Reset timer</button></div>'; }
      h += '<div class="cue"><strong>' + esc(a.cue.task) + '</strong>You should say:<ul>' + a.cue.say.map(function (z) { return '<li>' + esc(z) + '</li>'; }).join('') + '</ul>' + esc(a.cue.end) + '<small>' + esc(a.cue.tip) + '</small></div>';
      if (who !== 't') h += '<div class="plan"><label for="plan">Your plan (only on this screen)</label><textarea id="plan" rows="2" placeholder="Words, not sentences"></textarea></div>';
    }
    if (a.id === 'feedback') h += s.fb ? '<div class="fb"><div class="good"><h4>Your strongest phrase</h4>' + esc(s.fb.strong) + '</div>' + (s.fb.fix.length ? '<div><h4>Say these again</h4>' + s.fb.fix.map(function (f) { return '<p>' + (f[0] ? '<s>' + esc(f[0]) + '</s><br>' : '') + '<b>' + esc(f[1]) + '</b></p>'; }).join('') + '</div>' : '') + '<div class="nx"><h4>Your next step</h4>' + esc(s.fb.next) + '</div></div>' : '<p class="wait">' + (who === 't' ? 'The student is waiting for your feedback. Fill in “Your notes” below, then show it.' : 'Your teacher is getting your feedback ready.') + '</p>';
    if (who === 't' && a.prompts.length > 1) h += '<div class="qs" role="group" aria-label="Choose the question">' + a.prompts.map(function (_, n) { return '<button type="button" class="b" data-q="' + n + '" aria-pressed="' + (n === s.p) + '">Question ' + (n + 1) + '</button>'; }).join('') + '</div>';
    if (a.cue) h += push; else h += '<div class="q">' + esc(pr.q) + '</div>' + push + (a.pics ? pics(a.pics) : '');
    return h + lang(src.lang) + '<p class="goal"><b>By the end:</b> ' + esc(a.output) + '</p>';
  }
  function steps(i, tag) { return A.map(function (a, n) { return '<' + tag + (tag === 'button' ? ' type="button" data-go="' + n + '"' : '') + ' class="st' + (n < i ? ' done' : n === i ? ' on' : '') + '"' + (n === i ? ' aria-current="step"' : '') + (tag === 'button' ? ' aria-label="' + esc(a.name) + ', ' + a.mins + ' minutes"' : '') + ' style="--m:' + a.mins + '"><i></i>' + esc(a.name) + '<small>' + a.mins + ' min</small></' + tag + '>'; }).join(''); }

  /* ---------- student ---------- */
  var plan = '', last = null, lastKey = '';
  function student(s) {
    last = s; var typing = document.activeElement && document.activeElement.id === 'plan', key = s.i + '|' + (s.extra || '');
    $('#ssteps').innerHTML = steps(s.i, 'div'); $('#sslide').innerHTML = card(s, 's');
    var t = $('#plan'); if (t) { t.value = plan; t.oninput = function () { plan = t.value; }; if (typing) { t.focus(); t.setSelectionRange(plan.length, plan.length); } }
    var w = $('#S .work'), pu = $('#S .push');
    if (key !== lastKey) w.scrollTop = 0; else if (s.push && pu) { var a = pu.getBoundingClientRect(), b = w.getBoundingClientRect(); if (a.bottom > b.bottom || a.top < b.top) w.scrollTop += a.bottom - b.bottom + 16; }
    var say = s.push ? s.push.t : ''; if ($('#said').textContent !== say) $('#said').textContent = say;
    lastKey = key;
  }

  /* ---------- teacher ---------- */
  function ladder(p) { return [['Easier start', p.easier]].concat(p.follow.map(function (f) { return ['Follow-up', f]; }), [['Go deeper', p.stretch]]); }
  function shown(k, t) { return !!(S.push && S.push.t === t); }
  function lad(p) { return '<ul class="fl">' + ladder(p).map(function (l) { return '<li><p><em>' + l[0] + '</em>' + esc(l[1]) + '</p><button type="button" class="b" data-push="' + esc(l[1]) + '" data-k="' + l[0] + '" aria-pressed="' + shown(l[0], l[1]) + '">' + (shown(l[0], l[1]) ? 'Hide' : 'Show') + '</button></li>'; }).join('') + '</ul>'; }
  function teacher() {
    var a = A[S.i], g = G.activities[a.id], x = S.extra && D.extras.filter(function (e) { return e.id === S.extra; })[0], pr = x || a.prompts[S.p];
    $('#tsteps').innerHTML = steps(S.i, 'button'); $('#tslide').innerHTML = card(S, 't') + (x ? '<div class="row"><button type="button" class="b gold" data-ex="">Back to ' + esc(a.name.toLowerCase()) + '</button></div>' : '');
    $('#folb').innerHTML = lad(pr); $('#fcount').textContent = '3, plus an easier and a harder one';
    var rows = [['Say', g.say], ['Listen for', g.listen], ['If quiet', g.quiet], ['If fast', g.fast], ['Time', g.time]]; if (g.key) rows.push(['Remember', g.key]);
    $('#guide').innerHTML = '<h3>Your guide: ' + esc(a.name.toLowerCase()) + ', ' + a.mins + ' minutes (student speaks for about ' + String(a.talk).replace('.5', '½') + ')</h3><dl>' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>';
    $('#exb').innerHTML = '<ul class="fl">' + D.extras.map(function (e) { var on = S.extra === e.id; return '<li><p><em>' + esc(e.name) + ', ' + e.mins + ' min</em>' + esc(e.title) + '</p><button type="button" class="b" data-ex="' + (on ? '' : e.id) + '" aria-pressed="' + on + '">' + (on ? 'Close' : 'Open') + '</button></li>'; }).join('') + '</ul>';
    $('#back').disabled = S.i === 0; $('#next').disabled = S.i === A.length - 1; $('#pos').textContent = 'Part ' + (S.i + 1) + ' of ' + A.length;
    tick();
  }
  function draw() { if (alone) return; teacher(); var s = pub(); student(s); if (bc) bc.postMessage({ s: s }); }
  function lap() { if (clock.on) { var n = Date.now(); clock.used[S.i] += n - clock.at; clock.sum += n - clock.at; clock.at = n; } }
  function go(n) { n = Math.max(0, Math.min(A.length - 1, n)); if (n === S.i && !S.extra) return; lap(); if (S.cue.at) { S.cue.left = cueLeft(S.cue); S.cue.at = 0; } S.i = n; S.p = 0; S.push = null; S.extra = null; draw(); $('#T .work').scrollTop = 0; }
  function cue(c) {
    var k = S.cue, l = cueLeft(k);
    if (c === 'reset') S.cue = { phase: 'ready', left: PLAN, at: 0 };
    else if (c === 'talk') S.cue = { phase: 'talk', left: TALK, at: Date.now() + TALK };
    else if (k.at) S.cue = { phase: k.phase, left: l, at: 0 };
    else if (k.phase === 'ready' || k.phase === 'end') S.cue = { phase: 'plan', left: PLAN, at: Date.now() + PLAN };
    else S.cue = { phase: k.phase, left: l, at: Date.now() + l };
    draw();
  }
  function tick() {   // numbers only, so nothing that someone is typing is redrawn
    if (!alone) {
      lap(); if (S.cue.at && Date.now() >= S.cue.at) { S.cue = S.cue.phase === 'plan' ? { phase: 'talk', left: TALK, at: Date.now() + TALK } : { phase: 'end', left: 0, at: 0 }; return draw(); }
      $('#tot').textContent = mmss(clock.sum); $('#go').textContent = clock.on ? 'Pause the clock' : clock.sum ? 'Continue' : 'Start the clock';
      var a = A[S.i], u = clock.used[S.i], b = $('#tsteps .on'); if (b) { b.style.setProperty('--w', Math.min(100, u / a.mins / 600) + '%'); b.classList.toggle('over', u > a.mins * 60e3); $('small', b).textContent = u ? mmss(u) + ' of ' + a.mins + ':00' : a.mins + ' min'; }
    }
    var c = alone ? last && last.cue : S.cue; if (!c) return;
    $$('[data-timer]').forEach(function (el) { var t = timer(c); el.className = t.cls; if ($('b', el).textContent !== t.num) $('b', el).textContent = t.num; if ($('span', el).textContent !== t.txt) $('span', el).textContent = t.txt; $('i', el).style.setProperty('--w', t.w + '%'); });
  }
  if (!alone) {
    $('#T').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.go) go(+d.go); else if (d.q) { S.p = +d.q; S.push = null; draw(); }
      else if (d.push != null) { S.push = shown(d.k, d.push) ? null : { k: d.k === 'Follow-up' ? 'And one more question' : d.k === 'Go deeper' ? 'Think a little deeper' : 'Try this first', t: d.push }; draw(); }
      else if (d.ex != null) { S.extra = d.ex || null; S.push = null; draw(); $('#T .work').scrollTop = 0; }
      else if (d.cue) cue(d.cue);
      else if (d.w) { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); $('#wl').textContent = 'Unit words the student has used: ' + $$('#wd [aria-pressed=true]').length + ' of ' + D.words.length; }
    });
    $('#next').onclick = function () { go(S.i + 1); }; $('#back').onclick = function () { S.extra ? (S.extra = null, S.push = null, draw()) : go(S.i - 1); };
    $('#go').onclick = function () { lap(); clock.on = !clock.on; clock.at = Date.now(); tick(); };
    $('#zero').onclick = function () { clock.on = false; clock.sum = 0; clock.used = A.map(function () { return 0; }); tick(); };
    $('#wd').innerHTML = D.words.map(function (w) { return '<button type="button" data-w="1" aria-pressed="false">' + esc(w) + '</button>'; }).join('');
    var v = function (id) { return $('#n-' + id).value.trim(); };
    $('#sample').onclick = function () { var x = G.sample; $('#n-private').value = x.private; $('#n-strong').value = x.strong; $('#n-a1').value = x.fix[0][0]; $('#n-b1').value = x.fix[0][1]; $('#n-a2').value = x.fix[1][0]; $('#n-b2').value = x.fix[1][1]; $('#n-next').value = x.next; $('#nmsg').textContent = 'Example notes added. The student can’t see them yet.'; };
    $('#share').onclick = function () {
      if (!v('strong') || !v('next')) { $('#nmsg').textContent = 'Write the strongest phrase and the next step first.'; return; }
      S.fb = { strong: v('strong'), fix: [[v('a1'), v('b1')], [v('a2'), v('b2')]].filter(function (f) { return f[1]; }), next: v('next') };   // private notes are never copied
      if (S.i !== A.length - 1) go(A.length - 1); else { S.extra = null; draw(); }
      $('#nmsg').textContent = 'The student can see the phrase, the corrections and the next step.'; $('#share').textContent = 'Update what the student sees';
    };
    document.addEventListener('keydown', function (e) { if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || document.body.dataset.view === 'student') return; if (e.key === 'ArrowRight') go(S.i + 1); if (e.key === 'ArrowLeft') go(S.i - 1); });
    if (bc) bc.onmessage = function (e) { if (e.data === 'hello') bc.postMessage({ s: pub() }); };
  } else { $('#T').remove(); $('.views').remove(); if (bc) { bc.onmessage = function (e) { if (e.data && e.data.s) student(e.data.s); }; bc.postMessage('hello'); } student(pub()); }

  /* ---------- which screen ---------- */
  function view(w) { document.body.dataset.view = w; $$('.views button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === w || (w === 'both' && small.matches && b.dataset.v === 'teacher'))); }); }
  $$('.views button').forEach(function (b) { b.onclick = function () { view(b.dataset.v); if (window.DemoPeople) paint(); }; });
  small.addEventListener('change', function () { view(document.body.dataset.view); });
  view(want === 'teacher' || want === 'student' ? want : 'both');
  draw(); setInterval(tick, 250);

  /* ---------- the drawn people of the demo lesson (demo/online-class/people.js) ---------- */
  var cams = $$('.cams canvas'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function paint() { var t = performance.now() / 1000; cams.forEach(function (c) { if (c.offsetParent) window.DemoPeople.draw(c.getContext('2d'), c.dataset.p, still ? 1 : t, !still && c.dataset.p === 'Maya' && t % 9 < 6, false); }); }
  if (window.DemoPeople) { paint(); setInterval(paint, still ? 2000 : 100); }
})();
