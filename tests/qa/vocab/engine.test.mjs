// The vocabulary engine over every word of every course: nothing is given away, no word is asked straight after its card,
// wrong answers are fair, and "I know it" is never counted as mastery.
// Run: node --test tests/qa/vocab/engine.test.mjs     (about 40 s; PART=1/2 and PART=2/2 split the words over two runs)
import test from 'node:test'; import assert from 'node:assert/strict';
import { V, BANK, PIC, courses, ctxOf, wordsOf } from './courses.mjs';
const [part, of] = (process.env.PART || '1/1').split('/').map(Number);
const seeded = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
const FORMS = ['gap', 'dialogue', 'scene', 'pic', 'pics', 'hearpic', 'hear', 'mean', 'build', 'type'];
const lessons = courses.flatMap(c => c.units.flatMap(u => u.lessons.filter(l => l.type === 'vocab' && l.words?.length).map(l => ({ c, u, l }))));
// a second, plainer check than the engine's own: is the answer written anywhere in the question?
const flat = s => ' ' + String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}']+/gu, ' ').trim() + ' ';
const answer = w => flat(V.clean(w.w).replace(/^(to|a|an|the) /i, ''));

test('all courses load', () => { assert.ok(lessons.length > 900, String(lessons.length)); });

test('no question shows, says or labels its own answer (every word, every kind of task)', () => {
  let n = 0; const bad = [];
  lessons.forEach(({ c, u, l }, i) => { if (i % of !== part - 1) return; const x = ctxOf(c, u, l, seeded(i + 1));
    for (const w of l.words) for (const f of FORMS) { const T = V.make(w, f, x); if (!T) continue; n++;
      const seen = flat([T.q, T.clue, T.note, T.alt, T.ctx, ...(T.lines || []).map(y => y[1])].join(' . ').replace(/What is missing\?|Listen\. .*?\?|Put the letters in order\.|Build the phrase\. Two words are extra\.|Write the word or phrase\.|What is in the picture\?|Which (word|picture) .*?\?|The form can change in the sentence\./g, ' '));
      if (answer(w).trim() && seen.includes(answer(w))) bad.push(`${c.id} ${f} «${w.w}» ${seen}`);
      if (w.ru && w.ru.length > 3 && !c.lang && seen.includes(flat(w.ru))) bad.push(`${c.id} ${f} russian «${w.w}»`);
      if (T.audio && f === 'hear') T.o.forEach((d, k) => { if (flat(d).includes(answer(T.words[k])) && answer(T.words[k]).trim().length > 2) bad.push(`${c.id} hear option «${T.words[k].w}» ${d}`); });
      if (T.kind === 'pics') T.alts.forEach((d, k) => { if (flat(d).includes(answer(T.words[k]))) bad.push(`${c.id} alt «${T.words[k].w}» ${d}`); });
      if (T.o) { assert.equal(T.words[T.a], w); assert.equal(new Set(T.o.map(flat)).size, T.o.length, `${c.id} ${f} ${w.w}: same choice twice: ${T.o}`); assert.ok(T.o.length >= 3); }
      if (T.kind === 'build') { assert.notEqual(T.tiles.join('').toLowerCase(), T.answer.join('').toLowerCase()); for (const t of T.answer) assert.ok(T.tiles.includes(t)); }
      if (T.kind === 'type') for (const ok of [w.w.split(/\s*\/\s*/)[0], w.w.toUpperCase().split(/\s*\/\s*/)[0]]) assert.equal(V.typed(T, ok), 'ok', `${w.w}: ${ok} ${T.accept}`);
    } });
  assert.deepEqual(bad.slice(0, 12), [], bad.length + ' leaks'); console.log('  tasks checked:', n);
});

test('a word has at least two different kinds of task, and the second is not the first again', () => {
  let same = 0, n = 0; const poor = [];
  lessons.forEach(({ c, u, l }, i) => { if (i % of !== part - 1) return; const x = ctxOf(c, u, l, seeded(i + 7)), used = {};
    for (const w of l.words) { n++; const a = V.task(w, x, 1, used); used[a.form] = (used[a.form] || 0) + 1; const b = V.task(w, x, 2, used, a.form); used[b.form] = (used[b.form] || 0) + 1; if (a.form === b.form) { same++; poor.push(c.id + ':' + w.w); } } });
  assert.ok(same / n < .002, `${same} of ${n}: ${poor.slice(0, 10)}`);
});

test('the next attempt at a lesson asks in other ways', () => {
  const { c, u, l } = lessons.find(x => x.c.id === 'ge-a2' && x.u.id === 'u1'), x = ctxOf(c, u, l), kinds = new Set();
  for (let at = 0; at < 6; at++) kinds.add(V.task(l.words[2], x, 1, {}, '', at).form); assert.ok(kinds.size >= 4, [...kinds].join());
});

test('wrong answers: same part of speech, never a word that is also right', () => {
  let same = 0, n = 0;
  for (const { c, u, l } of lessons.filter(x => !x.c.lang && !x.c.ef && x.c.track !== 'kids')) for (const w of l.words) { const d = V.distract(w, wordsOf(u), ctxOf(c, u, l).pool, 3); assert.equal(d.length, 3, w.w); for (const y of d) { n++; if (V.pos(y) === V.pos(w)) same++; assert.ok(!V.alike(w, y)); } }
  assert.ok(same / n > .95, `${same}/${n}`);
  const g = lessons.find(x => x.c.id === 'ge-a2' && x.u.id === 'u1'), x = ctxOf(g.c, g.u, g.l), com = g.l.words.find(w => w.w === 'commute');
  for (let i = 0; i < 40; i++) for (const f of ['gap', 'scene', 'dialogue', 'hear', 'mean', 'pic']) { const T = V.make(com, f, x); for (const y of T.words) assert.ok(!/^(tip|discount|bill)$/.test(y.w)), assert.equal(V.pos(y), 'verb', f + ' ' + y.w); }
});

