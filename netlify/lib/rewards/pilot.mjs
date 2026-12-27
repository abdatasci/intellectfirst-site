// The small group and its budget, for terms with a fixed value per point (rules.mjs, mode 'coins'). TEST VERSION: made-up worlds only.
//   pilot/<world>             { in: { <student>: { at, left? } } }        nobody is in until they say so themselves; a place is used until the end of the month
//   budget/<world>/<YYYY-MM>  { profit, amount, by, at, log }             written by the director. Without it nothing can be approved for that month
import { get, change, keys, clock, dayOf, err } from './store.mjs';
const PK = w => 'pilot/' + w, QK = (w, m) => `budget/${w}/${m}`, month = () => dayOf().slice(0, 7), taken = o => Object.values(o).filter(x => !x.left || x.left >= month()).length;
export const isIn = async (w, sid) => { const x = ((await get(PK(w))) || { in: {} }).in[sid]; return !!x && !x.left; };
export async function join(T, w, me) {
  if (!T.enabled || T.mode !== 'coins') throw err('redemption-off', 403); if (me.paused) throw err('restricted', 403);
  await change(PK(w), r => { const o = { ...((r && r.in) || {}) }, x = o[me.sid]; if (x && !x.left) return undefined; const { [me.sid]: _, ...rest } = o; if (taken(rest) >= T.maxStudents) throw err('pilot-full', 409); return { in: { ...rest, [me.sid]: { at: new Date(clock.now()).toISOString() } } }; });
  return { joined: true };
}
/** Leaving stops new requests at once. A coupon that was already approved stays good. */
export async function leave(w, me) { await change(PK(w), r => { const x = r && r.in[me.sid]; return !x || x.left ? undefined : { in: { ...r.in, [me.sid]: { ...x, left: month() } } }; }); return { joined: false }; }
export async function place(T, w, sid) { const o = ((await get(PK(w))) || { in: {} }).in, x = o[sid], { [sid]: _, ...rest } = o; return { joined: !!x && !x.left, full: taken(rest) >= T.maxStudents }; }
export const budgets = async w => Object.fromEntries((await Promise.all((await keys(`budget/${w}/`)).map(async k => [k.slice(-7), await get(k)]))).map(([m, b]) => [m, { profit: b.profit, amount: b.amount }]));
/** What may be promised in that month: 0 without a record, or when the record is not a profit that covers it. */
export async function reserve(w, m) { const b = await get(QK(w, m)); return b && Number.isInteger(b.profit) && Number.isInteger(b.amount) && b.amount > 0 && b.profit >= b.amount ? b.amount : 0; }
/** b: { month, profit, amount }. profit: the checked profit of the last closed month, in whole tenge. A loss, or a reserve above the profit, is refused.
    amount 0 closes the month again; what was approved before stays promised. */
export async function setBudget(w, me, b) {
  if (me.role !== 'director') throw err('role', 403); const next = new Date(Date.UTC(+month().slice(0, 4), +month().slice(5), 1)).toISOString().slice(0, 7);
  if (![month(), next].includes(b.month)) throw err('period', 409); if (!Number.isInteger(b.profit) || Math.abs(b.profit) > 1e9 || !Number.isInteger(b.amount) || b.amount < 0) throw err('amount');
  if (b.amount && b.profit < b.amount) throw err('no-profit', 409);
  const r = await change(QK(w, b.month), x => x && x.profit === b.profit && x.amount === b.amount ? undefined : { profit: b.profit, amount: b.amount, by: me.uid, at: new Date(clock.now()).toISOString(), log: [...((x && x.log) || []), { at: new Date(clock.now()).toISOString(), by: me.uid, profit: b.profit, amount: b.amount }] });
  return { month: b.month, profit: r.profit, amount: r.amount };
}
