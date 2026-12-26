// From points to one discount on one made-up invoice:
//   the student asks (points go on hold) → the manager checks → the director approves (a coupon is made, the points stay on hold)
//   → the student uses the coupon on their own renewal invoice of that month → the points are used.
//   r/<world>/<id>       the request, its coupon and its own history       b/<world>/<YYYY-MM>   what the academy has promised for that month
// Three records change in the last step (request, invoice, wallet) and the storage has no transaction over several records. So the request
// is first marked "applying" with the invoice and a turn number: from then on nobody else can use the coupon, and any later call, or repair(),
// can either finish the step or give it up. The points are only used after the invoice really has the discount.
import { createHash, createHmac } from 'node:crypto';
import { get, change, keys, secret, clock, dayOf, err } from './store.mjs';
import { discount } from './rules.mjs';
import { hold, release, spend, refund, load } from './ledger.mjs';
import * as I from './invoices.mjs';

const RK = (w, id) => `r/${w}/${id}`, BK = (w, m) => `b/${w}/${m}`, sum = o => Object.values(o).reduce((a, v) => a + v, 0);
const note = (r, by, did, why) => { r.log.push({ at: new Date(clock.now()).toISOString(), by, did, ...(why ? { why } : {}) }); return r; };
const nextMonth = m => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 1)).toISOString().slice(0, 7);
const on = T => { if (!T.enabled) throw err('redemption-off', 403); };
/** Move a request from one of `from` to `to`; fails when somebody was faster. */
const move = (w, id, from, to, by, why, more) => change(RK(w, id), r => { if (!r) throw err('unknown', 404); if (r.state === to) return undefined; if (!from.includes(r.state)) throw err('state', 409); r.state = to; if (more) Object.assign(r, more(r)); return note(r, by, to, why); });
const find = async (w, id) => { const r = typeof id === 'string' && /^[\w-]{20}$/.test(id) && await get(RK(w, id)); if (!r) throw err('unknown', 404); return r; };
const unpromise = (w, r) => change(BK(w, r.month), x => { if (!x || !(r.id in x)) return undefined; delete x[r.id]; return x; });
const seal = async c => createHmac('sha256', await secret('coupon')).update(JSON.stringify([c.request, c.uid, c.sid, c.month, c.points, c.basisPoints, c.maxTenge, c.amount, c.exp])).digest('base64url');
const codeOf = async id => 'IF-' + createHmac('sha256', await secret('coupon')).update('code|' + id).digest('hex').slice(0, 12).toUpperCase();
const ENDED = ['closing', 'refused', 'cancelled', 'expired', 'void'];

