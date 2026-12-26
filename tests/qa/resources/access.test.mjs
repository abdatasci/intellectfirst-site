// The Resources panel: what each person sees for a lesson, and that the names match the private store. Real server code,
// made-up accounts, files in memory only. (Downloads, links and uploads of the store: tests/qa/materials/access.mjs.)
// Run: node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/resources/access.test.mjs
import { readFileSync } from 'node:fs';
process.env.IFADMIN_SYNC_KEY = 'fx'.repeat(20);
const B = globalThis.__B = {}, put = (n, k, v) => (B[n] = B[n] || new Map()).set(k, JSON.stringify(v)), iso = d => new Date(Date.now() + d * 864e5).toISOString();
const ACC = {
  director: { role: 'admin', teacherId: 't-abdoulie' }, manager: { role: 'admin', teacherId: 't-fx-manager' }, teacher: { role: 'teacher', teacherId: 't-fx' },
  student: { role: 'student', track: 'if', studentId: 'fx-s1' }, lapsed: { role: 'student', track: 'if', studentId: 'fx-s1', freeUntil: iso(-1) }, unlinked: { role: 'teacher', teacherId: 't-fx' }, left: { role: 'student', track: 'if', studentId: 'fx-s2', limited: 'left' },
  paid: { role: 'guest', track: 'outside', paidUntil: iso(20) }, tutor: { role: 'guest', track: 'tutor', paidUntil: iso(20) }, trial: { role: 'guest', track: 'outside', trialUntil: iso(5) }, free: { role: 'guest', track: 'outside', trialUntil: iso(-3) }, investor: { role: 'investor' }
};
for (const [k, p] of Object.entries(ACC)) put('ielts', `u/fx-${k}/profile`, { name: 'FX ' + k, ...p });
put('school', 'teachers', [{ id: 't-fx', name: 'FX Teacher', uid: 'fx-teacher' }, { id: 't-fx-manager', name: 'FX Manager', uid: 'fx-manager' }]); put('school', 'classes', [{ id: 'c-fx', label: 'FX B1', group: 'fx-b1', teacherId: 't-fx' }]);
put('school', 'students', [{ id: 'fx-s1', first: 'FX', last: 'One', status: 'active', classes: ['FX B1'], group: 'fx-b1' }, { id: 'fx-s2', first: 'FX', last: 'Two', status: 'withdrawn', classes: ['FX B1'], group: 'fx-b1' }]);
const { default: handler } = await import('../../../netlify/functions/school-api.mjs'); const { parse } = await import('../../../netlify/lib/materials.mjs');
async function call(who, path, method = 'GET', body) {
  globalThis.__USER = who ? { id: 'fx-' + who, email: 'fx-' + who + '@example.invalid' } : null;
  const r = await handler(new Request('https://fx.invalid/api/school/' + path, { method, body })), t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { s: r.status, j, t };
}
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const is = async (who, path, want, method, body) => { const r = await call(who, path, method, body); ok(r.s === want, `${who || 'signed out'} ${method || 'GET'} ${path} → ${r.s} (want ${want})`); return r; };
const L = 'resources/ge-b1/u1/a', W = 'ge-b1-1a-worksheet', K = 'ge-b1-1a-key', U1 = 'ge-b1-u1-booklet', U1K = 'ge-b1-u1-booklet-key', learners = ['student', 'lapsed', 'paid'], none = ['left', 'trial', 'free', 'investor'];

