// Redemption: a student asks → the manager checks → the director decides. Nothing here writes to a payment, a receipt or a message:
// an approval only leaves a "simulated" note on the request.
//   r/<world>/<id>       the request and its own history       b/<world>/<YYYY-MM>   what the academy has promised for that month
// Every step can be repeated after a crash or a double click: each one looks at what is already done.
import { createHash } from 'node:crypto';
import { get, change, keys, clock, dayOf, err } from './store.mjs';
import { studentLimit } from './rules.mjs';
import { hold, release, spend, load } from './ledger.mjs';

const RK = (w, id) => `r/${w}/${id}`, BK = (w, m) => `b/${w}/${m}`, sum = o => Object.values(o).reduce((a, v) => a + v, 0);
const note = (r, by, did, why) => { r.log.push({ at: new Date(clock.now()).toISOString(), by, did, ...(why ? { why } : {}) }); return r; };
const nextMonth = m => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 1)).toISOString().slice(0, 7);
const on = T => { if (!T.enabled) throw err('redemption-off', 403); };
/** Move a request from one of `from` to `to`; fails when somebody was faster. */
const move = (w, id, from, to, by, why) => change(RK(w, id), r => { if (!r) throw err('unknown', 404); if (r.state === to) return undefined; if (!from.includes(r.state)) throw err('state', 409); r.state = to; return note(r, by, to, why); });

/** me: the signed-in student. fee: that month's fee from the school's records. key: made by the page, so a repeated send is the same request. */
export async function request(T, w, me, b, fee) {
  on(T); const points = b.points, month = String(b.month || ''), now = dayOf().slice(0, 7);
  if (!Number.isInteger(points) || points < T.minPoints || points > 1e6) throw err('amount');
  if (![now, nextMonth(now)].includes(month)) throw err('month');
  if (!/^[\w-]{8,64}$/.test(b.key || '')) throw err('key');
  const limit = studentLimit(T, fee), tenge = points * T.tengePerPoint; if (!limit) throw err('no-fee', 409); if (tenge > limit) throw err('student-limit', 409);
  const id = createHash('sha256').update(me.uid + '|' + b.key).digest('base64url').slice(0, 20);
  const r = await change(RK(w, id), old => old ? undefined : note({ id, uid: me.uid, name: me.name, points, tenge, month, terms: T.print, state: 'new', log: [] }, me.uid, 'asked'));
  if (r.points !== points || r.month !== month) throw err('key-used', 409);
  if (r.state !== 'new') return r;
  try { await hold(me.uid, r, limit); } catch (e) { if (e.code === 'points' || e.code === 'student-limit') await move(w, id, ['new'], 'void', 'rules', e.code); throw e; }
  try { return await move(w, id, ['new'], 'waiting', me.uid); } catch (e) {   // cancelled at the same moment: free the points again
    if (ENDED.includes((await get(RK(w, id))).state)) await release(me.uid, id, 'rules', 'request closed'); throw e; }
}
const ENDED = ['closing', 'refused', 'cancelled'];
/** Refuse or cancel. On a request that is already closed it only repeats the clean-up (after a crash). */
const undo = async (w, r, by, why, to) => {
  const done = r.state === 'refused' || r.state === 'cancelled'; if (!done) await move(w, r.id, ['new', 'waiting', 'checked'], 'closing', by, why);
  await release(r.uid, r.id, by, why); await change(BK(w, r.month), x => { if (!x || !(r.id in x)) return undefined; delete x[r.id]; return x; });
  return done ? r : move(w, r.id, ['closing'], to, by, why);
};
const find = async (w, id) => { const r = /^[\w-]{20}$/.test(id || '') && await get(RK(w, id)); if (!r) throw err('unknown', 404); return r; };
export async function cancel(w, me, id) { const r = await find(w, id); if (r.uid !== me.uid) throw err('unknown', 404); return undo(w, r, me.uid, 'student cancelled', 'cancelled'); }
export async function check(T, w, me, id) { on(T); await find(w, id); return move(w, id, ['waiting'], 'checked', me.uid); }
/** limitOf(uid): the student's limit today, so a fee that went down after the request is respected. */
export async function decide(T, w, me, id, yes, why, limitOf) {
  const r = await find(w, id), text = String(why || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, 200);
  if (!yes) { if (text.length < 3) throw err('why'); return undo(w, r, me.uid, text, 'refused'); }   // refusing always works, also when redemption is off
  on(T); if (r.state === 'approved') return r;
  if (!['checked', 'approving'].includes(r.state)) throw err('state', 409);
  if (r.terms !== T.print) throw err('terms-changed', 409);
  if (r.state === 'checked' && r.tenge > limitOf(r.uid)) throw err('student-limit', 409);
  await change(BK(w, r.month), x => { const o = x || {}; if (r.id in o) return undefined; if (sum(o) + r.tenge > T.academyMonthMax) throw err('academy-limit', 409); return { ...o, [r.id]: r.tenge }; });
  try { await move(w, id, ['checked'], 'approving', me.uid); } catch (e) {   // refused or cancelled at the same moment: give the promised amount back
    const n = await get(RK(w, id)); if (n.state === 'approved') return n; if (ENDED.includes(n.state)) await change(BK(w, r.month), x => { if (!x || !(id in x)) return undefined; delete x[id]; return x; }); throw e; }
  await spend(r.uid, id, me.uid);
  return change(RK(w, id), x => { if (x.state === 'approved') return undefined; x.state = 'approved'; x.result = { simulated: true, billing: 'not changed' }; return note(x, me.uid, 'approved'); });
}
export const requests = async w => (await Promise.all((await keys(`r/${w}/`)).map(get))).filter(Boolean).sort((a, b) => a.log[0].at < b.log[0].at ? 1 : -1);

/** Requests, wallets and the academy's monthly total must tell the same story. */
export async function auditRequests(T, w) {
  const bad = [], all = await requests(w), W = {}, promised = {};
  for (const r of all) {
    const s = W[r.uid] ||= await load(r.uid), open = r.id in s.open, closed = s.ev['closed:' + r.id];
    const want = { waiting: open, checked: open, approved: closed === 'spend', refused: closed === 'release', cancelled: closed === 'release', void: !open && !closed }[r.state];
    if (want === false) bad.push(`request ${r.id}: ${r.state}, but the wallet disagrees`); if (want === undefined) bad.push(`request ${r.id}: stopped half way (${r.state}), repeat the last step`);
    if (r.state === 'approved') (promised[r.month] ||= {})[r.id] = r.tenge;
  }
  for (const [uid, s] of Object.entries(W)) for (const id of Object.keys(s.open)) if (!all.some(r => r.id === id && r.uid === uid)) bad.push(`hold ${id}: no request`);
  for (const k of await keys(`b/${w}/`)) { const m = k.slice(-7), o = await get(k), p = promised[m] || {}; for (const id of new Set([...Object.keys(o), ...Object.keys(p)])) if (o[id] !== p[id]) bad.push(`${m}: academy total differs for request ${id}`); if (T.enabled && sum(o) > T.academyMonthMax) bad.push(`${m}: over the academy limit`); }
  return bad;
}
