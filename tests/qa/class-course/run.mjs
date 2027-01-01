// Courses for named classes only (General English C1, Adult): who opens the booklet, the teacher key and the interactive lessons,
// what a class needs for it, and how the private files of a release arrive. Real school-api.mjs, made-up people, storage in memory.
//   node --import ./tests/qa/lesson-canvas/register.mjs tests/qa/class-course/run.mjs
//   FILES=<private release folder> also sends the real files of the release and reads them back
import { createHash } from 'node:crypto'; import { readFileSync, readdirSync } from 'node:fs'; import { join } from 'node:path';
process.env.IFADMIN_SYNC_KEY = 'fx'.repeat(20);
globalThis.Netlify = { context: { deploy: { context: 'production' } } };   // the published site: test versions have stores of their own
const { getStore } = await import('../lesson-canvas/stub-blobs.mjs'), { default: school } = await import('../../../netlify/functions/school-api.mjs'), { releaseFile } = await import('../../../netlify/lib/release-files.mjs'), { RELEASE } = await import('../../../netlify/lib/release-list.mjs');
globalThis.fetch = async () => new Response('{"ok":true,"result":{}}', { status: 200, headers: { 'content-type': 'application/json' } });
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
const later = new Date(Date.now() + 30 * 864e5).toISOString(), U = getStore('ielts'), S = getStore('school');
const ACC = {
  director: { role: 'admin', teacherId: 't-abdoulie' }, manager: { role: 'admin', teacherId: 't-man' }, adult: { role: 'teacher', teacherId: 't-adult' }, teen: { role: 'teacher', teacherId: 't-teen' }, smm: { role: 'teacher', smm: true, teacherId: 't-smm' }, nolink: { role: 'teacher' }, second: { role: 'teacher', teacherId: 't-adult' },
  s1: { role: 'student', track: 'if', studentId: 's1' }, s2: { role: 'student', track: 'if', studentId: 's2' }, left: { role: 'student', track: 'if', studentId: 's3' }, own: { role: 'student', track: 'private' },
  paid: { role: 'guest', track: 'outside', paidUntil: later }, tutor: { role: 'guest', track: 'tutor', paidUntil: later }, investor: { role: 'investor' }
};
for (const [k, p] of Object.entries(ACC)) await U.setJSON(`u/fx-${k}/profile`, { name: 'FX ' + k, approved: true, ...p });
await S.setJSON('version', 1e6); await S.setJSON('books', []);
await S.setJSON('teachers', ['t-abdoulie', 't-man', 't-adult', 't-teen', 't-smm'].map(id => ({ id, name: id, uid: 'fx-' + { 't-abdoulie': 'director', 't-man': 'manager' }[id] })).map(t => ({ ...t, uid: /undefined/.test(t.uid) ? 'fx-' + t.id.slice(2) : t.uid })));
await S.setJSON('students', [{ id: 's1', first: 'A', last: 'A', status: 'active', classes: ['C1 Adults'] }, { id: 's2', first: 'B', last: 'B', status: 'active', classes: ['C1 Teen'] }, { id: 's3', first: 'C', last: 'C', status: 'withdrawn', classes: ['C1 Adults'] }]);
const classes = [{ id: 'c-adult', label: 'C1 Adults', teacherId: 't-adult', meet: 'm1', schedule: '', deckBook: 'b-ef-c1', deckBooks: ['b-ef-c1'], lastDeck: 'ef-c1-1a', taught: { 'ef-c1-1a': '2026-12-01' }, pos: { 'ef-c1-1a': 4 } }, { id: 'c-b2t', label: 'C1 Teen', teacherId: 't-teen', meet: 'm2', schedule: '', deckBook: 'b-ef-c1', deckBooks: ['b-ef-c1'] }, { id: 'c-pv-own', label: 'FX (individual)', teacherId: 't-abdoulie', meet: 'm3', schedule: '', uids: ['fx-own'], private: true }];
await S.setJSON('classes', classes);
const call = (who, path, method = 'GET', body) => { globalThis.__USER = who ? { id: 'fx-' + who, email: `fx-${who}@example.invalid` } : null; return school(new Request('https://fx.invalid/api/school/' + path, { method, body: body && !Buffer.isBuffer(body) ? JSON.stringify(body) : body })); };
const st = async (...a) => (await call(...a)).status, cls = async id => (await S.get('classes', { type: 'json' })).find(c => c.id === id);
const setBook = (who, id, books) => st(who, 'classroom/book', 'POST', { class: id, books });

