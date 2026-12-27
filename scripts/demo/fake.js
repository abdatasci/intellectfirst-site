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
    if (get('demo.cut') && u.pathname.indexOf('/app/content/') === 0) return new Promise(function (_, no) { setTimeout(function () { no(new TypeError('demo: connection cut')); }, 400); });
    return raw(input, init);
  };
  window.XMLHttpRequest = window.WebSocket = window.EventSource = function () { throw new Error('not in the demo'); };
  try { navigator.sendBeacon = function () { return false; }; } catch (e) {}
  // a line at the top of every page: who you are, and a switch that cuts the connection
  function strip() {
    if (document.getElementById('demo-line') || document.getElementById('ifboot')) return;
    var d = document.createElement('div'); d.id = 'demo-line'; d.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center;justify-content:center;background:#fff3cd;color:#3b2f00;font:14px/1.3 system-ui,sans-serif;padding:0 12px';
    d.innerHTML = '<a href="/" style="display:inline-flex;align-items:center;min-height:44px;color:inherit">Demo: ' + ROLES[role][0] + ' (change)</a><button type="button" style="min-height:44px;border:0;background:none;font:inherit;color:inherit;text-decoration:underline;cursor:pointer">Course connection: ' + (get('demo.cut') ? 'CUT' : 'on') + '</button>';
    d.lastChild.onclick = function () { if (get('demo.cut')) { localStorage.removeItem('demo.cut'); d.lastChild.textContent = 'Course connection: on'; } else { localStorage.setItem('demo.cut', '1'); location.reload(); } };   // cutting starts the page again, so nothing is ready in advance
    document.body.prepend(d);
  }
  document.addEventListener('DOMContentLoaded', function () { strip(); new MutationObserver(strip).observe(document.body, { childList: true }); });
})();
