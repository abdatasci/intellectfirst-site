// What may earn points, and the money settings. Pure: no storage, no clock.
// Points are whole numbers with fixed values: no random rewards, no purchases, no cash-out, no transfers.
export const RULES = {
  version: 'test-2',
  pay: { lesson: 10, homework: 10, homeworkPart: 5, test: 10, ielts: 10, practice: 3 },   // placeholders for the test version, not approved amounts
  dayMax: 30, monthMax: 300,                                                 // per student, by the day the learning happened
  backDays: 45,                                                             // older records never pay
  practice: { pass: 80, minSeconds: 8, minutes: 30, startsPerDay: 10 }
};

/* ---- money: off unless every value is set and `enabled` is exactly true ----
   { enabled: true, version, tiers: [{ points, basisPoints }, …], maxTenge, couponDays, academyMonthMax, roundStep, roundMode, applyMinutes }
   roundStep, roundMode: the discount is a multiple of roundStep tenge, 'down' or 'nearest' (a half goes up). applyMinutes: how long one try to put a
   coupon on an invoice may take before it is given up.
   One request uses one tier. The request becomes one coupon, for one renewal invoice. Nothing adds up with anything else. */
export const TERMS_OFF = Object.freeze({ enabled: false, version: 'none', tiers: [], maxTenge: 0, couponDays: 0, academyMonthMax: 0, roundStep: 1, roundMode: 'down', applyMinutes: 0, print: 'off' });
const whole = (v, max) => Number.isInteger(v) && v > 0 && v <= max;
/** Anything missing, odd or not explicitly enabled means OFF. */
export function readTerms(text) {
  let t; try { t = typeof text === 'string' ? JSON.parse(text) : text; } catch { return TERMS_OFF; }
  if (!t || t.enabled !== true || typeof t.version !== 'string' || !/^[\w.-]{1,40}$/.test(t.version)) return TERMS_OFF;
  if (!whole(t.maxTenge, 1e6) || !whole(t.couponDays, 60) || !whole(t.academyMonthMax, 1e8)) return TERMS_OFF;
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
  const add = (id, kind, day, points, at) => { if (/^\d{4}-\d{2}-\d{2}$/.test(day || '') && day <= today && day >= from) out.push({ id, kind, day, points, ...(at ? { at } : {}) }); };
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
