/* The demo lesson: the real lesson room (/me/app.js, /me/ifcall.js, /me/room-ui.js) with made-up data around it.
   This file stands in for the server, the live connection (Ably) and the cameras, so the page never signs anyone in,
   never contacts a real class and never opens the visitor's camera or microphone.
     ?view=student (Maya, default) or ?view=teacher (Emma)
     ?solo=1   no drawn classmates: open the page in two tabs (student + teacher) for a real two-way call
     ?cam=1    with solo: use this computer's own camera and microphone
     ?lesson=teens-b2-5-1  a real slide lesson instead of the drawn one     ?people=2 … 13  how many people are in the room
     ?slide=3  first slide     ?play=1  the lesson plays by itself (for filming) */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), VIEW = Q.get('view') === 'teacher' ? 'teacher' : 'student', SOLO = Q.get('solo') === '1', CAM = Q.get('cam') === '1';
  var ME_NAME = VIEW === 'teacher' ? 'Emma' : 'Maya', CLASS = 'demo-class', CH = 'demo:lesson', LESSON = '/demo/online-class/lesson/';
  var D = window.IFDemo = { view: VIEW, me: ME_NAME, solo: SOLO, q: Q, slide: Math.max(1, +Q.get('slide') || 2) };
  var DECK = { id: 'demo-missed-flight', book: 'Travel English', unit: 'Lesson 4', title: 'What if you missed your flight?', slides: 6, w: 2880, h: 1620, v: '1', plain: true };
  var REAL = /^[a-z0-9-]{3,40}$/.test(Q.get('lesson') || '') && Q.get('lesson'); if (REAL) DECK = { id: REAL, book: '' }; else D.slide = Math.min(6, D.slide); D.deck = DECK.id;
  if (!/^#\/room\//.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#/room/' + CLASS);

  /* ---- the server ---- */
  var teacher = VIEW === 'teacher';
  function answer(path) {
    if (path === 'me') return { user: { id: 'demo-' + ME_NAME.toLowerCase(), email: '' }, profile: { role: teacher ? 'teacher' : 'student', name: ME_NAME, teacherId: teacher ? 't-demo' : '' }, teaching: [], teachers: [], books: [] };
    if (path.indexOf('classroom/live') === 0) return { class: { id: CLASS, label: 'Travel English B1', bookId: '', meet: 'demo', deckBook: REAL ? '' : 'Travel English', deckBooks: REAL ? [] : ['Travel English'], lastDeck: DECK.id, pos: (function (o) { o[DECK.id] = D.slide; return o; })({}), online: true }, channel: CH, token: { demo: true }, video: null, teacher: teacher, vmode: 'if', rtc: { iceServers: [] } };
    if (path.indexOf('classroom/guest-link') === 0) return { link: location.origin + '/call/?g=demo-only' };
    return {};
  }
  /* the class is named after the lesson that the address asks for */
  var realFetch = window.fetch.bind(window), INDEX = null, index = function () { return INDEX || (INDEX = Promise.all(['/lessons/index.json', '/lessons/index-more.json'].map(function (f) { return realFetch(f).then(function (x) { return x.ok ? x.json() : { decks: [] }; }).catch(function () { return { decks: [] }; }); })).then(function (a) { var d = a[0].decks.concat(a[1].decks).filter(function (d) { return d.id === REAL && d.plain && !d.store; })[0]; D.lesson = d || null; return d; })); };
  window.fetch = function (u, o) {
    var url = new URL(typeof u === 'string' ? u : u.url, location.href), p = url.pathname;
    var json = function (b, s) { return Promise.resolve(new Response(JSON.stringify(b), { status: s || 200, headers: { 'Content-Type': 'application/json' } })); };
    if (url.origin !== location.origin) return Promise.reject(new TypeError('the demo stays offline'));
    if (REAL && p === '/api/school/classroom/live') return index().then(function (d) { var a = answer('classroom/live'); a.class.label = d ? ({ 'b-teens-b2': 'English for Teenagers B2–C1', 'b-teens-b1': 'English for Teenagers B1–B2' }[d.book] || 'Demo class') : 'Demo class: this lesson was not found'; return json(a); });
    if (p.indexOf('/api/school/') === 0) return json(answer(p.slice(12) + url.search));
    if (p.indexOf('/api/') === 0 || p.indexOf('/.netlify/') === 0) return json({}, 401);
    if (REAL && p === '/lessons/index.json') return index().then(function (d) { return json({ updated: '', decks: d ? [d] : [] }); });
    if (p === '/lessons/index.json') return json({ updated: '', decks: [DECK] });
    if (p === '/lessons/index-more.json') return json({ decks: [] });
    if (!REAL && p.indexOf('/lessons/' + DECK.id + '/') === 0) return realFetch(LESSON + p.slice(('/lessons/' + DECK.id + '/').length));
    return realFetch(u, o);
  };

  /* ---- the live connection: the small part of Ably that the room uses, inside this browser only (all tabs of the demo) ---- */
  var subs = {}, last = {}, conn = [], state = 'connected';
  // the room lets one person have one call, so a second tab closes the first; here the two tabs are two different people
  // without solo each tab is a lesson of its own, so nothing is shared at all
  if (window.BroadcastChannel) { var BC = window.BroadcastChannel, OWN = SOLO ? VIEW : Math.random().toString(36).slice(2); window.BroadcastChannel = function (n) { return new BC(n === 'ifc-video' ? n + OWN : n); }; }
  var bc = SOLO && window.BroadcastChannel ? new BroadcastChannel('if-demo-lesson') : null;
  function deliver(ch, m, from) { (subs[ch] || []).slice().forEach(function (s) { if (s.who !== from && (!s.name || s.name === m.name)) setTimeout(function () { try { s.f(m); } catch (e) { console.error(e); } }, 0); }); }
  if (bc) bc.onmessage = function (e) { if (state !== 'connected') return; last[e.data.ch] = e.data.m; deliver(e.data.ch, e.data.m, null); };
  function channel(who, clientId, name) {
    return {
      name: name,
      publish: function (n, data) { if (state !== 'connected') return Promise.reject(new Error('offline')); var m = { name: n, data: JSON.parse(JSON.stringify(data || {})), clientId: clientId }; last[name] = m; deliver(name, m, who); if (bc) bc.postMessage({ ch: name, m: m }); return Promise.resolve(); },
      subscribe: function (n, f) { if (typeof n === 'function') { f = n; n = ''; } (subs[name] = subs[name] || []).push({ who: who, name: n, f: f }); return Promise.resolve(); },
      unsubscribe: function (n, f) { subs[name] = (subs[name] || []).filter(function (s) { return !(s.who === who && s.f === (f || n)); }); },
      presence: { subscribe: function (ev, f) { (subs[name + '|p'] = subs[name + '|p'] || []).push({ who: who, name: '', f: f }); }, enter: function (d) { deliver(name + '|p', { name: '', data: d }, who); if (bc) bc.postMessage({ ch: name + '|p', m: { name: '', data: d } }); return Promise.resolve(); } }
    };
  }
  function Realtime() {
    var who = 'page', id = (teacher ? 'teach-' : 'stu-') + 'demo-' + ME_NAME.toLowerCase(), cs = {}, self = this;
    this.channels = { get: function (n) { return cs[n] || (cs[n] = channel(who, id, n)); } };
    this.connection = { get state() { return state; }, on: function (f) { conn.push(f); setTimeout(function () { f({ current: state }); }, 30); } };
    this.close = function () { Object.keys(subs).forEach(function (k) { subs[k] = subs[k].filter(function (s) { return s.who !== who; }); }); }; self.demo = true;
  }
  window.AblyPubSub = { Realtime: Realtime };
  D.setLive = function (s) { state = s; conn.forEach(function (f) { f({ current: s }); }); };   // tests: the live connection drops and returns
  D.channel = function (who, clientId, name) { return channel(who, clientId, CH + (name ? ':' + name : '')); };

  /* ---- the camera ---- */
  if (!(SOLO && CAM) && window.DemoPeople) {
    if (!navigator.mediaDevices) try { Object.defineProperty(navigator, 'mediaDevices', { value: {} }); } catch (e) {}
    var md = navigator.mediaDevices, self = DemoPeople.person(ME_NAME);
    md.getUserMedia = function (c) {
      if (D.deny) { var er = new Error('denied'); er.name = 'NotAllowedError'; return Promise.reject(er); }
      var s = self.stream(), out = new MediaStream();
      if (c.video) out.addTrack(s.getVideoTracks()[0].clone()); if (c.audio && s.getAudioTracks()[0]) out.addTrack(s.getAudioTracks()[0].clone());
      return Promise.resolve(out);
    };
    md.enumerateDevices = function () { return Promise.resolve([{ kind: 'audioinput', deviceId: 'demo-mic', label: 'Demo microphone' }, { kind: 'videoinput', deviceId: 'demo-cam', label: 'Demo camera' }]); };
    D.self = self;
  }
})();
