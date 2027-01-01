/* IF Kart — a 3D kart race for English learners (Three.js). Original art, built from simple shapes.
   Levels: Starters, Movers, Flyers, A2 Key, B1 PET. Questions come from the IF Live banks (pictures, words, definitions)
   and the IF Kids Quest lands (sentences).
   Two ways to play: "Race first" (default): pure driving with a spoken narrator, gift boxes give a turbo, and the English
   questions come after the finish line as a pit stop. "Quiz race": a gift box stops the race for a question → turbo or spin.
   "Online race" (subscribers): Race first against recordings of other players' runs, saved by /api/kart.
   "Live race": everybody with the PIN drives at the same moment (live.js, through the IF Live rooms). */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var store = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var SAVE = store.get('ifkart') || {};
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  /* ---------------- levels and themes ---------------- */
  var LEVELS = [
    { id: 'starters', name: 'Starters', sub: 'Pre A1 · pictures', col: '#ff4fa3', kq: 'Starters', banks: ['y-starters'],
      th: { sky: 0xbfe3ff, fog: 0xe9d9ff, grass: '#8fdc7a', grass2: '#7ccf68', road: '#8e86b8', kerb: ['#ff4fa3', '#ffffff'], tree: [0x5cc96b, 0xff8fc8], deco: 'candy', top: 0x3f8fe0, hor: 0xbcd4fb, earth: 0x8fbf78, clouds: .62, hill: [0x7fb872, 0xe9b6d6], blade: [0x86c96a, 0xa3dc80, 0x74b85c] } },
    { id: 'movers', name: 'Movers', sub: 'A1 · words', col: '#ff9a3c', kq: 'Movers', banks: ['y-movers'],
      th: { sky: 0xa8dbff, fog: 0xd8efff, grass: '#a6d96a', grass2: '#93cb57', road: '#7d8597', kerb: ['#ff9a3c', '#ffffff'], tree: [0x4fb35e, 0x3f9a50], deco: 'forest', top: 0x3b86d6, hor: 0xacd2f0, earth: 0x7d9a5c, clouds: .55, hill: [0x5f8f52, 0x8fa58a], blade: [0x6fae48, 0x8cc65a, 0x5f9a40] } },
    { id: 'flyers', name: 'Flyers', sub: 'A2 · phrases', col: '#3d8bfd', kq: 'Flyers', banks: ['y-flyers'],
      th: { sky: 0xdff1ff, fog: 0xf2f8ff, grass: '#eef6ff', grass2: '#dde9f7', road: '#6f7aa0', kerb: ['#3d8bfd', '#ffffff'], tree: [0x2f8f6b, 0xffffff], deco: 'snow', top: 0x4f93d8, hor: 0xc6def4, earth: 0xdfe8f2, clouds: .5, hill: [0xc9d8e8, 0xffffff], blade: null } },
    { id: 'ket', name: 'A2 Key', sub: 'KET · sentences', col: '#16a34a', kq: 'KET', banks: ['v-KET'],
      th: { sky: 0x7cc4ff, fog: 0xcfe7ff, grass: '#9bd27a', grass2: '#86c266', road: '#5b6170', kerb: ['#16a34a', '#ffffff'], tree: [0x3f9a50, 0x7c4a2a], deco: 'city', top: 0x2f7fd6, hor: 0xa9cdee, earth: 0x86a070, clouds: .5, hill: [0x6b8f62, 0x9fb0b4], blade: [0x6fae50, 0x89c062, 0x5e9a44] } },
    { id: 'pet', name: 'B1 PET', sub: 'Preliminary', col: '#7c4dff', kq: 'PET', banks: ['v-PET'],
      th: { sky: 0x6fd0ff, fog: 0xc8f0ff, grass: '#f2d98b', grass2: '#e6c86e', road: '#7a6a5a', kerb: ['#7c4dff', '#ffffff'], tree: [0x2fae5f, 0x8a5a2b], deco: 'beach', top: 0x1f86d8, hor: 0xa6dcf6, earth: 0xd9c184, clouds: .42, hill: [0x4f9a62, 0xa8b98a], blade: [0x9fb85a, 0xc4c26a] } }
  ];
  var DRIVERS = [
    { id: 'cat', name: 'Kitty', fur: 0xffa64d, kart: 0xff4fa3, ear: 'cat' },
    { id: 'bunny', name: 'Bunny', fur: 0xffffff, kart: 0x3d8bfd, ear: 'bunny' },
    { id: 'bear', name: 'Teddy', fur: 0x9a6233, kart: 0x22c55e, ear: 'bear' },
    { id: 'fox', name: 'Foxy', fur: 0xff6a2b, kart: 0xffc83d, ear: 'fox' },
    { id: 'panda', name: 'Panda', fur: 0xf4f4f4, kart: 0x7c4dff, ear: 'panda' },
    { id: 'frog', name: 'Froggy', fur: 0x6fd36b, kart: 0xff8a3d, ear: 'frog' }
  ];
  var LV = LEVELS.filter(function (l) { return l.id === (new URLSearchParams(location.search).get('level') || SAVE.level); })[0] || LEVELS[0];
  var ME = DRIVERS.filter(function (d) { return d.id === SAVE.driver; })[0] || DRIVERS[0];

  var PIN0 = (new URLSearchParams(location.search).get('pin') || '').replace(/\D/g, '').slice(0, 6);
  var MODE = PIN0 ? 'live' : SAVE.mode === 'quiz' ? 'quiz' : SAVE.mode === 'online' ? 'online' : SAVE.mode === 'live' ? 'live' : 'free', NARR_ON = SAVE.narr !== 0;
  var LIVEK = null;    // { me, slot, field: [{ pid, name, driver, slot }] } while a live race is on
  var ONLINE = null;   // { me, ghosts, board } from /api/kart/race while an online race is on
  var nm = function (r) { return r.name || r.d.name; };
  var tgH = function (h) { h = h || {}; try { var t = (window.Telegram || (parent !== window && parent.Telegram) || {}).WebApp; if (t && t.initData) h['X-TG-Init'] = t.initData; } catch (e) {} return h; };
  var EASY = function () { return LEVELS.indexOf(LV) < 2; };

  /* ---------------- questions ---------------- */
  var BANKS = null;
  function loadBanks() { return BANKS ? Promise.resolve(BANKS) : fetch('/live/banks.json').then(function (r) { return r.json(); }).then(function (d) { BANKS = d.banks; return BANKS; }).catch(function () { BANKS = []; return BANKS; }); }
  function questionsFor(lv) {
    var out = [];
    (BANKS || []).filter(function (b) { return lv.banks.indexOf(b.id) >= 0; }).forEach(function (b) {
      b.units.forEach(function (u) {
        if (u.q) u.q.forEach(function (q) { if (q[1].length < 2) return; var right = q[1][q[2]], o = shuffle(q[1]).slice(0, 3); if (o.indexOf(right) < 0) o[0] = right; o = shuffle(o); out.push({ p: q[0], o: o, a: o.indexOf(right), say: /^\P{L}*$/u.test(q[0].split(' ')[0]) ? '' : q[0].replace('___', right) }); });
        if (u.w) u.w.forEach(function (w) { var others = shuffle(u.w.filter(function (x) { return x[0] !== w[0]; })).slice(0, 2).map(function (x) { return x[0]; }); if (others.length < 2) return; var o = shuffle([w[0]].concat(others)); out.push({ p: w[1].charAt(0).toUpperCase() + w[1].slice(1), o: o, a: o.indexOf(w[0]), say: w[1], word: w[0] }); });
      });
    });
    (window.KQ_LANDS || []).filter(function (l) { return l.level === lv.kq; }).forEach(function (l) {
      (l.kartQ || []).forEach(function (q) { var o = shuffle(q.o); out.push({ p: q.t, o: o, a: o.indexOf(q.a), say: q.t }); });
      (l.mine || []).forEach(function (m) { if (m.type === 'gap') { var o = shuffle(m.opts); out.push({ p: m.t, o: o, a: o.indexOf(m.opts[0]), say: m.t.replace('___', m.opts[0]) }); } });
    });
    return shuffle(out);
  }

  /* ---------------- voice and sounds ---------------- */
  function say(t) { if (t) IFSay(t, { rate: 0.92 }); }   // saved natural recordings only (a/_shared/speech.js)
  /* The narrator: short spoken English about the race, also shown as a caption. Starters and Movers get simpler lines.
     pri 2 always speaks; pri 1 waits for a quiet moment so the lines never pile up. */
  var ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'], NARR = { last: -9999, capT: null };
  var LINES = {
    ready: [['Get ready!', 'Are you ready?'], ['Engines on. Get ready!', 'Drivers, get ready for the start!']],
    go: [['Go, go, go!', 'Go!'], ['And they are off!', 'Go! The race is on!']],
    up: [['Great! You are {p}!', 'Yes! You are {p} now!'], ['Great overtake! You are up to {p} place.', 'You pass {n}! That puts you in {p} place.']],
    down: [['Oh no! {n} is faster.', '{n} is in front of you!'], ['{n} gets past you. You are down to {p}.', 'Careful! {n} takes your place. You are {p} now.']],
    drift: [['Good drift!', 'Nice turn!'], ['What a drift! Here comes the boost.', 'Beautiful drifting. Use that speed!']],
    box: [['Turbo!', 'Fast, fast, fast!'], ['Turbo! Hold on tight.', 'A gift box, and away you go!']],
    grass: [['Stay on the road!', 'Go back to the road!'], ['You are on the grass. Get back on the road!', 'The grass is slowing you down.']],
    lap: [['Lap {l}!', 'This is lap {l}.'], ['That is one lap done. Lap {l} now.', 'Lap {l}. Keep your speed up.']],
    last: [['Last lap! Go fast!', 'One more lap!'], ['Final lap! Give it everything.', 'This is the final lap. Do not slow down now!']],
    win: [['You are first! You win!', 'You win the race! Well done!'], ['And that is the chequered flag. You win the race! Brilliant driving.', 'First place! What a race.']],
    end: [['You are {p}. Well done!', 'Finish! You are {p}.'], ['The chequered flag. You finish in {p} place. Well driven.', 'You cross the line in {p} place. Good race.']],
    pit: [['Now the pit stop. Answer the questions!', 'Pit stop! Time for English.'], ['Into the pit stop. Answer the questions to win your diamonds.', 'Pit stop time. A few questions, and the diamonds are yours.']]
  };
  function caption(t) { var c = $('#cap'); if (!c) return; c.textContent = '🎙 ' + t; c.classList.add('on'); clearTimeout(NARR.capT); NARR.capT = setTimeout(function () { c.classList.remove('on'); }, 3200); }
  function narr(kind, pri, v) {
    if (MODE === 'quiz') return;
    var now = Date.now(); if (pri < 2 && now - NARR.last < 3800) return;
    var set = LINES[kind][EASY() ? 0 : 1], t = set[Math.floor(Math.random() * set.length)];
    t = t.replace('{p}', (v && v.p) || '').replace('{n}', (v && v.n) || '').replace('{l}', (v && v.l) || '');
    NARR.last = now; caption(t); if (NARR_ON) say(t);
  }
  var AC = null, engine = null;
  function sfx(kind) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var N = { ok: [[660, .08], [880, .08], [1320, .16]], no: [[260, .14], [190, .22]], beep: [[520, .18]], go: [[1040, .4]], gem: [[1320, .06], [1760, .12]], box: [[700, .05], [940, .08]], win: [[523, .12], [659, .12], [784, .12], [1047, .3]] }[kind] || [[440, .1]];
      var t = AC.currentTime;
      N.forEach(function (n) { var o = AC.createOscillator(), g = AC.createGain(); o.type = kind === 'no' ? 'sawtooth' : 'triangle'; o.frequency.value = n[0]; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + n[1]); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + n[1] + .02); t += n[1] * .85; });
    } catch (e) {}
  }
  function engineOn(on) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (on && !engine) { var o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 60; f.type = 'lowpass'; f.frequency.value = 400; g.gain.value = .025; o.connect(f); f.connect(g); g.connect(AC.destination); o.start(); engine = { o: o, g: g }; }
      if (!on && engine) { engine.o.stop(); engine = null; }
    } catch (e) {}
  }

  /* ---------------- three.js scene ---------------- */
  var canvas = $('#c'), renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
  var LOOK = new IFLook.Look(renderer);   // shared drawing layer: sky, light, materials (a/_shared/look3d.js)
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, 0.1, 900);
  function resize() { var w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 78 : 62; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize); resize(); LOOK.onresize = resize;
  var M = {};
  function mat(c, o) { var k = c + JSON.stringify(o || {}); return M[k] || (M[k] = IFLook.mat(Object.assign({ color: c }, o || {}))); }
  function canvasTex(w, h, draw, rep) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); var t = new THREE.CanvasTexture(cv); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; }
  function mesh(g, m, cast) { var x = new THREE.Mesh(g, m); if (cast) x.castShadow = true; x.receiveShadow = !cast; return x; }

  /* ---------------- track ---------------- */
  var TRACK = null, WORLD = new THREE.Group(); scene.add(WORLD);
  var ROAD_W = 16, SAMPLES = 900;
  function buildTrack(lv) {
    while (WORLD.children.length) WORLD.remove(WORLD.children[0]); while (scene.children.length) scene.remove(scene.children[0]); scene.add(WORLD); BALLOONS.length = 0; LAMPS.length = 0;
    var th = lv.th, seed = LEVELS.indexOf(lv) + 1;
    LOOK.sky(scene, { top: th.top, horizon: th.hor, ground: th.earth, clouds: th.clouds, fog: [150, 620], range: 62, az: .7 + seed });
    // closed loop with curves (a different shape for every level)
    var pts = [], n = 14, R = 150;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, r = R * (1 + .26 * Math.sin(2 * a + seed) + .16 * Math.cos(3 * a + seed * 1.7) + .08 * Math.sin(5 * a + seed));
      pts.push(new THREE.Vector3(Math.cos(a) * r * 1.25, 0, Math.sin(a) * r));
    }
    var curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal', .5), len = curve.getLength();
    var P = [], T = [], N = [];
    for (var k = 0; k < SAMPLES; k++) { var u = k / SAMPLES, p = curve.getPointAt(u), t = curve.getTangentAt(u).setY(0).normalize(); P.push(p); T.push(t); N.push(new THREE.Vector3(-t.z, 0, t.x)); }
    TRACK = { curve: curve, len: len, P: P, T: T, N: N };
    // ground
    var gt = canvasTex(512, 512, function (x, w, h) {
      x.fillStyle = th.grass; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 90; i++) { var r = 20 + Math.random() * 70, a = Math.random() * w, b = Math.random() * h; [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]].forEach(function (o) { var g = x.createRadialGradient(a + o[0], b + o[1], 0, a + o[0], b + o[1], r); g.addColorStop(0, i % 3 ? th.grass2 : th.deco === 'snow' ? 'rgba(150,185,230,.35)' : 'rgba(40,60,20,.16)'); g.addColorStop(1, i % 3 ? th.grass2 + '00' : th.deco === 'snow' ? 'rgba(150,185,230,0)' : 'rgba(40,60,20,0)'); x.globalAlpha = .4; x.fillStyle = g; x.fillRect(0, 0, w, h); }); }
      x.globalAlpha = 1; for (i = 0; i < 9000; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.09)' : th.deco === 'snow' ? 'rgba(120,160,215,.08)' : 'rgba(20,40,10,.1)'; x.fillRect(Math.random() * w, Math.random() * h, 1.6, 3.4); }
    }, true);
    gt.repeat.set(46, 46);
    var ground = mesh(new THREE.PlaneGeometry(1600, 1600), IFLook.mat({ map: gt, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.05; ground.userData.live = true; WORLD.add(ground);
    WORLD.add(IFLook.hills(400, th.deco === 'beach' ? 38 : th.deco === 'snow' ? 105 : 70, th.hill[0], th.hill[1], seed * 2.3));
    // road and kerbs as ribbons
    var roadTex = canvasTex(512, 1024, function (x, w, h) {
      x.fillStyle = th.road; x.fillRect(0, 0, w, h);
      [.3, .7].forEach(function (c) { var g = x.createLinearGradient((c - .11) * w, 0, (c + .11) * w, 0); g.addColorStop(0, 'rgba(20,18,30,0)'); g.addColorStop(.5, 'rgba(20,18,30,.2)'); g.addColorStop(1, 'rgba(20,18,30,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });   // darker lines where the karts drive
      for (var i = 0; i < 16000; i++) { var v = Math.random(); x.fillStyle = v < .5 ? 'rgba(255,255,255,' + Math.random() * .13 + ')' : 'rgba(10,8,20,' + Math.random() * .17 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
      x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(w / 2 - 7, 0, 14, h * .45); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(12, 0, 10, h); x.fillRect(w - 22, 0, 10, h);
    }, true); roadTex.anisotropy = 16;
    roadTex.repeat.set(1, len / 22);
    WORLD.add(ribbon(-ROAD_W / 2, ROAD_W / 2, .02, IFLook.mat({ map: roadTex, roughness: .82 }), len / 22));
    var kerbTex = canvasTex(32, 64, function (x, w, h) { x.fillStyle = th.kerb[0]; x.fillRect(0, 0, w, h / 2); x.fillStyle = th.kerb[1]; x.fillRect(0, h / 2, w, h / 2); }, true);
    kerbTex.repeat.set(1, Math.round(len / 11));
    var km = IFLook.mat({ map: kerbTex, roughness: .55 });
    WORLD.add(ribbon(-ROAD_W / 2 - 1.6, -ROAD_W / 2, .06, km, len / 6)); WORLD.add(ribbon(ROAD_W / 2, ROAD_W / 2 + 1.6, .06, km, len / 6));
    // start line and arch
    var chk = canvasTex(128, 32, function (x, w, h) { for (var i = 0; i < 16; i++) for (var j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#222' : '#fff'; x.fillRect(i * 8, j * 8, 8, 8); } });
    var sl = mesh(new THREE.PlaneGeometry(ROAD_W, 3), IFLook.mat({ map: chk })); sl.rotation.x = -Math.PI / 2; place(sl, 0, 0, .05); WORLD.add(sl);
    var arch = new THREE.Group();
    [-1, 1].forEach(function (s) { var pl = mesh(new THREE.BoxGeometry(1.6, 11, 1.6), mat(0xffffff), true); pl.position.set(s * (ROAD_W / 2 + 2), 5.5, 0); arch.add(pl); var st = mesh(new THREE.BoxGeometry(1.7, 11, 1.7), mat(th.kerb[0] === '#ffffff' ? 0xff4fa3 : new THREE.Color(th.kerb[0]).getHex())); st.scale.set(1, .25, 1); st.position.set(s * (ROAD_W / 2 + 2), 8, 0); arch.add(st); });
    var ban = canvasTex(1024, 128, function (x, w, h) { var g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, lv.col); g.addColorStop(1, '#6d3df2'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (var i = 0; i < 64; i++) { x.fillStyle = i % 2 ? '#fff' : '#222'; x.fillRect(i * 16, 0, 16, 10); x.fillStyle = i % 2 ? '#222' : '#fff'; x.fillRect(i * 16, h - 10, 16, 10); } x.font = '800 70px "Baloo 2",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = '#2a1660'; x.strokeText('IF KART · ' + lv.name.toUpperCase(), w / 2, h / 2 + 4); x.fillStyle = '#fff'; x.fillText('IF KART · ' + lv.name.toUpperCase(), w / 2, h / 2 + 4); });
    var bm = mesh(new THREE.BoxGeometry(ROAD_W + 6, 3, .6), [mat(0xffffff), mat(0xffffff), mat(0xffffff), mat(0xffffff), IFLook.mat({ map: ban }), IFLook.mat({ map: ban })], true);
    bm.position.y = 10.5; arch.add(bm); place(arch, 0, 0, 0); WORLD.add(arch);
    SNOW = th.deco === 'snow' ? IFLook.snow(900) : null; if (SNOW) WORLD.add(SNOW.mesh); trackside(lv, seed); scenery(lv, seed); IFLook.merge(WORLD);
    buildBoxes();
  }
  function ribbon(x0, x1, y, m, vrep) {
    var g = new THREE.BufferGeometry(), pos = [], uv = [], idx = [], P = TRACK.P, N = TRACK.N;
    for (var k = 0; k <= SAMPLES; k++) { var i = k % SAMPLES, p = P[i], n = N[i]; pos.push(p.x + n.x * x0, y, p.z + n.z * x0, p.x + n.x * x1, y, p.z + n.z * x1); var v = k / SAMPLES * vrep; uv.push(0, v, 1, v); if (k < SAMPLES) { var a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    m.side = THREE.DoubleSide; m.polygonOffset = true; m.polygonOffsetFactor = -1 - y * 10; var r = new THREE.Mesh(g, m); r.receiveShadow = true; return r;
  }
  /** Put an object on the track at progress u (0..1) and lateral offset x, facing along the road. */
  function place(o, u, x, y) { var i = Math.floor(((u % 1) + 1) % 1 * SAMPLES) % SAMPLES, p = TRACK.P[i], t = TRACK.T[i], n = TRACK.N[i]; o.position.set(p.x + n.x * x, y || 0, p.z + n.z * x); o.rotation.y = Math.atan2(t.x, t.z); return o; }
  function nearTrack(x, z, d) { for (var k = 0; k < SAMPLES; k += 6) { var p = TRACK.P[k], dx = p.x - x, dz = p.z - z; if (dx * dx + dz * dz < d * d) return true; } return false; }
  /* ---------------- the world beside the road ---------------- */
  var LAMPS = [], SNOW = null;   // LAMPS: materials that light up in the evening
  function wall(x, y0, y1, m, vrep) {   // an upright strip that follows the road
    var g = new THREE.BufferGeometry(), pos = [], nor = [], uv = [], idx = [], P = TRACK.P, N = TRACK.N, sd = x > 0 ? -1 : 1;
    for (var k = 0; k <= SAMPLES; k++) { var i = k % SAMPLES, p = P[i], n = N[i], v = k / SAMPLES * vrep; pos.push(p.x + n.x * x, y0, p.z + n.z * x, p.x + n.x * x, y1, p.z + n.z * x); nor.push(n.x * sd, 0, n.z * sd, n.x * sd, 0, n.z * sd); uv.push(v * sd, 0, v * sd, 1); if (k < SAMPLES) { var a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); m.side = THREE.DoubleSide; var r = new THREE.Mesh(g, m); r.receiveShadow = true; r.userData.live = true; return r;
  }
  function trackside(lv, seed) {
    var th = lv.th, rnd = mulberry(seed * 77), E = ROAD_W / 2 + 7.6, len = TRACK.len, hex = '#' + new THREE.Color(lv.col).getHexString();
    var ban = canvasTex(1024, 64, function (x, w, h) { ['#ffffff', hex, '#fdf6e8', '#2a1660'].forEach(function (c, i) { x.fillStyle = c; x.fillRect(i * 256, 0, 256, h); x.fillStyle = i % 2 ? '#fff' : i ? '#2a1660' : hex; x.font = '800 34px "Baloo 2",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(['IF KART', 'IF ACADEMY', lv.name.toUpperCase(), 'GO! GO! GO!'][i], i * 256 + 128, h / 2 + 3); }); x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(0, h - 9, w, 9); }, true);
    [-1, 1].forEach(function (s) { WORLD.add(wall(s * E, 0, 1.15, IFLook.mat({ map: ban, roughness: .6 }), Math.round(len / 36))); WORLD.add(wall(s * E, 1.15, 1.32, IFLook.mat({ color: 0xe9edf2, roughness: .35, metalness: .6 }), 1)); });
    // lamp posts light up in the evening laps
    var post = IFLook.mat({ color: 0x3a4152, roughness: .5, metalness: .6 }), glow = IFLook.mat({ color: 0xfff3d0, emissive: 0xffcf7a, emissiveIntensity: 0 }); glow.emissiveIntensity0 = 1; LAMPS.push([glow, 5]);
    var posts = Math.floor(len / 52); for (var i = 0; i < posts; i++) { var L = new THREE.Group(), s = i % 2 ? 1 : -1, a = mesh(new THREE.CylinderGeometry(.13, .2, 8.4, 8), post, true); a.position.y = 4.2; L.add(a); var arm = mesh(new THREE.BoxGeometry(2.6, .16, .16), post, true); arm.position.set(-s * 1.2, 8.3, 0); L.add(arm); var hd = mesh(new THREE.BoxGeometry(1.1, .16, .5), glow); hd.position.set(-s * 2.2, 8.18, 0); L.add(hd); WORLD.add(place(L, (i + .5) / posts, s * (E + .8), 0)); }
    // tyre walls on the outside of the sharper bends
    var tyre = IFLook.mat({ color: 0x23242c, roughness: .9 }), tw = IFLook.mat({ color: 0xf6f3ee, roughness: .8 }), tr = IFLook.mat({ color: new THREE.Color(th.kerb[0]).getHex(), roughness: .8 }), tg = new THREE.TorusGeometry(.62, .3, 7, 14);
    for (var k = 0; k < SAMPLES; k += 9) { var t0 = TRACK.T[k], t1 = TRACK.T[(k + 20) % SAMPLES], cr = t0.x * t1.z - t0.z * t1.x; if (Math.abs(cr) < .3) continue; var side = cr > 0 ? -1 : 1, st = new THREE.Group(); for (var q = 0; q < 3; q++) { var ty = mesh(tg, q === 1 ? ((k / 9) % 2 ? tw : tr) : tyre, true); ty.rotation.x = Math.PI / 2; ty.position.y = .3 + q * .58; st.add(ty); } WORLD.add(place(st, k / SAMPLES, side * (E - 1), 0)); }
    // the grandstand by the start line, with people who cheer
    var gs = new THREE.Group(), con = IFLook.mat({ color: 0xd8dce3 }), seatM = IFLook.mat({ color: new THREE.Color(lv.col).getHex(), roughness: .6 }), ppl = [];
    for (var r = 0; r < 6; r++) { var stp = mesh(new THREE.BoxGeometry(1.7, .8 + r * .8, 44), con, true); stp.position.set(r * 1.7, (.8 + r * .8) / 2, 0); gs.add(stp); var se = mesh(new THREE.BoxGeometry(.7, .3, 43), seatM); se.position.set(r * 1.7 + .3, .95 + r * .8, 0); gs.add(se); for (var c = 0; c < 26; c++) if (rnd() < .8) ppl.push([r * 1.7 + .3, 1.1 + r * .8, -20.5 + c * 1.64]); }
    var roof = mesh(new THREE.BoxGeometry(12.5, .3, 46), IFLook.mat({ color: 0xffffff, roughness: .5 }), true); roof.position.set(5, 10.6, 0); roof.rotation.z = .08; gs.add(roof); [-21, -7, 7, 21].forEach(function (z) { var c2 = mesh(new THREE.CylinderGeometry(.2, .2, 11, 8), post, true); c2.position.set(10.2, 5.5, z); gs.add(c2); });
    place(gs, .03, E + 9, 0); WORLD.add(gs);
    // crowd: one draw call, each person hops in the shader
    var body = IFLook.lump ? new THREE.CapsuleGeometry(.36, .7, 3, 8) : 0, head = new THREE.SphereGeometry(.3, 10, 8), COL = [0xff4fa3, 0x3d8bfd, 0xffc83d, 0x22c55e, 0xffffff, 0xff7a3d, 0x7c4dff], SK = [0xf2c8a0, 0xb97a4e, 0x7a4b2c, 0xe0a979], hop = function (m) { m.onBeforeCompile = function (sh) { sh.uniforms.uT = IFLook.time; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{float ph=float(gl_InstanceID)*2.4;transformed.y+=abs(sin(uT*(3.+fract(ph*.37)*2.)+ph))*.34;}'); }; return m; };
    gs.updateMatrixWorld(true); [[body, COL, .55], [head, SK, 1.38]].forEach(function (b) { var im = new THREE.InstancedMesh(b[0], hop(IFLook.mat({ color: 0xffffff })), ppl.length), M4 = new THREE.Matrix4(); ppl.forEach(function (p, n) { M4.makeTranslation(p[0], p[1] + b[2], p[2]).premultiply(gs.matrixWorld); im.setMatrixAt(n, M4); im.setColorAt(n, new THREE.Color(b[1][(n * 7 + (n % 3)) % b[1].length])); }); im.castShadow = true; im.userData.live = true; WORLD.add(im); im.computeBoundingSphere(); });
    // flags along the start straight
    [-1, 1].forEach(function (s) { for (var f = 0; f < 5; f++) { var g = new THREE.Group(), pl = mesh(new THREE.CylinderGeometry(.09, .09, 7, 6), post, true); pl.position.y = 3.5; g.add(pl); var fl = mesh(new THREE.BoxGeometry(.06, 1.3, 2.2), IFLook.mat({ color: COL[(f + (s > 0 ? 2 : 0)) % 4] }), true); fl.position.set(0, 6.2, 1.1); g.add(fl); WORLD.add(place(g, .035 + f * .012, s * (E + 1.2), 0)); } });
  }
  function facade(seed, base) {   // a wall with windows, and the same windows as lights for the evening
    var r = mulberry(seed), on = []; for (var i = 0; i < 24; i++) on.push(r() < .55);
    var draw = function (lit) { return function (x, w, h) { x.fillStyle = lit ? '#000' : base; x.fillRect(0, 0, w, h); for (var j = 0; j < 6; j++) for (var c = 0; c < 4; c++) { var X = c * w / 4 + 12, Y = j * h / 6 + 14, W = w / 4 - 24, H = h / 6 - 26; if (lit) { if (on[j * 4 + c]) { x.fillStyle = '#ffd08a'; x.fillRect(X, Y, W, H); } continue; } x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(X - 4, Y - 4, W + 8, H + 8); var g = x.createLinearGradient(X, Y, X + W, Y + H); g.addColorStop(0, '#6f9cc4'); g.addColorStop(.5, '#34506e'); g.addColorStop(1, '#22384f'); x.fillStyle = g; x.fillRect(X, Y, W, H); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(X - 6, Y + H + 4, W + 12, 5); } }; };
    var t = canvasTex(256, 384, draw(false), true), e = canvasTex(256, 384, draw(true), true), m = IFLook.mat({ map: t, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 0, roughness: .6 }); LAMPS.push([m, 1.5]); return m;
  }
  function scenery(lv, seed) {
    var th = lv.th, rnd = mulberry(seed * 991), E = ROAD_W / 2 + 12.5, trunk = mat(0x7a5232), crown = [mat(th.tree[0]), mat(th.tree[1])], dark = mat(new THREE.Color(th.tree[0]).multiplyScalar(.72).getHex()), white = mat(0xffffff), LG = [0, 1, 2].map(function (i) { return IFLook.lump(2.3, i * 2.1 + 1, 2); }), fac = th.deco === 'city' ? ['#f0c39a', '#c9dcea', '#e8b0a0', '#e9e2d2', '#b9c6b4'].map(function (c, i) { return facade(i + 3, c); }) : null, leaf = null;
    var tree = function (g, kind) {
      if (th.deco === 'snow' || (th.deco === 'forest' && kind < .6)) { g.add(mesh(new THREE.CylinderGeometry(.32, .5, 2.6, 7), trunk, true).translateY(1.3)); for (var c = 0; c < 5; c++) { var co = mesh(new THREE.ConeGeometry(3 - c * .52, 2.7, 9), c % 2 ? dark : crown[0], true); co.position.y = 2.7 + c * 1.45; co.rotation.y = c * 1.1; g.add(co); if (th.deco === 'snow') { var sn = mesh(new THREE.ConeGeometry(2.5 - c * .46, 1.5, 9), white, true); sn.position.y = 3.4 + c * 1.45; sn.rotation.y = c * 1.1 + .3; g.add(sn); } } return; }
      if (th.deco === 'beach' && kind < .62) { var h = 7 + rnd() * 3, px = 0; for (var s = 0; s < 6; s++) { var sg = mesh(new THREE.CylinderGeometry(.34 - s * .025, .4 - s * .025, h / 6 + .1, 8), trunk, true); px = s * s * .045; sg.position.set(px, h / 12 + s * h / 6, 0); sg.rotation.z = -s * .035; g.add(sg); } if (!leaf) { leaf = new THREE.PlaneGeometry(1.5, 5, 2, 7); leaf.translate(0, 2.5, 0); var p = leaf.attributes.position; for (var i = 0; i < p.count; i++) { var y = p.getY(i), x = p.getX(i), w = Math.sin(Math.min(1, y / 5 + .12) * Math.PI) * .9 + .1; p.setXYZ(i, x * w, y * .96, -y * y * .115 - Math.abs(x) * .35); } leaf.computeVertexNormals(); crown[0].side = THREE.DoubleSide; dark.side = THREE.DoubleSide; } for (var l = 0; l < 11; l++) { var lf = mesh(leaf, l % 2 ? crown[0] : dark, true); lf.position.set(px, h, 0); lf.rotation.set(-1.15 + (l % 3) * .22, 0, 0); var hold = new THREE.Group(); hold.position.set(px, h, 0); lf.position.set(0, 0, 0); lf.rotation.x = -1.2 + (l % 3) * .28; hold.rotation.y = l * .571; hold.add(lf); g.add(hold); } [0, 2, 4].forEach(function (a) { var n = mesh(new THREE.SphereGeometry(.3, 8, 6), trunk); n.position.set(px + Math.cos(a) * .4, h - .4, Math.sin(a) * .4); g.add(n); }); return; }
      if (th.deco === 'candy' && kind < .3) { var st = mesh(new THREE.CylinderGeometry(.6, .95, 3.2, 12), mat(0xfff1f7), true); st.position.y = 1.6; g.add(st); var cap = mesh(new THREE.SphereGeometry(3, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xff6fb4), true); cap.scale.y = .8; cap.position.y = 2.9; g.add(cap); var un = mesh(new THREE.CircleGeometry(2.95, 24), mat(0xffd9ea)); un.rotation.x = Math.PI / 2; un.position.y = 2.92; g.add(un); for (var d = 0; d < 7; d++) { var dot = mesh(new THREE.SphereGeometry(.46, 10, 8), white), aa = d * .9, bb = .35 + (d % 3) * .4; dot.position.set(Math.cos(aa) * 2.95 * Math.sin(bb), 2.9 + 2.36 * Math.cos(bb), Math.sin(aa) * 2.95 * Math.sin(bb)); dot.scale.y = .6; g.add(dot); } return; }
      g.add(mesh(new THREE.CylinderGeometry(.3, .52, 3.4, 8), trunk, true).translateY(1.7)); var cm = crown[rnd() < .72 ? 0 : 1]; [[0, 5, 0, 1], [1.4, 4.2, .5, .72], [-1.2, 4.3, -.7, .7], [.2, 4.1, 1.4, .62], [-.3, 6.3, .2, .66]].forEach(function (o, i) { var b = mesh(LG[i % 3], i === 2 || i === 3 ? (cm === crown[0] ? dark : cm) : cm, true); b.position.set(o[0], o[1], o[2]); b.scale.setScalar(o[3]); b.rotation.y = i * 2 + kind * 6; g.add(b); });
    };
    for (var i = 0; i < 210; i++) {
      var x = (rnd() - .5) * 760, z = (rnd() - .5) * 620; if (nearTrack(x, z, E)) continue; var kind = rnd(), g = new THREE.Group(), s = .85 + rnd() * .8;
      if (fac && kind < .5) { if (nearTrack(x, z, E + 7)) continue; var fl = 2 + Math.floor(rnd() * 7), wd = 10 + rnd() * 6, dp = 9 + rnd() * 5, hgt = fl * 3.4, bg = new THREE.BoxGeometry(wd, hgt, dp), uv = bg.attributes.uv; for (var q = 0; q < uv.count; q++) { var top = q >= 8 && q < 16; uv.setXY(q, top ? .01 : uv.getX(q) * Math.round(wd / 10 * 4) / 4, top ? .005 : uv.getY(q) * fl / 6); } var b = mesh(bg, fac[Math.floor(rnd() * 5)], true); b.position.y = hgt / 2; g.add(b); var par = mesh(new THREE.BoxGeometry(wd + .5, .6, dp + .5), mat(0xf2efe8), true); par.position.y = hgt; g.add(par); var tank = mesh(new THREE.BoxGeometry(2.4, 1.6, 2), mat(0x9aa3ad), true); tank.position.set(wd * .2, hgt + 1, 0); g.add(tank); g.position.set(x, 0, z); g.rotation.y = Math.floor(rnd() * 4) * Math.PI / 2 + .2; WORLD.add(g); continue; }
      tree(g, kind < .5 && fac ? .9 : kind); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = rnd() * 6; WORLD.add(g);
    }
    // bushes and rocks close to the road, so speed can be felt
    var rock = mat(th.deco === 'snow' ? 0xc4d0dd : 0x9a968e), RG = IFLook.lump(1, 4, 1); for (i = 0; i < 90; i++) { var o = mesh(i % 3 ? LG[i % 2] : RG, i % 3 ? (i % 2 ? dark : crown[0]) : rock, true), k = i % 3 ? .3 + rnd() * .28 : .6 + rnd() * .9; place(o, rnd(), (rnd() < .5 ? -1 : 1) * (E - 2.6 + rnd() * 6), k * .5); o.scale.set(k, k * .8, k); WORLD.add(o); }
    // towers with banners
    for (var j = 0; j < 6; j++) { var x2 = (rnd() - .5) * 600, z2 = (rnd() - .5) * 500; if (nearTrack(x2, z2, 30)) continue; var tw = new THREE.Group(), stone = mat(th.deco === 'candy' ? 0xffd3e8 : 0xefe7d8), body = mesh(new THREE.CylinderGeometry(4.6, 5.8, 26, 18), stone, true); body.position.y = 13; tw.add(body); [1, 25].forEach(function (y) { var ring = mesh(new THREE.CylinderGeometry(y < 5 ? 6.4 : 5.5, y < 5 ? 6.6 : 5, 1.4, 18), stone, true); ring.position.y = y; tw.add(ring); }); for (var m2 = 0; m2 < 9; m2++) { var cr = mesh(new THREE.BoxGeometry(1.3, 1.4, .8), stone, true); cr.position.set(Math.cos(m2 * .698) * 5.1, 26.4, Math.sin(m2 * .698) * 5.1); cr.rotation.y = -m2 * .698 + Math.PI / 2; tw.add(cr); } var rf = mesh(new THREE.ConeGeometry(5, 9, 18), mat(new THREE.Color(lv.col).getHex()), true); rf.position.y = 31; tw.add(rf); for (var w2 = 0; w2 < 3; w2++) { var wn = mesh(new THREE.BoxGeometry(1.5, 2.6, .4), mat(0x3a2f5c)); wn.position.set(0, 7 + w2 * 6, 5.45 - w2 * .28); tw.add(wn); } tw.position.set(x2, 0, z2); WORLD.add(tw); }
    // hot-air balloons
    for (var b2 = 0; b2 < 8; b2++) { var bl = new THREE.Group(), bc = [0xff4fa3, 0xffc83d, 0x3d8bfd, 0x22c55e][b2 % 4], bt = canvasTex(256, 64, function (x3, w, h) { for (var i3 = 0; i3 < 12; i3++) { x3.fillStyle = i3 % 2 ? '#fff8ee' : '#' + new THREE.Color(bc).getHexString(); x3.fillRect(i3 * w / 12, 0, w / 12 + 1, h); } }), prof = [[0, 5], [1.8, 4.6], [3.4, 3.4], [4.3, 1.2], [4.2, -.8], [3, -3], [1.3, -5], [1, -5.4]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }).reverse(); bl.add(mesh(new THREE.LatheGeometry(prof, 24), IFLook.mat({ map: bt, side: THREE.DoubleSide, roughness: .6 }))); var bk = mesh(IFLook.rbox(1.7, 1.3, 1.7, .2), mat(0x8a5a2b)); bk.position.y = -8; bl.add(bk); [[-.7, -.7], [.7, -.7], [.7, .7], [-.7, .7]].forEach(function (p) { var rp = mesh(new THREE.CylinderGeometry(.04, .04, 2.2, 4), trunk); rp.position.set(p[0], -6.4, p[1]); bl.add(rp); }); bl.position.set((rnd() - .5) * 700, 40 + rnd() * 40, (rnd() - .5) * 600); bl.userData.bob = rnd() * 6; bl.userData.live = true; BALLOONS.push(bl); WORLD.add(bl); }
    // grass blades and flowers beside the kerbs
    if (th.blade) { var T1 = [], F1 = []; for (i = 0; i < 2600; i++) { var u = rnd(), sd = rnd() < .5 ? -1 : 1, off = ROAD_W / 2 + 2.4 + rnd() * (i % 4 ? 5 : 22), id = Math.floor(u * SAMPLES), pp = TRACK.P[id], nn = TRACK.N[id]; (i % 9 ? T1 : F1).push([pp.x + nn.x * off * sd, -.05, pp.z + nn.z * off * sd]); } WORLD.add(IFLook.tufts(T1, th.blade, 1.05)); if (th.deco !== 'beach') WORLD.add(IFLook.tufts(F1, th.deco === 'candy' ? [0xff9fd0, 0xffffff, 0xffe07a] : [0xffffff, 0xffd84a, 0xf39ac0], .85, true)); }
  }
  var BALLOONS = [];
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------------- gift boxes (questions) ---------------- */
  var BOXES = [], BOX_AT = [.12, .3, .47, .64, .8, .93];
  var boxTex = canvasTex(64, 64, function (x, w, h) { x.fillStyle = '#ff4fa3'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffc83d'; x.fillRect(w / 2 - 6, 0, 12, h); x.fillRect(0, h / 2 - 6, w, 12); x.strokeStyle = '#fff'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); x.font = '800 30px Arial'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', w / 2 + 14, h / 2 - 14); });
  function buildBoxes() {
    BOXES = [];
    BOX_AT.forEach(function (u) {
      var row = { u: u, items: [] };
      [-5, 0, 5].forEach(function (x) { var b = mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), IFLook.mat({ map: boxTex, transparent: true, opacity: .95 }), true); place(b, u, x, 2); b.userData.x = x; WORLD.add(b); row.items.push(b); });
      BOXES.push(row);
    });
  }

  /* ---------------- karts ---------------- */
  function makeKart(d, name) {
    var k = new THREE.Group(), body = new THREE.Group(), RB = IFLook.rbox, pt = IFLook.paint(d.kart), ink = mat(0x20222e), chrome = IFLook.mat({ color: 0xd9dee6, metalness: .9, roughness: .22 }), cream = IFLook.paint(0xffffff); k.add(body);
    var add = function (g, m, x, y, z, rx, ry, rz) { var o = mesh(g, m, true); o.receiveShadow = true; o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); body.add(o); return o; };
    add(RB(2.3, .5, 4.7, .22), ink, 0, .62, .1); add(RB(2.5, .62, 2.3, .28), pt, 0, .98, -1.35);                     // floor, engine cover
    add(RB(1.9, .58, 2.2, .28), pt, 0, .98, 2.25, .16); add(RB(.42, .2, 2.1, .1), cream, 0, 1.3, 2.2, .16);              // nose with a stripe
    [-1, 1].forEach(function (s) { add(RB(.72, .62, 2.1, .26), pt, s * 1.42, .92, .1); add(RB(.74, .16, 1.5, .07), cream, s * 1.42, 1.02, .1); add(new THREE.CylinderGeometry(.17, .2, 1.1, 12), chrome, s * .62, 1.05, -2.75, Math.PI / 2); add(new THREE.CylinderGeometry(.13, .13, .06, 12), ink, s * .62, 1.05, -3.31, Math.PI / 2); add(RB(.14, .95, .3, .06), ink, s * 1.05, 1.95, -2.35); add(RB(.12, .62, 1.15, .05), pt, s * 1.78, 2.42, -2.45); });
    add(new THREE.CapsuleGeometry(.16, 2.5, 4, 10), chrome, 0, .7, 3.42, 0, 0, Math.PI / 2); add(RB(3.5, .16, 1.05, .07), pt, 0, 2.46, -2.45, -.14); add(RB(1.7, 1.5, .42, .2), ink, 0, 1.85, -1.05, -.14);
    add(new THREE.TorusGeometry(.42, .08, 8, 20), ink, 0, 1.95, .75, -.9);
    // wheels: tyre, rim and spokes, so you can see them turn
    var wheels = [], tg = {}; [[-1.62, 1.75], [1.62, 1.75], [-1.7, -1.6], [1.7, -1.6]].forEach(function (p, i) {
      var r = i < 2 ? .7 : .85, w = new THREE.Group(), W = i < 2 ? .62 : .8; var T = new THREE.CylinderGeometry(r, r, W * .72, 22), E1 = new THREE.TorusGeometry(r - .14, .15, 8, 22); w.add(mesh(T, ink, true).rotateZ(Math.PI / 2)); [-1, 1].forEach(function (s) { var e = mesh(E1, ink, true); e.rotation.y = Math.PI / 2; e.position.x = s * W * .34; w.add(e); var rim = mesh(new THREE.CylinderGeometry(r * .58, r * .58, .05, 18), chrome); rim.rotation.z = Math.PI / 2; rim.position.x = s * W * .4; w.add(rim); for (var q = 0; q < 5; q++) { var sp = mesh(new THREE.BoxGeometry(.05, r * .5, .12), pt); sp.position.set(s * W * .43, Math.cos(q * 1.257) * r * .3, Math.sin(q * 1.257) * r * .3); sp.rotation.x = q * 1.257; w.add(sp); } });
      w.position.set(p[0], r, p[1]); body.add(w); wheels.push(w); });
    // number plate
    var plate = canvasTex(256, 64, function (x, w, h) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a1660'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.font = '800 40px "Baloo 2",Arial'; x.fillStyle = '#2a1660'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name.toUpperCase(), w / 2, h / 2 + 2); });
    var pm = mesh(new THREE.PlaneGeometry(2.1, .52), new THREE.MeshBasicMaterial({ map: plate, toneMapped: false })); pm.position.set(0, 1.62, -2.62); pm.rotation.y = Math.PI; body.add(pm);
    // driver: an animal friend (original, built from soft shapes)
    var dr = new THREE.Group(), fur = IFLook.mat({ color: d.fur, roughness: .92 }), dark = IFLook.mat({ color: 0x1c1216, roughness: .25 }), suit = IFLook.mat({ color: 0xffffff, roughness: .7 }), D = function (g, m, x, y, z) { var o = mesh(g, m, true); o.receiveShadow = true; o.position.set(x, y, z); dr.add(o); return o; };
    D(new THREE.SphereGeometry(.85, 20, 16), suit, 0, 2.4, 0).scale.set(1, 1.1, .88); D(new THREE.TorusGeometry(.58, .13, 8, 20), pt, 0, 3.02, 0).rotation.x = Math.PI / 2; D(new THREE.SphereGeometry(1.05, 28, 20), fur, 0, 3.72, 0);
    [-1, 1].forEach(function (s) { var a = D(new THREE.CapsuleGeometry(.2, .85, 4, 10), suit, s * .78, 2.45, -.55); a.rotation.set(1.15, 0, s * .28); D(new THREE.SphereGeometry(.24, 12, 10), fur, s * .5, 2.2, -1.05); });
    if (d.ear === 'bunny') [-.4, .4].forEach(function (x) { var e = D(new THREE.CapsuleGeometry(.24, 1.3, 5, 12), fur, x, 5.2, 0); e.rotation.z = -x * .3; var n = D(new THREE.CapsuleGeometry(.12, 1, 4, 8), mat(0xffb6cf), x * 1.02, 5.2, -.15); n.rotation.z = -x * .3; });
    else if (d.ear === 'cat' || d.ear === 'fox') [-.56, .56].forEach(function (x) { var e = D(new THREE.ConeGeometry(.42, .95, 12), fur, x, 4.72, 0); e.rotation.z = -x * .5; var n = D(new THREE.ConeGeometry(.24, .6, 10), mat(0xffd9c9), x, 4.7, -.2); n.rotation.z = -x * .5; });
    else if (d.ear === 'frog') [-.45, .45].forEach(function (x) { D(new THREE.SphereGeometry(.42, 16, 12), fur, x, 4.6, -.35); D(new THREE.SphereGeometry(.27, 12, 10), suit, x, 4.68, -.6); D(new THREE.SphereGeometry(.14, 10, 8), dark, x, 4.7, -.8); });
    else [-.78, .78].forEach(function (x) { D(new THREE.SphereGeometry(.38, 16, 12), d.ear === 'panda' ? dark : fur, x, 4.6, 0); });
    if (d.ear === 'panda') [-.38, .38].forEach(function (x) { var e = D(new THREE.SphereGeometry(.32, 14, 10), dark, x, 3.82, -.8); e.scale.set(.9, 1.15, .5); });
    if (d.ear !== 'frog') [-.36, .36].forEach(function (x) { D(new THREE.SphereGeometry(.19, 14, 10), dark, x, 3.86, -.92); D(new THREE.SphereGeometry(.06, 8, 6), suit, x + .06, 3.94, -1.08); });
    var sn = D(new THREE.SphereGeometry(.4, 18, 12), IFLook.mat({ color: 0xfff3e6, roughness: .9 }), 0, 3.45, -.88); sn.scale.set(1.2, .8, .7); D(new THREE.SphereGeometry(.13, 10, 8), dark, 0, 3.57, -1.16);
    D(new THREE.SphereGeometry(1.12, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2.5), pt, 0, 3.86, .06); D(new THREE.TorusGeometry(1.08, .07, 8, 28), cream, 0, 4.17, .06).rotation.x = Math.PI / 2; var str = D(new THREE.TorusGeometry(1.14, .09, 8, 20, Math.PI * .8), cream, 0, 3.86, .06); str.rotation.set(0, Math.PI / 2, .3);
    dr.position.z = -.3; dr.rotation.y = Math.PI; body.add(dr);
    wheels.forEach(function (w) { IFLook.merge(w, 1e4); w.userData.live = true; }); IFLook.merge(body, 1e4);   // about a dozen draw calls for each kart
    k.rotation.order = 'YXZ'; k.userData = { body: body, wheels: wheels, live: true };
    var boost = new THREE.Group(); [-.62, .62].forEach(function (x) { [[.3, 2.2, 0xff8a1e, .8], [.17, 1.5, 0xfff2b0, .95]].forEach(function (f) { var c = mesh(new THREE.ConeGeometry(f[0], f[1], 12), new THREE.MeshBasicMaterial({ color: f[2], transparent: true, opacity: f[3], blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); c.rotation.x = -Math.PI / 2; c.position.set(x, 0, -f[1] / 2); boost.add(c); }); }); boost.position.set(0, 1.05, -3.3); boost.visible = false; body.add(boost); k.userData.flame = boost;
    return k;
  }

  /* ---------------- race state ---------------- */
  var R = null, keys = {}, touch = { l: 0, r: 0, brake: 0, drift: 0 }, paused = true;
  var NAMES = ['Kitty', 'Bunny', 'Teddy', 'Foxy', 'Panda', 'Froggy'];
  function startRace() {
    buildTrack(LV);
    var QS = questionsFor(LV);
    var racers = [], ghosts = MODE === 'online' && ONLINE ? ONLINE.ghosts.slice(0, 5) : [];
    var net = MODE === 'live' && LIVEK ? LIVEK.field : null, drv = function (id) { return DRIVERS.filter(function (d) { return d.id === id; })[0] || DRIVERS[0]; };
    var bots = net ? [] : shuffle(DRIVERS.filter(function (d) { return d.id !== ME.id; })).slice(0, 5 - ghosts.length);
    var field = [{ d: ME, name: net ? LIVEK.me : MODE === 'online' && ONLINE ? ONLINE.me : ME.name, slot: net ? LIVEK.slot : 5 }].concat((net || []).map(function (p) { return { d: drv(p.driver), name: p.name, slot: p.slot, net: { pid: p.pid, d: null, x: 0, v: 0, at: 0 } }; }), ghosts.map(function (g) { return { d: DRIVERS.filter(function (d) { return d.id === g.driver; })[0] || DRIVERS[0], name: g.name, ghost: g }; }), bots.map(function (d) { return { d: d, name: d.name }; }));
    field.forEach(function (f, i) {
      var d = f.d, k = makeKart(d, f.name); WORLD.add(k);
      // the player starts at the back so there is someone to overtake
      var slot = f.slot != null ? f.slot : i - 1, row = Math.floor(slot / 2), col = slot % 2;
      racers.push({ d: d, name: f.name, ghost: f.ghost || null, net: f.net || null, k: k, me: i === 0, dist: -(row * 7 + 4) / 1, x: col ? 3.5 : -3.5, d0: -(row * 7 + 4), x0: col ? 3.5 : -3.5, v: 0, steer: 0, base: i === 0 ? 0 : 33 + Math.random() * 5, lap: -1, done: false, finish: 0, spin: 0, turbo: 0, aim: (Math.random() - .5) * 8 });
    });
    R = { racers: racers, me: racers[0], QS: QS, qi: 0, laps: 3, t: 0, phase: 'count', count: 3.6, gems: 0, right: 0, asked: 0, boxes: 0, grassT: 0, grassAt: -99, lastPos: 0, rec: [], recT: 0, hit: {}, best: SAVE['best:' + LV.id] || 0 };
    $('#lights').style.display = ''; narr('ready', 2);
    document.body.classList.add('racing'); $('#hud').hidden = false; $('#keys').hidden = false; $('#menu').style.display = 'none'; $('#res').style.display = 'none';
    paused = false; engineOn(true); clock.getDelta();
  }
  var MAXV = 40;
  function uOf(dist) { return ((dist / TRACK.len) % 1 + 1) % 1; }
  function step(dt) {
    if (!R) return;
    var me = R.me;
    if (R.phase === 'count') {
      var before = Math.ceil(R.count); R.count -= dt; var after = Math.ceil(R.count);
      var L = document.querySelectorAll('#lights i'); for (var i = 0; i < 3; i++) L[i].className = R.count > 0 ? (i < 4 - Math.max(1, after) ? 'r' : '') : 'g';
      if (after !== before && after > 0 && after <= 3) { sfx('beep'); big(after); }
      if (R.count <= 0) { R.phase = 'race'; sfx('go'); big('GO!'); narr('go', 2); setTimeout(function () { $('#lights').style.display = 'none'; }, 900); }
    }
    var racing = R.phase === 'race';
    if (racing) R.t += dt;
    R.racers.forEach(function (r) {
      if (r.done) { r.v *= .985; }
      if (r.me) {
        var steerIn = (keys.ArrowLeft || keys.a || touch.l ? -1 : 0) + (keys.ArrowRight || keys.d || touch.r ? 1 : 0);
        r.steer += (steerIn - r.steer) * Math.min(1, dt * 8);
        var target = racing && !r.done ? MAXV * (r.turbo > 0 ? 1.45 : 1) * (keys.ArrowDown || keys.s || touch.brake ? .35 : 1) : 0;
        var off = Math.abs(r.x) > ROAD_W / 2 + .5; if (off) target *= .55;   // off the road: grass slows you down
        if (off && racing && !r.done) { R.grassT += dt; if (R.grassT > 1.2 && R.t - R.grassAt > 9) { R.grassAt = R.t; narr('grass', 1); } } else R.grassT = 0;
        if (r.spin > 0) target *= .3;
        r.v += (target - r.v) * Math.min(1, dt * (target > r.v ? 1.1 : 2.5));
        var drift = (keys[' '] || touch.drift) && Math.abs(steerIn) > 0 && r.v > 20;
        r.x += r.steer * dt * (drift ? 17 : 12) * Math.min(1, r.v / 18);
        if (drift) { r.driftT = (r.driftT || 0) + dt; } else if (r.driftT) { if (r.driftT > .8) { r.turbo = Math.max(r.turbo, .9); toast('🔥 Drift boost!'); narr('drift', 1); } r.driftT = 0; }
      } else if (r.net) {
        // a live player: head for the last place we were told, a little ahead for the time that has passed since
        var N = r.net;
        if (N.d != null) { var age = Math.min(.7, (performance.now() - N.at) / 1000), nd = N.d + N.v * age; r.v = racing && !r.done ? Math.max(0, Math.min(120, (nd - r.dist) * 6)) : r.v * .9; r.x += (N.x - r.x) * Math.min(1, dt * 8); } else r.v *= .9;
      } else if (r.ghost) {
        // another player's recorded run: where that kart was at this moment of its own race
        var rc = r.ghost.rec, n = rc.length / 2, ft = R.t / .5, gi = Math.min(n - 1, Math.floor(ft)), gf = Math.min(1, ft - gi), gj = Math.min(n - 1, gi + 1);
        var gd = rc[gi * 2] + (rc[gj * 2] - rc[gi * 2]) * gf + (ft > n - 1 ? (ft - (n - 1)) * 15 : 0), gx = (rc[gi * 2 + 1] + (rc[gj * 2 + 1] - rc[gi * 2 + 1]) * gf) / 10;
        var ease = Math.max(0, 1 - R.t / 4);   // every recording began on the back row: spread the karts over the grid at the start
        gd += (r.d0 - rc[0]) * ease; gx += (r.x0 - rc[1] / 10) * ease;
        r.v = racing && !r.done ? Math.max(0, (gd - r.dist) / Math.max(dt, .001)) : r.v * .9; r.x = gx;
      } else {
        // computer drivers: steady pace with small changes, a little slower when far ahead of the player
        var gap = r.dist + r.lap * 0 - me.dist;
        var tgt = racing && !r.done ? r.base * (1 + .05 * Math.sin(R.t * .7 + r.base)) * (gap > 60 ? .9 : gap < -80 ? 1.12 : 1) * (r.turbo > 0 ? 1.35 : 1) : 0;
        if (r.spin > 0) tgt *= .35;
        r.v += (tgt - r.v) * Math.min(1, dt * 1.2);
        if (Math.random() < dt * .3) r.aim = (Math.random() - .5) * (ROAD_W - 5);
        r.x += (r.aim - r.x) * Math.min(1, dt * 1.2);
      }
      r.x = Math.max(-ROAD_W / 2 - 6, Math.min(ROAD_W / 2 + 6, r.x));
      var prev = r.dist; r.dist += r.v * dt;
      if (r.turbo > 0) r.turbo -= dt; if (r.spin > 0) r.spin -= dt;
      // laps
      if (Math.floor(r.dist / TRACK.len) > Math.floor(prev / TRACK.len) && r.dist > 0) { r.lap++; if (r.lap >= R.laps && !r.done) { r.done = true; r.finish = R.t; if (r.me) finishRace(); } else if (r.me && r.lap > 0) { toast(r.lap === R.laps - 1 ? '🏁 Final lap!' : 'Lap ' + (r.lap + 1) + ' / ' + R.laps); sfx('box'); if (r.lap === R.laps - 1) narr('last', 2); else narr('lap', 2, { l: ['', 'one', 'two', 'three'][r.lap + 1] }); } }
      // computer drivers use the boxes too (a turbo now and then)
      if (!r.me && !r.ghost && !r.net && racing) BOX_AT.forEach(function (u) { if (crossed(prev, r.dist, u) && Math.random() < .6) r.turbo = 1.2; });
      // place the kart
      var u = uOf(r.dist), i0 = Math.floor(u * SAMPLES) % SAMPLES, f = u * SAMPLES - Math.floor(u * SAMPLES), i1 = (i0 + 1) % SAMPLES;
      var p = TRACK.P[i0].clone().lerp(TRACK.P[i1], f), t = TRACK.T[i0].clone().lerp(TRACK.T[i1], f).normalize(), n = new THREE.Vector3(-t.z, 0, t.x);
      r.k.position.set(p.x + n.x * r.x, 0, p.z + n.z * r.x);
      var yaw = Math.atan2(t.x, t.z) - (r.me ? r.steer * .35 : 0);
      r.k.rotation.y = yaw + (r.spin > 0 ? r.spin * 12 : 0);
      r.k.userData.body.rotation.z = (r.me ? r.steer : 0) * .06;
      r.k.userData.wheels.forEach(function (w) { w.rotation.x += r.v * dt * 1.2; });
      r.k.userData.flame.visible = r.turbo > 0; if (r.turbo > 0) r.k.userData.flame.scale.set(1, .8 + Math.random() * .6, 1);
    });
    // karts bump each other
    for (var a = 0; a < R.racers.length; a++) for (var b = a + 1; b < R.racers.length; b++) {
      var A = R.racers[a], B = R.racers[b], dd = (A.dist - B.dist), dx = A.x - B.x;
      if (A.ghost || B.ghost || A.net || B.net) continue;   // a recording or a player on another phone cannot be pushed
      if (Math.abs(dd) < 4 && Math.abs(dx) < 3) { var push = (3 - Math.abs(dx)) * .5 * (dx >= 0 ? 1 : -1); A.x += push; B.x -= push; if (dd > 0) { B.v *= .97; } else A.v *= .97; }
    }
    if (racing && !me.done && MODE === 'online') while (R.t >= R.recT) { R.rec.push(Math.round(me.dist), Math.round(me.x * 10)); R.recT += .5; }
    if (MODE === 'live' && window.KLIVE) KLIVE.tick(R);
    // gift boxes for the player → a question
    if (racing && !me.done) BOX_AT.forEach(function (u, i) {
      var key = me.lap + ':' + i;
      if (!R.hit[key] && crossed(me.dist - me.v * dt, me.dist, u)) { R.hit[key] = 1; var row = BOXES[i]; if (Math.abs(me.x) < ROAD_W / 2 + 1) { row.items.forEach(function (b) { b.visible = Math.abs(b.userData.x - me.x) > 2.6; }); setTimeout(function () { row.items.forEach(function (b) { b.visible = true; }); }, 2500); sfx('box'); if (MODE !== 'quiz') { R.boxes++; me.turbo = Math.max(me.turbo, 1.5); toast('🚀 Turbo!'); narr('box', 1); } else ask(); } }
    });
    BOXES.forEach(function (row) { row.items.forEach(function (b) { b.rotation.x += dt * 1.2; b.position.y = 2 + Math.sin(R.t * 3 + b.userData.x) * .3; }); });
    BALLOONS.forEach(function (bl) { bl.position.y += Math.sin(R.t + bl.userData.bob) * dt * 1.2; });
    // camera behind the player
    var cu = uOf(me.dist - 11), ci = Math.floor(cu * SAMPLES) % SAMPLES, cp = TRACK.P[ci], cn = TRACK.N[ci];
    var want = new THREE.Vector3(cp.x + cn.x * me.x * .8, 6.2, cp.z + cn.z * me.x * .8);
    camera.position.lerp(want, Math.min(1, dt * 6));
    var lu = uOf(me.dist + 14), li = Math.floor(lu * SAMPLES) % SAMPLES, lp = TRACK.P[li], ln = TRACK.N[li];
    camera.lookAt(lp.x + ln.x * me.x * .6, 1.6, lp.z + ln.z * me.x * .6);
    camera.fov += ((innerWidth < innerHeight ? 78 : 62) + (me.turbo > 0 ? 10 : 0) - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix();
    LOOK.want = Math.min(1, Math.max(0, me.dist / TRACK.len) / (R.laps - .4)); LOOK.tick(dt, me.k.position); glowLamps(); dust(dt, me); if (SNOW) SNOW.tick(camera.position, Math.min(1, .25 + LOOK.k));   // the race starts in daylight and ends at dusk
    if (engine) engine.o.frequency.value = 50 + me.v * 2.2;
    hud();
  }
  function glowLamps() { LAMPS.forEach(function (l) { l[0].emissiveIntensity = l[1] * Math.max(0, LOOK.lamps - .2); }); }
  /* dust and tyre smoke behind the player: one small pool of points */
  var DUST = null;
  function dust(dt, me) {
    if (!DUST || DUST.scene !== WORLD.uuid + R.QS.length + LV.id) { var n = 90, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-50), 3)); var t = canvasTex(64, 64, function (x) { var q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); }); DUST = { scene: WORLD.uuid + R.QS.length + LV.id, i: 0, v: new Float32Array(n * 4), p: new THREE.Points(g, new THREE.PointsMaterial({ map: t, size: 2.2, transparent: true, opacity: .42, depthWrite: false, color: new THREE.Color(LV.th.grass).lerp(new THREE.Color(0xffffff), .55) })) }; DUST.p.frustumCulled = false; }
    if (DUST.p.parent !== WORLD) WORLD.add(DUST.p);
    var a = DUST.p.geometry.attributes.position, v = DUST.v, off = Math.abs(me.x) > ROAD_W / 2 + .5, drift = me.driftT > 0, i;
    if ((off || drift) && me.v > 9) for (i = 0; i < 2; i++) { var j = DUST.i = (DUST.i + 1) % 90, q = me.k.position, y = me.k.rotation.y, s = i ? 1.5 : -1.5; a.setXYZ(j, q.x - Math.sin(y) * 1.8 + Math.cos(y) * s, .4, q.z - Math.cos(y) * 1.8 - Math.sin(y) * s); v[j * 4] = (Math.random() - .5) * 3; v[j * 4 + 1] = 1 + Math.random() * 2; v[j * 4 + 2] = (Math.random() - .5) * 3; v[j * 4 + 3] = .8; }
    for (i = 0; i < 90; i++) if (v[i * 4 + 3] > 0) { v[i * 4 + 3] -= dt; a.setXYZ(i, a.getX(i) + v[i * 4] * dt, a.getY(i) + v[i * 4 + 1] * dt, a.getZ(i) + v[i * 4 + 2] * dt); if (v[i * 4 + 3] <= 0) a.setY(i, -50); }
    a.needsUpdate = true;
  }
  function crossed(d0, d1, u) { var L = TRACK.len, a = d0 / L, b = d1 / L; return Math.floor(b - u) > Math.floor(a - u); }

  /* ---------------- HUD ---------------- */
  var mini = $('#mini').getContext('2d'), MB = null;
  function hud() {
    var order = R.racers.slice().sort(function (a, b) { return (b.done ? 1e9 - b.finish : b.dist) - (a.done ? 1e9 - a.finish : a.dist); });
    var pos = order.indexOf(R.me) + 1; R.pos = pos;
    if (R.phase === 'race' && !R.me.done && R.t > 4) { if (R.lastPos && pos < R.lastPos) narr('up', 1, { p: ORD[pos], n: nm(order[pos]) }); else if (R.lastPos && pos > R.lastPos) narr('down', 1, { p: ORD[pos], n: nm(order[pos - 2]) }); if (Date.now() - NARR.last > 0) R.lastPos = pos; } else R.lastPos = pos;
    $('#pos').innerHTML = '<b>' + pos + '</b><small>of ' + R.racers.length + '</small>';
    $('#lapt').textContent = 'Lap ' + Math.min(R.laps, Math.max(1, R.me.lap + 1)) + '/' + R.laps;
    $('#time').textContent = fmt(R.t); $('#gems').textContent = '💎 ' + R.gems;
    // minimap
    if (!MB) { MB = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }; TRACK.P.forEach(function (p) { MB.x0 = Math.min(MB.x0, p.x); MB.x1 = Math.max(MB.x1, p.x); MB.z0 = Math.min(MB.z0, p.z); MB.z1 = Math.max(MB.z1, p.z); }); }
    var s = 260 / Math.max(MB.x1 - MB.x0, MB.z1 - MB.z0), ox = 150 - (MB.x0 + MB.x1) / 2 * s, oz = 150 - (MB.z0 + MB.z1) / 2 * s;
    mini.clearRect(0, 0, 300, 300); mini.lineWidth = 16; mini.strokeStyle = 'rgba(255,255,255,.9)'; mini.lineJoin = 'round'; mini.beginPath();
    TRACK.P.forEach(function (p, i) { if (i % 6) return; var X = ox + p.x * s, Z = oz + p.z * s; i ? mini.lineTo(X, Z) : mini.moveTo(X, Z); }); mini.closePath(); mini.stroke();
    R.racers.forEach(function (r) { mini.fillStyle = r.me ? '#ff4fa3' : '#' + ('00000' + r.d.kart.toString(16)).slice(-6); mini.beginPath(); mini.arc(ox + r.k.position.x * s, oz + r.k.position.z * s, r.me ? 11 : 7, 0, 7); mini.fill(); if (r.me) { mini.lineWidth = 3; mini.strokeStyle = '#fff'; mini.stroke(); } });
  }
  function fmt(t) { var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }
  var bigT = null; function big(t) { var b = $('#big'); b.textContent = t; b.classList.add('on'); clearTimeout(bigT); bigT = setTimeout(function () { b.classList.remove('on'); }, 700); }
  var toT = null; function toast(t) { var b = $('#toast'); b.textContent = t; b.classList.add('on'); clearTimeout(toT); toT = setTimeout(function () { b.classList.remove('on'); }, 1600); }

  /* ---------------- questions ---------------- */
  var BTN = ['#ff4fa3', '#3d8bfd', '#22c55e', '#ff9a3c'];
  /* One question card. head: the small line on top; done(ok) runs after the answer has been shown. */
  // Illustration selection is presentation-only; never expose the correct answer as alternative text.
  var PIC_KEYS = {"🐱":"cat","🐶":"dog","🐟":"fish","🐦":"bird","🐴":"horse","🐮":"cow","🦆":"duck","🐸":"frog","🐒":"monkey","🐘":"elephant","🦒":"giraffe","🦁":"lion","🐯":"tiger","🐍":"snake","🐭":"mouse","🐑":"sheep","🐐":"goat","🐊":"crocodile","🕷️":"spider","🐻":"bear","🍎":"apple","🍌":"banana","🍊":"orange","🍇":"grapes","🍋":"lemon","🍐":"pear","🍰":"cake","🍞":"bread","🥚":"egg","🥛":"milk","🧃":"juice","🍕":"pizza","🍔":"burger","🍟":"chips","🍦":"icecream","🍫":"chocolate","🥕":"carrot","🍅":"tomato","🥪":"sandwich","🍚":"rice","🪁":"kite","🪆":"doll","🤖":"robot","🚗":"car","🚌":"bus","🚲":"bike","🚆":"train","✈️":"plane","🚚":"lorry","📖":"book","🖊️":"pen","✏️":"pencil","🎒":"bag","💻":"computer","🕐":"clock","📱":"phone","🎹":"piano","🎩":"hat","👟":"shoe","👗":"dress","👖":"jeans","🧦":"sock","👓":"glasses","🧥":"jacket","☀️":"sun","🌳":"tree","🌸":"flower","🏠":"house","🏫":"school","🛏️":"bed","🪑":"chair","🚪":"door","🪟":"window","👁️":"eye","👂":"ear","👃":"nose","👄":"mouth","✋":"hand","🦶":"foot","👶":"baby","👦":"boy","👧":"girl","👨":"man","👩":"woman","🦘":"kangaroo","🐬":"dolphin","🐋":"whale","🦇":"bat","🦜":"parrot","🐼":"panda","🐧":"penguin","🐰":"rabbit","🐔":"chicken","🐝":"bee","🦋":"butterfly","🐌":"snail","🦈":"shark","🐙":"octopus","🐫":"camel","🧀":"cheese","🍲":"soup","🍍":"pineapple","🍉":"watermelon","🥥":"coconut","🥔":"potato","🌭":"sausage","🍬":"candy","🚁":"helicopter","🏍️":"motorbike","🚕":"taxi","🚢":"ship","🚜":"tractor","🚀":"rocket","🧣":"scarf","🧤":"gloves","👢":"boots","☂️":"umbrella","🎁":"present","🎈":"balloon","🗺️":"map","🎟️":"ticket","⛺":"tent","💡":"lamp","🔦":"torch","💊":"medicine","🌙":"moon","⭐":"star","🌧️":"rain","❄️":"snow","☁️":"cloud","🌈":"rainbow","⛰️":"mountain","🏖️":"beach","🏝️":"island","🏞️":"river","🌲":"forest","🏥":"hospital","📚":"library","🎬":"cinema","🏦":"bank","🌉":"bridge","🚉":"station","🎪":"circus","🦓":"zoo","🧑‍🌾":"farmer","🧑‍🍳":"cook","🏴‍☠️":"pirate","👮":"police","🧑‍🏫":"teacher","🤡":"clown","🏊":"swimming","⛸️":"skating","🎣":"fishing","💃":"dancing","🎤":"singing","🧗":"climbing","😴":"sleeping","🍳":"cooking","😋":"hungry","🥤":"thirsty","🥶":"cold","✉️":"letter","🌬️":"wind","🥵":"hot","🍃":"leaf","🧑‍🚀":"astronaut","🧑‍✈️":"pilot","🧑‍🚒":"firefighter","🪐":"planet","🌋":"volcano","🏜️":"desert","⛈️":"storm","🏛️":"museum","🛫":"airport","🏨":"hotel","🏰":"castle","🌍":"globe","📏":"ruler","✂️":"scissors","🔑":"key","💍":"ring","⌚":"watch","👑":"crown","⛷️":"skiing","🚴":"ridingabike","🧅":"onion","🦉":"owl","🧊":"ice","😮":"surprised","🏀":"basketball","🤒":"ill","🥱":"bored","🥁":"drum","🛋️":"sofa"};
  var PIC_ALIASES = {"icecream":"icecream","shoe":"shoes","sock":"socks","shirt":"tshirt","jeans":"trousers","eye":"eyes","ear":"ears","hand":"hands","foot":"foot","ridingabike":"ridebike","swimming":"swim","singing":"sing","dancing":"dance"};
  function visualPic(key, alt) {
    var name = String(key || '').toLowerCase().replace(/\s+/g,'');
    name = PIC_ALIASES[name] || name;
    if (window.KQ_ART && KQ_ART.picNames.indexOf(name) >= 0) {
      return '<img class="if-question-image" src="' + KQ_ART.pic(name, 240) + '" alt="' + esc(alt) + '">';
    }
    if (window.IFX_PIC && IFX_PIC.has(name)) return IFX_PIC(name, 'if-question-image', alt);
    return '';
  }
  function showQ(q, head, done) {
    var m = String(q.p).match(/^((?:\p{Extended_Pictographic}|\p{Emoji_Presentation}|‍|️)+)\s*(.*)$/u);
    $('#qh').textContent = head;
    $('#qp').innerHTML = m ? (/^What is it\?$/i.test(m[2].trim()) && visualPic(q.o[q.a], 'Vocabulary picture') || '<span class="em">' + esc(m[1]) + '</span>') + esc(m[2]) : esc(q.p);
    $('#qo').innerHTML = q.o.map(function (o, i) { return '<button data-i="' + i + '"' + (/[\p{L}\p{N}]/u.test(o) ? '' : ' class="pic"') + ' style="background:' + BTN[i % 4] + '">' + (PIC_KEYS[o] && visualPic(PIC_KEYS[o], 'Picture ' + (i + 1)) || esc(o)) + '</button>'; }).join('');
    $('#q').style.display = 'flex'; if (q.say) say(q.say);
    $('#qs').onclick = function () { say(q.say || q.p); };
    var fin = false;
    [].forEach.call(document.querySelectorAll('#qo button'), function (b) {
      b.onclick = function () {
        if (fin) return; fin = true;
        var ok = +b.dataset.i === q.a; b.classList.add(ok ? 'ok' : 'no'); if (!ok) document.querySelector('#qo button[data-i="' + q.a + '"]').classList.add('ok');
        sfx(ok ? 'ok' : 'no'); R.asked++; if (ok) { R.right++; R.gems++; } say(ok ? (q.word || q.o[q.a]) : q.fb || 'The answer is ' + q.o[q.a]);
        setTimeout(function () { done(ok); }, ok ? 650 : 1500);
      };
    });
  }
  /* Quiz race: a gift box stops the race for one question. */
  function ask() {
    if (!R.QS.length) return;
    var q = R.QS[R.qi++ % R.QS.length]; paused = true;
    showQ(q, '🎁', function (ok) { $('#q').style.display = 'none'; paused = false; clock.getDelta(); if (ok) { R.me.turbo = 2.6; toast('🚀 Turbo! +1 💎'); sfx('gem'); } else { R.me.spin = 1.1; toast('🌀 Oops! ' + q.o[q.a]); } });
  }
  /* Race first: after the finish line, a pit stop of five questions. Two are about the race the player has just driven,
     the rest come from the level's question bank. */
  function pitStop(order, pos, then) {
    var names = shuffle(R.racers.filter(function (r) { return !r.me; }).map(nm).filter(function (n, i, a) { return a.indexOf(n) === i; }));
    var winner = order[0].me ? 'I did!' : nm(order[0]), o1 = shuffle([winner].concat(names.filter(function (n) { return n !== winner; }).slice(0, 2)));
    var cap = function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }, o2 = shuffle([pos].concat(shuffle([1, 2, 3, 4, 5, 6].filter(function (n) { return n !== pos; })).slice(0, 2))).map(function (n) { return cap(ORD[n]); });
    var list = [{ p: '🏁 Who won the race?', o: o1, a: o1.indexOf(winner), say: 'Who won the race?', fb: order[0].me ? 'You won the race!' : nm(order[0]) + ' won the race.' }, { p: '🏎️ Where did you finish?', o: o2, a: o2.indexOf(cap(ORD[pos])), say: 'Where did you finish?', fb: 'You finished ' + ORD[pos] + '.' }];
    for (var i = 0; i < 3 && R.QS.length; i++) list.push(R.QS[R.qi++ % R.QS.length]);
    var k = 0; narr('pit', 2);
    (function next() {
      if (k >= list.length) { $('#q').style.display = 'none'; return then(); }
      var q = list[k++]; showQ(q, '🔧 Pit stop · ' + k + ' / ' + list.length, function (ok) { if (ok) sfx('gem'); next(); });
    })();
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------------- results ---------------- */
  function finishRace() {
    setTimeout(function () {
      R.racers.forEach(function (r) { if (!r.done) { r.done = true; r.finish = R.t + Math.max(0, R.laps * TRACK.len - r.dist) / Math.max(15, r.v || 30); } });
      var order = R.racers.slice().sort(function (a, b) { return a.finish - b.finish; }), pos = order.indexOf(R.me) + 1;
      if (R.me.done) narr(pos === 1 ? 'win' : 'end', 2, { p: ORD[pos] });
      paused = true; engineOn(false); document.body.classList.remove('racing'); sfx(pos <= 3 ? 'win' : 'no'); $('#hud').hidden = true;
      if (MODE === 'online' && ONLINE && R.me.lap >= R.laps) { R.rec.push(Math.round(R.me.dist), Math.round(R.me.x * 10)); R.sent = fetch('/api/kart/run', { method: 'POST', credentials: 'same-origin', headers: tgH({ 'Content-Type': 'application/json' }), body: JSON.stringify({ level: LV.id, driver: ME.id, time: Math.round(R.me.finish * 10) / 10, rec: R.rec }) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
      if (MODE === 'live' && window.KLIVE) KLIVE.finished(Math.round(R.me.finish * 10) / 10);
      if (MODE !== 'quiz' && !R.pitted) { R.pitted = true; R.order = order; return setTimeout(function () { pitStop(order, pos, function () { showResults(order, pos); }); }, 2600); }
      showResults(order, pos);
    }, 1200);
  }
  function showResults(order, pos) {
    {
      var stars = (pos <= 1 ? 1 : 0) + (pos <= 3 ? 1 : 0) + (R.asked && R.right / R.asked >= .7 ? 1 : 0);
      var key = 'best:' + LV.id; if (!SAVE[key] || stars > SAVE[key]) { SAVE[key] = stars; store.set('ifkart', SAVE); }
      $('#resc').innerHTML = '<h1 style="text-align:center">' + (pos === 1 ? '🏆 You won!' : pos <= 3 ? ['', '🥇', '🥈', '🥉'][pos] + ' ' + pos + ord(pos) + ' place!' : 'Finished ' + pos + ord(pos)) + '</h1><p class="sub" style="text-align:center;font-size:26px">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + ' · 💎 ' + R.gems + ' · ' + R.right + ' / ' + R.asked + ' answers right · ' + fmt(R.me.finish) + '</p>' +
        '<table>' + order.map(function (r, i) { return '<tr class="' + (r.me ? 'me' : '') + '"><td>' + (i + 1) + '</td><td>' + (r.ghost ? '🌍 ' : '') + esc(nm(r)) + (r.me ? ' (you)' : '') + '</td><td style="text-align:right">' + fmt(Math.max(r.finish, 0)) + '</td></tr>'; }).join('') + '</table>' +
        '<div id="board"></div><div class="row"><button class="go" id="again">↻ Race again</button>' + (LEVELS.indexOf(LV) < LEVELS.length - 1 ? '<button class="go" id="next">Next level: ' + LEVELS[LEVELS.indexOf(LV) + 1].name + ' →</button>' : '') + '<button class="go ghost" id="tomenu">Menu</button></div>';
      $('#res').style.display = 'flex'; $('#hud').hidden = true;
      $('#again').onclick = function () { startRace(); };
      if (MODE === 'live' && window.KLIVE) KLIVE.onResults();
      if (R.sent) { $('#board').innerHTML = '<p class="sub" style="text-align:center">Saving your run…</p>'; R.sent.then(function (d) { var el = $('#board'); if (!el) return; if (!d) { el.innerHTML = '<p class="sub" style="text-align:center">Your run could not be saved this time.</p>'; return; } ONLINE.board = d.board; el.innerHTML = '<p class="sub" style="text-align:center;margin:10px 0 2px">' + (d.best ? '🌍 Saved. Other students will now race against this run.' : '🌍 Your faster run from this week stays on the board.') + '</p>' + boardHtml(d.board); }); }
      if ($('#next')) $('#next').onclick = function () { LV = LEVELS[LEVELS.indexOf(LV) + 1]; SAVE.level = LV.id; store.set('ifkart', SAVE); MB = null; if (MODE === 'online') loadOnline().then(startRace, showMenu); else startRace(); };
      $('#tomenu').onclick = showMenu;
    }
  }
  function boardHtml(b) { return b && b.length ? '<div class="lbl" style="text-align:center">This week\'s fastest · ' + esc(LV.name) + '</div><table>' + b.map(function (r, i) { return '<tr class="' + (r.you ? 'me' : '') + '"><td>' + (i + 1) + '</td><td>' + esc(r.name) + (r.you ? ' (you)' : '') + '</td><td style="text-align:right">' + fmt(r.time) + '</td></tr>'; }).join('') + '</table>' : ''; }
  function ord(n) { return n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'; }

  /* ---------------- menu ---------------- */
  function showMenu() {
    paused = true; engineOn(false); document.body.classList.remove('racing'); $('#hud').hidden = true; $('#keys').hidden = true; $('#res').style.display = 'none'; $('#q').style.display = 'none';
    $('#menu').style.display = 'flex';
    $('#lvls').innerHTML = LEVELS.map(function (l) { var b = SAVE['best:' + l.id]; return '<button class="lv' + (l === LV ? ' on' : '') + '" data-l="' + l.id + '" style="background:' + l.col + '">' + l.name + '<small>' + l.sub + (b ? ' · ' + '⭐'.repeat(b) : '') + '</small></button>'; }).join('');
    $('#chars').innerHTML = DRIVERS.map(function (d) { return '<button class="ch' + (d === ME ? ' on' : '') + '" data-d="' + d.id + '">' + { cat: '🐱', bunny: '🐰', bear: '🐻', fox: '🦊', panda: '🐼', frog: '🐸' }[d.id] + ' ' + d.name + '</button>'; }).join('');
    $('#modes').innerHTML = [['free', '🏎️ Race first', 'Just drive. English comes after the race.'], ['quiz', '🎁 Quiz race', 'Answer at the gift boxes for a turbo.'], ['online', '🌍 Online race', 'Race against other students\' runs.'], ['live', '👥 Live race', 'Race friends right now with a PIN.']].map(function (m) { return '<button class="ch md' + (MODE === m[0] ? ' on' : '') + '" data-m="' + m[0] + '">' + m[1] + '<small>' + m[2] + '</small></button>'; }).join('') + '<button class="ch md' + (NARR_ON ? ' on' : '') + '" id="narr">' + (NARR_ON ? '🎙 Narrator on' : '🔇 Narrator off') + '<small>The voice that talks about your race.</small></button>';
    [].forEach.call(document.querySelectorAll('[data-m]'), function (b) { b.onclick = function () { if (MODE === 'live' && b.dataset.m !== 'live' && window.KLIVE) KLIVE.leave(); MODE = b.dataset.m; SAVE.mode = MODE; store.set('ifkart', SAVE); $('#msg').textContent = ''; showMenu(); }; });
    [].forEach.call(document.querySelectorAll('[data-l],[data-d],[data-m],#narr'), function (b) { b.setAttribute('aria-pressed', String(b.classList.contains('on'))); });
    $('#go').style.display = MODE === 'live' ? 'none' : ''; $('#livebox').style.display = MODE === 'live' ? '' : 'none'; if (MODE === 'live' && window.KLIVE) KLIVE.menu();
    $('#narr').onclick = function () { NARR_ON = !NARR_ON; SAVE.narr = NARR_ON ? 1 : 0; store.set('ifkart', SAVE); showMenu(); };
    $('#how').innerHTML = 'Phone: ◀ ▶ to steer, the kart drives by itself, Brake and Drift on the right. Computer: arrow keys, Space to drift.<br>' + (MODE === 'live' ? 'One person hosts and gets a PIN. Everybody else types the PIN and you all race at the same moment, each on your own phone. After 3 laps: a pit stop with 5 questions for 💎.' : MODE === 'online' ? 'You race against real runs by other students at this level (🌍). Your own run is saved for them to race against. After 3 laps: a pit stop with 5 questions for 💎.' : MODE === 'free' ? 'Drive through the 🎁 gift boxes for a turbo. Hold Drift in a turn for a boost. After 3 laps: a pit stop with 5 questions for 💎.' : 'Right answer = turbo and a 💎. Wrong answer = your kart spins. 3 laps — try to finish first!');
    [].forEach.call(document.querySelectorAll('[data-l]'), function (b) { b.onclick = function () { LV = LEVELS.filter(function (l) { return l.id === b.dataset.l; })[0]; SAVE.level = LV.id; store.set('ifkart', SAVE); MB = null; showMenu(); }; });
    [].forEach.call(document.querySelectorAll('[data-d]'), function (b) { b.onclick = function () { ME = DRIVERS.filter(function (d) { return d.id === b.dataset.d; })[0]; SAVE.driver = ME.id; store.set('ifkart', SAVE); showMenu(); }; });
  }
  function loadOnline() {
    if (MODE !== 'online') { ONLINE = null; return Promise.resolve(true); }
    return fetch('/api/kart/race?level=' + LV.id, { credentials: 'same-origin', headers: tgH() }).then(function (r) {
      if (r.status === 401) throw 'Online races need an account. Sign in to the IF App first, then come back.';
      if (r.status === 403) throw 'Online races are for IF Academy students and subscribers.';
      if (!r.ok) throw 'The online race could not start. Check your internet and try again.';
      return r.json();
    }).then(function (d) { ONLINE = d; return true; });
  }
  $('#go').onclick = function () {
    $('#go').textContent = 'Loading…'; $('#msg').textContent = '';
    Promise.all([loadBanks(), loadOnline()]).then(function () {
      $('#go').textContent = '▶ Race!'; MB = null; startRace();
      if (MODE === 'online' && ONLINE && !ONLINE.ghosts.length) toast('You are the first online racer here!');
    }, function (e) { $('#go').textContent = '▶ Race!'; $('#msg').textContent = typeof e === 'string' ? e : 'The race could not start. Check your internet and try again.'; });
  };
  $('#pause').onclick = function () { if (MODE === 'live' && window.KLIVE) KLIVE.leave(); showMenu(); };

  /* ---------------- input ---------------- */
  addEventListener('keydown', function (e) { if (paused || !document.body.classList.contains('racing') || (e.target.closest && e.target.closest('button,input,select,a,textarea'))) return; keys[e.key] = true; if (e.key === ' ' || e.key.indexOf('Arrow') === 0) e.preventDefault(); });
  addEventListener('keyup', function (e) { keys[e.key] = false; });
  function hold(id, k) { var b = $('#' + id); var on = function (e) { e.preventDefault(); touch[k] = 1; b.classList.add('on'); }, off = function (e) { e.preventDefault(); touch[k] = 0; b.classList.remove('on'); }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); }
  hold('left', 'l'); hold('right', 'r'); hold('brake', 'brake'); hold('drift', 'drift');

  /* ---------------- loop ---------------- */
  var clock = new THREE.Clock();
  // a slowly turning view of the track behind the menu
  buildTrack(LV);
  var spinT = 0;
  function loop() {
    requestAnimationFrame(loop);
    var dt = Math.min(.05, clock.getDelta());
    if (!paused) step(dt);
    else if (!R || $('#menu').style.display !== 'none') { spinT += dt * .05; camera.position.set(Math.cos(spinT) * 260, 120, Math.sin(spinT) * 220); camera.lookAt(0, 0, 0); LOOK.want = 0; LOOK.tick(dt, WORLD.position); }
    renderer.render(scene, camera);
  }
  loop(); showMenu();
  window.IFKART = { start: function (lv) { if (lv) LV = LEVELS.filter(function (l) { return l.id === lv; })[0] || LV; return loadBanks().then(startRace); }, state: function () { return R; }, ask: function () { ask(); }, mode: function (m) { if (m) MODE = m; return MODE; }, online: function (d) { if (d) ONLINE = d; return ONLINE; },
    /* for live.js */
    pin0: PIN0, levels: LEVELS, level: function () { return LV; }, driver: function () { return ME; }, menu: showMenu, fmt: fmt, esc: esc, toast: toast,
    save: function (k, v) { if (arguments.length > 1) { SAVE[k] = v; store.set('ifkart', SAVE); } return SAVE[k]; },
    live: function (cfg) { LV = LEVELS.filter(function (l) { return l.id === cfg.level; })[0] || LV; MODE = 'live'; LIVEK = cfg; MB = null; return loadBanks().then(startRace); },
    net: function (pid, d, x) { if (!R) return; for (var i = 0; i < R.racers.length; i++) { var N = R.racers[i].net; if (N && N.pid === pid) { var now = performance.now(); if (N.d != null && now > N.at) N.v = Math.max(0, Math.min(70, (d - N.d) / ((now - N.at) / 1000))); N.d = d; N.x = x; N.at = now; } } } };
})();
