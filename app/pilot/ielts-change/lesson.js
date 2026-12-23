/* IF IELTS self-study lesson, new design (pilot). One task per screen, saved recordings only, no autoplay, no 3D runtime:
   the charts are rendered pictures and the "drawing" of a line is a CSS reveal. Sample data only (store.js). */
(function () {
  'use strict';
  const COURSE = window.PILOT_COURSES.ielts, UNIT = COURSE.units[0], LESSON = UNIT.lessons.find(l => l.id === 'v'), WORDS = LESSON.words;
  const KEY = [COURSE.id, UNIT.id, LESSON.id].join('/'), HREF = '#/lesson/' + KEY, MAP = '#/course/' + COURSE.id;
  const STEPS = window.PILOT_STEPS, BY = Object.fromEntries(STEPS.map(s => [s.id, s])), TOTAL = STEPS.filter(s => s.s).length;
  const PARTS = [...new Set(STEPS.map(s => s.part))], St = window.PilotStore, CH = window.PILOT_CHARTS, GEO = window.PILOT_GEO;
  const W = w => WORDS.find(x => x.w === w), Q = new URLSearchParams(location.search);
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], app = $('#app');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s).toLowerCase().replace(/[’']/g, "'").replace(/[.?!,]/g, '').replace(/\s+/g, ' ').trim();
  const calm = () => TEST.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TEST = { audio: Q.get('audio') === 'off', mic: Q.get('mic') === 'denied', motion: Q.get('motion') === 'off' };   // preview tools
  let R = null;   // the run: { v, i, queue, ans: { id: { ok, v } }, t0 }

  /* ---------- small drawings (original line icons) ---------- */
  const I = {
    sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',
    back: '<path d="M14.500 6 8.500 12l6 6"/>', x: '<path d="m7 7 10 10M17 7 7 17"/>', ok: '<path d="m6 12.500 4 4 8-9"/>', mic: '<rect x="9" y="4" width="6" height="10" rx="3" fill="currentColor"/><path d="M6 11.500a6 6 0 0 0 12 0M12 17.500V20"/>',
    play: '<path d="M9 6.500v11l8.500-5.500z" fill="currentColor"/>', flame: '<path d="M12.400 2.500c.7 3.700 5.600 5.300 5.600 10.700a6 6 0 0 1-12 0c0-2.300 1.200-3.900 2.400-4.900 0 1.700.8 2.600 1.800 2.800C9.700 8 10.600 5 12.400 2.500z" fill="currentColor"/>', star: '<path d="m12 4 2.300 5 5.400.6-4 3.700 1.100 5.400L12 16l-4.800 2.700 1.100-5.400-4-3.700 5.400-.6z" fill="currentColor"/>'
  };
  const ic = n => '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>';

  /* ---------- charts ---------- */
  const describe = n => { const c = CH[n], last = c.v.length - 1; return c.title + ', ' + c.x[0] + ' to ' + c.x[last] + ': ' + c.v.map((v, i) => c.x[i] + ', ' + v).join('; ') + '.'; };
  function chart(n, o) {
    o = o || {}; const d = n === 'diff' ? 'increase' : n, c = CH[d], small = o.small;
    const T = (p, t, a, cls) => '<text x="' + p[0] * 10.4 + '" y="' + (p[1] * 7.36 + 13) + '" text-anchor="' + a + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(t) + '</text>';
    return '<div class="chart' + (small ? ' small' : '') + (o.draw && !calm() ? ' draw' : '') + '" role="img" aria-label="' + esc(o.label || 'Line chart. ' + describe(d)) + '">' +
      '<img src="img/base.webp" alt="" width="1040" height="736"><img class="plot" src="img/' + n + '.webp" alt="" width="1040" height="736">' +
      (small ? '' : '<svg viewBox="0 0 1040 736" aria-hidden="true">' + T([5.6, GEO.title[1]], c.title, 'start', 'tt') + c.y.map((t, k) => T(GEO.y[k], t, 'end')).join('') + c.x.map((t, k) => T(GEO.x[k], t, 'middle')).join('') + (o.svg || '') + '</svg>') + '</div>';
  }

  /* ---------- sound: recordings the site already keeps. "peek=1" only asks for a kept recording: it can never make a new one ---------- */
  const url = t => '/api/voice?peek=1&v=am&t=' + encodeURIComponent(t), clips = {}, player = new Audio(); let playing = null;
  function hush() { player.pause(); if (playing) { playing.classList.remove('on'); playing = null; } }
  function listen(text, label, big) { return '<button type="button" class="snd' + (big ? ' big' : '') + '" data-say="' + esc(text) + '" aria-label="Listen: ' + esc(label || text) + '">' + ic('sound') + (big ? '' : '') + '</button>'; }
  async function sound(b) {
    if (playing === b) return hush(); hush(); const t = b.dataset.say; b.classList.add('wait');
    try {
      if (TEST.audio) throw 0;
      if (!clips[t]) { const r = await fetch(url(t)); if (!r.ok || !/^audio\//.test(r.headers.get('content-type') || '')) throw 0; clips[t] = URL.createObjectURL(await r.blob()); }
      if (!b.isConnected) return; player.src = clips[t]; playing = b; b.classList.add('on'); await player.play();
    } catch (e) { if (e && e.name === 'AbortError') return; hush(); if (b.isConnected) transcript(b, t); } finally { b.classList.remove('wait'); }
  }
  player.onended = hush;
  function transcript(b, t) {   // never the browser's own voice: the words are shown instead
    const box = b.closest('[data-tx]') || b.parentNode; if ($('.tx', box)) return;
    const p = document.createElement('p'); p.className = 'tx'; p.setAttribute('role', 'status'); p.innerHTML = '<b>No recording for this line yet.</b> Read it: “' + esc(t) + '”'; box.appendChild(p);
  }

  /* ---------- the run: resume, back, next ---------- */
  const fresh = () => ({ v: 1, key: KEY, i: 0, queue: STEPS.map(s => s.id), ans: {}, t0: Date.now() });
  const okRun = r => r && r.v === 1 && r.key === KEY && Array.isArray(r.queue) && r.queue.length >= STEPS.length && r.queue.every(q => BY[base(q)]) && r.i >= 0 && r.i <= r.queue.length;
  const base = q => String(q).replace(/~r$/, ''), keep = () => St.saveResume(R);
  const right = () => STEPS.filter(s => s.s && R.ans[s.id] && R.ans[s.id].ok).length;
  function go(d) { hush(); micStop(); R.i = Math.max(0, R.i + d); keep(); R.i >= R.queue.length ? finish() : draw(true); }
  function answer(ok, v) {   // first try counts; a missed task comes back once at the end, not scored (as in the app)
    const q = R.queue[R.i]; if (R.ans[q]) return; R.ans[q] = { ok: ok, v: v };
    if (!ok && !/~r$/.test(q)) R.queue.push(q + '~r'); keep();
  }

  /* ---------- screen frame ---------- */
  function top(s) {
    const now = PARTS.indexOf(s.part), rep = /~r$/.test(R.queue[R.i]);
    const seg = PARTS.map((p, k) => { const ids = R.queue.map((q, i) => [q, i]).filter(x => BY[base(x[0])].part === p && !/~r$/.test(x[0])), d = ids.filter(x => x[1] < R.i).length; return '<span class="seg"><i style="width:' + Math.round(d / ids.length * 100) + '%"></i></span>'; }).join('');
    return '<header class="top"><a class="rnd" href="' + MAP + '" aria-label="Leave the lesson. Your place is saved.">' + ic('x') + '</a>' +
      '<div class="prog" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="' + R.queue.length + '" aria-valuenow="' + R.i + '" aria-valuetext="Screen ' + (R.i + 1) + ' of ' + R.queue.length + '">' + seg + '</div></header>' +
      '<p class="eyebrow">' + (rep ? 'One more try' : esc(s.part) + ' <span>' + (now + 1) + ' of ' + PARTS.length + '</span>') + '</p>';
  }
  const foot = (label, dis, extra) => '<footer class="foot" id="foot"><div class="fb" id="fb" role="status"></div><div class="foot-in"><button type="button" class="btn quiet" id="bk"' + (R.i ? '' : ' disabled') + ' aria-label="Back">' + ic('back') + '<span>Back</span></button>' + (extra || '') + '<button type="button" class="btn gold" id="nx"' + (dis ? ' disabled' : '') + '>' + label + '</button></div></footer>';
  function screen(s, h, o) {
    o = o || {}; app.className = 'lesson'; app.innerHTML = top(s) + '<main class="stage' + (o.split ? ' split' : '') + '" data-step="' + s.id + '">' + h + '</main>' + foot(o.next || 'Next', o.wait, o.extra);
    $$('[data-say]').forEach(b => { b.onclick = () => sound(b); }); $('#bk').onclick = () => go(-1); $('#nx').onclick = () => go(1);
    scrollTo(0, 0);
  }
  const h1 = (t, more) => '<h1 tabindex="-1">' + t + '</h1>' + (more || '');
  function draw(move) {
    if (R.i >= R.queue.length) return finish();
    const q = R.queue[R.i], s = BY[base(q)], done = R.ans[q]; DRAW[s.k](s, done); if (move) { const h = $('h1'); if (h) h.focus({ preventScroll: true }); }
  }
  /* after an answer: words, an icon and colour together, never colour alone */
  function feedback(ok, s, ans, still) {
    const fb = $('#fb'), n = $('#nx'); $('#foot').classList.add(ok ? 'good' : 'bad');
    fb.innerHTML = '<span class="fi">' + ic(ok ? 'ok' : 'x') + '</span><p><b>' + (ok ? 'Correct' : 'Not quite') + '</b>' + (ans ? ' <span>Answer: <b>' + ans + '</b></span>' : '') + '<span class="why">' + esc(s.why || '') + '</span></p>';
    n.disabled = false; n.textContent = 'Continue'; n.onclick = () => go(1); if (!still) n.focus({ preventScroll: true });
    if (!ok && !still && !calm()) { const st = $('.stage'); st.classList.add('nudge'); }
  }

  /* ---------- the screens ---------- */
  const ru = w => w.ru ? '<details class="ru"><summary>Show Russian</summary><span lang="ru">' + esc(w.ru) + '</span></details>' : '';
  const DRAW = {
    word(s) {
      const w = W(s.word), e = esc(w.e).replace(new RegExp('\\b(' + { increase: 'increased', decline: 'decline', fluctuate: 'fluctuated', peak: 'peaked', 'remain stable': 'remained stable', overall: 'Overall' }[w.w] + ')\\b'), '<b>$1</b>');
      screen(s, '<div class="card show">' + chart(s.chart, { draw: true }) + '</div><div class="card body"><div class="wline">' + listen(w.w, w.w, true) + '<div>' + h1(esc(w.w)) + '<p class="pos">' + esc(w.p) + '</p></div></div><p class="def">' + esc(w.d) + '</p><div class="ex" data-tx>' + listen(w.e, 'the example sentence') + '<p>' + e + '</p></div>' + (s.note ? '<p class="note">' + s.note + '</p>' : '') + ru(w) + '</div>', { split: true });
    },
    stress(s) {
      const card = (kind, a, b, up, ipa, ex, say, lab) => '<section class="card st"><p class="kind">' + kind + '</p><div class="syl" role="img" aria-label="' + lab + '"><span class="' + (up === 0 ? 'up' : 'low') + '">' + a + '</span><span class="' + (up === 1 ? 'up' : 'low') + '">' + b + '</span></div><p class="ipa">' + ipa + '</p><div class="ex" data-tx>' + listen(say, kind + ': ' + say) + '<p>' + ex + '</p></div></section>';
      screen(s, h1(s.title, '<p class="lead">' + s.lead + '</p>') + '<div class="two">' + card('Noun', 'IN', 'crease', 0, '/ˈɪŋ.kriːs/', 'an <b>increase</b> in sales', 'increase', 'IN is strong, crease is weak') + card('Verb', 'in', 'CREASE', 1, '/ɪnˈkriːs/', 'Sales <b>increased</b> from 20 to 35 million.', W('increase').e, 'in is weak, CREASE is strong') + '</div>');
    },
    mc(s, done) {
      const pics = !!s.charts, list = s.charts || s.o;
      const opts = '<div class="opts' + (pics ? ' pics' : '') + '" role="group" aria-label="Answers">' + list.map((o, k) => '<button type="button" class="opt" data-k="' + k + '"' + (pics ? ' aria-label="Chart ' + 'ABCD'[k] + '. ' + esc(shape(o)) + '"' : s.ol ? ' aria-label="' + esc(s.ol[k]) + '"' : '') + '>' + (pics ? '<span class="let">' + 'ABCD'[k] + '</span>' + chart(o, { small: true }) : '<span>' + o + '</span>') + '<span class="mk"></span></button>').join('') + '</div>';
      const ask = h1(s.title) + (s.say ? '<div class="hear" data-tx>' + listen(s.say, 'the word', true) + '</div>' : '') + (s.quote ? '<p class="quote">' + s.quote + '</p>' : '');
      screen(s, s.chart ? '<div class="card show">' + chart(s.chart, { draw: !done }) + '</div><div class="ask">' + ask + opts + '</div>' : '<div class="ask wide">' + ask + opts + '</div>', { split: !!s.chart, wait: true });
      const show = (k, still) => { $$('.opt').forEach((b, i) => { b.disabled = true; b.classList.toggle('good', i === s.a); b.classList.toggle('bad', i === k && k !== s.a); $('.mk', b).innerHTML = i === s.a ? ic('ok') : i === k ? ic('x') : ''; }); feedback(k === s.a, s, k === s.a ? '' : pics ? 'chart ' + 'ABCD'[s.a] : list[s.a].replace(/ <i>.*/, ''), still); };
      if (done) return show(done.v, true);
      $$('.opt').forEach(b => { b.onclick = () => { const k = +b.dataset.k; answer(k === s.a, k); show(k); }; });
    },
    say(s) {
      screen(s, h1(s.title, '<p class="lead">' + s.lead + '</p>') + '<div class="card say"><div class="two tight"><div><p class="kind">Noun</p><div class="syl sm"><span class="up">IN</span><span class="low">crease</span></div></div><div><p class="kind">Verb</p><div class="syl sm"><span class="low">in</span><span class="up">CREASE</span></div></div></div>' +
        '<div class="ex" data-tx>' + listen('increase', 'the noun, increase') + '<p>Hear the noun</p></div><div class="recrow"><button type="button" class="btn navy" id="rec">' + ic('mic') + '<span>Record</span></button><button type="button" class="btn quiet" id="mine" hidden>' + ic('play') + '<span>My voice</span></button></div><p class="small" id="rm" role="status">This is not marked. Your recording stays on this phone and is deleted when you leave.</p></div>', { next: 'Skip' });
      $('#rec').onclick = record;
    },
    compare(s) {
      screen(s, h1(s.title) + '<div class="two">' + s.items.map(x => { const w = W(x[0]); return '<section class="card cmp">' + chart(x[1], { draw: true, small: true, label: 'Line chart. ' + describe(x[1]) }) + '<div class="cmpt"><div class="wline">' + listen(w.w) + '<h2>' + esc(w.w) + '</h2></div><p class="def">' + esc(w.d) + '</p><div class="ex" data-tx>' + listen(w.e, 'the example sentence') + '<p>' + esc(w.e).replace(w.w, '<b>' + w.w + '</b>') + '</p></div>' + ru(w) + '</div></section>'; }).join('') + '</div>');
    },
    prep(s) {
      const P = GEO.pts.increase, a = P[0], z = P[5], ring = p => '<circle class="ring" cx="' + p[0] * 10.4 + '" cy="' + p[1] * 7.36 + '" r="34"/>', num = (x, y, t) => '<text class="big" x="' + x + '" y="' + y + '" text-anchor="middle">' + t + '</text>';
      const marks = [ring(a) + num(a[0] * 10.4 + 6, a[1] * 7.36 - 48, '20'), ring(z) + num(z[0] * 10.4, z[1] * 7.36 - 48, '35'), num(z[0] * 10.4 + 92, (a[1] + z[1]) * 3.68 + 14, '15')];
      screen(s, '<div class="card show">' + chart('diff', { svg: '<g id="mk"></g>' }) + '</div><div class="ask">' + h1(s.title) + '<div class="tabs" role="tablist" aria-label="Choose a word">' + s.tabs.map((t, k) => '<button type="button" role="tab" id="t' + k + '" aria-controls="tp" data-t="' + k + '">' + t[0] + '</button>').join('') + '</div><div class="card tabp" role="tabpanel" id="tp" aria-live="polite"></div></div>', { split: true });
      const set = k => { $$('[data-t]').forEach((b, i) => { b.setAttribute('aria-selected', i === k); b.tabIndex = i === k ? 0 : -1; }); $('#tp').setAttribute('aria-labelledby', 't' + k); $('#mk').innerHTML = marks[k]; $('#tp').innerHTML = '<p class="def">' + s.tabs[k][0] + ' = ' + s.tabs[k][1] + '</p><p class="quote">' + s.tabs[k][2] + '</p>'; };
      $$('[data-t]').forEach((b, i) => { b.onclick = () => set(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: 2 }[e.key]; if (d) { const n = (i + d) % 3; set(n); $('#t' + n).focus(); } }; }); set(0);
    },
    slots(s, done) {
      const n = s.a.length; let pick = done ? done.v.slice() : [];
      screen(s, '<div class="card show">' + chart(s.chart, {}) + '</div><div class="ask">' + h1(s.title) + '<p class="quote" id="ln"></p><div class="bank" id="bank"></div></div>', { split: true, wait: true, next: 'Check' });
      const paint = () => {
        $('#ln').innerHTML = s.parts.map(p => typeof p === 'string' ? esc(p) : '<button type="button" class="slot' + (pick[p] ? ' full' : '') + '" data-s="' + p + '" aria-label="Gap ' + (p + 1) + (pick[p] ? ', ' + pick[p] + '. Press to remove' : ', empty') + '">' + (pick[p] || '&nbsp;') + '</button>').join('');
        $('#bank').innerHTML = s.bank.map(b => '<button type="button" class="chip" data-b="' + b + '"' + (pick.includes(b) || done ? ' disabled' : '') + '>' + b + '</button>').join('');
        if (done) return; $$('[data-b]').forEach(b => { b.onclick = () => { const k = [...Array(n).keys()].find(i => !pick[i]); if (k == null) return; pick[k] = b.dataset.b; paint(); const t = $('.chip:not([disabled])'); (pick.filter(Boolean).length === n ? $('#nx') : t).focus(); }; });
        $$('[data-s]').forEach(b => { b.onclick = () => { pick[+b.dataset.s] = ''; paint(); }; }); $('#nx').disabled = pick.filter(Boolean).length !== n;
      };
      const full = () => s.parts.map(p => typeof p === 'string' ? p : s.a[p]).join('');
      const end = still => { const ok = s.a.every((x, i) => x === pick[i]); paint(); $$('.slot').forEach((b, i) => { b.disabled = true; b.classList.add(pick[i] === s.a[i] ? 'good' : 'bad'); }); feedback(ok, s, ok ? '' : esc(full()), still); };
      paint(); if (done) return end(true);
      $('#nx').onclick = () => { answer(s.a.every((x, i) => x === pick[i]), pick); done = true; end(); };
    },
    order(s, done) {
      let pick = done ? done.v.slice() : []; const n = s.bank.length;
      screen(s, '<div class="ask wide">' + h1(s.title) + '<div class="line" id="ln" role="group" aria-label="Your sentence"></div><div class="bank" id="bank" role="group" aria-label="Words"></div></div>', { wait: true, next: 'Check' });
      const paint = f => {
        $('#ln').innerHTML = pick.map((k, i) => '<button type="button" class="chip in" data-p="' + i + '" aria-label="' + esc(s.bank[k]) + ', word ' + (i + 1) + '. Press to remove">' + esc(s.bank[k]) + '</button>').join('') || '<span class="ph">Tap the words below</span>';
        $('#bank').innerHTML = s.bank.map((w, k) => '<button type="button" class="chip" data-b="' + k + '"' + (pick.includes(k) || done ? ' disabled' : '') + '>' + esc(w) + '</button>').join('');
        if (done) { $$('.chip').forEach(b => { b.disabled = true; }); return; }
        $$('[data-b]').forEach(b => { b.onclick = () => { pick.push(+b.dataset.b); paint(1); }; }); $$('[data-p]').forEach(b => { b.onclick = () => { pick.splice(+b.dataset.p, 1); paint(1); }; });
        $('#nx').disabled = pick.length !== n; if (f) (pick.length === n ? $('#nx') : $('#bank .chip:not([disabled])')).focus({ preventScroll: true });
      };
      const ok = () => norm(pick.map(k => s.bank[k]).join(' ')) === norm(s.a), end = still => { done = true; paint(); $('#ln').classList.add(ok() ? 'good' : 'bad'); feedback(ok(), s, ok() ? '' : esc(s.a), still); };
      paint(); if (done) return end(true); $('#nx').onclick = () => { answer(ok(), pick); end(); };
    },
    repair(s, done) {
      let bad = done ? done.v[0] : -1, fix = done ? done.v[1] : '';
      screen(s, '<div class="card show">' + chart(s.chart, {}) + '</div><div class="ask">' + h1(s.title) + '<div class="line toks" id="ln" role="group" aria-label="Sentence"></div><div id="fx" aria-live="polite"></div></div>', { split: true, wait: true, next: 'Check' });
      const paint = () => {
        $('#ln').innerHTML = s.words.map((w, k) => '<button type="button" class="tok" data-w="' + k + '" aria-pressed="' + (k === bad) + '">' + esc(k === bad && fix ? fix : w) + '</button>').join('');
        $('#fx').innerHTML = bad < 0 ? '' : '<p class="small">Change “' + esc(s.words[bad].replace(/\.$/, '')) + '” to:</p><div class="bank">' + s.fix.map(f => '<button type="button" class="chip" data-f="' + f + '" aria-pressed="' + (f === fix) + '">' + f + '</button>').join('') + '</div>';
        $$('.tok, #fx .chip').forEach(b => { b.disabled = !!done; }); if (done) return;
        $$('[data-w]').forEach(b => { b.onclick = () => { bad = +b.dataset.w; fix = ''; paint(); $('#fx .chip').focus({ preventScroll: true }); }; }); $$('[data-f]').forEach(b => { b.onclick = () => { fix = b.dataset.f; paint(); $('#nx').focus({ preventScroll: true }); }; });
        $('#nx').disabled = !(bad >= 0 && fix);
      };
      const ok = () => bad === s.bad && fix === s.a, full = s.words.map((w, k) => k === s.bad ? s.a : w).join(' '), end = still => { done = done || true; paint(); $('#ln').classList.add(ok() ? 'good' : 'bad'); feedback(ok(), s, ok() ? '' : esc(full), still); };
      paint(); if (done) return end(true); $('#nx').onclick = () => { answer(ok(), [bad, fix]); end(); };
    },
    write(s, done) {
      const q = R.queue[R.i];
      screen(s, '<div class="card show">' + chart(s.chart, {}) + '</div><div class="ask">' + h1(s.title, '<p class="lead">' + s.lead + '</p>') + '<label class="vh" for="ta">Your description</label><textarea id="ta" rows="4" maxlength="400" placeholder="Overall, …" autocapitalize="sentences"></textarea><ul class="checks">' + s.checks.map(c => '<li><span class="ck"></span>' + esc(c[0]) + '</li>').join('') + '</ul><div id="md"></div></div>', { split: true, next: done ? 'Next' : 'Skip', extra: '<button type="button" class="btn navy" id="sm" disabled>Compare</button>' });
      const ta = $('#ta'); ta.value = (done && done.v) || R.draft || '';
      const upd = () => { s.checks.forEach((c, i) => { const li = $$('.checks li')[i], y = c[1].test(ta.value); li.classList.toggle('on', y); $('.ck', li).innerHTML = y ? ic('ok') : ''; li.setAttribute('aria-label', c[0] + (y ? ': found' : ': not yet')); }); $('#sm').disabled = ta.value.trim().split(/\s+/).length < 5; };
      const model = () => { $('#md').innerHTML = '<div class="card model"><p class="kind">A model answer</p><p>' + esc(s.model) + '</p><p class="small">This is not marked. Compare the overview, the verb and the numbers with yours.</p></div>'; $('#sm').hidden = true; $('#nx').textContent = 'Next'; };
      ta.oninput = () => { R.draft = ta.value; if (R.ans[q]) R.ans[q].v = ta.value; keep(); upd(); }; upd(); if (done) model();
      $('#sm').onclick = () => { R.ans[q] = { ok: true, v: ta.value }; keep(); model(); $('.model').scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); };
    },
    type(s, done) {
      screen(s, '<div class="ask wide">' + h1(s.title) + '<p class="quote">' + esc(s.clue) + '</p>' + (s.hint ? '<p class="small">' + esc(s.hint) + '</p>' : '') + '<label class="vh" for="ti">The word</label><input id="ti" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></div>', { wait: true, next: 'Check' });
      const t = $('#ti'), ok = () => s.a.includes(norm(t.value)), end = still => { t.disabled = true; t.classList.add(ok() ? 'good' : 'bad'); feedback(ok(), s, ok() ? '' : esc(s.a[0]), still); };
      if (done) { t.value = done.v; return end(true); }
      const send = () => { if (!t.value.trim() || t.disabled) return; answer(ok(), t.value); end(); };
      t.oninput = () => { $('#nx').disabled = !t.value.trim(); }; t.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send(); } }; $('#nx').onclick = send;
    }
  };
  const shape = n => ({ increase: 'The line goes up.', fluctuate: 'The line goes up and down several times.', stable: 'The line stays level.', decline: 'The line goes down.' }[n]);

  /* ---------- the microphone: optional, on the phone only ---------- */
  let mr = null, mine = '', tmr = 0;
  function micStop() { clearTimeout(tmr); try { if (mr && mr.state !== 'inactive') mr.stop(); } catch (e) {} mr = null; if (mine) { URL.revokeObjectURL(mine); mine = ''; } }
  async function record() {
    const b = $('#rec'), m = $('#rm'); if (mr && mr.state === 'recording') return mr.stop(); hush(); let st;
    try { if (TEST.mic) throw 0; st = await navigator.mediaDevices.getUserMedia({ audio: true }); if (!b.isConnected) return st.getTracks().forEach(x => x.stop()); if (!window.MediaRecorder) { st.getTracks().forEach(x => x.stop()); throw 0; } }
    catch (e) { if (!b.isConnected) return; b.hidden = true; m.className = 'note'; m.innerHTML = '<b>The microphone is off, and that is fine.</b> Say both words aloud, then press Next. To record later, allow the microphone in your phone’s settings.'; $('#nx').textContent = 'Next'; return; }
    const ch = [], r = mr = new MediaRecorder(st); r.ondataavailable = e => { if (e.data.size) ch.push(e.data); };
    r.onstop = () => { clearTimeout(tmr); st.getTracks().forEach(x => x.stop()); if (!b.isConnected) return; if (mine) URL.revokeObjectURL(mine); mine = URL.createObjectURL(new Blob(ch, { type: r.mimeType })); b.classList.remove('live'); $('span', b).textContent = 'Record again'; m.textContent = 'Now listen to yourself. Is the raised part stronger?'; const p = $('#mine'); p.hidden = false; p.onclick = () => { hush(); player.src = mine; player.play().catch(() => {}); }; $('#nx').textContent = 'Next'; };
    r.start(); b.classList.add('live'); $('span', b).textContent = 'Stop'; m.textContent = 'Recording. Say: IN-crease, in-CREASE.'; tmr = setTimeout(() => { if (r.state === 'recording') r.stop(); }, 6000);
  }

  /* ---------- the end ---------- */
  const strong = w => { const t = STEPS.filter(s => s.s && s.w === w && R.ans[s.id]); return t.length ? t.every(s => R.ans[s.id].ok) : null; };
  function finish() {
    if (!R.end) { const S = St.state(); R.end = St.complete(S, KEY, WORDS, right(), TOTAL); St.saveState(S); keep(); }   // once only: coming back to this screen gives no second XP
    const S = St.state(), e = R.end, weak = WORDS.filter(w => strong(w.w) === false).map(w => w.w);
    app.className = 'lesson end'; app.innerHTML = '<main class="stage fin"><img class="medal" src="img/medal.webp" alt="" width="340" height="340">' + h1(e.score >= 80 ? 'Excellent work' : e.score >= 50 ? 'Well done' : 'Good effort') + '<p class="lead">' + esc(LESSON.title) + '</p>' +
      '<div class="kpis"><div><b>+' + e.xp + '</b><span>XP</span></div><div><b>' + e.score + '%</b><span>first tries</span></div><div><b>' + S.streak + '</b><span>day streak</span></div></div>' +
      '<section class="card rev"><h2>Your eight words</h2><ul>' + WORDS.map(w => { const k = strong(w.w); return '<li class="' + (k === false ? 'weak' : k ? 'ok' : '') + '">' + listen(w.w) + '<span><b>' + esc(w.w) + '</b><small>' + esc(w.d) + '</small></span><em>' + (k === false ? 'Review' : k ? 'Strong' : 'Seen') + '</em></li>'; }).join('') + '</ul></section></main>' +
      '<footer class="foot"><div class="foot-in">' + (weak.length ? '<button type="button" class="btn navy" id="again">Review ' + weak.length + (weak.length > 1 ? ' words' : ' word') + '</button>' : '') + '<a class="btn gold" href="' + MAP + '" id="done">Finish</a></div></footer>';
    $$('[data-say]').forEach(b => { b.onclick = () => sound(b); }); $('#done').onclick = () => { St.saveResume(null); R = null; };
    if ($('#again')) $('#again').onclick = () => review(weak); scrollTo(0, 0); $('h1').focus({ preventScroll: true });
  }
  function review(weak) {   // only the missed tasks, not scored and without XP
    const ids = STEPS.filter(s => s.s && weak.includes(s.w) && !R.ans[s.id].ok).map(s => s.id); R.queue = R.queue.filter(q => !/~r$/.test(q)).concat(ids.map(i => i + '~r')); ids.forEach(i => { delete R.ans[i + '~r']; }); R.i = STEPS.length; keep(); draw(true);
  }

  /* ---------- the course map of the sample course: shows the saved place, score, XP and streak ---------- */
  function map() {
    hush(); micStop(); if ((St.resume() || {}).end) St.saveResume(null);   // a finished run is over: the next start is new
    const S = St.state(), r = St.resume(), open = okRun(r) && !r.end && (r.i > 0 || Object.keys(r.ans).length), d = S.done[KEY];
    app.className = 'map'; app.innerHTML = '<header class="mtop"><img src="/brand/if-shield-3d-180.webp" alt="" width="34" height="43"><div><b>IF IELTS</b><small>IF Academy</small></div><span class="stat" title="Day streak">' + ic('flame') + '<b id="stS">' + S.streak + '</b><span class="vh"> day streak</span></span><span class="stat" title="XP">' + ic('star') + '<b id="stX">' + S.xp + '</b><span class="vh"> XP</span></span></header>' +
      '<main class="stage mapm"><p class="eyebrow">' + esc(COURSE.title) + '</p>' + h1(esc(UNIT.title)) + '<section class="card hero"><div class="hero-t"><p class="kind">Vocabulary</p><h2>' + esc(LESSON.title) + '</h2><p>8 words, 5 short parts, about 10 minutes.</p>' + (open ? '<p class="small">Your place is saved: screen ' + (r.i + 1) + ' of ' + r.queue.length + '.</p>' : d ? '<p class="small">Best score: ' + d.score + '%</p>' : '') +
      '<div class="recrow"><a class="btn gold" id="go" href="' + HREF + '">' + (open ? 'Continue' : d ? 'Practise again' : 'Start') + '</a>' + (open ? '<button type="button" class="btn quiet" id="re">Start again</button>' : '') + '</div></div>' + chart('increase', { small: true, label: 'A rising line chart' }) + '</section>' +
      '<ol class="less">' + UNIT.lessons.map(l => { const x = S.done[[COURSE.id, UNIT.id, l.id].join('/')]; return '<li class="' + (x ? 'dn' : '') + '" data-l="' + l.id + '"><span class="dot">' + (x ? ic('ok') : '') + '</span><span>' + esc(l.title) + '</span><em>' + (x ? x.score + '%' : l.id === 'v' ? '' : 'Current design') + '</em></li>'; }).join('') + '</ol>' +
      '<details class="tools"><summary>Preview tools</summary><p class="small">This is a pilot with sample data. It does not use or change anyone’s real progress.</p><div class="bank"><button type="button" class="chip" data-fx="fresh">New learner</button><button type="button" class="chip" data-fx="returning">Returning learner</button></div>' +
      [['audio', 'Missing recordings'], ['mic', 'Microphone blocked'], ['motion', 'Reduced motion']].map(t => '<label class="sw"><input type="checkbox" data-t="' + t[0] + '"' + (TEST[t[0]] ? ' checked' : '') + '> ' + t[1] + '</label>').join('') + '</details></main>';
    if ($('#re')) $('#re').onclick = () => { St.saveResume(null); location.hash = HREF; };
    $$('[data-fx]').forEach(b => { b.onclick = () => { St.fixture(b.dataset.fx); map(); $('.tools').open = true; }; }); $$('.tools input').forEach(b => { b.onchange = () => { TEST[b.dataset.t] = b.checked; document.documentElement.classList.toggle('calm', calm()); }; });
  }
  function route() {
    document.documentElement.classList.toggle('calm', calm());
    if (location.hash === HREF) { const r = St.resume(); R = okRun(r) ? r : fresh(); if (R.end && R.i < STEPS.length) R = fresh(); keep(); return draw(true); }
    if (location.hash !== MAP) history.replaceState(null, '', location.pathname + location.search + MAP);
    map();
  }
  addEventListener('hashchange', route); addEventListener('pagehide', () => { hush(); micStop(); }); route();
})();
