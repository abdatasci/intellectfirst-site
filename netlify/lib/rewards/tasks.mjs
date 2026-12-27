// Lesson checks, spaced reviews and learning-game rounds. The server sets the questions, mixes them for every try, marks them and pays; the page sends
// answers only. MADE-UP CONTENT for the test version: this repository is public, so none of these questions may ever count for a real student.
//   check:<lesson>          the first time the check is passed. Never again, on no device
//   review:<lesson>:<n>     the same check, passed again when step n is due (RULES.review.afterDays). Too early, or after the last step: practice only
//   game:<round>            the questions of a game round, the first time they are passed. Winning, speed and coins in the game are not even sent
// IELTS works in the same way. Nothing here reads or writes a band, a score or an exam result.
import { randomBytes, randomInt } from 'node:crypto';
import { get, putNew, change, clock, dayOf, err } from './store.mjs';
import { RULES } from './rules.mjs';
import { load, award, reverse, bonuses } from './ledger.mjs';
import { SETS } from './practice.mjs';

const q = (text, a, ...options) => [text, options, a];
const TASKS = {
  'everyday-words': { kind: 'check', app: 'IF English', title: SETS.everyday.title, qs: SETS.everyday.qs },
  'past-simple': { kind: 'check', app: 'IF English', title: SETS.past.title, qs: SETS.past.qs },
  'farm-animals': { kind: 'check', app: 'IF Kids', title: 'Farm animals', qs: [q('It gives us milk.', 0, 'a cow', 'a hen', 'a dog'), q('It gives us eggs.', 1, 'a cat', 'a hen', 'a horse'), q('You can ride it.', 2, 'a duck', 'a goat', 'a horse'), q('It has wool.', 1, 'a pig', 'a sheep', 'a cow'), q('It can swim and fly.', 0, 'a duck', 'a dog', 'a sheep')] },
  'linking-words': { kind: 'check', app: 'IELTS Centre', title: 'IELTS: linking words', qs: [q('… the rain, the match went on.', 1, 'Although', 'Despite', 'However'), q('The fee rose. …, fewer people joined.', 0, 'As a result', 'In contrast', 'Even though'), q('Cars are fast, … trains are cleaner.', 2, 'due', 'despite', 'whereas'), q('… it was late, she kept reading.', 1, 'Despite', 'Although', 'Because of'), q('The plan failed … a lack of money.', 0, 'because of', 'because', 'so')] },
  'verb-race': { kind: 'game', app: 'IF Games', title: 'Verb race', qs: [q('go → yesterday I …', 0, 'went', 'goed', 'gone'), q('eat → yesterday I …', 1, 'eaten', 'ate', 'eated'), q('see → yesterday I …', 2, 'seen', 'seed', 'saw'), q('buy → yesterday I …', 0, 'bought', 'buyed', 'brought'), q('take → yesterday I …', 1, 'taken', 'took', 'taked')] },
  'word-harbour': { kind: 'game', app: 'IF Games', title: 'Word harbour', qs: [q('A place for ships', 0, 'a harbour', 'a station', 'a garage'), q('A person who sails', 1, 'a tailor', 'a sailor', 'a pilot'), q('It tells ships where the coast is', 2, 'a headlight', 'a torch', 'a lighthouse'), q('The floor of a ship', 0, 'the deck', 'the roof', 'the yard'), q('It holds a ship in one place', 1, 'an oar', 'an anchor', 'a sail')] }
};
const own = (id, o = TASKS) => typeof id === 'string' && Object.hasOwn(o, id) && o[id], since = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
/** Where this student is with one task. next: which event a pass would be now, or null: practice only. */
export function place(s, id, today) {
  const T = TASKS[id], ref = T.kind + ':' + id, first = s.ev[ref]; if (!first || !first.on) return { done: false, next: ref, kind: T.kind };
  if (T.kind === 'game') return { done: true, next: null };
  let n = 1, last = first.day; for (; (s.ev[`review:${id}:${n}`] || {}).on; n++) last = s.ev[`review:${id}:${n}`].day;
  const gap = RULES.review.afterDays[n - 1]; if (!gap) return { done: true, next: null, reviews: n - 1 };
  const from = new Date(Date.parse(last) + gap * 864e5).toISOString().slice(0, 10);
  return { done: true, reviews: n - 1, from, kind: 'review', next: since(last, today) >= gap ? `review:${id}:${n}` : null };
}
export const list = (s, today) => Object.entries(TASKS).filter(([, t]) => RULES.pay[t.kind]).map(([id, t]) => { const p = place(s, id, today); return { id, app: t.app, title: t.title, kind: t.kind === 'game' ? 'game' : 'lesson', done: p.done, reviews: p.reviews || 0, reviewFrom: p.from || '', points: p.next ? RULES.pay[p.kind] : 0 }; });
const mix = n => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const k = randomInt(i + 1); [a[i], a[k]] = [a[k], a[i]]; } return a; };

