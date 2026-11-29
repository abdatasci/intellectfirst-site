// Every active student gets a payment row for the month (IF Admin → Payments), so the month's list shows the whole
// school and each payment is filled in as it comes (website, bot ✏️ Record a payment, receipts).
// A new row: fee from the student's latest row (a permanent discount carries over), nothing paid, status Pending, and the
// due date: the date the next package starts (groups, from the timetable) or the last due date a month later
// (monthly payers). Rows that exist are never touched. Runs once a day from lesson-watch (this month, and next month
// from the 25th) and on request (sync route monthrows).
import { getStore } from '@netlify/blobs';

const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const coll = async c => (await A().get('c/' + c, { type: 'json' })) || {};
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay
const addM = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
const lastDay = m => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).toISOString().slice(0, 10);

export async function ensureMonthRows(month, { dry = false } = {}) {
  const [St, P] = await Promise.all([coll('students'), coll('payments')]);
  const doc = P[month] || { rows: {} }; doc.rows = doc.rows || {};
  // the date each group student's next package starts, if it falls in the month (the timetable reaches ~45 days ahead)
  const dueIn = {};
  try {
    const { paymentsAhead } = await import('./paysoon.mjs'), t = today(), days = Math.max(7, Math.round((Date.parse(lastDay(month)) - Date.parse(t)) / 864e5));
    for (const it of await paymentsAhead(Math.min(days, 60))) if (it.date.slice(0, 7) === month) for (const x of it.names) if (x.id && !dueIn[x.id]) dueIn[x.id] = it.date;
  } catch (e) { console.error('month rows: due dates', e.message); }
  const added = [];
  for (const [sid, s] of Object.entries(St)) {
    if (!s || s.st !== 'active' || s.nofee || doc.rows[sid]) continue;
    let base = null, bm = null;
    for (let i = 1; i <= 12 && !base; i++) { const m = addM(month, -i), r = ((P[m] || {}).rows || {})[sid]; if (r && +r.due > 0) { base = r; bm = m; } }
    if (!base) continue;   // no fee known yet (a new student): the first row is entered by hand
    const perm = /permanent/i.test(base.note || '') ? +base.disc || 0 : 0;
    let dd = dueIn[sid] || '';
    if (!dd && base.dd && bm) { const [y, mo, d] = base.dd.split('-').map(Number), gap = (+month.slice(0, 4) - y) * 12 + (+month.slice(5, 7) - mo); if (gap >= 1 && gap <= 2) { const x = new Date(Date.UTC(y, mo - 1 + gap, Math.min(d, 28))); dd = x.toISOString().slice(0, 10); } }
    doc.rows[sid] = { d: '', ...(dd ? { dd } : {}), disc: perm, due: +base.due || 0, m: '', note: perm ? 'Permanent discount' : '', paid: 0, s: 'Pending' };
    added.push({ sid, n: s.n, due: +base.due || 0, disc: perm, dd });
  }
  if (added.length && !dry) {
    P[month] = doc; await A().setJSON('c/payments', P);
    const st = (await A().get('stamp', { type: 'json' })) || {}; st.payments = Date.now(); await A().setJSON('stamp', st);
  }
  return { month, added };
}

/** Once a day: this month, and next month from the 25th. */
export async function dailyMonthRows() {
  const t = today(), key = 'monthrows/last';
  if ((await A().get(key)) === t) return [];
  await A().set(key, t);
  const months = [t.slice(0, 7)]; if (+t.slice(8) >= 25) months.push(addM(t.slice(0, 7), 1));
  const out = []; for (const m of months) out.push(await ensureMonthRows(m));
  return out;
}
