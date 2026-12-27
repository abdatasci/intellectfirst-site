// A short practice round the server sets and marks itself. The page gets the questions and one single-use ticket; it sends back answers only.
import { randomBytes } from 'node:crypto';
import { get, putNew, change, clock, dayOf, err } from './store.mjs';
import { RULES } from './rules.mjs';
import { award } from './ledger.mjs';

export const SETS = {   // [question, options, right answer]
  everyday: { title: 'Everyday words', qs: [['You sleep in a …', ['bed', 'cup', 'shoe'], 0], ['We drink water from a …', ['door', 'glass', 'hat'], 1], ['It is raining. Take an …', ['orange', 'eraser', 'umbrella'], 2], ['You read a …', ['book', 'spoon', 'sock'], 0], ['A baby cat is a …', ['puppy', 'kitten', 'chick'], 1]] },
  past: { title: 'Past simple', qs: [['Yesterday we … to the park.', ['go', 'went', 'gone'], 1], ['She … a cake last night.', ['made', 'makes', 'making'], 0], ['Did you … the film?', ['liked', 'likes', 'like'], 2], ['They … at home on Sunday.', ['was', 'were', 'are'], 1], ['I … see him this morning.', ["didn't", "don't", "wasn't"], 0]] }
};
export const SET_IDS = Object.keys(SETS);
export async function start(uid, set) {
  const S = typeof set === 'string' && Object.hasOwn(SETS, set || '') && SETS[set]; if (!S) throw err('set');
  const day = dayOf(); await change(`p/${uid}/${day}`, n => { if ((n || 0) >= RULES.practice.startsPerDay) throw err('rest', 429); return (n || 0) + 1; });
  const id = randomBytes(18).toString('base64url'); await putNew('t/' + id, { uid, set, at: clock.now(), used: false });
  return { ticket: id, title: S.title, questions: S.qs.map(([q, options]) => ({ q, options })) };
}
export async function finish(uid, id, answers) {
  const t = /^[\w-]{24}$/.test(id || '') && await get('t/' + id); if (!t || t.uid !== uid) throw err('ticket', 404);
  const qs = SETS[t.set].qs; if (!Array.isArray(answers) || answers.length !== qs.length) throw err('answers');
  const secs = (clock.now() - t.at) / 1000, right = qs.filter((q, i) => answers[i] === q[2]).length, pct = Math.round(right / qs.length * 100);
  if (secs > RULES.practice.minutes * 60) throw err('late', 409); if (secs < RULES.practice.minSeconds) throw err('fast', 429);
  const send = randomBytes(9).toString('base64url');
  await change('t/' + id, x => { if (x.used === send) return undefined; if (x.used) throw err('used', 409); return { ...x, used: send, pct }; });   // one ticket, one result: a second send stops here (and a crash after this line pays nothing, never twice)
  const day = dayOf(t.at);
  const got = pct >= RULES.practice.pass && RULES.pay.practice ? (await award(uid, { id: `practice:${t.set}:${day}`, kind: 'practice', day, at: new Date(t.at).toISOString(), points: RULES.pay.practice }, 'practice')).entry : null;   // each set pays once a day
  return { right, of: qs.length, pct, counted: !!got && got.pts > 0 };
}
