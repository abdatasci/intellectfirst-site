// "✏️ Record a payment" in the staff bot (director and manager): pick a student from who owes now or this week (or any
// student by group), see what is owed for the month, tap how it was paid (Kaspi, invoice, cash, card) for the full amount
// or type another amount. Saved in IF Admin payments like a payment entered on the website, which stops the reminders.
// A saved payment can be undone from the same message.
//   callbacks: py (start) · pg (groups) · pG:<gid> · pa:<sid>:<YYYY-MM> · pm:<sid>:<YYYY-MM>:<method>[:<amount>]
//              po:<sid>:<YYYY-MM> (type an amount) · pu (undo the last one) · px (close)
//              pf:<sid>:<YYYY-MM> (change the month's fee, e.g. a part month after excused absences)
//              pm:…:<amount>:s (another amount saved without a note; with no :s the bot first asks for a note, e.g. "6 lessons")
//              pr:<receipt no> (show me the receipt PDF) · pR:<sid>:<YYYY-MM> (send the receipt to the student again)
// Every saved payment gets a signed PDF receipt sent to the student by the bot (lib/payreceipt.mjs); Undo cancels it.
//   state:     school store bot/pay/<chatId> {sid, month, awaiting}, bot/payundo/<chatId> {sid, month, prev, row}
import { getStore } from '@netlify/blobs';
import { tg, tgSend, money } from './bot-core.mjs';
import { run } from './ifadmin-ai.mjs';
import { changeRow, payError, undoRows } from './paybook.mjs';
import { refuseNew } from './payguard.mjs';

const S = () => getStore({ name: 'school', consistency: 'strong' });
const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const coll = async c => (await A().get('c/' + c, { type: 'json' })) || {};
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay
const addM = (m, n) => { const d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)); return d.toISOString().slice(0, 7); };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const mn = m => MON[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4);
const METHOD = { K: 'Kaspi Transfer', I: 'Kaspi Invoice', C: 'Cash', D: 'Card' };
const ICON = { K: '📲 Kaspi transfer', I: '🧾 Kaspi invoice', C: '💵 Cash', D: '💳 Card' };
const answer = (q, text, alert) => tg('answerCallbackQuery', { callback_query_id: q.id, text, show_alert: !!alert }).catch(() => {});
const edit = (q, text, markup) => q.message && tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text, reply_markup: markup || { inline_keyboard: [] } }).catch(() => {});
const groupsOf = s => (s.gs && s.gs.length ? s.gs : [s.g]).filter(Boolean);
const owedOf = r => r ? Math.max(0, (+r.due || 0) - (+r.disc || 0) - (+r.paid || 0)) : 0;

export const PAY_BUTTON = [{ text: '✏️ Record a payment', callback_data: 'py' }];
export const isPayData = d => /^(py$|pg$|pG:|pa:|pm:|po:|pu$|px$|pr:|pR:|pf:)/.test(String(d || ''));

/** The month to record for a student: the earliest month (last 2 and next 1) with something still owed, else this month. */
function monthFor(P, sid) {
  const m0 = today().slice(0, 7);
  for (const m of [addM(m0, -1), m0, addM(m0, 1)]) { const r = ((P[m] || {}).rows || {})[sid]; if (r && owedOf(r) > 0 && (!r.dd || r.dd <= addM(m0, 1) + '-31')) return m; }
  return m0;
}

/** Who owes now (this and last month, due date passed or none) and who pays in the next 7 days. */
async function candidates() {
  const [St, P] = await Promise.all([coll('students'), coll('payments')]), t = today(), m0 = t.slice(0, 7), out = new Map();
  for (const m of [addM(m0, -1), m0, addM(m0, 1)]) for (const [sid, r] of Object.entries((P[m] || {}).rows || {})) {
    const s = St[sid]; if (!s || s.st !== 'active' || s.nofee || owedOf(r) <= 0 || out.has(sid)) continue;
    const when = r.dd || (m <= m0 ? m + '-01' : null); if (!when) continue;
    const days = Math.round((Date.parse(when) - Date.parse(t)) / 864e5); if (days > 7) continue;
    out.set(sid, { sid, month: m, n: s.n, amt: owedOf(r), when, late: days < 0 });
  }
  try {   // packages ending this week (no row yet for the new month)
    const { paymentsAhead } = await import('./paysoon.mjs');
    for (const it of await paymentsAhead(7)) for (const x of it.names) if (x.id && !x.paid && !out.has(x.id) && St[x.id]) out.set(x.id, { sid: x.id, month: it.date.slice(0, 7), n: x.n, amt: x.amt || 0, when: it.date, late: false });
  } catch (e) { console.error('pay candidates', e.message); }
  return [...out.values()].sort((a, b) => a.when.localeCompare(b.when) || a.n.localeCompare(b.n));
}

