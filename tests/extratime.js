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
      if (typeof state === 'undefined' || !state || !state.tests || typeof TESTS === 'undefined') return;
      var me = first(state.name); if (!me) return;
      var r = await fetch('/api/tests/extra', { cache: 'no-store' }); if (!r.ok) return;
      var j = await r.json(), mine = (j.grants || []).filter(function (g) { return g.n === me; });
      if (!mine.length) return;
      var today = day(Date.now()), ch = false, added = 0;
      TESTS.forEach(function (t) {
        var st = state.tests[t.id]; if (!st || !st.t0 || day(st.t0) !== today) return;
        if (st.marked && !st.tout) return;              // finished by the student: leave it
        st.xg = st.xg || {};
        mine.forEach(function (g) {
          if (st.xg[g.id]) return; st.xg[g.id] = 1; st.tadd = (st.tadd || 0) + (+g.min || 0); added += +g.min || 0; ch = true;
          if (st.tout) { st.tout = false; st.marked = false; st.handed = false; delete st.tend; }
        });
      });
      if (ch) {
        try { if (typeof save === 'function') save(); } catch (e) {}
        try { if (typeof renderAll === 'function') renderAll(); } catch (e) {}
        try { if (typeof uiAlert === 'function') uiAlert('⏱ Your teacher gave you ' + added + ' more minutes. Carry on!'); } catch (e) {}
      }
    } catch (e) {}
  }
  setTimeout(poll, 3000); setInterval(poll, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) poll(); });
})();
