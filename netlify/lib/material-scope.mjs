// Which courses' booklets, worksheets and answer keys an account may open (director, 27 Dec 2026).
//   student PDFs   students: the courses of their own open classes, or a course the director opened for them
//                  staff: every course. Paid tutors: the courses of the Teacher plan (TEACHER_PLAN), with their keys, and no other
//   answer keys    the director: every course. A verified teacher: the courses of their own classes, of a lesson they cover
//                  (from the moment the cover is agreed until the day after the lesson) and of a grant from the director
//                  A class's book that somebody else chose opens its keys once the director confirms it (materials-policy.mjs)
// Nothing is stored with the account, so access ends as soon as the class, the cover or the grant ends.
// A name whose course cannot be worked out matches no class: only the director can open it.
import { getStore } from '@netlify/blobs';
import { paidActive, tier, isMember } from './access.mjs';
import { inClass, dayLessons } from './bot-core.mjs';
import { isDirector } from './investor-wall.mjs';
import { mayOpenKey, storeName } from './materials.mjs';
import { POLICY, TEACHER_PLAN, rule } from './materials-policy.mjs';

/** 'ifge-b2-3-1-worksheet' → 'ifge-b2'; 'ge-b1-1b-key' → 'ge-b1'; 'ge-b1-u1-booklet' → 'ge-b1'. The course's lesson book is 'b-' + course. */
export const courseOf = id => String(id).replace(/-(booklet-key|booklet|worksheet|key)$/, '').replace(/-(\d+-\d+|\d+[a-z]|u\d+)$/, '');

const today = (now = Date.now()) => new Date(now + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay
const addDays = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);
export const openClass = (c, day = today()) => !!c && !c.left && !c.closed && !/closed/i.test(c.label || '') && !(c.endDate && day >= c.endDate);

/** The IF General English course of a class nobody has chosen a lesson book for: the same rule as geMain() in me/app.js. */
export function levelCourse(c, books) {
  const text = (c.label || '') + ' ' + ((books || []).find(b => b.id === c.bookId)?.title || ''), t = text.toLowerCase();
  if (/^c-ind-/.test(c.id || '') || /individual|1[- ]?(to|on)[- ]?1/.test(t)) return '';
  if (/starters|movers|flyers|young|kids|family and friends/.test(t)) return '';
  if (/\b(pet|ket|ielts|fce|cae|preliminary|a2 key|b2 first)\b|business|tourism/.test(t)) return '';
  if (/b1\s*(\+|plus)|intermediate\s*(\+|plus)/.test(t)) return 'ifge-b1p';
  const m = /\b(pre[- ]?a1|a0|a1|a2|b1|b2|c1|c2)\b/.exec(t), l = m ? (/pre/.test(m[1]) ? 'a0' : m[1])
    : /beginner|from zero/.test(t) ? 'a0' : /pre[- ]?int/.test(t) ? 'a2' : /elementary/.test(t) ? 'a1' : /upper[- ]?int/.test(t) ? 'b2' : /\bintermediate/.test(t) ? 'b1' : /advanced/.test(t) ? 'c1' : '';
  return !l ? '' : l === 'c2' ? 'ge-c2' : 'ifge-' + (l === 'a0' ? 'a1' : l);
}
export function classCourses(c, books) {
  const own = [c.deckBook].concat(Array.isArray(c.deckBooks) ? c.deckBooks : []).filter(Boolean);
  const out = own.concat(c.bookId || []).filter(b => /^b-/.test(b)).map(b => b.slice(2));
  if (!own.length) { const l = levelCourse(c, books); if (l) out.push(l); }
  return out;
}

// ---- books chosen on the Classroom page by somebody other than the director: one entry each, 'bookchoice/<class>/<book>', in the
// school store beside the classes. The entry is written before the class is saved, so a choice can never count as confirmed by mistake.
const C = () => getStore({ name: 'school', consistency: 'strong' }), cKey = (cls, book) => `bookchoice/${cls}/${book}`;
export async function bookChosen(c, list, books, uid, director) {
  if (director) return Promise.all(list.map(b => C().delete(cKey(c.id, b))));
  const had = classCourses(c, books).map(x => 'b-' + x);
  for (const b of list) if (!had.includes(b)) await C().setJSON(cKey(c.id, b), { by: uid, at: new Date().toISOString() });
}
const choices = async () => (await C().list({ prefix: 'bookchoice/' })).blobs.map(b => { const [, cls, book] = b.key.split('/'); return { cls, book }; });
/** Choices still in use that wait for the director. */
export async function waitingChoices(classes, books) {
  const by = Object.fromEntries(classes.map(c => [c.id, c]));
  return Promise.all((await choices()).filter(x => by[x.cls] && openClass(by[x.cls]) && classCourses(by[x.cls], books).includes(x.book.slice(2)))
    .map(async x => ({ class: x.cls, label: by[x.cls].label, book: x.book, ...(await C().get(cKey(x.cls, x.book), { type: 'json' })) })));
}
/** For the director's check before an upload: what each open class opens, and for whom. accounts: [{ uid, profile }]; no student names. */
export async function classCheck(classes, books, teachers, students, accounts) {
  const wait = rule('chosenBook') === 'open' ? new Set() : new Set((await choices()).map(x => x.cls + '/' + x.book)), day = today(), uids = new Map(accounts.map(a => [a.uid, a.profile]));
  return classes.filter(c => openClass(c, day)).map(c => {
    const courses = classCourses(c, books), t = teachers.find(t => t.id === c.teacherId), who = students.filter(s => !/withdrawn|finished|frozen/i.test(s.status || '') && inClass(c, s));
    return { id: c.id, label: /^c-(ind|pv)/.test(c.id) ? 'Individual lessons' : c.label || '', chosen: !!c.deckBook || !!c.deckBooks?.length || /^b-/.test(c.bookId || '') && courses.includes(c.bookId.slice(2)), courses: [...new Set(courses)].map(x => ({ course: x, keysWait: wait.has(`${c.id}/b-${x}`) })),
      teacher: t?.name || '', teacherOk: !!t?.uid && mayOpenKey(uids.get(t.uid), t.uid, teachers), students: who.length, accounts: who.filter(s => accounts.some(a => a.profile?.role === 'student' && a.profile.studentId === s.id && !a.profile.disabled)).length };
  });
}
export const confirmChoice = (cls, book) => C().delete(cKey(cls, book));

