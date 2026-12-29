/* Shared pieces of the IF business board games: helpers, the square ring board, dice, the players setup screen. */
window.BB = (function () {
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var money = function (n) { return (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'); };
  var COLORS = ['#D2485A', '#1f6fb2', '#2f9a68', '#C8A55B', '#7b4fb6', '#e07b28'];
  function toast(t, kind) { var el = $('#toast'); el.textContent = t; el.className = 'toast show ' + (kind || ''); clearTimeout(toast.t); toast.t = setTimeout(function () { el.className = 'toast'; }, 2800); }
  function modal(h) { var m = $('#modal'); m.innerHTML = '<div class="mbox">' + h + '</div>'; m.hidden = false; m.onclick = null; return m; }
  function close() { var m = $('#modal'); m.hidden = true; m.onclick = null; }
  // a choice dialog; buttons: [[label, value, cls]]; resolves with the value. Computer players skip it (auto).
  function ask(h, buttons) { return new Promise(function (res) { var m = modal(h + '<div class="row">' + buttons.map(function (b, i) { return '<button class="btn ' + (b[2] || (i ? 'ghost' : 'gold')) + '" data-k="' + i + '">' + esc(b[0]) + '</button>'; }).join('') + '</div>'); m.onclick = function (e) { var b = e.target.closest('[data-k]'); if (!b) return; close(); res(buttons[+b.dataset.k][1]); }; }); }
  // ring positions: n squares round the edge of a (n/4+1) × (n/4+1) grid, square 0 bottom-right, going clockwise
  function ringPos(n) {
    var s = n / 4, g = s + 1, out = [];
    for (var i = 0; i < n; i++) {
      var r, c;
      if (i <= s) { r = g; c = g - i; }                 // bottom row, right to left
      else if (i <= 2 * s) { r = g - (i - s); c = 1; }  // left column, bottom to top
      else if (i <= 3 * s) { r = 1; c = 1 + (i - 2 * s); } // top row, left to right
      else { r = 1 + (i - 3 * s); c = g; }              // right column, top to bottom
      out.push([r, c]);
    }
    return { g: g, pos: out };
  }
  function dice(n) { var a = []; for (var i = 0; i < n; i++) a.push(1 + Math.floor(Math.random() * 6)); return a; }
  var FACE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  /* players setup: returns { players:[{name, ai, color}], opt } through onStart */
  function setupForm(o, onStart) {
    var saved = []; try { saved = JSON.parse(localStorage.getItem('bb.players') || '[]'); } catch (e) {}
    var mf = o.game && window.BBMUI ? BBMUI.form(o.game) : null, n = Math.max(2, Math.min(6, saved.length || 3));
    function rows() {
      $('#prs').innerHTML = Array.from({ length: n }, function (_, i) { var s = saved[i] || {}; return '<div class="prow"><span class="dot" style="background:' + COLORS[i] + '"></span><input class="field" data-n="' + i + '" maxlength="16" aria-label="Name of player ' + (i + 1) + '" placeholder="Player ' + (i + 1) + '" value="' + esc(s.name || '') + '"><select data-a="' + i + '" aria-label="Player ' + (i + 1) + ': person or computer"><option value="">Person</option><option value="1"' + (s.ai || (i > 0 && !saved.length) ? ' selected' : '') + '>Computer</option></select></div>'; }).join('');
    }
    $('#view').innerHTML = '<div class="setup"><h1>' + esc(o.title) + '</h1><p class="lead">' + o.lead + '</p>' + (o.card ? '<div data-game-card="' + o.card + '"></div>' : '') + (mf && mf.saved ? '<p><button class="btn gold" id="mresume">▶ Continue the last short game</button></p>' : '') + (o.resume ? '<p><button class="btn gold" id="resume">▶ Continue the last ' + (mf ? 'board ' : '') + 'game</button></p>' : '') +
      '<div class="card">' + (mf ? mf.html : '') + '<h3>Players</h3><div class="seg" id="cnt">' + [2, 3, 4, 5, 6].map(function (k) { return '<button data-v="' + k + '"' + (k === n ? ' class="on"' : '') + '>' + k + '</button>'; }).join('') + '</div><div id="prs"></div>' +
      '<div id="bopt"' + (mf ? ' hidden' : '') + '>' + (o.extra || '') + '<label class="chk"><input type="checkbox" id="speak"' + (o.speakDefault ? ' checked' : '') + '> ' + o.speakLabel + '</label></div>' +
      '<p><button class="btn gold big" id="go">Start the game</button></p></div>' + (o.rules ? '<details class="card"><summary>' + (mf ? 'How to play the full board game' : 'How to play') + '</summary>' + o.rules + '</details>' : '') + '</div>';
    rows();
    $('#cnt').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; n = +b.dataset.v; this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); rows(); };
    if (o.bind) o.bind(); if (mf) mf.bind(); if (window.IFCard && o.card) IFCard.mount($('[data-game-card]'), o.card);
    $('#go').onclick = function () {
      var ps = Array.from({ length: n }, function (_, i) { var nm = $('[data-n="' + i + '"]').value.trim(), ai = !!$('[data-a="' + i + '"]').value; return { name: nm || (ai ? 'Computer ' + (i + 1) : 'Player ' + (i + 1)), ai: ai, color: COLORS[i] }; });
      if (!ps.some(function (p) { return !p.ai; })) ps[0].ai = false;
      try { localStorage.setItem('bb.players', JSON.stringify(ps.map(function (p) { return { name: p.ai ? '' : p.name, ai: p.ai }; }))); } catch (e) {}
      if (mf && mf.s.mode === 'short') return BBMUI.start(o.game, ps, { min: mf.s.min, lv: mf.s.lv }, o.home);
      onStart(ps, { speak: $('#speak').checked });
    };
    var rs = $('#resume'); if (rs) rs.onclick = o.resume;
    var mr = $('#mresume'); if (mr) mr.onclick = function () { if (!BBMUI.resume(o.game, o.home)) o.home(); };
  }
  return { $: $, esc: esc, shuffle: shuffle, money: money, COLORS: COLORS, toast: toast, modal: modal, close: close, ask: ask, ringPos: ringPos, dice: dice, FACE: FACE, wait: wait, setupForm: setupForm };
})();