// the files: synthetic PDFs and one lesson
const pdf = Buffer.alloc(9000, 'x'); pdf.write('%PDF-1.7');
const own = async id => { const M = getStore('class-materials'); await M.set(`${id}~v00001~0`, pdf); await M.setJSON(id + '~meta', { v: 'v00001', n: 1, size: pdf.length }); };   // as the release puts them there
const sum = createHash('sha256').update(pdf).digest('hex'), files = {};
for (const id of ['ge-c1-booklet', 'ge-c1-booklet-key']) { const M = getStore('class-materials'); await M.set(`${id}~v00001~0`, pdf); await M.setJSON(id + '~meta', { v: 'v00001', n: 1, size: pdf.length }); }
for (const id of ['ifge-c1-booklet', 'ifge-c1-booklet-key']) { files[id] = { id, sha256: sum, size: pdf.length, parts: [sum] }; await getStore('materials').set(`${id}~${sum.slice(0, 32)}~0`, pdf); }
await getStore('materials').setJSON('current', { batch: 'fx', files, history: [] });   // the list that material-batch.mjs writes
const FX = new URL('../lesson-canvas/fixture/ge-c1-fx-media/', import.meta.url).pathname, L = getStore('canvas-lessons');
for (const id of ['ge-c1-1a', 'ge-b2-1a']) for (const f of ['lesson.json', 'key.json']) await L.set(id + '/' + f, readFileSync(join(FX, f), 'utf8'));
await L.setJSON('index', ['ge-c1-1a', 'ge-b2-1a']);

const PEOPLE = [null, ...Object.keys(ACC)], B = 'material/ge-c1-booklet?check=1', K = 'material/ge-c1-booklet-key?check=1', OLD = 'material/ifge-c1-booklet', OLDK = OLD + '-key';
const who = async path => { const o = []; for (const p of PEOPLE) if ((await st(p, path)) === 200) o.push(p); return o.join(); };
const list = async (p, c) => { const r = await call(p, 'classroom/canvas?list=1&class=' + c); return r.status === 200 ? (await r.json()).lessons.join() : r.status; };
const old = [await who(OLD), await who(OLDK)];

// 1. nothing is open before the director chooses, also when somebody else sets the book
ok(await who(B) === 'director' && await who(K) === 'director', 'at the start: the director only');
for (const [w, c] of [['adult', 'c-adult'], ['teen', 'c-b2t'], ['manager', 'c-b2t']]) ok(await setBook(w, c, ['b-ef-c1', 'b-ge-c1']) === 200, w + ' may choose the book for its slides');
ok(await who(B) === 'director' && await who(K) === 'director', 'a teacher’s or manager’s choice opens no booklet and no key: ' + await who(K));
for (const p of ['adult', 'teen', 'manager', 'director']) for (const c of ['c-adult', 'c-b2t']) ok([404, ''].includes(await list(p, c)), `${p} ${c}: no interactive lessons yet`);
ok((await call('manager', 'admin/classes', 'PUT', { item: { id: 'c-b2t', own: ['b-ge-c1'] } })).status === 200 && !(await cls('c-b2t')).own, 'a manager cannot open it through the class form');

