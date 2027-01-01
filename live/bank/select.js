/* IF question bank: loading and choosing questions. No page code, no network except load(); the same file runs in the browser and in Node:
   import '…/live/bank/select.js' and use globalThis.IFBank.

   Stored item  {id, l, s, u, t, d, p, o:[right, wrong…], x, c, g?, m?, r?}
     l level · s skill (g grammar, v vocabulary, r reading, l listening, c everyday English / mission clue) · u syllabus point · t topic
     d difficulty 1-3 · c likeness group (items that are too alike share it) · g shared text · m mission tag · r recording: {f, n} = published file /listen/audio/<f>.mp3 of n seconds; {id} = private library; {who, say} = still to record
     w {wrong answer: why it is wrong} (mission clues)
   Question for a match = the shape IF Live already uses, {p, o, a, x, k}, with the tags above kept beside it. */
(function (make) { var B = make(); globalThis.IFBank = B; if (typeof module === 'object' && module.exports) module.exports = B; })(function () {
  'use strict';
  var DAY = 864e5, B = { COOLDOWN: 14 * DAY, LEVELS: ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'], KIDS: ['Starters', 'Movers', 'Flyers'], EXAM: ['IELTS'] };
  var MIX = B.MIX = { g: 35, v: 30, c: 20, r: 10, l: 5 };

  /** Small, well spread text hash (cyrb53), the same on every device. */
  function hash(s) {
    var a = 0xdeadbeef, b = 0x41c6ce57; s = String(s);
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return 4294967296 * (2097151 & b) + (a >>> 0);
  }
  B.hash = hash;
  function byHash(list, seed, key) { return list.map(function (x) { return [hash(seed + '|' + key(x)), key(x), x]; }).sort(function (p, q) { return p[0] - q[0] || (p[1] < q[1] ? -1 : 1); }).map(function (x) { return x[2]; }); }
  function idOf(q) { return q.id; }

  /** A stable id for a question of the older banks.json, so that history works for those too. */
  B.legacyId = function (bank, unit, prompt, answer) { return 'x-' + bank + '-' + unit + '-' + hash(prompt + '|' + answer).toString(36); };

  /** Stored item → question for a match. The option order depends only on the seed and the id. */
  B.toLive = function (it, seed) {
    var right = it.o[0], o = byHash(it.o, seed + '|' + it.id, String);
    var q = { id: it.id, p: it.txt ? it.txt + '\n' + it.p : B.plays(it) ? '🎧 ' + it.p : it.p, o: o, a: o.indexOf(right), x: it.x || '', k: it.s === 'g' ? 'g' : 'v', l: it.l, s: it.s, u: it.u, t: it.t, d: it.d };
    if (it.g) q.g = it.g; if (it.m) q.m = it.m; if (it.r) q.r = it.r;
    if (it.w) q.w = o.map(function (z) { return it.w[z] || ''; });   // a reason for each wrong answer, in the same order as o
    return q;
  };

  /** Can a page play this one? Only recordings that are already published on the site. */
  B.plays = function (q) { return !!(q.r && q.r.f); };

  /** Items a game may use. f: {levels, skills, topics, units, mission, audio}. Listening items are left out unless audio is true
      (then only those with a published recording come in) or a function that chooses them. No recording, no question; never a computer voice. */
  B.filter = function (items, f) {
    f = f || {}; var has = function (list, v) { return !list || !list.length || list.indexOf(v) >= 0; };
    return items.filter(function (q) {
      return has(f.levels, q.l) && has(f.skills, q.s) && has(f.topics, q.t) && has(f.units, q.u) && (!f.mission || q.m === f.mission) &&
        (q.s !== 'l' || (typeof f.audio === 'function' ? !!f.audio(q) : !!f.audio && B.plays(q)));
    });
  };

  /** Chooses the shared questions of one match.
      o: {pool, n, seed, now, history: [{id: [lastSeen, times]} per player], cooldown (ms), mix: {g: 35, …}}
      The same input gives the same result on every device. Order of preference: seen by nobody, then rested past the cooldown
      (longest rest first), then the rest (longest rest first). Never the same id, likeness group or shared text twice; if the pool is
      too small the list is shorter, it never repeats.
      → {qs, ids, seed, info: {asked, given, unseen, rested, recent}} */
  B.pick = function (o) {
    var n = Math.max(0, Math.floor(+o.n || 0)), seed = String(o.seed), now = +o.now || 0, cool = o.cooldown == null ? B.COOLDOWN : +o.cooldown, H = o.history || [], mix = o.mix || MIX;
    var ids = {}, items = o.pool.filter(function (q) { if (ids[q.id]) return false; ids[q.id] = 1; return true; });
    var info = { asked: n, given: 0, unseen: 0, rested: 0, recent: 0 };
    var rows = items.map(function (q) {
      var last = 0, by = 0; H.forEach(function (h) { var e = h && Object.prototype.hasOwnProperty.call(h, q.id) && h[q.id]; if (e) { by++; if (e[0] > last) last = e[0]; } });
      return { q: q, tier: !by ? 0 : now - last >= cool ? 1 : 2, last: by ? last : 0, h: hash(seed + '|' + q.id) };
    }).sort(function (a, b) { return a.tier - b.tier || a.last - b.last || a.h - b.h || (a.q.id < b.q.id ? -1 : 1); });
    var used = {}, out = [], count = {};
    function free(q) { return !used['i' + q.id] && !(q.c && used['c' + q.c]) && !(q.g && used['g' + q.g]); }
    function take(r) { var q = r.q; used['i' + q.id] = 1; if (q.c) used['c' + q.c] = 1; if (q.g) used['g' + q.g] = 1; count[q.s] = (count[q.s] || 0) + 1; out.push(r); info[['unseen', 'rested', 'recent'][r.tier]]++; }
    var skills = Object.keys(mix).filter(function (s) { return mix[s] > 0 && rows.some(function (r) { return r.q.s === s; }); }).sort(), sum = skills.reduce(function (s, k) { return s + mix[k]; }, 0);
    [0, 1, 2].forEach(function (tier) {          // a fresh question of another skill is better than a repeated one of the wanted skill
      var left = rows.filter(function (r) { return r.tier === tier; });
      skills.forEach(function (s) { var want = Math.round(n * mix[s] / sum); left.forEach(function (r) { if (r.q.s === s && (count[s] || 0) < want && out.length < n && free(r.q)) take(r); }); });
      left.forEach(function (r) { if (out.length < n && free(r.q)) take(r); });
    });
    info.given = out.length;
    // order: an even spread of difficulty in every four questions, so that a slow and a fast player meet the same balance
    var g = { 1: [], 2: [], 3: [] }; byHash(out.map(function (r) { return r.q; }), seed + '|order', idOf).forEach(function (q) { (g[q.d] || g[2]).push(q); });
    var total = out.length, seq = [], took = { 1: 0, 2: 0, 3: 0 }, size = { 1: g[1].length, 2: g[2].length, 3: g[3].length };
    while (seq.length < total) { var best = 0, gap = -Infinity; [1, 2, 3].forEach(function (d) { if (took[d] >= size[d]) return; var v = size[d] * (seq.length + 1) / total - took[d]; if (v > gap + 1e-9) { gap = v; best = d; } }); seq.push(g[best][took[best]++]); }
    return { qs: seq.map(function (q) { return B.toLive(q, seed); }), ids: seq.map(idOf), seed: seed, info: info };
  };

  /** The saved questions of a match again, for a reload: same ids, same option order, no new choice. */
  B.restore = function (pool, ids, seed) { var by = {}; pool.forEach(function (q) { by[q.id] = q; }); return ids.map(function (id) { return by[id] && B.toLive(by[id], String(seed)); }).filter(Boolean); };

  /** Classroom order for one player: everybody gets the same questions, block by block, but neighbours do not have the same one at the
      same moment. block = 1 keeps one common order (use that for a challenge). */
  B.order = function (len, seed, player, block) {
    var out = []; block = block || 4;
    for (var i = 0; i < len; i += block) { var part = []; for (var j = i; j < Math.min(len, i + block); j++) part.push(j); out = out.concat(block > 1 ? byHash(part, seed + '|' + player + '|' + i, String) : part); }
    return out;
  };

  /** Adds the questions that were really shown to one player's history. Doing it twice for the same match changes nothing. */
  B.mark = function (history, ids, now) {
    var h = Object.assign({}, history || {}), done = {};
    ids.forEach(function (id) { if (done[id]) return; done[id] = 1; var e = h[id]; if (e && e[0] >= now) return; h[id] = [now, (e ? e[1] : 0) + 1]; });
    return h;
  };
  /** Keeps a history small: the newest `max` entries. */
  B.trim = function (h, max) { var k = Object.keys(h).sort(function (a, b) { return h[b][0] - h[a][0] || (a < b ? -1 : 1); }).slice(0, max || 3000), r = {}; k.forEach(function (id) { r[id] = h[id]; }); return r; };

  /** Browser only: loads the levels asked for, once. */
  var got = {};
  B.VERSION = 2;
  B.load = function (levels) {
    return Promise.all(levels.map(function (l) { return got[l] || (got[l] = fetch('/live/bank/' + l.toLowerCase() + '.json?v=' + B.VERSION).then(function (r) { if (!r.ok) throw new Error('bank ' + l); return r.json(); }).then(B.unpack).catch(function (e) { delete got[l]; throw e; })); })).then(function (a) { return [].concat.apply([], a); });
  };
  /** File {l, texts: {g: text}, items} → items with their shared text in txt. */
  B.unpack = function (d) { return d.items.map(function (q) { q.l = d.l; if (q.g && q.s !== 'l' && d.texts[q.g]) q.txt = d.texts[q.g]; return q; }); };
  return B;
});