/** me: the signed-in student. b: {tier: points, invoice, key}. key is made by the page, so a repeated send is the same request. Amounts come from the server only. */
export async function request(T, w, me, b) {
  on(T); if (me.paused) throw err('restricted', 403);
  const tier = T.tiers.find(t => t.points === b.tier), now = dayOf().slice(0, 7); if (!tier) throw err('tier');
  if (typeof b.key !== 'string' || !/^[\w-]{8,64}$/.test(b.key)) throw err('key');
  const id = createHash('sha256').update(me.uid + '|' + b.key).digest('base64url').slice(0, 20), had = await get(RK(w, id));
  if (had && (had.points !== tier.points || had.invoice !== b.invoice)) throw err('key-used', 409);
  if (had && had.state !== 'new') return had;
  const i = await I.find(w, b.invoice); if (!i || i.sid !== me.sid) throw err('invoice', 404);
  if (![now, nextMonth(now)].includes(i.month)) throw err('period', 409);
  const no = I.refuse(i, { sid: me.sid, month: i.month, request: id }); if (no) throw err(no, 409);
  const amount = discount(i.fee, tier.basisPoints, T.maxTenge); if (amount < 1) throw err('no-fee', 409);
  const r = await change(RK(w, id), old => old ? undefined : note({ id, uid: me.uid, sid: me.sid, name: me.name, points: tier.points, basisPoints: tier.basisPoints, maxTenge: T.maxTenge, amount, invoice: i.id, month: i.month, terms: T.print, state: 'new', turn: 0, log: [] }, me.uid, 'asked'));
  if (r.points !== tier.points || r.invoice !== b.invoice) throw err('key-used', 409);
  if (r.state !== 'new') return r;
  try { await hold(me.uid, r); } catch (e) { if (e.code === 'points' || e.code === 'month-used') await move(w, id, ['new'], 'void', 'rules', e.code); throw e; }
  try { return await move(w, id, ['new'], 'waiting', me.uid); } catch (e) {   // cancelled at the same moment: free the points again
    const n = await get(RK(w, id)); if (['waiting', 'checked', 'approved', 'applying', 'applied'].includes(n.state)) return n; if (ENDED.includes(n.state)) await release(me.uid, id, 'rules', 'request closed'); throw e; }
}
/** Close a request that has not reached an invoice. On one that is already closed it only repeats the clean-up (after a crash). */
async function undo(w, r, by, why, to) {
  if (r.state === 'void') return r;
  const done = ['refused', 'cancelled', 'expired'].includes(r.state); if (!done) r = await move(w, r.id, ['new', 'waiting', 'checked', 'approved'], 'closing', by, why, () => ({ to }));
  await release(r.uid, r.id, by, why); await unpromise(w, r);
  return done ? r : move(w, r.id, ['closing'], r.to || to, by, why);
}
export async function cancel(w, me, id) { const r = await find(w, id); if (r.uid !== me.uid) throw err('unknown', 404); return undo(w, r, me.uid, 'student cancelled', 'cancelled'); }
export async function check(T, w, me, id) { on(T); await find(w, id); return move(w, id, ['waiting'], 'checked', me.uid, '', () => ({ checkedBy: me.uid })); }
/** The director's word. yes: a coupon for this student and this month, valid for a limited time. The points stay on hold until it is used. */
export async function decide(T, w, me, id, yes, why) {
  const r = await find(w, id), text = String(why || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, 200);
  if (!yes) { if (text.length < 3) throw err('why'); return undo(w, r, me.uid, text, 'refused'); }   // refusing always works, also when redemption is off, until the coupon is used
  on(T); if (['approved', 'applying', 'applied'].includes(r.state)) return r;
  if (r.state !== 'checked') throw err('state', 409);
  if (r.checkedBy === me.uid) throw err('same-person', 403);
  if (r.terms !== T.print) throw err('terms-changed', 409);
  const s = await load(r.uid); if (!s.open[id] || s.pts < 0) throw err('points', 409);   // marks were corrected since: the points on hold are no longer covered
  await change(BK(w, r.month), x => { const o = x || {}; if (id in o) return undefined; if (sum(o) + r.amount > T.academyMonthMax) throw err('academy-limit', 409); return { ...o, [id]: r.amount }; });
  const end = Date.parse(nextMonth(r.month) + '-01T00:00:00Z') - 5 * 3600e3, exp = Math.min(clock.now() + T.couponDays * 864e5, end); if (exp <= clock.now()) { await unpromise(w, r); throw err('period', 409); }   // never later than the month it is for (Kostanay)
  const c = { code: await codeOf(id), request: id, uid: r.uid, sid: r.sid, month: r.month, points: r.points, basisPoints: r.basisPoints, maxTenge: r.maxTenge, amount: r.amount, exp }; c.sig = await seal(c);
  try { return await move(w, id, ['checked'], 'approved', me.uid, '', () => ({ coupon: c })); } catch (e) {   // refused, cancelled or approved at the same moment
    const n = await get(RK(w, id)); if (['approved', 'applying', 'applied'].includes(n.state)) return n; if (ENDED.includes(n.state)) await unpromise(w, r); throw e; }
}

