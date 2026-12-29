/* The people in the demo lesson. They are drawn, not filmed: Emma, Maya, Daniel and Sofia do not exist, and no real
   student or teacher appears. DemoPeople.stream(name) gives a camera picture (canvas) and a quiet voice signal that
   only drives the "speaking" ring, so the lesson room treats them like anyone else in a call. */
(function () {
  'use strict';
  var P = {
    Emma: { skin: '#F1C7A6', shade: '#DDA67F', hair: '#6B3F2A', hi: '#875338', top: '#14294B', collar: '#FFFFFF', bg: 'study', lip: '#B9564F', style: 'bob', headset: true, freq: 210 },
    Maya: { skin: '#A86B45', shade: '#8C5434', hair: '#1D1618', hi: '#37292B', top: '#E4B54F', bg: 'plants', lip: '#8E3B3A', style: 'long', freq: 230 },
    Daniel: { skin: '#EBBE9B', shade: '#D39C74', hair: '#3A2A20', hi: '#54402F', top: '#5C7F9E', bg: 'shelf', lip: '#B0645A', style: 'short', beard: true, glasses: true, freq: 120 },
    Sofia: { skin: '#F4D2B8', shade: '#E0B092', hair: '#C98B4B', hi: '#DDA868', top: '#8FA98F', bg: 'window', lip: '#C2605C', style: 'bun', freq: 220 }
  };
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
  function el(c, x, y, a, b, r) { c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, 7); c.fill(); }
  function room(c, kind) {   // 640 × 360, softly out of focus
    var g = c.createLinearGradient(0, 0, 640, 360);
    var pal = { study: ['#DCE4EF', '#B7C5D9'], plants: ['#EFE6D6', '#D9C7A9'], shelf: ['#D5DCE4', '#A9B7C6'], window: ['#F2ECE4', '#DDD0C2'] }[kind];
    g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); c.fillStyle = g; c.fillRect(0, 0, 640, 360);
    c.filter = 'blur(5px)';
    if (kind === 'study') {
      c.fillStyle = '#F7F9FC'; rr(c, 42, 38, 150, 108, 6); c.fillStyle = '#14294B'; rr(c, 58, 56, 74, 9, 4); c.fillStyle = '#B9C6D8'; rr(c, 58, 76, 116, 6, 3); rr(c, 58, 90, 100, 6, 3); rr(c, 58, 104, 110, 6, 3);
      c.fillStyle = '#8FA2BD'; c.fillRect(456, 92, 170, 8); c.fillRect(456, 192, 170, 8);
      ['#14294B', '#E4B54F', '#5F7899', '#F7F9FC', '#26406A', '#C9D3E0', '#E4B54F'].forEach(function (k, i) { c.fillStyle = k; c.fillRect(464 + i * 21, 40 + (i % 3) * 7, 17, 52 - (i % 3) * 7); });
      c.fillStyle = '#F0D9A0'; el(c, 590, 160, 24, 30); c.fillStyle = '#14294B'; c.fillRect(470, 140, 60, 52);
    } else if (kind === 'plants') {
      c.fillStyle = '#C79F6B'; rr(c, 470, 238, 72, 90, 10); c.fillStyle = '#5F7E5B';
      [[-0.9, 92], [-0.45, 122], [0, 134], [0.45, 118], [0.9, 88]].forEach(function (a) { c.save(); c.translate(506, 244); c.rotate(a[0]); el(c, 0, -a[1] / 2, 17, a[1] / 2); c.restore(); });
      c.fillStyle = '#FFFDF8'; rr(c, 60, 44, 104, 132, 4); c.fillStyle = '#D9A15C'; el(c, 112, 96, 28, 28); c.fillStyle = '#7C95AF'; c.fillRect(74, 126, 76, 38);
    } else if (kind === 'shelf') {
      c.fillStyle = '#7F8FA2'; [84, 180, 276].forEach(function (y) { c.fillRect(20, y, 190, 9); c.fillRect(440, y, 190, 9); });
      var k = ['#2C4468', '#C7A15A', '#F1EEE8', '#7D5A50', '#54718F', '#D8DEE6', '#27364C'];
      for (var s = 0; s < 3; s++) for (var i = 0; i < 8; i++) { c.fillStyle = k[(i * 3 + s) % 7]; var h = 50 + (i * 13 + s * 7) % 22; c.fillRect(28 + i * 22, 84 + s * 96 - h, 17, h); c.fillStyle = k[(i * 2 + s + 3) % 7]; c.fillRect(448 + i * 22, 84 + s * 96 - h + 6, 17, h - 6); }
    } else {
      var q = c.createLinearGradient(0, 20, 0, 230); q.addColorStop(0, '#BFD6EA'); q.addColorStop(1, '#F6E3C4'); c.fillStyle = '#FFFFFF'; rr(c, 400, 18, 200, 226, 6); c.fillStyle = q; c.fillRect(412, 30, 84, 202); c.fillRect(504, 30, 84, 202);
      c.fillStyle = '#8DA59A'; c.fillRect(412, 186, 84, 46); c.fillRect(504, 176, 84, 56); c.fillStyle = '#E7D3BD'; c.beginPath(); c.moveTo(376, 0); c.lineTo(430, 0); c.quadraticCurveTo(416, 140, 392, 270); c.lineTo(366, 270); c.fill();
      c.fillStyle = '#FBF8F3'; rr(c, 70, 60, 96, 96, 4); c.fillStyle = '#E4B54F'; el(c, 118, 108, 24, 24);
    }
    c.filter = 'none';
  }
  var ROOM = {};
  function draw(c, name, t, talk, hand) {
    var p = P[name]; if (!ROOM[name]) { var rc = document.createElement('canvas'); rc.width = 640; rc.height = 360; room(rc.getContext('2d'), p.bg); ROOM[name] = rc; }
    c.drawImage(ROOM[name], 0, 0);
    var k = name.length * 1.7, sway = Math.sin(t * .5 + k) * 3, nod = Math.sin(t * .8 + k) * 1.6 + (talk ? Math.sin(t * 3.1) * 1.8 : 0), tilt = Math.sin(t * .37 + k) * .022 + (talk ? Math.sin(t * 1.7) * .012 : 0);
    var bl = (t + k) % 4.3 < .13, breathe = Math.sin(t * 1.3 + k) * 1.5;
    c.save(); c.translate(320 + sway, 40);
    // long hair falls behind the shoulders
    c.fillStyle = p.hair;
    if (p.style === 'long') { c.beginPath(); c.moveTo(-82, 96); c.bezierCurveTo(-108, 190, -100, 260, -88, 292); c.lineTo(88, 292); c.bezierCurveTo(100, 260, 108, 190, 82, 96); c.fill(); }
    // shoulders and top
    var by = 236 + breathe; c.fillStyle = p.top; c.beginPath(); c.moveTo(-172, 340); c.bezierCurveTo(-168, by + 34, -120, by + 8, -48, by - 8); c.lineTo(48, by - 8); c.bezierCurveTo(120, by + 8, 168, by + 34, 172, 340); c.fill();
    c.fillStyle = 'rgba(0,0,0,.10)'; c.beginPath(); c.moveTo(-172, 340); c.bezierCurveTo(-168, by + 34, -120, by + 8, -48, by - 8); c.bezierCurveTo(-96, by + 30, -112, 300, -112, 340); c.fill();
    // neck
    c.fillStyle = p.shade; c.beginPath(); c.moveTo(-32, 168); c.lineTo(32, 168); c.lineTo(38, by - 4); c.quadraticCurveTo(0, by + 26, -38, by - 4); c.fill();
    c.fillStyle = p.skin; c.beginPath(); c.moveTo(-28, 196); c.quadraticCurveTo(0, 214, 28, 196); c.lineTo(36, by - 5); c.quadraticCurveTo(0, by + 22, -36, by - 5); c.fill();
    if (p.collar) { c.fillStyle = p.collar; c.beginPath(); c.moveTo(-44, by - 12); c.lineTo(0, by + 48); c.lineTo(-30, by + 40); c.lineTo(-60, by); c.fill(); c.beginPath(); c.moveTo(44, by - 12); c.lineTo(0, by + 48); c.lineTo(30, by + 40); c.lineTo(60, by); c.fill(); }
    // head
    c.translate(0, 110 + nod); c.rotate(tilt);
    if (p.style === 'bob') { c.fillStyle = p.hair; c.beginPath(); c.moveTo(-74, -30); c.bezierCurveTo(-98, 20, -92, 78, -70, 92); c.quadraticCurveTo(-46, 98, -44, 70); c.lineTo(44, 70); c.quadraticCurveTo(46, 98, 70, 92); c.bezierCurveTo(92, 78, 98, 20, 74, -30); c.fill(); }
    if (p.style === 'bun') { c.fillStyle = p.hair; el(c, 6, -104, 33, 29); c.fillStyle = p.hi; el(c, 0, -112, 18, 11, -.3); }
    c.fillStyle = p.shade; el(c, -66, 8, 12, 18); el(c, 66, 8, 12, 18);
    c.fillStyle = p.skin; c.beginPath(); c.moveTo(-65, -24); c.bezierCurveTo(-68, 34, -48, 84, 0, 88); c.bezierCurveTo(48, 84, 68, 34, 65, -24); c.bezierCurveTo(62, -90, -62, -90, -65, -24); c.fill();
    if (p.beard) { c.fillStyle = 'rgba(58,42,32,.82)'; c.beginPath(); c.moveTo(-65, 6); c.bezierCurveTo(-64, 60, -40, 94, 0, 95); c.bezierCurveTo(40, 94, 64, 60, 65, 6); c.bezierCurveTo(56, 34, 40, 34, 22, 32); c.quadraticCurveTo(0, 26, -22, 32); c.bezierCurveTo(-40, 34, -56, 34, -65, 6); c.fill(); }
    else { c.fillStyle = 'rgba(214,96,84,.16)'; el(c, -40, 28, 15, 9); el(c, 40, 28, 15, 9); }
    // hair on top
    c.fillStyle = p.hair;
    if (p.style === 'short') { c.beginPath(); c.moveTo(-68, -4); c.bezierCurveTo(-82, -70, -50, -104, 4, -102); c.bezierCurveTo(58, -102, 84, -66, 68, -4); c.bezierCurveTo(64, -34, 56, -44, 40, -50); c.bezierCurveTo(10, -42, -26, -44, -46, -54); c.bezierCurveTo(-60, -40, -64, -28, -68, -4); c.fill(); c.fillStyle = p.hi; c.beginPath(); c.moveTo(-34, -88); c.quadraticCurveTo(10, -104, 48, -78); c.quadraticCurveTo(6, -88, -34, -88); c.fill(); }
    else if (p.style === 'long') { c.beginPath(); c.moveTo(-70, 34); c.bezierCurveTo(-92, -58, -58, -106, 2, -104); c.bezierCurveTo(62, -106, 92, -58, 70, 34); c.bezierCurveTo(68, -16, 46, -46, 2, -72); c.bezierCurveTo(-42, -48, -66, -18, -70, 34); c.fill(); c.fillStyle = p.hi; c.beginPath(); c.moveTo(8, -96); c.quadraticCurveTo(58, -84, 68, -26); c.quadraticCurveTo(48, -70, 8, -96); c.fill(); }
    else if (p.style === 'bob') { c.beginPath(); c.moveTo(-70, 30); c.bezierCurveTo(-92, -56, -58, -104, -4, -102); c.bezierCurveTo(60, -104, 92, -56, 70, 30); c.bezierCurveTo(66, -14, 56, -40, 34, -58); c.bezierCurveTo(4, -34, -38, -28, -62, -26); c.bezierCurveTo(-68, -8, -69, 8, -70, 30); c.fill(); c.fillStyle = p.hi; c.beginPath(); c.moveTo(-46, -78); c.quadraticCurveTo(-4, -98, 40, -76); c.quadraticCurveTo(0, -82, -46, -78); c.fill(); }
    else { c.beginPath(); c.moveTo(-68, 8); c.bezierCurveTo(-82, -66, -48, -98, 0, -97); c.bezierCurveTo(50, -98, 82, -66, 68, 8); c.bezierCurveTo(62, -34, 40, -58, 14, -64); c.bezierCurveTo(-26, -58, -60, -36, -68, 8); c.fill(); c.fillStyle = p.hi; c.beginPath(); c.moveTo(-40, -76); c.quadraticCurveTo(0, -94, 42, -74); c.quadraticCurveTo(0, -80, -40, -76); c.fill(); }
    // eyes, brows, nose, mouth
    var look = Math.sin(t * .23 + k) * 2;
    [-27, 27].forEach(function (x) {
      c.strokeStyle = p.hair; c.lineCap = 'round'; c.lineWidth = p.beard ? 6 : 4.4; c.beginPath(); c.moveTo(x - 13, -22 - (talk ? 1.5 : 0)); c.quadraticCurveTo(x, -29 - (talk ? 2 : 0), x + 13, -22); c.stroke();
      if (bl) { c.strokeStyle = p.shade; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 10, -2); c.quadraticCurveTo(x, 3, x + 10, -2); c.stroke(); return; }
      c.fillStyle = '#FFFDFB'; el(c, x, -3, 11.5, 8); c.fillStyle = '#3B2A22'; el(c, x + look, -3, 6.2, 6.8); c.fillStyle = '#fff'; el(c, x + look + 2, -5.4, 1.9, 1.9);
      c.strokeStyle = '#2B1D18'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 12, -4); c.quadraticCurveTo(x, -14, x + 12, -4); c.stroke();
    });
    c.strokeStyle = p.shade; c.lineWidth = 3.4; c.beginPath(); c.moveTo(2, 4); c.quadraticCurveTo(8, 20, -3, 23); c.stroke();
    var m = talk ? Math.abs(Math.sin(t * 9) * .6 + Math.sin(t * 5.3) * .4) : 0;
    if (m > .15) { c.fillStyle = '#6E2A2A'; c.beginPath(); c.moveTo(-19, 46); c.quadraticCurveTo(0, 42, 19, 46); c.quadraticCurveTo(0, 52 + m * 20, -19, 46); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-13, 46); c.quadraticCurveTo(0, 43.5, 13, 46); c.lineTo(11, 49); c.lineTo(-11, 49); c.fill(); }
    c.strokeStyle = p.lip; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, 45); c.quadraticCurveTo(0, 56 + m * 14, 20, 45); c.stroke();
    if (p.glasses) { c.strokeStyle = '#1B2537'; c.lineWidth = 4; [-28, 28].forEach(function (x) { c.beginPath(); c.roundRect(x - 21, -19, 42, 33, 13); c.stroke(); }); c.beginPath(); c.moveTo(-7, -5); c.quadraticCurveTo(0, -9, 7, -5); c.moveTo(-49, -5); c.lineTo(-64, -2); c.moveTo(49, -5); c.lineTo(64, -2); c.stroke(); }
    if (p.headset) { c.strokeStyle = '#0B1930'; c.lineWidth = 8; c.beginPath(); c.arc(0, -18, 84, Math.PI * 1.04, Math.PI * 1.96); c.stroke(); c.fillStyle = '#0B1930'; rr(c, -92, -22, 22, 48, 10); rr(c, 70, -22, 22, 48, 10); c.fillStyle = '#E4B54F'; rr(c, -88, -6, 5, 16, 2); rr(c, 83, -6, 5, 16, 2); c.strokeStyle = '#0B1930'; c.lineWidth = 4; c.beginPath(); c.moveTo(-80, 24); c.quadraticCurveTo(-74, 64, -38, 63); c.stroke(); c.fillStyle = '#0B1930'; el(c, -36, 63, 8, 6); }
    c.restore();
    if (hand) { c.save(); c.translate(500, 236 + Math.sin(t * 2.2) * 4); c.rotate(.1 + Math.sin(t * 2.2) * .04); c.fillStyle = p.top; c.beginPath(); c.moveTo(-34, 140); c.lineTo(-22, 66); c.lineTo(24, 66); c.lineTo(42, 140); c.fill(); c.fillStyle = p.skin; rr(c, -17, 30, 36, 44, 10); rr(c, -29, -22, 58, 62, 18); [[-28, -62, 13, 56], [-13, -78, 13, 66], [2, -76, 13, 64], [17, -60, 12, 52]].forEach(function (f) { rr(c, f[0], f[1], f[2], f[3], 6.5); }); c.save(); c.translate(-26, 10); c.rotate(-.7); rr(c, -9, -38, 14, 48, 7); c.restore(); c.strokeStyle = p.shade; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -20); c.lineTo(-14, -4); c.moveTo(1, -20); c.lineTo(1, -4); c.moveTo(16, -18); c.lineTo(16, -4); c.stroke(); c.restore(); }
  }
  ['Leo', 'Nina', 'Omar', 'Zoe', 'Hugo', 'Iris', 'Theo', 'Ada', 'Finn'].forEach(function (n, i) { P[n] = Object.assign({}, P[['Daniel', 'Maya', 'Daniel', 'Sofia', 'Daniel', 'Maya', 'Daniel', 'Sofia', 'Daniel'][i]], { top: ['#8A2F3B', '#1F6F5C', '#5B3C88', '#A4612A', '#2B5C8A', '#7A2D66', '#3F6B2A', '#28506B', '#875338'][i], freq: 150 + i * 14 }); });   // a fuller class: the same drawn faces in other colours (?people=)
  var S = {}, AC = null;
  /** The camera and microphone of one drawn person. .talk and .hand can be switched while the lesson runs. */
  function person(name) {
    if (S[name]) return S[name];
    var cv = document.createElement('canvas'); cv.width = 640; cv.height = 360; var c = cv.getContext('2d'), s = S[name] = { talk: false, hand: false, canvas: cv, t0: performance.now() };
    var paint = function () { draw(c, name, (performance.now() - s.t0) / 1000, s.talk, s.hand); if (s.gain) s.gain.gain.value = s.talk ? .05 + .05 * Math.abs(Math.sin(performance.now() / 160)) : 0; };
    paint(); s.timer = setInterval(paint, 66);
    s.stream = function () {
      if (s.ms) return s.ms; s.ms = cv.captureStream(15);
      try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume().catch(function () {}); var o = AC.createOscillator(), g = s.gain = AC.createGain(), d = AC.createMediaStreamDestination(); o.type = 'sawtooth'; o.frequency.value = P[name].freq; g.gain.value = 0; o.connect(g).connect(d); o.start(); s.ms.addTrack(d.stream.getAudioTracks()[0]); } catch (e) {}
      return s.ms;
    };
    return s;
  }
  window.DemoPeople = { person: person, draw: draw, names: Object.keys(P) };
})();
