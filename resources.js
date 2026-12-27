/* Lesson resources (director, 25 Dec 2026): the worksheet, the teacher's key and the links of a lesson, always beside the lesson.
   Used by the IF App (/app/#/lesson/…), the classroom slides (/me/#/present/…) and the live online room (IFRes.room).
   Wide screens: a panel on the right that stays while you work. Phones, tablets and the live room: a button that opens the same panel.
   Who may see what is decided by the server (netlify/lib/resources.mjs, materials.mjs); this page only shows its answer. */
(function () {
  'use strict';
  // <course>/<unit>/<lesson>: [IF App lesson, classroom slides]. Same lessons as netlify/lib/resources.json (tests/qa/resources checks it).
  var LESSONS = { 'ge-b1/u1/a': ['ge-b1/u1/v', 'ge-b1-1a'], 'ge-b1/u1/b': ['ge-b1/u1/g', 'ge-b1-1b'], 'ge-b1/u1/c': ['ge-b1/u1/r', 'ge-b1-1c'], 'ge-c2/u1/a': ['ge-c2/u1/v', 'ge-c2-1a'], 'ge-c2/u1/b': ['ge-c2/u1/g', 'ge-c2-1b'], 'ge-c2/u1/c': ['ge-c2/u1/r', 'ge-c2-1c'] };
  var RU = /^(ru|kk|be|uk|ky|uz)/i.test(navigator.language || ''), T = function (en, ru) { return RU ? ru : en; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ic = function (d) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = { file: ic('<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>'), key: ic('<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>'), down: ic('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),
    app: ic('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>'), slides: ic('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M9 20h6M12 16v4"/>'), talk: ic('<path d="M4 5h16v11H10l-4 4v-4H4z"/>'), x: ic('<path d="M6 6l12 12M18 6L6 18"/>') };
  var TG = function () { var w = window.Telegram && Telegram.WebApp; return w && w.initData ? w : null; };
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  var CSS = '.ifres{position:fixed;z-index:60;box-sizing:border-box;background:#fff;color:#0b1930;border:1px solid #d9dfe8;font:500 15px/1.4 Inter,system-ui,sans-serif;overflow:auto;overscroll-behavior:contain}.ifres *{box-sizing:border-box}.ifres[hidden],.ifres-bar[hidden]{display:none}' +
    '.ifres-h{display:flex;align-items:flex-start;gap:8px;padding:16px 8px 10px 18px}.ifres-h div{flex:1;min-width:0}.ifres h2{font:700 18px/1.2 Lora,Georgia,serif;margin:0;color:#0b1930}.ifres-h p{margin:3px 0 0;font-size:13px;color:#53647a}.ifres-x{flex:none;width:44px;height:44px;margin:-8px 0 0;border:0;border-radius:10px;background:none;color:#0b1930;display:grid;place-items:center;cursor:pointer}.ifres-x:hover{background:#eef2f6}' +
    '.ifres-b{padding:0 18px 18px}.ifres-f{border:1px solid #d9dfe8;border-radius:12px;padding:12px;margin:0 0 10px}.ifres-f.t{background:#fff8e6;border-color:#e9cf93}.ifres-t{display:flex;gap:10px;align-items:flex-start}.ifres-t svg{flex:none;margin-top:1px}.ifres-t b{display:block;font-weight:700}.ifres-t small{display:block;color:#53647a;font-size:13px}' +
    '.ifres-d{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;margin-top:10px;padding:8px 12px;border:0;border-radius:10px;background:#0b1930;color:#fff!important;font:700 15px/1.2 inherit;font-family:inherit;text-decoration:none;cursor:pointer}.ifres-d:hover{background:#1c3557}.ifres-d[aria-busy=true]{opacity:.6}' +
    '.ifres-add{display:flex;align-items:center;min-height:44px;color:#0b4f8a;font-weight:600;font-size:14px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}.ifres-add input{position:absolute;opacity:0;width:1px;height:1px}.ifres-add:focus-within{outline:3px solid #c08d1c;border-radius:6px}' +
    '.ifres h3{font:700 14px/1.3 Inter,system-ui,sans-serif;margin:16px 0 2px;color:#0b1930}.ifres-l{display:flex;align-items:center;gap:10px;min-height:44px;color:#0b1930;text-decoration:none;font-weight:600;border-bottom:1px solid #e8ecf1}.ifres-l:last-child{border:0}.ifres-l:hover{text-decoration:underline}.ifres-l[aria-current]{color:#53647a;text-decoration:none}.ifres-l small{margin-left:auto;font-weight:500;color:#53647a;font-size:13px}.ifres-m{margin:8px 0 0;font-size:14px;color:#8a2a1a}.ifres :focus-visible,.ifres-bar :focus-visible,.ifres-rb:focus-visible{outline:3px solid #c08d1c;outline-offset:2px}' +
    '.ifres-bar{display:flex;justify-content:flex-end;padding:8px 16px 0;max-width:1200px;margin:0 auto}.ifres-o{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 14px;border:1px solid #c5ceda;border-radius:10px;background:#fff;color:#0b1930;font:700 15px/1.2 Inter,system-ui,sans-serif;cursor:pointer}.ifres-o:hover{border-color:#0b1930}' +
    '.ifres-rb{display:inline-flex;align-items:center;gap:8px;order:5;flex:none;min-width:44px;height:44px;justify-content:center;padding:0 12px;border:1px solid rgba(255,255,255,.35);border-radius:10px;background:transparent;color:#fff;font:600 14px/1 Inter,system-ui,sans-serif;cursor:pointer}.ifres-rb:hover{background:rgba(255,255,255,.12)}@media(max-width:899px){.ifres-rb{padding:0;border:0}.ifres-rb span{display:none}}' +
    '.ifres.dock{top:var(--ifres-top,84px);right:16px;width:288px;max-height:calc(100vh - var(--ifres-top,84px) - 16px);border-radius:16px}body.ifres-on{padding-right:304px}body.ifres-on header{margin-right:-304px}' +
    '.ifres.sheet{left:0;right:0;bottom:0;max-height:82vh;border-radius:18px 18px 0 0;padding-bottom:env(safe-area-inset-bottom);box-shadow:0 0 0 100vmax rgba(11,25,48,.45)}@media(min-width:700px){.ifres.sheet{left:auto;top:0;width:360px;max-height:none;border-radius:0}}' +
    '@media print{.ifres,.ifres-bar{display:none}body.ifres-on{padding-right:0}body.ifres-on header{margin-right:0}}';
  var wide = window.matchMedia('(min-width:1180px)'), now = null, data = null, box = null, bar = null, rb = null, open = false, roomEl = null, seq = 0;

  function byHash() {   // the lesson this address is about
    var h = location.hash, m = h.match(/^#\/lesson\/([\w-]+\/[\w-]+\/[\w-]+)/), p = h.match(/^#\/present\/([\w-]+)/), k;
    if (m && /^\/app\//.test(location.pathname)) for (k in LESSONS) if (LESSONS[k][0] === m[1]) return k;
    if (p && /^\/me\//.test(location.pathname)) return byDeck(p[1]);
    return null;
  }
  function byDeck(id) { for (var k in LESSONS) if (LESSONS[k][1] === id) return k; return null; }
  function hdrs(o) { o = o || {}; var w = TG(); if (w) o['X-TG-Init'] = w.initData; return o; }
  function get(path, o) { o = o || {}; o.credentials = 'same-origin'; o.headers = hdrs(o.headers); return fetch('/api/school/' + path, o); }

  function clear() { [box, bar, rb].forEach(function (e) { if (e) e.remove(); }); box = bar = rb = null; now = data = roomEl = null; open = false; seq++; document.body.classList.remove('ifres-on'); }
  async function show(key, room) {
    if (key === now && room === roomEl && (!room || document.contains(rb))) return;
    clear(); if (!key) return;
    now = key; roomEl = room || null; var my = seq, r = null;
    try { r = await get('resources/' + key); if (my !== seq || !r.ok) return; data = await r.json(); } catch (e) { return; }   // signed out, not a member, or no connection: the lesson works as before
    if (my !== seq) return;
    if (!document.getElementById('ifres-css')) { var st = document.createElement('style'); st.id = 'ifres-css'; st.textContent = CSS; document.head.appendChild(st); }
    box = document.createElement('aside'); box.className = 'ifres'; box.setAttribute('aria-label', T('Lesson resources', 'Материалы урока'));
    (roomEl || document.body).appendChild(box);
    var word = T('Resources', 'Материалы');
    if (roomEl) { var pb = roomEl.querySelector('.pvbar'); rb = document.createElement('button'); rb.type = 'button'; rb.className = 'ifres-rb'; rb.innerHTML = I.file + '<span>' + word + '</span>'; rb.setAttribute('aria-label', word); rb.title = word; rb.onclick = function () { toggle(!open); }; if (pb) pb.insertBefore(rb, pb.querySelector('.rm-conn')); }
    else { bar = document.createElement('div'); bar.className = 'ifres-bar'; bar.innerHTML = '<button type="button" class="ifres-o">' + I.file + word + '</button>'; bar.firstChild.onclick = function () { toggle(true); }; attach(); }
    draw(); place();
  }
  function attach() {   // the IF App draws its whole page again once the account has loaded: the panel goes back in its place
    if (!box || roomEl) return;
    if (!document.contains(box)) document.body.appendChild(box);
    if (!document.contains(bar)) { var v = document.getElementById('view'); if (v && v.closest('.shell')) v = v.closest('.shell'); if (v) v.parentNode.insertBefore(bar, v); else document.body.insertBefore(bar, document.body.firstChild); place(); }
  }
  function side() { return !roomEl && wide.matches; }
  function place() {
    if (!box) return;
    var s = side(), on = s ? ls('ifres:off') !== '1' : open, h = document.querySelector('header'), hb = h && h.offsetParent !== null ? h.getBoundingClientRect() : null;
    box.style.setProperty('--ifres-top', Math.max(16, Math.min(140, hb && hb.top <= 4 ? hb.height + 16 : 16)) + 'px');
    box.classList.toggle('dock', s); box.classList.toggle('sheet', !s); box.hidden = !on;
    if (!s && on) { box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); } else { box.removeAttribute('role'); box.removeAttribute('aria-modal'); }
    if (bar) bar.hidden = s && on; if (rb) rb.setAttribute('aria-expanded', String(on));
    document.body.classList.toggle('ifres-on', s && on); window.dispatchEvent(new Event('ifres'));
  }
  function toggle(on) {
    if (side()) ls('ifres:off', on ? '0' : '1'); else open = on;
    place(); if (!box) return;
    var f = on ? box.querySelector('.ifres-x') : rb || (bar && bar.firstChild); if (f) f.focus();
  }
  function draw(msg) {
    var here = roomEl ? 'deck' : /^#\/present\//.test(location.hash) ? 'deck' : 'app', d = data;
    var file = function (f) {
      return '<div class="ifres-f' + (f.teacher ? ' t' : '') + '"><div class="ifres-t">' + (f.teacher ? I.key : I.file) + '<span><b>' + esc(T(f.title, f.teacher ? 'Гид для учителя и ответы' : 'Рабочий лист ученика')) + '</b><small>' + (f.teacher ? T('Teachers only', 'Только для учителей') + ' · ' : '') + (f.ready ? 'PDF · ' + esc(T(f.note, f.note.replace('pages', 'стр.'))) : T('Not added yet', 'Ещё не добавлен')) + '</small></span></div>' +
        (f.ready ? '<a class="ifres-d" data-f="' + esc(f.id) + '" href="/api/school/material/' + esc(f.id) + '" download>' + I.down + T('Download', 'Скачать') + '</a>' : '') +
        (d.canAdd ? '<label class="ifres-add"><input type="file" accept="application/pdf" data-add="' + esc(f.id) + '">' + (f.ready ? T('Replace the PDF', 'Заменить PDF') : T('Add the PDF', 'Добавить PDF')) + '</label>' : '') + '</div>';
    };
    var link = function (k, icon, word, href) { return k === here ? '<span class="ifres-l" aria-current="page">' + icon + word + '<small>' + T('open now', 'открыто') + '</small></span>' : '<a class="ifres-l" href="' + esc(href) + '"' + (roomEl ? ' target="_blank" rel="noopener"' : '') + '>' + icon + word + '</a>'; };
    box.innerHTML = '<div class="ifres-h"><div><h2>' + T('Resources', 'Материалы') + '</h2><p>' + esc(d.title) + '</p></div><button type="button" class="ifres-x" aria-label="' + T('Close resources', 'Закрыть материалы') + '">' + I.x + '</button></div><div class="ifres-b">' +
      d.files.map(file).join('') + '<p class="ifres-m" role="status">' + esc(msg || '') + '</p>' +
      '<h3>' + T('In this lesson', 'В этом уроке') + '</h3>' + link('app', I.app, T('App lesson', 'Урок в приложении'), '/app/#/lesson/' + d.app) + (d.deck ? link('deck', I.slides, T('Lesson slides', 'Слайды урока'), '/me/#/present/' + d.deck) : '') + link('talk', I.talk, T('Speaking sessions', 'Разговорные занятия'), '/online/speak/') + '</div>';
    box.querySelector('.ifres-x').onclick = function () { toggle(false); };
  }
  function say(t) { var m = box && box.querySelector('.ifres-m'); if (m) m.textContent = t; }
  document.addEventListener('click', async function (e) {
    var a = e.target.closest && e.target.closest('.ifres-d'), w = TG();
    if (e.isTrusted && box && !box.hidden && !side() && !e.target.closest('.ifres,.ifres-o,.ifres-rb')) { e.preventDefault(); e.stopPropagation(); return toggle(false); }   // a tap on the dark area closes the sheet
    if (!a) return; e.preventDefault(); if (a.getAttribute('aria-busy') === 'true') return;
    a.setAttribute('aria-busy', 'true'); say('');
    try {   // a failed download says so instead of opening a page of code
      var id = a.dataset.f, r = await get('material/' + id + (w ? '?link=1' : '?check=1')); if (!r.ok) throw 0; var d = await r.json();
      if (!w) { var t = document.createElement('a'); t.href = '/api/school/material/' + id; t.download = ''; document.body.appendChild(t); t.click(); t.remove(); }
      else if (w.downloadFile && w.isVersionAtLeast && w.isVersionAtLeast('8.0')) w.downloadFile({ url: d.url, file_name: d.name }); else w.openLink(d.url);
    } catch (err) { say(T('The PDF did not download. Check your connection and try again.', 'PDF не скачался. Проверьте интернет и попробуйте ещё раз.')); }
    a.removeAttribute('aria-busy');
  }, true);
  document.addEventListener('change', async function (e) {
    var i = e.target; if (!i.dataset || !i.dataset.add || !i.files[0]) return; var f = i.files[0], key = now, m = '';
    say(T('Adding…', 'Добавляю…'));
    try {   // in pieces of 4 MB; the old file stays in use until the last call (lib/materials.mjs)
      var P = 4 * 1024 * 1024, n = Math.ceil(f.size / P), u = 'material-admin/' + i.dataset.add + '?v=' + Date.now().toString(36) + 'r', r = null, k;
      if (f.size > 19e6) m = T('This PDF is over 19 MB. Please add a smaller one.', 'PDF больше 19 МБ. Добавьте файл поменьше.');
      else {
        for (k = 0; k < n && (!r || r.ok); k++) r = await get(u + '&part=' + k, { method: 'PUT', body: f.slice(k * P, (k + 1) * P) });
        if (r && r.ok) r = await get(u + '&parts=' + n + '&size=' + f.size, { method: 'PUT' });
        if (r && r.ok) { var g = await get('resources/' + key); if (g.ok && key === now) data = await g.json(); }
        else { var why = r ? (await r.json().catch(function () { return {}; })).error : ''; m = why === 'pdf' ? T('This is not a PDF file.', 'Это не PDF-файл.') : T('The PDF was not added. Please try again.', 'PDF не добавлен. Попробуйте ещё раз.'); }
      }
    }
    catch (err) { m = T('The PDF was not added. Please try again.', 'PDF не добавлен. Попробуйте ещё раз.'); }
    if (key === now && box) draw(m);
  });
  document.addEventListener('keydown', function (e) {
    if (!box || box.hidden || side()) return;
    if (e.key === 'Escape') { e.stopPropagation(); return toggle(false); }
    if (e.key === 'Tab') { var q = [].filter.call(box.querySelectorAll('a,button,input'), function (x) { return x.offsetParent; }), a = document.activeElement, end = e.shiftKey ? q[0] : q[q.length - 1]; if (a === end || !box.contains(a)) { e.preventDefault(); (e.shiftKey ? q[q.length - 1] : q[0]).focus(); } }
    else if (box.contains(document.activeElement)) e.stopPropagation();   // slide and lesson shortcuts stay quiet while the sheet is open
  }, true);
  new MutationObserver(function () { if (box && !roomEl && (!document.contains(box) || !document.contains(bar))) attach(); }).observe(document.body || document.documentElement, { childList: true, subtree: true });
  var hash = function () { show(byHash(), null); };
  addEventListener('hashchange', hash); addEventListener('resize', place); if (wide.addEventListener) wide.addEventListener('change', function () { open = false; place(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !data && now) { now = null; hash(); } });   // signed in meanwhile in another tab
  window.IFRes = { room: function (deck) { show(byDeck(deck), document.getElementById('room')); }, lessons: LESSONS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hash); else hash();
})();
