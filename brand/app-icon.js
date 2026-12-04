/* IF Academy app icons: the 3D crest tile for each app (brand/apps/<key>-256.webp, made from the director's IELTS
   Centre icon, 4 Dec 2026), floating gently, with small progress alerts popping out of it like app notifications
   ("🔥 5-day streak", "▲ +0.5 band"). window.IFAppIcon.html(key, alerts, size) → HTML; keys: ielts-centre, english,
   business, ielts, lingo, app. Alerts are short strings; the first one gets the red badge style. */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function css() {
    if (document.getElementById('ifai-css')) return;
    var s = document.createElement('style'); s.id = 'ifai-css';
    s.textContent = '.ifai{position:relative;flex:none;perspective:600px}' +
      '.ifai .tile{display:block;width:100%;height:100%;animation:ifaiFloat 4.2s ease-in-out infinite;transform-style:preserve-3d;filter:drop-shadow(0 14px 16px rgba(5,15,40,.38))}' +
      '.ifai .tile img{width:100%;height:100%;display:block;border-radius:22%}' +
      '.ifai .shadow{position:absolute;left:14%;right:14%;bottom:-10px;height:12px;border-radius:50%;background:rgba(5,15,40,.28);filter:blur(5px);animation:ifaiShadow 4.2s ease-in-out infinite}' +
      '.ifai .al{position:absolute;white-space:nowrap;font:800 12px/1 system-ui,-apple-system,sans-serif;padding:6px 9px;border-radius:999px;background:#fff;color:#0B2545;box-shadow:0 6px 14px rgba(5,15,40,.25);opacity:0;transform:scale(.4) translateY(6px);animation:ifaiPop .5s cubic-bezier(.2,1.6,.4,1) forwards}' +
      '.ifai .al.a0{right:-12px;top:-8px;background:#E5484D;color:#fff;animation-delay:.6s}' +
      '.ifai .al.a1{left:-12px;bottom:-10px;background:#E3C77E;animation-delay:1.3s}' +
      '.ifai .al.a2{left:-12px;top:30%;animation-delay:2s}' +
      '@keyframes ifaiFloat{0%,100%{transform:translateY(0) rotateX(6deg) rotateY(-10deg)}50%{transform:translateY(-8px) rotateX(-4deg) rotateY(8deg)}}' +
      '@keyframes ifaiShadow{0%,100%{transform:scaleX(1);opacity:1}50%{transform:scaleX(.8);opacity:.6}}' +
      '@keyframes ifaiPop{to{opacity:1;transform:scale(1) translateY(0)}}' +
      '@media (prefers-reduced-motion:reduce){.ifai .tile,.ifai .shadow{animation:none}.ifai .al{animation:none;opacity:1;transform:none}}';
    document.head.appendChild(s);
  }
  var NAMES = { 'ielts-centre': 'IF Academy IELTS Centre', english: 'IF English', business: 'IF Business English', ielts: 'IF IELTS', lingo: 'IF Lingo', app: 'IF App' };
  function html(key, alerts, size) {
    css(); key = NAMES[key] ? key : 'app'; size = size || 96;
    var big = size > 120 ? 512 : 256;
    return '<div class="ifai" style="width:' + size + 'px;height:' + size + 'px"><span class="shadow"></span><span class="tile"><img src="/brand/apps/' + key + '-' + big + '.webp" alt="' + esc(NAMES[key]) + '" width="' + size + '" height="' + size + '"></span>' +
      (alerts || []).filter(Boolean).slice(0, 3).map(function (a, i) { return '<span class="al a' + i + '">' + esc(a) + '</span>'; }).join('') + '</div>';
  }
  window.IFAppIcon = { html: html, names: NAMES };
})();
