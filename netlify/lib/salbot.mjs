// "💰 Pay salaries" in the staff bot (the director only): the month's pay for every member of staff, worked out by the
// payroll (lib/payroll.mjs: lessons taught, covers, deductions, the manager's and SMM's fixed pay), what has been paid
// out already and what is left. Pick a person, tap how it was paid (Kaspi, cash, card) for what is left or type another
// amount. Each payout is saved as a "Salary" expense in IF Admin; the person gets a short Telegram message with the amount, the
// manager only that it was paid (no amount or method: she never sees staff pay, director 24 Dec 2026).
// The last payout can be undone from the same message. Amounts are never in this public repo; they come from the store.
//   callbacks: sa[:YYYY-MM] (list) · sp:<YYYY-MM>:<key> (person) · sm:<YYYY-MM>:<key>:<K|C|D>[:amount] (paid)
//              so:<YYYY-MM>:<key> (type an amount) · su (undo the last one) · sx (close)
//   key: the teacher id (t-…), or u~<uid> for staff with fixed pay only
//   store "school": salpaid/<YYYY-MM> [{id, key, name, amount, method, date, by, op, exp, item}] · bot/sal/<chatId> · bot/salundo/<chatId>
import { getStore } from '@netlify/blobs';
import { payError } from './paybook.mjs';
import { addItems, changeSalaries, readExpenses, removeItems } from './expbook.mjs';
import { tg, tgSend, money, getLinks, getProfile, DIRECTOR_TID } from './bot-core.mjs';

const S = () => getStore({ name: 'school', consistency: 'strong' });
const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay
const addM = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON_RU = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const mn = m => MON[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4);
const METHOD = { K: 'Kaspi Transfer', C: 'Cash', D: 'Card' };
const ICON = { K: '📲 Kaspi', C: '💵 Cash', D: '💳 Card' };
const DUTY = { manager: 'Manager', smm: 'SMM' };
const answer = (q, text, alert) => tg('answerCallbackQuery', { callback_query_id: q.id, text, show_alert: !!alert }).catch(() => {});
const edit = (q, text, markup) => q.message && q.message.message_id ? tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text, reply_markup: markup || { inline_keyboard: [] } }).catch(() => {}) : tgSend(q.message.chat.id, text, { reply_markup: markup || { inline_keyboard: [] } });

export const SAL_BUTTON = '💰 Pay salaries';
export const isSalData = d => /^(sa$|sa:|sp:|sm:|so:|su$|sx$)/.test(String(d || ''));
export const isDirector = p => !!p && p.role === 'admin' && p.teacherId === DIRECTOR_TID;
/** The month to pay: the last month until the 25th, then this month (staff are paid at the end of the month). */
export const payMonth = () => { const t = today(); return +t.slice(8) >= 25 ? t.slice(0, 7) : addM(t.slice(0, 7), -1); };

const paidList = async m => (await S().get('salpaid/' + m, { type: 'json' })) || [];

