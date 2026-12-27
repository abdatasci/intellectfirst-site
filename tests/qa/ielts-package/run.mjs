// See README.md. Every person, id and amount is made up (prefix "fx").
import { execSync } from 'node:child_process'; import { writeFileSync, rmSync } from 'node:fs';
const Real = Date, NOW = Real.parse('2026-12-27T12:00:00+05:00');
globalThis.Date = class extends Real { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } };
process.env.IFADMIN_SYNC_KEY = 'fx'.repeat(20);
const B = globalThis.__B = globalThis.__B || {}, store = n => (B[n] = B[n] || new Map()), put = (n, k, v) => store(n).set(k, JSON.stringify(v)), read = (n, k) => JSON.parse(store(n).get(k) || 'null');
let pass = 0, fail = 0; const eq = (got, want, m) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log('FAIL', m, '\n  got ', JSON.stringify(got), '\n  want', JSON.stringify(want)); } };

const { paymentsAhead } = await import('../../../netlify/lib/paysoon.mjs'), { payAlerts } = await import('../../../netlify/lib/ifadmin-ai.mjs');
const { pkgSize } = await import('../../../netlify/lib/pkgsize.mjs'), { applyPending } = await import('../../../netlify/lib/pending.mjs'), { ensureMonthRows } = await import('../../../netlify/lib/monthrows.mjs');
const ifadmin = (await import('../../../netlify/functions/ifadmin-api.mjs')).default, school = (await import('../../../netlify/functions/school-api.mjs')).default;
const sync = async (path, method = 'GET', body) => (await ifadmin(new Request('https://fx.invalid/api/ifadmin/' + path, { method, headers: { 'x-if-sync-key': process.env.IFADMIN_SYNC_KEY, 'content-type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) }), {})).json();

const NOV = ['2026-11-27', '2026-11-29'], DEC = ['04', '06', '07', '11', '13', '18', '21', '25'].map(d => '2026-12-' + d), marks = ds => Object.fromEntries(ds.map(d => [d, 'P']));
const R = o => ({ due: 75000, disc: 0, paid: 0, m: '', d: '', note: '', s: 'Pending', ...o });
function world({ ielts = {}, janRow = null, late = null } = {}) {
  for (const k of Object.keys(B)) B[k].clear();
  const all = [...NOV, ...DEC];
  put('ifadmin', 'c/groups', { ielts: { n: 'FX IELTS', sch: 'Fri 17:00–18:30, Sun 11:00–12:30', dates: all, ps: NOV[0], ...ielts },
    fxa: { n: 'FX Teens', sch: 'Mon 15:15–16:45, Wed 15:15–16:45', dates: ['2026-12-07', '2026-12-09', '2026-12-14', '2026-12-16', '2026-12-21', '2026-12-23'], ps: '2026-12-07' },
    st: { n: 'FX Starters', sch: 'Tue 16:00–17:00, Thu 16:00–17:00', dates: ['01', '03', '08', '10', '15', '17', '22'].map(d => '2026-12-' + d), ps: '2026-12-01' },
    fxc: { n: 'FX Own size', sch: 'Tue 18:00–19:30, Thu 18:00–19:30', pkg: 6, dates: ['2026-12-15', '2026-12-17', '2026-12-22'], ps: '2026-12-15' } });
  put('ifadmin', 'c/students', { s1: { n: 'FX One', st: 'active', g: 'ielts' }, s2: { n: 'FX Two', st: 'active', g: 'ielts', ...(late ? { xps: { ielts: late } } : {}) }, a1: { n: 'FX Teen', st: 'active', g: 'fxa' }, a2: { n: 'FX Late', st: 'active', g: 'fxa', xps: { fxa: '2026-12-14' } }, b1: { n: 'FX Small', st: 'active', g: 'st' }, c1: { n: 'FX Six', st: 'active', g: 'fxc' } });
  put('ifadmin', 'c/attendance', { ielts: { s1: marks(all), s2: marks(all) }, fxa: { a1: marks(['2026-12-07', '2026-12-09']), a2: marks(['2026-12-14', '2026-12-16', '2026-12-21', '2026-12-23']) } });
  put('ifadmin', 'c/payments', { '2026-12': { rows: { s1: R({ paid: 75000, s: 'Paid', d: '2026-12-04' }), s2: R({ due: 70000, disc: 35000 }), a1: R({ due: 65000 }), a2: R({ due: 65000 }), b1: R({ due: 30000 }), c1: R({ due: 60000 }) } }, ...(janRow ? { '2027-01': { rows: { s2: janRow } } } : {}) });
  const G = read('ifadmin', 'c/groups'); put('school', 'classes', Object.entries(G).map(([id, g]) => ({ id: 'c-' + id, label: g.n, schedule: g.sch, teacherId: 't-abdoulie' })).concat({ id: 'c-fxm', label: 'FX Morning', schedule: 'Tue 11:00–12:30, Thu 11:00–12:30', teacherId: 't-abdoulie' }));
  put('school', 'students', []); put('school', 'teachers', [{ id: 't-abdoulie', name: 'FX Director' }]); put('school', 'lessonchanges', {});
}
const brk = () => sync('breakcancel', 'POST', { from: '2026-12-27', to: '2027-01-04' });
const due = async (id, days = 40, f = paymentsAhead) => { for (const it of await f(days)) for (const x of it.names) if (x.id === id) return [it.date, x.amt, x.bridge || 0]; return null; };
const D = () => ({ groups: read('ifadmin', 'c/groups'), students: read('ifadmin', 'c/students'), attendance: read('ifadmin', 'c/attendance') }), alert = n => payAlerts(D()).filter(x => x.groupName === n).map(x => x.lessons + ' ' + x.state);

/* the code before this change, for comparison */
const oldFile = new URL('../../../netlify/lib/.paysoon-old.mjs', import.meta.url); let before = null;
try { writeFileSync(oldFile, execSync('git show ' + (process.env.BASE || '1a799fa0570c') + ':netlify/lib/paysoon.mjs', { stdio: ['ignore', 'pipe', 'ignore'] })); before = (await import(oldFile.href)).paymentsAhead; } catch { console.log('(the earlier version is not in this clone: comparison skipped)'); } finally { rmSync(oldFile, { force: true }); }

/* 1. the rule */
eq([['ielts', {}, '2026-11-27'], ['ielts', { pkg: 12 }, '2026-12-04'], ['ielts', { pkg: 8 }, '2026-12-04'], ['ielts', {}, '2027-01-08'], ['ielts', { pkg: 12 }, '2027-01-08'], ['ielts', { pkg: 10 }, '2027-01-08'], ['st', {}, '2027-01-05'], ['fxa', {}, '2027-01-05'], ['fxc', { pkg: 6 }, '2027-01-05']].map(a => pkgSize(...a)), [12, 12, 8, 8, 8, 10, 12, 8, 6], 'sizes');

/* 2. release only: nothing moves */
for (const [name, w] of [['size not saved', {}], ['12 saved on the group', { ielts: { pkg: 12 } }], ['a late joiner', { late: '2026-12-06' }], ['January rows made with the old rule', { janRow: R({ due: 35000, disc: 17500, dd: '2027-01-15' }) }]]) {
  world(w); await brk(); const snap = JSON.stringify([...B.ifadmin]);
  const now = await paymentsAhead(40, { overdue: true });
  if (before) { const was = await before(40, { overdue: true }); const cut = L => L.map(i => [i.date, i.group, i.done || i.own || '', i.bridge || 0, i.names.map(n => n.id)]); eq(cut(now), cut(was), name + ': same dates, counts and people as before');
    const other = L => L.filter(i => !/IELTS/.test(i.group)); eq(other(now), other(was), name + ': other groups identical, amounts included'); }
  if (name !== 'a late joiner') eq((await due('s1')).slice(0, 1), ['2027-01-15'], name + ': payment date stays 15 January');
  if (w.janRow) eq((await due('s2'))[1], 17500, 'an existing January row keeps its amount');
  eq(JSON.stringify([...B.ifadmin]), snap, name + ': no record written');
}
world(); eq(alert('FX IELTS'), [], 'release only: 10 of 12, no new alert'); eq((await sync('alerts')).groups.filter(x => x.group === 'ielts'), [], 'the daily alert route: the same'); await brk(); eq(await due('s1'), ['2027-01-15', 56250, 6], 'the rest of January after a 12-lesson package is now fee ÷ 8 × 6'); if (before) eq(await due('s1', 40, before), ['2027-01-15', 37500, 6], '(it was fee ÷ 12 × 6)');

/* 3. the running package switched: pkg 8 and the package start 4 December */
world({ ielts: { pkg: 8, ps: '2026-12-04' } }); await brk(); const att0 = store('ifadmin').get('c/attendance'), pay0 = store('ifadmin').get('c/payments');
eq(await due('s1'), ['2027-01-08', 75000, 0], 'eight lessons done in December: a full package from 8 January'); eq((await paymentsAhead(60)).filter(i => /IELTS/.test(i.group)).length, 1, 'once'); eq(alert('FX IELTS'), ['8/8 due'], 'alert: 8 of 8');
eq((await sync('alerts')).groups.filter(x => x.group === 'ielts').map(x => [x.done, x.size, x.status]), [[8, 8, 'finished']], 'the daily alert route: the same');
eq([store('ifadmin').get('c/attendance'), store('ifadmin').get('c/payments')], [att0, pay0], 'attendance and payments untouched');
const jan = await ensureMonthRows('2027-01', { dry: false }); eq([['s1', 'due'], ['s1', 'dd'], ['s2', 'due']].map(([s, f]) => read('ifadmin', 'c/payments')['2027-01'].rows[s][f]), [75000, '2027-01-08', 70000], 'January rows: full fee'); eq(JSON.parse(pay0)['2026-12'], read('ifadmin', 'c/payments')['2026-12'], 'December rows as they were');
world({ ielts: { pkg: 8, ps: '2026-12-04' }, janRow: R({ due: 35000, disc: 17500, dd: '2027-01-15' }) }); await brk(); await ensureMonthRows('2027-01'); eq(read('ifadmin', 'c/payments')['2027-01'].rows.s2, R({ due: 35000, disc: 17500, dd: '2027-01-15' }), 'a part-month January row is NOT changed: the director corrects it');
/* 4. pkg 8 with the old start: wrong date (why the start must be saved too) */
world({ ielts: { pkg: 8 } }); await brk(); eq(await due('s1'), ['2027-01-29', 18750, 2], 'pkg 8 alone: 29 January, 2 lessons');
/* 5. later packages, group moves */
world({ ielts: { ps: '2027-01-08' } }); eq(payAlerts({ ...D(), groups: { ielts: { n: 'FX IELTS', ps: '2026-12-04', pkg: 8, dates: DEC } } })[0].lessons, '8/8', 'assistant alerts use the same size');
world({ ielts: { pkg: 8, ps: '2026-12-04' } }); put('ifadmin', 'pending', [{ id: 'x', from: '2026-12-27', kind: 'student', sid: 's1', set: { g: 'fxa' } }]); await applyPending('2026-12-27'); eq(read('ifadmin', 'c/students').s1.xps.fxa, '2026-12-27', 'moved after 8 of 8: nothing left to carry over');
world(); put('ifadmin', 'pending', [{ id: 'x', from: '2026-12-27', kind: 'student', sid: 's1', set: { g: 'fxa' } }]); await applyPending('2026-12-27'); eq([read('ifadmin', 'c/students').s1.xps.fxa, Object.keys(read('ifadmin', 'c/attendance').fxa.s1).length], [NOV[0], 10], 'moved from a 12-lesson package: 10 lessons carried over, as before');

/* 6. one lesson of the school break brought back in the calendar */
world(); put('ielts', 'u/fx-dir/profile', { role: 'admin', teacherId: 't-abdoulie', name: 'FX Director' }); globalThis.__USER = { id: 'fx-dir', email: 'fx@example.invalid' };
const cal = async (path, method = 'GET', body) => { const r = await school(new Request('https://fx.invalid/api/school/' + path, { method, headers: { 'content-type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) })); return { s: r.status, j: await r.json().catch(() => null) }; };
const day = async d => (await cal('admin/lessons?date=' + d)).j.lessons.filter(l => l.classId === 'c-fxm').map(l => l.state);
eq(await day('2026-12-29'), ['upcoming'], 'Tuesday 29 December is on the timetable'); await brk(); eq([await day('2026-12-29'), await day('2026-12-31')], [['cancelled'], ['cancelled']], 'the school break takes it off');
const a1 = store('ifadmin').get('c/attendance'); eq((await cal('teach/lesson-change', 'POST', { action: 'restore', key: 'c-fxm|2026-12-29|11:00', notify: false })).s, 200, 'brought back without a message');
eq([await day('2026-12-29'), await day('2026-12-31')], [['upcoming'], ['cancelled']], 'only that lesson is back; the rest of the break stays'); const e = read('school', 'lessonlog/2026-12')['c-fxm|2026-12-29|11:00'] || {}; eq([e.cancelled, e.checkIn, e.marks, store('ifadmin').get('c/attendance') === a1], [undefined, undefined, undefined, true], 'no clock-in and no attendance marked');
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
