// IF Online (director, 8 Dec 2026): a Yandex Practicum-style online school.
//   • Students apply step by step: level, goal, plan (self-study on the apps / self-study + speaking sessions / 1-to-1 online),
//     a teacher chosen from profiles (never contacts), good times, and payment (Kaspi, or a bank transfer for clients in Russia).
//     They upload the receipt and access opens at once (director, 9 Dec 2026); the director checks the receipt afterwards and can remove access with one tap.
//     Kazakhstan: Kaspi Pay link to the business account first, a phone transfer second. Phone numbers live in env ONLINE_PAY_KZ / ONLINE_PAY_RU (public repo).
//   • Teachers apply to teach online. The director invites an applicant, the applicant picks one of the director's interview slots,
//     and the interview runs in IF Online Classroom video.
// Data: Netlify Blobs store "online". Payment details (Kaspi, the Russian number) live only in Blobs, set in the admin page.
import { getStore } from '@netlify/blobs';
import { getUser } from '@netlify/identity';
import { randomBytes } from 'node:crypto';
import { refreshSession, userFromToken } from '../lib/refresh.mjs';
import { tgAccount } from '../lib/tgauth.mjs';
import { keepOut, wall } from '../lib/investor-wall.mjs';
import { getLinks, tgSend, tgToken, addNote } from '../lib/bot-core.mjs';
import { jaasToken } from '../lib/classlive.mjs';
import { onlinePhoto, onlineTeacherList, teachesOnline, speakingEligible } from '../lib/online-roster.mjs';

import { SPEAK_POLICY, speakingBalances, speakingOptions, grantSpeaking, debitSpeaking, refundSpeaking } from '../lib/speak-policy.mjs';

const O = () => getStore({ name: 'online', consistency: 'strong' });
const U = () => getStore({ name: 'ielts', consistency: 'strong' });
const S = () => getStore({ name: 'school', consistency: 'strong' });
const P = () => getStore({ name: 'photos', consistency: 'strong' });
const json = (d, s = 200) => Response.json(d, { status: s, headers: { 'Cache-Control': 'no-store' } });
const fail = (s, error, more = {}) => json({ error, ...more }, s);
const str = (v, n = 200) => (v == null ? '' : String(v)).trim().slice(0, n);
const tok = () => randomBytes(18).toString('base64url');
const newId = p => p + Date.now().toString(36) + randomBytes(3).toString('hex');
const SITE = 'https://intellectfirst.com';

/* Market prices (8 Dec 2026): Kostanay / Kazakhstan online tutors 3,500–4,500 ₸ for 60 min with a local teacher; IF native lesson 14,000 ₸.
   Self-study is the IF app membership for people who do not study at IF Academy. 19 Dec 2026 (director): Kazakhstan is never dearer than Russia, at par or a little less, at the Bank of Russia rate (about 5.50 ₸ per ruble, 2 Dec 2026). Self-study 5,490 ₸ / 990 ₽, speaking prices updated 1 Jan 2027 for native/foreign teachers only. Rubles set against Russian self-study apps (Puzzle English Premium 999 ₽, Skyeng Self-Study 649–999 ₽, Lingualeo Premium 749 ₽ a month): 990 ₽. Editable in /online/admin/. Rubles for clients in Russia. */
