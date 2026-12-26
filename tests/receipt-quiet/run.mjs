// node --import ./tests/receipt-quiet/register.mjs tests/receipt-quiet/run.mjs
// Synthetic data only: made-up IDs, names, receipt numbers and amounts.
import assert from 'node:assert/strict';
const fetched = []; globalThis.fetch = async (u) => { fetched.push(String(u)); return { ok: true, status: 200, json: async () => ({ ok: true, result: {} }) }; };
const sent = (globalThis.__sent = []);
const { getStore } = await import('@netlify/blobs');
const A = getStore({ name: 'ifadmin' }), S = getStore({ name: 'school' });
// months relative to today, so the 15-minute sweep looks at them
const local = new Date(Date.now() + 5 * 3600e3), cur = local.toISOString().slice(0, 7);
const prev = new Date(Date.UTC(+cur.slice(0, 4), +cur.slice(5, 7) - 2, 1)).toISOString().slice(0, 7);
const P = {
  [prev]: { rows: { stA: { due: 1000, paid: 1000, m: 'Transfer', d: cur + '-03', s: 'Paid', note: 'first entry' } } },
  [cur]: { rows: {
    stA: { due: 1000, paid: 1000, m: '', d: cur + '-01', dd: cur + '-10', s: 'Paid', note: 'second entry of the same payment' },
    stB: { due: 2000, paid: 2000, m: 'Cash', d: cur + '-02', s: 'Paid', note: 'unrelated' } } } };
await A.setJSON('c/payments', P); await A.setJSON('c/students', { stA: { n: 'Test Student A', g: 'g1' }, stB: { n: 'Test Student B', g: 'g2' } }); await A.setJSON('c/groups', {});
await S.setJSON('rcpt/base', { '2000-01': {} });
await S.setJSON('rcpt/list', [
  { no: 'IF-2099-0001', sid: 'stA', month: prev, amount: 1000 },
  { no: 'IF-2099-0002', sid: 'stA', month: cur, amount: 1000 },
  { no: 'IF-2099-0003', sid: 'stB', month: cur, amount: 2000 }]);
globalThis.__links = { 'sid:stA': { chatId: 1001, lang: 'ru' }, 'sid:stB': { chatId: 1002, lang: 'ru' } };
const R = await import('../../netlify/lib/payreceipt.mjs');
const list = async () => JSON.parse(await S.get('rcpt/list'));
const rows = async () => JSON.parse(await A.get('c/payments'));
const patch = { paid: 0, due: 1000, s: 'Pending', m: '', d: '', note: 'Duplicate of the earlier entry; reversed (test).' };
const base = { sid: 'stA', month: cur, nos: ['IF-2099-0002'], patch, reason: 'Duplicate entry (test)' };
let ok = 0; const t = async (name, f) => { await f(); ok++; console.log('ok -', name); };

await t('refuses when the row changed since it was checked', async () => {
  const r = await R.quietCorrect({ ...base, expect: { paid: 900 } });
  assert.equal(r.error, 'row changed since it was checked'); assert.equal((await rows())[cur].rows.stA.paid, 1000);
  assert.equal(await S.get(`rcpt/quiet/stA~${cur}`), null);
});
await t("refuses another student's receipt number", async () => {
  const r = await R.quietCorrect({ ...base, nos: ['IF-2099-0003'], expect: { paid: 1000 } }); assert.match(r.error, /do not belong/);
});
await t("refuses the previous month's receipt", async () => {
  const r = await R.quietCorrect({ ...base, nos: ['IF-2099-0001'], expect: { paid: 1000 } }); assert.match(r.error, /do not belong/);
});
await t('quiet correction: row patched with audit, receipt void with reason, nothing sent', async () => {
  const r = await R.quietCorrect({ ...base, expect: { paid: 1000, d: cur + '-01', m: '' } });
  assert.equal(r.ok, true, JSON.stringify(r));
  const row = (await rows())[cur].rows.stA;
  assert.equal(row.paid, 0); assert.equal(row.due, 1000); assert.equal(row.s, 'Pending'); assert.equal(row.d, ''); assert.equal(row.dd, cur + '-10');
  assert.deepEqual(row.audit[0].was, { paid: 1000, due: 1000, s: 'Paid', m: '', d: cur + '-01', dd: cur + '-10', note: 'second entry of the same payment' });
  const L = await list(), x = L.find(y => y.no === 'IF-2099-0002');
  assert.ok(x.void); assert.equal(x.voidQuiet, true); assert.equal(x.voidReason, 'Duplicate entry (test)'); assert.equal(x.amount, 1000);
  assert.equal(L.find(y => y.no === 'IF-2099-0001').void, undefined);
  assert.equal(sent.length, 0); assert.equal(fetched.length, 0);
});
await t('the 15-minute sweep afterwards sends nothing and issues nothing', async () => {
  const n = await R.sweep(50); assert.equal(n, 0); assert.equal(sent.length, 0); assert.equal(fetched.length, 0);
});
await t('running it again changes nothing (idempotent)', async () => {
  const before = await A.get('c/payments');
  const r = await R.quietCorrect({ ...base, expect: { paid: 1000 } }); assert.equal(r.already, true);
  assert.equal(await A.get('c/payments'), before); assert.equal(sent.length, 0);
});
await t('safety net: with only the marker written, settle() still cancels without a message', async () => {
  await S.setJSON('rcpt/list', [...(await list()), { no: 'IF-2099-0004', sid: 'stA', month: prev, amount: 500 }]);
  await S.setJSON(`rcpt/quiet/stA~${prev}`, { nos: ['IF-2099-0004'], reason: 'test', by: 'test' });
  const o = await R.settle('stA', prev); assert.deepEqual(o.voided.map(x => x.no), ['IF-2099-0004']); assert.equal(sent.length, 0);
  assert.equal((await list()).find(y => y.no === 'IF-2099-0001').void, undefined);
});
await t('a regular cancellation of an unrelated payment still sends its message (default unchanged)', async () => {
  const p = await rows(); p[cur].rows.stB.paid = 0; await A.setJSON('c/payments', p);
  const o = await R.settle('stB', cur); assert.deepEqual(o.voided.map(x => x.no), ['IF-2099-0003']);
  assert.equal(sent.length, 1); assert.equal(sent[0].chat_id, 1002); assert.match(sent[0].text, /IF-2099-0003/);
  assert.equal((await list()).find(y => y.no === 'IF-2099-0003').voidQuiet, undefined);
});
await t('receiptsFor lists the quietly cancelled receipt', async () => {
  const l = await R.receiptsFor('stA', cur); assert.equal(l.length, 1); assert.equal(l[0].voidQuiet, true);
});
console.log(`\n${ok} passed · messages in the quiet path: 0 · one message from the unrelated regular cancellation (expected)`);
