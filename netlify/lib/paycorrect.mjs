// Silent correction of a paid amount that was typed too high (director only; the route is in functions/ifadmin-api.mjs).
// The money that came in was right, the number in IF Admin was not. So: the row gets the right amount, the old receipt stays in the list as superseded, and one
// corrected internal receipt takes its place, with the same payment date and method. No refund, no new payment, no message: this file sends nothing.
//
// Three documents change and the storage cannot save them together. So the change is written down first (rcpt/fix/<student>~<month>), and while that note
// exists settle() issues, cancels and sends nothing for the row. The payment row is saved last and decides: its permanent id is there → the correction
// happened and is completed; it is not → everything is put back. Whoever comes next (a repeat, the 15-minute check) ends a correction that was cut off.
//   store "school": rcpt/fix/<sid>~<month> → begun, not ended · rcpt/fixed/<id> → done (for repeats and as a record)
// Tests: tests/qa/receipt-correction/README.md
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';
import { addOp, changePayments, hasOp, payError, putRow, readPayments, rowOf, same } from './paybook.mjs';
import { base, changeList, covered, details, listAll, lock, makePdf, nextNo, openFix, unlock } from './payreceipt.mjs';

const S = () => getStore({ name: 'school', consistency: 'strong' });
const R = () => getStore({ name: 'receipts', consistency: 'strong' });
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay
const SEEN = ['paid', 'due', 'disc', 'd', 'm', 's'], NUM = ['paid', 'due', 'disc'];
const view = r => Object.fromEntries(SEEN.map(k => [k, NUM.includes(k) ? +r[k] || 0 : r[k] || '']));
const op = J => 'silentfix:' + J.id, fixKey = J => `rcpt/fix/${J.sid}~${J.month}`;
const live = (L, sid, month) => L.filter(x => x.sid === sid && x.month === month && !x.void);
const okIds = (sid, month) => /^[\w-]{1,60}$/.test(String(sid || '')) && /^\d{4}-(0[1-9]|1[0-2])$/.test(String(month || ''));
const no = (error, message, more) => ({ error, message, ...more });

/** Why this row cannot be corrected this way, or null. */
function problem(row, B, L, sid, month) {
  if (!row) return no('no-row', 'There is no payment row for this student and month.');
  const v = view(row), l = live(L, sid, month);
  if (v.s !== 'Paid' || !(v.paid > 0)) return no('not-paid', 'This row is not marked Paid.');
  if (+(B[month] || {})[sid]) return no('older', 'This payment is older than the receipt system and has no receipt to correct.');
  if (l.length !== 1) return no('receipts', `This row has ${l.length} valid receipts. This correction needs exactly one.`);
  if (l[0].amount !== v.paid || covered(B, L, sid, month) !== v.paid) return no('receipt-amount', 'The receipt and the row do not show the same amount.');
  if ((l[0].method || '') !== v.m || (l[0].payDate || '') !== v.d) return no('receipt-details', 'The receipt and the row do not show the same payment date and method.');
  return null;
}
/** What is there now and what would be saved (reads only). */
export async function lookAt(sid, month) {
  if (!okIds(sid, month)) return no('bad', 'Student ID or month is not right.');
  const [P, L, open] = await Promise.all([readPayments(), listAll(), openFix(sid + '~' + month)]), row = rowOf(P, month, sid);
  if (open) return no('unfinished', 'An earlier correction of this row is not finished. Send it again, or wait 15 minutes.');
  const bad = problem(row, await S().get('rcpt/base', { type: 'json' }) || {}, L, sid, month); if (bad) return bad;
  const seen = view(row), to = seen.due - seen.disc;
  if (!(to > 0 && to < seen.paid)) return no('fee', 'The paid amount is not higher than the fee less the discount. Correct the fee first, or there is nothing to correct.', { seen });
  return { ok: true, seen, receipt: live(L, sid, month)[0].no, paid: to, name: (await details(sid, month, P)).name };
}

/* ---- the two halves, and how they are taken back ---- */
const applyList = J => changeList(L => {
  if (L.some(x => x.no === J.rec.no)) return false;
  const old = L.find(x => x.no === J.old), l = live(L, J.sid, J.month);
  if (!old || l.length !== 1 || l[0] !== old || old.amount !== J.before.paid) throw payError('stale', 'The receipt changed in the meantime.');
  Object.assign(old, { void: J.at, superseded: true, replacedBy: J.rec.no, voidQuiet: true, voidReason: J.reason, voidBy: J.by }); L.push(J.rec);
});
const revertList = (J, fence) => changeList(L => {
  const i = L.findIndex(x => x.no === J.rec.no), old = L.find(x => x.no === J.old); if (i < 0 && (!fence || !old || old.undone === J.at)) return false;
  if (i >= 0) L.splice(i, 1);
  if (old && old.replacedBy === J.rec.no) for (const k of ['void', 'superseded', 'replacedBy', 'voidQuiet', 'voidReason', 'voidBy']) delete old[k];
  if (old && fence) old.undone = J.at;   // the list is now different, so a save that got no answer cannot arrive later
});
async function complete(J) {
  await applyList(J);
  await S().setJSON('rcpt/fixed/' + J.id, { id: J.id, ask: J.ask, sid: J.sid, month: J.month, at: J.at, by: J.by, uid: J.uid, reason: J.reason, was: view(J.before), now: view(J.after), receipt: { old: J.old, new: J.rec.no } });
  await S().delete(fixKey(J)); return true;
}
/** Ends a correction that has begun: true = it happened, false = everything is as before. fence: a save may still be under way without an answer. */
async function end(J, fence = true) {
  let done = false;
  if (fence) {   // looks and closes the door in one step: after this the unanswered save of the row cannot arrive any more
    await changePayments(P => { const row = rowOf(P, J.month, J.sid); done = hasOp(row, op(J)); const mark = 'undone:' + J.id + ':' + J.at; if (done || !row || hasOp(row, mark)) return { skip: true }; addOp(row, mark); });
  }
  if (done) return complete(J);
  await revertList(J, fence); await R().delete('pdf/' + J.rec.no).catch(() => {}); await S().delete(fixKey(J)); return false;
}
/** For settle(), which already has the lock. False: it could not be ended now, leave the row alone. */
export async function finishFix(key) { try { const J = await openFix(key); if (J) await end(J); return true; } catch (e) { console.error('silent correction still open', e.message); return false; } }