// 2. the director opens it for the adult class
ok(await setBook('teen', 'c-b2t', ['b-ef-c1']) === 200 && await setBook('director', 'c-adult', ['b-ef-c1', 'b-ge-c1']) === 200, 'director sets the book');
let c = await cls('c-adult'); ok(c.deckBook === 'b-ef-c1' && c.lastDeck === 'ef-c1-1a' && c.taught['ef-c1-1a'] && c.pos['ef-c1-1a'] === 4 && c.own.join() === 'b-ge-c1', 'the class keeps its first book, lessons done and place');
ok(await who(B) === 'director,adult,s1', 'booklet: ' + await who(B)); ok(await who(K) === 'director,adult', 'key: ' + await who(K));
ok(await st(null, B) === 401 && await st(null, K) === 401, 'signed out: 401');
ok(await list('adult', 'c-adult') === 'ge-c1-1a' && await list('director', 'c-adult') === 'ge-c1-1a', 'lessons: the teacher and the director, C1 only'); ok(await list('manager', 'c-adult') === '', 'lessons: not for a manager'); ok([404, ''].includes(await list('teen', 'c-b2t')), 'lessons: not in C1 Teen');
const cv = 'classroom/canvas?class=c-adult';
ok(await st('manager', cv, 'POST', { op: 'open', lesson: 'ge-c1-1a' }) === 404 && await st('teen', cv, 'POST', { op: 'open', lesson: 'ge-c1-1a' }) === 404, 'nobody else starts a lesson'); ok(await st('adult', cv, 'POST', { op: 'open', lesson: 'ge-b2-1a' }) === 404, 'another level does not open');
let r = await (await call('adult', cv, 'POST', { op: 'open', lesson: 'ge-c1-1a' })).json(); ok(r.open && r.staff && r.key, 'the teacher starts the lesson');
r = await (await call('manager', cv)).json(); ok(!r.open && !r.key, 'a manager in the room gets no answers'); r = await (await call('s1', cv)).json(); ok(r.open && !r.staff && !r.key && !r.answers, 'the student gets the step without the key'); ok(await st('s2', cv) === 404 && await st(null, cv) === 401, 'a student of another class: nothing');
r = await call('s1', 'material/ge-c1-booklet?link=1'); const link = new URL((await r.json()).url).pathname.replace('/api/school/', ''); ok(await st(null, link) === 200 && await st(null, link.replace('ge-c1-booklet', 'ge-c1-booklet-key')) === 403, 'a booklet link cannot become a key link');
ok(await st('s1', 'media/ge-c1-booklet-key~v00001~0') !== 200, 'not readable as lesson media');

// a manager cannot become the teacher of an open class, and a second account on the teacher's record gets nothing
ok(await st('second', K) === 403 && await list('second', 'c-adult') === '', 'another account linked to the teacher’s record: no key, no lessons');
const form = item => st('manager', 'admin/classes', 'PUT', { item: { id: 'c-adult', ...item } });
ok(await form({ teacherId: 't-man', own: ['b-ge-c1'], ownFor: { t: 't-man', u: 'fx-manager' } }) === 200 && await st('manager', K) === 403 && await st('manager', B) === 403 && await list('manager', 'c-adult') === '', 'a manager who makes themselves the teacher gets no key and no lessons'); ok(await st('adult', K) === 403 && await st('s1', B) === 200, 'the class without its teacher: the students keep the booklet');
ok(await form({ teacherId: 't-adult' }) === 200 && await st('adult', K) === 200, 'the teacher is back: open again');
ok([...globalThis.__B['class-materials'].keys()].every(k => k.startsWith('ge-c1-')) && ![...globalThis.__B.materials.keys()].some(k => k.startsWith('ge-c1-')), 'the PDFs are in a store that older versions of the site do not read');

const klink = new URL((await (await call('adult', 'material/ge-c1-booklet-key?link=1')).json()).url).pathname.replace('/api/school/', '');
ok(await st(null, klink) === 200, 'the teacher’s signed key link works'); await call('manager', 'admin/classes', 'PUT', { item: { id: 'c-adult', teacherId: 't-man' } });
ok(await st(null, klink) === 403 && await who(K) === 'director', 'the class changes teacher: the signed key link stops too'); await call('director', 'admin/classes', 'PUT', { item: { id: 'c-adult', teacherId: 't-adult' } });

