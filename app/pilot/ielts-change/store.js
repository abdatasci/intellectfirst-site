/* Pilot: sample data only. Everything is kept under the prefix "ifx.pilot.change." on this device.
   The real progress key ("ifx.v1") is never read or written, and nothing is sent to the server.
   complete() is the rule of finish() and addXP() in app/ifx.js, so scores, XP and streaks come out the same. */
(function () {
  'use strict';
  const P = 'ifx.pilot.change.';
  const day = d => new Date((d || new Date()).getTime() + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay time, as in the app
  const blank = () => ({ goal: '', level: '', xp: 0, streak: 0, last: '', today: { d: '', xp: 0 }, done: {}, words: {}, v: 1 });
  const FIXTURES = {
    fresh: () => blank(),
    returning: () => Object.assign(blank(), { xp: 240, streak: 6, last: day(new Date(Date.now() - 864e5)), today: { d: day(new Date(Date.now() - 864e5)), xp: 30 },
      done: { 'ielts/u1/v': { score: 67, at: Date.now() - 3 * 864e5 }, 'ielts/u1/g': { score: 83, at: Date.now() - 2 * 864e5 } }, words: { increase: 1, decline: 1 } })
  };
  const read = k => { try { return JSON.parse(localStorage.getItem(P + k)); } catch (e) { return null; } };
  const write = (k, v) => { try { v == null ? localStorage.removeItem(P + k) : localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
  function addXP(S, n, now) {
    const d = day(now); if (S.today.d !== d) S.today = { d: d, xp: 0 };
    if (S.last !== d) { S.streak = S.last === day(new Date(now.getTime() - 864e5)) ? S.streak + 1 : 1; S.last = d; }
    S.xp += n; S.today.xp += n;
  }
  function complete(S, key, words, right, total, now) {
    now = now || new Date();
    const score = total ? Math.round(right / total * 100) : 100, first = !S.done[key], xp = (first ? 10 : 4) + Math.round(score / 20);
    S.done[key] = { score: Math.max(score, (S.done[key] || {}).score || 0), at: now.getTime() };
    words.forEach(w => { S.words[w.w] = 1; });
    addXP(S, xp, now); S.at = now.getTime();
    return { score: score, xp: xp, first: first };
  }
  window.PilotStore = {
    state: () => read('state') || blank(), saveState: S => write('state', S),
    resume: () => read('resume'), saveResume: r => write('resume', r),
    fixture: n => { write('resume', null); write('state', FIXTURES[n]()); }, complete: complete
  };
})();
