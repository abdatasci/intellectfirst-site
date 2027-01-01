// "💳 Payments due" in the staff bot, a week ahead: which groups and students must pay in the next 7 days.
// Packages are counted as the daily alerts count them (sizes: lib/pkgsize.mjs; late joiners by their own
// P/UA marks); the date is the first lesson of the next package, taken from the timetable (cancellations and moves
// included). Monthly payers (due day) are added from the website roster. Director and manager only.
import { getStore } from '@netlify/blobs';
import { doc, loadChanges, money, payReminders, payStatus, ymd } from './bot-core.mjs';
import { lessonsOn } from './lessons.mjs';
import { pkgSize, nextPkgSize } from './pkgsize.mjs';

const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const coll = async c => (await A().get('c/' + c, { type: 'json' })) || {};
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const dm = d => d.slice(8, 10) + '.' + d.slice(5, 7);
const DOW = d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(d + 'T00:00:00Z').getUTCDay()];

export async function paymentsAhead(days = 7, { overdue = false } = {}) {
  const today = ymd(new Date()), end = addDays(today, days);
  const [G, S, Att, P, classes, CH, roster] = await Promise.all([coll('groups'), coll('students'), coll('attendance'), coll('payments'), doc('classes'), loadChanges(), doc('students')]);
  // timetable lessons still to come (today's lesson counts if its register is not taken yet)
  const P0 = (await A().get('pending', { type: 'json' })) || [];
  const pend = P0.filter(x => x.kind === 'class' && !x.done && x.set);
  // students moving group on a planned date: on a payment date after the move they belong to the new group only
  const moves = P0.filter(x => x.kind === 'student' && !x.done && x.set && x.set.g).sort((a, b) => a.from.localeCompare(b.from));
  const at = (id, s, date) => { let gs = s.gs && s.gs.length ? s.gs : [s.g], xps = { ...(s.xps || {}) }; for (const x of moves) if (x.sid === id && x.from <= date) { gs = [x.set.g]; xps[x.set.g] = x.set.xps || xps[x.set.g] || x.from; } return { gs, xps }; };
  const future = {};
  for (let i = 0; i <= days + 45; i++) {   // far enough to count a part month and find next month's first lesson
    const d = addDays(today, i);
    const cl = pend.length ? classes.map(c => { const ch = pend.filter(x => x.classId === c.id && x.from <= d); return ch.length ? Object.assign({}, c, ...ch.map(x => x.set)) : c; }) : classes;   // timetable changes already planned
    for (const l of lessonsOn(cl, d, CH)) if (!l.cancelled && !l.movedTo) (future[l.classId] = future[l.classId] || []).push(d);
  }
  const classOf = g => classes.find(c => c.id === 'c-' + g) || classes.find(c => c.group === g && !/\(individual/i.test(c.label || ''));
  // the row for that payment date: a row whose due date (dd) is that day (e.g. December's row due 30.11) comes first
  const row = (id, d) => Object.values(P).map(m => (m.rows || {})[id]).find(r => r && r.dd === d) || ((P[d.slice(0, 7)] || {}).rows || {})[id];
  const paidFor = (id, d) => { const r = row(id, d); if (r && (+r.due || 0) - (+r.disc || 0) <= 0) return true;   // nothing to pay (waived month, barter)
    return !!(r && +r.paid > 0 && (+r.paid >= (+r.due || 0) - (+r.disc || 0)) && r.d && (r.d >= addDays(d, -10) || r.dd === d || /in advance/i.test(r.note || ''))); };   // paid in advance (e.g. January with the early-payment discount) counts (22 Dec 2026)
  const owed = (id, d) => { const r = row(id, d) || Object.values(P).map(m => (m.rows || {})[id]).filter(Boolean).pop(); return r ? (+r.due || 0) - (+r.disc || 0) : 0; };
  // From January 2027 packages move to the start of the month (director, 23 Dec 2026): the package running at the New
  // Year break finishes in January; then the rest of that month is paid per lesson (fee ÷ package × lessons left) and from
  // the next month every package is a full one (lib/pkgsize.mjs) starting at the month's first lesson. seq: the payer's lessons from
  // their package start (held + still to come). Returns the payment dates from ALIGN on, or null (not reached yet).
  const ALIGN = '2027-01-01';
  // size: the running package; then: the packages after it.
  const aligned = (seq, size, then) => {
    let nd0 = null; for (let i = 0; i < seq.length; i += i ? then : size) if (seq[i] >= ALIGN) { nd0 = seq[i]; break; }
    if (!nd0) return null;
    const firstOf = m => seq.find(d => d.slice(0, 7) === m), out = [], m0 = nd0.slice(0, 7);
    if (firstOf(m0) === nd0) out.push({ date: nd0 }); else out.push({ date: nd0, bridge: seq.filter(d => d >= nd0 && d.slice(0, 7) === m0).length });
    for (let m = addDays(m0 + '-28', 7).slice(0, 7), k = 0; k < 3; m = addDays(m + '-28', 7).slice(0, 7), k++) { const f = firstOf(m); if (f) out.push({ date: f }); }
    return out;
  };
  const dueFrom = (seq, size, then, fut) => { const a = aligned(seq, size, then); if (!a) return null; return a.find(x => fut.includes(x.date)) || null; };
  const amtOf = (id, d, br, size) => { const f = owed(id, d); if (!br || Object.values(P).some(m => ((m.rows || {})[id] || {}).dd === d)) return f; return Math.round(f * br / size); };   // a row already made for that date has the part-month fee
  const items = [];
  for (const [g, gr] of Object.entries(G)) {
    if (g === 'ind' || g === 'indn' || !(gr.dates || []).length) continue;
    const cls = classOf(g); if (!cls) continue;
    const dates = [...gr.dates].sort(), ps = gr.ps || dates[0], size = pkgSize(g, gr, ps), then = nextPkgSize(g, gr);
    const att = Att[g] || {}, held = d => d < today || (d === today && Object.values(att).some(m => m && m[d]));   // a lesson counts once it has happened (today: once the register is in)
    const fut = (future[cls.id] || []).filter(d => !(dates.includes(d) && held(d)));
    const regular = [], groupDone = dates.filter(d => d >= ps && held(d)).length;
    const next = (n, size) => { const k = n % size; return n > 0 && k === 0 ? (fut[0] || today) : fut[size - k] || null; };   // full packages are paid; a finished one: the next lesson starts the new one
    const gAl = dueFrom([...new Set([...dates.filter(d => d >= ps && held(d)), ...fut])].sort(), size, then, fut);
    const gDue = gAl ? gAl.date : next(groupDone, size), gBr = gAl && gAl.bridge, on = gDue || end;
    const members = Object.entries(S).filter(([id, s]) => s.st === 'active' && !s.nofee && at(id, s, on).gs.includes(g));
    for (const [id, s] of members) {
      const own = at(id, s, on).xps[g];
      if (own) {   // late joiner: own lessons (P/UA) since their own start
        const size = pkgSize(g, gr, own);
        const mk = (Att[g] || {})[id] || {}, n = Object.keys(mk).filter(d => d >= own && held(d) && (mk[d] === 'P' || mk[d] === 'UA')).length;
        const oAl = own > today ? null : dueFrom([...new Set([...Object.keys(mk).filter(d => d >= own && held(d) && (mk[d] === 'P' || mk[d] === 'UA')), ...fut])].sort(), size, then, fut);
        const d = own > today ? null : oAl ? oAl.date : next(n, size), oBr = oAl && oAl.bridge;
        // a payment row due on the group's date (e.g. a student joining who pays with the group) puts them with the group
        if ((!d || d > end) && gDue && gDue <= end) { const r = row(id, gDue); if (r && r.dd === gDue) { regular.push([id, s]); continue; } }
        if (d && d <= end && at(id, s, d).gs.includes(g)) items.push({ date: d, group: gr.n || cls.label, names: [{ id, n: s.n, paid: paidFor(id, d), amt: amtOf(id, d, oBr, then), ...(oBr ? { bridge: oBr, size: then } : {}) }], own: `${n % size || (n ? size : 0)}/${size}`, ...(oBr ? { bridge: oBr } : {}) });
      } else regular.push([id, s]);
    }
    if (gDue && gDue <= end && regular.length) items.push({ date: gDue, group: gr.n || cls.label, names: regular.map(([id, s]) => ({ id, n: s.n, paid: paidFor(id, gDue), amt: amtOf(id, gDue, gBr, then), ...(gBr ? { bridge: gBr, size: then } : {}) })), done: `${groupDone % size || (groupDone ? size : 0)}/${size}`, ...(gBr ? { bridge: gBr } : {}) });
  }
  // monthly payers with a due day (website roster)
  for (const s of roster) {
    if (/withdrawn|finished|frozen/i.test(s.status || '')) continue;
    const p = payStatus(s); if (!p || p.paid || !p.dueDate || p.daysToDue == null || p.daysToDue < 0 || p.daysToDue > days) continue;
    items.push({ date: p.dueDate, group: 'Monthly', names: [{ id: s.id, n: `${s.first} ${s.last}`.trim(), paid: false, amt: p.fee }] });
  }
  // each student once: the earliest date wins (a row's own due date and the group package can both fall in the week)
  items.sort((a, b) => a.date.localeCompare(b.date) || a.group.localeCompare(b.group));
  const seen = new Set();
  for (const it of items) it.names = it.names.filter(x => !x.id || (seen.has(x.id) ? false : (seen.add(x.id), true)));
  const out = items.filter(it => it.names.length);
  // overdue (only when asked: the staff list): rows of this and last month still owed whose due date has passed, or with no due date
  if (overdue) {
    const m0 = today.slice(0, 7), m1 = addDays(m0 + '-01', -1).slice(0, 7), od = [];
    for (const m of [m1, m0]) for (const [id, r] of Object.entries((P[m] || {}).rows || {})) {
      const s = S[id]; if (!s || s.st === 'left' || s.nofee || r.s === 'Paid') continue;
      const left = (+r.due || 0) - (+r.disc || 0) - (+r.paid || 0); if (left <= 0) continue;
      if (r.dd && r.dd >= today) continue;
      od.push({ id, n: s.n + (s.st === 'frozen' ? ' (frozen)' : ''), paid: false, amt: left, dd: r.dd || '', month: m });
    }
    od.sort((a, b) => (a.dd || a.month).localeCompare(b.dd || b.month) || a.n.localeCompare(b.n));
    if (od.length) out.unshift({ date: '', group: 'Overdue', overdue: true, names: od });
  }
  return out;
}

/* Students and parents: a reminder 7 days and 3 days before the payment date of their next package (Telegram + website).
   Once a day (10:00–13:00 Kostanay); monthly payers keep their own reminders. A 3-day reminder already sent by the
   monthly payment line for the same date is not repeated. */
const PTX = {
  en: (f, g, a, d, n) => `💳 Hi ${f}! Your ${g} package finishes soon. The next payment${a ? ' of ' + a : ''} is due on ${d} (in ${n} days). Please pay before the lesson. Thank you!`,
  ru: (f, g, a, d, n) => `💳 Здравствуйте, ${f}! Скоро заканчивается абонемент группы «${g}». Следующая оплата${a ? ' (' + a + ')' : ''} — до ${d} (через ${n} ${n === 3 ? 'дня' : 'дней'}). Пожалуйста, оплатите до занятия. Спасибо!`,
  kk: (f, g, a, d, n) => `💳 Сәлеметсіз бе, ${f}! «${g}» тобының абонементі жақында аяқталады. Келесі төлем${a ? ' (' + a + ')' : ''} — ${d} күнге дейін (${n} күннен кейін). Рақмет!`
};
export async function packageReminders({ links, bySid, roster, send, note, button }) {
  if (!payReminders()) return 0;   // paused (bot-core.mjs)
  const now = new Date(), h = (now.getUTCHours() + 5) % 24; if (h < 10 || h >= 13) return 0;
  const today = ymd(now), store = getStore({ name: 'school', consistency: 'strong' }), key = 'bot/paysoon-sent/' + today.slice(0, 7);
  const sent = (await store.get(key, { type: 'json' })) || {};
  let n = 0;
  for (const it of await paymentsAhead(7)) {
    if (it.group === 'Monthly') continue;
    const days = Math.round((Date.parse(it.date) - Date.parse(today)) / 86400000); if (days !== 7 && days !== 3) continue;
    for (const s of it.names) {
      if (s.paid || !s.id) continue;
      const k = `${s.id}|${it.date}|${days}`; if (sent[k]) continue;
      const r = roster.find(x => x.id === s.id);
      if (days === 3 && r && ((r.pay || {}).dueDates || {})[it.date.slice(0, 7)] === it.date) { sent[k] = 'monthly'; continue; }
      const uids = [bySid[s.id], links['sid:' + s.id] ? 'sid:' + s.id : null].filter(Boolean), first = (r && r.first) || String(s.n).split(' ')[0];
      for (const u of uids) {
        const l = links[u], lang = PTX[l?.lang] ? l.lang : 'ru', txt = PTX[lang](first, it.group, s.amt ? money(s.amt) : '', `${DOW(it.date)} ${dm(it.date)}`, days);
        if (l && l.chatId) { try { await send(l.chatId, txt, button ? button(lang) : undefined); n++; } catch (e) { console.error('package reminder', s.id, e.message); } }
        if (!u.startsWith('sid:')) await note(u, { kind: 'payBefore', text: PTX[l ? lang : 'en'](first, it.group, s.amt ? money(s.amt) : '', `${DOW(it.date)} ${dm(it.date)}`, days) }).catch(() => {});
      }
      sent[k] = new Date().toISOString();
    }
  }
  await store.setJSON(key, sent);
  return n;
}

export function aheadText(items, days = 7, max = 2600) {
  const t = aheadText0(items, days); return t.length > max ? t.slice(0, max).replace(/\n[^\n]*$/, '') + '\n… more on intellectfirst.com/me/#/admin/payments' : t;
}
function aheadText0(all, days) {
  const od = all.find(x => x.overdue), items = all.filter(x => !x.overdue);
  const head = od ? `⚠️ Overdue — still to pay:\n` + od.names.map(n => `   ◻️ ${n.n} · ${money(n.amt)} · ${n.dd ? 'due ' + dm(n.dd) : 'no due date'}`).join('\n') + '\n\n' : '';
  return head + aheadText1(items, days);
}
function aheadText1(items, days) {
  if (!items.length) return `📅 Next ${days} days: no packages end and no payments fall due.`;
  const by = {}; items.forEach(x => (by[x.date] = by[x.date] || []).push(x));
  return `📅 Next ${days} days — payment due by:\n` + Object.keys(by).sort().map(d => `\n${DOW(d)} ${dm(d)}\n` + by[d].map(x =>
    `• ${x.group}${x.bridge ? ` · rest of the month: ${x.bridge} lesson${x.bridge > 1 ? 's' : ''} (packages start on the 1st from next month)` : x.done ? (x.done.split('/')[0] === x.done.split('/')[1] ? ' (package finished)' : ` (${x.done} lessons done)`) : x.own ? ` · own package ${x.own}` : ''}\n` + x.names.map(n => `   ${n.paid ? '✅' : '◻️'} ${n.n}${n.amt ? ' · ' + money(n.amt) : ''}`).join('\n')).join('\n')).join('\n') +
    '\n\n✅ already paid · ◻️ still to pay';
}
