// Online teachers students can choose (24 Dec 2026): run with
//   node --import ./tests/qa/online-apply-intl/register.mjs tests/qa/online-apply-intl/teachers.test.mjs
// Made-up accounts only; nothing touches Netlify.
const { default: h } = await import(new URL('../../../netlify/functions/online-api.mjs', import.meta.url));
const { onlineTeacherList } = await import(new URL('../../../netlify/lib/online-roster.mjs', import.meta.url));
let pass = 0, failN = 0; const ok = (c, m) => { c ? pass++ : failN++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
const req = (path, body) => h(new Request('https://x/api/online/' + path, body ? { method: 'POST', body: JSON.stringify(body) } : {}));
const { getStore } = await import('@netlify/blobs');
const U = getStore({ name: 'ielts' });
await getStore({ name: 'online' }).setJSON('settings', { kaspi: 'KZ', ru: 'RU', kaspiLink: 'https://kaspi.example/pay' });
const acc = { a1: { role: 'admin', name: 'Abdoulie Manneh', teacherId: 't-abdoulie', about: 'PRIVATE NOTE', phone: '000', email: 'x@example.test' },
  a2: { role: 'teacher', name: 'Alina A', teacherId: 't-alina', teachMode: 'offline', about: 'PRIVATE NOTE' },
  a3: { role: 'teacher', name: 'Olya Test', teacherId: 't-olya' },
  a4: { role: 'teacher', name: 'Opted In', teacherId: 't-x', online: true, onlineIntro: 'Hello', about: 'Public' },
  a5: { role: 'student', name: 'Student', teacherId: 't-aitach', online: true } };
await U.setJSON('directory', Object.fromEntries(Object.entries(acc).map(([k, v]) => [k, { role: v.role }])));
for (const [k, v] of Object.entries(acc)) await U.setJSON(`u/${k}/profile`, v);
const raw = await (await req('teachers')).text(), T = JSON.parse(raw).teachers, by = n => T.find(t => t.name.startsWith(n));
ok(T.map(t => t.name).join() === 'Abdoulie Manneh,Aitach Nabiyeva,Alina Afanasyeva,Opted In', 'listed: ' + T.map(t => t.name).join(', '));
ok(!/Olya|Student/.test(raw), 'a teacher who is not on the list and has not opted in is not shown; nor is a student');
ok(!/PRIVATE|x@example|"000"/.test(raw), 'unpublished account texts, phone and email never shown');
ok(by('Abdoulie').uid === 'a1' && by('Alina').uid === 'a2' && by('Aitach').uid === 't-aitach', 'linked accounts keep their id; no account uses the staff id');
ok(by('Abdoulie').native && !by('Alina').native && by('Alina').ru.intro && by('Opted').about === 'Public', 'native flag, Russian texts, own published text');
for (const u of ['a1', 'a2', 't-aitach']) { const r = await req('photo/' + u); ok(r.status === 302 && /^\/landing\/img\/\w+\.webp$/.test(r.headers.get('location')), 'portrait ' + u); }
for (const u of ['a3', 'a5', 't-olya', 'nobody']) ok((await req('photo/' + u)).status === 404, 'no portrait for ' + u);
const apply = async (plan, teacher) => { globalThis.__USER = { id: 'u' + Math.random() }; globalThis.__NOTES = [];
  const r = await req('apply', { plan, teacher, level: 'B1', goal: 'speak', times: 'mon', name: 'Test Person', contact: '@test', country: 'Kazakhstan', pay: 'kaspi', lang: 'en' }); return (await r.json()).app; };
ok((await apply('one8', 'a2')).teacherName === 'Alina Afanasyeva', 'local 1-to-1 with Alina');
ok((await apply('one8', 't-aitach')).teacherName === 'Aitach Nabiyeva', 'local 1-to-1 with a teacher who has no account');
ok((await apply('one8n', 'a1')).teacherName === 'Abdoulie Manneh', 'native 1-to-1 with Abdoulie');
ok((await apply('one8', 'a1')).teacherName === '' && (await apply('one8n', 'a2')).teacherName === '', 'the native teacher cannot be booked on the local price, nor the other way round');
ok((await apply('one8', 'a3')).teacherName === '', 'an unlisted teacher cannot be chosen');
ok((await onlineTeacherList(null, async () => null)).length === 3, 'empty directory still lists the three');
console.log(`${pass} passed, ${failN} failed`); process.exit(failN ? 1 : 0);
