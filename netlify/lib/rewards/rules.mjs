// What may earn points, and the money settings. Pure: no storage, no clock.
// Points are whole numbers with fixed values: no random rewards, no purchases, no cash-out, no transfers.
// Set by the director for the test versions on 28 December 2026: a lesson finished for the first time with mastery, a spaced review, a learning game
// finished with mastery (not for winning or speed). Nothing for signing in, for being present, or for doing a rewarded thing again.
// The pass mark, the review days and the seconds are Claude's proposal, not decided.
export const RULES = {
  version: 'staging-3',
  pay: { check: 10, review: 5, game: 5 },                                   // a kind that is not here pays nothing, whatever sources.mjs says
  bonus: { 7: 20, 30: 50 },                                                 // days in a row → points, each once per student, outside the daily limit
  dayMax: 20, monthMax: 620,                                                // per student, by the day the learning happened; the month only says 31 full days
  backDays: 45,                                                             // older records never pay
  review: { afterDays: [1, 3, 7, 14, 30] },                                 // days since the step before; after the last one the lesson pays nothing more
  practice: { pass: 80, minSeconds: 8, minutes: 30, startsPerDay: 10 }
};

/* ---- money: off unless every value is set and `enabled` is exactly true ----
   { enabled: true, version, tiers: [{ points, basisPoints }, …], maxTenge, couponDays, academyMonthMax, roundStep, roundMode, applyMinutes }
   roundStep, roundMode: the discount is a multiple of roundStep tenge, 'down' or 'nearest' (a half goes up). applyMinutes: how long one try to put a
   coupon on an invoice may take before it is given up.
   One request uses one tier. The request becomes one coupon, for one renewal invoice. Nothing adds up with anything else.
   Or, instead of tiers and rounding, a fixed value for each point, for a small group that has opted in:
   { enabled: true, mode: 'coins', version, perCoin, minPoints, maxTenge, couponDays, academyMonthMax, maxStudents, applyMinutes }
   There nothing can be approved for a month until the director has written down a verified profit and a reserve for that month (pilot.mjs). */
export const TERMS_OFF = Object.freeze({ enabled: false, version: 'none', tiers: [], maxTenge: 0, couponDays: 0, academyMonthMax: 0, roundStep: 1, roundMode: 'down', applyMinutes: 0, print: 'off' });
const whole = (v, max) => Number.isInteger(v) && v > 0 && v <= max;
/** Anything missing, odd or not explicitly enabled means OFF. */
export function readTerms(text) {
  let t; try { t = typeof text === 'string' ? JSON.parse(text) : text; } catch { return TERMS_OFF; }
  if (!t || t.enabled !== true || typeof t.version !== 'string' || !/^[\w.-]{1,40}$/.test(t.version)) return TERMS_OFF;
  if (!whole(t.maxTenge, 1e6) || !whole(t.couponDays, 60) || !whole(t.academyMonthMax, 1e8)) return TERMS_OFF;
  if (t.mode === 'coins') {
    if (!whole(t.perCoin, 100) || !whole(t.minPoints, 1e5) || !whole(t.maxStudents, 1000) || !whole(t.applyMinutes, 1440) || t.minPoints * t.perCoin > t.maxTenge || t.tiers !== undefined) return TERMS_OFF;
    const T = { enabled: true, mode: 'coins', version: t.version, tiers: [], perCoin: t.perCoin, minPoints: t.minPoints, maxTenge: t.maxTenge, couponDays: t.couponDays, academyMonthMax: t.academyMonthMax, maxStudents: t.maxStudents, applyMinutes: t.applyMinutes };
    return Object.freeze({ ...T, print: JSON.stringify(T) });
  }
  if (t.mode !== undefined) return TERMS_OFF;
  if (!whole(t.roundStep, 1e4) || !['down', 'nearest'].includes(t.roundMode) || !whole(t.applyMinutes, 1440)) return TERMS_OFF;
  if (!Array.isArray(t.tiers) || !t.tiers.length || t.tiers.length > 5 || t.tiers.some(x => !x || !whole(x.points, 1e5) || !whole(x.basisPoints, 5000))) return TERMS_OFF;
  const tiers = t.tiers.map(x => ({ points: x.points, basisPoints: x.basisPoints })).sort((a, b) => a.points - b.points);
  if (tiers.some((x, i) => i && (x.points === tiers[i - 1].points || x.basisPoints <= tiers[i - 1].basisPoints))) return TERMS_OFF;
  const T = { enabled: true, version: t.version, tiers, maxTenge: t.maxTenge, couponDays: t.couponDays, academyMonthMax: t.academyMonthMax, roundStep: t.roundStep, roundMode: t.roundMode, applyMinutes: t.applyMinutes };
  return Object.freeze({ ...T, print: JSON.stringify(T) });   // print: a request made under other terms can never be approved
}
/** What a share of one fee is worth: whole tenge, rounded as the terms say, never above the fixed limit or the fee. Without rounding settings: down to 1 tenge. */
export function discount(fee, basisPoints, maxTenge, { roundStep: step = 1, roundMode: mode = 'down' } = {}) {
  if (!Number.isInteger(fee) || fee <= 0) return 0; const raw = fee * basisPoints, one = 10000 * step;
  return Math.min(mode === 'nearest' ? Math.floor((2 * raw + one) / (2 * one)) : Math.floor(raw / one), Math.floor(Math.min(maxTenge, fee) / step)) * step;
}
/** The value of a request or coupon on one invoice. With a fixed value per point it is all or nothing: points are never used for less than they are worth. */
export const worth = (fee, c) => c.perCoin ? (Number.isInteger(fee) && c.points * c.perCoin <= Math.min(fee, c.maxTenge) ? c.points * c.perCoin : 0) : discount(fee, c.basisPoints, c.maxTenge, c);
/** What the student asked for, checked against the terms: { points, basisPoints } or { points, perCoin }, or null. */
export const choice = (T, points) => T.mode === 'coins' ? (whole(points, 1e5) && points >= T.minPoints && points * T.perCoin <= T.maxTenge ? { points, perCoin: T.perCoin } : null) : T.tiers.find(t => t.points === points) || null;
/** What the page offers on an invoice: every tier, or the smallest and the largest number of points that is possible. */
export const offers = (T, fee, balance) => (T.mode === 'coins' ? [...new Set([T.minPoints, Math.max(T.minPoints, Math.min(balance, Math.floor(T.maxTenge / T.perCoin)))])].map(p => choice(T, p)) : T.tiers).map(t => ({ points: t.points, tenge: worth(fee, { ...T, ...t }) })).filter(o => o.tenge > 0);

