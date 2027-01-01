// IF Academy school portal API: accounts, profiles, photos, classes, teachers, admin.
// Accounts: Netlify Identity. Data: Netlify Blobs.
//   store "ielts"  – u/{uid}/profile (shared with the IELTS Centre), u/{uid}/index (IELTS attempts), directory
//   store "school" – students, classes, teachers, books (one JSON document each)
//   store "photos" – profile photos by account id
import { isLab } from '../lib/ge-one.mjs';
import { getStore } from '@netlify/blobs';
import { asPage, guard, isClip, mayPlay, ticketCookie, ticketUid } from '../lib/clips.mjs';
import { DEV_COOKIE, qrLookup, tgAccount, claimQr, pendingQr, makeQr, makeBrowserLink, useBrowserLink } from '../lib/tgauth.mjs';
import { readFile } from 'node:fs/promises';
import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { getUser, admin as idAdmin } from '@netlify/identity';
import { refreshSession, userFromToken } from '../lib/refresh.mjs';   // never deletes the sign-in cookies (parallel requests)
import { roleForCode, isStaff, lockKeysFromCode, verifyLockKeys, isPrivateCode } from '../lib/codes.mjs';
import { onlinePhoto, onlineTeacherList } from '../lib/online-roster.mjs';
import { listReceipts, decideReceipt, receiptFile, cashInfo, cashClaim } from '../lib/receipts.mjs';
import { kaspiInfo, createInvoice } from '../lib/kaspi.mjs';
import { publicFeedback, mine as myFeedback, submit as submitFeedback, removeMine as removeFeedback, decide as decideFeedback, loadFeedback, publicResults, loadResults, editResult } from '../lib/feedback.mjs';
import { loadHomework, addHomework, removeHomework, forClasses, clean as cleanHw, hwText, setCheck, forStudent } from '../lib/homework.mjs';
import { phoneHash, getLinks, tgSend, tgToken, addNote, uidsByStudent, inClass, loadChanges, saveChanges, hidePrivate, hideDirectorsLessons } from '../lib/bot-core.mjs';
import { waReady, waSend, waNumber } from '../lib/whatsapp.mjs';
import { tellClass } from '../lib/hwsend.mjs';
import { tier, isMember, TRACKS, paidActive, accessUntil, TRIAL_DAYS, ensureTrial } from '../lib/access.mjs';
import seed from '../lib/school-seed.json';
import ckey from '../lib/content-key.json';
import { ablyToken, jaasToken, rtcConfig } from '../lib/classlive.mjs';
import { loadStudents, saveStudents, loadAttendance, setAppLevel } from '../lib/students.mjs';
import { migrate as runMigrations } from '../lib/migrate.mjs';
import { isInvestor, isDirector } from '../lib/investor-wall.mjs';
import { adoptBot, sendLogin, unlinkedMatch, chatOf } from '../lib/logins.mjs';
import { openTasks, dismissTask } from '../lib/tasks.mjs';
import { libraryRoute } from '../lib/library.mjs';
import { teaching as teachingHours, adminHours, shift as workShift, addManual as addWork, removeEntry as removeWork, teamAdmin } from '../lib/hours.mjs';
import { uncancel, lessonsOn, loadLog, withEntry, checkIn, saveRegister, setCancelled, correct, since as checkSince, monthLessons, punctuality, classAttendance, today as todayStr, GRACE_MIN, EARLY_MIN } from '../lib/lessons.mjs';

import { canvas, blobStores, stamp } from '../lib/canvas.mjs';
import { CLASS_COURSES, courseOf, hasCourse, markOwn, mayOpenMaterial, mayTeach } from '../lib/class-course.mjs';
const booksOf = c => [c.bookId, c.deckBook].concat(Array.isArray(c.deckBooks) ? c.deckBooks : []).filter(Boolean);

const S = () => getStore({ name: 'school', consistency: 'strong' });
const U = () => getStore({ name: 'ielts', consistency: 'strong' });
const P = () => getStore({ name: 'photos', consistency: 'strong' });
const C = () => getStore({ name: 'certs', consistency: 'strong' });
const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (status, error, more = {}) => json({ error, ...more }, status);
const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const str = (v, n = 200) => (v == null ? '' : String(v)).trim().slice(0, n);
/** Last 10 digits: +7 701 234 56 78, 8 701..., 701... all become 7012345678. */
/** Teachers see students' profiles but not their contacts (director, 3 Dec 2026): only administrator accounts (the director, the manager,
    future admins) see phone numbers and emails. */
const noContacts = p => !!p && p.role !== 'admin';
const hideContacts = v => { const r = { ...v }; if (r.record) r.record = { ...r.record, phone: '', parentPhone: '', email: '', parent: r.record.parent ? r.record.parent : '' };
  if (r.profile) r.profile = { ...r.profile, phone: '', email: '', parentPhone: '' }; r.contactsHidden = true; return r; };
export const phoneKey = p => { const d = String(p || '').replace(/\D/g, ''); return d.length >= 10 ? d.slice(-10) : d; };
const RANK = { guest: 0.5, student: 1, teacher: 2, admin: 3 };

async function doc(name) {
  await migrate();
  if (name === 'students') return loadStudents();
  const v = await S().get(name, { type: 'json' });
  if (v) return v;
  return structuredClone(seed[name] || []);
}
/** Apply timetable/teacher updates shipped in school-seed.json "patches" to data already saved in Blobs (once each). */
let migrated = false;
async function migrate() {
  if (migrated) return; migrated = true;
  const have = (await S().get('version', { type: 'json' })) || 1;
  if (have >= (seed.version || 1)) return;
  for (const p of (seed.patches || []).filter(p => p.v > have)) {
    for (const coll of ['classes', 'teachers']) {
      if (!p[coll]) continue;
      const saved = await S().get(coll, { type: 'json' });
      if (!saved) continue; // nothing saved yet: the seed already has the change
      for (const [id, ch] of Object.entries(p[coll])) {
        const it = saved.find(x => x.id === id); if (!it) continue;
        const { renameFrom, ...fields } = ch; Object.assign(it, fields);
      }
      await S().setJSON(coll, saved);
    }
    for (const [coll, items] of Object.entries(p.add || {})) {
      const saved = await S().get(coll, { type: 'json' }); if (!saved) continue;
      for (const it of items) if (!saved.some(x => x.id === it.id)) saved.push(it);
      await S().setJSON(coll, saved);
    }
    for (const [id, ch] of Object.entries(p.classes || {})) {
      if (!ch.renameFrom) continue;
      const st = await S().get('students', { type: 'json' }); if (!st) continue;
      st.forEach(s => { s.classes = (s.classes || []).map(c => c === ch.renameFrom ? ch.label : c); });
      await S().setJSON('students', st);
    }
  }
  await S().setJSON('version', seed.version);
}
/** Why this account may not open the file, or '' when it may (lib/material-scope.mjs). */
/** The booklet or key of a course for named classes (lib/class-course.mjs): may this account open it? */
async function openCourse(mat, course, profile, uid) {
  const all = await doc('classes'), s = profile?.studentId && (await doc('students')).find(x => x.id === profile.studentId), on = !!s && !/withdrawn|finished|frozen/i.test(s.status || '');
  const mine = profile?.role === 'student' ? addAccountClasses(on ? all.filter(c => inClass(c, s)) : [], s && !on ? [] : all, uid) : [];
  return mayOpenMaterial(mat, course, profile, uid, all, mine);
}
async function matScope(uid, profile, mat) {
  const course = courseOf(mat.id); if (course) return await openCourse(mat, course, profile, uid) ? '' : mat.key || isStaff(profile?.role) ? 'teachers' : 'members';
  const M = await import('../lib/material-scope.mjs'); return M.refused(mat, await M.scope(uid, profile, doc, loadChanges));
}
/** For the pages: keys = may open answer keys at all; keyCourses = of which courses ('*' = all). The server decides again on every download. */
async function matFlags(uid, profile) { const { keys } = await (await import('../lib/material-scope.mjs')).scope(uid, profile, doc, loadChanges); return { keys: keys.length > 0, keyCourses: keys }; }
const save = (name, v) => name === 'students' ? saveStudents(v) : S().setJSON(name, v);
async function getProfile(uid) { return (await U().get(`u/${uid}/profile`, { type: 'json' })) || null; }
async function putProfile(uid, p) {
  await U().setJSON(`u/${uid}/profile`, p);
  const dir = (await U().get('directory', { type: 'json' })) || {};
  dir[uid] = { studyMode: p.studyMode || '', staffPos: p.staffPos || '', duty: p.smm ? 'smm' : p.manager ? 'manager' : '', trialUntil: p.trialUntil || null, goals: p.goals || '', track: p.track || '', request: p.request || null, paidUntil: p.paidUntil || null, alumni: !!p.alumni, name: p.name, email: p.email, role: p.role, studentId: p.studentId || null, teacherId: p.teacherId || null, photo: !!p.photo, phone: p.phone || '', level: p.level || '', classChoice: p.classChoice || '' };
  await U().setJSON('directory', dir);
}
// Online access plans, set against the 2026–27 brochure: the cheapest course is ₸45,000 a month (8 lessons with a teacher),
// so self-study online access sits at about a fifth of it (6 months ≈ one month of group lessons).
const MEMBERSHIP = {
  plans: { 1: 5490, 3: 14900, 6: 26900, 12: 47900 },   // 1 month 5 490 ₸ for people who do not study at IF Academy (director, 19 Dec 2026: at par with Russia's 990 ₽; was 8 990 / 24 900 / 44 900 / 79 900 from 3 Dec 2026)   // the year costs less a month than 6 months (about 4 months free against paying monthly)
  studentPlan: 4990,   // IF Academy students below 90% activity (director, 3 Dec 2026): full access for a month
  teacherPlans: { 1: 4000, 3: 8000, 6: 10000, 12: 20000 },   // Teacher plan: Teach mode, class games, all lessons for use in class
  trialDays: TRIAL_DAYS,
  offer: '',
  price: '',
  how: 'Pay by Kaspi transfer or in cash at IF Academy (19 Al-Farabi Avenue, Kostanay), then press "I have paid". Your full access is switched on as soon as the school confirms the payment.',
  free: ''
};
async function membership() { const m = { ...MEMBERSHIP, ...((await S().get('membership', { type: 'json' })) || {}) }; m.plans = { ...MEMBERSHIP.plans, ...(m.plans || {}) }; m.teacherPlans = { ...MEMBERSHIP.teacherPlans, ...(m.teacherPlans || {}) }; return m; }
async function ieltsSummary(uid) {
  const idx = (await U().get(`u/${uid}/index`, { type: 'json' })) || [];
  const scored = idx.filter(a => typeof a.band === 'number');
  const pick = skill => { const l = scored.filter(a => (a.skill || 'writing') === skill); return l.length ? { count: l.length, latest: l.at(-1).band, best: Math.max(...l.map(a => a.band)), lastAt: l.at(-1).at } : null; };
  return { writing: pick('writing'), speaking: pick('speaking'), recent: idx.slice(-8).reverse() };
}
/** What a person studies, chosen at registration and changeable any time: 'ge:B1', 'be:B1', 'ielts', 'ket', 'pet', 'yl:starters', 'yl:movers', 'yl:flyers', 'maths'. */
const STUDY = /^(ge:(A1|A2|B1|B2|C1|C2)|be:(A2|B1|B2|C1)|ielts|ket|pet|yl:(starters|movers|flyers)|maths|book:(ef-a0|ef-a1|ef-a2|ef-b1|ef-b1p|ef-b2|ef-c1|ef-c2|teens-b1|teens-b2|giu))$/;
/** At most 3 courses and 2 coursebooks. */
function cleanStudy(a) { const all = [...new Set(a.map(x => String(x || '').trim()).filter(x => STUDY.test(x)))]; return [...all.filter(x => !x.startsWith('book:')).slice(0, 3), ...all.filter(x => x.startsWith('book:')).slice(0, 2)]; }
function publicStudent(s) { return s && { id: s.id, first: s.first, last: s.last, classes: s.classes || [], status: s.status, level: s.level || '', appLevel: s.appLevel || '', tests: s.tests || [], uid: s.uid || null }; }

/** Why Admin may not change this account ('' = it may). Investor accounts are changed only in admin/investors, no account becomes
    an investor any other way, and only the director touches the director's account or hands out the director's teacher record. */
const lockedAccount = (p, b, founder) => isInvestor(p) || b.role === 'investor' ? 'investor' : !founder && (isDirector(p) || b.teacherId === DIRECTOR_ID) ? 'director' : '';
/** A school login, password reset or QR code made for a student must open a student's account, never a staff or investor one. */
const notStudent = async uid => { const p = uid && await getProfile(uid); return !!p && (isStaff(p.role) || isInvestor(p)); };
/** Link an account to its school record by phone (students) or name/phone (teachers). */
async function linkByPhone(uid, profile) {
  const key = phoneKey(profile.phone), hasPhone = key && key.length >= 10;
  // any account whose phone is in the school records (even one that signed up as "learning on my own") is that student
  if ((profile.role === 'student' || profile.role === 'guest') && !profile.studentId && hasPhone) {
    const list = await doc('students');
    const hit = list.find(s => phoneKey(s.phone) === key || phoneKey(s.parentPhone) === key);
    if (hit && (!hit.uid || hit.uid === uid)) {
      hit.uid = uid; profile.studentId = hit.id;
      if (profile.role === 'guest') { profile.role = 'student'; delete profile.request; }   // found in the school records: full access straight away
      if (!profile.name || profile.name === profile.email?.split('@')[0]) profile.name = `${hit.first} ${hit.last}`.trim();
      await save('students', list);
    }
  }
  if (isStaff(profile.role) && !profile.teacherId) {
    const list = await doc('teachers');
    const words = n => String(n || '').toLowerCase().replace(/[^a-zа-яёәғқңөұүһі\s-]/gi, ' ').split(/\s+/).filter(Boolean);
    const me = words(profile.name), free = list.filter(t => (!t.uid && t.id !== DIRECTOR_ID) || t.uid === uid);   // a matching name or phone never makes anyone the director
    // 1) phone  2) same full name  3) same first name + (no surname on record, or same surname)
    const hit = (hasPhone && list.find(t => phoneKey(t.phone) === key && (t.id !== DIRECTOR_ID || t.uid === uid))) ||
      free.find(t => words(t.name).join(' ') === me.join(' ')) ||
      (me.length ? free.filter(t => { const w = words(t.name); return w[0] === me[0] && (w.length === 1 || me.length === 1 || w.at(-1) === me.at(-1)); }) : []).find((t, i, arr) => arr.length === 1);
    if (hit && (!hit.uid || hit.uid === uid)) { hit.uid = uid; profile.teacherId = hit.id; await save('teachers', list); }
  }
  return profile;
}
/** A lesson was cancelled, moved or added: tell every active student of the class (website, Telegram, WhatsApp). */
const LDAY = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ru: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], kk: ['жс', 'дс', 'сс', 'ср', 'бс', 'жм', 'сб'] };
const ldate = (d, lang) => { const x = new Date(d + 'T00:00:00Z'); return (LDAY[lang] || LDAY.en)[x.getUTCDay()] + ' ' + d.slice(8) + '.' + d.slice(5, 7); };
const LCH = {
  en: { cancel: (c, l, n) => `❌ Lesson cancelled: ${c.label}, ${ldate(l.date, 'en')} at ${l.start}.${n ? ' ' + n : ''}`, move: (c, l, t, n) => `🔁 Lesson moved: ${c.label} from ${ldate(l.date, 'en')} ${l.start} to ${ldate(t.date, 'en')} ${t.start}${t.end ? '–' + t.end : ''}.${n ? ' ' + n : ''}`, extra: (c, t, n) => `➕ Extra lesson: ${c.label} on ${ldate(t.date, 'en')} at ${t.start}${t.end ? '–' + t.end : ''}.${n ? ' ' + n : ''}`, back: (c, l) => `✅ The lesson is back on: ${c.label}, ${ldate(l.date, 'en')} at ${l.start}.` },
  ru: { cancel: (c, l, n) => `❌ Урок отменён: ${c.label}, ${ldate(l.date, 'ru')} в ${l.start}.${n ? ' ' + n : ''}`, move: (c, l, t, n) => `🔁 Урок перенесён: ${c.label} с ${ldate(l.date, 'ru')} ${l.start} на ${ldate(t.date, 'ru')} ${t.start}${t.end ? '–' + t.end : ''}.${n ? ' ' + n : ''}`, extra: (c, t, n) => `➕ Дополнительный урок: ${c.label}, ${ldate(t.date, 'ru')} в ${t.start}${t.end ? '–' + t.end : ''}.${n ? ' ' + n : ''}`, back: (c, l) => `✅ Урок состоится: ${c.label}, ${ldate(l.date, 'ru')} в ${l.start}.` },
  kk: { cancel: (c, l, n) => `❌ Сабақ болмайды: ${c.label}, ${ldate(l.date, 'kk')} ${l.start}.${n ? ' ' + n : ''}`, move: (c, l, t, n) => `🔁 Сабақ ауыстырылды: ${c.label}, ${ldate(l.date, 'kk')} ${l.start} → ${ldate(t.date, 'kk')} ${t.start}${t.end ? '–' + t.end : ''}.${n ? ' ' + n : ''}`, extra: (c, t, n) => `➕ Қосымша сабақ: ${c.label}, ${ldate(t.date, 'kk')} ${t.start}${t.end ? '–' + t.end : ''}.${n ? ' ' + n : ''}`, back: (c, l) => `✅ Сабақ болады: ${c.label}, ${ldate(l.date, 'kk')} ${l.start}.` }
};
async function tellLesson(c, textFor) {
  const students = (await doc('students')).filter(s => inClass(c, s) && !/withdrawn|finished|frozen/i.test(s.status || ''));
  const links = await getLinks(), prefs = (await S().get('waPrefs', { type: 'json' })) || {}, wa = waReady(), bySid = await uidsByStudent(links);
  let n = 0;
  for (const s0 of students) {
    const s = { ...s0, uid: s0.uid || bySid[s0.id] || null }, l = s.uid && links[s.uid], lang = l?.lang || prefs[s.id]?.lang || 'ru';
    try {
      if (s.uid) await addNote(s.uid, { kind: 'lessonChange', text: textFor(l ? lang : 'en') });
      if (l && tgToken()) { await tgSend(l.chatId, textFor(lang)); n++; }
      else if (wa && !prefs[s.id]?.off) for (const num of [...new Set([s.phone, s.parentPhone].map(waNumber).filter(Boolean))]) { await waSend(num, 'IF Academy\n' + textFor(lang)); n++; }
    } catch (e) { console.error('lesson change notify', s.id, e.message); }
  }
  return { students: students.length, sent: n };
}
async function classesForTeacher(profile) {
  const [classes, teachers] = await Promise.all([doc('classes'), doc('teachers')]);
  if (profile.role === 'admin' || profile.smm) return hideDirectorsLessons(classes, profile).filter(c => !c.left);
  const t = teachers.find(x => x.id === profile.teacherId);
  return classes.filter(c => t && (c.teacherId === t.id) && !c.left);
}
/** Whose handed-in homework this member of staff may open: an SMM account sees every class elsewhere, but not students' work. */
const homeworkClasses = async p => (await classesForTeacher(p)).filter(c => p.role === 'admin' || !p.smm || (p.teacherId && c.teacherId === p.teacherId));
/** Classes where this teacher covers at least one lesson (Telegram bot cover requests, or set by the admin). */
async function coverClasses(teacherId, CH) {
  if (!teacherId) return [];
  const ids = new Set(Object.entries(CH.cover || {}).filter(([, v]) => v && v.teacherId === teacherId).map(([k]) => k.split('|')[0]));
  return ids.size ? (await doc('classes')).filter(c => ids.has(c.id) && c.teacherId !== teacherId) : [];
}
/** Individual students (in an IF Admin "individual" group, or with a private-student account) who have no class of
    their own yet get one, so they show in IF Classroom with a video room. The director's private students
    (account track "private") are his; otherwise the group's teacher. The timetable can be added in Admin → Classes. */
const SOLO_RX = /individ|индив|private|1[-:]1|one[- ]to[- ]one/i;
async function soloRooms(profile, mine) {
  const [classes, students, groups] = await Promise.all([doc('classes'), doc('students'), getStore({ name: 'ifadmin', consistency: 'strong' }).get('c/groups', { type: 'json' }).then(g => g || {})]);
  const dir = (await U().get('directory', { type: 'json' })) || {};
  const privateSid = new Set(Object.values(dir).filter(d => d.track === 'private' && d.studentId).map(d => d.studentId));
  const own = new Set(classes.flatMap(c => Array.isArray(c.studentIds) ? c.studentIds : []));
  const isSoloGroup = gid => SOLO_RX.test(gid) || gid === 'ind' || SOLO_RX.test((groups[gid] || {}).n || '') || SOLO_RX.test((classes.find(c => c.id === 'c-' + gid) || {}).label || '');
  const add = [];
  for (const s of students) {
    if (own.has(s.id) || /withdrawn|finished/i.test(s.status || '')) continue;
    const gs = s.groups || [], gid = gs.find(isSoloGroup);
    if (!gid && !privateSid.has(s.id)) continue;
    const g = gid || gs[0] || 'ind', gc = classes.find(c => c.id === 'c-' + g);
    const teacherId = privateSid.has(s.id) ? DIRECTOR_ID : (gc && gc.teacherId) || '';
    add.push({ id: 'c-' + g + '-' + s.id, label: `${`${s.first} ${s.last}`.trim()} (individual)`, group: g, studentIds: [s.id], teacherId, schedule: '', room: '' });
  }
  // private-student accounts not yet matched to an IF Admin record (no phone match): the director's
  for (const [uid, d] of Object.entries(dir)) {
    if (d.track !== 'private' || d.studentId || d.role !== 'student') continue;
    const id = 'c-pv-' + uid;
    if (!classes.some(c => c.id === id)) add.push({ id, label: `${d.name || 'Student'} (individual)`, uids: [uid], teacherId: DIRECTOR_ID, schedule: '', room: '' });
    else if (!classes.find(c => c.id === id).left) add.push(classes.find(c => c.id === id));
  }
  if (!add.length) return [];
  const fresh = add.filter(a => !classes.some(c => c.id === a.id));
  if (fresh.length) { const all = await doc('classes'); for (const a of fresh) if (!all.some(c => c.id === a.id)) all.push(a); await save('classes', all); }
  const mineIds = new Set(mine.map(c => c.id));
  return hideDirectorsLessons(add, profile).filter(a => !mineIds.has(a.id) && (profile.role === 'admin' || profile.smm || a.teacherId === profile.teacherId));
}
const DIRECTOR_ID = 't-abdoulie';
/** May this person play this course-book clip now? The rules are in lib/clips.mjs. */
async function clipOpen(profile, uid) {
  if (!profile || profile.disabled) return () => false;
  const director = profile.role === 'admin' && profile.teacherId === DIRECTOR_ID; let classes = [];
  if (isStaff(profile.role)) { classes = await classesForTeacher(profile); if (profile.teacherId) {
      const CH = await loadChanges(), day = n => new Date(Date.now() + 5 * 3600e3 + n * 864e5).toISOString().slice(0, 10), from = day(-1), to = day(7);   // a lesson covered this week, not one from last term
      classes = classes.concat(await coverClasses(profile.teacherId, { cover: Object.fromEntries(Object.entries(CH.cover || {}).filter(([k]) => { const d = k.split('|')[1] || ''; return d >= from && d <= to; })) }));
    } }
  else if (profile.role === 'student') {
    const all = await doc('classes'), s = profile.studentId ? (await doc('students')).find(x => x.id === profile.studentId) : null;
    if (!profile.studentId || (s && !/withdrawn|finished/i.test(s.status || ''))) classes = addAccountClasses(s ? all.filter(c => inClass(c, s)) : [], profile.studentId || profile.track === 'private' ? all : [], uid);
  }
  return key => mayPlay(key, { director, classes });
}
/** Classes attached to a student's own account (the director's private classes, c-pv-<uid>). A student can have these and an IF
    Admin record at once (e.g. an individual IELTS student linked by phone): both count (director, 4 Dec 2026). */
