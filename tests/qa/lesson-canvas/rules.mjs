// The rules on the server: who sees what, marks, tries, resets, groups, late and simultaneous saves. Real school-api.mjs, made-up people.
//   LESSONS=… node --import ./tests/qa/lesson-canvas/register.mjs tests/qa/lesson-canvas/rules.mjs
import { readFileSync } from 'node:fs'; import { join } from 'node:path';
process.env.PORT = process.env.PORT || '0'; const { api, ids, dirOf, outside } = await import('./serve.mjs'); const { solve } = await import('./solve.mjs');
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
const T = b => api('emma', b), KIDS = ['maya', 'daniel', 'sofia'], MARKED = ['match', 'gap', 'order', 'sort', 'choice'];
const secrets = (st, k) => { const o = []; if (k.script) o.push(k.script.slice(0, 40)); if (k.notes) o.push(k.notes.slice(0, 30)); if (k.model) o.push(k.model.slice(0, 30)); Object.values(k.why || {}).forEach(w => o.push(w)); if (st.type === 'reveal') Object.values(k.backs || {}).forEach(w => o.push('"' + w + '"')); if (st.type === 'order') Object.values(k.orders).flat().forEach(w => o.push(w)); if (st.type === 'gap' && !st.bank) Object.values(k.gaps).flat().forEach(w => o.push('"' + w + '"')); return o; };

