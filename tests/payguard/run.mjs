// node tests/payguard/run.mjs — synthetic data only
import assert from 'node:assert/strict';
import { refuseNew, refuseDoc, fullyPaid } from '../../netlify/lib/payguard.mjs';
let ok = 0; const t = (name, f) => { f(); ok++; console.log('ok -', name); };
const paid = { due: 1000, disc: 200, paid: 800, m: 'Cash', d: '2099-01-05', s: 'Paid' }, part = { due: 1000, disc: 0, paid: 400, s: 'Partial' }, none = { due: 1000, disc: 0, paid: 0, s: 'Pending' };
t('fully paid month is detected', () => { assert.equal(fullyPaid(paid), true); assert.equal(fullyPaid(part), false); assert.equal(fullyPaid(none), false); });
t('bot: second payment on a fully paid month is refused, with the first payment shown', () => assert.match(refuseNew(paid, 800), /already paid in full: 800 ₸ on 05\.01 \(Cash\)/));
t('bot: first payment on an unpaid month is allowed', () => assert.equal(refuseNew(none, 1000), null));
t('bot: the rest of a part payment is allowed', () => assert.equal(refuseNew(part, 600), null));
t('bot: more than is owed is refused', () => assert.match(refuseNew(part, 1000), /more than is still owed \(600 ₸/));
t('bot: no row yet is allowed (fee from earlier months)', () => assert.equal(refuseNew(null, 1000), null));
const before = { rows: { a: paid, b: part, c: none } };
t('dashboard: duplicate on a fully paid row is refused', () => { const r = refuseDoc(before, { rows: { ...before.rows, a: { ...paid, paid: 1600 } } }); assert.deepEqual(r.map(x => x.sid), ['a']); });
t('dashboard: completing a part payment is allowed', () => assert.deepEqual(refuseDoc(before, { rows: { ...before.rows, b: { ...part, paid: 1000, s: 'Paid' } } }), []));
t('dashboard: paying past the fee is refused', () => assert.deepEqual(refuseDoc(before, { rows: { ...before.rows, c: { ...none, paid: 1500 } } }).map(x => x.sid), ['c']));
t('dashboard: raising the fee and paying it in the same save is allowed', () => assert.deepEqual(refuseDoc(before, { rows: { ...before.rows, c: { ...none, due: 1500, paid: 1500 } } }), []));
t('dashboard: edits that do not raise a payment pass (notes, reversals, new rows)', () => {
  assert.deepEqual(refuseDoc(before, { rows: { ...before.rows, a: { ...paid, note: 'x' }, b: { ...part, paid: 0 }, d: { due: 500, paid: 500 } } }), []);
});
console.log(`\n${ok} passed`);
