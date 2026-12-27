/* IF Live × the IF question bank: used by the teacher's screen, IF Arena and "Practise English" when the questions are General English.
   Book vocabulary, grammar sets, Young Learners books, chess and the teacher's own questions do not pass through here.
   What this device has already shown (per class) is kept on this device: {question id: [last shown, times]}. */
(function () {
  'use strict';
  var B = window.IFBank, L = window.LIVE; if (!B || !L) return;
  var FOCUS = { vocab: { v: 1 }, grammar: { g: 1 }, speaking: { c: 1 }, exam: { g: 30, v: 30, r: 40 } }, FILE = {};
  var SIZE = 48000;   // one message to the phones holds the questions of a timed game: stay well under Ably's 64 KB
  var Q = L.bank = { BLOCK: 6 };
  L.GENLEVELS = B.LEVELS.concat(B.KIDS, B.EXAM);

  Q.ONLY = ['A0'].concat(B.KIDS, B.EXAM);                                   // levels the AI writer does not know
  Q.known = function (c) { return !c.topic || L.TOPICS.indexOf(c.topic) >= 0; };
  /** Does this choice use the bank? A topic typed by hand goes to the AI, as before, and so does "written by AI". */
  Q.wants = function (c) { return c.source === 'gen' && L.GENLEVELS.indexOf(c.level) >= 0 && (Q.ONLY.indexOf(c.level) >= 0 || (c.by !== 'ai' && Q.known(c))); };
  Q.ready = function (c) { return !!FILE[c.level]; };
  Q.load = function (c) { var l = c.level; return FILE[l] ? Promise.resolve(true) : B.load([l]).then(function (items) { FILE[l] = items; return true; }, function () { return false; }); };   // l is kept: the teacher may choose another level while this one is loading

  function key(who) { return 'live.seen.' + (who || 'all'); }
  Q.seen = function (who) { return L.ls.get(key(who)) || {}; };
  /** Remembers questions that were really shown. `at` is the time of the match, so doing it again for the same match changes nothing. */
  Q.mark = function (who, qs, at) { var ids = qs.map(function (q) { return q.id; }).filter(Boolean); if (ids.length) L.ls.set(key(who), B.trim(B.mark(Q.seen(who), ids, at), 3000)); };

  function skills(c) { return FOCUS[c.focus] || B.MIX; }
  /** Listening questions need one recording for everybody at the same time, so only a Classic game on the teacher's screen has them. */
  Q.hears = function (c) { return c.mode === 'classic' && !!skills(c).l && c.listen !== false && c.cls !== 'arena'; };
  Q.recordings = function (c) { return (FILE[c.level] || []).filter(B.plays).length; };
  function pool(c) { return B.filter(FILE[c.level] || [], { skills: Object.keys(skills(c)), audio: Q.hears(c) }); }
  /** How many different questions this choice has. */
  Q.count = function (c) { var p = pool(c), t = c.topic ? p.filter(function (q) { return q.t === c.topic; }).length : p.length; return { all: p.length, topic: t }; };
  /** n shared questions for one game: unseen by this class first; a chosen topic first, then the rest of the level if the topic is short. */
  Q.pick = function (c, n, who, seed, now) { return cards(c, pick(c, n, who, seed, now)); };
  /* Starters, Movers and Flyers: a word question whose answers can all be drawn is played with pictures (LIVE.pics looks for the sign) */
  function cards(c, qs) { return B.KIDS.indexOf(c.level) < 0 || c.cls === 'arena' || !L.drawn ? qs : qs.map(function (q) { return /-v-/.test(q.id) && L.drawn(q.o) ? Object.assign({}, q, { p: '📖 ' + q.p }) : q; }); }
  function pick(c, n, who, seed, now) {
    var p = pool(c), h = [Q.seen(who)], mix = skills(c), o = { n: n, seed: seed, now: now, history: h, mix: mix };
    if (!c.topic || !Q.known(c)) return B.pick(Object.assign({ pool: p }, o)).qs;
    var a = B.pick(Object.assign({ pool: p.filter(function (q) { return q.t === c.topic; }) }, o)), by = {}, no = {};
    p.forEach(function (q) { by[q.id] = q; }); a.ids.forEach(function (id) { var q = by[id]; if (q.c) no['c' + q.c] = 1; if (q.g) no['g' + q.g] = 1; });
    if (a.qs.length >= n) return a.qs;
    return a.qs.concat(B.pick(Object.assign({ pool: p.filter(function (q) { return q.t !== c.topic && !no['c' + q.c] && !no['g' + q.g]; }) }, o, { n: n - a.qs.length })).qs);
  }
  /** Questions for a timed game, no more than fit into one message. */
  Q.timed = function (c, who, seed, now) { var sum = 0; return Q.pick(c, 200, who, seed, now).filter(function (q) { sum += size(q); return sum < SIZE; }); };
  function size(q) { return new Blob([JSON.stringify({ p: q.p, o: q.o, h: 10 })]).size + 1; }
})();
