// Saving one learner's document (IF App progress, study activity) when two devices save at the same moment.
// Reading, changing and writing back blindly loses whatever the other device wrote in between. Here the change is a function: it is worked
// out on the newest document and written only if nobody wrote since; otherwise it is worked out again on the newer one.
// The function may run several times, and once more when the storage gave no answer (the first write may have arrived), so it must give the
// same result when its change is already in the document. Nothing is ever written without checking the version.
// Tests: tests/qa/app-scores/together.mjs
import { getStore } from '@netlify/blobs';
const U = () => getStore({ name: 'ielts', consistency: 'strong' });
const nap = i => new Promise(r => setTimeout(r, 10 + Math.random() * 30 * (i + 1)));

/** fn(doc or null) returns the new document, or null when there is nothing to write. Throws an error with code 'busy' if it could not be saved. */
export async function changeDoc(key, fn, { tries = 14, ms = 8000 } = {}) {
  let why = null; const t0 = Date.now();
  for (let i = 0; i < tries && Date.now() - t0 < ms; i++) {   // the app waits for the answer, so not for ever
    if (i) await nap(Math.min(i, 8));
    try {
      const cur = await U().getWithMetadata(key, { type: 'json' });
      if (cur && !cur.etag) throw new Error('no version');
      const next = fn(cur ? cur.data : null); if (!next) return null;
      const r = await U().setJSON(key, next, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
      if (r && r.modified === true) return next;
    } catch (e) { why = e; }
  }
  throw Object.assign(new Error('The save did not go through.'), { code: 'busy', cause: why });
}

const LESSON = k => /^[\w-]+\/[\w-]+\/[\w.-]+$/.test(k) && k.length <= 80;   // course/unit/lesson; a dot is allowed in the lesson: the video courses have 1.1v
const whole = (v, max) => Math.max(0, Math.min(max, Math.round(+v || 0)));
/** The account's progress with one device's progress added. In any order, and however often a device sends the same, the result is the same:
    a lesson: the later result (at the very same time, the higher score); points: the highest number; finished Unit 1s: all of them;
    streak: the one of the later day (on the same day, the longer one). Goal and level are choices, so the last save counts.
    Nothing that is in the account is taken out. now: the time of the save, for a result without a time. */
export function addProgress(old, p, now = Date.now()) {
  old = old || {}; p = p && typeof p === 'object' ? p : {};
  const done = { ...(old.done || {}) }, u1 = { ...(old.u1 || {}) };
  for (const [k, v] of Object.entries(p.done || {})) {
    if (!LESSON(k) || !v) continue; const was = done[k], at = +v.at || 0, score = whole(v.score, 100);
    if (!was || at > (+was.at || 0) || (at && at === +was.at && score > (+was.score || 0))) done[k] = { score, at: at || now };
  }
  for (const [k, v] of Object.entries(p.u1 || {})) if (/^[\w-]{1,40}$/.test(k) && v) u1[k] = 1;   // courses whose Unit 1 this student has finished
  const limit = new Date(now + 36 * 3600e3).toISOString().slice(0, 10), run = x => { const last = String(x.last || '').slice(0, 10); return last > limit ? { streak: 0, last: '' } : { streak: whole(x.streak, 5000), last }; };   // a device whose clock is wrong
  const mine = run(p), had = run(old);
  const s = mine.last > had.last || (mine.last === had.last && mine.streak > had.streak) ? mine : had;
  return { done, u1, xp: Math.max(+old.xp || 0, whole(p.xp, 1e7)), streak: s.streak, last: s.last, goal: String(p.goal || old.goal || '').slice(0, 20), level: String(p.level || old.level || '').slice(0, 4), at: now };
}
export const saveProgress = (uid, p) => { const now = Date.now(); return changeDoc(`u/${uid}/ifx`, old => addProgress(old, p, now)); };