// 3. a private student of the director; removing the book closes it
ok(await setBook('director', 'c-pv-own', ['b-ge-c1']) === 200 && await st('own', B) === 200 && await st('own', K) === 403, 'an individual student: booklet, no key');
ok(await setBook('adult', 'c-adult', ['b-ef-c1']) === 200 && await st('s1', B) === 403 && await st('adult', K) === 403, 'book removed: closed'); ok(await setBook('adult', 'c-adult', ['b-ef-c1', 'b-ge-c1']) === 200 && await st('adult', K) === 200, 'put back by the teacher of a class the director opened');
process.env.IF_CANVAS = 'off'; ok(await st('adult', cv) === 404, 'IF_CANVAS=off'); delete process.env.IF_CANVAS;
ok(old[0] === await who(OLD) && old[1] === await who(OLDK) && old[0].includes('paid') && old[1].includes('tutor'), 'older courses open for the same people as before: ' + old.join(' | '));

// 3b. B2 (Adult), the second course: one course does not open the other
for (const id of ['ge-b2-booklet', 'ge-b2-booklet-key', 'ge-b2-tests-key']) await own(id);
const B2 = 'material/ge-b2-booklet?check=1', K2 = 'material/ge-b2-booklet-key?check=1', T2 = 'material/ge-b2-tests-key?check=1';
ok(await who(B2) === 'director' && await who(K2) === 'director', 'B2: closed for the C1 class and for everybody else'); ok(await setBook('teen', 'c-b2t', ['b-ef-c1', 'b-ge-b2']) === 200 && await who(B2) === 'director', 'B2: a teacher’s choice opens nothing');
ok(await setBook('director', 'c-b2t', ['b-ef-c1', 'b-ge-b2']) === 200 && await who(B2) === 'director,teen,s2' && await who(K2) === 'director,teen' && await who(T2) === 'director,teen', 'B2: the class that the director opened: ' + await who(B2)); ok(await list('teen', 'c-b2t') === 'ge-b2-1a' && await list('adult', 'c-adult') === 'ge-c1-1a', 'each class sees its own course only');
ok(await st('teen', K) === 403 && await st('s2', B) === 403 && await st('adult', K2) === 403 && await st('adult', T2) === 403 && await st('s2', T2) === 403 && await st('s1', B2) === 403, 'no key or booklet of the other course');

// 3c. A2 (Adult), the third course: the same rules
for (const id of ['ge-a2-booklet', 'ge-a2-booklet-key', 'ge-a2-tests-key']) await own(id);
await own('ge-c1-tests-key'); ok(await who('material/ge-c1-tests-key?check=1') === await who(K) && !/s1|manager/.test(await who(K)), 'C1 tests: the same people as the C1 key, no student and no manager');
const A2 = 'material/ge-a2-booklet?check=1', AK = 'material/ge-a2-booklet-key?check=1', AT = 'material/ge-a2-tests-key?check=1';
ok(await who(A2) === 'director' && await who(AK) === 'director' && await who(AT) === 'director', 'A2: closed for the C1 and the B2 class'); ok(await setBook('teen', 'c-b2t', ['b-ef-c1', 'b-ge-b2', 'b-ge-a2']) === 200 && await who(A2) === 'director', 'A2: a teacher’s choice opens nothing');
ok(await setBook('director', 'c-b2t', ['b-ef-c1', 'b-ge-a2']) === 200 && await who(A2) === 'director,teen,s2' && await who(AK) === 'director,teen' && await who(AT) === 'director,teen', 'A2: the class that the director opened: ' + await who(A2)); ok(await st('s2', B2) === 403 && await st('teen', K2) === 403, 'B2 closes when its book is removed');

