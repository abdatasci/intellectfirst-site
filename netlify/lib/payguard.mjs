/* No double recording of a tuition payment (director, 26 Dec 2026).
   A payment can reach IF Admin three ways: Claude (for the director), the bot's "Record a payment", and the IF Admin
   dashboard (by hand or with its AI assistant). When two people record the same money, the month ends up paid twice.
   For anyone but the director: a month already paid in full cannot be paid again, and no entry may take the month past
   what is owed. The director can still record an extra payment. Automatic sources (Kaspi invoices, student receipts)
   are real money and are not blocked here. */
const n = v => +v || 0;
export const owedOf = r => r ? Math.max(0, n(r.due) - n(r.disc) - n(r.paid)) : null;
export const fullyPaid = r => !!r && n(r.paid) > 0 && n(r.paid) >= n(r.due) - n(r.disc);
const dm = d => d && /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(8, 10) + '.' + d.slice(5, 7) : '';
const fmt = v => n(v).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ₸';
export const paidLine = r => `${fmt(r.paid)}${r.d ? ' on ' + dm(r.d) : ''}${r.m ? ' (' + r.m + ')' : ''}`;

/** One new payment of `amount` on top of row `prev`: null if fine, else the reason it is refused. */
export function refuseNew(prev, amount) {
  if (!prev) return null;                                     // no row yet: the fee comes from earlier months
  if (fullyPaid(prev)) return `already paid in full: ${paidLine(prev)}. Not recorded again. If this is a real second payment, ask the director.`;
  const owed = owedOf(prev);
  if (n(prev.due) > 0 && n(amount) > owed) return `that is more than is still owed (${fmt(owed)}; already paid ${paidLine(prev)}). Not recorded. Ask the director if the fee changed.`;
  return null;
}

/** Whole payments-month document saved from the dashboard: rows whose payment went up although the month was already
 *  paid in full, or went past what is owed. Returns [{sid, reason}]. */
export function refuseDoc(before, after) {
  const B = (before && before.rows) || {}, Af = (after && after.rows) || {}, out = [];
  for (const [sid, r] of Object.entries(Af)) {
    const p = B[sid]; if (!p || !r || n(r.paid) <= n(p.paid)) continue;    // only rows whose paid amount went up
    if (fullyPaid(p)) { out.push({ sid, reason: `already paid in full: ${paidLine(p)}` }); continue; }
    const cap = Math.max(n(p.due) - n(p.disc), n(r.due) - n(r.disc));
    if (cap > 0 && n(r.paid) > cap) out.push({ sid, reason: `more than is owed (${fmt(cap)})` });
  }
  return out;
}
