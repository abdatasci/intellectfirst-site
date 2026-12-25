/* Behaviour of /online/. The page defines RU (Russian texts); the English ones are read from the page. */
(function () {
  var $ = function (i) { return document.getElementById(i); }, all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var EN = {}, L = 'en', RUB = null, where = 'kz', word = '';
  all('[data-i]').forEach(function (e) { EN[e.dataset.i] = e.textContent; });
  var t = function (en, ru) { return L === 'ru' ? ru : en; };

  // plans: tenge from if-prices.js, roubles from the school's own settings (the apply page reads the same ones)
  function plans() {
    all('[data-plan]').forEach(function (b) {
      var id = b.dataset.plan, r = where === 'ru' && RUB && RUB[id], P = window.IF_PRICES;
      if (r) b.firstElementChild.textContent = String(r).replace(/\B(?=(\d{3})+(?!\d))/g, L === 'ru' ? '\u00a0' : ',') + '\u00a0₽';
      else if (P) b.firstElementChild.textContent = P.price('online.' + id, L);
    });
    all('[data-cta]').forEach(function (e) { e.textContent = where === 'other' ? t('Enquire', 'Заявка') : t('Choose', 'Выбрать'); });
    all('.seg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.c === where)); });
    $('payN').textContent = t('Every plan includes the IF App, homework and progress tests. ', 'В каждый тариф входят IF App, домашние задания и тесты. ') + (where === 'other'
      ? t('Nothing to pay now. You send an enquiry, then IF Academy writes to you to agree how you pay and lesson times in your time zone.', 'Сейчас ничего платить не нужно. Вы отправляете заявку, а IF Academy напишет вам, чтобы договориться о способе оплаты и времени занятий в вашем часовом поясе.')
      : where === 'ru' ? t('You pay by bank transfer from Russia and get a receipt for every payment.', 'Оплата банковским переводом из России; на каждый платёж — чек.')
        : t('You pay by Kaspi and get a receipt for every payment.', 'Оплата через Kaspi; на каждый платёж — чек.'));
  }
  all('.seg button').forEach(function (b) { b.onclick = function () { where = b.dataset.c; plans(); }; });
  fetch('/api/online/settings').then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) {
    (d.plans || []).forEach(function (p) { if (p.rub > 0) (RUB = RUB || {})[p.id] = p.rub; }); plans();
  }).catch(function () {});

  // language: English and Russian, as before
  function set(l, keep) {
    L = l; document.documentElement.lang = l; var D = l === 'ru' ? RU : EN;
    all('[data-i]').forEach(function (e) { var v = D[e.dataset.i]; if (v != null) e.textContent = v; });
    all('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === l)); });
    plans(); if (TCH) teachers(); if (!keep) try { localStorage.setItem('if_lang', l); } catch (e) {}
  }
  all('.lang button').forEach(function (b) { b.onclick = function () { set(b.dataset.l); }; });
  var saved = null; try { saved = localStorage.getItem('if_lang'); } catch (e) {}
  var q = new URLSearchParams(location.search).get('lang');
  set(q === 'ru' || q === 'en' ? q : saved === 'ru' || saved === 'kk' ? 'ru' : saved ? 'en' : /^(ru|kk)/i.test(navigator.language || '') ? 'ru' : 'en', true);

  // menu
  var nav = $('nav'), bur = $('burger');
  function menu(o) { nav.classList.toggle('open', o); bur.setAttribute('aria-expanded', String(o)); bur.querySelector('use').setAttribute('href', o ? '#i-x' : '#i-menu'); }
  bur.onclick = function () { menu(!nav.classList.contains('open')); };
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.top')) menu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); bur.focus(); } });

  // the demo question
  var SAY = { louder: 'Think again: we’re in a library.', faster: 'That changes the speed. What about the volume?', softer: 'Yes! “Softer” is quieter, and it’s polite.' };
  all('.opts button').forEach(function (b) {
    b.setAttribute('aria-pressed', 'false');
    b.onclick = function () {
      word = b.dataset.w; $('gap').textContent = word; $('bubT').textContent = SAY[word]; $('bubT').lang = 'en';
      all('.opts button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); x.classList.toggle('ok', x === b && word === 'softer'); });
    };
  });

  // goals (tabs: click, arrow keys, Home and End)
  var tabs = all('[role=tab]');
  function open(tb, f) { tabs.forEach(function (x) { var on = x === tb; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; $(x.getAttribute('aria-controls')).hidden = !on; }); if (f) tb.focus(); }
  tabs.forEach(function (tb, i) {
    tb.onclick = function () { open(tb); };
    tb.onkeydown = function (e) { var n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (n == null) return; e.preventDefault(); open(tabs[(n + tabs.length) % tabs.length], true); };
  });

  // the other online teachers (Abdoulie has his own panel above)
  var TCH = [];
  function teachers() {
    var box = $('tmore'); box.textContent = ''; box.hidden = !TCH.length;
    TCH.forEach(function (x) {
      var c = document.createElement('div'), i = document.createElement('i'), w = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
      c.className = 'p tcard'; s.className = 'small'; b.textContent = x.name; s.textContent = (L === 'ru' && x.ru && x.ru.intro) || x.intro || x.levels || '';
      if (x.photo) i.style.backgroundImage = 'url(/api/online/photo/' + encodeURIComponent(x.uid) + ')'; else i.textContent = x.name[0];
      w.append(b, s); c.append(i, w); box.append(c);
    });
  }
  fetch('/api/online/teachers').then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) {
    TCH = (d.teachers || []).filter(function (x) { return x.name && !/abdoulie/i.test(x.name); }); teachers();
  }).catch(function () {});

  // panels below the fold settle into place once
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
    all('.rise').forEach(function (p) { io.observe(p); });
  } else all('.rise').forEach(function (p) { p.classList.add('in'); });
})();
