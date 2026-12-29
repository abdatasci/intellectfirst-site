/* Local test only: the small part of Ably that the lesson room uses, through the test server. The test server refuses what the
   real token would refuse, for example a student who tries to change the slide. */
(function () {
  function Realtime(o) {
    var subs = {}, conn = [], state = 'connecting', es = null, chans = {}, token = null, id = Math.random().toString(36).slice(2), dead = false, rewind = {};
    function set(s) { if (state === s) return; state = s; conn.slice().forEach(function (f) { f({ current: s }); }); }
    function open() { if (dead) return; es = new EventSource('/__live/sub?id=' + id + '&t=' + encodeURIComponent(JSON.stringify(token)) + '&r=' + encodeURIComponent(JSON.stringify(rewind)));
      es.onopen = function () { set('connected'); }; es.onerror = function () { set('disconnected'); es.close(); setTimeout(open, 700); };
      es.onmessage = function (e) { var m = JSON.parse(e.data); (subs[m.ch] || []).slice().forEach(function (s) { if (!s.name || s.name === m.name) try { s.f(m); } catch (x) { console.error(x); } }); }; }
    o.authCallback({}, function (err, t) { if (err) return set('failed'); token = t; setTimeout(open, 60); });
    function send(b) { if (state !== 'connected') return Promise.reject(new Error('offline')); return fetch('/__live/pub?id=' + id, { method: 'POST', body: JSON.stringify(b) }).then(function (r) { if (!r.ok) throw new Error('refused'); }); }
    this.channels = { get: function (n, p) { if (p && p.params && p.params.rewind) rewind[n] = +p.params.rewind; return chans[n] || (chans[n] = {
      name: n, publish: function (name, data) { return send({ ch: n, name: name, data: data || {} }); }, subscribe: function (name, f) { if (typeof name === 'function') { f = name; name = ''; } (subs[n] = subs[n] || []).push({ name: name, f: f }); return Promise.resolve(); },
      unsubscribe: function (a, f) { subs[n] = (subs[n] || []).filter(function (s) { return s.f !== (f || a); }); },
      presence: { subscribe: function (ev, f) { (subs[n + '|p'] = subs[n + '|p'] || []).push({ name: '', f: f || ev }); }, enter: function (d) { return send({ ch: n + '|p', name: 'enter', data: d || {} }).catch(function () {}); }, get: function () { return Promise.resolve([]); }, leave: function () { return Promise.resolve(); } } }); } };
    this.connection = { get state() { return state; }, on: function (e, f) { conn.push(typeof e === 'function' ? e : function (x) { if (x.current === e) f(x); }); } };
    this.close = function () { dead = true; if (es) es.close(); };
    window.__live = { cut: function (on) { dead = on; if (on) { if (es) es.close(); set('disconnected'); } else open(); }, get state() { return state; } };
  }
  window.AblyPubSub = { Realtime: Realtime };
})();
