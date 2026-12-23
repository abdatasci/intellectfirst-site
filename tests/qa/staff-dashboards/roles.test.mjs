// Staff dashboards: server role checks with made-up accounts and made-up school records only (in-memory, nothing leaves
// this machine). Run: node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/staff-dashboards/roles.test.mjs
// Every name, id and figure below is fictional (prefix "fx").
const B = globalThis.__B = {};
const store = n => (B[n] = B[n] || new Map());
const put = (n, k, v) => store(n).set(k, JSON.stringify(v));

const ACC = {
  director: { role: 'admin', teacherId: 't-abdoulie', name: 'FX Director' },   // the founder account is recognised by this id
  manager: { role: 'admin', teacherId: 't-fx-manager', name: 'FX Manager' },
  teacher: { role: 'teacher', teacherId: 't-fx-teacher', name: 'FX Teacher' },
  other: { role: 'teacher', teacherId: 't-fx-other', name: 'FX Other Teacher' },
  student: { role: 'student', studentId: 'fx-s1', name: 'FX Student' },
  investor: { role: 'investor', name: 'FX Investor' }
};
for (const [k, p] of Object.entries(ACC)) put('ielts', `u/fx-${k}/profile`, p);
put('school', 'teachers', [{ id: 't-abdoulie', name: 'FX Director' }, { id: 't-fx-manager', name: 'FX Manager' }, { id: 't-fx-teacher', name: 'FX Teacher' }, { id: 't-fx-other', name: 'FX Other Teacher' }]);
put('school', 'classes', [
  { id: 'c-fx-b1', label: 'FX B1 Teens', group: 'fx-b1', teacherId: 't-fx-teacher' },
  { id: 'c-fx-b2', label: 'FX B2 Adults', group: 'fx-b2', teacherId: 't-fx-other' },
  { id: 'c-ind-fx3', label: 'FX Learner (individual)', teacherId: 't-abdoulie', kind: 'individual' },
  { id: 'c-pv-fx4', label: 'FX Private (individual)', teacherId: 't-abdoulie', private: true }
]);
put('ielts', 'directory', {
  'fx-pv-uid': { track: 'private', name: 'FX Private learner' },
  'fx-student': { role: 'student', studentId: 'fx-s1', name: 'FX Student' }
});

const { default: handler } = await import('../../../netlify/functions/school-api.mjs');
async function call(who, path, method = 'GET', body) {
  globalThis.__USER = who ? { id: 'fx-' + who, email: 'fx-' + who + '@example.invalid' } : null;
  const r = await handler(new Request('https://fx.invalid/api/school/' + path, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }));
  let j = null; try { j = await r.clone().json(); } catch {}
  return { s: r.status, j };
}

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const expect = async (who, path, want, method) => { const { s } = await call(who, path, method); ok(s === want, `${who || 'signed-out'} ${method || 'GET'} ${path} → ${s} (want ${want})`); };

// Director reporting (/bi/) and the mirror copy: the founder only
await expect(null, 'bi', 401);
for (const w of ['manager', 'teacher', 'other', 'student', 'investor']) { await expect(w, 'bi', 403); await expect(w, 'bi/sync', 403, 'POST'); }
await expect('director', 'bi', 200);

// School finance and profit (/investor/): the founder and the investor account only, never the manager
for (const w of ['manager', 'teacher', 'student']) await expect(w, 'investor', 403);
await expect('director', 'investor', 200);
await expect('investor', 'investor', 200);

// Payroll and pay rates: the founder only
for (const w of ['manager', 'teacher']) { await expect(w, 'pay/month', 403); await expect(w, 'pay/rates', 403, 'PUT'); await expect(w, 'pay/director', 403, 'PUT'); }

// Manager: school records without the founder's private students or private classes
{
  const m = await call('manager', 'admin/all'); ok(m.s === 200, 'manager admin/all 200');
  const ids = (m.j?.classes || []).map(c => c.id);
  ok(ids.includes('c-fx-b1') && !ids.includes('c-pv-fx4'), 'manager: no private class in admin/all ' + ids);
  ok(!(m.j?.accounts || []).some(a => a.track === 'private'), 'manager: no private accounts in admin/all');
  const d = await call('director', 'admin/all');
  ok((d.j?.classes || []).some(c => c.id === 'c-pv-fx4'), 'director sees own private class');
  const t = await call('manager', 'teach/classes'); const tid = (t.j?.classes || []).map(c => c.id);
  ok(!tid.includes('c-pv-fx4') && !tid.includes('c-ind-fx3'), 'manager class list: none of the founder\'s own lessons ' + tid);
}

