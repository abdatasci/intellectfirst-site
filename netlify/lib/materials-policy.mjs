// An access rule the director has NOT decided yet (27 Dec 2026). null = not decided: the closed option (the first one) is used.
// Set a value only after the director has approved it, in the same change that tells the people concerned.
//   chosenBook         a class's lesson book that somebody other than the director chose on the Classroom page
//       'confirm'      students get it at once; it opens its answer keys to the class's teacher after the director confirms it
//       'open'         it opens its answer keys to the class's teacher at once
// A choice is recorded from this version on. Books chosen before it carry no record and count as confirmed.
export const POLICY = { chosenBook: null };
export const OPTIONS = { chosenBook: ['confirm', 'open'] };
// The courses paid accounts can open today (director, 28 Dec 2026: keep what paid learners and paid teachers have). Paid teachers:
// all PDFs and keys; paid learners: booklets and worksheets, never keys. Every name NOT listed here is restricted: it opens only for
// classes that have exactly that book, never because of a class's level and never for a paid plan. A new book, or a new version that
// is for classes only, therefore needs its own course name with its family and edition, for example 'ge-b2'. Changing this list
// changes what paid accounts get: only with the director's approval.
export const PAID_COURSES = ['ifge-a1', 'ifge-a2', 'ifge-b1', 'ifge-b1p', 'ifge-b2', 'ifge-c1', 'pet-teens', 'ket-teens'];
export const restricted = course => !PAID_COURSES.includes(course);
/** The option in force; anything that is not exactly a listed option means the closed one. */
export const rule = (name, policy = POLICY) => OPTIONS[name].includes(policy?.[name]) ? policy[name] : OPTIONS[name][0];
