/* The little town in the middle of the business board games. It is a picture of the game, not a rule:
   every business on the board has its own plot, and buildings go up as players buy and open branches.
   BBCity(lots, { cols, light }) → svg text. lot: null (park) or { h: height, c: colour, own: owner colour or null, lv: branches, ic, n: name } */
window.BBCity = function (lots, o) {
  'use strict';
  var sky = 'bbsky' + (BBCity.n = (BBCity.n || 0) + 1);
  o = o || {}; var cols = o.cols || 6, rows = Math.ceil(lots.length / cols), W = 30, H = 12.5, ox = rows * W + 14, oy = 66, lit = Math.max(0, Math.min(1, o.light || 0)), out = '';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var mix = function (a, b, t) { var p = function (h, i) { return parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); }, r = '#'; for (var i = 0; i < 3; i++) r += ('0' + Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16)).slice(-2); return r; };
  var P = function (x, y, z) { return [(ox + (x - y) * W).toFixed(1), (oy + (x + y) * H - (z || 0)).toFixed(1)].join(','); };
  var poly = function (pts, f, extra) { return '<polygon points="' + pts.join(' ') + '" fill="' + f + '"' + (extra || '') + '/>'; };
  var shade = function (c, k) { return k < 0 ? mix(c, '#0b1930', -k) : mix(c, '#ffffff', k); };
  // a block standing on the plot: roof, left wall, right wall
  function block(x0, y0, x1, y1, z0, z1, c) { return poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], shade(c, -.1)) + poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], shade(c, -.34)) + poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], shade(c, .34)); }
  function windows(x0, y0, x1, y1, h, seed) {
    var s = '', n = Math.max(1, Math.floor((h - 5) / 9)); for (var f = 0; f < n; f++) for (var k = 0; k < 3; k++) { var z = 5 + f * 9, a = (k + .22) / 3, b = (k + .78) / 3, on = (seed * 7 + f * 5 + k * 3) % 10 < lit * 11, L = function (t) { return x0 + (x1 - x0) * t; }, R = function (t) { return y1 - (y1 - y0) * t; };
      s += poly([P(L(a), y1, z), P(L(b), y1, z), P(L(b), y1, z + 5), P(L(a), y1, z + 5)], on ? '#ffd98a' : '#dcecf8') + poly([P(x1, R(a), z), P(x1, R(b), z), P(x1, R(b), z + 5), P(x1, R(a), z + 5)], (seed + f + k) % 10 < lit * 11 ? '#ffcf73' : '#a9c4dc'); }
    return s;
  }
  function tree(x, y, s) { var p = P(x, y).split(','); return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + 5 * s + '" ry="' + 2.4 * s + '" fill="#0b1930" opacity=".16"/><rect x="' + (p[0] - s) + '" y="' + (p[1] - 6 * s) + '" width="' + 2 * s + '" height="' + 6 * s + '" fill="#7a5236"/><circle cx="' + p[0] + '" cy="' + (p[1] - 10 * s) + '" r="' + 5.4 * s + '" fill="#4c9a56"/><circle cx="' + (p[0] - 1.6 * s) + '" cy="' + (p[1] - 11.6 * s) + '" r="' + 3 * s + '" fill="#71b96f"/>'; }
  var top = mix(mix('#8cc8ee', '#f0a070', Math.min(1, lit * 1.4)), '#4a4f8c', Math.max(0, lit - .6)), low = mix('#eaf5fb', '#ffe0b0', lit), vw = (cols + rows) * W + 28, vh = oy + (cols + rows) * H + 22;
  out += '<defs><linearGradient id="' + sky + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + top + '"/><stop offset="1" stop-color="' + low + '"/></linearGradient></defs><rect width="' + vw + '" height="' + vh + '" rx="12" fill="url(#' + sky + ')"/>';
  out += '<circle cx="' + vw * .82 + '" cy="' + (24 + lit * 26) + '" r="11" fill="' + mix('#fff3c0', '#ffb25a', lit) + '"/>';
  [[.12, 30, 1], [.42, 18, .75], [.63, 40, .6]].forEach(function (c) { var x = vw * c[0], y = c[1], s = c[2]; out += '<g fill="#fff" opacity=".8"><ellipse cx="' + x + '" cy="' + y + '" rx="' + 20 * s + '" ry="' + 6 * s + '"/><ellipse cx="' + (x + 8 * s) + '" cy="' + (y - 5 * s) + '" rx="' + 10 * s + '" ry="' + 6 * s + '"/></g>'; });
  // ground slab and roads
  out += poly([P(-.25, rows + .25, -9), P(cols + .25, rows + .25, -9), P(cols + .25, rows + .25), P(-.25, rows + .25)], '#8a6a4a') + poly([P(cols + .25, -.25, -9), P(cols + .25, rows + .25, -9), P(cols + .25, rows + .25), P(cols + .25, -.25)], '#6e5239') + poly([P(-.25, -.25), P(cols + .25, -.25), P(cols + .25, rows + .25), P(-.25, rows + .25)], '#6d7683');
  lots.forEach(function (l, i) {
    var x = i % cols, y = Math.floor(i / cols), a = x + .1, b = y + .1, c = x + .9, d = y + .9, g = '';
    g += poly([P(a, b, 1), P(c, b, 1), P(c, d, 1), P(a, d, 1)], l && l.own ? '#d9d4c6' : '#8fc27a');
    if (!l) g += tree(x + .3, y + .35, .9) + tree(x + .7, y + .3, 1.1) + tree(x + .5, y + .75, 1);
    else if (!l.own) { var p = P(x + .5, y + .6).split(',').map(Number); g += tree(x + .25, y + .3, .7) + (l.c ? '<rect x="' + (p[0] - .8) + '" y="' + (p[1] - 13) + '" width="1.6" height="13" fill="#7a5236"/><rect x="' + (p[0] - 8) + '" y="' + (p[1] - 20) + '" width="16" height="9" rx="1.5" fill="#fff" stroke="' + l.c + '" stroke-width="1.6"/>' : ''); if (l.ic) g += '<text x="' + p[0] + '" y="' + (p[1] - 13) + '" font-size="7" text-anchor="middle">' + l.ic + '</text>'; }
    else {
      var h = l.h + (l.lv || 0) * 13; g += block(x + .2, y + .2, x + .8, y + .8, 1, h, l.c) + windows(x + .2, y + .2, x + .8, y + .8, h, i) + block(x + .32, y + .32, x + .62, y + .62, h, h + 4, '#e9edf2');
      var q = P(x + .7, y + .7, h).split(',').map(Number); g += '<path d="M' + q[0] + ' ' + q[1] + 'v-17" stroke="#fff" stroke-width="1.4"/><path d="M' + q[0] + ' ' + (q[1] - 17) + 'l10 3.4-10 3.4z" fill="' + l.own + '" stroke="#fff" stroke-width=".6"/>'; if (l.ic) { var t = P(x + .47, y + .47, h + 4).split(',').map(Number); g += '<text x="' + t[0] + '" y="' + (t[1] + 1) + '" font-size="10" text-anchor="middle">' + l.ic + '</text>'; }
    }
    out += '<g>' + (l && l.n ? '<title>' + esc(l.n) + '</title>' : '') + g + '</g>';
    if (x === cols - 1 && y < rows - 1 && y % 2 === 0 && !o.still) { var A = P(0, y + 1).split(','), Z = P(cols, y + 1).split(','); out += '<g><path d="M-4-1.5l5 2.5 0 3-5-2.5z" fill="' + (y ? '#3d8bfd' : '#e5484d') + '"/><path d="M1 1l3.5-1.7 0 3L1 4z" fill="#0b1930" opacity=".7"/><path d="M-4-1.5l3.5-1.8 5 2.5L1 1z" fill="' + (y ? '#8db9ff' : '#ff9a9c') + '"/><animateMotion dur="' + (9 + y * 2) + 's" repeatCount="indefinite" path="M' + A.join(' ') + 'L' + Z.join(' ') + '"/></g>'; }
  });
  return '<svg class="town" preserveAspectRatio="xMidYMid meet" viewBox="0 0 ' + vw + ' ' + vh + '" role="img" aria-label="' + esc(o.label || 'The town') + '">' + out + '</svg>';
};