for (const id of ids) {
  const L = JSON.parse(readFileSync(join(dirOf(id), 'lesson.json'))), K = JSON.parse(readFileSync(join(dirOf(id), 'key.json'))), M = m => id + ': ' + m;
  let v = (await T({ op: 'open', lesson: id, fresh: true })).j; ok(v.open && v.staff && v.steps.length === L.steps.length, M('teacher opens'));
  for (const [i, st] of L.steps.entries()) {
    const k = K.steps[st.id] || {}, m = MARKED.includes(st.type) && !st.open; v = (await T({ op: 'go', step: st.id })).j; ok(v.at === i, M(st.id + ' opened'));
    const views = await Promise.all(KIDS.map(u => api(u))), txt = views.map(x => JSON.stringify(x.j));
    ok(views.every(x => x.j.step.id === st.id), M(st.id + ' reaches every student'));
    for (const s of secrets(st, k)) { const inside = JSON.stringify(L.steps[i]).includes(JSON.stringify(s).slice(1, -1)); ok(inside || !txt.some(t => t.includes(JSON.stringify(s).slice(1, -1))), M(st.id + ' does not give away: ' + s)); }
    ok(!txt.some(t => /"(answers|pairs|gaps|orders|right|script|notes|people|key)":(?!\[\{"id")/.test(t.replace(/"right":\[\{"id"/g, ''))), M(st.id + ' has no key fields'));
    if (L.steps[i + 1]) ok(!txt.some(t => t.includes(JSON.stringify(L.steps[i + 1].title))) || [st.title, L.title].includes(L.steps[i + 1].title), M(st.id + ' does not show the next step'));
    if (m) {
      const me = views[0].j, a = solve(me.step, st, k), n = Object.keys(a).length, first = Object.keys(a)[0]; ok(Object.values(a).every(x => x != null), M(st.id + ' can be solved'));
      const half = { [first]: a[first] }; let r = (await api('maya', { op: 'save', step: st.id, ep: me.ep, seq: 1, a: half })).j; ok(r.mine.tries === 0 && !r.mine.m, M(st.id + ' saving shows no marks'));
      r = (await api('maya', { op: 'check', step: st.id, ep: me.ep, seq: 2, a })).j; ok(r.mine.tries === 1 && Object.keys(r.mine.m).length === n && Object.values(r.mine.m).every(Boolean), M(st.id + ' right answers are right ' + JSON.stringify(r.mine.m)));
      ok(!r.answers, M(st.id + ' check gives no answers'));
      const t = (await api('emma')).j, p = t.people.find(x => x.uid === 'fx-maya'); ok(p.right === n && p.total === n && p.done && p.cells.length === n, M(st.id + ' teacher sees the result')); ok(!JSON.stringify((await api('daniel')).j).includes('fx-maya'), M(st.id + ' a classmate does not'));
      // the same answers as another student's tiles must not be a shared code
      await T({ op: 'reveal', step: st.id }); const d = (await api('daniel')).j; ok(!!d.answers, M(st.id + ' answers after the teacher shows them')); const late = (await api('daniel', { op: 'check', step: st.id, ep: d.ep, seq: 1, a: solve(d.step, st, k) })).j; ok(late.said === 'closed' && late.mine.tries === 0, M(st.id + ' too late to answer'));
    } else if (st.type === 'reveal') {
      const c = st.cards; await T({ op: 'reveal', step: st.id, card: c[0].id }); const d = (await api('maya')).j; ok(Object.keys(d.backs).join() === c[0].id && d.backs[c[0].id], M(st.id + ' only the turned card'));
    } else if (st.type === 'roles') {
      const roles = views.map(x => x.j.role); ok(roles.every(r => r && r.text.length), M(st.id + ' everybody has a card')); const g1 = roles.filter(r => r.group === 1); ok(new Set(g1.map(r => r.name)).size === Math.min(g1.length, k.cards.length), M(st.id + ' different cards in a group'));
      txt.forEach((t, j) => k.cards.filter(c => c.name !== roles[j].name).forEach(c => c.text.filter(x => !roles[j].text.includes(x)).forEach(x => ok(!t.includes(JSON.stringify(x).slice(1, -1)), M(st.id + ' another card is not visible')))));
      await T({ op: 'regroup', step: st.id }); ok((await Promise.all(KIDS.map(u => api(u)))).every(x => x.j.role), M(st.id + ' new groups'));
    } else if (st.type === 'poll') {
      await Promise.all(KIDS.map((u, j) => api(u, { op: 'save', step: st.id, ep: views[j].j.ep, seq: 1, a: j % 2 }))); ok(!(await api('maya')).j.results, M(st.id + ' no result before the teacher shows it')); await T({ op: 'reveal', step: st.id }); const r = (await api('maya')).j.results; ok(r.now.reduce((x, y) => x + y) === 3 && !!r.before === !!st.again, M(st.id + ' result ' + JSON.stringify(r)));
    } else if (st.type === 'rank') {
      const a = views[0].j.step.items.map(x => x.id).reverse(); await api('maya', { op: 'check', step: st.id, ep: views[0].j.ep, seq: 1, a }); await T({ op: 'reveal', step: st.id }); ok((await api('daniel')).j.results.order.map(x => x.id).join() === a.join(), M(st.id + ' class order'));
    } else if (st.type === 'write') {
      await api('maya', { op: 'check', step: st.id, ep: views[0].j.ep, seq: 1, a: 'My private line <b>x</b>' }); ok(!JSON.stringify((await api('daniel')).j).includes('private line'), M(st.id + ' writing is private')); await T({ op: 'show', step: st.id, uid: 'fx-maya' }); const q = (await api('daniel')).j; ok(q.quote.includes('private line') && !JSON.stringify(q).includes('Maya'), M(st.id + ' shown without a name')); await T({ op: 'show', step: st.id, uid: 'fx-maya' }); ok(!(await api('daniel')).j.quote, M(st.id + ' taken back'));
    }
  }
  /* the same lesson with one student: no partner or group is needed, both have a card, and the teacher sees the choices at once */
  await T({ op: 'open', lesson: id, fresh: true }); v = (await T({ op: 'single', on: true })).j; ok(v.single, M('one student: on')); let vote = {};
  for (const st of L.steps) {
    const k = K.steps[st.id] || {}; v = (await T({ op: 'go', step: st.id })).j; let s = (await api('maya')).j; ok(s.single && s.step.id === st.id && !['pairs', 'groups', 'class'].includes(s.step.with) || st.type === 'cover', M(st.id + ' alone: with the teacher'));
    const words = [s.step.say, ...(s.step.prompts || []), ...(s.step.rounds || []).map(r => r.t)].join(' '); if (['talk', 'poll', 'rank'].includes(st.type) && s.step.with === 'teacher') ok(!/\bpartners?\b|\bgroups?\b|classmate/i.test([s.step.say, ...(s.step.rounds || []).map(r => r.t)].join(' ')), M(st.id + ' alone: speaks of a partner or a group: ' + words));
    if (st.type === 'roles') { ok(s.role && v.card && s.role.name !== v.card.name && !v.card.text.some(t => JSON.stringify(s).includes(JSON.stringify(t).slice(1, -1))), M(st.id + ' alone: two cards')); const old = s.role.name; await T({ op: 'regroup', step: st.id }); ok((await api('maya')).j.role.name !== old, M(st.id + ' alone: cards swapped')); }
    if (st.type === 'sort' && st.open) { const f = st.items[0].id, r = (await api('maya', { op: 'check', step: st.id, ep: s.ep, seq: 1, a: { [f]: st.cols[1].id } })).j; ok(!r.results, M(st.id + ' opinions stay private')); await T({ op: 'reveal', step: st.id }); const q = (await api('daniel')).j; ok(q.results.cards[0].c[1] === 1 && !JSON.stringify(q).includes('Maya'), M(st.id + ' result without names')); }
    if (st.type === 'poll') { if (st.again) ok(s.before === vote[st.again], M(st.id + ' alone: the first choice is remembered')); vote[st.id] = 1; await api('maya', { op: 'save', step: st.id, ep: s.ep, seq: 1, a: 1 }); ok((await api('emma')).j.people[0].text === st.options[1], M(st.id + ' alone: the teacher sees the choice')); }
  }
  ok(!(await T({ op: 'single', on: false })).j.single && (await api('maya', { op: 'single', on: true })).s >= 400, M('back to a class, and only by the teacher'));
}
/* the special cases, on the first marked step of the first lesson */
const id = ids.find(x => !x.includes('-fx-')) || ids.find(x => x !== 'ge-c1-fx-board'), L = JSON.parse(readFileSync(join(dirOf(id), 'lesson.json'))), K = JSON.parse(readFileSync(join(dirOf(id), 'key.json'))), st = L.steps.find(s => MARKED.includes(s.type) && !s.open), at = L.steps.indexOf(st), k = K.steps[st.id];
await T({ op: 'open', lesson: id, fresh: true }); ok((await api('emma')).j.people.length === 0, 'start again clears every answer');
if (at > 0) ok((await api('maya', { op: 'save', step: st.id, ep: '0.0', seq: 1, a: {} })).s === 404, 'a step that is not open yet is closed'); await T({ op: 'go', step: st.id });
const me = (await api('maya')).j, a = solve(me.step, st, k), say = (op, seq, x = a, ep = me.ep, u = 'maya') => api(u, { op, step: st.id, ep, seq, a: x });
const few = { [Object.keys(a)[0]]: a[Object.keys(a)[0]] };
await say('save', 5); ok((await say('save', 3, few)).j.said === 'old' && Object.keys((await api('maya')).j.mine.a).length === Object.keys(a).length, 'an older save that arrives late changes nothing');
await say('check', 6, few); await say('check', 7, few); await say('check', 8, few); ok((await say('check', 9)).j.said === 'tries' && (await api('maya')).j.mine.tries === 3, 'three checks, not more');
await T({ op: 'reset', step: st.id, uid: 'fx-maya' }); const n1 = (await api('maya')).j; ok(!n1.mine.a && n1.mine.tries === 0 && n1.ep !== me.ep, 'reset for one student'); ok((await say('save', 20)).j.said === 'reset' && !(await api('maya')).j.mine.a, 'an answer from before the reset does not come back');
await say('save', 1, a, n1.ep); await T({ op: 'reset', step: st.id }); ok(!(await api('maya')).j.mine.a, 'reset for everyone');
await T({ op: 'go', step: L.steps[at + 1].id }); await T({ op: 'go', step: st.id }); ok((await api('maya')).j.step.id === st.id, 'the teacher can go back');
const ep = (await api('maya')).j.ep; globalThis.__SLOW = 12; await Promise.all(KIDS.map(async (u, i) => { const s = (await api(u)).j; for (let q = 1; q <= 5; q++) await say('save', q, solve(s.step, st, k), s.ep, u); }).concat([T({ op: 'timer', secs: 60 }), T({ op: 'wait', on: true }), T({ op: 'timer', secs: 90 })])); globalThis.__SLOW = 0;
const f = (await api('emma')).j; ok(f.people.length === 3 && f.people.every(p => p.cells.length === Object.keys(a).length), 'three students and the teacher at the same moment: nothing is lost'); ok(f.wait && f.timer, 'timer and pause both saved');
ok((await say('save', 30, { [Object.keys(a)[0]]: { $: 1 }, __proto__x: 1, constructor: 'x', 'nope': a }, ep)).s === 200 && !Object.keys((await api('maya')).j.mine.a).length, 'nonsense is thrown away');
for (const op of ['go', 'reveal', 'reset', 'timer', 'wait', 'show', 'regroup', 'play', 'open']) { const b = (await api('emma')).j; await api('maya', { op, step: st.id, ep, seq: 99, lesson: id, secs: 5, uid: 'fx-daniel', on: false }); const c = (await api('emma')).j; ok(c.rev === b.rev && c.at === b.at && !c.shown === !b.shown, 'a student cannot use the teacher’s ' + op); }
ok((await api('maya', null, '&list=1')).s === 403, 'a student cannot list the lessons'); ok((await api('outsider')).s === 404, 'somebody from another class sees nothing'); ok([401, 403].includes((await api('')).s), 'nobody without signing in');
ok((await api('emma', { op: 'open', lesson: '../x' })).s === 400 && (await api('emma', { op: 'open', lesson: 'no-such-lesson' })).s === 404, 'only real lessons');
const img = L.steps.find(s => s.img); if (img) { ok((await api('emma', null, '&media=' + img.img)).s === 200, 'picture for the teacher'); ok((await api('maya', null, '&media=' + img.img)).s === 200, 'picture for the student'); ok((await api('maya', null, '&media=key.json')).s === 404 && (await api('maya', null, '&media=../key.json')).s === 404, 'the key is not a picture'); await T({ op: 'open', lesson: id, fresh: true }); if (L.steps.indexOf(img) > 0) ok((await api('maya', null, '&media=' + img.img)).s === 404, 'a later picture is closed'); }
if (ids.includes('ge-c1-fx-media')) { await T({ op: 'open', lesson: 'ge-c1-fx-media', fresh: true }); const p = (await T({ op: 'play', step: 'video', on: true, pos: 31.26 })).j; ok(p.play.on && p.play.pos === 31.3 && (await api('maya')).j.play.n === 1, 'the teacher’s player reaches the students'); await api('maya', { op: 'play', step: 'video', on: false, pos: 1 }); ok((await api('emma')).j.play.on, 'a student cannot stop it'); ok((await T({ op: 'play', step: 'video', on: true, pos: 'x' })).s === 400, 'only a real place'); ok((await api('maya', null, '&media=tone.mp3')).s === 404, 'the sound of a later step is closed'); await T({ op: 'go', step: 'podcast' }); ok(!(await api('maya')).j.play, 'the next step starts in silence'); ok((await api('maya', null, '&media=tone.mp3')).s === 200, 'sound file'); }
if (ids.includes('ge-c1-fx-board')) {   // the teacher's own copy: marked and forgotten, shown as words only
  const id = 'ge-c1-fx-board', L = JSON.parse(readFileSync(join(dirOf(id), 'lesson.json'))), K = JSON.parse(readFileSync(join(dirOf(id), 'key.json'))), kid = async () => (await api('maya')).j; await T({ op: 'open', lesson: id, fresh: true }); for (const u of KIDS) await api(u);
  for (const st of L.steps) {
    const N = m => 'board ' + st.id + ': ' + m, m = MARKED.includes(st.type) && !st.open; let v = (await T({ op: 'go', step: st.id })).j; ok(!v.board && !(await kid()).board, N('a new step starts without an example'));
    if (st.type === 'reveal') { ok((await T({ op: 'board', step: st.id, on: true, a: {} })).s === 400 && (await T({ op: 'try', step: st.id, a: {} })).s === 400, N('nothing to show')); continue; }
    const a = m ? solve(v.step, st, K.steps[st.id]) : st.type === 'poll' ? 1 : st.type === 'rank' ? st.items.map(x => x.id).reverse() : Object.fromEntries(st.items.map(x => [x.id, 'f']));
    const people = JSON.stringify((await api('emma')).j.people.map(p => [p.cells, p.tries, p.done, p.right]));
    if (m) { const r = (await T({ op: 'try', step: st.id, a })).j, n = Object.keys(a).length; ok(Object.keys(r.tried).length === n && Object.values(r.tried).every(Boolean), N('the teacher’s copy is marked')); ok(r.rev === v.rev && !(await kid()).board && !(await api('emma')).j.tried, N('and forgotten')); ok(!Object.values((await T({ op: 'try', step: st.id, a: {} })).j.tried).some(Boolean), N('an empty copy is not right')); }
    else ok((await T({ op: 'try', step: st.id, a })).s === 400, N('an opinion has no marks'));
    for (const op of ['try', 'board']) { const b = (await api('emma')).j; await api('maya', { op, step: st.id, ep: b.ep, seq: 99, on: true, a }); const c = (await api('emma')).j; ok(c.rev === b.rev && !c.board && !(await api('daniel')).j.board, N('a student cannot use ' + op)); }
    v = (await T({ op: 'board', step: st.id, on: true, a })).j; let s = await kid(), t = JSON.stringify(s.board); ok(v.board && s.board.cells.length && s.board.cells.every(c => c.t), N('the words reach the student')); ok(s.board.cells.every(c => Object.keys(c).sort().join() === 'id,t') && !s.answers && !s.mine.m && s.mine.tries === 0, N('only words: no marks, no answers, no try'));
    if (st.type === 'match') ok(st.left.every(l => { const c = s.board.cells.find(c => c.id === l.id); return c && c.t.includes(st.right.find(r => r.id === K.steps[st.id].pairs[l.id]).t); }), N('the right words, although every person has other tokens'));
    ok(JSON.stringify((await api('emma')).j.people.map(p => [p.cells, p.tries, p.done, p.right])) === people, N('no student’s work has changed'));
    ok((await T({ op: 'board', step: st.id, on: true, a: { nope: 'x', __proto__x: 1, constructor: {} } })).s < 500 && (await api('maya')).s === 200, N('nonsense is thrown away')); await T({ op: 'board', step: st.id, on: true, a });
    await T({ op: 'board', step: st.id, on: false }); ok(!(await kid()).board, N('taken away'));
    await T({ op: 'board', step: st.id, on: true, a }); await T({ op: 'reset', step: st.id }); ok(!(await kid()).board && !(await api('emma')).j.board, N('reset takes it away')); await T({ op: 'board', step: st.id, on: true, a });
    if (m) { await T({ op: 'reveal', step: st.id }); ok(!(await kid()).board, N('open answers take it away')); await T({ op: 'board', step: st.id, on: true, a }); ok(!(await kid()).board, N('and it stays away')); await T({ op: 'reset', step: st.id }); await T({ op: 'board', step: st.id, on: true, a }); }
    const other = L.steps[(L.steps.indexOf(st) + 1) % L.steps.length]; await T({ op: 'go', step: other.id }); await T({ op: 'board', step: st.id, on: true, a }); ok(!(await kid()).board, N('a late one for another step is dropped')); await T({ op: 'go', step: st.id }); ok(!(await kid()).board, N('it does not come back'));
  }
  await T({ op: 'go', step: 'typed' }); const w = (await kid()).step.box; ok(w.length === 4 && w.slice().sort().join() === 'bake,borrow,carry,sing', 'the words to use reach the student'); await T({ op: 'go', step: 'bank' }); ok((await kid()).step.sets.length === 2 && (await kid()).step.sets.every(q => q.items.length === 3 && q.bank.length === 4), 'six gaps: two parts of three, each with one spare word');
}
process.env.IF_CANVAS = 'off'; ok((await api('emma')).s === 404 && (await api('emma', null, '&list=1')).s === 404, 'switched off: nothing answers'); ok(!outside.length, 'no request to the outside world ' + outside);
console.log(`${pass} passed, ${fail} failed (${ids.join(', ')})`); process.exit(fail ? 1 : 0);
