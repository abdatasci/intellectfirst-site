// Made-up records for the staff dashboard previews and workflow checks. Every name, id and figure is fictional
// (prefix "FX"/"fx"); nothing here comes from or goes to a live account. Shared by previews.mjs and home.mjs.
export const today = '2026-12-23';

export const CLASSES = [
  { id: 'c-fx-b1', label: 'FX B1 Teens', group: 'fx-b1', teacherId: 't-fx-teacher', schedule: 'Mon, Wed 15:30–17:00', room: 'Room 2' },
  { id: 'c-fx-a2', label: 'FX A2 Adults', group: 'fx-a2', teacherId: 't-fx-teacher', schedule: 'Tue, Thu 18:00–19:30', room: 'Room 1' },
  { id: 'c-fx-b2', label: 'FX B2 Teens with a deliberately long class name', group: 'fx-b2', teacherId: 't-fx-other', schedule: 'Sat 11:00–12:30', room: 'Room 3' },
  { id: 'c-fx-k1', label: 'FX Kids Starters', group: 'fx-k1', teacherId: 't-fx-teacher', schedule: 'Wed, Fri 11:00–12:00', room: 'Room 4' }
];
export const TEACHERS = [{ id: 't-fx-teacher', name: 'FX Teacher' }, { id: 't-fx-other', name: 'FX Other Teacher' }, { id: 't-fx-manager', name: 'FX Manager' }];
const names = ['Ava North', 'Ben Rowe', 'Cara Lane', 'Dan Moss', 'Eli Park', 'Fay Hill', 'Gus Vale', 'Hana Ford', 'Ian Shaw', 'Joy Reed', 'Kit Ames', 'Lea Cole', 'Max Dale', 'Nia Bell'];
export const STUDENTS = names.map((n, i) => ({ id: 'fx-s' + (i + 1), first: 'FX ' + n.split(' ')[0], last: n.split(' ')[1], status: i === 12 ? 'frozen' : i === 13 ? 'withdrawn' : 'active',
  level: ['A2', 'B1', 'B2'][i % 3], classes: [CLASSES[i % 3].label], groups: [CLASSES[i % 3].group], uid: i % 4 ? 'fx-u' + i : null }));

const me = (role, teacherId, name) => ({ user: { id: 'fx-' + role, email: 'fx.' + role + '@example.invalid' },
  profile: { role, teacherId, name, city: 'Fixture City' }, teaching: role === 'teacher' ? CLASSES.filter(c => c.teacherId === 't-fx-teacher') : CLASSES, teachers: TEACHERS, books: [] });
export const ACC = { teacher: me('teacher', 't-fx-teacher', 'FX Teacher'), manager: me('admin', 't-fx-manager', 'FX Manager'), director: me('admin', 't-abdoulie', 'FX Director') };

// Director reporting: a made-up school, Sept–Dec 2026; "no data" (null) is kept apart from zero
const months = ['2026-09', '2026-10', '2026-11', '2026-12'];
export const BI = { updated: today + 'T10:00:00Z', today, current: '2026-12', payMonth: '2026-11', groupMonth: '2026-11', outlook: null,
  monthly: months.map((m, i) => ({ month: m + '-01', students: 30 + i * 4, joined: i ? 5 : null, left_school: i ? 1 : null, retention_pct: i ? 95 : null,
    income: 2400000 + i * 310000, expected: 2600000 + i * 300000, unpaid: 200000 - i * 20000, expenses: 1500000 + i * 90000, one_off_expenses: i === 1 ? 300000 : 0,
    net: 900000 + i * 220000, net_underlying: 900000 + i * 220000 + (i === 1 ? 300000 : 0), margin_pct: 37 + i * 3, income_per_student: 80000, is_partial: m === '2026-12' })),
  expenses: months.flatMap(m => [['Salaries', 900000], ['Rent', 350000], ['Website, apps & marketing', 90000], ['Office, equipment & other', 160000]].map(([category, amount]) => ({ month: m + '-01', category, amount }))),
  groups: CLASSES.map((c, i) => ({ month: '2026-11-01', group_name: c.label, teacher: TEACHERS[i % 2].name, students: 6 - i, seats: 6, income: (6 - i) * 80000 })),
  teachers: TEACHERS.slice(0, 2).map((t, i) => ({ month: '2026-11-01', teacher_id: t.id, teacher_name: t.name, lessons: 24 - i * 6, hours: 36 - i * 9, on_time_pct: 96 - i * 8, attendance_pct: 91 - i * 5, income: 900000 - i * 200000 })),
  daily: Array.from({ length: 100 }, (_, i) => { const d = new Date(Date.UTC(2026, 8, 15 + i)).toISOString().slice(0, 10), wd = new Date(d + 'T00:00:00Z').getUTCDay(), off = wd === 0;
    const n = off ? 0 : wd === 6 ? 2 : 4 + (i % 3);
    return { day: d, active_students: d === today ? 41 : null, frozen_students: d === today ? 2 : null, individual_students: d === today ? 3 : null,
      lessons_logged: n, lessons_checked_in: n, lessons_late: i % 9 === 0 && n ? 1 : 0, lessons_cancelled: 0,
      attendance_marked: n * 5, attendance_present: Math.max(0, n * 5 - 1 - (i % 4)), placement_tests: i % 3, placement_linked: i % 5 === 0 ? 1 : 0 }; }).filter(r => r.day <= today),
  availability: [['Monthly revenue, expected and outstanding payments', true, 'fixture'], ['Website traffic and lead source (UTM)', false, 'no visit or source tracking yet']],
  mirror: { ready: false, last: null } };

