// Lesson resources: who may see, download and add the files. Real server code, made-up accounts, files in memory only.
// Run: node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/resources/access.test.mjs
import { readFileSync } from 'node:fs';
process.env.IFADMIN_SYNC_KEY = 'x'.repeat(40);
const B = globalThis.__B = {}, store = n => (B[n] = B[n] || new Map()), put = (n, k, v) => store(n).set(k, JSON.stringify(v));
const day = 864e5, iso = d => new Date(Date.now() + d * day).toISOString();
const ACC = {
  director: { role: 'admin', teacherId: 't-abdoulie', name: 'FX Director' }, manager: { role: 'admin', teacherId: 't-fx-manager', name: 'FX Manager' },
  teacher: { role: 'teacher', teacherId: 't-fx-teacher', name: 'FX Teacher' }, smm: { role: 'teacher', teacherId: 't-fx-smm', smm: true, name: 'FX Social media' },
  student: { role: 'student', studentId: 'fx-s1', name: 'FX Student' }, guest: { role: 'guest', name: 'FX Visitor', trialUntil: iso(-3), createdAt: iso(-30) }, trial: { role: 'guest', name: 'FX Trial', trialUntil: iso(5), createdAt: iso(-2) }, paid: { role: 'guest', name: 'FX Online student', paidUntil: iso(20) },
  paused: { role: 'student', studentId: 'fx-s2', limited: true, name: 'FX Paused' }, investor: { role: 'investor', name: 'FX Investor' }
};
for (const [k, p] of Object.entries(ACC)) put('ielts', `u/fx-${k}/profile`, p);
put('school', 'teachers', []); put('school', 'classes', []); put('school', 'students', [{ id: 'fx-s1', name: 'FX Student', status: 'active' }]);
const { default: handler } = await import('../../../netlify/functions/school-api.mjs');
async function call(who, path, method = 'GET', body) {
  globalThis.__USER = who ? { id: 'fx-' + who, email: 'fx-' + who + '@example.invalid' } : null;
  const r = await handler(new Request('https://fx.invalid/api/school/' + path, { method, body }));
  const b = Buffer.from(await r.arrayBuffer()); let j = null; try { j = JSON.parse(b); } catch {}
  return { s: r.status, j, b, h: r.headers };
}
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const L = 'resources/ge-b1/u1/a', W = 'resources/file/ge-b1-u1-a-worksheet', K = 'resources/file/ge-b1-u1-a-teacher', pdf = t => Buffer.from('%PDF-1.4\n' + t);
const is = async (who, path, want, method, body) => { const r = await call(who, path, method, body); ok(r.s === want, `${who || 'signed out'} ${method || 'GET'} ${path} → ${r.s} (want ${want})`); return r; };

