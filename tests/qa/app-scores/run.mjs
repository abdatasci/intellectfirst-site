// Scores in the IF App: saved, read back on another device, kept when the change is taken back. Made-up learners, storage in memory,
// the real school-api.mjs and the app's own merge function. Nothing leaves this machine.
//   node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/app-scores/run.mjs
import { readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs'; import { join } from 'node:path'; import vm from 'node:vm';
process.env.IFADMIN_SYNC_KEY = 'fx'.repeat(20);
const ROOT = new URL('../../../', import.meta.url).pathname, B = globalThis.__B = {}, put = (n, k, v) => (B[n] = B[n] || new Map()).set(k, JSON.stringify(v)), get = (n, k) => JSON.parse(B[n].get(k));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } }, eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// every lesson of every course in the app, by the name its score is saved under (course/unit/lesson)
const ids = {}, ctx = vm.createContext({}); ctx.window = ctx; ctx.IFX = new Proxy({}, { get: (o, k) => k === 'course' ? c => { ids[c.id] = c; } : (..._) => {} });
for (const f of readdirSync(join(ROOT, 'app/courses')).filter(f => f.endsWith('.js'))) try { vm.runInContext(readFileSync(join(ROOT, 'app/courses', f), 'utf8'), ctx); } catch (e) { /* not a course file */ }
const keysOf = c => (c.units || []).flatMap(u => (u.lessons || []).filter(l => l.id).map(l => `${c.id}/${u.id}/${l.id}`)), courses = Object.fromEntries(Object.entries(ids).map(([k, c]) => [k, keysOf(c)]).filter(x => x[1].length)), all = Object.values(courses).flat(), dotted = all.filter(k => k.includes('.'));

// the server with the change, and the server as it was before (for the way back)
const FN = join(ROOT, 'netlify/functions/'), src = readFileSync(FN + 'school-api.mjs', 'utf8'), OLD = readFileSync(new URL('./live-save.txt', import.meta.url), 'utf8'), PART = /    const \{ saveProgress \}[^]*?fail\(503, 'busy'\); \}.*\n/;   // OLD: the save as it is on the live site
ok(PART.test(src), 'the save is where this test expects it');
writeFileSync(FN + '_before.tmp.mjs', src.replace(PART, () => OLD));
let after, before; try { after = (await import(FN + 'school-api.mjs')).default; before = (await import(FN + '_before.tmp.mjs')).default; } finally { rmSync(FN + '_before.tmp.mjs', { force: true }); }
const person = (id, x = {}) => put('ielts', `u/fx-${id}/profile`, { name: 'FX ' + id, approved: true, role: 'student', track: 'if', ...x });
for (const n of ['a', 'b', 'c', 'd', 'e']) person(n); put('school', 'classes', []); put('school', 'students', []); put('school', 'teachers', []);
const call = (api, who, method, body, raw) => { globalThis.__USER = who && { id: 'fx-' + who, email: `fx-${who}@example.invalid` }; return api(new Request('https://fx.invalid/api/school/app/progress', { method, body: raw || (body && JSON.stringify(body)) })); };
const save = (api, who, done, x = {}) => call(api, who, 'PUT', { done, ...x }), read = async (api, who) => (await (await call(api, who, 'GET')).json()).progress;
// the app's own merge, as it is in app/ifx.js: what a second device shows after sign-in
const js = readFileSync(join(ROOT, 'app/ifx.js'), 'utf8'), i = js.indexOf('  function mergeProgress(srv) {'), merge = js.slice(i, js.indexOf('\n  }', i) + 4);
const device = (S, srv) => { const c = vm.createContext({ S: { done: {}, xp: 0, streak: 0, last: '', ...S }, KEY: 'k', localStorage: { setItem() {} }, srv }); vm.runInContext(merge + ';mergeProgress(srv)', c); return JSON.parse(JSON.stringify(c.S)); };

// 1. the fault, and the change: every lesson of every course is saved and read back
const every = Object.fromEntries(all.map((k, n) => [k, { score: n % 101, at: 1000 + n }]));
await save(before, 'a', every); let g = (await read(before, 'a')).done; const lost = all.filter(k => !g[k]);
ok(lost.length === dotted.length && lost.every(k => k.includes('.')), `before: only names with a dot are lost (${lost.length} of ${all.length})`);
await save(after, 'a', every); g = (await read(after, 'a')).done; ok(eq(Object.entries(g).sort(), Object.entries(every).sort()), `after: all ${all.length} come back with their score and time`);
for (const [c, k] of Object.entries(courses)) ok(k.every(x => g[x] && g[x].score === every[x].score), 'course: ' + c);
const lostIn = Object.fromEntries(Object.entries(courses).map(([c, k]) => [c, k.filter(x => x.includes('.')).length]).filter(x => x[1]));