test('hand-written practice: every sentence works, no word is shown on the card already', () => {
  for (const [k, block] of Object.entries(BANK)) { const [cid, uid] = k.split('/'), c = courses.find(x => x.id === cid), u = c.units.find(x => x.id === uid), words = wordsOf(u);
    for (const [name, b] of Object.entries(block)) { const w = words.find(x => x.w === name); assert.ok(w, `${k} ${name}`); assert.ok(PIC.has(b.pic), b.pic);
      for (const s of b.g || []) { const g = V.gap(name, s); assert.ok(g && g.exact, s); assert.notEqual(s, w.e); } assert.equal(V.dialogues(w, null, b).length, (b.d || []).length, name);
      for (const s of b.s || []) assert.ok(!V.has(s, name), s); assert.ok(b.x.length >= 2); } }
});

test('order of a lesson: never straight after the card, two words in between, every word twice', () => {
  let asked = 0, tight = 0; const words = n => Array.from({ length: n }, (_, i) => ({ w: 'w' + i, d: 'd' + i })), R = V.Run;
  for (const n of [6, 7, 8, 9, 12]) for (const size of [3, 4]) for (let seed = 1; seed < 160; seed++) { const rnd = seeded(seed * 77 + n), ws = words(n); let r = R.start(ws, { size, rnd }); const seen = [], ask = {}, known = new Set(); let guard = 0;
    while (!r.over && guard++ < 200) { r = JSON.parse(JSON.stringify(r)); assert.ok(R.ok(r, ws)); const it = R.now(r);
      if (it.k === 'new') { seen.push(it.w); if (rnd() < (seed % 4) * .25) { R.know(r, rnd); known.add(it.w); if (rnd() < .2) { assert.ok(R.canUndo(r)); R.undo(r); known.delete(it.w); seen.pop(); } } else { R.learn(r, rnd); } continue; }
      const back = seen.slice(-2), where = `n${n} s${size} seed${seed} ${seen}|${it.w}`; asked++;
      assert.notEqual(back[back.length - 1], it.w, 'straight back: ' + where); if (back.includes(it.w)) tight++;
      seen.push(it.w); (ask[it.w] = ask[it.w] || []).push(it.r); R.answer(r, rnd() < .75, 'gap'); R.next(r, rnd); }
    assert.ok(r.over, 'ends'); assert.equal(r.total, (n - known.size) * 2 + known.size, 'questions that count');
    for (let i = 0; i < n; i++) assert.deepEqual((ask[i] || []).filter(x => x !== 'x').map(String).sort(), known.has(i) ? ['k'] : ['1', '2']); }
  assert.ok(tight / asked < .001, `only one word in between: ${tight} of ${asked}`);
});

test('everything marked as known: one check each, nothing counted before it is answered', () => {
  const ws = Array.from({ length: 8 }, (_, i) => ({ w: 'w' + i, d: 'd' + i })), R = V.Run, r = R.start(ws, {}); while (R.now(r).k === 'new') R.know(r);
  assert.equal(r.total, 0); assert.equal(r.right, 0); assert.ok(!r.over); let n = 0; while (!r.over) { assert.equal(R.now(r).r, 'k'); R.answer(r, true, 'gap'); R.next(r); n++; } assert.equal(n, 8);
});

test('a missed word comes back once or twice, later, and does not change the score', () => {
  const ws = Array.from({ length: 8 }, (_, i) => ({ w: 'w' + i, d: 'd' + i })), R = V.Run, r = R.start(ws, {}); let g = 0; while (!r.over && g++ < 300) { if (R.now(r).k === 'new') R.learn(r); else { R.answer(r, false, 'gap'); R.next(r); } } assert.ok(r.over); assert.equal(r.total, 16); assert.equal(r.right, 0);
});

test('said is not shown: self-report, mastery and older progress stay apart', () => {
  const K = V.Know, S = { vk: { old: 1 }, xp: 50, streak: 3 };
  K.say(S, 'commute'); assert.ok(K.self(S, 'commute')); assert.ok(!K.mastered(S, 'commute')); assert.equal(S.vk.commute, 1); assert.equal(S.xp, 50); assert.equal(S.streak, 3);
  K.seen(S, 'commute', true, 'gap'); assert.ok(!K.mastered(S, 'commute')); K.seen(S, 'commute', true, 'hear'); assert.ok(K.mastered(S, 'commute')); assert.ok(!K.self(S, 'commute'));
  K.say(S, 'busy'); K.seen(S, 'busy', false, 'gap'); assert.ok(!S.vk.busy && !S.vself.busy, 'a wrong check takes the mark away');
  K.say(S, 'rarely'); K.unsay(S, 'rarely'); assert.ok(!S.vk.rarely); K.seen(S, 'old', false, 'gap'); assert.equal(S.vk.old, 1, 'older progress is kept'); K.forget(S, 'old'); assert.ok(!S.vk.old);
});

test('typing: forgiving about "to", hyphens and capitals, strict about the word', () => {
  const T = { accept: V.accepts('to look forward to') }; assert.equal(V.typed(T, 'Look forward to'), 'ok'); const P = { accept: V.accepts('part-time') }; assert.equal(V.typed(P, 'part time'), 'ok'); assert.equal(V.typed(P, 'part tine'), 'near'); assert.equal(V.typed(P, 'full time'), 'no');
  const C = { accept: V.accepts('commute') }; assert.equal(V.typed(C, 'comute'), 'near'); assert.equal(V.typed(C, 'travel'), 'no'); assert.equal(V.typed({ accept: V.accepts('colour / color') }, 'color'), 'ok');
});
