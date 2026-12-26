// The investor dashboard (intellectfirst.com/investor/): the school's performance month by month, read live from the
// records (IF Admin payments, expenses, students, attendance; the lesson log and the payroll). Counts and totals only:
// no student names. The director sees everything here; an investor account gets investorView() only.
// Months start in September 2026, when the website records began.
import { getStore } from '@netlify/blobs';
import { doc, DIRECTOR_TID } from './bot-core.mjs';

const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const S = () => getStore({ name: 'school', consistency: 'strong' });
const coll = async c => (await A().get('c/' + c, { type: 'json' })) || {};
const FIRST = '2026-09';
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay
const addM = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
const r0 = n => Math.round(+n || 0);
const net = r => Math.max(0, (+r.due || 0) - (+r.disc || 0));
const SALARY = /salar/i, ONE_OFF = /investor repayment/i, PARTNER = /financial activities by ruslan/i;
// expense categories grouped for the chart
function bucket(cat) {
  const c = String(cat || '');
  if (SALARY.test(c)) return 'Salaries';
  if (/rent/i.test(c)) return 'Rent';
  if (ONE_OFF.test(c)) return 'Investor repayments';
  if (PARTNER.test(c)) return 'Partner withdrawals';
  if (/website|apps|marketing|advert/i.test(c)) return 'Website, apps & marketing';
  if (/tax|bank|fee/i.test(c)) return 'Taxes & bank fees';
  return 'Office, equipment & other';
}

