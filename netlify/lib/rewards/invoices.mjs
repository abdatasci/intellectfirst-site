// MADE-UP invoices, in a test store of their own ("rewards-invoices", one deploy only). This is not the school's billing: the real payments
// (store "ifadmin", c/payments) are never opened from this folder. The file shows what billing has to offer before a coupon can be real:
//   i/<world>/<id>  { id, sid, month, kind: 'renewal'|'first', fee, disc, status, reward, fence, taken, seal }
//   draft → issued → paid → refunded, and draft or issued → cancelled. A coupon goes on or off a DRAFT only. When an invoice leaves the draft, its
//   amount, discount and total are sealed; no coupon code writes to it again, except the mark "void" after a person has cancelled or refunded it.
//   'open' is how the first version called an invoice: nobody knows whether the family has already seen it, so it takes no coupon.
// one record per invoice, each change a compare-and-swap, and a separate `reward` field that is never copied into the next month.
import { createHmac } from 'node:crypto';
import { open, err, clock, secret } from './store.mjs';
import { worth } from './rules.mjs';
const DB = open('rewards-invoices'), okId = id => typeof id === 'string' && /^[\w-]{3,40}$/.test(id), K = (w, id) => { if (!okId(id)) throw err('invoice', 404); return `i/${w}/${id}`; };
export const find = async (w, id) => okId(id) ? DB.get(K(w, id)) : null;
export const all = async w => (await Promise.all((await DB.keys(`i/${w}/`)).map(DB.get))).filter(Boolean).sort((a, b) => a.id < b.id ? -1 : 1);
export const toPay = i => i.fee - i.disc - (i.reward && !i.reward.void ? i.reward.amount : 0);
const what = i => [i.id, i.sid, i.month, i.kind, i.fee, i.disc, i.reward ? [i.reward.request, i.reward.points, i.reward.basisPoints, i.reward.fee, i.reward.amount, ...(i.reward.perCoin ? [i.reward.perCoin] : [])] : null, i.fee - i.disc - (i.reward ? i.reward.amount : 0)];
const sealed = async i => createHmac('sha256', await secret('invoice')).update(JSON.stringify(what(i))).digest('base64url');
/** Is an invoice that left the draft still what it was at that moment? One from before there were seals has nothing to compare. */
export const intact = async i => i.seal ? i.seal.sig === await sealed(i) : i.status === 'draft' || (i.v !== 2 && i.status !== 'issued');
export async function create(w, i) { if (!okId(i.id) || !Number.isInteger(i.fee) || i.fee <= 0) throw err('invoice'); await DB.putNew(K(w, i.id), { v: 2, disc: 0, status: 'draft', kind: 'renewal', reward: null, fence: {}, ...i }); return find(w, i.id); }

/** Why this invoice cannot take the coupon, or '' when it can. Somebody else's invoice looks the same as one that does not exist. */
export function refuse(i, c) {
  if (!i || i.sid !== c.sid) return 'invoice';
  if (i.month !== c.month) return 'period'; if (i.kind !== 'renewal') return 'not-renewal';
  if (i.reward && i.reward.request !== c.request) return 'no-stack'; if (i.reward) return i.reward.void ? 'invoice-closed' : '';
  if (i.status === 'issued') return 'invoice-issued'; if (i.status !== 'draft') return 'invoice-closed'; if (i.disc) return 'no-stack';
  return '';
}
/** Write the discount, once. `turn` numbers the attempts: an attempt that was given up (fence) can never be written later. */
export async function apply(w, id, c, turn, until) {
  const i = await DB.change(K(w, id), i => {
    const no = refuse(i, c); if (no) throw err(no, no === 'invoice' ? 404 : 409); if (i.reward) return undefined;
    if ((i.fence[c.request] || 0) >= turn) throw err('retry', 503); if (until && clock.now() >= until) throw err('too-late', 409);
    const amount = Math.min(c.amount, worth(i.fee, c)); if (amount < 1) throw err('no-fee', 409);   // from the fee on the invoice now, never more than was approved
    return { ...i, reward: { request: c.request, points: c.points, ...(c.perCoin ? { perCoin: c.perCoin } : { basisPoints: c.basisPoints }), fee: i.fee, amount, at: new Date(clock.now()).toISOString() } };
  });
  return i.reward;
}
/** Give up attempt `turn`: returns the discount when it was written after all, otherwise null, and from then on that attempt is dead
    (the record has changed, so a write that is still on its way fails its compare-and-swap). An invoice that is no draft can never take the coupon
    any more, so it is not written. */
export async function giveUp(w, id, request, turn) {
  const i = await DB.change(K(w, id), i => !i || i.reward && i.reward.request === request || (i.fence[request] || 0) >= turn || i.status !== 'draft' ? undefined : { ...i, fence: { ...i.fence, [request]: turn } });
  return i && i.reward && i.reward.request === request ? i.reward : null;
}
/** Take the coupon off again, from a draft only. True when this invoice does not have it any more and never can. */
export async function takeOff(w, id, request, turn) {
  const i = await DB.change(K(w, id), i => !i || !i.reward || i.reward.request !== request || i.status !== 'draft' ? undefined : { ...i, reward: null, fence: { ...i.fence, [request]: turn }, taken: [...(i.taken || []), { request, amount: i.reward.amount, at: new Date(clock.now()).toISOString() }] });
  return gone(i, request, turn);
}
export const gone = (i, request, turn) => !!i && !(i.reward && i.reward.request === request) && (i.fence[request] || 0) >= turn;
const NEXT = { draft: ['issued', 'cancelled'], issued: ['paid', 'cancelled'], open: ['paid', 'cancelled'], paid: ['refunded'], cancelled: [], refunded: [] };
/** The test manager moves an invoice on. A refund is always for the whole invoice: a part refund has to be decided by a person. */
export const setStatus = (w, id, status) => DB.change(K(w, id), async i => { if (!i) throw err('invoice', 404); if (i.status === status) return undefined; if (!(NEXT[i.status] || []).includes(status)) throw err('state', 409); return { ...i, status, seal: i.seal || { at: new Date(clock.now()).toISOString(), toPay: toPay(i), sig: await sealed(i) } }; });
/** Any other discount on the same invoice is refused once a coupon is on it. */
export const setDiscount = (w, id, disc) => DB.change(K(w, id), i => { if (!i) throw err('invoice', 404); if (!Number.isInteger(disc) || disc < 0 || disc > i.fee) throw err('amount'); if (i.status !== 'draft') throw err(i.status === 'issued' ? 'invoice-issued' : 'invoice-closed', 409); if (i.reward && disc) throw err('no-stack', 409); return { ...i, disc }; });
/** After a cancellation or refund: the discount no longer counts. */
export const voidReward = (w, id, request) => DB.change(K(w, id), i => !i || !i.reward || i.reward.request !== request || i.reward.void ? undefined : { ...i, reward: { ...i.reward, void: true } });
