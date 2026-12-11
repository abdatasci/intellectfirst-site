/* IELTS Writing Task 1 visuals: bar, line, pie, table and process diagrams drawn as SVG/HTML.
   Colours follow the site palette and stay readable in print-like exam style. */
(function () {
  'use strict';
  var COLS = ['#0b1f3a', '#b08a3e', '#5b8bb0', '#9a5b4f', '#6f8f5e', '#7a6aa8', '#c4a463', '#3d6b7a'];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nice(max) {
    if (max <= 0) return 1;
    var p = Math.pow(10, Math.floor(Math.log10(max))), m = max / p;
    var step = m <= 1 ? 0.2 : m <= 2 ? 0.5 : m <= 5 ? 1 : 2;
    return Math.ceil(m / step) * step * p;
  }
  function fmt(v) { return Math.abs(v) >= 1000 ? v.toLocaleString('en-GB') : String(+v.toFixed(2)); }
  function legend(series) {
    return '<div class="ch-legend">' + series.map(function (s, i) {
      return '<span><i style="background:' + COLS[i % COLS.length] + '"></i>' + esc(s.name) + '</span>';
    }).join('') + '</div>';
  }
  function axes(W, H, L, B, T, top, unit, ticks) {
    var g = '';
    for (var i = 0; i <= ticks; i++) {
      var v = top * i / ticks, y = H - B - (H - B - T) * i / ticks;
      g += '<line x1="' + L + '" x2="' + (W - 10) + '" y1="' + y + '" y2="' + y + '" stroke="#d9d3c7" stroke-width="1"/>' +
        '<text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="12" fill="#5d6676">' + fmt(v) + '</text>';
    }
    if (unit) g += '<text x="12" y="' + ((H - B + T) / 2) + '" font-size="12" fill="#5d6676" transform="rotate(-90 12 ' + ((H - B + T) / 2) + ')" text-anchor="middle">' + esc(unit) + '</text>';
    return g;
  }
  function bar(c) {
    var W = 640, H = 340, L = 64, B = 54, T = 16, cats = c.categories, ser = c.series;
    var max = 0; ser.forEach(function (s) { s.values.forEach(function (v) { max = Math.max(max, v); }); });
    var top = nice(max), plotW = W - L - 10, gw = plotW / cats.length, bw = Math.min(28, (gw - 14) / ser.length);
    var g = axes(W, H, L, B, T, top, c.unit, 5);
    cats.forEach(function (cat, ci) {
      var x0 = L + ci * gw + (gw - bw * ser.length) / 2;
      ser.forEach(function (s, si) {
        var v = s.values[ci], h = (H - B - T) * v / top;
        g += '<rect x="' + (x0 + si * bw) + '" y="' + (H - B - h) + '" width="' + (bw - 2) + '" height="' + h + '" fill="' + COLS[si % COLS.length] + '"><title>' + esc(s.name + ', ' + cat + ': ' + fmt(v)) + '</title></rect>';
      });
      g += '<text x="' + (L + ci * gw + gw / 2) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="12" fill="#1b2333">' + esc(cat) + '</text>';
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.title || 'Bar chart') + '">' + g + '</svg>' + legend(ser);
  }
  function line(c) {
    var W = 640, H = 340, L = 64, B = 54, T = 16, cats = c.categories, ser = c.series;
    var max = 0; ser.forEach(function (s) { s.values.forEach(function (v) { max = Math.max(max, v); }); });
    var top = nice(max), plotW = W - L - 30, step = plotW / Math.max(1, cats.length - 1);
    var g = axes(W, H, L, B, T, top, c.unit, 5);
    cats.forEach(function (cat, ci) {
      g += '<text x="' + (L + 10 + ci * step) + '" y="' + (H - B + 18) + '" text-anchor="middle" font-size="12" fill="#1b2333">' + esc(cat) + '</text>';
    });
    ser.forEach(function (s, si) {
      var col = COLS[si % COLS.length], pts = s.values.map(function (v, i) { return (L + 10 + i * step) + ',' + (H - B - (H - B - T) * v / top); });
      g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + col + '" stroke-width="2.5" stroke-linejoin="round"/>';
      s.values.forEach(function (v, i) {
        g += '<circle cx="' + (L + 10 + i * step) + '" cy="' + (H - B - (H - B - T) * v / top) + '" r="3.5" fill="' + col + '"><title>' + esc(s.name + ', ' + cats[i] + ': ' + fmt(v)) + '</title></circle>';
      });
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.title || 'Line graph') + '">' + g + '</svg>' + legend(ser);
  }
  function pie(c) {
    var labels = [];
    c.pies[0].slices.forEach(function (s) { if (labels.indexOf(s.label) < 0) labels.push(s.label); });
    var out = '<div class="ch-pies">';
    c.pies.forEach(function (p) {
      var tot = p.slices.reduce(function (a, s) { return a + s.value; }, 0), a0 = -Math.PI / 2, g = '';
      p.slices.forEach(function (s) {
        var a1 = a0 + 2 * Math.PI * s.value / tot, large = a1 - a0 > Math.PI ? 1 : 0, r = 90, cx = 110, cy = 110;
        var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
        var col = COLS[labels.indexOf(s.label) % COLS.length];
        g += '<path d="M' + cx + ',' + cy + ' L' + x0 + ',' + y0 + ' A' + r + ',' + r + ' 0 ' + large + ' 1 ' + x1 + ',' + y1 + ' Z" fill="' + col + '" stroke="#fff" stroke-width="1.5"><title>' + esc(s.label + ': ' + s.value + '%') + '</title></path>';
        var am = (a0 + a1) / 2;
        if (s.value >= 6) g += '<text x="' + (cx + 60 * Math.cos(am)) + '" y="' + (cy + 60 * Math.sin(am) + 4) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">' + s.value + '%</text>';
        a0 = a1;
      });
      out += '<figure><svg viewBox="0 0 220 220">' + g + '</svg><figcaption>' + esc(p.title) + '</figcaption></figure>';
    });
    return out + '</div>' + legend(labels.map(function (l) { return { name: l }; }));
  }
  function table(c) {
    return '<div class="ch-table"><table><thead><tr>' + c.columns.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + c.rows.map(function (r) {
        return '<tr>' + r.map(function (v, i) { return i ? '<td>' + (typeof v === 'number' ? fmt(v) : esc(v)) + '</td>' : '<th scope="row">' + esc(v) + '</th>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>' + (c.unit ? '<p class="ch-unit">Figures: ' + esc(c.unit) + '</p>' : '') + '</div>';
  }
  function process(c) {
    // a drawn diagram like the real exam (7 Dec 2026): pictures, short labels and arrows; the numbered list stays for screen readers
    if (c.img) return '<figure class="ch-procimg"><a href="' + esc(c.img) + '" target="_blank" rel="noopener" title="Open the diagram full size"><img src="' + esc(c.img) + '?v=20261211" alt="' + esc(c.title || 'Process diagram') + '" loading="lazy"></a><span class="ch-zoom">Tap the diagram to open it full size</span><figcaption class="sr-only">' + c.steps.map(function (s, i) { return (i + 1) + '. ' + esc(s); }).join(' ') + '</figcaption></figure>';
    return '<ol class="ch-process">' + c.steps.map(function (s, i) {
      return '<li><span class="n">' + (i + 1) + '</span><span>' + esc(s) + '</span></li>';
    }).join('') + '</ol>';
  }

  /* Maps (two or more plans of the same place), from the former IELTS Studio (4 Dec 2026). Items: {kind, label, x, y, w, h}
     on a 100 × 70 grid, or roads/paths with points. */
  var MF = { building: '#2B3F6B', park: '#BFDDB0', trees: '#8DBF7E', water: '#A9CDEB', beach: '#F1DFA8', field: '#DCE8B9', carpark: '#D9DCE3' };
  var MORDER = { water: 0, field: 1, park: 2, beach: 2, trees: 3, carpark: 4, building: 5 };
  var MNAME = { building: 'Building', park: 'Park / green space', trees: 'Trees / woodland', water: 'Water', beach: 'Beach', field: 'Field / farmland', carpark: 'Car park', road: 'Road', path: 'Footpath' };
  function wrapT(t, maxc) { var ws = String(t).split(/\s+/), ln = [], cur = ''; ws.forEach(function (x) { if (cur && (cur + ' ' + x).length > maxc) { ln.push(cur); cur = x; } else cur = cur ? cur + ' ' + x : x; }); if (cur) ln.push(cur); return ln; }
  function oneMap(m) {
    var K = 6, MW = 600, MH = 420, it = m.items || [], g = '<rect x="0" y="0" width="' + MW + '" height="' + MH + '" fill="#F3F1E8" stroke="#D8E0EC" stroke-width="2"/>';
    it.filter(function (i) { return MF[i.kind]; }).sort(function (a, b) { return (MORDER[a.kind] || 5) - (MORDER[b.kind] || 5); }).forEach(function (i) {
      var x = i.x * K, y = i.y * K, w = i.w * K, h = i.h * K;
      g += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (i.kind === 'building' ? 2 : 4) + '" fill="' + MF[i.kind] + '" stroke="#8A93A8" stroke-width="1.2"' + (i.kind === 'carpark' ? ' stroke-dasharray="5 3"' : '') + '/>';
      if (i.kind === 'trees') for (var tx = x + 10; tx < x + w - 4; tx += 18) for (var ty = y + 10; ty < y + h - 4; ty += 18) g += '<circle cx="' + tx + '" cy="' + ty + '" r="5" fill="#4E8A46"/>';
    });
    it.filter(function (i) { return i.kind === 'road' || i.kind === 'path'; }).forEach(function (i) {
      var pts = i.points.map(function (p) { return p[0] * K + ',' + p[1] * K; }).join(' ');
      g += i.kind === 'road' ? '<polyline points="' + pts + '" fill="none" stroke="#9AA3B5" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><polyline points="' + pts + '" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
        : '<polyline points="' + pts + '" fill="none" stroke="#9A6B2F" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>';
    });
    it.filter(function (i) { return MF[i.kind] && i.label; }).forEach(function (i) {
      var holds = it.some(function (o) { return o !== i && MF[o.kind] && o.x >= i.x && o.y >= i.y && o.x + o.w <= i.x + i.w && o.y + o.h <= i.y + i.h; });
      if (holds) { g += '<text x="' + (i.x * K + 8) + '" y="' + (i.y * K + 16) + '" font-size="12.5" font-style="italic" font-weight="700" fill="#1E2A44">' + esc(i.label) + '</text>'; return; }
      var x = i.x * K, y = i.y * K, w = i.w * K, h = i.h * K, fs = Math.max(10, Math.min(13, h / 2.4)), ln = wrapT(i.label, Math.max(4, Math.floor(w / (fs * 0.56)))), cy = y + h / 2 - (ln.length - 1) * fs * 0.6;
      g += '<text text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="' + (i.kind === 'building' ? '#fff' : '#1E2A44') + '">' + ln.map(function (l, k) { return '<tspan x="' + (x + w / 2) + '" y="' + (cy + k * fs * 1.2 + fs * 0.35) + '">' + esc(l) + '</tspan>'; }).join('') + '</text>';
    });
    it.filter(function (i) { return (i.kind === 'road' || i.kind === 'path') && i.label; }).forEach(function (i) {
      var a = i.points[0], b = i.points[1], best = 0;
      for (var q = 0; q < i.points.length - 1; q++) { var p1 = i.points[q], p2 = i.points[q + 1], L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]); if (L > best) { best = L; a = p1; b = p2; } }
      var mx = (a[0] + (b[0] - a[0]) * 0.25) * K, my = (a[1] + (b[1] - a[1]) * 0.25) * K, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, rot = ang > 90 || ang < -90 ? ang + 180 : ang;
      g += '<text x="' + mx + '" y="' + (my + 4) + '" text-anchor="middle" font-size="11" font-weight="700" transform="rotate(' + rot + ' ' + mx + ' ' + my + ')" fill="#3A4560" stroke="#fff" stroke-width="3" paint-order="stroke">' + esc(i.label) + '</text>';
    });
    it.filter(function (i) { return i.kind === 'label'; }).forEach(function (i) { g += '<text x="' + i.x * K + '" y="' + i.y * K + '" text-anchor="middle" font-size="12" font-style="italic" font-weight="700" fill="#1E2A44">' + esc(i.label) + '</text>'; });
    g += '<g transform="translate(' + (MW - 26) + ' 30)"><circle r="15" fill="#fff" stroke="#D8E0EC"/><path d="M0 -11 L5 4 L0 1 L-5 4 Z" fill="#13203A"/><text y="-17" text-anchor="middle" font-size="11" font-weight="700" fill="#13203A">N</text></g>';
    return '<figure style="margin:0"><figcaption style="font-weight:700;text-align:center;margin-bottom:4px">' + esc(m.title || '') + '</figcaption><svg viewBox="-2 -22 ' + (MW + 4) + ' ' + (MH + 24) + '" role="img" aria-label="Map: ' + esc(m.title || '') + '" style="width:100%;height:auto">' + g + '</svg></figure>';
  }
  function maps(c) {
    var kinds = []; (c.maps || []).forEach(function (m) { (m.items || []).forEach(function (i) { if ((MF[i.kind] || i.kind === 'road' || i.kind === 'path') && kinds.indexOf(i.kind) < 0) kinds.push(i.kind); }); });
    return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:14px">' + (c.maps || []).map(oneMap).join('') + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;font-size:13px;margin-top:8px">' + kinds.map(function (k) { return '<span><i style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:5px;border:1px solid #8A93A8;background:' + (MF[k] || (k === 'road' ? '#fff' : '#9A6B2F')) + '"></i>' + MNAME[k] + '</span>'; }).join('') + '</div>';
  }
  window.IELTSChart = function (task) {
    var c = task.chart || {}, k = task.kind, body;
    if (k === 'bar') body = bar(c); else if (k === 'line') body = line(c); else if (k === 'pie') body = pie(c);
    else if (k === 'table') body = table(c); else if (k === 'process') body = process(c); else if (k === 'map') body = maps(c); else body = '';
    return '<figure class="ch">' + (c.title ? '<figcaption class="ch-title">' + esc(c.title) + '</figcaption>' : '') + body + '</figure>';
  };
})();