/** Everyone to pay this month: [{key, name, role, due, items, lessons, hours}] (the director himself is left out). */
export async function staffDue(month) {
  const { payroll } = await import('./payroll.mjs');
  const P = await payroll(month), out = new Map();
  for (const T of P.teachers) {
    if (T.teacherId === DIRECTOR_TID || T.salary) continue;
    out.set(T.teacherId, { key: T.teacherId, name: T.name, role: T.own ? 'Teacher (own pay arrangement)' : 'Teacher', due: T.own ? 0 : Math.round(T.total || 0), own: !!T.own, lessons: T.lessons, hours: T.hours, missed: T.items.filter(x => x.kind === 'missed').length, unrec: T.items.filter(x => x.kind === 'unrecorded').length });
  }
  for (const f of P.fixed || []) {
    if (f.teacherId === DIRECTOR_TID) continue;
    const key = f.teacherId || 'u~' + f.uid, x = out.get(key);
    if (x) { x.due += Math.round(f.total || 0); x.role += ' + ' + (DUTY[f.duty] || f.duty); x.fixed = f.total; }
    else out.set(key, { key, name: f.name, role: DUTY[f.duty] || f.duty, due: Math.round(f.total || 0), fixed: f.total, uid: f.uid });
  }
  const paid = await paidList(month);
  // salaries entered straight in IF Admin → Expenses (staff set, a salary category) count as paid too, by name
  const [E, Staff] = await Promise.all(['expenses', 'staff'].map(async c => (await A().get('c/' + c, { type: 'json' })) || {}));
  const fromBot = new Set(paid.map(y => y.exp)), byName = {};
  for (const [id, i] of Object.entries(((E[month] || {}).items) || {})) {
    if (!i || fromBot.has(id) || !/salar/i.test(i.cat || '') || !i.staff || !Staff[i.staff]) continue;
    const n = String(Staff[i.staff].n || '').trim().toLowerCase(); byName[n] = (byName[n] || 0) + (+i.amt || 0);
  }
  const extra = name => byName[String(name || '').trim().toLowerCase()] || 0;
  const dT = P.teachers.find(T => T.teacherId === DIRECTOR_TID && T.salary);
  const director = dT ? { due: Math.round(dT.total || 0), received: extra(dT.name), short: Math.round(dT.salary.short || 0) } : null;
  return { from: P.from, to: P.to, director, list: [...out.values()].map(x => { const p = paid.filter(y => y.key === x.key).reduce((a, y) => a + y.amount, 0) + extra(x.name); return { ...x, paid: p, left: Math.max(0, x.due - p) }; }).sort((a, b) => b.due - a.due || a.name.localeCompare(b.name)) };
}