async function card(sid, month) {
  const [St, P, G] = await Promise.all([coll('students'), coll('payments'), coll('groups')]), s = St[sid];
  if (!s) return { text: 'This student is not in IF Admin.', kb: { inline_keyboard: [[{ text: '↩ Close', callback_data: 'px' }]] } };
  const r = ((P[month] || {}).rows || {})[sid], grp = groupsOf(s).map(g => (G[g] || {}).n || g).join(', ');
  let base = r; if (!base) for (let i = 1; i <= 6 && !base; i++) base = ((P[addM(month, -i)] || {}).rows || {})[sid];
  const fee = r ? +r.due || 0 : base ? +base.due || 0 : 0, disc = r ? +r.disc || 0 : 0, paid = r ? +r.paid || 0 : 0, owed = Math.max(0, fee - disc - paid);
  const lines = [`💳 ${s.n} · ${grp}`, `${mn(month)}${r && r.dd ? ' · due ' + r.dd.slice(8) + '.' + r.dd.slice(5, 7) : ''}`,
    `Fee ${money(fee)}${disc ? ' − discount ' + money(disc) : ''}${paid ? ` · paid ${money(paid)}${r.d ? ' on ' + r.d.slice(8) + '.' + r.d.slice(5, 7) : ''}${r.m ? ' (' + r.m + ')' : ''}` : ''}`,
    owed ? `Still to pay: ${money(owed)}` : (r ? '✅ Paid in full for this month.' : 'No payment row for this month yet (fee from earlier months).')];
  const k = `${sid}:${month}`, rows = [];
  if (owed) { rows.push([{ text: `${ICON.K} · ${money(owed)}`, callback_data: `pm:${k}:K` }, { text: `${ICON.C} · ${money(owed)}`, callback_data: `pm:${k}:C` }]); rows.push([{ text: ICON.I, callback_data: `pm:${k}:I` }, { text: ICON.D, callback_data: `pm:${k}:D` }]); }
  rows.push([{ text: '✍️ Another amount', callback_data: `po:${k}` }, ...(paid > 0 ? [{ text: '🧾 Resend receipt', callback_data: `pR:${k}` }] : [])]);
  rows.push([{ text: `💲 Change the fee (${money(fee) || '₸0'})`, callback_data: `pf:${k}` }]);
  rows.push([{ text: '◀ ' + mn(addM(month, -1)), callback_data: `pa:${sid}:${addM(month, -1)}` }, { text: mn(addM(month, 1)) + ' ▶', callback_data: `pa:${sid}:${addM(month, 1)}` }]);
  rows.push([{ text: '↩ Back to the list', callback_data: 'py' }, { text: '✖ Close', callback_data: 'px' }]);
  return { text: lines.join('\n') + (owed ? '\n\nHow was it paid? (the full amount, dated today)' : ''), kb: { inline_keyboard: rows }, owed };
}