const KASPI_PAY = 'https://pay.kaspi.kz/pay/mpzu5cjx';   // IF Academy business account
export const DEFAULT_PLANS = [
  { id: 'self', kind: 'self', kzt: 5490, rub: 990, sessions: 0, en: 'Self-study', ru: 'Самостоятельно',
    sub_en: 'All IF apps and courses at your level, AI speaking practice and marking', sub_ru: 'Все приложения и курсы IF вашего уровня, ИИ-практика речи и проверка' },
  { id: 'speak4', kind: 'speak', kzt: 20490, rub: 4290, sessions: 4, minutes: 20, speakingPolicy: SPEAK_POLICY, en: 'Self-study + 4 × 20-minute speaking sessions', ru: 'Самостоятельно + 4 разговорные сессии по 20 минут',
    sub_en: 'Everything in self-study, plus 4 × 20 min with a native or foreign teacher per month', sub_ru: 'Всё из самостоятельного + 4 × 20 мин с носителем языка или иностранным преподавателем в месяц' },
  { id: 'speak8', kind: 'speak', kzt: 34990, rub: 7590, sessions: 8, minutes: 20, speakingPolicy: SPEAK_POLICY, en: 'Self-study + 8 × 20-minute speaking sessions', ru: 'Самостоятельно + 8 разговорных сессий по 20 минут',
    sub_en: 'Everything in self-study, plus 8 × 20 min with a native or foreign teacher per month — about twice a week', sub_ru: 'Всё из самостоятельного + 8 × 20 мин с носителем языка или иностранным преподавателем в месяц — примерно дважды в неделю' },
  // 19 Dec 2026 (director): online with a local teacher is 55 000 ₸ for 8 × 60 min (9 900 ₽ unchanged); 12 × 60 min and
  // 8 × 90 min (the same 12 hours) are 80 000 ₸ / 13 900 ₽. In class the brochure price for 8 × 60 min stays 60 000 ₸.
  { id: 'one8', kind: 'one', kzt: 55000, rub: 9900, lessons: 8, mins: 60, en: '1-to-1 online, local teacher', ru: 'Индивидуально онлайн, местный преподаватель',
    sub_en: '8 × 60 min a month on IF Online Classroom, plus all apps', sub_ru: '8 × 60 мин в месяц в IF Online Classroom + все приложения' },
  { id: 'one12', kind: 'one', kzt: 80000, rub: 13900, lessons: 12, mins: 60, en: '1-to-1 online, local teacher, 3 lessons a week', ru: 'Индивидуально онлайн, местный преподаватель, 3 урока в неделю',
    sub_en: '12 × 60 min a month on IF Online Classroom, plus all apps', sub_ru: '12 × 60 мин в месяц в IF Online Classroom + все приложения' },
  { id: 'one8x90', kind: 'one', kzt: 80000, rub: 13900, lessons: 8, mins: 90, en: '1-to-1 online, local teacher, 90-minute lessons', ru: 'Индивидуально онлайн, местный преподаватель, уроки по 90 минут',
    sub_en: '8 × 90 min a month on IF Online Classroom, plus all apps', sub_ru: '8 × 90 мин в месяц в IF Online Classroom + все приложения' },
  { id: 'one8n', kind: 'one', kzt: 88000, rub: 19900, lessons: 8, en: '1-to-1 online, native speaker', ru: 'Индивидуально онлайн, носитель языка',
    sub_en: '8 × 60 min a month with a native teacher, plus all apps', sub_ru: '8 × 60 мин в месяц с носителем языка + все приложения' }
];
async function settings() {
  const s = (await O().get('settings', { type: 'json' })) || {};
  // 16 Dec 2026: 1-to-1 online with a local teacher went from 36 000 to 52 000 ₸ (director); an old saved price is replaced
  // ruble prices set against Russian online schools (Skyford, Skyeng, Englex): 9 900 ₽ local, 19 900 ₽ native
  // 19 Dec 2026: 55 000 ₸ / 9 900 ₽; the two earlier saved prices are replaced, any other saved price is kept
  const fix = p => { const d = DEFAULT_PLANS.find(x => x.id === p.id); if (d?.kind === 'speak') return p.speakingPolicy === SPEAK_POLICY ? { ...d, kzt: p.kzt, rub: p.rub } : { ...d }; return p.id === 'one8' ? { ...p, kzt: [36000, 52000].includes(+p.kzt) ? 55000 : p.kzt, rub: +p.rub === 5790 ? 9900 : p.rub }
    : p.id === 'one8n' && +p.rub === 13900 ? { ...p, rub: 19900 }
    // 19 Dec 2026: Kazakhstan at par with Russia: self-study 5 490 ₸ / 990 ₽ (was 4 990 ₸ / 790 ₽), speaking 4 15 900 ₸ (was 17 900), speaking 8 28 900 ₸ (was 32 900)
    : p.id === 'self' && [4990, 8990].includes(+p.kzt) ? { ...p, kzt: 5490, rub: [790, 1390].includes(+p.rub) ? 990 : p.rub }
    : p; };
  // a price list saved in /online/admin/ before a plan existed still gets the new plan, in the order of DEFAULT_PLANS
  const merged = saved => { const out = saved.map(fix), at = id => DEFAULT_PLANS.findIndex(d => d.id === id);
    for (const d of DEFAULT_PLANS) if (!out.some(p => p.id === d.id)) out.push(d);
    return out.map((p, i) => [p, at(p.id) < 0 ? 100 + i : at(p.id)]).sort((x, y) => x[1] - y[1]).map(x => x[0]); };
  return { plans: Array.isArray(s.plans) && s.plans.length ? merged(s.plans) : DEFAULT_PLANS, kaspiLink: s.kaspiLink || KASPI_PAY, kaspi: s.kaspi || process.env.ONLINE_PAY_KZ || '',
    ru: s.ru || process.env.ONLINE_PAY_RU || '', interviewMins: s.interviewMins || 30 };
}
const listOf = async k => (await O().get(k, { type: 'json' })) || [];
const saveList = (k, v) => O().setJSON(k, v.slice(-1000));