// 3d. B1 (Adult), the fourth course: the same rules
for (const id of ['ge-b1-booklet', 'ge-b1-booklet-key', 'ge-b1-tests-key']) await own(id);
const B1 = 'material/ge-b1-booklet?check=1', BK = 'material/ge-b1-booklet-key?check=1', BT = 'material/ge-b1-tests-key?check=1';
ok(await who(B1) === 'director' && await who(BK) === 'director' && await who(BT) === 'director', 'B1: closed for the classes of the other courses'); ok(await setBook('teen', 'c-b2t', ['b-ef-c1', 'b-ge-a2', 'b-ge-b1']) === 200 && await who(B1) === 'director', 'B1: a teacher’s choice opens nothing');
ok(await setBook('director', 'c-b2t', ['b-ef-c1', 'b-ge-b1']) === 200 && await who(B1) === 'director,teen,s2' && await who(BK) === 'director,teen' && await who(BT) === 'director,teen', 'B1: the class that the director opened: ' + await who(B1)); ok(await st('s2', A2) === 403 && await st('teen', AK) === 403, 'A2 closes when its book is removed');

// 3e. A1 (Adult), the fifth course: the same rules
for (const id of ['ge-a1-booklet', 'ge-a1-booklet-key', 'ge-a1-tests-key']) await own(id);
const E1 = 'material/ge-a1-booklet?check=1', EK = 'material/ge-a1-booklet-key?check=1', ET = 'material/ge-a1-tests-key?check=1';
ok(await who(E1) === 'director' && await who(EK) === 'director' && await who(ET) === 'director', 'A1: closed for the classes of the other courses'); ok(await setBook('teen', 'c-b2t', ['b-ef-c1', 'b-ge-b1', 'b-ge-a1']) === 200 && await who(E1) === 'director', 'A1: a teacher’s choice opens nothing');
ok(await setBook('director', 'c-b2t', ['b-ef-c1', 'b-ge-a1']) === 200 && await who(E1) === 'director,teen,s2' && await who(EK) === 'director,teen' && await who(ET) === 'director,teen', 'A1: the class that the director opened: ' + await who(E1)); ok(await st('s2', B1) === 403 && await st('teen', BK) === 403, 'B1 closes when its book is removed');

