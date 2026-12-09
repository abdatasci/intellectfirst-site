/* IF Online forms: shared helpers and the one-question-per-screen stepper (8 Dec 2026). */
(function () {
  var K = window.IFK = {};
  K.lang = (function () { try { var l = localStorage.getItem('if.lang'); if (l === 'ru' || l === 'en') return l; } catch (e) {} return /^ru|^kk/i.test(navigator.language || '') ? 'ru' : 'en'; })();
  K.t = function (en, ru) { return K.lang === 'ru' && ru != null ? ru : en; };
  K.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  K.$ = function (s, el) { return (el || document).querySelector(s); };
  K.$$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  K.api = async function (path, opt) {
    opt = opt || {};
    var r = await fetch('/api/online/' + path, { method: opt.method || (opt.body ? 'POST' : 'GET'), credentials: 'same-origin', headers: opt.body ? { 'Content-Type': 'application/json' } : {}, body: opt.body ? JSON.stringify(opt.body) : undefined });
    var j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok) { var e2 = new Error(j.error || ('http ' + r.status)); e2.status = r.status; e2.data = j; throw e2; }
    return j;
  };
  K.toast = function (msg) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200); };
  K.modal = function (html) {
    var m = document.createElement('div'); m.className = 'modal'; m.innerHTML = '<div role="dialog" aria-modal="true">' + html + '</div>';
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    document.body.appendChild(m); return m;
  };
  K.money = function (n, cur) { return Number(n || 0).toLocaleString('ru-RU') + (cur === 'rub' ? ' ₽' : ' ₸'); };
  K.when = function (iso) { try { return new Date(iso).toLocaleString(K.lang === 'ru' ? 'ru-RU' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return iso; } };
  /** the top bar: brand, language switch, progress bar */
  K.top = function (title, onLang) {
    var h = document.createElement('div'); h.className = 'top';
    h.innerHTML = '<div class="in"><a class="brand" href="/online/"><img src="/brand/if-shield-256.webp" alt=""><span>IF Online<small>' + K.esc(title) + '</small></span></a><span class="sp"></span>' +
      '<div class="lang"><button data-l="en">EN</button><button data-l="ru">RU</button></div></div><div class="bar"><i></i></div>';
    document.body.prepend(h);
    K.$$('.lang button', h).forEach(function (b) { b.classList.toggle('on', b.dataset.l === K.lang); b.onclick = function () { K.lang = b.dataset.l; try { localStorage.setItem('if.lang', K.lang); } catch (e) {} K.$$('.lang button', h).forEach(function (x) { x.classList.toggle('on', x === b); }); document.documentElement.lang = K.lang; onLang && onLang(); }; });
    document.documentElement.lang = K.lang;
  };
  K.progress = function (f) { var i = K.$('.bar i'); if (i) i.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; };

  /** Stepper: steps = [{ id, show(state), render(el, state, next), ok(state) }] — single-choice steps call next() to advance on tap. */
  K.stepper = function (cfg) {
    var S = cfg.state, steps = cfg.steps, main = K.$('main'), nav = document.createElement('div'), idx = 0;
    nav.className = 'nav'; nav.innerHTML = '<div class="in"><button class="btn back" id="kb">←</button><button class="btn go" id="kn"></button></div>'; document.body.appendChild(nav);
    function vis() { return steps.filter(function (s) { return !s.show || s.show(S); }); }
    function save() { try { localStorage.setItem(cfg.key, JSON.stringify({ s: S, at: Date.now(), step: (vis()[idx] || {}).id })); } catch (e) {} }
    function draw() {
      var v = vis(); if (idx >= v.length) idx = v.length - 1; var st = v[idx];
      K.progress((idx + 1) / v.length);
      main.innerHTML = '<div class="step-n">' + K.t('Step', 'Шаг') + ' ' + (idx + 1) + ' / ' + v.length + '</div><div id="kst"></div>';
      st.render(K.$('#kst'), S, function () { save(); if (st.ok && !st.ok(S)) return; go(1); }, refresh);
      K.$('#kb').style.visibility = idx ? 'visible' : 'hidden';
      refresh(); window.scrollTo(0, 0);
      var f = K.$('#kst input.t, #kst textarea.t'); if (f && !('ontouchstart' in window)) f.focus();
    }
    function refresh() { var st = vis()[idx], n = K.$('#kn'); n.textContent = st.btn ? st.btn(S) : K.t('Next', 'Далее'); n.disabled = !!(st.ok && !st.ok(S)); save(); }
    function go(d) {
      var v = vis(), st = v[idx];
      if (d > 0 && st.ok && !st.ok(S)) return;
      if (d > 0 && st.submit) return st.submit(S);
      idx = Math.max(0, Math.min(v.length - 1, idx + d)); draw();
    }
    K.$('#kb').onclick = function () { go(-1); };
    K.$('#kn').onclick = function () { go(1); };
    try { var old = JSON.parse(localStorage.getItem(cfg.key) || 'null'); if (old && Date.now() - old.at < 7 * 864e5) { Object.assign(S, old.s); var i = vis().findIndex(function (x) { return x.id === old.step; }); if (i > 0) idx = i; } } catch (e) {}
    draw();
    return { redraw: draw, go: go, goto: function (id) { var i = vis().findIndex(function (x) { return x.id === id; }); if (i >= 0) { idx = i; draw(); } }, clear: function () { try { localStorage.removeItem(cfg.key); } catch (e) {} }, hideNav: function () { nav.remove(); } };
  };

  /** single-choice cards: items [{v, ic, b, s, price}] */
  K.choice = function (el, items, cur, onPick, cls) {
    el.insertAdjacentHTML('beforeend', '<div class="opts ' + (cls || '') + '">' + items.map(function (o) {
      return '<button type="button" class="opt' + (cur === o.v ? ' on' : '') + '" data-v="' + K.esc(o.v) + '">' + (o.ic ? '<span class="ic">' + o.ic + '</span>' : '') +
        '<span><b>' + K.esc(o.b) + '</b>' + (o.s ? '<small>' + K.esc(o.s) + '</small>' : '') + '</span>' + (o.price ? '<span class="price">' + o.price + '</span>' : '') + '<span class="tick">✓</span></button>';
    }).join('') + '</div>');
    K.$$('.opt', el).forEach(function (b) { b.onclick = function () { K.$$('.opt', el).forEach(function (x) { x.classList.toggle('on', x === b); }); onPick(b.dataset.v); }; });
  };
  /** multi-choice chips */
  K.chips = function (el, items, arr, onChange) {
    var box = document.createElement('div'); box.className = 'chips';
    box.innerHTML = items.map(function (o) { return '<button type="button" class="chip' + (arr.indexOf(o.v) >= 0 ? ' on' : '') + '" data-v="' + K.esc(o.v) + '">' + K.esc(o.b) + '</button>'; }).join('');
    el.appendChild(box);
    K.$$('.chip', box).forEach(function (b) { b.onclick = function () { var i = arr.indexOf(b.dataset.v); if (i >= 0) arr.splice(i, 1); else arr.push(b.dataset.v); b.classList.toggle('on', i < 0); onChange && onChange(); }; });
  };
  /** video room (JaaS), full screen */
  K.room = async function (video, name) {
    var d = document.createElement('div'); d.className = 'vid'; d.innerHTML = '<button class="btn back sm x">✕ ' + K.t('Leave', 'Выйти') + '</button><div id="kv" style="width:100%;height:100%"></div>'; document.body.appendChild(d);
    await new Promise(function (ok, no) { if (window.JitsiMeetExternalAPI) return ok(); var s = document.createElement('script'); s.src = 'https://8x8.vc/' + video.appId + '/external_api.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    var j = new window.JitsiMeetExternalAPI(video.domain, { roomName: video.room, jwt: video.jwt, parentNode: K.$('#kv'), width: '100%', height: '100%', userInfo: { displayName: name || '' },
      configOverwrite: { prejoinPageEnabled: false, prejoinConfig: { enabled: false }, disableDeepLinking: true, enableOpusRed: true, disableAP: false, disableNS: false, disableAEC: false, resolution: 360, toolbarButtons: ['microphone', 'camera', 'desktop', 'chat', 'settings', 'hangup'] },
      interfaceConfigOverwrite: { SHOW_JITSI_WATERMARK: false, SHOW_BRAND_WATERMARK: false } });
    function bye() { try { j.dispose(); } catch (e) {} d.remove(); }
    K.$('.x', d).onclick = bye; j.addListener('readyToClose', bye);
  };
})();
