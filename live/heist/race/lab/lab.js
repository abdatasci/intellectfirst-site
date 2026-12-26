/* TEST ONLY. Loaded between live.js and the unchanged game.js: room calls go to the test service, messages travel over the network through it,
   and everything this page keeps in the browser has its own names, so nothing of the real games is read or changed. */
(function () {
  'use strict'; var L = window.LIVE, who = window.LAB, pre = 'heistlab.' + who.id + '.', SP = Storage.prototype, g = SP.getItem, s = SP.setItem, r = SP.removeItem, HK = 'hostkey';
  SP.getItem = function (k) { return g.call(this, pre + k); }; SP.setItem = function (k, v) { s.call(this, pre + k, v); }; SP.removeItem = function (k) { r.call(this, pre + k); };
  var post = async function (path, body) { var q = await fetch('/api/heist-lab/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'omit' }), d = await q.json().catch(function () { return {}; }); if (!q.ok) { var e = new Error(d.error || q.status); e.code = d.error; e.status = q.status; throw e; } return d; };
  L.local = false; L.api = async function (path, body) { body = Object.assign({}, body); if (path !== 'join' && path !== 'host') { var k = JSON.parse(localStorage.getItem(HK) || '{}'); body.token = k[body.pin]; } var d = await post(path, body); if (path === 'host') { var o = {}; o[d.room.pin] = d.token; localStorage.setItem(HK, JSON.stringify(o)); } return d; };
  L.connect = async function (o) {
    var token = await o.token(), subs = { h: [], p: [] }, out = [], states = [], at = null, first = true, dead = false, up = false, host = o.clientId === 'host', idle = 0; window.LABNET = { sent: 0, got: 0, trips: 0, ms: 0 };
    var loop = async function () {
      if (dead) return; var send = out.splice(0, 12), t = performance.now(), wait = 260; try { var d = await post('sync', { pin: o.pin, pid: host ? undefined : o.clientId, token: token, first: first, at: at, out: send }); at = d.at; first = false; if (!up) { up = true; states.forEach(function (f) { f('connected'); }); } LABNET.sent += send.length; LABNET.got += d.in.length; LABNET.trips++; LABNET.ms += performance.now() - t; idle = d.in.length ? 0 : idle + 1; d.in.forEach(function (m) { subs[host ? 'p' : 'h'].forEach(function (f) { f(m.n, m.d, m.from); }); }); } catch (e) { out = send.concat(out); if (up) states.forEach(function (f) { f('disconnected'); }); up = false; wait = 1500; if (e.status === 403 || e.status === 404) wait = 8000; }
      if (document.hidden && idle > 200) wait = 5000; setTimeout(loop, wait);
    }; setTimeout(loop, 0);
    return { pub: function (c, n, d) { if (/^(mv|pos|pub|hb)$/.test(n)) out = out.filter(function (m) { return m.n !== n; }); out.push({ n: n, d: d }); }, sub: function (c, f) { subs[c].push(f); }, close: function () { dead = true; }, onState: function (f) { states.push(f); if (up) f('connected'); } };
  };
  var qr = L.qr; L.qr = function (u) { return qr(u.replace('/live/heist/race/?', '/live/heist/race/lab/player-1/?')); };
  /* the word TEST on every screen, made-up names already filled in, links that stay inside the test */
  addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('a'); b.id = 'labtag'; b.href = '/live/heist/race/lab/'; b.textContent = 'TEST · ' + who.name; document.body.append(b);
    var fix = function () { var n = document.querySelector('#nm'); if (n && !n.readOnly) { n.value = who.name; n.readOnly = true; } var a = document.querySelector('#alone'); if (a) a.hidden = true; document.querySelectorAll('.card .row').forEach(function (x) { if (!x.hidden) x.hidden = true; }); var h = document.querySelector('.lobby h1'); if (h && h.textContent.slice(-4) !== '/lab') h.textContent = location.host + '/live/heist/race/lab'; var v = document.querySelector('#sv'), p = document.querySelector('.pin6 b'); if (v && p && v.textContent === 'Results saved.') v.innerHTML = 'Results saved. <a href="/live/heist/race/lab/?pin=' + p.textContent + '">Read them back from the test storage</a>'; }; new MutationObserver(fix).observe(document.body, { childList: true, subtree: true }); fix();
  });
})();