const roster = cid => STUDENTS.filter(s => s.groups[0] === cid.slice(2) && s.status !== 'withdrawn').map(s => ({ sid: s.id, name: s.first + ' ' + s.last, frozen: s.status === 'frozen' }));
const at = t => today + 'T' + t + ':00+05:00';

/** One browser context's made-up school day. Check-in and register calls change it, so the workflow can be followed. */
export function makeState() {
  const L = {
    teacher: [
      { key: 'c-fx-k1|' + today + '|11:00', classId: 'c-fx-k1', label: 'FX Kids Starters', start: '11:00', end: '12:00', room: 'Room 4', state: 'in', entry: { checkIn: today + 'T05:57:00Z', takenAt: today + 'T06:10:00Z', marks: {} } },
      { key: 'c-fx-b1|' + today + '|15:30', classId: 'c-fx-b1', label: 'FX B1 Teens', start: '15:30', end: '17:00', room: 'Room 2', state: 'open', entry: null },
      { key: 'c-fx-a2|' + today + '|18:00', classId: 'c-fx-a2', label: 'FX A2 Adults', start: '18:00', end: '19:30', room: 'Room 1', state: 'upcoming', entry: null }
    ],
    director: [{ key: 'c-ind-fx3|' + today + '|19:30', classId: 'c-ind-fx3', label: 'FX Learner (individual)', start: '19:30', end: '20:30', room: 'Online', state: 'upcoming', entry: null }],
    manager: []
  };
  for (const k in L) L[k] = L[k].map(l => ({ ...l, date: today, at: at(l.start), teacherId: ACC[k].profile.teacherId, teacher: ACC[k].profile.name, students: roster(l.classId) }));
  return { L, posts: [] };
}

const HOURS = {
  teacher: { month: '2026-12', teaching: { hours: 21.5, lessons: 14, today: 1, week: 4.5, planned: 6, plannedLessons: 4, list: [{ date: '2026-12-22', start: '18:00', end: '19:30', label: 'FX A2 Adults', h: 1.5 }] },
    pay: { total: 322500, lessons: 14, hours: 21.5, rule: 'FX fixture rate per lesson', items: [], rules: ['Fixture rule: every lesson that took place counts.'] } },
  manager: { month: '2026-12', teaching: null, admin: { open: { in: today + 'T04:02:00Z' }, hours: 62, days: 9, today: 4, week: 12, list: [] } },
  director: { month: '2026-12', teaching: { hours: 18, lessons: 12, today: 0, week: 3, planned: 4, plannedLessons: 3, list: [] }, admin: { open: null, hours: 40, days: 8, today: 0, week: 6, list: [] } }
};

function calendar(st) {
  const others = [
    { key: 'c-fx-b2|' + today + '|11:00', classId: 'c-fx-b2', label: 'FX B2 Teens with a deliberately long class name', start: '11:00', end: '12:30', room: 'Room 3', teacherId: 't-fx-other', teacher: 'FX Other Teacher', state: 'missed', entry: null },
    { key: 'c-fx-b2|' + today + '|16:00', classId: 'c-fx-b2', label: 'FX B2 Teens with a deliberately long class name', start: '16:00', end: '17:30', room: 'Room 3', teacherId: 't-fx-other', teacher: 'FX Other Teacher', state: 'upcoming', entry: null }
  ].map(l => ({ ...l, date: today, at: at(l.start), students: roster(l.classId) }));
  return [...st.L.teacher, ...others].sort((a, b) => a.start.localeCompare(b.start));
}