// 3f. A0 (Adult), the sixth course: the same rules
for (const id of ['ge-a0-booklet', 'ge-a0-booklet-key', 'ge-a0-tests-key']) await own(id);
const F1 = 'material/ge-a0-booklet?check=1', FK = 'material/ge-a0-booklet-key?check=1', FT = 'material/ge-a0-tests-key?check=1';
ok(await who(F1) === 'director' && await who(FK) === 'director' && await who(FT) === 'director', 'A0: closed for the classes of the other courses'); ok(await setBook('teen', 'c-b2t', ['b-ef-c1', 'b-ge-a1', 'b-ge-a0']) === 200 && await who(F1) === 'director', 'A0: a teacher’s choice opens nothing');
ok(await setBook('director', 'c-b2t', ['b-ef-c1', 'b-ge-a0']) === 200 && await who(F1) === 'director,teen,s2' && await who(FK) === 'director,teen' && await who(FT) === 'director,teen', 'A0: the class that the director opened: ' + await who(F1)); ok(await st('s2', E1) === 403 && await st('teen', EK) === 403, 'A1 closes when its book is removed');
// 3g. B1+ (Adult), the seventh course: the same rules
for (const id of ['ge-b1p-booklet', 'ge-b1p-booklet-key', 'ge-b1p-tests-key']) await own(id);
const G1 = 'material/ge-b1p-booklet?check=1', GK = 'material/ge-b1p-booklet-key?check=1', GT = 'material/ge-b1p-tests-key?check=1';
ok(await who(G1) === 'director' && await who(GK) === 'director' && await who(GT) === 'director', 'B1+: closed for the classes of the other courses'); ok(await setBook('teen', 'c-b2t', ['b-ef-c1', 'b-ge-a0', 'b-ge-b1p']) === 200 && await who(G1) === 'director', 'B1+: a teacher’s choice opens nothing');
ok(await setBook('director', 'c-b2t', ['b-ef-c1', 'b-ge-b1p']) === 200 && await who(G1) === 'director,teen,s2' && await who(GK) === 'director,teen' && await who(GT) === 'director,teen', 'B1+: the class that the director opened: ' + await who(G1)); ok(await st('s2', F1) === 403 && await st('teen', FK) === 403, 'A0 closes when its book is removed');
// 3h. C2 (Adult), the eighth course: the same rules
for (const id of ['ge-c2-booklet', 'ge-c2-booklet-key', 'ge-c2-tests-key']) await own(id);
const H1 = 'material/ge-c2-booklet?check=1', HK = 'material/ge-c2-booklet-key?check=1', HT = 'material/ge-c2-tests-key?check=1';
ok(await who(H1) === 'director' && await who(HK) === 'director' && await who(HT) === 'director', 'C2: closed for the classes of the other courses'); ok(await setBook('teen', 'c-b2t', ['b-ef-c1', 'b-ge-b1p', 'b-ge-c2']) === 200 && await who(H1) === 'director', 'C2: a teacher’s choice opens nothing');
ok(await setBook('director', 'c-b2t', ['b-ef-c1', 'b-ge-c2']) === 200 && await who(H1) === 'director,teen,s2' && await who(HK) === 'director,teen' && await who(HT) === 'director,teen', 'C2: the class that the director opened: ' + await who(H1)); ok(await st('s2', G1) === 403 && await st('teen', GK) === 403, 'B1+ closes when its book is removed');
// 3i. Teen B2, Book 1, the ninth course: the same rules
for (const id of ['it13-b2-booklet', 'it13-b2-booklet-key', 'it13-b2-tests-key']) await own(id);
const I1 = 'material/it13-b2-booklet?check=1', IK = 'material/it13-b2-booklet-key?check=1', IT = 'material/it13-b2-tests-key?check=1';
ok(await who(I1) === 'director' && await who(IK) === 'director' && await who(IT) === 'director', 'Teen B2, Book 1: closed for the classes of the other courses'); ok(await setBook('teen', 'c-b2t', ['b-ef-c1', 'b-ge-c2', 'b-ifteens13-b2']) === 200 && await who(I1) === 'director', 'Teen B2, Book 1: a teacher’s choice opens nothing');
ok(await setBook('director', 'c-b2t', ['b-ef-c1', 'b-ifteens13-b2']) === 200 && await who(I1) === 'director,teen,s2' && await who(IK) === 'director,teen' && await who(IT) === 'director,teen', 'Teen B2, Book 1: the class that the director opened: ' + await who(I1)); ok(await st('s2', H1) === 403 && await st('teen', HK) === 403, 'C2 closes when its book is removed');