/** op: the permanent id of this button or message, so that a second tap or a repeated message changes nothing. extra.owed: the amount shown as open. */
async function save(op, sid, month, code, amount, who, extra = {}) {
  const [students, groups] = await Promise.all([coll('students'), coll('groups')]);
  const o = await changeRow(month, sid, op, (payments, prev) => {
    if (extra.owed != null && prev && owedOf(prev) !== extra.owed) throw payError('stale', 'this month has just changed. Open the student again and check the amount.');
    if (!extra.director) { const no = refuseNew(prev, amount); if (no) throw payError('paid', no); }   // no double recording (director, 26.12.2026)
    const res = run({ students, groups, payments }, [{ op: 'payment', student: sid, month, ...(prev && +prev.paid > 0 ? { add_paid: amount } : { paid: amount }), method: METHOD[code] || 'Kaspi Transfer', date: today(), note: [extra.note, prev && prev.note, `Recorded in the bot by ${who}`].filter(Boolean).join(' · ').slice(0, 300) }]);
    if (!res.touched.has('payments')) throw new Error(res.lines.map(l => l.text).join('; ') || 'not saved');
    if (extra.lessons) payments[month].rows[sid].lessons = extra.lessons;   // shown on the receipt: "Tuition fee · 6 lessons"
  });
  return { ...o, name: students[sid]?.n || sid };
}

/** A typed note: "6 lessons", "6 уроков", "6" or free text. The number of lessons (if any) goes on the receipt. */
const parseNote = t => { const x = String(t || '').trim().slice(0, 200), m = x.match(/^(\d{1,2})(?:\s*(?:lessons?|уро\S*|занят\S*))?\b/i) || x.match(/(\d{1,2})\s*(?:lessons?|уро\S*|занят\S*)/i);
  return { note: /^\d{1,2}$/.test(x) ? `${x} lessons` : x, lessons: m ? +m[1] : 0 }; };
const NOTE_ASK = '📝 Add a note for this payment, e.g. "6 lessons" (the number of lessons it pays for goes on the receipt) — or tap Skip.';

/** After a payment is saved or undone: issue/cancel the receipt, say what happened. */
async function receiptFor(sid, month, by, chatId) {
  try {
    const { settle } = await import('./payreceipt.mjs'); const o = await settle(sid, month, { by, staffChat: chatId });
    if (o.issued[0]) { const r = o.issued[0]; return { no: r.no, line: r.sent ? `🧾 Receipt ${r.no} sent to the student's Telegram.` : `🧾 Receipt ${r.no}: no Telegram connected, the PDF is below to forward.` }; }
    if (o.voided.length) return { line: `🧾 Receipt ${o.voided.map(x => x.no).join(', ')} cancelled; the student was told.` };
    return { line: o.error ? '⚠️ The receipt could not be made: ' + o.error.slice(0, 120) : '' };
  } catch (e) { console.error('pay receipt', e.message); return { line: '⚠️ The receipt could not be made.' }; }
}

