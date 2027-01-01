/* IF Games kit: settings, sound, touch, keyboard, controller, loading and the locker. One file, no libraries, works offline.
     <html data-world="rally">  tokens.css  kit.css  kit.js
   IFG.settings.get('sfx')            player's choices, one save for all games ('ifg.settings.v1')
   IFG.settings.open(['steer'])       the settings sheet; pass the names of extra rows a game really uses
   IFG.sound.cue('ok')                short sounds made in code; IFG.sound.cheer(1) the crowd; IFG.sound.engine() a motor
   IFG.haptic('tap'|'hit'|'win')      phones that can; off when the player says so
   IFG.input.use({left:['ArrowLeft','a'],…})   IFG.input.on('pause',fn)   IFG.input.down('left')   IFG.input.x()
   IFG.pad(button,'left')  IFG.stick(zone)     touch controls that feed the same actions
   IFG.load({title,tip,cover})        → {to(0..1), done(), fail(message, retry)}
   IFG.quality()                      'low' | 'mid' | 'high';  IFG.guard(canvas, back)  picture lost → ask to start it again
   IFG.locker                         cosmetic things earned with stars; nothing here can be bought or won by chance         */
window.IFG = window.IFG || (function () {
  'use strict';
  var D = document, H = D.documentElement, W = window, G = {};
  var store = G.store = { get: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
  var el = G.el = function (tag, cls, html) { var n = D.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  var esc = G.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var mq = function (q) { return !!(W.matchMedia && matchMedia(q).matches); };

  /* ---------- pictures for buttons: what the button does, never a letter ---------- */
  var P = { left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', brake: '<path d="M8 4h8l1 13a5 3 0 0 1-10 0z"/><path d="M9.5 9h5M9.3 12.5h5.4"/>', drift: '<path d="M4 19c7 0 5-7 9-9s6 1 7-5"/><path d="M4 14c4 0 3-4 5-6"/><path d="M17 3l3 2-2 3"/>', boost: '<path d="M13 2 5 13h6l-1 9 9-12h-6z"/>', jump: '<path d="M12 20V6"/><path d="m6 11 6-6 6 6"/><path d="M6 21h12"/>', hand: '<path d="M8 13V6a1.6 1.6 0 0 1 3.200 0v5M11.200 11V4.500a1.600 1.600 0 0 1 3.200 0V11M14.400 11V6.500a1.600 1.600 0 0 1 3.200 0V15c0 4-2.500 6.500-6 6.500S7 19.500 5 15l-1-2.500c-.5-1.500 1.500-2.300 2.500-1z"/>', talk: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>', pause: '<path d="M8 5v14M16 5v14"/>', cog: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.800"/><circle cx="8" cy="17" r="2.800"/>', sound: '<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z"/><path d="M16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z"/><path d="m17 9.500 5 5m0-5-5 5"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', star: '<path fill="currentColor" d="m12 3 2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/>', gem: '<path d="M7 4h10l4 5-9 11L3 9z"/><path d="M3 9h18M9 9l3 11 3-11-3-5z"/>', flag: '<path d="M6 21V4"/><path d="M6 4h12l-3 4 3 4H6"/>', home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', play: '<path fill="currentColor" d="M8 5v14l11-7z"/>', people: '<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6"/><path d="M16 5.500a3 3 0 0 1 0 5.500M17.500 14.500c2.300.7 3.500 2.600 3.500 5.500"/>', back: '<path d="M20 12H5"/><path d="m11 5-7 7 7 7"/>', hat: '<path d="M3 17c4 2.500 14 2.500 18 0-3-1-4-2-4-5a5 5 0 0 0-10 0c0 3-1 4-4 5z"/>', again: '<path d="M20 12a8 8 0 1 1-2.500-5.800"/><path d="M20 3v5h-5"/>' };
  G.icon = function (k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (P[k] || '') + '</svg>'; };

  /* ---------- settings ---------- */
  var KEY = 'ifg.settings.v1', BASE = { sfx: 80, music: 45, voice: 100, captions: true, haptics: true, motion: 'auto', text: 'normal', contrast: 'auto', quality: 'auto', view: 'auto', steer: 'buttons', hand: 'right', sens: 100, speed: 100, keys: {} }, V = Object.assign({}, BASE, store.get(KEY, {})), ears = [];
  function paint() { H.setAttribute('data-ifg-motion', G.calm() ? 'less' : 'full'); H.setAttribute('data-ifg-text', V.text); H.setAttribute('data-ifg-contrast', V.contrast); }
  G.calm = function () { return V.motion === 'less' || (V.motion !== 'full' && mq('(prefers-reduced-motion:reduce)')); };
  var set = function (k, v) { V[k] = v; store.set(KEY, V); paint(); ears.forEach(function (f) { f(k, v); }); };
  G.settings = { get: function (k) { return V[k]; }, set: set, on: function (f) { ears.push(f); }, open: openSettings, reset: function () { Object.keys(BASE).forEach(function (k) { set(k, k === 'keys' ? {} : BASE[k]); }); } };
  W.addEventListener('storage', function (e) { if (e.key === KEY) { V = Object.assign({}, BASE, store.get(KEY, {})); paint(); ears.forEach(function (f) { f('*'); }); } });
  paint(); if (W.matchMedia) try { matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', paint); } catch (e) {}

  var ROWS = {
    sfx: ['Sound effects', 'Engines, clicks, the crowd', 'range'], music: ['Music and background', '', 'range'], voice: ['Voices', 'People and the narrator', 'range'], captions: ['Captions', 'Show spoken words on the screen', 'sw'], haptics: ['Vibration', 'On phones and controllers that can', 'sw'],
    steer: ['Steering', 'How you drive on a touch screen', [['buttons', 'Arrows'], ['stick', 'Thumb stick'], ['halves', 'Tap a side']]], hand: ['Main buttons', 'Which thumb', [['left', 'Left hand'], ['right', 'Right hand']]], sens: ['Steering strength', '', 'range', 50, 150], speed: ['Game speed', 'Slower gives you more time', 'range', 60, 100],
    text: ['Text size', '', [['normal', 'Normal'], ['large', 'Large'], ['xl', 'Extra large']]], contrast: ['Contrast', '', [['auto', 'Normal'], ['more', 'High']]], motion: ['Movement', 'Less: no shaking, sweeping or speed effects', [['auto', 'Same as phone'], ['full', 'Full'], ['less', 'Less']]], quality: ['Picture', 'Simple keeps older phones smooth', [['auto', 'Automatic'], ['low', 'Simple'], ['high', 'Best']]], view: ['3D or 2D', '2D works on every device. Same game, same stars', [['auto', '3D'], ['2d', '2D']]]
  };
  function row(k) {
    if (k === 'view' && !G.webgl2()) return el('div', 'ifg-set', '<div><span>2D picture</span><small>This device cannot show the 3D picture</small></div>');
    var r = ROWS[k], n = el('div', 'ifg-set'), id = 'ifg-' + k; n.appendChild(el('div', '', '<span id="' + id + '">' + r[0] + '</span>' + (r[1] ? '<small>' + r[1] + '</small>' : '')));
    if (r[2] === 'range') { var i = el('input'); i.type = 'range'; i.min = r[3] || 0; i.max = r[4] || 100; i.step = 5; i.value = V[k]; i.setAttribute('aria-labelledby', id); i.oninput = function () { set(k, +i.value); }; i.onchange = function () { if (k === 'sfx') cue('ok'); }; n.appendChild(i); }
    else if (r[2] === 'sw') { var s = el('button', 'ifg-sw'); s.type = 'button'; s.setAttribute('role', 'switch'); s.setAttribute('aria-labelledby', id); s.setAttribute('aria-checked', !!V[k]); s.onclick = function () { set(k, !V[k]); s.setAttribute('aria-checked', !!V[k]); cue('tick'); haptic('tap'); }; n.appendChild(s); }
    else { var g = el('div', 'ifg-seg'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-labelledby', id); r[2].forEach(function (o) { var b = el('button', '', o[1]); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', V[k] === o[0]); b.tabIndex = V[k] === o[0] ? 0 : -1; b.onclick = function () { set(k, o[0]); [].forEach.call(g.children, function (c) { c.setAttribute('aria-checked', c === b); c.tabIndex = c === b ? 0 : -1; }); cue('tick'); }; g.appendChild(b); }); g.onkeydown = function (e) { var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); var L = [].slice.call(g.children), t = L[(L.indexOf(D.activeElement) + d + L.length) % L.length]; t.focus(); t.click(); }; n.appendChild(g); }
    return n;
  }
  /* a sheet over the game: closes with its button, Esc or B; the focus goes back where it was */
  G.sheet = function (title, fill, onClose) {
    var d = el('dialog', 'ifg ifg-sheet'), was = D.activeElement, h = el('header', '', '<h2 class="ifg-h1" id="ifg-st">' + esc(title) + '</h2>'), x = el('button', 'ifg-btn ifg-ico', G.icon('close')), b = el('div'); d.setAttribute('aria-labelledby', 'ifg-st'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = function () { d.close(); }; h.appendChild(x); d.appendChild(h); d.appendChild(b); fill(b, d); D.body.appendChild(d);
    d.addEventListener('close', function () { d.remove(); if (was && was.focus) was.focus(); if (onClose) onClose(); }); d.addEventListener('click', function (e) { if (e.target === d) { var r = d.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) d.close(); } }); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); return d;
  };
  function openSettings(extra, onClose) {
    extra = extra || []; return G.sheet('Settings', function (b, d) {
      var part = function (t, L) { if (!L.length) return; b.appendChild(el('h3', '', t)); L.forEach(function (k) { b.appendChild(row(k)); }); };
      part('Sound', ['sfx'].concat(extra.indexOf('music') >= 0 ? ['music'] : [], ['voice', 'captions', 'haptics'])); part('Controls', extra.filter(function (k) { return ROWS[k] && k !== 'music' && k !== 'view'; })); if (I.names && I.names.length) keyRows(b); part('Seeing and moving', ['text', 'contrast', 'motion'].concat(extra.indexOf('view') >= 0 ? ['view'] : [], G.flat() ? [] : ['quality']));
      var r = el('button', 'ifg-btn', G.icon('again') + 'Put everything back'); r.type = 'button'; r.style.marginTop = '20px'; r.onclick = function () { G.settings.reset(); I.build(); d.close(); openSettings(extra, onClose); }; b.appendChild(r);
    }, onClose);
  }

  /* ---------- sound: made in code, three separate volumes ---------- */
  var AC = null, bus = {}, noise = null;
  function ac() { if (!AC) { var A = W.AudioContext || W.webkitAudioContext; if (!A) return null; AC = new A(); ['sfx', 'music'].forEach(function (k) { bus[k] = AC.createGain(); bus[k].gain.value = V[k] / 100; bus[k].connect(AC.destination); }); var n = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), c = n.getChannelData(0); for (var i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; noise = n; } if (AC.state === 'suspended') AC.resume().catch(function () {}); return AC; }
  ears.push(function (k) { if (AC) ['sfx', 'music'].forEach(function (b) { if (k === b || k === '*') bus[b].gain.setTargetAtTime(V[b] / 100, AC.currentTime, .03); }); });
  D.addEventListener('visibilitychange', function () { if (AC) { if (D.hidden) AC.suspend(); else AC.resume().catch(function () {}); } });
  function tone(f, t, len, o) { o = o || {}; var s = AC.createOscillator(), g = AC.createGain(); s.type = o.w || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.v || .16, t + (o.a || .008)); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(g); g.connect(bus[o.bus || 'sfx']); s.start(t); s.stop(t + len + .03); }
  function hiss(t, len, f, o) { o = o || {}; var s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; s.loop = true; b.type = o.type || 'bandpass'; b.Q.value = o.q || .8; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.v || .12, t + (o.a || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b); b.connect(g); g.connect(bus.sfx); s.start(t, Math.random()); s.stop(t + len + .03); }
  var CUES = { tick: function (t) { tone(1250, t, .05, { v: .07 }); }, press: function (t) { hiss(t, .05, 2400, { v: .1 }); tone(320, t, .07, { v: .1, to: 190 }); }, ok: function (t) { [660, 880, 1320].forEach(function (f, i) { tone(f, t + i * .07, .22, { v: .14 }); tone(f * 2, t + i * .07, .16, { v: .03, w: 'sine' }); }); }, no: function (t) { tone(233, t, .2, { v: .15, to: 196 }); tone(185, t + .15, .3, { v: .14, to: 147 }); }, count: function (t) { tone(440, t, .24, { v: .2 }); tone(880, t, .16, { v: .05, w: 'sine' }); }, go: function (t) { [880, 1109, 1319].forEach(function (f) { tone(f, t, .6, { v: .1 }); }); hiss(t, .5, 900, { v: .09, to: 4000 }); }, gem: function (t) { tone(1319, t, .12, { v: .1, w: 'sine' }); tone(1976, t + .06, .3, { v: .1, w: 'sine' }); }, boost: function (t) { hiss(t, .9, 300, { v: .22, to: 2600, q: 1.200 }); tone(120, t, .7, { v: .12, to: 420, w: 'sawtooth' }); }, bump: function (t) { hiss(t, .16, 240, { v: .34, type: 'lowpass' }); tone(95, t, .16, { v: .24, to: 50, w: 'sine' }); }, win: function (t) { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, t + i * .1, .55, { v: .12 }); tone(f / 2, t + i * .1, .5, { v: .05 }); }); }, place: function (t) { hiss(t, .05, 1500, { v: .22 }); tone(210, t, .1, { v: .22, to: 130, w: 'sine' }); }, take: function (t) { hiss(t, .07, 900, { v: .28 }); tone(160, t, .16, { v: .24, to: 80, w: 'sine' }); tone(520, t + .05, .14, { v: .06 }); }, unlock: function (t) { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, t + i * .08, .5, { v: .1, w: 'sine' }); }); } };
  function cue(k) { try { if (!V.sfx || !ac()) return; (CUES[k] || CUES.tick)(AC.currentTime + .005); } catch (e) {} }
  G.sound = { cue: cue, names: Object.keys(CUES), unlock: function () { try { ac(); } catch (e) {} }, level: function (k) { return V[k] / 100; },
    /* the crowd: many voices from filtered noise; power 0..1 */
    cheer: function (p) { try { if (!V.sfx || !ac()) return; var t = AC.currentTime; p = p == null ? 1 : p; hiss(t, 1.500 + p, 1050, { v: .12 * p + .02, a: .3, q: .7, to: 1500 }); hiss(t, 1.300 + p, 2300, { v: .05 * p + .01, a: .25, q: 1.500 }); for (var i = 0; i < 6 * p; i++) tone(500 + Math.random() * 500, t + Math.random() * .8, .35, { v: .012, to: 750 + Math.random() * 500, w: 'sawtooth', a: .08 }); for (i = 0; i < 16 * p; i++) hiss(t + Math.random() * 1.600, .03, 1700 + Math.random() * 1200, { v: .06 }); } catch (e) {} },
    /* a motor that follows the speed: var m = IFG.sound.engine(); m.set(0..1, load); m.stop() */
    engine: function () { try { if (!ac()) throw 0; var a = AC.createOscillator(), b = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(); a.type = 'sawtooth'; b.type = 'square'; b.detune.value = 9; f.type = 'lowpass'; g.gain.value = 0; a.connect(f); b.connect(f); f.connect(g); g.connect(bus.sfx); a.start(); b.start(); return { set: function (v, load) { var t = AC.currentTime, k = 52 + v * 110; a.frequency.setTargetAtTime(k, t, .06); b.frequency.setTargetAtTime(k / 2, t, .06); f.frequency.setTargetAtTime(260 + v * 900 + (load || 0) * 700, t, .08); g.gain.setTargetAtTime(.018 + v * .022, t, .1); }, stop: function () { try { g.gain.setTargetAtTime(0, AC.currentTime, .05); a.stop(AC.currentTime + .3); b.stop(AC.currentTime + .3); } catch (e) {} } }; } catch (e) { return { set: function () {}, stop: function () {} }; } } };
  ['pointerup', 'keydown'].forEach(function (e) { D.addEventListener(e, function f() { G.sound.unlock(); D.removeEventListener(e, f, true); }, true); });

  /* ---------- touch you can feel ---------- */
  var BUZZ = { tap: 10, hit: [26], win: [18, 50, 18, 50, 40], no: [16, 40, 16] };
  function haptic(k) { if (!V.haptics) return; try { var C = W.Capacitor && W.Capacitor.Plugins && W.Capacitor.Plugins.Haptics; if (C) { if (k === 'win' || k === 'no') C.notification({ type: k === 'win' ? 'SUCCESS' : 'WARNING' }); else C.impact({ style: k === 'hit' ? 'MEDIUM' : 'LIGHT' }); } else if (navigator.vibrate) navigator.vibrate(BUZZ[k] || 10); var gp = I.gp && navigator.getGamepads()[I.gp.index]; if (gp && I.last === 'pad' && gp.vibrationActuator && k !== 'tap') gp.vibrationActuator.playEffect('dual-rumble', { duration: k === 'win' ? 300 : 90, strongMagnitude: .5, weakMagnitude: .5 }); } catch (e) {} }
  G.haptic = haptic;

  /* ---------- one set of actions for keyboard, controller and touch ---------- */
  var I = G.input = { last: mq('(pointer:coarse)') ? 'touch' : 'keys', names: [] }, map = {}, base = {}, held = {}, touch = {}, padHeld = {}, on = {}, stickX = 0, stickY = 0, axX = 0, axY = 0, byKey = {};
  var PADMAP = { 0: ['go', 'jump', 'boost', 'use'], 1: ['drift', 'back'], 2: ['brake'], 6: ['brake'], 7: ['drift'], 9: ['pause'], 12: ['up'], 13: ['down'], 14: ['left'], 15: ['right'] };
  var KN = { ' ': 'Space', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Escape: 'Esc' }, LABEL = { left: 'Left', right: 'Right', up: 'Forward', down: 'Back', brake: 'Brake', drift: 'Drift', pause: 'Pause', jump: 'Jump', use: 'Use', boost: 'Turbo' };
  G.keyName = function (a) { var k = (map[a] || [])[0]; return k ? KN[k] || k.toUpperCase() : ''; };
  I.use = function (m) { base = m; I.names = Object.keys(m); I.build(); }; I.build = function () { map = {}; byKey = {}; I.names.forEach(function (a) { map[a] = V.keys[a] ? [V.keys[a]].concat(base[a].filter(function (k) { return k !== V.keys[a]; })) : base[a].slice(); }); I.names.forEach(function (a) { map[a].forEach(function (k, i) { var q = k.toLowerCase(); if (!byKey[q] || i === 0 && V.keys[a]) byKey[q] = a; }); }); };
  I.on = function (a, f) { (on[a] = on[a] || []).push(f); }; I.down = function (a) { return !!(held[a] || touch[a] || padHeld[a]); };
  I.x = function () { var k = (I.down('right') ? 1 : 0) - (I.down('left') ? 1 : 0); return Math.max(-1, Math.min(1, (k || stickX || axX) * V.sens / 100)); }; I.y = function () { return ((I.down('up') ? 1 : 0) - (I.down('down') ? 1 : 0)) || -stickY || -axY; };
  I.clear = function () { held = {}; touch = {}; padHeld = {}; stickX = stickY = axX = axY = 0; }; I.hold = function (a, v) { if (!!touch[a] === !!v) return; touch[a] = v ? 1 : 0; if (v) fire(a); };
  function fire(a) { (on[a] || []).forEach(function (f) { f(); }); }
  var typing = function (e) { return /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || ''); }, modal = function () { return !!D.querySelector('dialog[open]'); };
  W.addEventListener('keydown', function (e) { if (typing(e) || modal() || e.metaKey || e.ctrlKey || e.altKey) return; var a = byKey[e.key.toLowerCase()]; if (!a) return; I.last = 'keys'; var B = (e.target || {}).tagName; if ((e.key === ' ' || e.key === 'Enter') && (B === 'BUTTON' || B === 'A')) return; if (e.key === ' ' || e.key === 'Escape' || e.key.indexOf('Arrow') === 0) e.preventDefault();   /* Escape would close the pause sheet that it has just opened */ if (!held[a]) { held[a] = 1; fire(a); } });
  W.addEventListener('keyup', function (e) { var a = byKey[(e.key || '').toLowerCase()]; if (a) held[a] = 0; }); W.addEventListener('blur', function () { I.clear(); });
  function keyRows(b) {
    if (mq('(pointer:coarse)') && !mq('(any-pointer:fine)')) return; b.appendChild(el('h3', '', 'Keys')); I.names.forEach(function (a) { var n = el('div', 'ifg-set'), k = el('button', 'ifg-btn', '<span class="ifg-key">' + esc(G.keyName(a)) + '</span>'); k.type = 'button'; k.style.justifySelf = 'end'; k.setAttribute('aria-label', (LABEL[a] || a) + ': ' + G.keyName(a) + '. Change'); n.appendChild(el('div', '', LABEL[a] || a)); n.appendChild(k); b.appendChild(n);
      k.onclick = function () { k.textContent = 'Press a key'; var f = function (e) { e.preventDefault(); e.stopPropagation(); k.removeEventListener('keydown', f, true); if (e.key !== 'Escape' && e.key !== 'Tab') { var ks = Object.assign({}, V.keys); Object.keys(ks).forEach(function (o) { if (ks[o] === e.key) delete ks[o]; }); ks[a] = e.key; set('keys', ks); I.build(); } k.innerHTML = '<span class="ifg-key">' + esc(G.keyName(a)) + '</span>'; }; k.addEventListener('keydown', f, true); }; });
  }
  /* controller: plays, and also walks through menus (A chooses, B goes back) */
  var navT = 0, was = {};
  function spots() { var root = D.querySelector('dialog[open]') || D; return [].filter.call(root.querySelectorAll('button,a[href],input,select,summary,[tabindex="0"]'), function (n) { var r = n.getBoundingClientRect(); return !n.disabled && r.width > 0 && r.height > 0 && getComputedStyle(n).visibility !== 'hidden' && !n.classList.contains('ifg-pad'); }); }
  function walk(dx, dy) { var L = spots(), a = D.activeElement; if (!L.length) return; if (L.indexOf(a) < 0) return L[0].focus(); if (a.type === 'range' && dx) { a.value = +a.value + dx * a.step * 2; a.dispatchEvent(new Event('input')); return; } var r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, best = null, bd = 1e9; L.forEach(function (n) { if (n === a) return; var q = n.getBoundingClientRect(), X = q.left + q.width / 2 - x, Y = q.top + q.height / 2 - y, f = X * dx + Y * dy, s = Math.abs(X * dy) + Math.abs(Y * dx); if (f < 6) return; var d = f + s * 2.200; if (d < bd) { bd = d; best = n; } }); if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); cue('tick'); } }
  I.poll = function (playing) {
    if (!navigator.getGamepads) return; var L = navigator.getGamepads(), g = null; for (var i = 0; i < L.length; i++) if (L[i] && L[i].connected) { g = L[i]; break; } I.gp = g; if (!g) { axX = axY = 0; return; }
    var dz = function (v) { return Math.abs(v) < .18 ? 0 : (v - (v > 0 ? .18 : -.18)) / .82; }, X = dz(g.axes[0] || 0), Y = dz(g.axes[1] || 0), pr = {}, menu = !playing || modal(); g.buttons.forEach(function (b, n) { pr[n] = b.pressed || b.value > .5; if (pr[n]) I.last = 'pad'; }); if (X || Y) I.last = 'pad';
    if (menu) { padHeld = {}; axX = axY = 0; var now = performance.now(), dx = pr[15] || X > .5 ? 1 : pr[14] || X < -.5 ? -1 : 0, dy = pr[13] || Y > .5 ? 1 : pr[12] || Y < -.5 ? -1 : 0; if (!dx && !dy) navT = 0; else if (now > navT) { navT = now + (navT ? 150 : 380); if (Math.abs(Y) > Math.abs(X) || dy && !dx) walk(0, dy); else walk(dx, 0); } if (pr[0] && !was[0]) { var a = D.activeElement; if (a && a !== D.body) a.click(); else walk(0, 1); } if (pr[1] && !was[1]) { var d = D.querySelector('dialog[open]'); if (d) d.close(); else fire('back'); } if (pr[9] && !was[9] && !modal()) fire('pause'); }
    else { axX = X; axY = Y; var h = {}; Object.keys(PADMAP).forEach(function (n) { if (pr[n]) PADMAP[n].forEach(function (a) { if (map[a]) h[a] = 1; }); }); Object.keys(h).forEach(function (a) { if (!padHeld[a] && !was[Object.keys(PADMAP).filter(function (n) { return PADMAP[n].indexOf(a) >= 0 && pr[n]; })[0]]) fire(a); }); padHeld = h; } was = pr;
  };
  /* a round touch button that holds an action down */
  G.pad = function (b, a) {
    var ids = {}, off = function (e) { delete ids[e.pointerId]; if (!Object.keys(ids).length) { b.classList.remove('is-down'); I.hold(a, 0); } }; b.addEventListener('pointerdown', function (e) { e.preventDefault(); ids[e.pointerId] = 1; try { b.setPointerCapture(e.pointerId); } catch (x) {} I.last = 'touch'; b.classList.add('is-down'); haptic('tap'); I.hold(a, 1); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { b.addEventListener(t, off); }); b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    b.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); I.hold(a, 1); } }); b.addEventListener('keyup', function () { I.hold(a, 0); }); b.addEventListener('blur', function () { I.hold(a, 0); });
  };
  /* a thumb stick that appears where the thumb lands. axis 'x' for steering only */
  G.stick = function (zone, o) {
    o = o || {}; var s = el('div', 'ifg-stick', '<i></i>'), id = null, x0 = 0, y0 = 0, R = 44; s.setAttribute('aria-hidden', 'true'); s.hidden = true; D.body.appendChild(s);
    var move = function (e) { if (e.pointerId !== id) return; var x = e.clientX - x0, y = o.axis === 'x' ? 0 : e.clientY - y0, l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; } s.style.setProperty('--x', x + 'px'); s.style.setProperty('--y', y + 'px'); stickX = Math.abs(x) < 5 ? 0 : x / R; stickY = Math.abs(y) < 5 ? 0 : y / R; }, end = function (e) { if (e.pointerId !== id) return; id = null; stickX = stickY = 0; s.classList.remove('on'); s.hidden = true; };
    zone.addEventListener('pointerdown', function (e) { if (id !== null) return; e.preventDefault(); I.last = 'touch'; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; try { zone.setPointerCapture(id); } catch (x) {} s.style.left = x0 + 'px'; s.style.top = y0 + 'px'; s.style.setProperty('--x', '0px'); s.style.setProperty('--y', '0px'); s.hidden = false; s.classList.add('on'); haptic('tap'); }); zone.addEventListener('pointermove', move); zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end); return { node: s, off: function () { id = null; stickX = stickY = 0; s.hidden = true; } };
  };

  /* ---------- loading, coming back, and pictures for every phone ---------- */
  G.load = function (o) {
    var n = el('div', 'ifg ifg-load', '<div class="ifg-title">' + esc(o.title || '') + '</div><p>' + esc(o.tip || '') + '</p><div class="ifg-bar" role="progressbar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100"><i></i></div><p class="ifg-small" role="status"></p>'), bar = n.querySelector('.ifg-bar'), msg = n.querySelector('[role=status]'), T = setTimeout(function () { msg.textContent = 'Still loading. A slow connection can take a little longer.'; }, 8000); if (o.cover) n.style.setProperty('--cover', 'url("' + o.cover + '")'); D.body.appendChild(n);
    return { node: n, to: function (v) { bar.firstChild.style.setProperty('--v', v); bar.setAttribute('aria-valuenow', Math.round(v * 100)); }, done: function () { clearTimeout(T); this.to(1); n.classList.add('done'); setTimeout(function () { n.remove(); }, 900); }, failed: false,
      /* one problem, one message: the first reason stays, a later one never lands on top of it.
         o: { say: a second line, go: the button's words, icon, more: [[words, address]] } */
      fail: function (m, again, o) {
        if (this.failed) return; this.failed = true; o = o || {}; clearTimeout(T); bar.hidden = true; msg.hidden = true; n.querySelectorAll('p')[0].hidden = true; var c = el('div', 'ifg-fail', '<p class="ifg-h2">' + esc(m) + '</p>' + (o.say ? '<p>' + esc(o.say) + '</p>' : '')), d = el('div'), b = el('button', 'ifg-btn ifg-go', G.icon(o.icon || 'again') + esc(o.go || 'Try again'));
        c.setAttribute('role', 'alert'); b.type = 'button'; b.onclick = again || function () { location.reload(); }; d.appendChild(b); (o.more || []).forEach(function (q) { var a = el('a', 'ifg-btn', esc(q[0])); a.href = q[1]; d.appendChild(a); }); c.appendChild(d); n.appendChild(c); b.focus();
      } };
  };
  var note = null; G.note = function (t, act, f) { if (note) note.remove(); note = el('div', 'ifg ifg-note', '<span>' + esc(t) + '</span>'); note.setAttribute('role', 'status'); if (act) { var b = el('button', '', esc(act)); b.type = 'button'; b.onclick = function () { note.remove(); note = null; f && f(); }; note.appendChild(b); } D.body.appendChild(note); var me = note; if (!act) setTimeout(function () { if (note === me) { me.remove(); note = null; } }, 3800); return me; };
  W.addEventListener('offline', function () { G.note('You are offline. Your game carries on.'); }); W.addEventListener('online', function () { G.note('You are back online.'); });
  G.quality = function () { var q = V.quality; if (q === 'low' || q === 'high') return q; try { q = new URLSearchParams(location.search).get('q'); if (/^(low|mid|high)$/.test(q)) return q; } catch (e) {} var c = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 4; return c <= 2 || m <= 2 ? 'low' : mq('(pointer:coarse)') || c <= 4 ? 'mid' : 'high'; };
  G.webgl = function () { try { var c = D.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl'); if (!g) return false; var x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return true; } catch (e) { return false; } };
  /* 3D needs WebGL 2. Without it, or when the player prefers it, a game draws itself in 2D: same rules, same save. */
  var gl2 = null; G.webgl2 = function () { if (gl2 === null) try { var g = D.createElement('canvas').getContext('webgl2'), x = g && g.getExtension('WEBGL_lose_context'); gl2 = !!g; if (x) x.loseContext(); } catch (e) { gl2 = false; } return gl2; };
  var asked = function () { try { return /^(2d|classic)$/.test(new URLSearchParams(location.search).get('view')); } catch (e) { return false; } };
  G.flat = function () { return asked() || V.view === '2d'; };
  G.goFlat = function (on) { set('view', on === false ? 'auto' : '2d'); var u = new URL(location.href); if (on === false) u.searchParams.delete('view'); else u.searchParams.set('view', '2d'); location.replace(u.href); };   // the address too, for browsers that keep nothing
  /* The start of a game that needs 3D: watches for a lost file, a device without 3D and a 3D picture that will not start, and says which one it is.
     o: { name: 'race', flat: 'The 2D race …', more: [[words, address]] }  → { stop: true when the game must not start, broke(error) } */
  G.start = function (load, o) {
    var s = { stop: false, on: true, broke: function (e) {
      if (!s.on) return; s.stop = true; if (e && W.console) console.error(e);
      if (!G.flat()) load.fail('The 3D ' + o.name + ' did not start on this device.', G.goFlat, { say: o.flat, go: 'Play in 2D', icon: 'play', more: o.more });
      else load.fail('The ' + o.name + ' did not start.', null, { say: 'This is a mistake in the game, not in your internet. Your stars are safe.', more: o.more });
    }, ready: function () { s.on = false; } };
    W.addEventListener('error', function (e) {
      var t = e.target; if (!s.on) return; if (t && t.tagName === 'SCRIPT') { if (t.hasAttribute('data-extra')) return; s.stop = true; return load.fail(navigator.onLine === false ? 'You are offline.' : 'A part of the game did not arrive.', null, { say: navigator.onLine === false ? 'Connect to the internet, then try again.' : 'Check your internet, then try again.', more: o.more }); }
      if (e.error) s.broke(e.error);
    }, true);
    if (!G.flat() && !G.webgl2()) { s.stop = true; load.fail('This device cannot show the 3D ' + o.name + '.', G.goFlat, { say: o.flat, go: 'Play in 2D', icon: 'play', more: o.more }); }
    return s;
  };
  G.guard = function (canvas, back) { canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); G.note('The 3D picture stopped.', 'Start it again', back || function () { location.reload(); }); }); };
  G.wipe = function (mid) { var w = el('div', 'ifg-wipe in'); D.body.appendChild(w); setTimeout(function () { try { mid(); } finally { w.className = 'ifg-wipe out'; setTimeout(function () { w.remove(); }, 420); } }, G.calm() ? 0 : 330); };

  /* ---------- the locker: looks only, earned by playing ---------- */
  var LK = 'ifg.locker.v1', L = store.get(LK, { on: {}, seen: [] });
  /* stars come from the games' own saves; those saves are only read */
  function stars() { var n = 0, k = store.get('ifkart', {}) || {}; Object.keys(k).forEach(function (q) { if (q.indexOf('best:') === 0) n += Math.min(3, +k[q] || 0); }); return n; }
  G.locker = { stars: stars, has: function (it) { return stars() >= (it.stars || 0); }, on: function (slot, d) { return L.on[slot] || d; }, wear: function (slot, id) { L.on[slot] = id; store.set(LK, L); }, fresh: function (items) { var n = items.filter(function (i) { return i.stars && stars() >= i.stars && L.seen.indexOf(i.id) < 0; }); if (n.length) { L.seen = L.seen.concat(n.map(function (i) { return i.id; })); store.set(LK, L); } return n; } };
  return G;
})();
