// Who a student may challenge. The rules are in mayMeet(); where the people come from is a "directory" with one function, all():
//   demoDirectory(world)  made-up students, on test versions only
//   schoolDirectory()     the school's own groups (not switched on anywhere yet)
// person = { uid, first, last, groups: [ids], young, birth, level, bot: has the IF Bot connected, lang }
import { createHmac, timingSafeEqual } from 'node:crypto';
import { secret, get, clock } from './store.mjs';

const YL = /starters|movers|flyers|kids|young|\byl\b/i;
export const age = (birth, now = clock.now()) => /^\d{4}-\d{2}-\d{2}$/.test(birth || '') ? Math.floor((now - Date.parse(birth)) / (365.25 * 864e5)) : null;
export const isYoung = p => { const a = age(p.birth); return !!p.young || (a != null && a < 13); };
/** Same open group class; and a child under 13 only meets children up to three years older. */
export function mayMeet(a, b) {
  if (!a || !b || a.uid === b.uid || !a.groups.some(g => b.groups.includes(g))) return false;
  if (isYoung(a) !== isYoung(b)) { const x = age(a.birth), y = age(b.birth); return x != null && y != null && Math.abs(x - y) <= 3; }
  return true;
}
/** What other students see: the first name, with one letter of the surname only when two classmates share it. Never a photo, surname or phone. */
export function showName(p, among) {
  const f = String(p.first || '').trim().split(/\s+/)[0].replace(/[^\p{L}\p{M}'’-]/gu, '').slice(0, 14) || 'Player';
  const twin = among.some(q => q.uid !== p.uid && String(q.first || '').trim().split(/\s+/)[0].toLowerCase() === f.toLowerCase());
  return twin && p.last ? f + ' ' + [...p.last.trim()][0].toUpperCase() + '.' : f;
}
/** Classmates are named to the browser by a code that only works for this one viewer, not by an account or student number. */
export async function refOf(viewer, uid) { return createHmac('sha256', await secret('ref')).update(viewer + '|' + uid).digest('base64url').slice(0, 16); }

/* ---------- made-up students ---------- */
const DEMO = {
  maya: { first: 'Maya', last: 'Stone', groups: ['b1'], birth: '2010-04-02', level: 'B1', bot: true },
  leo: { first: 'Leo', last: 'Hart', groups: ['b1'], birth: '2010-09-12', level: 'B1', bot: true },
  aisha: { first: 'Aisha', last: 'Cole', groups: ['b1'], birth: '2009-11-20', level: 'B1', bot: false },
  daniel: { first: 'Daniel', last: 'Reed', groups: ['b1', 'b2'], birth: '2010-01-30', level: 'B1', bot: true, lang: 'ru' },
  noah: { first: 'Noah', last: 'Finch', groups: ['movers'], young: true, birth: '2017-05-05', level: 'Movers', bot: true },   // a child in another group: never in Maya's list
  sofia: { first: 'Sofia', last: 'Lane', groups: ['b2'], birth: '2009-02-14', level: 'B2', bot: true }
};
export const DEMO_IDS = Object.keys(DEMO);
const okWorld = w => /^[a-z0-9]{6,12}$/.test(w || '');
export function demoDirectory(world) { const L = Object.entries(DEMO).map(([k, p]) => ({ lang: 'en', ...p, uid: `demo-${world}-${k}` })); return { all: async () => L }; }
const sign = async t => createHmac('sha256', await secret('demo')).update(t).digest('base64url');
export async function demoToken(world, who) { if (!okWorld(world) || !DEMO[who]) return null; const t = `${world}.${who}.${clock.now() + 12 * 3600e3}`; return t + '.' + await sign(t); }
export async function demoUser(token) {
  const m = /^([a-z0-9]{6,12})\.([a-z]+)\.(\d+)\.([\w-]+)$/.exec(token || ''); if (!m || !DEMO[m[2]] || +m[3] < clock.now()) return null;
  const a = Buffer.from(m[4]), b = Buffer.from(await sign(m.slice(1, 4).join('.'))); if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return { uid: `demo-${m[1]}-${m[2]}`, world: m[1], who: m[2] };
}

/* ---------- the school ---------- */
export async function schoolDirectory() {
  const { doc, inClass, isIndividualClass, U, getLinks } = await import('../bot-core.mjs');
  return { all: async () => {
    const [classes, students, dir, links] = await Promise.all([doc('classes'), doc('students'), U().get('directory', { type: 'json' }), getLinks()]);
    const open = classes.filter(c => !c.left && !isIndividualClass(c) && !(c.studentIds && c.studentIds.length === 1)), by = new Map(students.map(s => [s.id, s])), out = [];
    for (const [uid, d] of Object.entries(dir || {})) {
      const s = d && d.studentId && by.get(d.studentId); if (!s || d.role !== 'student' || (s.status && s.status !== 'active')) continue;
      const mine = open.filter(c => inClass(c, s)); if (!mine.length) continue;
      out.push({ uid, first: s.first, last: s.last, groups: mine.map(c => c.id), young: mine.some(c => YL.test(c.label || '')) || YL.test(s.level || ''), birth: s.birth || '', level: s.level || '', bot: !!(links[uid] && links[uid].chatId), lang: (links[uid] && links[uid].lang) || 'ru' });
    }
    return out;
  } };
}
export const prefsOf = async uid => (await get('u/' + uid)) || {};