const accountClasses = (classes, uid) => classes.filter(c => Array.isArray(c.uids) && c.uids.includes(uid) && !c.left);
const addAccountClasses = (mine, classes, uid) => mine.concat(accountClasses(classes, uid).filter(c => !mine.some(m => m.id === c.id)));
const plusCover = (list, extra) => list.concat(extra.filter(c => !list.some(x => x.id === c.id)));
async function canSeeStudent(profile, student) {
  if (profile.role === 'admin') return true;
  if (profile.role !== 'teacher') return false;
  return (await classesForTeacher(profile)).some(c => inClass(c, student));
}
async function attendanceOf(id) { const a = await loadAttendance(); return a[id] || []; }
async function studentView(s) {
  const out = { record: s, profile: null, ielts: null, attendance: await attendanceOf(s.id) };
  if (s.uid) {
    const p = await getProfile(s.uid);
    if (p) out.profile = { name: p.name, email: p.email, photo: !!p.photo, about: p.about || '', goals: p.goals || '', lastActive: p.lastActive || null };
    out.ielts = await ieltsSummary(s.uid);
    try { const { summary } = await import('../lib/studyact.mjs'); out.activity = await summary(s.uid); } catch (e) { console.error('activity', e.message); }
  }
  return out;
}


/* ---------- lesson slides: content key ----------
   Slides are published encrypted (/lessons/<deck>/<n>.bin). The key is stored only wrapped with the staff and admin
   codes (content-key.json); entering one of those codes once unlocks it into Blobs, and staff then receive it signed in. */