async function grant(a, by) {   // open the plan for a month: apps access, speaking minutes, income list, a note to the student
  a.status = 'paid'; a.paidAt = new Date().toISOString(); a.paidBy = by;
  // access to the apps for a month (as Admin → accounts "paid"), and the speaking sessions of the plan
  const p = await U().get(`u/${a.uid}/profile`, { type: 'json' }).catch(() => null);
  if (p) {
    a.prev = { paidUntil: p.paidUntil || null, onlinePlan: p.onlinePlan || null, track: p.track || null };   // to undo if the receipt is wrong
    const from = p.paidUntil && Date.parse(p.paidUntil) > Date.now() ? new Date(p.paidUntil) : new Date(); from.setMonth(from.getMonth() + 1);
    p.paidUntil = from.toISOString(); p.track = p.track || 'outside'; delete p.request;
    p.onlinePlan = { ...(p.onlinePlan || {}), plan: a.plan, kind: a.kind, teacher: a.teacher || '', teacherName: a.teacherName || '', until: p.paidUntil,
      ...grantSpeaking(p.onlinePlan, a), lessons: (a.lessons || 0) + (+(p.onlinePlan?.lessons) || 0) };   // legacy and new minutes remain separate
    if (a.teacher) p.teacherChoice = { uid: a.teacher, name: a.teacherName, at: a.at, times: a.times, note: a.goal };
    await U().setJSON(`u/${a.uid}/profile`, p);
  }
  // the school's income list: Kaspi payments only. Rubles are recorded by hand (exchange rate of the day), and so are
  // enquiries from other countries, whose amount and currency are agreed with the student (24 Dec 2026)
  if (a.cur === 'kzt' && a.pay !== 'agree') {
    const fin = (await S().get('finance', { type: 'json' })) || [], today = new Date().toISOString().slice(0, 10);
    fin.push({ id: newId('f'), month: today.slice(0, 7), date: today, type: 'income', category: 'IF Online', amount: a.amount, note: `${a.name} · ${a.planName}`, source: `online:${a.id}` });
    await S().setJSON('finance', fin);
  }
  await addNote(a.uid, { kind: 'online', text: a.lang === 'ru' ? `✅ Спасибо! Тариф «${a.planName}» открыт до ${p ? p.paidUntil.slice(0, 10) : ''}.` : `✅ Thank you! Your plan "${a.planName}" is open until ${p ? p.paidUntil.slice(0, 10) : ''}.` }).catch(() => {});
}

async function account(req) {
  let user = await tgAccount(req).catch(() => null);
  if (!user) {
    let fresh = null; try { fresh = await refreshSession(); } catch {}
    try { user = await getUser(); } catch { user = null; }
    if (!user && fresh) user = await userFromToken(fresh);
  }
  if (!user) return null;
  const profile = keepOut((await U().get(`u/${user.id}/profile`, { type: 'json' })) || null);
  return { user, profile };
}
/** The director and the manager (administrator accounts): a site note and a Telegram message. */
async function tellAdmins(text) {
  try {
    const dir = (await U().get('directory', { type: 'json' })) || {}, links = await getLinks();
    for (const [aid, a] of Object.entries(dir)) {
      if (a.role !== 'admin') continue;
      await addNote(aid, { kind: 'online', text }).catch(() => {});
      const l = links[aid]; if (l && l.chatId && tgToken()) await tgSend(l.chatId, text).catch(e => console.error('online tg', e.message));
    }
  } catch (e) { console.error('online notify', e.message); }
}
const profileOf = id => U().get(`u/${id}/profile`, { type: 'json' }).catch(() => null);
const onlineTeachers = async () => onlineTeacherList(await U().get('directory', { type: 'json' }), profileOf);
// what a student sees about their own application (never the receipt file itself)
const appView = (a, s) => ({ id: a.id, status: a.status, plan: a.plan, planName: a.planName, speakingMinutes: a.speakingMinutes || (a.kind === 'speak' ? 30 : null), amount: a.amount, cur: a.cur, teacherName: a.teacherName || '', pay: a.pay,
  at: a.at, paidAt: a.paidAt || null, receipt: !!a.receipt, payInfo: a.status === 'paid' || a.pay === 'agree' ? '' : (a.pay === 'ru' ? s.ru : s.kaspi), payLink: a.status === 'paid' || a.pay === 'ru' || a.pay === 'agree' ? '' : s.kaspiLink });
const teachView = (t, slots) => ({ id: t.id, name: t.name, status: t.status, slot: t.slot || null, at: t.at,
  slots: t.status === 'invited' || t.status === 'booked' ? slots.filter(x => !x.taken && Date.parse(x.at) > Date.now() + 3600e3).map(x => x.at) : [] });

