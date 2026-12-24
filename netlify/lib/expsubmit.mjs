// The manager adds an ordinary office expense (director, 24 Dec 2026): add-only. She sends date, category, amount and a
// description; it is saved in IF Admin → Expenses, marked as hers. The reply is only "saved" and a reference: never the
// expense list, totals, other people's expenses or her own earlier ones. She cannot edit, delete, restore or import
// expenses, and the IF Admin AI cannot add them for her (see netlify/functions/ifadmin-api.mjs). The director keeps the
// full IF Admin, the bot's "Income & expenses" and the ledger.
//   POST /api/school/admin/expense-submit {date:'YYYY-MM-DD', cat, amount, desc}   (school-api.mjs: admin accounts)
//   store "ifadmin": c/expenses { 'YYYY-MM': { items: { e<YYYYMM>mNN: {amt, cat, d, desc, fix:false, m, by, sub} } } }
//   store "school":  expsub/<uid>/<YYYY-MM-DD> → number sent that day (at most DAY_MAX)
import { getStore } from '@netlify/blobs';

const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const S = () => getStore({ name: 'school', consistency: 'strong' });
/** Ordinary office spending only: no salaries, rent, partner withdrawals, investor repayments, taxes or bank fees. */
export const CATEGORIES = ['Office supplies', 'Stationery & printing', 'Cleaning & household', 'Kitchen & hospitality', 'Small equipment & repairs', 'Transport & delivery', 'Other office expense'];
export const MAX_AMOUNT = 200000, DAY_MAX = 20, BACK_DAYS = 45;
const kzDay = (t = Date.now()) => new Date(t + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay

/** Check the form. Returns { ok:true, item } or { ok:false, error }. Pure. */
export function validate(b, now = Date.now()) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return { ok: false, error: 'form' };
  const extra = Object.keys(b).filter(k => !['date', 'cat', 'amount', 'desc'].includes(k));
  if (extra.length) return { ok: false, error: 'field' };
  const d = String(b.date || ''), today = kzDay(now), oldest = kzDay(now - BACK_DAYS * 864e5);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(Date.parse(d + 'T00:00:00Z')) || d > today || d < oldest) return { ok: false, error: 'date' };
  if (!CATEGORIES.includes(b.cat)) return { ok: false, error: 'category' };
  const amt = typeof b.amount === 'number' ? b.amount : /^\s*\d+\s*$/.test(String(b.amount ?? '')) ? +b.amount : NaN;
  if (!Number.isInteger(amt) || amt < 1 || amt > MAX_AMOUNT) return { ok: false, error: 'amount' };
  const desc = String(b.desc ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim();
  if (desc.length < 3 || desc.length > 200) return { ok: false, error: 'description' };
  return { ok: true, item: { amt, cat: b.cat, d, desc } };
}

/** Save one expense for this account. Returns { ok, ref } or { ok:false, error } — no figures in either. */
export async function submit(uid, name, body, now = Date.now()) {
  const v = validate(body, now); if (!v.ok) return v;
  const day = kzDay(now), ck = `expsub/${uid}/${day}`, n = +((await S().get(ck, { type: 'json' })) || 0);
  if (n >= DAY_MAX) return { ok: false, error: 'limit' };
  const E = (await A().get('c/expenses', { type: 'json' })) || {}, m = v.item.d.slice(0, 7);
  const doc = E[m] = E[m] || { items: {} }; doc.items = doc.items || {};
  const pre = 'e' + m.replace('-', '') + 'm'; let k = 0; while (doc.items[pre + String(k).padStart(2, '0')]) k++;
  const ref = pre + String(k).padStart(2, '0');
  doc.items[ref] = { ...v.item, fix: false, m: 'Manager', by: String(name || 'Manager').slice(0, 60), sub: uid, at: new Date(now).toISOString() };
  await A().setJSON('c/expenses', E);
  const st = (await A().get('stamp', { type: 'json' })) || {}; st.expenses = now; await A().setJSON('stamp', st);
  await S().setJSON(ck, n + 1);
  return { ok: true, ref };
}