export async function start(uid, id) {
  const T = own(id); if (!T || !RULES.pay[T.kind]) throw err('task', 404);
  await change(`p/${uid}/${dayOf()}`, n => { if ((n || 0) >= RULES.practice.startsPerDay) throw err('rest', 429); return (n || 0) + 1; });
  const order = mix(T.qs.length).map(i => ({ i, o: mix(T.qs[i][1].length) })), ticket = randomBytes(18).toString('base64url');
  await putNew('t/' + ticket, { uid, task: id, order, at: clock.now(), used: false });
  return { ticket, title: T.title, questions: order.map(({ i, o }) => ({ q: T.qs[i][0], options: o.map(k => T.qs[i][1][k]) })) };
}
/** Marks one try. Only whether it was good enough and how many were right goes back, never which ones. */
export async function finish(uid, ticket, answers) {
  const t = typeof ticket === 'string' && /^[\w-]{24}$/.test(ticket) && await get('t/' + ticket); if (!t || t.uid !== uid || !own(t.task)) throw err('ticket', 404);
  const T = TASKS[t.task]; if (!Array.isArray(answers) || answers.length !== t.order.length || !answers.every(a => Number.isInteger(a))) throw err('answers');
  const secs = (clock.now() - t.at) / 1000; if (secs > RULES.practice.minutes * 60) throw err('late', 409); if (secs < RULES.practice.minSeconds) throw err('fast', 429);
  const right = t.order.filter(({ i, o }, n) => o[answers[n]] === T.qs[i][2]).length, pct = Math.round(right / t.order.length * 100), send = randomBytes(9).toString('base64url');
  await change('t/' + ticket, x => { if (x.used === send) return undefined; if (x.used) throw err('used', 409); return { ...x, used: send, pct }; });
  const day = dayOf(t.at), out = { right, of: t.order.length, passed: pct >= RULES.practice.pass, points: 0, bonus: [] }; if (!out.passed) return out;
  const p = place(await load(uid), t.task, day);
  if (p.next) { const e = (await award(uid, { id: p.next, kind: p.kind, day, at: new Date(t.at).toISOString(), points: RULES.pay[p.kind] }, 'task', s => place(s, t.task, day).next === p.next)).entry; if (e) out.points = e.pts; }   // looked at again on the newest history: two devices cannot take two steps
  out.bonus = await bonuses(uid); return out;
}
/** The teacher takes a result back, with everything that was built on it: the result first, so that no review can come in between. The student may do it again honestly. */
export async function withdraw(uid, id, by) {
  const T = own(id); if (!T) throw err('task', 404); let n = 0;
  for (const ref of [T.kind + ':' + id, ...RULES.review.afterDays.map((_, i) => `review:${id}:${i + 1}`)]) if ((await reverse(uid, ref, by, 'taken back by the teacher')).entry) n++;
  await bonuses(uid); return { withdrawn: n };
}
/** Test worlds only: made-up lessons on the last days, so that there are enough points to try a request. A few at a time; true = call again. */
export async function past(uid, days = 30) {
  if (!/^demo-/.test(uid)) throw err('rehearsal', 403); const s = await load(uid); let n = 0;
  for (let d = days; d > 0; d--) for (const x of ['a', 'b']) { const day = dayOf(clock.now() - d * 864e5), id = `check:past-${day}-${x}`; if (s.ev[id]) continue; if (n >= 20) return true; if ((await award(uid, { id, kind: 'check', day, points: RULES.pay.check }, 'rehearsal')).entry) n++; }
  await bonuses(uid); return false;
}