export async function investorData({ director = false } = {}) {
  const [St, P, E, Att, G, Staff, classes] = await Promise.all([coll('students'), coll('payments'), coll('expenses'), coll('attendance'), coll('groups'), coll('staff'), doc('classes')]);
  const t = today(), cur = t.slice(0, 7), months = [];
  for (let m = FIRST; m <= cur; m = addM(m, 1)) months.push(m);
  const nofee = id => !St[id] || St[id].nofee;
  const rowsOf = m => Object.entries(((P[m] || {}).rows) || {}).filter(([id]) => !nofee(id));

  // ---- money and students per month
  const seen = new Set(), byMonth = [];
  let prevSet = new Set();
  for (const m of months) {
    const rows = rowsOf(m), set = new Set(rows.map(([id]) => id));
    const income = rows.reduce((a, [, r]) => a + (+r.paid || 0), 0), expected = rows.reduce((a, [, r]) => a + net(r), 0);
    const ex = Object.values(((E[m] || {}).items) || {}), cats = {};
    for (const i of ex) { const b = bucket(i.cat); cats[b] = (cats[b] || 0) + (+i.amt || 0); }
    const expenses = ex.reduce((a, i) => a + (+i.amt || 0), 0), oneOff = ex.filter(i => ONE_OFF.test(i.cat || '')).reduce((a, i) => a + (+i.amt || 0), 0);
    const joined = [...set].filter(id => !seen.has(id)).length, left = m === FIRST ? 0 : [...prevSet].filter(id => !set.has(id)).length;
    const kept = m === FIRST ? null : [...prevSet].filter(id => set.has(id)).length;
    set.forEach(id => seen.add(id));
    byMonth.push({ month: m, students: set.size, joined: m === FIRST ? null : joined, left: m === FIRST ? null : left,
      retention: kept == null || !prevSet.size ? null : Math.round(kept / prevSet.size * 100),
      // outstanding (director, 24 Dec 2026): only packages that have started and aren't paid — a row counts once its due date has
      // come (or, with no due date, once the month is over); students who left are not owed; not-yet-due rows are shown apart
      income: r0(income), expected: r0(expected),
      unpaid: r0(rows.reduce((a, [id, r]) => a + ((St[id] || {}).st === 'left' || (r.dd ? r.dd > t : m >= cur) ? 0 : Math.max(0, net(r) - (+r.paid || 0))), 0)),
      dueLater: r0(rows.reduce((a, [id, r]) => a + ((St[id] || {}).st !== 'left' && (r.dd ? r.dd > t : m >= cur) ? Math.max(0, net(r) - (+r.paid || 0)) : 0), 0)), expenses: r0(expenses), oneOff: r0(oneOff),
      net: r0(income - expenses), netUnderlying: r0(income - (expenses - oneOff)),
      margin: income > 0 ? Math.round((income - expenses) / income * 100) : null, perStudent: set.size ? r0(income / set.size) : 0,
      cats: Object.fromEntries(Object.entries(cats).map(([k, v]) => [k, r0(v)])), partial: m === cur });
    prevSet = set;
  }
  const active = Object.values(St).filter(s => s.st === 'active' && !s.nofee).length, frozen = Object.values(St).filter(s => s.st === 'frozen').length;

  // ---- groups (this month): students, seats, income
  const gm = +t.slice(8) >= 25 ? cur : addM(cur, -1), rowsCur = Object.fromEntries(rowsOf(gm));   // income of the last full month (the 1st of a month has hardly any payments yet)
  const teachers = await doc('teachers').catch(() => []), tn = id => ((teachers.find(x => x.id === id) || {}).name || id);
  const groups = Object.entries(G).filter(([g]) => !/^ind/.test(g)).map(([g, gr]) => {
    const mem = Object.entries(St).filter(([, s]) => s.st === 'active' && !s.nofee && ((s.gs && s.gs.length ? s.gs : [s.g]).includes(g)));
    const cls = classes.find(c => c.id === 'c-' + g) || classes.find(c => c.group === g);
    return { group: gr.n || g, students: mem.length, seats: 6, income: r0(mem.reduce((a, [id]) => a + (+((rowsCur[id] || {}).paid) || 0), 0)), teacher: cls ? tn(cls.teacherId) : '' };
  }).filter(x => x.students > 0).sort((a, b) => b.students - a.students);
  const indiv = Object.values(St).filter(s => s.st === 'active' && !s.nofee && /^ind/.test(s.g || '')).length;

  // ---- teachers: the last finished month (or this one after the 25th): lessons, punctuality, attendance, pay, income
  const pm = +t.slice(8) >= 25 ? cur : addM(cur, -1);
  let staffRows = [], staffTotal = 0, director0 = null;
  try {
    const { payroll } = await import('./payroll.mjs'), PR = await payroll(pm), log = { ...((await S().get('lessonlog/' + addM(pm, -1), { type: 'json' })) || {}), ...((await S().get('lessonlog/' + pm, { type: 'json' })) || {}) };
    const rowsPm = Object.fromEntries(rowsOf(pm));
    for (const T of PR.teachers) {
      const mine = Object.values(log).filter(e => e && e.teacherId === T.teacherId && e.checkIn && e.date >= PR.from && e.date <= PR.to);
      const onTime = mine.length ? Math.round(mine.filter(e => !(e.lateMin > 2)).length / mine.length * 100) : null;
      // attendance in their groups (P and late marks vs absences) during the month
      // group classes (c-<group>) and individual ones (c-<group>-<student id>, e.g. c-ind-s79)
      const mineC = classes.filter(c => c.teacherId === T.teacherId), gids = [], solo = [];
      for (const c of mineC) { const id = (c.id || '').replace(/^c-/, ''); if (c.group && id.startsWith(c.group + '-')) solo.push([c.group, id.slice(c.group.length + 1)]); else if (!c.group) gids.push(id); }
      let pres = 0, all = 0;
      const count = (marks) => { for (const [d, v] of Object.entries(marks || {})) if (d >= PR.from && d <= PR.to && /^(P|UA|EA|L)$/.test(v)) { all++; if (v === 'P' || v === 'L') pres++; } };
      for (const g of gids) for (const marks of Object.values(Att[g] || {})) count(marks);
      for (const [g, sid] of solo) count((Att[g] || {})[sid]);
      const ids = new Set(Object.entries(St).filter(([, s]) => !s.nofee && (s.gs && s.gs.length ? s.gs : [s.g]).some(g => gids.includes(g))).map(([id]) => id));
      for (const [, sid] of solo) if (St[sid] && !St[sid].nofee) ids.add(sid);
      const income = [...ids].reduce((a, id) => a + (+((rowsPm[id] || {}).paid) || 0), 0);
      const pay = r0(T.total);
      if (T.teacherId === DIRECTOR_TID) { director0 = { lessons: T.lessons, hours: T.hours, pay, short: r0(T.salary && T.salary.short) }; }
      staffRows.push({ id: T.teacherId, name: T.name, lessons: T.lessons, hours: T.hours, onTime, attendance: all ? Math.round(pres / all * 100) : null, income: r0(income), pay: T.teacherId === DIRECTOR_TID ? null : pay, ratio: pay && T.teacherId !== DIRECTOR_TID ? Math.round(income / pay * 10) / 10 : null, director: T.teacherId === DIRECTOR_TID });
      if (T.teacherId !== DIRECTOR_TID) staffTotal += pay;
    }
    for (const f of PR.fixed || []) if (f.teacherId !== DIRECTOR_TID) staffTotal += r0(f.total);
  } catch (e) { console.error('investor: payroll', e.message); }
  staffRows.sort((a, b) => (b.lessons || 0) - (a.lessons || 0));
  if (!director) staffRows = staffRows.map(({ pay, ...x }) => x);

  // ---- outlook and the director's own pay (director only)
  const next = addM(cur, 1), nextRows = rowsOf(next);
  const outlook = { nextMonth: next, nextExpected: r0(nextRows.reduce((a, [, r]) => a + net(r), 0)), unpaidNow: byMonth.length ? byMonth[byMonth.length - 1].unpaid : 0 };
  let me = null;
  if (director && director0) {
    const fid = Object.entries(Staff).find(([, s]) => /abdoulie/i.test(s.n || ''));
    const received = Object.values(((E[pm] || {}).items) || {}).filter(i => fid && i.staff === fid[0] && SALARY.test(i.cat || '')).reduce((a, i) => a + (+i.amt || 0), 0);
    me = { month: pm, due: director0.pay, received: r0(received), underpaid: Math.max(0, director0.pay - r0(received)), notCovered: director0.short };
  }
  const last = byMonth.length > 1 ? byMonth[byMonth.length - 2] : null, now = byMonth[byMonth.length - 1];
  return { updated: new Date().toISOString(), today: t, current: cur, payMonth: pm, director, active, frozen, individual: indiv,
    months: byMonth, last, now, groups, groupMonth: gm, teachers: staffRows, staffTotal: r0(staffTotal), outlook, me,
    split: [{ who: 'Abdoulie', share: 62 }, { who: 'Ruslan', share: 30 }, { who: 'Dana', share: 8 }] };
}