// Teacher: only assigned classes; no school-admin data
{
  const t = await call('teacher', 'teach/classes'); const ids = (t.j?.classes || []).map(c => c.id);
  ok(t.s === 200 && ids.length === 1 && ids[0] === 'c-fx-b1', 'teacher sees only assigned class ' + ids);
  const o = await call('other', 'teach/classes'); const oids = (o.j?.classes || []).map(c => c.id);
  ok(oids.length === 1 && oids[0] === 'c-fx-b2', 'other teacher sees only own class ' + oids);
  for (const p of ['admin/all', 'admin/receipts', 'admin/tasks']) await expect('teacher', p, 403);
  await expect('teacher', 'pay/record', 403, 'POST');
  await expect('student', 'teach/classes', 403);
}

// Director totals: the founder's private lessons are not counted as IF Academy activity
{
  const { buildRows } = await import('../../../netlify/lib/bi.mjs');
  const inv = { today: '2026-09-02', months: [] };
  const log = { a: { classId: 'c-fx-b1', date: '2026-09-01', checkIn: 1 }, b: { classId: 'c-pv-fx4', date: '2026-09-01', checkIn: 1 }, c: { classId: 'c-ind-fx3', date: '2026-09-01', checkIn: 1 } };
  const r = buildRows(inv, { log, skipClass: id => /^c-pv-/.test(id) }).daily.find(x => x.day === '2026-09-01');
  ok(r.lessons_logged === 2 && r.lessons_checked_in === 2, 'private lesson left out of daily totals: ' + r.lessons_logged);
  const z = buildRows(inv, {}).daily.find(x => x.day === '2026-09-02');
  ok(z.active_students === null && z.lessons_logged === 0, 'no data stays null, a zero stays 0');
}

// School ledger (income/expenses) and its bulk import: the founder only
for (const w of ['manager', 'teacher']) { await expect(w, 'admin/finance', 403); await expect(w, 'admin/finance/fx1', 403, 'DELETE'); await expect(w, 'admin/import-all', 403, 'POST'); }
await expect('director', 'admin/finance', 200);

// IF Admin app: the manager keeps students, payments (tuition) and staff, but gets no expenses
{
  put('ifadmin', 'c/expenses', { '2026-12': { items: { fx1: { cat: 'Rent', amt: 1 } } } });
  put('ifadmin', 'c/staff', { 'fx-st1': { n: 'FX Staff', role: 'teacher' } });
  put('ifadmin', 'c/payments', { '2026-12': { rows: { 'fx-s1': { due: 1, paid: 1 } } } });
  const { default: ifa } = await import('../../../netlify/functions/ifadmin-api.mjs');
  const icall = async (who, path, method = 'GET', body) => { globalThis.__USER = who ? { id: 'fx-' + who } : null;
    const r = await ifa(new Request('https://fx.invalid/api/ifadmin/' + path, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }));
    let j = null; try { j = await r.clone().json(); } catch {} return { s: r.status, j }; };
  const m = await icall('manager', 'all');
  ok(m.s === 200 && Object.keys(m.j.collections.expenses).length === 0, 'manager: IF Admin expenses empty');
  ok(Object.keys(m.j.collections.staff).length === 1 && Object.keys(m.j.collections.payments).length === 1, 'manager: staff records and tuition kept');
  ok((await icall('manager', 'doc/expenses/2026-12', 'PUT', { items: {} })).s === 403, 'manager cannot write expenses');
  ok((await icall('manager', 'doc/expenses/2026-12', 'DELETE')).s === 403, 'manager cannot delete expenses');
  ok((await icall('manager', 'ai/apply', 'POST', { ops: [{ op: 'expense', month: '2026-12', cat: 'Rent', amt: 5 }] })).s === 403, 'manager AI cannot add an expense');
  ok((await icall('manager', 'restore', 'POST', { collections: {} })).s === 403, 'manager cannot restore all collections');
  ok((await icall('manager', 'doc/staff/fx-st1', 'PUT', { n: 'FX Staff', role: 'teacher' })).s === 200, 'manager can still edit a staff record');
  const d = await icall('director', 'all');
  ok(d.s === 200 && Object.keys(d.j.collections.expenses).length === 1, 'director sees expenses');
  ok((await icall('teacher', 'all')).s === 403, 'teacher: no IF Admin');
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
