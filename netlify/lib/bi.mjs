// Business Intelligence (intellectfirst.com/bi/, director only) and the nightly analytics mirror.
// Everything here is totals and counts: no student names, phone numbers, logins or individual pay ever leave the site.
// The figures come from the same records as the investor dashboard (lib/investor.mjs) plus three daily series:
// the lesson log (check-ins), the IF Admin registers (attendance) and the placement tests taken on the website.
// The mirror is a separate Supabase project that only receives copies; the website never reads from it.
//   Netlify settings (not in this public repository): BI_SUPABASE_URL, BI_SUPABASE_KEY (the project's secret key)
//   store "school": bi/last → { at, ok, rows, note }   (the last sync, shown on the BI page)
import { getStore } from '@netlify/blobs';

const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const S = () => getStore({ name: 'school', consistency: 'strong' });
export const FIRST_DAY = '2026-09-01';
const MARK = /^(P|UA|EA|L)$/;
const d1 = m => m + '-01';
const localDay = iso => new Date(new Date(iso).getTime() + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay
const nextDay = d => new Date(Date.parse(d + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10);
const nn = v => (v == null || Number.isNaN(+v) ? null : +v);

/** Table rows for the mirror, from the investor figures and the raw daily records. Pure: no reading, no writing. */
export function buildRows(inv, { log = {}, att = {}, placements = [], skipClass = () => false } = {}) {
  const monthly = (inv.months || []).map(m => ({ month: d1(m.month), students: nn(m.students), joined: nn(m.joined), left_school: nn(m.left),
    retention_pct: nn(m.retention), income: nn(m.income), expected: nn(m.expected), unpaid: nn(m.unpaid), due_later: nn(m.dueLater), expenses: nn(m.expenses),
    one_off_expenses: nn(m.oneOff), net: nn(m.net), net_underlying: nn(m.netUnderlying), margin_pct: nn(m.margin),
    income_per_student: nn(m.perStudent), is_partial: !!m.partial }));
  const expenses = [];
  for (const m of inv.months || []) for (const [category, amount] of Object.entries(m.cats || {})) expenses.push({ month: d1(m.month), category, amount: nn(amount) || 0 });
  const groups = (inv.groups || []).map(g => ({ month: d1(inv.groupMonth), group_name: String(g.group).slice(0, 80), teacher: g.teacher || null,
    students: nn(g.students), seats: nn(g.seats), income: nn(g.income) }));
  const teachers = (inv.teachers || []).map(t => ({ month: d1(inv.payMonth), teacher_id: t.id, teacher_name: t.name || null, lessons: nn(t.lessons),
    hours: nn(t.hours), on_time_pct: nn(t.onTime), attendance_pct: nn(t.attendance), income: nn(t.income) }));

  // ---- one row a day since the website records began
  const days = {}, row = d => (days[d] = days[d] || { day: d, active_students: null, frozen_students: null, individual_students: null,
    lessons_logged: 0, lessons_checked_in: 0, lessons_late: 0, lessons_cancelled: 0, attendance_marked: 0, attendance_present: 0, placement_tests: 0, placement_linked: 0 });
  const today = inv.today, ok = d => typeof d === 'string' && d >= FIRST_DAY && d <= today;
  for (let d = FIRST_DAY; d <= today; d = nextDay(d)) row(d);
  for (const e of Object.values(log)) {
    if (!e || !ok(e.date) || skipClass(e.classId)) continue;   // the director's private lessons are not IF Academy activity
    const r = row(e.date); r.lessons_logged++;
    if (e.cancelled) r.lessons_cancelled++;
    else if (e.checkIn) { r.lessons_checked_in++; if (e.lateMin > 2) r.lessons_late++; }
  }
  for (const g of Object.values(att)) for (const marks of Object.values(g || {})) for (const [d, v] of Object.entries(marks || {})) {
    if (!ok(d) || !MARK.test(v)) continue;
    const r = row(d); r.attendance_marked++; if (v === 'P' || v === 'L') r.attendance_present++;
  }
  for (const p of placements) {
    if (!p || !p.at) continue;
    const d = localDay(p.at); if (!ok(d)) continue;
    const r = row(d); r.placement_tests++; if (p.studentId) r.placement_linked++;
  }
  Object.assign(row(today), { active_students: nn(inv.active), frozen_students: nn(inv.frozen), individual_students: nn(inv.individual) });
  return { monthly, expenses, groups, teachers, daily: Object.values(days).sort((a, b) => a.day < b.day ? -1 : 1) };
}

/** Read the records and build the rows. */
export async function biRows() {
  const { investorData } = await import('./investor.mjs');
  const inv = await investorData({ director: false });   // director:false → no individual pay in the figures
  const months = (inv.months || []).map(m => m.month), log = {};
  for (const m of months) Object.assign(log, (await S().get('lessonlog/' + m, { type: 'json' })) || {});
  const att = (await A().get('c/attendance', { type: 'json' })) || {};
  const placements = (await S().get('placements', { type: 'json' })) || [];
  const { doc, isPrivateClass } = await import('./bot-core.mjs');
  const priv = new Set((await doc('classes').catch(() => [])).filter(isPrivateClass).map(c => c.id));
  const skipClass = id => priv.has(id) || /^c-pv-/.test(id || '');
  return { inv, rows: buildRows(inv, { log, att, placements, skipClass }) };
}

/** What the mirror can and cannot answer yet: shown on the BI page so missing data is never read as poor performance. */
export const AVAILABILITY = [
  ['Monthly revenue, expected and outstanding payments', true, 'IF Admin payments'],
  ['Operating expenses by category, profit and margin', true, 'IF Admin expenses'],
  ['Revenue growth month on month', true, 'from September 2026'],
  ['Revenue and seats by group and teacher', true, 'last full month, kept each month from now on'],
  ['Active, frozen and individual students', true, 'daily snapshot from the first sync'],
  ['New enrolments, withdrawals and retention', true, 'monthly, from the payment lists'],
  ['Attendance by day and by teacher', true, 'IF Admin registers'],
  ['Teaching hours, lessons and punctuality by teacher', true, 'lesson check-ins'],
  ['Placement tests taken, and how many match a student record', true, 'a proxy for lead → enrolment'],
  ['Daily and weekly revenue', false, 'payments are recorded per student per month, without a payment date'],
  ['Upcoming subscription renewals', false, 'app subscriptions are not yet in the mirror'],
  ['Academic progress by student and teacher', false, 'test results exist but are not yet summarised'],
  ['Enquiry response times', false, 'enquiries are not time-stamped on arrival and reply'],
  ['Administrator and SMM performance', false, 'no measurable record exists yet'],
  ['Website traffic and lead source (UTM)', false, 'no visit or source tracking on the site yet'],
  ['Customer acquisition cost and revenue by channel', false, 'needs lead source and marketing spend by channel']
];

const TABLES = [['bi_monthly_finance', 'month', 'monthly'], ['bi_expenses_monthly', 'month,category', 'expenses'], ['bi_groups_monthly', 'month,group_name', 'groups'],
  ['bi_teachers_monthly', 'month,teacher_id', 'teachers'], ['bi_daily', 'day', 'daily']];
export const mirrorReady = () => !!(process.env.BI_SUPABASE_URL && process.env.BI_SUPABASE_KEY);
export const lastSync = async () => (await S().get('bi/last', { type: 'json' })) || null;

/** Copy the rows to the mirror (insert or update by key; nothing is ever deleted). Returns { ok, rows, note }. */
export async function syncMirror(fetchImpl = fetch) {
  const out = { at: new Date().toISOString(), ok: false, rows: 0, note: '' };
  if (!mirrorReady()) { out.note = 'not set up: BI_SUPABASE_URL and BI_SUPABASE_KEY are missing'; await S().setJSON('bi/last', out); return out; }
  const base = process.env.BI_SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/', key = process.env.BI_SUPABASE_KEY;
  const send = (table, q, body, prefer) => fetchImpl(base + table + q, { method: 'POST', body: JSON.stringify(body),
    headers: { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', Prefer: prefer } });
  try {
    const { rows } = await biRows(), stamp = out.at;
    for (const [table, conflict, k] of TABLES) {
      // The live dashboard includes due_later, but the deployed Supabase mirror's
      // monthly schema does not yet have that column. Keep the existing mirror
      // contract until an explicit additive database migration is applied.
      const list = rows[k].map(r => {
        const row = { ...r, synced_at: stamp };
        if (table === 'bi_monthly_finance') delete row.due_later;
        return row;
      });
      for (let i = 0; i < list.length; i += 500) {
        const r = await send(table, '?on_conflict=' + conflict, list.slice(i, i + 500), 'resolution=merge-duplicates,return=minimal');
        if (!r.ok) throw new Error(table + ' ' + r.status);
      }
      out.rows += list.length;
    }
    out.ok = true; out.note = 'ok';
  } catch (e) { out.note = String(e && e.message || e).slice(0, 200); console.error('bi sync', out.note); }
  try { await send('bi_sync_log', '', { ok: out.ok, rows_written: out.rows, note: out.note }, 'return=minimal'); } catch {}
  await S().setJSON('bi/last', out);
  return out;
}