/** q: { id, sid, month, receipt, seen: {paid, due, disc, d, m, s}, paid, reason }. id: made once by the page; the same request sent twice is done once. */
export async function silentCorrect(q, { uid = '', by = 'Director' } = {}) {
  const reason = String(q?.reason || '').trim();
  if (!q || !okIds(q.sid, q.month) || !/^[\w-]{16,64}$/.test(String(q.id || '')) || !/^IF-\d{4}-\d{4,}$/.test(String(q.receipt || '')) || !Number.isInteger(q.paid) || q.paid < 1) return no('bad', 'The request is not complete.');
  if (!q.seen || typeof q.seen !== 'object' || SEEN.some(k => !(k in q.seen))) return no('bad', 'The request does not say what was on the screen.');
  if (reason.length < 10 || reason.length > 300) return no('bad', 'Write the reason (10 to 300 characters).');
  const { sid, month, id } = q, key = sid + '~' + month, seen = view(q.seen);
  const ask = createHash('sha256').update(JSON.stringify([sid, month, q.receipt, seen, q.paid, reason])).digest('hex');
  let locked = false, begun = false, J = null;
  try {
    locked = await lock(key); if (!locked) return no('busy', 'Somebody is saving this payment at the moment. Nothing was changed. Try again.');
    const open = await openFix(key); if (open) { J = open; begun = true; await end(open); J = null; begun = false; }
    const done = await S().get('rcpt/fixed/' + id, { type: 'json' });
    if (done) return done.ask === ask ? { ok: true, already: true, was: done.was, now: done.now, receipt: done.receipt } : no('id-used', 'This request number belongs to another correction.');
    const P = await readPayments(), B = await base(P), L = await listAll(), row = rowOf(P, month, sid);
    if (!row || !same(view(row), seen)) return no('stale', 'The payment changed after you looked at it. Nothing was changed. Look again.', row ? { seen: view(row) } : {});
    const bad = problem(row, B, L, sid, month); if (bad) return bad;
    const old = live(L, sid, month)[0]; if (old.no !== q.receipt) return no('stale', 'The receipt changed after you looked at it. Nothing was changed. Look again.');
    if (q.paid >= seen.paid) return no('amount', 'The correct amount must be lower than the recorded one. A new payment is not entered here.');
    if (q.paid !== seen.due - seen.disc) return no('fee', 'The correct amount must be the fee less the discount.');

    // the corrected receipt, ready but not in the list yet
    const at = new Date().toISOString(), d = await details(sid, month, P), n = await nextNo(), lessons = +old.lessons || +row.lessons || 0;
    const rec = { no: n, sid, month, amount: q.paid, method: old.method || '', payDate: old.payDate, date: today(), name: d.name, at, by, corrects: old.no, internal: true, sent: 0, ...(lessons ? { lessons } : {}) };
    const after = { ...structuredClone(row), paid: q.paid };
    after.audit = [...(Array.isArray(row.audit) ? row.audit : []), { at, by, uid, reason, id, was: seen, now: view(after), receipt: { old: old.no, new: n }, silent: true }];
    J = { id, ask, sid, month, at, by, uid, reason, old: old.no, rec, before: row, after }; addOp(after, op(J));
    await R().set('pdf/' + n, await makePdf({ ...rec, group: d.group, fee: seen.due, disc: seen.disc, paidTotal: q.paid }), { metadata: { type: 'application/pdf' } });
    begun = true; if ((await S().setJSON(fixKey(J), J, { onlyIfNew: true }))?.modified !== true) { await R().delete('pdf/' + n).catch(() => {}); J = null; return no('busy', 'Another correction of this row has begun. Nothing was changed.'); }

    await applyList(J);
    await changePayments(N => { const now = rowOf(N, month, sid); if (hasOp(now, op(J))) return { skip: true }; if (!same(now, row)) throw payError('stale', 'The payment changed in the meantime.'); putRow(N, month, sid, structuredClone(after)); });
    await complete(J);
    return { ok: true, was: seen, now: view(after), receipt: { old: old.no, new: n } };
  } catch (e) {
    console.error('silent correction', e.code || '', e.message);
    if (!J || !begun) { if (J) await R().delete('pdf/' + J.rec.no).catch(() => {}); return no('failed', 'It could not be saved. Nothing was changed.'); }
    try {
      if (await end(J, !['stale', 'busy'].includes(e.code))) return { ok: true, was: view(J.before), now: view(J.after), receipt: { old: J.old, new: J.rec.no } };
      return e.code === 'stale' ? no('stale', 'The payment changed in the meantime. Nothing was changed. Look again.') : no('failed', 'It could not be saved. Everything is as before.');
    } catch (x) { console.error('silent correction open', x.message); return no('unfinished', 'The storage did not answer. No message goes out for this payment until this is finished. Send the same request again.'); }
  } finally { if (locked) await unlock(key); }
}
