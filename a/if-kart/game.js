/* IF Kart — a 3D kart race for English learners (Three.js). Original art, built from simple shapes.
   Levels: Starters, Movers, Flyers, A2 Key, B1 PET. Questions come from the IF Live banks (pictures, words, definitions)
   and the IF Kids Quest lands (sentences).
   Two ways to play: "Race first" (default): pure driving with a spoken narrator, gift boxes give a turbo, and the English
   questions come after the finish line as a pit stop. "Quiz race": a gift box stops the race for a question → turbo or spin.
   "Online race" (subscribers): Race first against recordings of other players' runs, saved by /api/kart.
   "Live race": everybody with the PIN drives at the same moment (live.js, through the IF Live rooms). */
(function () {
  'use strict';
  if (window.KARTSTART && KARTSTART.stop) return;   // the start screen has already said why (no 3D here, or a lost file)
  var $ = function (s) { return document.querySelector(s); };
  var store = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var SAVE = store.get('ifkart') || {}, IFG = window.IFG, KW = window.KARTWORLD, QL = IFG.quality(), MOVES = new URLSearchParams(location.search);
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
  var WORLDID = KW.list.some(function (w) { return w.id === (MOVES.get('world') || SAVE.world); }) ? MOVES.get('world') || SAVE.world : 'harbour';   // where it looks like; never changes the road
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
  /* Starters, Movers and Flyers: big picture cards (a/_shared/ifg/pics.js), new words first, a second try instead of a wrong answer */
  var YOUNG = function (lv) { return window.IFPic && LEVELS.indexOf(lv) < 3; }, HEARD = {};
  function listen(lv) { return !YOUNG(lv) || HEARD[lv.id] ? Promise.resolve() : Promise.race([IFPic.heard(BANKS || [], lv.kq, 24).then(function (f) { HEARD[lv.id] = f; }), new Promise(function (ok) { setTimeout(ok, 2500); })]).catch(function () {}); }
  function questionsFor(lv) {
    if (YOUNG(lv)) { var L = IFPic.pick(BANKS || [], lv.kq, 14, { canSay: HEARD[lv.id] || function () { return false; } }); if (L.length) return L; }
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
  function say(t) { if (t && IFG.settings.get('voice') > 0) IFSay(t, { rate: 0.92, vol: IFG.settings.get('voice') / 100 }); }   // saved natural recordings only (a/_shared/speech.js)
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
  function caption(t) { var c = $('#cap'); if (!c) return; if (!IFG.settings.get('captions')) return; c.textContent = t; c.classList.add('on'); clearTimeout(NARR.capT); NARR.capT = setTimeout(function () { c.classList.remove('on'); }, 3200); }
  function narr(kind, pri, v) {
    if (MODE === 'quiz') return;
    var now = Date.now(); if (pri < 2 && now - NARR.last < 3800) return;
    var set = LINES[kind][EASY() ? 0 : 1], t = set[Math.floor(Math.random() * set.length)];
    t = t.replace('{p}', (v && v.p) || '').replace('{n}', (v && v.n) || '').replace('{l}', (v && v.l) || '');
    NARR.last = now; caption(t); if (NARR_ON) say(t);
  }
  /* sounds are made by the shared kit (a/_shared/ifg/kit.js), with the player's own volumes */
  var engine = null, CUE = { ok: 'ok', no: 'no', beep: 'count', go: 'go', gem: 'gem', box: 'boost', win: 'win' };
  function sfx(kind) { IFG.sound.cue(CUE[kind] || 'tick'); }
  function engineOn(on) { if (on && !engine) engine = IFG.sound.engine(); if (!on && engine) { engine.stop(); engine = null; } }

  /* ---------------- three.js scene ---------------- */
  /* FL: the same race drawn in 2D (flat.js), for devices without 3D or players who prefer it */
  var canvas = $('#c'), FL = IFG.flat() ? KARTFLAT(canvas) : null, renderer = FL ? FL.renderer : new THREE.WebGLRenderer({ canvas: canvas, antialias: QL !== 'low', powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(QL === 'low' ? 1 : QL === 'mid' ? 1.5 : 1.75, window.devicePixelRatio || 1)); if (!FL) IFG.guard(canvas);
  var LOOK = FL ? FL.look : new IFLook.Look(renderer); if (QL === 'low') LOOK.noShadow = true;   // shared drawing layer: sky, light, materials (a/_shared/look3d.js)
  if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, 0.1, 900);
  function resize() { var w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 78 : 62; frameShift(); camera.updateProjectionMatrix(); }
  /* in the garage the kart stands beside the panel, not behind it */
  function frameShift() { var g = document.body.classList.contains('garage'), w = innerWidth, h = innerHeight, m = $('.ga-panel'); if (!g || !m) { if (camera.view) camera.clearViewOffset(); return; } var r = m.getBoundingClientRect(); if (w > h) camera.setViewOffset(w, h, (w - r.left) / 2, 0, w, h); else camera.setViewOffset(w, h, 0, (h - r.top) / 2 - 20, w, h); }
  addEventListener('resize', resize); resize(); LOOK.onresize = resize;
  var M = {};
  function mat(c, o) { var k = c + JSON.stringify(o || {}); return M[k] || (M[k] = IFLook.mat(Object.assign({ color: c }, o || {}))); }
  function canvasTex(w, h, draw, rep) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); var t = new THREE.CanvasTexture(cv); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; }
  function mesh(g, m, cast) { var x = new THREE.Mesh(g, m); if (cast) x.castShadow = true; x.receiveShadow = !cast; return x; }

  /* ---------------- track ---------------- */
  var TRACK = null, WORLD = new THREE.Group(); scene.add(WORLD);
  var ROAD_W = 16, SAMPLES = 900, TH = null, ROADM = null;
  function buildTrack(lv) {
    while (WORLD.children.length) WORLD.remove(WORLD.children[0]); while (scene.children.length) scene.remove(scene.children[0]); scene.add(WORLD); BALLOONS.length = 0; LAMPS.length = 0;
    var th = TH = KW.theme(WORLDID, lv.th), seed = LEVELS.indexOf(lv) + 1;
    LOOK.sky(scene, { top: th.top, horizon: th.hor, ground: th.earth, clouds: th.clouds, fog: [150, 620], range: 62, az: .7 + seed, mood: th.mood }); LOOK.want = KW.start(WORLDID); LOOK.time(LOOK.want);
    // closed loop with curves (a different shape for every level)
    var pts = [], n = 14, R = 150, radius = function (a) { return R * (1 + .26 * Math.sin(2 * a + seed) + .16 * Math.cos(3 * a + seed * 1.7) + .08 * Math.sin(5 * a + seed)); };
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, r = radius(a);
      pts.push(new THREE.Vector3(Math.cos(a) * r * 1.25, 0, Math.sin(a) * r));
    }
    var curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal', .5), len = curve.getLength();
    var P = [], T = [], N = [];
    for (var k = 0; k < SAMPLES; k++) { var u = k / SAMPLES, p = curve.getPointAt(u), t = curve.getTangentAt(u).setY(0).normalize(); P.push(p); T.push(t); N.push(new THREE.Vector3(-t.z, 0, t.x)); }
    TRACK = { curve: curve, len: len, P: P, T: T, N: N };
    if (FL) { FL.track({ TRACK: TRACK, SAMPLES: SAMPLES, ROAD_W: ROAD_W, lv: lv, seed: seed, th: th, deco: th.deco, world: WORLDID, stands: KW.STANDS, at0: place(new THREE.Object3D(), 0, 0, 0), mulberry: mulberry, nearTrack: nearTrack }); buildBoxes(); return; }
    // ground
    var gt = canvasTex(512, 512, function (x, w, h) {
      x.fillStyle = th.grass; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 90; i++) { var r = 20 + Math.random() * 70, a = Math.random() * w, b = Math.random() * h; [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]].forEach(function (o) { var g = x.createRadialGradient(a + o[0], b + o[1], 0, a + o[0], b + o[1], r); g.addColorStop(0, i % 3 ? th.grass2 : th.deco === 'snow' ? 'rgba(150,185,230,.35)' : 'rgba(40,60,20,.16)'); g.addColorStop(1, i % 3 ? th.grass2 + '00' : th.deco === 'snow' ? 'rgba(150,185,230,0)' : 'rgba(40,60,20,0)'); x.globalAlpha = .4; x.fillStyle = g; x.fillRect(0, 0, w, h); }); }
      x.globalAlpha = 1; for (i = 0; i < 9000; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.09)' : th.deco === 'snow' ? 'rgba(120,160,215,.08)' : 'rgba(20,40,10,.1)'; x.fillRect(Math.random() * w, Math.random() * h, 1.6, 3.4); }
    }, true);
    if (th.deco === 'harbour') gt = canvasTex(256, 256, function (x, w, h) { x.fillStyle = th.grass; x.fillRect(0, 0, w, h); for (var j = 0; j < 16; j++) for (var i = 0; i < 8; i++) { var v = Math.random(); x.fillStyle = v < .4 ? th.grass2 : v < .7 ? 'rgba(255,220,190,.07)' : 'rgba(10,10,30,.14)'; x.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14); } }, true);   // cobbles
    gt.repeat.set(th.deco === 'harbour' ? 210 : 46, th.deco === 'harbour' ? 210 : 46);
    var ground = mesh(new THREE.PlaneGeometry(1600, 1600), IFLook.mat({ map: gt, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.05; ground.userData.live = true; WORLD.add(ground);
    WORLD.add(IFLook.hills(400, th.deco === 'beach' ? 38 : th.deco === 'snow' ? 105 : 70, th.hill[0], th.hill[1], seed * 2.3));
    // road and kerbs as ribbons
    var roadTex = canvasTex(512, 1024, function (x, w, h) {
      x.fillStyle = th.road; x.fillRect(0, 0, w, h);
      [.3, .7].forEach(function (c) { var g = x.createLinearGradient((c - .11) * w, 0, (c + .11) * w, 0); g.addColorStop(0, 'rgba(20,18,30,0)'); g.addColorStop(.5, 'rgba(20,18,30,.2)'); g.addColorStop(1, 'rgba(20,18,30,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });   // darker lines where the karts drive
      for (var i = 0; i < 16000; i++) { var v = Math.random(); x.fillStyle = v < .5 ? 'rgba(255,255,255,' + Math.random() * .13 + ')' : 'rgba(10,8,20,' + Math.random() * .17 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
      x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(w / 2 - 7, 0, 14, h * .45); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillRect(12, 0, 10, h); x.fillRect(w - 22, 0, 10, h);
    }, true); roadTex.anisotropy = 16;
    roadTex.repeat.set(1, 1);   // the ribbon already repeats the picture along the road
    WORLD.add(ribbon(-ROAD_W / 2, ROAD_W / 2, .02, ROADM = IFLook.mat({ map: roadTex, roughness: .82 }), Math.round(len / 22)));
    var kerbTex = canvasTex(32, 64, function (x, w, h) { x.fillStyle = th.kerb[0]; x.fillRect(0, 0, w, h / 2); x.fillStyle = th.kerb[1]; x.fillRect(0, h / 2, w, h / 2); }, true);
    kerbTex.repeat.set(1, 1); kerbTex.anisotropy = 8;
    var km = IFLook.mat({ map: kerbTex, roughness: .55 });
    WORLD.add(ribbon(-ROAD_W / 2 - 1.6, -ROAD_W / 2, .06, km, Math.round(len / 5))); WORLD.add(ribbon(ROAD_W / 2, ROAD_W / 2 + 1.6, .06, km, Math.round(len / 5)));
    // start line and arch
    var chk = canvasTex(128, 32, function (x, w, h) { for (var i = 0; i < 16; i++) for (var j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#222' : '#fff'; x.fillRect(i * 8, j * 8, 8, 8); } });
    var sl = mesh(new THREE.PlaneGeometry(ROAD_W, 3), IFLook.mat({ map: chk })); sl.rotation.x = -Math.PI / 2; place(sl, 0, 0, .05); WORLD.add(sl);
    var arch = new THREE.Group();
    [-1, 1].forEach(function (s) { var pl = mesh(new THREE.BoxGeometry(1.6, 11, 1.6), mat(0xffffff), true); pl.position.set(s * (ROAD_W / 2 + 2), 5.5, 0); arch.add(pl); var st = mesh(new THREE.BoxGeometry(1.7, 11, 1.7), mat(th.kerb[0] === '#ffffff' ? 0xff4fa3 : new THREE.Color(th.kerb[0]).getHex())); st.scale.set(1, .25, 1); st.position.set(s * (ROAD_W / 2 + 2), 8, 0); arch.add(st); });
    var ban = canvasTex(1024, 128, function (x, w, h) { x.fillStyle = '#141433'; x.fillRect(0, 0, w, h); for (var i = 0; i < 64; i++) { x.fillStyle = i % 2 ? '#fff' : '#222'; x.fillRect(i * 16, 0, 16, 10); x.fillStyle = i % 2 ? '#222' : '#fff'; x.fillRect(i * 16, h - 10, 16, 10); } x.font = '820 96px "IFG Display","Arial Narrow",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffb35c'; x.fillText('IF Kart   ' + lv.name, w / 2, h / 2 + 6); });
    var bm = mesh(new THREE.BoxGeometry(ROAD_W + 6, 3, .6), [mat(0xffffff), mat(0xffffff), mat(0xffffff), mat(0xffffff), IFLook.mat({ map: ban }), IFLook.mat({ map: ban })], true);
    bm.position.y = 10.5; arch.add(bm); place(arch, 0, 0, 0); WORLD.add(arch);
    SNOW = th.deco === 'snow' ? IFLook.snow(900) : null; if (SNOW) WORLD.add(SNOW.mesh); trackside(lv, seed, th); if (th.deco !== 'harbour') scenery(lv, seed, th);
    var kit = { WORLD: WORLD, TRACK: TRACK, SAMPLES: SAMPLES, ROAD_W: ROAD_W, LAMPS: LAMPS, lv: lv, seed: seed, deco: th.deco, q: QL, place: place, nearTrack: nearTrack, mesh: mesh, canvasTex: canvasTex, facade: facade, mulberry: mulberry, radius: radius };
    KW.build(WORLDID, kit); KW.crowd(kit); IFLook.merge(WORLD); buildBoxes();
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
  function trackside(lv, seed, th) {
    var rnd = mulberry(seed * 77), E = ROAD_W / 2 + 7.6, len = TRACK.len, hex = th.kerb[0];
    var ban = canvasTex(1024, 64, function (x, w, h) { ['#fff4e2', hex, '#fff4e2', '#1c1c42'].forEach(function (c, i) { x.fillStyle = c; x.fillRect(i * 256, 0, 256, h); x.fillStyle = i % 2 ? '#fff' : '#1c1c42'; x.font = '800 44px "IFG Display","Arial Narrow",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(['IF Kart', 'IF Academy', lv.name, 'Go! Go! Go!'][i], i * 256 + 128, h / 2 + 3); }); x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(0, h - 9, w, 9); }, true);
    [-1, 1].forEach(function (s) { WORLD.add(wall(s * E, 0, 1.15, IFLook.mat({ map: ban, roughness: .6 }), Math.round(len / 36))); WORLD.add(wall(s * E, 1.15, 1.32, IFLook.mat({ color: 0xe9edf2, roughness: .35, metalness: .6 }), 1)); });
    // lamp posts light up in the evening laps
    var post = IFLook.mat({ color: 0x3a4152, roughness: .5, metalness: .6 }), glow = IFLook.mat({ color: 0xfff3d0, emissive: 0xffcf7a, emissiveIntensity: 0 }); glow.emissiveIntensity0 = 1; LAMPS.push([glow, 5]);
    var posts = Math.floor(len / 52); for (var i = 0; i < posts; i++) { var L = new THREE.Group(), s = i % 2 ? 1 : -1, a = mesh(new THREE.CylinderGeometry(.13, .2, 8.4, 8), post, true); a.position.y = 4.2; L.add(a); var arm = mesh(new THREE.BoxGeometry(2.6, .16, .16), post, true); arm.position.set(-s * 1.2, 8.3, 0); L.add(arm); var hd = mesh(new THREE.BoxGeometry(1.1, .16, .5), glow); hd.position.set(-s * 2.2, 8.18, 0); L.add(hd); WORLD.add(place(L, (i + .5) / posts, s * (E + .8), 0)); }
    // tyre walls on the outside of the sharper bends
    var tyre = IFLook.mat({ color: 0x23242c, roughness: .9 }), tw = IFLook.mat({ color: 0xf6f3ee, roughness: .8 }), tr = IFLook.mat({ color: new THREE.Color(th.kerb[0]).getHex(), roughness: .8 }), tg = new THREE.TorusGeometry(.62, .3, 7, 14);
    for (var k = 0; k < SAMPLES; k += 9) { var t0 = TRACK.T[k], t1 = TRACK.T[(k + 20) % SAMPLES], cr = t0.x * t1.z - t0.z * t1.x; if (Math.abs(cr) < .3) continue; var side = cr > 0 ? -1 : 1, st = new THREE.Group(); for (var q = 0; q < 3; q++) { var ty = mesh(tg, q === 1 ? ((k / 9) % 2 ? tw : tr) : tyre, true); ty.rotation.x = Math.PI / 2; ty.position.y = .3 + q * .58; st.add(ty); } WORLD.add(place(st, k / SAMPLES, side * (E - 1), 0)); }
    // (the stands and the people are in worlds.js)
    var COL = [0xff8a3a, 0x3d8bfd, 0xffc83d, 0x22a866];
    // flags along the start straight
    [-1, 1].forEach(function (s) { for (var f = 0; f < 5; f++) { var g = new THREE.Group(), pl = mesh(new THREE.CylinderGeometry(.09, .09, 7, 6), post, true); pl.position.y = 3.5; g.add(pl); var fl = mesh(new THREE.BoxGeometry(.06, 1.3, 2.2), IFLook.mat({ color: COL[(f + (s > 0 ? 2 : 0)) % 4] }), true); fl.position.set(0, 6.2, 1.1); g.add(fl); WORLD.add(place(g, .035 + f * .012, s * (E + 1.2), 0)); } });
  }
  function facade(seed, base) {   // a wall with windows, and the same windows as lights for the evening
    var r = mulberry(seed), on = []; for (var i = 0; i < 24; i++) on.push(r() < .55);
    var draw = function (lit) { return function (x, w, h) { x.fillStyle = lit ? '#000' : base; x.fillRect(0, 0, w, h); for (var j = 0; j < 6; j++) for (var c = 0; c < 4; c++) { var X = c * w / 4 + 12, Y = j * h / 6 + 14, W = w / 4 - 24, H = h / 6 - 26; if (lit) { if (on[j * 4 + c]) { x.fillStyle = '#ffd08a'; x.fillRect(X, Y, W, H); } continue; } x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(X - 4, Y - 4, W + 8, H + 8); var g = x.createLinearGradient(X, Y, X + W, Y + H); g.addColorStop(0, '#6f9cc4'); g.addColorStop(.5, '#34506e'); g.addColorStop(1, '#22384f'); x.fillStyle = g; x.fillRect(X, Y, W, H); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(X - 6, Y + H + 4, W + 12, 5); } }; };
    var t = canvasTex(256, 384, draw(false), true), e = canvasTex(256, 384, draw(true), true), m = IFLook.mat({ map: t, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 0, roughness: .6 }); LAMPS.push([m, 1.5]); return m;
  }
  function scenery(lv, seed, th) {
    var rnd = mulberry(seed * 991), E = ROAD_W / 2 + 12.5, trunk = mat(0x7a5232), crown = [mat(th.tree[0]), mat(th.tree[1])], dark = mat(new THREE.Color(th.tree[0]).multiplyScalar(.72).getHex()), white = mat(0xffffff), LG = [0, 1, 2].map(function (i) { return IFLook.lump(2.3, i * 2.1 + 1, 2); }), fac = th.deco === 'city' ? ['#f0c39a', '#c9dcea', '#e8b0a0', '#e9e2d2', '#b9c6b4'].map(function (c, i) { return facade(i + 3, c); }) : null, leaf = null;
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
    for (var j = 0; j < (th.deco === 'valley' ? 0 : 6); j++) { var x2 = (rnd() - .5) * 600, z2 = (rnd() - .5) * 500; if (nearTrack(x2, z2, 30)) continue; var tw = new THREE.Group(), stone = mat(th.deco === 'candy' ? 0xffd3e8 : 0xefe7d8), body = mesh(new THREE.CylinderGeometry(4.6, 5.8, 26, 18), stone, true); body.position.y = 13; tw.add(body); [1, 25].forEach(function (y) { var ring = mesh(new THREE.CylinderGeometry(y < 5 ? 6.4 : 5.5, y < 5 ? 6.6 : 5, 1.4, 18), stone, true); ring.position.y = y; tw.add(ring); }); for (var m2 = 0; m2 < 9; m2++) { var cr = mesh(new THREE.BoxGeometry(1.3, 1.4, .8), stone, true); cr.position.set(Math.cos(m2 * .698) * 5.1, 26.4, Math.sin(m2 * .698) * 5.1); cr.rotation.y = -m2 * .698 + Math.PI / 2; tw.add(cr); } var rf = mesh(new THREE.ConeGeometry(5, 9, 18), mat(new THREE.Color(lv.col).getHex()), true); rf.position.y = 31; tw.add(rf); for (var w2 = 0; w2 < 3; w2++) { var wn = mesh(new THREE.BoxGeometry(1.5, 2.6, .4), mat(0x3a2f5c)); wn.position.set(0, 7 + w2 * 6, 5.45 - w2 * .28); tw.add(wn); } tw.position.set(x2, 0, z2); WORLD.add(tw); }
    // hot-air balloons
    for (var b2 = 0; b2 < 8; b2++) { var bl = new THREE.Group(), bc = [0xff4fa3, 0xffc83d, 0x3d8bfd, 0x22c55e][b2 % 4], bt = canvasTex(256, 64, function (x3, w, h) { for (var i3 = 0; i3 < 12; i3++) { x3.fillStyle = i3 % 2 ? '#fff8ee' : '#' + new THREE.Color(bc).getHexString(); x3.fillRect(i3 * w / 12, 0, w / 12 + 1, h); } }), prof = [[0, 5], [1.8, 4.6], [3.4, 3.4], [4.3, 1.2], [4.2, -.8], [3, -3], [1.3, -5], [1, -5.4]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }).reverse(); bl.add(mesh(new THREE.LatheGeometry(prof, 24), IFLook.mat({ map: bt, side: THREE.DoubleSide, roughness: .6 }))); var bk = mesh(IFLook.rbox(1.7, 1.3, 1.7, .2), mat(0x8a5a2b)); bk.position.y = -8; bl.add(bk); [[-.7, -.7], [.7, -.7], [.7, .7], [-.7, .7]].forEach(function (p) { var rp = mesh(new THREE.CylinderGeometry(.04, .04, 2.2, 4), trunk); rp.position.set(p[0], -6.4, p[1]); bl.add(rp); }); bl.position.set((rnd() - .5) * 700, 40 + rnd() * 40, (rnd() - .5) * 600); bl.userData.bob = rnd() * 6; bl.userData.live = true; BALLOONS.push(bl); WORLD.add(bl); }
    // grass blades and flowers beside the kerbs
    if (th.blade) { var T1 = [], F1 = []; for (i = 0; i < 2600; i++) { var u = rnd(), sd = rnd() < .5 ? -1 : 1, off = ROAD_W / 2 + 2.4 + rnd() * (i % 4 ? 5 : 22), id = Math.floor(u * SAMPLES), pp = TRACK.P[id], nn = TRACK.N[id]; (i % 9 ? T1 : F1).push([pp.x + nn.x * off * sd, -.05, pp.z + nn.z * off * sd]); } WORLD.add(IFLook.tufts(T1, th.blade, 1.05)); if (th.deco !== 'beach') WORLD.add(IFLook.tufts(F1, th.deco === 'candy' ? [0xff9fd0, 0xffffff, 0xffe07a] : [0xffffff, 0xffd84a, 0xf39ac0], .85, true)); }
  }
  var BALLOONS = [];
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------------- gift boxes (questions) ---------------- */
  var BOXES = [], BOX_AT = [.12, .3, .47, .64, .8, .93];
  var boxTex = canvasTex(128, 128, function (x, w, h) { x.fillStyle = '#ff9a3d'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff4dd'; x.fillRect(w / 2 - 13, 0, 26, h); x.fillRect(0, h / 2 - 13, w, 26); x.strokeStyle = 'rgba(80,30,0,.35)'; x.lineWidth = 5; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#e2553d'; x.beginPath(); x.moveTo(70, 34); x.lineTo(42, 70); x.lineTo(61, 70); x.lineTo(56, 96); x.lineTo(86, 58); x.lineTo(67, 58); x.closePath(); x.fill(); });
  function buildBoxes() {
    BOXES = [];
    BOX_AT.forEach(function (u) {
      var row = { u: u, items: [] };
      [-5, 0, 5].forEach(function (x) { var b = mesh(IFLook.rbox(2.6, 2.6, 2.6, .3), IFLook.mat({ map: boxTex, emissive: 0xff8a3a, emissiveIntensity: .22, roughness: .5 }), true); place(b, u, x, 2); b.userData.x = x; WORLD.add(b); row.items.push(b); });
      BOXES.push(row);
    });
  }

  /* ---------------- karts ---------------- */
  function makeKart(d, name, look) {
    if (FL) return FL.kart(d, name, look);
    look = look || {}; var paintC = look.paint && look.paint[3]; if (paintC) d = Object.assign({}, d, { kart: paintC });
    var k = new THREE.Group(), body = new THREE.Group(), RB = IFLook.rbox, pt = IFLook.paint(d.kart), ink = mat(0x20222e), chrome = IFLook.mat({ color: 0xd9dee6, metalness: .9, roughness: .22 }), rimM = look.rim ? IFLook.mat({ color: look.rim[3], metalness: .55, roughness: .3 }) : chrome, cream = IFLook.paint(0xffffff); k.add(body);
    var add = function (g, m, x, y, z, rx, ry, rz) { var o = mesh(g, m, true); o.receiveShadow = true; o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); body.add(o); return o; };
    add(RB(2.3, .5, 4.7, .22), ink, 0, .62, .1); add(RB(2.5, .62, 2.3, .28), pt, 0, .98, -1.35);                     // floor, engine cover
    add(RB(1.9, .58, 2.2, .28), pt, 0, .98, 2.25, .16); add(RB(.42, .2, 2.1, .1), cream, 0, 1.3, 2.2, .16);              // nose with a stripe
    [-1, 1].forEach(function (s) { add(RB(.72, .62, 2.1, .26), pt, s * 1.42, .92, .1); add(RB(.74, .16, 1.5, .07), cream, s * 1.42, 1.02, .1); add(new THREE.CylinderGeometry(.17, .2, 1.1, 12), chrome, s * .62, 1.05, -2.75, Math.PI / 2); add(new THREE.CylinderGeometry(.13, .13, .06, 12), ink, s * .62, 1.05, -3.31, Math.PI / 2); add(RB(.14, .95, .3, .06), ink, s * 1.05, 1.95, -2.35); add(RB(.12, .62, 1.15, .05), pt, s * 1.78, 2.42, -2.45); });
    add(new THREE.CapsuleGeometry(.16, 2.5, 4, 10), chrome, 0, .7, 3.42, 0, 0, Math.PI / 2); add(RB(3.5, .16, 1.05, .07), pt, 0, 2.46, -2.45, -.14); add(RB(1.7, 1.5, .42, .2), ink, 0, 1.85, -1.05, -.14);
    add(new THREE.TorusGeometry(.42, .08, 8, 20), ink, 0, 1.95, .75, -.9);
    // wheels: tyre, rim and spokes, so you can see them turn
    var wheels = [], tg = {}; [[-1.62, 1.75], [1.62, 1.75], [-1.7, -1.6], [1.7, -1.6]].forEach(function (p, i) {
      var r = i < 2 ? .7 : .85, w = new THREE.Group(), W = i < 2 ? .62 : .8; var T = new THREE.CylinderGeometry(r, r, W * .72, 22), E1 = new THREE.TorusGeometry(r - .14, .15, 8, 22); w.add(mesh(T, ink, true).rotateZ(Math.PI / 2)); [-1, 1].forEach(function (s) { var e = mesh(E1, ink, true); e.rotation.y = Math.PI / 2; e.position.x = s * W * .34; w.add(e); var rim = mesh(new THREE.CylinderGeometry(r * .58, r * .58, .05, 18), rimM); rim.rotation.z = Math.PI / 2; rim.position.x = s * W * .4; w.add(rim); for (var q = 0; q < 5; q++) { var sp = mesh(new THREE.BoxGeometry(.05, r * .5, .12), pt); sp.position.set(s * W * .43, Math.cos(q * 1.257) * r * .3, Math.sin(q * 1.257) * r * .3); sp.rotation.x = q * 1.257; w.add(sp); } });
      w.position.set(p[0], r, p[1]); body.add(w); wheels.push(w); });
    // number plate
    var plate = canvasTex(256, 64, function (x, w, h) { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1c1c42'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.font = '800 48px "IFG Display","Arial Narrow",Arial'; x.fillStyle = '#1c1c42'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, w / 2, h / 2 + 3); });
    var pm = mesh(new THREE.PlaneGeometry(2.1, .52), new THREE.MeshBasicMaterial({ map: plate, toneMapped: false })); pm.position.set(0, 1.62, -2.62); pm.rotation.y = Math.PI; body.add(pm);
    // driver: an animal friend (original, built from soft shapes)
    var dr = new THREE.Group(), hd = new THREE.Group(), HY = 3.05, fur = IFLook.mat({ color: d.fur, roughness: .92 }), dark = IFLook.mat({ color: 0x1c1216, roughness: .25 }), suit = IFLook.mat({ color: 0xffffff, roughness: .7 }), D = function (g, m, x, y, z) { var o = mesh(g, m, true); o.receiveShadow = true; if (y > 3.2) { o.position.set(x, y - HY, z); hd.add(o); } else { o.position.set(x, y, z); dr.add(o); } return o; };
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
    if (look.hat) KW.hat(look.hat[0], D);
    hd.position.y = HY; IFLook.merge(hd, 1e4); hd.userData.live = true; IFLook.merge(dr, 1e4); dr.add(hd); dr.userData.live = true;   // the driver leans and looks round while the kart moves
    dr.position.z = -.3; dr.rotation.y = Math.PI; body.add(dr);
    wheels.forEach(function (w) { IFLook.merge(w, 1e4); w.userData.live = true; }); IFLook.merge(body, 1e4);   // about a dozen draw calls for each kart
    k.rotation.order = 'YXZ'; k.userData = { body: body, wheels: wheels, live: true, dr: dr, hd: hd, ph: Math.random() * 6 };
    var boost = new THREE.Group(); [-.62, .62].forEach(function (x) { [[.3, 2.2, look.trail ? look.trail[3] : 0xff8a1e, .8], [.17, 1.5, look.trail ? look.trail[4] : 0xfff2b0, .95]].forEach(function (f) { var c = mesh(new THREE.ConeGeometry(f[0], f[1], 12), new THREE.MeshBasicMaterial({ color: f[2], transparent: true, opacity: f[3], blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); c.rotation.x = -Math.PI / 2; c.position.set(x, 0, -f[1] / 2); boost.add(c); }); }); boost.position.set(0, 1.05, -3.3); boost.visible = false; body.add(boost); k.userData.flame = boost;
    return k;
  }

  /* ---------------- race state ---------------- */
  var R = null, IN = IFG.input, paused = true, GAR = null, AFTER = 0;
  function myLook() { var o = {}; Object.keys(KW.LOOKS).forEach(function (k) { var l = KW.look(k, IFG.locker.on('kart.' + k, '')); o[k] = IFG.locker.stars() >= l[2] ? l : KW.LOOKS[k][0]; }); return o; }
  var solo = function () { return MODE === 'free' || MODE === 'quiz'; };
  var NAMES = ['Kitty', 'Bunny', 'Teddy', 'Foxy', 'Panda', 'Froggy'];
  function startRace() {
    document.body.classList.remove('garage'); frameShift(); GAR = null; AFTER = 0; MB = null; buildTrack(LV);
    var QS = questionsFor(LV);
    var racers = [], ghosts = MODE === 'online' && ONLINE ? ONLINE.ghosts.slice(0, 5) : [];
    var net = MODE === 'live' && LIVEK ? LIVEK.field : null, drv = function (id) { return DRIVERS.filter(function (d) { return d.id === id; })[0] || DRIVERS[0]; };
    var bots = net ? [] : shuffle(DRIVERS.filter(function (d) { return d.id !== ME.id; })).slice(0, 5 - ghosts.length);
    var field = [{ d: ME, name: net ? LIVEK.me : MODE === 'online' && ONLINE ? ONLINE.me : ME.name, slot: net ? LIVEK.slot : 5 }].concat((net || []).map(function (p) { return { d: drv(p.driver), name: p.name, slot: p.slot, net: { pid: p.pid, d: null, x: 0, v: 0, at: 0 } }; }), ghosts.map(function (g) { return { d: DRIVERS.filter(function (d) { return d.id === g.driver; })[0] || DRIVERS[0], name: g.name, ghost: g }; }), bots.map(function (d) { return { d: d, name: d.name }; }));
    field.forEach(function (f, i) {
      var d = f.d, k = makeKart(d, f.name, i === 0 ? myLook() : null); WORLD.add(k);
      // the player starts at the back so there is someone to overtake
      var slot = f.slot != null ? f.slot : i - 1, row = Math.floor(slot / 2), col = slot % 2;
      racers.push({ d: d, name: f.name, ghost: f.ghost || null, net: f.net || null, k: k, me: i === 0, dist: -(row * 7 + 4) / 1, x: col ? 3.5 : -3.5, d0: -(row * 7 + 4), x0: col ? 3.5 : -3.5, v: 0, steer: 0, base: i === 0 ? 0 : 33 + Math.random() * 5, lap: -1, done: false, finish: 0, spin: 0, turbo: 0, aim: (Math.random() - .5) * 8 });
    });
    R = { racers: racers, me: racers[0], QS: QS, qi: 0, laps: 3, t: 0, phase: 'count', count: 3.6, gems: 0, right: 0, asked: 0, boxes: 0, grassT: 0, grassAt: -99, lastPos: 0, rec: [], recT: 0, hit: {}, best: SAVE['best:' + LV.id] || 0 };
    $('#lights').style.display = ''; narr('ready', 2);
    document.body.classList.add('racing'); $('#hud').hidden = false; $('#keys').hidden = false; $('#menu').style.display = 'none'; $('#res').style.display = 'none'; IN.clear(); controls(); hudRows = ''; teach();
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
        var steerIn = IN.x(), hit = me.v;   // keys, arrows on the screen, thumb stick or controller
        r.steer += (steerIn - r.steer) * Math.min(1, dt * 8);
        var target = racing && !r.done ? MAXV * (r.turbo > 0 ? 1.45 : 1) * (IN.down('brake') ? .35 : 1) : 0;
        var off = Math.abs(r.x) > ROAD_W / 2 + .5; if (off) target *= .55;   // off the road: grass slows you down
        if (off && racing && !r.done) { R.grassT += dt; if (R.grassT > 1.2 && R.t - R.grassAt > 9) { R.grassAt = R.t; narr('grass', 1); } } else R.grassT = 0;
        if (r.spin > 0) target *= .3;
        r.v += (target - r.v) * Math.min(1, dt * (target > r.v ? 1.1 : 2.5));
        var drift = IN.down('drift') && Math.abs(steerIn) > .15 && r.v > 20;
        r.x += r.steer * dt * (drift ? 17 : 12) * Math.min(1, r.v / 18);
        if (drift) { r.driftT = (r.driftT || 0) + dt; } else if (r.driftT) { if (r.driftT > .8) { r.turbo = Math.max(r.turbo, .9); sfx('box'); IFG.haptic('hit'); toast('Drift boost!'); narr('drift', 1); } r.driftT = 0; }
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
      if (Math.floor(r.dist / TRACK.len) > Math.floor(prev / TRACK.len) && r.dist > 0) { r.lap++; if (r.lap >= R.laps && !r.done) { r.done = true; r.finish = R.t; if (r.me) finishRace(); } else if (r.me && r.lap > 0) { toast(r.lap === R.laps - 1 ? 'Final lap!' : 'Lap ' + (r.lap + 1) + ' of ' + R.laps); sfx('gem'); if (r.lap === R.laps - 1) narr('last', 2); else narr('lap', 2, { l: ['', 'one', 'two', 'three'][r.lap + 1] }); } }
      // computer drivers use the boxes too (a turbo now and then)
      if (!r.me && !r.ghost && !r.net && racing) BOX_AT.forEach(function (u) { if (crossed(prev, r.dist, u) && Math.random() < .6) r.turbo = 1.2; });
      // place the kart
      var u = uOf(r.dist), i0 = Math.floor(u * SAMPLES) % SAMPLES, f = u * SAMPLES - Math.floor(u * SAMPLES), i1 = (i0 + 1) % SAMPLES;
      var p = TRACK.P[i0].clone().lerp(TRACK.P[i1], f), t = TRACK.T[i0].clone().lerp(TRACK.T[i1], f).normalize(), n = new THREE.Vector3(-t.z, 0, t.x);
      r.k.position.set(p.x + n.x * r.x, 0, p.z + n.z * r.x);
      var yaw = Math.atan2(t.x, t.z) - (r.me ? r.steer * .35 : 0);
      r.k.rotation.y = yaw + (r.spin > 0 ? r.spin * 12 : 0);
      var U = r.k.userData, lean = r.me ? r.steer : Math.max(-1, Math.min(1, (r.x - (r.px == null ? r.x : r.px)) / Math.max(dt, .001) * .12)); r.px = r.x; U.lean = (U.lean || 0) + (lean - (U.lean || 0)) * Math.min(1, dt * 7);
      U.body.rotation.z = U.lean * .06; U.body.position.y = Math.sin(R.t * 23 + U.ph) * .02 * Math.min(1, r.v / 20); U.dr.rotation.z = -U.lean * .2; U.hd.rotation.z = -U.lean * .14;
      U.hd.rotation.y = -U.lean * .45 + Math.sin(R.t * .9 + U.ph) * .16; if (r.done) { U.hd.rotation.x = Math.sin(R.t * 9) * .1; U.dr.position.y = Math.abs(Math.sin(performance.now() * .006 + U.ph)) * .22; }
      r.k.userData.wheels.forEach(function (w) { w.rotation.x += r.v * dt * 1.2; });
      r.k.userData.flame.visible = r.turbo > 0; if (r.turbo > 0) r.k.userData.flame.scale.set(1, .8 + Math.random() * .6, 1);
    });
    // karts bump each other
    for (var a = 0; a < R.racers.length; a++) for (var b = a + 1; b < R.racers.length; b++) {
      var A = R.racers[a], B = R.racers[b], dd = (A.dist - B.dist), dx = A.x - B.x;
      if (A.ghost || B.ghost || A.net || B.net) continue;   // a recording or a player on another phone cannot be pushed
      if (Math.abs(dd) < 4 && Math.abs(dx) < 3) { var push = (3 - Math.abs(dx)) * .5 * (dx >= 0 ? 1 : -1); A.x += push; B.x -= push; if (dd > 0) { B.v *= .97; } else A.v *= .97; if ((A.me || B.me) && R.t - (R.bumpT || -9) > .7) { R.bumpT = R.t; IFG.sound.cue('bump'); IFG.haptic('hit'); } }
    }
    if (racing && !me.done && MODE === 'online') while (R.t >= R.recT) { R.rec.push(Math.round(me.dist), Math.round(me.x * 10)); R.recT += .5; }
    if (MODE === 'live' && window.KLIVE) KLIVE.tick(R);
    // gift boxes for the player → a question
    if (racing && !me.done) BOX_AT.forEach(function (u, i) {
      var key = me.lap + ':' + i;
      if (!R.hit[key] && crossed(me.dist - me.v * dt, me.dist, u)) { R.hit[key] = 1; var row = BOXES[i]; if (Math.abs(me.x) < ROAD_W / 2 + 1) { row.items.forEach(function (b) { b.visible = Math.abs(b.userData.x - me.x) > 2.6; }); setTimeout(function () { row.items.forEach(function (b) { b.visible = true; }); }, 2500); sfx('box'); if (MODE !== 'quiz') { R.boxes++; me.turbo = Math.max(me.turbo, 1.5); IFG.haptic('hit'); toast('Turbo!'); narr('box', 1); } else ask(); } }
    });
    BOXES.forEach(function (row) { row.items.forEach(function (b) { b.rotation.x += dt * 1.2; b.position.y = 2 + Math.sin(R.t * 3 + b.userData.x) * .3; }); });
    BALLOONS.forEach(function (bl) { bl.position.y += Math.sin(R.t + bl.userData.bob) * dt * 1.2; });
    // camera behind the player
    var cu = uOf(me.dist - 11), ci = Math.floor(cu * SAMPLES) % SAMPLES, cp = TRACK.P[ci], cn = TRACK.N[ci];
    if (racing && !me.done) KW.STANDS.concat([.0]).forEach(function (u) { if (crossed(me.dist - me.v * dt, me.dist, u + .985)) IFG.sound.cheer(.55); });   // the crowd hears you coming
    var want = new THREE.Vector3(cp.x + cn.x * me.x * .8, 6.2, cp.z + cn.z * me.x * .8);
    camera.position.lerp(want, Math.min(1, dt * 6)); var calm = IFG.calm();
    var lu = uOf(me.dist + 14), li = Math.floor(lu * SAMPLES) % SAMPLES, lp = TRACK.P[li], ln = TRACK.N[li];
    camera.lookAt(lp.x + ln.x * me.x * .6, 1.6, lp.z + ln.z * me.x * .6);
    camera.fov += ((innerWidth < innerHeight ? 78 : 62) + (me.turbo > 0 && !calm ? 10 : 0) - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix();
    var done = Math.min(1, Math.max(0, me.dist / TRACK.len) / (R.laps - .4)); LOOK.want = done; airTick(dt, done, { look: LOOK, scene: scene, camera: camera, me: me.k.position, u: uOf(me.dist), road: ROADM, calm: calm, cheer: me.done ? 1 : 0 }); LOOK.tick(dt, me.k.position); glowLamps(); dust(dt, me); if (SNOW) SNOW.tick(camera.position, Math.min(1, .25 + LOOK.k));   // the race starts in daylight and ends at dusk
    if (engine) engine.set(me.v / MAXV, me.turbo > 0 ? 1 : 0);
    hud();
  }
  function airTick(dt, k, o) { if (FL) FL.tick(dt, k, o); else KW.tick(dt, k, o); }
  if (FL) FL.state = function () { return { karts: R ? R.racers.map(function (r) { return r.k; }) : GAR ? [GAR.k] : [], boxes: BOXES }; };
  function glowLamps() { LAMPS.forEach(function (l) { l[0].emissiveIntensity = l[1] * Math.max(WORLDID === 'harbour' ? .85 : 0, LOOK.lamps - .2); }); }
  /* dust and tyre smoke behind the player: one small pool of points */
  var DUST = null;
  function dust(dt, me) {
    if (FL) return FL.dust(me, Math.abs(me.x) > ROAD_W / 2 + .5, me.driftT > 0);
    if (!DUST || DUST.scene !== WORLD.uuid + R.QS.length + LV.id) { var n = 90, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-50), 3)); var t = canvasTex(64, 64, function (x) { var q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); }); DUST = { scene: WORLD.uuid + R.QS.length + LV.id, i: 0, v: new Float32Array(n * 4), p: new THREE.Points(g, new THREE.PointsMaterial({ map: t, size: 2.2, transparent: true, opacity: .42, depthWrite: false, color: new THREE.Color(TH.grass).lerp(new THREE.Color(0xffffff), .55) })) }; DUST.p.frustumCulled = false; }
    if (DUST.p.parent !== WORLD) WORLD.add(DUST.p);
    var a = DUST.p.geometry.attributes.position, v = DUST.v, off = Math.abs(me.x) > ROAD_W / 2 + .5, drift = me.driftT > 0 || KW.wet > .35, i; DUST.p.material.opacity = KW.wet > .35 && !off ? .2 : .42; if (KW.wet > .35) DUST.p.material.color.setHex(0xdfe6ff);
    if ((off || drift) && me.v > 9) for (i = 0; i < 2; i++) { var j = DUST.i = (DUST.i + 1) % 90, q = me.k.position, y = me.k.rotation.y, s = i ? 1.5 : -1.5; a.setXYZ(j, q.x - Math.sin(y) * 1.8 + Math.cos(y) * s, .4, q.z - Math.cos(y) * 1.8 - Math.sin(y) * s); v[j * 4] = (Math.random() - .5) * 3; v[j * 4 + 1] = 1 + Math.random() * 2; v[j * 4 + 2] = (Math.random() - .5) * 3; v[j * 4 + 3] = .8; }
    for (i = 0; i < 90; i++) if (v[i * 4 + 3] > 0) { v[i * 4 + 3] -= dt; a.setXYZ(i, a.getX(i) + v[i * 4] * dt, a.getY(i) + v[i * 4 + 1] * dt, a.getZ(i) + v[i * 4 + 2] * dt); if (v[i * 4 + 3] <= 0) a.setY(i, -50); }
    a.needsUpdate = true;
  }
  function crossed(d0, d1, u) { var L = TRACK.len, a = d0 / L, b = d1 / L; return Math.floor(b - u) > Math.floor(a - u); }

  /* ---------------- HUD ---------------- */
  var mini = $('#mini').getContext('2d'), MB = null, hudRows = '', gapT = 0;
  function hud() {
    var order = R.racers.slice().sort(function (a, b) { return (b.done ? 1e9 - b.finish : b.dist) - (a.done ? 1e9 - a.finish : a.dist); });
    var pos = order.indexOf(R.me) + 1; R.pos = pos;
    if (R.phase === 'race' && !R.me.done && R.t > 4) { if (R.lastPos && pos < R.lastPos) narr('up', 1, { p: ORD[pos], n: nm(order[pos]) }); else if (R.lastPos && pos > R.lastPos) narr('down', 1, { p: ORD[pos], n: nm(order[pos - 2]) }); if (Date.now() - NARR.last > 0) R.lastPos = pos; } else R.lastPos = pos;
    if (R.shown !== pos) { var pe = $('#pos'); pe.innerHTML = '<b>' + pos + '</b><sup>' + ord(pos) + '</sup>'; pe.setAttribute('aria-label', 'Place ' + pos + ' of ' + R.racers.length); if (R.shown && pos < R.shown && !IFG.calm()) { pe.classList.remove('up'); void pe.offsetWidth; pe.classList.add('up'); } R.shown = pos; }
    $('#lapt').textContent = 'Lap ' + Math.min(R.laps, Math.max(1, R.me.lap + 1)) + ' of ' + R.laps; $('#time').textContent = fmt(R.t);
    /* who is where: everybody on a big screen, the driver in front of you and the one behind on a phone */
    var small = innerWidth < 760 || innerHeight < 520, from = small ? Math.max(0, Math.min(order.length - 3, pos - 2)) : 0, rows = order.slice(from, small ? from + 3 : 8), key = rows.map(function (r) { return nm(r); }).join('|') + from;
    if (key !== hudRows) { hudRows = key; $('#order').innerHTML = rows.map(function (r, i) { return '<li' + (r.me ? ' class="me"' : '') + '><b>' + (from + i + 1) + '</b><i style="--c:#' + ('00000' + r.d.kart.toString(16)).slice(-6) + '"></i><span>' + esc(nm(r)) + '</span><em></em></li>'; }).join(''); gapT = 0; }
    if (R.t - gapT > .5 || !gapT) { gapT = R.t || .01; [].forEach.call($('#order').children, function (li, i) { var r = rows[i], g = (r.dist - R.me.dist) / Math.max(18, R.me.v); li.lastChild.textContent = r.me ? 'you' : Math.abs(g) > 59 ? '' : (g > 0 ? '+' : '-') + Math.abs(g).toFixed(1); }); }
    var tb = Math.max(R.me.turbo / 2.6, Math.min(1, (R.me.driftT || 0) / .8) * .34); $('#turbo i').style.setProperty('--v', Math.min(1, tb).toFixed(2)); $('#turbo').classList.toggle('hot', R.me.turbo > 0); $('#speed').classList.toggle('on', R.me.turbo > 0 && !IFG.calm());
    // minimap
    if (!MB) { MB = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }; TRACK.P.forEach(function (p) { MB.x0 = Math.min(MB.x0, p.x); MB.x1 = Math.max(MB.x1, p.x); MB.z0 = Math.min(MB.z0, p.z); MB.z1 = Math.max(MB.z1, p.z); }); }
    var s = 260 / Math.max(MB.x1 - MB.x0, MB.z1 - MB.z0), ox = 150 - (MB.x0 + MB.x1) / 2 * s, oz = 150 - (MB.z0 + MB.z1) / 2 * s;
    mini.clearRect(0, 0, 300, 300); mini.lineWidth = 22; mini.strokeStyle = 'rgba(10,18,34,.6)'; mini.lineJoin = 'round'; path(); mini.stroke(); mini.lineWidth = 12; mini.strokeStyle = 'rgba(255,248,234,.92)'; path(); mini.stroke();
    function path() { mini.beginPath(); TRACK.P.forEach(function (p, i) { if (i % 6) return; var X = ox + p.x * s, Z = oz + p.z * s; i ? mini.lineTo(X, Z) : mini.moveTo(X, Z); }); mini.closePath(); }
    R.racers.forEach(function (r) { mini.fillStyle = r.me ? '#ff9a3d' : '#' + ('00000' + r.d.kart.toString(16)).slice(-6); mini.beginPath(); mini.arc(ox + r.k.position.x * s, oz + r.k.position.z * s, r.me ? 11 : 7, 0, 7); mini.fill(); if (r.me) { mini.lineWidth = 3; mini.strokeStyle = '#fff'; mini.stroke(); } });
  }
  function fmt(t) { var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }
  var bigT = null; function big(t) { var b = $('#big'); b.textContent = t; b.classList.add('on'); clearTimeout(bigT); bigT = setTimeout(function () { b.classList.remove('on'); }, 700); }
  var toT = null; function toast(t) { var b = $('#toast'); b.textContent = t; b.classList.add('on'); clearTimeout(toT); toT = setTimeout(function () { b.classList.remove('on'); }, 1600); }

  /* ---------------- questions ---------------- */
  /* One question card. head: the small line on top; done(ok) runs after the answer has been shown.
     Right and wrong are shown with a sign and a word, not only with a colour. Keys 1 to 4 answer too. */
  function picture(q, sign) {   // our own drawing when we have one for this word, the sign from the question when not
    var w = String(q.o[q.a]).toLowerCase(); if (IFG_WORD(w)) return '<img class="q-pic" src="' + IFG_WORD(w) + '" alt="" width="210" height="210">'; if (window.IFX_PIC && IFX_PIC.names.indexOf(w) >= 0) return '<span class="q-pic">' + IFX_PIC(w, 'pic', '') + '</span>'; return '<span class="em">' + esc(sign) + '</span>';
  }
  function opt(o) { var w = IFG_WORD(IFG_WORD.sign(o)); return w ? '<img src="' + w + '" alt="' + esc(IFG_WORD.sign(o)) + '" width="120" height="120">' : '<span>' + esc(o) + '</span>'; }
  function showQ(q, head, done) {
    if (q.cards) {
      $('#q').style.display = 'none';
      return IFPic.ask(q, { level: LV.kq, speak: IFG.settings.get('voice') > 0, onRight: function () { sfx('ok'); IFG.haptic('win'); }, onWrong: function () { sfx('no'); IFG.haptic('no'); }, onDone: function (first) { R.asked++; if (first) { R.right++; R.gems++; } done(true, first); } });
    }
    var m = String(q.p).match(/^((?:\p{Extended_Pictographic}|\p{Emoji_Presentation}|‍|️)+)\s*(.*)$/u);
    if (window.IFQuick) IFQuick.mark([q]);   // the shared question bank, when it is on the page: remembers what this player has had
    $('#qh').textContent = head; $('#qf').textContent = ''; $('#qf').className = 'q-fb';
    $('#qp').innerHTML = m ? picture(q, m[1]) + '<span>' + esc(m[2]) + '</span>' : esc(q.p);
    $('#qo').innerHTML = q.o.map(function (o, i) { return '<button class="ifg-btn' + (/[\p{L}\p{N}]/u.test(o) ? '' : ' pic') + '" data-i="' + i + '"><span class="ifg-key" aria-hidden="true">' + (i + 1) + '</span>' + opt(o) + '</button>'; }).join('');
    $('#q').style.display = 'flex'; if (q.say) say(q.say); $('#qo button').focus({ preventScroll: true });
    $('#qs').onclick = function () { say(q.say || q.p); };
    var fin = false;
    [].forEach.call(document.querySelectorAll('#qo button'), function (b) {
      b.onclick = function () {
        if (fin) return; fin = true;
        var ok = +b.dataset.i === q.a, r = document.querySelector('#qo button[data-i="' + q.a + '"]'); b.classList.add(ok ? 'ok' : 'no'); r.classList.add('ok');
        $('#qf').textContent = ok ? 'Yes, that is right.' : 'Not this time. It is: ' + q.o[q.a]; $('#qf').classList.add(ok ? 'ok' : 'no'); IFG.haptic(ok ? 'win' : 'no');
        sfx(ok ? 'ok' : 'no'); R.asked++; if (ok) { R.right++; R.gems++; } say(ok ? (q.word || q.o[q.a]) : q.fb || 'The answer is ' + q.o[q.a]);
        setTimeout(function () { done(ok); }, ok ? 850 : 2000);
      };
    });
  }
  addEventListener('keydown', function (e) { if ($('#q').style.display === 'flex' && /^[1-4]$/.test(e.key)) { var b = document.querySelectorAll('#qo button')[e.key - 1]; if (b) b.click(); } });
  /* Quiz race: a gift box stops the race for one question. */
  function ask() {
    if (!R.QS.length) return;
    var q = R.QS[R.qi++ % R.QS.length]; paused = true;
    showQ(q, 'Gift box', function (ok, first) { $('#q').style.display = 'none'; paused = false; clock.getDelta(); if (ok) { R.me.turbo = first === false ? 1.5 : 2.6; toast(first === false ? 'Good try. Small turbo!' : 'Turbo!'); sfx('box'); } else { R.me.spin = 1.1; toast('Oops! ' + q.o[q.a]); } });
  }
  /* Race first: after the finish line, a pit stop of five questions. Two are about the race the player has just driven,
     the rest come from the level's question bank. */
  function pitStop(order, pos, then) {
    var names = shuffle(R.racers.filter(function (r) { return !r.me; }).map(nm).filter(function (n, i, a) { return a.indexOf(n) === i; }));
    var winner = order[0].me ? 'I did!' : nm(order[0]), o1 = shuffle([winner].concat(names.filter(function (n) { return n !== winner; }).slice(0, 2)));
    var cap = function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }, o2 = shuffle([pos].concat(shuffle([1, 2, 3, 4, 5, 6].filter(function (n) { return n !== pos; })).slice(0, 2))).map(function (n) { return cap(ORD[n]); });
    var list = [{ p: 'Who won the race?', o: o1, a: o1.indexOf(winner), say: 'Who won the race?', fb: order[0].me ? 'You won the race!' : nm(order[0]) + ' won the race.' }, { p: 'Where did you finish?', o: o2, a: o2.indexOf(cap(ORD[pos])), say: 'Where did you finish?', fb: 'You finished ' + ORD[pos] + '.' }];
    if (YOUNG(LV)) {   // the race questions as cards too: the drivers' faces, and the place on the podium
      var who = order.slice(0, 3), F = who.map(function (x) { return { w: x.me ? 'me' : nm(x), img: FACES[x.d.id] || '' }; }), fi = shuffle([0, 1, 2]);
      list = [{ t: 'talk', label: 'Your race', ask: 'Who won the race?', say: '', a: fi.indexOf(0), w: '', id: 'race:won', cards: fi.map(function (i) { return F[i]; }) }];
      if (LEVELS.indexOf(LV) > 0) list.push({ t: 'talk', label: 'Your race', ask: 'Where did you finish?', say: '', a: o2.indexOf(cap(ORD[pos])), w: '', id: 'race:place', cards: o2.map(function (x) { return { w: x, img: '' }; }) });
    }
    for (var i = 0; i < (YOUNG(LV) ? 2 : 3) && R.QS.length; i++) list.push(R.QS[R.qi++ % R.QS.length]);
    var k = 0; narr('pit', 2);
    (function next() {
      if (k >= list.length) { $('#q').style.display = 'none'; return then(); }
      var q = list[k++]; showQ(q, 'Pit stop, question ' + k + ' of ' + list.length, function (ok) { if (ok) sfx('gem'); next(); });
    })();
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------------- results ---------------- */
  function finishRace() {
    setTimeout(function () {
      R.racers.forEach(function (r) { if (!r.done) { r.done = true; r.finish = R.t + Math.max(0, R.laps * TRACK.len - r.dist) / Math.max(15, r.v || 30); } });
      var order = R.racers.slice().sort(function (a, b) { return a.finish - b.finish; }), pos = order.indexOf(R.me) + 1;
      if (R.me.done) narr(pos === 1 ? 'win' : 'end', 2, { p: ORD[pos] });
      paused = true; AFTER = 1; engineOn(false); document.body.classList.remove('racing'); sfx('win'); if (pos <= 3) IFG.sound.cheer(1); IFG.haptic('win'); $('#hud').hidden = true;
      if (MODE === 'online' && ONLINE && R.me.lap >= R.laps) { R.rec.push(Math.round(R.me.dist), Math.round(R.me.x * 10)); R.sent = fetch('/api/kart/run', { method: 'POST', credentials: 'same-origin', headers: tgH({ 'Content-Type': 'application/json' }), body: JSON.stringify({ level: LV.id, driver: ME.id, time: Math.round(R.me.finish * 10) / 10, rec: R.rec }) }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
      if (MODE === 'live' && window.KLIVE) KLIVE.finished(Math.round(R.me.finish * 10) / 10);
      if (MODE !== 'quiz' && !R.pitted) { R.pitted = true; R.order = order; return setTimeout(function () { pitStop(order, pos, function () { showResults(order, pos); }); }, 2600); }
      showResults(order, pos);
    }, 1200);
  }
  function showResults(order, pos) {
    {
      var stars = (pos <= 1 ? 1 : 0) + (pos <= 3 ? 1 : 0) + (R.asked && R.right / R.asked >= .7 ? 1 : 0);
      var key = 'best:' + LV.id, gain = Math.max(0, stars - (SAVE[key] || 0)); if (!SAVE[key] || stars > SAVE[key]) { SAVE[key] = stars; store.set('ifkart', SAVE); }
      var before = IFG.locker.stars() - (gain || 0), all = [].concat.apply([], Object.keys(KW.LOOKS).map(function (k) { return KW.LOOKS[k].map(function (l) { return { id: k + '.' + l[0], stars: l[2], name: l[1], slot: k }; }); })), fresh = gain ? IFG.locker.fresh(all).filter(function (l) { return l.stars > before; }) : [];
      var three = [0, 1, 2].map(function (i) { return '<i class="' + (i < stars ? 'on' : '') + '">' + IFG.icon('star') + '</i>'; }).join('');
      $('#resc').innerHTML = '<div class="r-top"><h1 class="ifg-title">' + (pos === 1 ? 'You won!' : pos + ord(pos) + ' place') + '</h1><p class="r-stars" role="img" aria-label="' + stars + ' of 3 stars">' + three + '</p><p class="sub">' + R.right + ' of ' + R.asked + ' answers right, ' + fmt(R.me.finish) + '</p></div>' +
        (fresh.length ? '<p class="r-new">' + IFG.icon('hat') + '<span>New for your kart: <b>' + fresh.map(function (l) { return esc(l.name); }).join(', ') + '</b></span></p>' : '') +
        '<table>' + order.map(function (r, i) { return '<tr class="' + (r.me ? 'me' : '') + '"><td>' + (i + 1) + '</td><td>' + face(r.d.id) + '<span>' + esc(nm(r)) + (r.me ? ' (you)' : r.ghost ? ' (student)' : '') + '</span></td><td>' + fmt(Math.max(r.finish, 0)) + '</td></tr>'; }).join('') + '</table>' +
        '<div id="board"></div><div class="row"><button class="go ifg-btn ifg-go" id="again">' + IFG.icon('again') + 'Race again</button>' + (LEVELS.indexOf(LV) < LEVELS.length - 1 ? '<button class="ifg-btn" id="next">Next level: ' + LEVELS[LEVELS.indexOf(LV) + 1].name + '</button>' : '') + '<button class="ifg-btn ghost" id="tomenu">Garage</button></div>';
      if (fresh.length) IFG.sound.cue('unlock');
      $('#res').style.display = 'flex'; $('#hud').hidden = true; $('#again').focus({ preventScroll: true });
      $('#again').onclick = function () { startRace(); };
      if (MODE === 'live' && window.KLIVE) KLIVE.onResults();
      if (R.sent) { $('#board').innerHTML = '<p class="sub" style="text-align:center">Saving your run…</p>'; R.sent.then(function (d) { var el = $('#board'); if (!el) return; if (!d) { el.innerHTML = '<p class="sub" style="text-align:center">Your run could not be saved this time.</p>'; return; } ONLINE.board = d.board; el.innerHTML = '<p class="sub" style="text-align:center;margin:10px 0 2px">' + (d.best ? 'Saved. Other students will now race against this run.' : 'Your faster run from this week stays on the board.') + '</p>' + boardHtml(d.board); }); }
      if ($('#next')) $('#next').onclick = function () { LV = LEVELS[LEVELS.indexOf(LV) + 1]; SAVE.level = LV.id; store.set('ifkart', SAVE); MB = null; if (MODE === 'online') loadOnline().then(startRace, showMenu); else startRace(); };
      $('#tomenu').onclick = showMenu;
    }
  }
  function boardHtml(b) { return b && b.length ? '<div class="lbl" style="text-align:center">This week\'s fastest, ' + esc(LV.name) + '</div><table>' + b.map(function (r, i) { return '<tr class="' + (r.you ? 'me' : '') + '"><td>' + (i + 1) + '</td><td>' + esc(r.name) + (r.you ? ' (you)' : '') + '</td><td style="text-align:right">' + fmt(r.time) + '</td></tr>'; }).join('') + '</table>' : ''; }
  function ord(n) { return n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'; }

  /* ---------------- the garage: choose a driver, a place, a level and a way to play ---------------- */
  var FACES = {};
  function face(id) { return FACES[id] ? '<img class="face" src="' + FACES[id] + '" alt="" width="44" height="44">' : '<i class="face" style="background:#' + ('00000' + (DRIVERS.filter(function (d) { return d.id === id; })[0] || DRIVERS[0]).kart.toString(16)).slice(-6) + '"></i>'; }
  function makeFaces() {   // small portraits of the 3D drivers, drawn once
    if (FL) { FACES = FL.faces(DRIVERS); return; }
    try {
      var KEY = 'ifkart.faces.2', old = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (old) { FACES = old; return; }
      var sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60), px = renderer.getPixelRatio(), cv = document.createElement('canvas'), s1 = new THREE.DirectionalLight(0xfff0dc, 3.2), cx; cv.width = cv.height = 132; cx = cv.getContext('2d'); s1.position.set(3, 7, 8); sc.add(s1); sc.add(new THREE.HemisphereLight(0xffffff, 0x8890b0, 1.7)); cam.position.set(1.5, 4.5, 7.4); cam.lookAt(0, 4.05, -.3);
      renderer.setPixelRatio(1); renderer.setSize(132, 132, false);
      DRIVERS.forEach(function (d) { var k = makeKart(d, d.name); sc.background = new THREE.Color(d.kart).lerp(new THREE.Color(0x1a2742), .35); sc.add(k); cam.position.y = d.ear === 'bunny' ? 4.9 : 4.5; cam.fov = d.ear === 'bunny' ? 34 : 30; cam.lookAt(0, d.ear === 'bunny' ? 4.45 : 4.05, -.3); cam.updateProjectionMatrix(); renderer.render(sc, cam); cx.drawImage(canvas, 0, 0, 132, 132); FACES[d.id] = cv.toDataURL('image/webp', .86); sc.remove(k); });
      renderer.setPixelRatio(px); resize(); try { sessionStorage.setItem(KEY, JSON.stringify(FACES)); } catch (e) {}
    } catch (e) { resize(); }
  }
  function garageKart() {   // the player's kart on the start line
    if (GAR && GAR.k.parent) WORLD.remove(GAR.k); var k = makeKart(ME, ME.name, myLook()); place(k, .984, 0, 0); k.userData.live = true; WORLD.add(k); var spin = GAR ? GAR.spin : 0; GAR = { k: k, spin: spin, hop: 1 };
  }
  var worldShown = '';
  function showMenu() {
    paused = true; AFTER = 0; engineOn(false); document.body.classList.remove('racing'); document.body.classList.add('garage'); $('#hud').hidden = true; $('#keys').hidden = true; $('#res').style.display = 'none'; $('#q').style.display = 'none';
    $('#menu').style.display = ''; var want = WORLDID + LV.id; if (worldShown !== want || R) { worldShown = want; R = null; MB = null; GAR = null; buildTrack(LV); } garageKart(); frameShift();
    var pick = function (on) { return ' aria-pressed="' + !!on + '"'; }, keep = document.activeElement && document.activeElement.id === '' ? document.activeElement.dataset : null;
    $('#stars').innerHTML = IFG.icon('star') + '<b>' + IFG.locker.stars() + '</b><span class="sr"> stars</span>';
    $('#chars').innerHTML = DRIVERS.map(function (d) { return '<button class="ifg-pick ch' + (d === ME ? ' on' : '') + '" data-d="' + d.id + '"' + pick(d === ME) + '>' + face(d.id) + '<span>' + d.name + '</span></button>'; }).join('');
    $('#worlds').innerHTML = KW.list.map(function (w) { return '<button class="ifg-pick wd" data-w="' + w.id + '"' + pick(w.id === WORLDID) + '><img src="img/' + w.id + '.webp" alt="" width="320" height="180" loading="lazy"><span><b>' + w.name + '</b>' + w.say + '</span></button>'; }).join('');
    $('#lvls').innerHTML = LEVELS.map(function (l) { var b = SAVE['best:' + l.id] || 0; return '<button class="ifg-pick lv' + (l === LV ? ' on' : '') + '" data-l="' + l.id + '"' + pick(l === LV) + '><b>' + l.name + '</b><small>' + l.sub.replace(' · ', ', ') + '</small><span class="st" role="img" aria-label="' + b + ' of 3 stars">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < b ? 'on' : '') + '">' + IFG.icon('star') + '</i>'; }).join('') + '</span></button>'; }).join('');
    $('#modes').innerHTML = [['free', 'flag', 'Race first', 'Drive now. Questions come after the race.'], ['quiz', 'gem', 'Quiz race', 'Answer at the boxes to win a turbo.'], ['online', 'people', 'Online race', 'Race against other students\' runs.'], ['live', 'talk', 'Live race', 'Race friends now with a PIN.']].map(function (m) { return '<button class="ifg-pick md' + (MODE === m[0] ? ' on' : '') + '" data-m="' + m[0] + '"' + pick(MODE === m[0]) + '>' + IFG.icon(m[1]) + '<span><b>' + m[2] + '</b>' + m[3] + '</span></button>'; }).join('');
    $('#narr').setAttribute('aria-checked', NARR_ON); $('#narr').onclick = function () { NARR_ON = !NARR_ON; SAVE.narr = NARR_ON ? 1 : 0; store.set('ifkart', SAVE); this.setAttribute('aria-checked', NARR_ON); IFG.sound.cue('press'); };
    var st = IFG.locker.stars(), L = myLook(); $('#looks').innerHTML = [['paint', 'Colour'], ['rim', 'Wheels'], ['hat', 'On your helmet'], ['trail', 'Turbo flame']].map(function (s) { return '<div class="lk"><h3>' + s[1] + '</h3><div>' + KW.LOOKS[s[0]].map(function (l) { var no = l[2] > st, c = l[3] == null ? (s[0] === 'paint' ? ME.kart : null) : l[3]; return '<button class="ifg-pick" data-k="' + s[0] + '.' + l[0] + '"' + pick(L[s[0]] === l) + (no ? ' aria-disabled="true"' : '') + '>' + (c != null ? '<i style="--c:#' + ('00000' + c.toString(16)).slice(-6) + '"></i>' : '') + '<span>' + l[1] + '</span>' + (no ? '<em>' + IFG.icon('lock') + l[2] + ' stars</em>' : '') + '</button>'; }).join('') + '</div></div>'; }).join('');
    $('#go').style.display = MODE === 'live' ? 'none' : ''; $('#livebox').style.display = MODE === 'live' ? '' : 'none'; if (MODE === 'live' && window.KLIVE) KLIVE.menu();
    $('#how').textContent = MODE === 'live' ? 'One person hosts and gets a PIN. Everybody drives at the same moment, each on their own phone. After three laps there are five questions.' : MODE === 'online' ? 'You race against real runs by other students at this level. Your run is saved for them. After three laps there are five questions.' : MODE === 'free' ? 'Drive through the boxes for a turbo. Hold Drift in a bend for a boost. After three laps there are five questions.' : 'A right answer gives you a turbo. A wrong answer makes your kart spin. Three laps.';
    var on = function (s, f) { [].forEach.call(document.querySelectorAll(s), function (b) { b.onclick = function () { IFG.sound.cue('press'); IFG.haptic('tap'); f(b); }; }); }, redraw = function () { var y = $('.ga-scroll').scrollTop; showMenu(); $('.ga-scroll').scrollTop = y; };
    on('[data-m]', function (b) { if (MODE === 'live' && b.dataset.m !== 'live' && window.KLIVE) KLIVE.leave(); MODE = b.dataset.m; SAVE.mode = MODE; store.set('ifkart', SAVE); $('#msg').textContent = ''; redraw(); });
    on('[data-l]', function (b) { LV = LEVELS.filter(function (l) { return l.id === b.dataset.l; })[0]; SAVE.level = LV.id; store.set('ifkart', SAVE); redraw(); });
    on('[data-d]', function (b) { ME = DRIVERS.filter(function (d) { return d.id === b.dataset.d; })[0]; SAVE.driver = ME.id; store.set('ifkart', SAVE); redraw(); });
    on('[data-w]', function (b) { WORLDID = b.dataset.w; SAVE.world = WORLDID; store.set('ifkart', SAVE); IFG.wipe(redraw); });
    on('[data-k]', function (b) { var a = b.dataset.k.split('.'), l = KW.look(a[0], a[1]); if (l[2] > st) { $('#lkmsg').textContent = l[1] + ' opens at ' + l[2] + ' stars. You have ' + st + '. Win stars in races.'; return; } $('#lkmsg').textContent = ''; IFG.locker.wear('kart.' + a[0], a[1]); redraw(); });
    if (keep) Object.keys(keep).slice(0, 1).forEach(function (k) { var f = [].filter.call(document.querySelectorAll('[data-' + k + ']'), function (n) { return n.dataset[k] === keep[k]; })[0]; if (f) f.focus({ preventScroll: true }); });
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
    var GO = $('#go'), label = GO.innerHTML; GO.textContent = 'Loading'; GO.disabled = true; $('#msg').textContent = ''; var back = function () { GO.innerHTML = label; GO.disabled = false; };
    Promise.all([loadBanks().then(function () { return listen(LV); }), loadOnline()]).then(function () {
      back(); IFG.wipe(startRace);
      if (MODE === 'online' && ONLINE && !ONLINE.ghosts.length) toast('You are the first online racer here!');
    }, function (e) { back(); $('#msg').textContent = typeof e === 'string' ? e : 'The race could not start. Check your internet and try again.'; });
  };
  /* ---------------- pause ----------------
     Alone, the race waits. With other people it cannot wait, and the sheet says so. */
  function pauseRace() {
    if (!R || R.phase === 'done' || paused || document.querySelector('dialog[open]')) return; var alone = solo(), again = true; if (alone) { paused = true; engineOn(false); } IN.clear();
    var d = IFG.sheet(alone ? 'Paused' : 'Race menu', function (b, box) {
      if (!alone) b.appendChild(IFG.el('p', '', 'The race goes on: other people are driving.'));
      var add = function (ic, t, f, cls) { var x = IFG.el('button', 'ifg-btn ' + (cls || ''), IFG.icon(ic) + t); x.type = 'button'; x.onclick = f; b.appendChild(x); return x; }; b.className = 'p-list';
      add('play', alone ? 'Go on' : 'Back to the race', function () { box.close(); }, 'ifg-go'); if (alone) add('again', 'Start again', function () { again = false; box.close(); startRace(); });
      add('cog', 'Settings', function () { again = false; box.close(); settings(function () { if (alone) resume(); }); }); add('home', 'Leave the race', function () { again = false; box.close(); if (MODE === 'live' && window.KLIVE) KLIVE.leave(); IFG.wipe(showMenu); });
    }, function () { if (again && alone) resume(); });
  }
  function resume() { if (!R) return; paused = false; engineOn(true); clock.getDelta(); }
  function settings(done) { var was = IFG.settings.get('view'); IFG.settings.open(['steer', 'hand', 'sens', 'speed', 'view'], function () { if (IFG.settings.get('view') !== was) return IFG.goFlat(IFG.settings.get('view') === '2d'); if (done) done(); }); }
  $('#pause').onclick = pauseRace; $('#set').onclick = function () { settings(); }; IN.on('pause', pauseRace);
  document.addEventListener('visibilitychange', function () { if (document.hidden && R && solo() && !paused) pauseRace(); });

  /* ---------------- input: one set of actions for keys, touch and controller ---------------- */
  IN.use({ left: ['ArrowLeft', 'a'], right: ['ArrowRight', 'd'], brake: ['ArrowDown', 's'], drift: [' ', 'Shift'], pause: ['Escape', 'p'] });
  IFG.pad($('#left'), 'left'); IFG.pad($('#right'), 'right'); IFG.pad($('#brake'), 'brake'); IFG.pad($('#drift'), 'drift'); var STICK = IFG.stick($('#zone'), { axis: 'x' });
  /* halves: hold the left or the right side of the picture */
  var side = {}; $('#sides').addEventListener('pointerdown', function (e) { e.preventDefault(); IN.last = 'touch'; side[e.pointerId] = e.clientX < innerWidth / 2 ? 'left' : 'right'; IN.hold(side[e.pointerId], 1); }); ['pointerup', 'pointercancel'].forEach(function (t) { $('#sides').addEventListener(t, function (e) { if (side[e.pointerId]) IN.hold(side[e.pointerId], 0); delete side[e.pointerId]; }); });
  function controls() {
    var b = document.body; b.dataset.steer = IFG.settings.get('steer'); b.dataset.hand = IFG.settings.get('hand'); b.dataset.touch = matchMedia('(any-pointer:coarse)').matches || IN.last === 'touch' ? 1 : 0; IN.clear(); STICK.off();
    $('#keys').innerHTML = ['left', 'right', 'drift', 'brake', 'pause'].map(function (a, i) { return '<span><kbd class="ifg-key">' + esc(IFG.keyName(a)) + '</kbd>' + ['', 'Steer', 'Drift', 'Brake', 'Pause'][i] + '</span>'; }).join('');
  }
  /* the first races: show where the thumb goes, until it is there */
  function teach() { document.body.classList.toggle('teach', !SAVE.steered); setTimeout(function () { document.body.classList.remove('teach'); }, 9000); }
  $('#zone').addEventListener('pointerdown', function () { document.body.classList.remove('teach'); if (!SAVE.steered) { SAVE.steered = 1; store.set('ifkart', SAVE); } });
  IFG.settings.on(controls); controls();

  /* ---------------- loop ---------------- */
  var clock = new THREE.Clock();
  var still = false;
  function garage(dt) {   // the kart on the start line, seen from the front, with the crowd behind it
    var k = GAR.k, U = k.userData, t = performance.now() / 1000, calm = IFG.calm(); GAR.hop = Math.max(0, GAR.hop - dt * 1.6); GAR.spin += calm ? 0 : dt;
    var a = k.rotation.y + .62 + Math.sin(GAR.spin * .13) * .5, tall = innerHeight > innerWidth, d = tall ? 14.5 : 12.5, p = k.position; camera.position.set(p.x + Math.sin(a) * d, 3.7, p.z + Math.cos(a) * d); camera.lookAt(p.x, 2.7, p.z); camera.fov = tall ? 46 : 40; camera.updateProjectionMatrix();
    U.hd.rotation.y = Math.sin(t * .8) * .35 - .3; U.hd.rotation.z = Math.sin(t * 1.3) * .06; U.dr.rotation.z = Math.sin(t * .9) * .035; U.dr.position.y = Math.abs(Math.sin(GAR.hop * 7)) * GAR.hop * .5; U.body.position.y = Math.sin(t * 17) * .012;
    airTick(dt, 0, { look: LOOK, scene: scene, camera: camera, me: p, u: .984, road: ROADM, calm: calm, menu: true }); LOOK.tick(dt, p); glowLamps();
  }
  function after(dt) {   // round the winner while the questions and the results are shown
    var me = R.me.k, t = AFTER += dt, a = me.rotation.y + .5 + (IFG.calm() ? 0 : t * .12), p = me.position; camera.position.lerp(new THREE.Vector3(p.x + Math.sin(a) * 13, 4.6, p.z + Math.cos(a) * 13), Math.min(1, dt * 2.4)); camera.lookAt(p.x, 2.6, p.z);
    R.racers.forEach(function (r) { var U = r.k.userData; U.dr.position.y = Math.abs(Math.sin(t * 5 + U.ph)) * .2; U.flame.visible = false; }); airTick(dt, 1, { look: LOOK, scene: scene, camera: camera, me: p, u: uOf(R.me.dist), road: ROADM, calm: IFG.calm(), cheer: 1 }); LOOK.tick(dt, p); glowLamps();
  }
  function frame(dt) {
    IN.poll(!paused && !!R);
    if (!paused) step(dt * (solo() ? IFG.settings.get('speed') / 100 : 1)); else if (AFTER) after(dt); else if (!R && GAR) garage(dt);
  }
  /* A slow phone gets a lighter picture by itself: first fewer dots, then no shadows, then fewer dots again and a slower garage.
     The rules of the race never change with it. */
  var ECO = 0, ecoT = 0, ecoN = 0, last = 0, shown = 0;
  function eco(ms) {
    if (ms > 4000 || document.hidden) return; ecoT += ms; ecoN++; if (ecoN < 4 || ecoT < 1200) return; var avg = ecoT / ecoN; ecoT = ecoN = 0; if (avg > (paused ? 70 : 42)) lighter(avg);
  }
  function lighter(avg) {
    if (ECO > 2) return; ECO++;
    if (ECO === 2 || avg > 120) { LOOK.noShadow = true; scene.traverse(function (o) { if (o.isLight) o.castShadow = false; }); }
    if (avg > 120) ECO = 3; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, [1.5, 1.1, .9, .7][ECO])); resize();
  }
  function loop(now) {
    requestAnimationFrame(loop); if (still) return; now = now || 0; if (paused && !AFTER && now - last < (ECO > 2 ? 240 : 30)) return;   // the garage needs no more than 30 pictures a second
    if (shown > 2) eco(now - last); last = now; frame(Math.min(.05, clock.getDelta())); renderer.render(scene, camera);
    if (++shown === 2 && !FL) { makeFaces(); [].forEach.call(document.querySelectorAll('#chars [data-d]'), function (b) { b.firstChild.outerHTML = face(b.dataset.d); }); }
  }
  if (FL) makeFaces(); loop(); showMenu();
  if (window.KARTSTART) KARTSTART.ready(); if (window.KARTLOAD) KARTLOAD.done();
  window.IFKART = {
    /* tests and pictures: stop the clock, then move the race by hand */
    still: function (v) { still = v !== false; }, tick: function (sec, dt) { dt = dt || 1 / 30; for (var t = 0; t < sec; t += dt) frame(dt); renderer.render(scene, camera); return R && { phase: R.phase, t: R.t, pos: R.pos, lap: R.me.lap, dist: R.me.dist }; }, info: function () { return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, q: QL, eco: ECO, flat: !!FL, world: WORLDID, len: TRACK.len }; }, face: face, pause: pauseRace, world: function (w) { if (w) { WORLDID = w; worldShown = ''; } return WORLDID; }, finish: function () { R.me.dist = R.laps * TRACK.len - 6; R.me.lap = R.laps - 1; }, start: function (lv) { if (lv) LV = LEVELS.filter(function (l) { return l.id === lv; })[0] || LV; return loadBanks().then(function () { return listen(LV); }).then(startRace); }, state: function () { return R; }, ask: function () { ask(); }, mode: function (m) { if (m) MODE = m; return MODE; }, online: function (d) { if (d) ONLINE = d; return ONLINE; },
    /* for live.js */
    pin0: PIN0, levels: LEVELS, level: function () { return LV; }, driver: function () { return ME; }, menu: showMenu, fmt: fmt, esc: esc, toast: toast,
    save: function (k, v) { if (arguments.length > 1) { SAVE[k] = v; store.set('ifkart', SAVE); } return SAVE[k]; },
    live: function (cfg) { LV = LEVELS.filter(function (l) { return l.id === cfg.level; })[0] || LV; MODE = 'live'; LIVEK = cfg; MB = null; return loadBanks().then(startRace); },
    net: function (pid, d, x) { if (!R) return; for (var i = 0; i < R.racers.length; i++) { var N = R.racers[i].net; if (N && N.pid === pid) { var now = performance.now(); if (N.d != null && now > N.at) N.v = Math.max(0, Math.min(70, (d - N.d) / ((now - N.at) / 1000))); N.d = d; N.x = x; N.at = now; } } } };
})();
