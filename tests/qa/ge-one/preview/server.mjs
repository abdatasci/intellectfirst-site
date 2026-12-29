// The website's real server file (netlify/functions/school-api.mjs), run inside the browser page with made-up people and classes.
// scripts/preview-one-course.mjs builds it, for test versions of the site only. Nothing is sent anywhere: the storage is this browser tab.
import handler from '../../../../netlify/functions/school-api.mjs';
const Q = new URLSearchParams(location.search), KEY = 'one-course-demo';
export const ACC = {
  director: { name: 'Test Director', role: 'admin', teacherId: 't-abdoulie' },
  teacher: { name: 'Test Teacher', role: 'teacher', teacherId: 't-demo' },
  'student-course': { name: 'Test Student 1', role: 'student', track: 'if', studentId: 's-1' },
  'student-video': { name: 'Test Student 2', role: 'student', track: 'if', studentId: 's-2' },
  'student-none': { name: 'Test Student 3', role: 'student', track: 'if', studentId: 's-3' },
  'student-ef': { name: 'Test Student 4', role: 'student', track: 'if', studentId: 's-4' },
  'student-teen': { name: 'Test Student 5', role: 'student', track: 'if', studentId: 's-5' }
};
const D = '2026-12-01', C = [
  { id: 'c-course', label: 'Test B1, new course', deckBook: 'b-ge-b1', deckBooks: ['b-ge-b1'], lastDeck: 'ge-b1-1b', taught: { 'ge-b1-1a': D, 'ge-b1-1b': D } },
  { id: 'c-video', label: 'Test B1, earlier video book', deckBook: 'b-ifge-b1', deckBooks: ['b-ifge-b1'], lastDeck: 'ifge-b1-1-2', pos: { 'ifge-b1-1-2': 7 }, taught: { 'ifge-b1-1-1': D, 'ifge-b1-1-2': D, 'ifge-b1-2-2': 'earlier' } },
  { id: 'c-plus', label: 'Test B1+, earlier video book', deckBook: 'b-ifge-b1p', deckBooks: ['b-ifge-b1p'], lastDeck: 'ifge-b1p-1-1', taught: { 'ifge-b1p-1-1': D } },
  { id: 'c-none', label: 'Test group, no course chosen' },
  { id: 'c-ef', label: 'Test English File B1', deckBook: 'b-ef-b1', deckBooks: ['b-ef-b1'], lastDeck: 'ef-b1-1a', taught: { 'ef-b1-1a': D } },
  { id: 'c-teen', label: 'Test Teens', deckBook: 'b-teensbook-a2b1', deckBooks: ['b-teensbook-a2b1'], taught: {} }
].map(c => ({ teacherId: 't-demo', meet: 'm-' + c.id, schedule: '', ...c }));
const S = { 's-1': 'c-course', 's-2': 'c-video', 's-3': 'c-none', 's-4': 'c-ef', 's-5': 'c-teen' };
const B = globalThis.__B, put = (n, k, v) => (B[n] = B[n] || new Map()).set(k, JSON.stringify(v));
let kept = null; try { kept = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
if (kept && Q.get('new') !== '1') for (const n in kept) B[n] = new Map(kept[n]);
else {
  for (const [k, p] of Object.entries(ACC)) put('ielts', `u/demo-${k}/profile`, { approved: true, ...p });
  put('school', 'teachers', [{ id: 't-abdoulie', name: 'Test Director' }, { id: 't-demo', name: 'Test Teacher', uid: 'demo-teacher' }]); put('school', 'classes', C);
  put('school', 'students', Object.entries(S).map(([id, c], i) => ({ id, first: 'Student ' + (i + 1), last: 'Test', status: 'active', classes: [C.find(x => x.id === c).label] })));
}
const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(B).map(([n, m]) => [n, [...m]])))); } catch {} };
keep();
export async function answer(as, req) { globalThis.__USER = { id: 'demo-' + as, email: `${as}@example.invalid` }; const r = await handler(req); if (req.method !== 'GET') keep(); return r; }
