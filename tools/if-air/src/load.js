/* Which page is this? A phone that joins gets the light phone.js; everything else gets the 3D game. The IF Live helpers come first, and the solo flight works without them. */
(function () {
  var q = new URLSearchParams(location.search), phone = q.has('pin') || q.has('join'), host = q.has('host'), L = ['/live/live.js?v=47'];
  if (phone || host) L.unshift('/a/ielts/identity.js?v=20261206', '/live/vendor/ably.min.js?v=3.1.0'); if (host) L.unshift('/live/vendor/qrcode.js');
  L.push(phone ? 'phone.js' : 'game.js'); (function next() { var s = L.shift(); if (!s) return; var e = document.createElement('script'); e.src = s; e.onload = e.onerror = next; document.body.appendChild(e); })();
})();