export default wall(async (req) => {
  const url = new URL(req.url), path = url.pathname.replace(/^\/api\/online\/?/, ''), method = req.method;
  const body = method === 'POST' ? await req.json().catch(() => ({})) : {};

  /* ---------- public ---------- */
  if (path === 'settings' && method === 'GET') {
    const s = await settings();
    return json({ plans: s.plans, kaspi: !!(s.kaspi || s.kaspiLink), ru: !!s.ru });
  }
  if (path === 'teachers' && method === 'GET') return json({ teachers: await onlineTeachers() });
  const ph = path.match(/^photo\/([A-Za-z0-9-]+)$/);
  if (ph && method === 'GET') {
    const f = await onlinePhoto(ph[1], profileOf, id => P().getWithMetadata(id, { type: 'arrayBuffer' }));
    if (!f) return new Response('Not found', { status: 404 });
    if (f.path) return new Response(null, { status: 302, headers: { Location: f.path, 'Cache-Control': 'public, max-age=600' } });
    return new Response(f.data, { headers: { 'Content-Type': f.type, 'Cache-Control': 'public, max-age=600' } });
  }

  // a teacher applies to teach online (no account needed): a private link (token) lets them follow it and pick an interview slot
  if (path === 'teach' && method === 'POST') {
    const name = str(body.name, 80), contact = str(body.contact, 120), email = str(body.email, 120);
    if (!name || (!contact && !email)) return fail(400, 'details');
    const t = { id: newId('ta'), token: tok(), at: new Date().toISOString(), status: 'new', name, email, contact, country: str(body.country, 60), native: str(body.native, 60),
      english: str(body.english, 60), years: str(body.years, 20), levels: str(body.levels, 160), formats: str(body.formats, 160), certs: str(body.certs, 300),
      about: str(body.about, 1500), video: str(body.video, 300), cv: str(body.cv, 300), hours: str(body.hours, 300), lang: body.lang === 'ru' ? 'ru' : 'en' };
    const all = await listOf('teachApps'); all.push(t); await saveList('teachApps', all);
    await tellAdmins([`🧑‍🏫 New online teacher application: ${t.name}${t.country ? ' (' + t.country + ')' : ''}`, t.english ? `English: ${t.english}` : '', t.years ? `Experience: ${t.years} years` : '',
      t.levels ? `Levels: ${t.levels}` : '', `Review and invite to an interview: ${SITE}/online/admin/#t-${t.id}`].filter(Boolean).join('\n'));
    return json({ ok: true, token: t.token, link: `${SITE}/online/teach/?t=${t.token}` });
  }
  const tv = path.match(/^teach\/([A-Za-z0-9_-]{20,40})(\/slot|\/room)?$/);
  if (tv) {
    const all = await listOf('teachApps'), t = all.find(x => x.token === tv[1]); if (!t) return fail(404, 'missing');
    const slots = await listOf('slots');
    if (!tv[2] && method === 'GET') return json(teachView(t, slots));
    if (tv[2] === '/slot' && method === 'POST') {
      if (t.status !== 'invited' && t.status !== 'booked') return fail(409, 'state');
      const at = str(body.at, 40), sl = slots.find(x => x.at === at && (!x.taken || x.taken === t.id));
      if (!sl || Date.parse(at) < Date.now() + 3600e3) return fail(409, 'taken');
      for (const x of slots) if (x.taken === t.id) delete x.taken;
      sl.taken = t.id; t.slot = at; t.status = 'booked';
      await O().setJSON('slots', slots); await saveList('teachApps', all);
      await tellAdmins(`📅 Interview booked: ${t.name} — ${new Date(at).toLocaleString('en-GB', { timeZone: 'Asia/Qostanay', dateStyle: 'medium', timeStyle: 'short' })} (Kostanay time)\nJoin: ${SITE}/online/admin/#t-${t.id}`);
      return json(teachView(t, slots));
    }
    if (tv[2] === '/room' && method === 'GET') {   // the video room opens 15 minutes before the slot and closes 2 hours after
      if (t.status !== 'booked' || !t.slot) return fail(409, 'state');
      const d = Date.parse(t.slot) - Date.now(); if (d > 15 * 60e3 || d < -2 * 3600e3) return fail(425, 'early', { slot: t.slot });
      const v = jaasToken({ room: 'ifinterview-' + t.id, name: t.name, email: t.email, id: t.id, moderator: false });
      return v ? json({ video: v }) : fail(503, 'video');
    }
  }

  /* ---------- signed in ---------- */
  const me = await account(req);
  if (!me) return fail(401, 'signin');
  const { user, profile } = me, admin = profile && profile.role === 'admin';

  // a student's application: one plan, an optional teacher, good times and a way to pay
  if (path === 'apply' && method === 'POST') {
    const s = await settings(), plan = s.plans.find(p => p.id === body.plan); if (!plan) return fail(400, 'plan');
    const cur = body.pay === 'ru' ? 'rub' : 'kzt';
    if (plan.kind === 'speak' && (body.speakingPolicy !== SPEAK_POLICY || +body.quotedAmount !== plan[cur])) return fail(409, 'quote_changed');
    // other countries (22 Dec 2026): an enquiry. IF Academy agrees the way to pay and the times; no Kaspi details, no receipt.
    const agree = body.pay === 'agree';
    let teacher = null;
    if (plan.kind !== 'self' && body.teacher && body.teacher !== 'any') { teacher = (await onlineTeachers()).find(t => t.uid === body.teacher) || null;
      if (plan.kind === 'speak' && !teacher?.speakingEligible) return fail(400, 'teacher');
      if (teacher && plan.kind === 'one' && !!teacher.native !== (plan.id === 'one8n')) teacher = null; }   // 1-to-1 with the native teacher has its own plan and price
    const a = { id: newId('oa'), at: new Date().toISOString(), status: 'new', uid: user.id, name: str(body.name, 80) || profile?.name || '', email: profile?.email || user.email || '',
      contact: str(body.contact, 120), country: str(body.country, 40), level: str(body.level, 20), goal: str(body.goal, 200), times: str(body.times, 200), note: str(body.note, 500),
      plan: plan.id, planName: plan.en, kind: plan.kind, speakingPolicy: plan.speakingPolicy || null, speakingMinutes: plan.minutes || null, sessions: plan.sessions || 0, lessons: plan.lessons || 0, amount: plan[cur], cur, pay: agree ? 'agree' : cur === 'rub' ? 'ru' : 'kaspi', tz: agree ? str(body.tz, 12) : '',
      teacher: teacher ? teacher.uid : '', teacherName: teacher ? teacher.name : '', lang: body.lang === 'ru' ? 'ru' : 'en' };
    const all = await listOf('apps'); all.push(a); await saveList('apps', all);
    if (profile) { profile.onlineApp = a.id; await U().setJSON(`u/${user.id}/profile`, profile); }
    const money = a.cur === 'rub' ? `${a.amount.toLocaleString('ru-RU')} ₽ (transfer, Russia)` : `${a.amount.toLocaleString('ru-RU')} ₸ (${agree ? 'way to pay to agree' : 'Kaspi'})`;
    await tellAdmins([`🌐 New IF Online ${agree ? 'enquiry from abroad' : 'application'}: ${a.name || 'a student'}${a.country ? ' (' + a.country + ')' : ''}${a.tz ? ' · ' + a.tz : ''}`, `Plan: ${plan.en} — ${money}`, a.level ? `Level: ${a.level}` : '',
      a.teacherName ? `Teacher chosen: ${a.teacherName}` : (plan.kind !== 'self' ? 'Teacher: any' : ''), a.times ? `Good times: ${a.times}` : '', a.goal ? `Goal: ${a.goal}` : '',
      agree ? `Please write to them to agree how they pay and lesson times in their time zone. No receipt comes in; once paid, confirm in one tap: ${SITE}/online/admin/#a-${a.id}`
        : `Waiting for the receipt. Confirm in one tap: ${SITE}/online/admin/#a-${a.id}`].filter(Boolean).join('\n'));
    return json({ ok: true, app: appView(a, s) });
  }
  if (path === 'mine' && method === 'GET') {
    const s = await settings(), all = await listOf('apps'), a = [...all].reverse().find(x => x.uid === user.id);
    return json({ app: a ? appView(a, s) : null, name: profile?.name || '', signedIn: true });
  }
  if (path === 'receipt' && method === 'POST') {   // a photo or PDF of the payment, as a data URL
    const all = await listOf('apps'), a = [...all].reverse().find(x => x.uid === user.id && x.status !== 'paid' && x.status !== 'declined');
    if (!a) return fail(404, 'missing');
    if (a.pay === 'agree') return fail(409, 'agree');   // enquiries from abroad: the academy confirms payment, a receipt never opens access
    const m = String(body.file || '').match(/^data:(image\/(?:jpeg|png|webp|heic)|application\/pdf);base64,(.+)$/); if (!m) return fail(400, 'file');
    const buf = Buffer.from(m[2], 'base64'); if (buf.length > 6e6) return fail(413, 'big');
    await O().set('receipt/' + a.id, buf, { metadata: { type: m[1] } });
    a.receipt = true; a.receiptAt = new Date().toISOString();
    await grant(a, 'receipt (automatic)'); a.auto = true; a.checked = false; await saveList('apps', all);
    await tellAdmins(`🧾 Receipt uploaded — access opened automatically: ${a.name} — ${a.planName}, ${a.amount.toLocaleString('ru-RU')} ${a.cur === 'rub' ? '₽' : '₸'} (${a.pay === 'ru' ? 'transfer from Russia' : 'Kaspi'})\nPlease check the money arrived. If not, remove access in one tap: ${SITE}/online/admin/#a-${a.id}`);
    return json({ ok: true, app: appView(a, await settings()) });
  }

  /* ---------- speaking sessions (20 minutes for new plans, legacy 15/30 retained) ----------
     Online teachers reserve 30-minute blocks, leaving a 10-minute buffer for new 20-minute sessions; legacy bookings remain unchanged.
     picks the self-study unit they finished, and both meet in a video room with that unit's speaking deck. */
  const teacherOn = teachesOnline(profile);
  const nowMs = Date.now();
  const sess = async () => (await listOf('sessions'));
  const sessView = (x, forTeacher) => ({ id: x.id, at: x.at, mins: x.mins, status: x.status, deck: x.deck, teacherName: x.teacherName, teacher: x.teacher,
    studentName: forTeacher ? x.studentName : undefined, level: x.level || '', goal: forTeacher ? (x.goal || '') : undefined });
  if (path === 'speak' && method === 'GET') {
    const slots = (await listOf('spSlots')).filter(x => Date.parse(x.at) > nowMs + 2 * 3600e3 && !x.taken);
    const all = await sess(), plan = profile?.onlinePlan || null;
    const eligible = new Map((await onlineTeachers()).map(t => [t.uid, t.speakingEligible]));
    const balances = speakingBalances(plan);
    const active = !!(plan && profile.paidUntil && Date.parse(profile.paidUntil) > nowMs);
    return json({
      student: { plan: plan ? { plan: plan.plan, kind: plan.kind, teacher: plan.teacher, teacherName: plan.teacherName, credits: balances.total, premiumCredits: balances.premium, legacyCredits: balances.legacy, until: profile.paidUntil } : null, active,
        sessions: all.filter(x => x.uid === user.id && Date.parse(x.at) > nowMs - 7 * 864e5).map(x => sessView(x)) },
      teacher: teacherOn ? { mine: (await listOf('spSlots')).filter(x => x.uid === user.id && Date.parse(x.at) > nowMs - 864e5).map(x => ({ id: x.id, at: x.at, taken: !!x.taken })),
        sessions: all.filter(x => x.teacher === user.id && Date.parse(x.at) > nowMs - 7 * 864e5).map(x => sessView(x, true)) } : null,
      slots: slots.map(x => ({ id: x.id, at: x.at, teacher: x.uid, teacherName: x.name, durations: speakingOptions(plan, !!eligible.get(x.uid)) })).filter(x => x.durations.length), level: profile?.appLevel || profile?.level || '' });
  }
  if (path === 'speak/slots' && method === 'POST') {   // a teacher opens or removes their own slots
    if (!teacherOn) return fail(403, 'teacher');
    const sl = await listOf('spSlots');
    for (const a of [].concat(body.add || []).slice(0, 40)) { const d = Date.parse(a); if (!(d > nowMs)) continue; const iso = new Date(d).toISOString();
      if (!sl.some(x => x.uid === user.id && Math.abs(Date.parse(x.at) - d) < 30 * 60e3)) sl.push({ id: newId('sp'), uid: user.id, name: profile.name || '', at: iso }); }
    for (const id of [].concat(body.remove || [])) { const i = sl.findIndex(x => x.id === id && x.uid === user.id && !x.taken); if (i >= 0) sl.splice(i, 1); }
    await O().setJSON('spSlots', sl.filter(x => Date.parse(x.at) > nowMs - 30 * 864e5).sort((a, b) => a.at.localeCompare(b.at)));
    return json({ ok: true });
  }
  if (path === 'speak/book' && method === 'POST') {
    const plan = profile?.onlinePlan; if (!plan || !(profile.paidUntil && Date.parse(profile.paidUntil) > nowMs)) return fail(402, 'plan');
    const mins = +body.mins; if (![15, 20, 30].includes(mins)) return fail(400, 'duration');
    const sl = await listOf('spSlots'), s = sl.find(x => x.id === body.slot && !x.taken); if (!s || Date.parse(s.at) < nowMs + 2 * 3600e3) return fail(409, 'taken');
    const eligible = speakingEligible(await profileOf(s.uid)) && (await onlineTeachers()).some(t => t.uid === s.uid && t.speakingEligible);
    if (mins === 20 && !eligible) return fail(403, 'teacher');
    const balance = debitSpeaking(plan, mins, eligible); if (!balance) return fail(402, 'minutes');
    const deck = /^ge-(a1|a2|b1|b2|c1|c2)\/u\d{1,2}$/.test(String(body.deck || '')) ? body.deck : '';
    const x = { id: newId('ss'), at: s.at, slot: s.id, mins, speakingPolicy: mins === 20 ? SPEAK_POLICY : null, deck, uid: user.id, studentName: profile.name || '', teacher: s.uid, teacherName: s.name, status: 'booked', level: str(body.level, 10), goal: str(body.goal, 200), made: new Date().toISOString() };
    s.taken = x.id; Object.assign(plan, balance); profile.onlinePlan = plan;
    const all = await sess(); all.push(x);
    await O().setJSON('spSlots', sl); await saveList('sessions', all); await U().setJSON(`u/${user.id}/profile`, profile);
    const when = new Date(s.at).toLocaleString('en-GB', { timeZone: 'Asia/Qostanay', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const text = `🗣 Speaking session booked: ${x.studentName} — ${when} (Kostanay), ${mins} min${deck ? ', deck ' + deck.toUpperCase().replace('GE-', 'GE ').replace('/U', ' unit ') : ''}\nJoin from ${SITE}/online/speak/`;
    await addNote(s.uid, { kind: 'online', text }).catch(() => {});
    try { const links = await getLinks(), l = links[s.uid]; if (l && l.chatId && tgToken()) await tgSend(l.chatId, text); } catch (e) {}
    return json({ ok: true, session: sessView(x), credits: plan.credits });
  }
  const sc = path.match(/^speak\/(cancel|room|done)\/([a-z0-9]+)$/);
  if (sc) {
    const all = await sess(), x = all.find(y => y.id === sc[2]); if (!x) return fail(404, 'missing');
    const isT = x.teacher === user.id, isS = x.uid === user.id; if (!isT && !isS && !admin) return fail(403, 'not yours');
    if (sc[1] === 'room' && method === 'GET') {   // opens 10 minutes before and closes an hour after the start
      const d = Date.parse(x.at) - nowMs; if (d > 10 * 60e3 || d < -3600e3) return fail(425, 'early', { at: x.at });
      const v = jaasToken({ room: 'ifspeak-' + x.id, name: profile?.name || 'IF', email: profile?.email || '', id: user.id, moderator: isT || admin });
      return v ? json({ video: v, session: sessView(x, isT || admin), teacher: isT || admin }) : fail(503, 'video');
    }
    if (sc[1] === 'cancel' && method === 'POST') {   // students: until 4 hours before, minutes back; teachers: any time, minutes back
      if (x.status !== 'booked') return fail(409, 'state');
      if (isS && !isT && !admin && Date.parse(x.at) - nowMs < 4 * 3600e3) return fail(409, 'late');
      x.status = 'cancelled'; x.cancelledBy = isT ? 'teacher' : isS ? 'student' : 'admin';
      const sl = await listOf('spSlots'), s = sl.find(y => y.id === x.slot); if (s) delete s.taken; await O().setJSON('spSlots', sl);
      const sp = await U().get(`u/${x.uid}/profile`, { type: 'json' }).catch(() => null);
      if (sp && sp.onlinePlan) { Object.assign(sp.onlinePlan, refundSpeaking(sp.onlinePlan, x)); await U().setJSON(`u/${x.uid}/profile`, sp); }
      await saveList('sessions', all);
      await addNote(isT ? x.uid : x.teacher, { kind: 'online', text: `❌ Speaking session on ${new Date(x.at).toLocaleString('en-GB', { timeZone: 'Asia/Qostanay', dateStyle: 'medium', timeStyle: 'short' })} was cancelled by the ${x.cancelledBy}.` }).catch(() => {});
      return json({ ok: true });
    }
    if (sc[1] === 'done' && method === 'POST') {   // the teacher's short feedback after the session
      if (!isT && !admin) return fail(403, 'teacher');
      x.status = 'done'; x.feedback = { good: str(body.good, 400), fix: str(body.fix, 400), words: str(body.words, 400) };
      await saveList('sessions', all);
      await addNote(x.uid, { kind: 'online', text: `🗣 Feedback from ${x.teacherName}: 👍 ${x.feedback.good || '—'} · 🔧 ${x.feedback.fix || '—'}${x.feedback.words ? ' · 📝 ' + x.feedback.words : ''}` }).catch(() => {});
      return json({ ok: true });
    }
  }

  /* ---------- administrators ---------- */
  if (!admin) return fail(403, 'admin');
  if (path === 'admin' && method === 'GET') {
    const s = await settings();
    return json({ settings: s, apps: (await listOf('apps')).slice(-300).reverse(), teach: (await listOf('teachApps')).slice(-300).reverse().map(t => ({ ...t, token: undefined, link: `${SITE}/online/teach/?t=${t.token}` })),
      slots: (await listOf('slots')).filter(x => Date.parse(x.at) > Date.now() - 864e5).sort((a, b) => a.at.localeCompare(b.at)) });
  }
  if (path === 'admin/settings' && method === 'POST') {
    const cur = (await O().get('settings', { type: 'json' })) || {};
    if (Array.isArray(body.plans)) cur.plans = body.plans.slice(0, 12).map(p => ({ ...DEFAULT_PLANS.find(d => d.id === p.id) || {}, ...p, kzt: Math.max(0, Math.round(+p.kzt || 0)), rub: Math.max(0, Math.round(+p.rub || 0)) }));
    if (body.kaspi != null) cur.kaspi = str(body.kaspi, 600);
    if (body.kaspiLink != null) cur.kaspiLink = /^https:\/\/[\w.-]+\//.test(body.kaspiLink) ? str(body.kaspiLink, 300) : '';
    if (body.ru != null) cur.ru = str(body.ru, 600);
    await O().setJSON('settings', cur); return json({ ok: true, settings: await settings() });
  }
  const ar = path.match(/^admin\/receipt\/([a-z0-9]+)$/);
  if (ar && method === 'GET') {
    const r = await O().getWithMetadata('receipt/' + ar[1], { type: 'arrayBuffer' }); if (!r) return new Response('Not found', { status: 404 });
    return new Response(r.data, { headers: { 'Content-Type': r.metadata?.type || 'image/jpeg', 'Cache-Control': 'private, no-store' } });
  }
  const aa = path.match(/^admin\/app\/([a-z0-9]+)$/);
  if (aa && method === 'POST') {
    const all = await listOf('apps'), a = all.find(x => x.id === aa[1]); if (!a) return fail(404, 'missing');
    if (body.action === 'paid') {
      if (a.status === 'paid') return json({ ok: true, app: a });
      await grant(a, profile.name || 'admin'); a.checked = true;
    } else if (body.action === 'checked') { a.checked = true; a.checkedBy = profile.name || 'admin'; }
    else if (body.action === 'revoke') {   // the receipt was wrong: put the account back as it was and take the income line out
      if (a.status !== 'paid') return fail(400, 'state');
      const p = await U().get(`u/${a.uid}/profile`, { type: 'json' }).catch(() => null);
      if (p && a.prev) {
        p.paidUntil = a.prev.paidUntil; if (!p.paidUntil) delete p.paidUntil;
        if (a.prev.onlinePlan) p.onlinePlan = a.prev.onlinePlan; else delete p.onlinePlan;
        if (a.prev.track) p.track = a.prev.track;
        await U().setJSON(`u/${a.uid}/profile`, p);
      }
      const fin = (await S().get('finance', { type: 'json' })) || [], left = fin.filter(f => f.source !== `online:${a.id}`);
      if (left.length !== fin.length) await S().setJSON('finance', left);
      a.status = 'declined'; a.reason = str(body.reason, 300) || 'payment not received'; a.revokedAt = new Date().toISOString();
      await addNote(a.uid, { kind: 'online', text: a.lang === 'ru' ? '⚠️ Мы не нашли вашу оплату, поэтому доступ к тарифу закрыт. Если вы оплатили, напишите нам в Telegram: t.me/abliem' : '⚠️ We could not find your payment, so the plan has been closed. If you did pay, message us on Telegram: t.me/abliem' }).catch(() => {});
    }
    else if (body.action === 'decline') { a.status = 'declined'; a.reason = str(body.reason, 300); }
    else if (body.action === 'note') a.adminNote = str(body.note, 500);
    else return fail(400, 'action');
    await saveList('apps', all); return json({ ok: true, app: a });
  }
  const at = path.match(/^admin\/teach\/([a-z0-9]+)(\/room)?$/);
  if (at) {
    const all = await listOf('teachApps'), t = all.find(x => x.id === at[1]); if (!t) return fail(404, 'missing');
    if (at[2] && method === 'GET') {
      const v = jaasToken({ room: 'ifinterview-' + t.id, name: profile.name, email: profile.email, id: user.id, moderator: true });
      return v ? json({ video: v }) : fail(503, 'video');
    }
    if (method === 'POST') {
      if (body.action === 'invite') t.status = t.slot ? 'booked' : 'invited';
      else if (body.action === 'decline') { t.status = 'declined'; const sl = await listOf('slots'); for (const x of sl) if (x.taken === t.id) delete x.taken; await O().setJSON('slots', sl); }
      else if (body.action === 'hired') t.status = 'hired';
      else if (body.action === 'note') t.adminNote = str(body.note, 500);
      else return fail(400, 'action');
      await saveList('teachApps', all); return json({ ok: true, teach: { ...t, token: undefined, link: `${SITE}/online/teach/?t=${t.token}` } });
    }
  }
  if (path === 'admin/slots' && method === 'POST') {
    const sl = await listOf('slots');
    for (const x of [].concat(body.add || [])) { const d = Date.parse(x); if (d > Date.now() && !sl.some(y => y.at === new Date(d).toISOString())) sl.push({ at: new Date(d).toISOString() }); }
    for (const x of [].concat(body.remove || [])) { const i = sl.findIndex(y => y.at === x && !y.taken); if (i >= 0) sl.splice(i, 1); }
    const keep = sl.filter(x => Date.parse(x.at) > Date.now() - 30 * 864e5).sort((a, b) => a.at.localeCompare(b.at));
    await O().setJSON('slots', keep); return json({ ok: true, slots: keep });
  }
  return fail(404, 'route');
});

export const config = { path: ['/api/online', '/api/online/*'] };