// 2. scores kept only on the device until now reach the account at the next save; the account's older scores stay
const V = 'ifge-b1/u1/1.1v', W = 'ifge-b1/u1/1.1r', G = Object.values(courses).flat().find(k => k.startsWith('ge-b1/'));
await save(before, 'b', { [G]: { score: 90, at: 10 }, [V]: { score: 70, at: 20 } }); ok(eq((await read(before, 'b')).done, { [G]: { score: 90, at: 10 } }), 'before: the video score stays on the device only');
await save(after, 'b', { [G]: { score: 90, at: 10 }, [V]: { score: 70, at: 20 } }); ok(eq((await read(after, 'b')).done, { [G]: { score: 90, at: 10 }, [V]: { score: 70, at: 20 } }), 'after: the next save brings it to the account');
ok(eq(device({}, await read(after, 'b')).done, { [G]: { score: 90, at: 10 }, [V]: { score: 70, at: 20 } }), 'a new device shows both');

// 3. two devices: the later result counts, as in every other course; nothing is lost and nothing is counted twice
await save(after, 'c', { [V]: { score: 80, at: 200 } }); await save(after, 'c', { [V]: { score: 40, at: 100 }, [W]: { score: 55, at: 150 } }); g = (await read(after, 'c')).done;
ok(g[V].score === 80 && g[W].score === 55 && Object.keys(g).length === 2, 'an older result from another device does not replace a newer one');
await save(after, 'c', { [V]: { score: 80, at: 200 } }); await save(after, 'c', { [V]: { score: 80, at: 200 } }); ok(Object.keys((await read(after, 'c')).done).length === 2, 'saving again adds nothing');
ok(eq(device({ done: { [V]: { score: 95, at: 300 } } }, await read(after, 'c')).done[V], { score: 95, at: 300 }) && device({ done: { [V]: { score: 5, at: 1 } } }, await read(after, 'c')).done[V].score === 80, 'the device keeps the later result too');
await save(after, 'c', {}); ok(Object.keys((await read(after, 'c')).done).length === 2, 'an empty device wipes nothing');
await save(after, 'c', { [G]: { score: 61, at: 400 } }); g = (await read(after, 'c')).done; ok(g[G].score === 61 && g[V].score === 80 && g[W].score === 55, 'a score in General English leaves the video course alone, and the other way round');

// 4. the way back: the older server keeps what was saved, and the newer one goes on from there
const kept = (await read(after, 'c')).done; await save(before, 'c', { [G]: { score: 77, at: 500 } }); g = (await read(before, 'c')).done; ok(g[V].score === 80 && g[W].score === 55 && g[G].score === 77 && Object.keys(g).length === Object.keys(kept).length, 'taking the change back loses no saved score');
await save(after, 'c', { [V]: { score: 88, at: 600 } }); ok((await read(after, 'c')).done[V].score === 88, 'and putting it in again goes on normally');

// 5. what must not be saved
const bad = { '../x/y': 1, 'a/b': 1, 'a/b/c/d': 1, 'a.b/u1/v': 1, 'a/u.1/v': 1, 'a/u1/<b>': 1, 'a/u1/v v': 1, '__proto__': 1, ['a/u1/' + 'v'.repeat(90)]: 1, 'a/u1/': 1 };
await save(after, 'd', Object.fromEntries(Object.keys(bad).map(k => [k, { score: 100, at: 5 }]))); ok(eq((await read(after, 'd')).done, {}), 'wrong names are left out: ' + Object.keys((await read(after, 'd')).done));
await save(after, 'd', { [V]: { score: 900, at: 5 }, [W]: { score: -4, at: 5 } }); g = (await read(after, 'd')).done; ok(g[V].score === 100 && g[W].score === 0, 'a score stays between 0 and 100');
ok((await call(after, 'd', 'PUT', null, '{no')).status === 400 && (await call(after, 'd', 'PUT', null, ' '.repeat(300001))).status === 413 && (await read(after, 'd')).done[V].score === 100, 'a broken or huge message changes nothing');
ok([401, 403].includes((await call(after, null, 'GET')).status) && !(await read(after, 'e')), 'nobody reads without an account, and one learner’s scores never show for another');

// 6. the study report for teachers and parents counts each lesson once, by course
const { summary, overview } = await import('../../../netlify/lib/studyact.mjs'), s = await summary('fx-c'), o = await overview(['fx-c']), by = Object.fromEntries(s.courses.map(c => [c.id, c.lessons]));
ok(by['ifge-b1'] === 2 && by['ge-b1'] === 1 && o['fx-c'].lessons === 3, 'report: ' + JSON.stringify(by));

console.log(`${Object.keys(courses).length} courses, ${all.length} lessons, ${dotted.length} with a dot in ${Object.keys(lostIn).length} courses: ${JSON.stringify(lostIn)}`);
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
