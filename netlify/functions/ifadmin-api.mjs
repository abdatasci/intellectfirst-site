// IF Admin on the website (admins only).
//   GET  /api/ifadmin/app            → the IF Admin app (decrypted with the lesson content key)
//   GET  /api/ifadmin/all            → every collection {students, groups, attendance, payments, expenses, settings, staff, results, access}
//   GET  /api/ifadmin/stamp          → change stamps per collection (for polling)
//   PUT  /api/ifadmin/doc/<c>/<id>   → set one document      DELETE same → delete it
//   POST /api/ifadmin/restore        → {collections:{...}} replace collections from a backup
//   POST /api/ifadmin/ai             → {messages} AI assistant: reply + proposed changes (nothing saved)
//   POST /api/ifadmin/ai/apply       → {ops} save the proposed changes (undo point kept)    POST ai/undo {id}
// With header x-if-sync-key = IFADMIN_SYNC_KEY (env), Claude can read/write records without a sign-in:
//   GET all · GET/PUT/DELETE doc/<c>/<id> · POST backup
// Data lives in the private Blobs store "ifadmin", one document per collection (key c/<name>) holding {id: doc}.
import { getStore } from '@netlify/blobs';
import { tgAccount, makeQr } from '../lib/tgauth.mjs';
import { getUser } from '@netlify/identity';
import { refreshSession } from '../lib/refresh.mjs';   // never deletes the sign-in cookies (parallel requests)
import enc from '../lib/ifadmin-app.json';
import libCatalog from '../lib/library.json';
import { chat, run } from '../lib/ifadmin-ai.mjs';
import { changePayments, hasOp, addOp, payError, readPayments, replaceAll, rowChanges, rowOf, same, saveMonth, stamp, undoRows } from '../lib/paybook.mjs';
import { addItems, removeItems, replaceExpenses, saveExpenseMonth } from '../lib/expbook.mjs';
import { refuseDoc } from '../lib/payguard.mjs';
import { applyTimetable } from '../lib/migrate.mjs';
import { isInvestor } from '../lib/investor-wall.mjs';
import { saveRegister } from '../lib/lessons.mjs';
import { pkgSize } from '../lib/pkgsize.mjs';
import { loadStudents, saveStudents } from '../lib/students.mjs';

const COLLS = ['students', 'groups', 'attendance', 'payments', 'expenses', 'settings', 'staff', 'results', 'access', 'mine'];
const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const S = () => getStore({ name: 'school', consistency: 'strong' });
const U = () => getStore({ name: 'ielts', consistency: 'strong' });
const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const fail = (status, error) => json({ error }, status);
const ID = /^[A-Za-z0-9_.:@+~-]{1,200}$/;
/* Daily payment alerts: packages that have finished or have one lesson left, and late joiners who reached
   their own package size. Each student carries this month's payment line so unpaid ones can be picked out. */
function paymentAlerts(G, S, Att, P, today) {
  const dm = x => x.slice(8, 10) + '.' + x.slice(5, 7);
  const rows = (P[today.slice(0, 7)] || {}).rows || {};
  const pay = id => { const r = rows[id]; if (!r) return { status: 'no payment line', balance: null }; const bal = (+r.due || 0) - (+r.disc || 0) - (+r.paid || 0); return { status: r.s || '', due: +r.due || 0, disc: +r.disc || 0, paid: +r.paid || 0, balance: bal, method: r.m || '', date: r.d || '', unpaid: bal > 0 }; };
  const out = [];
  for (const [g, gr] of Object.entries(G).sort()) {
    if (g === 'ind' || g === 'indn' || !(gr.dates || []).length) continue;
    const dates = [...gr.dates].sort(), ps = gr.ps || dates[0], size = pkgSize(g, gr, ps);
    const done = dates.filter(d => d >= ps && d <= today), att = Att[g] || {};
    const reg = [], exc = [];
    for (const [id, s] of Object.entries(S)) {
      if (s.st !== 'active' || s.nofee || !(s.gs && s.gs.length ? s.gs : [s.g]).includes(g)) continue;
      const marks = att[id] && typeof att[id] === 'object' ? att[id] : {};
      const xps = (s.xps || {})[g], fm = Object.keys(marks).filter(d => marks[d] && d >= ps).sort()[0], own = xps || fm;
      const who = { id, name: s.n, phone: s.ph || '', ...pay(id) };
      if (xps || (fm && fm > ps)) { const size = pkgSize(g, gr, own), c = Object.entries(marks).filter(([d, v]) => d >= own && d <= today && (v === 'P' || v === 'UA')).length; if (c >= size - 1) exc.push({ ...who, own: c, size }); }
      else reg.push(who);
    }
    const pi = Math.max(0, dates.indexOf(ps)); let status = null, when = '';
    if (done.length >= size) { status = 'finished'; when = dates[pi + size - 1] ? dm(dates[pi + size - 1]) : '?'; }
    else if (done.length === size - 1) { status = 'one-left'; const nx = dates.find(d => d > today && d >= ps); when = nx ? dm(nx) : '?'; }
    if ((status && reg.length) || exc.length) out.push({ group: g, name: gr.n, schedule: gr.sch || '', done: done.length, size, status, when, students: status ? reg.sort((a, b) => a.name.localeCompare(b.name)) : [], lateJoiners: exc });
  }
  return { date: today, month: today.slice(0, 7), groups: out };
}
function syncKeyOk(k) {
  const want = (globalThis.Netlify?.env?.get('IFADMIN_SYNC_KEY')) || process.env.IFADMIN_SYNC_KEY || '';
  if (want.length < 32 || typeof k !== 'string' || k.length !== want.length) return false;
  let d = 0; for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ k.charCodeAt(i);
  return d === 0;
}

const getColl = async c => (await A().get('c/' + c, { type: 'json' })) || {};
async function putColl(c, map) {
  if (c === 'payments' || c === 'expenses') throw new Error(c + ' are saved by lib/paybook.mjs and lib/expbook.mjs only');
  await A().setJSON('c/' + c, map); await stamp(c);
  if (c === 'groups') await syncClassTimes(map).catch(e => console.error('class times', e.message));
}
/* A group's timetable in IF Admin (e.g. "Mon 15:15–16:45, Fri 16:50–18:20") is also the website class's timetable:
   the calendar, check-in, reminders and the bot read the website class. Only timetables with times are copied. */
const normLabel = s => String(s || '').toLowerCase().replace(/group|teens?/g, m => m.startsWith('teen') ? 'teen' : '').replace(/[^a-z0-9]/g, '');
async function syncClassTimes(groups) {
  const W = getStore({ name: 'school', consistency: 'strong' });
  const classes = (await W.get('classes', { type: 'json' })) || []; let changed = [];
  for (const [gid, g] of Object.entries(groups || {})) {
    if (!g || !/\d{1,2}[:.]\d{2}/.test(g.sch || '')) continue;
    const loose = s => normLabel(s).replace(/teen/g, ''), byLoose = classes.filter(x => loose(x.label) === loose(g.n));
    const c = classes.find(x => x.id === 'c-' + gid) || classes.find(x => normLabel(x.label) === normLabel(g.n)) || (byLoose.length === 1 ? byLoose[0] : null);
    if (c && c.schedule !== g.sch) { c.schedule = g.sch; changed.push(c.label); }
  }
  if (changed.length) await W.setJSON('classes', classes);
  return changed;
}

/* ---------- payments: refused instead of written over somebody else's change (lib/paybook.mjs) ---------- */
const payFail = (e, what = 'payment') => { if (!e.code || !['stale', 'busy', 'unsure', 'reload', 'bad', 'undone', 'paid'].includes(e.code)) throw e; console.error(what, e.code, e.message); return json({ error: what + '-' + e.code, message: e.message, rows: e.rows || [] }, { stale: 409, undone: 409, paid: 409, reload: 428, bad: 400 }[e.code] || 503); };
/** No double recording (lib/payguard.mjs): stops a save by anyone but the director. Called with the newest saved months, inside the save itself. */
const notTwice = (St, before, after) => {
  const no = Object.keys(after).flatMap(m => refuseDoc(before[m], after[m]).map(x => `${(St[x.sid] || {}).n || x.sid} (${m}): ${x.reason}`));
  if (no.length) throw payError('paid', 'Not saved: ' + no.join('; ') + '. If this is a real second payment, ask the director.');
};
/** PUT { seen, doc }: the month as the page (or the assistant) had it before, and as it should be. DELETE { seen }. A plain month without "seen" is refused. */
async function payMonth(req, month, guard, c = 'payments') {
  const b = await req.json().catch(() => null); if (b && JSON.stringify(b).length > 1800000) return fail(413, 'big');
  const has = k => b && typeof b === 'object' && !Array.isArray(b) && Object.hasOwn(b, k), okDoc = d => d === null || (d && typeof d === 'object' && !Array.isArray(d)), del = req.method === 'DELETE';
  try {
    if (!has('seen') || !(del || has('doc'))) throw payError('reload', 'This page is out of date. Reload it and enter the change again. Nothing was saved.');
    if (!okDoc(b.seen) || (!del && (!b.doc || !okDoc(b.doc)))) return fail(400, 'doc');
    const St = guard && !del ? await getColl('students') : null;
    if (c === 'expenses') return json({ ok: true, doc: (await saveExpenseMonth(month, b.seen, del ? null : b.doc)).doc });
    return json({ ok: true, doc: (await saveMonth(month, b.seen, del ? null : b.doc, St && ((now, next) => notTwice(St, { [month]: now }, { [month]: next })))).doc });
  } catch (e) { return payFail(e, c === 'expenses' ? 'expense' : 'payment'); }
}
const seenKey = x => x.month + '/' + x.sid;

