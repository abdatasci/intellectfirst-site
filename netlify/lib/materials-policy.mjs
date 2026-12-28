// Two access rules the director has NOT decided yet (27 Dec 2026). null = not decided: the closed option (the first one) is used.
// Set a value only after the director has approved it, in the same change that tells the people concerned.
//   paidWithoutClass   a paid learner from outside who is in no class
//       'grant'        opens a course's booklet and worksheets only after the director opens that course for them
//       'every-course' opens the booklets and worksheets of every course (as on the site before this change). Never answer keys
//   chosenBook         a class's lesson book that somebody other than the director chose on the Classroom page
//       'confirm'      students get it at once; it opens its answer keys to the class's teacher after the director confirms it
//       'open'         it opens its answer keys to the class's teacher at once
// A choice is recorded from this version on. Books chosen before it carry no record and count as confirmed.
export const POLICY = { paidWithoutClass: null, chosenBook: null };
export const OPTIONS = { paidWithoutClass: ['grant', 'every-course'], chosenBook: ['confirm', 'open'] };
// The courses in the Teacher plan (the Teaching materials page, MATERIALS in me/app.js): paid tutors keep all their PDFs and keys.
// Any other course is for its own classes only, also when it is uploaded later. Adding or removing one changes what the plan
// gives: only with the director's approval (28 Dec 2026). A new book for classes only needs its own course name, not one of these.
export const TEACHER_PLAN = ['ifge-a1', 'ifge-a2', 'ifge-b1', 'ifge-b1p', 'ifge-b2', 'ifge-c1', 'pet-teens'];
/** The option in force; anything that is not exactly a listed option means the closed one. */
export const rule = (name, policy = POLICY) => OPTIONS[name].includes(policy?.[name]) ? policy[name] : OPTIONS[name][0];
