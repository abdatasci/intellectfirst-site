// What may earn points, and the money settings. Pure: no storage, no clock.
// Points are whole numbers with fixed values: no random rewards, no purchases, no cash-out, no transfers.
export const RULES = {
  version: 'test-1',
  pay: { lesson: 10, homework: 10, homeworkPart: 5, test: 10, practice: 3 },   // placeholders for the test version, not approved amounts
  dayMax: 30, monthMax: 300,                                                 // per student, by the day the learning happened
  backDays: 45,                                                             // older records never pay
  practice: { pass: 80, minSeconds: 8, minutes: 30, startsPerDay: 10 }
};

/* ---- money: off unless every value is set and `enabled` is exactly true ---- */
export const TERMS_OFF = Object.freeze({ enabled: false, version: 'none', tengePerPoint: 0, minPoints: 0, studentMonthMax: 0, feeBasisPoints: 0, academyMonthMax: 0, print: 'off' });
const whole = (v, max) => Number.isInteger(v) && v > 0 && v <= max;
/** Settings come from REWARDS_TEST_TERMS (JSON). Anything missing, odd or not explicitly enabled means OFF. */
export function readTerms(text) {
  let t; try { t = JSON.parse(text || 'null'); } catch { return TERMS_OFF; }
  if (!t || t.enabled !== true || typeof t.version !== 'string' || !/^[\w.-]{1,40}$/.test(t.version)) return TERMS_OFF;
  if (!whole(t.tengePerPoint, 1000) || !whole(t.minPoints, 1e6) || !whole(t.studentMonthMax, 1e6) || !whole(t.feeBasisPoints, 10000) || !whole(t.academyMonthMax, 1e8)) return TERMS_OFF;
  const T = { enabled: true, version: t.version, tengePerPoint: t.tengePerPoint, minPoints: t.minPoints, studentMonthMax: t.studentMonthMax, feeBasisPoints: t.feeBasisPoints, academyMonthMax: t.academyMonthMax };
  return Object.freeze({ ...T, print: Object.values(T).join('/') });   // print: a request made under other terms can never be approved
}
/** The most one student may take off one month's fee: the lower of the fixed limit and the share of the fee. */
export const studentLimit = (T, fee) => T.enabled && fee > 0 ? Math.min(T.studentMonthMax, Math.floor(fee * T.feeBasisPoints / 10000)) : 0;

/* ---- verified learning events ----
   Read from the school's own records, in the shapes those records already have. A browser never sends an event, a score or an amount.
   Each event has one permanent id, so the same lesson, homework or test can only ever be paid once.
     attendance { group: { studentId: { 'YYYY-MM-DD': 'P' | 'L' | 'UA' | 'EA' | 'FZ' } } }
     homework   [{ id, classId, due, kind, checks: { studentId: { s, auto } } }]   an automatic "done" after an upload waits for the teacher
     tests      [{ code, rid, sid, at, pct, set }]                              set = the teacher gave it; only the first attempt counts */
export function schoolEvents(sid, rec, today, R = RULES) {
  const out = [], from = new Date(Date.parse(today) - R.backDays * 864e5).toISOString().slice(0, 10);
  const add = (id, kind, day, points) => { if (/^\d{4}-\d{2}-\d{2}$/.test(day || '') && day <= today && day >= from) out.push({ id, kind, day, points }); };
  for (const [g, by] of Object.entries(rec.attendance || {})) for (const [d, m] of Object.entries((by || {})[sid] || {})) if (m === 'P' || m === 'L') add(`lesson:${g}:${d}`, 'lesson', d, R.pay.lesson);
  for (const h of rec.homework || []) {
    const c = h.kind !== 'test' && h.checks && h.checks[sid]; if (!c || c.auto) continue;
    if (c.s === 'done') add(`homework:${h.id}`, 'homework', h.due, R.pay.homework); else if (c.s === 'part') add(`homework:${h.id}`, 'homework', h.due, R.pay.homeworkPart);
  }
  const first = {}; for (const t of rec.tests || []) if (t.sid === sid && t.set && (!first[t.code] || t.at < first[t.code].at)) first[t.code] = t;
  for (const t of Object.values(first)) if (t.pct >= 50) add(`test:${t.code}`, 'test', String(t.at).slice(0, 10), R.pay.test);
  return out.sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : a.id < b.id ? -1 : 1);
}