const MONTH_KEYS = ['month', 'partial', 'students', 'joined', 'left', 'retention', 'income', 'expected', 'unpaid', 'dueLater', 'expenses', 'net', 'margin', 'perStudent'];
const pick = (o, keys) => Object.fromEntries(keys.map(k => [k, o[k]]));
/** What an investor account receives: school totals by month and the investor's own agreed share. Built field by field, so a
    figure added to investorData later stays private until it is listed here. Left out: groups, teachers and staff pay, the
    director's pay, the other partners' shares, and what was paid out to each partner (shown as one combined expense line). */
export function investorView(d, uid, profile) {
  const months = d.months.map(m => {
    const cats = {};
    for (const [k, v] of Object.entries(m.cats)) { const n = k === 'Partner withdrawals' || k === 'Investor repayments' ? 'Partner and investor payments' : k; cats[n] = (cats[n] || 0) + v; }
    return { ...pick(m, MONTH_KEYS), cats };
  });
  const mine = d.split.find(x => profile.share ? x.who === profile.share : uid === 'inv-' + x.who.toLowerCase());   // QR accounts are named inv-<partner>
  return { scope: 'investor', ...pick(d, ['updated', 'today', 'current', 'payMonth', 'active', 'frozen', 'individual']), months,
    outlook: pick(d.outlook, ['nextMonth', 'nextExpected', 'unpaidNow']), share: mine ? mine.share : null };
}
