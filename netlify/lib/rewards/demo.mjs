// Made-up people and school records for the test version. No real account can sign in here, and no real record is read.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { get, change, secret, clock, dayOf, err } from './store.mjs';
import { RULES, readTerms } from './rules.mjs';
import * as I from './invoices.mjs';

const WHO = { maya: { role: 'student', name: 'Maya (test)', sid: 'fx-maya' }, leo: { role: 'student', name: 'Leo (test)', sid: 'fx-leo' }, sam: { role: 'student', name: 'Sam (test, lessons paused)', sid: 'fx-sam', paused: true }, guest: { role: 'guest', name: 'Test guest' }, teacher: { role: 'teacher', name: 'Test teacher' }, manager: { role: 'manager', name: 'Test manager' }, director: { role: 'director', name: 'Test director' } };
export const WHO_IDS = Object.keys(WHO), okWorld = w => /^[a-z0-9]{6,12}$/.test(w || '');
const person = (w, k) => ({ ...WHO[k], world: w, uid: `demo-${w}-${k}` });
export const students = w => WHO_IDS.filter(k => WHO[k].sid).map(k => person(w, k));
const sign = async t => createHmac('sha256', await secret('demo')).update(t).digest('base64url');
export async function token(w, k) { if (!okWorld(w) || !Object.hasOwn(WHO, k || '')) throw err('bad'); const t = `${w}.${k}.${clock.now() + 12 * 3600e3}`; return t + '.' + await sign(t); }
export async function user(tok) {
  const m = /^([a-z0-9]{6,12})\.([a-z]+)\.(\d+)\.([\w-]+)$/.exec(tok || ''); if (!m || !Object.hasOwn(WHO, m[2]) || +m[3] < clock.now()) return null;
  const a = Buffer.from(m[4]), b = Buffer.from(await sign(m.slice(1, 4).join('.'))); return a.length === b.length && timingSafeEqual(a, b) ? person(m[1], m[2]) : null;
}
const ago = n => dayOf(clock.now() - n * 864e5);
const first = () => ({
  attendance: { fxg: { 'fx-maya': { [ago(1)]: 'P', [ago(3)]: 'L', [ago(5)]: 'UA' }, 'fx-leo': { [ago(1)]: 'P', [ago(3)]: 'EA' } } },
  homework: [{ id: 'fxh1', classId: 'c-fxg', due: ago(1), text: 'Workbook page 12', checks: { 'fx-maya': { s: 'done' }, 'fx-leo': { s: 'part' } } }, { id: 'fxh2', classId: 'c-fxg', due: ago(3), text: 'Write five sentences', checks: { 'fx-maya': { s: 'done', auto: true } } }],
  tests: [{ code: 'FXT1', rid: 'a', sid: 'fx-maya', at: ago(2) + 'T10:00:00Z', pct: 82, set: true }],
  ielts: [{ id: 'fxi1', sid: 'fx-maya', skill: 'writing', taskId: 'T2-fx', at: ago(1) + 'T10:00:00Z', band: 6.5, checkedBy: '' }, { id: 'fxi2', sid: 'fx-maya', skill: 'reading', taskId: 'r-fx', at: ago(1) + 'T10:00:00Z', band: 9, checkedBy: '' }]
});
export const addMonth = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
/** Made-up invoices: this month and next month for each student, and Leo's very first invoice (not a renewal). */
async function invoices(w) {
  const m = dayOf().slice(0, 7), fee = 40000;
  await Promise.all([...students(w).flatMap(s => [m, addMonth(m, 1)].map(x => I.create(w, { id: `${s.sid}-${x}`, sid: s.sid, month: x, fee }))), I.create(w, { id: `fx-leo-first-${m}`, sid: 'fx-leo', month: m, fee, kind: 'first' })]);
}
/* money settings of one test world: off until its made-up director types invented numbers in. Never written in this public repository. */
export const terms = async w => { const t = await get('terms/' + w); return readTerms(t ? t.terms : process.env.REWARDS_TEST_TERMS); };
export async function setTerms(w, t) { if (t !== null && !readTerms(t).enabled) throw err('terms'); await change('terms/' + w, () => ({ terms: t })); return readTerms(t); }
export const records = async w => (await get('src/' + w)) || (await invoices(w), change('src/' + w, x => x ? undefined : first()));
/** The test teacher changes a made-up mark: {what:'lesson', sid, day, mark} or {what:'homework', sid, id, mark}, confirm an IELTS essay
    {what:'ielts', sid, id}, or fill in two months of made-up lessons {what:'history', sid} so that there are enough points to try a request. */
export async function mark(w, b) {
  if (!students(w).some(s => s.sid === b.sid)) throw err('student'); await records(w);
  return change('src/' + w, r => {
    if (b.what === 'lesson' && ['P', 'L', 'UA', 'EA', 'FZ'].includes(b.mark) && /^\d{4}-\d{2}-\d{2}$/.test(b.day || '')) { (r.attendance.fxg[b.sid] ||= {})[b.day] = b.mark; return r; }
    const a = b.what === 'ielts' && r.ielts.find(x => x.id === b.id && x.sid === b.sid && x.skill === 'writing'); if (a) { a.checkedBy = b.mark === 'no' ? '' : 'teacher'; return r; }
    if (b.what === 'history') { const n = {}, full = Math.ceil(RULES.monthMax / RULES.dayMax); for (let i = 1; i <= RULES.backDays; i++) { const d = ago(i), m = d.slice(0, 7); if ((n[m] = (n[m] || 0) + 1) <= full) for (const g of ['fxa', 'fxb', 'fxc']) ((r.attendance[g] ||= {})[b.sid] ||= {})[d] = 'P'; } return r; }
    const h = b.what === 'homework' && r.homework.find(x => x.id === b.id); if (h && ['done', 'part', 'not'].includes(b.mark)) { h.checks[b.sid] = { s: b.mark }; return r; }
    throw err('mark');
  });
}
