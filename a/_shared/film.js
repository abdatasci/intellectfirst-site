/* "Watch how to play": the short tutorial film of a game, opened on the page itself.
   A new adventure adds itself to its start screen:  <script src="/a/_shared/film.js" data-film="town" defer></script>
   Any other page puts a button where it wants one:  <button type="button" data-film="kart" data-game="IF Kart">How to play IF Kart</button>
   Nothing is downloaded until somebody presses the button. */
(function () {
  var LEN = { air: 58, bay: 59, block: 44, case: 59, castle: 59, chess: 59, city: 54, evening: 55, guest: 57, isles: 59, kart: 43, kids: 47, mission: 58, money: 45, museum: 56, press: 54, rally: 59, road: 59, snow: 51, street: 59, summit: 56, town: 59, train: 56, tycoon: 47 };
  var AT = '/a/_shared/films/', me = document.currentScript, own = me && me.dataset.film, box = null, back = null;
  var css = document.createElement('style');
  css.textContent = '.if-film{display:inline-flex;align-items:center;gap:10px;min-height:48px;margin:12px 0 0;padding:8px 18px 8px 12px;border:0;border-radius:999px;background:#fff;color:#14284f;font-family:inherit;font-size:16px;font-weight:700;line-height:1.2;cursor:pointer;box-shadow:0 0 0 1px rgba(20,40,79,.28)}.if-film i{flex:none;width:30px;height:30px;border-radius:50%;background:#14284f;display:grid;place-items:center}.if-film i:before{content:"";border:solid transparent;border-width:6px 0 6px 10px;border-left-color:#fff;margin-left:2px}.if-film small{font-size:14px;font-weight:600;color:#465677}.if-film:focus-visible{outline:4px solid #ffb400;outline-offset:2px}' +
    '#if-film{width:min(1000px,calc(100vw - 24px),calc((100dvh - 110px)*16/9));max-width:none;max-height:none;margin:auto;padding:0;border:0;border-radius:16px;background:#0d1a33;color:#fff;overflow:hidden}#if-film::backdrop{background:rgba(5,12,28,.82)}#if-film header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 8px 8px 18px;background:none;margin:0;position:static}#if-film h2{margin:0;font:700 18px/1.2 system-ui,sans-serif;color:#fff}#if-film video{display:block;width:100%;aspect-ratio:16/9;background:#000}#if-film header button{min-width:48px;min-height:48px;padding:0 16px;border:0;border-radius:12px;background:#fff;color:#14284f;font:700 16px system-ui,sans-serif;cursor:pointer}#if-film header button:focus-visible{outline:4px solid #ffb400;outline-offset:-4px}#if-film p{margin:0;padding:12px 18px;font:400 16px/1.4 system-ui,sans-serif}';
  document.head.appendChild(css);
  function close() { if (!box) return; var v = box.querySelector('video'); v.pause(); v.removeAttribute('src'); v.load(); if (box.open) box.close(); box.remove(); box = null; if (back && back.isConnected) back.focus(); }
  function open(key, from) {
    if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) { window.open(AT + key + '.mp4', '_blank', 'noopener'); return; }
    close(); back = from; box = document.createElement('dialog'); box.id = 'if-film'; box.setAttribute('aria-labelledby', 'if-film-t');
    box.innerHTML = '<header><h2 id="if-film-t">How to play' + (from.dataset.game ? ' ' + from.dataset.game : '') + '</h2><button type="button">Close</button></header><video controls playsinline preload="metadata" poster="' + AT + key + '.jpg" src="' + AT + key + '.mp4"></video>';
    box.querySelector('button').onclick = close; box.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    ['keydown', 'keyup'].forEach(function (t) { box.addEventListener(t, function (e) { e.stopPropagation(); }); });   // the game behind must not react to the player's keys
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    var v = box.querySelector('video'); v.onerror = function () { if (!v.getAttribute('src')) return; var p = document.createElement('p'); p.setAttribute('role', 'alert'); p.textContent = 'The video did not load. Check the internet and try again.'; v.replaceWith(p); box.querySelector('button').focus(); };
    document.body.appendChild(box); box.showModal(); var p = v.play(); if (p) p.catch(function () {});
  }
  function dress(b) { var k = b.dataset.film; if (!LEN[k] || b.classList.contains('if-film')) return; b.classList.add('if-film'); b.innerHTML = '<i aria-hidden="true"></i><span>' + (b.dataset.game ? 'How to play ' + b.dataset.game : 'Watch how to play') + ' <small>' + LEN[k] + ' seconds</small></span>'; }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button[data-film]'); if (b) { e.preventDefault(); e.stopPropagation(); open(b.dataset.film, b); } }, true);
  function all() { document.querySelectorAll('button[data-film]').forEach(dress); }
  function start() {
    all(); var home = own && document.getElementById('home'); if (!home || /[?&](pin|join)=/.test(location.search)) { if (!own) new MutationObserver(all).observe(document.body, { childList: true, subtree: true }); return; }
    var put = function () { var at = home.querySelector('.hb,.brand h1') && (home.querySelector('.hb') || home.querySelector('.brand')) || home.querySelector('.lead'); if (!at || home.querySelector('[data-film]')) return; var b = document.createElement('button'); b.type = 'button'; b.dataset.film = own; dress(b); at.appendChild(b); };
    new MutationObserver(put).observe(home, { childList: true }); put();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
