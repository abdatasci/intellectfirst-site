/* IF Block Quest — 3D English games for kids, teens and adults, built on Three.js (WebGL).
   Without WebGL the same scene is drawn in the Classic picture (a/_shared/classic3d.js): same games, questions, saves and scores.
   Word Mine: a block island where four people need help. Dig the glowing blocks, listen to what the people say, and give them the right thing:
   they use it at once to build the village (village.js; what they say is in errands.js). No question window here.
   Grammar Obby: a sky parkour course — jump onto the platform with the right answer; wrong ones fall.
   Tower Climb: an obby tower — climb the spiral of colourful stages, dodge the red kill bricks, bounce on jump
   pads, grab coins, and answer at every checkpoint floor to keep climbing.
   Avatar: build your own blocky character (skin, shirt, trousers, hat) — used in every game.
   Kids (Starters, Movers, Flyers): big pictures, words and sentences (a/_shared/ifg/pics.js) from the Young Learners banks and IF Kids Quest.
   Teens and adults (A1–C2): questions from the IF App courses (vocabulary definitions and grammar items).
   Original IF Academy game: no Minecraft or Roblox assets, names or characters. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], KIDS = ['Starters', 'Movers', 'Flyers'];
  var isKid = function (l) { return KIDS.indexOf(l) >= 0; };
  var KB = null;   // Young Learners banks (/live/banks.json), loaded when a kids level is played
  function loadKids() { return KB ? Promise.resolve(KB) : fetch('/live/banks.json').then(function (r) { return r.json(); }).then(function (d) { return (KB = d.banks || []); }); }
  /** Kids questions: big pictures, words, meanings and real sentences (a/_shared/ifg/pics.js); the sentences of Kids Quest are added. */
  var HEARD = {};   // level → which words have a saved recording ("listen" questions only use those)
  function kidQuestions(level, n, mix) {
    var more = []; (window.KQ_LANDS || []).filter(function (l) { return l.level === level; }).forEach(function (l) { (l.kartQ || []).forEach(function (q) { if (/___/.test(q.t)) more.push({ t: 'gap', q: q.t, o: q.o, a: q.o.indexOf(q.a) }); }); });
    return IFPic.pick(KB || [], level, n, { text: more, canSay: HEARD[level], mix: mix, start: mix ? 0 : null }).map(function (q) { q.kind = q.label; q.q = q.ask; q.opts = q.cards.map(function (c) { return c.w; }); q.kid = level; return q; });
  }
  var SAVE = (function () { try { return JSON.parse(localStorage.getItem('ifbq') || '{}'); } catch (e) { return {}; } })();
  var persist = function () { try { localStorage.setItem('ifbq', JSON.stringify(SAVE)); } catch (e) {} };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var say = function (t) { if (!t) return; if (isKid(LEVEL)) IFPic.say(t); else if (G && G.mode === 'mine') IFPic.say(t, window.IFVoice && IFVoice.get() === 'female' ? 'af' : 'am'); else IFSay(t); };   // saved natural recordings only. Word Mine never asks for a new recording: new ones cost money
  /* The narrator: every message on the screen is also read aloud (the next say() replaces it, so a question or
     an answer is never talked over). Missions give the mine a story: collect 3, 6, 10, 15… gems. */
  var NARR = true; try { NARR = localStorage.getItem('bq.narr') !== '0'; } catch (e) {}
  function narr(m) { if (!NARR) return; say(m); }
  var MISSIONS = [3, 6, 10, 15, 20, 30, 40];
  function mission() { if (!G || G.mode !== 'mine') return; var n = MISSIONS.filter(function (x) { return x > G.gems && x <= G.total; })[0]; G.goal = n || G.total; }
  var toastT; function toast(m) { narr(m); var el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2200); }
  var AC; function beep(kind) {
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var notes = { ok: [660, 880, 1175], bad: [260, 200], gem: [880, 1320], jump: [420], fall: [300, 180, 120], win: [523, 659, 784, 1047], dig: [160] }[kind] || [440];
      notes.forEach(function (f, i) { var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * 0.09; o.type = kind === 'dig' ? 'square' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.1, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.22); });
    } catch (e) {}
  }

  /* ---------------- question bank from the IF App courses ----------------
     PICK: one course (and unit) chosen in the menu or with ?course=teens-a2&unit=u3 — e.g. from the IF Classroom slides */
  var PICK = { c: '', u: '' };
  function bank(level) {
    var vocab = [], gram = [];
    IFX_BANK.courses.filter(function (c) { return PICK.c ? c.id === PICK.c : c.level === level; }).forEach(function (c) {
      c.units.filter(function (u) { return !PICK.u || u.id === PICK.u; }).forEach(function (u) { u.lessons.forEach(function (l) {
        if (l.type === 'vocab') l.words.forEach(function (w) { if (w.d) vocab.push({ w: w.w, d: w.d, e: w.e }); });
        if (l.type === 'grammar' || l.type === 'check') (l.ex || []).forEach(function (x) { if (x.t === 'mc' && x.o && x.o.length >= 2 && x.q.indexOf('Choose the') !== 0) gram.push({ q: x.q, o: x.o, a: x.a, topic: l.title }); });
      }); });
    });
    return { vocab: vocab, gram: gram };
  }
  /** n questions: {kind, q, opts:[...], a:index, say} — vocabulary (definition → word) and grammar (gap / choice). */
  function questions(level, n, shortOpts) {
    if (isKid(level)) return kidQuestions(level, n);
    var B = bank(level), out = [];
    if (B.vocab.length < 4) { var i = LEVELS.indexOf(level); B = bank(LEVELS[Math.max(0, i - 1)]); }
    var V = shuffle(B.vocab), G = shuffle(B.gram.filter(function (g) { return !shortOpts || g.o.every(function (o) { return o.length <= 26; }); }));
    for (var k = 0; out.length < n && k < 400; k++) {
      var useG = G.length && (k % 2 === 1 || !V.length);
      if (useG) { var g = G.shift(); if (!g) continue; var idx = shuffle(g.o.map(function (_, j) { return j; })).slice(0, 3); if (idx.indexOf(g.a) < 0) idx[0] = g.a; idx = shuffle(idx);
        out.push({ kind: 'Grammar', q: g.q, opts: idx.map(function (j) { return g.o[j]; }), a: idx.indexOf(g.a), say: g.q.replace('___', g.o[g.a]) }); }
      else { var w = V.shift(); if (!w) continue; var others = shuffle(B.vocab.filter(function (x) { return x.w !== w.w; })).slice(0, 2).map(function (x) { return x.w; });
        var opts = shuffle([w.w].concat(others)); if (shortOpts && opts.some(function (o) { return o.length > 26; })) continue;
        out.push({ kind: 'Vocabulary', q: 'Which word means: “' + w.d + '”?', opts: opts, a: opts.indexOf(w.w), say: w.w + '. ' + (w.e || '') }); }
    }
    return out;
  }

  /* ---------------- three.js basics ---------------- */
  var pic = IFClassic.make($('#c'), { antialias: true }), canvas = pic.canvas, renderer = pic.r;
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  var scene, camera = new THREE.PerspectiveCamera(65, 1, 0.1, 900), clock = new THREE.Clock();
  function resize() { var w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  window.addEventListener('resize', resize); resize();

  var MAT = {};
  function mat(color, extra) { var k = color + JSON.stringify(extra || {}); return MAT[k] || (MAT[k] = IFLook.mat(Object.assign({ color: color }, extra || {}))); }
  /** A small canvas texture so blocks look hand-made rather than flat. */
  function blockTex(base, speck, top) {
    var S = 16, P = 8, t = IFLook.tex(S * P, S * P, function (x, w, h) {
      x.fillStyle = base; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 210; i++) { x.globalAlpha = .75; x.fillStyle = speck[i % speck.length]; x.fillRect((Math.random() * S | 0) * P, (Math.random() * S | 0) * P, P * (i % 5 ? 1 : 2), P); }
      x.globalAlpha = 1; for (i = 0; i < 26; i++) { var a = (Math.random() * S | 0) * P, b = (Math.random() * S | 0) * P; x.fillStyle = 'rgba(0,0,0,.13)'; x.fillRect(a, b, P, P); x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(a, b - P, P, P); }
      if (top) for (i = 0; i < S; i++) { var d = 3 + (Math.random() * 3 | 0); x.fillStyle = top; x.fillRect(i * P, 0, P, d * P); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(i * P, 0, P, P); x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(i * P, d * P, P, P); }
      x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(0, h - 3, w, 3); x.fillRect(w - 3, 0, 3, h); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, 0, w, 3); x.fillRect(0, 0, 3, h);
    }); t.magFilter = THREE.LinearFilter; return t;
  }
  /** Text on a plane (signs, answer labels). */
  function textPlane(text, w, h, opt) {
    opt = opt || {};
    var c = document.createElement('canvas'), S = 2; c.width = Math.round(w * 128 * S / 2); c.height = Math.round(h * 128 * S / 2);
    var x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = opt.bg || '#fffdf7'; x.fillRect(0, 0, c.width, c.height);
    x.strokeStyle = opt.border || '#c9a24e'; x.lineWidth = 10; x.strokeRect(5, 5, c.width - 10, c.height - 10);
    x.fillStyle = opt.color || '#0b1f3a'; x.textAlign = 'center'; x.textBaseline = 'middle';
    var size = opt.size || 44, words = String(text).split(' '), lines = [], cur = '';
    x.font = '800 ' + size + 'px Inter, Arial, sans-serif';
    var maxW = c.width - 50;
    words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; }); if (cur) lines.push(cur);
    while (lines.length * size * 1.2 > c.height - 30 && size > 18) { size -= 4; x.font = '800 ' + size + 'px Inter, Arial, sans-serif'; lines = []; cur = ''; words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; }); if (cur) lines.push(cur); }
    lines.forEach(function (l, i) { x.fillText(l, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * size * 1.2); });
    var tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false }));
  }

  /** A board in the world: words, or for the kids' picture questions the picture itself with its letter. */
  function answerPlane(q, k, w, h, size) {
    var c = q.cards && q.cards[k], L = ANS_L[k]; if (!c || !c.img) return textPlane(L + '  ' + q.opts[k], w, h, { size: size });
    return picPlane(c.img, 3, ANS_CSS[k % 3], L);
  }
  function picPlane(src, w, col, letter) {
    var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 384; x.fillStyle = '#fff6e3'; x.fillRect(0, 0, 384, 384);
    var tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    var draw = function () { x.lineWidth = 26; x.strokeStyle = col; x.strokeRect(13, 13, 358, 358); if (letter) { x.fillStyle = col; x.beginPath(); x.arc(56, 56, 48, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 62px Inter, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(letter, 56, 60); } tex.needsUpdate = true; };
    draw(); var im = new Image(); im.onload = function () { x.drawImage(im, 14, 14, 356, 356); draw(); }; im.src = src;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false }));
  }

  /* ---------------- the player: an original blocky avatar, built by the player (Avatar menu) ---------------- */
  var AV_OPT = {
    skin: [0xf2c8a0, 0xe0a979, 0xb97a4e, 0x7a4b2c, 0xffd9b8],
    shirt: [0x0b1f3a, 0xe5484d, 0x3d8bfd, 0x22a06b, 0xffb020, 0x8b5cf6, 0xff6fb5, 0xffffff],
    pants: [0x1f3a5f, 0x2b2b2b, 0x5b4636, 0x3d8bfd, 0x8a8f98],
    hat: ['hair', 'cap', 'crown', 'headphones', 'beanie', 'none']
  };
  var AV = Object.assign({ skin: 0, shirt: 0, pants: 0, hat: 0 }, SAVE.av || {});
  var MINE_AV = AV;   // the player's own
  function makePlayer(AV) {
    AV = AV || MINE_AV; var g = new THREE.Group(), box = function (w, h, d, color, x, y, z) { var m = new THREE.Mesh(IFLook.rbox(w, h, d, Math.min(w, h, d) * .22), mat(color, { roughness: .6 })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    var SK = AV_OPT.skin[AV.skin] || AV_OPT.skin[0], SH = AV_OPT.shirt[AV.shirt] || AV_OPT.shirt[0], PA = AV_OPT.pants[AV.pants] || AV_OPT.pants[0], HAT = AV_OPT.hat[AV.hat] || 'hair';
    box(0.5, 0.7, 0.3, PA, -0.14, 0.35, 0); box(0.5, 0.7, 0.3, PA, 0.14, 0.35, 0);                  // legs (one box each side)
    g.children[0].scale.x = 0.5; g.children[1].scale.x = 0.5;
    box(0.62, 0.72, 0.36, SH, 0, 1.06, 0);                                                        // shirt
    box(0.62, 0.12, 0.37, 0xc9a24e, 0, 0.78, 0);                                                  // gold belt
    box(0.2, 0.66, 0.24, SH, -0.42, 1.06, 0); box(0.2, 0.66, 0.24, SH, 0.42, 1.06, 0);            // arms
    box(0.5, 0.5, 0.5, SK, 0, 1.68, 0);                                                           // head
    if (HAT === 'hair') box(0.54, 0.16, 0.54, 0x3b2418, 0, 1.96, 0);
    else if (HAT === 'cap') { box(0.56, 0.18, 0.56, 0xe5484d, 0, 1.98, 0); box(0.5, 0.06, 0.3, 0xe5484d, 0, 1.9, -0.36); }
    else if (HAT === 'crown') { box(0.56, 0.14, 0.56, 0xffcf3f, 0, 1.99, 0); [-0.2, 0, 0.2].forEach(function (x) { box(0.1, 0.16, 0.1, 0xffcf3f, x, 2.12, -0.23); }); }
    else if (HAT === 'headphones') { box(0.62, 0.08, 0.14, 0x222831, 0, 1.97, 0); box(0.1, 0.24, 0.24, 0x3d8bfd, -0.3, 1.72, 0); box(0.1, 0.24, 0.24, 0x3d8bfd, 0.3, 1.72, 0); }
    else if (HAT === 'beanie') { box(0.56, 0.24, 0.56, 0x22a06b, 0, 2.0, 0); box(0.16, 0.12, 0.16, 0xffffff, 0, 2.16, 0); }
    else box(0.52, 0.06, 0.52, 0x3b2418, 0, 1.94, 0);                                              // 'none': short hair
    box(0.08, 0.08, 0.02, 0x1b2333, -0.11, 1.72, -0.26); box(0.08, 0.08, 0.02, 0x1b2333, 0.11, 1.72, -0.26); // eyes (front = -z)
    box(0.34, 0.24, 0.02, 0xc9a24e, 0, 1.12, -0.19);                                              // IF badge
    box(0.2, 0.035, 0.02, 0x8a3b32, 0, 1.56, -0.255); [-.17, .17].forEach(function (x) { box(0.09, 0.04, 0.02, 0xff9d8a, x, 1.62, -0.253); });                       // smile
    [4, 5].forEach(function (i) { put(g.children[i], IFLook.rbox(.19, .17, .23, .06), mat(SK), 0, -.36, 0); }); [0, 1].forEach(function (i) { put(g.children[i], IFLook.rbox(.56, .16, .44, .05), mat(0x2a2f3d), 0, -.3, -.06); });   // hands and shoes
    g.userData.legs = [g.children[0], g.children[1]]; g.userData.arms = [g.children[4], g.children[5]];
    return g;
  }

  /* ---------------- input: keyboard, mouse drag, joystick ---------------- */
  var keys = {}, joy = { x: 0, y: 0 }, yaw = 0, pitch = 0.32, wantJump = false, wantMine = false;
  window.addEventListener('keydown', function (e) { keys[e.code] = true; if (e.code === 'Space') { wantJump = true; e.preventDefault(); } if (e.code === 'KeyE') wantMine = true; if (e.code === 'KeyB' && G && G.mode === 'mine' && !paused) VIL.bag(); });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  var drag = null;
  function onCanvas() { canvas.addEventListener('pointerdown', startDrag); if (!renderer.soft) canvas.addEventListener('webglcontextlost', lost3d); }
  function startDrag(e) { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId }; }
  onCanvas();
  window.addEventListener('pointermove', function (e) { if (!drag || drag.id !== e.pointerId) return; yaw -= (e.clientX - drag.x) * 0.006; pitch = Math.max(0.05, Math.min(1.1, pitch + (e.clientY - drag.y) * 0.004)); drag.x = e.clientX; drag.y = e.clientY; });
  window.addEventListener('pointerup', function (e) { if (drag && drag.id === e.pointerId) { if (e.target === canvas && G && G.mode === 'mine' && !paused && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 12) tapBlock(e); drag = null; } });
  /** A tap on a block or a person that is near enough does the same as the button. */
  function tapBlock(e) { var r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera); if (r.intersectObjects(G.ores.filter(function (o) { return !o.done; }).map(function (o) { return o.mesh; }).concat(VIL.folk.map(function (v) { return v.g; })), true).length) wantMine = true; }
  (function () {
    var J = $('#joy'), knob = J.querySelector('i'), id = null, cx = 0, cy = 0;
    J.addEventListener('pointerdown', function (e) { id = e.pointerId; var r = J.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; J.setPointerCapture(id); move(e); e.stopPropagation(); });
    function move(e) { if (e.pointerId !== id) return; var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.min(50, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); joy.x = Math.cos(a) * d / 50; joy.y = Math.sin(a) * d / 50; knob.style.transform = 'translate(' + joy.x * 40 + 'px,' + joy.y * 40 + 'px)'; }
    J.addEventListener('pointermove', move);
    var end = function (e) { if (e.pointerId !== id) return; id = null; joy.x = joy.y = 0; knob.style.transform = ''; };
    J.addEventListener('pointerup', end); J.addEventListener('pointercancel', end);
    $('#jump').addEventListener('pointerdown', function (e) { wantJump = true; e.stopPropagation(); });
    $('#mine').addEventListener('click', function () { wantMine = true; });
  })();

  /* ---------------- shared game state ---------------- */
  var G = null, paused = false;
  function hud(html) { $('#hud').innerHTML = html; }
  function ask(q, cb) {
    if (q.kid) { paused = true; for (var kk in keys) keys[kk] = false; return IFPic.ask(q, { level: q.kid, onRight: function () { beep('ok'); }, onWrong: function () { beep('bad'); }, onDone: function (first, tries) { paused = false; cb(first, tries); } }); }
    paused = true; var box = $('#q'); $('#qk').textContent = q.kind; $('#qt').textContent = q.q;
    var O = $('#qo'); O.innerHTML = ''; var tries = 0;
    q.opts.forEach(function (o, i) { var b = document.createElement('button'); b.textContent = o; if (!/[\p{L}\p{N}]/u.test(o)) b.className = 'pic'; b.onclick = function () {
      if (b.disabled) return;
      if (i === q.a) { b.classList.add('ok'); beep('ok'); say(q.say || o); setTimeout(function () { box.style.display = 'none'; paused = false; cb(tries === 0); }, 900); [].forEach.call(O.children, function (x) { x.disabled = true; }); }
      else { b.classList.add('no'); b.disabled = true; beep('bad'); tries++; if (tries >= 2) { O.children[q.a].classList.add('ok'); [].forEach.call(O.children, function (x) { x.disabled = true; }); setTimeout(function () { box.style.display = 'none'; paused = false; cb(false); }, 1600); } }
    }; O.appendChild(b); });
    box.style.display = 'flex';
  }
  /* ---------------- the world around the game: drawing only (rules, blocks and platforms below are unchanged) ---------------- */
  var LOOK = new IFLook.Look(renderer); LOOK.onresize = resize;
  function classicLook() { LOOK.env = function () { this.envK = this.k; }; LOOK.onresize = null; renderer.setPixelRatio = function () {}; }   // no reflections; the Classic picture sets its own size
  if (renderer.soft) classicLook();
  /** To the Classic picture in the middle of anything: the game, the answers and the score go on. */
  function toClassic() { if (renderer.soft) return; try { renderer.dispose(); } catch (e) {} pic = IFClassic.swap(canvas); canvas = pic.canvas; renderer = pic.r; LOOK.r = renderer; renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); classicLook(); onCanvas(); resize(); viewButton(); }
  /** The device took 3D away: three.js gets it back by itself if it can, otherwise Classic takes over. */
  function lost3d() { var r = renderer, back = false; canvas.addEventListener('webglcontextrestored', function () { back = true; setTimeout(function () { if (scene && r === renderer) LOOK.env(); }); }, { once: true }); setTimeout(function () { if (!back && r === renderer) toClassic(); }, 1500); }
  var RS = 7; function rr() { RS = (RS * 16807) % 2147483647; return RS / 2147483647; }   // its own dice, so scenery never changes the questions or the course
  function baseScene(pal) {
    if (scene) scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.isLight && o.shadow) o.dispose(); [].concat(o.material || []).forEach(function (m) { if (m.map) m.map.dispose(); }); });   // everything goes back to the graphics card, or it runs out after some games
    scene = new THREE.Scene(); RS = 7; LOOK.sky(scene, pal); return LOOK.sun;
  }
  function put(par, geo, m, x, y, z, s) { var o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (s) { if (s.length) o.scale.set(s[0], s[1], s[2]); else o.scale.setScalar(s); } o.castShadow = o.receiveShadow = true; par.add(o); return o; }
  var LUMP = [0, 1, 2].map(function (i) { return IFLook.lump(1, i * 2.3 + 1, 2); }), ROCK = [0, 1].map(function (i) { return IFLook.lump(1, i * 3 + 5, 1); }), CUBE = new THREE.BoxGeometry(1, 1, 1);
  var BIOME = {
    meadow: { top: 0x74bf55, rock: 0x8c7a68, leaf: [0x3f9d4a, 0x5bb457], blade: [0x7cc95c, 0x9bdc74] },
    desert: { top: 0xe8c987, rock: 0xc08a5a, leaf: [0x4f9a5a, 0x6bb06a], blade: [0xc9b866, 0xb5a858] },
    autumn: { top: 0xb9a24a, rock: 0x7d6a5c, leaf: [0xe0762f, 0xf0a93a], blade: [0xd8a94a, 0xc58a3a] },
    snow: { top: 0xf2f7fd, rock: 0x8d99ab, leaf: [0x2f7f67, 0x3d9478], blade: null }
  };
  function tree(par, kind, b, x, y, z, s) {
    var g = new THREE.Group(), i; g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = rr() * 6; par.add(g);
    if (kind === 'snow') { put(g, new THREE.CylinderGeometry(.16, .24, 1.2, 7), mat(0x6b4a32), 0, .6, 0); for (i = 0; i < 4; i++) { put(g, new THREE.ConeGeometry(1.35 - i * .27, 1.25, 9), mat(b.leaf[i % 2]), 0, 1.4 + i * .68, 0); put(g, new THREE.ConeGeometry(1.08 - i * .23, .62, 9), mat(0xffffff), 0, 1.78 + i * .68, 0); } }
    else if (kind === 'desert') { put(g, new THREE.CapsuleGeometry(.3, 2, 5, 12), mat(b.leaf[0]), 0, 1.3, 0); [-1, 1].forEach(function (d) { put(g, new THREE.CapsuleGeometry(.2, .5, 4, 10), mat(b.leaf[0]), d * .5, 1.2 + d * .2, 0).rotation.z = Math.PI / 2; put(g, new THREE.CapsuleGeometry(.2, .7, 4, 10), mat(b.leaf[0]), d * .78, 1.65 + d * .2, 0); }); put(g, LUMP[0], mat(0xff7fb0), 0, 2.65, 0, .16); }
    else { put(g, new THREE.CylinderGeometry(.15, .27, 1.8, 8), mat(0x74503a), 0, .9, 0); [[0, 2.6, 0, 1.15], [.75, 2.15, .3, .75], [-.7, 2.2, -.35, .72], [.1, 2.1, .8, .62], [-.1, 3.3, .1, .7]].forEach(function (o, k) { put(g, LUMP[k % 3], mat(b.leaf[k % 2]), o[0], o[1], o[2], o[3]); }); }
  }
  /** A floating island with trees, rocks, grass and now and then a little house. */
  function isle(par, kind, x, y, z, r, tufts) {
    var b = BIOME[kind], i, a, d; put(par, ROCK[0], mat(b.rock), x, y - r * .98, z, [r * .96, r * .92, r * .96]); put(par, ROCK[1], mat(new THREE.Color(b.rock).multiplyScalar(.8).getHex()), x + r * .15, y - r * 1.55, z, [r * .55, r * .8, r * .55]); put(par, LUMP[1], mat(b.top), x, y - r * .12, z, [r, r * .2, r]);
    var n = Math.round(r * .9); for (i = 0; i < n; i++) { a = rr() * 6.28; d = r * (.15 + rr() * .6); tree(par, kind, b, x + Math.cos(a) * d, y + r * .03, z + Math.sin(a) * d, .8 + rr() * .7); }
    for (i = 0; i < 3; i++) { a = rr() * 6.28; put(par, ROCK[i % 2], mat(b.rock), x + Math.cos(a) * r * .8, y, z + Math.sin(a) * r * .8, .3 + rr() * .5); }
    if (r > 6 && rr() < .7) { var h = new THREE.Group(); h.position.set(x, y + r * .06, z); h.rotation.y = rr() * 6; par.add(h); put(h, IFLook.rbox(2.6, 1.9, 2.2, .1), mat(0xf4e8d4), 0, .95, 0); var rf = put(h, new THREE.ConeGeometry(2.3, 1.5, 4), mat(kind === 'snow' ? 0x3d6fb0 : 0xc8553d), 0, 2.6, 0); rf.rotation.y = Math.PI / 4; put(h, CUBE, mat(0x7a4c30), 0, .6, 1.12, [.6, 1.2, .08]); [-.85, .85].forEach(function (q) { put(h, CUBE, GLOW, q, 1.15, 1.12, [.5, .5, .08]); }); }
    if (kind === 'meadow' && r > 6) { var f = put(par, new THREE.PlaneGeometry(1.7, 26), FALL, x + r * .5, y - 13, z + r * .86); f.castShadow = false; f.userData.live = true; }
    if (b.blade) for (i = 0; i < r * 9; i++) { a = rr() * 6.28; d = r * Math.sqrt(rr()) * .82; tufts.push([x + Math.cos(a) * d, y + r * .2 * Math.sqrt(1 - d * d / r / r) - r * .12, z + Math.sin(a) * d]); }
  }
  var GLOW = IFLook.mat({ color: 0xffe2a0, emissive: 0xffb84a, emissiveIntensity: .25 });   // windows and lanterns: brighter in the evening
  var FALL = new THREE.MeshBasicMaterial({ transparent: true, opacity: .75, depthWrite: false, side: THREE.DoubleSide, map: IFLook.tex(64, 256, function (x, w, h) { for (var i = 0; i < 260; i++) { x.fillStyle = 'rgba(' + (190 + i % 60) + ',235,255,.35)'; x.fillRect(i * 13 % w, i * 47 % h, 2 + i % 4, 30 + i % 50); } }) });
  /** A sea of soft clouds below the course. */
  function cloudSea(x0, x1, y, z0, z1, n, hole) {
    var m = IFLook.mat({ color: 0xffffff, roughness: 1, envMapIntensity: .9 }), im = new THREE.InstancedMesh(LUMP[0], m, n), M = new THREE.Matrix4(), Qt = new THREE.Quaternion(), i, a, x, z;
    for (i = 0; i < n; i++) { do { x = x0 + rr() * (x1 - x0); z = z0 + rr() * (z1 - z0); } while (hole && Math.hypot(x, z) < hole); a = 4 + rr() * 9; im.setMatrixAt(i, M.compose(new THREE.Vector3(x, y - rr() * 6, z), Qt, new THREE.Vector3(a * 1.6, a * .42, a))); } im.frustumCulled = false; im.userData.live = true; scene.add(im);
  }
  /** Rounded platforms with a lit rim, on rock or a hover base. Collision still uses the same x, y, z, width and depth. */
  function platMesh(w, d, color, kind) {
    var m = new THREE.Mesh(IFLook.rbox(w, .8, d, .16), mat(color, kind === 'kill' ? { emissive: 0xb01212, emissiveIntensity: .8 } : kind === 'pad' ? { emissive: 0x0d6a2c, emissiveIntensity: .7 } : { roughness: .55 }));
    if (kind === 'check' || kind === 'start' || kind === 'finish') { put(m, ROCK[0], mat(0x8c7a68), 0, -1.75, 0, [w * .46, 1.6, d * .46]); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { put(m, new THREE.CylinderGeometry(.09, .11, .8, 8), mat(0xf4e8d4), c[0] * (w / 2 - .25), .75, c[1] * (d / 2 - .25)); put(m, LUMP[0], GLOW, c[0] * (w / 2 - .25), 1.22, c[1] * (d / 2 - .25), .17); }); }
    else if (kind !== 'kill') { put(m, IFLook.rbox(w * .8, .3, d * .8, .1), mat(0x2b3350), 0, -.5, 0); put(m, IFLook.rbox(w * .5, .14, d * .5, .06), GLOW, 0, -.68, 0).castShadow = false; if (kind !== 'answer') put(m, IFLook.rbox(w * .78, .06, d * .78, .03), mat(new THREE.Color(color).lerp(new THREE.Color(0xffffff), .35).getHex()), 0, .39, 0).castShadow = false; }
    if (kind === 'pad') for (var i = 0; i < 2; i++) { var t = put(m, new THREE.TorusGeometry(.8 - i * .35, .07, 6, 28), GLOW, 0, .44, 0); t.rotation.x = Math.PI / 2; }
    IFLook.merge(m, 1e4); m.castShadow = m.receiveShadow = true; return m;
  }
  /** Once a frame: the day moves on as answers are given; water, snow and lamps follow. */
  function lookTick(dt) {
    var g = G, k = g.mode === 'mine' ? g.done / g.total : g.gates.filter(function (x) { return x.passed; }).length / g.gates.length; LOOK.want = Math.min(1, k * 1.05); LOOK.tick(dt, g.player.position);
    GLOW.emissiveIntensity = .25 + 2.6 * LOOK.lamps; FALL.map.offset.y += dt * .7; if (g.snow) g.snow.tick(camera.position, Math.max(0, Math.min(1, g.mode === 'obby' ? (-g.p.z - g.snowFrom) / 25 : LOOK.k * 1.5 - .6)));
  }

  /* ================= WORD MINE ================= */
  var N = 30;
  var VIL = BQVillage({ N: N, CUBE: CUBE, mat: mat, put: put, textPlane: textPlane, picPlane: picPlane, person: makePlayer, shuffle: shuffle, esc: escH, beep: beep, say: say, SAVE: SAVE, persist: persist, isKid: isKid,
    scene: function () { return scene; }, camera: function () { return camera; }, height: heightAt, level: function () { return G ? G.level : LEVEL; }, banks: function () { return KB || []; }, course: function () { return PICK.c; },
    vocab: function (level) { if (!level) return bank(LEVEL).vocab; var c = PICK; PICK = { c: '', u: '' }; var v = bank(level).vocab; PICK = c; return v; },   // with a level: all its courses, whatever unit is chosen
    bag: function () { return G && G.bag || []; }, player: function () { return G.p; }, drop: function (m) { scene.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); },
    still: function () { for (var k in keys) keys[k] = false; joy.x = joy.y = 0; wantJump = wantMine = false; $('#toast').classList.remove('on'); }, changed: function () { if (G && G.mode === 'mine' && !G.over) { updateMineHud(); if (G.done >= G.total) setTimeout(function () { if (G && G.mode === 'mine' && G.done >= G.total && !G.over) finish(); }, 1200); } }, right: helped });
  function startMine(level) {
    var sun = baseScene({ top: 0x3b8de0, horizon: 0xb4dcf5, ground: 0x3f7f9a, clouds: .55, fog: [70, 330], range: 26, az: .8 });
    VIL.close(); var H = [], i, j;
    var seed = Math.random() * 100;
    for (i = 0; i < N; i++) { H.push([]); for (j = 0; j < N; j++) {
      var dx = (i - N / 2) / (N / 2), dz = (j - N / 2) / (N / 2), edge = Math.max(0, 1 - Math.hypot(dx, dz) * 0.95);
      var h = Math.round((1.5 + 2.2 * Math.sin(i * 0.33 + seed) + 1.8 * Math.cos(j * 0.27 + seed * 0.7) + 1.2 * Math.sin((i + j) * 0.18)) * edge + edge * 3);
      H[i].push(Math.max(edge > 0.08 ? 1 : 0, Math.min(8, h))); } }
    VIL.shape(H);
    var tex = { grass: blockTex('#5cb85c', ['#4ca64c', '#6ccc6c', '#58b058'], null), side: blockTex('#8a5a3c', ['#7a4c30', '#9b6a48'], '#5cb85c'), dirt: blockTex('#8a5a3c', ['#7a4c30', '#9b6a48', '#6e4529']), stone: blockTex('#8f96a3', ['#7d8491', '#a2a9b6', '#6f7683']), sand: blockTex('#e8d8a0', ['#dccb8e', '#f0e2b0']) };
    var grassMats = [IFLook.mat({ map: tex.side }), IFLook.mat({ map: tex.side }), IFLook.mat({ map: tex.grass }), IFLook.mat({ map: tex.dirt }), IFLook.mat({ map: tex.side }), IFLook.mat({ map: tex.side })];
    var geo = new THREE.BoxGeometry(1, 1, 1), counts = { grass: 0, dirt: 0, stone: 0, sand: 0 };
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) { var hh = H[i][j]; if (!hh) continue; counts[hh <= 1 ? 'sand' : 'grass']++; for (var y = Math.max(0, hh - 3); y < hh - 1; y++) counts[y < hh - 2 ? 'stone' : 'dirt']++; }
    var inst = { grass: new THREE.InstancedMesh(geo, grassMats, counts.grass), dirt: new THREE.InstancedMesh(geo, IFLook.mat({ map: tex.dirt }), counts.dirt), stone: new THREE.InstancedMesh(geo, IFLook.mat({ map: tex.stone }), counts.stone), sand: new THREE.InstancedMesh(geo, IFLook.mat({ map: tex.sand }), counts.sand) };
    var k = { grass: 0, dirt: 0, stone: 0, sand: 0 }, M = new THREE.Matrix4();
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) { var h2 = H[i][j]; if (!h2) continue;
      M.makeTranslation(i - N / 2 + 0.5, h2 - 0.5, j - N / 2 + 0.5); var tp = h2 <= 1 ? 'sand' : 'grass'; inst[tp].setMatrixAt(k[tp]++, M);
      for (var y2 = Math.max(0, h2 - 3); y2 < h2 - 1; y2++) { var t2 = y2 < h2 - 2 ? 'stone' : 'dirt'; M.makeTranslation(i - N / 2 + 0.5, y2 + 0.5, j - N / 2 + 0.5); inst[t2].setMatrixAt(k[t2]++, M); } }
    var tone = new THREE.Color(); Object.keys(inst).forEach(function (n) { for (var c = 0; c < inst[n].count; c++) { var v = .86 + rr() * .2; inst[n].setColorAt(c, tone.setRGB(v, v, v)); } inst[n].castShadow = inst[n].receiveShadow = true; scene.add(inst[n]); });
    var water = IFLook.water(900, 0x1f86b8, 90); water.position.y = 0.4; scene.add(water); put(scene, new THREE.CircleGeometry(26, 40), mat(0x8fd6d0, { transparent: true, opacity: .45 }), 0, .43, 0).rotation.x = -Math.PI / 2;
    farIslands(geo, grassMats, tex); var blades = [], blooms = []; for (i = 0; i < N; i++) for (j = 0; j < N; j++) if (H[i][j] > 1 && !VIL.taken(i, j)) for (var b0 = 0; b0 < 3; b0++) (rr() < .1 ? blooms : blades).push([i - N / 2 + rr(), H[i][j], j - N / 2 + rr()]);
    scene.add(IFLook.tufts(blades, [0x7ccf62, 0x98dc78, 0x68bb52], .55)); if (blooms.length) scene.add(IFLook.tufts(blooms, [0xffffff, 0xffd84a, 0xff8fb8, 0xb9a0ff], .6, true));
    // trees
    var land = H.map(function (c) { return c.slice(); }), trees = [];   // where the leaves are: the camera never stands inside them
    for (var t = 0; t < 14; t++) { var ti = 3 + (Math.random() * (N - 6) | 0), tj = 3 + (Math.random() * (N - 6) | 0); if (H[ti][tj] < 2 || Math.hypot(ti - N / 2, tj - N / 2) < 5 || VIL.taken(ti, tj, 2)) continue;
      var tr = new THREE.Group(), lf = [mat(0x3b9a48), mat(0x4db157), mat(0x2f8740)], tall = 2 + (t % 2) * .8; put(tr, CUBE, mat(0x74503a), 0, tall / 2, 0, [.5, tall, .5]);
      for (var bx = -2; bx <= 2; bx++) for (var by = 0; by < 4; by++) for (var bz = -2; bz <= 2; bz++) { var rad = by === 3 ? 1 : by === 0 ? 2.3 : 2.5; if (Math.hypot(bx, bz) > rad - rr() * .5 || (!by && !bx && !bz)) continue; if (Math.abs(bx) < 2 && Math.abs(bz) < 2 && by > 0 && by < 2 && (bx || bz) && rr() < .8) continue; put(tr, CUBE, lf[(bx + by + bz + 9) % 3], bx * .58, tall + by * .58, bz * .58, .58); }
      tr.position.set(ti - N / 2 + 0.5, H[ti][tj], tj - N / 2 + 0.5); IFLook.merge(tr, 1e4);
      trees.push({ m: tr, x: tr.position.x, z: tr.position.z, lo: H[ti][tj] + tall - .55, hi: H[ti][tj] + tall + 2.3 }); scene.add(tr); H[ti][tj] += 3; }
    // glowing blocks with the things in them
    var D = VIL.deal(level), Q = D.items, ores = [], gold = blockTex('#ffcf3f', ['#ffe07a', '#f2b632', '#fff2b0'], null);
    var oreMat = IFLook.mat({ map: gold, emissive: 0xffa51e, emissiveIntensity: 0.45, roughness: .3 }), halo = new THREE.SpriteMaterial({ color: 0xffc23d, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, map: IFLook.tex(64, 64, function (x) { var g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }) });
    var used = {};
    for (var q = 0; q < Q.length; q++) {
      for (var tries = 0; tries < 200; tries++) { var oi = 2 + (Math.random() * (N - 4) | 0), oj = 2 + (Math.random() * (N - 4) | 0); if (H[oi][oj] >= 2 && H[oi][oj] === land[oi][oj] && !used[oi + ':' + oj] && !VIL.taken(oi, oj, 0) && Math.hypot(oi - N / 2, oj - N / 2) > 3) break; }
      for (var ux = -2; ux < 3; ux++) for (var uz = -2; uz < 3; uz++) used[(oi + ux) + ':' + (oj + uz)] = 1;
      var ore = new THREE.Mesh(geo, oreMat); ore.position.set(oi - N / 2 + 0.5, H[oi][oj] + 0.5, oj - N / 2 + 0.5); ore.castShadow = true; var hl = new THREE.Sprite(halo); hl.scale.setScalar(3); ore.add(hl); [[.5, .45, .3], [-.45, .5, -.3], [.2, .6, -.45]].forEach(function (c, n) { var cr = put(ore, new THREE.OctahedronGeometry(.2 + n * .05), oreMat, c[0], c[1], c[2], [1, 1.7, 1]); cr.rotation.set(n, n * 2, .4); }); scene.add(ore);
      var tag = textPlane('?', 0.7, 0.7, { bg: '#0b1f3a', color: '#ffcf3f', border: '#ffcf3f', size: 90 }); tag.position.set(ore.position.x, ore.position.y + 1.2, ore.position.z); scene.add(tag);
      ores.push({ mesh: ore, tag: tag, i: oi, j: oj, item: Q[q], done: false }); H[oi][oj] += 1;
    }
    var player = makePlayer(); scene.add(player);
    var p = { x: 0.5, y: H[N / 2][N / 2] + 0.01, z: 0.5, vy: 0, ground: true };
    G = { mode: 'mine', level: level, player: player, p: p, H: H, land: land, trees: trees, ores: ores, gems: 0, total: D.reqs.length, sun: sun, t0: performance.now(), done: 0, book: [], gold: 0, swing: 0, bag: [], village: VIL };
    VIL.move(D.reqs); if (isKid(level)) guide();
    mission(); setTimeout(function () { if (G && G.mode === 'mine' && !G.over && !VIL.who) toast('Welcome! Four people live here, and they need your help. Talk to somebody with a yellow “!”.'); }, 900);
    $('#hint').textContent = 'Talk to the people with a “!” · dig the glowing blocks · E: talk or dig · B: my bag';
    updateMineHud();
  }
  /** Kids: a light beam on every glowing block and an arrow over the head that shows where to go next. */
  function guide() {
    var bm = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, map: IFLook.tex(8, 64, function (x, w, h) { var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#000'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, w, h); }) });
    G.ores.forEach(function (o) { var b = new THREE.Mesh(new THREE.CylinderGeometry(.3, .4, 7, 14, 1, true), bm); b.position.y = 4; o.mesh.add(b); });
    var s = new THREE.Shape(); [[0, .62], [.46, 0], [.17, 0], [.17, -.5], [-.17, -.5], [-.17, 0], [-.46, 0]].forEach(function (p, i) { s[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
    var ar = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .14, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }), new THREE.MeshBasicMaterial({ color: 0xff7a2a })); ar.geometry.rotateX(-Math.PI / 2); G.arrow = ar; scene.add(ar);
  }
  function guideTick(near) {
    var p = G.p, best = 1e9, to = VIL.goal(p); if (!to) G.ores.forEach(function (o) { if (o.done) return; var d = Math.hypot(o.mesh.position.x - p.x, o.mesh.position.z - p.z); if (d < best) { best = d; to = o.mesh.position; } });
    G.arrow.visible = !!to && !near && !VIL.who; if (to) { G.arrow.position.set(p.x, p.y + 2.75 + Math.sin(performance.now() / 220) * .07, p.z); G.arrow.rotation.y = Math.atan2(-(to.x - p.x), -(to.z - p.z)); }
  }
  /** Block islands on the horizon, so the sea does not look empty. */
  function farIslands(geo, mats, tex) {
    var L = [], S = []; [[-62, -70, 9], [58, -84, 11], [-92, 24, 10], [84, 40, 9], [6, 96, 10], [18, -130, 14]].forEach(function (o, q) { for (var i = -o[2]; i <= o[2]; i++) for (var j = -o[2]; j <= o[2]; j++) { var e = 1 - Math.hypot(i, j) / o[2]; if (e <= 0) continue; var h = Math.round(e * (7 + q % 3 * 3) + 1.6 * Math.sin(i * .8 + q) + 1.3 * Math.cos(j * .7 + q)); if (h > 0) { L.push([o[0] + i * 2, h * 2, o[1] + j * 2]); if (h > 1) S.push([o[0] + i * 2, h * 2 - 2, o[1] + j * 2]); } } });
    [[L, mats], [S, IFLook.mat({ map: tex.stone })]].forEach(function (d) { var im = new THREE.InstancedMesh(geo, d[1], d[0].length), M = new THREE.Matrix4(); d[0].forEach(function (p, i) { M.makeScale(2, 2, 2).setPosition(p[0], p[1] - 1.4, p[2]); im.setMatrixAt(i, M); }); scene.add(im); });
  }
  /** The pickaxe swings three times, the block opens, and there is something in it for the bag. */
  function dig(o) {
    if (G.digging) return; G.digging = o; var n = 0, g = G; G.player.rotation.y = Math.atan2(-(o.mesh.position.x - G.p.x), -(o.mesh.position.z - G.p.z));
    var hit = function () {
      if (G !== g || G.over) return; n++; G.swing = 1; beep('dig'); burst(o.mesh.position, 0xffcf3f); o.mesh.scale.setScalar(1 - n * .12); if (n < 3) return setTimeout(hit, 230);
      setTimeout(function () { if (G !== g) return; G.digging = null; o.done = true; burst(o.mesh.position, 0xffcf3f); scene.remove(o.tag); scene.remove(o.mesh); G.H[o.i][o.j] -= 1; G.bag.push(o.item); beep('gem'); found(o); updateMineHud(); }, 200);
    }; hit();
  }
  /** What was in the block rises out of it for a moment: a picture for the young learners, a label for everybody else. */
  function found(o) {
    var x = o.item, m = x.img ? picPlane(x.img, 1.3, '#ffcf3f') : textPlane(x.w, 2, .62, { bg: x.stone ? '#e9edf3' : '#fffdf7', border: x.stone ? '#8f96a3' : '#c9a24e', size: 60 }); m.position.copy(o.mesh.position); m.position.y += .6; scene.add(m); G.pop = { m: m, t: 0 };
    toast(x.stone ? 'A word stone for your bag: ' + x.w : 'In your bag: ' + x.w); say(x.w);
  }
  /** Somebody got the right thing. first: nothing wrong was given before it. Asking "Can you explain?" is free. */
  function helped(r, first) {
    G.done++; var kid = isKid(G.level); G.bag = G.bag.filter(function (x) { return x !== r.item; }); if (kid || first) G.gems++; if (kid && first) G.gold++; if (r.item.img) { G.book.push({ w: r.item.w, src: r.item.img }); IFPic.mark(G.level, r.q); }
    burst(new THREE.Vector3(G.p.x, G.p.y + 1.6, G.p.z), 0xffcf3f); beep('gem'); var was = G.goal; if (G.goal && G.gems >= G.goal && G.gems < G.total) { mission(); toast('Mission complete: ' + was + ' gems! Next: ' + G.goal + ' gems.'); } else toast(kid || first ? 'You win a gem!' : 'Well done! A gem is for the first thing you give.');
    updateMineHud();
  }
  function heightAt(x, z) { var i = Math.floor(x + N / 2), j = Math.floor(z + N / 2); if (i < 0 || j < 0 || i >= N || j >= N) return -5; return G.H[i][j]; }
  function updateMineHud() { hud('<span>⛏ ' + G.level + '</span><span aria-label="Gems">💎 ' + G.gems + ' / ' + G.total + '</span><span>🏠 ' + G.done + ' built</span>'); var b = $('#bag'); b.hidden = false; b.innerHTML = '🎒 My bag <b>' + G.bag.length + '</b>'; }
  function stepMine(dt) {
    var p = G.p, sp = G.digging || VIL.who ? 0 : 5.2, mv = moveVec();
    var nx = p.x + mv.x * sp * dt, nz = p.z + mv.z * sp * dt;
    // walls: a block more than half a block above the feet stops you; one step up happens by itself
    var hx = heightAt(nx, p.z), hz = heightAt(p.x, nz), up = p.y < .5 && p.ground ? 1 : 0.55;   // out of the shallow water onto the sand by itself
    if (hx <= p.y + up) { if (hx > p.y && p.ground) p.y = hx; p.x = nx; }
    if (hz <= p.y + up) { if (hz > p.y && p.ground) p.y = hz; p.z = nz; }
    VIL.push(p); var g = heightAt(p.x, p.z);
    if (wantJump && p.ground && !VIL.who) { p.vy = 8.2; p.ground = false; beep('jump'); }
    p.vy -= 24 * dt; p.y += p.vy * dt;
    if (p.y <= g) { p.y = g; p.vy = 0; p.ground = true; } else p.ground = false;
    if (p.y < -3) { p.x = 0.5; p.z = 0.5; p.y = heightAt(0.5, 0.5) + 2; toast('Splash! Back to the middle.'); }
    // the nearest glowing block or person
    var near = null, best = 9, who = VIL.near(p);
    G.ores.forEach(function (o) { if (o.done) return; var d = Math.hypot(o.mesh.position.x - p.x, o.mesh.position.z - p.z), dy = Math.abs(o.mesh.position.y - (p.y + 0.5)); if (d < 2.3 && dy < 2 && d < best) { best = d; near = o; } o.tag.lookAt(camera.position); o.mesh.rotation.y += dt * 0.4; });
    if (who && near && best <= who.d) who = null; var busy = G.digging || VIL.who, act = $('#mine'), name = who ? 'Talk' : 'Dig'; $('#act').style.display = (near || who) && !busy ? 'block' : 'none'; if (act.dataset.a !== name) { act.dataset.a = name; act.textContent = name; }
    if (G.arrow) guideTick(near || who); if (wantMine && !busy) { if (who) VIL.meet(who.v); else if (near) dig(near); }
    if (G.pop) { var q = G.pop; q.t += dt; q.m.position.y += dt * (q.t < .7 ? 1.7 : 0); q.m.lookAt(camera.position); if (q.t > 2.2) { scene.remove(q.m); G.pop = null; } }
    wantMine = false; wantJump = false;
  }

  /* ================= GRAMMAR OBBY ================= */
  var PALETTE = [0xff7a59, 0x4cc76a, 0x3d8bfd, 0xb98cff, 0xffc23d, 0xff5ca8];
  var ANS_COL = [0xff4f6d, 0x3d8bfd, 0x22c55e], ANS_L = ['A', 'B', 'C'], ANS_CSS = ['#ff4f6d', '#3d8bfd', '#22c55e'];
  function qPanel(g) {
    var el = $('#qpanel'); if (!el) return;
    if (!g) { el.style.display = 'none'; return; }
    var here = !g.q.kid || g.announced || g.missed; if (!here) { el.style.display = 'none'; el.dataset.g = ''; return; }   // kids: the big pictures come at the checkpoint, so they never hide the jumps
    if (el.dataset.g === String(G.gates.indexOf(g))) return; el.dataset.g = G.gates.indexOf(g);
    el.className = g.q.kid ? 'kid' + (g.q.cards[0].img ? ' pics' : '') : ''; if (g.q.kid) return kidPanel(el, g);
    el.innerHTML = '<div class="qq">' + (G.gates.indexOf(g) + 1) + '. ' + escH(g.q.q) + '</div><div class="qa">' + g.q.opts.map(function (o, k) { return '<button type="button" data-k="' + k + '" style="background:' + ANS_CSS[k % 3] + '"><b>' + ANS_L[k] + '</b> ' + escH(o) + '</button>'; }).join('') + '</div><div class="qh">Tap an answer (or press 1, 2, 3) — or jump onto the platform with the same colour</div>';
    el.style.display = 'block';
    [].forEach.call(el.querySelectorAll('button'), function (b) { b.onclick = function (e) { e.stopPropagation(); pickAnswer(g, +b.dataset.k); }; b.onpointerdown = function (e) { e.stopPropagation(); }; });
  }
  /** The same question for the kids: pictures at least 100 px high, a speaker when there is a recording. */
  function kidPanel(el, g) {
    var q = g.q; IFPic.mark(q.kid, q); el.innerHTML = (q.img ? '<img class="big" src="' + escH(q.img) + '" alt="">' : '') + '<div class="kb"><div class="kt"><div class="qq"><small>' + escH(q.label) + '</small>' + escH(q.ask).replace(/___/g, '<u>&emsp;&emsp;</u>') + '</div><button type="button" class="ks" hidden aria-label="Listen">🔊</button></div><div class="qa">' + q.cards.map(function (c, k) { return '<button type="button" data-k="' + k + '" style="--c:' + ANS_CSS[k % 3] + '"' + (c.img ? ' aria-label="Picture ' + ANS_L[k] + '"' : '') + '><b>' + ANS_L[k] + '</b>' + (c.img ? '<img src="' + escH(c.img) + '" alt="">' : '') + (c.img && q.t !== 'clue' ? '' : '<span>' + escH(c.w) + '</span>') + '</button>'; }).join('') + '</div></div>';
    el.style.display = 'flex'; var say1 = q.t === 'find' || q.t === 'listen' ? q.say : q.ask, sp = el.querySelector('.ks');
    IFPic.canSay(say1).then(function (y) { if (!y) return; sp.hidden = false; sp.onclick = function (e) { e.stopPropagation(); IFPic.say(say1); }; if (q.t === 'listen' || q.t === 'find') IFPic.say(say1); });
    [].forEach.call(el.querySelectorAll('.qa button'), function (b) { b.onclick = function (e) { e.stopPropagation(); pickAnswer(g, +b.dataset.k); }; });
    el.onpointerdown = function (e) { e.stopPropagation(); };
  }
  /** Tapping an answer: the player jumps onto that answer's platform (right → it stays; wrong → it falls). */
  addEventListener('keydown', function (e) { if (!G || G.mode === 'mine' || paused) return; var k = '123'.indexOf(e.key); if (k < 0) return; var g = G.gates.filter(function (x) { return !x.passed; })[0]; if (g) pickAnswer(g, k); });
  function pickAnswer(g, k) {
    if (!G || G.mode === 'mine' || g.passed) return;
    if (G.mode === 'tower' && G.p.on !== g.cp && !(g.q.kid && g.announced)) return toast('Climb to the green checkpoint first, then choose your answer.');   // the climb itself can't be skipped
    var A = g.answers[k]; if (!A || A.gone) return;
    var p = G.p; p.cp = { x: g.cp.x, y: g.cp.y, z: g.cp.z }; g.announced = true;
    p.x = A.x; p.z = A.z; p.y = A.y + 2.2; p.vy = 2; p.ground = false; p.on = null; beep('jump');
  }
  function escH(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function startObby(level) {
    baseScene({ top: 0x2f86e0, horizon: 0xb8ddf8, ground: 0xc6def0, clouds: .55, fog: [70, 300], range: 30, az: .9 });
    var plats = [], signs = [], Q = questions(level, 8, true), z = 0, x = 0, y = 0;
    var add = function (px, py, pz, w, d, color, kind) { var m = platMesh(w, d, color, kind); m.position.set(px, py - 0.4, pz); m.castShadow = m.receiveShadow = true; scene.add(m); var P = { m: m, x: px, y: py, z: pz, w: w, d: d, kind: kind || 'plain', base: px, phase: Math.random() * 6 }; plats.push(P); return P; };
    var start = add(0, 0, 0, 8, 8, 0xeef2f8, 'start');
    var startSign = textPlane('IF Grammar Obby · ' + level + ' — jump onto the right answer!', 7, 1.4, { size: 40 }); startSign.position.set(0, 3.2, -3.8); scene.add(startSign);
    z = -4;
    var gates = [];
    Q.forEach(function (q, qi) {
      var hops = 3 + (qi % 2);
      for (var h = 0; h < hops; h++) {
        var after = qi > 0 && h === 0;   // the platform after a question: wide and close, so it is an easy jump from the left and the right answer too
        z -= after ? 3.4 : 4.6; x = Math.max(-4, Math.min(4, x + (Math.random() * 4 - 2))); y = Math.max(0, Math.min(5, y + (Math.random() < 0.5 ? 0.6 : -0.3)));
        var mvng = qi > 1 && h === 1 && Math.random() < 0.6;
        add(after ? 0 : x, y, z - 1.5, after ? 10 : 3, 3, PALETTE[(qi + h) % PALETTE.length], mvng ? 'move' : 'plain'); z -= 1.5;
      }
      z -= 4.5; var cp = add(0, y, z - 2, 9, 4, 0x2f9e57, 'check'); cp.gate = qi; z -= 4;
      var flag = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.4, 0.15), mat(0xffffff)); flag.position.set(-4, y + 1.2, cp.z); scene.add(flag);
      var cloth = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.05), mat(0xc9a24e)); cloth.position.set(-3.5, y + 2.1, cp.z); scene.add(cloth);
      z -= 3.8; var row = z;   // near enough to jump onto an answer from the checkpoint
      var sign = textPlane((qi + 1) + '. ' + q.q, 12, 2.4, { size: 46 }); sign.position.set(0, y + 5.4, row - 1.6); scene.add(sign); signs.push(sign); if (q.img) { var big = picPlane(q.img, 4.6, '#c9a24e'); big.position.set(0, y + 9, row - 1.7); scene.add(big); }
      // each answer has its own colour and letter (A red, B blue, C green), the same as the panel at the bottom of the screen
      var answers = q.opts.map(function (o, k) { var A = add((k - (q.opts.length - 1) / 2) * 4.6, y, row - 1.5, 3.6, 3, ANS_COL[k % 3], 'answer'); A.correct = k === q.a; A.gate = qi;
        var lab = answerPlane(q, k, 4.4, 1.5, 52); lab.position.set(A.x, y + (q.cards && q.cards[k].img ? 2.9 : 2.1), A.z + (q.cards && q.cards[k].img ? -1.7 : 1.2)); scene.add(lab); A.label = lab; return A; });
      gates.push({ q: q, cp: cp, answers: answers, missed: false, passed: false });
      z = row - 3; x = 0;
    });
    z -= 3.4; var fin = add(0, y, z - 3, 10, 6, 0xffcf3f, 'finish');
    var trophy = new THREE.Group(), cup = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.4, 1.2, 8), mat(0xffcf3f, { emissive: 0x6b4a00 })); cup.position.y = 1.6; trophy.add(cup);
    var stand = new THREE.Mesh(new THREE.BoxGeometry(1, 0.6, 1), mat(0x0b1f3a)); stand.position.y = 0.6; trophy.add(stand); trophy.position.set(0, y, fin.z); scene.add(trophy);
    var player = makePlayer(); scene.add(player);
    var p = { x: 0, y: 0.01, z: 1, vy: 0, ground: true, on: null, cp: { x: 0, y: 0.5, z: 1 } };
    // islands along the way: a new place every two questions (meadow, desert, autumn, snow)
    var land = new THREE.Group(), T = {}, far = -z + 20, kinds = ['meadow', 'desert', 'autumn', 'snow'], gz = gates.map(function (g) { return -g.cp.z; }); scene.add(land); for (var li = 0; li * 13 < far; li++) { var lz = li * 13 - 4, qn = gz.filter(function (v) { return v < lz; }).length, kd = kinds[Math.min(3, qn >> 1)], sd = li % 2 ? 1 : -1; isle(land, kd, sd * (17 + rr() * 9), -5 - rr() * 5, -lz, 5 + rr() * 5, T[kd] = T[kd] || []); if (li % 3 === 0) isle(land, kd, -sd * (38 + rr() * 16), -2 + rr() * 9, -lz - 6, 7 + rr() * 5, []); }
    IFLook.merge(land, 70); Object.keys(T).forEach(function (k) { if (T[k].length) scene.add(IFLook.tufts(T[k], BIOME[k].blade, .8)); }); cloudSea(-150, 150, -24, -far - 120, 90, 190); var snow = IFLook.snow(900); scene.add(snow.mesh);
    G = { snow: snow, snowFrom: gz[5] || 1e9, mode: 'obby', level: level, player: player, p: p, plats: plats, gates: gates, falls: 0, right: 0, t0: performance.now(), trophy: trophy, fin: fin };
    setTimeout(function () { if (G && G.mode === 'obby' && !G.over) toast('Welcome to the Grammar Obby! Run, jump, and land on the right answer. There are ' + G.gates.length + ' questions on the way to the trophy.'); }, 900);
    $('#hint').textContent = 'Read the sign, then jump onto the platform with the right answer · Space to jump · drag to look around';
    updateObbyHud();
  }
  function updateObbyHud() { var passed = G.gates.filter(function (g) { return g.passed; }).length;
    if (G.mode === 'tower') return hud('<span>🗼 Tower Climb · ' + G.level + '</span><span>✅ ' + G.right + ' / ' + G.gates.length + '</span><span>🪙 ' + G.got + '</span><span>⬆ ' + Math.max(0, Math.round(G.p.y)) + ' / ' + Math.round(G.top) + ' m</span><span>💥 ' + G.falls + '</span>');
    hud('<span>🏃 Grammar Obby · ' + G.level + '</span><span>✅ ' + G.right + ' / ' + G.gates.length + '</span><span>⏱ ' + Math.round((performance.now() - G.t0) / 1000) + 's</span><span>💥 ' + G.falls + '</span>'); }
  function stepObby(dt, t) {
    var p = G.p, sp = 6.4, mv = moveVec();
    G.plats.forEach(function (P) { if (P.kind === 'move') { var nx = P.base + Math.sin(t * 1.4 + P.phase) * 2.2; if (p.on === P) p.x += nx - P.x; P.x = nx; P.m.position.x = nx; }
      if (P.dropping) { P.vy = (P.vy || 0) - 20 * dt; P.y += P.vy * dt; P.m.position.y = P.y - 0.4; if (P.label) P.label.position.y = P.y + 1.3; } });
    p.x += mv.x * sp * dt; p.z += mv.z * sp * dt;
    if (wantJump && p.ground) { p.vy = 9.4; p.ground = false; p.on = null; beep('jump'); }
    p.vy -= 24 * dt; var oldY = p.y; p.y += p.vy * dt;
    p.ground = false; var landed = null;
    if (p.vy <= 0) G.plats.forEach(function (P) {
      if (P.gone) return;
      if (Math.abs(p.x - P.x) <= P.w / 2 + 0.2 && Math.abs(p.z - P.z) <= P.d / 2 + 0.2 && oldY >= P.y - 0.05 && p.y <= P.y + 0.01) { landed = P; }
    });
    if (landed) { p.y = landed.y; p.vy = 0; p.ground = true; if (p.on !== landed) onLand(landed); p.on = landed; } else p.on = null;
    if (p.y < (isKid(G.level) ? p.cp.y - 8 : G.mode === 'tower' ? p.cp.y - 18 : -25)) { G.falls++; beep('fall'); p.x = p.cp.x; p.y = p.cp.y + 0.5; p.z = p.cp.z; p.vy = 0; toast('Back to the last checkpoint!'); updateObbyHud(); }
    G.trophy.rotation.y += dt;
    if (G.coins) for (var ci = G.coins.length - 1; ci >= 0; ci--) { var co = G.coins[ci]; co.rotation.z += dt * 3; if (Math.abs(co.position.x - p.x) < 0.9 && Math.abs(co.position.z - p.z) < 0.9 && Math.abs(co.position.y - (p.y + 1)) < 1.2) { scene.remove(co); G.coins.splice(ci, 1); G.got++; beep('gem'); updateObbyHud(); } }
    qPanel(G.gates.filter(function (g) { return !g.passed; })[0] || null);
    if (Math.random() < 0.05) updateObbyHud();
    wantJump = false; wantMine = false;
  }
  function onLand(P) {
    var p = G.p;
    if (P.kind === 'kill') { G.falls++; beep('fall'); burst(new THREE.Vector3(p.x, p.y + 0.5, p.z), 0xff3b3b); toast('Ouch! Red bricks send you back to the checkpoint.'); p.x = p.cp.x; p.y = p.cp.y + 0.5; p.z = p.cp.z; p.vy = 0; p.on = null; updateObbyHud(); return; }
    if (P.kind === 'pad') { p.vy = 15; p.ground = false; beep('jump'); return; }
    if (P.kind === 'check') { p.cp = { x: P.x, y: P.y, z: P.z }; var g = G.gates[P.gate]; if (g && !g.announced) { g.announced = true; toast(g.q.kid ? 'Checkpoint! Tap your answer or jump on it.' : 'Checkpoint ✓ Read the question on the sign!'); if (!g.q.kid) say(g.q.q.replace(/___/g, 'blank')); } }
    if (P.kind === 'answer') {
      var gate = G.gates[P.gate];
      if (P.correct) { if (!gate.passed) { gate.passed = true; if (!gate.missed) G.right++; beep('ok'); burst(new THREE.Vector3(P.x, P.y + 0.5, P.z), 0x4cc76a); say(gate.q.say || ''); toast(gate.missed ? (gate.q.kid ? 'Good try. You found it!' : 'Correct — keep going!') : '✅ Correct! ' + (function () { var d = G.gates.filter(function (g) { return g.passed; }).length, n = G.gates.length; return d >= n ? 'That was the last one. Run to the trophy!' : d + ' of ' + n + ' done.'; })()); P.m.material = mat(0x4cc76a); p.cp = { x: P.x, y: P.y, z: P.z }; updateObbyHud(); } }
      else { gate.missed = true; P.m.material = mat(0xd64545); beep('bad'); toast(gate.q.kid ? 'Oops! Look again and choose another one.' : '✗ Wrong — it falls!'); if (gate.q.kid) { var wb = $('#qpanel [data-k="' + gate.answers.indexOf(P) + '"]'); if (wb) wb.disabled = true; } setTimeout(function () { P.dropping = true; P.gone = true; }, 350); }
    }
    if (P.kind === 'finish' && !G.over) finish();
  }

  /* ================= TOWER CLIMB (an obby tower) =================
     A spiral of stages around a central tower: jump up the colourful blocks, avoid the red kill bricks (they send
     you back to the last checkpoint), bounce on the green jump pads, collect coins, and at each checkpoint floor
     jump onto the right answer to unlock the next part of the climb. */
  function startTower(level) {
    var kid = isKid(level);
    baseScene({ top: 0x2f7fdc, horizon: 0xb8daf6, ground: 0x4d90a8, clouds: .5, fog: [90, 460], range: 30, az: .8 });
    var plats = [], coins = [], Q = questions(level, kid ? 6 : 8, true), ang = 0, y = 0, R = 9, gates = [];
    var add = function (px, py, pz, w, d, color, kind) { var m = platMesh(w, d, color, kind); m.position.set(px, py - 0.4, pz); m.castShadow = m.receiveShadow = true; scene.add(m); var P = { m: m, x: px, y: py, z: pz, w: w, d: d, kind: kind || 'plain', base: px, phase: Math.random() * 6 }; plats.push(P); return P; };
    // the tower core and a base island
    var core = new THREE.Mesh(new THREE.BoxGeometry(5, 1, 5), IFLook.mat({ map: IFLook.tex(256, 256, function (x, w, h) { x.fillStyle = '#e9dfcc'; x.fillRect(0, 0, w, h); for (var a = 0; a < 8; a++) for (var b = 0; b < 4; b++) { x.fillStyle = (a * 7 + b * 3) % 5 ? 'rgba(120,95,70,.10)' : 'rgba(120,95,70,.2)'; x.fillRect(b * 64 + (a % 2) * 32 + 2, a * 32 + 2, 60, 28); } [64, 192].forEach(function (c) { x.fillStyle = '#fff8ea'; x.fillRect(c - 30, 70, 60, 104); x.fillStyle = '#28446a'; x.fillRect(c - 23, 78, 46, 90); x.fillStyle = 'rgba(160,205,240,.55)'; x.fillRect(c - 23, 78, 20, 90); x.fillStyle = '#fff8ea'; x.fillRect(c - 3, 78, 6, 90); x.fillRect(c - 23, 118, 46, 5); }); }, { repeat: [1, (Q.length * 7 + 14) / 5] }) })); core.scale.y = (Q.length * 7 + 14); core.castShadow = core.receiveShadow = true; core.position.set(0, core.scale.y / 2 - 6, 0); scene.add(core);
    for (var s = 0; s < Q.length * 7 + 10; s += 3) { var st = new THREE.Mesh(IFLook.rbox(5.5, 0.42, 5.5, 0.12), mat(PALETTE[(s / 3) % PALETTE.length])); st.position.set(0, s - 4, 0); scene.add(st); }
    add(0, 0, R, 8, 6, 0xeef2f8, 'start');
    var sign0 = textPlane('IF Tower Climb · ' + level + ' — climb to the top!', 7, 1.4, { size: 40 }); sign0.position.set(0, 3.2, R - 2.6); scene.add(sign0);
    var at = function (a, r) { return { x: Math.sin(a) * r, z: Math.cos(a) * r }; };
    Q.forEach(function (q, qi) {
      var hops = kid ? 4 : 5 + (qi % 2);
      for (var h = 0; h < hops; h++) {
        ang += 0.42; y += kid ? 0.7 : 0.9; var P = at(ang, R + (h % 2 ? 1.2 : -0.6));
        var roll = Math.random(), kind = 'plain';
        if (!kid && qi > 0 && h === 2 && roll < 0.35) kind = 'move';
        if (h === hops - 2 && roll > 0.7) kind = 'pad';
        var B = add(P.x, y, P.z, kind === 'pad' ? 2.4 : 2.8, kind === 'pad' ? 2.4 : 2.8, kind === 'pad' ? 0x22c55e : PALETTE[(qi * 3 + h) % PALETTE.length], kind);
        if (kind === 'pad') y += 2.2;                                                      // the pad throws you up to the next stage
        // a kill brick next to (not on) the path
        if ((!kid || qi > 1) && h === 1) { var K = at(ang + 0.2, R + 3.2); add(K.x, y + 0.2, K.z, 2, 2, 0xff3b3b, 'kill'); }
        if (h % 2 === 0) { var c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 16), mat(0xffcf3f, { emissive: 0x6b4a00 })); c.rotation.x = Math.PI / 2; c.position.set(P.x, y + 1.3, P.z); scene.add(c); coins.push(c); }
      }
      // checkpoint floor with the question and three answer pads
      ang += 0.55; y += 0.9; var C = at(ang, R + 0.4);
      var cp = add(C.x, y, C.z, 5, 5, 0x2f9e57, 'check'); cp.gate = qi;
      var flag = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.4, 0.15), mat(0xffffff)); flag.position.set(C.x + 2, y + 1.2, C.z); scene.add(flag);
      var cloth = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.05), mat(0xc9a24e)); cloth.position.set(C.x + 2.5, y + 2.1, C.z); scene.add(cloth);
      var S0 = at(ang + 0.25, R - 3.6), sign = textPlane((qi + 1) + '. ' + q.q, 7, 1.8, { size: 44 }); sign.position.set(S0.x, y + 4.2, S0.z); sign.lookAt(S0.x * 3, y + 4.2, S0.z * 3); scene.add(sign); if (q.img) { var big = picPlane(q.img, 3, '#c9a24e'); big.position.set(S0.x, y + 6.7, S0.z); big.lookAt(S0.x * 3, y + 6.7, S0.z * 3); scene.add(big); }
      // answer pads side by side across the path (inner, middle, outer), all one jump from the checkpoint; behind them a
      // walkway one step up, reachable from whichever pad is right, leads on to the next part of the climb
      ang += 0.5; y += 0.4; var n3 = q.opts.length, RAD = [R - 2.4, R + 0.4, R + 3.2];
      var answers = q.opts.map(function (o, k) { var A0 = at(ang, RAD[k] != null ? RAD[k] : R), A = add(A0.x, y, A0.z, 2.4, 2.4, ANS_COL[k % 3], 'answer'); A.correct = k === q.a; A.gate = qi;
        var lab = answerPlane(q, k, 2.6, 1.0, 50), hi = q.cards && q.cards[k].img; if (hi) lab.scale.setScalar(.72); lab.position.set(A.x, y + (hi ? 3.2 : 1.8), A.z); lab.lookAt(A.x * 2, y + 1.8, A.z * 2); scene.add(lab); A.label = lab; return A; });
      gates.push({ q: q, cp: cp, answers: answers, missed: false, passed: false });
      ang += 0.36; var wy = y + 1.0;
      [R - 2.4, R - 0.4, R + 1.6, R + 3.4].forEach(function (r) { var W0 = at(ang, r); add(W0.x, wy, W0.z, 2.4, 2.4, 0xdfe7f3, 'walk'); });
      y = wy;
    });
    ang += 0.5; y += 1; var F = at(ang, R), fin = add(F.x, y, F.z, 6, 6, 0xffcf3f, 'finish');
    var trophy = new THREE.Group(), cup = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.4, 1.2, 8), mat(0xffcf3f, { emissive: 0x6b4a00 })); cup.position.y = 1.6; trophy.add(cup);
    var stand = new THREE.Mesh(new THREE.BoxGeometry(1, 0.6, 1), mat(0x0b1f3a)); stand.position.y = 0.6; trophy.add(stand); trophy.position.set(F.x, y, F.z); scene.add(trophy);
    var player = makePlayer(); scene.add(player);
    var p = { x: 0, y: 0.01, z: R + 1, vy: 0, ground: true, on: null, cp: { x: 0, y: 0.5, z: R + 1 } };
    // the tower stands on an island town in the sea, with clouds around the climb
    var top = Q.length * 7 + 8, land = new THREE.Group(), tf = []; scene.add(land); var sea = IFLook.water(1600, 0x1f86b8, 150); sea.position.y = -9; scene.add(sea); scene.add(IFLook.hills(330, 60, 0x5a9a62, 0xb5c4b8, 3)); isle(land, 'meadow', 0, -7, 0, 30, tf);
    for (var hs = 0; hs < 26; hs++) { var ha = hs / 26 * 6.283, hr = 13 + (hs % 3) * 4.2, H1 = new THREE.Group(), wide = 2.4 + rr() * 1.6, hh = 2.2 + rr() * 3; H1.position.set(Math.cos(ha) * hr, -5.9 - (hr / 30) * 2.6, Math.sin(ha) * hr); H1.rotation.y = -ha; land.add(H1); put(H1, IFLook.rbox(wide, hh + 2, wide, .1), mat([0xf4e8d4, 0xf2c6a8, 0xcfe0ea, 0xf0dc9a][hs % 4]), 0, hh / 2 - 1, 0); put(H1, new THREE.ConeGeometry(wide * .86, 1.7, 4), mat([0xc8553d, 0x3d6fb0, 0x8a5a9a][hs % 3]), 0, hh + .85, 0).rotation.y = Math.PI / 4; [[wide / 2 + .02, 0], [-wide / 2 - .02, 0], [0, wide / 2 + .02], [0, -wide / 2 - .02]].forEach(function (f) { put(H1, CUBE, GLOW, f[0], hh * .6, f[1], [f[0] ? .08 : .6, .7, f[0] ? .6 : .08]); }); }
    for (var fi = 0; fi < 12; fi++) { var fa = fi * 2.4; isle(land, ['meadow', 'autumn', 'snow'][Math.min(2, fi >> 2)], Math.cos(fa) * (32 + rr() * 26), 4 + fi / 12 * top, Math.sin(fa) * (32 + rr() * 26), 4 + rr() * 4, []); }
    var crown = put(scene, new THREE.ConeGeometry(4.4, 6, 4), mat(0x3d6fb0), 0, core.scale.y - 3, 0); crown.rotation.y = Math.PI / 4; IFLook.merge(land, 1e4); scene.add(IFLook.tufts(tf, BIOME.meadow.blade, .9)); cloudSea(-120, 120, top * .4, -120, 120, 26, 40); cloudSea(-120, 120, top * .85, -120, 120, 26, 40); var snow = IFLook.snow(700); scene.add(snow.mesh);
    G = { snow: snow, mode: 'tower', level: level, player: player, p: p, plats: plats, gates: gates, falls: 0, right: 0, coins: coins, got: 0, t0: performance.now(), trophy: trophy, fin: fin, top: y };
    setTimeout(function () { if (G && G.mode === 'tower' && !G.over) toast('Welcome to the Tower Climb! Red bricks send you back. Green pads bounce you up. Answer at every checkpoint: there are ' + G.gates.length + ' on the way to the top.'); }, 900);
    $('#hint').textContent = 'Climb the tower · red bricks send you back · green pads bounce you up · answer at every checkpoint';
    updateObbyHud();
  }

  /* ---------------- shared: movement, particles, camera, finish ---------------- */
  function moveVec() {
    var f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y, r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
    var len = Math.hypot(f, r); if (len > 1) { f /= len; r /= len; }
    var fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    return { x: fx * f + rx * r, z: fz * f + rz * r, len: Math.min(1, len) };
  }
  var parts = [];
  function burst(pos, color) { for (var i = 0; i < 18; i++) { var m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), mat(color)); m.position.copy(pos); m.userData.v = new THREE.Vector3((Math.random() - 0.5) * 6, Math.random() * 6 + 2, (Math.random() - 0.5) * 6); m.userData.life = 1; scene.add(m); parts.push(m); } }
  function finish() {
    VIL.close(); $('#bag').hidden = true;
    G.over = true; paused = true; beep('win');
    var secs = Math.round((performance.now() - G.t0) / 1000), key = G.mode + ':' + G.level, score = G.mode === 'mine' ? (isKid(G.level) ? G.gold : G.gems) : G.right, total = G.mode === 'mine' ? G.total : G.gates.length;
    var best = SAVE[key] || 0, isBest = score > best; if (isBest) { SAVE[key] = score; persist(); }
    var stars = score >= total * 0.9 ? 3 : score >= total * 0.6 ? 2 : score >= total * 0.3 ? 1 : 0;
    var box = $('#q'); $('#qk').textContent = G.mode === 'mine' ? 'The village is ready' : G.mode === 'tower' ? 'You reached the top!' : 'Course complete';
    $('#qt').innerHTML = '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '<br>' + (G.mode === 'mine' && isKid(G.level) ? '💎 ' + G.gems + ' gems · ' + score + ' right the first time' : G.mode === 'mine' ? '💎 ' + score + ' gems out of ' + total + ' · 🏠 ' + G.done + ' built' : '✅ ' + score + ' / ' + total + ' first try' + (G.mode === 'tower' ? ' · 🪙 ' + G.got + ' coins' : '') + ' · 💥 ' + G.falls + ' falls') + ' · ⏱ ' + secs + 's' + (isBest ? '<br><small style="color:#1f9d55">New best for ' + G.level + '!</small>' : '');
    $('#qo').innerHTML = '<button id="again">↻ Play again</button><button id="tomenu">☰ Choose another game or level</button>';
    if (G.book && G.book.length) { var bk = document.createElement('div'); bk.className = 'pbook'; bk.innerHTML = '<b>My pictures</b><div>' + G.book.map(function (x) { return '<figure><img src="' + escH(x.src) + '" alt=""><figcaption>' + escH(x.w) + '</figcaption></figure>'; }).join('') + '</div>'; $('#qo').insertBefore(bk, $('#qo').firstChild); }
    $('#again').onclick = function () { box.style.display = 'none'; begin(G.mode, G.level); };
    $('#tomenu').onclick = function () { box.style.display = 'none'; showMenu(); };
    box.style.display = 'flex';
  }
  /* The camera behind the player. In the mine it stays out of the hills and the leaves: it moves up or closer when something is in the way. */
  var CAM = 7.5;
  function inLeaves(t, x, y, z) { return y > t.lo && y < t.hi && Math.hypot(x - t.x, z - t.z) < 2; }
  function landAt(x, z) { var col = G.land[Math.floor(x + N / 2)]; return col && col[Math.floor(z + N / 2)] || 0; }
  /** How far the camera can go from the player's head in this direction. Trees the player stands in are only hidden, see camClear. */
  function camFree(dx, dy, dz, max) {
    if (G.mode !== 'mine') return max;
    var x0 = G.p.x, y0 = G.p.y + 1.4, z0 = G.p.z, T = G.thin ? [] : G.trees.filter(function (t) { return !inLeaves(t, x0, y0, z0); });
    for (var d = .5; d < max + .2; d += .2) { var x = x0 + dx * d, y = y0 + dy * d, z = z0 + dz * d, w = d > 1 ? .4 : 0, top = Math.max(landAt(x - w, z - w), landAt(x + w, z - w), landAt(x - w, z + w), landAt(x + w, z + w));
      if (top && y < top + .3 || y < .8 || T.some(function (t) { return inLeaves(t, x, y, z); }) || (d > 3 && G.ores.concat(VIL.built).some(function (o) { var m = o.mesh.position; return !o.done && y < m.y + 1.8 && Math.hypot(x - m.x, z - m.z) < 1.1; }))) return Math.max(.5, d - .3); }
    return max;
  }
  function camSpot(turn) {
    G.thin = false; var B = camSeek(turn); if (B.far < 2) { G.thin = true; B = camSeek(turn); } return B;   // between a wall and low leaves: look through the leaves (camClear hides them)
  }
  function camSeek(turn) {
    var best = 0, B; for (var up = pitch; !B || (best < 5 && up < 1.4); up += .2) { var c = Math.cos(up), dx = Math.sin(turn) * c, dy = Math.sin(up), dz = Math.cos(turn) * c, d = camFree(dx, dy, dz, CAM); if (!B || d > best + .5) { best = d; B = new THREE.Vector3(G.p.x + dx * d, G.p.y + 1.4 + dy * d, G.p.z + dz * d); B.far = d; } }
    return B;
  }
  function camClear() {
    if (G.mode !== 'mine') return;
    var p = G.p, c = camera.position, y0 = p.y + 1.4, v = new THREE.Vector3(c.x - p.x, c.y - y0, c.z - p.z), L = v.length() || 1; v.divideScalar(L);
    L = Math.min(L, camFree(v.x, v.y, v.z, L));
    if (L < 2) { v.copy(camSpot(yaw)).sub(new THREE.Vector3(p.x, y0, p.z)); L = v.length() || 1; v.divideScalar(L); }   // against a wall: straight to the free place above
    c.set(p.x + v.x * L, y0 + v.y * L, p.z + v.z * L);
    G.trees.forEach(function (t) { var hit = false; for (var d = 0; d <= L + .2 && !hit; d += .3) { var x = p.x + v.x * d, y = y0 + v.y * d, z = p.z + v.z * d; hit = inLeaves(t, x, y, z) || (y < t.hi && Math.hypot(x - t.x, z - t.z) < .7); } t.m.visible = !hit; });
  }
  /** The first view of a game: from the side where nothing stands between the camera and the player. */
  function camStart() {
    camera.position.set(G.p.x, G.p.y + 6, G.p.z + 9); if (G.mode !== 'mine') return;
    var best = null, c = Math.cos(pitch), p = G.p; [0, .4, -.4, .8, -.8, 1.2, -1.2, 1.6, -1.6, 2, -2, 2.4, -2.4, 2.8, -2.8, 3.1].forEach(function (a) {
      var dx = Math.sin(a) * c, dy = Math.sin(pitch), dz = Math.cos(a) * c, s = camFree(dx, dy, dz, CAM);
      var ex = p.x + dx * CAM, ey = p.y + 1.4 + dy * CAM, ez = p.z + dz * CAM;
      // a word block with its sign in front of the camera counts too, and so do a hill in front of the player's legs and anything big close to the camera
      G.ores.forEach(function (o) { var m = o.mesh.position; for (var d = .5; d < CAM + .8; d += .3) if (Math.hypot(p.x + dx * d - m.x, p.z + dz * d - m.z) < 1.1 && p.y + 1.4 + dy * d < m.y + 1.8) { s = Math.min(s, d); break; } if (Math.hypot(ex - m.x, ez - m.z) < 2.6 && ey < m.y + 2.6) s -= 1.5; });
      G.trees.forEach(function (t) { if (Math.hypot(ex - t.x, ez - t.z) < 4 && ey > t.lo - 2 && ey < t.hi + 1) s -= 1.5; });
      for (var l = 1; l < 6; l += .25) { if (landAt(p.x + dx * l, p.z + dz * l) > p.y + .5 + l / CAM * (ey - p.y - .5)) { s -= 2; break; } }
      if (!best || s > best.s + .2) best = { s: s, a: a };
    });
    yaw = best.a; G.player.rotation.y = yaw; camera.position.copy(camSpot(yaw)); camClear(); camera.lookAt(p.x, p.y + 1.4, p.z);
  }
  var lastT = 0, walkT = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (!G || !scene) return;
    var dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now;
    if (!paused) (G.mode === 'mine' ? stepMine : stepObby)(dt, now / 1000);   // the tower uses the obby physics
    var p = G.p, pl = G.player, mv = moveVec();
    pl.position.set(p.x, p.y, p.z);
    if (mv.len > 0.1 && !paused && !VIL.who) { var target = Math.atan2(-mv.x, -mv.z); var d = target - pl.rotation.y; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; pl.rotation.y += d * Math.min(1, dt * 12); walkT += dt * 10; }
    if (VIL.who && G.mode === 'mine') { var wy = Math.atan2(-(VIL.who.px - p.x), -(VIL.who.pz - p.z)) - pl.rotation.y; while (wy > Math.PI) wy -= 2 * Math.PI; while (wy < -Math.PI) wy += 2 * Math.PI; pl.rotation.y += wy * Math.min(1, dt * 9); }
    var sw = mv.len > 0.1 && p.ground && !paused && !VIL.who ? Math.sin(walkT) * 0.6 : 0;
    pl.userData.legs[0].rotation.x = sw; pl.userData.legs[1].rotation.x = -sw; pl.userData.arms[0].rotation.x = -sw; pl.userData.arms[1].rotation.x = sw; if (G.swing > 0) { G.swing = Math.max(0, G.swing - dt * 4.6); pl.userData.arms[1].rotation.x = 2.6 * Math.sin(G.swing * Math.PI); }
    if (G.mode === 'mine') { if (!paused) VIL.tick(dt, p, camera); if (!VIL.who) { camera.position.lerp(camSpot(yaw), Math.min(1, dt * 8)); camClear(); } else { if (!G.aim) G.aim = new THREE.Vector3(p.x, p.y + 1.4, p.z); var tc = VIL.cam(p, camFree); camera.position.lerp(tc.at, Math.min(1, dt * 5)); camClear(); G.aim.lerp(tc.look, Math.min(1, dt * 5)); camera.lookAt(G.aim); } }
    else camera.position.lerp(camSpot(yaw), Math.min(1, dt * 8));
    if (G.mode !== 'mine' || !VIL.who) { if (G.aim) { G.aim.lerp(new THREE.Vector3(p.x, p.y + 1.4, p.z), Math.min(1, dt * 9)); camera.lookAt(G.aim); if (G.aim.distanceTo(new THREE.Vector3(p.x, p.y + 1.4, p.z)) < .05) G.aim = null; } else camera.lookAt(p.x, p.y + 1.4, p.z); }
    for (var i = parts.length - 1; i >= 0; i--) { var m = parts[i]; m.userData.v.y -= 15 * dt; m.position.addScaledVector(m.userData.v, dt); m.userData.life -= dt; m.scale.setScalar(Math.max(0.01, m.userData.life)); if (m.userData.life <= 0) { scene.remove(m); parts.splice(i, 1); } }
    lookTick(dt); if (!window.IFBQ.still) renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);

  /* ---------------- menu ---------------- */
  var MODE = SAVE.mode || 'mine', LEVEL = SAVE.level || 'B1';  // LEVEL: A1–C2, or Starters / Movers / Flyers
  (function () { var q = new URLSearchParams(location.search); var ql = q.get('level') || ''; ql = KIDS.filter(function (k) { return k.toLowerCase() === ql.toLowerCase(); })[0] || ql; if (LEVELS.indexOf(ql) >= 0 || isKid(ql)) LEVEL = ql; if (['obby', 'mine', 'tower'].indexOf(q.get('mode')) >= 0) MODE = q.get('mode');
    var c = IFX_BANK.courses.filter(function (x) { return x.id === q.get('course'); })[0];
    if (c) { PICK.c = c.id; LEVEL = c.level; if (c.units.some(function (u) { return u.id === q.get('unit'); })) PICK.u = q.get('unit'); }
  })();
  function courseMenu() {
    var el = $('#crs'); if (!el) return;
    el.style.display = isKid(LEVEL) ? 'none' : '';
    var list = IFX_BANK.courses.filter(function (c) { return c.level === LEVEL; });
    if (PICK.c && !list.some(function (c) { return c.id === PICK.c; })) { PICK.c = ''; PICK.u = ''; }
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };
    el.innerHTML = '<option value="">All ' + LEVEL + ' courses</option>' + list.map(function (c) {
      return '<optgroup label="' + esc(c.title) + '"><option value="' + c.id + '|">' + esc(c.title) + ' · all units</option>' + c.units.map(function (u, i) { return '<option value="' + c.id + '|' + u.id + '">Unit ' + (i + 1) + ' · ' + esc(u.title) + '</option>'; }).join('') + '</optgroup>';
    }).join('');
    el.value = PICK.c ? PICK.c + '|' + PICK.u : '';
    el.onchange = function () { var v = el.value.split('|'); PICK.c = v[0] || ''; PICK.u = v[1] || ''; };
  }
  function showMenu() {
    READY++; $('#play').disabled = false; $('#play').textContent = '▶ Play';
    paused = true; $('#start').style.display = 'flex';
    var lvb = function (l) { var b = SAVE['mine:' + l] || SAVE['obby:' + l] || SAVE['tower:' + l]; return '<button data-lv="' + l + '" class="' + (l === LEVEL ? 'on' : '') + '">' + l + (b ? ' <small>★</small>' : '') + '</button>'; };
    $('#levels').innerHTML = '<span class="lvh">🧒 Kids</span>' + KIDS.map(lvb).join('') + '<span class="lvh">🎧 Teens &amp; adults</span>' + LEVELS.map(lvb).join('');
    avatarPanel();
    [].forEach.call(document.querySelectorAll('[data-lv]'), function (b) { b.onclick = function () { LEVEL = b.dataset.lv; showMenu(); }; });
    courseMenu(); viewButton();
    [].forEach.call(document.querySelectorAll('.mode'), function (b) { b.classList.toggle('on', b.dataset.mode === MODE); b.onclick = function () { MODE = b.dataset.mode; showMenu(); }; });
  }
  /** The menu button for the picture: 3D or Classic, kept on this device. */
  function viewButton() {
    var b = $('#view'); if (!b) return; b.textContent = renderer.soft ? (pic.no3d ? '🖼 Classic picture: this device can’t show 3D right now. Same games and scores.' : '🖼 Classic picture is on. Switch to 3D') : '🖼 Slow or dark picture? Switch to Classic'; b.disabled = !!pic.no3d;
    b.onclick = function () { if (!renderer.soft) { IFClassic.keep('classic'); return toClassic(); } IFClassic.keep('3d'); SAVE.mode = MODE; SAVE.level = LEVEL; persist(); var u = new URL(location.href); u.searchParams.delete('view'); u.searchParams.delete('mode'); u.searchParams.delete('level'); if (PICK.c) u.searchParams.set('course', PICK.c); else u.searchParams.delete('course'); if (PICK.u) u.searchParams.set('unit', PICK.u); else u.searchParams.delete('unit'); if (u.href === location.href) location.reload(); else location.replace(u); };
  }
  function avatarPanel() {
    var el = $('#avatar'); if (!el) return;
    var hex = function (n) { return '#' + ('00000' + n.toString(16)).slice(-6); }, HATS = { hair: '💇 Hair', cap: '🧢 Cap', crown: '👑 Crown', headphones: '🎧 Headphones', beanie: '🧶 Beanie', none: '🙂 Short hair' };
    var row = function (k, label) { return '<div class="avr"><b>' + label + '</b>' + AV_OPT[k].map(function (v, i) { return k === 'hat' ? '<button data-av="' + k + ':' + i + '" class="avt' + (AV[k] === i ? ' on' : '') + '">' + HATS[v] + '</button>' : '<button data-av="' + k + ':' + i + '" class="avc' + (AV[k] === i ? ' on' : '') + '" style="background:' + hex(v) + '" aria-label="' + label + ' ' + (i + 1) + '"></button>'; }).join('') + '</div>'; };
    el.innerHTML = row('skin', 'Skin') + row('shirt', 'Shirt') + row('pants', 'Trousers') + row('hat', 'Head');
    [].forEach.call(el.querySelectorAll('[data-av]'), function (b) { b.onclick = function () { var v = b.dataset.av.split(':'); AV[v[0]] = +v[1]; SAVE.av = AV; persist(); avatarPanel(); }; });
  }
  /** Kids: the word lists first, then which words can be heard. The button says so, and a slow answer about the voices does not hold up the game. */
  var READY = 0;
  function getReady(mode, level) {
    var me = ++READY, b = $('#play'), done = function (t) { b.disabled = false; b.textContent = t; }, none = function () { return false; };
    b.disabled = true; b.textContent = 'Getting the words ready…';
    loadKids().then(function (k) {
      return Promise.race([IFPic.heard(k, level, 24), new Promise(function (ok) { setTimeout(ok, 2500, null); })]).catch(function () { return null; }).then(function (f) { if (me !== READY) return; HEARD[level] = f || none; done('▶ Play'); begin(mode, level); if (!f) delete HEARD[level]; });
    }, function () { if (me === READY) done('↻ No connection. Try again'); });
  }
  function begin(mode, level) {
    if (isKid(level) && !HEARD[level]) return getReady(mode, level);
    IFPic.close(); VIL.close(); $('#bag').hidden = true; if (mode !== 'mine') $('#act').style.display = 'none';
    MODE = mode; LEVEL = level; SAVE.mode = mode; SAVE.level = level; persist();
    $('#start').style.display = 'none'; paused = false; yaw = 0; pitch = 0.32;
    parts = []; var qp = $('#qpanel'); if (qp) { qp.style.display = 'none'; qp.dataset.g = ''; } (mode === 'mine' ? startMine : mode === 'tower' ? startTower : startObby)(level);
    camStart();
  }
  $('#play').onclick = function () { begin(MODE, LEVEL); };
  $('#bag').onclick = function () { if (G && G.mode === 'mine' && !paused) VIL.bag(); };
  $('#menu').onclick = function () { IFPic.close(); VIL.close(); $('#q').style.display = 'none'; showMenu(); };
  $('#home').onclick = function () { location.href = '/app/#/games'; };
  showMenu();
  window.IFBQ = { begin: begin, state: function () { return G; }, view: function () { return { scene: scene, camera: camera }; }, still: false };
})();