{ // the browser's short map, the registry, the file names, the decks and the speaking cards all name the same lesson
  const reg = JSON.parse(readFileSync('netlify/lib/resources.json', 'utf8')).lessons, map = new Function('return ' + readFileSync('resources.js', 'utf8').match(/var LESSONS = (\{.*?\});/)[1])();
  const decks = JSON.parse(readFileSync('lessons/index.json', 'utf8')).decks, speak = JSON.parse(readFileSync('online/speaking-decks.json', 'utf8'));
  ok(JSON.stringify(Object.fromEntries(Object.entries(reg).map(([k, l]) => [k, [l.app, l.deck]]))) === JSON.stringify(map), 'resources.js map = registry');
  for (const [k, l] of Object.entries(reg)) {
    const [c, u] = k.split('/'); ok(l.app.startsWith(c + '/' + u + '/'), k + ' app lesson in the same unit'); ok(l.speaking === c + '/' + u && JSON.stringify(speak).includes('"' + l.speaking + '"'), k + ' speaking session exists');
    ok(decks.some(d => d.id === l.deck && d.book === 'b-' + c), k + ' slides exist'); ok(l.files.map(f => f.id).join() === `${l.deck}-worksheet,${c}-${u}-booklet,${l.deck}-key`, k + ' files named after the slides and the unit'); ok(l.files.map(f => parse(f.id).key).join() === 'false,false,true', k + ' only the key is a teacher file');
  }
}
// director, 27 Dec 2026: the teacher file is for the director and verified teachers only
const keys = ['director', 'teacher'], noKey = ['manager', 'unlinked'];
for (const w of [...keys, ...noKey]) { const r = await is(w, L, 200), n = keys.includes(w) ? 3 : 2; ok(r.j.files.length === n && r.j.files.every(f => !f.ready), w + ' sees what is missing'); }
for (const w of learners) { const r = await is(w, L, 200); ok(r.j.files.length === 0, w + ' sees no empty item'); }
for (const id of [W, U1, K, U1K]) { const b = Buffer.from('%PDF-1.7 ' + id); await is('director', `material-admin/${id}?v=v00001&part=0`, 200, 'PUT', b); await is('director', `material-admin/${id}?v=v00001&parts=1&size=${b.length}`, 200, 'PUT'); }
for (const w of keys) { const r = await is(w, L, 200); ok(r.j.files.length === 3 && r.j.files.every(f => f.ready) && r.j.files[2].teacher, w + ' sees all files'); await is(w, 'material/' + U1K, 200); ok(!!r.j.canAdd === (w === 'director'), w + ' add button'); ok((await is(w, 'material/' + K, 200)).t.includes(K), w + ' opens the key'); }
for (const w of [...learners, ...noKey, 'tutor']) { const r = await is(w, L, 200); ok(r.j.files.map(f => f.id).join() === W + ',' + U1 && !r.j.canAdd, w + ' sees the worksheet and the booklet only'); await is(w, 'material/' + U1, 200); await is(w, 'material/' + U1K, 403); ok(!/teacher|answer|-key/i.test(r.t), w + ': the answer never mentions the teacher file'); ok((await is(w, 'material/' + W, 200)).t.includes(W), w + ' opens the worksheet'); await is(w, 'material/' + K, 403); await is(w, 'material/' + K + '?link=1', 403); }
for (const w of none) { await is(w, L, 403); await is(w, 'material/' + U1, 403); await is(w, 'material/' + U1K, 403); await is(w, 'material/' + W, 403); await is(w, 'material/' + K, 403); }
for (const p of [L, ...[W, K, U1, U1K].map(x => 'material/' + x)]) await is(null, p, 401);
ok(!(await call('paid', L)).j.deck, 'paid online learner: no link to classroom slides they cannot open'); ok((await call('student', L)).j.deck === 'ge-b1-1a', 'student: link to the slides');
for (const k of ['ge-b1/u1/b', 'ge-b1/u1/c', 'ge-c2/u1/a', 'ge-c2/u1/b', 'ge-c2/u1/c']) {   // the other lessons follow the same rule
  ok((await is('teacher', 'resources/' + k, 200)).j.files.some(f => f.teacher), k + ' teacher'); for (const w of [...learners, ...noKey, 'tutor']) ok(!/-key/.test((await is(w, 'resources/' + k, 200)).t), k + ' ' + w);
  for (const w of none) await is(w, 'resources/' + k, 403); await is(null, 'resources/' + k, 401);
}
await is('teacher', 'resources/ge-b1/u9/z', 404); await is('teacher', 'resources/__proto__', 404); await is('teacher', L, 405, 'DELETE');
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
