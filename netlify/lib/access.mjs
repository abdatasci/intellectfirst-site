// Who gets what on intellectfirst.com.
//   staff   teachers and the administrator
//   member  IF Academy students, Abdoulie's individual students, IF Alumni, and outside learners who have paid
//   free    outside learners (and anyone still waiting for approval): open games, placement test, small daily AI allowance
// profile.role: 'admin' | 'teacher' | 'student' | 'guest'; profile.track: 'if' | 'private' | 'alumni' | 'outside' | 'tutor'
// ('tutor' = a teacher from outside IF Academy on the Teacher plan: a guest account that pays, with Teach mode in IF English);
// profile.paidUntil: ISO date for paid outside learners. profile.alumniUntil: end of an IF Alumni year.
// profile.limited: 'paused' | 'left' — a student whose IF Admin record is on pause or left has limited access (set by /me).
// Free access for students (director, 3 Dec 2026, replacing the free period to May/February 2027): everything is free
// until the end of December 2026; from January 2027 a student keeps free full access for a month only when they were
// at least 90% active the month before (attendance + homework, lib/activity-score.mjs). Below that: a free account
// until they are active again, or the student plan (5 000 ₸ a month).
import { lostFree } from './activity-score.mjs';
export const STUDENT_FREE_UNTIL = { if: '2026-12-31', private: '2026-12-31' };
export const TRACKS = ['if', 'private', 'alumni', 'outside', 'tutor', 'parent', 'staff'];
export const TRACK_LABEL = { if: 'IF Academy student', private: 'Individual student', alumni: 'IF Alumni', outside: 'Outside learner', tutor: 'Teacher (Teacher plan)', staff: 'IF Academy staff', parent: 'Parent (Young Learners)' };
export function paidActive(p) { return !!(p?.paidUntil && Date.parse(p.paidUntil) > Date.now()); }
export function trialActive(p) { return !!(p?.trialUntil && Date.parse(p.trialUntil) > Date.now()); }
/** When full access ends for a free/online account (paid or trial), as an ISO date; null for students and staff. */
export function accessUntil(p) {
  if (!p || p.role !== 'guest') return null;
  const a = [p.paidUntil, p.trialUntil].filter(x => x && Date.parse(x) > Date.now()).sort();
  return a.length ? a.at(-1) : null;
}
export const TRIAL_DAYS = 7;
export function tier(p) {
  if (!p?.role || p.role === 'investor') return 'none';   // an investor account opens the investor summary only (investor-wall.mjs)
  if (p.role === 'teacher' || p.role === 'admin') return 'staff';
  if (p.role === 'student') {
    // IF Alumni: free full access for a year (alumniUntil).
    const now = Date.now();
    if (p.track === 'alumni' || p.alumni) return p.alumniUntil && Date.parse(p.alumniUntil) < now && !paidActive(p) ? 'free' : 'member';
    // Director, 03.12.2026: students who pause or quit IF Academy get limited (free-account) access straight away;
    // IF Alumni (finished) keep theirs. In IELTS that leaves listening and reading open; writing/speaking marking is paid.
    if (p.limited && !paidActive(p)) return 'free';
    // free access given for a set time (e.g. 3 months for a private student, director 4 Dec 2026): after freeUntil, a free account unless paid
    if (p.freeUntil && Date.parse(p.freeUntil) < now && !paidActive(p)) return 'free';
    // full access kept until a set date while the student stays at IF Academy (fullUntil, director 21 Dec 2026): the 90% rule is skipped
    if (p.fullUntil && Date.parse(p.fullUntil) > now) return 'member';
    if (lostFree(p) && !paidActive(p)) return 'free';   // less than 90% active last month (from January 2027)
    return 'member';
  }
  if (p.role === 'guest' && (paidActive(p) || trialActive(p))) return 'member';
  // IF Academy students and the director's individual students: everything is free, straight away.
  // (Their request stays in Admin → Accounts; declining it ends the access.)
  if (p.role === 'guest' && (p.track === 'if' || p.track === 'private') && !p.declined && !(p.freeUntil && Date.parse(p.freeUntil) < Date.now())) return 'member';
  return 'free';
}
export const isMember = p => { const t = tier(p); return t === 'staff' || t === 'member'; };
/** Daily AI allowance for free accounts (members keep their usual limits). */
export const FREE = { testSections: 8, liveQuestions: 6 };

/**
 * Free accounts get one full-access trial (TRIAL_DAYS, or the days set in Admin), once per account and once per
 * phone number. Called wherever a free account is seen, so accounts made before the trial existed get it too.
 * Returns true when it changed the profile (the caller saves it).
 */
export async function ensureTrial(uid, p) {
  if (!p || p.role !== 'guest' || p.trialUntil || p.paidUntil) return false;
  const { getStore } = await import('@netlify/blobs');
  const S = getStore({ name: 'school', consistency: 'strong' });
  const m = (await S.get('membership', { type: 'json' })) || {};
  const days = Math.max(0, Math.min(30, m.trialDays == null ? TRIAL_DAYS : +m.trialDays || 0));
  if (!days) return false;
  const d = String(p.phone || '').replace(/\D/g, ''), key = d.length >= 10 ? d.slice(-10) : '';
  const T = (await S.get('trials', { type: 'json' })) || {};
  if (key && T[key] && T[key] !== uid) { p.trialUntil = new Date(0).toISOString(); return true; }   // this phone already had a trial
  p.trialUntil = new Date(Date.now() + days * 864e5).toISOString();
  if (key) { T[key] = uid; await S.setJSON('trials', T); }
  return true;
}
