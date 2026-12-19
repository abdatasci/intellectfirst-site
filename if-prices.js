/* One list of the prices shown on the public pages (homepage, /online/).
   The amounts charged are decided on the server: online plans in netlify/functions/online-api.mjs (DEFAULT_PLANS, editable in
   /online/admin/) and app plans in netlify/functions/school-api.mjs (MEMBERSHIP). This file only repeats them for display.
   `node scripts/check-prices.mjs` fails when this list, the server defaults or the numbers written in the pages disagree.
   Use in a page:  <span data-price="online.one8">₸52,000</span>   (the written number stays as the fallback without scripts)
   Use in a translation string:  "… {{online.one8}} a month …"   → IF_PRICES.tx(string, lang) */
(function (w) {
  var P = {
    online: {
      self:   { kzt: 8990 },                               // self-study: apps only, no live teacher (= app.month)
      speak4: { kzt: 17900, sessions: 4, minutes: 30 },    // self-study + 4 live speaking sessions
      speak8: { kzt: 32900, sessions: 8, minutes: 30 },
      one8:   { kzt: 55000, lessons: 8, minutes: 60 },     // 1-to-1, local teacher (in class the brochure price is 60 000)
      one12:  { kzt: 80000, lessons: 12, minutes: 60 },    // 3 lessons a week
      one8x90:{ kzt: 80000, lessons: 8, minutes: 90 },     // the same 12 hours
      one8n:  { kzt: 88000, lessons: 8, minutes: 60 }      // 1-to-1, native speaker
    },
    app: {
      month:   { kzt: 8990 },   // people who do not study at IF Academy
      student: { kzt: 4990 }    // IF Academy students below 90% activity (free at 90% or more)
    },
    activeNeed: 90
  };
  function get(path) { var o = P; String(path).split('.').forEach(function (k) { o = o == null ? o : o[k]; }); return o; }
  function fmt(n, lang) {   // ₸52,000 in English, ₸52 000 in Russian and Kazakh
    var s = String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'ru' || lang === 'kk' ? '\u00a0' : ',');
    return '\u20b8' + s;
  }
  function price(path, lang) { var o = get(path); return o && o.kzt != null ? fmt(o.kzt, lang) : ''; }
  function tx(s, lang) { return String(s).replace(/\{\{([a-z0-9.]+)\}\}/gi, function (m, p) { return price(p, lang) || m; }); }
  function fill(lang, root) {
    (root || document).querySelectorAll('[data-price]').forEach(function (el) {
      var v = price(el.getAttribute('data-price'), lang); if (v) el.textContent = v;
    });
  }
  w.IF_PRICES = { data: P, get: get, fmt: fmt, price: price, tx: tx, fill: fill };
})(typeof window !== 'undefined' ? window : globalThis);