async function appHtml() {
  const k = await S().get('contentKey', { type: 'json' });
  if (!k?.key) return null;
  const subtle = globalThis.crypto.subtle;
  const key = await subtle.importKey('raw', Buffer.from(k.key, 'base64'), 'AES-GCM', false, ['decrypt']);
  const plain = await subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(enc.iv, 'base64') }, key, Buffer.from(enc.ct, 'base64'));
  return Buffer.from(plain).toString('utf8');
}

/* testtime {reset:'l', test:'f4', page:'ef-b1-tests'}: reopen the listening of one named test started on an earlier day.
   The grant then waits for the student for a week (23 Dec 2026). */
const oldTest = (b, d) => b.reset === 'l' && /^[\w-]{1,20}$/.test(b.test || '') && /^[\w-]{1,40}$/.test(b.page || '')
  ? { test: b.test, page: b.page, until: new Date(Date.parse(d) + 6 * 864e5).toISOString().slice(0, 10) } : {};

export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api\/ifadmin\/?/, '').replace(/\/$/, '');
  const method = req.method;
  // Claude (the director's assistant) keeps the records up to date with a private key instead of a sign-in.
  const sk = req.headers.get('x-if-sync-key');
  if (sk) {
    if (!syncKeyOk(sk)) return fail(401, 'key');
    // no accounts/<uid>/… action turns an investor account into anything else
    const iv = method === 'GET' ? null : path.match(/^accounts\/([^/]+)\//);
    if (iv && isInvestor(await U().get(`u/${iv[1]}/profile`, { type: 'json' }))) return fail(403, 'investor');
    if (path === 'all' && method === 'GET') {
      const out = {}; await Promise.all(COLLS.filter(c => c !== 'mine').map(async c => { out[c] = await getColl(c); }));
      return json({ collections: out, stamp: (await A().get('stamp', { type: 'json' })) || {} });
    }
    const kd = path.match(/^doc\/([a-z]+)\/(.+)$/);
    if (kd && COLLS.includes(kd[1]) && ID.test(decodeURIComponent(kd[2]))) {
      const c = kd[1], id = decodeURIComponent(kd[2]); if ((c === 'payments' || c === 'expenses') && (method === 'PUT' || method === 'DELETE')) return payMonth(req, id, false, c);
      const map = await getColl(c);
      if (method === 'GET') return map[id] ? json({ id, data: map[id] }) : fail(404, 'doc');
      if (method === 'PUT') {
        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(400, 'doc');
        if (JSON.stringify(body).length > 900000) return fail(413, 'big');
        map[id] = body; await putColl(c, map); return json({ ok: true, ...(c === 'groups' ? { classes: await syncClassTimes(map) } : {}) });
      }
      if (method === 'DELETE') { delete map[id]; await putColl(c, map); return json({ ok: true }); }
    }
    // website school records (students, classes, books): read, or merge fields into one record
    const sd = path.match(/^school\/(students|classes|books|teachers)(?:\/([A-Za-z0-9_-]+))?$/);
    if (sd) {
      const st = getStore({ name: 'school', consistency: 'strong' }), list = (await st.get(sd[1], { type: 'json' })) || [];
      if (method === 'GET') return json(sd[2] ? (list.find(x => x.id === sd[2]) || null) : list);
      // add a new record (e.g. a new website class): {id, …}; refused if the id exists
      if (method === 'POST' && !sd[2]) {
        const b = await req.json().catch(() => null);
        if (!b || typeof b !== 'object' || !/^[A-Za-z0-9_-]{2,60}$/.test(b.id || '') || list.some(x => x.id === b.id)) return fail(400, 'bad');
        list.push(b); await st.setJSON(sd[1], list); return json({ ok: true, record: b });
      }
      if (method === 'DELETE' && sd[2] && sd[1] === 'students') {   // the director removes someone who was never an IF student
        const i = list.findIndex(x => x.id === sd[2]); if (i < 0) return fail(404, 'record');
        list.splice(i, 1); await st.setJSON(sd[1], list); return json({ ok: true });
      }
      if (method === 'PATCH' && sd[2]) {
        const b = await req.json().catch(() => null), r = list.find(x => x.id === sd[2]);
        if (!r || !b || typeof b !== 'object' || Array.isArray(b)) return fail(400, 'bad');
        delete b.id; Object.assign(r, b); await st.setJSON(sd[1], list); return json({ ok: true, record: r });
      }
    }
    // school announcement: {text, dry?, groupsOnly?} → every active student privately + every linked class group, once each (lib/announce.mjs)
    if (path === 'announce' && method === 'POST') {
      const b = await req.json().catch(() => ({})); if (!b.text || !String(b.text).trim()) return fail(400, 'text');
      const { announce } = await import('../lib/announce.mjs');
      return json(await announce(String(b.text), { dry: !!b.dry, groupsOnly: !!b.groupsOnly, by: 'Claude (director request)' }));
    }
    if (path === 'groups' && method === 'GET') return json(await (await import('../lib/announce.mjs')).audience());   // who an announcement reaches
    // placement test results (newest first), and school-made logins for students: {sids:[IF Admin ids], reset?} → one-time passwords
    if (path === 'placements' && method === 'GET') return json(((await S().get('placements', { type: 'json' })) || []).slice(-40).reverse());
    if (path === 'logins' && method === 'POST') {
      const b = await req.json().catch(() => ({}));
      const { makeLogins } = await import('./school-api.mjs');
      const r = await makeLogins(b.sids, !!b.reset), L = (await S().get('logins', { type: 'json' })) || {};
      return json({ ...r, logins: (b.sids || []).map(id => ({ sid: id, login: L[id]?.login || null, pw: L[id]?.pw || null, uid: L[id]?.uid || null })) });
    }
    // the director's message to one class (Telegram; WhatsApp for students not on Telegram): {ru, en, kk?}
    const nc = path.match(/^notify\/([A-Za-z0-9_-]+)$/);
    if (nc && method === 'POST') {
      const b = await req.json().catch(() => ({})); if (!b.ru && !b.en) return fail(400, 'text');
      const { doc, getLinks, tgSend, tgToken, uidsByStudent, inClass } = await import('../lib/bot-core.mjs');
      const { waReady, waSend, waNumber } = await import('../lib/whatsapp.mjs');
      const c = (await doc('classes')).find(x => x.id === nc[1]); if (!c) return fail(404, 'class');
      const students = (await doc('students')).filter(s => inClass(c, s) && !/withdrawn|finished|frozen/i.test(s.status || ''));
      const links = await getLinks(), bySid = await uidsByStudent(links), prefs = (await getStore({ name: 'school', consistency: 'strong' }).get('waPrefs', { type: 'json' })) || {}, wa = waReady();
      const sent = [];
      for (const s0 of students) {
        const uid = s0.uid || bySid[s0.id] || (links['sid:' + s0.id] ? 'sid:' + s0.id : null), l = uid && links[uid], lang = l?.lang || prefs[s0.id]?.lang || 'ru', text = b[lang] || b.ru || b.en;
        try {
          if (l && tgToken()) { await tgSend(l.chatId, text); sent.push([s0.first + ' ' + s0.last, 'telegram']); }
          else if (wa && !prefs[s0.id]?.off) for (const num of [...new Set([s0.phone, s0.parentPhone].map(waNumber).filter(Boolean))]) { await waSend(num, 'IF Academy\n' + text); sent.push([s0.first + ' ' + s0.last, 'whatsapp']); }
        } catch (e) { console.error('notify', s0.id, e.message); }
      }
      return json({ ok: true, sent, students: students.length });
    }
    // website accounts (directory): find by name, and link an account to its school record (copying the phone if the record has none)
    if (path === 'accounts' && method === 'GET') {
      const q = (new URL(req.url).searchParams.get('q') || '').toLowerCase(), dir = (await getStore({ name: 'ielts', consistency: 'strong' }).get('directory', { type: 'json' })) || {};
      return json(Object.entries(dir).filter(([u, d]) => q && String(d.name || '').toLowerCase().includes(q)).slice(0, 20).map(([u, d]) => ({ uid: u, name: d.name, phone: d.phone || '', role: d.role, studentId: d.studentId || null })));
    }
    const la = path.match(/^accounts\/([A-Za-z0-9-]+)\/link$/);
    if (la && method === 'POST') {
      // studentId = the IF Admin student id (e.g. s66): the website and the bot read students from IF Admin
      const b = await req.json().catch(() => ({})), U = getStore({ name: 'ielts', consistency: 'strong' });
      const dir = (await U.get('directory', { type: 'json' })) || {}, p = await U.get(`u/${la[1]}/profile`, { type: 'json' });
      const list = await loadStudents(), rec = list.find(x => x.id === b.studentId);
      if (!p || !rec) return fail(404, 'missing');
      p.studentId = rec.id; if (!p.role || p.role === 'guest') p.role = 'student'; await U.setJSON(`u/${la[1]}/profile`, p);
      dir[la[1]] = { ...(dir[la[1]] || {}), studentId: rec.id, role: p.role }; await U.setJSON('directory', dir);
      rec.uid = la[1]; await saveStudents(list);
      // the phone goes on the IF Admin record if it has none, so the bot can match the number
      const phone = p.phone || (dir[la[1]] || {}).phone || '';
      const S2 = (await A().get('c/students', { type: 'json' })) || {};
      if (phone && S2[rec.id] && !S2[rec.id].ph) { S2[rec.id].ph = phone.replace(/^\+7/, '8'); await putColl('students', S2); }
      return json({ ok: true, profile: { name: p.name, role: p.role, studentId: p.studentId, phone }, record: { id: rec.id, name: `${rec.first} ${rec.last}`.trim(), ph: S2[rec.id] && S2[rec.id].ph } });
    }
    // personal QR sign-in codes for students' accounts: {sids} → [{sid, name, link}] (a new code switches the old one off)
    // the investor's account and QR sign-in (opens /investor/ only): {name} → {link} (a new code switches the old one off)
    if (path === 'investor/qr' && method === 'POST') {
      const b = await req.json().catch(() => ({})), U2 = getStore({ name: 'ielts', consistency: 'strong' }), uid = 'inv-' + String(b.key || 'ruslan').replace(/[^a-z0-9-]/gi, '').toLowerCase().slice(0, 30);
      const name = String(b.name || 'Ruslan').slice(0, 80);
      const prof = (await U2.get(`u/${uid}/profile`, { type: 'json' })) || { createdAt: new Date().toISOString() };
      Object.assign(prof, { role: 'investor', name, via: 'qr' }); await U2.setJSON(`u/${uid}/profile`, prof);
      const { investorQr } = await import('../lib/investor-accounts.mjs'), link = await investorQr(uid);
      return link ? json({ ok: true, uid, name, link }) : fail(409, 'disabled');
    }
    if (path === 'qr' && method === 'POST') {
      const b = await req.json().catch(() => ({})), U2 = getStore({ name: 'ielts', consistency: 'strong' });
      const dir = (await U2.get('directory', { type: 'json' })) || {}, out = [];
      for (const sid of (Array.isArray(b.sids) ? b.sids : []).slice(0, 40)) {
        const e = Object.entries(dir).find(([, d]) => d.studentId === sid);
        if (!e) { out.push({ sid, error: 'no account' }); continue; }
        const code = await makeQr(e[0], sid, e[1].name || '');
        out.push({ sid, name: e[1].name || '', link: 'https://intellectfirst.com/api/school/qr/' + code });
      }
      return json({ ok: true, out });
    }
    // the director's own private student (not IF Academy's): account track "private", a private class c-pv-<uid> taught by the
    // director, and no IF Admin record. {label, schedule, bookId, unlinkSid} — unlinkSid: an IF Admin record to detach from the account
    // make an account staff: {position:'teacher'|'manager'|'smm'|'reception'|'other', teacherId?} (same as Admin → access → approve staff)
    const sa = path.match(/^accounts\/([A-Za-z0-9-]+)\/staff$/);
    if (sa && method === 'POST') {
      const b = await req.json().catch(() => ({})), U = getStore({ name: 'ielts', consistency: 'strong' }), uid = sa[1];
      const dir = (await U.get('directory', { type: 'json' })) || {}, p = await U.get(`u/${uid}/profile`, { type: 'json' });
      if (!p) return fail(404, 'account');
      const pos = ['teacher', 'manager', 'smm', 'reception', 'other'].includes(b.position) ? b.position : 'teacher';
      p.role = pos === 'manager' ? 'admin' : 'teacher'; p.staffPos = pos; p.track = ''; p.manager = pos === 'manager'; p.smm = pos === 'smm'; delete p.request; delete p.declined;
      if (b.teacherId) {
        const S4 = getStore({ name: 'school', consistency: 'strong' }), list = (await S4.get('teachers', { type: 'json' })) || [];
        list.forEach(t => { if (t.uid === uid) t.uid = null; }); const t = list.find(x => x.id === b.teacherId);
        if (t) { t.uid = uid; if (!t.phone && p.phone) t.phone = p.phone; p.teacherId = t.id; } await S4.setJSON('teachers', list);
      }
      await U.setJSON(`u/${uid}/profile`, p);
      dir[uid] = { ...(dir[uid] || {}), role: p.role, staffPos: pos, duty: p.smm ? 'smm' : p.manager ? 'manager' : '', track: '', request: null, teacherId: p.teacherId || null }; await U.setJSON('directory', dir);
      return json({ ok: true, profile: { name: p.name, role: p.role, staffPos: pos, teacherId: p.teacherId || null } });
    }
    // a staff member has left the team (28 Dec 2026): the account keeps its sign-in but loses staff access (no dashboard,
    // no staff bot), with no free study access either. Past lessons and pay stay under the teacher's id. Never the director.
    const lx = path.match(/^accounts\/([A-Za-z0-9-]+)\/leftstaff$/);
    if (lx && method === 'POST') {
      const U = getStore({ name: 'ielts', consistency: 'strong' }), uid = lx[1];
      const dir = (await U.get('directory', { type: 'json' })) || {}, p = await U.get(`u/${uid}/profile`, { type: 'json' });
      if (!p) return fail(404, 'account');
      if (p.teacherId === 't-abdoulie' || p.founder) return fail(403, 'director');
      const was = { role: p.role, staffPos: p.staffPos || '', teacherId: p.teacherId || '' };
      p.role = 'guest'; p.track = 'outside'; p.declined = true; p.manager = false; p.smm = false;
      delete p.staffPos; delete p.teacherId; delete p.request; p.paidUntil = null; p.trialUntil = new Date(0).toISOString();
      p.leftStaff = { at: new Date().toISOString(), was };
      await U.setJSON(`u/${uid}/profile`, p);
      dir[uid] = { ...(dir[uid] || {}), role: 'guest', staffPos: '', duty: '', track: 'outside', request: null, teacherId: null, declined: true }; await U.setJSON('directory', dir);
      return json({ ok: true, profile: { name: p.name, role: p.role }, was });
    }
    // the courses a student studies in their account (the "Goal" on My account and IF App levels), e.g. after a move to a higher group
    //   POST accounts/<uid>/study {study: ['ge:B1'], goals: 'General English B1 Intermediate'} (director, 21 Dec 2026)
    const sy = path.match(/^accounts\/([A-Za-z0-9-]+)\/study$/);
    if (sy && method === 'POST') {
      const b = await req.json().catch(() => ({})), U = getStore({ name: 'ielts', consistency: 'strong' }), p = await U.get(`u/${sy[1]}/profile`, { type: 'json' });
      if (!p) return fail(404, 'account');
      const study = (Array.isArray(b.study) ? b.study : []).map(x => String(x).slice(0, 20)).filter(x => /^[a-z]+:[A-Za-z0-9-]+$/.test(x)).slice(0, 8);
      if (!study.length) return fail(400, 'study');
      p.study = study; if (b.goals) p.goals = String(b.goals).slice(0, 200);
      await U.setJSON(`u/${sy[1]}/profile`, p);
      return json({ ok: true, study: p.study, goals: p.goals || '' });
    }
    // full access until a date while the student stays at IF Academy (pause/leave still limits it): POST accounts/<uid>/fulluntil {until:'2027-04-30'} ({until:''} removes it)
    const fu = path.match(/^accounts\/([A-Za-z0-9-]+)\/fulluntil$/);
    if (fu && method === 'POST') {
      const b = await req.json().catch(() => ({})), U = getStore({ name: 'ielts', consistency: 'strong' }), p = await U.get(`u/${fu[1]}/profile`, { type: 'json' });
      if (!p) return fail(404, 'account');
      const d = String(b.until || '');
      if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) return fail(400, 'until');
      if (d) p.fullUntil = d + 'T23:59:59+05:00'; else delete p.fullUntil;
      await U.setJSON(`u/${fu[1]}/profile`, p);
      return json({ ok: true, role: p.role, studentId: p.studentId || null, fullUntil: p.fullUntil || null });
    }
    // IF Alumni access for a set end date (director, 26 Dec 2026: an alumna for 6 months free, not the usual year):
    // POST accounts/<uid>/alumni {until:'2027-06-26'} → role student, track alumni, alumniUntil; after that date a free account unless paid
    const al = path.match(/^accounts\/([A-Za-z0-9-]+)\/alumni$/);
    if (al && method === 'POST') {
      const b = await req.json().catch(() => ({})), U = getStore({ name: 'ielts', consistency: 'strong' }), uid = al[1], p = await U.get(`u/${uid}/profile`, { type: 'json' });
      if (!p) return fail(404, 'account');
      if (p.role === 'teacher' || p.role === 'admin') return fail(400, 'staff');
      const d = String(b.until || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Date.parse(d) < Date.now()) return fail(400, 'until');
      Object.assign(p, { role: 'student', track: 'alumni', alumni: true, alumniUntil: d + 'T23:59:59+05:00' }); delete p.request; delete p.declined; delete p.limited;
      await U.setJSON(`u/${uid}/profile`, p);
      const dir = (await U.get('directory', { type: 'json' })) || {}; dir[uid] = { ...(dir[uid] || {}), track: 'alumni', role: 'student', alumni: true, request: null }; await U.setJSON('directory', dir);   // request: null clears 'Waiting for you'
      return json({ ok: true, name: p.name || '', role: p.role, track: p.track, alumniUntil: p.alumniUntil, request: dir[uid].request });
    }
    const pa = path.match(/^accounts\/([A-Za-z0-9-]+)\/private$/);
    if (pa && method === 'POST') {
      const b = await req.json().catch(() => ({})), U = getStore({ name: 'ielts', consistency: 'strong' }), uid = pa[1];
      const dir = (await U.get('directory', { type: 'json' })) || {}, p = await U.get(`u/${uid}/profile`, { type: 'json' });
      if (!p) return fail(404, 'account');
      p.track = 'private'; p.role = 'student'; delete p.studentId; delete p.request;
      if (+b.freeMonths > 0) { const d = new Date(); d.setMonth(d.getMonth() + Math.min(24, Math.round(+b.freeMonths))); p.freeUntil = d.toISOString(); }   // free access for a set time
      if (b.level) p.level = String(b.level).slice(0, 40);
      await U.setJSON(`u/${uid}/profile`, p);
      dir[uid] = { ...(dir[uid] || {}), track: 'private', role: 'student' }; delete dir[uid].studentId; await U.setJSON('directory', dir);
      if (b.unlinkSid) { const list = await loadStudents(), rec = list.find(x => x.id === b.unlinkSid); if (rec && rec.uid === uid) { rec.uid = ''; await saveStudents(list); } }
      const S3 = getStore({ name: 'school', consistency: 'strong' }), classes = await S3.get('classes', { type: 'json' });
      if (!Array.isArray(classes) || !classes.length) return fail(409, 'no-classes');
      const id = 'c-pv-' + uid, c = classes.find(x => x.id === id) || (classes.push({ id }), classes[classes.length - 1]);
      Object.assign(c, { label: String(b.label || (p.name || 'Student') + ' (individual)'), uids: [uid], teacherId: 't-abdoulie', private: true, schedule: String(b.schedule || c.schedule || ''), room: c.room || '' });
      if (b.bookId) c.bookId = String(b.bookId);
      if (!c.meet) c.meet = 'IFAcademy-' + String(c.label).replace(/[^A-Za-z0-9]/g, '') + '-' + Math.random().toString(36).slice(2, 8);
      delete c.left; delete c.leftOn;
      await S3.setJSON('classes', classes);
      return json({ ok: true, profile: { name: p.name, track: p.track, role: p.role, level: p.level || '', classChoice: p.classChoice || '', study: p.study || [], freeUntil: p.freeUntil || null }, class: c });
    }
    // lesson clock-in log: read a month, or correct one lesson's clock-in time (the director's corrections)
    // resend a class's latest online test to the students who connected to the bot after it was sent: {classId, id?}
    // a class's homework items (GET ?classId=) and the director's homework checks for students: {id, checks: {sid: done|part|not|''}}
    if (path === 'homework' && method === 'GET') {
      const { loadHomework } = await import('../lib/homework.mjs'), cid = url.searchParams.get('classId') || '';
      return json({ items: (await loadHomework()).filter(h => !cid || h.classId === cid).slice(-20) });
    }
    if (path === 'homework/check' && method === 'POST') {
      const b = await req.json().catch(() => ({})), { setCheck, clean, addHomework } = await import('../lib/homework.mjs');
      if (!b.id && b.create) {   // homework that was set in class but never entered: add it quietly (no message to the class), then check it
        const { doc } = await import('../lib/bot-core.mjs'), cls = (await doc('classes')).find(c => c.id === b.create.classId); if (!cls) return fail(404, 'class');
        const item = clean(b.create, cls, 'Abdoulie Manneh'); if (!item) return fail(400, 'homework'); await addHomework(item); b.id = item.id;
      }
      let h = null; for (const [sid, s] of Object.entries(b.checks || {})) { h = await setCheck(String(b.id || ''), sid, s, 'Director', () => true); if (!h) return fail(400, 'check ' + sid); }
      return json({ ok: true, id: h && h.id, checks: h && h.checks });
    }
    if (path === 'homework/resend' && method === 'POST') {
      const b = await req.json().catch(() => ({}));
      const { loadHomework } = await import('../lib/homework.mjs'), { tellClass } = await import('../lib/hwsend.mjs'), { doc } = await import('../lib/bot-core.mjs');
      const cls = (await doc('classes')).find(c => c.id === b.classId); if (!cls) return fail(404, 'class');
      const list = (await loadHomework()).filter(h => h.classId === cls.id && h.url && (!b.id || h.id === b.id));
      const item = list[list.length - 1]; if (!item) return fail(404, 'homework');
      if (b.dry) {   // who in the class is on the bot, and since when
        const { getLinks, uidsByStudent, inClass } = await import('../lib/bot-core.mjs'), links = await getLinks(), bySid = await uidsByStudent(links);
        const st = (await doc('students')).filter(s => inClass(cls, s) && !/withdrawn|finished|frozen/i.test(s.status || ''));
        return json({ item, students: st.map(s => { const u = s.uid || bySid[s.id] || (links['sid:' + s.id] ? 'sid:' + s.id : null), l = u && links[u]; return { sid: s.id, name: `${s.first} ${s.last}`.trim(), bot: l ? l.at || 'yes' : null }; }) });
      }
      if (b.test) {   // the teacher's exact test (e.g. 'f3'): fix the item so every link opens it
        const { matchTest } = await import('../lib/testcentres.mjs'), x = matchTest(item.url, String(b.test));
        if (!x) return fail(400, 'test');
        const all = await loadHomework(), it = all.find(h => h.id === item.id); Object.assign(it, { test: x[0], testTitle: x[1], text: x[1] });
        await getStore({ name: 'school', consistency: 'strong' }).setJSON('homework', all); Object.assign(item, it);
      }
      const r = await tellClass(cls, item, null, { since: b.all || b.sids ? '0' : (b.since || item.at), sids: Array.isArray(b.sids) ? b.sids : null, names: true });
      return json({ ok: true, item: { id: item.id, text: item.text, at: item.at, test: item.test || null }, ...r });
    }
    // the director's salary rule (kept with the pay rates; only the director sees it on the website)
    if (path === 'payrates/director' && method === 'PUT') {
      const b = await req.json().catch(() => ({}));
      const { loadRates, saveRates } = await import('../lib/payroll.mjs');
      const r = await loadRates(); r.director = { teacherId: 't-abdoulie', ...b };
      return json({ ok: true, director: (await saveRates(r)).director });
    }
    // English Files units Covered for a class (opens them for its students in IF App): {classId, book, units: ['1A', …], on}
    if (path === 'efcover' && method === 'POST') {
      const b = await req.json().catch(() => ({}));
      const classId = String(b.classId || ''), book = String(b.book || ''), units = Array.isArray(b.units) ? b.units.map(String) : [];
      if (!/^c-[\w-]+$/.test(classId) || !/^ef-[a-c][0-2]p?$/.test(book) || !units.length) return fail(400, 'args');
      const st = getStore({ name: 'ielts', consistency: 'strong' }), k = 'ef/cover/' + classId;
      const cv = (await st.get(k, { type: 'json' }).catch(() => null)) || {}; cv[book] = cv[book] || {};
      for (const u of units) { if (b.on === false) delete cv[book][u]; else cv[book][u] = cv[book][u] || { at: new Date().toISOString(), by: 'Abdoulie Manneh (via Claude)' }; }
      await st.setJSON(k, cv);
      return json({ ok: true, covered: Object.keys(cv[book]) });
    }
    // who taught one lesson (a cover): {key: '<classId>|<date>|<HH:MM>', teacherId | null} — pay and hours follow it
    // a message from the school bot to one staff account: {uid, text, lesson?: lesson key → Clock in / Register buttons}
    // class tasks still open: send them to students who connected to the bot after the task was sent ({classId?})
    if (path === 'ctask/status' && method === 'GET') { const { taskStatus } = await import('../lib/classtask.mjs'); return json(await taskStatus()); }
    if (path === 'ctask/sendlate' && method === 'POST') { const b = await req.json().catch(() => ({})), { sendLate } = await import('../lib/classtask.mjs'); return json({ ok: true, sent: await sendLate(String(b.classId || ''), !!b.force) }); }
    // a lesson taught outside the timetable (e.g. a teacher covering part of another class), paid by its length: store "school" → payextra
    if (path === 'payextra' && method === 'POST') {
      const b = await req.json().catch(() => ({}));
      if (!/^t-[\w-]+$/.test(String(b.teacherId || '')) || !/^\d{4}-\d{2}-\d{2}$/.test(String(b.date || '')) || !(+b.min > 0)) return fail(400, 'bad');
      const st = getStore({ name: 'school', consistency: 'strong' }), X = (await st.get('payextra', { type: 'json' })) || [];
      const id = String(b.id || `x-${b.teacherId}-${b.date}-${String(b.start || '').replace(':', '')}`);
      const it = { id, teacherId: b.teacherId, date: b.date, start: String(b.start || ''), end: String(b.end || ''), label: String(b.label || 'Lesson (recorded by the director)').slice(0, 120), min: Math.round(+b.min), note: String(b.note || 'Recorded by the director').slice(0, 200), ...(b.factor != null ? { factor: +b.factor } : {}) };
      const i = X.findIndex(x => x.id === id); if (i >= 0) X[i] = it; else X.push(it);
      await st.setJSON('payextra', X); return json({ ok: true, item: it });
    }
    const pm = path.match(/^payroll\/(\d{4}-\d{2})\/(t-[\w-]+)$/);   // one teacher's month (totals and deductions) — sync key only
    if (pm && method === 'GET') { const { payroll } = await import('../lib/payroll.mjs'), P = await payroll(pm[1], pm[2]), T = (P.teachers || []).find(x => x.teacherId === pm[2]) || {}; return json({ total: T.total, hours: T.hours, lessons: T.lessons, late: T.late, rule: T.rule, deduct: (T.items || []).filter(x => x.kind === 'deduct'), ...(url.searchParams.get('items') ? { items: T.items || [] } : {}) }); }
    // changes planned for a date (see lib/pending.mjs): GET the list, POST {items} to add, POST {apply:true} to apply what is due
    if (path === 'pending') {
      const P = await import('../lib/pending.mjs');
      if (method === 'GET') return json(await P.loadPending());
      if (method === 'POST') { const b = await req.json().catch(() => ({})); if (b.apply) return json({ ok: true, applied: await P.applyPending() }); return json({ ok: true, pending: await P.addPending(b.items) }); }
    }
    if (path === 'studentkb' && method === 'POST') { const b = await req.json().catch(() => ({})), { pushStudentKb } = await import('../lib/classtask.mjs'); return json({ ok: true, sent: await pushStudentKb(b.classId || null) }); }
    if (path === 'ctask/catchup' && method === 'POST') {
      const b = await req.json().catch(() => ({})), { catchUp } = await import('../lib/classtask.mjs');
      return json({ ok: true, sent: await catchUp(b.classId || null) });
    }
    if (path === 'party' && method === 'GET') { const { summary } = await import('../lib/party.mjs'), x = await summary(); return json({ text: x.text, coming: x.yes.length, no: x.no.length, none: x.none.length, pizza: x.pizza }); }
    if (path === 'party/send' && method === 'POST') {   // Game Night invitation: {dry:true} counts, {only:[uid]} a test send
      const b = await req.json().catch(() => ({})), { sendInvite } = await import('../lib/party.mjs');
      return json(await sendInvite({ dry: !!b.dry, only: Array.isArray(b.only) ? b.only.map(String) : null }));
    }
    if (path === 'staffmsg' && method === 'POST') {
      const b = await req.json().catch(() => ({}));
      if (!b.uid || !b.text) return fail(400, 'bad');
      const { getLinks, tgSend, tgToken } = await import('../lib/bot-core.mjs'), l = (await getLinks())[String(b.uid)];
      if (!l || !l.chatId || !tgToken()) return json({ ok: false, error: 'not-connected' });
      let kb = null;
      if (b.lesson) { const { lessonButtons } = await import('../lib/teachbot.mjs'); kb = { inline_keyboard: lessonButtons({ key: String(b.lesson) }, b.entry || null) }; }
      await tgSend(l.chatId, String(b.text).slice(0, 1500), kb ? { reply_markup: kb } : {});
      return json({ ok: true });
    }
    // a message to every student of one class in the bot (director, 15 Dec 2026): {classId, text, button?: {text, url}, dry?}
    //   dry: who would get it (names) and who is not connected. Students who left, are frozen or finished are skipped.
    // upload a library book with the sync key (director, 15 Dec 2026), the same way as the Library page:
    //   PUT libup/<id>?part=0,1,… (4 MB pieces), then PUT libup/<id>?parts=<count>&size=<bytes>
    const lu = /^libup\/([a-z0-9-]{1,60})$/.exec(path);
    if (lu && method === 'PUT') {
      const bk = libCatalog.books.find(x => x.id === lu[1]);
      if (!bk) return fail(404, 'book');
      const CS = 4 * 1024 * 1024, Md = getStore({ name: 'media', consistency: 'strong' }), key = 'library/' + bk.id + '.pdf';
      const part = url.searchParams.get('part'), parts = url.searchParams.get('parts');
      if (part != null) {
        if (!/^\d{1,3}$/.test(part)) return fail(400, 'part');
        const buf = await req.arrayBuffer(); if (!buf.byteLength || buf.byteLength > CS) return fail(413, 'piece');
        await Md.set(key + '~' + part, buf); return json({ ok: true });
      }
      const n = +parts, size = +url.searchParams.get('size');
      if (!(n >= 1 && n <= 200) || !(size > 0) || Math.ceil(size / CS) !== n) return fail(400, 'parts');
      await Md.setJSON(key + '~meta', { n, size, cs: CS });
      const have = (await S().get('libraryFiles', { type: 'json' })) || {}; have[bk.id] = { size, at: new Date().toISOString() }; await S().setJSON('libraryFiles', have);
      return json({ ok: true, id: bk.id, size });
    }
    // rebuilt lesson slides into the private media store with the sync key (director, 21 Dec 2026):
    //   PUT lessonmedia/lessons/<deck>/<folder>/<file>.webp|.json (one file, at most 4 MB); only under lessons/
    const lm = /^lessonmedia\/(lessons\/[a-z0-9-]{1,40}\/[a-z0-9-]{1,20}\/[A-Za-z0-9_.-]{1,60}\.(?:webp|png|jpg|json))$/.exec(path);
    if (lm && method === 'PUT') {
      if (lm[1].includes('..')) return fail(400, 'name');
      const buf = await req.arrayBuffer(); if (!buf.byteLength || buf.byteLength > 4 * 1024 * 1024) return fail(413, 'size');
      await getStore({ name: 'media', consistency: 'strong' }).set(lm[1], buf);
      return json({ ok: true, key: lm[1], bytes: buf.byteLength });
    }
    if (path === 'classdoc' && method === 'GET') return json((await S().get('classdoc/last', { type: 'json' })) || {});   // result of classdoc-background
    if (path === 'classmsg' && method === 'POST') {
      const b = await req.json().catch(() => ({}));
      const { doc, tgSend, tgToken } = await import('../lib/bot-core.mjs'), { roster } = await import('../lib/classtask.mjs');
      const cls = (await doc('classes')).find(c => c.id === String(b.classId || ''));
      if (!cls || !b.text) return fail(400, 'bad');
      const people = await roster(cls), on = people.filter(x => x.chatId), off = people.filter(x => !x.chatId).map(x => x.name);
      if (b.dry || !tgToken()) return json({ ok: true, dry: true, to: on.map(x => x.name), off, deckBook: cls.deckBook || '', library: (await S().get('libraryFiles', { type: 'json' })) || {} });
      const btn = b.button && /^https:\/\/intellectfirst\.com\//.test(String(b.button.url || '')) ? { reply_markup: { inline_keyboard: [[{ text: String(b.button.text || 'Open').slice(0, 60), url: String(b.button.url) }]] } } : {};
      const sent = [], failed = [];
      for (const x of on) { try { await tgSend(x.chatId, String(b.text).slice(0, 3500), btn); sent.push(x.name); } catch (e) { failed.push(x.name); } }
      return json({ ok: true, sent, failed, off });
    }
    if (path === 'staffdoc' && method === 'POST') {   // send a file to a staff member in the bot: {uid, filename, b64, caption}
      const b = await req.json().catch(() => ({}));
      if (!b.uid || !b.b64 || !/^[^/\\]{1,120}\.(docx|pdf|xlsx|pptx|png|jpg)$/i.test(String(b.filename || ''))) return fail(400, 'bad');
      const { getLinks, tgToken } = await import('../lib/bot-core.mjs'), l = (await getLinks())[String(b.uid)];
      if (!l || !l.chatId || !tgToken()) return json({ ok: false, error: 'not-connected' });
      const buf = Buffer.from(String(b.b64), 'base64'); if (!buf.length || buf.length > 20e6) return fail(400, 'size');
      const fd = new FormData(); fd.append('chat_id', String(l.chatId)); if (b.caption) fd.append('caption', String(b.caption).slice(0, 1000));
      fd.append('document', new Blob([buf]), String(b.filename));
      const r = await fetch(`https://api.telegram.org/bot${tgToken()}/sendDocument`, { method: 'POST', body: fd }).then(x => x.json()).catch(e => ({ ok: false, description: e.message }));
      return json({ ok: !!r.ok, error: r.ok ? undefined : r.description });
    }
    if (path === 'cover' && method === 'POST') {
      const b = await req.json().catch(() => ({}));
      if (!/^[^|]+\|\d{4}-\d{2}-\d{2}\|\d{2}:\d{2}/.test(String(b.key || ''))) return fail(400, 'key');
      const { setCover } = await import('../lib/cover.mjs');
      return json({ ok: true, lesson: await setCover(String(b.key), b.teacherId ? String(b.teacherId) : null, 'Director (via Claude)') });
    }
    // cancel one lesson for the director: {key:'<classId>|YYYY-MM-DD|HH:MM', reason:'slate'|'son'|'teacher', note?, atSchool?}
    // slate = late cancellation by the student (< 8 h): IF Admin UA, no make-up; teacher paid half only if at school waiting
    if (path === 'testtime' && method === 'POST') {   // {names:['Kiana Brisheva', …], min:10}: extra test minutes today (by first name)
      const b = await req.json().catch(() => ({})), min = Math.max(1, Math.min(60, Math.round(+b.min || 0))), st = getStore({ name: 'school', consistency: 'strong' });
      const d = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10), all = ((await st.get('testtime', { type: 'json' })) || []).filter(g => (g.until || g.day) >= d);
      const add = (Array.isArray(b.names) ? b.names : []).slice(0, 40).map(n => String(n).trim().split(/\s+/)[0].toLowerCase()).filter(Boolean)
        .map(n => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n, min, day: d, by: 'Director', ...(b.reset === 'l' ? { reset: 'l' } : {}), ...oldTest(b, d) }));   // reset:'l' = do the listening again (2 Dec 2026)
      all.push(...add); await st.setJSON('testtime', all); return json({ ok: true, added: add });
    }
    if (path === 'receipt/backfill' && method === 'POST') {   // {months:['2026-11'], max?, dry?, sids?}: receipts for payments made before receipts existed
      const b = await req.json().catch(() => ({})), months = (Array.isArray(b.months) ? b.months : []).filter(m => /^\d{4}-\d{2}$/.test(m)).slice(0, 3);
      if (!months.length) return fail(400, 'months');
      const { backfill } = await import('../lib/payreceipt.mjs');
      return json(await backfill(months, { max: Math.max(1, Math.min(15, +b.max || 8)), dry: !!b.dry, sids: Array.isArray(b.sids) ? b.sids : null }));
    }
    if (path === 'receipt/list' && method === 'GET') {   // ?sid=&month=: one student's receipts for a month (read only)
      const sid = url.searchParams.get('sid') || '', month = url.searchParams.get('month') || '';
      if (!/^[\w-]+$/.test(sid) || !/^\d{4}-\d{2}$/.test(month)) return fail(400, 'bad');
      const { receiptsFor } = await import('../lib/payreceipt.mjs'); return json({ sid, month, receipts: await receiptsFor(sid, month) });
    }
    if (path === 'receipt/silent-correct') return fail(403, 'director-signin');   // the director in person only, never with the key (lib/paycorrect.mjs)
    if (path === 'receipt/quietfix' && method === 'POST') {   // the director's correction of a duplicate entry, without a message to the family
      const b = await req.json().catch(() => ({})); const { quietCorrect } = await import('../lib/payreceipt.mjs');
      const r = await quietCorrect({ sid: b.sid, month: b.month, nos: b.nos, expect: b.expect, patch: b.patch, reason: b.reason, by: 'Director (via Claude)' });
      return json(r, r.error ? 409 : 200);
    }
    if (path === 'receipt/reissue' && method === 'POST') {   // {sid, month}: one receipt for everything paid that month (old ones cancelled)
      const b = await req.json().catch(() => ({})); if (!/^[\w-]+$/.test(String(b.sid || '')) || !/^\d{4}-\d{2}$/.test(String(b.month || ''))) return fail(400, 'bad');
      const { reissue } = await import('../lib/payreceipt.mjs'); return json(await reissue(b.sid, b.month));
    }
    if (path === 'receipt/resend' && method === 'POST') {   // {sid, month, waOnly?}: the latest receipt of that month, again
      const b = await req.json().catch(() => ({})); if (!/^[\w-]+$/.test(b.sid || '') || !/^\d{4}-\d{2}$/.test(b.month || '')) return fail(400, 'bad');
      const { resendFor } = await import('../lib/payreceipt.mjs'); return json(await resendFor(b.sid, b.month, b.waOnly));
    }
    if (path === 'lessonmove' && method === 'POST') {   // move one lesson: {key, date: YYYY-MM-DD, start: HH:MM, tell}
      const b = await req.json().catch(() => ({}));
      if (!b.key || !/^\d{4}-\d{2}-\d{2}$/.test(b.date || '') || !/^\d{2}:\d{2}$/.test(b.start || '')) return json({ error: 'key, date and start needed' }, 400);
      const { moveLesson } = await import('../lib/teachbot.mjs');
      try { return json({ ok: true, ...(await moveLesson(b.key, b.date, b.start, { by: 'Director (via Claude)', tell: !!b.tell })) }); } catch (e) { return json({ error: e.message }, 404); }
    }
    // a school break: every lesson from..to is cancelled by the school (no make-up, not counted in packages, not paid);
    // {from, to, note, keepTeachers:[ids] (their individual lessons go on), dry}. No message per lesson: the school
    // tells classes and teachers once (classmsg / staffmsg).
    if (path === 'breakcancel' && method === 'POST') {
      const b = await req.json().catch(() => ({}));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(b.from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(b.to || '') || b.to < b.from) return fail(400, 'from/to');
      const { doc, loadChanges, saveChanges, isIndividualClass } = await import('../lib/bot-core.mjs'), { lessonsOn } = await import('../lib/lessons.mjs');
      const classes = await doc('classes'), CH = await loadChanges(), keep = new Set(Array.isArray(b.keepTeachers) ? b.keepTeachers : []);
      const note = String(b.note || 'School holiday — no lesson (not counted, no make-up)').slice(0, 200), at = new Date().toISOString();
      const cancelled = [], kept = [], logs = {};
      for (let t = Date.parse(b.from + 'T00:00:00Z'); t <= Date.parse(b.to + 'T00:00:00Z'); t += 864e5) {
        const date = new Date(t).toISOString().slice(0, 10);
        for (const l of lessonsOn(classes, date, CH)) {
          if (l.cancelled || l.movedTo) continue;
          const cls = classes.find(c => c.id === l.classId) || {}, tid = (CH.cover && CH.cover[l.key] && CH.cover[l.key].teacherId) || l.teacherId || cls.teacherId;
          if (keep.has(cls.teacherId) && isIndividualClass(cls)) { kept.push(`${date} ${l.start} ${cls.label}`); continue; }
          if (l.kind === 'extra') { kept.push(`${date} ${l.start} ${cls.label} (extra lesson: cancel it by hand)`); continue; }
          const ck = l.kind === 'moved' ? l.from : l.key;   // a moved lesson is cancelled at its original slot
          cancelled.push({ key: ck, date, start: l.start, label: cls.label || l.label, teacherId: tid });
          if (!b.dry) {
            if (l.kind === 'moved') delete CH.moves[ck];
            CH.cancel[ck] = { note, by: 'Director (via Claude)', at, reason: 'school', noMakeup: true, holiday: true };
            const lk = date.slice(0, 7); (logs[lk] ||= []).push({ l: { ...l, key: ck, start: l.kind === 'moved' ? l.from.split('|')[2] : l.start }, cls, date: l.kind === 'moved' ? l.from.split('|')[1] : date });
          }
        }
      }
      if (!b.dry && cancelled.length) {
        await saveChanges(CH);
        const st = getStore({ name: 'school', consistency: 'strong' });
        for (const [lk, arr] of Object.entries(logs)) {
          const L = (await st.get('lessonlog/' + lk, { type: 'json' })) || {};
          for (const { l, cls, date } of arr) { const e = L[l.key] || (L[l.key] = { classId: cls.id, label: cls.label, date, start: l.start, teacherId: cls.teacherId }); e.cancelled = true; e.cancelReason = 'school'; e.note = note; e.correctedAt = at; e.correctedBy = 'Director (via Claude): school break'; }
          await st.setJSON('lessonlog/' + lk, L);
        }
      }
      return json({ ok: true, dry: !!b.dry, cancelled, kept });
    }
    if (path === 'lessoncancel' && method === 'POST') {
      const b = await req.json().catch(() => ({})), m = String(b.key || '').match(/^([^|]+)\|(\d{4}-\d{2}-\d{2})\|(\d{2}:\d{2})$/), why = String(b.reason || '');
      if (!m || (!b.undo && !['slate', 'son', 'teacher'].includes(why))) return fail(400, 'bad');
      const { doc, loadChanges, saveChanges, inClass } = await import('../lib/bot-core.mjs');
      if (b.undo) {   // the cancellation was a mistake: the lesson is back on the timetable and its register is cleared
        const CH = await loadChanges(); delete CH.cancel[b.key]; await saveChanges(CH);
        const st = getStore({ name: 'school', consistency: 'strong' }), lk = 'lessonlog/' + m[2].slice(0, 7), L = (await st.get(lk, { type: 'json' })) || {}, e = L[b.key];
        if (e) { for (const f of ['cancelled', 'cancelReason', 'note', 'marks', 'lateBy', 'takenAt', 'takenBy', 'alerted']) delete e[f]; e.correctedAt = new Date().toISOString(); e.correctedBy = 'Director (via Claude): cancellation undone'; await st.setJSON(lk, L); }
        return json({ ok: true, undone: b.key });
      }
      const cls = (await doc('classes')).find(c => c.id === m[1]); if (!cls) return fail(404, 'class');
      const NOTE = { son: 'Cancelled by the student on time — no charge, make-up to arrange', slate: 'Late cancellation by the student (less than 8 hours) — charged (UA)', teacher: 'Cancelled by the teacher / school — make-up to arrange' };
      const note = String(b.note || NOTE[why]).slice(0, 200), CH = await loadChanges();
      delete CH.moves[b.key];
      CH.cancel[b.key] = { note, by: 'Director (via Claude)', at: new Date().toISOString(), reason: why, ...(why === 'slate' ? { noMakeup: true, lateCancel: true } : {}), ...(b.atSchool ? { atSchool: true } : {}) };
      await saveChanges(CH);
      let reg = null;
      if (why !== 'teacher') {
        const marks = {}; (await doc('students')).filter(s => inClass(cls, s) && !/withdrawn|finished|frozen/i.test(s.status || '')).forEach(s => { marks[s.id] = why === 'son' ? 'exc' : 'abs'; });
        const tm = (/(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/.exec(cls.schedule || '') || [])[2];
        reg = await saveRegister({ key: b.key, classId: cls.id, label: cls.label, date: m[2], start: m[3], end: tm, teacherId: cls.teacherId }, marks, {}, { uid: 'director', name: 'Director (via Claude)', role: 'admin', quiet: true });
      }
      const st = getStore({ name: 'school', consistency: 'strong' }), lk = 'lessonlog/' + m[2].slice(0, 7), L = (await st.get(lk, { type: 'json' })) || {};
      const e = L[b.key] || (L[b.key] = { classId: cls.id, label: cls.label, date: m[2], start: m[3], teacherId: cls.teacherId });
      e.cancelled = true; e.cancelReason = why; e.note = note; delete e.checkIn; delete e.lateMin; e.correctedAt = new Date().toISOString(); e.correctedBy = 'Director (via Claude)';
      await st.setJSON(lk, L);
      // a lesson still to come: its teacher (or the cover teacher) is told in the bot
      if (Date.parse(m[2] + 'T' + m[3] + ':00+05:00') > Date.now()) {
        const tid = (CH.cover && CH.cover[b.key] && CH.cover[b.key].teacherId) || cls.teacherId;
        const HEAD = { son: '🙋 Cancelled by the student — on time', slate: '⏰ Late cancellation by the student', teacher: '❌ Lesson cancelled by the school' };
        const { tellTeacher } = await import('../lib/cover.mjs');
        await tellTeacher({ teacherId: tid }, `${HEAD[why]}\n${cls.label} · ${m[2].slice(8)}.${m[2].slice(5, 7)} ${m[3]}${b.note ? '\nReason: ' + String(b.note).slice(0, 200) : ''}`).catch(e => console.error('lessoncancel → teacher', e.message));
      }
      return json({ ok: true, cancel: CH.cancel[b.key], register: reg && { ifadmin: reg.ifadmin } });
    }
    const ll = path.match(/^lessonlog\/(\d{4}-\d{2})(?:\/(.+))?$/);
    if (ll) {
      const st = getStore({ name: 'school', consistency: 'strong' }), key = 'lessonlog/' + ll[1];
      const L = (await st.get(key, { type: 'json' })) || {};
      if (method === 'GET' && !ll[2]) return json(L);
      const k = ll[2] && decodeURIComponent(ll[2]);
      if (method === 'PATCH' && k) {
        const b = await req.json().catch(() => ({})), m = k.match(/^([^|]+)\|(\d{4}-\d{2}-\d{2})\|(\d{2}):(\d{2})(?:\|m~\d{4}-\d{2}-\d{2}~\d{2}:\d{2})?$/);   // a moved lesson keeps |m~<old date>~<old time>
        // the director corrects a register (e.g. a student marked late by mistake): {marks:{sid:'on'|'late'|…}, lateBy:{sid:min}}
        if (m && b.marks && typeof b.marks === 'object' && !b.checkIn) {
          const e0 = L[k] || {};
          const lesson = { key: k, classId: m[1], label: e0.label || '', date: m[2], start: `${m[3]}:${m[4]}`, end: e0.end, teacherId: e0.teacherId };
          const r = await saveRegister(lesson, b.marks, b.lateBy || {}, { uid: 'director', name: 'Director (via Claude)', role: 'admin', quiet: true });
          return json({ ok: true, ...r });
        }
        if (!m || !b.checkIn || isNaN(Date.parse(b.checkIn))) return fail(400, 'bad');
        const at = Date.parse(`${m[2]}T${m[3]}:${m[4]}:00+05:00`);
        const e = L[k] || (L[k] = { classId: m[1], label: String(b.label || ''), date: m[2], start: `${m[3]}:${m[4]}` });
        if (b.end) e.end = String(b.end); if (b.teacherId) e.teacherId = String(b.teacherId);
        e.checkIn = new Date(b.checkIn).toISOString(); e.lateMin = Math.round((Date.parse(b.checkIn) - at) / 60000);
        if (b.by) e.by = b.by; delete e.noShow; delete e.alerted; e.cancelled = false;
        if (b.min != null) { if (+b.min > 0) e.min = Math.round(+b.min); else delete e.min; }
        if (b.free != null) { if (b.free) e.free = true; else delete e.free; }   // a free lesson (e.g. compensation): counted as taught, not paid   // the length actually taught, when it differs from the timetable (payroll)
        e.correctedAt = new Date().toISOString(); e.correctedBy = 'Director (via Claude)'; if (b.note) e.note = String(b.note).slice(0, 200);
        await st.setJSON(key, L); return json({ ok: true, entry: e });
      }
    }
    if (path === 'lockstatus' && method === 'GET') {   // are the page keys for the encrypted test pages on the site? (yes/no only)
      const k = (await getStore({ name: 'school', consistency: 'strong' }).get('lockKeys', { type: 'json' })) || {};
      return json({ ks: !!k.ks, kt: !!k.kt });
    }
    if (path === 'monthrows' && (method === 'GET' || method === 'POST')) { const { ensureMonthRows } = await import('../lib/monthrows.mjs'), m = url.searchParams.get('month') || ''; if (!/^\d{4}-\d{2}$/.test(m)) return fail(400, 'month'); return json(await ensureMonthRows(m, { dry: method === 'GET' })); }
    if (path === 'paysoon' && method === 'GET') { const P = await import('../lib/paysoon.mjs'), it = await P.paymentsAhead(+url.searchParams.get('days') || 7, { overdue: true }); return json({ items: it, text: P.aheadText(it) }); }
    if (path === 'alerts' && method === 'GET') {
      const today = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('date') || '') ? url.searchParams.get('date') : new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
      const [G, S, Att, P] = await Promise.all(['groups', 'students', 'attendance', 'payments'].map(getColl));
      return json(paymentAlerts(G, S, Att, P, today));
    }
    if (path === 'backup' && method === 'POST') {
      const prev = {}; for (const c of COLLS) prev[c] = await getColl(c);
      const key = 'backup/' + new Date().toISOString().replace(/[:.]/g, '-'); await A().setJSON(key, prev);
      return json({ ok: true, key });
    }
    return fail(404, 'route');
  }
  let user; try { user = (await tgAccount(req)) || (await refreshSession().catch(() => null), await getUser()); } catch { user = null; }
  if (!user) return fail(401, 'signin');
  const profile = (await U().get(`u/${user.id}/profile`, { type: 'json' })) || null;
  if (profile?.role !== 'admin') return fail(403, 'admin');
  // The manager (an admin account that is not the director) keeps students, groups, attendance, tuition payments, staff and
  // results, but never the school's expenses or financial reports (director, 23 Dec 2026). The sync-key routes above are unchanged.
  const director = profile.teacherId === 't-abdoulie', HIDDEN = director ? [] : ['expenses'];
  const shown = c => !HIDDEN.includes(c);
  // A paid amount that was typed too high, corrected without a message to anybody (lib/paycorrect.mjs). Only the director, signed in.
  if (path === 'receipt/silent-correct') {
    if (!director) return fail(403, 'director');
    const { lookAt, silentCorrect } = await import('../lib/paycorrect.mjs');
    let r; if (method === 'GET') r = await lookAt(url.searchParams.get('sid'), url.searchParams.get('month'));
    else if (method === 'POST') {
      const from = req.headers.get('origin'); if (from && from !== url.origin) return fail(403, 'origin');
      if (!/^application\/json/.test(req.headers.get('content-type') || '')) return fail(415, 'json');
      r = await silentCorrect(await req.json().catch(() => null), { uid: user.id });
    } else return fail(405, 'method');
    return json(r, r.ok ? 200 : r.error === 'bad' ? 400 : r.error === 'unfinished' ? 503 : 409);
  }

  if (path === 'app' && method === 'GET') {
    let html; try { html = await appHtml(); } catch (e) { console.error('ifadmin decrypt', e?.message); html = null; }
    if (!html) return fail(423, 'locked');
    return new Response(html, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
  if (path === 'me' && method === 'GET') return json({ id: user.id, name: profile.name || '', email: user.email, main: profile.teacherId === 't-abdoulie' });
  if (path === 'all' && method === 'GET') {
    const out = {}; await Promise.all(COLLS.filter(c => c !== 'mine').map(async c => { out[c] = shown(c) ? await getColl(c) : {}; }));
    return json({ collections: out, hidden: HIDDEN, stamp: (await A().get('stamp', { type: 'json' })) || {} });
  }
  if (path === 'stamp' && method === 'GET') return json({ stamp: (await A().get('stamp', { type: 'json' })) || {} });

  const d = path.match(/^doc\/([a-z]+)\/(.+)$/);
  if (d && COLLS.includes(d[1]) && ID.test(decodeURIComponent(d[2]))) {
    const c = d[1], id = decodeURIComponent(d[2]);
    if (!shown(c)) return fail(403, 'director');
    if ((c === 'payments' || c === 'expenses') && (method === 'PUT' || method === 'DELETE')) return payMonth(req, id, !director, c);
    const map = await getColl(c);
    if (method === 'PUT') {
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(400, 'doc');
      if (JSON.stringify(body).length > 900000) return fail(413, 'big');
      map[id] = body; await putColl(c, map); return json({ ok: true });
    }
    if (method === 'DELETE') { delete map[id]; await putColl(c, map); return json({ ok: true }); }
  }

  /* ---------- AI assistant: write what happened, check the changes, apply ---------- */
  const loadAll = async () => { const D = {}; await Promise.all(COLLS.filter(c => c !== 'mine').map(async c => { D[c] = await getColl(c); })); return D; };
  const loadShown = async () => { const D = await loadAll(); for (const c of HIDDEN) D[c] = {}; return D; };
  const hiddenOp = ops => !director && ops.some(o => o && o.op === 'expense');
  if (path === 'ai' && method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const msgs = (Array.isArray(b.messages) ? b.messages : []).filter(m => m && typeof m.content === 'string').slice(-12);
    if (!msgs.length || msgs.at(-1).role !== 'user') return fail(400, 'message');
    const D = await loadShown();
    const files = (Array.isArray(b.files) ? b.files : []).filter(f => f && typeof f.data === 'string' && /^(image\/(jpeg|png|webp|gif)|application\/pdf)$/.test(f.type || '')).slice(0, 4);
    if (files.reduce((n, f) => n + f.data.length, 0) > 5.5e6) return fail(413, 'too big');
    let r; try { r = await chat(D, msgs, files); } catch (e) { console.error('ifadmin ai', e?.status, e?.message); return fail(502, 'ai'); }
    if (r.ops && r.ops.length) { const C = JSON.parse(JSON.stringify(D)), pv = run(C, r.ops); r.lines = pv.lines; r.errors = pv.errors;
      r.seen = Object.fromEntries(rowChanges(D.payments, C.payments).map(x => [seenKey(x), x.before])); }   // the payments this proposal was made from: comes back with "Apply"
    return json(r);
  }
  if (path === 'testtime' && method === 'POST') {   // the signed-in director or manager: extra test minutes / reopen the listening today (2 Dec 2026)
    const b = await req.json().catch(() => ({})), min = Math.max(1, Math.min(60, Math.round(+b.min || 0))), st = getStore({ name: 'school', consistency: 'strong' });
    const d = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10), all = ((await st.get('testtime', { type: 'json' })) || []).filter(g => (g.until || g.day) >= d);
    const add = (Array.isArray(b.names) ? b.names : []).slice(0, 40).map(n => String(n).trim().split(/\s+/)[0].toLowerCase()).filter(Boolean)
      .map(n => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n, min, day: d, by: 'Director', ...(b.reset === 'l' ? { reset: 'l' } : {}), ...oldTest(b, d) }));
    all.push(...add); await st.setJSON('testtime', all); return json({ ok: true, added: add });
  }
  if (path === 'ai/apply' && method === 'POST') {
    const b = await req.json().catch(() => ({}));
    if (!Array.isArray(b.ops) || !b.ops.length) return fail(400, 'ops');
    if (hiddenOp(b.ops)) return fail(403, 'director');
    // key: one press of "Apply". Sent again (no answer, a second tap) it is the same press, not a second payment
    const id = /^[\w-]{16,40}$/.test(b.key || '') ? b.key : new Date().toISOString().replace(/[:.]/g, '-') + '-' + Math.random().toString(36).slice(2, 8), op = 'ai:' + id;
    const had = b.key ? await A().get('undo/' + id, { type: 'json' }) : null;
    if (had?.undone) return payFail(payError('undone', 'These changes were already undone.')); if (had?.done) return json({ ...had.done, undo: id });
    const before = await loadAll(), copy = () => JSON.parse(JSON.stringify(before)); let D = copy(), res = run(D, b.ops);
    if (!res.touched.size) return json({ lines: res.lines, saved: 0 });
    const undo = {}; for (const c of res.touched) if (c !== 'payments' && c !== 'expenses') undo[c] = before[c];
    let entry = { at: new Date().toISOString(), by: user.email, ops: b.ops, before: undo, payRows: [] };
    if (res.touched.has('payments')) {   // first, because it is the part that can be refused; then nothing else is saved either
      try {
        const o = await changePayments(async P => {
          const mine = Object.entries(P).flatMap(([month, d]) => Object.entries(d?.rows || {}).filter(([, r]) => hasOp(r, op)).map(([sid]) => ({ month, sid })));
          if (mine.length) return { skip: true, repeated: true };
          const was = JSON.parse(JSON.stringify(P)); D = copy(); D.payments = P; res = run(D, b.ops); const ch = rowChanges(was, P);
          if (ch.length && (!b.seen || typeof b.seen !== 'object')) throw payError('reload', 'This page is out of date. Reload it and ask again. Nothing was saved.');
          const bad = ch.filter(x => !Object.hasOwn(b.seen, seenKey(x)) || !same(b.seen[seenKey(x)], x.before)).map(({ month, sid }) => ({ month, sid }));
          if (bad.length) throw payError('stale', 'These payments have changed since the assistant looked at them. Nothing was saved. Please ask again.', { rows: bad });
          if (!director) notTwice(D.students, was, P);
          for (const x of ch) addOp(rowOf(P, x.month, x.sid), op);
          if (D.payments !== P) throw new Error('payments moved'); entry.lines = res.lines; entry.payRows = ch.map(x => ({ ...x, after: rowOf(P, x.month, x.sid) }));
          await A().setJSON('undo/' + id, entry); return ch.length ? {} : { skip: true };
        });
        if (o.repeated) { entry = had || entry; if (entry.lines) res.lines = entry.lines; }
      } catch (e) { return payFail(e); }
    } else await A().setJSON('undo/' + id, entry);
    if (res.touched.has('expenses')) {   // the new ones are added to the newest list, each once for this press; the undo record knows exactly which they are
      const was = before.expenses, fresh = Object.entries(D.expenses).flatMap(([month, d]) => Object.entries(d?.items || {}).filter(([x]) => !was[month]?.items?.[x]).map(([, item]) => ({ month, item })));
      try { entry.expItems = (await addItems(fresh.map((x, i) => ({ ...x, op: `${op}:${i}` })))).map(({ month, id, item }) => ({ month, id, item })); await A().setJSON('undo/' + id, entry); } catch (e) { return payFail(payError(e.code === 'busy' && !entry.payRows.length ? 'busy' : 'unsure', (entry.payRows.length ? 'The payment was saved. The expense may not be.' : 'The expense may not be saved.') + ' Press Apply again: nothing is saved twice.', { cause: e }), 'expense'); }
    }
    for (const c of res.touched) if (c !== 'payments' && c !== 'expenses') await putColl(c, D[c]);
    // a new group also becomes a website class (teacher, timetable, room): "My classes", check-in and registers use it
    for (const g of D.newGroups || []) {
      try {
        const W = getStore({ name: 'school', consistency: 'strong' });
        const classes = (await W.get('classes', { type: 'json' })) || [], teachers = (await W.get('teachers', { type: 'json' })) || [];
        const tn = g.teacher.toLowerCase(), t = tn && teachers.find(x => (x.name || '').toLowerCase() === tn || (x.name || '').toLowerCase().split(' ')[0] === tn.split(' ')[0] && (x.name || '').toLowerCase().includes(tn.split(' ').slice(-1)[0]));
        const ex = classes.find(c => c.id === 'c-' + g.id);
        if (!ex) classes.push({ id: 'c-' + g.id, label: g.n, teacherId: t ? t.id : '', schedule: g.sch || '', room: g.room || '' });
        else { ex.label = g.n; if (t) ex.teacherId = t.id; if (g.sch) ex.schedule = g.sch; if (g.room) ex.room = g.room; }
        await W.setJSON('classes', classes);
        res.lines.push({ ok: true, text: `Website class · ${g.n}: ${t ? 'teacher ' + t.name : g.teacher ? 'teacher “' + g.teacher + '” not found, set it in Admin → Classes' : g.update ? 'teacher unchanged' : 'no teacher yet'}${g.sch ? ' · ' + g.sch : ''}` });
      } catch (e) { console.error('website class', e.message); }
    }
    if ((D.slots || []).length) {   // individual students' own lesson times and teacher (website classes)
      try {
        const teachers = (await getStore({ name: 'school', consistency: 'strong' }).get('teachers', { type: 'json' })) || [];
        const tid = n => { const t = String(n || '').toLowerCase().trim(); if (!t) return ''; const x = teachers.find(y => (y.name || '').toLowerCase() === t) || teachers.find(y => (y.name || '').toLowerCase().split(' ')[0] === t.split(' ')[0]); return x ? x.id : ''; };
        const miss = D.slots.filter(x => x.teacher && !tid(x.teacher)).map(x => x.teacher);
        await applyTimetable({ individual: D.slots.map(x => [x.sid, x.gid, x.sch, tid(x.teacher), x.room]) });
        res.lines.push({ ok: true, text: `Website: ${D.slots.length} individual timetable${D.slots.length > 1 ? 's' : ''} saved${miss.length ? ' (teacher not found: ' + miss.join(', ') + ' — set it in Admin → Classes)' : ''}` });
      } catch (e) { console.error('slots', e.message); }
    }
    const done = { lines: res.lines, saved: res.lines.filter(l => l.ok).length }; await A().setJSON('undo/' + id, { ...entry, done }).catch(e => console.error('undo record', e.message));
    return json({ ...done, undo: id });
  }
  if (path === 'ai/undo' && method === 'POST') {
    const b = await req.json().catch(() => ({}));
    const u = /^[\w-]{10,40}$/.test(b.id || '') && await A().get('undo/' + b.id, { type: 'json' });
    if (!u) return fail(404, 'undo');
    if (Object.keys(u.before || {}).some(c => !shown(c)) || (u.expItems?.length && !shown('expenses'))) return fail(403, 'director');
    if (u.undone) return json({ ok: true });
    const expFail = e => payFail(e, 'expense');
    try { if (u.before?.expenses) throw payError('stale', 'These changes were saved before an update. Please correct the expense by hand.', { rows: [] }); if (u.expItems?.length) await removeItems(u.expItems, { dry: true }); } catch (e) { return expFail(e); }   // look before anything is undone
    // payments first: only the rows these changes touched, and only while nobody has changed them since
    try { if (u.before?.payments) throw payError('stale', 'These changes were saved before an update. Please correct the payment by hand.', { rows: [] }); if (u.payRows?.length) await undoRows(u.payRows); } catch (e) { return payFail(e); }
    try { if (u.expItems?.length) await removeItems(u.expItems); } catch (e) { return expFail(e); }
    for (const [c, m] of Object.entries(u.before || {})) if (COLLS.includes(c)) await putColl(c, m || {});
    await A().setJSON('undo/' + b.id, { at: u.at, by: u.by, undone: new Date().toISOString() });
    return json({ ok: true });
  }

  if (path === 'restore' && method === 'POST') {
    if (!director) return fail(403, 'director');
    const b = await req.json().catch(() => ({}));
    const cols = b?.collections || {}; const done = {};
    const prev = {}; for (const c of COLLS) prev[c] = await getColl(c);
    const bk = 'backup/' + new Date().toISOString().replace(/[:.]/g, '-'), keep = async P => { prev.payments = P; if (Object.values(prev).some(m => Object.keys(m).length)) await A().setJSON(bk, prev); };
    const cleaned = m => Object.fromEntries(Object.entries(m).filter(([id, doc]) => ID.test(id) && doc && typeof doc === 'object'));
    if (cols.payments && typeof cols.payments === 'object') {   // seenPayments: what the page had when the director said yes. The backup holds exactly what is replaced
      try { if (!b.seenPayments || typeof b.seenPayments !== 'object') throw payError('reload', 'This page is out of date. Reload it and choose the backup again. Nothing was replaced.'); done.payments = (await replaceAll(b.seenPayments, cleaned(cols.payments), keep)).months; } catch (e) { return payFail(e); }
    } else await keep(prev.payments);
    for (const c of COLLS) {
      const m = cols[c]; if (c === 'payments' || !m || typeof m !== 'object') continue;
      const clean = cleaned(m);
      if (c === 'expenses') { try { await replaceExpenses(clean, async E => { if (!same(E, prev.expenses)) await A().setJSON(bk + '-expenses', { expenses: E }); }); } catch (e) { return payFail(e, 'expense'); } }   // saved by somebody since the backup copy: kept in a copy of its own
      else await putColl(c, clean); done[c] = Object.keys(clean).length;
    }
    return json({ restored: done });
  }
  return fail(404, 'route');
};

export const config = { path: ['/api/ifadmin', '/api/ifadmin/*'] };
