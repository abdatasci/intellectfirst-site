/* Extra time from the teacher: the director/teacher grants a student more minutes (Admin or Claude → /api/ifadmin/testtime);
   every open test centre page checks /api/tests/extra every 20 s and adds the minutes to the test the student started
   today, reopening it if the time had already run out. Grants are by first name and last for the day they were given. */
(function () {
  'use strict';
  if (window.__ifExtra) return; window.__ifExtra = true;
  var first = function (s) { return String(s || '').trim().split(/\s+/)[0].toLowerCase(); };
  var day = function (ms) { return new Date(ms + 5 * 3600e3).toISOString().slice(0, 10); };
  async function poll() {
    try {
      var TC = window.__ifTC;   // the test page's own state (its script keeps state inside a function)
      var state = TC ? TC.state() : (typeof window.state !== 'undefined' ? window.state : null), TESTS = TC ? TC.TESTS : window.TESTS;
      var tmUsed = TC && TC.tmUsed, tmLimit = TC && TC.tmLimit;
      var save = TC ? TC.save : null, renderAll = TC ? TC.render : null, uiAlert = TC ? TC.alert : null;
      if (!state || !state.tests || !TESTS) return;
      var me = first(state.name); if (!me) return;
      var r = await fetch('/api/tests/extra', { cache: 'no-store' }); if (!r.ok) return;
      var j = await r.json(), mine = (j.grants || []).filter(function (g) { return g.n === me; });
      if (!mine.length) return;
      var today = day(Date.now()), ch = false, added = 0, reset = false;
      TESTS.forEach(function (t) {
        var st = state.tests[t.id]; if (!st || !st.t0) return;
        // a grant for one named test (g.test on page g.page) also reopens a test from an earlier day; the others are for today's tests only
        var gs = mine.filter(function (g) { return g.test ? g.test === t.id && location.pathname.split('/').indexOf(g.page) >= 0 : day(st.t0) === today; });
        if (!gs.length) return;
        var resets = gs.filter(function (g) { return g.reset === 'l' && !(st.xg && st.xg[g.id]); });
        if (st.marked && !st.tout && !resets.length) return;              // finished by the student: leave it
        st.xg = st.xg || {};
        gs.forEach(function (g) {
          if (st.xg[g.id]) return; st.xg[g.id] = 1; st.tadd = (st.tadd || 0) + (+g.min || 0); added += +g.min || 0; ch = true;
          if (g.reset === 'l') {   // the teacher reset only the listening (2 Dec 2026): answers and plays cleared, the test opens again
            st.a = st.a || {}; Object.keys(st.a).forEach(function (k) { if (k === 'l' || /^l\d/.test(k)) st.a[k] = {}; }); if (!st.a.l) st.a.l = {};
            st.plays = 0; if (st.pp) delete st.pp.l; st.tout = false; st.marked = false; st.handed = false; st.seen = false; delete st.tend; st.tpz = 0;
            try { if (tmUsed && tmLimit) { var over = tmUsed(st) - (tmLimit(t) - (+g.min || 6) * 60000); if (over > 0) st.tpd = (st.tpd || 0) + over; } } catch (e) {}
            try { state.cur = t.id; state.sec = 'l'; } catch (e) {}
            reset = true; return;
          }
          if (st.tout) { st.tout = false; st.marked = false; st.handed = false; delete st.tend; }
        });
      });
      if (ch) {
        try { if (typeof save === 'function') save(); } catch (e) {}
        try { if (TC && TC.sync) TC.sync(); } catch (e) {}   // the class record must match at once, or the page restores the old answers
        try { if (typeof renderAll === 'function') renderAll(); } catch (e) {}
        try { if (typeof uiAlert === 'function') uiAlert(reset ? '🎧 Your teacher has reopened the listening. Do it again, then press “Hand in to teacher”.' : '⏱ Your teacher gave you ' + added + ' more minutes. Carry on!'); } catch (e) {}
      }
    } catch (e) {}
  }
  setTimeout(poll, 3000); setInterval(poll, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); });
})();