async function listView(month) {
  const D = await staffDue(month), tot = D.list.reduce((a, x) => a + x.due, 0), paid = D.list.reduce((a, x) => a + x.paid, 0);
  const rows = D.list.map(x => [{ text: `${x.left ? (x.paid ? '◐' : '○') : '✅'} ${x.name} · ${x.left ? money(x.left) : 'paid'}`.slice(0, 60), callback_data: `sp:${month}:${x.key}` }]);
  rows.push([{ text: '◀ ' + mn(addM(month, -1)), callback_data: 'sa:' + addM(month, -1) }, { text: mn(addM(month, 1)) + ' ▶', callback_data: 'sa:' + addM(month, 1) }]);
  rows.push([{ text: '✖ Close', callback_data: 'sx' }]);
  const fd = d => d.slice(8) + '.' + d.slice(5, 7);
  const d = D.director, me = d ? `\n👤 Your pay: ${money(d.due) || '₸0'} · received ${money(d.received) || '₸0'}` + (d.received < d.due ? `\n⚠️ You are underpaid by ${money(d.due - d.received)}${d.short > 0 ? ` (${money(d.short)} of it not covered by the month's income yet)` : ''}` : '\n✅ You are paid in full.') + '\n' : '';
  return { text: `💰 Salaries · ${mn(month)} (lessons ${fd(D.from)}–${fd(D.to)})${me}\nStaff — to pay ${money(tot) || '₸0'} · paid ${money(paid) || '₸0'} · left ${money(Math.max(0, tot - paid)) || '₸0'}\n○ not paid · ◐ part paid · ✅ paid\nWho did you pay?`, kb: { inline_keyboard: rows } };
}

async function personView(month, key) {
  const D = await staffDue(month), x = D.list.find(y => y.key === key);
  if (!x) return { text: 'This person has no pay for ' + mn(month) + '.', kb: { inline_keyboard: [[{ text: '↩ Back', callback_data: 'sa:' + month }]] } };
  const paid = (await paidList(month)).filter(y => y.key === key);
  const lines = [`💰 ${x.name} · ${x.role}`, mn(month),
    x.lessons != null ? `${x.lessons} lessons · ${x.hours} h${x.missed ? ` · ${x.missed} missed (not paid)` : ''}${x.unrec ? ` · ⚠️ ${x.unrec} not recorded yet` : ''}` : '',
    x.own ? 'Own pay arrangement: the amount is not calculated. Type what you paid.' : `Salary: ${money(x.due) || '₸0'}${x.fixed && x.lessons != null ? ` (incl. ${money(x.fixed)} fixed)` : ''}`,
    ...paid.map(y => `✓ ${money(y.amount)} paid ${y.date.slice(8)}.${y.date.slice(5, 7)} (${y.method})`),
    x.left ? `Left to pay: ${money(x.left)}` : (x.due ? '✅ Paid in full.' : '')].filter(Boolean);
  const k = `${month}:${key}`, rows = [];
  if (x.left) rows.push(['K', 'C'].map(c => ({ text: `${ICON[c]} · ${money(x.left)}`, callback_data: `sm:${k}:${c}` })), [{ text: `${ICON.D} · ${money(x.left)}`, callback_data: `sm:${k}:D` }]);
  rows.push([{ text: '✍️ Another amount', callback_data: `so:${k}` }]);
  rows.push([{ text: '↩ Back to the list', callback_data: 'sa:' + month }, { text: '✖ Close', callback_data: 'sx' }]);
  return { text: lines.join('\n') + (x.left ? '\n\nHow did you pay it? (dated today)' : ''), kb: { inline_keyboard: rows }, x };
}

/** Save a payout: the salpaid list, then a "Salary" expense in IF Admin. op: the permanent id of this press. Pressed twice, or again after an error, it is one
    payout: a payout whose expense is still missing (no exp) is finished, not repeated. paid: what the list said was paid before; if that has changed, nothing is
    saved. → { rec, done } (done: an earlier press saved it, so nobody is told again) */
async function save(month, x, code, amount, by, op, paid) {
  const d = today(), em = d.slice(0, 7), sum = L => L.filter(y => y.key === x.key).reduce((a, y) => a + y.amount, 0); let rec;
  await changeSalaries(month, L => {
    rec = L.find(y => y.op === op) || null; if (rec) return { skip: true };
    if (sum(L) !== paid) throw payError('stale', 'Another payout to this person was saved a moment ago. Open the list again.');
    rec = { id: 'sp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), key: x.key, name: x.name, amount, method: METHOD[code] || '', date: d, by, expMonth: em, at: new Date().toISOString(), op }; L.push(rec); return {};
  });
  return finish(month, rec);
}
async function finish(month, rec) {
  if (rec.exp) return { rec, done: true };
  const [e] = await addItems([{ month: rec.expMonth, op: 'sal:' + rec.id, item: { amt: rec.amount, cat: 'Salary', d: rec.date, desc: `${rec.name} · ${mn(month)} salary`, fix: false, m: rec.method } }]);
  let now = null, done = false;
  await changeSalaries(month, L => { now = L.find(y => y.id === rec.id) || null; done = !now || !!now.exp; if (done) return { skip: true }; now.exp = e.id; now.item = e.item; return {}; });
  if (!now) await removeItems([e]).catch(x => console.error('salary: undone meanwhile', x.message));   // undone while it was being saved
  return { rec: now || rec, done };
}

/** The person's own Telegram chat(s), to tell them the salary was paid. */
/** The manager's Telegram chats (staff with manager rights who are not the director). */
async function managerChats() {
  const links = await getLinks(), out = new Set();
  for (const [u, l] of Object.entries(links)) {
    if (!l?.chatId || u.startsWith('sid:') || u.startsWith('tid:')) continue;
    const p = await getProfile(u).catch(() => null); if (p && p.manager && !isDirector(p)) out.add(l.chatId);
  }
  return [...out];
}
async function chatsOf(key) {
  const links = await getLinks(), out = new Set();
  for (const [u, l] of Object.entries(links)) {
    if (!l?.chatId) continue;
    if (key.startsWith('u~')) { if (u === key.slice(2)) out.add(l.chatId); continue; }
    if (u === 'tid:' + key) { out.add(l.chatId); continue; }
    if (u.startsWith('sid:') || u.startsWith('tid:')) continue;
    const p = await getProfile(u).catch(() => null); if (p?.teacherId === key) out.add(l.chatId);
  }
  return [...out];
}

export async function salCallback(q, p) {
  const data = String(q.data || ''), chatId = q.message?.chat?.id, by = (p.name || 'Director');
  if (!isDirector(p)) { await answer(q, 'Only the director can record salaries.', true); return true; }
  if (data === 'sx') { await S().delete('bot/sal/' + chatId).catch(() => {}); await answer(q, ''); await edit(q, '💰 Closed.'); return true; }
  if (data === 'sa' || data.startsWith('sa:')) {
    await answer(q, ''); const m = data.startsWith('sa:') ? data.slice(3) : payMonth(), v = await listView(m);
    if (data === 'sa') await tgSend(chatId, v.text, { reply_markup: v.kb }); else await edit(q, v.text, v.kb);
    return true;
  }
  if (data.startsWith('sp:')) { const [, m, key] = data.split(':'); await answer(q, ''); const v = await personView(m, key); await edit(q, v.text, v.kb); return true; }
  if (data.startsWith('so:')) {
    const [, m, key] = data.split(':'); await answer(q, '');
    await S().setJSON('bot/sal/' + chatId, { month: m, key, awaiting: true, at: Date.now() });
    await tgSend(chatId, '✍️ Type the amount you paid, e.g. 150000.'); return true;
  }
  if (data.startsWith('sm:')) {
    const [, m, key, code, amt] = data.split(':');
    const before = (await paidList(m)).filter(y => y.key === key), paid = before.reduce((a, y) => a + y.amount, 0), half = before.find(y => y.op && !y.exp);
    const op = `${chatId}:${q.message?.message_id || q.id}:${data}` + (amt ? '' : ':' + paid);   // the same message can offer "what is left" again later
    const v = await personView(m, key), x = v.x, amount = amt ? +amt : half ? half.amount : x && x.left;
    if (!x) { await answer(q, 'Not found.', true); return true; }
    if (!(amount > 0)) { await answer(q, 'Nothing left to pay. Use "Another amount" to add more.', true); return true; }
    try {
      const { rec, done } = half ? await finish(m, half) : await save(m, x, code, amount, by, op, paid);
      if (done) { await answer(q, 'Already saved ✓'); return true; }   // the other press tells everybody
      await S().setJSON('bot/salundo/' + chatId, { month: m, id: rec.id, at: Date.now() });
      await answer(q, 'Saved ✓');
      let told = 0;
      for (const c of await chatsOf(key)) { try { await tgSend(c, `💰 Your salary for ${mn(m)}: ${money(amount)} paid by ${rec.method.toLowerCase()} (${rec.date.slice(8)}.${rec.date.slice(5, 7)}).\n💰 Зарплата за ${MON_RU[+m.slice(5, 7) - 1]}: ${money(amount)} выплачена.\nThank you for your work! — IF Academy`); told++; } catch (e) { console.error('salary tell', e.message); } }
      try {   // the manager is told of every payout (not twice when the payout is her own)
        const own = new Set(await chatsOf(key));
        for (const c of await managerChats()) if (!own.has(c)) await tgSend(c, `💰 Salary paid: ${x.name} · ${mn(m)} (${rec.date.slice(8)}.${rec.date.slice(5, 7)}).`).catch(() => {});   // the manager is told it is paid, never the amount (director, 24 Dec 2026)
      } catch (e) { console.error('salary: tell manager', e.message); }
      const left = Math.max(0, x.left - amount);
      await edit(q, `✅ ${x.name} · ${mn(m)}: ${money(amount)} by ${rec.method} recorded.\n${left ? 'Still to pay: ' + money(left) : 'Paid in full.'}\nSaved in IF Admin as a Salary expense.\n${told ? `${x.name.split(' ')[0]} was told on Telegram.` : `${x.name.split(' ')[0]} has no Telegram connected: not told.`}`,
        { inline_keyboard: [[{ text: '↩ Undo', callback_data: 'su' }, { text: '💰 Pay someone else', callback_data: 'sa:' + m }]] });
    } catch (e) { console.error('salary save', e.code, e.message); await answer(q, (e.code === 'stale' ? '' : 'Could not save. Press the same button again: it is never paid twice. ') + e.message.slice(0, 100), true); }
    return true;
  }
  if (data === 'su') {
    const u = await S().get('bot/salundo/' + chatId, { type: 'json' });
    if (!u || Date.now() - u.at > 24 * 3600e3) { await answer(q, 'Nothing to undo (only the last payout, within 24 hours).', true); return true; }
    let rec = (await paidList(u.month)).find(x => x.id === u.id), mine = false;
    if (rec) {
      try {   // the expense first: if somebody changed it since, nothing is undone. Then the list; only the press that takes it off the list tells anybody
        const it = rec.exp && (rec.item || Object.entries(((await readExpenses())[rec.expMonth] || {}).items || {}).filter(([id, i]) => id === rec.exp && i && i.cat === 'Salary' && +i.amt === rec.amount && String(i.desc || '').startsWith(rec.name)).map(x => x[1])[0]);
        if (it) await removeItems([{ month: rec.expMonth, id: rec.exp, item: it }]);
        await changeSalaries(u.month, L => { const i = L.findIndex(x => x.id === u.id); mine = i >= 0; if (!mine) return { skip: true }; L.splice(i, 1); return {}; });
      } catch (e) { console.error('salary undo', e.code, e.message); await answer(q, e.code === 'stale' ? e.message : 'Could not undo. Please press Undo again.', true); return true; }
      if (mine) for (const c of await chatsOf(rec.key)) await tgSend(c, `💰 Correction: the salary message for ${mn(u.month)} (${money(rec.amount)}) was sent by mistake. Please ignore it.`).catch(() => {});
    }
    await S().delete('bot/salundo/' + chatId).catch(() => {});
    await answer(q, 'Undone ✓'); await edit(q, `↩ Undone: ${rec ? rec.name + ' · ' + money(rec.amount) + ' removed (and the expense).' : 'nothing found.'}`, { inline_keyboard: [[{ text: SAL_BUTTON, callback_data: 'sa:' + u.month }]] });
    return true;
  }
  return false;
}

/** A typed amount after "✍️ Another amount". Returns true if the message was used. */
export async function salText(chatId, text) {
  const st = await S().get('bot/sal/' + chatId, { type: 'json' });
  if (!st || !st.awaiting || Date.now() - (st.at || 0) > 3600e3) return false;
  const m = String(text || '').replace(/[\s ,₸тг.]/gi, '').match(/^(\d{3,8})$/);
  if (!m) { await tgSend(chatId, 'Please type just the amount in tenge, e.g. 150000. Or press ✖ Close.', { reply_markup: { inline_keyboard: [[{ text: '✖ Close', callback_data: 'sx' }]] } }); return true; }
  const amt = +m[1]; await S().setJSON('bot/sal/' + chatId, { ...st, awaiting: false });
  const k = `${st.month}:${st.key}:`;
  await tgSend(chatId, `${money(amt)} for ${mn(st.month)} — how did you pay it?`, { reply_markup: { inline_keyboard: [
    [{ text: ICON.K, callback_data: `sm:${k}K:${amt}` }, { text: ICON.C, callback_data: `sm:${k}C:${amt}` }, { text: ICON.D, callback_data: `sm:${k}D:${amt}` }],
    [{ text: '✖ Cancel', callback_data: 'sx' }]] } });
  return true;
}
