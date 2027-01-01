/* IF Games: the game selection screen.
   Games come from /app/data.js (names, levels) and /a/_shared/ifg/catalog.js (cover, world, weather). Every game opens through
   /app/#/play/<id>, so accounts, limits and results work exactly as before. ?for=kids shows the young learners' list. */
(function () {
  'use strict';
  var D = document, $ = function (s) { return D.querySelector(s); }, C = window.IFG_CATALOG, G = window.IFG, Q = new URLSearchParams(location.search), KIDS = Q.get('for') === 'kids';
  var TABS = [['all', 'All games'], ['solo', 'On my own'], ['board', 'Board games'], ['group', 'With a group'], ['kids', 'Young learners']];
  var KIND = { board: ['chess', 'chess-lessons', 'word-tiles', 'city-tycoon', 'money-map', 'arena'], group: ['live', 'alias', 'taboo', 'spyfall', 'alibi', 'mafia-live', 'mystery-live'] };
  var forKids = function (it) { return it.tr === 'kids' || /^(chess|chess-lessons|live)$/.test(it.id); };
  var ALL = Object.keys(C).map(function (id) { return window.IFX_DIR.filter(function (x) { return x.id === id && x.s !== 'archive'; })[0]; }).filter(Boolean)
    .filter(function (it) { return KIDS ? forKids(it) : it.id !== 'bq-kids'; });
  var tab = 'all', now = null, list = [];
  var kind = function (id) { return KIND.board.indexOf(id) >= 0 ? 'board' : KIND.group.indexOf(id) >= 0 ? 'group' : 'solo'; };
  var name = function (it) { return C[it.id].adv && it.adv ? it.adv : it.t.replace(' 3D', '').replace(' (3D)', '').replace(/ for kids.*/, ' Kids').replace(': play online', ''); };
  var levels = function (it) { var l = it.lv || []; return !l.length ? '' : l.length === 1 ? 'Level ' + l[0] : 'Levels ' + l[0] + ' to ' + l[l.length - 1]; };

  $('#back').innerHTML = G.icon('back'); $('#set').innerHTML = G.icon('cog');
  $('#set').onclick = function () { G.settings.open(['music', 'steer', 'hand', 'sens', 'speed']); };

  /* ---------- the big picture ---------- */
  var pic = $('.lob-pic');
  function show(it) {
    var c = C[it.id], src = IFG_COVER(it.id, true), im = new Image(); im.alt = ''; im.decoding = 'async'; im.style.setProperty('--at', c.at + '%');
    var on = function () { if (now !== it) return; [].forEach.call(pic.querySelectorAll('img'), function (o) { if (o !== im) { o.classList.remove('on'); setTimeout(function () { o.remove(); }, 700); } }); pic.appendChild(im); im.getBoundingClientRect(); im.classList.add('on'); };
    im.onload = on; im.onerror = function () { if (im.src.indexOf('/s/') < 0) im.src = IFG_COVER(it.id); }; im.src = src;
  }
  function pick(it, quiet) {
    if (!it || now === it) return; now = it; var c = C[it.id], k = kind(it.id);
    D.documentElement.setAttribute('data-world', c.world);
    $('.lob-kind').textContent = [levels(it), k === 'group' ? 'for a group' : k === 'board' ? 'board game' : 'on your own', c.adv && it.adv ? it.t : ''].filter(Boolean).join(', ');
    $('.lob-info h1').textContent = name(it); $('.lob-say').textContent = c.d;
    var p = $('#play'); p.innerHTML = G.icon('play') + 'Play'; p.href = '/app/#/play/' + it.id + (c.adv ? '?mode=adventure' : ''); p.setAttribute('aria-label', 'Play ' + name(it));
    var o = $('#old'); o.hidden = !c.adv; o.textContent = 'Classic game'; o.href = '/app/#/play/' + it.id; o.setAttribute('aria-label', 'Play the classic ' + it.t);
    [].forEach.call($('.lob-rail').children, function (b) { b.setAttribute('aria-pressed', b.dataset.id === it.id); });
    var b = $('.lob-rail [aria-pressed=true]'), R = $('.lob-rail'); if (b) R.scrollTo({ left: b.offsetLeft - (R.clientWidth - b.offsetWidth) / 2, behavior: quiet || G.calm() ? 'auto' : 'smooth' });
    var info = $('.lob-info'); info.classList.remove('lob-in'); void info.offsetWidth; info.classList.add('lob-in');
    show(it); air(c.air); if (!quiet) G.sound.cue('tick'); G.store.set('ifg.last', it.id);
  }
  function step(d) { var i = list.indexOf(now); pick(list[(i + d + list.length) % list.length]); }
  function play() { G.sound.cue('go'); G.haptic('hit'); G.wipe(function () { location.href = $('#play').href; }); }
  $('#play').onclick = function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); play(); };

  /* ---------- the row of games ---------- */
  function rail() {
    list = ALL.filter(function (it) { return tab === 'all' || (tab === 'kids' ? forKids(it) : kind(it.id) === tab); });
    var R = $('.lob-rail'); R.innerHTML = '';
    list.forEach(function (it) {
      var b = G.el('button', '', '<img alt="" loading="lazy" width="320" height="180" src="' + IFG_COVER(it.id) + '"><span>' + G.esc(name(it)) + '</span>'), fresh = false; b.type = 'button'; b.dataset.id = it.id; b.setAttribute('aria-pressed', 'false');
      /* moving to a game shows it; pressing it again, or Enter, starts it */
      b.addEventListener('pointerdown', function () { fresh = now !== it; }); b.onfocus = function () { if (b.matches(':focus-visible')) pick(it); };
      b.onclick = function (e) { if (e.detail && fresh) pick(it); else if (now === it) play(); else pick(it); fresh = false; }; R.appendChild(b);
    });
  }
  function tabs() {
    var N = $('.lob-tabs'); N.innerHTML = ''; if (KIDS) return;
    TABS.forEach(function (t) { var b = G.el('button', '', t[1]); b.type = 'button'; b.setAttribute('aria-pressed', t[0] === tab); b.onclick = function () { tab = t[0]; [].forEach.call(N.children, function (o) { o.setAttribute('aria-pressed', o === b); }); G.sound.cue('press'); rail(); var keep = list.indexOf(now) >= 0 ? now : list[0]; now = null; pick(keep, true); }; N.appendChild(b); });
  }

  /* ---------- hands: keys, controller, swipe ---------- */
  D.addEventListener('keydown', function (e) {
    if (D.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return; var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], a = D.activeElement, inTabs = a && a.closest && a.closest('.lob-tabs');
    if (d && !inTabs) { e.preventDefault(); step(d); var b = $('.lob-rail [aria-pressed=true]'); if (a && a.closest('.lob-rail') && b) b.focus({ preventScroll: true }); }
    else if (e.key === 'Enter' && (!a || a === D.body)) play();
  });
  G.input.use({ back: ['Escape'] }); G.input.on('back', function () { location.href = $('#back').href; });
  (function loop() { G.input.poll(false); setTimeout(loop, 60); })();
  var sx = 0, sy = 0; $('.lob-main').addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; if (e.target.closest('.lob-rail')) sx = NaN; }, { passive: true });
  $('.lob-main').addEventListener('touchend', function (e) { var t = e.changedTouches[0], x = t.clientX - sx; if (Math.abs(x) > 56 && Math.abs(x) > 1.6 * Math.abs(t.clientY - sy)) step(x < 0 ? 1 : -1); }, { passive: true });

  /* ---------- weather over the picture: light, and off when the player wants calm ---------- */
  var cv = $('.lob-air'), cx = cv.getContext('2d'), P = [], sky = '', last = 0;
  function air(k) { sky = k; P = []; var n = { rain: 70, snow: 60, dust: 26, motes: 22, fire: 22, confetti: 34 }[k] || 0; if (G.quality() === 'low') n = Math.round(n / 3); for (var i = 0; i < n; i++) P.push({ x: Math.random(), y: Math.random(), z: .4 + Math.random() * .6, p: Math.random() * 6.3 }); }
  var COL = ['#FFC24B', '#FF8FB4', '#8CCBFF', '#46DDA0'];
  function draw(t) {
    requestAnimationFrame(draw); if (D.hidden || t - last < 32) return; var dt = Math.min(.06, (t - last) / 1000); last = t;
    var w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } cx.clearRect(0, 0, w, h); if (G.calm()) return;
    P.forEach(function (o, i) {
      o.p += dt; if (sky === 'rain') { o.y += dt * 1.7 * o.z; o.x -= dt * .16 * o.z; } else if (sky === 'snow') { o.y += dt * .07 * o.z; o.x += Math.sin(o.p * .7) * dt * .02 - dt * .012; } else if (sky === 'confetti') { o.y += dt * .11 * o.z; o.x += Math.sin(o.p * 1.4) * dt * .03; } else { o.y -= dt * .012 * o.z; o.x += Math.sin(o.p * .5) * dt * .012; }
      if (o.y > 1.03) { o.y = -.03; o.x = Math.random(); } if (o.y < -.03) o.y = 1.03; o.x = (o.x + 1) % 1; var x = o.x * w, y = o.y * h;
      if (sky === 'rain') { cx.strokeStyle = 'rgba(214,230,255,' + .26 * o.z + ')'; cx.lineWidth = 1.2 * o.z; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - 2.4 * o.z, y + 25 * o.z); cx.stroke(); }
      else if (sky === 'confetti') { cx.save(); cx.translate(x, y); cx.rotate(o.p); cx.scale(1, Math.cos(o.p * 2.3)); cx.fillStyle = COL[i % 4]; cx.globalAlpha = .85; cx.fillRect(-4, -6, 8 * o.z, 12 * o.z); cx.restore(); }
      else { var glow = sky === 'fire' ? .25 + .75 * Math.pow(Math.sin(o.p * 1.1) * .5 + .5, 2) : sky === 'snow' ? .8 : .34; cx.fillStyle = sky === 'snow' ? 'rgba(255,255,255,' + glow * o.z + ')' : 'rgba(255,220,140,' + glow * o.z + ')'; cx.beginPath(); cx.arc(x, y, (sky === 'snow' ? 2.6 : 2) * o.z, 0, 6.3); cx.fill(); if (sky === 'fire') { cx.fillStyle = 'rgba(255,196,80,' + glow * .16 + ')'; cx.beginPath(); cx.arc(x, y, 9 * o.z, 0, 6.3); cx.fill(); } }
    });
  }
  requestAnimationFrame(draw);

  tabs(); rail(); var want = Q.get('game') || G.store.get('ifg.last', ''); pick(list.filter(function (it) { return it.id === want; })[0] || list[0], true);
  window.IFLOBBY = { list: function () { return list.map(function (x) { return x.id; }); }, now: function () { return now.id; }, pick: function (id) { pick(ALL.filter(function (x) { return x.id === id; })[0]); } };
})();