// 4. files of a release
const h = b => createHash('sha256').update(b).digest('hex'), a = Buffer.from('{"a":1}'), R = { lessons: ['ge-c1-9z'], pdfs: { 'zz-booklet': { v: 'abcdef', n: 1, size: a.length } }, files: { [h(a)]: 'canvas-lessons/ge-c1-9z/lesson.json' } }, put = (n, b) => releaseFile(n, new Request('https://fx.invalid/', { method: 'PUT', body: b }), R);
ok((await put('finish')).status === 409, 'not finished while a file is missing'); ok((await put(h(a), Buffer.from('other'))).status === 400 && (await put(h(pdf), pdf)).status === 404 && (await put('__proto__', a)).status === 404, 'only the listed bytes');
ok((await put(h(a), a)).status === 200 && (await (await put(h(a), Buffer.from('other'))).json()).had, 'taken once, never replaced'); ok((await put('finish')).status === 200 && (await L.get('index', { type: 'json' })).join() === 'ge-c1-1a,ge-b2-1a,ge-c1-9z', 'added to the list of lessons');
await getStore('class-materials').setJSON('zz-booklet~meta', { v: 'newer1' }); await put('finish'); ok((await getStore('class-materials').get('zz-booklet~meta', { type: 'json' })).v === 'newer1', 'a newer upload stays');
// a correction: only the file it names, only over the version it names, and "finish" waits for it
const b2 = Buffer.from('{"a":2}'), c3 = Buffer.from('{"a":3}'), P1 = 'canvas-lessons/ge-c1-9z/lesson.json', fix = (n, b, r) => releaseFile(n, new Request('https://fx.invalid/', { method: 'PUT', body: b }), { ...R, files: { [h(b2)]: P1 }, replaces: r }), text = async () => String(await getStore('canvas-lessons').get('ge-c1-9z/lesson.json', { type: 'arrayBuffer' }));
ok((await fix(h(b2), b2, {})).status === 200 && await text() === '{"a":1}', 'without "replaces" a file that exists stays');
ok((await fix(h(b2), b2, { [h(b2)]: h(c3) })).status === 409 && await text() === '{"a":1}', 'a correction for another version changes nothing');
ok((await fix('finish', undefined, { [h(b2)]: h(a) })).status === 409, 'a correction that has not arrived: not finished');
ok((await fix(h(b2), c3, { [h(b2)]: h(a) })).status === 400 && await text() === '{"a":1}', 'a correction with other content is refused');
ok((await fix(h(b2), b2, { [h(b2)]: h(a) })).status === 200 && await text() === '{"a":2}', 'the listed correction replaces the version it names');
ok((await (await fix(h(b2), b2, { [h(b2)]: h(a) })).json()).had === true && (await fix('finish', undefined, { [h(b2)]: h(a) })).status === 200, 'sent twice is fine, and finished');
{ const two = Buffer.from('{"photo":1}'), A = 'canvas-lessons/ge-c1-9y/media/p.webp', B = 'canvas-lessons/ge-c1-9z/media/p.webp', R2 = { lessons: [], pdfs: {}, files: { [h(two)]: [A, B] } }, send = (n, b) => releaseFile(n, new Request('https://fx.invalid/', { method: 'PUT', body: b }), R2), at = async p => !!(await getStore('canvas-lessons').getMetadata(p.slice(15)));
  ok((await send('finish')).status === 409 && (await send(h(two), two)).status === 200 && await at(A) && await at(B) && (await send('finish')).status === 200, 'one photo in two lessons arrives in both'); }
{ const M = getStore('class-materials'), ed = (pdfs) => releaseFile('finish', new Request('https://fx.invalid/', { method: 'PUT' }), { lessons: [], pdfs, files: {} }), v = async () => (await M.get('zy-booklet~meta', { type: 'json' })).v, one = { v: 'ed1', n: 1, size: 1 }, two = { v: 'ed2', n: 1, size: 1, was: 'ed1' };
  await ed({ 'zy-booklet': one }); ok(await v() === 'ed1', 'a first edition'); await ed({ 'zy-booklet': { ...two, was: undefined } }); ok(await v() === 'ed1', 'a new edition that doesn’t name the live one changes nothing');
  await ed({ 'zy-booklet': two }); ok(await v() === 'ed2' && !('was' in await M.get('zy-booklet~meta', { type: 'json' })), 'a new edition replaces the version it names'); ok(!(await (await ed({ 'zy-booklet': two })).json()).kept && await v() === 'ed2', 'sent twice is fine');
  await M.setJSON('zy-booklet~meta', { v: 'hand' }); ok((await (await ed({ 'zy-booklet': two })).json()).kept.join() === 'zy-booklet' && await v() === 'hand', 'an upload by the director stays, and the answer says so'); await ed({ 'zy-booklet': { ...one, was: 'hand' } }); ok(await v() === 'ed1', 'back to the earlier edition'); }