// ---- the director's grants: { id, uid, kind: 'teacher' | 'student', course, until: 'YYYY-MM-DD', by, at }.
// Kept in the materials store, so a grant made on a test version never reaches the published site.
const G = () => getStore({ name: storeName(), consistency: 'strong' });
const GKEY = 'grants', MAX_DAYS = { teacher: 60, student: 366 };
export const listGrants = async () => (await G().get(GKEY, { type: 'json' })) || [];
async function change(fn) {
  for (let i = 0; i < 8; i++) {
    const cur = await G().getWithMetadata(GKEY, { type: 'json' }), next = fn(cur?.data || []);
    if (cur && !cur.etag) return false;   // without it the write below would not be conditional, and could undo someone else's change
    const w = await G().setJSON(GKEY, next, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (w.modified) return true;
    await new Promise(r => setTimeout(r, 40 + Math.random() * 120 * (i + 1)));
  }
  return false;
}
/** → { grant } or { error }. profile: the account that gets the grant. */
export async function addGrant(b, profile, teachers, by) {
  const uid = String(b.uid || ''), kind = b.kind, course = String(b.course || ''), until = String(b.until || ''), day = today();
  if (!/^[A-Za-z0-9-]{1,64}$/.test(uid) || !MAX_DAYS[kind] || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(course) || course.length > 40) return { error: 'bad' };
  if (!/^\d{4}-\d\d-\d\d$/.test(until) || !(until >= day) || until > addDays(day, MAX_DAYS[kind])) return { error: 'until' };
  if (kind === 'teacher' ? profile?.role !== 'teacher' || !mayOpenKey(profile, uid, teachers) : !['student', 'guest'].includes(profile?.role) || profile.disabled) return { error: 'account' };
  const grant = { id: crypto.randomUUID(), uid, kind, course, until, by, at: new Date().toISOString() };
  return await change(l => l.filter(g => g.until >= day && !(g.uid === uid && g.kind === kind && g.course === course)).concat(grant)) ? { grant } : { error: 'busy' };
}
export const revokeGrant = id => change(l => l.filter(g => g.id !== id));

/** The courses this account may open, or '*'. doc: reads a school document; changes: () => lessonchanges. */
export async function scope(uid, profile, doc, changes, now = Date.now(), policy = POLICY) {
  const none = { files: [], keys: [] };
  if (!uid || !profile || profile.disabled) return none;
  if (isDirector(profile)) return { files: '*', keys: '*' };
  const day = today(now), tutor = profile.role === 'guest' && profile.track === 'tutor';
  if (tutor) return paidActive(profile) ? { files: TEACHER_PLAN, keys: mayOpenKey(profile, uid, []) ? TEACHER_PLAN : [] } : none;
  const [classes, books, grants] = await Promise.all([doc('classes'), doc('books'), listGrants()]);
  const granted = kind => grants.filter(g => g.uid === uid && g.kind === kind && g.until >= day).map(g => g.course);
  const open = classes.filter(c => openClass(c, day)), of = list => list.flatMap(c => classCourses(c, books));
  if (tier(profile) === 'staff') {
    if (!mayOpenKey(profile, uid, await doc('teachers'))) return { files: '*', keys: [] };
    const CH = await changes(), covered = new Set(Object.entries(CH.cover || {}).filter(([k, v]) => {
      if (v?.teacherId !== profile.teacherId) return false;
      const [cid, date] = k.split('|'); if (!(date >= addDays(day, -1))) return false;
      return dayLessons(open.filter(c => c.id === cid), date, CH).some(l => l.key === k && !l.cancelled && !l.movedTo);   // the lesson still takes place
    }).map(([k]) => k.split('|')[0]));
    const wait = rule('chosenBook', policy) === 'open' ? new Set() : new Set((await choices()).map(x => x.cls + '/' + x.book));
    const own = open.filter(c => c.teacherId === profile.teacherId || covered.has(c.id)).flatMap(c => classCourses(c, books).filter(x => !wait.has(`${c.id}/b-${x}`)));
    return { files: '*', keys: [...new Set(own.concat(granted('teacher')))] };
  }
  if (!['student', 'guest'].includes(profile.role)) return none;
  if (profile.role === 'guest' && paidActive(profile) && rule('paidWithoutClass', policy) === 'every-course') return { files: '*', keys: [] };
  const s = profile.studentId && (await doc('students')).find(x => x.id === profile.studentId), active = s && !/withdrawn|finished|frozen/i.test(s.status || '');
  const mine = open.filter(c => (active && inClass(c, s)) || (Array.isArray(c.uids) && c.uids.includes(uid) && isMember(profile)));
  return { files: [...new Set(of(mine).concat(granted('student')))], keys: [] };
}
/** '' = may open it, otherwise why not: 'teachers' | 'members' | 'course' */
export function refused(mat, sc) {
  const list = mat.key ? sc.keys : sc.files;
  if (list === '*' || list.includes(courseOf(mat.id))) return '';
  return list.length ? 'course' : mat.key ? 'teachers' : 'members';
}