async function unwrapKey(code) {
  const { norm } = await import('../lib/codes.mjs');
  const subtle = globalThis.crypto.subtle;
  for (const k of ['staff', 'admin']) {
    const w = ckey[k]; if (!w) continue;
    try {
      const km = await subtle.importKey('raw', new TextEncoder().encode(norm(code)), 'PBKDF2', false, ['deriveKey']);
      const kek = await subtle.deriveKey({ name: 'PBKDF2', salt: Buffer.from(w.salt, 'base64'), iterations: ckey.iterations, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const blob = Buffer.from(w.blob, 'base64');
      const raw = await subtle.decrypt({ name: 'AES-GCM', iv: blob.subarray(0, 12) }, kek, blob.subarray(12));
      return Buffer.from(raw).toString('base64');
    } catch { /* try next */ }
  }
  return null;
}
/** easy to read and type: no 0/O, 1/l */
function otp() { const A = 'abcdefghjkmnpqrstuvwxyz', D = '23456789', r = n => Array.from(globalThis.crypto.getRandomValues(new Uint32Array(n))); return r(4).map(x => A[x % A.length]).join('') + '-' + r(4).map(x => D[x % D.length]).join(''); }
async function keepLockKeys(k) {
  if (!k || !(k.ks || k.kt)) return {};
  const cur = (await S().get('lockKeys', { type: 'json' })) || {};
  if ((k.ks && k.ks !== cur.ks) || (k.kt && k.kt !== cur.kt)) await S().setJSON('lockKeys', { ...cur, ...k, at: new Date().toISOString() });
  return k;
}
async function storeKeyFrom(code) {
  const k = await unwrapKey(code);
  if (k) await S().setJSON('contentKey', { key: k, at: new Date().toISOString() });
  return k;
}
const roomName = c => 'IFAcademy-' + String(c.label || c.id).replace(/[^A-Za-z0-9]+/g, '') + '-' + Math.random().toString(36).slice(2, 8);

/* ---------- import helpers (admin) ---------- */
function splitName(full) {
  if (/[()]/.test(str(full))) return { first: str(full, 80), last: '' };
  const parts = str(full).split(/\s+/).filter(Boolean);
  return parts.length > 1 ? { first: parts.slice(0, -1).join(' '), last: parts.at(-1) } : { first: parts[0] || '', last: '' };
}
function mergeStudents(list, rows) {
  let added = 0, updated = 0;
  for (const r of rows) {
    let first = str(r.first, 80), last = str(r.last, 80);
    if (!first && !last && r.name) ({ first, last } = splitName(r.name));
    if (!first && !last) continue;
    const key = phoneKey(r.phone);
    let s = (key && key.length >= 10 && list.find(x => phoneKey(x.phone) === key)) ||
      list.find(x => `${x.first} ${x.last}`.toLowerCase() === `${first} ${last}`.toLowerCase());
    const RENAMED = Object.assign({}, ...(seed.patches || []).flatMap(p => Object.values(p.classes || {}).filter(c => c.renameFrom).map(c => ({ [c.renameFrom]: c.label }))));
    const classes = [r.classes || r.class, r.otherClasses].map(v => str(v, 300)).join(';').split(/[;,]+/).map(x => x.trim()).filter(Boolean).map(c => RENAMED[c] || c);
    if (!s) { s = { id: newId('s'), first, last, tests: [] }; list.push(s); added++; } else updated++;
    Object.assign(s, {
      first: first || s.first, last: last || s.last,
      phone: str(r.phone, 40) || s.phone || '', email: str(r.email, 120) || s.email || '',
      parent: str(r.parent, 120) || s.parent || '', parentPhone: str(r.parentPhone, 40) || s.parentPhone || '',
      birth: str(r.birth, 20) || s.birth || '', level: str(r.level, 40) || s.level || '',
      status: ({ left: 'withdrawn', paused: 'frozen', 'on hold': 'frozen', finished: 'finished' }[str(r.status, 20).toLowerCase()] || str(r.status, 20).toLowerCase() || s.status || 'active'),
      classes: classes.length ? classes : (s.classes || []), notes: str(r.notes, 1000) || s.notes || ''
    });
  }
  return { added, updated };
}
function mergeTests(list, rows) {
  let added = 0, missing = [];
  for (const r of rows) {
    const key = phoneKey(r.phone);
    let { first, last } = r.first || r.last ? { first: str(r.first), last: str(r.last) } : splitName(r.name);
    const s = (key && key.length >= 10 && list.find(x => phoneKey(x.phone) === key)) ||
      list.find(x => `${x.first} ${x.last}`.toLowerCase() === `${first} ${last}`.toLowerCase()) ||
      list.find(x => `${x.last} ${x.first}`.toLowerCase() === `${first} ${last}`.toLowerCase());
    if (!s) { missing.push(str(r.name || `${first} ${last}`, 80)); continue; }
    const t = { id: newId('t'), test: str(r.test, 120), date: str(r.date, 20), score: str(r.score, 40), max: str(r.max, 20), band: str(r.band, 10), note: str(r.note, 300) };
    if (!t.test) continue;
    s.tests = s.tests || [];
    if (!s.tests.some(x => x.test === t.test && x.date === t.date && x.score === t.score)) { s.tests.push(t); added++; }
  }
  return { added, missing: [...new Set(missing)].slice(0, 50) };
}


/* ---------- finance ledger (admin only; Blobs "school" → finance) ----------
   entry = { id, month:'YYYY-MM', date:'YYYY-MM-DD'|'', type:'income'|'expense', category, amount, note, source? }
   Marking a student paid adds a "Tuition" income entry automatically (source pay:<studentId>:<month>). */
const FIN_TYPES = new Set(['income', 'expense']);
const finDoc = async () => (await S().get('finance', { type: 'json' })) || [];
function cleanEntry(e) {
  const amount = Math.round(Math.abs(Number(String(e.amount ?? '').replace(/[^\d.,-]/g, '').replace(/,(?=\d{3}\b)/g, '').replace(',', '.'))) || 0);
  const month = /^\d{4}-\d{2}$/.test(e.month || '') ? e.month : /^\d{4}-\d{2}/.test(e.date || '') ? String(e.date).slice(0, 7) : '';
  if (!amount || !month) return null;
  return { id: e.id || newId('f'), month, date: /^\d{4}-\d{2}-\d{2}$/.test(e.date || '') ? e.date : '', type: FIN_TYPES.has(e.type) ? e.type : 'expense',
    category: str(e.category, 60) || (e.type === 'income' ? 'Other income' : 'Other'), amount, note: str(e.note, 200), ...(e.source ? { source: str(e.source, 80) } : {}), ...(e.investor ? { investor: true } : {}) };
}
async function syncTuition(before, after) {
  const was = before?.pay?.paid || {}, now = after?.pay?.paid || {};
  const add = Object.keys(now).filter(m => !was[m]), gone = Object.keys(was).filter(m => !now[m]);
  if (!add.length && !gone.length) return;
  let fin = await finDoc();
  const name = `${after.first || ''} ${after.last || ''}`.trim();
  fin = fin.filter(e => !gone.some(m => e.source === `pay:${after.id}:${m}`));
  for (const m of add) {
    const amt = Math.round(+(after.pay.amounts || {})[m] || +after.pay.fee || 0), method = (after.pay.methods || {})[m];
    if (fin.some(e => e.source === `pay:${after.id}:${m}`) || !(amt > 0)) continue;
    fin.push({ id: newId('f'), month: m, date: now[m], type: 'income', category: 'Tuition', amount: amt, note: [name, method].filter(Boolean).join(' · '), source: `pay:${after.id}:${m}` });
  }
  await S().setJSON('finance', fin);
}

/* ---------- routes ---------- */
/* IF English app progress (courses, XP, streak): kept with the account so it follows the student. */
async function appProgress(uid, method, req) {
  if (method === 'GET') return json({ progress: (await U().get(`u/${uid}/ifx`, { type: 'json' })) || null });
  if (method === 'PUT') {
    const raw = await req.text(); if (raw.length > 300000) return fail(413, 'big');
    let p; try { p = JSON.parse(raw); } catch { return fail(400, 'bad'); }
    const { saveProgress } = await import('../lib/keepsave.mjs');   // two devices at the same moment: nothing is lost
    try { await saveProgress(uid, p); } catch (e) { console.error('progress', e.cause?.message || e.message); return fail(503, 'busy'); }   // the app keeps it and sends it again
    return json({ ok: true });
  }
  return null;
}

const PDF_FILES = { 'ielts-vocabulary-bank': 'IF Academy - IELTS Vocabulary Bank.pdf', 'ielts-writing-language-bank': 'IF Academy - IELTS Writing Language Bank.pdf' };
// IF's own coursebooks (made from the IF App courses by a/coursebook/?print=1)
for (const [id, t] of [['yl-starters', 'Young Learners Starters'], ['yl-movers', 'Young Learners Movers'], ['yl-flyers', 'Young Learners Flyers'], ['teens-a2', 'A2 English for Teens'], ['ge-a1', 'General English A1'], ['ge-a2', 'General English A2'], ['ge-b1', 'General English B1'], ['ge-b2', 'General English B2'], ['ge-c1', 'General English C1'], ['ge-c2', 'General English C2']]) PDF_FILES['coursebook-' + id] = `IF Academy - ${t} Coursebook.pdf`;
function guestSig(cid, exp) {
  const k = (globalThis.Netlify?.env?.get('IFADMIN_SYNC_KEY')) || process.env.IFADMIN_SYNC_KEY || '';
  return k.length >= 32 ? createHmac('sha256', k).update('guest|' + cid + '|' + exp).digest('hex').slice(0, 32) : '';
}
function recSig(uid, exp) {
  const k = (globalThis.Netlify?.env?.get('IFADMIN_SYNC_KEY')) || process.env.IFADMIN_SYNC_KEY || '';
  return k.length >= 32 ? createHmac('sha256', k).update('rec|' + uid + '|' + exp).digest('hex').slice(0, 40) : '';
}
function actSig(uid, exp) {
  const k = (globalThis.Netlify?.env?.get('IFADMIN_SYNC_KEY')) || process.env.IFADMIN_SYNC_KEY || '';
  return k.length >= 32 ? createHmac('sha256', k).update('act|' + uid + '|' + exp).digest('hex').slice(0, 40) : '';
}
// book audio and video from the private media store; ranges for Safari, big files kept in 4 MB pieces
async function serveMedia(key, req) {
    if (!/^[\w./-]{1,200}$/.test(key) || key.includes('..')) return failM(400, 'name');
    const st = getStore({ name: 'media', consistency: 'strong' });
    const ext = key.split('.').pop(), type = { webp: 'image/webp', json: 'application/json', mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'video/mp4' }[ext] || 'application/octet-stream';
    const hd = { 'Content-Type': type, 'Cache-Control': 'private, max-age=86400', 'X-Robots-Tag': 'noindex', 'Accept-Ranges': 'bytes' };
    // audio and video are played in ranges (Safari needs them); a big file is kept in 4 MB pieces, and a reply never
    // crosses a piece, so every answer stays under the 6 MB function limit
    const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
    let buf = await st.get(key, { type: 'arrayBuffer' }), size, base = 0, cs;
    if (buf) size = buf.byteLength;
    else {
      const m = await st.get(key + '~meta', { type: 'json' }); if (!m) return failM(404, 'missing');
      size = m.size; cs = m.cs;
      let a0 = rg && rg[1] !== '' ? +rg[1] : rg && rg[2] !== '' ? Math.max(0, size - +rg[2]) : 0, i = Math.floor(a0 / cs);
      buf = await st.get(key + '~' + i, { type: 'arrayBuffer' }); if (!buf) return failM(404, 'missing');
      base = i * cs;
    }
    if (!rg && base === 0 && buf.byteLength === size) return new Response(buf, { headers: hd });
    let a = rg && rg[1] !== '' ? +rg[1] : rg && rg[2] !== '' ? Math.max(0, size - +rg[2]) : 0;
    let b = rg && rg[1] !== '' && rg[2] !== '' ? +rg[2] : size - 1;
    if (a >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    b = Math.min(b, size - 1, base + buf.byteLength - 1, a + 4 * 1024 * 1024 - 1);
    return new Response(buf.slice(a - base, b - base + 1), { status: 206, headers: { ...hd, 'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': String(b - a + 1) } });
  }
function MEDIA_KEY_OK(key) { return /^(lessons\/[\w-]+\/audio\.json|lessons\/[\w-]+\/(g\d{1,2}|bk|q2)\/\d{1,3}(-\d{1,3})?\.webp|lessons\/[\w-]+\/q2\/steps\.json|(ef|ff|ket|pet|flyers|kids|teens)\/[\w./-]+|graded\/[\w-]+\.mp3)$/.test(key) && !key.includes('..'); }
function failM(code, why) { return new Response(JSON.stringify({ error: why }), { status: code, headers: { 'Content-Type': 'application/json' } }); }
function mediaSig(key, exp) {
  const k = (globalThis.Netlify?.env?.get('IFADMIN_SYNC_KEY')) || process.env.IFADMIN_SYNC_KEY || '';
  return k.length >= 32 ? createHmac('sha256', k).update('media|' + key + '|' + exp).digest('hex').slice(0, 32) : '';
}
function pdfSig(id, exp) {
  const k = (globalThis.Netlify?.env?.get('IFADMIN_SYNC_KEY')) || process.env.IFADMIN_SYNC_KEY || '';
  return k.length >= 32 ? createHmac('sha256', k).update('pdf|' + id + '|' + exp).digest('hex').slice(0, 32) : '';
}
async function pdfResponse(id) {
  let bytes = null;
  for (const base of [process.cwd(), process.env.LAMBDA_TASK_ROOT || '', '/var/task']) {
    try { bytes = await readFile(join(base, 'netlify/files/pdf', id + '.pdf')); break; } catch {}
  }
  if (!bytes) return Response.json({ error: 'missing' }, { status: 404 });
  return new Response(bytes, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${PDF_FILES[id]}"`, 'Cache-Control': 'private, no-store' } });
}
/** School-made logins (login = phone number, one-time password) for IF Admin students; reset = new password. Also used by the IF Admin sync API. */
export async function makeLogins(sids, reset, send) {
  const want = new Set((sids || []).slice(0, 12));
  const list = await doc('students'), L = (await S().get('logins', { type: 'json' })) || {};
  const dir = (await U().get('directory', { type: 'json' })) || {};
  const used = new Set(Object.values(L).map(l => l.login));
  const done = [], errors = [], sent = [], noBot = [];
  const tell = async (st, uid) => { if (!send) return; const x = await sendLogin({ sid: st.id, uid, login: L[st.id].login, pw: L[st.id].pw }); (x === 'sent' ? sent : noBot).push(st.id); };
  for (const st of list.filter(x => want.has(x.id) && !/withdrawn|finished/i.test(x.status || ''))) {   // students who left never get a login
    try {
      const pw = otp();
      if (reset) {
        const uid2 = st.uid || L[st.id]?.uid; if (!uid2) throw new Error('no account');
        if (await notStudent(uid2)) throw new Error('not a student account');
        await idAdmin.updateUser(uid2, { password: pw });
        const pr = await getProfile(uid2); if (pr && pr.mustChange) { delete pr.mustChange; await U().setJSON(`u/${uid2}/profile`, pr); }   // permanent password (director, 23 Dec 2026)
        await adoptBot(st.id, uid2);
        L[st.id] = { ...(L[st.id] || {}), uid: uid2, login: L[st.id]?.login || String(dir[uid2]?.email || '').replace(/@students\.intellectfirst\.com$/, ''), pw, at: new Date().toISOString(), changed: null };
        done.push(st.id); await tell(st, uid2); continue;
      }
      if (st.uid) continue;                                            // already has an account
      if (unlinkedMatch(st, dir)) throw new Error('has an account that is not linked');
      let base = phoneKey(st.phone); if (base.length < 10) base = 'if' + st.id.replace(/[^a-z0-9]/gi, '').toLowerCase();
      let login = base, n = 2; while (used.has(login)) login = `${base}-${n++}`;  // brothers and sisters can share a parent's phone
      const email = `${login}@students.intellectfirst.com`;
      let u;
      try { u = await idAdmin.createUser({ email, password: pw, data: { user_metadata: { full_name: `${st.first} ${st.last}`.trim() } } }); }
      catch (e) {   // made before, but the link was lost: find it and set a new password
        const all = await idAdmin.listUsers({ perPage: 1000 }); u = all.find(x => x.email === email); if (!u) throw e;
        await idAdmin.updateUser(u.id, { password: pw });
      }
      used.add(login);
      const name = `${st.first} ${st.last}`.trim();
      await putProfile(u.id, { name, email, phone: st.phone || '', role: 'student', since: new Date().toISOString(), studentId: st.id, made: 'school', ...(st.status === 'withdrawn' ? { alumni: true, classChoice: 'IF Alumni' } : {}) });
      st.uid = u.id;
      await adoptBot(st.id, u.id);
      L[st.id] = { uid: u.id, login, pw, at: new Date().toISOString() };
      done.push(st.id); await tell(st, u.id);
    } catch (e) { console.error('login', st.id, e); errors.push({ sid: st.id, error: String(e.message || e).slice(0, 120) }); }
  }
  await saveStudents(list);
  await S().setJSON('logins', L);
  return { done, errors, sent, noBot };
}
export default async (req) => {
  await runMigrations();
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api\/school\/?/, '').replace(/\/$/, '');
  const method = req.method;

  // the QR code on a payment receipt: shows whether the receipt is real (no sign-in; the link carries a check code)
  if (path.startsWith('rcpt/') && method === 'GET') {
    const { verifyPage } = await import('../lib/payreceipt.mjs');
    return new Response(await verifyPage(decodeURIComponent(path.slice(5)), url.searchParams.get('k') || ''), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  }
  // private media store (director, 8 Dec 2026): book pages and book audio for IF Classroom live in Netlify Blobs, never in
  // the public repository. Upload: PUT /api/school/media-up/<path> with the x-media-token header (MEDIA_UPLOAD_TOKEN, a
  // Netlify environment variable). Reading: GET /api/school/media/<path>, for the people who may open lesson materials.
  if (path.startsWith('media-up/') && method === 'PUT') {
    const tok = (globalThis.Netlify?.env?.get('MEDIA_UPLOAD_TOKEN')) || process.env.MEDIA_UPLOAD_TOKEN || '';
    const got = req.headers.get('x-media-token') || '';
    const { timingSafeEqual } = await import('node:crypto');
    if (!tok || tok.length < 24 || got.length !== tok.length || !timingSafeEqual(Buffer.from(got), Buffer.from(tok))) return new Response('no', { status: 403 });
    return mediaPut(path.slice(9), url, req);
  }
  if (path === 'books' && method === 'GET') return json({ books: await doc('books') });

  // personal QR sign-in: /api/school/qr/<code> keeps this device signed in to the child's account; qr/out signs it out
  if (path.startsWith('qr/') && method === 'GET') {
    const code = path.slice(3), secure = '; Path=/; HttpOnly; Secure; SameSite=Lax';
    if (code === 'out') return new Response(null, { status: 302, headers: { Location: '/app/', 'Set-Cookie': `${DEV_COOKIE}=; Max-Age=0` + secure } });
    let q = await qrLookup(code), go = (q && q.go) || '/app/';
    if (q && q.once) {   // a one-time browser link from the bot: 10 minutes, one opening (then this device keeps the sign-in)
      if (q.used || !(q.exp > Date.now())) q = null;
      else await useBrowserLink(code, q);
    }
    if (!q) { const c = await claimQr(code, putProfile); if (c) { q = c; go = c.go; } }   // a child's QR made before the account: the first scan creates it
    if (!q) return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font:18px system-ui;padding:32px;text-align:center"><h2>This QR code no longer works</h2><p>Please ask your teacher at IF Academy for a new one.</p><p>Этот QR-код больше не действует. Попросите у учителя новый.</p>', { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    return new Response(null, { status: 302, headers: { Location: go, 'Set-Cookie': `${DEV_COOKIE}=${code}; Max-Age=31536000` + secure, 'Cache-Control': 'no-store' } });
  }

  // a student's study report for the parents: a private signed link made by the school (no account needed)
  if (path === 'report' && method === 'GET') {
    const u = url.searchParams.get('u') || '', e = +url.searchParams.get('e') || 0, sg = url.searchParams.get('s') || '';
    if (!/^[\w-]{6,80}$/.test(u) || e < Date.now() || !actSig(u, e) || sg !== actSig(u, e)) return fail(403, 'link');
    const p = await getProfile(u); if (!p) return fail(404, 'missing');
    const { summary } = await import('../lib/studyact.mjs');
    return Response.json({ name: String(p.name || '').split(/\s+/)[0] || 'Student', until: e, activity: await summary(u) }, { headers: { 'Cache-Control': 'private, no-store' } });
  }

  // Forgot password through the Telegram bot (director, 17 Dec 2026): school-made logins (phone@students.intellectfirst.com)
  // have no mailbox, and Netlify's reset emails often land in spam. POST recover {who: email or phone} sends a 30-minute,
  // one-use link to the Telegram chat already linked to that account; opening it sets a one-time password (shown once),
  // and the normal "choose your own password" screen follows at sign-in. The answer never says whether an account exists.
  if (path === 'recover' && method === 'POST') {
    const b = await req.json().catch(() => ({})), who = String(b.who || '').trim().toLowerCase().slice(0, 120);
    if (who.length < 5) return fail(400, 'who');
    const rk = 'rec/n/' + createHmac('sha256', 'rec').update(who).digest('hex').slice(0, 24), hr = Math.floor(Date.now() / 3600e3);
    const rn = (await S().get(rk, { type: 'json' }).catch(() => null)) || {};
    if (rn.h === hr && rn.n >= 3) return json({ ok: true });
    await S().setJSON(rk, { h: hr, n: rn.h === hr ? rn.n + 1 : 1 });
    const dir = (await U().get('directory', { type: 'json' })) || {}, links = await getLinks();
    const mail = who.includes('@') && !/@students\.intellectfirst\.com$/.test(who) ? who : '';
    const head = mail ? '' : who.split('@')[0].replace(/\s+/g, ''), m = head.match(/^(.*\d.*)(-[2-9])$/);
    const key = mail ? '' : (/^if/.test(head) ? head.replace(/[^a-z0-9]/g, '') : phoneKey(m ? m[1] : head)), tail = m ? m[2] : '';
    const hits = Object.entries(dir).filter(([, d]) => {
      const em = String(d.email || '').toLowerCase();
      if (mail) return em === mail;
      if (!key || key.length < 6) return false;
      return em === `${key}${tail}@students.intellectfirst.com` || (!tail && key.length >= 10 && phoneKey(d.phone) === key);
    }).map(([u]) => u);
    // "reset with my Telegram number" (director, 17 Dec 2026): the number the chat was connected with, or the student's or
    // parent's number on the school record (that is how older chats were connected)
    if (!mail && !tail && key.length >= 10) {
      const ph = phoneHash(key);
      for (const [u, l] of Object.entries(links)) if (l.ph && l.ph === ph && !u.includes(':')) hits.push(u);
      for (const st of (await doc('students')).filter(x => x.uid && (phoneKey(x.phone) === key || phoneKey(x.parentPhone) === key))) hits.push(st.uid);
    }
    // a student known only from the bot ('sid:…') who has a website login too: that login is reset, in the same chat
    const sidOf = u => u.startsWith('sid:') ? u.slice(4) : dir[u]?.studentId, realOf = u => u.startsWith('sid:') ? (Object.entries(dir).find(([k, d]) => !k.startsWith('sid:') && d.studentId === u.slice(4)) || [u])[0] : u;
    for (const l of Object.keys(links)) if (l.startsWith('sid:') && !mail && key.length >= 10 && links[l].ph === phoneHash(key)) hits.push(l);
    hits.splice(0, hits.length, ...[...new Set(hits.filter(u => !u.startsWith('tid:')).map(realOf))].slice(0, 4));
    // our own reset email (17 Dec 2026): Netlify's reset emails do not arrive. Sent through Resend when RESEND_API_KEY is set
    // (sender RESEND_FROM, e.g. "IF Academy <no-reply@intellectfirst.com>", a domain verified in Resend).
    const rkey = (globalThis.Netlify?.env?.get('RESEND_API_KEY')) || process.env.RESEND_API_KEY || '';
    if (mail && rkey) for (const u of hits) {
      const e = Math.floor(Date.now() / 1000) + 1800, sg = recSig(u, e); if (!sg) break;
      const link = `${url.origin}/api/school/recover-ok?u=${encodeURIComponent(u)}&e=${e}&s=${sg}`;
      const from = (globalThis.Netlify?.env?.get('RESEND_FROM')) || process.env.RESEND_FROM || 'IF Academy <no-reply@intellectfirst.com>';
      const html = `<div style="font:16px/1.5 Arial,sans-serif;color:#13233f;max-width:520px"><h2 style="font-family:Georgia,serif">IF Academy · password reset</h2><p>Press the button within 30 minutes to get a new permanent password. Save it; you can change it in My account.</p><p>Нажмите кнопку в течение 30 минут, чтобы получить новый постоянный пароль. Сохраните его; изменить его можно в «Мой аккаунт».</p><p><a href="${link}" style="display:inline-block;background:#13233f;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none">Get a new password / Получить новый пароль</a></p><p style="color:#667">If you did not ask for this, ignore this email. / Если вы не запрашивали сброс, просто игнорируйте это письмо.</p></div>`;
      await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${rkey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [mail], subject: 'IF Academy: reset your password / сброс пароля', html }) }).catch(e => console.error('reset email', e));
    }
    for (const u of hits) {
      const lk = chatOf(links, u, sidOf(u)); if (!lk) continue;
      const e = Math.floor(Date.now() / 1000) + 1800, sg = recSig(u, e); if (!sg) break;
      const ru = (lk.lang || 'ru') !== 'en', link = `${url.origin}/api/school/recover-ok?u=${encodeURIComponent(u)}&e=${e}&s=${sg}`;
      await tgSend(lk.chatId, ru ? '🔑 Сброс пароля на сайте IF Academy. Нажмите кнопку в течение 30 минут, чтобы получить новый постоянный пароль. Если вы не просили сброс, просто ничего не делайте.' : '🔑 IF Academy password reset. Press the button within 30 minutes to get a new permanent password. If you did not ask for this, do nothing.',
        { reply_markup: { inline_keyboard: [[{ text: ru ? 'Получить новый пароль' : 'Get a new password', url: link }]] } }).catch(() => {});
    }
    return json({ ok: true });
  }
  if (path === 'recover-ok' && method === 'GET') {
    const u = url.searchParams.get('u') || '', e = +url.searchParams.get('e') || 0, sg = url.searchParams.get('s') || '';
    const page = (h, body) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>IF Academy</title><body style="font:18px system-ui;padding:28px;max-width:520px;margin:auto;text-align:center;color:#13233f"><h2>${h}</h2>${body}</body>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
    const want = /^(sid:)?[\w-]{2,80}$/.test(u) && e * 1000 > Date.now() ? recSig(u, e) : '';
    if (!want || sg.length !== want.length || !timingSafeEqual(Buffer.from(sg), Buffer.from(want))) return page('This link no longer works', '<p>Ask for a new one on the sign-in page: “Forgot password?”</p><p>Ссылка больше не действует. Запросите новую на странице входа.</p>');
    const used = 'rec/used/' + sg;
    if (await S().get(used)) return page('This link was already used', '<p>Ask for a new one on the sign-in page.</p><p>Ссылка уже использована. Запросите новую на странице входа.</p>');
    await S().set(used, '1');
    // the new password is permanent (director, 23 Dec 2026) and is also sent to the person's chat with the bot, to save
    let pw = '', login = '', uid0 = u, sid0 = '';
    if (u.startsWith('sid:')) {   // only the bot so far: make the website login now
      sid0 = u.slice(4); const r = await makeLogins([sid0]), l = ((await S().get('logins', { type: 'json' })) || {})[sid0];
      if (!r.done.includes(sid0) || !l) return page('Ask your teacher', '<p>We could not make a login automatically. Please ask IF Academy.</p><p>Не удалось создать логин. Напишите, пожалуйста, в IF Academy.</p>');
      pw = l.pw; login = l.login; uid0 = l.uid;
    } else {
      pw = otp(); await idAdmin.updateUser(u, { password: pw });
      const pr = await getProfile(u), dir = (await U().get('directory', { type: 'json' })) || {}, em = String(dir[u]?.email || pr?.email || '');
      if (pr && pr.mustChange) { delete pr.mustChange; await U().setJSON(`u/${u}/profile`, pr); }
      login = /@students\.intellectfirst\.com$/.test(em) ? em.split('@')[0] : em; sid0 = pr?.studentId || '';
      if (sid0 && pr.role === 'student') { await adoptBot(sid0, u); const L = (await S().get('logins', { type: 'json' })) || {}; if (L[sid0]) { L[sid0] = { ...L[sid0], pw, at: new Date().toISOString(), changed: null }; await S().setJSON('logins', L); } }
    }
    await sendLogin({ sid: sid0, uid: uid0, login, pw }).catch(() => {});
    const esc2 = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    return page('Your new password', `<p>Login / Логин:<br><b style="font-size:22px">${esc2(login)}</b></p><p>Password / Пароль:<br><b style="font-size:26px;letter-spacing:1px">${pw}</b></p><p>Save it: this password is permanent. We also sent it to your chat with the bot.<br>Сохраните его: пароль постоянный. Мы также отправили его в ваш чат с ботом.</p><p><a href="/me/#/login" style="display:inline-block;background:#13233f;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none">Sign in / Войти</a></p>`);
  }

  // Guest link for a live lesson (director, 17 Dec 2026): /call/?g=<class>.<expiry>.<sig>, made by the teacher in the room.
  // Signed-in people can open the normal room; anyone else types a name and joins the video only (IF Call), never the slides,
  // chat or files. Nobody is signed out. The link works for 24 hours.
  if ((path === 'guest/info' || path === 'guest/join') && (method === 'GET' || method === 'POST')) {
    const g = String(url.searchParams.get('g') || ''), mm = g.match(/^([\w-]{1,80})\.([\w-]{4,80})\.(\d{10})\.([a-f0-9]{32})$/);
    const want = mm && +mm[3] * 1000 > Date.now() ? guestSig(mm[1] + '|' + mm[2], mm[3]) : '';
    if (!want || !timingSafeEqual(Buffer.from(mm[4]), Buffer.from(want))) return fail(410, 'link');
    const c = (await doc('classes')).find(x => x.id === mm[1]) || { id: mm[1], label: 'IF Academy lesson' }; c.meet = mm[2];
    if (path === 'guest/info') return json({ label: c.label || 'IF Academy lesson', classId: c.id, until: +mm[3] * 1000 });
    if (method !== 'POST') return fail(405, 'post');
    const b = await req.json().catch(() => ({})), name = String(b.name || '').replace(/[<>\r\n]/g, '').trim().slice(0, 40);
    if (name.length < 2) return fail(400, 'name');
    const gid = 'guest-' + randomUUID().slice(0, 12), ch = 'live:class:' + c.meet;
    const token = ablyToken(gid, { [ch + ':rtc']: ['publish', 'subscribe', 'presence'] });
    if (!token) return fail(503, 'live');
    return json({ label: c.label || 'IF Academy lesson', channel: ch, token, id: gid, name: name + ' (guest)', rtc: rtcConfig(gid) });
  }

  // student feedback approved by the director (homepage)
  if (path === 'feedback/public' && method === 'GET') return Response.json({ feedback: await publicFeedback(), results: await publicResults() }, { headers: { 'Cache-Control': 'public, max-age=120' } });
  // classes for the registration form (names and times only)
  if (path === 'classes' && method === 'GET') {
    const cl = hidePrivate(await doc('classes'), null).filter(c => !c.left);   // closed classes are not offered at sign-up
    // anyone can read this list: individual lessons carry the student's name, so they are one entry without name, id or time (director, 28 Dec 2026)
    const one = c => /individual|индив|\(pv\)/i.test(c.label || '') || /^c-(pv|ind)/.test(c.id || '') || ['private', 'individual'].includes(c.kind) || !!c.uids?.length;
    return json({ classes: [...cl.filter(c => !one(c)).map(c => ({ id: c.id, label: c.label, schedule: c.schedule || '', kind: c.kind || '' })), { id: 'individual', label: 'Individual lessons', schedule: '', kind: 'individual' }, { id: 'alumni', label: 'IF Alumni', schedule: 'Former students who finished their course', kind: 'alumni' }], membership: await membership() });
  }
  /* the public class catalogue (/a/class-catalog/): group classes only, from the live timetable (director, 3 Dec 2026).
     Individual and private lessons are never listed; no student names. */
  if (path === 'catalog' && method === 'GET') {
    const { parseSchedule } = await import('../lib/bot-core.mjs');
    const [all, teachers, books] = await Promise.all([doc('classes'), doc('teachers'), doc('books')]);
    const cl = hidePrivate(all, null).filter(c => !c.left && !/individual|индив|\(pv\)/i.test(c.label || '') && !/^c-(pv|ind)/.test(c.id) && c.kind !== 'private');
    const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], out = [];
    for (const c of cl) {
      const t = teachers.find(x => x.id === c.teacherId), bk = (books || []).find(b => b.id === c.bookId);
      for (const sl of parseSchedule(c.schedule)) if (sl.start) out.push({ className: c.label, dayOfWeek: DN[sl.dow], startTime: sl.start, endTime: sl.end || '', teacherName: t ? t.name : '', room: c.room || '', book: bk ? bk.title : '' });
    }
    return new Response(JSON.stringify({ updated: new Date().toISOString(), classes: out }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' } });
  }
  // new self-registered accounts: skip the email-confirmation step (students rarely open that email)
  if (path === 'confirm' && method === 'POST') {
    const b = await req.json().catch(() => ({}));
    try {
      const u = await idAdmin.getUser(str(b.id, 80));
      const made = Date.parse(u.createdAt || u.created_at || 0);
      if (!u || String(u.email).toLowerCase() !== str(b.email, 200).toLowerCase() || !(Date.now() - made < 15 * 60000)) return fail(403, 'no');
      await idAdmin.updateUser(u.id, { confirm: true });
      return json({ ok: true });
    } catch (e) { console.error('confirm', e); return fail(400, 'no'); }
  }
  // keys typed on any device are checked against keys.json before they are kept
  if (path === 'lockkeys' && method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const got = await keepLockKeys(await verifyLockKeys(b));
    return json({ ok: !!(got.ks || got.kt) });
  }
  // any IF Academy code (student code, staff code, website class/staff code) opens the locked pages on this device
  if (path === 'lockcode' && method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const own = await lockKeysFromCode(b.code);
    if (own) { await keepLockKeys(own); return json({ ...own, role: own.kt ? 'teacher' : 'student' }); }
    const role = await roleForCode(b.code);
    if (!role) return fail(403, 'code');
    const k = (await S().get('lockKeys', { type: 'json' })) || {};
    if (!k.ks) return fail(503, 'not-ready');
    return json(isStaff(role) && k.kt ? { ks: k.ks, kt: k.kt, role: 'teacher' } : { ks: k.ks, role: 'student' });
  }

  // signed upload link (see media-up-sign)
  if (path.startsWith('media-put/') && method === 'PUT' && /^\d+\.[a-f0-9]{32}$/.test(url.searchParams.get('s') || '')) {
    const key = path.slice(10), [exp, sig] = url.searchParams.get('s').split('.');
    if (!MEDIA_KEY_OK(key)) return new Response('bad name', { status: 400 });
    if (+exp < Date.now() / 1000) return fail(410, 'expired');
    const want = mediaSig('put|' + key, exp);
    if (!want || !timingSafeEqual(Buffer.from(want), Buffer.from(sig))) return fail(403, 'link');
    return mediaPut(key, url, req);
  }
  // signed media link (see media-sign): works without the sign-in, for the Telegram Mini App's players
  if (path.startsWith('media/') && method === 'GET' && !isClip(path.slice(6)) && /^\d+\.[a-f0-9]{32}$/.test(url.searchParams.get('s') || '')) {
    const key = path.slice(6), [exp, sig] = url.searchParams.get('s').split('.');
    if (+exp < Date.now() / 1000) return fail(410, 'expired');
    const want = mediaSig(key, exp);
    if (!want || !timingSafeEqual(Buffer.from(want), Buffer.from(sig))) return fail(403, 'link');
    return serveMedia(key, req);
  }
  // the private files of a release: only files listed by fingerprint in lib/release-list.mjs are taken (lib/release-files.mjs)
  if (path.startsWith('release/')) return method === 'PUT' ? (await import('../lib/release-files.mjs')).releaseFile(path.slice(8), req) : fail(405, 'method');
  if (path === 'material-delivery' || path.startsWith('material-delivery/')) return (await import('../lib/material-batch.mjs')).delivery(path.slice(18), method, req, url);   // the one approved release of booklets and keys
  // signed link to a booklet, worksheet or answer key (10 minutes), made by material/<name>?link=1 below
  if (path.startsWith('mat/') && method === 'GET') {
    const M = await import('../lib/materials.mjs'), mat = M.checkSigned(path);
    if (!mat || (await matScope(mat.uid, await getProfile(mat.uid), mat))) return fail(403, 'link');
    return M.send(mat.id);
  }
  // which store this copy of the site uses for booklets and keys: 'materials' or, on a test version, 'materials-preview'
  if (path === 'material-store' && method === 'GET') return json({ store: (await import('../lib/materials.mjs')).storeName() });
  // signed PDF link (10 minutes): Telegram's own downloader fetches it without the site's sign-in cookie
  const sdl = path.match(/^dl\/([a-z0-9-]+)\/(\d+)\.([a-f0-9]{32})\.pdf$/);
  if (sdl && method === 'GET') {
    const [, id, exp, sig] = sdl;
    if (!PDF_FILES[id] || +exp < Date.now() / 1000) return fail(410, 'expired');
    const want = pdfSig(id, exp);
    if (!want || !timingSafeEqual(Buffer.from(want), Buffer.from(sig))) return fail(403, 'link');
    return pdfResponse(id);
  }

  // Re-sealing edited slide images (director, 3 Dec 2026): while a staff member has opened a short window (admin/seal-open),
  // POST a webp here and get it back encrypted with the slide key, ready to publish as /lessons/<deck>/<n>.bin.
  // The key never leaves the server; outside the window this answers 403.
  if (path === 'seal' && method === 'POST') {
    const w = (await S().get('sealOpen', { type: 'json' })) || {};
    if (!(w.until > Date.now()) || (w.left | 0) <= 0) return fail(403, 'closed');
    const buf = new Uint8Array(await req.arrayBuffer());
    if (!buf.length || buf.length > 3e6 || String.fromCharCode(...buf.subarray(8, 12)) !== 'WEBP') return fail(400, 'webp');
    const k = await S().get('contentKey', { type: 'json' }); if (!k?.key) return fail(503, 'key');
    const subtle = globalThis.crypto.subtle, key = await subtle.importKey('raw', Buffer.from(k.key, 'base64'), 'AES-GCM', false, ['encrypt']);
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, key, buf));
    w.left = (w.left | 0) - 1; await S().setJSON('sealOpen', w);
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
    return new Response(out, { headers: { 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store' } });
  }

  let user = await tgAccount(req);   // inside the Telegram bot (Mini App): signed in through the bot connection
  if (!user) {
    let fresh = null; try { fresh = await refreshSession(); } catch {}   // an expired 1-hour token is renewed from the refresh cookie: people stay signed in
    try { user = await getUser(); } catch { user = null; }
    if (!user && fresh) user = await userFromToken(fresh);
    if (!user && method === 'GET' && path.startsWith('media/') && isClip(path.slice(6))) { const t = ticketUid(req); if (t) user = { id: t, telegram: true }; }   // Telegram's video player
  }
  if (!user) return fail(401, 'signin', req.tgWhy ? { tg: req.tgWhy } : {});
  const uid = user.id;
  let profile = await getProfile(uid);
  // an investor account: the read-only summary, and its own name for the sign-in page. Nothing else, and never a write.
  if (isInvestor(profile)) {
    if (method !== 'GET' || profile.disabled) return fail(403, 'investor');
    if (path === 'me') return json({ user: { id: uid, email: profile.email || '', name: profile.name || '' }, profile: { role: 'investor', name: profile.name || '' }, access: tier(profile) });
    if (path !== 'investor') return fail(403, 'investor');
    const { investorData, investorView } = await import('../lib/investor.mjs');
    return Response.json(investorView(await investorData(), uid, profile), { headers: { 'Cache-Control': 'private, no-store' } });
  }
  if (await ensureTrial(uid, profile)) await putProfile(uid, profile);   // free accounts made before the trial existed

  // book audio and video from the director's own sign-in (12 Dec 2026): the same store as media-up, without the key;
  // only the director, and only lesson audio maps and book media folders
  if (path.startsWith('media-admin/') && method === 'PUT') {
    if (!(profile && profile.role === 'admin' && profile.teacherId === 't-abdoulie')) return fail(403, 'role');
    const key = path.slice(12);
    if (!MEDIA_KEY_OK(key)) return new Response('bad name', { status: 400 });
    return mediaPut(key, url, req);
  }
  // upload links (13 Dec 2026): the director's sign-in asks for links that let one upload each named file for 3 hours,
  // so a long upload can run from a script without a browser holding the sign-in
  if (path === 'media-up-sign' && method === 'POST') {
    if (!(profile && profile.role === 'admin' && profile.teacherId === 't-abdoulie')) return fail(403, 'role');
    let b = {}; try { b = await req.json(); } catch {}
    const exp = Math.floor(Date.now() / 1000) + 3 * 3600, out = {};
    for (const k of (Array.isArray(b.keys) ? b.keys : []).slice(0, 3000)) if (typeof k === 'string' && MEDIA_KEY_OK(k)) { const g = mediaSig('put|' + k, exp); if (g) out[k] = exp + '.' + g; }
    return json({ s: out });
  }
  // Business Intelligence (/bi/): the director only. GET = the figures; POST bi/sync = copy them to the analytics mirror now
  if (path === 'bi' || path === 'bi/sync') {
    if (!(profile && profile.role === 'admin' && profile.teacherId === 't-abdoulie')) return fail(403, 'role');
    const BI = await import('../lib/bi.mjs');
    if (path === 'bi/sync' && method === 'POST') return Response.json(await BI.syncMirror(), { headers: { 'Cache-Control': 'private, no-store' } });
    if (path === 'bi' && method === 'GET') {
      const { inv, rows } = await BI.biRows();
      return Response.json({ updated: inv.updated, today: inv.today, current: inv.current, payMonth: inv.payMonth, groupMonth: inv.groupMonth, outlook: inv.outlook,
        ...rows, availability: BI.AVAILABILITY, mirror: { ready: BI.mirrorReady(), last: await BI.lastSync() } }, { headers: { 'Cache-Control': 'private, no-store' } });
    }
    return fail(405, 'method');
  }

  // the investor dashboard (/investor/), full figures: the director only (investor accounts are answered above, with less)
  if (path === 'investor' && method === 'GET') {
    // the manager (an admin account that is not the director) never sees school finance or profit (director, 23 Dec 2026)
    if (!isDirector(profile)) return fail(403, 'role');
    const { investorData } = await import('../lib/investor.mjs');
    return Response.json(await investorData({ director: true }), { headers: { 'Cache-Control': 'private, no-store' } });
  }
  if (path === 'me' && method === 'GET') {
    // Alumni year and leavers' month: dates are stamped the first time they apply, so every page sees the same access
    if (profile && profile.role === 'student') {
      let ch = false;
      if (profile.track === 'alumni' && !profile.alumniUntil) { profile.alumniUntil = new Date(Date.now() + 365 * 864e5).toISOString(); ch = true; }
      if (profile.studentId && profile.track !== 'alumni') {
        const st = (await doc('students')).find(x => x.id === profile.studentId);
        // paused or left in IF Admin → limited access (IF Alumni and the director's individual students are not affected)
        const lim = !st || profile.alumni || profile.track === 'private' ? '' : st.status === 'withdrawn' ? 'left' : st.status === 'frozen' ? 'paused' : '';
        if ((profile.limited || '') !== lim) { if (lim) { profile.limited = lim; profile.limitedFrom = new Date().toISOString(); } else { delete profile.limited; delete profile.limitedFrom; } ch = true; }
        if (profile.leftUntil) { delete profile.leftUntil; ch = true; }
      }
      if (ch) await putProfile(uid, profile);
    }
    // a free account whose phone is in the school records becomes that student's account (full access, no trial countdown)
    if (profile && profile.role === 'guest' && !profile.studentId && profile.phone) {
      const np = await linkByPhone(uid, { ...profile });
      if (np.studentId) { profile = np; await putProfile(uid, profile); }
    }
    // a child's QR account follows its entry in IF_QR_ACCOUNTS: the director can change the courses later
    if (user.device && profile && profile.via === 'qr') {
      const ck = (req.headers.get('cookie') || '').match(/(?:^|;\s*)if_dev=([\w-]{16,64})/), x = ck && pendingQr(ck[1]);
      if (x && Array.isArray(x.st) && JSON.stringify(x.st) !== JSON.stringify(profile.study || [])) { profile.study = x.st.slice(0, 8); if (x.lv) profile.level = String(x.lv).slice(0, 40); await putProfile(uid, profile); }
    }
    // free access earned by activity (from January 2027): last month's result is stamped once a month, this month's shown live
    let actNow = null;
    if (profile && profile.role === 'student') {
      const AS = await import('../lib/activity-score.mjs'), s0 = profile.studentId ? (await doc('students')).find(x => x.id === profile.studentId) : null;
      if (await AS.stampActivity(profile, s0, uid)) await putProfile(uid, profile);
      if (s0) { const r = await AS.activityOf(s0, AS.thisMonth(), { uid }); actNow = { ...r, need: AS.ACT_NEED, from: AS.ACT_FROM, last: profile.act || null }; }
    }
    const out = { user: { id: uid, email: user.email, name: profile?.name || user.name || '' }, profile, access: tier(profile), ...(await matFlags(uid, profile)), membership: await membership(), ...(actNow ? { activity: actNow } : {}) };
    if (profile?.studentId) {
      const s = (await doc('students')).find(x => x.id === profile.studentId);
      const all = await doc('classes'), classes = addAccountClasses(all.filter(c => inClass(c, s)), all, uid);
      out.student = publicStudent(s); out.classes = classes; out.attendance = await attendanceOf(profile.studentId);
      out.homework = forClasses(await loadHomework(), classes.map(c => c.id), { past: 14 }).map(h => forStudent(h, profile.studentId));
    }
    // the director's private students without an IF Admin record: their own class (by account), so IF App and IF Classroom
    // know their course (e.g. an individual IELTS class opens the IELTS slides)
    if (profile && !profile.studentId && profile.role === 'student' && profile.track === 'private') out.classes = accountClasses(await doc('classes'), uid);
    if (profile && isStaff(profile.role)) out.teaching = await classesForTeacher(profile);
    if (profile) out.ielts = await ieltsSummary(uid);
    // owner-only tiles on the IF Apps hub (IF Audiobooks): sent to the director's own account and to nobody else
    { const { ownerApps } = await import('../lib/owner-apps.mjs'); const oa = ownerApps(profile); if (oa) out.ownerApps = oa; }
    out.teachers = (await doc('teachers')).map(t => ({ id: t.id, name: t.name, photoUid: t.uid || null }));
    out.books = await doc('books');
    // a device signed in by a personal QR code stays signed in: each visit renews the year-long cookie
    const dk = user.device && (req.headers.get('cookie') || '').match(/(?:^|;\s*)if_dev=([\w-]{16,64})/);
    if (dk) return Response.json(out, { headers: { 'Cache-Control': 'no-store', 'Set-Cookie': `${DEV_COOKIE}=${dk[1]}; Max-Age=31536000; Path=/; HttpOnly; Secure; SameSite=Lax` } });
    return json(out);
  }

  if (path === 'activate' && method === 'POST') {
    // a code is optional: with a code (or a phone number found in the school records) the account gets full access at once;
    // without one, school/individual students wait for approval on a free account, and outside learners start free
    const b = await req.json().catch(() => ({}));
    const code = str(b.code, 60);
    const role = code ? await roleForCode(code) : null;
    if (code && !role) return fail(403, 'code');
    const priv = role && await isPrivateCode(code);
    let track = TRACKS.includes(b.track) ? b.track : (b.classChoice === 'IF Alumni' ? 'alumni' : role ? 'if' : 'outside');
    if (priv) track = 'private';
    const want = role || 'guest';
    const finalRole = profile?.role && RANK[profile.role] > RANK[want] ? profile.role : want;
    profile = { ...(profile || {}), name: str(b.name, 80) || profile?.name || user.name || user.email.split('@')[0], email: user.email,
      phone: str(b.phone, 40) || profile?.phone || '', role: finalRole,
      track: finalRole === 'guest' || finalRole === 'student' ? (role || !profile?.track || profile.role === 'guest' ? track : profile.track) : (profile?.track || ''),
      level: str(b.level, 30) || profile?.level || '', classChoice: str(b.classChoice, 80) || profile?.classChoice || '',
      goals: str(b.goals, 600) || profile?.goals || '',
      study: Array.isArray(b.study) ? cleanStudy(b.study) : (profile?.study || []),
      ...(['online', 'offline', 'both'].includes(b.studyMode) ? { studyMode: b.studyMode } : profile?.studyMode ? { studyMode: profile.studyMode } : {}),
      ...(b.child || profile?.child ? { child: str(b.child, 80) || profile?.child } : {}),
      ...(/^\d{4}-\d{2}-\d{2}$/.test(b.birth || '') ? { birth: b.birth } : {}), ...(b.city ? { city: str(b.city, 60) } : {}), ...(b.parent ? { parent: str(b.parent, 80) } : {}), ...(b.parentPhone ? { parentPhone: str(b.parentPhone, 40) } : {}),
      alumni: track === 'alumni' || b.classChoice === 'IF Alumni' ? true : !!profile?.alumni, since: profile?.since || new Date().toISOString(), attempts: profile?.attempts || 0 };
    // IF Academy staff: a request with their position; the director or manager approves it (Admin → Accounts)
    const POS = ['teacher', 'manager', 'smm', 'reception', 'other'];
    if (track === 'staff') profile.staffPos = POS.includes(b.staffPos) ? b.staffPos : 'other';
    if (finalRole === 'guest' && !['outside', 'tutor', 'parent'].includes(track)) profile.request = { track, ...(track === 'staff' ? { position: profile.staffPos } : {}), at: new Date().toISOString() };
    else if (finalRole !== 'guest') delete profile.request;
    const wasNew = !(await U().get(`u/${uid}/profile`, { type: 'json' }).catch(() => null))?.since;
    profile = await linkByPhone(uid, profile);
    if (wasNew && !profile.studentId && ['student','guest'].includes(profile.role) &&
        ['outside','if','parent','private'].includes(profile.track) && profile.level === 'Not sure' && !profile.study?.length) profile.placementPending = true;
    await ensureTrial(uid, profile);
    await putProfile(uid, profile);
    { const { activity } = await import('../lib/activity.mjs'); const TL = { if: 'IF Academy student', private: 'individual student', alumni: 'IF Alumni', outside: 'learning on their own', tutor: 'outside teacher', parent: 'parent', staff: 'staff — ' + (profile.staffPos || '') }; await activity(`👤 ${wasNew ? 'New account' : 'Account updated'}: ${profile.name}${profile.phone ? ' · ' + profile.phone : ''} — ${TL[profile.track] || profile.role}${profile.request ? ' (waiting for your approval)' : ''}`, uid); }
    if (role && isStaff(role) && !(await S().get('contentKey', { type: 'json' }))) await storeKeyFrom(code);
    if (role) await keepLockKeys(await lockKeysFromCode(code));
    return json({ profile, access: tier(profile) });
  }

  // a free account asks for full access (after paying, or to be confirmed as a school/individual student)
  if (path === 'upgrade' && method === 'POST') {
    if (!profile?.role) return fail(403, 'activate');
    if (isMember(profile)) return json({ profile, access: tier(profile) });
    const b = await req.json().catch(() => ({}));
    if (profile.role === 'student') {   // a student below 90% activity asks for the student plan (4 990 ₸ a month)
      profile.request = { track: profile.track || 'if', paid: true, plan: 'student', months: Math.max(1, Math.min(12, +b.months || 1)), note: str(b.note, 300), at: new Date().toISOString() };
      await putProfile(uid, profile); return json({ profile, access: tier(profile) });
    }
    const track = TRACKS.includes(b.track) ? b.track : (profile.track || 'outside');
    profile.request = { track, paid: ['outside', 'tutor', 'parent'].includes(track), months: Math.max(1, Math.min(12, +b.months || 1)), note: str(b.note, 300), at: new Date().toISOString() };
    profile.track = track;
    await putProfile(uid, profile);
    return json({ profile, access: tier(profile) });
  }

  // locked pages: hand the class key (students) or class + staff keys (teachers/admin) to signed-in accounts
  if (path === 'lockkeys' && method === 'GET') {
    if (!profile?.role) return fail(403, 'activate');
    if (!isMember(profile)) return fail(403, 'members');
    const k = (await S().get('lockKeys', { type: 'json' })) || {};
    const until = accessUntil(profile);
    // members always get full access to the apps; the page keys (for encrypted class pages) come along when the site has them
    if (!k.ks) return json({ member: true, role: isStaff(profile.role) ? 'teacher' : 'student', ...(until ? { until } : {}) });   // trial / paid online access: the page forgets the keys when it ends
    return json(isStaff(profile.role) && k.kt ? { ks: k.ks, kt: k.kt, role: 'teacher' } : { ks: k.ks, role: 'student', ...(until ? { until } : {}) });
  }

  if (!profile?.role) return fail(403, 'activate');

  /* ---------- tuition: the student's month, and "I paid in cash" (the school confirms it like a receipt) ---------- */
  if (path === 'tuition' && method === 'GET') {
    const info = await cashInfo(uid); if (!info) return json({ tuition: null });
    const st = profile.studentId ? (await doc('students')).find(x => x.id === profile.studentId) : null;
    const { payStatus } = await import('../lib/bot-core.mjs');
    return json({ tuition: { ...info, waiting: info.waiting ? { amount: info.waiting.amount, cash: !!info.waiting.cash, at: info.waiting.at } : null, status: st ? payStatus(st) : null, kaspi: await kaspiInfo(uid).catch(e => { console.error('kaspi info', e.message); return { ready: false }; }) } });
  }
  if (path === 'tuition/kaspi' && method === 'POST') {   // send the Kaspi invoice to the student's or the parent's number on the school record
    const b = await req.json().catch(() => ({}));
    const r = await createInvoice({ uid, which: b.phone === 'p' ? 'p' : b.phone === 's' ? 's' : '', lang: 'en' });
    return r.ok ? json({ ok: true, already: !!r.already, amount: r.amount, month: r.month, phone: r.phone }) : fail(r.error === 'limit' ? 429 : r.error === 'failed' ? 502 : 404, r.error || 'failed');
  }
  if (path === 'tuition/cash' && method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const r = await cashClaim({ uid, amount: b.amount, received: b.received, lang: 'en' });
    return r ? json({ ok: true, amount: r.amount, month: r.month }) : fail(404, 'record');
  }

  /* ---------- student feedback: one per account, shown on the homepage after the director approves it ---------- */
  if (path === 'feedback' && method === 'GET') return json({ feedback: await myFeedback(uid) });
  if (path === 'feedback' && method === 'POST') {
    if (isStaff(profile.role)) return fail(403, 'students');
    const b = await req.json().catch(() => ({}));
    let sname = profile.name;
    if (profile.studentId) { const s = (await doc('students')).find(x => x.id === profile.studentId); if (s) sname = `${s.first} ${s.last}`.trim() || sname; }
    try {
      const f = await submitFeedback(uid, profile, sname, b);
      try {   // let the director know on Telegram
        const links = await getLinks();
        for (const [u, l] of Object.entries(links)) { const p = await U().get(`u/${u}/profile`, { type: 'json' }); if (p?.role !== 'admin') continue;
          await tgSend(l.chatId, `💬 New student feedback from ${f.name}${f.course ? ' (' + f.course + ')' : ''} — ${'★'.repeat(f.rating)}${'☆'.repeat(5 - f.rating)}\n\n“${f.text}”\n\nApprove it in Admin → Feedback: https://intellectfirst.com/me/#/admin/feedback`); }
      } catch (e) { console.error('feedback notify', e.message); }
      return json({ feedback: f });
    } catch (e) { return fail(400, e.code || 'bad'); }
  }
  if (path === 'feedback' && method === 'DELETE') { await removeFeedback(uid); return json({ ok: true }); }

  /* ---------- IF English app progress (courses, XP, streak): kept with the account so it follows the student ---------- */
  /* Unit 2 opens for a class only when every student in the class who has an account has finished Unit 1 of that course. */
  if (path === 'app/gate' && method === 'GET') {
    const me = await getProfile(uid);
    if (!me?.studentId) return json({ class: false });
    const students = await doc('students'), s = students.find(x => x.id === me.studentId);
    const all = await doc('classes'), classes = s ? addAccountClasses(all.filter(c => inClass(c, s)), all, uid) : [];
    if (!classes.length) return json({ class: false });
    const live = x => !/withdrawn|finished|frozen/i.test(x.status || '');
    const uids = [...new Set(students.filter(x => x.uid && live(x) && classes.some(c => inClass(c, x))).map(x => x.uid).concat([uid]))].slice(0, 80);
    const done = {};
    await Promise.all(uids.map(async id => { const g = await U().get(`u/${id}/ifx`, { type: 'json' }).catch(() => null); for (const k of Object.keys(g?.u1 || {})) done[k] = (done[k] || 0) + 1; }));
    return json({ class: true, total: uids.length, done });
  }
  if (path === 'app/progress') { const r = await appProgress(uid, method, req); if (r) return r; }
  // what the IF App reports about study time and finished items (for the student's teachers and parents)
  if (path === 'app/qreport' && method === 'POST') {   // "Report this question" in a lesson: tells the administrators
    let b; try { b = JSON.parse((await req.text()).slice(0, 4000)); } catch { return fail(400, 'bad'); }
    const { reportQuestion } = await import('../lib/qreport.mjs'); return json(await reportQuestion(uid, profile, b));
  }
  if (path === 'app/activity' && method === 'POST') {
    const raw = await req.text(); if (raw.length > 20000) return fail(413, 'big');
    let b; try { b = JSON.parse(raw); } catch { return fail(400, 'bad'); }
    const { record } = await import('../lib/studyact.mjs'); try { return json(await record(uid, b)); } catch (e) { console.error('activity', e.cause?.message || e.message); return fail(503, 'busy'); }
  }
  if (path === 'app/activity' && method === 'GET') { const { summary } = await import('../lib/studyact.mjs'); return json({ activity: await summary(uid) }); }   // your own report

  // the director only: uploading a release of booklets and keys, and opening a course for one teacher or student (me/materials-up.html, me/materials-access.html)
  if (path === 'material-batch' || path.startsWith('material-batch/') || path === 'material-grants') {
    if (!isDirector(profile)) return fail(403, 'role');
    if (path !== 'material-grants') return (await import('../lib/material-batch.mjs')).batchRoute(path.slice(15), method, req, url, { uid, name: profile.name || uid });
    const G = await import('../lib/material-scope.mjs'), M = await import('../lib/materials.mjs'), { audit, note } = await import('../lib/materials-log.mjs'), who = { uid, name: profile.name || uid };
    if (method === 'GET') {
      const dir = (await U().get('directory', { type: 'json' })) || {}, teachers = await doc('teachers');
      const people = teachers.filter(t => t.uid && t.id !== profile.teacherId && t.status !== 'left').map(t => ({ uid: t.uid, name: t.name, kind: 'teacher' }))
        .concat(Object.entries(dir).filter(([, d]) => d.role === 'student' || d.role === 'guest').map(([id, d]) => ({ uid: id, name: d.name || 'No name', kind: 'student' })));
      if (url.searchParams.get('check')) {
        const students = await doc('students'), want = new Set(teachers.map(t => t.uid).filter(Boolean)), ids = Object.entries(dir).filter(([id, d]) => want.has(id) || d.role === 'student').map(([id]) => id).concat([...want].filter(id => !dir[id])), accounts = [];
        for (let i = 0; i < ids.length; i += 20) accounts.push(...await Promise.all(ids.slice(i, i + 20).map(async id => ({ uid: id, profile: /^[A-Za-z0-9-]{1,64}$/.test(id) ? await getProfile(id) : null }))));
        return json({ classes: await G.classCheck(await doc('classes'), await doc('books'), teachers, students, accounts), staff: accounts.filter(a => a.profile && a.profile.role !== 'student').map(a => ({ name: teachers.find(t => t.uid === a.uid)?.name || '', role: isDirector(a.profile) ? 'director' : a.profile.manager || a.profile.role === 'admin' ? 'manager' : a.profile.staffPos || a.profile.role, keys: M.mayOpenKey(a.profile, a.uid, teachers) })) });
      }
      const files = Object.keys((await M.current()).files);
      return json({ store: M.storeName(), grants: await G.listGrants(), choices: await G.waitingChoices(await doc('classes'), await doc('books')), people, courses: [...new Set(files.map(G.courseOf))].sort() });
    }
    if (method !== 'POST') return fail(405, 'method');
    const b = await req.json().catch(() => ({}));
    if (b.revoke) {   // access ends first; the log follows
      if (!(await G.revokeGrant(String(b.revoke)))) return fail(409, 'busy');
      return json({ ok: true, logged: await note(who, 'grant-ended', { grant: String(b.revoke).slice(0, 40) }) });
    }
    if (b.confirm) {   // a class's book that somebody else chose: its keys open to the class's teacher from now on
      const x = (await G.waitingChoices(await doc('classes'), await doc('books'))).find(x => x.class === b.confirm.class && x.book === b.confirm.book); if (!x) return fail(404, 'none');
      try { await audit(who, 'book-confirmed', { class: x.class, book: x.book, chosenBy: x.by }); } catch { return fail(503, 'log'); }
      await G.confirmChoice(x.class, x.book); return json({ ok: true });
    }
    try { await audit(who, 'grant-asked', { for: String(b.uid).slice(0, 64), kind: String(b.kind).slice(0, 10), course: String(b.course).slice(0, 40), until: String(b.until).slice(0, 10) }); } catch { return fail(503, 'log'); }
    const r = await G.addGrant(b, /^[A-Za-z0-9-]{1,64}$/.test(b.uid || '') ? await getProfile(b.uid) : null, await doc('teachers'), uid);
    return r.error ? fail(r.error === 'busy' ? 409 : 400, r.error) : json(r);
  }
  // booklets, worksheets and answer keys: lib/material-scope.mjs says which courses an account may open
  if (path.startsWith('material/')) {
    const M = await import('../lib/materials.mjs'), mat = M.parse(path.slice(9));
    if (!mat) return fail(404, 'none');
    if (method !== 'GET') return fail(405, 'method');
    const no = await matScope(uid, profile, mat); if (no) return fail(403, no);
    if (!(await M.info(mat.id))) return fail(404, 'missing');
    if (url.searchParams.get('check')) return json({ ok: true });
    if (url.searchParams.get('link')) {
      const p = M.signedPath(mat.id, uid); if (!p) return fail(503, 'link');
      return json({ url: url.origin + p, name: `IF Academy - ${mat.id}.pdf` });
    }
    return M.send(mat.id);
  }

  // study PDFs (IELTS Studio vocabulary and writing language banks): students and teachers only
  if (path.startsWith('download/') && method === 'GET') {
    const id = path.slice(9).replace(/\.pdf$/, '');
    if (!PDF_FILES[id]) return fail(404, 'none');
    if (!isMember(profile) && !isStaff(profile.role)) return fail(403, 'members');
    // ?link=1 → a signed link for the Telegram mini-app (it downloads the file itself; the page cannot save files there)
    if (new URL(req.url).searchParams.get('link')) {
      const exp = String(Math.floor(Date.now() / 1000) + 600), sig = pdfSig(id, exp);
      if (!sig) return fail(503, 'link');
      return json({ url: `${new URL(req.url).origin}/api/school/dl/${id}/${exp}.${sig}.pdf`, name: PDF_FILES[id] });
    }
    return pdfResponse(id);
  }

  // a signed-in user sets a new password from the account page; the old one is not asked (director, 22 Dec 2026).
  // Works for bot / QR (device-cookie) sessions too, which have no browser identity token to change it themselves.
  if (path === 'my-password' && method === 'POST') {
    const b = await req.json().catch(() => ({})), pw = String(b.password || '');
    if (pw.length < 8 || pw.length > 72) return json({ error: 'weak' }, 400);
    await idAdmin.updateUser(uid, { password: pw });
    if (profile.mustChange) { delete profile.mustChange; await U().setJSON(`u/${uid}/profile`, profile); }
    const L = (await S().get('logins', { type: 'json' })) || {};
    let ch = false; for (const l of Object.values(L)) if (l.uid === uid) { delete l.pw; l.changed = new Date().toISOString(); ch = true; }
    if (ch) await S().setJSON('logins', L);
    return json({ ok: true });
  }

  // the student chose their own password: forget the one-time password
  if (path === 'password-changed' && method === 'POST') {
    if (profile.mustChange) { delete profile.mustChange; await U().setJSON(`u/${uid}/profile`, profile); }
    const L = (await S().get('logins', { type: 'json' })) || {};
    for (const l of Object.values(L)) if (l.uid === uid) { delete l.pw; l.changed = new Date().toISOString(); }
    await S().setJSON('logins', L);
    return json({ ok: true });
  }

  // Only the signed-in learner can consume their own saved placement.
  // This updates app preferences, never official school records or access tiers.
  if (path === 'placement/assign' && method === 'POST') {
    const b = await req.json().catch(() => ({}));
    if (typeof b.id !== 'string' || !/^p[\w-]{1,40}$/.test(b.id)) return fail(400, 'placement_id');
    const entry = ((await S().get('placements', { type: 'json' })) || []).find(x => x.id === b.id && x.uid === uid);
    if (!entry) return fail(404, 'placement');
    const { canAssignPlacement, placementCourse } = await import('../lib/placement-course.mjs');
    profile = await getProfile(uid);
    if (!canAssignPlacement(profile, entry, uid)) return json({ assigned: false, reason: 'existing_or_not_eligible' });
    const recommendation = placementCourse(entry);
    const update = { ...profile, ...recommendation, placementPending: false,
      placementAssigned: { id: entry.id, level: recommendation.level, at: entry.at } };
    await putProfile(uid, update);
    return json({ assigned: true, study: update.study, level: update.level, goals: update.goals });
  }

  if (path === 'profile' && method === 'PUT') {
    const b = await req.json().catch(() => ({}));
    for (const k of ['name', 'phone', 'about', 'goals', 'birth', 'parent', 'parentPhone', 'city']) if (k in b) profile[k] = str(b[k], k === 'about' || k === 'goals' ? 600 : 120);
    if (Array.isArray(b.study)) { profile.study = cleanStudy(b.study); if (profile.study.length) profile.placementPending = false; }
    if (['online', 'offline', 'both'].includes(b.studyMode)) profile.studyMode = b.studyMode;   // how the learner studies (director, 3 Dec 2026)
    if (typeof b.level === 'string' && /^(A0|A1|A2|B1|B2|C1|C2)$/.test(b.level)) profile.level = b.level;   // the English level chosen in IF App (24 Nov 2026)
    if (Array.isArray(b.hide)) profile.hide = [...new Set(b.hide.map(x => String(x || '').trim()).filter(x => STUDY.test(x)))].slice(0, 12);   // materials the student switched off in IF App
    // teachers' professional profile
    if (isStaff(profile.role)) for (const k of ['education', 'experience', 'skillsHard', 'skillsSoft', 'hobbies']) if (k in b) profile[k] = String(b[k] == null ? '' : b[k]).slice(0, 3000);
    // online teaching (director, 3 Dec 2026): a teacher who teaches online is listed for students to choose
    if (isStaff(profile.role)) { if (['online', 'offline', 'both'].includes(b.teachMode)) { profile.teachMode = b.teachMode; profile.online = b.teachMode !== 'offline'; } else if ('online' in b) profile.online = !!b.online; for (const k of ['onlineLevels', 'onlineIntro']) if (k in b) profile[k] = str(b[k], k === 'onlineIntro' ? 400 : 120); }
    profile = await linkByPhone(uid, profile);
    await putProfile(uid, profile);
    return json({ profile });
  }

  /* ---------- teacher certificates (file optional: PDF or image, up to 4 MB) ---------- */
  if (path === 'cert' && method === 'POST') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const b = await req.json().catch(() => ({}));
    const title = str(b.title, 160); if (!title) return fail(400, 'title');
    const c = { id: newId('c'), title, issuer: str(b.issuer, 160), year: str(b.year, 20), at: new Date().toISOString() };
    if (b.file) {
      const m = String(b.file).match(/^data:(application\/pdf|image\/jpeg|image\/png|image\/webp);base64,([A-Za-z0-9+/=]+)$/);
      if (!m) return fail(400, 'file');
      const bytes = Buffer.from(m[2], 'base64');
      if (bytes.length > 4 * 1024 * 1024) return fail(413, 'big');
      await C().set(`${uid}/${c.id}`, bytes, { metadata: { type: m[1], name: str(b.name, 120) } });
      c.file = { type: m[1], name: str(b.name, 120) || 'certificate', size: bytes.length };
    }
    profile.certs = [...(profile.certs || []), c].slice(-40); await putProfile(uid, profile);
    return json({ cert: c, certs: profile.certs });
  }
  const cd = path.match(/^cert\/([A-Za-z0-9_-]+)$/);
  if (cd && method === 'DELETE') {
    profile.certs = (profile.certs || []).filter(c => c.id !== cd[1]); await C().delete(`${uid}/${cd[1]}`).catch(() => {});
    await putProfile(uid, profile); return json({ certs: profile.certs });
  }
  const cf = path.match(/^cert\/([A-Za-z0-9-]+)\/([A-Za-z0-9_-]+)$/);
  if (cf && method === 'GET') {
    if (cf[1] !== uid && !isStaff(profile.role)) return fail(403, 'forbidden');
    const r = await C().getWithMetadata(`${cf[1]}/${cf[2]}`, { type: 'arrayBuffer' });
    if (!r) return fail(404, 'missing');
    return new Response(r.data, { headers: { 'Content-Type': r.metadata?.type || 'application/octet-stream', 'Content-Disposition': `inline; filename="${String(r.metadata?.name || 'certificate').replace(/[^\w. -]/g, '_')}"`, 'Cache-Control': 'private, max-age=3600' } });
  }
  // a teacher's professional profile, for colleagues and the director
  const tp = path.match(/^teacher-profile\/([A-Za-z0-9-]+)$/);
  if (tp && method === 'GET') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const p2 = await getProfile(tp[1]); if (!p2 || !isStaff(p2.role)) return fail(404, 'missing');
    return json({ profile: { name: p2.name, role: p2.role, photo: p2.photo, about: p2.about || '', education: p2.education || '', experience: p2.experience || '', skillsHard: p2.skillsHard || '', skillsSoft: p2.skillsSoft || '', hobbies: p2.hobbies || '', certs: p2.certs || [] }, uid: tp[1] });
  }

  if (path === 'photo' && method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const m = String(b.image || '').match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return fail(400, 'image');
    const bytes = Buffer.from(m[2], 'base64');
    if (bytes.length > 600 * 1024) return fail(413, 'big');
    await P().set(uid, bytes, { metadata: { type: 'image/' + m[1], at: Date.now() } });
    profile.photo = Date.now(); await putProfile(uid, profile);
    return json({ photo: profile.photo });
  }
  if (path === 'photo' && method === 'DELETE') { await P().delete(uid); profile.photo = null; await putProfile(uid, profile); return json({ ok: true }); }
  const ph = path.match(/^photo\/([A-Za-z0-9-]+)$/);
  if (ph && method === 'GET') {
    if (ph[1] !== uid && !isStaff(profile.role)) return new Response('Forbidden', { status: 403 });
    const r = await P().getWithMetadata(ph[1], { type: 'arrayBuffer' });
    if (!r) return new Response('Not found', { status: 404 });
    return new Response(r.data, { headers: { 'Content-Type': r.metadata?.type || 'image/jpeg', 'Cache-Control': 'private, max-age=300' } });
  }

  /* ---- online teachers: students and new clients choose who they study with (director, 3 Dec 2026, "like Yandex Practicum").
     Students see a teacher's professional profile, never their phone or email; the director and the manager hear of every choice. */
  if (path === 'online-teachers' && method === 'GET') {
    return json({ teachers: await onlineTeacherList(await U().get('directory', { type: 'json' }), getProfile), mine: profile.teacherChoice || null });
  }
  const otPhoto = path.match(/^online-teachers\/photo\/([A-Za-z0-9-]+)$/);
  if (otPhoto && method === 'GET') {
    const f = await onlinePhoto(otPhoto[1], getProfile, id => P().getWithMetadata(id, { type: 'arrayBuffer' }));
    if (!f) return new Response('Not found', { status: 404 });
    if (f.path) return new Response(null, { status: 302, headers: { Location: f.path, 'Cache-Control': 'private, max-age=300' } });
    return new Response(f.data, { headers: { 'Content-Type': f.type, 'Cache-Control': 'private, max-age=300' } });
  }
  if (path === 'online-teachers/choose' && method === 'POST') {
    const b = await req.json().catch(() => ({})), tid = String(b.teacher || '');
    const t = (await onlineTeacherList(await U().get('directory', { type: 'json' }), getProfile)).find(x => x.uid === tid); if (!t) return fail(404, 'teacher');
    const last = profile.teacherChoice; if (last && last.uid === tid && Date.now() - Date.parse(last.at) < 10 * 60e3) return json({ ok: true, mine: last, already: true });
    const choice = { uid: tid, name: t.name || '', at: new Date().toISOString(), note: str(b.note, 400), times: str(b.times, 160) };
    profile.teacherChoice = choice; await putProfile(uid, profile);
    const all = (await U().get('teacher-choices', { type: 'json' })) || [];
    all.push({ ...choice, student: uid, studentName: profile.name || '', role: profile.role, studentId: profile.studentId || '' }); await U().setJSON('teacher-choices', all.slice(-500));
    const who = profile.studentId ? 'IF student' : profile.role === 'guest' ? 'new client' : 'student';
    const text = [`👩‍🏫 Online teacher chosen: ${profile.name || 'A student'} (${who}) → ${t.name}`, choice.times ? `Good times: ${choice.times}` : '', choice.note ? `Note: ${choice.note}` : '',
      'Arrange the first online lesson: intellectfirst.com/me/#/admin'].filter(Boolean).join('\n');
    try {
      const dir = (await U().get('directory', { type: 'json' })) || {}, links = await getLinks();
      for (const [aid, a] of Object.entries(dir)) {
        if (a.role !== 'admin') continue;   // the director and the manager (administrator accounts)
        await addNote(aid, { kind: 'teacher-choice', text }).catch(() => {});
        const l = links[aid]; if (l && l.chatId && tgToken()) await tgSend(l.chatId, text).catch(e => console.error('choice tg', e.message));
      }
    } catch (e) { console.error('choice notify', e.message); }
    return json({ ok: true, mine: choice });
  }

  /* ---- teachers ---- */
  if (path === 'teach/classes' && method === 'GET') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const classes = await classesForTeacher(profile), students = await doc('students');
    return json({ classes: classes.map(c => ({ ...c, count: students.filter(s => inClass(c, s) && s.status !== 'withdrawn' && s.status !== 'finished').length })) });
  }
  /* ---- lesson check-in and registers (teachers check in at the start of every lesson, then take the register) ---- */
  if (path === 'teach/today' && method === 'GET') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const date = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('date') || '') ? url.searchParams.get('date') : todayStr();
    const [mine, students, teachers] = await Promise.all([classesForTeacher(profile), doc('students'), doc('teachers')]);
    const CH = await loadChanges(), own0 = profile.role === 'admin' && url.searchParams.get('all') !== '1' ? mine.filter(c => c.teacherId === profile.teacherId) : mine;
    const extraC = await coverClasses(profile.teacherId, CH), own = plusCover(own0, extraC), ownIds = new Set(own0.map(c => c.id));
    const L = await loadLog(date.slice(0, 7)), now = new Date(), cutoff = await checkSince();
    const lessons = withEntry(lessonsOn(own, date, CH), L, now, cutoff).filter(l => ownIds.has(l.classId) || l.teacherId === profile.teacherId).map(l => ({ ...l, coverForName: l.coverFor ? (teachers.find(t => t.id === l.coverFor) || {}).name || '' : '' })).map(l => ({ ...l, teacher: (teachers.find(t => t.id === l.teacherId) || {}).name || '',
      students: students.filter(s => inClass(own.find(c => c.id === l.classId), s) && !/withdrawn|finished|frozen/i.test(s.status || '')).map(s => ({ sid: s.id, name: `${s.first} ${s.last}`.trim(), frozen: s.status === 'frozen' })).sort((a, b) => a.name.localeCompare(b.name)) }));
    const month = await monthLessons(profile.role === 'admin' ? mine.filter(c => c.teacherId === profile.teacherId) : mine, date.slice(0, 7), now);
    return json({ date, now: now.toISOString(), grace: GRACE_MIN, early: EARLY_MIN, lessons, me: punctuality(month, teachers)[0] || null });
  }
  if ((path === 'teach/checkin' || path === 'teach/register') && method === 'POST') {
    if (!isStaff(profile.role) || (profile.smm && profile.role !== 'admin')) return fail(403, 'staff');
    const b = await req.json().catch(() => ({}));
    const [cid, date] = String(b.key || '').split('|');
    const CH = await loadChanges(), c = plusCover(await classesForTeacher(profile), await coverClasses(profile.teacherId, CH)).find(x => x.id === cid); if (!c || !/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return fail(404, 'lesson');
    const lesson = lessonsOn([c], date, CH).find(l => l.key === b.key); if (!lesson) return fail(404, 'lesson');
    const who = { uid, name: profile.name || '', role: profile.role };
    try {
      if (path === 'teach/checkin') return json({ entry: await checkIn(lesson, who) });
      return json(await saveRegister(lesson, b.marks, b.lateBy, who));
    } catch (e) { if (e.code) return fail(409, e.code); throw e; }
  }
  const ta = path.match(/^teach\/attendance\/([A-Za-z0-9-]+)$/);
  if (ta && method === 'GET') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const c = (await classesForTeacher(profile)).find(x => x.id === ta[1]); if (!c) return fail(404, 'missing');
    const students = (await doc('students')).filter(s => inClass(c, s));
    return json(await classAttendance(c, students));
  }
  /* ---- calendar: a week of lessons; teachers (and the director) cancel, move, restore or add lessons ---- */
  if (path === 'teach/calendar' && method === 'GET') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const from = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('from') || '') ? url.searchParams.get('from') : todayStr();
    const days = Math.max(1, Math.min(31, +url.searchParams.get('days') || 7));
    const [mine, teachers, students] = await Promise.all([classesForTeacher(profile), doc('teachers'), doc('students')]);
    const who = url.searchParams.get('teacher') || '';
    let list = profile.role === 'admin' ? (who === 'all' ? mine : mine.filter(c => c.teacherId === (who || profile.teacherId))) : mine;
    const CH = await loadChanges(), now = new Date(), cutoff = await checkSince(), out = [];
    const viewT = profile.role === 'admin' ? (who === 'all' ? '' : who || profile.teacherId) : profile.teacherId, listIds = new Set(list.map(c => c.id));
    if (viewT) list = plusCover(list, await coverClasses(viewT, CH));
    const d0 = new Date(from + 'T00:00:00Z');
    for (let i = 0; i < days; i++) {
      const date = new Date(d0.getTime() + i * 864e5).toISOString().slice(0, 10);
      out.push(...withEntry(lessonsOn(list, date, CH), await loadLog(date.slice(0, 7)), now, cutoff).filter(l => !viewT || listIds.has(l.classId) || l.teacherId === viewT));
    }
    const roster = l => students.filter(s => inClass(list.find(c => c.id === l.classId), s) && !/withdrawn|finished|frozen/i.test(s.status || '')).map(s => ({ sid: s.id, name: `${s.first} ${s.last}`.trim(), frozen: s.status === 'frozen' })).sort((a, b) => a.name.localeCompare(b.name));
    return json({ from, days, early: EARLY_MIN, grace: GRACE_MIN, now: now.toISOString(), me: profile.teacherId || '', lessons: out.map(l => ({ ...l, teacher: (teachers.find(t => t.id === l.teacherId) || {}).name || '', coverForName: l.coverFor ? (teachers.find(t => t.id === l.coverFor) || {}).name || '' : '', students: roster(l) })), classes: list.map(c => ({ id: c.id, label: c.label, schedule: c.schedule || '', room: c.room || '' })),
      teachers: profile.role === 'admin' ? teachers.filter(t => mine.some(c => c.teacherId === t.id)).map(t => ({ id: t.id, name: t.name })) : [] });
  }
  /* ---- working hours: teaching hours from lessons that took place; administrative hours from shifts ---- */
  if (path === 'hours/me' && method === 'GET') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const month = /^\d{4}-\d{2}$/.test(url.searchParams.get('month') || '') ? url.searchParams.get('month') : todayStr().slice(0, 7);
    const mine = await classesForTeacher(profile), own = profile.role === 'admin' ? mine.filter(c => c.teacherId && c.teacherId === profile.teacherId) : mine;
    const out = { month, teaching: own.length ? await teachingHours(own, month) : null };
    if (profile.role === 'admin') out.admin = await adminHours(uid, month);
    // salary so far this month, worked out from the lesson log (covers included)
    if (profile.teacherId) { try { const { payroll } = await import('../lib/payroll.mjs'); const P = await payroll(month, profile.teacherId === 't-abdoulie' ? null : profile.teacherId); if (profile.teacherId === 't-abdoulie') P.teachers = P.teachers.filter(t => t.teacherId === 't-abdoulie'); out.pay = { ...(P.teachers[0] || { total: 0, items: [], hours: 0, lessons: 0, rule: '' }), rules: P.rules, from: P.from, to: P.to }; if (!P.teachers[0]) { const { loadRates, ruleText } = await import('../lib/payroll.mjs'); const R = await loadRates(); out.pay.rule = (R.skip || []).includes(profile.teacherId) ? 'Own pay arrangement — hours only' : ruleText((R.teachers || {})[profile.teacherId] || R.default); out.pay.own = (R.skip || []).includes(profile.teacherId); } } catch (e) { console.error('pay', e.message); } }
    return json(out);
  }
  /* ---- teacher pay (admin): the month's payroll, the rates, "the teacher was at school" for a late cancellation ---- */
  if (path === 'pay/month' && method === 'GET') {
    if (profile.role !== 'admin' || profile.teacherId !== 't-abdoulie') return fail(403, 'director');
    const month = /^\d{4}-\d{2}$/.test(url.searchParams.get('month') || '') ? url.searchParams.get('month') : todayStr().slice(0, 7);
    const { payroll, loadRates } = await import('../lib/payroll.mjs');
    return json({ ...(await payroll(month)), rates: await loadRates(), teachersList: (await doc('teachers')).map(t => ({ id: t.id, name: t.name })) });
  }
  if (path === 'pay/rates' && method === 'PUT') {
    if (profile.role !== 'admin' || profile.teacherId !== 't-abdoulie') return fail(403, 'director');
    const { saveRates } = await import('../lib/payroll.mjs');
    return json({ rates: await saveRates(await req.json().catch(() => ({}))) });
  }
  // the director's own salary terms (base, group rates, compensation): only he can see or change them
  if (path === 'pay/director' && method === 'PUT') {
    if (profile.role !== 'admin' || profile.teacherId !== 't-abdoulie') return fail(403, 'director');
    const b = await req.json().catch(() => ({})), { loadRates, saveRates } = await import('../lib/payroll.mjs');
    const r = await loadRates(); r.director = { teacherId: 't-abdoulie', base: b.base, comp: b.comp, ge: b.ge || {}, ielts: b.ielts || {} };
    return json({ ok: true, director: (await saveRates(r)).director });
  }
  if (path === 'pay/atschool' && method === 'POST') {
    if (profile.role !== 'admin') return fail(403, 'admin');
    const b = await req.json().catch(() => ({}));
    const { setAtSchool } = await import('../lib/payroll.mjs');
    return (await setAtSchool(String(b.key || ''), !!b.on, profile.name || '')) ? json({ ok: true }) : fail(404, 'missing');
  }
  if (path === 'pay/record' && method === 'POST') {
    if (profile.role !== 'admin') return fail(403, 'admin');
    const b = await req.json().catch(() => ({})), month = /^\d{4}-\d{2}$/.test(b.month || '') ? b.month : todayStr().slice(0, 7), d = x => /^\d{4}-\d{2}-\d{2}$/.test(x || '') ? x : null;
    const { recordLessons } = await import('../lib/payroll.mjs');
    return json({ ok: true, recorded: await recordLessons({ month, keys: Array.isArray(b.keys) ? b.keys.slice(0, 400) : null, from: d(b.from), to: d(b.to), teacherId: b.teacherId ? String(b.teacherId) : null }, profile.name || '') });
  }
  if ((path === 'hours/shift' || path === 'hours/add' || path === 'hours/remove') && method === 'POST') {
    if (profile.role !== 'admin') return fail(403, 'admin');
    const b = await req.json().catch(() => ({}));
    // an administrator can also add or remove time for another staff member (from that person's page)
    const who = b.for && path !== 'hours/shift' ? str(b.for, 60) : uid, whoName = who === uid ? (profile.name || '') : ((await getProfile(who))?.name || '');
    try {
      if (path === 'hours/shift') return json({ admin: await workShift(uid, profile.name || '', b.action === 'out' ? 'out' : 'in', b.note) });
      if (path === 'hours/add') return json({ admin: await addWork(who, whoName, b) });
      return json({ admin: await removeWork(who, String(b.month || '').slice(0, 7), String(b.id || '')) });
    } catch (e) { if (e.code) return fail(409, e.code); throw e; }
  }
  if (path === 'hours/team' && method === 'GET') {
    if (profile.role !== 'admin') return fail(403, 'admin');
    const month = /^\d{4}-\d{2}$/.test(url.searchParams.get('month') || '') ? url.searchParams.get('month') : todayStr().slice(0, 7);
    const [classes, teachers] = await Promise.all([doc('classes'), doc('teachers')]);
    const rows = [];
    for (const t of teachers) {
      const cl = classes.filter(c => c.teacherId === t.id); if (!cl.length) continue;
      const h = await teachingHours(cl, month); rows.push({ id: t.id, name: t.name, hours: h.hours, lessons: h.lessons, week: h.week, planned: h.planned });
    }
    if (profile.teacherId === 't-abdoulie') try { const { payroll } = await import('../lib/payroll.mjs'); const P = await payroll(month); for (const r of rows) { const x = P.teachers.find(y => y.teacherId === r.id), f = P.fixed.find(y => y.teacherId && y.teacherId === r.id); r.pay = x ? (x.own ? null : x.total) : 0; if (f && r.pay != null) { r.fixed = f.total; r.pay += f.total; } } } catch (e) { console.error('pay', e.message); }
    return json({ month, teaching: rows.sort((a, b) => b.hours - a.hours), admin: await teamAdmin(month) });
  }
  if (path === 'teach/lesson-change' && method === 'POST') {
    if (!isStaff(profile.role) || (profile.smm && profile.role !== 'admin')) return fail(403, 'staff');
    const b = await req.json().catch(() => ({}));
    const okD = d => /^\d{4}-\d{2}-\d{2}$/.test(d || ''), okT = t => /^\d{1,2}:\d{2}$/.test(t || ''), pad = t => t ? t.padStart(5, '0') : '';
    const note = String(b.note || '').replace(/\s+/g, ' ').trim().slice(0, 160), by = profile.name || '';
    const CH = await loadChanges();
    if (b.action === 'cover') {   // the admin chooses who teaches this one lesson ('' = the class's own teacher again)
      if (profile.role !== 'admin') return fail(403, 'admin');
      const { setCover, tellAdmins } = await import('../lib/cover.mjs');
      const teachers = await doc('teachers'), t = b.teacherId ? teachers.find(x => x.id === b.teacherId) : null; if (b.teacherId && !t) return fail(404, 'teacher');
      const l = await setCover(String(b.key || ''), t ? t.id : null, by); if (!l) return fail(404, 'lesson');
      const nm = id => (teachers.find(x => x.id === id) || {}).name || '';
      const day = `${l.date.slice(8)}.${l.date.slice(5, 7)} ${l.start}`;
      await tellAdmins(t ? `🔁 ${by} set a cover: ${t.name} teaches ${l.label}, ${day} instead of ${nm(l.coverFor)}.` : `↩ ${by} removed the cover: ${nm(l.teacherId)} teaches ${l.label}, ${day}.`, null, uid);
      if (t) { const links = await getLinks(); for (const [u, lk] of Object.entries(links)) { if (u.startsWith('sid:') || !lk.chatId) continue; const pp = u.startsWith('tid:') ? { teacherId: u.slice(4) } : await U().get(`u/${u}/profile`, { type: 'json' }).catch(() => null); if (pp && pp.teacherId === t.id) await tgSend(lk.chatId, `🔁 You are covering ${l.label}${l.room ? ' (' + l.room + ')' : ''}, ${day} (set by ${by}). I'll remind you before the lesson.`).catch(() => {}); } }
      return json({ ok: true, lesson: l });
    }
    if (b.action === 'extra') {
      const c = (await classesForTeacher(profile)).find(x => x.id === b.classId); if (!c) return fail(404, 'class');
      if (!okD(b.date) || !okT(b.start)) return fail(400, 'time');
      const x = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), classId: c.id, date: b.date, start: pad(b.start), end: okT(b.end) ? pad(b.end) : '', note, by, at: new Date().toISOString() };
      CH.extra.push(x); await saveChanges(CH);
      const told = b.notify === false ? null : await tellLesson(c, lang => LCH[lang].extra(c, x, note));
      return json({ ok: true, told });
    }
    const [cid, date] = String(b.key || '').split('|');
    const c = (await classesForTeacher(profile)).find(x => x.id === cid); if (!c || !okD(date)) return fail(404, 'lesson');
    const l = lessonsOn([c], date, CH).find(x => x.key === b.key); if (!l) return fail(404, 'lesson');
    const orig = l.kind === 'moved' ? l.from : l.key, [, od, os] = orig.split('|'), origL = { date: od, start: os };
    let told = null;
    if (l.date === todayStr() && (b.action === 'cancel' || b.action === 'move')) { const { tellSmm } = await import('../lib/daydigest.mjs'); await tellSmm(`${b.action === 'cancel' ? '❌ Cancelled today' : '↪ Moved'}: ${l.label} ${l.start}${b.action === 'move' && b.date ? ' → ' + b.date.slice(8) + '.' + b.date.slice(5, 7) + ' ' + b.start : ''}${note ? ' — ' + note : ''} (by ${by})`).catch(() => {}); }
    if (b.action === 'cancel') {
      if (l.kind === 'extra') CH.extra = CH.extra.filter(x => x.id !== l.extraId);
      else { delete CH.moves[orig]; CH.cancel[orig] = { note, by, at: new Date().toISOString() }; }
      await saveChanges(CH);
      if (b.notify !== false) told = await tellLesson(c, lang => LCH[lang].cancel(c, { date: l.date, start: l.start }, note));
    } else if (b.action === 'move') {
      if (!okD(b.date) || !okT(b.start)) return fail(400, 'time');
      const to = { date: b.date, start: pad(b.start), end: okT(b.end) ? pad(b.end) : (l.end || ''), note, by, at: new Date().toISOString() };
      if (l.kind === 'extra') { const x = CH.extra.find(y => y.id === l.extraId); Object.assign(x, { date: to.date, start: to.start, end: to.end }); }
      else if (to.date === od && to.start === os) { delete CH.moves[orig]; delete CH.cancel[orig]; }
      else { delete CH.cancel[orig]; CH.moves[orig] = to; }
      await saveChanges(CH);
      if (b.notify !== false) told = await tellLesson(c, lang => LCH[lang].move(c, { date: l.date, start: l.start }, to, note));
    } else if (b.action === 'restore') {
      delete CH.cancel[orig]; delete CH.moves[orig]; await saveChanges(CH); await uncancel(orig);
      if (b.notify !== false) told = await tellLesson(c, lang => LCH[lang].back(c, origL));
    } else return fail(400, 'action');
    // the lesson's own teacher (or the cover teacher), when someone else changed it
    if (l.teacherId && l.teacherId !== profile.teacherId) {
      const day = `${l.date.slice(8)}.${l.date.slice(5, 7)} ${l.start}`;
      const tt = b.action === 'cancel' ? `❌ Lesson cancelled: ${l.label}, ${day}` : b.action === 'move' ? `↪ Lesson moved: ${l.label}, ${day} → ${b.date.slice(8)}.${b.date.slice(5, 7)} ${pad(b.start)}` : `✅ Lesson back on: ${l.label}, ${day}`;
      const { tellTeacher } = await import('../lib/cover.mjs');
      await tellTeacher(l, `${tt}${note ? '\nReason: ' + note : ''}\n(changed by ${by})`, new Set([uid])).catch(e => console.error('calendar → teacher', e.message));
    }
    return json({ ok: true, told });
  }
  /* the director/manager: every lesson of a day, who checked in and when, registers taken; teachers' punctuality this month */
  if (path === 'admin/lessons' && method === 'GET') {
    if (profile.role !== 'admin') return fail(403, 'admin');
    const date = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('date') || '') ? url.searchParams.get('date') : todayStr();
    const [classes0, teachers, students] = await Promise.all([doc('classes'), doc('teachers'), doc('students')]);
    const classes = hideDirectorsLessons(classes0, profile);
    const now = new Date(), L = await loadLog(date.slice(0, 7)), cutoff = await checkSince(), CH = await loadChanges();
    const count = cid => students.filter(s => inClass(classes.find(c => c.id === cid), s) && s.status === 'active').length;
    const roster = cid => students.filter(s => inClass(classes.find(c => c.id === cid), s) && !/withdrawn|finished|frozen/i.test(s.status || '')).map(s => ({ sid: s.id, name: `${s.first} ${s.last}`.trim(), frozen: s.status === 'frozen' })).sort((a, b) => a.name.localeCompare(b.name));
    const lessons = withEntry(lessonsOn(classes, date, CH), L, now, cutoff).map(l => ({ ...l, teacher: (teachers.find(t => t.id === l.teacherId) || {}).name || '', coverForName: l.coverFor ? (teachers.find(t => t.id === l.coverFor) || {}).name || '' : '', size: count(l.classId), students: roster(l.classId) }));
    const month = await monthLessons(classes, date.slice(0, 7), now);
    return json({ date, now: now.toISOString(), grace: GRACE_MIN, since: cutoff, lessons, teachers: punctuality(month, teachers), missedList: month.filter(l => l.state === 'missed').map(l => ({ key: l.key, date: l.date, start: l.start, label: l.label, teacher: (teachers.find(t => t.id === l.teacherId) || {}).name || '' })).slice(-40).reverse() });
  }
  if (path === 'admin/lesson' && method === 'POST') {
    if (profile.role !== 'admin') return fail(403, 'admin');
    const b = await req.json().catch(() => ({}));
    const [cid, date] = String(b.key || '').split('|');
    const c = (await doc('classes')).find(x => x.id === cid); if (!c || !/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return fail(404, 'lesson');
    const lesson = lessonsOn([c], date, await loadChanges()).find(l => l.key === b.key); if (!lesson) return fail(404, 'lesson');
    if (b.set) return json({ entry: await correct(lesson, b, { uid, name: profile.name || '' }) });
    return json({ entry: await setCancelled(lesson, !!b.cancelled, b.note) });
  }
  /* ---- homework and test dates (teachers set them per class; the class is told at once) ---- */
  const hwc = path.match(/^teach\/homework\/([A-Za-z0-9-]+)$/);
  if (hwc && method === 'GET') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const list = forClasses(await loadHomework(), [hwc[1]], { past: 30 });
    if (!(await homeworkClasses(profile)).some(c => c.id === hwc[1])) return json({ homework: list.map(({ files, ...h }) => h) });   // handed-in work: this class's teacher and the school's managers only
    return json({ homework: list });
  }
  if (path === 'teach/homework' && method === 'POST') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const b = await req.json().catch(() => ({}));
    const c = (await classesForTeacher(profile)).find(x => x.id === b.classId); if (!c) return fail(404, 'class');
    const item = cleanHw(b, c, profile.name); if (!item) return fail(400, 'fields');
    await addHomework(item);
    const sent = await tellClass(c, item);
    return json({ item, sent, homework: forClasses(await loadHomework(), [c.id], { past: 30 }) });
  }
  // the teacher confirms one student's homework: done / part / not (or '' to clear)
  const hwk = path.match(/^teach\/homework\/([A-Za-z0-9-]+)\/check$/);
  if (hwk && method === 'POST') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const b = await req.json().catch(() => ({})), mine = (await classesForTeacher(profile)).map(c => c.id);
    if (!['done', 'part', 'not', ''].includes(b.s)) return fail(400, 's');
    const h = await setCheck(hwk[1], str(b.sid, 40), b.s, profile.name || 'Teacher', x => mine.includes(x.classId));
    return h ? json({ item: h }) : fail(404, 'missing');
  }
  // students cancel a lesson themselves (lib/cancel.mjs): free 8+ hours before, counted later; a reason is required; 2 a month
  // a student chooses their own level in IF App (the app then shows that level's course and coursebooks); '' = follow the class
  if (path === 'me/level' && method === 'PUT') {
    if (!profile?.studentId) return fail(400, 'no-student');
    const b = await req.json().catch(() => ({}));
    try { return json({ ok: true, appLevel: await setAppLevel(profile.studentId, b.level) }); } catch (e) { return fail(400, e.message); }
  }
  if ((path === 'me/lessons' && method === 'GET') || (path === 'me/lessons/cancel' && method === 'POST')) {
    const { contextFor } = await import('../lib/bot-core.mjs'), C = await import('../lib/cancel.mjs');
    const ctx = await contextFor(user.id);
    if (!ctx || ctx.role !== 'student' || !ctx.classes.length) return json({ lessons: [], max: C.MAX_PER_MONTH, freeHours: C.FREE_HOURS });
    if (method === 'GET') return json(await C.myLessons(C.who(ctx)));
    const b = await req.json().catch(() => ({}));
    try { return json(await C.cancelLesson(C.who(ctx), str(b.key, 120), str(b.reason, 300), 'site')); }
    catch (e) { if (e.code) return fail(400, e.code, { max: e.max }); throw e; }
  }
  // a student says they have done their homework; the teacher still has to confirm it
  const hwm = path.match(/^me\/homework\/([A-Za-z0-9-]+)\/done$/);
  if (hwm && method === 'POST') {
    if (!profile?.studentId) return fail(403, 'student');
    const s0 = (await doc('students')).find(x => x.id === profile.studentId), cls = (await doc('classes')).filter(c => inClass(c, s0)).map(c => c.id);
    const h = await setCheck(hwm[1], profile.studentId, 'claimed', '', x => cls.includes(x.classId) && x.kind === 'hw');
    return h ? json({ item: forStudent(h, profile.studentId) }) : fail(404, 'missing');
  }
  // a student hands in homework: the file is kept and the homework is marked done at once (lib/hwfiles.mjs)
  const hwu = path.match(/^me\/homework\/([A-Za-z0-9-]+)\/file(?:\/([a-z0-9]+))?$/);
  if (hwu && ((method === 'POST' && !hwu[2]) || (method === 'DELETE' && hwu[2]))) {
    if (!profile?.studentId) return fail(403, 'student');
    const HF = await import('../lib/hwfiles.mjs'), sid = profile.studentId, s0 = (await doc('students')).find(x => x.id === sid), all = await doc('classes');
    const ids = addAccountClasses(all.filter(c => inClass(c, s0)), all, uid).map(c => c.id), can = x => ids.includes(x.classId);
    try {
      if (method === 'DELETE') return json({ item: forStudent(await HF.takeBack(hwu[1], sid, hwu[2], can), sid) });
      if (+req.headers.get('content-length') > HF.MAX_BYTES) return fail(413, 'too-big');
      let name = ''; try { name = decodeURIComponent(req.headers.get('x-file-name') || ''); } catch {}
      return json({ item: forStudent(await HF.handIn(hwu[1], sid, name, new Uint8Array(await req.arrayBuffer()), can), sid) });
    } catch (e) { if (e.code) return fail({ missing: 404, 'too-big': 413, checked: 409 }[e.code] || 400, e.code); throw e; }
  }
  // open a handed-in file: the student who sent it, the class's teacher, the director and the manager
  const hwf = path.match(/^homework-file\/([A-Za-z0-9-]+)\/([A-Za-z0-9_-]+)\/([a-z0-9]+)$/);
  if (hwf && method === 'GET') {
    if (!isStaff(profile?.role) && profile?.studentId !== hwf[2]) return fail(403, 'forbidden');
    const h = (await loadHomework()).find(x => x.id === hwf[1]);
    if (!h || !((h.files || {})[hwf[2]] || []).some(f => f.id === hwf[3])) return fail(404, 'missing');
    if (isStaff(profile.role) && !(await homeworkClasses(profile)).some(c => c.id === h.classId)) return fail(403, 'forbidden');
    return (await import('../lib/hwfiles.mjs')).fileResponse(hwf[1], hwf[2], hwf[3]);
  }
  const hwd = path.match(/^teach\/homework\/([A-Za-z0-9-]+)$/);
  if (hwd && method === 'DELETE') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const mine = (await classesForTeacher(profile)).map(c => c.id);
    const ok = await removeHomework(hwd[1], h => mine.includes(h.classId));
    return ok ? json({ ok: true }) : fail(404, 'missing');
  }
  const tc = path.match(/^teach\/class\/([A-Za-z0-9-]+)$/);
  if (tc && method === 'GET') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const c = (await classesForTeacher(profile)).find(x => x.id === tc[1]);
    if (!c) return fail(404, 'missing');
    const students = (await doc('students')).filter(s => inClass(c, s));
    return json({ class: c, students: await Promise.all(students.map(studentView)) });
  }
  const ts = path.match(/^teach\/student\/([A-Za-z0-9-]+)$/);
  if (ts && method === 'GET') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const s = (await doc('students')).find(x => x.id === ts[1]);
    if (!s || !(await canSeeStudent(profile, s))) return fail(404, 'missing');
    const v = await studentView(s);
    return json(noContacts(profile) ? hideContacts(v) : v);
  }
  // everyone this member of staff may see, with their study activity: the director and the manager all students, a teacher their own classes
  if (path === 'teach/activity' && method === 'GET') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const [students, classes] = await Promise.all([doc('students'), classesForTeacher(profile)]);
    const list = students.filter(s => !/withdrawn|finished/i.test(s.status || '') && (profile.role === 'admin' || classes.some(c => inClass(c, s))));
    const { overview } = await import('../lib/studyact.mjs'), ov = await overview(list.map(s => s.uid).filter(Boolean));
    const rows = list.map(s => ({ sid: s.id, name: `${s.first || ''} ${s.last || ''}`.trim(), level: s.level || '', classes: classes.filter(c => inClass(c, s)).map(c => c.label || c.name || '').filter(Boolean), registered: !!s.uid, ...(s.uid ? ov[s.uid] || {} : {}) }));
    /* Director, 24 Nov 2026: "show me everyone who is busy using the app", not only IF Academy students. For the director
       and the manager, every other account that has used IF App in the last 28 days is added: individual students whose
       account is not linked to a school record, and app users with no class. Staff accounts are left out. */
    if (profile.role === 'admin') {
      const linked = new Set(students.map(s => s.uid).filter(Boolean)), dir = (await U().get('directory', { type: 'json' })) || {};
      const others = Object.keys(dir).filter(uid => !linked.has(uid) && !/admin|teacher|staff/.test(dir[uid].role || ''));
      const ov2 = await overview(others), today = Date.now();
      for (const uid of others) {
        const o = ov2[uid]; if (!o || !o.last || today - Date.parse(o.last) > 28 * 864e5) continue;
        const d = dir[uid], tr = d.track === 'private' ? 'Individual student' : d.track === 'if' ? 'IF Academy account (not linked to a school record)' : d.track === 'alumni' ? 'Former student' : 'App user (no class)';
        rows.push({ uid, name: d.name || d.email || 'No name', level: '', classes: [tr], registered: true, app: true, ...o });
      }
    }
    return json({ rows });
  }
  // a private link to one student's report, to send to the parents (works for 90 days)
  const tsh = path.match(/^teach\/student\/([A-Za-z0-9-]+)\/share$/);
  if (tsh && method === 'POST') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const s = (await doc('students')).find(x => x.id === tsh[1]);
    if (!s || !(await canSeeStudent(profile, s))) return fail(404, 'missing');
    if (!s.uid) return fail(400, 'no-account');
    const exp = Date.now() + 90 * 864e5, sig = actSig(s.uid, exp); if (!sig) return fail(503, 'not-configured');
    return json({ link: `${url.origin}/report/?u=${encodeURIComponent(s.uid)}&e=${exp}&s=${sig}`, until: exp });
  }
  const tn = path.match(/^teach\/student\/([A-Za-z0-9-]+)\/note$/);
  if (tn && method === 'POST') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const list = await doc('students'), s = list.find(x => x.id === tn[1]);
    if (!s || !(await canSeeStudent(profile, s))) return fail(404, 'missing');
    const b = await req.json().catch(() => ({}));
    s.comments = s.comments || [];
    s.comments.push({ id: newId('c'), by: profile.name, at: new Date().toISOString(), text: str(b.text, 1000) });
    await save('students', list);
    return json({ comments: s.comments });
  }

  /* ---- IF Classroom: lesson slides key + online rooms ---- */
  if (path === 'admin/seal-open' && method === 'POST') {   // director/admin: allow up to 600 slide images to be sealed in the next 20 minutes
    if (!profile || profile.role !== 'admin') return fail(403, 'admin');
    await S().setJSON('sealOpen', { until: Date.now() + 20 * 60e3, left: 600, by: profile.name || uid });
    return json({ ok: true });
  }
  if (path.startsWith('media/') && method === 'GET' && isClip(path.slice(6))) {
    if (asPage(req) || !(await clipOpen(profile, uid))(path.slice(6))) return fail(403, 'clip');
    return guard(await serveMedia(path.slice(6), req));
  }
  // IF Graded Audiobooks (app/graded): recorded narration for every account with full access, paid online learners included
  if (path.startsWith('media/graded/') && method === 'GET') {
    if (!isMember(profile)) return fail(403, 'member');
    return serveMedia(path.slice(6), req);
  }
  if (path.startsWith('media/') && method === 'GET') {
    let ok = isStaff(profile?.role);
    if (!ok && profile?.studentId) {
      const s = (await doc('students')).find(x => x.id === profile.studentId);
      ok = !!s && !/withdrawn|finished/i.test(s.status || '') && (await doc('classes')).some(c => inClass(c, s));
    }
    if (!ok && profile?.role === 'student' && profile.track === 'private') ok = (await doc('classes')).some(c => Array.isArray(c.uids) && c.uids.includes(uid) && !c.left);
    if (!ok) return fail(403, 'staff');
    return serveMedia(path.slice(6), req);
  }
  // signed media links (12 Dec 2026): the Telegram Mini App signs in through a header, which a <video>/<audio> element
  // cannot send, so the player asks here for links that work for 6 hours without the sign-in
  if (path === 'media-sign' && method === 'POST') {
    let ok = isStaff(profile?.role);
    if (!ok && profile?.studentId) {
      const s = (await doc('students')).find(x => x.id === profile.studentId);
      ok = !!s && !/withdrawn|finished/i.test(s.status || '') && (await doc('classes')).some(c => inClass(c, s));
    }
    if (!ok && profile?.role === 'student' && profile.track === 'private') ok = (await doc('classes')).some(c => Array.isArray(c.uids) && c.uids.includes(uid) && !c.left);
    if (!ok) return fail(403, 'staff');
    let b = {}; try { b = await req.json(); } catch {}
    const keys = (Array.isArray(b.keys) ? b.keys : []).filter(k => typeof k === 'string' && /^[\w./-]{1,200}$/.test(k) && !k.includes('..') && /\.(mp3|m4a|mp4)$/.test(k)).slice(0, 300);
    const exp = Math.floor(Date.now() / 1000 / 3600) * 3600 + 6 * 3600, out = {}, clips = keys.filter(isClip), no = [];
    for (const k of keys) if (!isClip(k)) { const g = mediaSig(k, exp); if (g) out[k] = exp + '.' + g; }
    if (!clips.length) return json({ s: out });
    // course-book clips get no link: no = the ones this person may not play now
    const open = await clipOpen(profile, uid); for (const k of clips) if (!open(k)) no.push(k);
    // gone = the clips that are not on the site (yet): the lesson shows no button for them
    const MS = getStore({ name: 'media', consistency: 'strong' }), gone = (await Promise.all(clips.map(async k => await MS.getMetadata(k) || await MS.getMetadata(k + '~meta') ? '' : k))).filter(Boolean);
    const c = user.telegram && no.length < clips.length ? ticketCookie(uid) : '';
    return Response.json({ s: out, no, gone }, { headers: { 'Cache-Control': 'no-store', ...(c ? { 'Set-Cookie': c } : {}) } });
  }
  if (path === 'materials' && method === 'GET') {
    // staff, and every IF Academy student who is in a class (they open the slide lessons of their own level in IF Classroom)
    let ok = isStaff(profile?.role);
    if (!ok && profile?.studentId) {
      const s = (await doc('students')).find(x => x.id === profile.studentId);
      ok = !!s && !/withdrawn|finished/i.test(s.status || '') && (await doc('classes')).some(c => inClass(c, s));
    }
    if (!ok && profile?.role === 'student' && profile.track === 'private') ok = (await doc('classes')).some(c => Array.isArray(c.uids) && c.uids.includes(uid) && !c.left);
    if (!ok) return fail(403, 'staff');
    const k = await S().get('contentKey', { type: 'json' });
    // keys: second keys for purchased lessons, kept only in Netlify environment variables (ESLB_KEY: the ESL Brains lessons, director 30 Nov 2026)
    const keys = {}; if (process.env.ESLB_KEY) keys.eslb = process.env.ESLB_KEY;
    // BOOKS_KEY: decks that carry pages of the director's coursebooks (Family and Friends, English File) are encrypted with it,
    // for IF Academy teachers and class students only (director, 4 Dec 2026)
    if (process.env.BOOKS_KEY) keys.bk = process.env.BOOKS_KEY;
    return json({ key: k?.key || null, keys, viewer: { name: profile.name, email: profile.email } });
  }
  if (path === 'materials/unlock' && method === 'POST') {
    if (!isStaff(profile?.role)) return fail(403, 'staff');
    const b = await req.json().catch(() => ({}));
    const k = await storeKeyFrom(b.code);
    return k ? json({ key: k }) : fail(403, 'code');
  }
  // online lesson records (30 Nov 2026): every room page checks in once a minute; a record per class and day says who was
  // there (teacher, students), from when to when and for how many minutes. Gaps over 3 minutes are not counted.
  //   store "school": online/<YYYY-MM> { '<classId>|<date>': { label, people: { uid: { n, staff, first, last, mins, slides } } } }
  if (path === 'classroom/here' && method === 'POST') {
    if (!profile) return fail(403, 'profile');
    const b = await req.json().catch(() => ({})), id = String(b.class || '');
    const staffNow = isStaff(profile.role);
    let mine = [];
    if (staffNow) { mine = await classesForTeacher(profile); mine = mine.concat(await soloRooms(profile, mine)); }
    else if (profile.studentId) { const st = (await doc('students')).find(x => x.id === profile.studentId), all = await doc('classes'); mine = addAccountClasses(all.filter(c => inClass(c, st)), all, user.id); }
    else if (profile.track === 'private') mine = accountClasses(await doc('classes'), user.id);
    const c = mine.find(x => x.id === id); if (!c) return fail(404, 'missing');
    const now = new Date(Date.now() + 5 * 3600e3), date = now.toISOString().slice(0, 10), hm = now.toISOString().slice(11, 16), key = 'online/' + date.slice(0, 7);
    const D = (await S().get(key, { type: 'json' })) || {}, rec = D[id + '|' + date] || (D[id + '|' + date] = { label: c.label, people: {} });
    const me = rec.people[user.id] || (rec.people[user.id] = { n: profile.name || user.email || 'Someone', staff: staffNow, first: hm, last: hm, mins: 0, at: 0 });
    const gap = (Date.now() - (me.at || 0)) / 60000;
    if (me.at && gap > 0 && gap <= 3) me.mins = Math.round((me.mins + gap) * 10) / 10;
    me.at = Date.now(); me.last = hm; if (b.video) me.video = true; if (b.deck) me.deck = String(b.deck).slice(0, 60);
    await S().setJSON(key, D);
    return json({ ok: true });
  }
  if (path === 'classroom/records' && method === 'GET') {
    if (!profile || !isStaff(profile.role)) return fail(403, 'staff only');
    const month = /^\d{4}-\d{2}$/.test(url.searchParams.get('month') || '') ? url.searchParams.get('month') : new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 7);
    const D = (await S().get('online/' + month, { type: 'json' })) || {};
    let allowed = null;
    if (profile.teacherId !== DIRECTOR_ID) { let mine = await classesForTeacher(profile); mine = mine.concat(await soloRooms(profile, mine)); allowed = new Set(mine.map(c => c.id)); }   // the manager: everything but the director's own lessons
    const list = Object.entries(D).filter(([k]) => !allowed || allowed.has(k.split('|')[0])).map(([k, r]) => ({ class: k.split('|')[0], date: k.split('|')[1], label: r.label,
      people: Object.values(r.people).map(x => ({ n: x.n, staff: !!x.staff, first: x.first, last: x.last, mins: Math.round(x.mins), video: !!x.video })).sort((a, b) => b.staff - a.staff || a.n.localeCompare(b.n)) }))
      .sort((a, b) => b.date.localeCompare(a.date) || a.label.localeCompare(b.label));
    return json({ month, list });
  }
  // the lesson room in the phone's own browser (14 Dec 2026): from the Telegram bot the camera does not work on iPhone/iPad.
  // Students only: a one-time link (10 minutes) that signs Safari/Chrome in and opens the room.
  if (path === 'browser-link' && method === 'POST') {
    if (!profile || profile.role !== 'student') return fail(403, 'students only');
    const b = await req.json().catch(() => ({})), room = String(b.room || '');
    const code = await makeBrowserLink(uid, '/me/#/room/' + room); if (!code) return fail(400, 'room');
    return json({ link: 'https://intellectfirst.com/api/school/qr/' + code });
  }
  // "💻 Online class" in the live room (1 Dec 2026): its students get the room link from the bot 15 minutes before each lesson
  if (path === 'classroom/online' && method === 'POST') {
    if (!profile || !isStaff(profile.role)) return fail(403, 'staff only');
    const b = await req.json().catch(() => ({})), id = String(b.class || '');
    let mine = await classesForTeacher(profile); mine = mine.concat(await soloRooms(profile, mine));
    if (!mine.some(c => c.id === id)) return fail(404, 'missing');
    const all = await doc('classes'), c = all.find(x => x.id === id); if (!c) return fail(404, 'missing');
    if (b.on) c.online = true; else delete c.online; await save('classes', all);
    return json({ ok: true, online: !!c.online });
  }
  // IF Library (director, 10 Dec 2026): PDF coursebooks paired with their slides; teachers assign them to groups and students (lib/library.mjs)
  if (path === 'library' || path.startsWith('library/')) {
    const myClasses = async () => {
      if (!profile) return [];
      const all = await doc('classes');
      if (isStaff(profile.role)) { const m = await classesForTeacher(profile); return m.concat(await soloRooms(profile, m)); }
      if (profile.studentId) { const st = (await doc('students')).find(x => x.id === profile.studentId); return st && !/withdrawn|finished/i.test(st.status || '') ? addAccountClasses(all.filter(c => inClass(c, st)), all, user.id) : []; }
      if (profile.track === 'private') return accountClasses(all, user.id);
      return [];
    };
    const r = await libraryRoute({ path: path.slice(8), method, req, url, profile, S, doc, save, myClasses });
    if (r) return r;
  }
  // the teacher chooses the class's book (director, 4 Dec 2026): students then see that book; young learners keep the IF course in the app
  if (path === 'classroom/book' && method === 'POST') {
    if (!profile || !isStaff(profile.role)) return fail(403, 'staff only');
    const b = await req.json().catch(() => ({})), id = String(b.class || ''), book = String(b.book || '').slice(0, 60);
    let mine = await classesForTeacher(profile); mine = mine.concat(await soloRooms(profile, mine));
    if (!mine.some(c => c.id === id) && profile.role !== 'admin') return fail(404, 'missing');
    // several lesson books per class (director, 12 Dec 2026): books: [ids], the first is the main one
    const list = Array.isArray(b.books) ? [...new Set(b.books.map(x => String(x).slice(0, 60)))].slice(0, 8) : (book ? [book] : []);
    if (list.some(x => !/^b-[a-z0-9-]{1,40}$/.test(x))) return fail(400, 'book');
    const all = await doc('classes'), c = all.find(x => x.id === id); if (!c) return fail(404, 'missing');
    await (await import('../lib/material-scope.mjs')).bookChosen(c, list, await doc('books'), uid, isDirector(profile));   // whose choice it was decides whether it opens answer keys
    if (list.length) { const was = c.deckBook; c.deckBook = list[0]; if (Array.isArray(b.books)) c.deckBooks = list; else c.deckBooks = [list[0]].concat((c.deckBooks || []).filter(x => x !== list[0] && x !== was)).slice(0, 8); }
    else { delete c.deckBook; delete c.deckBooks; }
    markOwn(c, isDirector(profile), await doc('teachers'));
    await save('classes', all);
    return json({ ok: true, deckBook: c.deckBook || '', deckBooks: Array.isArray(c.deckBooks) ? c.deckBooks : (c.deckBook ? [c.deckBook] : []), deckBooks: c.deckBooks || [] });
  }
  // the slide the teacher stopped at, per class and lesson (director, 5 Dec 2026): the next lesson opens there, in class or online
  if (path === 'classroom/pos' && method === 'POST') {
    if (!profile || !isStaff(profile.role)) return fail(403, 'staff only');
    const b = await req.json().catch(() => ({})), id = String(b.class || ''), deck = String(b.deck || '').slice(0, 80), n = Math.round(Number(b.n) || 0);
    if (!/^[a-z0-9-]{1,80}$/.test(deck) || !(n >= 1 && n <= 500)) return fail(400, 'pos');
    let mine = await classesForTeacher(profile); mine = mine.concat(await soloRooms(profile, mine));
    if (!mine.some(c => c.id === id)) return fail(404, 'missing');
    const all = await doc('classes'), c = all.find(x => x.id === id); if (!c) return fail(404, 'missing');
    c.pos = c.pos && typeof c.pos === 'object' ? c.pos : {};
    delete c.pos[deck]; c.pos[deck] = n;   // newest last; keep the last 30 lessons
    const ks = Object.keys(c.pos); if (ks.length > 30) ks.slice(0, ks.length - 30).forEach(k => delete c.pos[k]);
    if (!isLab(booksOf(c), deck)) c.lastDeck = deck;   // an extra from the Activity Lab doesn't move the class's place in its course
    await save('classes', all);
    return json({ ok: true });
  }
  // the live room remembers the class's book and last lesson (30 Nov 2026): the next time it opens on them
  if (path === 'classroom/deck' && method === 'POST') {
    if (!profile || !isStaff(profile.role)) return fail(403, 'staff only');
    const b = await req.json().catch(() => ({})), id = String(b.class || ''), deck = String(b.deck || '').slice(0, 80), book = String(b.book || '').slice(0, 60);
    let mine = await classesForTeacher(profile); mine = mine.concat(await soloRooms(profile, mine));
    if (!mine.some(c => c.id === id)) return fail(404, 'missing');
    const all = await doc('classes'), c = all.find(x => x.id === id); if (!c) return fail(404, 'missing');
    // lessons done with this class (director, 2 Dec 2026): first date each deck was taught, online or in class; {undo:true} takes one off
    c.taught = c.taught && typeof c.taught === 'object' ? c.taught : {};
    if (b.undo) delete c.taught[deck];
    // lessons finished in class before the online classroom existed (director, 5 Dec 2026): ticked as "earlier", nothing else changes
    else if (Array.isArray(b.fill)) { b.fill.slice(0, 150).map(x => String(x)).filter(x => /^[a-z0-9-]{1,80}$/.test(x)).forEach(x => { if (!c.taught[x]) c.taught[x] = 'earlier'; }); }
    else {
      // a lesson from a book the class doesn't use (the teacher looking at another level, 22 Dec 2026): it no longer becomes
      // the class's book, its last lesson or a lesson "done" — the class's book changes only in "Choose the book" (classroom/book)
      const own = booksOf(c), lab = isLab(own, deck);
      if (lab) { if (!c.taught[deck]) c.taught[deck] = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); }
      else if (book && own.length && !own.includes(book)) return json({ ok: true, other: true, taught: c.taught });
      if (!lab) { c.lastDeck = deck; if (book && !own.length) { if (/^b-[a-z0-9-]{1,40}$/.test(book)) await (await import('../lib/material-scope.mjs')).bookChosen(c, [book], await doc('books'), uid, isDirector(profile)); c.deckBook = book; } if (deck && !c.taught[deck]) c.taught[deck] = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); }
    }
    const keys = Object.keys(c.taught); if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(k => delete c.taught[k]);
    await save('classes', all);
    return json({ ok: true, taught: c.taught });
  }
  if ((path === 'classroom' || path === 'classroom/live' || path === 'classroom/guest-link') && method === 'GET' || (path === 'classroom/file' || path === 'classroom/canvas') && (method === 'GET' || method === 'POST')) {
    if (!profile) return fail(403, 'profile');
    let mine = [];
    if (isStaff(profile.role)) mine = await classesForTeacher(profile);
    else if (profile.studentId) {
      const s = (await doc('students')).find(x => x.id === profile.studentId), all = await doc('classes');
      mine = addAccountClasses(all.filter(c => inClass(c, s)), all, user.id);
    }
    else if (profile.track === 'private') mine = accountClasses(await doc('classes'), user.id);
    // individual students who have no class of their own yet (no timetable given): one room each, so every
    // teacher (the director included) sees all their private students here
    if (isStaff(profile.role)) mine = mine.concat(await soloRooms(profile, mine));
    if (mine.some(c => !c.meet)) {
      const all = await doc('classes');
      for (const c of all) if (mine.some(m => m.id === c.id) && !c.meet) c.meet = roomName(c);
      await save('classes', all);
      mine = all.filter(c => mine.some(m => m.id === c.id));
    }
    // the catch-all "Individual (local / native teacher)" groups are not a class anyone teaches together: each student has a row
    mine = mine.filter(c => !(SOLO_RX.test(c.label || '') && /^individual\b/i.test(c.label || '') && !(c.studentIds || []).length && !(c.uids || []).length));
    mine.sort((a, b) => (/individual/i.test(a.label) - /individual/i.test(b.label)) || String(a.label).localeCompare(String(b.label)));
    // Interactive lessons (27 Dec 2026, lib/canvas.mjs): the open step, private answers and the teacher's controls. Only lessons of a
    // course that the director opened for this class (lib/class-course.mjs). IF_CANVAS=off switches them off for the whole site.
    if (path === 'classroom/canvas') {
      if (((globalThis.Netlify?.env?.get('IF_CANVAS')) || process.env.IF_CANVAS) === 'off') return fail(404, 'off');
      const c = mine.find(x => x.id === url.searchParams.get('class')); if (!c) return fail(404, 'missing');
      const text = method === 'POST' ? await req.text() : ''; if (text.length > 20000) return fail(413, 'long');
      let b = null; if (method === 'POST') { try { b = JSON.parse(text); } catch {} if (!b || typeof b !== 'object') return fail(400, 'json'); }
      const staffNow = isStaff(profile.role), open = id => { const k = courseOf(id); return !!k && (staffNow ? mayTeach(profile, user.id, c, k) : hasCourse(c, k)); }, B = blobStores(getStore);
      const lessons = { list: async () => (await B.lessons.list()).filter(open), get: async id => open(id) ? B.lessons.get(id) : null, media: async (id, f) => open(id) ? B.lessons.media(id, f) : null };
      try {
        const r = await canvas({ store: B.store, lessons, cls: c.id, one: SOLO_RX.test(c.label || '') || new Set([...(c.studentIds || []), ...(c.uids || [])]).size === 1, me: { uid: user.id, name: profile.name || 'Student', staff: staffNow } }, b, { list: url.searchParams.get('list') === '1', home: url.searchParams.get('home') === '1', hw: url.searchParams.get('hw') || '', media: url.searchParams.get('media') || '' });
        if ('media' in r) {
          if (!r.media) return fail(404, 'missing');
          const f = url.searchParams.get('media'), size = r.media.byteLength, h = { 'Content-Type': ({ webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', m4a: 'audio/mp4' })[f.split('.').pop()] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=86400', 'Accept-Ranges': 'bytes' };
          const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');   // iPhones play sound only from a server that sends parts of a file
          if (m && +m[1] < size) { const end = m[2] ? Math.min(+m[2], size - 1) : size - 1; return new Response(r.media.slice(+m[1], end + 1), { status: 206, headers: { ...h, 'Content-Range': `bytes ${m[1]}-${end}/${size}` } }); }
          return new Response(r.media, { headers: h });
        }
        return json(stamp(r, url.searchParams.get('pv'), staffNow));
      } catch (e) { if (!e.status) throw e; return fail(e.status, e.code); }
    }
    // Class chat attachments (director, 5 Dec 2026): anyone in the lesson sends a file (5 MB max); only that class's
    // members can open it. Kept in the "roomfiles" store under <class>/<id>.
    if (path === 'classroom/file') {
      const c = mine.find(x => x.id === url.searchParams.get('class'));
      if (!c) return fail(404, 'missing');
      const RF = getStore({ name: 'roomfiles', consistency: 'strong' });
      if (method === 'POST') {
        const buf = new Uint8Array(await req.arrayBuffer());
        if (!buf.length) return fail(400, 'empty');
        if (buf.length > 5 * 1024 * 1024) return fail(413, 'too-big');
        let name = ''; try { name = decodeURIComponent(req.headers.get('x-file-name') || ''); } catch {}
        name = name.replace(/[\\/\r\n"<>]/g, '_').slice(0, 120) || 'file';
        const type = String(req.headers.get('content-type') || 'application/octet-stream').slice(0, 100);
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        const meta = { name, type, size: buf.length, by: user.id, at: new Date().toISOString() };
        await RF.set(`${c.id}/${id}`, buf, { metadata: meta });
        return json({ file: { id, name, type, size: buf.length } });
      }
      const id = String(url.searchParams.get('id') || '').replace(/[^a-z0-9]/g, '');
      const r = id ? await RF.getWithMetadata(`${c.id}/${id}`, { type: 'arrayBuffer' }) : null;
      if (!r) return new Response('Not found', { status: 404 });
      const m = r.metadata || {}, safe = /^(image\/(png|jpe?g|gif|webp)|application\/pdf|audio\/[a-z0-9.+-]+|video\/(mp4|webm))$/i.test(m.type || '');
      const dl = url.searchParams.get('dl') === '1' || !safe;
      return new Response(r.data, { headers: { 'Content-Type': safe ? m.type : 'application/octet-stream', 'Content-Disposition': `${dl ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(m.name || 'file')}`, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=86400' } });
    }
    if (path === 'classroom/guest-link') {
      if (!isStaff(profile.role)) return fail(403, 'staff only');
      const c = mine.find(x => x.id === url.searchParams.get('class')); if (!c) return fail(404, 'missing');
      if (!c.meet) return fail(409, 'open the lesson first');
      const exp = String(Math.floor(Date.now() / 1000) + 24 * 3600), sg = guestSig(c.id + '|' + c.meet, exp); if (!sg) return fail(503, 'key');
      return json({ link: `${url.origin}/call/?g=${encodeURIComponent(c.id)}.${c.meet}.${exp}.${sg}`, until: +exp * 1000 });
    }
    if (path === 'classroom/live') {
      // one class's live lesson: an Ably token for the slide sync (staff publish, students listen) and, when JaaS is set up, a video token
      const c = mine.find(x => x.id === url.searchParams.get('class'));
      if (!c) return fail(404, 'missing');
      const staffNow = isStaff(profile.role), ch = 'live:class:' + c.meet;   // under live:* like IF Live (30 Nov 2026: class:* stayed on "Reconnecting…")
      // <channel>:ink carries the teacher's pen and whiteboard (29 Nov 2026): staff draw, students watch
      const token = ablyToken((staffNow ? 'teach-' : 'stu-') + user.id, { [ch]: staffNow ? ['publish', 'subscribe', 'presence'] : ['subscribe', 'presence'], [ch + ':ink']: ['publish', 'subscribe'], [ch + ':chat']: ['publish', 'subscribe'], [ch + ':rtc']: ['publish', 'subscribe', 'presence'] });   // :rtc — IF Call connection messages   // :chat — the class chat, everyone writes
      const video = jaasToken({ room: c.meet, name: profile.name, email: profile.email, id: user.id, moderator: staffNow });
      /* IF Call (11 Dec 2026): a class switches to the call that works in Russia as soon as anyone opens it from
         ru.intellectfirst.com (?ru=1), or when the teacher chooses it (?vmode=if / jaas); the choice is kept on the class */
      /* 17 Dec 2026: the standard call (8x8) stopped accepting calls for everyone ("conferenceRequestFailed"), so IF Call is now
         the default for every class; a class uses 8x8 only when the teacher chooses "switch to the standard call" (c.vm = 'jaas') */
      const want = url.searchParams.get('vmode') || (url.searchParams.get('ru') === '1' ? 'if' : '');
      if (c.vm === 'jaas' || c.rtc) {   // 17 Dec 2026 (evening): 8x8 still refuses calls, so every class is put back on IF Call
        const all = await doc('classes'), cc = all.find(x => x.id === c.id);
        if (cc) { delete cc.vm; delete cc.rtc; await save('classes', all); c.vm = cc.vm; }
      }
      return json({ class: { id: c.id, label: c.label, bookId: c.bookId || '', meet: c.meet, deckBook: c.deckBook || '', deckBooks: Array.isArray(c.deckBooks) ? c.deckBooks : (c.deckBook ? [c.deckBook] : []), lastDeck: c.lastDeck || '', pos: c.pos || {}, online: !!c.online }, channel: ch, token, video, teacher: staffNow,
        vmode: 'if', rtc: rtcConfig(user.id) });
    }
    // online: the class is taught online (the room's "Online class" box); mine: the signed-in teacher teaches it (the director's own
    // classes on his "My classes" tab, director 11 Dec 2026)
    const myT = profile.teacherId || (profile.role === 'admin' ? DIRECTOR_ID : '');
    return json({ classes: mine.map(c => ({ id: c.id, label: c.label, schedule: c.schedule || '', room: c.room || '', bookId: c.bookId || '', teacherId: c.teacherId || '', meet: c.meet, deckBook: c.deckBook || '', deckBooks: Array.isArray(c.deckBooks) ? c.deckBooks : (c.deckBook ? [c.deckBook] : []), lastDeck: c.lastDeck || '', taught: c.taught || {}, pos: c.pos || {}, online: !!c.online, own: c.own || [], ownKey: Object.values(CLASS_COURSES).some(b => mayTeach(profile, user.id, c, courseOf(b.slice(2) + '-'))), mine: !!myT && c.teacherId === myT })) });
  }

  /* ---- export (admin: everything; teachers: their own classes) ---- */
  if (path === 'export' && method === 'GET') {
    if (!isStaff(profile.role)) return fail(403, 'staff');
    const classes = await classesForTeacher(profile);
    const want = url.searchParams.get('class') || '';
    const pick = want ? classes.filter(c => c.id === want) : classes;
    if (want && !pick.length) return fail(404, 'missing');
    const labels = pick.map(c => c.label), all = !want && profile.role === 'admin';
    const students = (await doc('students')).filter(s => all || (s.classes || []).some(l => labels.includes(l)));
    const ieltsOf = async id => ((await U().get(`u/${id}/index`, { type: 'json' })) || []).map(a => ({ at: a.at, skill: a.skill || 'writing', title: a.title || '', task: a.task || '', part: a.part || '', mock: !!a.mock, band: a.band, criteria: a.criteria || null, words: a.words ?? null }));
    const rows = await Promise.all(students.map(async s => {
      const p = s.uid ? await getProfile(s.uid) : null;
      return { id: s.id, first: s.first, last: s.last, classes: s.classes || [], status: s.status || '', level: s.level || '', phone: s.phone || '', parentPhone: s.parentPhone || '',
        registered: !!p, email: p?.email || s.email || '', since: p?.since || null, lastActive: p?.lastActive || null,
        tests: s.tests || [], ielts: p ? await ieltsOf(s.uid) : [] };
    }));
    // admin, whole school: also student accounts not yet matched to a record
    if (all) {
      const dir = (await U().get('directory', { type: 'json' })) || {};
      for (const [id, d] of Object.entries(dir)) {
        if (d.role !== 'student' || d.studentId) continue;
        const p = await getProfile(id);
        rows.push({ id: '', first: d.name || '', last: '', classes: [], status: 'no school record', level: '', phone: p?.phone || '', parentPhone: '',
          registered: true, email: d.email || '', since: p?.since || null, lastActive: p?.lastActive || null, tests: [], ielts: await ieltsOf(id) });
      }
    }
    if (noContacts(profile)) rows.forEach(r => { r.phone = ''; r.parentPhone = ''; r.email = ''; });
    return json({ generatedAt: new Date().toISOString(), by: profile.name, scope: want ? pick[0].label : (all ? 'Whole school' : 'My classes'), rows });
  }

  /* ---- admin ---- */
  if (path.startsWith('admin/')) {
    if (profile.role !== 'admin') return fail(403, 'admin');
    const founder = isDirector(profile);
    // investor accounts: the director only, never the manager
    if (/^admin\/investors(\/|$)/.test(path)) {
      if (!founder) return fail(403, 'director');
      const { investorAdmin } = await import('../lib/investor-accounts.mjs');
      const r = await investorAdmin(method, path.slice('admin/investors'.length), method === 'POST' ? (await req.json().catch(() => null)) || {} : {}, uid);
      return json(r.body, r.status);
    }
    // the manager (and the director) add one ordinary office expense: add-only, the reply has no figures (24 Dec 2026)
    if (path === 'admin/expense-submit') {
      if (method !== 'POST') return fail(405, 'method');
      const b0 = await req.json().catch(() => null);
      const { submit } = await import('../lib/expsubmit.mjs');
      const r = await submit(uid, profile.name, b0);
      return r.ok ? json({ ok: true, ref: r.ref }) : fail(r.error === 'limit' ? 429 : 400, r.error);
    }
    // the school's income/expense ledger and the bulk import that writes it: the director only, never the manager (23 Dec 2026)
    if ((/^admin\/finance(\/|$)/.test(path) || path === 'admin/import-all') && profile.teacherId !== DIRECTOR_ID) return fail(403, 'director');
    const b = method === 'GET' ? {} : await req.json().catch(() => ({}));
    if (path === 'admin/all' && method === 'GET') {
      const [students, classes, teachers, books] = await Promise.all([doc('students'), doc('classes'), doc('teachers'), doc('books')]);
      const dir = (await U().get('directory', { type: 'json' })) || {};
      const me = profile.teacherId === DIRECTOR_ID;   // the director's private students are his alone
      return json({ students, classes: hidePrivate(classes, profile), teachers, books, accounts: Object.entries(dir).filter(([, d]) => me || (d.role !== 'investor' && (d.track !== 'private' || d.studentId))).map(([id, d]) => ({ id, ...d })) });
    }
    if (path === 'admin/tasks' && method === 'GET') return json({ tasks: await openTasks() });
    if (path === 'admin/tasks/done' && method === 'POST') { await dismissTask(b.key); return json({ tasks: await openTasks() }); }
    /* ---- a staff member's page (teacher record + account): the director and the manager see and amend it ---- */
    const sp = path.match(/^admin\/staff\/([A-Za-z0-9-]+)$/);
    if (sp && (method === 'GET' || method === 'PUT')) {
      const id = sp[1], teachers = await doc('teachers'), dir = (await U().get('directory', { type: 'json' })) || {};
      let t = teachers.find(x => x.id === id) || null;
      let suid = t ? (t.uid || Object.keys(dir).find(u => dir[u].teacherId === t.id && isStaff(dir[u].role)) || null) : (dir[id] && isStaff(dir[id].role) ? id : null);
      if (!t && !suid) { const pp = await getProfile(id); if (pp && isStaff(pp.role)) suid = id; }
      let p2 = suid ? await getProfile(suid) : null;
      if (!t && p2?.teacherId) t = teachers.find(x => x.id === p2.teacherId) || null;
      if (!t && !p2) return fail(404, 'missing');
      if (method === 'PUT') {
        if (!founder && (t?.id === DIRECTOR_ID || isDirector(p2))) return fail(403, 'director');
        if (b.teacher && t) { for (const k of ['name', 'role', 'phone', 'email']) if (k in b.teacher) t[k] = str(b.teacher[k], 120); await save('teachers', teachers); }
        if (b.profile && p2) {
          for (const k of ['name', 'phone', 'city', 'birth', 'about']) if (k in b.profile) p2[k] = str(b.profile[k], k === 'about' ? 600 : 120);
          for (const k of ['education', 'experience', 'skillsHard', 'skillsSoft', 'hobbies']) if (k in b.profile) p2[k] = String(b.profile[k] == null ? '' : b.profile[k]).slice(0, 3000);
          await putProfile(suid, p2);
        }
      }
      const month = /^\d{4}-\d{2}$/.test(url.searchParams.get('month') || '') ? url.searchParams.get('month') : todayStr().slice(0, 7);
      const cls = t ? (await doc('classes')).filter(c => c.teacherId === t.id) : [];
      // pay so far this period, worked out from the lesson log at this moment (the director only)
      let pay = null;
      if (profile.teacherId === 't-abdoulie') try {
        const { payroll } = await import('../lib/payroll.mjs'); const P = await payroll(month);
        const row = t ? P.teachers.find(x => x.teacherId === t.id) : null, fx = suid ? P.fixed.find(f => f.uid === suid) : null;
        if (row || fx) pay = { ...(row || { total: 0, items: [], hours: 0, lessons: 0, rule: '' }), rules: P.rules, from: P.from, to: P.to, fixed: fx || null };
      } catch (e) { console.error('staff pay', e.message); }
      return json({ id, month, teacher: t, uid: suid, pay,
        profile: p2 ? { name: p2.name, role: p2.role, email: p2.email || '', phone: p2.phone || '', city: p2.city || '', birth: p2.birth || '', about: p2.about || '', photo: p2.photo, education: p2.education || '', experience: p2.experience || '', skillsHard: p2.skillsHard || '', skillsSoft: p2.skillsSoft || '', hobbies: p2.hobbies || '' } : null,
        classes: cls.map(c => ({ id: c.id, label: c.label, schedule: c.schedule || '', room: c.room || '' })),
        teaching: cls.length ? await teachingHours(cls, month) : null,
        admin: suid ? await adminHours(suid, month) : null });
    }
    const coll = path.match(/^admin\/(students|classes|teachers|books)$/);
    if (coll && method === 'PUT') {
      // save one item (create or update)
      const list = await doc(coll[1]); const item = b.item || {};
      // the director's teacher record, and which account a teacher record belongs to, decide who is signed in as the director
      if (coll[1] === 'teachers' && !founder && (item.id === DIRECTOR_ID || (item.uid || null) !== ((list.find(x => x.id === item.id) || {}).uid || null) && 'uid' in item)) return fail(403, 'director');
      const prefix = { students: 's', classes: 'c', teachers: 't', books: 'b' }[coll[1]];
      if (coll[1] === 'classes' && !founder) { delete item.own; delete item.ownFor; }   // only the director opens a private course for a class
      let before = null;
      if (!item.id) { item.id = newId(prefix); list.push(item); }
      else { const i = list.findIndex(x => x.id === item.id); before = i >= 0 ? structuredClone(list[i]) : null; if (i < 0) list.push(item); else list[i] = { ...list[i], ...item }; }
      await save(coll[1], list);
      if (coll[1] === 'students' && 'pay' in item) await syncTuition(before, list.find(x => x.id === item.id));
      return json({ [coll[1]]: list });
    }
    const del = path.match(/^admin\/(students|classes|teachers|books)\/([A-Za-z0-9-]+)$/);
    if (del && method === 'DELETE') {
      if (!founder && del[1] === 'teachers' && del[2] === DIRECTOR_ID) return fail(403, 'director');
      const list = (await doc(del[1])).filter(x => x.id !== del[2]);
      await save(del[1], list);
      return json({ [del[1]]: list });
    }
    if (path === 'admin/import' && method === 'POST') {
      const list = await doc('students'), rows = Array.isArray(b.rows) ? b.rows.slice(0, 3000) : [];
      const res = b.kind === 'tests' ? mergeTests(list, rows) : mergeStudents(list, rows);
      await save('students', list);
      // re-link accounts that registered before their record existed
      const dir = (await U().get('directory', { type: 'json' })) || {};
      for (const [id, d] of Object.entries(dir)) {
        if (d.role === 'student' && !d.studentId) { const p = await getProfile(id); if (p?.phone) { const np = await linkByPhone(id, p); if (np.studentId) await putProfile(id, np); } }
      }
      return json({ ...res, total: list.length });
    }
    // free accounts: approve as a school / individual student, mark paid, or decline the request
    if (path === 'admin/access' && method === 'POST') {
      const p = await getProfile(str(b.uid, 60)); if (!p) return fail(404, 'missing');
      if (lockedAccount(p, b, founder)) return fail(403, lockedAccount(p, b, founder));
      if (b.action === 'staff') {   // approve a staff sign-up: teacher / SMM / reception → staff account; manager → administrator
        const pos = ['teacher', 'manager', 'smm', 'reception', 'other'].includes(b.position) ? b.position : (p.staffPos || 'other');
        p.role = pos === 'manager' ? 'admin' : 'teacher'; p.staffPos = pos; p.track = ''; p.manager = pos === 'manager'; p.smm = pos === 'smm';
        delete p.request; delete p.declined;
        if (b.teacherId) { const list = await doc('teachers'); list.forEach(t => { if (t.uid === b.uid) t.uid = null; }); const t = list.find(x => x.id === b.teacherId); if (t) { t.uid = b.uid; p.teacherId = t.id; } await save('teachers', list); }
        await putProfile(b.uid, p);
        await addNote(b.uid, { kind: 'access', text: `Welcome to the IF Academy team! Your staff account is ready (${{ teacher: 'teacher', manager: 'manager', smm: 'SMM', reception: 'reception', other: 'staff' }[pos]}).` }).catch(() => {});
        return json({ profile: p });
      }
      if (isStaff(p.role)) return fail(400, 'staff');
      if (b.action === 'approve') {
        delete p.declined; p.role = 'student'; p.track = TRACKS.includes(b.track) ? b.track : (p.request?.track && p.request.track !== 'outside' ? p.request.track : 'private');
        if (p.track === 'alumni') { p.alumni = true; p.alumniUntil = new Date(Date.now() + 365 * 864e5).toISOString(); }
        delete p.request; Object.assign(p, await linkByPhone(b.uid, p));
      } else if (b.action === 'subscriber') {   // not an IF student: an online subscriber with the free 7-day trial, then a paid plan (7 Dec 2026)
        delete p.declined; delete p.request; p.role = 'guest'; p.track = 'outside';
        const days = +(await membership()).trialDays || TRIAL_DAYS, until = Date.now() + days * 864e5;
        if (!paidActive(p) && !(p.trialUntil && Date.parse(p.trialUntil) > until)) p.trialUntil = new Date(until).toISOString();
      } else if (b.action === 'level') {   // the director sets a student's level / course on their profile (e.g. IELTS)
        p.level = str(b.level, 40); if (b.goals != null) p.goals = str(b.goals, 600);
      } else if (b.action === 'paid') {
        const months = Math.max(1, Math.min(24, Math.round(+b.months || 1)));
        const from = paidActive(p) ? new Date(p.paidUntil) : new Date();
        from.setMonth(from.getMonth() + months);
        p.paidUntil = from.toISOString(); p.track = p.track || 'outside'; delete p.request;
        const amount = Math.round(+String(b.amount || '').replace(/[^\d.]/g, '') || 0) || (b.amount === '' || b.amount == null ? (p.role === 'student' ? (+(await membership()).studentPlan || 4990) * months : +((await membership())[p.track === 'tutor' ? 'teacherPlans' : 'plans'][months] || 0)) : 0);
        if (amount > 0) {
          const fin = await finDoc(), today = new Date().toISOString().slice(0, 10);
          fin.push({ id: newId('f'), month: today.slice(0, 7), date: today, type: 'income', category: p.track === 'tutor' ? 'Teacher plan' : 'Online membership', amount, note: `${p.name} · ${months} month${months > 1 ? 's' : ''}`, source: `member:${b.uid}:${Date.now()}` });
          await S().setJSON('finance', fin);
        }
      } else if (b.action === 'stop') { p.paidUntil = null; p.trialUntil = new Date(0).toISOString(); p.declined = true; if (p.role === 'student') { p.role = 'guest'; p.track = p.track === 'private' || p.track === 'if' ? p.track : 'outside'; } }
      else if (b.action === 'decline') { delete p.request; p.declined = true; }
      else return fail(400, 'action');
      await putProfile(b.uid, p);
      return json({ profile: p });
    }
    if (path === 'admin/results' && method === 'GET') return json({ results: await loadResults() });
    if (path === 'admin/results' && method === 'POST') { const r = await editResult(b); return r ? json({ result: r }) : fail(400, 'name-and-score'); }
    if (path === 'admin/feedback' && method === 'GET') return json({ feedback: (await loadFeedback()).slice().sort((x, y) => (y.editedAt || y.at).localeCompare(x.editedAt || x.at)) });
    const fbk = path.match(/^admin\/feedback\/([a-z0-9]+)$/);
    if (fbk && method === 'POST') { const r = await decideFeedback(fbk[1], b, profile.name); return r ? json({ feedback: r }) : fail(404, 'missing'); }
    /* payment receipts sent to the Telegram bot */
    if (path === 'admin/receipts' && method === 'GET') return json({ receipts: (await listReceipts()).filter(r => !r.private || profile.teacherId === 't-abdoulie').slice(-120).reverse().map(({ chatId, msgId, ...r }) => r) });
    const rd = path.match(/^admin\/receipts\/([a-z0-9]+)$/);
    if (rd && method === 'POST') { let r; try { r = await decideReceipt(rd[1], !!b.ok, profile.name); } catch (e) { if (typeof e.code !== 'string') throw e; console.error('receipt decision', e.message); return fail(e.code === 'unsure' ? 503 : 409, 'payment-' + e.code); } return r ? json({ receipt: r }) : fail(404, 'missing'); }
    const rf = path.match(/^admin\/receipt-file\/([a-z0-9]+)$/);
    if (rf && method === 'GET') { const f = await receiptFile(rf[1]); if (!f) return fail(404, 'missing'); return new Response(f.data, { headers: { 'Content-Type': f.metadata?.type || 'application/octet-stream', 'Cache-Control': 'private, max-age=3600' } }); }
    if (path === 'admin/membership' && method === 'PUT') {
      const plans = {}; for (const k of [1, 3, 6, 12]) { const v = Math.round(+String(b.plans?.[k] ?? '').replace(/[^\d]/g, '')); if (v > 0) plans[k] = v; }
      const old = (await S().get('membership', { type: 'json' })) || {};
      let teacherPlans = old.teacherPlans; if (b.teacherPlans) { teacherPlans = {}; for (const k of [1, 3, 6, 12]) { const v = Math.round(+String(b.teacherPlans[k] ?? '').replace(/[^\d]/g, '')); if (v > 0) teacherPlans[k] = v; } }
      const m = { plans, ...(teacherPlans ? { teacherPlans } : {}), trialDays: Math.max(0, Math.min(30, Math.round(+b.trialDays || 0))), offer: str(b.offer, 200), price: str(b.price, 120), how: str(b.how, 800), free: str(b.free, 600), at: new Date().toISOString() };
      await S().setJSON('membership', m);
      return json({ membership: await membership() });
    }
    if (path === 'admin/link' && method === 'POST') {
      // manually link / unlink an account to a student or teacher record, or change role
      const p = await getProfile(str(b.uid, 60)); if (!p) return fail(404, 'missing');
      if (lockedAccount(p, b, founder)) return fail(403, lockedAccount(p, b, founder));
      if ('role' in b && RANK[b.role]) p.role = b.role;
      if ('alumni' in b) p.alumni = !!b.alumni;
      if ('duty' in b) { p.manager = b.duty === 'manager'; p.smm = b.duty === 'smm'; if (p.smm && !isStaff(p.role)) p.role = 'teacher'; }
      if ('studentId' in b) {
        const list = await doc('students');
        list.forEach(s => { if (s.uid === b.uid) s.uid = null; });
        const s = list.find(x => x.id === b.studentId); if (s) s.uid = b.uid;
        p.studentId = s ? s.id : null; await save('students', list);
      }
      if ('teacherId' in b) {
        const list = await doc('teachers');
        list.forEach(t => { if (t.uid === b.uid) t.uid = null; });
        const t = list.find(x => x.id === b.teacherId); if (t) t.uid = b.uid;
        p.teacherId = t ? t.id : null; await save('teachers', list);
      }
      await putProfile(b.uid, p);
      return json({ profile: p });
    }
    if (path === 'admin/import-all' && method === 'POST') {
      // Full IF Admin export (sheets: Students, Payments, Expenses, Test Results, Attendance)
      const list = await doc('students');
      const rows = (b.students || []).slice(0, 3000);
      const st = mergeStudents(list, rows.map(r => ({ name: r.name, phone: r.phone, classes: r.all_groups || r.group, level: r.level, status: r.status, notes: r.note })));
      const nk = n => str(n).toLowerCase().replace(/\s+/g, ' ');
      const RENAMED = Object.assign({}, ...(seed.patches || []).flatMap(p => Object.values(p.classes || {}).filter(c => c.renameFrom).map(c => ({ [c.renameFrom]: c.label }))));
      const idMap = {};
      for (const r of rows) {
        const key = phoneKey(r.phone);
        const s = (key && key.length >= 10 && list.find(x => phoneKey(x.phone) === key && nk(`${x.first} ${x.last}`) === nk(r.name))) ||
          list.find(x => nk(`${x.first} ${x.last}`) === nk(r.name)) || (key && key.length >= 10 && list.find(x => phoneKey(x.phone) === key));
        if (s) { idMap[r.student_id] = s; if (r.no_fee) s.noFee = true; }
      }
      // payments → tuition plan + income entries
      let fin = await finDoc(); const have = new Set(fin.map(e => e.source).filter(Boolean));
      let income = 0, expenses = 0, plans = 0;
      const pays = (b.payments || []).slice().sort((x, y) => String(x.month).localeCompare(String(y.month)));
      const touched = new Set();
      for (const r of pays) {
        const s = idMap[r.student_id]; const month = /^\d{4}-\d{2}/.test(r.month || '') ? String(r.month).slice(0, 7) : ''; if (!month) continue;
        const paid = Math.round(+r.paid || 0), due = Math.round(+r.net_due || 0);
        if (paid > 0) {
          const src = `imp-pay:${month}:${r.student_id}`;
          if (!have.has(src)) { const e = cleanEntry({ month, date: r.payment_date || '', type: 'income', category: 'Tuition', amount: paid, note: [r.student, r.method].filter(Boolean).join(' · '), source: src }); if (e) { fin.push(e); have.add(src); income++; } }
        }
        if (!s || s.noFee || !(due > 0)) continue;
        s.pay = s.pay || { fee: 0, dueDay: 0, paid: {} }; s.pay.paid = s.pay.paid || {};
        s.pay.fee = due; touched.add(s.id);
        const dd = /^\d{4}-\d{2}-(\d{2})/.exec(r.due_date || ''); if (dd) s.pay.dueDay = Math.min(28, +dd[1]);
        if (r.method) { s.pay.methods = s.pay.methods || {}; s.pay.methods[month] = s.pay.methods[month] || r.method; }
        if (/^paid$/i.test(r.status || '') || (paid >= due && due > 0)) s.pay.paid[month] = /^\d{4}-\d{2}-\d{2}$/.test(r.payment_date || '') ? r.payment_date : `${month}-01`;
        else if (!s.pay.methods?.[month]) delete s.pay.paid[month]; // a payment recorded on the website wins over an older export
      }
      plans = touched.size;
      for (const r of (b.expenses || [])) {
        const src = `imp-exp:${r.expense_id || [r.date, r.category, r.amount, r.description].join('|')}`;
        if (have.has(src)) continue;
        const e = cleanEntry({ month: String(r.month || '').slice(0, 7), date: r.date || '', type: 'expense', category: r.category || 'Other', amount: r.amount,
          note: [r.description, r.staff, r.paid_from ? 'paid from ' + r.paid_from : ''].filter(Boolean).join(' · '), source: src, investor: /own money/i.test(String(r.ruslan || '')) });
        if (e) { fin.push(e); have.add(src); expenses++; }
      }
      await S().setJSON('finance', fin);
      // test results
      let tests = 0; const sk = ['grammar', 'vocabulary', 'pronunciation', 'reading', 'listening', 'speaking', 'writing'];
      for (const r of (b.tests || [])) {
        const s = idMap[r.student_id]; if (!s) continue;
        const t = { id: newId('t'), test: str(r.course ? `${r.test} · ${r.course}` : r.test, 120), date: str(r.date, 20), score: str(r.score, 40), max: str(r.max, 20), band: '',
          note: sk.filter(k => r[k] != null && r[k] !== '').map(k => `${k[0].toUpperCase() + k.slice(1)} ${r[k]}`).join(', ').slice(0, 300) };
        if (!t.test) continue; s.tests = s.tests || [];
        if (!s.tests.some(x => x.test === t.test && x.date === t.date && String(x.score) === t.score)) { s.tests.push(t); tests++; }
      }
      // attendance: { [studentId]: [{d, c, m}] }  m = P present, UA unexcused, EA excused, FZ frozen
      const att = (await S().get('attendance', { type: 'json' })) || {}; let marks = 0;
      for (const r of (b.attendance || [])) {
        const s = idMap[r.student_id]; if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(r.date || '')) continue;
        const c = RENAMED[r.group] || str(r.group, 80), m = str(r.mark, 4).toUpperCase(); if (!m) continue;
        const a = att[s.id] || (att[s.id] = []); const i = a.findIndex(x => x.d === r.date && x.c === c);
        if (i >= 0) a[i].m = m; else { a.push({ d: r.date, c, m }); marks++; }
      }
      for (const k of Object.keys(att)) att[k].sort((x, y) => x.d.localeCompare(y.d));
      await S().setJSON('attendance', att);
      await save('students', list);
      const dir = (await U().get('directory', { type: 'json' })) || {};
      for (const [id, d] of Object.entries(dir)) if (d.role === 'student' && !d.studentId) { const p = await getProfile(id); if (p?.phone) { const np = await linkByPhone(id, p); if (np.studentId) await putProfile(id, np); } }
      return json({ students: st, matched: Object.keys(idMap).length, plans, income, expenses, tests, marks, total: list.length });
    }
    if (path === 'admin/pay-default' && method === 'POST') {
      const day = Math.round(+b.dueDay || 0); if (!(day >= 1 && day <= 28)) return fail(400, 'day');
      const list = await doc('students'); let n = 0;
      for (const s of list) if (s.pay && +s.pay.fee > 0 && !(+s.pay.dueDay >= 1)) { s.pay.dueDay = day; n++; }
      await save('students', list); return json({ updated: n, students: list });
    }
    /* ---------- student logins made by the school (login = phone number, one-time password) ---------- */
    if (path === 'admin/logins' && method === 'GET') {
      const list = await doc('students'), L = (await S().get('logins', { type: 'json' })) || {};
      const dir = (await U().get('directory', { type: 'json' })) || {};
      const links = await getLinks(), me = profile.teacherId === DIRECTOR_ID;
      return json({ rows: list.filter(st => !/withdrawn|finished/i.test(st.status || '')).map(st => {
        const l = L[st.id], acc = st.uid && dir[st.uid], m0 = st.uid ? null : unlinkedMatch(st, dir), m = m0 && (me || dir[m0.uid].track !== 'private') ? m0 : null;
        return { former: st.status === 'withdrawn', alumni: !!acc?.alumni, sid: st.id, name: `${st.first} ${st.last}`.trim(), phone: st.phone || '', classes: st.classes || [], uid: st.uid || null,
          email: acc?.email || null, login: l?.login || null, pw: l?.pw || null, made: l?.at || null, changed: l?.changed || null, own: !!(st.uid && !l),
          bot: !!chatOf(links, st.uid, st.id), botOnly: !st.uid && !!dir['sid:' + st.id], match: m };
      }) });
    }
    if ((path === 'admin/logins/create' || path === 'admin/logins/reset') && method === 'POST') return json(await makeLogins(b.sids, path === 'admin/logins/reset', true));
    // send the saved password to the student's own chat with the bot; it becomes permanent
    if (path === 'admin/logins/send' && method === 'POST') {
      const sid = String((b.sids || [])[0] || ''), L = (await S().get('logins', { type: 'json' })) || {}, l = L[sid];
      if (!l || !l.pw || !l.uid) return fail(400, 'no password');
      const pr = await getProfile(l.uid); if (pr && pr.mustChange) { delete pr.mustChange; await U().setJSON(`u/${l.uid}/profile`, pr); }
      const moved = await adoptBot(sid, l.uid);
      return json({ ok: true, result: await sendLogin({ sid, uid: l.uid, login: l.login, pw: l.pw }), moved });
    }
    // a personal QR sign-in for a student's account (6 Dec 2026): scanning it keeps that phone signed in; a new code switches the old one off
    if (path === 'admin/logins/qr' && method === 'POST') {
      const sid = String((b.sids || [])[0] || ''), st = (await doc('students')).find(x => x.id === sid), L = (await S().get('logins', { type: 'json' })) || {};
      const uid = (st && st.uid) || L[sid]?.uid; if (!st || !uid) return fail(400, 'no account');
      if (await notStudent(uid)) return fail(400, 'not-a-student');
      const code = await makeQr(uid, sid, `${st.first || ''} ${st.last || ''}`.trim());
      return json({ ok: true, name: `${st.first || ''} ${st.last || ''}`.trim(), link: 'https://intellectfirst.com/api/school/qr/' + code });
    }
    if (path === 'admin/attendance' && method === 'GET') return json({ attendance: await loadAttendance() });
    if (path === 'admin/finance' && method === 'GET') return json({ entries: await finDoc() });
    if (path === 'admin/finance' && method === 'PUT') {
      const e = cleanEntry(b.item || {}); if (!e) return fail(400, 'entry');
      const fin = await finDoc(); const i = fin.findIndex(x => x.id === e.id);
      if (i >= 0) fin[i] = { ...fin[i], ...e }; else fin.push(e);
      await S().setJSON('finance', fin); return json({ entries: fin });
    }
    const fd = path.match(/^admin\/finance\/([A-Za-z0-9-]+)$/);
    if (fd && method === 'DELETE') { const fin = (await finDoc()).filter(x => x.id !== fd[1]); await S().setJSON('finance', fin); return json({ entries: fin }); }
    if (path === 'admin/finance/import' && method === 'POST') {
      const fin = await finDoc(); let added = 0, skipped = 0;
      const key = e => [e.month, e.type, e.category.toLowerCase(), e.amount, e.note.toLowerCase()].join('|');
      const have = new Set(fin.map(key));
      for (const r of (Array.isArray(b.rows) ? b.rows.slice(0, 20000) : [])) {
        const e = cleanEntry(r); if (!e) { skipped++; continue; }
        if (have.has(key(e))) { skipped++; continue; }
        have.add(key(e)); fin.push(e); added++;
      }
      await S().setJSON('finance', fin); return json({ added, skipped, total: fin.length });
    }
    if (path === 'admin/finance/clear' && method === 'POST') {
      // remove imported entries for given months (keeps automatic tuition entries)
      const months = new Set(Array.isArray(b.months) ? b.months : []);
      const fin = (await finDoc()).filter(e => !(months.has(e.month) && !e.source));
      await S().setJSON('finance', fin); return json({ entries: fin });
    }
    if (path === 'admin/placements' && method === 'GET') {
      return json({ placements: ((await S().get('placements', { type: 'json' })) || []).slice().reverse() });
    }
    const as = path.match(/^admin\/student\/([A-Za-z0-9-]+)$/);
    if (as && method === 'GET') {
      const s = (await doc('students')).find(x => x.id === as[1]);
      return s ? json(await studentView(s)) : fail(404, 'missing');
    }
  }

  return fail(404, 'route');
};

export const config = { path: ['/api/school', '/api/school/*'] };

// one file into the private media store (media-up with the key, or media-admin with the director's sign-in)
async function mediaPut(key, url, req) {
  if (!/^[\w./-]{1,200}$/.test(key) || key.includes('..')) return new Response('bad name', { status: 400 });
  const st = getStore({ name: 'media', consistency: 'strong' }), part = url.searchParams.get('part'), parts = url.searchParams.get('parts');
  // a big file (video) comes in pieces of at most 4 MB: ?part=0, 1, … then ?parts=<count>&size=<bytes> writes its index
  if (part != null) { if (!/^\d{1,4}$/.test(part)) return new Response('bad part', { status: 400 }); await st.set(key + '~' + part, await req.arrayBuffer()); return new Response('ok'); }
  if (parts != null) { await st.setJSON(key + '~meta', { n: +parts, size: +url.searchParams.get('size'), cs: 4 * 1024 * 1024 }); await st.delete(key).catch(() => {}); return new Response('ok'); }
  await st.set(key, await req.arrayBuffer());
  return new Response('ok');
}