// the browser's short map, the registry, the decks, the app lessons and the speaking cards all name the same lesson
{
  const reg = JSON.parse(readFileSync('netlify/lib/resources.json', 'utf8')).lessons, src = readFileSync('resources.js', 'utf8');
  const map = new Function('return ' + src.match(/var LESSONS = (\{.*?\});/)[1])(); const decks = JSON.parse(readFileSync('lessons/index.json', 'utf8')).decks, speak = JSON.parse(readFileSync('online/speaking-decks.json', 'utf8'));
  ok(JSON.stringify(Object.fromEntries(Object.entries(reg).map(([k, l]) => [k, [l.app, l.deck]]))) === JSON.stringify(map), 'resources.js map = registry');
  for (const [k, l] of Object.entries(reg)) {
    const [c, u] = k.split('/'); ok(l.app.startsWith(c + '/' + u + '/'), k + ' app lesson in the same unit'); ok(l.speaking === c + '/' + u && JSON.stringify(speak).includes('"' + l.speaking + '"'), k + ' speaking session exists');
    ok(decks.some(d => d.id === l.deck && d.book === 'b-' + c), k + ' slides exist'); ok(l.files.some(f => f.for === 'student') && l.files.some(f => f.for === 'teacher'), k + ' has a student and a teacher file');
    ok(l.files.every(f => /^[a-z0-9-]+$/.test(f.id) && /^[\w-]+\.pdf$/.test(f.name)), k + ' safe names');
  }
}
// before the files are added: staff see what is missing, students see no empty item
{
  const t = await is('teacher', L, 200), s = await is('student', L, 200);
  ok(t.j.files.length === 2 && t.j.files.every(f => !f.ready), 'teacher sees two missing files'); ok(s.j.files.length === 0, 'student sees no missing file');
  await is('teacher', W, 404); await is('student', W, 404);
}
// adding a file: the director only, PDF only, 4 MB at most
for (const w of [null, 'student', 'teacher', 'manager', 'smm', 'guest', 'investor']) await is(w, W, w ? 403 : 401, 'PUT', pdf('no'));
await is('director', W, 400, 'PUT', Buffer.from('<html>')); await is('director', W, 413, 'PUT', Buffer.concat([pdf(''), Buffer.alloc(4 * 1024 * 1024)])); await is('director', 'resources/file/none', 404, 'PUT', pdf('x'));
await is('director', W, 200, 'PUT', pdf('worksheet')); await is('director', K, 200, 'PUT', pdf('key'));
// the list
for (const w of ['teacher', 'manager', 'director']) { const r = await is(w, L, 200); ok(r.j.files.length === 2 && r.j.files.every(f => f.ready), w + ' sees both files'); ok(!!r.j.canAdd === (w === 'director'), w + ' add button'); }
{ const r = await is('student', L, 200); ok(r.j.files.length === 1 && r.j.files[0].id === 'ge-b1-u1-a-worksheet', 'student sees the worksheet only'); ok(!/teacher|answer|key"?:"?ge-b1-u1-a-teacher/i.test(JSON.stringify(r.j)), 'student answer never mentions the teacher file'); }
{ const r = await is('smm', L, 200); ok(r.j.files.length === 1, 'social media account: no teacher key'); }
await is(null, L, 401); for (const w of ['guest', 'trial', 'paused', 'investor']) { await is(w, L, 403); await is(w, W, 403); }
{ const r = await is('paid', L, 200); ok(r.j.files.length === 1 && !r.j.deck, 'paid online student: worksheet, no classroom link'); await is('paid', K, 404); } await is('teacher', 'resources/ge-b1/u9/z', 404); await is('teacher', 'resources/__proto__', 404); await is('teacher', L, 405, 'DELETE');
// the files
for (const w of ['student', 'teacher', 'manager', 'director']) { const r = await is(w, W, 200); ok(r.b.toString().includes('worksheet') && r.h.get('content-type') === 'application/pdf' && /attachment; filename="IF-GE-B1-Unit-1A-worksheet\.pdf"/.test(r.h.get('content-disposition')) && /no-store/.test(r.h.get('cache-control')), w + ' worksheet body and headers'); }
for (const w of ['teacher', 'manager', 'director']) { const r = await is(w, K, 200); ok(r.b.toString().includes('key'), w + ' key body'); }
await is(null, W, 401); await is(null, K, 401); await is('guest', W, 403); await is('investor', W, 403);
for (const w of ['student', 'guest', 'investor', 'smm']) { await is(w, K, 404); const r = await is(w, K + '?link=1', 404); ok(!r.j.url, w + ' gets no link to the key'); }
// the 10-minute link for Telegram
{
  const r = await is('student', W + '?link=1', 200), p = new URL(r.j.url).pathname.replace('/api/school/', ''); const g = await is(null, p, 200); ok(g.b.toString().includes('worksheet'), 'link opens without sign-in');
  await is(null, p.replace('worksheet', 'teacher'), 403); await is(null, p.replace(/\/(\d+)\./, (m, e) => '/' + (+e + 9999) + '.'), 403); await is(null, p.replace(/[a-f0-9]{32}/, 'a'.repeat(32)), 403);
  const t = await is('teacher', K + '?link=1', 200), real = Date.now; Date.now = () => real() + 11 * 60000; await is(null, new URL(t.j.url).pathname.replace('/api/school/', ''), 410); Date.now = real;
}
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