/** The student uses the coupon on an invoice. Safe to send twice, from two phones, or again after any failure. */
export async function use(T, w, me, b) {
  on(T); if (me.paused) throw err('restricted', 403);
  const r = (typeof b.code === 'string' && /^IF-[0-9A-F]{12}$/.test(b.code) ? await requests(w) : []).find(x => x.uid === me.uid && x.coupon && x.coupon.code === b.code); if (!r) throw err('coupon', 404);   // somebody else's coupon looks the same as an invented one
  if (r.coupon.sig !== await seal(r.coupon) || r.coupon.uid !== me.uid || r.coupon.request !== r.id) throw err('integrity', 409);
  if (r.state === 'applied' || r.state === 'returned') { if (r.usedOn === b.invoice && r.state === 'applied') return r; throw err('used', 409); }
  if (r.state === 'expired') throw err('expired', 410);
  if (r.state === 'applying') { if (r.usedOn !== b.invoice) throw err('used', 409); return finish(w, r); }
  if (r.state !== 'approved') throw err('coupon', 404);
  if (clock.now() >= r.coupon.exp) { await undo(w, r, 'rules', 'coupon ran out', 'expired'); throw err('expired', 410); }
  const no = I.refuse(await I.find(w, b.invoice), r.coupon); if (no) throw err(no, no === 'invoice' ? 404 : 409);
  const s = await load(r.uid); if (!s.open[r.id] || s.pts < 0) throw err('points', 409);
  const n = await change(RK(w, r.id), x => {
    if (x.state !== 'approved') { if (['applying', 'applied'].includes(x.state) && x.usedOn === b.invoice) return undefined; throw err(['applying', 'applied', 'returned'].includes(x.state) ? 'used' : 'state', 409); }
    x.state = 'applying'; x.usedOn = b.invoice; x.turn++; return note(x, me.uid, 'applying', b.invoice);
  });
  return n.state === 'applied' ? n : finish(w, n);
}
const FINAL = ['invoice', 'period', 'not-renewal', 'no-stack', 'invoice-closed', 'no-fee'];
/** Second half of use(): invoice, then points, then the request. Every part looks at what is already done. */
async function finish(w, r) {
  let reward;
  try { reward = await I.apply(w, r.usedOn, r.coupon, r.turn); } catch (e) {
    if (!FINAL.includes(e.code)) { reward = await I.giveUp(w, r.usedOn, r.id, r.turn); if (!reward) { await back(w, r, 'the invoice was not written'); throw err('invoice-write', 503); } }   // unknown outcome: ask the invoice itself. When even that fails, the request stays "applying" and the next try or repair() decides
    else { await back(w, r, e.code); throw e; }
  }
  await spend(r.uid, r.id, 'coupon');
  return change(RK(w, r.id), x => { if (x.state !== 'applying') return undefined; x.state = 'applied'; x.result = { invoice: r.usedOn, amount: reward.amount, simulated: true, billing: 'not changed' }; return note(x, 'coupon', 'applied'); });
}
/** The coupon is free again; the points were never touched. Only the attempt that failed can be taken back. */
const back = (w, r, why) => change(RK(w, r.id), x => { if (x.state !== 'applying' || x.turn !== r.turn) return undefined; x.state = 'approved'; delete x.usedOn; return note(x, 'rules', 'not applied', why); });

/** After an invoice changed: cancelled or refunded → the discount is void and the points come back, once. The coupon stays used. */
export async function settle(w, invoiceId) {
  const i = await I.find(w, invoiceId); if (!i || !i.reward || !['cancelled', 'refunded'].includes(i.status)) return null;
  let r = await find(w, i.reward.request); if (r.state === 'returned') return r;
  if (r.state === 'applying') r = await finish(w, r); if (r.state !== 'applied') throw err('state', 409);
  await I.voidReward(w, i.id, r.id); await refund(r.uid, r.id, 'rules', 'invoice ' + i.status); await unpromise(w, r);
  return move(w, r.id, ['applied'], 'returned', 'rules', 'invoice ' + i.status);
}
export const requests = async w => (await Promise.all((await keys(`r/${w}/`)).map(get))).filter(Boolean).sort((a, b) => a.log[0].at < b.log[0].at ? 1 : -1);

