// "📊 Income & expenses" in the staff bot (the director only, 30 Nov 2026): the month's money from IF Admin —
// income (tuition paid on the month's payment rows, as IF Admin and the payroll count it) by method, what is still owed,
// expenses by category, and the balance; the month's expense list; and ➕ Add expense (category → amount → note →
// how it was paid), saved in IF Admin → Expenses. The last expense added can be undone.
//   callbacks: fy[:YYYY-MM] (summary) · fl:<YYYY-MM> (expense list) · fa (add: categories) · fc:<i> (category picked)
//              fp:<K|C|D|B> (paid how → save) · fu (undo the last one) · fx (close)
//   store "school": bot/mo/<chatId> (an expense being added) · bot/moundo/<chatId>
import { getStore } from '@netlify/blobs';
import { addItems, removeItems } from './expbook.mjs';
import { tg, tgSend, money, DIRECTOR_TID } from './bot-core.mjs';

const S = () => getStore({ name: 'school', consistency: 'strong' });
const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const coll = async c => (await A().get('c/' + c, { type: 'json' })) || {};
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay
const addM = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const mn = m => MON[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4);
const T = n => money(Math.round(n || 0)) || '₸0';
const METHOD = { K: 'Kaspi Transfer', C: 'Cash', D: 'Card', B: 'Bank transfer' };
const answer = (q, text, alert) => q.id ? tg('answerCallbackQuery', { callback_query_id: q.id, text, show_alert: !!alert }).catch(() => {}) : null;
const edit = (q, text, kb) => q.message?.message_id ? tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text, reply_markup: kb || { inline_keyboard: [] } }).catch(() => tgSend(q.message.chat.id, text, { reply_markup: kb })) : tgSend(q.message.chat.id, text, { reply_markup: kb });

export const MO_BUTTON = '📊 Income & expenses';
export const isMoData = d => /^(fy$|fy:|fl:|fa$|fc:|fp:|fu$|fx$)/.test(String(d || ''));
const isDirector = p => !!p && p.role === 'admin' && p.teacherId === DIRECTOR_TID;

const sumBy = (arr, key, val) => { const o = {}; for (const x of arr) { const k = key(x) || 'Other'; o[k] = (o[k] || 0) + val(x); } return Object.entries(o).sort((a, b) => b[1] - a[1]); };

async function summary(month) {
  const [P, E, St] = await Promise.all([coll('payments'), coll('expenses'), coll('students')]);
  const rows = Object.entries((P[month] || {}).rows || {}), items = Object.values((E[month] || {}).items || {}).filter(Boolean);
  const paid = rows.filter(([, r]) => +r.paid > 0), income = paid.reduce((a, [, r]) => a + (+r.paid || 0), 0);
  const owed = rows.map(([sid, r]) => [sid, Math.max(0, (+r.due || 0) - (+r.disc || 0) - (+r.paid || 0))]).filter(([sid, v]) => v > 0 && (St[sid] || {}).st !== 'withdrawn');
  const exp = items.reduce((a, i) => a + (+i.amt || 0), 0);
  const lines = [`📊 ${mn(month)} · IF Admin`, '',
    `💚 Income: ${T(income)} (${paid.length} payment${paid.length === 1 ? '' : 's'})`,
    ...sumBy(paid.map(x => x[1]), r => r.m, r => +r.paid || 0).map(([k, v]) => `   · ${k}: ${T(v)}`),
    `⏳ Still owed: ${T(owed.reduce((a, x) => a + x[1], 0))} (${owed.length} student${owed.length === 1 ? '' : 's'})`, '',
    `🔻 Expenses: ${T(exp)} (${items.length})`,
    ...sumBy(items, i => i.cat, i => +i.amt || 0).slice(0, 10).map(([k, v]) => `   · ${k}: ${T(v)}`), '',
    `${income - exp >= 0 ? '✅' : '⚠️'} Balance: ${income - exp < 0 ? '−' : ''}${T(Math.abs(income - exp))}`];
  return { text: lines.join('\n'), kb: { inline_keyboard: [
    [{ text: '📋 Expense list', callback_data: 'fl:' + month }, { text: '➕ Add expense', callback_data: 'fa' }],
    [{ text: '◀ ' + mn(addM(month, -1)), callback_data: 'fy:' + addM(month, -1) }, ...(month < today().slice(0, 7) ? [{ text: mn(addM(month, 1)) + ' ▶', callback_data: 'fy:' + addM(month, 1) }] : [])],
    [{ text: '✖ Close', callback_data: 'fx' }]] } };
}

