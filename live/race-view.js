/* IF Live · chooses the picture of the race on the big screen. It only draws: scores, timer, students and PIN stay in host.js.
     Race mode            → the 3D world (live/race-world.js), loaded when it is first needed
     no 3D, slow computer → the classic picture (live/race3d.js), which is also what is shown while the world loads
     every other mode     → always the classic picture
   The button on the picture goes Cinematic → Calm (one steady camera, slower) → Simple (classic), and is remembered on this computer.
   Testing: ?race=high|mid|low|classic */
(function () {
  'use strict';
  var LIVE = window.LIVE = window.LIVE || {}, C = LIVE.Race3D; if (!C) return;
  var FILE = '/live/race-world.js?v=1', CSS = '/live/race-world.css?v=1', KEY = 'live.race.view', NAMES = { film: '🎥 Cinematic', calm: '🌿 Calm', simple: '▫️ Simple' }, ORDER = ['film', 'calm', 'simple'], DOWN = { high: 'mid', mid: 'low' };
  var force = (/[?&]race=(high|mid|low|classic)\b/.exec(location.search) || [])[1], mode = null, tier, world = null, state = 'none', args = null, btn = null;   // state: none | loading | ready | off
  try { mode = localStorage.getItem(KEY); } catch (e) {}
  if (ORDER.indexOf(mode) < 0) mode = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'calm' : 'film';

  /* can this computer draw it? A browser without a graphics card draws 3D far too slowly */
  function able() {
    if (tier !== undefined) return tier; tier = null; if (force === 'classic') return tier;
    try {
      var c = document.createElement('canvas'), g = c.getContext('webgl2', force ? {} : { failIfMajorPerformanceCaveat: true }); if (!g) return tier;
      var x = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)), l = g.getExtension('WEBGL_lose_context'), cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4; if (l) l.loseContext();
      if (force) tier = force; else if (/swiftshader|llvmpipe|software|basic render/i.test(n)) tier = null; else if (cores >= 8 && /RTX|Radeon RX|Apple M/i.test(n)) tier = 'high'; else tier = cores <= 2 || mem <= 2 ? 'low' : 'mid';
      var kept = null; try { kept = sessionStorage.getItem(KEY); } catch (e) {} if (!force && tier && kept) tier = kept === 'none' ? null : kept;   // what this computer managed earlier today
    } catch (e) { tier = null; }
    return tier;
  }
  function remember(t) { try { sessionStorage.setItem(KEY, t || 'none'); } catch (e) {} }
  function file(done) {
    if (LIVE.RaceWorld) return done(); var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CSS; document.head.appendChild(l);
    var s = document.createElement('script'); s.src = FILE; s.onload = done; s.onerror = function () { state = 'off'; }; document.head.appendChild(s);
  }
  function load() {
    state = 'loading'; file(function () {
      var w; try { w = LIVE.RaceWorld.make({ tier: tier, calm: mode === 'calm', measure: !force, onFail: down }); } catch (e) { state = 'off'; return; }
      w.warm().then(function () { world = w; state = 'ready'; LIVE.Race3D.world = w; if (args && !args[2]) draw(); }, function () { state = 'off'; });
    });
  }
  /* too slow, or the graphics card gave up: the classic picture at once, then perhaps a simpler world */
  function down(why) { world = null; LIVE.Race3D.world = null; tier = why === 'step' ? DOWN[tier] || null : null; remember(tier); state = tier ? 'none' : 'off'; if (args) draw(); }

  function draw() {
    var slot = args[0], list = args[1], opt = args[2];
    if (!opt && mode !== 'simple' && able() && state !== 'off') {
      if (state === 'none') load();
      if (state === 'ready') { try { C.stop(); world.show(slot, list); button(slot); return; } catch (e) { state = 'off'; world.stop(); world = null; } }
    }
    if (world) world.stop(); C.show(slot, list, opt); button(!opt && able() && state !== 'off' ? slot : null);
  }
  function button(slot) {
    if (!slot) { if (btn) btn.remove(); return; }
    if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'r3view'; btn.onclick = function () { mode = ORDER[(ORDER.indexOf(mode) + 1) % 3]; try { localStorage.setItem(KEY, mode); } catch (e) {} if (world) world.calm(mode === 'calm'); label(); if (args) draw(); }; }
    label(); if (btn.parentNode !== slot) slot.appendChild(btn);
  }
  function label() { btn.textContent = NAMES[mode]; btn.setAttribute('aria-label', 'Race picture: ' + NAMES[mode].replace(/^\S+ /, '') + '. Press to change.'); }

  LIVE.Race3D = {
    show: function (slot, list, opt) { args = [slot, list, opt]; draw(); },
    stop: function () { args = null; if (btn) btn.remove(); if (world) world.stop(); C.stop(); },
    info: function () { return { mode: mode, tier: tier, state: state }; }
  };
})();