/** Finish or undo everything that stopped half way, and close coupons that ran out. The director presses it; it can run any number of times. */
export async function repair(w) {
  const did = [], old = r => clock.now() - Date.parse(r.log.at(-1).at) > 60e3, step = async (what, f) => { try { await f(); did.push(what); } catch (e) { did.push(`${what}: not possible now (${e.code || 'error'})`); } };
  for (const r of await requests(w)) {
    if (r.state === 'new' && old(r)) await step(`request ${r.id}: closed, it was never sent`, () => undo(w, r, 'repair', 'never finished', 'cancelled'));
    if (r.state === 'closing') await step(`request ${r.id}: closed`, async () => { await release(r.uid, r.id, 'repair', 'closing'); await unpromise(w, r); await move(w, r.id, ['closing'], r.to, 'repair'); });
    if (r.state === 'applying' && old(r)) await step(`coupon ${r.coupon.code}: finished`, () => finish(w, r));
    if (r.state === 'approved' && clock.now() >= r.coupon.exp) await step(`coupon ${r.coupon.code}: ran out, points returned`, () => undo(w, r, 'repair', 'coupon ran out', 'expired'));
  }
  for (const i of await I.all(w)) if (i.reward && ['cancelled', 'refunded'].includes(i.status) && (await get(RK(w, i.reward.request)) || {}).state !== 'returned') await step(`invoice ${i.id}: points returned`, () => settle(w, i.id));
  const R = Object.fromEntries((await requests(w)).map(r => [r.id, r]));
  for (const k of await keys(`b/${w}/`)) for (const id of Object.keys(await get(k) || {})) if (R[id] && [...ENDED, 'returned'].includes(R[id].state) && R[id].state !== 'closing') await step(`month ${k.slice(-7)}: promise for ${id} removed`, () => unpromise(w, R[id]));
  return did;
}
/** Requests, wallets, invoices and the academy's monthly total must tell the same story. */
export async function auditRequests(T, w) {
  const bad = [], list = await requests(w), inv = await I.all(w), W = {}, promised = {}, month = {};
  for (const r of list) {
    const s = W[r.uid] ||= await load(r.uid), open = r.id in s.open, end = (s.used[r.id] || {}).end;
    const want = { waiting: open, checked: open, approved: open, applied: end === 'spend', returned: end === 'refund', refused: end === 'release', cancelled: end === 'release', expired: end === 'release', void: !open && !end }[r.state];
    if (want === false && !(r.state === 'cancelled' && !open && !end)) bad.push(`request ${r.id}: ${r.state}, but the wallet disagrees`); if (want === undefined) bad.push(`request ${r.id}: stopped half way (${r.state}), press Repair`);
    if (r.coupon && r.coupon.sig !== await seal(r.coupon)) bad.push(`coupon ${r.coupon.code}: changed after it was approved`);
    const i = inv.find(x => x.reward && x.reward.request === r.id);
    if (['applied', 'returned'].includes(r.state) !== !!i) bad.push(`request ${r.id}: ${r.state}, but the invoice disagrees`);
    if (r.state === 'approved' && clock.now() >= r.coupon.exp) bad.push(`coupon ${r.coupon.code}: ran out, press Repair`);
    if (r.state === 'approved' || r.state === 'applied' || r.state === 'applying') (promised[r.month] ||= {})[r.id] = r.amount;
  }
  for (const i of inv) if (i.reward) {
    const r = list.find(x => x.id === i.reward.request); if (!r) { bad.push(`invoice ${i.id}: a discount without a request`); continue; }
    if (r.sid !== i.sid || r.month !== i.month || r.usedOn !== i.id) bad.push(`invoice ${i.id}: the discount belongs to another student, month or invoice`);
    if (i.reward.amount > r.amount || i.reward.amount > discount(i.reward.fee, r.basisPoints, r.maxTenge)) bad.push(`invoice ${i.id}: more than was approved`);
    if (i.fee !== i.reward.fee) bad.push(`invoice ${i.id}: the fee changed after the discount`);
    if (i.disc) bad.push(`invoice ${i.id}: two discounts`);
    const closed = ['cancelled', 'refunded'].includes(i.status); if (closed !== !!i.reward.void) bad.push(`invoice ${i.id}: ${i.status}, points not settled, press Repair`);
    if (!i.reward.void) { const k = i.sid + ' ' + i.month; if (month[k]) bad.push(`invoice ${i.id}: a second discount in ${i.month}`); month[k] = 1; }
  }
  for (const [uid, s] of Object.entries(W)) for (const id of Object.keys(s.open)) if (!list.some(r => r.id === id && r.uid === uid)) bad.push(`hold ${id}: no request`);
  for (const k of new Set([...await keys(`b/${w}/`), ...Object.keys(promised).map(m => BK(w, m))])) { const m = k.slice(-7), o = await get(k) || {}, p = promised[m] || {}; for (const id of new Set([...Object.keys(o), ...Object.keys(p)])) if (o[id] !== p[id]) bad.push(`${m}: academy total differs for request ${id}`); if (T.enabled && sum(o) > T.academyMonthMax) bad.push(`${m}: over the academy limit`); }
  return bad;
}
