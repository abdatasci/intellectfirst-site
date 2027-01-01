/* The IF question bank for the smaller games (Word Duel, Quiz Chess, IF Kart). Load /live/bank/select.js first.
     IFQuick.get('B1', 10, { short: 28 }) → Promise of [{ id, p, o, a }]: questions this device has not had come first, no repeats, no reading texts.
     IFQuick.mark(questions)              → call it when the questions have really been asked.
   The history stays on this device: {question id: [last asked, times]}. */
(function () {
  'use strict';
  var B = globalThis.IFBank, KEY = 'if.bank.seen', MIX = { g: 35, v: 40, c: 25 };
  function seen() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function words(q) { return (q.p + ' ' + q.o.join(' ')).split(/\s+/).length; }
  globalThis.IFQuick = {
    seen: seen,
    /** o.short: at most this many words in the question and its answers together (for games against the clock) · o.options: fewer answers, the right one always stays */
    get: function (level, n, o) {
      o = o || {};
      return B.load([level]).then(function (items) {
        var pool = B.filter(items, { skills: Object.keys(MIX) }).filter(function (q) { return !o.short || words(q) <= o.short; });
        if (o.options) pool = pool.map(function (q) { return Object.assign({}, q, { o: q.o.slice(0, o.options) }); });
        return B.pick({ pool: pool, n: n, seed: o.seed || Math.random().toString(36).slice(2), now: Date.now(), history: [seen()], mix: MIX }).qs
          .map(function (q) { return { id: q.id, p: q.p, o: q.o, a: q.a }; });
      });
    },
    mark: function (qs, at) {
      var ids = qs.map(function (q) { return q.id; }).filter(Boolean); if (!ids.length) return;
      try { localStorage.setItem(KEY, JSON.stringify(B.trim(B.mark(seen(), ids, at || Date.now()), 3000))); } catch (e) {}
    },
  };
})();
