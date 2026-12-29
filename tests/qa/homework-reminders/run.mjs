// Homework reminders: the evening before and 3 hours before the lesson. Made-up classes; the reminder job's own rule
// (dueReminders) is stepped through every 15 minutes, exactly as the job runs. Nothing is sent or saved.
//   npm install && node --import ./tests/qa/homework-upload/register.mjs tests/qa/homework-reminders/run.mjs
import { dueReminders, reminderText } from '../../../netlify/lib/bot-core.mjs';
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m); };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + (JSON.stringify(a) === JSON.stringify(b) ? '' : ` — got ${JSON.stringify(a)}`));
const none = { cancel: {}, moves: {}, extra: [], cover: {} };
// 2027-01-12 is a Tuesday
const cls = (schedule, x = {}) => ({ id: 'c1', label: 'FX B1', schedule, ...x });
const kid = { id: 's1', uid: 'u1', first: 'FX', last: 'One', status: 'active', classes: ['FX B1'] };
const hw = (x = {}) => ({ id: 'h1', classId: 'c1', classLabel: 'FX B1', kind: 'hw', text: 'Workbook p. 24', due: '2027-01-12', time: '', at: '2027-01-08T10:00:00.000Z', ...x });
/** Every homework/test reminder from 9 to 17 January: "day hh:mm kind", local time, once per key as in the job. */
function run({ c = cls('Tue, Thu 15:30–17:00'), h = hw(), changes = none, skip = null, students = [kid], hw3h = true, due = dueReminders } = {}) {
  const seen = new Set(), out = [];
  for (let t = Date.parse('2027-01-09T00:00:00+05:00'); t < Date.parse('2027-01-18T00:00:00+05:00'); t += 15 * 60000)
    for (const r of due({ students, classes: [c], homework: [h], changes, skip, hw3h, now: new Date(t + 4000) })) {   // the job starts a few seconds late
      if (!r.hw || seen.has(r.studentId + r.key)) continue; seen.add(r.studentId + r.key);
      const k = new Date(t + 5 * 3600e3).toISOString(); out.push([`${+k.slice(8, 10)} ${k.slice(11, 16)} ${r.kind}`, r]);
    }
  return out;
}
const when = o => run(o).map(x => x[0]);

eq(when(), ['11 19:00 hwEve', '12 12:30 hw3h'], 'lesson Tuesday 15:30: Monday 19:00 and Tuesday 12:30, once each');
eq(when({ c: cls('Tue 19:00–20:30') }), ['11 19:00 hwEve', '12 16:00 hw3h'], 'lesson at 19:00: reminder at 16:00');
eq(when({ c: cls('Tue 09:00–10:30') }), ['11 19:00 hwEve', '12 07:00 hw3h'], 'lesson at 09:00: not before 07:00');
eq(when({ c: cls('Tue 08:00–09:30') }), ['11 19:00 hwEve', '12 07:00 hw3h'], 'lesson at 08:00: still reminded at 07:00');
eq(when({ h: hw({ due: '2027-01-13' }) }), ['13 19:00 hwEve', '14 12:30 hw3h'], 'due on a day without a lesson: before the next lesson');
for (const s of ['claimed', 'done']) eq(when({ h: hw({ checks: { s1: { s } } }) }), [], `no reminder when the homework is ${s}`);
eq(when({ h: hw({ checks: { s2: { s: 'done' } } }) }).length, 2, "another student's mark changes nothing");
eq(when({ changes: { ...none, moves: { 'c1|2027-01-12|15:30': { date: '2027-01-13', start: '18:00', end: '19:30' } } } }), ['12 19:00 hwEve', '13 15:00 hw3h'], 'moved lesson: the reminders move with it');
eq(when({ changes: { ...none, cancel: { 'c1|2027-01-12|15:30': {} } } }), ['13 19:00 hwEve', '14 12:30 hw3h'], 'cancelled lesson: before the next one');
eq(when({ skip: new Set(['c1|2027-01-12|15:30|s1']) }), [], 'the student cancelled this lesson: not reminded');
eq(when({ c: cls('') }), ['11 19:00 hwEve'], 'class without a timetable: the evening before the due date');
eq(when({ h: hw({ kind: 'test' }) }), ['11 19:00 testEve', '12 08:00 testDay'], 'tests are unchanged');
eq(when({ students: [{ ...kid, status: 'frozen' }] }), [], 'frozen students are not reminded');
eq(when({ students: [{ id: 'pv:u9', uid: 'u9', first: 'FX', last: '', status: 'active', classes: ['FX B1'], private: true }], c: cls('Tue 15:30–17:00', { private: true, uids: ['u9'] }) }), ['11 19:00 hwEve', '12 12:30 hw3h'], "the director's private students are reminded too");

const [eve, h3] = run().map(x => x[1]), fall = run({ c: cls('') })[0][1];
for (const l of ['en', 'ru', 'kk']) {
  ok(reminderText(eve, l).includes('15:30') && reminderText(eve, l).includes('Workbook p. 24'), `${l}: the evening message has the time and the task`);
  ok(reminderText(h3, l).includes('15:30') && reminderText(h3, l).includes('Workbook p. 24'), `${l}: the 3-hour message has the time and the task`);
  ok(!/undefined|T10:00/.test([eve, h3, fall].map(r => reminderText(r, l)).join()), `${l}: no stray values`);
}
console.log(reminderText(eve, 'ru') + '\n' + reminderText(h3, 'ru'));
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
