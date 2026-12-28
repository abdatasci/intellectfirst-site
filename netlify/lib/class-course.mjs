// Courses that open only for the classes the director has given them (director, 28 Dec 2026; the first is General English C1, Adult).
// Such a course has three private parts: the student booklet, the separate teacher key and the interactive lessons. They open when
//   1. the course's book is one of the class's books (classroom/book), and
//   2. the director set that book. A teacher or manager may choose the book for its slides, but that opens none of the private parts.
// Students: the active students of such a class. Key and lesson answers: the teacher of such a class, and the director; no other staff.
import { isDirector } from './investor-wall.mjs';
export const CLASS_COURSES = { 'ge-c1': 'b-ge-c1' };

/** 'ge-c1-booklet-key' or 'ge-c1-4b' → 'ge-c1'; '' for every other name */
export const courseOf = id => Object.keys(CLASS_COURSES).find(c => String(id || '').startsWith(c + '-')) || '';
const books = c => [c.deckBook, c.bookId, ...(Array.isArray(c.deckBooks) ? c.deckBooks : [])];
export const hasCourse = (c, course) => { const b = CLASS_COURSES[course]; return !!c && !!b && !c.left && Array.isArray(c.own) && c.own.includes(b) && books(c).includes(b); };
/** After the director saves a class's books: which of these courses are now open for it. Anybody else's choice opens nothing. */
export function markOwn(c, director) {
  if (!director) return c;
  const own = Object.values(CLASS_COURSES).filter(b => books(c).includes(b));
  if (own.length) c.own = own; else delete c.own;
  return c;
}
const teaches = (p, c) => !!p && (p.role === 'teacher' || p.role === 'admin') && !!p.teacherId && c.teacherId === p.teacherId;
/** The lesson's answers and the teacher's controls: the class's own teacher and the director. */
export const mayTeach = (p, c, course) => hasCourse(c, course) && (isDirector(p) || teaches(p, c));
/** mine: the classes this student is in now. */
export function mayOpenMaterial(mat, course, p, classes, mine) {
  if (isDirector(p)) return true;
  if (p?.role === 'teacher' || p?.role === 'admin') return classes.some(c => mayTeach(p, c, course));
  return !mat.key && mine.some(c => hasCourse(c, course));
}