ok(await st(null, 'release/' + 'a'.repeat(64)) === 405 && await st(null, 'release/' + 'a'.repeat(64), 'PUT', a) === 404, 'nothing can be read or added from outside');
const RC = RELEASE.course.split(','), SIZE = c => c === 'it13-b2' ? 84 : 36, PDFS = c => [c + '-booklet', c + '-booklet-key', c + '-tests-key'], of = (c, list) => list.filter(x => x.startsWith(c + '-'));
const places = Object.entries(RELEASE.files).flatMap(([h, p]) => [].concat(p).map(x => [x, h])), at = Object.fromEntries(places);
ok(RC.every(c => ['ge-c1', 'ge-b2', 'ge-a2', 'ge-b1', 'ge-a1', 'ge-a0', 'ge-b1p', 'ge-c2', 'it13-b2'].includes(c)) && places.every(([p]) => RC.some(c => p.startsWith(`canvas-lessons/${c}-`) || p.startsWith(`class-materials/${c}-`))), 'the release holds these courses only: ' + RC);
ok(new Set(RELEASE.lessons).size === RELEASE.lessons.length && RELEASE.lessons.every(l => RC.some(c => l.startsWith(c + '-')) && at[`canvas-lessons/${l}/lesson.json`] && at[`canvas-lessons/${l}/key.json`]) && places.every(([p]) => !p.startsWith('canvas-lessons/') || RELEASE.lessons.includes(p.split('/')[1])), 'every lesson in the list comes with its key, and no file belongs to a lesson outside the list');
// a course comes whole with its booklet and keys, or the list holds corrections only: then every lesson and PDF names the live version it replaces
for (const c of RC) { const L = of(c, RELEASE.lessons), D = of(c, Object.keys(RELEASE.pdfs)); if (L.length === SIZE(c)) ok(D.sort().join() === PDFS(c).sort().join(), c + ': the whole course with its booklet and keys');
  else ok(L.length + D.length > 0 && L.length < SIZE(c) && L.every(l => RELEASE.replaces[at[`canvas-lessons/${l}/lesson.json`]] || RELEASE.replaces[at[`canvas-lessons/${l}/key.json`]]) && D.every(d => PDFS(c).includes(d) && RELEASE.pdfs[d].was), `${c}: corrections of live files only (${L.length} lessons, ${D.length} PDFs)`); }
if (process.env.FILES) {   // the real files, the way scripts/release-files.mjs sends them
  for (const n of ['canvas-lessons', 'class-materials']) globalThis.__B[n].clear(); const { spawn } = await import('node:child_process'), http = await import('node:http');
  const srv = http.createServer(async (q, a) => { const b = []; for await (const x of q) b.push(x); const r = await school(new Request('http://x' + q.url, { method: q.method, body: q.method === 'PUT' ? Buffer.concat(b) : undefined, headers: { 'content-length': q.headers['content-length'] || '0' } })); a.writeHead(r.status); a.end(Buffer.from(await r.arrayBuffer())); }); globalThis.__USER = null; await new Promise(k => srv.listen(0, k));
  const code = await new Promise(k => spawn(process.execPath, ['scripts/release-files.mjs', 'send', process.env.FILES, 'http://127.0.0.1:' + srv.address().port], { stdio: 'inherit' }).on('exit', k)); srv.close(); ok(code === 0, 'all files sent');
  const { CLASS_COURSES } = await import('../../../netlify/lib/class-course.mjs');   // a class has eight books at most, so one course after the other
  for (const co of RC) { const mine = x => x.startsWith(co + '-'); ok(await setBook('director', 'c-adult', ['b-ef-c1', CLASS_COURSES[co]]) === 200, co + ': opened for the class');
  for (const id of Object.keys(RELEASE.pdfs).filter(mine)) ok(Buffer.from(await (await call('adult', 'material/' + id)).arrayBuffer()).equals(readFileSync(join(process.env.FILES, 'pdf', id + '.pdf'))), id + ' comes back byte for byte');
  ok((await list('adult', 'c-adult')).split(',').length === RELEASE.lessons.filter(mine).length, co + ': all lessons are listed'); for (const id of readdirSync(join(process.env.FILES, 'lessons')).filter(mine)) { const v = await (await call('adult', cv, 'POST', { op: 'open', lesson: id, fresh: true })).json(); ok(v.open && v.steps.length > 5 && v.lesson.id === id, id + ' opens'); } }
}
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
