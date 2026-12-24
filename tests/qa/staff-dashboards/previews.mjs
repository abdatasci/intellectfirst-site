// Fixture-only previews of the three staff dashboards (teacher, manager, director) on desktop and phone.
// The site is served from dist/ (node scripts/build.mjs) and every /api/ call is answered here with made-up records:
// no live account, no live data, no network. Each page carries a "Fictional test data" banner.
//   BASE=http://localhost:8765 OUT=/tmp/shots node tests/qa/staff-dashboards/previews.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');   // the machine's own Playwright
import { mkdirSync } from 'node:fs';
const BASE = process.env.BASE || 'http://localhost:8765', OUT = process.env.OUT || '/tmp/staff-shots';
mkdirSync(OUT, { recursive: true });

const CLASSES = [
  { id: 'c-fx-b1', label: 'FX B1 Teens', group: 'fx-b1', teacherId: 't-fx-teacher', schedule: 'Mon, Wed 15:30–17:00', room: 'Room 2' },
  { id: 'c-fx-a2', label: 'FX A2 Adults', group: 'fx-a2', teacherId: 't-fx-teacher', schedule: 'Tue, Thu 18:00–19:30', room: 'Room 1' },
  { id: 'c-fx-b2', label: 'FX B2 Teens with a deliberately long class name', group: 'fx-b2', teacherId: 't-fx-other', schedule: 'Sat 11:00–12:30', room: 'Room 3' }
];
const TEACHERS = [{ id: 't-fx-teacher', name: 'FX Teacher' }, { id: 't-fx-other', name: 'FX Other Teacher' }, { id: 't-fx-manager', name: 'FX Manager' }];
const names = ['Ava North', 'Ben Rowe', 'Cara Lane', 'Dan Moss', 'Eli Park', 'Fay Hill', 'Gus Vale', 'Hana Ford', 'Ian Shaw', 'Joy Reed', 'Kit Ames', 'Lea Cole', 'Max Dale', 'Nia Bell'];
const STUDENTS = names.map((n, i) => ({ id: 'fx-s' + (i + 1), first: 'FX ' + n.split(' ')[0], last: n.split(' ')[1], status: i === 12 ? 'frozen' : i === 13 ? 'withdrawn' : 'active',
  level: ['A2', 'B1', 'B2'][i % 3], classes: [CLASSES[i % 3].label], groups: [CLASSES[i % 3].group], uid: i % 4 ? 'fx-u' + i : null }));
const today = '2026-12-23';
const LESSONS = [
  { key: 'c-fx-b1|' + today + '|15:30', classId: 'c-fx-b1', label: 'FX B1 Teens', date: today, start: '15:30', end: '17:00', teacherId: 't-fx-teacher', room: 'Room 2' },
  { key: 'c-fx-a2|' + today + '|18:00', classId: 'c-fx-a2', label: 'FX A2 Adults', date: today, start: '18:00', end: '19:30', teacherId: 't-fx-teacher', room: 'Room 1' }
];
const me = (role, teacherId, name) => ({ user: { id: 'fx-' + role, email: 'fx.' + role + '@example.invalid' },
  profile: { role, teacherId, name, city: 'Fixture City' }, teaching: role === 'teacher' ? CLASSES.slice(0, 2) : CLASSES, teachers: TEACHERS, books: [] });
const ACC = { teacher: me('teacher', 't-fx-teacher', 'FX Teacher'), manager: me('admin', 't-fx-manager', 'FX Manager'), director: me('admin', 't-abdoulie', 'FX Director') };

// Director reporting: a made-up school, Sept–Dec 2026; "no data" (null) is kept apart from zero
const months = ['2026-09', '2026-10', '2026-11', '2026-12'];
const BI = { updated: today + 'T10:00:00Z', today, current: '2026-12', payMonth: '2026-11', groupMonth: '2026-11', outlook: null,
  monthly: months.map((m, i) => ({ month: m + '-01', students: 30 + i * 4, joined: i ? 5 : null, left_school: i ? 1 : null, retention_pct: i ? 95 : null,
    income: 2400000 + i * 310000, expected: 2600000 + i * 300000, unpaid: 200000 - i * 20000, expenses: 1500000 + i * 90000, one_off_expenses: i === 1 ? 300000 : 0,
    net: 900000 + i * 220000, net_underlying: 900000 + i * 220000 + (i === 1 ? 300000 : 0), margin_pct: 37 + i * 3, income_per_student: 80000, is_partial: m === '2026-12' })),
  expenses: months.flatMap(m => [['Salaries', 900000], ['Rent', 350000], ['Website, apps & marketing', 90000], ['Office, equipment & other', 160000]].map(([category, amount]) => ({ month: m + '-01', category, amount }))),
  groups: CLASSES.map((c, i) => ({ month: '2026-11-01', group_name: c.label, teacher: TEACHERS[i % 2].name, students: 6 - i, seats: 6, income: (6 - i) * 80000 })),
  teachers: TEACHERS.slice(0, 2).map((t, i) => ({ month: '2026-11-01', teacher_id: t.id, teacher_name: t.name, lessons: 24 - i * 6, hours: 36 - i * 9, on_time_pct: 96 - i * 8, attendance_pct: 91 - i * 5, income: 900000 - i * 200000 })),
  daily: Array.from({ length: 30 }, (_, i) => { const d = new Date(Date.UTC(2026, 10, 24 + i)).toISOString().slice(0, 10);
    return { day: d, active_students: d === today ? 41 : null, frozen_students: d === today ? 2 : null, individual_students: d === today ? 3 : null,
      lessons_logged: i % 7 === 6 ? 0 : 5, lessons_checked_in: i % 7 === 6 ? 0 : 5, lessons_late: i % 9 === 0 ? 1 : 0, lessons_cancelled: 0,
      attendance_marked: i % 7 === 6 ? 0 : 26, attendance_present: i % 7 === 6 ? 0 : 23, placement_tests: i % 3, placement_linked: i % 5 === 0 ? 1 : 0 }; }),
  availability: [['Monthly revenue, expected and outstanding payments', true, 'fixture'], ['Website traffic and lead source (UTM)', false, 'no visit or source tracking yet']],
  mirror: { ready: false, last: null } };