/** Inline buttons. Returns true when handled. */
export async function payCallback(q, p) {
  const data = String(q.data || ''), chatId = q.message?.chat?.id, who = (p.name || 'staff').split(' ')[0];
  if (data === 'px') { await S().delete(`bot/pay/${chatId}`).catch(() => {}); await answer(q, ''); await edit(q, '💳 Closed.'); return true; }
  if (data === 'py') {
    const list = await candidates(); await answer(q, '');
    const rows = list.slice(0, 24).map(x => [{ text: `${x.late ? '⚠️' : '📅'} ${x.when.slice(8)}.${x.when.slice(5, 7)} ${x.n}${x.amt ? ' · ' + money(x.amt) : ''}`.slice(0, 60), callback_data: `pa:${x.sid}:${x.month}` }]);
    rows.push([{ text: '🔎 Another student (by group)', callback_data: 'pg' }], [{ text: '✖ Close', callback_data: 'px' }]);
    await tgSend(chatId, `✏️ Record a payment — who paid?\n${list.length ? '⚠️ due already · 📅 due in the next 7 days' : 'Nobody owes now or this week.'}`, { reply_markup: { inline_keyboard: rows } });
    return true;
  }
  if (data === 'pg') {
    const [G, St] = await Promise.all([coll('groups'), coll('students')]); await answer(q, '');
    const gids = Object.keys(G).filter(g => Object.values(St).some(s => s.st === 'active' && groupsOf(s).includes(g))).sort((a, b) => String(G[a].n || a).localeCompare(String(G[b].n || b)));
    const rows = []; for (let i = 0; i < gids.length; i += 2) rows.push(gids.slice(i, i + 2).map(g => ({ text: String(G[g].n || g).slice(0, 30), callback_data: 'pG:' + g })));
    rows.push([{ text: '↩ Back', callback_data: 'py' }]);
    await edit(q, '🔎 Which group?', { inline_keyboard: rows }); return true;
  }
  if (data.startsWith('pG:')) {
    const g = data.slice(3), [St, P] = await Promise.all([coll('students'), coll('payments')]); await answer(q, '');
    const rows = Object.entries(St).filter(([, s]) => s.st === 'active' && groupsOf(s).includes(g)).sort((a, b) => a[1].n.localeCompare(b[1].n)).slice(0, 30).map(([sid, s]) => [{ text: s.n.slice(0, 40), callback_data: `pa:${sid}:${monthFor(P, sid)}` }]);
    rows.push([{ text: '↩ Groups', callback_data: 'pg' }]);
    await edit(q, '🔎 Which student?', { inline_keyboard: rows }); return true;
  }
  if (data.startsWith('pa:')) {
    const [, sid, month] = data.split(':'); await answer(q, ''); await S().delete(`bot/pay/${chatId}`).catch(() => {});
    const c = await card(sid, month); await edit(q, c.text, c.kb); return true;
  }
  if (data.startsWith('pf:')) {
    const [, sid, month] = data.split(':'); await answer(q, '');
    await S().setJSON(`bot/pay/${chatId}`, { sid, month, awaiting: true, fee: true, at: Date.now() });
    await tgSend(chatId, `💲 Type ${mn(month)}'s fee for this student, e.g. 80000 (or 53333 for a part month).`); return true;
  }
  if (data.startsWith('po:')) {
    const [, sid, month] = data.split(':'); await answer(q, '');
    await S().setJSON(`bot/pay/${chatId}`, { sid, month, awaiting: true, at: Date.now() });
    await tgSend(chatId, '✍️ Type the amount paid, e.g. 30000 or 45 000.'); return true;
  }
  if (data.startsWith('pm:')) {
    const [, sid, month, code, amt, skip] = data.split(':');
    if (amt && !skip) {   // another amount: ask for a note (e.g. the number of lessons) before saving
      await S().setJSON(`bot/pay/${chatId}`, { sid, month, code, amt: +amt, noteAsk: true, by: p.name || 'staff', dir: p.teacherId === 't-abdoulie', at: Date.now() }); await answer(q, '');
      await edit(q, `${money(+amt)} by ${METHOD[code]}.\n` + NOTE_ASK, { inline_keyboard: [[{ text: '⏭ Skip', callback_data: `pm:${sid}:${month}:${code}:${amt}:s` }, { text: '✖ Cancel', callback_data: 'px' }]] });
      return true;
    }
    await S().delete(`bot/pay/${chatId}`).catch(() => {});
    const c = amt ? null : await card(sid, month), amount = amt ? +amt : c.owed;
    if (!(amount > 0)) { await answer(q, 'Nothing to record: the month is already paid. Use "Another amount" to add more.', true); return true; }
    try {
      const r = await save(`bot:${chatId}:${q.message?.message_id || q.id}:${data}`, sid, month, code, amount, p.name || 'staff', { director: p.teacherId === 't-abdoulie', ...(c ? { owed: c.owed } : {}) });
      if (r.repeated) { await answer(q, 'Already saved ✓'); return true; }
      await S().setJSON(`bot/payundo/${chatId}`, { sid, month, prev: r.prev, row: r.row, at: Date.now() });
      await answer(q, 'Saved ✓');
      const okText = `✅ ${r.name} · ${mn(month)}: ${money(amount)} by ${METHOD[code]} recorded (${today().slice(8)}.${today().slice(5, 7)}).\nNow: paid ${money(r.row.paid)} of ${money((+r.row.due || 0) - (+r.row.disc || 0))} · ${r.row.s}.\nIt shows in IF Admin and stops the reminders.`;
      const kb = rn => ({ inline_keyboard: [[{ text: '↩ Undo', callback_data: 'pu' }, { text: '✏️ Record another', callback_data: 'py' }], ...(rn ? [[{ text: '📄 See the receipt', callback_data: 'pr:' + rn }]] : [])] });
      await edit(q, okText + '\n🧾 Making the receipt…', kb());
      const rc = await receiptFor(sid, month, p.name || 'staff', chatId);
      await edit(q, okText + (rc.line ? '\n' + rc.line : ''), kb(rc.no));
      try { const { activity } = await import('./activity.mjs'); await activity(`💳 Payment recorded in the bot by ${who}: ${r.name}, ${mn(month)}, ${money(amount)} (${METHOD[code]})`); } catch (e) { /* log only */ }
    } catch (e) { console.error('pay save', e.message); await answer(q, 'Could not save: ' + e.message.slice(0, 150), true); }
    return true;
  }
  if (data.startsWith('pr:')) {
    const { resend } = await import('./payreceipt.mjs'); await answer(q, '');
    if (!(await resend(data.slice(3), chatId).catch(() => 0))) await tgSend(chatId, 'That receipt was not found.');
    return true;
  }
  if (data.startsWith('pR:')) {
    const [, sid, month] = data.split(':'), R = await import('./payreceipt.mjs');
    const o = await R.settle(sid, month, { by: p.name || 'staff', staffChat: chatId });   // anything not covered yet gets a new receipt
    if (o.issued[0]) { await answer(q, o.issued[0].sent ? `Receipt ${o.issued[0].no} sent ✓` : 'No Telegram: PDF sent to you', !o.issued[0].sent); return true; }
    const last = await R.lastFor(sid, month);
    if (!last) { await answer(q, 'No receipt for this month yet (payments saved before receipts started have none). Record the payment to make one.', true); return true; }
    const n = await R.resend(last.no);
    await answer(q, n ? `Receipt ${last.no} sent again ✓` : 'The student has no Telegram connected: the PDF is below to forward.', !n);
    if (!n) await R.resend(last.no, chatId);
    return true;
  }
  if (data === 'pu') {
    const u = await S().get(`bot/payundo/${chatId}`, { type: 'json' });
    if (!u || Date.now() - u.at > 24 * 3600e3) { await answer(q, 'Nothing to undo (only the last payment, within 24 hours).', true); return true; }
    if (!u.row) { await answer(q, 'This payment was saved before an update of the bot. Please correct it in IF Admin.', true); return true; }
    try { await undoRows([{ month: u.month, sid: u.sid, before: u.prev, after: u.row }]); } catch (e) { console.error('pay undo', e.message); await answer(q, e.message.slice(0, 190), true); return true; }
    await S().delete(`bot/payundo/${chatId}`).catch(() => {});
    await answer(q, 'Undone ✓');
    const rc = await receiptFor(u.sid, u.month, p.name || 'staff', chatId);
    await edit(q, `↩ Undone: the ${mn(u.month)} payment is back as it was.${rc.line ? '\n' + rc.line : ''}`, { inline_keyboard: [[PAY_BUTTON[0]]] });
    try { const { activity } = await import('./activity.mjs'); await activity(`↩ Payment undone in the bot by ${who} (${u.sid}, ${mn(u.month)})`); } catch (e) { /* log only */ }
    return true;
  }
  return false;
}