/** The answer to one /api/school/<path> call. Returns a body, or [status, body]. */
export function answer(role, path, method = 'GET', body = null, st = makeState()) {
  const A = ACC[role], admin = role !== 'teacher';
  if (method === 'POST') st.posts.push({ path, body });
  if (path === 'me') return A;
  if (path === 'bi') return role === 'director' ? BI : [403, { error: 'role' }];
  if (path === 'investor') return role === 'director' ? {} : [403, { error: 'role' }];
  if (path.startsWith('teach/today')) return { date: today, now: today + 'T10:20:00Z', grace: 2, early: 5, me: { lessons: 11, onTime: 10, late: 1, avgLate: 4, registers: 10 }, lessons: st.L[role] };
  if (path === 'teach/checkin') { const l = st.L[role].find(x => x.key === body.key); if (!l) return [404, { error: 'lesson' }]; l.state = 'in'; l.entry = { checkIn: today + 'T10:21:00Z', marks: {} }; return { entry: l.entry }; }
  if (path === 'teach/register') { const l = st.L[role].find(x => x.key === body.key); if (!l || !l.entry) return [409, { error: 'checkin' }]; l.entry = { ...l.entry, marks: body.marks, takenAt: today + 'T10:25:00Z' }; return { ok: true }; }
  if (path.startsWith('teach/calendar')) return admin ? { from: today, days: 1, early: 5, grace: 2, now: today + 'T10:20:00Z', me: A.profile.teacherId, lessons: calendar(st), classes: CLASSES, teachers: TEACHERS } : { from: today, days: 1, lessons: st.L.teacher, classes: A.teaching, teachers: [] };
  if (path.startsWith('teach/classes')) return { classes: A.teaching.map(c => ({ ...c, count: 5 })) };
  if (path.startsWith('hours/me')) return HOURS[role];
  if (path === 'admin/all') return !admin ? [403, { error: 'admin' }] : { students: STUDENTS, classes: CLASSES, teachers: TEACHERS, books: [],
    accounts: [{ id: 'fx-u-req', name: 'FX New Parent', request: 'student', email: 'fx.parent@example.invalid' }] };
  if (path === 'admin/expense-submit') return !admin ? [403, { error: 'admin' }] : { ok: true, ref: 'e202612m00' };   // add-only: no figures back
  if (path === 'admin/attendance') return { attendance: {} };
  if (path === 'admin/tasks') return { tasks: [{ key: 'fx1', text: 'Call FX Ben Rowe about the January package', kind: 'payment', link: '#/admin/payments' }, { key: 'fx2', text: 'Take the register for FX B2 Teens (11:00)', kind: 'attendance', link: '#/calendar' }, { key: 'fx3', text: 'Review 1 account request', kind: 'accounts', link: '#/admin/accounts' }] };
  if (path === 'admin/tasks/done') return { tasks: [] };
  return {};
}

export const banner = `(() => { const go = () => { if (document.getElementById('fx-banner')) return; const b = document.createElement('div'); b.id = 'fx-banner';
  b.textContent = 'FICTIONAL TEST DATA · fixture preview · no live records'; b.setAttribute('role', 'note');
  b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:8px;z-index:2147483647;background:#7a1f1f;color:#fff;font:600 11px/1.2 system-ui;padding:5px 12px;border-radius:999px;letter-spacing:.04em;pointer-events:none;white-space:nowrap';
  document.body.appendChild(b); }; if (document.body) go(); else addEventListener('DOMContentLoaded', go); })();`;

/** Route every request of a Playwright context to the fixtures (nothing leaves the machine). */
export async function wire(ctx, base, role, st = makeState(), calls = new Set()) {
  await ctx.route(u => !u.href.startsWith(base), r => r.abort());
  await ctx.route(base + '/.netlify/**', r => r.fulfill({ status: 401, body: '{}' }));
  await ctx.route(base + '/api/**', r => { const q = r.request(), p = new URL(q.url()).pathname.replace(/^\/api\/(school\/)?/, ''); calls.add(q.method() + ' ' + p);
    let b = null; try { b = q.postDataJSON(); } catch {}
    const a = answer(role, p, q.method(), b, st), [s, body] = Array.isArray(a) ? a : [200, a]; return r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(body) }); });
  await ctx.addInitScript(banner);
  // a fixed "now" (23 Dec 2026, 15:20 Kostanay) so the greeting and the date are the same in every run
  await ctx.addInitScript(`(() => { const T = Date.parse('${today}T10:20:00Z'), D = Date; class FD extends D { constructor(...a) { super(...(a.length ? a : [T + (D.now() - (window.__t0 ??= D.now()))])); } static now() { return T + (D.now() - (window.__t0 ??= D.now())); } } window.Date = FD; })();`);
  return { st, calls };
}
