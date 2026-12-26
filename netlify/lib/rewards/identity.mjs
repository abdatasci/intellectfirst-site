// Who is asking. The answer always comes from the signed-in account on the server, never from an address, a form field or browser storage.
//   test versions   demoUser(): a signed token for a made-up person (demo.mjs), in a header. The only sign-in rewards-api.mjs knows today.
//   the school      principal(): the rule for real accounts. Written and tested, NOT connected to anything yet.
import { isDirector, isInvestor } from '../investor-wall.mjs';

/** Words that would name a person. The API refuses a student or staff request whose address contains one of them, so no page can come to rely on it. */
export const NAMING = ['as', 'w', 'world', 'who', 'uid', 'user', 'sid', 'student', 'name', 'role', 'token', 'demo'];
export const namesSomebody = (url, allowed = []) => [...url.searchParams.keys()].some(k => NAMING.includes(k.toLowerCase()) && !allowed.includes(k));

/** user: the verified sign-in (tgAccount / getUser). profile: u/<uid>/profile. student: the school record with profile.studentId, read on the server.
    → { role, uid, sid, name, paused } or null = no access. Anything unclear means no access. */
export function principal(user, profile, student) {
  if (!user || !user.id || !profile || profile.disabled || isInvestor(profile)) return null;
  const me = { uid: 'ac-' + user.id, name: String(profile.name || '').slice(0, 60) };
  if (profile.role === 'admin') return { ...me, role: isDirector(profile) ? 'director' : 'manager' };
  if (profile.role === 'teacher') return { ...me, role: 'teacher' };
  if (profile.role !== 'student' || !profile.studentId || !student || student.id !== profile.studentId) return { ...me, role: 'guest' };   // free accounts, online learners and parents have no wallet
  const st = student.status || 'active'; if (/withdrawn|finished/i.test(st)) return { ...me, role: 'guest' };
  return { ...me, uid: 'st-' + student.id, sid: student.id, role: 'student', paused: st !== 'active' || !!profile.limited };   // one wallet per student, not per account: a second account (Telegram, e-mail) opens the same one
}
