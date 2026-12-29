/* The other people in the demo lesson. Each one is a real IFCall in this page (a hidden box), so the room shows them through
   the same browser-to-browser call as in a real lesson. The script also moves the lesson when ?play=1. */
(function () {
  'use strict';
  // the label stays on in every view: this is a demonstration, not a recording of a real class
  var tagC = setInterval(function () { var c = document.querySelector('.rm-check'); if (!c) return; clearInterval(tagC); var t = document.createElement('div'); t.className = 'demo-pre'; t.textContent = 'Demo lesson, fictional people'; c.appendChild(t); }, 60);
  var tagT = setInterval(function () { var b = document.querySelector('#room>.pvbar'); if (!b) return; clearInterval(tagT); var t = document.createElement('div'); t.id = 'demo-tag'; t.innerHTML = 'Demo lesson<span>, fictional people</span>'; b.insertBefore(t, b.querySelector('.rm-conn')); }, 60);
  var D = window.IFDemo, bots = {}, T = [], started = false; if (!D || D.solo) return;
  var DECK = D.deck, EXTRA = ['Leo', 'Nina', 'Omar', 'Zoe', 'Hugo', 'Iris', 'Theo', 'Ada', 'Finn'], cast = (D.view === 'teacher' ? ['Emma', 'Maya', 'Daniel', 'Sofia'] : ['Maya', 'Emma', 'Daniel', 'Sofia']).concat(EXTRA).slice(0, Math.max(2, Math.min(13, +D.q.get('people') || 4))).filter(function (n) { return n !== D.me; });
  var ink = D.channel('Emma', 'teach-demo-emma', 'ink'), main = D.channel('Emma', 'teach-demo-emma', '');
  function at(ms, f) { T.push(setTimeout(f, ms)); }
  function join(n) {
    var box = document.createElement('div'); box.hidden = true; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box);
    var ch = D.channel(n, (n === 'Emma' ? 'teach-' : 'stu-') + 'demo-' + n.toLowerCase(), 'rtc'), sub = ch.subscribe;
    // the drawn classmates only call the visitor, not each other: three connections instead of six
    ch.subscribe = function (ev, f) { return sub(ev, function (m) { if (cast.some(function (x) { return m.data.from === 'bot-' + x; })) return; f(m); }); };
    bots[n] = { ch: ch, p: DemoPeople.person(n), call: new window.IFCall({ channel: ch, me: { id: 'bot-' + n, name: n }, iceServers: [], parentNode: box, stream: DemoPeople.person(n).stream() }) };
  }
  function talk(n) { cast.concat(D.me).forEach(function (x) { DemoPeople.person(x).talk = x === n; }); }
  function hand(n, on) { DemoPeople.person(n).hand = on; if (bots[n]) bots[n].call.executeCommand('raiseHand', on); }
  function chat(n, t) { D.channel(n, 'stu-demo', 'chat').publish('msg', { id: n + Math.random().toString(36).slice(2), u: 'demo-' + n.toLowerCase(), n: n, t: t, at: Date.now(), teach: n === 'Emma' }); }
  function go(n, s) { D.now = [n, s]; main.publish('state', { deck: DECK, n: n, s: s }); }
  /** A pen line drawn a little at a time, as the teacher's own pen sends it. pts are in the 1440 × 810 slide. */
  function pen(page, pts, ms, col, hl) {
    var id = Math.random().toString(36).slice(2, 9), n = Math.max(2, Math.round(ms / 60)), out = [];
    for (var i = 0; i <= n; i++) { var x = i / n * (pts.length - 1), a = Math.floor(x), b = Math.min(pts.length - 1, a + 1), f = x - a; out.push([Math.round((pts[a][0] + (pts[b][0] - pts[a][0]) * f) * 2), Math.round((pts[a][1] + (pts[b][1] - pts[a][1]) * f) * 2)]); }
    for (i = 0; i < n; i++) (function (i) { at(i * 60, function () { ink.publish('ink', { op: 'seg', deck: DECK, p: String(page), id: id, t: hl ? 'hl' : 'pen', c: col || '#d62828', w: hl ? 60 : 13, pts: out.slice(i, i + 2) }); }); })(i);
  }
  function ring(cx, cy, rx, ry) { var p = []; for (var a = -2; a < 4.6; a += .22) p.push([cx + rx * Math.cos(a) * (1 + a * .008), cy + ry * Math.sin(a)]); return p; }
  D.talk = talk; D.hand = hand; D.chat = chat; D.go = go; D.pen = pen; D.ring = ring; D.bots = bots;
  /** The filmed scene: about 14 seconds, everything through the lesson room itself. */
  D.scene = function () {
    T.forEach(clearTimeout); T = []; go(2, 0); talk('Emma');
    at(1500, function () { pen(2, ring(352, 231, 292, 31), 900); });
    at(3000, function () { go(2, 1); }); at(4100, function () { go(2, 2); });
    at(5000, function () { hand('Daniel', true); }); at(6300, function () { talk('Daniel'); hand('Daniel', false); });
    at(7000, function () { chat('Daniel', 'I would talk to the airline first.'); });
    at(9000, function () { talk('Emma'); go(3, 0); });
    at(10000, function () { pen(3, [[108, 262], [200, 266], [300, 260], [348, 263]], 600, '#c9a24a'); });
    at(11200, function () { talk('Sofia'); chat('Sofia', 'I would rebook for tonight!'); }); at(14500, function () { talk('Emma'); });
  };
  function start() {
    if (started) return; started = true; cast.forEach(function (n, i) { setTimeout(function () { join(n); }, 150 * i); });
    setTimeout(function () { talk('Emma'); if (D.view === 'student' && !(D.now && D.now[0] !== D.slide)) go(D.slide, +D.q.get('step') || 0); }, 900);
    if (D.view === 'student') setInterval(function () { if (D.now) go(D.now[0], D.now[1]); }, 10000);
    var real = D.lesson; setTimeout(function () { chat('Emma', real ? 'Hello everyone! Today: ' + real.title + '.' : 'Hello everyone! Today we travel to London.'); }, 1200); setTimeout(function () { chat('Sofia', real ? 'Hi Emma! I am ready.' : 'Hi Emma! I love airports.'); }, 1900);
    if (D.q.get('play') === '1') setTimeout(D.scene, 3500);
  }
  // the teacher of a real slide lesson has it open already: a student sees it behind the camera check, not a waiting page
  if (D.view === 'student' && D.deck !== 'demo-missed-flight') { var early = setInterval(function () { if (document.querySelector('#pst')) return clearInterval(early); if (document.querySelector('#room')) go(D.slide, +D.q.get('step') || 0); }, 400); }
  // the classmates come in when the visitor joins the call
  var wait = setInterval(function () { if (window.IFCall && document.querySelector('#jaas .ifc-grid')) { clearInterval(wait); start(); } }, 120);
})();