async function expenseList(month) {
  const items = Object.values(((await coll('expenses'))[month] || {}).items || {}).filter(Boolean).sort((a, b) => String(b.d).localeCompare(String(a.d)));
  const L = items.slice(0, 60).map(i => `${String(i.d || '').slice(8)}.${String(i.d || '').slice(5, 7)} · ${T(i.amt)} · ${i.cat || 'Other'}${i.desc ? ' — ' + String(i.desc).slice(0, 50) : ''}${i.m ? ' (' + i.m + ')' : ''}`);
  return `📋 Expenses · ${mn(month)} (${items.length})\n\n${L.join('\n') || 'None yet.'}${items.length > 60 ? `\n… and ${items.length - 60} more in IF Admin` : ''}`.slice(0, 4000);
}

async function categories() {
  const E = await coll('expenses'), m0 = today().slice(0, 7), cnt = {};
  for (let i = 0; i < 4; i++) for (const it of Object.values((E[addM(m0, -i)] || {}).items || {})) if (it && it.cat) cnt[it.cat] = (cnt[it.cat] || 0) + 1;
  const list = Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  for (const c of ['Rent', 'Utilities', 'Salary', 'Marketing', 'Materials', 'Equipment', 'Other']) if (!list.includes(c)) list.push(c);
  return list.slice(0, 14);
}

