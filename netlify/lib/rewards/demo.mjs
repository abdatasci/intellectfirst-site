// Made-up people and school records for the test version. No real account can sign in here, and no real record is read.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { get, putNew, change, keys, secret, clock, dayOf, err } from './store.mjs';
import { RULES, readTerms } from './rules.mjs';
import * as S from './start.mjs';
import { load } from './ledger.mjs';
import * as I from './invoices.mjs';
import { CODE, grade, completions } from './testcentre.mjs';

const WHO = { maya: { role: 'student', name: 'Maya (test)', sid: 'fx-maya' }, leo: { role: 'student', name: 'Leo (test)', sid: 'fx-leo' }, sam: { role: 'student', name: 'Sam (test, lessons paused)', sid: 'fx-sam', paused: true }, guest: { role: 'guest', name: 'Test guest' }, teacher: { role: 'teacher', name: 'Test teacher' }, manager: { role: 'manager', name: 'Test manager' }, director: { role: 'director', name: 'Test director' } };
export const WHO_IDS = Object.keys(WHO), okWorld = w => typeof w === 'string' && /^[a-z0-9]{6,12}$/.test(w || '');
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
  ielts: [{ id: 'fxi1', sid: 'fx-maya', skill: 'writing', taskId: 'T2-fx', at: ago(1) + 'T10:00:00Z', band: 6.5, checkedBy: '' }, { id: 'fxi2', sid: 'fx-maya', skill: 'reading', taskId: 'r-fx', at: ago(1) + 'T10:00:00Z', band: 9, checkedBy: '' }]
});
export const addMonth = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
/** Made-up invoices: this month and next month for each student, and Leo's very first invoice (not a renewal). */
async function invoices(w) {
  const m = dayOf().slice(0, 7), fee = 40000;
  await Promise.all([...students(w).flatMap(s => [m, addMonth(m, 1)].map(x => I.create(w, { id: `${s.sid}-${x}`, sid: s.sid, month: x, fee }))), I.create(w, { id: `fx-leo-first-${m}`, sid: 'fx-leo', month: m, fee, kind: 'first' })]);
}
/* Made-up tests of one test world, kept exactly as the real Test Centre keeps them (t/, r/, u/), so that the check in testcentre.mjs is the one that would
   read the real ones. FXT1: Maya did it two days ago. FXT2: open for everybody. FXT3: made by a student, so it never counts. */
const q = (p, a, ...o) => ({ p, o, a, x: '' }), TESTS = {
  FXT1: ['Made-up test: the weather', true, [q('It … yesterday.', 1, 'rains', 'rained', 'raining'), q('Take an umbrella. It is …', 0, 'wet', 'dry', 'loud'), q('Snow is …', 2, 'hot', 'green', 'cold'), q('The sun … in the east.', 1, 'rise', 'rises', 'rising'), q('Look at those clouds! It is … rain.', 0, 'going to', 'go to', 'gone to')]],
  FXT2: ['Made-up test: at the station', true, [q('The train … at six every day.', 1, 'leave', 'leaves', 'leaving'), q('You wait for a train on the …', 0, 'platform', 'plate', 'plan'), q('A ticket there and back is a … ticket.', 2, 'reply', 'repeat', 'return'), q('We … our train, so we took a bus.', 1, 'lost', 'missed', 'forgot'), q('How long … it take?', 0, 'does', 'do', 'is'), q('The train is late. It has been …', 2, 'decided', 'described', 'delayed')]],
  FXT3: ['Made-up test by a student', false, Array.from({ length: 5 }, () => q('Choose A.', 0, 'A', 'B'))]
};
const at = (w, k) => `tc/${w}/${k}`, reader = w => ({ get: k => get(at(w, k)), keys: async p => (await keys(at(w, p))).map(k => k.slice(at(w, '').length)) });
async function centre(w) {
  for (const [code, [title, staff, qs]] of Object.entries(TESTS)) await putNew(at(w, 't/' + code), { code, title, course: '', level: 'A2', minutes: 0, by: staff ? 'fx-staff' : person(w, 'leo').uid, staff, at: ago(4) + 'T08:00:00.000Z', sections: [{ kind: 'grammar', title: 'Questions', qs }] });
  await result(w, 'FXT1', person(w, 'maya'), { 0: { 0: 1, 1: 0, 2: 2, 3: 1, 4: 2 } }, ago(2) + 'T10:00:00.000Z', 'seed');
}
async function result(w, code, p, answers, time, rid) {
  const t = await get(at(w, 't/' + code)), g = grade(t, answers);
  await putNew(at(w, `r/${code}/${rid}`), { rid, code, title: t.title, name: p.name, uid: p.uid, at: time, score: g.right, max: g.of, pct: g.pct, sections: g.parts.map((x, i) => ({ title: t.sections[i].title, ...x })), writing: null, writingPending: false, answers });
  await change(at(w, 'u/' + p.uid), x => (x && x.taken.some(y => y.rid === rid)) ? undefined : { made: [], taken: [{ code, rid, title: t.title, at: time, pct: g.pct }, ...(x ? x.taken : [])] });
  return { right: g.right, of: g.of, pct: g.pct };
}
/** The student opens a test: questions only, never the key. */
export async function openTest(w, code) { const t = typeof code === 'string' && CODE.test(code) && await get(at(w, 't/' + code)); if (!t) throw err('test', 404); return { code, title: t.title, questions: t.sections.flatMap((s, i) => s.qs.map((x, k) => ({ section: i, n: k, q: x.p, options: x.o }))) }; }
/** Marked on the server. The right answers do not go back, unlike in the real Test Centre today. */
export async function sendTest(w, p, code, answers) { const t = await openTest(w, code); if (!answers || typeof answers !== 'object' || t.questions.some(x => !Number.isInteger(answers[x.section]?.[x.n]))) throw err('answers'); return result(w, code, p, answers, new Date(clock.now()).toISOString(), clock.now().toString(36) + randomBytes(4).toString('hex')); }
export const tests = async w => Promise.all((await keys(at(w, 't/'))).sort().map(async k => { const t = await get(k); return { code: t.code, title: t.title, counts: t.staff }; }));
/** Every test this student really finished: the event list for the wallet. Tests that were counted before are looked at again even when the
    student's own list has lost them. */
