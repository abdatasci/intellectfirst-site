/* Player for the large-text slides, and the before/after page. The original deck (/lessons/ge-b1-1a/) is only read. */
(() => {
  const $ = (id) => document.getElementById(id), stage = $('stage');
  const NEW = 'slides/', OLD = '/lessons/ge-b1-1a/';
  let D, OS, n = 1, k = 0;

  // draws slide n with its first k clicks shown
  function draw(el, base, steps, n, k, v, alt) {
    const im = new Image(); im.alt = alt || ''; im.src = `${base}${n}.webp?v=${v}`; el.replaceChildren(im);
    (steps[n] || []).slice(0, k).forEach((p, i) => patch(el, `${base}${n}-${i + 1}.webp?v=${v}`, p));
  }
  function patch(el, src, [x, y]) {
    const im = new Image(); im.alt = '';
    im.style.left = x / 19.2 + '%'; im.style.top = y / 10.8 + '%';
    im.onload = () => { im.style.width = im.naturalWidth / 19.2 + '%'; }; im.src = src; el.append(im);
  }
  const clicks = (i) => (D.steps[i] || []).length;
  function show() {
    draw(stage, NEW, D.steps, n, k, D.v, D.text[n - 1]);
    const c = clicks(n); $('pos').textContent = `Slide ${n} of ${D.n}` + (c ? `, step ${k} of ${c}` : '');
    $('prev').disabled = n === 1 && !k; $('next').disabled = n === D.n && k === c;
    $('big').replaceChildren(...D.lines[n - 1].filter((l) => l[0] <= k).map((l) => Object.assign(document.createElement('li'), { textContent: l[1] })));   // phones only
    history.replaceState(null, '', '#' + n);
    if (n < D.n) new Image().src = `${NEW}${n + 1}.webp?v=${D.v}`;
  }
  const next = () => { if (k < clicks(n)) k++; else if (n < D.n) { n++; k = 0; } show(); };
  const prev = () => { if (k) k--; else if (n > 1) { n--; k = clicks(n); } show(); };

  const PAIRS = [
    ['Warm-up', 'Four broad questions become one task with two steps.', [3], [3]],
    ['New words', 'Two words on a slide instead of four. Meanings and examples are the same as before, at twice the size.', [4], [4, 5]],
    ['About you', 'Six copies of “Use … to talk about your life” become three different sentences to finish.', [9], [28]],
    ['Question wall', 'Six questions on one slide become two slides with three each.', [11], [29, 30]],
    ['Word race', 'The game read out the same meanings a third time. Now each word has a new clue.', [12], [31]],
  ];
  const SWAPS = [
    ['What do you already know about work? / Which English words on this topic do you already know?', 'Slide 3, questions 1 and 4: the same question', 'Guess what each number means. Which number would you like to change? Why?'],
    ['What is the best and worst thing about work?', 'Slide 3: the discussion task asks this again', 'Used once only, as the ranking task “What makes a job good?”'],
    ['Tell your partner a short story about work. / Tell a story that uses three of the words.', 'Slides 3 and 11', 'What’s the strangest job you’ve ever heard of?'],
    ['Match the words and meanings', 'Slide 7 repeats the meanings from slides 4 and 5', 'Which words go together? (miss… a deadline)'],
    ['Complete the sentences: “The deadline for the report is Friday.”', 'Slide 8 repeats six example sentences from slides 4 and 5', 'Homework: worksheet task 8, with eight new sentences'],
    ['Use “stressful” to talk about your life. (and five more)', 'Slide 9: one question, six times', 'With my first salary, I bought (or I’ll buy)… / The funniest thing a colleague or classmate has said is… / The best advice I’ve had about work or study is…'],
    ['Teach your partner the hardest word from today.', 'Slide 11, question 6: close to question 1', 'Which job should a robot never do?'],
    ['Agree or disagree: work is more important now than ten years ago.', 'Slide 11: the Lesson 1C debate asks this again', 'Should people change jobs every five years?'],
    ['Describe a person you know using two new words.', 'Slide 11: close to “A good colleague is someone who…” on the worksheet', 'Who has a job that you couldn’t do?'],
  ];
  function compare() {
    const el = $('compare'), all = (b, s, v, i, t) => { const d = document.createElement('div'); d.className = 'stage'; draw(d, b, s, i, (s[i] || []).length, v, t); return d; };
    el.innerHTML = '<h2>The same moments, before and after</h2><p>All clicks are shown. The original deck has not been changed.</p>';
    for (const [h, p, a, b] of PAIRS) {
      const s = document.createElement('section'); s.innerHTML = '<h2></h2><p></p><div class="ba"><figure><figcaption>Before</figcaption></figure><figure><figcaption>After</figcaption></figure></div>';
      s.querySelector('h2').textContent = h; s.querySelector('p').textContent = p;
      const f = s.querySelectorAll('figure');
      a.forEach((i) => f[0].append(all(OLD, OS, D.v, i, 'Original slide ' + i))); b.forEach((i) => f[1].append(all(NEW, D.steps, D.v, i, D.text[i - 1])));
      el.append(s);
    }
    const H = ['Before', 'Why it was a repeat', 'Now'];
    const s = document.createElement('section'); s.innerHTML = `<h2>Repeated questions and what replaced them</h2><div class="wrap"><table><thead><tr>${H.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`;
    for (const r of SWAPS) { const tr = document.createElement('tr'); r.forEach((x, i) => { const td = document.createElement('td'); td.dataset.h = H[i]; td.textContent = x; tr.append(td); }); s.querySelector('tbody').append(tr); }
    el.append(s);
  }
  function tab(t) {
    for (const x of ['slides', 'compare']) { $(x).hidden = x !== t; document.querySelector(`[data-t=${x}]`).setAttribute('aria-pressed', x === t); }
    if (t === 'compare' && !$('compare').children.length) compare();
  }
  document.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => tab(b.dataset.t); });
  $('next').onclick = next; $('prev').onclick = prev;
  $('full').onclick = () => $('slides').requestFullscreen?.();
  if (!document.fullscreenEnabled) $('full').hidden = true;
  let x0 = null, swiped = false;
  stage.addEventListener('pointerdown', (e) => { x0 = e.clientX; swiped = false; });
  stage.addEventListener('pointerup', (e) => { const d = e.clientX - x0; if (Math.abs(d) > 50) { swiped = true; (d < 0 ? next : prev)(); } });
  stage.onclick = (e) => { if (swiped) return; const r = stage.getBoundingClientRect(); (e.clientX - r.left < r.width * .25 ? prev : next)(); };
  addEventListener('keydown', (e) => {
    if ($('slides').hidden) return;
    if (['ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); next(); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); prev(); }
  });
  const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
  Promise.all([get(NEW + 'deck.json'), get(OLD + 'steps.json')]).then(([d, o]) => {
    D = d; OS = o; const h = parseInt(location.hash.slice(1), 10); if (h > 0 && h <= D.n) n = h;
    show(); if (location.search.includes('compare')) tab('compare');
  }).catch(() => { $('pos').textContent = 'The slides did not load. Please refresh the page.'; });
})();
