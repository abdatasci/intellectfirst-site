// Who may see the right answers of a test made in the Test Centre. See README.md.
import { B, put, read, CODE, TEST, call } from './fixture.mjs';
console.error = () => {};
let pass = 0, fail = 0; const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL', m, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, a);
const KEY = [[0, 1, 2], [3, 0]], WHY = /FXWHY\d/;
const send = (as, answers, more = {}) => call(as, 'submit', { code: CODE, name: 'FX Name', answers, writing: 'five words of made up text', ...more });
const RIGHT = { 0: { 0: 0, 1: 1, 2: 2 }, 1: { 0: 3, 1: 0 } }, MIXED = { 0: { 0: 0, 1: 3 }, 1: { 0: 2 } };   // right, wrong, empty / wrong, empty
const shown = r => r.j.review.map(s => s && s.map(x => x.a));

// 1. before a test: nobody gets the key with the questions
for (const as of [null, 'student', 'guest', 'maker', 'teacher']) { const r = await call(as, 't/' + CODE); ok(r.s === 200 && !WHY.test(r.t) && !/"[ax]":/.test(r.t), `${as}: the test itself has no key`, r.t); }

// 2. without an account
for (const [m, a] of [['all right', RIGHT], ['mixed', MIXED], ['empty', {}], ['no answers at all', undefined], ['strange answers', { 0: { 0: 'zz', 1: 99, 2: [1] } }]]) {
  const r = await send(null, a);
  ok(r.s === 200 && r.j.review === null && r.j.test === null && r.j.signin === true, `visitor, ${m}: no answers`, r.j);
  ok(!WHY.test(r.t) && !/FXADVICE/.test(r.t), `visitor, ${m}: no explanations, no advice`);
  const saved = read('tests', `r/${CODE}/${r.j.result.rid}`); ok(saved && saved.advice === 'FXADVICE' && saved.uid === null && read('tests', 'recent')[0].comment === 'FXADVICE', `visitor, ${m}: the teacher still gets everything`);
}
{ const r = await send(null, MIXED); eq([r.j.result.score, r.j.result.max, r.j.result.sections.map(s => s.got)], [8, 15, [1, 0]], 'visitor: the score as before'); ok(r.j.result.writing.comment === 'FXCOMMENT', 'visitor: marking of their own writing as before');
  for (const p of [`result/${CODE}/${r.j.result.rid}`, 'key/' + CODE, 'results/' + CODE, 'mine', 'recent']) { const x = await call(null, p); ok(x.s === 401 && !WHY.test(x.t), `visitor: ${p} refused`, x); }
  for (const as of ['student', 'guest']) ok((await call(as, `result/${CODE}/${r.j.result.rid}`)).s === 403, `${as}: a visitor's result is not theirs`); }

// 3. a student: only their own finished test, and only what they answered
let mine;
{ const r = mine = await send('student', MIXED);
  eq(shown(r), [[0, 1, null], [3, null], null], 'student: right answers of the answered questions only'); eq(r.j.review[0].map(x => x.ok), [true, false, false], 'student: right and wrong as before');
  eq(r.j.review[0].map(x => x.x), ['FXWHY1', 'FXWHY2', ''], 'student: explanations of the answered questions'); ok(r.j.result.advice === 'FXADVICE' && r.j.result.writing.score === 7, 'student: advice and writing as before');
  ok(!r.t.includes('FXWHY3') && !r.t.includes('FXWHY5'), 'student: nothing about the empty ones');
  const again = await call('student', `result/${CODE}/${r.j.result.rid}`); eq(again.j.review, r.j.review, 'student: the same when opened later'); eq(again.j.result.score, 8, 'student: same score later');
  eq(shown(await send('student', RIGHT)), [...KEY, null], 'student: a full test gets full feedback'); }