export const testEvents = async (w, p) => (await completions(reader(w), [p.uid], { also: Object.keys((await load(p.uid)).ev).filter(r => r.startsWith('test:')).map(r => r.slice(5)), now: clock.now(), from: new Date(clock.now() - (RULES.backDays + 1) * 864e5).toISOString(), isKnown: u => WHO_IDS.some(k => person(w, k).uid === u) })).map(e => ({ ...e, day: dayOf(Date.parse(e.at)) }));
/* money settings of one test world: off until its made-up director types invented numbers in. Never written in this public repository. */
/** The start date of one test world. how: 'now', 'rehearsal' (as if it had started long ago, because the made-up lessons lie in the past) or 'stop'. */
export async function begin(w, who, how) { const s = S.demoScope(w); if (how === 'now') await S.setStart(s, who, 'now'); else if (how === 'rehearsal') await S.rehearse(s, who); else if (how === 'stop') await S.stop(s, who); else throw err('start'); return { on: await started(w) }; }
export const started = w => S.active(S.demoScope(w));
export const terms = async w => { if (!await started(w)) return readTerms(null); const t = await get('terms/' + w); return readTerms(t ? t.terms : process.env.REWARDS_TEST_TERMS); };
export async function setTerms(w, t) { if (t !== null && !readTerms(t).enabled) throw err('terms'); if (t !== null && !await started(w)) throw err('not-started', 409); await change('terms/' + w, () => ({ terms: t })); return readTerms(t); }
export const records = async w => (await get('src/' + w)) || (await invoices(w), await centre(w), change('src/' + w, x => x ? undefined : first()));
/** The test teacher changes a made-up mark: {what:'lesson', sid, day, mark} or {what:'homework', sid, id, mark}, confirm an IELTS essay
    {what:'ielts', sid, id}, or fill in two months of made-up lessons {what:'history', sid} so that there are enough points to try a request. */
export async function mark(w, b) {
  if (!students(w).some(s => s.sid === b.sid)) throw err('student'); await records(w);
  return change('src/' + w, r => {
    if (b.what === 'lesson' && ['P', 'L', 'UA', 'EA', 'FZ'].includes(b.mark) && /^\d{4}-\d{2}-\d{2}$/.test(b.day || '')) { (r.attendance.fxg[b.sid] ||= {})[b.day] = b.mark; return r; }
    const a = b.what === 'ielts' && r.ielts.find(x => x.id === b.id && x.sid === b.sid && x.skill === 'writing'); if (a) { a.checkedBy = b.mark === 'no' ? '' : 'teacher'; return r; }
    if (b.what === 'history' && RULES.pay.lesson) { const n = {}, full = Math.ceil(RULES.monthMax / RULES.dayMax); for (let i = 1; i <= RULES.backDays; i++) { const d = ago(i), m = d.slice(0, 7); if ((n[m] = (n[m] || 0) + 1) <= full) for (const g of ['fxa', 'fxb', 'fxc']) ((r.attendance[g] ||= {})[b.sid] ||= {})[d] = 'P'; } return r; }
    const h = b.what === 'homework' && r.homework.find(x => x.id === b.id); if (h && ['done', 'part', 'not'].includes(b.mark)) { h.checks[b.sid] = { s: b.mark }; return r; }
    throw err('mark');
  });
}
