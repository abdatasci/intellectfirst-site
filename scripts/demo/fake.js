/* The made-up school of the demo copy. Runs before every other script. No request to /api/ or /.netlify/ ever leaves the browser. */
(function () {
  var raw = window.fetch.bind(window), P = function (o) { var p = { role: 'student', phone: '', since: '2026-12-20', study: [], level: 'B1', track: 'outside', placementPending: false }; for (var k in o) p[k] = o[k]; return p; };
  var ROLES = {
    visitor: ['Visitor', null],
    student: ['Student, B1', { access: 'member', profile: P({ name: 'Demo Student', study: ['ge:B1'] }) }],
    exams: ['IELTS student', { access: 'member', profile: P({ name: 'Demo Candidate', study: ['ielts'], level: 'B2' }) }],
    child: ['Young learner', { access: 'member', profile: P({ name: 'Demo Child', study: ['yl:movers'], level: 'A1' }) }],
    parent: ['Parent', { access: 'member', profile: P({ role: 'guest', name: 'Demo Parent', track: 'parent', child: 'Demo Child', study: ['yl:movers'] }) }]
  };
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var role = ROLES[get('demo.role')] ? get('demo.role') : 'visitor', acct = ROLES[role][1], at = Date.parse('2026-12-26T10:00:00Z'), done = {};
  ({ student: ['ge-b1/u1/v', 'ge-b1/u1/g', 'ge-b1/u1/r'], exams: ['ielts/u1/v', 'ielts/u1/g'], child: ['yl-movers/u1/v'], parent: ['yl-movers/u1/v'] }[role] || []).forEach(function (k, i) { done[k] = { score: 80 + i * 5, at: at }; });
  function answer(path, method) {
    if (/^\/api\/ef\/[^/]+$/.test(path)) return [200, { open: [], mode: 'free', classes: [] }];
    if (!acct) return [401, { error: 'signin' }];
    if (path === '/api/school/me') return [200, { user: { id: 'demo-' + role, email: role + '@example.invalid' }, classes: [], teachers: [], books: [], access: acct.access, profile: acct.profile }];
    if (path === '/api/school/app/progress' && method === 'GET') return [200, { progress: { done: done, xp: 140, streak: 3, last: '2026-12-26' } }];
    if (path === '/api/school/me/lessons') return [200, { lessons: [] }];
    if (path.indexOf('/api/school/') === 0 && method !== 'GET') return [200, { ok: true }];   // nothing is sent or kept
    return [404, { error: 'demo' }];
  }
  window.fetch = function (input, init) {
    var u = new URL(typeof input === 'string' ? input : (input && input.url) || String(input), location.href), m = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    if (/^\/(api|\.netlify)\//.test(u.pathname) || u.origin !== location.origin) {
      var a = u.origin === location.origin ? answer(u.pathname, m) : [404, { error: 'demo' }];
      return new Promise(function (ok) { setTimeout(function () { ok(new Response(JSON.stringify(a[1]), { status: a[0], headers: { 'Content-Type': 'application/json' } })); }, 250); });   // about what the real server takes
    }
    if (get('demo.cut') && /^\/app\/(_v|content)\/(?!core|outline)/.test(u.pathname)) return new Promise(function (_, no) { setTimeout(function () { no(new TypeError('demo: connection cut')); }, 400); });
    return raw(input, init);
  };
  window.XMLHttpRequest = window.WebSocket = window.EventSource = function () { throw new Error('not in the demo'); };
  try { navigator.sendBeacon = function () { return false; }; } catch (e) {}
  /* ---------- what is not in the demo ----------
     Any link that leads outside the app pages, any game or test, and booklet buttons get a "Not in demo" mark. Tapping one says so and stays here. */
  var W = {
    en: ['Not in demo', '{x} is not in this demo. You are still on the same page.', 'Demo', 'change', 'Course connection', 'on', 'CUT', ['Visitor', 'Student, B1', 'IELTS student', 'Young learner', 'Parent'], 'This'],
    ru: ['Нет в демо', '{x}: в этой демоверсии недоступно. Вы остались на той же странице.', 'Демо', 'сменить', 'Связь с курсами', 'есть', 'НЕТ', ['Гость', 'Студент, B1', 'Студент IELTS', 'Ребёнок', 'Родитель'], 'Раздел'],
    kk: ['Демода жоқ', '{x}: бұл демо нұсқада қолжетімсіз. Сіз сол бетте қалдыңыз.', 'Демо', 'ауыстыру', 'Курстармен байланыс', 'бар', 'ЖОҚ', ['Қонақ', 'Студент, B1', 'IELTS студенті', 'Бала', 'Ата-ана'], 'Бөлім']
  };
  var words = function () { return W[get('if.lang')] || W.en; };
  var WORDSETS = /^#\/play\/voc-(a1|a2|b1|b2|c1|ielts)$/;   // these open word sets inside the app
  function outside(a) {
    if (a.hasAttribute('data-mat')) return /-booklet/.test(a.getAttribute('data-mat'));   // booklet PDFs (the other data-mat buttons choose courses)
    var h = a.getAttribute('href'); if (!h) return false;
    var u; try { u = new URL(h, location.href); } catch (e) { return true; }
    if (u.origin !== location.origin) return true;
    if (u.pathname !== '/' && !/^\/app\/((general|kids|ielts|business|lingo)\/)?$/.test(u.pathname)) return true;
    return /^#\/play\//.test(u.hash) && !WORDSETS.test(u.hash);
  }
  function mark() {
    var w = words()[0];
    document.querySelectorAll('a[href],[data-mat]').forEach(function (a) {
      if (a.closest('#demo-line')) return;
      var off = outside(a), tag = a.querySelector('.demo-tag');
      if (!off) { if (tag) { tag.remove(); a.classList.remove('demo-off'); a.removeAttribute('aria-disabled'); } return; }
      if (tag && tag.textContent === w) return;
      if (!tag) { tag = document.createElement('span'); tag.className = 'demo-tag'; a.appendChild(tag); a.classList.add('demo-off'); a.setAttribute('aria-disabled', 'true'); }
      if (!a.dataset.demoName) a.dataset.demoName = a.getAttribute('aria-label') || (a.querySelector('h3,strong') || {}).textContent || [].map.call(a.childNodes, function (n) { return n === tag ? '' : n.textContent; }).join('').trim() || '';
      tag.textContent = w; if (a.hasAttribute('aria-label')) a.setAttribute('aria-label', a.dataset.demoName + ' (' + w + ')');
    });
    document.querySelectorAll('audio[src^="http"]').forEach(function (x) { var p = document.createElement('p'); p.className = 'demo-note'; p.textContent = '🎧 ' + words()[1].replace('{x}', 'Podcast'); x.replaceWith(p); });   // recordings kept on other sites
  }
  var hide;
  function say(name) {
    var b = document.getElementById('demo-say');
    if (!b) { b = document.createElement('div'); b.id = 'demo-say'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.textContent = ''; b.hidden = false;
    setTimeout(function () { b.textContent = words()[1].replace('{x}', name ? '“' + name.replace(/\s+/g, ' ').slice(0, 60) + '”' : words()[8]); }, 30);   // a fresh change, so screen readers read it every time
    clearTimeout(hide); hide = setTimeout(function () { b.hidden = true; }, 7000);
  }
  ['click', 'auxclick'].forEach(function (ev) {
    window.addEventListener(ev, function (e) {
      if (e.button === 2) return; var a = e.target.closest && e.target.closest('a[href],[data-mat]'); if (!a || a.closest('#demo-line') || !outside(a)) return;
      e.preventDefault(); e.stopImmediatePropagation(); say(a.dataset.demoName || a.textContent);
    }, true);
  });
  // an address of a game typed or saved: the games list instead of an empty frame
  function noGame() { if (/^#\/play\//.test(location.hash) && !WORDSETS.test(location.hash.split('?')[0])) { history.replaceState(null, '', '#/practice'); return true; } }
  if (noGame()) (function wait() { if (document.getElementById('demo-line')) say(''); else setTimeout(wait, 100); })();   // once the app has drawn its page
  window.addEventListener('hashchange', function () { if (noGame()) say(''); }, true);

  // a line at the top of every page: who you are, and a switch that cuts the connection
  function strip() {
    var w = words(), d = document.getElementById('demo-line'); if (document.getElementById('ifboot') || (d && d.lang === (get('if.lang') || 'en'))) return;
    if (!d) { d = document.createElement('div'); d.id = 'demo-line'; d.innerHTML = '<a href="/"></a><button type="button"></button>'; document.body.prepend(d); d.lastChild.onclick = function () { if (get('demo.cut')) { localStorage.removeItem('demo.cut'); show(); } else { localStorage.setItem('demo.cut', '1'); location.reload(); } }; }   // cutting starts the page again, so nothing is ready in advance
    var show = function () { var w = words(); d.lastChild.textContent = w[4] + ': ' + (get('demo.cut') ? w[6] : w[5]); };
    d.lang = get('if.lang') || 'en'; d.firstChild.textContent = w[2] + ': ' + w[7][Object.keys(ROLES).indexOf(role)] + ' (' + w[3] + ')'; show();
  }
  var css = document.createElement('style');
  css.textContent = '#demo-line{display:flex;flex-wrap:wrap;gap:0 14px;align-items:center;justify-content:center;background:#fff3cd;color:#3b2f00;font:14px/1.3 system-ui,sans-serif;padding:0 10px}#demo-line>*{display:inline-flex;align-items:center;min-height:44px;color:inherit;font:inherit;border:0;background:none;padding:0;text-decoration:underline;cursor:pointer}' +
    '.demo-tag{display:inline-block;width:max-content;max-width:100%;box-sizing:border-box;background:#fff3cd;color:#3b2f00;border:1px solid #b58900;border-radius:6px;padding:1px 6px;font:600 12px/1.35 system-ui,sans-serif;letter-spacing:0;text-transform:none;white-space:nowrap;margin:4px 0 0 6px;vertical-align:middle}' +
    '.demo-off{cursor:not-allowed}.nav .demo-tag{font-size:11px;padding:0 3px;margin:0}.top .acct{position:relative}.top .acct .demo-tag,.top .stats .btn .demo-tag{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);border:0}' +
    '.top .acct.demo-off,.top .stats .btn.demo-off{outline:2px dashed #b58900;outline-offset:1px}.focus-course .demo-tag,.focus-product .demo-tag{margin-left:0}' +
    '.demo-note{background:#fff3cd;color:#3b2f00;border-radius:12px;padding:12px 14px}#demo-say{position:fixed;left:12px;right:12px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:99999;max-width:520px;margin:auto;background:#3b2f00;color:#fff;border-radius:14px;padding:14px 16px;font:16px/1.4 system-ui,sans-serif}#demo-say[hidden]{display:none}';
  document.documentElement.appendChild(css);
  document.addEventListener('DOMContentLoaded', function () {
    var due = 0, all = function () { due = 0; strip(); mark(); }; all();
    new MutationObserver(function () { if (!due) { due = 1; Promise.resolve().then(all); } }).observe(document.body, { childList: true, subtree: true });
  });
})();
