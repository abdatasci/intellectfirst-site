/* The lesson room's layout (director, 24 Dec 2026): the lesson in the middle, the teacher always in view, one bar of call buttons.
   vRoom in app.js still owns the lesson (slides, chat, attendance, recording, permissions) and ifcall.js still owns the call.
   This file only arranges their own elements, with their ids and handlers, and adds what the page did not have: a camera check
   before joining, lesson / speaker / grid views, a people list, raised hands, a clear connection state and "audio only".
   Lesson view (director, 29 Dec 2026): the lesson comes first, about 80% of the width on a laptop, with a narrow camera column
   that can be resized or made small, and a focus view. Speaker and Grid keep their places. Without this file the room works in the old layout. */
(function () {
  'use strict';
  var RU = !/^en/i.test(navigator.language || 'en') && /^(ru|kk|be|uk|ky|uz)/i.test(navigator.language || '');
  function T(en, ru) { return RU ? ru : en; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function svg(d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  var I = {
    back: svg('<path d="M15 5l-7 7 7 7"/>'), hand: svg('<path d="M7.5 12.5V6.2a1.6 1.6 0 0 1 3.2 0V11m0-6.3a1.6 1.6 0 0 1 3.2 0V11m0-4.6a1.6 1.6 0 0 1 3.2 0v7.4c0 4-2.4 6.7-6 6.7-2.7 0-4.3-1.1-5.6-3.3l-2.2-3.9a1.5 1.5 0 0 1 2.5-1.7l1.7 2.1"/>'),
    people: svg('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.8 19.5c.5-3.6 3-5.5 6.2-5.5s5.7 1.9 6.2 5.5M16 5.3a3.5 3.5 0 0 1 0 6.4M18 14.6c1.9.8 3 2.5 3.3 4.9"/>'), more: svg('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.2"/>'),
    lesson: svg('<rect x="3" y="5" width="12" height="14" rx="2"/><rect x="18" y="5" width="3.5" height="6" rx="1"/><rect x="18" y="13" width="3.5" height="6" rx="1"/>'), speaker: svg('<rect x="3" y="4" width="18" height="11" rx="2"/><path d="M4 19.5h3.5M10.3 19.5h3.5M16.5 19.5H20"/>'), grid: svg('<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>'),
    pin: svg('<path d="M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v5"/>'), close: svg('<path d="M6 6l12 12M18 6L6 18"/>'), ear: svg('<path d="M5 14v-2a7 7 0 0 1 14 0v2M5 14a2 2 0 0 1 2-2h1v7H7a2 2 0 0 1-2-2zM19 14a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2z"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'), micOff: svg('<path d="M3 3l18 18M9 9v2a3 3 0 0 0 5 2.2M15 9.3V6a3 3 0 0 0-5.7-1.3M5 11a7 7 0 0 0 11.5 5.4M19 11a7 7 0 0 1-.6 2.8M12 18v3"/>'),
    cam: svg('<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/>'), camOff: svg('<path d="M3 3l18 18M16 16a3 3 0 0 1-3 2H6a3 3 0 0 1-3-3V9a3 3 0 0 1 2-2.8M9 6h4a3 3 0 0 1 3 3v1l5-3v10"/>'),
    pen: svg('<path d="M4 20l1-4.5L16.5 4a2 2 0 0 1 3 3L8 18.8z"/>'), hl: svg('<path d="M9 14l-3 3v3h4l2-2M9 14l7.5-9 4 3.5L13 18z"/>'), er: svg('<path d="M8 20l-4-4a2 2 0 0 1 0-2.8L13 4.3l7 7L11.5 20zM8.5 9l7 7M8 20h12"/>'), clr: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'), fs: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), board: svg('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21l4-4 4 4"/>'),
    rail: svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M15.5 4v16M8 9.5l2.7 2.5L8 14.5"/>'), railOff: svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M15.5 4v16M10.7 9.5L8 12l2.7 2.5"/>')
  };
  var $ = function (s, r) { return (r || document).querySelector(s); }, ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };

  /* ---------- where everything goes ---------- */
  /** The biggest equal tiles for n people in w × h (between 4:3 and 16:9), centred. */
  function fit(n, w, h, gap, top) {
    var best = null; if (!n || w < 20 || h < 20) return [];
    for (var c = 1; c <= n; c++) {
      var r = Math.ceil(n / c), tw = (w - gap * (c - 1)) / c, th = (h - gap * (r - 1)) / r; if (tw < 20 || th < 20) continue;
      if (tw / th > 16 / 9) tw = th * 16 / 9; else if (tw / th < 4 / 3) th = tw * 3 / 4;
      if (!best || tw * th > best.w * best.h) best = { c: c, r: r, w: tw, h: th };
    }
    if (!best) return []; var out = [], H = best.r * best.h + gap * (best.r - 1), y0 = top ? 0 : Math.max(0, (h - H) / 2);
    for (var i = 0; i < n; i++) { var row = Math.floor(i / best.c), inRow = row === best.r - 1 ? n - row * best.c : best.c, W = inRow * best.w + gap * (inRow - 1); out.push({ x: (w - W) / 2 + (i % best.c) * (best.w + gap), y: y0 + row * (best.h + gap), w: best.w, h: best.h }); }
    return out;
  }
  /** One row of n equal tiles, for the strip under an interactive lesson on a phone. */
  function fitRow(n, w, h, gap) { var tw = Math.min((w - gap * (n - 1)) / n, h * 16 / 9), x0 = (w - tw * n - gap * (n - 1)) / 2, out = []; for (var i = 0; i < n; i++) out.push({ x: x0 + i * (tw + gap), y: 0, w: tw, h: h }); return out; }
  var RAIL = .165;   // the camera column's share of the width until somebody drags it
  function box(x, y, w, h) { return { x: x, y: y, w: Math.max(0, w), h: Math.max(0, h) }; }
  var LANE = 48, R169 = 16 / 9;   // the line for the pen and the size buttons, above the slide or on its left
  function shift(a, x, y) { return a.map(function (q) { return box(q.x + x, q.y + y, q.w, q.h); }); }
  /** The biggest 16:9 slide in w × h with the tools above it or on its left, whichever leaves the larger slide. */
  function slideIn(w, h, tools) { if (!tools) return { k: Math.min(w, h * R169), lane: '' }; var t = Math.min(w, (h - LANE) * R169), l = Math.min(w - LANE, h * R169); return l > t + 8 ? { k: l, lane: 'left' } : { k: t, lane: 'top' }; }
  /** Lesson view: the lesson first. o.rail = the share of the width for the cameras, o.off = small cameras, o.zoom = the slide is enlarged. */
  function lessonPlan(o) {
    var W = o.w, H = o.h, n = o.rest, out = { stage: null, panel: null, lead: null, rest: [], mini: false, grip: null, lane: '', nav: '' }, tools = !o.app, nav = tools && o.teach, i;
    var small = function (m, w, cols, most) {   // m small tiles in rows of cols, from the left
      var g = 6, a = [], tw = (w - g * (cols - 1)) / cols, th = tw * (cols > 2 ? .7 : .66); for (i = 0; i < Math.min(m, most || 99); i++) a.push(box((i % cols) * (tw + g), Math.floor(i / cols) * (th + g), tw, th)); return a;
    }, bottom = function (a) { return a.length ? a[a.length - 1].y + a[a.length - 1].h : 0; };
    if (W < 900 && W <= H * 1.15) {   // phones and upright tablets: the slide over the whole width, people under it
      var p = 6, sw = W - 2 * p, under = nav && W <= 640 ? LANE : 0, sh = sw / R169 + (tools ? LANE : 0) + under, strip = Math.max(64, Math.min(104, H * .14)), tight = o.app || o.off || o.zoom > 1;
      if (tight) { sh = o.app ? H - 3 * p - strip : o.zoom > 1 ? Math.min(H - 3 * p - strip, sw / R169 * o.zoom + LANE + under) : sh; }
      else sh = Math.min(sh, H * .66);
      out.stage = box(p, p, sw, sh); out.lane = tools ? 'top' : ''; out.nav = under ? 'bottom' : ''; var y = p + sh + p, rh = H - y - p;
      if (o.panel) out.panel = box(0, y, W, H - y);
      if (tight) { var many = Math.min(n + 1, Math.floor((sw + 6) / 72)), row = shift(fitRow(many, sw, strip, 6), p, y); out.lead = row[0]; out.rest = row.slice(1); return out; }
      if (!n) { out.lead = shift(fit(1, sw, Math.min(rh, H * .34), 6, true), p, y)[0]; return out; }
      if (W >= 600) { var lw = (sw - 8) * .58; out.lead = box(p, y, lw, Math.min(rh, lw * .75)); out.rest = shift(fit(n, sw - 8 - lw, rh, 8, true), p + lw + 8, y); return out; }
      var cols = n === 1 ? 3 : Math.min(n, n === 4 ? 2 : 3), rows = Math.ceil(n / cols), cw = (sw - 6 * (cols - 1)) / cols, sm = Math.min(rh * (rows > 1 ? .5 : .36), cw * 3 / 4 * rows + 6 * (rows - 1)), lh = Math.min(rh - sm - 6, sw * 3 / 4), wide = Math.min(sw, lh * R169);
      out.lead = box((W - wide) / 2, y, wide, lh); out.rest = shift(fit(n, sw, sm, 6, true), p, y + lh + 6); return out;
    }
    if (H < 460) {   // a phone on its side
      var q = 6, need = o.app ? 0 : slideIn(9999, H - 2 * q, tools).k + LANE + (nav ? LANE : 0), rl = o.off ? 88 : Math.max(112, Math.min(W * .26, W - 3 * q - need)), stw = W - 3 * q - rl, x = 2 * q + stw;
      out.stage = box(q, q, stw, H - 2 * q); out.lane = tools ? 'left' : ''; out.nav = nav ? 'right' : ''; if (o.panel) out.panel = box(Math.min(x, W * .55), 0, W - Math.min(x, W * .55), H);
      if (o.off) { out.lead = box(x, q, rl, 66); return out; }
      var b = shift(fit(n + 1, rl, H - 2 * q, 6, true), x, q); out.lead = b[0]; out.rest = b.slice(1); return out;
    }
    var g = 8, rw = o.panel ? Math.max(216, Math.min(440, W * o.rail)) : o.off ? 128 : Math.max(148, Math.min(W * .34, 440, W * o.rail)), mw = W - 3 * g - rw, rx = W - g - rw, full = H - 2 * g, ld = rw * (o.off && !o.panel ? .7 : 9 / 16);
    out.stage = box(g, g, mw, full); out.lane = slideIn(mw, full, tools).lane; out.lead = box(rx, g, rw, ld); if (!o.off || o.panel) out.grip = box(rx - g - 2, g, g + 4, full);
    if (o.off && !o.panel) return out;   // small cameras: only the person who speaks (for a student: the teacher)
    if (o.panel) { var few = o.off ? [] : small(n, rw, n > 3 ? 4 : 3, 12), fh = few.length ? bottom(few) + g : 0; out.rest = shift(few, rx, g + ld + g); out.panel = box(rx, g + ld + g + fh, rw, full - ld - g - fh); return out; }
    var c = 2, room = full - ld - g; while (c < 5 && bottom(small(n, rw, c)) > room && (rw - 6 * c) / (c + 1) >= 60) c++;
    out.rest = shift(small(n, rw, c, Math.max(1, Math.floor((room + 6) / ((rw - 6 * (c - 1)) / c * (c > 2 ? .7 : .66) + 6))) * c), rx, g + ld + g); return out;
  }
  /** Speaker and grid: all the rectangles of one view. n = people besides the lead. */
  function plan(o) {
    if (o.view === 'lesson') return lessonPlan(o);
    var W = o.w, H = o.h, g = W < 700 ? 8 : 12, p = g, n = o.rest, out = { stage: null, panel: null, lead: null, rest: [], mini: false, lane: '' };
    if (W < 900 && W <= H * 1.15) {   // phones and upright tablets: chat slides over the people
      var y = p, rh = H - y - p; if (o.panel) out.panel = box(0, Math.max(0, H * .3), W, H - Math.max(0, H * .3));
      if (o.view === 'grid') { var a = shift(fit(n + 1, W - 2 * p, rh, g), p, y); out.lead = a[0]; out.rest = a.slice(1); return out; }
      if (!n) { out.lead = shift(fit(1, W - 2 * p, rh, g, true), p, y)[0]; return out; }
      if (W >= 600) { var lw = (W - 2 * p - g) * .58; out.lead = box(p, y, lw, Math.min(rh, lw * .92)); out.rest = shift(fit(n, W - 2 * p - g - lw, rh, g, true), p + lw + g, y); return out; }
      var cols = Math.min(n, n === 4 ? 2 : 3), rows = Math.ceil(n / cols), cw = (W - 2 * p - g * (cols - 1)) / cols, small = Math.min(rh * (rows > 1 ? .5 : .36), cw * 3 / 4 * rows + g * (rows - 1)), lh = Math.min(rh - small - g, W - 2 * p);
      out.lead = box(p, y, W - 2 * p, lh); if ((W - 2 * p) / lh > 16 / 9 * 1.25) { out.lead.w = lh * 16 / 9 * 1.25; out.lead.x = (W - out.lead.w) / 2; }
      out.rest = shift(fit(n, W - 2 * p, small, g, true), p, y + lh + g); return out;
    }
    if (H < 460) {   // a phone on its side
      if (o.panel) out.panel = box(p, 0, W - p, H); var b = shift(fit(n + 1, W - 2 * p, H - 2 * p, g), p, p); out.lead = b[0]; out.rest = b.slice(1); return out;
    }
    var rw = Math.round(Math.max(264, Math.min(372, W * .252))), mw = W - 2 * p - g - rw, rx2 = W - p - rw, lead = rw * 9 / 16, main = box(p, p, mw, H - 2 * p);
    // people in the middle, the lesson stays visible as a small card
    out.stage = box(rx2, p, rw, lead); out.mini = true; if (o.panel) out.panel = box(rx2, p + lead + g, rw, H - 2 * p - lead - g);
    if (o.view === 'grid') { var c = shift(fit(n + 1, mw, main.h, g), p, p); out.lead = c[0]; out.rest = c.slice(1); return out; }
    if (o.panel || !n) { var st = n ? Math.min(150, main.h * .2) : 0; out.lead = shift(fit(1, mw, main.h - (st ? st + g : 0), g), p, p)[0]; if (n) out.rest = shift(fit(n, mw, st, g), p, p + main.h - st); }
    else { out.lead = shift(fit(1, mw, main.h, g), p, p)[0]; out.rest = shift(fit(n, rw, H - 2 * p - lead - g, g, true), rx2, p + lead + g); }
    return out;
  }

  function mount(o) {
    var room = $('#room'), R = o.R, teach = o.teach, rv = $('#rvideo'), bar = $('.pvbar', room), stage = $('.rmain', room), side = $('.rside', room), rvid = $('#rvid'), chat = $('#rchat'), call = null, off = [], dead = false;
    var S = { view: 'lesson', panel: '', pin: '', speaker: '', spT: 0, weak: false, veryWeak: false, relay: false, live: '', joined: false, audioOnly: false, hand: false, rail: +ls('ifc:rail') || RAIL, off: ls('ifc:rail-off') === '1', focus: false, side: false, zoom: 1 };
    room.classList.add('rm2'); room.dataset.role = teach ? 'teacher' : 'student';
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
    function on(t, ev, f, op) { t.addEventListener(ev, f, op); off.push(function () { t.removeEventListener(ev, f, op); }); }

    /* the frame: top bar, body (lesson, people, panel), call buttons */
    var body = el('div', 'rm-body'), tiles = el('section', 'rm-tiles'), panel = el('section', 'rm-panel'), foot = el('div', 'rm-foot'), note = el('div', 'rm-note'), more = el('div', 'rm-more');
    tiles.setAttribute('aria-label', 'People in the lesson'); foot.setAttribute('role', 'toolbar'); foot.setAttribute('aria-label', 'Call buttons'); note.setAttribute('role', 'status'); note.hidden = true; more.hidden = true; more.id = 'rm-more';
    room.insertBefore(bar, room.firstChild); room.insertBefore(body, side); body.appendChild(stage); body.appendChild(tiles); body.appendChild(panel); room.insertBefore(foot, side); body.appendChild(note); room.appendChild(more);
    tiles.appendChild(rv); side.hidden = true; ['rfsx', 'rfschat', 'rvshow', 'rchatb'].forEach(function (id) { var e = $('#' + id); if (e) e.classList.add('rm-gone'); });
    stage.setAttribute('role', 'region'); stage.setAttribute('aria-label', 'Lesson');

    /* top bar */
    var back = $('a.btn', bar), title = $('.ptitle', bar);
    back.innerHTML = I.back; back.className = 'rm-back'; back.title = teach ? 'Back to IF Online Classroom' : 'Leave this page'; back.setAttribute('aria-label', back.title); if (!teach) back.setAttribute('href', '#/');
    $('small', title).textContent = teach ? 'You are teaching' : 'Online lesson'; var rs = $('#rstate'); if (rs) { title.appendChild(rs); rs.className = 'rm-topic'; }
    var pill = el('button', 'rm-conn'); pill.type = 'button'; pill.setAttribute('aria-live', 'polite'); bar.appendChild(pill);
    var seg = el('div', 'rm-views'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'View');
    seg.innerHTML = [['lesson', 'Lesson', 'The lesson in the middle'], ['speaker', 'Speaker', 'The person who is speaking in the middle'], ['grid', 'Grid', 'Everyone the same size']].map(function (v) { return '<button type="button" data-v="' + v[0] + '" title="' + v[2] + '">' + I[v[0]] + '<span>' + v[1] + '</span></button>'; }).join(''); bar.appendChild(seg);
    /* the lesson's size: small cameras and focus (full screen, small cameras). The choice stays on this device and is never sent. */
    var fitb = el('div', 'rm-fit'), rb = el('button', '', I.rail), fb = el('button', '', I.fs); rb.type = fb.type = 'button'; rb.id = 'rm-rail'; fb.id = 'rm-focus'; fitb.appendChild(rb); fitb.appendChild(fb); bar.appendChild(fitb);
    var grip = el('div', 'rm-grip', '<i></i>'); grip.tabIndex = 0; grip.setAttribute('role', 'separator'); grip.setAttribute('aria-orientation', 'vertical'); grip.setAttribute('aria-label', 'Width of the cameras'); grip.setAttribute('aria-valuemin', '12'); grip.setAttribute('aria-valuemax', '34'); grip.hidden = true; body.appendChild(grip);
    function fsNow() { return document.fullscreenElement || document.webkitFullscreenElement || document.querySelector('.fsx'); }
    function fitUi() {
      var small = S.off || S.focus; rb.innerHTML = small ? I.railOff : I.rail; rb.setAttribute('aria-pressed', String(small)); rb.title = small ? 'Show all cameras' : 'Small cameras, larger lesson'; rb.setAttribute('aria-label', rb.title);
      fb.setAttribute('aria-pressed', String(S.focus)); fb.title = S.focus ? 'Leave the focus view' : 'Focus: the lesson on the full screen'; fb.setAttribute('aria-label', fb.title); room.classList.toggle('rm-focus', S.focus);
    }
    function shut() { if (S.panel) openPanel(''); }   // small cameras and focus put the chat away: its button brings it back
    function setFocus(v) { S.focus = v; if (v) shut(); fitUi(); if (!!fsNow() !== v) $('#pf').click(); place(); }
    rb.onclick = function () { if (S.focus) { S.off = false; ls('ifc:rail-off', '0'); setFocus(false); return; } S.off = !S.off; if (S.off) shut(); ls('ifc:rail-off', S.off ? '1' : '0'); fitUi(); place(); };
    fb.onclick = function () { setFocus(!S.focus); };
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) { on(document, ev, function () { if (S.focus && !fsNow()) { S.focus = false; fitUi(); } place(); }); });
    /* a phone held upright: the slide alone, turned sideways over the whole glass, with its own size buttons, the microphone and a way back */
    var big = el('button', 'rm-big', I.fs + '<span>Large slide</span>'), sx = el('button', 'rm-sx', I.close), sm = el('button', 'rm-sm'); big.type = sx.type = sm.type = 'button'; big.title = 'Large slide: turn the phone'; big.setAttribute('aria-label', 'Large slide, turned sideways'); sx.setAttribute('aria-label', 'Back to the lesson with the cameras'); stage.appendChild(big); stage.appendChild(sx); stage.appendChild(sm);
    function setSide(v) { if (S.side === v) return; S.side = v; if (v) shut(); micSide(); place(); (v ? sx : big).focus({ preventScroll: true }); }
    function micSide() { var m = $('#rvmic'); if (!m) return; var x = m.querySelector('svg'), h = x ? x.outerHTML : ''; if (sm.innerHTML !== h) sm.innerHTML = h; sm.className = 'rm-sm' + (/off/i.test(m.getAttribute('aria-label') || '') && !/on\. Turn it off/.test(m.getAttribute('aria-label') || '') ? ' off' : ''); sm.setAttribute('aria-label', m.getAttribute('aria-label') || 'Microphone'); sm.hidden = m.hidden; }
    big.onclick = function () { setSide(true); }; sx.onclick = function () { setSide(false); }; sm.onclick = function () { $('#rvmic').click(); setTimeout(micSide, 60); };
    on(document, 'keydown', function (e) { if (e.key === 'Escape' && S.side) { setSide(false); e.stopPropagation(); } }, true);
    function setRail(f, keep) { S.rail = Math.max(.12, Math.min(.34, f)); if (S.off && !S.focus) { S.off = false; ls('ifc:rail-off', '0'); fitUi(); } if (keep) ls('ifc:rail', S.rail.toFixed(3)); place(); }
    var drag = false; grip.addEventListener('pointerdown', function (e) { if (e.button) return; drag = true; grip.setPointerCapture(e.pointerId); room.classList.add('rm-drag'); e.preventDefault(); grip.focus(); });
    grip.addEventListener('pointermove', function (e) { if (drag) { var r = body.getBoundingClientRect(); setRail((r.right - e.clientX - 10) / r.width); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { grip.addEventListener(ev, function () { if (!drag) return; drag = false; room.classList.remove('rm-drag'); setRail(S.rail, true); }); });
    grip.addEventListener('dblclick', function () { setRail(RAIL, true); });
    grip.addEventListener('keydown', function (e) { var d = { ArrowLeft: .02, ArrowRight: -.02 }[e.key]; if (d) setRail(S.rail + d, true); else if (e.key === 'Home' || e.key === 'Enter') setRail(RAIL, true); else return; e.preventDefault(); e.stopPropagation(); });
    on(stage, 'slidezoom', function (e) { S.zoom = e.detail; place(); });
    /* Enter and Space on a button press that button, they do not turn the slide */
    on(document.body, 'keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('button,a[href],select,[role=button]')) e.stopPropagation(); });
    seg.onclick = function (e) { var b = e.target.closest('[data-v]'); if (b) setView(b.dataset.v); };
    function setView(v) { S.view = v; seg.querySelectorAll('[data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v)); }); room.dataset.view = v; place(); }

    /* call buttons: the page's own buttons with a word under each */
    function ctl(b, word, cls) { var w = el('div', 'rm-ctl' + (cls ? ' ' + cls : '')), s = el('span', '', word); s.setAttribute('aria-hidden', 'true'); w.appendChild(b); w.appendChild(s); s.onclick = function () { b.click(); }; b.type = 'button'; foot.appendChild(w); b.rmWord = s; return b; }
    function btn(id, icon, name) { var b = el('button', 'ic', icon); b.id = id; b.setAttribute('aria-label', name); b.title = name; return b; }
    var mic = ctl($('#rvmic'), 'Mic', 'c-mic'), cam = ctl($('#rvcam'), 'Camera', 'c-cam'), scr = ctl($('#rvscr'), 'Share', 'c-scr');
    var hand = teach ? null : ctl(btn('rvhand', I.hand, 'Raise your hand'), 'Hand', 'c-hand');
    var cb = ctl($('#rvchat'), 'Chat', 'c-chat'), ppl = ctl(btn('rm-ppl', I.people + '<span class="rbadge" id="rm-hands" hidden></span>', 'People'), 'People', 'c-ppl'), mb = ctl(btn('rm-moreb', I.more, 'More'), 'More', 'c-more'), end = ctl($('#rvend'), teach ? 'End' : 'Leave', 'c-end');
    mic.hidden = cam.hidden = scr.hidden = end.hidden = true; mb.setAttribute('aria-expanded', 'false'); mb.setAttribute('aria-controls', 'rm-more');
    if (hand) { hand.setAttribute('aria-pressed', 'false'); hand.hidden = true; hand.onclick = function () { if (call) { S.hand = !S.hand; call.executeCommand('raiseHand', S.hand); handUi(); } }; }
    function handUi() { if (!hand) return; hand.setAttribute('aria-pressed', String(S.hand)); hand.title = S.hand ? 'Lower your hand' : 'Raise your hand'; hand.setAttribute('aria-label', hand.title); }

    /* More: everything used once in a lesson */
    more.setAttribute('role', 'group'); more.setAttribute('aria-label', 'More'); var rows = [];
    function row(x, word, sub) { if (!x) return; var r = el('div', 'rm-row'); x.classList.remove('ghost', 'btn', 'sm', 'ic'); if (x.tagName === 'BUTTON' && word) { x.innerHTML = (x.querySelector('svg') ? x.querySelector('svg').outerHTML : '') + '<span><b>' + word + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>'; } r.appendChild(x); more.appendChild(r); rows.push(x); return x; }
    var mv = row(el('button', 'rm-mv', I.grid), 'Change the view', 'Lesson, speaker or grid'); mv.type = 'button'; mv.onclick = function () { setView({ lesson: 'speaker', speaker: 'grid', grid: 'lesson' }[S.view]); };
    var ao = el('button', '', I.ear); ao.type = 'button'; row(ao, 'Audio only', 'Hide the videos to save internet'); ao.setAttribute('aria-pressed', 'false'); ao.onclick = function () { setAudioOnly(!S.audioOnly); };
    var vre = $('[data-vre]', rvid); row(vre, 'Reconnect the call', 'If someone cannot hear or see you');
    var pf = $('#pf'); if (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen) { pf.innerHTML = I.fs; row(pf, 'Full screen', 'Key F'); } else pf.classList.add('rm-gone');
    if (teach) {
      $('#rlink').innerHTML = $('#rvguest').innerHTML; row($('#rlink'), 'Copy the student link', 'They sign in and join this lesson'); row($('#rvguest'), 'Guest link', 'Video only, no account needed');
      var rec = $('#rvrec'), rt = $('#rvtime'), rr = el('div', 'rm-row rm-rec'); rr.appendChild(rec); var rl = el('span', '', '<b>Record the lesson</b><small>Saved on this computer</small>'); rl.onclick = function () { rec.click(); }; rr.appendChild(rl); rr.appendChild(rt); more.appendChild(rr);
      var onl = $('#ronl'); if (onl) { var r2 = el('div', 'rm-row'); r2.appendChild(onl.closest('.ronl')); more.appendChild(r2); }
      var recDot = el('span', 'rm-recdot', 'Recording'); recDot.hidden = true; bar.insertBefore(recDot, pill); var ro = new MutationObserver(function () { recDot.hidden = !rec.classList.contains('on'); }); ro.observe(rec, { attributes: true, attributeFilter: ['class'] }); off.push(function () { ro.disconnect(); });
    }
    function menu(open) { more.hidden = !open; mb.setAttribute('aria-expanded', String(open)); if (open) { var f = [].filter.call(more.querySelectorAll('button,input'), function (x) { return x.offsetParent; })[0]; if (f) f.focus(); } }
    mb.onclick = function () { menu(more.hidden); };
    more.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && b !== mv) menu(false); });
    on(document, 'mousedown', function (e) { if (!more.hidden && !e.target.closest('#rm-more,.c-more')) menu(false); });
    on(document, 'keydown', function (e) { if (e.key !== 'Escape') return; if (!more.hidden) { menu(false); mb.focus(); e.stopPropagation(); } else if (S.panel && panel.contains(document.activeElement)) { var b = S.panel === 'chat' ? cb : ppl; openPanel(''); b.focus(); e.stopPropagation(); } }, true);

    /* the side panel: chat or people */
    var plist = el('div', 'rm-people'); plist.hidden = true; panel.appendChild(chat); panel.appendChild(plist); $('.rch b', chat).textContent = 'Lesson chat';
    $('[data-cx]', chat).innerHTML = I.close; $('[data-cx]', chat).setAttribute('aria-label', 'Close the chat'); $('#rci').setAttribute('aria-label', 'Message to everyone'); var at = $('.rcatt', chat); if (at && at.lastChild.nodeType === 3) { at.lastChild.remove(); at.insertAdjacentHTML('beforeend', svg('<path d="M20 11.5l-8 8a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.4a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6"/>') + '<span>Send a file</span>'); } $('#rcl').setAttribute('role', 'log'); $('#rcl').setAttribute('aria-label', 'Messages');
    function openPanel(k) {
      if (k === 'people') { if (!chat.hidden) o.toggleChat(false); plist.hidden = false; drawPeople(true); } else plist.hidden = true;
      if (k === 'chat') { if (chat.hidden) o.toggleChat(true); } else if (k === '' && !chat.hidden) o.toggleChat(false);
      sync();
    }
    function sync() { S.panel = !plist.hidden ? 'people' : !chat.hidden ? 'chat' : ''; cb.setAttribute('aria-expanded', String(S.panel === 'chat')); ppl.setAttribute('aria-expanded', String(S.panel === 'people')); place(); }
    ppl.onclick = function () { var open = S.panel !== 'people'; openPanel(open ? 'people' : ''); if (open) { var x = $('.rm-ph button', plist); if (x) x.focus(); } };
    var co = new MutationObserver(function () { if (!chat.hidden) plist.hidden = true; sync(); }); co.observe(chat, { attributes: true, attributeFilter: ['hidden'] }); off.push(function () { co.disconnect(); });
    var psig = '';
    function drawPeople(force) {
      var ps = call ? call.getPeople() : [], hands = ps.filter(function (p) { return p.hand && !p.me; }).length, h = $('#rm-hands');
      if (h) { h.hidden = !hands; h.textContent = hands; }
      ppl.setAttribute('aria-label', 'People, ' + ps.length + ' in the lesson' + (hands ? ', ' + hands + (hands === 1 ? ' hand' : ' hands') + ' raised' : '')); ppl.rmWord.textContent = 'People' + (ps.length ? ' ' + ps.length : '');
      if (plist.hidden) return; var locks = R.micLocks || [], sig = JSON.stringify([ps, locks, R.micAll]); if (!force && sig === psig) return; psig = sig;
      ps.sort(function (a, b) { return (b.hand - a.hand) || (b.teacher - a.teacher); });
      var focus = document.activeElement && plist.contains(document.activeElement) ? document.activeElement.dataset.k : '';
      plist.innerHTML = '<div class="rm-ph"><b>People (' + ps.length + ')</b><button type="button" data-k="x" aria-label="Close the people list">' + I.close + '</button></div><ul>' + ps.map(function (p) {
        var l = !!R.micAll || locks.indexOf(p.id) >= 0;
        return '<li><span class="rm-av">' + esc(p.name.replace(/\(.*?\)/g, '').trim().charAt(0).toUpperCase()) + '</span><span class="rm-pn"><b>' + esc(p.name) + (p.me ? ' (you)' : '') + '</b><small>' + (p.teacher ? 'Teacher' : p.hand ? 'Hand raised' : p.state && p.state !== 'connected' ? 'Connecting' : p.weak ? 'Weak internet' : 'In the lesson') + '</small></span>' +
          (p.hand ? (teach && !p.me ? '<button type="button" class="rm-hd" data-k="h' + esc(p.id) + '" data-lower="' + esc(p.id) + '" aria-label="Lower ' + esc(p.name) + '’s hand">' + I.hand + '</button>' : '<span class="rm-hd" role="img" aria-label="Hand raised">' + I.hand + '</span>') : '') +
          '<span class="rm-pi' + (p.mic ? '' : ' off') + '" role="img" aria-label="Microphone ' + (p.mic ? 'on' : 'off') + '">' + (p.mic ? I.mic : I.micOff) + '</span><span class="rm-pi' + (p.cam ? '' : ' off') + '" role="img" aria-label="Camera ' + (p.cam ? 'on' : 'off') + '">' + (p.cam ? I.cam : I.camOff) + '</span>' +
          (teach && !p.me ? '<button type="button" class="rm-lock" data-k="l' + esc(p.id) + '" data-lock="' + esc(p.id) + '" aria-pressed="' + l + '">' + (l ? 'Allow' : 'Mute') + '</button>' : '') + '</li>';
      }).join('') + '</ul>' + (teach ? '<div class="rm-pf"><button type="button" data-k="all" data-all="1">' + (R.micAll ? 'Allow everyone to speak' : 'Mute everyone') + '</button><p>A muted student cannot turn the microphone on until you allow it.</p></div>' : '');
      if (focus) { var f = plist.querySelector('[data-k="' + CSS.escape(focus) + '"]'); if (f) f.focus(); }
    }
    plist.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k === 'x') { openPanel(''); ppl.focus(); return; }
      if (b.dataset.lower) call.executeCommand('lowerHand', b.dataset.lower);
      else if (R.setMicLock && b.dataset.all) R.setMicLock('*'); else if (R.setMicLock && b.dataset.lock) R.setMicLock(b.dataset.lock, call.getPeople().filter(function (p) { return !p.me; }).map(function (p) { return p.id; }));
      drawPeople(true);
    };

    /* the connection, in words */
    function status() {
      var k = 'wait', t = 'Not joined yet', tip = 'Check your camera and join';
      if (rv.querySelector('.rend')) { k = 'off'; t = 'Call ended'; tip = ''; }
      else if (!navigator.onLine) { k = 'bad'; t = 'No internet'; tip = 'The lesson comes back when the internet does'; }
      else if (S.live && S.live !== 'connected') { k = 'bad'; t = S.live === 'connecting' ? 'Connecting' : 'Reconnecting'; tip = 'The live lesson is coming back'; }
      else if (S.joined && call) {
        var ps = call.getPeople().slice(1), lost = ps.filter(function (p) { return p.state === 'failed' || p.state === 'disconnected'; });
        if (ps.length && lost.length === ps.length) { k = 'bad'; t = 'Reconnecting'; tip = 'The video is coming back'; }
        else if (S.audioOnly) { k = 'weak'; t = 'Audio only'; tip = 'Videos are hidden to save internet'; }
        else if (S.weak) { k = 'weak'; t = 'Weak internet'; tip = 'The picture is smaller so that the voice stays clear'; }
        else if (!ps.length) { k = 'ok'; t = teach ? 'Waiting for students' : 'Waiting for others'; tip = 'You are in the lesson'; }
        else { k = 'ok'; t = 'Connected'; tip = S.relay ? 'Connected through the academy relay server' : 'Connected'; }
      } else if (S.checked) { t = 'Connecting'; tip = ''; }
      if (pill.dataset.k !== k || pill.dataset.t !== t) { pill.dataset.k = k; pill.dataset.t = t; pill.innerHTML = '<i aria-hidden="true"></i><span>' + t + '</span>'; } pill.title = tip;
      var lostNow = t === 'Reconnecting' || t === 'No internet';
      if (lostNow) say('net', T('Connection lost. We are bringing the lesson back.', 'Связь прервалась. Возвращаем вас на урок.'), T('Reconnect now', 'Подключиться снова'), function () { if (call) call.executeCommand('reconnect'); });
      else { unsay('net'); if (S.veryWeak && !S.audioOnly && !S.noAsk) say('weak', T('Your internet is weak. Turn off the videos to hear better.', 'Слабый интернет. Отключите видео, чтобы лучше слышать.'), T('Audio only', 'Только звук'), function () { setAudioOnly(true); }); else unsay('weak'); }
    }
    pill.onclick = function () { menu(true); };
    var noteK = '';
    function say(k, text, action, f, order) { if (noteK === k) return; if (noteK === 'net' && k !== 'net') return; noteK = k; note.hidden = false; note.dataset.k = k; note.innerHTML = '<span>' + text + '</span>' + (action ? '<button type="button" class="rm-act">' + action + '</button>' : '') + '<button type="button" class="rm-x" aria-label="Close">' + I.close + '</button>'; if (action) $('.rm-act', note).onclick = function () { f(); if (k !== 'net') unsay(k); }; $('.rm-x', note).onclick = function () { if (k === 'weak') S.noAsk = true; note.hidden = true; }; }
    function unsay(k) { if (noteK === k) { noteK = ''; note.hidden = true; } }
    function setAudioOnly(v) { S.audioOnly = v; if (call) call.executeCommand('audioOnly', v); ao.setAttribute('aria-pressed', String(v)); $('b', ao).textContent = v ? 'Show the videos again' : 'Audio only'; status(); }
    on(window, 'online', status); on(window, 'offline', status);

    /* people: who is big, who is in the strip */
    function isMe(t) { return t.classList.contains('me'); }
    function place() {
      if (dead) return; var L = S.view === 'lesson', iw = innerWidth, ih = innerHeight, bars = L && ((ih < 460 && iw >= 560) || (iw >= 1180 && (S.focus || (ih - 166) * R169 * 1.03 < iw * (1 - RAIL) - 24))) ? 'one' : 'two'; if (room.dataset.bars !== bars) room.dataset.bars = bars;
      var up = iw < ih && iw <= 640 && L && !R.canvas && !!$('.pstage', stage); if (!up) S.side = false; room.classList.toggle('rm-sided', S.side);
      var w = body.clientWidth, h = body.clientHeight, ts = call ? call.tiles() : [], grid = $('.ifc-grid', rv); if (!w || !h) return;
      room.dataset.panel = S.panel; var card = rv.querySelector('.rcall');
      var sharing = ts.filter(function (t) { return t.classList.contains('scr') && !isMe(t); })[0], id = function (x) { return ts.filter(function (t) { return t.dataset.id === x; })[0]; };
      var tch = ts.filter(function (t) { return t.dataset.role === 'teacher'; })[0], others = ts.filter(function (t) { return !isMe(t); });
      var lead = id(S.pin) || (S.view === 'lesson' && !teach && tch) || (S.speaker && id(S.speaker)) || (!teach && tch) || others[0] || ts[0];
      var rest = ts.filter(function (t) { return t !== lead; });
      if (!$('.pstage.zoomed', stage)) S.zoom = 1;
      var P = plan({ w: w, h: h, rest: rest.length, view: S.view, panel: !!S.panel, app: !!R.canvas, teach: teach, rail: S.rail, off: S.off || S.focus, zoom: S.zoom });
      if (P.rest.length && P.rest.length < rest.length) { var talk = rest.findIndex(function (t) { return t.dataset.id === S.speaker; }); if (talk >= P.rest.length) rest.splice(P.rest.length - 1, 0, rest.splice(talk, 1)[0]); }   // no room for everybody: whoever speaks is among those shown
      stage.dataset.lane = P.lane; stage.dataset.nav = P.nav || ''; grip.hidden = !P.grip; if (P.grip) { grip.style.cssText = 'left:' + P.grip.x + 'px;top:' + P.grip.y + 'px;width:' + P.grip.w + 'px;height:' + P.grip.h + 'px'; grip.setAttribute('aria-valuenow', Math.round(S.rail * 100)); }
      var put = function (e, q) { if (!q) { e.style.visibility = 'hidden'; return; } e.style.visibility = ''; e.style.left = Math.round(q.x) + 'px'; e.style.top = Math.round(q.y) + 'px'; e.style.width = Math.round(q.w) + 'px'; e.style.height = Math.round(q.h) + 'px'; e.classList.toggle('sm', q.w < 190); e.classList.toggle('xs', q.w < 120); };
      stage.classList.toggle('rm-side', S.side); stage.classList.toggle('rot', S.side); stage.classList.toggle('rm-up', up && !S.side);
      if (S.side) { P.stage = box(0, 0, h, w); P.lane = 'left'; P.nav = 'right'; stage.dataset.lane = 'left'; stage.dataset.nav = 'right'; }
      put(stage, P.stage); stage.classList.toggle('mini', P.mini); panel.hidden = !P.panel; if (P.panel) put(panel, P.panel);
      if (P.stage) {
        var sw = P.stage.w - (P.lane === 'left' ? LANE : 0) - (P.nav === 'right' ? LANE : 0), sh = P.stage.h - (P.lane === 'top' ? LANE : 0) - (P.nav === 'bottom' ? LANE : 0), k = Math.min(sw, sh * R169), kh = k / R169; if (S.side) { sw = h - 2 * LANE - 12; sh = w - 8; k = Math.min(sw, sh * R169); kh = k / R169; } else if (S.zoom > 1 && w < 900) { k = sw; kh = Math.min(sh, k / R169 * S.zoom); }   // enlarged on a phone: all the room there is
        stage.style.setProperty('--sw', Math.floor(k) + 'px'); stage.style.setProperty('--sh', S.zoom > 1 && w < 900 && !S.side ? Math.floor(kh) + 'px' : 'auto'); stage.style.setProperty('--px', Math.floor((sw - k) / 2) + 'px'); stage.style.setProperty('--py', Math.floor((sh - kh) / 2) + 'px');
      }
      if (card) { put(rv, P.lead || box(12, 12, w - 24, h - 24)); rv.classList.add('card'); } else { rv.classList.remove('card'); rv.removeAttribute('style'); }
      if (grid) { ts.forEach(function (t) { t.classList.toggle('lead', t === lead); t.classList.toggle('pinned', t.dataset.id === S.pin); }); if (lead) put(lead, sharing === lead && P.stage && !P.mini ? P.stage : P.lead); rest.forEach(function (t, i) { put(t, t === sharing && P.stage && !P.mini ? P.stage : P.rest[i]); }); }
      stage.classList.toggle('covered', !!(sharing && P.stage && !P.mini));
    }
    function dress() {
      if (!call) return; call.tiles().forEach(function (t) {
        var n = $('.ifc-name', t).textContent; if (!$('.rm-pin', t)) { var b = el('button', 'rm-pin', I.pin); b.type = 'button'; b.onclick = function () { S.pin = S.pin === t.dataset.id ? '' : t.dataset.id; dress(); place(); }; t.appendChild(b); t.setAttribute('role', 'group'); }
        var p = $('.rm-pin', t), pinned = S.pin === t.dataset.id; p.setAttribute('aria-pressed', String(pinned)); p.setAttribute('aria-label', (pinned ? 'Unpin ' : 'Pin ') + n); p.title = pinned ? 'Unpin' : 'Keep this person big';
        t.setAttribute('aria-label', n + (t.dataset.role === 'teacher' ? ', teacher' : '') + ', microphone ' + (t.classList.contains('micoff') ? 'off' : 'on') + ', camera ' + (t.classList.contains('camoff') ? 'off' : 'on') + (t.classList.contains('hand') ? ', hand raised' : ''));
      });
    }
    function refresh() { dress(); drawPeople(); place(); status(); }

    /* pen toolbar: line icons instead of emojis, same buttons */
    function dressTools() {
      var tb = $('.ptools', stage); if (!tb || tb.dataset.rm) return; tb.dataset.rm = '1'; tb.setAttribute('role', 'toolbar'); tb.setAttribute('aria-label', 'Pen and whiteboard');
      [['fs', I.fs], ['pen', I.pen], ['hl', I.hl], ['er', I.er], ['clr', I.clr]].forEach(function (x) { var b = $('[data-t="' + x[0] + '"]', tb); if (b) { b.innerHTML = x[1]; b.setAttribute('aria-label', b.title); } });
      var bd = $('[data-t="board"]', tb); if (bd) bd.innerHTML = I.board + '<span>Whiteboard</span>'; tb.querySelectorAll('.pcol').forEach(function (b) { b.setAttribute('aria-label', b.title + ' ink'); }); var al = $('.pallow', tb); if (al) al.setAttribute('aria-label', al.title);
      var f = $('[data-t="fs"]', tb); if (f) { var sp = f.nextElementSibling; f.remove(); if (sp && sp.className === 'psep') sp.remove(); }
      var lb = $('.plbl', tb); if (lb) lb.textContent = 'You can draw';
      var tO = new MutationObserver(place); tO.observe(tb, { attributes: true, attributeFilter: ['hidden'] }); off.push(function () { tO.disconnect(); }); place();
    }
    var so = new MutationObserver(dressTools); so.observe($('#rslides'), { childList: true, subtree: true }); off.push(function () { so.disconnect(); }); dressTools();
    var ro2 = new ResizeObserver(place); ro2.observe(body); off.push(function () { ro2.disconnect(); });
    var vo = new MutationObserver(function () { place(); status(); }); vo.observe(rv, { childList: true }); off.push(function () { vo.disconnect(); });
    stage.addEventListener('click', function (e) { if (stage.classList.contains('mini')) { e.stopPropagation(); e.preventDefault(); setView('lesson'); seg.firstChild.focus(); } }, true);

    /* a new call was started by the page */
    function attach(c) {
      call = c; S.joined = false; S.speaker = ''; S.pin = ''; S.weak = S.veryWeak = false; S.hand = false; handUi(); if (hand) hand.hidden = false;
      c.addListener('videoConferenceJoined', function () { S.joined = true; if (S.audioOnly) c.executeCommand('audioOnly', true); refresh(); });
      ['participantJoined', 'participantLeft', 'peopleChanged', 'peerState', 'rejoining'].forEach(function (ev) { c.addListener(ev, function () { setTimeout(function () { if (call === c) refresh(); }, 0); }); });
      c.addListener('dominantSpeakerChanged', function (e) { S.speaker = e.id; place(); });
      c.addListener('connectionQuality', function (e) { S.weak = e.weak; S.veryWeak = e.veryWeak; S.relay = e.relay; status(); });
      c.addListener('raiseHandUpdated', function (e) { if (teach && e.on) o.toast('✋ ' + e.name + ' raised a hand'); });
      c.addListener('handLowered', function () { S.hand = false; handUi(); });
      c.addListener('audioMuteStatusChanged', function (e) { btnState(mic, !e.muted, 'Microphone'); }); c.addListener('videoMuteStatusChanged', function (e) { btnState(cam, !e.muted, 'Camera'); });
      c.addListener('screenSharingStatusChanged', function (e) { scr.setAttribute('aria-pressed', String(!!e.on)); scr.rmWord.textContent = e.on ? 'Stop' : 'Share'; });
      c.addListener('videoConferenceLeft', function () { call = null; setTimeout(refresh, 0); if (hand) hand.hidden = true; mic.hidden = cam.hidden = scr.hidden = end.hidden = true; });
      c.addListener('micError', function (e) { say('mic', e.message === 'not allowed' ? T('The browser is blocking your microphone. Allow it next to the web address, then reconnect the call.', 'Браузер не даёт доступ к микрофону. Разрешите его рядом с адресом сайта и подключитесь снова.') : T('No microphone found. You can listen and write in the chat.', 'Микрофон не найден. Вы можете слушать и писать в чат.'), T('Try again', 'Ещё раз'), function () { o.start(); }); });
      setTimeout(refresh, 0);
    }
    function btnState(b, is, what) { setTimeout(function () { b.setAttribute('aria-label', what + (is ? ' is on. Turn it off' : ' is off. Turn it on')); b.setAttribute('aria-pressed', String(is)); }, 0); }

    /* before joining: see yourself, choose microphone and camera, one button to join */
    function check(go) {
      var ov = el('div', 'rm-check'), st = null, micOn = ls('ifc:pre-mic') !== '0', camOn = ls('ifc:pre-cam') !== '0', an = null, raf = 0, ids = { a: ls('ifc:pre-aid') || '', v: ls('ifc:pre-vid') || '' }, asked = 0, gone = false;
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'rm-ch');
      ov.innerHTML = '<div class="rm-cbox"><div class="rm-pv"><video playsinline autoplay muted></video><div class="rm-pvoff"><span>' + esc((o.name || '?').charAt(0).toUpperCase()) + '</span></div><div class="rm-pvb"><button type="button" data-m></button><button type="button" data-c></button></div><div class="rm-lvl" role="img" aria-label="' + T('Microphone level', 'Уровень микрофона') + '"><i></i></div></div>' +
        '<div class="rm-ci"><p class="rm-ck">' + esc(o.label) + '</p><h1 id="rm-ch">' + (teach ? 'Ready to teach?' : T('Ready to join?', 'Готовы к уроку?')) + '</h1><p class="rm-cs" role="status">' + T('Allow the camera and microphone when the browser asks.', 'Разрешите камеру и микрофон, когда браузер спросит.') + '</p><div class="rm-dev" hidden></div><button type="button" class="rm-join">' + (teach ? 'Start the lesson' : T('Join the lesson', 'Войти на урок')) + '</button><a class="rm-cx" href="' + (teach ? '#/classroom' : '#/') + '">' + T('Not now', 'Не сейчас') + '</a></div></div>';
      room.appendChild(ov); [bar, body, foot].forEach(function (x) { x.inert = true; });
      var v = $('video', ov), mB = $('[data-m]', ov), cB = $('[data-c]', ov), msg = $('.rm-cs', ov), dv = $('.rm-dev', ov), join = $('.rm-join', ov);
      function ui() {
        var a = st && st.getAudioTracks()[0], c = st && st.getVideoTracks()[0]; if (a) a.enabled = micOn; if (c) c.enabled = camOn;
        mB.innerHTML = micOn && a ? I.mic : I.micOff; cB.innerHTML = camOn && c ? I.cam : I.camOff; mB.disabled = !a; cB.disabled = !c;
        [[mB, micOn && a, T('Microphone', 'Микрофон')], [cB, camOn && c, T('Camera', 'Камера')]].forEach(function (x) { x[0].setAttribute('aria-pressed', String(!!x[1])); x[0].setAttribute('aria-label', x[2] + (x[1] ? T(' is on. Turn it off', ': включено. Выключить') : T(' is off. Turn it on', ': выключено. Включить'))); }); ov.classList.toggle('nocam', !(camOn && c));
      }
      async function ask() {
        var n = ++asked, md = navigator.mediaDevices, err = null, s = null, A = { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, V = { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { max: 20 } };
        if (ids.a) A.deviceId = { ideal: ids.a }; if (ids.v) V.deviceId = { ideal: ids.v }; if (st) st.getTracks().forEach(function (t) { t.stop(); }); st = null;
        if (!md || !md.getUserMedia) { msg.textContent = T('This browser cannot make video calls. Open the lesson in Chrome or Safari.', 'Этот браузер не поддерживает видеозвонки. Откройте урок в Chrome или Safari.'); return; }
        try { s = await md.getUserMedia({ audio: A, video: V }); } catch (e) { err = e; try { s = await md.getUserMedia({ audio: A }); } catch (e2) { try { s = await md.getUserMedia({ video: V }); } catch (e3) {} } }
        if (gone || n !== asked) { if (s) s.getTracks().forEach(function (t) { t.stop(); }); return; }
        st = s; var a = s && s.getAudioTracks().length, c = s && s.getVideoTracks().length; v.srcObject = s; ov.classList.toggle('blocked', !s);
        msg.textContent = a && c ? T('Your camera and microphone work. Say something to see the level move.', 'Камера и микрофон работают. Скажите что-нибудь и посмотрите на индикатор.') : a ? T('No camera found. People will hear you but not see you.', 'Камера не найдена. Вас будет слышно, но не видно.') : c ? T('No microphone found. People will see you but not hear you.', 'Микрофон не найден. Вас будет видно, но не слышно.') :
          err && err.name === 'NotAllowedError' ? T('The browser is blocking your camera and microphone. Allow them next to the web address, then try again. You can also join and only listen.', 'Браузер блокирует камеру и микрофон. Разрешите доступ рядом с адресом сайта и попробуйте снова. Можно войти и просто слушать.') : T('No camera or microphone found. You can join and listen.', 'Камера и микрофон не найдены. Можно войти и слушать.');
        if (!s && !$('.rm-again', ov)) { var g = el('button', 'rm-again', T('Try again', 'Попробовать снова')); g.type = 'button'; g.onclick = ask; join.after(g); } else if (s && $('.rm-again', ov)) $('.rm-again', ov).remove();
        ui(); level();
        try { var ds = await md.enumerateDevices(), mk = function (k, id, word) { var l = ds.filter(function (d) { return d.kind === k && d.deviceId; }); return l.length < 2 ? '' : '<label>' + word + '<select data-k="' + id + '">' + l.map(function (d, i) { return '<option value="' + esc(d.deviceId) + '"' + (d.deviceId === ids[id] ? ' selected' : '') + '>' + esc(d.label || word + ' ' + (i + 1)) + '</option>'; }).join('') + '</select></label>'; };
          dv.innerHTML = mk('audioinput', 'a', T('Microphone', 'Микрофон')) + mk('videoinput', 'v', T('Camera', 'Камера')); dv.hidden = !dv.innerHTML; dv.querySelectorAll('select').forEach(function (x) { x.onchange = function () { ids[x.dataset.k] = x.value; ls('ifc:pre-' + (x.dataset.k === 'a' ? 'aid' : 'vid'), x.value); ask(); }; }); } catch (e) {}
      }
      function level() {
        cancelAnimationFrame(raf); try { if (an) an.ac.close(); } catch (e) {} an = null; if (!st || !st.getAudioTracks().length) return;
        try { var ac = new (window.AudioContext || window.webkitAudioContext)(), n = ac.createAnalyser(), b = new Uint8Array(512), i = $('.rm-lvl i', ov); n.fftSize = 512; ac.createMediaStreamSource(new MediaStream([st.getAudioTracks()[0]])).connect(n); an = { ac: ac };
          (function tick() { if (gone) return; n.getByteTimeDomainData(b); var m = 0; for (var k = 0; k < 512; k += 2) m = Math.max(m, Math.abs(b[k] - 128)); i.style.transform = 'scaleX(' + Math.min(1, m / 50).toFixed(2) + ')'; raf = requestAnimationFrame(tick); })(); } catch (e) {}
      }
      mB.onclick = function () { micOn = !micOn; ls('ifc:pre-mic', micOn ? '1' : '0'); ui(); }; cB.onclick = function () { camOn = !camOn; ls('ifc:pre-cam', camOn ? '1' : '0'); ui(); };
      function shut() { gone = true; cancelAnimationFrame(raf); try { if (an) an.ac.close(); } catch (e) {} v.srcObject = null; ov.remove(); [bar, body, foot].forEach(function (x) { x.inert = false; }); }
      ov.addEventListener('keydown', function (e) { if (e.key !== 'Tab') { e.stopPropagation(); return; } var f = [].slice.call(ov.querySelectorAll('button:not([disabled]),a,select')), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } });
      join.onclick = function () { shut(); S.checked = true; status(); go({ stream: st || false, mic: micOn, cam: camOn, audioId: ids.a, videoId: ids.v }); stage.tabIndex = -1; stage.focus({ preventScroll: true }); };
      off.push(function () { if (!gone) { shut(); if (st) st.getTracks().forEach(function (t) { t.stop(); }); } });
      ui(); join.focus(); ask();
    }

    fitUi(); setView('lesson'); sync(); status();
    return { place: place,
      check: check, call: attach, narrow: function () { return S.off || innerWidth < 900 || innerHeight < 460; },
      live: function (s) { S.live = s; room.classList.toggle('slidesoff', s === 'failed' || s === 'suspended'); status(); }, destroy: function () { dead = true; off.forEach(function (f) { try { f(); } catch (e) {} }); off = []; }
    };
  }
  window.IFRoomUI = { mount: mount, plan: plan };
})();
