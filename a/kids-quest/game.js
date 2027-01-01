/* IF Kids Quest — an English story adventure for Young Learners, built on the Phaser 3 game engine.
   World map → each land has a Story, a Word Kart race and a Word Mine. Each finished activity gives a feather;
   feathers open the next land and hatch Pip the owl. Progress is kept on this device. */
(function () {
  var W = 960, H = 540, FONT = '"Baloo 2", "Arial Rounded MT Bold", Arial, sans-serif';
  var LANDS = window.KQ_LANDS;
  var NAVY = 0x13294b, GOLD = 0xc9a24e, INK = '#2d2a3e';

  /* ---------- save ---------- */
  var SAVE = (function () { try { return JSON.parse(localStorage.getItem('kq-save') || '{}'); } catch (e) { return {}; } })();
  SAVE.done = SAVE.done || {};
  var persist = function () { try { localStorage.setItem('kq-save', JSON.stringify(SAVE)); } catch (e) {} };
  var landDone = function (id) { return SAVE.done[id] || (SAVE.done[id] = {}); };
  var feathersIn = function (id) { var d = SAVE.done[id] || {}; return ['story', 'kart', 'mine'].filter(function (k) { return d[k]; }).length; };
  var feathers = function () { return LANDS.reduce(function (s, l) { return s + feathersIn(l.id); }, 0); };
  var unlocked = function (i) { return SAVE.all || i === 0 || LANDS[i - 1].level !== LANDS[i].level || feathersIn(LANDS[i - 1].id) >= 2; };
  var LEVELS = []; LANDS.forEach(function (l) { if (LEVELS.indexOf(l.level) < 0) LEVELS.push(l.level); });

  /* ---------- voice: only recordings that already exist (IFPic.say); a line without one stays silent, its text is always on the screen ---------- */
  var say = function (text) { if (window.IFPic) IFPic.say(String(text)); };

  /* ---------- tiny sound effects (Web Audio) ---------- */
  var actx = null;
  var sfx = function (kind) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var notes = { good: [660, 880, 1175], bad: [300, 220], tap: [520], dig: [180], gem: [880, 1320], win: [523, 659, 784, 1047], go: [440, 440, 440, 880] }[kind] || [440];
      notes.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * (kind === 'go' ? 0.5 : 0.09);
        o.type = kind === 'dig' ? 'square' : kind === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kind === 'dig' ? 0.05 : 0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.25);
      });
    } catch (e) {}
  };

  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var hex = function (n) { return '#' + ('000000' + n.toString(16)).slice(-6); };
  var picOf = function (land, word) { var f = land.words.find(function (w) { return w[0] === word || w[0] + 's' === word; }); return f ? 'p_' + f[1] : null; };
  /* the big clay picture of a word; colours and a few things that are not drawn yet keep the drawing of art.js */
  var KEYS = {}; LANDS.forEach(function (l) { l.words.forEach(function (w) { KEYS[w[1]] = w[0]; }); });
  var imgOf = function (key) { var w = KEYS[key] || key; return (window.IFG_WORD && IFG_WORD(w)) || window.KQ_ART.pic(key, 300) || ''; };
  var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* sentences of the level from the shared Young Learners bank, so that a second visit has new questions */
  var KB = null, bank = function () { return KB ? Promise.resolve(KB) : fetch('/live/banks.json').then(function (x) { return x.json(); }).then(function (d) { return (KB = d.banks || []); }).catch(function () { return []; }); };
  var YL = /^(Starters|Movers|Flyers)$/;
  /* one question of a land for the big picture card */
  function toCard(l, q) {
    var L = window.IFPic, c = function (w, p) { var k = p && picOf(l, w); return { w: w, img: k ? imgOf(k.slice(2)) : '' }; };
    if (q.type === 'order') { var o = { t: 'order', words: q.words, id: 'order:' + q.words.join(' ').slice(0, 60), cards: [{ w: q.words.join(' ') }] }; L.scene(o, q.words.join(' ')); return Promise.resolve(o); }
    var right = q.type === 'listen' ? q.say : q.type === 'gap' ? q.opts[0] : q.opts.find(function (x) { return picOf(l, x) === 'p_' + q.pic; }) || q.opts[0], opts = shuffle(q.opts), a = opts.indexOf(right);
    if (q.type === 'gap') return Promise.resolve({ t: 'gap', label: L.label.gap, ask: q.t, img: imgOf(q.pic), say: q.t.replace('___', right), a: a, w: '', id: 'gap:' + q.t.slice(0, 60), cards: opts.map(function (x) { return c(x); }) });
    if (q.type === 'pic') return Promise.resolve({ t: 'name', label: L.label.name, ask: COLOUR.test(right) ? 'What colour is it?' : 'What is it?', img: imgOf(q.pic), say: right, a: a, w: right, id: 'name:' + right, cards: opts.map(function (x) { return c(x); }) });
    return L.canSay(right).then(function (y) { return { t: y ? 'listen' : 'find', label: L.label[y ? 'listen' : 'find'], ask: y ? 'Listen. Which picture is it?' : findText(right), say: right, a: a, w: right, id: 'find:' + right, cards: opts.map(function (x) { return c(x, 1); }) }; });
  }
  var COLOUR = /^(red|blue|yellow|green|pink|orange)$/;
  var findText = function (w) { return COLOUR.test(w) ? 'Which picture is ' + w + '?' : IFPic.which(w); };

  /* ---------- UI helpers ---------- */
  function fixAll(o) { if (o.setScrollFactor) { o.scrollFactorX = 0; o.scrollFactorY = 0; } if (o.list) o.list.forEach(fixAll); return o; }
  function txt(s, x, y, str, size, color, opt) {
    opt = opt || {};
    return s.add.text(x, y, str, Object.assign({ fontFamily: FONT, fontSize: (size || 28) + 'px', color: color || INK, fontStyle: '800', align: 'center' }, opt)).setOrigin(opt.ox == null ? 0.5 : opt.ox, opt.oy == null ? 0.5 : opt.oy);
  }
  function button(s, x, y, w, h, label, o, cb) {
    o = o || {};
    var c = s.add.container(x, y), g = s.add.graphics();
    var draw = function (down) {
      g.clear();
      g.fillStyle(o.shadow != null ? o.shadow : 0x000000, o.shadow != null ? 1 : 0.18).fillRoundedRect(-w / 2, -h / 2 + 6, w, h, o.r || 22);
      g.fillStyle(o.fill != null ? o.fill : 0xffffff, 1).fillRoundedRect(-w / 2, -h / 2 + (down ? 4 : 0), w, h, o.r || 22);
      g.lineStyle(o.line ? 4 : 0, o.line || 0, 1); if (o.line) g.strokeRoundedRect(-w / 2, -h / 2 + (down ? 4 : 0), w, h, o.r || 22);
    };
    draw(false); c.add(g);
    if (o.icon) { var im = s.add.image(o.label === false ? 0 : -w / 2 + h / 2 + 4, 0, o.icon); im.setScale(Math.min((h - 16) / im.height, (o.iconW || h - 16) / im.width)); c.add(im); }
    if (label) { var t = txt(s, o.icon ? h / 2 + 4 : 0, 0, label, o.size || 26, o.color || INK, { wordWrap: { width: w - (o.icon ? h + 10 : 24) } }); c.add(t); c.label = t; }
    var z = s.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true }); c.add(z);
    z.on('pointerdown', function () { draw(true); if (o.now) cb(c); });
    z.on('pointerout', function () { draw(false); });
    z.on('pointerup', function () { draw(false); if (!c.disabled && !o.now) { sfx('tap'); cb && cb(c); } });
    c.redraw = function (fill, line) { o.fill = fill; o.line = line; draw(false); };
    c.w = w; c.h = h;
    return c;
  }
  function sky(s, land, w, h) {
    var g = s.add.graphics();
    g.fillGradientStyle(land.sky[0], land.sky[0], land.sky[1], land.sky[1], 1).fillRect(0, 0, w || W, h || H);
    if (land.night) for (var i = 0; i < 70; i++) g.fillStyle(0xffffff, Math.random() * 0.8 + 0.2).fillCircle(Math.random() * W, Math.random() * H * 0.6, Math.random() * 2 + 0.6);
    return g;
  }
  function speaker(s, x, y, getText, size) {
    size = size || 56;
    var b = button(s, x, y, size, size, '', { fill: 0x7c4dff, shadow: 0x4b2bb3, r: size / 2 }, function () { say(getText()); });
    var im = s.add.image(0, 0, 'i_speaker'); im.setScale(size * 0.6 / im.height); b.add(im); b.setVisible(false);
    if (window.IFPic) IFPic.canSay(getText()).then(function (y) { if (b.scene) b.setVisible(!!y); });
    b.check = function () { b.setVisible(false); var t = getText(); if (window.IFPic && t) IFPic.canSay(t).then(function (y) { if (b.scene && getText() === t) b.setVisible(!!y); }); };
    return b;
  }

  /* ================= BOOT: turn the drawings into textures ================= */
  var Boot = new Phaser.Class({
    Extends: Phaser.Scene, initialize: function () { Phaser.Scene.call(this, 'boot'); },
    create: function () {
      var s = this, jobs = [], A = window.KQ_ART;
      txt(s, W / 2, H / 2, 'Loading…', 34, '#fff');
      var add = function (key, uri) {
        if (!uri) return;
        jobs.push(new Promise(function (res) { var im = new Image(); im.onload = function () { s.textures.addImage(key, im); res(); }; im.onerror = res; im.src = uri; }));
      };
      var heights = { mia: 300, bolt: 190, kart: 190, egg: 150, crack: 150, pip: 190, feather: 80, gem: 90, tree: 200, pine: 220, candy: 200, house: 170, mountain: 200, farm: 180 };
      A.chars.forEach(function (c) { add('c_' + c, A.char(c, heights[c] || 160)); });
      var pics = {};
      LANDS.forEach(function (l) { l.words.forEach(function (w) { pics[w[1]] = 1; }); l.mine.forEach(function (q) { if (q.pic) pics[q.pic] = 1; }); l.props.forEach(function (p) { if (A.pic(p)) pics[p] = 1; }); });
      ['sun', 'star2', 'planet', 'rocket'].forEach(function (p) { pics[p] = 1; });
      // word pictures: rounded picture cards, 260 px
      var card = function (key, uri) {
        if (!uri) return;
        jobs.push(new Promise(function (res) { var im = new Image(); im.onload = function () { var N = 260, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = N; x.beginPath(); x.moveTo(40, 0); x.arcTo(N, 0, N, N, 40); x.arcTo(N, N, 0, N, 40); x.arcTo(0, N, 0, 0, 40); x.arcTo(0, 0, N, 0, 40); x.closePath(); x.clip(); x.fillStyle = '#fff6e3'; x.fillRect(0, 0, N, N); x.drawImage(im, 0, 0, N, N); s.textures.addCanvas(key, c); res(); }; im.onerror = res; im.src = uri; }));
      };
      s.game.kqCard = card;
      var bare = {}; LANDS.forEach(function (l) { l.props.forEach(function (p) { bare[p] = 1; }); }); ['sun', 'star2', 'planet', 'rocket'].forEach(function (p) { bare[p] = 1; });
      Object.keys(pics).forEach(function (p) { if (KEYS[p]) card('p_' + p, imgOf(p)); if (!KEYS[p] || bare[p]) add((KEYS[p] ? 'c_' : 'p_') + p, A.pic(p, 220)); });
      card('p_story', imgOf('book'));
      var I = function (b, c) { return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 32 32" fill="none" stroke="' + (c || '#13294b') + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + b + '</svg>'); };
      add('i_speaker', I('<path d="M5 12h5l7-6v20l-7-6H5z" fill="#fff"/><path d="M21 11c2.700 2.600 2.700 7.400 0 10M25 7.500c4.700 4.600 4.700 12.400 0 17"/>', '#fff'));
      add('i_home', I('<path d="M4 16 16 5l12 11M8 14v13h16V14M13 27v-7h6v7"/>'));
      add('i_gear', I('<circle cx="16" cy="16" r="6"/><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.500 7.500l2.800 2.800M21.700 21.700l2.800 2.800M7.500 24.500l2.800-2.800M21.700 10.300l2.800-2.800"/>', '#fff'));
      add('i_lock', I('<rect x="6" y="14" width="20" height="14" rx="3" fill="#fff"/><path d="M10 14v-4a6 6 0 0 1 12 0v4"/>', '#fff'));
      add('i_star', 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 32 32"><path d="M16 2.500l4.200 8.700 9.500 1.300-6.900 6.600 1.700 9.500L16 24l-8.500 4.600 1.700-9.500-6.900-6.600 9.500-1.300z" fill="#ffc21f" stroke="#a45c00" stroke-width="2" stroke-linejoin="round"/></svg>'));
      add('i_puddle', 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="80" viewBox="0 0 200 80"><path d="M20 46c-14-16 14-30 44-26 14-16 66-18 80 0 36-4 58 18 34 32-14 24-60 14-78 16-30 8-76 2-80-22z" fill="#5bb4ea" stroke="#2c6fa8" stroke-width="5"/><path d="M58 38c14-8 34-8 46-4M120 52c12 0 22-3 28-7" fill="none" stroke="#e2f5ff" stroke-width="6" stroke-linecap="round"/></svg>'));
      var go = function () { s.scene.start('map'); };
      Promise.all(jobs).then(function () { (document.fonts && document.fonts.load ? document.fonts.load('800 28px "Baloo 2"').catch(function () {}) : Promise.resolve()).then(go, go); });
    }
  });

  /* ================= MAP ================= */
  var COLX = [110, 295, 480, 665, 850];
  var NODES = LANDS.map(function (l, i) { var c = LEVELS.indexOf(l.level), k = LANDS.filter(function (x, j) { return j < i && x.level === l.level; }).length, top = (c % 2 === 0) ? k === 1 : k === 0; return [COLX[c] || 480, top ? 230 : 420]; });
  var MapScene = new Phaser.Class({
    Extends: Phaser.Scene, initialize: function () { Phaser.Scene.call(this, 'map'); },
    create: function () {
      var s = this, g = s.add.graphics();
      g.fillGradientStyle(0x8fd3ff, 0x8fd3ff, 0xd8f0ff, 0xd8f0ff, 1).fillRect(0, 0, W, H);
      for (var i = 0; i < 26; i++) g.lineStyle(3, 0xffffff, 0.5).beginPath().arc(Math.random() * W, Math.random() * H, 12, Math.PI * 1.1, Math.PI * 1.9).strokePath();
      g.fillStyle(0xfff0c2, 1).fillEllipse(W / 2, H / 2 + 20, 900, 470);
      g.fillStyle(0x9fdc8a, 1).fillEllipse(W / 2, H / 2 + 20, 860, 430);
      g.fillStyle(0x8fd07a, 1).fillEllipse(W / 2 - 160, H / 2 + 80, 380, 220);
      // land patches
      var tint = [0xffd7ec, 0xfff1b8, 0xd9e2ff, 0xf4f8ff, 0x3a2f7a, 0xe9d8b4, 0xdfe5ec, 0xffd9ea, 0xfff0c0, 0xcfe3f2];
      NODES.forEach(function (p, i) { g.fillStyle(tint[i % tint.length], 0.95).fillEllipse(p[0], p[1] + 6, 160, 104); });
      // level columns: Starters → Movers → Flyers → KET → PET
      var LVC = ['#ff5ca8', '#ff9a3c', '#3d8bfd', '#2f9a68', '#7c4dff'];
      LEVELS.forEach(function (lv, c) {
        var x = COLX[c] || 480, chip = s.add.graphics();
        chip.fillStyle(0x13294b, 0.2).fillRoundedRect(x - 66, 116, 132, 40, 20);
        chip.fillStyle(Phaser.Display.Color.HexStringToColor(LVC[c] || '#7c4dff').color, 1).fillRoundedRect(x - 66, 112, 132, 40, 20);
        txt(s, x, 132, lv === 'KET' ? 'A2 Key' : lv === 'PET' ? 'B1 PET' : lv, 21, '#fff', { stroke: '#13294b', strokeThickness: 4 });
      });
      [[200, 330], [390, 330], [570, 330], [760, 330], [40, 500], [930, 500]].forEach(function (p) { s.add.image(p[0], p[1], 'c_tree').setScale(0.22); });
      // dashed path
      var pg = s.add.graphics().lineStyle(6, 0xffffff, 1);
      for (var k = 0; k < NODES.length - 1; k++) {
        var a = NODES[k], b = NODES[k + 1], d = Phaser.Math.Distance.Between(a[0], a[1], b[0], b[1]), n = Math.floor(d / 22);
        for (var j = 0; j < n; j += 2) pg.lineBetween(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[0] + (b[0] - a[0]) * (j + 1) / n, a[1] + (b[1] - a[1]) * (j + 1) / n);
      }
      // egg in the middle
      var f = feathers(), total = LANDS.length * 3;
      if (f >= total) {
        var pip = s.add.image(70, 60, 'c_pip').setScale(0.4);
        s.tweens.add({ targets: pip, y: 46, yoyo: true, repeat: -1, duration: 500, ease: 'Sine.easeOut' });
        txt(s, 70, 104, 'Pip hatched!', 16, '#fff', { stroke: '#7c4dff', strokeThickness: 5 });
      } else {
        var egg = s.add.image(64, 58, 'c_egg').setScale(0.36);
        if (f >= total / 3) s.add.image(64, 58, 'c_crack').setScale(0.36);
        if (f >= total * 2 / 3) s.add.image(64, 46, 'c_crack').setScale(0.28).setAngle(14);
        s.tweens.add({ targets: egg, angle: { from: -4, to: 4 }, yoyo: true, repeat: -1, duration: 700 });
      }
      // nodes
      LANDS.forEach(function (l, i) {
        var p = NODES[i], open = unlocked(i), c = s.add.container(p[0], p[1]);
        var ring = s.add.graphics();
        ring.fillStyle(0x000000, 0.18).fillCircle(0, 8, 46);
        ring.fillStyle(open ? 0xffffff : 0x3b2f7a, 1).fillCircle(0, 0, 46);
        ring.fillStyle(open ? [0xff7ab8, 0xffc23d, 0x6c8cff, 0x7fd3ff, 0x7c4dff, 0xc9a66b, 0x8aa0b8, 0xff8fc8, 0x3d8bfd, 0x4fa3c7][i % 10] : 0x4d3f99, 1).fillCircle(0, 0, 38);
        c.add(ring);
        c.add(s.add.image(0, 0, 'p_' + l.words[0][1]).setScale(0.24).setAlpha(open ? 1 : 0.35));
        if (!open) c.add(s.add.image(0, 0, 'i_lock').setScale(0.42));
        c.add(txt(s, 0, 64, l.name, 19, '#fff', { stroke: INK, strokeThickness: 5 }));
        var fi = feathersIn(l.id);
        for (var q = 0; q < 3; q++) c.add(s.add.image(-22 + q * 22, -52, 'c_feather').setScale(0.24).setAlpha(q < fi ? 1 : 0.25));
        var z = s.add.zone(0, 0, 104, 104).setInteractive({ useHandCursor: true }); c.add(z);
        z.on('pointerup', function () { sfx('tap'); if (!open) { s.note('Find two feathers in ' + LANDS[i - 1].name + ' first.'); return; } s.landMenu(i); });
        if (open && fi < 3) s.tweens.add({ targets: c, scale: 1.06, yoyo: true, repeat: -1, duration: 650 });
      });
      // Mia stands by the newest open land
      var cur = Math.min(LANDS.length - 1, +SAVE.lastLand || 0);
      var mia = s.add.image(NODES[cur][0] - 58, NODES[cur][1] - 8, 'c_mia').setScale(0.2);
      s.tweens.add({ targets: mia, y: mia.y - 8, yoyo: true, repeat: -1, duration: 500 });
      // header
      txt(s, W / 2, 34, 'IF Kids Quest', 40, '#fff', { stroke: '#13294b', strokeThickness: 8 });
      txt(s, W / 2, 74, 'Feathers: ' + f + ' / ' + total + '  ·  choose your level', 20, '#fff', { stroke: '#13294b', strokeThickness: 6 });
      var gear = button(s, W - 46, 40, 60, 60, '', { fill: 0x13294b, shadow: 0x0a1630, r: 30 }, function () { s.teacherMenu(); });
      gear.add(s.add.image(0, 0, 'i_gear').setScale(0.36));
      // opened for one level (?level=KET): go straight to that level's first land, once
      var QL = new URLSearchParams(location.search).get('level');
      if (QL && !window.__kqLv) { window.__kqLv = 1; var qi = LANDS.findIndex(function (l) { return l.level.toLowerCase() === QL.toLowerCase(); }); if (qi >= 0) { s.time.delayedCall(250, function () { s.landMenu(qi); }); return; } }
      if (!SAVE.seen) { SAVE.seen = 1; persist(); s.time.delayedCall(500, function () { say('Hello! Choose your level and tap a land to start.'); }); }
    },
    note: function (m) { var s = this; if (s.noteT) s.noteT.destroy(); s.noteT = txt(s, W / 2, H - 28, m, 26, '#fff', { stroke: '#13294b', strokeThickness: 8 }).setDepth(40); s.tweens.add({ targets: s.noteT, alpha: 0, delay: 2600, duration: 500 }); },
    landMenu: function (i) {
      var s = this, l = LANDS[i], d = landDone(l.id), layer = s.add.container(0, 0).setDepth(50);
      SAVE.lastLand = i; persist();
      var dim = s.add.rectangle(W / 2, H / 2, W, H, 0x0b1230, 0.55).setInteractive(); layer.add(dim);
      var g = s.add.graphics(); g.fillStyle(0xfff6e3, 1).fillRoundedRect(20, 16, 920, 508, 30); g.lineStyle(6, 0xffffff, 1).strokeRoundedRect(20, 16, 920, 508, 30); layer.add(g);
      layer.add(txt(s, W / 2, 50, l.name, 40, '#13294b'));
      layer.add(txt(s, W / 2, 86, l.level + ' · ' + l.ru, 20, '#5a35c8'));
      // the words of the land: big pictures, tap one to see and hear it
      var ws = l.words.slice(0, 8), step = Math.min(150, 880 / ws.length), sc = Math.min(0.5, (step - 10) / 260), size = 260 * sc, tip = txt(s, W / 2, 122 + size + 26, 'Tap a picture', 24, '#8a4b12'); layer.add(tip);
      ws.forEach(function (w, k) {
        var x = W / 2 - (ws.length - 1) * step / 2 + k * step, im = s.add.image(x, 112 + size / 2, 'p_' + w[1]).setScale(sc).setInteractive({ useHandCursor: true });
        im.on('pointerup', function () { say(w[0]); tip.setText(w[0]).setFontSize(32); s.tweens.add({ targets: im, scale: sc * 1.12, yoyo: true, duration: 140 }); });
        layer.add(im);
      });
      // the three things to do
      [['story', 'Story', 'StoryS', 'p_story'], ['kart', 'Word Kart', 'kart', 'c_kart'], ['mine', 'Word Mine', 'mine', 'c_gem']].forEach(function (a, k) {
        var x = W / 2 + (k - 1) * 292, y = 400, won = d[a[0]], b = button(s, x, y, 272, 200, '', { fill: won ? 0xe4f5e2 : 0xffffff, line: [0x7c4dff, 0xe94f64, 0x2f7fe0][k], r: 28 }, function () { s.scene.start(a[2], { land: i }); });
        var im = s.add.image(0, -26, a[3]); im.setScale(122 / im.height); b.add(im); b.add(txt(s, 0, 66, a[1], 32, '#13294b'));
        b.add(s.add.image(104, -66, 'c_feather').setScale(0.6).setAlpha(won ? 1 : 0.22)); layer.add(b);
      });
      var close = button(s, 896, 58, 64, 64, '✕', { fill: 0xffffff, line: 0x13294b, r: 32, size: 30 }, function () { layer.destroy(); });
      layer.add(close);
      say(l.name);
    },
    teacherMenu: function () {
      var s = this, layer = s.add.container(0, 0).setDepth(60);
      layer.add(s.add.rectangle(W / 2, H / 2, W, H, 0x0b1230, 0.6).setInteractive());
      var g = s.add.graphics(); g.fillStyle(0xffffff, 1).fillRoundedRect(230, 100, 500, 360, 26); layer.add(g);
      layer.add(txt(s, W / 2, 150, 'For teachers and parents', 28, '#13294b'));
      layer.add(button(s, W / 2, 220, 400, 54, SAVE.all ? 'Lock lands again' : 'Open all lands', { fill: 0xf3eeff, line: 0x7c4dff }, function () { SAVE.all = !SAVE.all; persist(); s.scene.restart(); }));
      layer.add(button(s, W / 2, 290, 400, 54, 'Start again (clear feathers)', { fill: 0xfff0f0, line: 0xe94f64 }, function () { SAVE.done = {}; persist(); s.scene.restart(); }));
      var vb = button(s, W / 2, 360, 400, 54, 'Voice: ' + (window.IFVoice && IFVoice.get() === 'male' ? 'British man' : 'British woman'), { fill: 0xeef6ff, line: 0x3d8bfd }, function () { if (!window.IFVoice) return; var n = IFVoice.toggle(); vb.label.setText('Voice: ' + (n === 'male' ? 'British man' : 'British woman')); say(n === 'male' ? 'Hello! I am the British man.' : 'Hello! I am the British woman.'); }); layer.add(vb);
      layer.add(button(s, W / 2, 420, 200, 50, 'Close', { fill: 0xffffff, line: 0xdddddd }, function () { layer.destroy(); }));
    }
  });

  /* ---------- feather reward (shared) ---------- */
  function reward(s, land, kind, msg, stars) {
    var first = !landDone(land.id)[kind];
    landDone(land.id)[kind] = 1; persist();
    var layer = s.add.container(0, 0).setDepth(100).setScrollFactor(0);
    layer.add(s.add.rectangle(W / 2, H / 2, W, H, 0x0b1230, 0.6).setInteractive());
    var g = s.add.graphics(); g.fillStyle(0xffffff, 1).fillRoundedRect(220, 80, 520, 380, 30); layer.add(g);
    var f = s.add.image(W / 2, 190, 'c_feather').setScale(0.1); layer.add(f);
    s.tweens.add({ targets: f, scale: 1.1, angle: 360, duration: 700, ease: 'Back.easeOut' });
    layer.add(txt(s, W / 2, 290, first ? 'You found a feather!' : 'Well done!', 36, '#7c4dff'));
    layer.add(txt(s, W / 2, 330, msg || '', 22, '#13294b'));
    if (stars != null) [0, 1, 2].forEach(function (i) { layer.add(s.add.image(W / 2 - 52 + i * 52, 366, 'i_star').setScale(0.46).setAlpha(i < stars ? 1 : 0.22)); });
    layer.add(button(s, W / 2, 418, 260, 56, 'Back to the map', { fill: 0x7c4dff, shadow: 0x4b2bb3, color: '#fff' }, function () { s.scene.start('map'); }));
    fixAll(layer); sfx('win'); say(first ? 'You found a feather! Well done!' : 'Well done!');
  }
  function tryAgain(s, land, sceneKey, msg) {
    var layer = s.add.container(0, 0).setDepth(100).setScrollFactor(0);
    layer.add(s.add.rectangle(W / 2, H / 2, W, H, 0x0b1230, 0.6).setInteractive());
    var g = s.add.graphics(); g.fillStyle(0xffffff, 1).fillRoundedRect(240, 120, 480, 300, 30); layer.add(g);
    layer.add(txt(s, W / 2, 190, 'Nearly!', 40, '#e94f64'));
    layer.add(txt(s, W / 2, 240, msg, 22, '#13294b', { wordWrap: { width: 420 } }));
    layer.add(button(s, W / 2 - 110, 340, 200, 56, 'Try again', { fill: 0x7c4dff, shadow: 0x4b2bb3, color: '#fff' }, function () { s.scene.restart({ land: LANDS.indexOf(land) }); }));
    layer.add(button(s, W / 2 + 110, 340, 200, 56, 'Map', { fill: 0xffffff, line: 0xdddddd }, function () { s.scene.start('map'); }));
    fixAll(layer); say('Nearly! Try again.');
  }
  function backBtn(s) {
    var b = button(s, 46, 40, 60, 60, '', { fill: 0xffffff, line: 0xdddddd, r: 30 }, function () { if (window.IFPic) IFPic.close(); s.scene.start('map'); });
    b.add(s.add.image(0, 0, 'i_home').setScale(0.38)); fixAll(b); b.setDepth(90); return b;
  }

  /* ================= STORY ================= */
  var StoryScene = new Phaser.Class({
    Extends: Phaser.Scene, initialize: function () { Phaser.Scene.call(this, 'StoryS'); },
    init: function (d) { this.li = d.land; this.land = LANDS[d.land]; this.step = 0; },
    create: function () {
      var s = this, l = s.land;
      sky(s, l);
      var g = s.add.graphics();
      g.fillStyle(l.ground2, 1).fillEllipse(250, 560, 900, 260); g.fillStyle(l.ground, 1).fillEllipse(760, 580, 1000, 280);
      l.props.forEach(function (p, i) {
        var key = s.textures.exists('c_' + p) ? 'c_' + p : 'p_' + p, im = s.add.image([330, 700, 930][i], [440, 445, 400][i], key);
        im.setScale(key.indexOf('p_') === 0 ? 0.45 : 0.6);
      });
      if (!l.night) { for (var k = 0; k < 14; k++) g.fillStyle([0xff8fc8, 0xffd23f, 0xffffff, 0xb98cff][k % 4], 1).fillCircle(Math.random() * W, 470 + Math.random() * 60, 6); }
      s.mia = s.add.image(150, 385, 'c_mia').setScale(0.7);
      s.bolt = s.add.image(820, 420, 'c_bolt').setScale(0.72);
      s.tweens.add({ targets: s.bolt, y: 410, yoyo: true, repeat: -1, duration: 600, ease: 'Sine.easeInOut' });
      s.box = s.add.container(0, 0).setDepth(20);
      s.show = s.add.container(0, 0).setDepth(15);
      backBtn(s);
      txt(s, W - 20, 30, l.name + ' · ' + l.level, 18, '#fff', { ox: 1, stroke: INK, strokeThickness: 5 }).setDepth(30);
      s.render();
    },
    render: function () {
      var s = this, l = s.land, p = l.story[s.step], vocab = {};
      l.words.forEach(function (w) { vocab[w[0].toLowerCase()] = w[0]; vocab[w[0].toLowerCase() + 's'] = w[0]; });
      s.box.removeAll(true); s.show.removeAll(true);
      var bx = 90, by = 70, bw = 780, bh = 150;
      var g = s.add.graphics(); g.fillStyle(0x000000, 0.15).fillRoundedRect(bx, by + 6, bw, bh, 26); g.fillStyle(0xffffff, 1).fillRoundedRect(bx, by, bw, bh, 26); g.lineStyle(5, 0x7c4dff, 1).strokeRoundedRect(bx, by, bw, bh, 26);
      s.box.add(g);
      var who = { mia: 'Mia', bolt: 'Bolt', narr: 'Story' }[p.who];
      var tagG = s.add.graphics().fillStyle(0x7c4dff, 1).fillRoundedRect(bx + 24, by - 18, 110, 36, 18); s.box.add(tagG);
      s.box.add(txt(s, bx + 79, by, who, 20, '#fff'));
      // speaker highlight
      s.mia.setAlpha(p.who === 'bolt' ? 0.75 : 1); s.bolt.setAlpha(p.who === 'mia' ? 0.75 : 1);
      if (p.who !== 'narr') s.tweens.add({ targets: p.who === 'mia' ? s.mia : s.bolt, scale: 0.8, yoyo: true, duration: 180 });
      // words, each tappable
      var x = bx + 40, y = by + 44, maxX = bx + bw - 110, lineH = 44;
      p.t.split(' ').forEach(function (word) {
        var clean = word.toLowerCase().replace(/[^a-z']/g, ''), isV = !!vocab[clean];
        var t = txt(s, 0, 0, word, 32, isV ? '#d9480f' : INK, { ox: 0, oy: 0.5 });
        if (x + t.width > maxX) { x = bx + 40; y += lineH; }
        t.setPosition(x, y); x += t.width + 12;
        t.setInteractive({ useHandCursor: true }).on('pointerup', function () { say(clean.replace(/'s$/, '') || word); s.tweens.add({ targets: t, y: t.y - 6, yoyo: true, duration: 120 }); });
        if (isV) { var u = s.add.graphics().lineStyle(3, 0xffb38a, 1).lineBetween(t.x, t.y + 18, t.x + t.width, t.y + 18); s.box.add(u); }
        s.box.add(t);
      });
      s.box.add(speaker(s, bx + bw - 50, by + bh / 2, function () { return p.t; }, 60));
      say(p.t);
      // pictures pop in
      (p.show || []).forEach(function (pic, i, arr) {
        var wd = (l.words.find(function (w) { return w[1] === pic; }) || [pic])[0], hi = p.choice ? 128 : Math.min(200, 700 / arr.length - 24), y = p.choice ? 336 : arr.length > 3 ? 322 : 336;
        var c = s.add.container(W / 2 - (arr.length - 1) * (hi / 2 + 12) + i * (hi + 24), y).setScale(0), cg = s.add.graphics(); cg.fillStyle(0x000000, 0.18).fillRoundedRect(-hi / 2 - 8, -hi / 2 - 2, hi + 16, hi + 46, 24); cg.fillStyle(0xffffff, 1).fillRoundedRect(-hi / 2 - 8, -hi / 2 - 8, hi + 16, hi + 46, 24); c.add(cg);
        c.add(s.add.image(0, 0, 'p_' + pic).setScale(hi / (s.textures.get('p_' + pic).getSourceImage().height || 260))); c.add(txt(s, 0, hi / 2 + 17, wd, 26, '#13294b'));
        var z = s.add.zone(0, 0, hi, hi).setInteractive({ useHandCursor: true }); z.on('pointerup', function () { say(wd); s.tweens.add({ targets: c, scale: 1.08, yoyo: true, duration: 140 }); }); c.add(z);
        s.show.add(c); s.tweens.add({ targets: c, scale: 1, duration: calm ? 1 : 400, delay: calm ? 0 : 300 + i * 150, ease: 'Back.easeOut' });
      });
      if (p.choice) s.choice(p.choice);
      else s.box.add(button(s, W - 116, H - 56, 200, 84, 'Next ▶', { fill: 0x7c4dff, shadow: 0x4b2bb3, color: '#fff' }, function () { s.next(); }));
      // progress dots
      if (!p.choice) for (var d = 0; d < l.story.length; d++) s.box.add(s.add.circle(W / 2 - (l.story.length - 1) * 11 + d * 22, H - 22, 6, d <= s.step ? 0x7c4dff : 0xffffff));
    },
    choice: function (c) {
      var s = this;
      s.box.add(txt(s, W / 2, 246, c.q, 32, '#fff', { stroke: '#13294b', strokeThickness: 7 }));
      s.time.delayedCall(1800, function () { say(c.q); });
      c.opts.forEach(function (o, i) {
        var b = button(s, W / 2 + (i ? 200 : -200), 482, 380, 84, o, { fill: 0xffffff, line: 0x7c4dff, size: 32 }, function () {
          if (i === c.a) { sfx('good'); b.redraw(0xd9f7df, 0x4cc76a); say(o); s.time.delayedCall(1400, function () { s.next(); }); }
          else { sfx('bad'); b.redraw(0xffeedd, 0xe08a3a); b.label.setText('Try the other one!'); b.disabled = true; }
        });
        s.box.add(b);
      });
    },
    next: function () {
      var s = this;
      if (s.step < s.land.story.length - 1) { s.step++; s.render(); }
      else reward(s, s.land, 'story', 'Now drive the Word Kart!');
    }
  });

  /* ================= WORD KART (pseudo-3D racer) ================= */
  var HOR = 210, CAMH = 1.6, FOC = 320, ROADW = 3.3, KZ = 2.3;
  var KartScene = new Phaser.Class({
    Extends: Phaser.Scene, initialize: function () { Phaser.Scene.call(this, 'kart'); },
    init: function (d) { this.li = d.land; this.land = LANDS[d.land]; },
    create: function () {
      var s = this, l = s.land;
      s.camX = 0; s.kartX = 0; s.mode = l.kart; s.round = 0; s.total = 8; s.score = 0; s.lane = 0; s.pos = 0; s.speed = 0; s.running = false; s.gate = null; s.stars = 0; s.items = []; s.slip = 0;
      s.makeRounds();
      sky(s, l, W, HOR + 2);
      // distant hills
      var hg = s.add.graphics();
      hg.fillStyle(l.ground2, 1); for (var i = 0; i < 7; i++) hg.fillEllipse(i * 170, HOR + 10, 260, 90);
      if (l.id === 'ice' || l.id === 'space') s.add.image(760, HOR - 30, l.id === 'ice' ? 'c_mountain' : 'c_planet').setScale(l.id === 'ice' ? 1.1 : 0.5);
      s.road = s.add.graphics();
      s.props = [];
      for (var k = 0; k < 14; k++) s.props.push({ side: k % 2 ? 1 : -1, z: 3 + k * 4, key: l.props[k % l.props.length] });
      s.props.forEach(function (p) { var key = s.textures.exists('c_' + p.key) ? 'c_' + p.key : 'p_' + p.key; p.im = s.add.image(0, 0, key).setOrigin(0.5, 1); p.x = p.side * (ROADW + 1.6 + Math.random() * 2.5); });
      s.gateLayer = s.add.container(0, 0);
      s.kart = s.add.image(W / 2, H - 20, 'c_kart').setOrigin(0.5, 1).setScale(0.9).setDepth(40);
      // HUD
      var hud = s.add.graphics().setDepth(45);
      hud.fillStyle(0xfff6e3, 1).fillRoundedRect(92, 8, 754, 92, 26); hud.lineStyle(5, 0xffffff, 1).strokeRoundedRect(92, 8, 754, 92, 26);
      s.qText = txt(s, 432, 54, '', 34, '#13294b', { wordWrap: { width: 620 } }).setDepth(46);
      s.spk = speaker(s, 794, 54, function () { return s.sayQ(); }, 72).setDepth(46);
      s.add.image(880, 34, 'c_gem').setScale(0.42).setDepth(46); s.add.image(880, 78, 'i_star').setScale(0.4).setDepth(46);
      s.hudG = txt(s, 904, 34, '0', 28, '#fff', { ox: 0, stroke: INK, strokeThickness: 7 }).setDepth(46);
      s.hudS = txt(s, 904, 78, '0', 28, '#fff', { ox: 0, stroke: INK, strokeThickness: 7 }).setDepth(46);
      s.dots = s.add.graphics().setDepth(46);
      backBtn(s);
      // controls
      var L = button(s, 84, H - 84, 136, 136, '◀', { fill: 0xffffff, line: 0x7c4dff, r: 68, size: 60, color: '#7c4dff', now: true }, function () { s.steer(-1); }).setDepth(50);
      var R = button(s, W - 84, H - 84, 136, 136, '▶', { fill: 0xffffff, line: 0x7c4dff, r: 68, size: 60, color: '#7c4dff', now: true }, function () { s.steer(1); }).setDepth(50);
      s.input.keyboard && s.input.keyboard.on('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'a') s.steer(-1); if (e.key === 'ArrowRight' || e.key === 'd') s.steer(1); });
      var sx = null;
      s.input.on('pointerdown', function (p) { sx = p.x; });
      // slide a finger, or tap the road (or a board) to go to that side
      s.input.on('pointerup', function (p) { if (sx == null) return; var d = p.x - sx; sx = null; if (Math.abs(d) > 40) return s.steer(d > 0 ? 1 : -1); if (p.y > 130 && p.x > 160 && p.x < W - 160) s.go(p.x < W / 2 - 90 ? -1 : p.x > W / 2 + 90 ? 1 : 0); });
      s.updHud();
      s.countdown();
    },
    /* 8 gates: words and sentences of this land, mixed with other words of the level from the shared bank */
    makeRounds: function () {
      var s = this, l = s.land, ws = shuffle(l.words), pics = function (n) { return ws.slice(0, n).map(function (w) { var o = shuffle(l.words.filter(function (x) { return x[0] !== w[0]; })).slice(0, 2); return { t: findText(w[0]), say: w[0], a: w[0], o: shuffle([w].concat(o)).map(function (x) { return x[0]; }), pics: true }; }); };
      var text = shuffle(l.kartQ || []).map(function (q) { return { t: q.t, a: q.a, o: shuffle(q.o) }; }), own = s.mode === 'pic' ? pics(6).concat(pics(2)) : s.mode === 'word' ? text.slice(0, 5) : text.slice(0, 6), n = s.total;
      if (s.mode !== 'pic') { var p = pics(n - own.length); p.forEach(function (q, i) { own.splice(1 + i * 3, 0, q); }); }
      s.qs = own.slice(0, n);
      if (!YL.test(l.level) || !window.IFPic) return;
      bank().then(function (kb) {
        if (!kb.length || !s.scene.isActive()) return; var L = IFPic.pick(kb, l.level, 3, { mix: l.level === 'Flyers' ? ['clue'] : l.level === 'Movers' ? ['clue', 'find'] : ['find'] }), at = [3, 5, 7];
        L.forEach(function (q, i) {
          q.cards.forEach(function (c) { if (!s.textures.exists('w_' + c.w)) s.game.kqCard('w_' + c.w, c.img); });
          var it = { t: q.ask, say: q.t === 'clue' ? q.ask : q.say, a: q.cards[q.a].w, o: q.cards.map(function (c) { return c.w; }), pics: true, far: true, src: q, label: q.t === 'clue' };
          (function wait(k) { if (at[i] <= s.round || !s.scene.isActive()) return; if (it.o.every(function (w) { return s.textures.exists('w_' + w); })) { s.qs[at[i]] = it; return; } if (k < 40) setTimeout(function () { wait(k + 1); }, 250); })(0);
        });
      });
    },
    sayQ: function () { var q = this.qs[this.round]; return q ? q.say || q.t.replace(/ ?___ ?/, ' blank ') : ''; },
    updHud: function () {
      var q = this.qs[this.round], g = this.dots;
      if (q && !this.told) { this.qText.setText(q.t.replace('___', '_____')); this.qText.setFontSize(34); if (this.qText.height > 84) this.qText.setFontSize(27); this.spk.check(); }
      this.hudG.setText(String(this.score)); this.hudS.setText(String(this.stars));
      g.clear(); for (var i = 0; i < this.total; i++) { g.fillStyle(0x13294b, 0.55).fillCircle(W / 2 - (this.total - 1) * 14 + i * 28, 116, 10); g.fillStyle(i < this.round ? 0xffc21f : i === this.round ? 0xffffff : 0x8fa3c4, 1).fillCircle(W / 2 - (this.total - 1) * 14 + i * 28, 116, 7); }
    },
    go: function (n) { while (this.running && this.lane !== n) this.steer(n > this.lane ? 1 : -1); },
    countdown: function () {
      var s = this, lights = [];
      for (var i = 0; i < 3; i++) lights.push(s.add.circle(W / 2 - 50 + i * 50, 160, 20, 0x5a1a1a).setStrokeStyle(4, 0x2d2a3e).setDepth(60));
      var hint = txt(s, W / 2, 210, 'Steer to the right board. Catch the stars!', 30, '#fff', { stroke: INK, strokeThickness: 6 }).setDepth(60);
      sfx('go');
      [0, 1, 2].forEach(function (i) { s.time.delayedCall(i * 500, function () { lights[i].setFillStyle(0xff3b3b); }); });
      s.time.delayedCall(1500, function () { lights.forEach(function (c) { c.setFillStyle(0x3bff6e); }); s.running = true; s.stretch(9); });
      s.time.delayedCall(2300, function () { lights.forEach(function (c) { c.destroy(); }); hint.destroy(); });
    },
    steer: function (d) {
      if (!this.running) return;
      var n = Phaser.Math.Clamp(this.lane + d, -1, 1); if (n === this.lane) return;
      this.lane = n;
      this.tweens.add({ targets: this.kart, angle: d * 8, yoyo: true, duration: 140 });
    },
    /* a free stretch of road before each gate: stars to catch and a puddle to go round */
    stretch: function (len) {
      var s = this, lane = Phaser.Math.Between(-1, 1), z = 9, wet = 0; s.updHud();
      while (z < 9 + len) {
        if (Math.random() < 0.55) lane = Phaser.Math.Clamp(lane + (Math.random() < 0.5 ? -1 : 1), -1, 1);
        s.item('star', lane, z); if (!wet && z > 13 && s.round) { wet = 1; s.item('puddle', lane === 0 ? (Math.random() < 0.5 ? -1 : 1) : 0, z); }
        z += 2.6;
      }
      s.ahead = z - 6; s.waiting = true;
    },
    item: function (kind, lane, z) { var s = this; s.items.push({ kind: kind, lane: lane, z: z, im: s.add.image(0, 0, kind === 'star' ? 'i_star' : 'i_puddle').setOrigin(0.5, kind === 'star' ? 1.25 : 0.8) }); },
    spawn: function () {
      var s = this, q = s.qs[s.round];
      if (!q) return;
      s.gateLayer.removeAll(true);
      var cards = q.o.map(function (o, i) {
        var c = s.add.container(0, 0), phrase = !q.pics && s.mode === 'phrase', wide = phrase ? 290 : 224, hgt = q.pics ? (q.label ? 270 : 224) : phrase ? 170 : 120;
        var g = s.add.graphics(); g.fillStyle(0x000000, 0.25).fillRoundedRect(-wide / 2, -hgt + 8, wide, hgt, 24);
        g.fillStyle(0xffffff, 1).fillRoundedRect(-wide / 2, -hgt, wide, hgt, 24); g.lineStyle(8, [0x3a82dc, 0xee7a2e, 0x3f9a4a][i], 1).strokeRoundedRect(-wide / 2, -hgt, wide, hgt, 24);
        g.fillStyle(0xffffff, 1).fillRect(-wide / 2 + 14, 0, 12, 90).fillRect(wide / 2 - 26, 0, 12, 90);
        c.add(g);
        if (q.pics) { var im = s.add.image(0, -hgt + 112, q.far ? 'w_' + o : picOf(s.land, o)); im.setScale(204 / im.height); c.add(im); if (q.label) c.add(txt(s, 0, -25, o, 34, '#13294b')); }
        else c.add(txt(s, 0, -hgt / 2, o, phrase ? (o.length > 30 ? 25 : 30) : o.length > 9 ? 34 : 42, '#13294b', { wordWrap: { width: wide - 30 } }));
        if (q.out && q.out.indexOf(o) >= 0) c.setAlpha(0.3);
        c.ans = o; c.lane = i - 1; c.wide = wide; c.high = hgt;
        s.gateLayer.add(c);
        return c;
      });
      s.gate = { z: 24, cards: cards, q: q, hit: false }; s.pace = q.pics ? (q.label ? 4.2 : 6) : s.mode === 'phrase' ? 3 : 4;
      s.updHud();
      if (!q.out || q.pics) s.time.delayedCall(250, function () { say(s.sayQ()); });
    },
    project: function (x, z) { var sc = FOC / z; return { x: W / 2 + (x - this.camX) * sc, y: HOR + CAMH * sc, s: sc }; },
    update: function (t, dt) {
      var s = this; dt = Math.min(dt, 50) / 1000;
      var want = !s.running ? 0 : s.slip > 0 ? 3 : s.turbo > 0 ? 15 : s.gate && !s.gate.hit ? s.pace : 9; s.slip -= dt; s.turbo = (s.turbo || 0) - dt;
      s.speed += Phaser.Math.Clamp(want - s.speed, -20 * dt, 12 * dt);
      var mv = s.speed * dt; s.pos += mv;
      var targetX = s.lane * 2.2; s.camX = (s.camX || 0) + (targetX * 0.35 - (s.camX || 0)) * Math.min(1, dt * 4);
      s.kartX = (s.kartX || 0) + (targetX - (s.kartX || 0)) * Math.min(1, dt * 9);
      // road
      var g = s.road; g.clear();
      g.fillStyle(s.land.ground, 1).fillRect(0, HOR, W, H - HOR);
      var segs = 60, zFar = 60, zNear = 1.2;
      for (var i = 0; i < segs; i++) {
        var z1 = zFar - (zFar - zNear) * i / segs, z2 = zFar - (zFar - zNear) * (i + 1) / segs;
        var a = s.project(0, z1), b = s.project(0, z2), stripe = Math.floor((z1 + s.pos) / 2.4) % 2 === 0;
        g.fillStyle(stripe ? s.land.ground : s.land.ground2, 1).fillRect(0, a.y, W, b.y - a.y + 1);
        var rw = ROADW + 0.5;
        g.fillStyle(stripe ? 0xff5ca8 : 0xffffff, 1).fillPoints([{ x: a.x - rw * a.s, y: a.y }, { x: a.x + rw * a.s, y: a.y }, { x: b.x + rw * b.s, y: b.y }, { x: b.x - rw * b.s, y: b.y }], true);
        g.fillStyle(s.land.road, 1).fillPoints([{ x: a.x - ROADW * a.s, y: a.y }, { x: a.x + ROADW * a.s, y: a.y }, { x: b.x + ROADW * b.s, y: b.y }, { x: b.x - ROADW * b.s, y: b.y }], true);
        if (stripe) [-1.1, 1.1].forEach(function (lx) { var p1 = s.project(lx, z1), p2 = s.project(lx, z2); g.fillStyle(0xffffff, 0.8).fillPoints([{ x: p1.x - 0.05 * p1.s, y: p1.y }, { x: p1.x + 0.05 * p1.s, y: p1.y }, { x: p2.x + 0.05 * p2.s, y: p2.y }, { x: p2.x - 0.05 * p2.s, y: p2.y }], true); });
      }
      // side props
      s.props.forEach(function (p) {
        p.z -= mv; if (p.z < 1.3) { p.z += 56; }
        var pr = s.project(p.x, p.z); p.im.setPosition(pr.x, pr.y).setScale(pr.s / 300).setDepth(30 - p.z / 2).setVisible(p.z < 58);
      });
      // stars and puddles
      s.items = s.items.filter(function (o) {
        o.z -= mv; if (o.z < 1.2) { o.im.destroy(); return false; }
        var pr = s.project(o.lane * 2.2, o.z); o.im.setPosition(pr.x, pr.y).setScale(pr.s / (o.kind === 'star' ? 105 : 125)).setDepth(o.kind === 'star' ? 34 - o.z / 2 : 29).setVisible(o.z < 34); if (o.kind === 'star' && !calm) o.im.scaleX *= Math.cos(t / 260 + o.z * 0);
        if (!o.hit && o.z <= KZ + 0.25) { o.hit = true; if (Math.abs(s.kartX - o.lane * 2.2) < 1.05) { if (o.kind === 'star') { s.stars++; sfx('tap'); s.hudS.setText(String(s.stars)); o.im.destroy(); return false; } s.slip = 0.9; sfx('dig'); if (!calm) s.tweens.add({ targets: s.kart, angle: 9, yoyo: true, repeat: 2, duration: 90, onComplete: function () { s.kart.angle = 0; } }); } }
        return true;
      });
      if (s.waiting) { s.ahead -= mv; if (s.ahead <= 0) { s.waiting = false; s.spawn(); } }
      // gate
      if (s.gate) {
        var gz = s.gate.z -= mv;
        s.gate.cards.forEach(function (c) { var zz = Math.max(gz, 0.6), pr = s.project(c.lane * 2.2, zz), mid = s.project(0, zz), sc = Math.max(pr.s / FOC * 2.1, Math.min(0.92, 0.5 + (24 - gz) * 0.03)), gap = Math.max(Math.abs(pr.x - mid.x), c.wide * sc + 14); c.setPosition(mid.x + c.lane * gap, Math.max(pr.y, 134 + c.high * sc)).setScale(sc).setDepth(32 - gz / 2); });
        s.gateLayer.setDepth(36);
        if (!s.gate.hit && gz <= KZ) s.check();
        if (gz < 0.9) { s.gateLayer.removeAll(true); var was = s.gate; s.gate = null; if (was.next) was.next(); }
      }
      // kart
      var kp = s.project(s.kartX, KZ); s.kart.x = kp.x;
    },
    check: function () {
      var s = this, gt = s.gate, q = gt.q; gt.hit = true;
      var hitCard = gt.cards.find(function (c) { return c.lane === s.lane; }), right = hitCard && hitCard.ans === q.a;
      if (right) {
        if (q.out) s.stars += 2; else s.score++; sfx('gem'); s.turbo = 1.1;
        var gem = s.add.image(s.kart.x, H - 160, q.out ? 'i_star' : 'c_gem').setScale(0.8).setDepth(60);
        s.tweens.add({ targets: gem, x: 880, y: q.out ? 78 : 34, scale: 0.4, duration: 600, onComplete: function () { gem.destroy(); } });
        s.cheer((q.out ? 'Good try! ' : ['Great! ', 'Yes! ', 'Super! ', 'Well done! '][s.round % 4]) + (q.pics ? q.a : ''), '#1d6b33');
        if (!q.pics) say(q.t.indexOf('___') >= 0 ? q.t.replace('___', q.a) : q.a); else say(q.a);
        if (q.src) IFPic.mark(s.land.level, q.src);
      } else {
        sfx('bad'); s.slip = 0.7; q.out = (q.out || []).concat(hitCard ? hitCard.ans : []);
        if (!calm) s.tweens.add({ targets: s.kart, angle: { from: -10, to: 10 }, yoyo: true, repeat: 1, duration: 110, onComplete: function () { s.kart.angle = 0; } });
        s.cheer(q.pics && hitCard ? 'That’s ' + IFPic.said(hitCard.ans) + '. Try again!' : 'Not this one. Try again!', '#8a4b12');
      }
      s.updHud();
      gt.next = function () {
        if (!right) { s.spawn(); return; }
        s.round++; s.updHud();
        if (s.round >= s.total) { s.running = false; s.time.delayedCall(700, function () { s.finish(); }); }
        else s.stretch(11);
      };
    },
    cheer: function (m, col) { var s = this; s.told = true; s.qText.setText(m).setColor(col).setFontSize(36); s.time.delayedCall(m.indexOf('gain') > 0 ? 1500 : 1000, function () { s.told = false; s.qText.setColor('#13294b'); s.updHud(); }); },
    finish: function () {
      var s = this, st = s.score >= 7 ? 3 : s.score >= 5 ? 2 : s.score >= 4 ? 1 : 0;
      if (st) reward(s, s.land, 'kart', s.score + ' gems out of ' + s.total + ' and ' + s.stars + ' stars', st);
      else tryAgain(s, s.land, 'kart', 'You got ' + s.score + (s.score === 1 ? ' gem' : ' gems') + '. Get 4 or more to win a feather.');
    }
  });

  /* ================= WORD MINE ================= */
  var TS = 80, COLS = 9, ROWS = 26, OX = (W - COLS * TS) / 2, TOP = 260;
  var MineScene = new Phaser.Class({
    Extends: Phaser.Scene, initialize: function () { Phaser.Scene.call(this, 'mine'); },
    init: function (d) { this.li = d.land; this.land = LANDS[d.land]; },
    create: function () {
      var s = this, l = s.land;
      s.qs = l.mine.slice(); s.found = 0; s.right = 0; s.busy = false;
      s.cameras.main.setBounds(0, 0, W, TOP + ROWS * TS + 40);
      var bg = s.add.graphics();
      bg.fillGradientStyle(l.sky[0], l.sky[0], l.sky[1], l.sky[1], 1).fillRect(0, 0, W, TOP);
      bg.fillStyle(0x5b3a22, 1).fillRect(0, TOP, W, ROWS * TS + 40);
      bg.fillStyle(0x3a2414, 1).fillRect(0, TOP, OX, ROWS * TS + 40).fillRect(OX + COLS * TS, TOP, OX, ROWS * TS + 40);
      if (l.night) for (var i = 0; i < 40; i++) bg.fillStyle(0xffffff, 0.8).fillCircle(Math.random() * W, Math.random() * TOP, 1.5);
      s.add.image(OX - 66, TOP, s.textures.exists('c_' + l.props[0]) ? 'c_' + l.props[0] : 'p_' + l.props[0]).setOrigin(0.5, 1).setScale(0.55);
      s.add.image(OX + COLS * TS + 62, TOP, 'c_house').setOrigin(0.5, 1).setScale(0.6);
      // gems at set depths, in reachable columns
      var gemRows = [1, 4, 7, 10, 14, 18], gemAt = {};
      gemRows.forEach(function (r, k) { gemAt[r + ':' + Phaser.Math.Between(1, COLS - 2)] = k; });
      s.grid = [];
      for (var r = 0; r < ROWS; r++) {
        s.grid.push([]);
        for (var c = 0; c < COLS; c++) {
          var hp = r === 0 ? 1 : r < 12 ? 2 : 3, key = r + ':' + c;
          var col = r === 0 ? 0x6cc865 : r < 9 ? 0xa86a3d : r < 18 ? 0x8a8f9c : 0x5d5470;
          var x = OX + c * TS, y = TOP + r * TS;
          var gg = s.add.graphics();
          gg.fillStyle(col, 1).fillRect(x + 1, y + 1, TS - 2, TS - 2);
          gg.fillStyle(0x000000, 0.12).fillRect(x + 1, y + TS - 10, TS - 2, 9);
          gg.fillStyle(0xffffff, 0.12).fillRect(x + 6, y + 6, 10, 6).fillRect(x + 34, y + 30, 8, 6);
          if (r === 0) gg.fillStyle(0xa86a3d, 1).fillRect(x + 1, y + 26, TS - 2, TS - 27);
          var cell = { r: r, c: c, hp: hp, max: hp, g: gg, gem: gemAt[key] };
          if (cell.gem != null) { cell.gi = s.add.image(x + TS / 2, y + TS / 2, 'c_gem').setScale(0.42).setAlpha(0.75); s.tweens.add({ targets: cell.gi, alpha: 1, scale: 0.48, yoyo: true, repeat: -1, duration: 600 }); }
          s.grid[r].push(cell);
        }
      }
      s.pr = -1; s.pc = 4; s.aim = s.add.graphics().setDepth(19);
      s.player = s.add.image(0, 0, 'c_mia').setOrigin(0.5, 1).setScale(0.25).setDepth(20);
      s.placePlayer(true);
      s.cameras.main.startFollow(s.player, true, 0.1, 0.1, 0, 60);
      // HUD fixed to camera
      var hud = s.add.graphics().setScrollFactor(0).setDepth(80);
      hud.fillStyle(0x13294b, 0.92).fillRoundedRect(110, 10, 740, 66, 24);
      s.add.image(160, 43, 'c_gem').setScale(0.5).setScrollFactor(0).setDepth(81);
      s.hud = txt(s, W / 2, 43, '', 28, '#fff').setScrollFactor(0).setDepth(81);
      backBtn(s);
      s.input.on('pointerup', function (p) {
        if (s.busy) return;
        var wx = p.worldX, wy = p.worldY, c = Math.floor((wx - OX) / TS), r = Math.floor((wy - TOP) / TS);
        if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return;
        var adj = (r === s.pr + 1 && c === s.pc) || (r === s.pr && Math.abs(c - s.pc) === 1) || (s.pr === -1 && r === 0 && Math.abs(c - s.pc) <= 1);
        var cell = s.grid[r][c];
        if (!cell.g) { if (r === s.pr && Math.abs(c - s.pc) === 1) { s.pc = c; s.placePlayer(); } return; }
        if (!adj) { s.hint('Tap a bright block next to Mia.'); return; }
        s.dig(cell);
      });
      s.input.keyboard && s.input.keyboard.on('keydown', function (e) {
        var d = { ArrowLeft: [0, -1], a: [0, -1], ArrowRight: [0, 1], d: [0, 1], ArrowDown: [1, 0], s: [1, 0] }[e.key]; if (!d || s.busy) return;
        var c = s.pc + d[1], cell = (s.grid[s.pr + d[0]] || [])[c];
        if (s.pr < 0 && d[1]) { if (c >= 0 && c < COLS) { s.pc = c; s.placePlayer(); } return; }
        if (!cell) return; if (!cell.g) { s.pc = c; s.placePlayer(); } else s.dig(cell);
      });
      s.updHud();
      s.hint('Dig to the gems! Tap a bright block.');
    },
    hint: function (m) {
      var s = this; if (s.hintT) s.hintT.destroy();
      s.hintT = txt(s, W / 2, 106, m, 30, '#fff', { stroke: INK, strokeThickness: 6 }).setScrollFactor(0).setDepth(82);
      s.tweens.add({ targets: s.hintT, alpha: 0, delay: 2200, duration: 500 });
    },
    updHud: function () { this.hud.setText(this.right + ' / ' + this.qs.length + '     Depth ' + Math.max(0, this.pr + 1) + ' m     ' + this.land.name); },
    placePlayer: function (now) {
      var s = this;
      while (s.pr + 1 < ROWS && !s.grid[s.pr + 1][s.pc].g) s.pr++;
      var x = OX + s.pc * TS + TS / 2, y = TOP + (s.pr + 1) * TS;
      if (now) s.player.setPosition(x, y); else s.tweens.add({ targets: s.player, x: x, y: y, duration: 220, ease: 'Quad.easeIn' });
      s.player.setFlipX(false); s.showAim();
      s.updHud && s.hud && s.updHud();
    },
    /* the blocks that can be dug now are framed */
    showAim: function () {
      var s = this, g = s.aim; g.clear(); [[1, 0], [0, -1], [0, 1]].forEach(function (d) { var r = s.pr + d[0], c = s.pc + d[1], cell; if (s.pr === -1 && d[1]) r = 0; cell = (s.grid[r] || [])[c]; if (cell && cell.g) { g.lineStyle(5, 0xffe27a, 1).strokeRoundedRect(OX + c * TS + 4, TOP + r * TS + 4, TS - 8, TS - 8, 12); } });
    },
    dig: function (cell) {
      var s = this; cell.hp--; sfx('dig');
      s.tweens.add({ targets: s.player, angle: { from: -12, to: 12 }, yoyo: true, duration: 80 });
      var x = OX + cell.c * TS, y = TOP + cell.r * TS;
      for (var i = 0; i < 4; i++) { var bit = s.add.rectangle(x + TS / 2, y + TS / 2, 8, 8, 0x8a5a3c).setDepth(30); s.tweens.add({ targets: bit, x: bit.x + Phaser.Math.Between(-40, 40), y: bit.y + Phaser.Math.Between(-40, 10), alpha: 0, duration: 400, onComplete: function (o, t) { t[0].destroy(); } }); }
      if (cell.hp > 0) { cell.g.setAlpha(0.45 + 0.55 * cell.hp / cell.max); return; }
      cell.g.destroy(); cell.g = null;
      if (cell.r === s.pr && cell.c !== s.pc) s.pc = cell.c;
      if (cell.r === 0 && s.pr === -1) s.pc = cell.c;
      s.placePlayer();
      if (cell.gi) { var gi = cell.gi; s.tweens.killTweensOf(gi); s.busy = true; s.time.delayedCall(300, function () { gi.destroy(); s.quiz(cell); }); }
    },
    /* the questions of this visit: the land's own six; when it was finished before, three of them make room for new ones from the level's bank */
    quiz: function (cell) {
      var s = this, l = s.land, n = cell.gem, again = landDone(l.id).mine && YL.test(l.level) && n % 2 === 1;
      (again ? bank().then(function (kb) { return IFPic.heard(kb, l.level, 20).then(function (h) { return IFPic.pick(kb, l.level, 1, { canSay: h })[0]; }); }).catch(function () { return null; }) : Promise.resolve(null)).then(function (q) { return q || toCard(l, s.qs[n]); }).then(function (q) {
        if (!s.scene.isActive()) return;
        IFPic.ask(q, { level: again ? l.level : null, onRight: function () { sfx('good'); }, onWrong: function () { sfx('bad'); }, onStep: function () { sfx('tap'); }, onDone: function (first) {
          if (!s.scene.isActive()) return;
          if (first) s.right++; s.found++; sfx('gem'); s.won(cell, q); s.busy = s.found >= s.qs.length; s.updHud();
          if (s.found >= s.qs.length) s.time.delayedCall(1400, function () {
            var st = s.right >= 6 ? 3 : s.right >= 5 ? 2 : s.right >= 4 ? 1 : 0;
            if (st) reward(s, l, 'mine', s.right + ' gems out of ' + s.qs.length, st);
            else tryAgain(s, l, 'mine', 'You got ' + s.right + (s.right === 1 ? ' gem' : ' gems') + ' on the first try. Get 4 or more to win a feather.');
          });
        } });
      });
    },
    /* the gem turns into a picture that stays in the mine wall */
    won: function (cell, q) {
      var s = this, x = OX + cell.c * TS + TS / 2, y = TOP + cell.r * TS + TS / 2, src = q.img || (q.cards[q.a || 0] || {}).img, tex = 'q_' + (q.id || cell.gem);
      var gem = s.add.image(x, y, 'c_gem').setScale(0.9).setDepth(30); s.tweens.add({ targets: gem, y: y - 150, alpha: 0, duration: calm ? 200 : 900, onComplete: function () { gem.destroy(); } });
      if (!src) return; if (!s.textures.exists(tex)) s.game.kqCard(tex, src);
      (function wait(k) { if (!s.scene.isActive() || k > 20) return; if (!s.textures.exists(tex)) return setTimeout(function () { wait(k + 1); }, 150); var side = s.pc < COLS / 2 ? OX + COLS * TS + 60 : OX - 60, im = s.add.image(x, y, tex).setScale(0.05).setDepth(18); s.tweens.add({ targets: im, x: side, scale: 104 / 260, duration: calm ? 1 : 700, ease: 'Back.easeOut' }); })(0);
    }
  });

  /* ---------- start ---------- */
  window.addEventListener('load', function () {
    window.KQ_GAME = new Phaser.Game({
      type: Phaser.AUTO, parent: 'game', width: W, height: H, backgroundColor: '#2a1f5c',
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      render: { antialias: true, roundPixels: false },
      input: { activePointers: 2 },
      scene: [Boot, MapScene, StoryScene, KartScene, MineScene]
    });
  });
})();
