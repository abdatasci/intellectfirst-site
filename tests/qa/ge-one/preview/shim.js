/* Test version of My account and the IF App with made-up accounts (scripts/preview-one-course.mjs): the real pages, answered by the real
   server file inside this tab. ?as=director|teacher|student-…  ?page=app  ?one=off = the off switch  ?new=1 = start again. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), as = Q.get('as') || 'director', off = Q.get('one') === 'off', D = window.IFOneDemo, real = window.fetch.bind(window);
  if (!D.ACC[as]) as = 'director';
  window.__ONE_OFF = off;
  var json = function (b, s) { return new Response(JSON.stringify(b), { status: s || 200, headers: { 'Content-Type': 'application/json' } }); };
  var one = function (r) { return r.json().then(function (x) { x.on = x.on && !off; return json(x); }); };
  window.fetch = function (u, o) {
    var url = new URL(typeof u === 'string' ? u : u.url || String(u), location.href), p = url.pathname, m = (o && o.method || 'GET').toUpperCase();
    if (url.origin !== location.origin) return Promise.reject(new TypeError('the test version stays offline'));
    if (p.indexOf('/api/school/') === 0) return D.answer(as, new Request(url.href, { method: m, headers: { 'Content-Type': 'application/json' }, body: m === 'GET' || m === 'HEAD' ? undefined : o.body }));
    if (p.indexOf('/api/') === 0 || p.indexOf('/.netlify/') === 0) return Promise.resolve(json({}, 401));
    if (p === '/lessons/ge-one.json' || p === '/lessons/ge-switch.json') return real(u, o).then(one);
    return real(u, o);
  };
  navigator.sendBeacon = function (u, b) { window.fetch(u, { method: 'POST', body: b }); return true; };
  try { Object.defineProperty(navigator, 'serviceWorker', { value: undefined, configurable: true }); } catch (e) {}
  var here = function (x) { var q = new URLSearchParams(location.search); q.delete('new'); for (var k in x) if (x[k] == null) q.delete(k); else q.set(k, x[k]); return '?' + q; };
  document.addEventListener('click', function (e) {   // links between the two pages stay in the test version; the slides themselves stay locked
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.closest('#onedemo')) return; var u = new URL(a.href, location.href), me = document.documentElement.dataset.one === 'me';
    if (/^#\/(present|room)\//.test(u.hash) && (me && u.pathname === location.pathname || u.pathname === '/me/')) { e.preventDefault(); e.stopPropagation(); return note('Slides and lesson rooms stay locked in this test version. The address is kept: ' + u.hash); }
    if (u.origin === location.origin && (u.pathname === '/me/' || u.pathname === '/app/' || u.pathname === '/app/general/') && u.pathname !== location.pathname) { e.preventDefault(); e.stopPropagation(); location.href = '/demo/one-course/' + (u.pathname === '/me/' ? 'me' : 'app') + '/' + here({}) + u.hash; }
  }, true);
  function note(t) { var n = document.getElementById('onedemo-note'); n.textContent = t; }
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('div'); b.id = 'onedemo'; b.setAttribute('data-no-nav', '');
    b.style.cssText = 'position:sticky;top:0;z-index:99998;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:8px 14px;background:#E4B54F;color:#0B1930;font:600 14px/1.35 Inter,system-ui,sans-serif';
    var L = { director: 'Director', teacher: 'Teacher', 'student-course': 'Student, new B1 course', 'student-video': 'Student, earlier video book', 'student-none': 'Student, no course chosen', 'student-ef': 'Student, English File', 'student-teen': 'Student, Teens' }, me = document.documentElement.dataset.one === 'me';
    b.innerHTML = '<span>Test version, made-up accounts. Nothing is saved to the school.</span><label>Signed in as <select id="onedemo-as" style="font:inherit;padding:6px;max-width:60vw">' + Object.keys(L).map(function (k) { return '<option value="' + k + '"' + (k === as ? ' selected' : '') + '>' + L[k] + '</option>'; }).join('') + '</select></label>' +
      '<a style="color:inherit" href="/demo/one-course/' + (me ? 'app' : 'me') + '/' + here({}) + (me ? '#/courses' : '#/classroom') + '">' + (me ? 'Open the IF App' : 'Open the classroom') + '</a><a style="color:inherit" href="' + here({ one: off ? null : 'off' }) + location.hash + '">One-course switch is ' + (off ? 'OFF: turn on' : 'ON: turn off') + '</a><a style="color:inherit" href="' + here({ 'new': 1 }) + location.hash + '">Start again</a><span id="onedemo-note" role="status"></span>';
    var stay = function () { if (!b.isConnected) document.body.insertBefore(b, document.body.firstChild); }; stay(); new MutationObserver(stay).observe(document.body, { childList: true });   // the app draws its page anew
    document.getElementById('onedemo-as').onchange = function () { location.href = here({ as: this.value }) + (me ? '#/classroom' : '#/courses'); };
  });
})();
