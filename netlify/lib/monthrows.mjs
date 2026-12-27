// Every active student gets a payment row for the month (IF Admin → Payments), so the month's list shows the whole
// school and each payment is filled in as it comes (website, bot ✏️ Record a payment, receipts).
// A new row: fee from the student's latest row (a permanent discount carries over), nothing paid, status Pending, and the
// due date: the date the next package starts (groups, from the timetable) or the last due date a month later
// (monthly payers). Rows that exist are never touched. Runs once a day from lesson-watch (this month, and next month
// from the 25th) and on request (sync route monthrows).
import { getStore } from '@netlify/blobs';
import { changePayments, readPayments } from './paybook.mjs';

const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const coll = async c => (await A().get('c/' + c, { type: 'json' })) || {};
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay
const addM = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
const lastDay = m => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).toISOString().slice(0, 10);

export async function ensureMonthRows(month, { dry = false } = {}) {
  const St = await coll('students');
  // the date each group student's next package starts, if it falls in the month (the timetable reaches ~45 days ahead)
  const dueIn = {}, partIn = {};   // partIn: the rest of the month paid per lesson (packages move to the 1st)
  try {
    const { paymentsAhead } = await import('./paysoon.mjs'), t = today(), days = Math.max(7, Math.round((Date.parse(lastDay(month)) - Date.parse(t)) / 864e5));
    for (const it of await paymentsAhead(Math.min(days, 60))) if (it.date.slice(0, 7) === month) for (const x of it.names) if (x.id && !dueIn[x.id]) { dueIn[x.id] = it.date; if (x.bridge) partIn[x.id] = { n: x.bridge, size: x.size }; }
  } catch (e) { console.error('month rows: due dates', e.message); }
  const fill = P => {   // worked out on the newest payments, again if somebody saved in between; it only adds rows
  const doc = P[month] || { rows: {} }; doc.rows = doc.rows || {};
  // each group's usual fee: the most common full fee (a multiple of 5 000) in its members' latest rows
  const groupFee = {}, cnt = {};
  for (const [sid, s] of Object.entries(St)) {
    if (!s || !s.g) continue;
    for (let i = 0; i <= 3; i++) { const r = ((P[addM(month, -i)] || {}).rows || {})[sid]; if (r && +r.due > 0 && !(+r.due % 5000)) { const c = (cnt[s.g] ||= {}); c[r.due] = (c[r.due] || 0) + 1; break; } }
  }
  for (const [g, c] of Object.entries(cnt)) groupFee[g] = +Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
  const added = [];
  for (const [sid, s] of Object.entries(St)) {
    if (!s || s.st !== 'active' || s.nofee || doc.rows[sid]) continue;
    let base = null, bm = null;
    for (let i = 1; i <= 12 && !base; i++) { const m = addM(month, -i), r = ((P[m] || {}).rows || {})[sid]; if (r && +r.due > 0) { base = r; bm = m; } }
    let note = '';
    // a part month (e.g. 53 333 = 8 of 12 lessons after excused absences or a late start) is not the usual fee:
    // use the latest full fee (a multiple of 5 000) from the last 12 months when there is one
    if (base && +base.due % 5000) for (let i = 1; i <= 12; i++) { const m = addM(month, -i), r = ((P[m] || {}).rows || {})[sid]; if (r && +r.due > 0 && !(+r.due % 5000)) { base = { ...base, due: +r.due }; note = 'Usual fee (last month was a part month)'; break; } }
    if (!base) {   // no fee of their own yet: the group's usual fee (individual lessons are priced one by one: entered by hand)
      const g = s.g; if (!g || /^ind/.test(g) || !groupFee[g]) continue;
      base = { due: groupFee[g] }; note = 'Fee from the group — check';
    } else if (+base.due % 5000 && !note) note = 'Fee copied from a part month — check';   // e.g. 48 500 for a late start
    const perm = /permanent|loyalty/i.test(base.note || '') ? +base.disc || 0 : 0;
    let dd = dueIn[sid] || '';
    if (!dd && base.dd && bm) { const [y, mo, d] = base.dd.split('-').map(Number), gap = (+month.slice(0, 4) - y) * 12 + (+month.slice(5, 7) - mo); if (gap >= 1 && gap <= 2) { const x = new Date(Date.UTC(y, mo - 1 + gap, Math.min(d, 28))); dd = x.toISOString().slice(0, 10); } }
    if (/^barter$/i.test(base.m || '')) {   // lessons paid by barter (e.g. deducted from a staff salary): settled the same way each month
      doc.rows[sid] = { d: '', ...(dd ? { dd } : {}), disc: +base.disc || +base.due || 0, due: +base.due || 0, m: 'Barter', note: base.note || 'Barter', paid: 0, s: 'Paid' };
      added.push({ sid, n: s.n, due: +base.due || 0, disc: +base.disc || 0, dd, note: 'barter' }); continue;
    }
    const pt = partIn[sid], fee = pt ? Math.round((+base.due || 0) * pt.n / pt.size) : +base.due || 0, pd = pt ? Math.round(perm * pt.n / pt.size) : perm;
    if (pt) note = [`Rest of the month: ${pt.n} lesson${pt.n > 1 ? 's' : ''} × ${Math.round((+base.due || 0) / pt.size)} (fee ÷ ${pt.size}); packages start at the beginning of the month from next month`, note].filter(Boolean).join(' · ');
    doc.rows[sid] = { d: '', ...(dd ? { dd } : {}), disc: pd, due: fee, m: '', note: [perm ? 'Permanent discount' : '', note].filter(Boolean).join(' · '), paid: 0, s: 'Pending' };
    added.push({ sid, n: s.n, due: fee, disc: pd, dd, note });
  }
  if (!added.length) return { skip: true, added }; P[month] = doc; return { added };
  };
  const { added } = dry ? fill(await readPayments()) : await changePayments(fill);
  return { month, added };
}

/** Once a day: this month, and next month from the 25th. */
export async function dailyMonthRows() {
  const t = today(), key = 'monthrows/last';
  if ((await A().get(key)) === t) return [];
  await A().set(key, t);
  const months = [t.slice(0, 7)]; if (+t.slice(8) >= 25) months.push(addM(t.slice(0, 7), 1));
  const out = []; try { for (const m of months) out.push(await ensureMonthRows(m)); } catch (e) { await A().delete(key).catch(() => {}); throw e; }   // not saved: the next run (5-15 minutes) tries again
  return out;
}