export async function moCallback(q, p) {
  const data = String(q.data || ''), chatId = q.message?.chat?.id;
  if (!isDirector(p)) { await answer(q, 'Only the director can see the school’s money.', true); return true; }
  if (data === 'fx') { await S().delete('bot/mo/' + chatId).catch(() => {}); await answer(q, ''); await edit(q, '📊 Closed.'); return true; }
  if (data === 'fy' || data.startsWith('fy:')) {
    await answer(q, ''); const v = await summary(data.startsWith('fy:') ? data.slice(3) : today().slice(0, 7));
    if (q.id) await edit(q, v.text, v.kb); else await tgSend(chatId, v.text, { reply_markup: v.kb });
    return true;
  }
  if (data.startsWith('fl:')) { const m = data.slice(3); await answer(q, ''); await edit(q, await expenseList(m), { inline_keyboard: [[{ text: '↩ Back', callback_data: 'fy:' + m }, { text: '➕ Add expense', callback_data: 'fa' }]] }); return true; }
  if (data === 'fa') {
    await answer(q, ''); const C = await categories();
    await S().setJSON('bot/mo/' + chatId, { step: 'cat', cats: C, at: Date.now() });
    const rows = []; for (let i = 0; i < C.length; i += 2) rows.push(C.slice(i, i + 2).map((c, j) => ({ text: c, callback_data: 'fc:' + (i + j) })));
    rows.push([{ text: '✖ Cancel', callback_data: 'fx' }]);
    await edit(q, '➕ New expense (dated today) — which category?', { inline_keyboard: rows }); return true;
  }
  if (data.startsWith('fc:')) {
    const st = await S().get('bot/mo/' + chatId, { type: 'json' }); if (!st) { await answer(q, 'Start again.', true); return true; }
    st.cat = st.cats[+data.slice(3)] || 'Other'; st.step = 'amt'; st.at = Date.now(); await S().setJSON('bot/mo/' + chatId, st);
    await answer(q, ''); await tgSend(chatId, `➕ ${st.cat}: type the amount in tenge, e.g. 25000.`); return true;
  }
  if (data.startsWith('fp:')) {
    const st = await S().get('bot/mo/' + chatId, { type: 'json' }); if (!st || st.step !== 'how') { await answer(q, 'Start again.', true); return true; }
    const d = today(), em = d.slice(0, 7), op = `bot:${chatId}:${st.at}`; let r;   // the same press twice, or again after an error, is one expense
    try { [r] = await addItems([{ month: em, op, item: { amt: st.amt, cat: st.cat, d, desc: st.desc || '', fix: false, m: METHOD[data.slice(3)] || '' } }]); } catch (e) { console.error('expense', e.code, e.message); await answer(q, e.code === 'unsure' ? 'No answer from the storage. Press the same button again: it is never saved twice.' : 'Could not save. Press the button again.', true); return true; }
    await S().setJSON('bot/moundo/' + chatId, { m: r.month, id: r.id, item: r.item, at: Date.now() }); await S().delete('bot/mo/' + chatId).catch(() => {});
    await answer(q, 'Saved ✓');
    await edit(q, `✅ Expense saved in IF Admin: ${T(st.amt)} · ${st.cat}${st.desc ? ' — ' + st.desc : ''} · ${METHOD[data.slice(3)]} · ${d.slice(8)}.${d.slice(5, 7)}`, { inline_keyboard: [[{ text: '↩ Undo', callback_data: 'fu' }, { text: '📊 This month', callback_data: 'fy:' + em }]] });
    return true;
  }
  if (data === 'fu') {
    const u = await S().get('bot/moundo/' + chatId, { type: 'json' });
    if (!u || Date.now() - u.at > 24 * 3600e3) { await answer(q, 'Nothing to undo (only the last expense, within 24 hours).', true); return true; }
    if (!u.item) { await answer(q, 'This expense was saved before an update. Please remove it in IF Admin → Expenses.', true); return true; }
    let it; try { it = (await removeItems([{ month: u.m, id: u.id, item: u.item }])).removed ? u.item : null; } catch (e) { console.error('expense undo', e.code, e.message); await answer(q, e.code === 'stale' ? e.message : 'Could not undo. Please press Undo again.', true); return true; }
    await S().delete('bot/moundo/' + chatId).catch(() => {});
    await answer(q, 'Undone ✓'); await edit(q, it ? `↩ Removed: ${T(it.amt)} · ${it.cat}` : '↩ Nothing found.', { inline_keyboard: [[{ text: '📊 This month', callback_data: 'fy:' + u.m }]] });
    return true;
  }
  return false;
}

/** Typed answers while adding an expense (amount, then the note). Returns true if the message was used. */
export async function moText(chatId, text) {
  const st = await S().get('bot/mo/' + chatId, { type: 'json' });
  if (!st || Date.now() - (st.at || 0) > 3600e3 || !['amt', 'desc'].includes(st.step)) return false;
  if (st.step === 'amt') {
    const m = String(text || '').replace(/[\s ,₸тг.]/gi, '').match(/^(\d{2,9})$/);
    if (!m) { await tgSend(chatId, 'Please type just the amount in tenge, e.g. 25000.', { reply_markup: { inline_keyboard: [[{ text: '✖ Cancel', callback_data: 'fx' }]] } }); return true; }
    st.amt = +m[1]; st.step = 'desc'; st.at = Date.now(); await S().setJSON('bot/mo/' + chatId, st);
    await tgSend(chatId, `${T(st.amt)} · ${st.cat}. Add a short note (what it was for), or send "-" for none.`); return true;
  }
  st.desc = String(text || '').trim() === '-' ? '' : String(text || '').trim().slice(0, 120); st.step = 'how'; st.at = Date.now(); await S().setJSON('bot/mo/' + chatId, st);
  await tgSend(chatId, `${T(st.amt)} · ${st.cat}${st.desc ? ' — ' + st.desc : ''}\nHow was it paid?`, { reply_markup: { inline_keyboard: [
    [{ text: '📲 Kaspi', callback_data: 'fp:K' }, { text: '💵 Cash', callback_data: 'fp:C' }], [{ text: '💳 Card', callback_data: 'fp:D' }, { text: '🏦 Bank transfer', callback_data: 'fp:B' }], [{ text: '✖ Cancel', callback_data: 'fx' }]] } });
  return true;
}