/** A typed amount after "✍️ Another amount". Returns true if the message was used. */
export async function payText(chatId, text) {
  const st = await S().get(`bot/pay/${chatId}`, { type: 'json' });
  if (st && st.noteAsk && Date.now() - (st.at || 0) <= 3600e3) {   // the note after another amount → save the payment with it
    await S().delete(`bot/pay/${chatId}`).catch(() => {});
    const n = parseNote(text), p = st.by || 'staff';
    try {
      const r = await save(`note:${chatId}:${st.at}`, st.sid, st.month, st.code, st.amt, p, { ...n, director: !!st.dir });
      if (r.repeated) { await tgSend(chatId, 'This payment is already saved ✓'); return true; }
      await S().setJSON(`bot/payundo/${chatId}`, { sid: st.sid, month: st.month, prev: r.prev, row: r.row, at: Date.now() });
      const rc = await receiptFor(st.sid, st.month, p, chatId);
      await tgSend(chatId, `✅ ${r.name} · ${mn(st.month)}: ${money(st.amt)} by ${METHOD[st.code]} recorded (${today().slice(8)}.${today().slice(5, 7)}).\n📝 ${n.note}\nNow: paid ${money(r.row.paid)} of ${money((+r.row.due || 0) - (+r.row.disc || 0))} · ${r.row.s}.${rc.line ? '\n' + rc.line : ''}`,
        { reply_markup: { inline_keyboard: [[{ text: '↩ Undo', callback_data: 'pu' }, { text: '✏️ Record another', callback_data: 'py' }], ...(rc.no ? [[{ text: '📄 See the receipt', callback_data: 'pr:' + rc.no }]] : [])] } });
      try { const { activity } = await import('./activity.mjs'); await activity(`💳 Payment recorded in the bot by ${String(p).split(' ')[0]}: ${r.name}, ${mn(st.month)}, ${money(st.amt)} (${METHOD[st.code]}) — ${n.note}`); } catch (e) { /* log only */ }
    } catch (e) { await tgSend(chatId, 'Could not save: ' + e.message.slice(0, 150)); }
    return true;
  }
  if (st && st.feeNote && Date.now() - (st.at || 0) <= 3600e3) {   // the note after a changed fee
    await S().delete(`bot/pay/${chatId}`).catch(() => {});
    const n = parseNote(text);
    try { await changeRow(st.month, st.sid, `feenote:${chatId}:${st.at}`, (P, row) => { if (row) { row.note = [n.note, row.note].filter(Boolean).join(' · ').slice(0, 300); if (n.lessons) row.lessons = n.lessons; } }); }
    catch (e) { await tgSend(chatId, 'Could not save the note: ' + e.message.slice(0, 150)); return true; }
    const c = await card(st.sid, st.month); await tgSend(chatId, `📝 Note saved: ${n.note}\n\n` + c.text, { reply_markup: c.kb }); return true;
  }
  if (!st || !st.awaiting || Date.now() - (st.at || 0) > 3600e3) return false;
  const m = String(text || '').replace(/[\s ,₸тг.]/gi, '').match(/^(\d{3,7})$/);
  if (!m) { await tgSend(chatId, 'Please type just the amount in tenge, e.g. 30000. Or press ✖ Close.', { reply_markup: { inline_keyboard: [[{ text: '✖ Close', callback_data: 'px' }]] } }); return true; }
  const amt = +m[1]; await S().setJSON(`bot/pay/${chatId}`, { ...st, awaiting: false });
  if (st.fee) {   // 💲 Change the fee: the month's fee only (what is paid stays)
    const [students, groups] = await Promise.all([coll('students'), coll('groups')]);
    try { await changeRow(st.month, st.sid, `fee:${chatId}:${st.at}`, (payments, prev) => {
      const res = run({ students, groups, payments }, [{ op: 'payment', student: st.sid, month: st.month, due: amt, note: [prev?.note, `Fee set in the bot`].filter(Boolean).join(' · ').slice(0, 300) }]);
      if (!res.touched.has('payments')) throw new Error(res.lines.map(l => l.text).join('; ') || 'not saved');
    }); } catch (e) { await tgSend(chatId, 'Could not change the fee: ' + e.message.slice(0, 190)); return true; }
    await S().setJSON(`bot/pay/${chatId}`, { sid: st.sid, month: st.month, feeNote: true, at: Date.now() });
    await tgSend(chatId, `💲 Fee for ${mn(st.month)} set to ${money(amt)}.\n📝 Add a note, e.g. "6 lessons" (the lessons this fee is for) — or tap Skip.`, { reply_markup: { inline_keyboard: [[{ text: '⏭ Skip', callback_data: `pa:${st.sid}:${st.month}` }]] } }); return true;
  }
  const k = `${st.sid}:${st.month}:`;
  await tgSend(chatId, `${money(amt)} for ${mn(st.month)} — how was it paid?`, { reply_markup: { inline_keyboard: [
    [{ text: ICON.K, callback_data: `pm:${k}K:${amt}` }, { text: ICON.C, callback_data: `pm:${k}C:${amt}` }],
    [{ text: ICON.I, callback_data: `pm:${k}I:${amt}` }, { text: ICON.D, callback_data: `pm:${k}D:${amt}` }],
    [{ text: '✖ Cancel', callback_data: 'px' }]] } });
  return true;
}
