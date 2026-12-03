// Free access earned by activity (director, 3 Dec 2026).
// From ACT_FROM (January 2027, decided by December's activity) an IF Academy student keeps free full access to the apps and
// the IELTS platform for the next month only if they were at least ACT_NEED % active this month. Below that the account works
// like a free account (units 1–2 of every course) until the student is active again, or they buy the student plan
// (MEMBERSHIP.studentPlan, 5 000 ₸ a month).
//   activity = the average of
//     attendance: lessons attended (P, or late) out of lessons held (P + L + UA); excused absences (EA, on-time
//                 cancellations) and frozen lessons (FZ) do not count against the student;
//     homework:   the teacher's homework checks for the student's classes in that month: done 1, part ½, not 0
//                 (homework the teacher has not checked is not counted).
//   With only one of the two, that one decides. With neither (a new student, nothing recorded) the student keeps access.
// The result for a month is stamped on the profile the first time the student is seen in the next month:
//   profile.act = { for: 'YYYY-MM' (the month it decides), from: 'YYYY-MM' (the month measured), score, att, hw, ok }
import { getStore } from '@netlify/blobs';

export const ACT_FROM = '2027-01';
export const ACT_NEED = 90;
const S = () => getStore({ name: 'school', consistency: 'strong' });
const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const local = () => new Date(Date.now() + 5 * 3600e3);   // Kostanay
export const thisMonth = () => local().toISOString().slice(0, 7);
export const prevMonth = m => { const [y, mo] = m.split('-').map(Number); const d = new Date(Date.UTC(y, mo - 2, 1)); return d.toISOString().slice(0, 7); };
const inClass = (c, s) => !!c && !!s && (Array.isArray(c.studentIds) && c.studentIds.length ? c.studentIds.includes(s.id) : (s.classes || []).includes(c.label));

/** One student's activity in a month: { att:{done,of,pct}, hw:{done,of,pct}, score } (score null when nothing was recorded). */
export async function activityOf(s, month, cache = {}) {
  const att = cache.att || ((await A().get('c/attendance', { type: 'json' })) || {});
  const hw = cache.hw || ((await S().get('homework', { type: 'json' })) || []);
  const classes = cache.classes || ((await S().get('classes', { type: 'json' })) || []);
  let held = 0, came = 0;
  for (const g of Object.values(att)) {
    const row = g && g[s.id]; if (!row || typeof row !== 'object') continue;
    for (const [d, m] of Object.entries(row)) {
      if (!d.startsWith(month) || !m) continue;
      if (m === 'P' || m === 'L') { held++; came++; } else if (m === 'UA' || m === 'A') held++;
    }
  }
  const mine = new Set(classes.filter(c => inClass(c, s)).map(c => c.id));
  let set = 0, done = 0;
  for (const h of hw) {
    if (h.kind === 'test' || !mine.has(h.classId) || !String(h.due || '').startsWith(month)) continue;
    const c = h.checks && h.checks[s.id]; if (!c || !['done', 'part', 'not'].includes(c.s)) continue;
    set++; done += c.s === 'done' ? 1 : c.s === 'part' ? 0.5 : 0;
  }
  const pct = (a, b) => b ? Math.round(a / b * 100) : null;
  const a = { done: came, of: held, pct: pct(came, held) }, w = { done, of: set, pct: pct(done, set) };
  const parts = [a.pct, w.pct].filter(x => x != null);
  return { month, att: a, hw: w, score: parts.length ? Math.round(parts.reduce((x, y) => x + y, 0) / parts.length) : null };
}

/** Stamp profile.act for the current month (from last month's activity). Returns true when the profile changed. */
export async function stampActivity(p, student) {
  const now = thisMonth();
  if (!p || p.role !== 'student' || now < ACT_FROM || (p.act && p.act.for === now)) return false;
  if (!student) { p.act = { for: now, from: prevMonth(now), score: null, ok: true }; return true; }
  const r = await activityOf(student, prevMonth(now));
  p.act = { for: now, from: r.month, score: r.score, att: r.att.pct, hw: r.hw.pct, ok: r.score == null || r.score >= ACT_NEED };
  return true;
}

/** Did last month's activity take away this month's free access? (sync: reads the stamp only) */
export function lostFree(p) {
  const now = thisMonth();
  return now >= ACT_FROM && !!(p && p.act && p.act.for === now && p.act.ok === false);
}