/* ---- verified learning events ----
   Read from the school's own records, in the shapes those records already have. A browser never sends an event, a score or an amount.
   Each event has one permanent id, so the same lesson, homework or test can only ever be paid once.
     attendance { group: { studentId: { 'YYYY-MM-DD': 'P' | 'L' | 'UA' | 'EA' | 'FZ' } } }
     homework   [{ id, classId, due, kind, checks: { studentId: { s, auto } } }]   an automatic "done" after an upload waits for the teacher
     tests      [{ code, rid, sid, at, pct, set }]                              set = made by the school's staff; only the first attempt counts
     ielts      [{ id, sid, skill, taskId, at, band, checkedBy }]               writing marked on the server AND confirmed by a teacher
   Which app and game sources may pay at all, and why the others may not: sources.mjs. */
export function schoolEvents(sid, rec, today, tests = [], R = RULES) {
  const out = [], from = new Date(Date.parse(today) - R.backDays * 864e5).toISOString().slice(0, 10);
  const add = (id, kind, day, points, at) => { if (/^\d{4}-\d{2}-\d{2}$/.test(day || '') && day <= today && day >= from && points > 0) out.push({ id, kind, day, points, ...(at ? { at } : {}) }); };
  for (const [g, by] of Object.entries(rec.attendance || {})) for (const [d, m] of Object.entries((by || {})[sid] || {})) if (m === 'P' || m === 'L') add(`lesson:${g}:${d}`, 'lesson', d, R.pay.lesson);
  for (const h of rec.homework || []) {
    const c = h.kind !== 'test' && h.checks && h.checks[sid]; if (!c || c.auto) continue;
    if (c.s === 'done') add(`homework:${h.id}`, 'homework', h.due, R.pay.homework); else if (c.s === 'part') add(`homework:${h.id}`, 'homework', h.due, R.pay.homeworkPart);
  }
  for (const t of tests) add(`test:${t.code}`, 'test', t.day, R.pay.test, t.at);   // already checked by testcentre.mjs; nothing in a school record can add one
  const task = {}; for (const a of rec.ielts || []) if (a.sid === sid && a.skill === 'writing' && a.checkedBy && a.band != null && (!task[a.taskId] || a.at < task[a.taskId].at)) task[a.taskId] = a;   // one payment per task, however often it is written
  for (const a of Object.values(task)) { const t = Date.parse(a.at); if (Number.isFinite(t)) add(`ielts:writing:${a.taskId}`, 'ielts', new Date(t + 5 * 3600e3).toISOString().slice(0, 10), R.pay.ielts, new Date(t).toISOString()); }   // the day in Kostanay
  return out.sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : a.id < b.id ? -1 : 1);
}
