// Courses that open only for the classes the director has given them (director, 28 Dec 2026; the first is General English C1, Adult; then B2 and A2, Adult).
// Such a course has three private parts: the student booklet, the separate teacher key and the interactive lessons. They open when
//   1. the course's book is one of the class's books (classroom/book), and
//   2. the director set that book. A teacher or manager may choose the book for its slides, but that opens none of the private parts.
// Students: the active students of such a class. Key and lesson answers: the teacher the class had when the director opened it, on the
// account that was linked to that teacher then, and the director; no other staff. A new teacher or account needs the director again.
// The PDFs are in the store "class-materials": versions of the site from before these rules don't know it.
import { isDirector } from './investor-wall.mjs';
export const CLASS_COURSES = { 'it13-b2': 'b-ifteens13-b2', 'ge-c2': 'b-ge-c2', 'ge-c1': 'b-ge-c1', 'ge-b2': 'b-ge-b2', 'ge-a2': 'b-ge-a2', 'ge-b1p': 'b-ge-b1p', 'ge-b1': 'b-ge-b1', 'ge-a1': 'b-ge-a1', 'ge-a0': 'b-ge-a0' };

/** 'ge-c1-booklet-key' or 'ge-c1-4b' → 'ge-c1'; '' for every other name */
export const courseOf = id => Object.keys(CLASS_COURSES).find(c => String(id || '').startsWith(c + '-')) || '';
const books = c => [c.deckBook, c.bookId, ...(Array.isArray(c.deckBooks) ? c.deckBooks : [])];
export const hasCourse = (c, course) => { const b = CLASS_COURSES[course]; return !!c && !!b && !c.left && Array.isArray(c.own) && c.own.includes(b) && books(c).includes(b); };
/** After the director saves a class's books: which of these courses are now open for it, and for which teacher (the id of their record
    and the account linked to it). Anybody else's choice opens nothing. */
export function markOwn(c, director, teachers) {
  if (!director) return c;
  const own = Object.values(CLASS_COURSES).filter(b => books(c).includes(b)), t = teachers.find(x => x.id === c.teacherId);
  if (own.length) { c.own = own; c.ownFor = { t: c.teacherId || '', u: (t && t.uid) || '' }; } else { delete c.own; delete c.ownFor; }
  return c;
}
const teaches = (p, uid, c) => !!p && (p.role === 'teacher' || p.role === 'admin') && !!uid && !!c.teacherId && !!c.ownFor && c.ownFor.t === c.teacherId && c.ownFor.u === uid && p.teacherId === c.teacherId;
/** The lesson's answers and the teacher's controls: the class's own teacher and the director. */
export const mayTeach = (p, uid, c, course) => hasCourse(c, course) && (isDirector(p) || teaches(p, uid, c));
/** mine: the classes this student is in now. */
export function mayOpenMaterial(mat, course, p, uid, classes, mine) {
  if (isDirector(p)) return true;
  if (p?.role === 'teacher' || p?.role === 'admin') return classes.some(c => mayTeach(p, uid, c, course));
  return !mat.key && mine.some(c => hasCourse(c, course));
}