for (const [m, a] of [['empty', {}], ['missing', undefined], ['no such option', { 0: { 0: 99, 1: -1, 2: 4 }, 1: { 0: 1.5, 1: 'zz' } }], ['odd types', { 0: { 0: {}, 1: [7, 8], 2: 'NaN' }, 1: { 0: '', 1: null } }]]) {
  const r = await send('student', a); ok(r.s === 200 && shown(r).flat().every(x => x == null) && !WHY.test(r.t), `student, ${m}: no key`, r.j.review);
  const x = await call('student', `result/${CODE}/${r.j.result.rid}`); ok(shown(x).flat().every(v => v == null) && !WHY.test(x.t), `student, ${m}: no key later either`); }
{ const rid = mine.j.result.rid;
  for (const as of ['student2', 'guest']) for (const p of [`result/${CODE}/${rid}`, `result/${CODE.toLowerCase()}/${rid}`, 'key/' + CODE, 'key/' + CODE.toLowerCase(), 'results/' + CODE]) { const x = await call(as, p); ok(x.s === 403 && !WHY.test(x.t), `${as}: ${p} refused`, x); }
  ok((await call('student', 'key/' + CODE)).s === 403, 'student: the key stays closed after their test'); ok((await call('student', 'recent')).s === 403, 'student: no staff list');
  ok((await call('investor', 'key/' + CODE)).s === 403 && (await call('investor', `result/${CODE}/${rid}`)).s === 403, 'investor: refused');
  const g = await send('guest', { 0: { 0: 1 } }); eq(shown(g), [[0, null, null], [null, null], null], 'open account: own answers only, like a student'); }
{ let p; const old = globalThis.__AI; globalThis.__AI = x => { p = x; return old(); }; await send('student', MIXED); globalThis.__AI = old;
  ok(/FX question 2 ___ → correct: beta2 \(student chose: delta2\)/.test(p) && /FX question 3 ___ \(no answer\)/.test(p) && !p.includes('gamma3'), 'the advice is written without the answers of empty questions', p); }

// 4. teachers
{ const rid = mine.j.result.rid;
  for (const as of ['teacher', 'admin', 'maker']) {
    const k = await call(as, 'key/' + CODE); eq(shown(k), [...KEY, null], `${as}: the whole key`); ok(k.j.review[0][2].x === 'FXWHY3', `${as}: with explanations`);
    const r = await call(as, `result/${CODE}/${rid}`); eq(shown(r), [...KEY, null], `${as}: a student's result with the whole key`); ok(r.j.result.writingText.startsWith('five words') && r.j.result.advice === 'FXADVICE', `${as}: writing and advice`);
    const l = await call(as, 'results/' + CODE); ok(l.s === 200 && l.j.rows.some(x => x.rid === rid && x.score === 8) && l.j.rows.some(x => x.name === 'FX Name'), `${as}: the results list, visitors included`);
    eq(shown(await send(as, {})), [...KEY, null], `${as}: whole key after a try-out`); }
  ok((await call('teacher', 'recent')).j.rows.some(x => x.rid === rid && x.comment === 'FXADVICE'), 'teacher: Results page as before'); }

// 5. records
{ const s = read('tests', `r/${CODE}/${mine.j.result.rid}`); eq([s.score, s.max, s.pct, s.uid, s.answers], [8, 15, 53, 'fx-student', MIXED], 'the saved result as before');
  ok(read('tests', 'u/fx-student').taken.some(x => x.rid === mine.j.result.rid), 'the student\'s own list as before'); ok(JSON.stringify([...B.school.values(), ...B.ifadmin ? B.ifadmin.values() : []]).includes('ai-' + mine.j.result.rid), 'the school record as before');
  eq(read('tests', 't/' + CODE), TEST, 'the test itself was not changed'); }

// 6. the AI marker is down; a removed test
{ const old = globalThis.__AI; globalThis.__AI = () => { throw new Error('down'); }; const v = await send(null, MIXED), s = await send('student', MIXED); globalThis.__AI = old;
  ok(v.j.result.writingPending && v.j.review === null && s.j.result.writingPending && s.j.review[0][0].a === 0, 'marker down: the test is still saved, with the same rules');
  B.tests.delete('t/' + CODE); const x = await call('student', `result/${CODE}/${mine.j.result.rid}`); ok(x.s === 200 && x.j.review === null, 'test removed: the result opens without answers'); ok((await send(null, MIXED)).s === 404, 'test removed: 404'); put('tests', 't/' + CODE, TEST); }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