function answer(role, path) {
  const A = ACC[role];
  if (path === 'me') return A;
  if (path === 'bi') return role === 'director' ? BI : [403, { error: 'role' }];
  if (path === 'investor') return role === 'director' ? {} : [403, { error: 'role' }];
  if (path.startsWith('teach/today')) return { date: today, now: today + 'T09:00:00Z', grace: 5, early: 15, me: null, lessons: LESSONS.map((l, i) => ({ ...l, state: i ? 'upcoming' : 'open', at: today + 'T' + l.start + ':00+05:00', entry: null, teacher: 'FX Teacher', students: STUDENTS.filter(s => s.groups[0] === l.classId.slice(2)).map(s => ({ sid: s.id, name: s.first + ' ' + s.last })) })) };
  if (path.startsWith('teach/classes')) return { classes: A.teaching.map(c => ({ ...c, count: 5 })) };
  if (path === 'admin/all') return role === 'teacher' ? [403, { error: 'admin' }] : { students: STUDENTS, classes: CLASSES, teachers: TEACHERS, books: [],
    accounts: [{ id: 'fx-u-req', name: 'FX New Parent', request: 'student', email: 'fx.parent@example.invalid' }] };
  if (path === 'admin/expense-submit') return role === 'teacher' ? [403, { error: 'admin' }] : { ok: true, ref: 'e202612m00' };   // add-only: no figures back
  if (path === 'admin/attendance') return { attendance: {} };
  if (path === 'admin/tasks') return { tasks: [{ key: 'fx1', text: 'Call FX Ben Rowe about the January package', kind: 'pay' }, { key: 'fx2', text: 'Confirm FX Room 3 booking for Saturday', kind: 'other' }] };
  return {};
}

const banner = `(() => { const go = () => { if (document.getElementById('fx-banner')) return; const b = document.createElement('div'); b.id = 'fx-banner';
  b.textContent = 'FICTIONAL TEST DATA · fixture preview · no live records'; b.setAttribute('role', 'note');
  b.style.cssText = 'position:absolute;right:8px;top:6px;z-index:2147483647;background:#7a1f1f;color:#fff;font:600 12px/1.2 system-ui;padding:6px 12px;border-radius:999px;letter-spacing:.04em;pointer-events:none';
  document.body.appendChild(b); }; if (document.body) go(); else addEventListener('DOMContentLoaded', go); })();`;

const SIZES = { desktop: { viewport: { width: 1440, height: 900 } }, phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } };
const PAGES = { teacher: ['/me/#/'], manager: ['/me/#/admin/overview', '/me/#/admin/expense'], director: ['/bi/'] };
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const report = [];
for (const role of Object.keys(PAGES)) for (const [sz, opt] of Object.entries(SIZES)) {
  const ctx = await browser.newContext({ ...opt, deviceScaleFactor: 2 });
  const page = await ctx.newPage(), errors = [], calls = new Set();
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 160)));
  await ctx.route(u => !u.href.startsWith(BASE), r => /chart\.umd/.test(r.request().url()) && process.env.CHARTJS
    ? r.fulfill({ path: process.env.CHARTJS, contentType: 'text/javascript' }) : r.abort());   // CHARTJS = a local copy of Chart.js 4.4.1
  await ctx.route(BASE + '/.netlify/**', r => r.fulfill({ status: 401, body: '{}' }));
  await ctx.route(BASE + '/api/**', r => { const p = new URL(r.request().url()).pathname.replace(/^\/api\/(school\/)?/, ''); calls.add(p);
    const a = answer(role, p), [s, body] = Array.isArray(a) ? a : [200, a]; return r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(body) }); });
  await ctx.addInitScript(banner);
  await ctx.addInitScript(`window.NFIdentity = window.NFIdentity || undefined;`);
  for (const p of PAGES[role]) {
    await page.goto(BASE + p, { waitUntil: 'load' }); await page.waitForTimeout(2500);
    if (p.endsWith('/expense')) {   // fill the add-only form with made-up values and send it (answered above, nothing saved)
      await page.selectOption('#hx-c', 'Office supplies'); await page.fill('#hx-a', '4500'); await page.fill('#hx-n', 'FX printer paper, 2 packs');
      await page.click('#hq-exp button[type=submit]'); await page.waitForSelector('#hx-msg .acc.ok', { timeout: 5000 });
    }
    const file = `${OUT}/${role}${p.endsWith('/expense') ? '-expense' : ''}-${sz}.png`; await page.screenshot({ path: file, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    report.push({ role, size: sz, file, overflowPx: overflow, errors, calls: [...calls] });
  }
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 1));
