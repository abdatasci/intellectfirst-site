/* Homepage behaviour (landing/home.html). Texts come from I18N, which the page itself defines. */
(function () {
  var $ = function (i) { return document.getElementById(i); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var lang = function () { return document.documentElement.lang || 'en'; };
  var tr = function (k) { return (I18N[lang()] || I18N.en)[k] || I18N.en[k] || ''; };
  var onLang = []; new MutationObserver(function () { onLang.forEach(function (f) { f(); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // menu
  var nav = $('nav'), bur = $('burger');
  function menu(o) { nav.classList.toggle('open', o); bur.setAttribute('aria-expanded', String(o)); bur.querySelector('use').setAttribute('href', o ? '#i-x' : '#i-menu'); }
  bur.onclick = function () { menu(!nav.classList.contains('open')); };
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.top')) menu(false); });

  // signed in: "Sign in" becomes "My account", and teachers get their classroom link
  var signed = false; try { signed = !!localStorage.getItem('gotrue.user') || /(?:^|; )nf_jwt=/.test(document.cookie); } catch (e) {}
  if (signed) {
    var a = $('navIn'), s = a.firstElementChild, reg = $('navReg'), put = function (el, k) { el.setAttribute('data-i18n', k); el.textContent = tr(k); };
    a.href = '/me/'; put(s, 'nav_account'); reg.hidden = true;
    fetch('/api/school/me', { credentials: 'same-origin' }).then(function (r) {
      if (r.status === 401) { a.href = '/me/#/login'; put(s, 'nav_signin'); reg.hidden = false; return null; }   // an old sign-in left in the browser
      return r.ok ? r.json() : null;
    }).then(function (d) {
      var r = d && d.profile && d.profile.role;
      if (r === 'teacher' || r === 'admin') { reg.hidden = false; reg.href = '/me/#/classroom'; put(reg.firstElementChild, 'nav_classroom'); }
    }).catch(function () {});
  }

  // who is learning: one panel open at a time
  var tabs = all('.who-b');
  tabs.forEach(function (b) {
    b.onclick = function () {
      if (b.getAttribute('aria-expanded') === 'true') return;
      tabs.forEach(function (x) { var on = x === b; x.setAttribute('aria-expanded', String(on)); $(x.getAttribute('aria-controls')).hidden = !on; });
      if (innerWidth <= 900) { var y = b.getBoundingClientRect().top; if (y < 76 || y > innerHeight * .6) scrollBy({ top: y - 90, behavior: 'instant' }); }   // an earlier panel closed above: keep the name in view
    };
  });

  // teacher profiles
  var bio = $('bio'), who = null;
  var P = { abdoulie: ['teacher_abdoulie_role', 'teacher_abdoulie_desc', 'teacher_abdoulie_philosophy'], aitach: ['teacher_aitach_role', 'teacher_aitach_desc'], alina: ['teacher_alina_role', 'teacher_alina_desc', 'teacher_alina_philosophy'], olya: ['teacher_olya_role', 'teacher_olya_desc'] };
  all('[data-bio]').forEach(function (b) {
    b.onclick = function () {
      var k = P[b.dataset.bio], im = b.querySelector('img'); who = b;
      $('bioI').src = im.currentSrc || im.src; $('bioN').textContent = b.querySelector('b').textContent;
      $('bioR').textContent = tr(k[0]); $('bioD').textContent = tr(k[1]); $('bioP').textContent = k[2] ? tr(k[2]) : ''; $('bioP').hidden = !k[2];
      bio.showModal(); bio.scrollTop = 0;
    };
  });
  bio.querySelector('.bio-x').onclick = function () { bio.close(); };
  bio.onclick = function (e) { if (e.target === bio) bio.close(); };
  bio.addEventListener('close', function () { if (who) who.focus({ preventScroll: true }); });

  // results and feedback approved by the director (published with the students' permission); the section stays hidden without them
  fetch('/api/school/feedback/public').then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) {
    var res = (d.results || []).slice(0, 2), fb = d.feedback || [], i = 0, open = false;
    if (!fb.length) return;
    fb.sort(function (a, b) { return (b.lang === lang()) - (a.lang === lang()); });
    var el = function (t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
    function scores() {
      var box = $('scores'); box.textContent = ''; box.hidden = !res.length; if (!res.length) box.parentNode.style.gridTemplateColumns = '1fr';
      res.forEach(function (r, n) { var p = el('div', 'p score ' + (n ? 'gold' : 'navy')), t = el('p'); t.append(el('b', '', r.exam), document.createTextNode(r.name + ' · ' + tr('fb_res'))); p.append(el('span', 'num', r.score), t); box.append(p); });
    }
    function say() {
      var f = fb[i], q = el('blockquote', f.text.length > 230 && open ? 'long' : ''), cut = f.text.length > 230 && !open, s = f.text;
      if (cut) { s = s.slice(0, 200); s = s.slice(0, s.lastIndexOf(' ')).replace(/[\s,.;:!?–—-]+$/, '') + '…'; }
      q.textContent = s; q.lang = f.lang || 'en'; var box = $('said'); box.textContent = ''; box.append(q);
      if (f.text.length > 230) { var b = el('button', 'more', tr(open ? 'fb_less' : 'fb_more')); b.type = 'button'; b.style.marginTop = '12px'; b.onclick = function () { open = !open; say(); box.querySelector('.more').focus(); }; box.append(b); }
      var by = $('saidBy'); by.textContent = ''; by.append(el('b', '', f.name), el('span', 'small', f.course || tr('fb_res')));
    }
    $('saidNav').hidden = fb.length < 2;
    all('button', $('saidNav')).forEach(function (b) { b.onclick = function () { i = (i + +b.dataset.d + fb.length) % fb.length; open = false; say(); }; });
    scores(); say(); $('feedback').hidden = false; onLang.push(scores, say);
  }).catch(function () {});

  // enquiry: builds the Telegram message, stores nothing
  var M = { en: ['Trial lesson request — Intellect First Academy', 'Student', 'Contact', 'Who is learning', 'Goal', 'Best time'], ru: ['Заявка на пробное занятие — Intellect First Academy', 'Ученик', 'Контакт', 'Кто учится', 'Цель', 'Удобное время'] };
  var F = ['tr_name', 'tr_contact', 'tr_who', 'tr_goal', 'tr_time'];
  function msg() { var m = lang() === 'en' ? M.en : M.ru; return [m[0]].concat(F.map(function (id, n) { var e = $(id); return m[n + 1] + ': ' + ((e.options ? e.options[e.selectedIndex].textContent : e.value) || '—'); })).join('\n'); }
  function upd() { $('tr_send').href = 'https://t.me/abliem?text=' + encodeURIComponent(msg()); }
  F.forEach(function (id) { $(id).addEventListener('input', upd); $(id).addEventListener('change', upd); }); onLang.push(upd); upd();
  $('tr_copy').onclick = function () { var s = this.firstElementChild; if (navigator.clipboard) navigator.clipboard.writeText(msg()).then(function () { s.textContent = tr('trial_copied'); setTimeout(function () { s.textContent = tr('trial_copy'); }, 1800); }, function () {}); };

  // chat menu and IF Assistant
  var fm = $('fabM'), fb2 = $('fabB'), box = $('aiBox'), A = $('aiMsgs'), I = $('aiIn'), SG = $('aiSugg'), go = $('aiForm').querySelector('button'), H = [];
  function chat(o) { fm.hidden = !o; fb2.setAttribute('aria-expanded', String(o)); }
  fb2.onclick = function () { chat(fm.hidden); };
  document.addEventListener('click', function (e) { if (!e.target.closest('#fab')) chat(false); });
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (nav.classList.contains('open')) { menu(false); bur.focus(); } if (!fm.hidden) { chat(false); fb2.focus(); } if (!box.hidden) closeAi(); });
  try { H = JSON.parse(sessionStorage.getItem('if-ai') || '[]'); } catch (e) {}
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (t) { return esc(t).replace(/(https?:\/\/[^\s)]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/@abliem/g, '<a href="https://t.me/abliem" target="_blank" rel="noopener">@abliem</a>').replace(/\n/g, '<br>'); };
  function draw() {
    A.innerHTML = '<div class="aim">' + fmt(tr('ai_hello')) + '</div>' + H.map(function (m) { return '<div class="aim ' + (m.role === 'user' ? 'au' : '') + '">' + fmt(m.content) + '</div>'; }).join(''); A.scrollTop = A.scrollHeight;
    SG.innerHTML = H.length ? '' : ['ai_q1', 'ai_q2', 'ai_q3', 'ai_q4'].map(function (k) { return '<button type="button">' + esc(tr(k)) + '</button>'; }).join('');
    all('button', SG).forEach(function (b) { b.onclick = function () { send(b.textContent); }; });
  }
  function send(t) {
    t = String(t || '').trim(); if (!t || go.disabled) return; H.push({ role: 'user', content: t }); I.value = ''; draw(); A.insertAdjacentHTML('beforeend', '<div class="aim">…</div>'); A.scrollTop = A.scrollHeight; go.disabled = true;
    fetch('/api/assistant/public/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: H.slice(-10) }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return r.ok && d.reply ? d.reply : tr(r.status === 429 ? 'ai_quota' : 'ai_err'); }); }).catch(function () { return tr('ai_err'); })
      .then(function (x) { H.push({ role: 'assistant', content: x }); H = H.slice(-30); try { sessionStorage.setItem('if-ai', JSON.stringify(H)); } catch (e) {} go.disabled = false; draw(); I.focus(); });
  }
  // the chat button waits until the opening screen has been read, so it never covers the two main buttons
  var fab = $('fab'); function wait() { fab.classList.toggle('wait', scrollY < 160 && fm.hidden); } addEventListener('scroll', wait, { passive: true }); wait();
  function openAi() { chat(false); box.hidden = false; $('fab').hidden = true; draw(); I.focus(); }
  function closeAi() { box.hidden = true; $('fab').hidden = false; fb2.focus(); }
  $('aiForm').onsubmit = function (e) { e.preventDefault(); send(I.value); };
  $('aiOpen').onclick = openAi; $('aiClose').onclick = closeAi; onLang.push(function () { if (!box.hidden) draw(); });
  if (/[?&#]ask\b/.test(location.href)) openAi();

  // panels below the fold settle into place once
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
    all('.rise').forEach(function (p) { io.observe(p); });
  } else all('.rise').forEach(function (p) { p.classList.add('in'); });
})();
