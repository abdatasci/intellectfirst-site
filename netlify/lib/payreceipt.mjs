// Electronic payment receipts: every payment saved in IF Admin gets a numbered, signed PDF receipt (IF-2026-0001),
// sent to the student's Telegram chat(s) by the bot.
//   - right away when the payment is saved in the bot (✏️ Record a payment), by confirming a student's receipt or cash,
//     or by a paid Kaspi invoice;
//   - within 15 minutes for payments typed on the website (reminders.mjs runs sweep()).
// What is covered: payments saved before this started (the "base", taken once) + every receipt issued since.
// A payment that is undone cancels its receipt and the student is told.
// Nothing about a student is in this file or the repo: names come from IF Admin at run time.
//   store "school":   rcpt/base {month: {sid: paid}} · rcpt/list [..] · rcpt/seq {year: n} · rcpt/lock/<sid>~<month>
//   store "receipts": pdf/<no> → the PDF
// Optional Netlify variable RECEIPT_ISSUER: the legal line printed under the school name (e.g. the business name and BIN).
import { getStore } from '@netlify/blobs';
import { changePayments, payError, putRow, rowOf, same } from './paybook.mjs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHmac } from 'node:crypto';
import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import qrcode from 'qrcode-generator';
import { tg, tgToken, tgSend, getLinks, getProfile, doc, DIRECTOR_TID } from './bot-core.mjs';

const S = () => getStore({ name: 'school', consistency: 'strong' });
const A = () => getStore({ name: 'ifadmin', consistency: 'strong' });
const R = () => getStore({ name: 'receipts', consistency: 'strong' });
const coll = async c => (await A().get('c/' + c, { type: 'json' })) || {};
const env = k => (globalThis.Netlify?.env?.get(k)) || process.env[k] || '';
const local = () => new Date(Date.now() + 5 * 3600e3);   // Kostanay
const today = () => local().toISOString().slice(0, 10);
const addM = (m, n) => new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 7);
const tenge = n => Math.round(+n || 0).toLocaleString('en-US').replace(/,/g, ' ') + ' ₸';
const dmy = d => d ? d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(0, 4) : '';
const MON = { en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ru: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  kk: ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'] };
const monthName = (m, lang = 'en') => (MON[lang] || MON.en)[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4);
const METHOD_RU = { 'Kaspi Transfer': 'Kaspi перевод', 'Kaspi Invoice': 'Kaspi счёт', Cash: 'Наличные', Card: 'Карта', 'Bank transfer': 'Банковский перевод' };

const TXT = {
  en: { sent: (no, a, m) => `🧾 Your payment receipt No. ${no}\n${a} for ${m}. Thank you!\nKeep this PDF: it is signed by the director and can be checked with the QR code.`,
    void: no => `🧾 Receipt No. ${no} has been cancelled: the payment was recorded by mistake. If you have questions, write to the administrator: @abliem.` },
  ru: { sent: (no, a, m) => `🧾 Ваша квитанция об оплате № ${no}\n${a} за ${m}. Спасибо!\nСохраните этот PDF: он подписан директором, подлинность можно проверить по QR-коду.`,
    void: no => `🧾 Квитанция № ${no} аннулирована: оплата была внесена по ошибке. Вопросы — администратору: @abliem.` },
  kk: { sent: (no, a, m) => `🧾 Төлем түбіртегіңіз № ${no}\n${a}, ${m}. Рахмет!\nБұл PDF-ті сақтаңыз: оған директор қол қойған, түпнұсқалығын QR-код арқылы тексеруге болады.`,
    void: no => `🧾 № ${no} түбіртегі жойылды: төлем қателесіп енгізілген. Сұрақтар болса, әкімшіге жазыңыз: @abliem.` }
};

/* ---------- ledger ---------- */
export const listAll = async () => (await S().get('rcpt/list', { type: 'json' })) || [];
/** Changes the receipt list: fn(L) works on the newest list and it is saved only if nobody saved in between; otherwise fn runs again. So fn must give the
 *  same result when its change is already there, and must not send anything. fn returns false when there is nothing to save, and throws to refuse. */
export async function changeList(fn) {
  let lost = null;
  for (let i = 0; i < 15; i++) {
    if (i) await new Promise(r => setTimeout(r, 15 + Math.random() * 40 * (i + 1)));
    let cur; try { cur = await S().getWithMetadata('rcpt/list', { type: 'json' }); } catch (e) { lost = e; continue; }
    const L = (cur && cur.data) || []; if (cur && !cur.etag) throw payError('busy', 'The storage gave no version of the receipt list. Nothing was saved.');
    if (fn(L) === false) return;
    try { if ((await S().setJSON('rcpt/list', L.slice(-2000), cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true }))?.modified) return; } catch (e) { lost = e; }
  }
  throw payError(lost ? 'unsure' : 'busy', 'The receipt list could not be saved.');
}
const markIn = (no, change) => changeList(L => { const x = L.find(y => y.no === no); if (!x) return false; Object.assign(x, change); });
const addRec = rec => changeList(L => { if (L.some(x => x.no === rec.no)) return false; L.push(rec); });
/** The first time: every payment already in IF Admin counts as covered, so old payments get no receipts. */
export async function base(P) {
  let b = await S().get('rcpt/base', { type: 'json' });
  if (b) return b;
  P = P || await coll('payments'); b = {};
  for (const [m, d] of Object.entries(P)) for (const [sid, r] of Object.entries(d?.rows || {})) if (+r.paid > 0) (b[m] ||= {})[sid] = +r.paid;
  await S().setJSON('rcpt/base', b); return b;
}
export const covered = (B, L, sid, m) => (+(B[m] || {})[sid] || 0) + L.filter(x => x.sid === sid && x.month === m && !x.void).reduce((s, x) => s + x.amount, 0);
export async function lock(key) {
  const k = 'rcpt/lock/' + key, r = await S().set(k, String(Date.now()), { onlyIfNew: true });
  if (r && r.modified === false) { const t = +(await S().get(k)) || 0; if (Date.now() - t < 120e3) return false; await S().set(k, String(Date.now())); }
  return true;
}
export const unlock = key => S().delete('rcpt/lock/' + key).catch(() => {});
export async function nextNo() {   // two receipts made at the same moment never get the same number
  const y = today().slice(0, 4);
  for (let i = 0; i < 15; i++) {
    if (i) await new Promise(r => setTimeout(r, 15 + Math.random() * 40 * (i + 1)));
    const cur = await S().getWithMetadata('rcpt/seq', { type: 'json' }), seq = (cur && cur.data) || {}; seq[y] = (+seq[y] || 0) + 1;
    if ((await S().setJSON('rcpt/seq', seq, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true }))?.modified) return `IF-${y}-${String(seq[y]).padStart(4, '0')}`;
  }
  throw payError('busy', 'No receipt number could be taken.');
}
/** A silent correction (lib/paycorrect.mjs) that has begun and not ended for this student and month. */
export const openFix = key => S().get('rcpt/fix/' + key, { type: 'json' });
export function verifyToken(no) {
  const k = env('IFADMIN_SYNC_KEY') || env('TELEGRAM_BOT_TOKEN');
  return createHmac('sha256', k || 'if').update('rcpt|' + no).digest('hex').slice(0, 16);
}
export const verifyUrl = no => `https://intellectfirst.com/api/school/rcpt/${encodeURIComponent(no)}?k=${verifyToken(no)}`;

/* ---------- who gets it ---------- */
async function chatsFor(sid) {
  const links = await getLinks(), out = new Map();
  for (const [u, l] of Object.entries(links)) {
    if (!l?.chatId) continue;
    if (u === 'sid:' + sid) { out.set(l.chatId, l.lang || 'ru'); continue; }
    if (u.startsWith('sid:') || u.startsWith('tid:')) continue;
    const p = await getProfile(u).catch(() => null);
    if (p?.studentId === sid) out.set(l.chatId, l.lang || 'ru');
  }
  return [...out.entries()].map(([chatId, lang]) => ({ chatId, lang }));
}
async function staffChats() {
  const links = await getLinks(), out = [];
  for (const [u, l] of Object.entries(links)) { if (!l?.chatId || u.startsWith('sid:')) continue; const p = await getProfile(u).catch(() => null); if (p?.role === 'admin') out.push(l.chatId); }
  return [...new Set(out)];
}
export async function sendPdf(chatId, bytes, filename, caption, extra = {}) {
  const fd = new FormData();
  fd.append('chat_id', String(chatId)); if (caption) fd.append('caption', caption.slice(0, 1000));
  for (const [k, v] of Object.entries(extra)) fd.append(k, typeof v === 'string' ? v : JSON.stringify(v));
  fd.append('document', new Blob([bytes], { type: 'application/pdf' }), filename);
  const r = await fetch(`https://api.telegram.org/bot${tgToken()}/sendDocument`, { method: 'POST', body: fd });
  const j = await r.json().catch(() => ({})); if (!j.ok) throw new Error(j.description || 'sendDocument ' + r.status);
  return j.result;
}

/* ---------- the PDF ---------- */
let ASSETS = null;
async function assets() {
  if (ASSETS) return ASSETS;
  const rd = async p => { for (const b of [process.cwd(), process.env.LAMBDA_TASK_ROOT || '', '/var/task']) { try { return await readFile(join(b, p)); } catch {} } throw new Error('missing ' + p); };
  const [serif, serifB, serifI, sans, sansB, shield, sign] = await Promise.all(['fonts/NotoSerif_400Regular.ttf', 'fonts/NotoSerif_700Bold.ttf', 'fonts/NotoSerif_400Regular_Italic.ttf', 'fonts/NotoSans_400Regular.ttf', 'fonts/NotoSans_600SemiBold.ttf', 'receipt/shield.png', 'receipt/signature.png'].map(f => rd('netlify/files/' + f)));
  return (ASSETS = { serif, serifB, serifI, sans, sansB, shield, sign });
}
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function words(n) {
  n = Math.round(n); if (!n) return 'zero';
  const three = x => { let s = ''; if (x >= 100) { s += ONES[Math.floor(x / 100)] + ' hundred'; x %= 100; if (x) s += ' and '; } if (x >= 20) s += TENS[Math.floor(x / 10)] + (x % 10 ? '-' + ONES[x % 10] : ''); else if (x) s += ONES[x]; return s; };
  const parts = []; for (const [v, w] of [[1e6, 'million'], [1e3, 'thousand'], [1, '']]) if (n >= v) { parts.push(three(Math.floor(n / v)) + (w ? ' ' + w : '')); n %= v; }
  const s = parts.join(' '); return s[0].toUpperCase() + s.slice(1);
}

/** r: {no, date, name, sid, group, month, amount, method, payDate, fee, disc, paidTotal, voided} */
export async function makePdf(r) {
  const a = await assets(), pdf = await PDFDocument.create(); pdf.registerFontkit(fontkit);
  pdf.setTitle(`IF Academy receipt ${r.no}`); pdf.setAuthor('IF Academy (Intellect First)'); pdf.setCreator('intellectfirst.com'); pdf.setCreationDate(new Date());
  const [serif, serifB, serifI, sans, sansB] = await Promise.all([a.serif, a.serifB, a.serifI, a.sans, a.sansB].map(f => pdf.embedFont(f, { subset: false })));
  const [shield, sign] = await Promise.all([pdf.embedPng(a.shield), pdf.embedPng(a.sign)]);
  const W = 419.53, H = 595.28, pg = pdf.addPage([W, H]);          // A5
  const NAVY = rgb(11 / 255, 37 / 255, 69 / 255), GOLD = rgb(184 / 255, 144 / 255, 47 / 255), INK = rgb(27 / 255, 36 / 255, 51 / 255), SOFT = rgb(91 / 255, 100 / 255, 114 / 255), LINE = rgb(0.84, 0.86, 0.89), MILK = rgb(0.985, 0.976, 0.957);
  const T = (s, x, y, f, size, color = INK, opt = {}) => { s = String(s ?? ''); let w = f.widthOfTextAtSize(s, size); if (opt.max && w > opt.max) { size = size * opt.max / w; w = opt.max; } const xx = opt.align === 'right' ? x - w : opt.align === 'center' ? x - w / 2 : x; pg.drawText(s, { x: xx, y, size, font: f, color }); return w; };
  const spaced = (s, x, y, f, size, color, gap) => { let p = x; for (const ch of s) { pg.drawText(ch, { x: p, y, size, font: f, color }); p += f.widthOfTextAtSize(ch, size) + gap; } };
  const M = 30;
  // milky paper, navy frame and gold rule
  pg.drawRectangle({ x: 0, y: 0, width: W, height: H, color: MILK });
  pg.drawRectangle({ x: 12, y: 12, width: W - 24, height: H - 24, borderColor: NAVY, borderWidth: 3.5 });
  pg.drawRectangle({ x: 18, y: 18, width: W - 36, height: H - 36, borderColor: GOLD, borderWidth: 0.9 });
  // header
  pg.drawImage(shield, { x: M, y: H - 92, width: 56, height: 56 });
  spaced('IF ACADEMY', M + 66, H - 54, sansB, 13, NAVY, 2.2);
  T('Intellect First · Learn. Think. Lead.', M + 66, H - 69, serifI, 8.6, GOLD);
  T('Al-Farabi 19, Kostanay, Kazakhstan', M + 66, H - 82, sans, 7.2, SOFT);
  const issuer = env('RECEIPT_ISSUER'); if (issuer) T(issuer.slice(0, 90), M + 66, H - 92, sans, 6.6, SOFT, { max: 175 });
  T('PAYMENT RECEIPT', W - M, H - 52, serifB, 13.5, NAVY, { align: 'right' });
  T('Квитанция об оплате', W - M, H - 65, serifI, 8.6, SOFT, { align: 'right' });
  T('No. ' + r.no, W - M, H - 80, sansB, 9, INK, { align: 'right' });
  T('Issued / Выдана: ' + dmy(r.date), W - M, H - 92, sans, 7.2, SOFT, { align: 'right' });
  if (r.corrects) T('Corrected; replaces / Исправлена; заменяет: ' + r.corrects, W - M, H - 101, sans, 6, SOFT, { align: 'right' });
  pg.drawRectangle({ x: M, y: H - 106, width: W - 2 * M, height: 1.4, color: GOLD });
  // received from
  let y = H - 128;
  T('RECEIVED FROM  ·  ПОЛУЧЕНО ОТ', M, y, sansB, 6.8, GOLD);
  T(r.name, M, y - 20, serifB, 16, NAVY, { max: W - 2 * M });
  T([r.group, 'Student ID ' + r.sid].filter(Boolean).join('   ·   '), M, y - 34, sans, 7.6, SOFT, { max: W - 2 * M });
  // items table
  y = H - 192;
  pg.drawRectangle({ x: M, y: y - 4, width: W - 2 * M, height: 18, color: NAVY });
  T('DESCRIPTION  ·  НАЗНАЧЕНИЕ', M + 8, y + 2, sansB, 6.8, rgb(1, 1, 1));
  T('PERIOD  ·  ПЕРИОД', M + 210, y + 2, sansB, 6.8, rgb(1, 1, 1));
  T('AMOUNT  ·  СУММА', W - M - 8, y + 2, sansB, 6.8, rgb(1, 1, 1), { align: 'right' });
  y -= 24;
  const ln = +r.lessons || 0, ruL = n => n % 10 === 1 && n % 100 !== 11 ? 'занятие' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'занятия' : 'занятий';
  T(ln ? `Tuition fee · ${ln} lesson${ln === 1 ? '' : 's'}` : 'Tuition fee', M + 8, y, serif, 10, INK); T(ln ? `Оплата обучения · ${ln} ${ruL(ln)}` : 'Оплата обучения', M + 8, y - 11, serifI, 7.6, SOFT);
  T(monthName(r.month, 'en'), M + 210, y, serif, 10, INK); T(monthName(r.month, 'ru'), M + 210, y - 11, serifI, 7.6, SOFT);
  T(tenge(r.amount), W - M - 8, y, serifB, 10.5, INK, { align: 'right' });
  y -= 22; pg.drawRectangle({ x: M, y, width: W - 2 * M, height: 0.7, color: LINE });
  // total
  y -= 26;
  T('TOTAL RECEIVED  ·  ИТОГО ПОЛУЧЕНО', M + 8, y + 2, sansB, 7.4, NAVY);
  T(tenge(r.amount), W - M - 8, y - 1, serifB, 17, NAVY, { align: 'right' });
  y -= 15; T(words(r.amount) + ' tenge', W - M - 8, y, serifI, 7.6, SOFT, { align: 'right', max: W - 2 * M - 16 });
  y -= 8; pg.drawRectangle({ x: M, y, width: W - 2 * M, height: 1.4, color: GOLD });
  // details (left) and the month's account (right)
  y -= 22; const L0 = M + 8, R0 = W / 2 + 14;
  const row = (x, yy, k, ru, v, w = 150) => { T(k, x, yy, sans, 7.2, SOFT); T(ru, x, yy - 9, serifI, 6.4, SOFT); T(v, x + w, yy, sansB, 7.8, INK, { align: 'right', max: w - sans.widthOfTextAtSize(k, 7.2) - 8 }); };
  row(L0, y, 'Payment method', 'Способ оплаты', [r.method, METHOD_RU[r.method]].filter(Boolean).join(' · ') || '—', 158);
  row(L0, y - 26, 'Payment date', 'Дата оплаты', dmy(r.payDate || r.date), 158);
  row(L0, y - 52, 'Currency', 'Валюта', 'KZT (₸)', 158);
  const net = Math.max(0, (+r.fee || 0) - (+r.disc || 0)), bal = Math.max(0, net - (+r.paidTotal || 0));
  pg.drawRectangle({ x: R0 - 8, y: y - 66, width: W - M - R0 + 8, height: 84, color: rgb(1, 1, 1), borderColor: LINE, borderWidth: 0.7 });
  T(monthName(r.month, 'en').toUpperCase(), R0, y + 6, sansB, 6.6, GOLD);
  const rr = (yy, k, v, b) => { T(k, R0, yy, sans, 7.2, SOFT); T(v, W - M - 6, yy, b ? sansB : sans, 7.6, b ? NAVY : INK, { align: 'right' }); };
  rr(y - 9, ln ? `Fee (${ln} lessons)` : 'Monthly fee', tenge(r.fee)); if (+r.disc) rr(y - 22, 'Discount', '− ' + tenge(r.disc));
  rr(y - (+r.disc ? 35 : 22), 'Paid to date', tenge(r.paidTotal));
  pg.drawRectangle({ x: R0, y: y - 46, width: W - M - R0 - 6, height: 0.6, color: LINE });
  rr(y - 58, 'Balance due', bal ? tenge(bal) : '0 ₸', true);
  // PAID stamp
  if (!r.voided) {
    const cx = W / 2 + 12, cy = y - 132, st = bal ? 'PART PAID' : 'PAID';
    pg.drawCircle({ x: cx, y: cy, size: 34, borderColor: GOLD, borderWidth: 2, opacity: 0, borderOpacity: 0.85 });
    pg.drawCircle({ x: cx, y: cy, size: 29, borderColor: GOLD, borderWidth: 0.7, opacity: 0, borderOpacity: 0.85 });
    T(st, cx, cy - 4, sansB, bal ? 8.6 : 12, GOLD, { align: 'center' });
    T('IF ACADEMY', cx, cy + 11, sansB, 5.4, GOLD, { align: 'center' }); T(dmy(r.date), cx, cy - 17, sansB, 5.4, GOLD, { align: 'center' });
  } else {
    T('CANCELLED · АННУЛИРОВАНА', W / 2, y - 132, sansB, 18, rgb(0.72, 0.15, 0.15), { align: 'center' });
  }
  // signature
  const sy = y - 186, sx = W - M - 150;
  pg.drawImage(sign, { x: sx + 38, y: sy + 2, width: 66, height: 70 });
  pg.drawRectangle({ x: sx, y: sy + 6, width: 150, height: 0.7, color: INK });
  T('Abdoulie Manneh', sx + 75, sy - 6, serifB, 9, NAVY, { align: 'center' });
  T('Founder & Director · Директор', sx + 75, sy - 17, sans, 6.8, SOFT, { align: 'center' });
  // QR to check the receipt
  const q = qrcode(0, 'M'); q.addData(verifyUrl(r.no)); q.make();
  const n = q.getModuleCount(), qs = 62, cell = qs / n, qx = M + 4, qy = sy - 22;
  pg.drawRectangle({ x: qx - 3, y: qy - 3, width: qs + 6, height: qs + 6, color: rgb(1, 1, 1) });
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) pg.drawRectangle({ x: qx + j * cell, y: qy + qs - (i + 1) * cell, width: cell + 0.05, height: cell + 0.05, color: NAVY });
  T('Scan to check this receipt', qx + qs + 8, qy + 38, sansB, 6.8, NAVY);
  T('Отсканируйте для проверки', qx + qs + 8, qy + 28, serifI, 6.4, SOFT);
  // footer
  pg.drawRectangle({ x: M, y: 58, width: W - 2 * M, height: 0.7, color: LINE });
  T('intellectfirst.com   ·   Telegram @abliem   ·   WhatsApp +7 707 381 0988', W / 2, 46, sans, 6.8, NAVY, { align: 'center' });
  T('This electronic receipt confirms payment received by IF Academy. It is not a fiscal (KKM) cheque.', W / 2, 35, sans, 5.8, SOFT, { align: 'center' });
  T('Электронная квитанция подтверждает оплату, полученную IF Academy. Не является фискальным чеком (ККМ).', W / 2, 27, serifI, 5.6, SOFT, { align: 'center', max: W - 2 * M });
  return await pdf.save();
}

/* ---------- issuing ---------- */
export async function details(sid, month, P) {
  const [St, G] = await Promise.all([coll('students'), coll('groups')]), s = St[sid] || {};
  const row = ((P[month] || {}).rows || {})[sid] || {};
  const gs = (s.gs && s.gs.length ? s.gs : [s.g]).filter(Boolean).map(g => (G[g] || {}).n || g).join(', ');
  return { name: s.n || 'Student', group: gs, row };
}
async function deliver(rec, bytes, { staffChat, quiet, waOnly } = {}) {
  const chats = waOnly ? [] : await chatsFor(rec.sid), file = `IF-Academy-receipt-${rec.no}.pdf`;
  let sent = 0;
  // WhatsApp: always to the parent / guardian's phone on the record, and to the student's own phone when no Telegram is connected
  try {
    const { waReady, waSendFile, waNumber } = await import('./whatsapp.mjs');
    if (waReady()) {
      const { loadStudents } = await import('./students.mjs'), st = (await loadStudents()).find(x => x.id === rec.sid);
      const nums = [...new Set([st?.parentPhone, chats.length ? null : st?.phone].map(waNumber).filter(Boolean))];
      for (const n of nums) { try { await waSendFile(n, bytes, file, 'IF Academy\n' + TXT.ru.sent(rec.no, tenge(rec.amount), monthName(rec.month, 'ru'))); sent++; } catch (e) { console.error('receipt whatsapp', e.message); } }
    }
  } catch (e) { console.error('receipt whatsapp', e.message); }
  for (const c of chats) {
    const t = TXT[c.lang] || TXT.ru;
    try { await sendPdf(c.chatId, bytes, file, t.sent(rec.no, tenge(rec.amount), monthName(rec.month, c.lang))); sent++; } catch (e) { console.error('receipt send', e.message); }
  }
  if (!sent && !quiet) {   // no Telegram: the staff get the PDF to forward
    const to = staffChat ? [staffChat] : await staffChats();
    for (const ch of to) await sendPdf(ch, bytes, file, `🧾 Receipt ${rec.no} for ${rec.name} (${tenge(rec.amount)}, ${monthName(rec.month)}).\n⚠️ ${rec.name} has no Telegram connected to the bot, so it was not sent. Please forward this PDF (WhatsApp or print).`).catch(e => console.error('receipt staff', e.message));
  }
  return sent;
}

/**
 * Issue receipts for what was paid on (sid, month) and is not covered yet; cancel receipts if the paid amount went down.
 * Returns {issued: [rec], voided: [rec], sent} (empty when nothing changed). Never throws.
 */
export async function settle(sid, month, opt = {}) {
  const key = sid + '~' + month, out = { issued: [], voided: [], sent: 0 };
  if (!tgToken()) return out;
  if (!(await lock(key))) return out;
  try {
    // a silent correction that was cut off is ended first; until then nothing is issued, cancelled or sent for this row
    if (await openFix(key)) { const { finishFix } = await import('./paycorrect.mjs'); if (!(await finishFix(key))) { out.held = true; return out; } }
    const P = await coll('payments'), B = await base(P), L = await listAll();
    const row = ((P[month] || {}).rows || {})[sid], paid = +(row?.paid) || 0, cov = covered(B, L, sid, month);
    if (paid > cov) {
      const d = await details(sid, month, P), no = await nextNo();
      const rec = { no, sid, month, amount: paid - cov, method: row.m || '', payDate: row.d || today(), date: today(), name: d.name, at: new Date().toISOString(), by: opt.by || '' };
      if (+row.lessons) rec.lessons = +row.lessons;
      const bytes = await makePdf({ ...rec, group: d.group, fee: +row.due || 0, disc: +row.disc || 0, paidTotal: paid });
      await R().set('pdf/' + no, bytes, { metadata: { type: 'application/pdf' } });
      await addRec(rec);
      out.sent = rec.sent = await deliver(rec, bytes, opt);
      await markIn(no, { sent: rec.sent });
      out.issued.push(rec);
    } else if (paid < cov) {   // undone or lowered: cancel the latest receipts until what is covered fits again
      let c = cov; const mine = L.filter(x => x.sid === sid && x.month === month && !x.void).reverse();
      const q = await quietMark(sid, month);   // receipts named in a director's quiet correction are cancelled without a message
      for (const x of mine) {
        if (c <= paid) break;
        x.void = new Date().toISOString(); c -= x.amount; out.voided.push(x);
        if (q && q.nos.includes(x.no)) Object.assign(x, { voidQuiet: true, voidReason: q.reason, voidBy: q.by });
        await markIn(x.no, { void: x.void, ...(x.voidQuiet ? { voidQuiet: true, voidReason: x.voidReason, voidBy: x.voidBy } : {}) });
        if (x.voidQuiet) continue;
        for (const ch of await chatsFor(sid)) await tgSend(ch.chatId, (TXT[ch.lang] || TXT.ru).void(x.no)).catch(() => {});
      }
    }
  } catch (e) { console.error('receipt settle', sid, month, e.message); out.error = e.message; }
  finally { await unlock(key); }
  return out;
}

/* ---------- quiet correction of a duplicate entry (director, 26 Dec 2026) ----------
   A payment entered twice (once through Claude, once in the bot) is taken back without telling the family: these are IF's own
   receipts, not fiscal (KKM) cheques. Only the receipt numbers the director names are affected; every other cancellation
   still sends its message. The row change and the cancellation happen under the same lock settle() uses, so the 15-minute
   sweep can neither issue a new receipt nor send a cancellation in between. The receipts stay in the list (void, with the
   reason), the PDFs and the QR check page stay, and the row keeps an audit entry with what it was before. Running it again
   changes nothing. */
const qKey = (sid, month) => `rcpt/quiet/${sid}~${month}`;
const quietMark = async (sid, month) => { const m = await S().get(qKey(sid, month), { type: 'json' }).catch(() => null); return m && Array.isArray(m.nos) ? m : null; };
const PATCH_KEYS = ['paid', 'due', 'disc', 's', 'm', 'd', 'dd', 'note'];
/** Receipts of one student and month, for checking (read only). */
export async function receiptsFor(sid, month) {
  return (await listAll()).filter(x => x.sid === sid && x.month === month)
    .map(x => ({ no: x.no, amount: x.amount, date: x.date, payDate: x.payDate, method: x.method, by: x.by || '', void: x.void || null, voidQuiet: !!x.voidQuiet, voidReason: x.voidReason || '', replacedBy: x.replacedBy || null, superseded: !!x.superseded, corrects: x.corrects || null }));
}
/** {sid, month, nos: ['IF-YYYY-NNNN'], expect: {paid, d?, m?}, patch: {paid, due, s, m, d, note, …}, reason, by} */
export async function quietCorrect({ sid, month, nos, expect, patch, reason, by = 'Director' } = {}) {
  if (!/^[\w-]+$/.test(String(sid || '')) || !/^\d{4}-\d{2}$/.test(String(month || ''))) return { error: 'bad sid or month' };
  if (!Array.isArray(nos) || !nos.length || nos.some(n => !/^IF-\d{4}-\d{4}$/.test(n))) return { error: 'receipt numbers needed' };
  if (!patch || typeof patch !== 'object' || Object.keys(patch).some(k => !PATCH_KEYS.includes(k)) || !(+patch.paid >= 0)) return { error: 'bad patch' };
  if (!expect || !(+expect.paid >= 0) || !String(reason || '').trim()) return { error: 'expect and reason needed' };
  const key = sid + '~' + month; if (!(await lock(key))) return { error: 'busy' };
  try {
    if (await openFix(key)) return { error: 'a silent correction of this payment is not finished yet' };
    const P = await coll('payments'), B = await base(P), L = await listAll(), row = ((P[month] || {}).rows || {})[sid];
    if (!row) return { error: 'no payment row' };
    const named = L.filter(x => nos.includes(x.no));
    if (named.length !== nos.length || named.some(x => x.sid !== sid || x.month !== month)) return { error: 'receipt numbers do not belong to this student and month' };
    const newPaid = +patch.paid;
    if (+row.paid === newPaid && named.every(x => x.void)) return { ok: true, already: true, row, receipts: await receiptsFor(sid, month) };
    if (+row.paid !== +expect.paid || ('d' in expect && (row.d || '') !== (expect.d || '')) || ('m' in expect && (row.m || '') !== (expect.m || ''))) return { error: 'row changed since it was checked', row };
    if (named.some(x => x.void)) return { error: 'a named receipt is already cancelled', receipts: await receiptsFor(sid, month) };
    const after = covered(B, L.filter(x => !nos.includes(x.no)), sid, month);
    if (after !== newPaid) return { error: `after cancelling, receipts would cover ${after}, not ${newPaid}`, receipts: await receiptsFor(sid, month) };
    const at = new Date().toISOString(), why = String(reason).trim().slice(0, 300);
    // 1) the marker: even if a later step failed, settle() would cancel these receipts without a message
    const before = await S().get(qKey(sid, month), { type: 'json' }); await S().setJSON(qKey(sid, month), { nos, reason: why, by, at });
    // 2) the row, with what it was
    const was = Object.fromEntries(PATCH_KEYS.filter(k => k in row).map(k => [k, row[k]]));
    const next = { ...row, ...patch, audit: [...(Array.isArray(row.audit) ? row.audit : []), { at, by, reason: why, was, voided: nos, quiet: true }] };
    try { await changePayments(N => { const now = rowOf(N, month, sid); if (same(now, next)) return { skip: true }; if (!same(now, row)) throw payError('stale', 'row changed since it was checked'); putRow(N, month, sid, next); }); }
    catch (e) { if (e.code !== 'unsure') { if (before) await S().setJSON(qKey(sid, month), before); else await S().delete(qKey(sid, month)); } throw e; }   // refused: no marker is left behind
    // 3) the receipts: cancelled, kept, no message
    await changeList(N => { for (const x of N) if (nos.includes(x.no) && !x.void) Object.assign(x, { void: at, voidQuiet: true, voidReason: why, voidBy: by }); });
    return { ok: true, row: next, voided: nos, receipts: await receiptsFor(sid, month) };
  } catch (e) { return { error: e.message }; } finally { await unlock(key); }
}

/** The director's correction: cancel the month's receipts for this student and issue ONE receipt for everything paid that month
 *  (e.g. two part payments → one receipt "48 750 ₸ for 6 lessons"). The student gets the new PDF; the old numbers are cancelled. */
export async function reissue(sid, month, opt = {}) {
  const key = sid + '~' + month; if (!(await lock(key))) return { error: 'busy' };
  try {
    if (await openFix(key)) return { error: 'a silent correction of this payment is not finished yet' };
    const P = await coll('payments'), B = await base(P), L = await listAll(), row = ((P[month] || {}).rows || {})[sid], paid = +(row?.paid) || 0;
    if (!paid) return { error: 'nothing paid' };
    const old = L.filter(x => x.sid === sid && x.month === month && !x.void), d = await details(sid, month, P), no = await nextNo();
    old.forEach(x => { x.void = new Date().toISOString(); x.replacedBy = no; });
    if ((B[month] || {})[sid]) { delete B[month][sid]; await S().setJSON('rcpt/base', B); }
    const rec = { no, sid, month, amount: paid, method: row.m || '', payDate: row.d || today(), date: today(), name: d.name, at: new Date().toISOString(), by: opt.by || 'Director', replaces: old.map(x => x.no), ...(+row.lessons ? { lessons: +row.lessons } : {}) };
    const bytes = await makePdf({ ...rec, group: d.group, fee: +row.due || 0, disc: +row.disc || 0, paidTotal: paid });
    await R().set('pdf/' + no, bytes, { metadata: { type: 'application/pdf' } });
    await changeList(N => { if (N.some(x => x.no === no)) return false; for (const x of N) { const o = old.find(y => y.no === x.no); if (o) Object.assign(x, { void: o.void, replacedBy: no }); } N.push(rec); });
    rec.sent = await deliver(rec, bytes, opt); await markIn(no, { sent: rec.sent });
    return { ok: true, issued: rec, voided: old.map(x => x.no) };
  } catch (e) { return { error: e.message }; } finally { await unlock(key); }
}

/** Every 15 minutes: payments typed on the website (or anywhere else) in the last, this and next month. */
export async function sweep(max = 15) {
  if (!tgToken()) return 0;
  const P = await coll('payments'), B = await base(P), L = await listAll(), m0 = today().slice(0, 7);
  let n = 0;
  for (const m of [addM(m0, -1), m0, addM(m0, 1)]) for (const [sid, r] of Object.entries((P[m] || {}).rows || {})) {
    if (n >= max) return n;
    // payments dated more than a day ago (e.g. the backfill of older payments) go only to the student, never to the staff to forward
    const old = r.d && r.d < new Date(Date.now() + 5 * 3600e3 - 864e5).toISOString().slice(0, 10);
    if ((+r.paid || 0) !== covered(B, L, sid, m)) { const o = await settle(sid, m, old ? { quiet: true } : {}); n += o.issued.length + o.voided.length; }
  }
  return n;
}

/**
 * Receipts for payments made before the receipt system existed (they sit in rcpt/base, so sweep() skips them).
 * For each paid row of the given months with no receipt yet: take it out of the base and settle it (quiet: no staff
 * fallback, WhatsApp to guardians as usual). dry = only count. Works through at most `max` per call.
 */
export async function backfill(months, { max = 8, dry = false, sids = null } = {}) {
  const P = await coll('payments'), B = await base(P), L = await listAll(), todo = [];
  for (const m of months) for (const [sid, r] of Object.entries((P[m] || {}).rows || {})) {
    if (sids && !sids.includes(sid)) continue;
    if (!(+r.paid > 0)) continue;
    if (L.some(x => x.sid === sid && x.month === m && !x.void)) continue;
    todo.push([sid, m]);
  }
  if (dry) return { left: todo.length, todo };
  const done = [];
  for (const [sid, m] of todo.slice(0, max)) {
    const b = (await S().get('rcpt/base', { type: 'json' })) || {}; if (b[m]) { delete b[m][sid]; await S().setJSON('rcpt/base', b); }
    const o = await settle(sid, m, { quiet: true, by: 'backfill' });
    done.push({ sid, month: m, no: o.issued[0]?.no || null, sent: o.sent, error: o.error || null });
  }
  return { done, left: todo.length - done.length };
}

/** The last receipt for a student and month (to send again), or null. */
export async function lastFor(sid, month) { return (await listAll()).filter(x => x.sid === sid && x.month === month && !x.void).at(-1) || null; }
export async function pdfOf(no) { const b = await R().get('pdf/' + no, { type: 'arrayBuffer' }); return b ? new Uint8Array(b) : null; }
/** Send an existing receipt again to the student (or to one chat). */
export async function resend(no, chatId) {
  const rec = (await listAll()).find(x => x.no === no), bytes = rec && await pdfOf(no);
  if (!rec || !bytes) return 0;
  if (chatId) { await sendPdf(chatId, bytes, `IF-Academy-receipt-${no}.pdf`, `🧾 Receipt ${no} · ${rec.name} · ${tenge(rec.amount)} · ${monthName(rec.month)}${rec.void ? '\n❌ Cancelled' : ''}`); return 1; }
  return deliver(rec, bytes, { quiet: true });
}
/** Send the latest receipt of a student's month again (e.g. to a guardian added later): waOnly = WhatsApp only. */
export async function resendFor(sid, month, waOnly) {
  const rec = await lastFor(sid, month), bytes = rec && await pdfOf(rec.no);
  if (!rec || !bytes) return { sent: 0, error: 'no receipt' };
  return { no: rec.no, sent: await deliver(rec, bytes, { quiet: true, waOnly: !!waOnly }) };
}

/** The page behind the QR code. */
export async function verifyPage(no, k) {
  const ok = k && k === verifyToken(no), rec = ok ? (await listAll()).find(x => x.no === no) : null;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const initials = n => String(n || '').split(/\s+/).filter(Boolean).map((w, i) => i === 0 ? w : w[0] + '.').join(' ');
  const body = !rec ? `<h1 class="bad">✗ Not found</h1><p>This receipt number or link is not valid. Please contact IF Academy.</p>`
    : rec.superseded ? `<h1 class="bad">✗ Replaced</h1><p>Receipt <b>${esc(no)}</b> was replaced by a corrected receipt on ${esc(dmy(rec.void.slice(0, 10)))}.</p>`
    : rec.void ? `<h1 class="bad">✗ Cancelled</h1><p>Receipt <b>${esc(no)}</b> was cancelled on ${esc(dmy(rec.void.slice(0, 10)))}.</p>`
    : `<h1 class="ok">✓ Valid receipt</h1><table><tr><th>No.</th><td>${esc(no)}</td></tr><tr><th>Issued</th><td>${esc(dmy(rec.date))}</td></tr><tr><th>Student</th><td>${esc(initials(rec.name))}</td></tr><tr><th>Period</th><td>${esc(monthName(rec.month))}</td></tr><tr><th>Amount</th><td>${esc(tenge(rec.amount))}</td></tr><tr><th>Method</th><td>${esc(rec.method || '—')}</td></tr></table>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>IF Academy · Receipt check</title>
<style>body{margin:0;font:16px/1.5 Georgia,serif;background:#faf8f3;color:#1b2433;display:grid;place-items:center;min-height:100vh}main{background:#fff;border:3px solid #0B2545;outline:1px solid #B8902F;outline-offset:-9px;padding:32px 28px;max-width:420px;width:calc(100% - 40px)}
img{width:64px}h1{font-size:24px;margin:10px 0}.ok{color:#1d6b3a}.bad{color:#a02626}table{border-collapse:collapse;width:100%}th{text-align:left;color:#5b6472;font-weight:normal;padding:4px 0}td{text-align:right;font-weight:bold;color:#0B2545}small{color:#5b6472}</style></head>
<body><main><img src="/brand/logo-160.png" alt="IF Academy"><div style="letter-spacing:3px;font:600 13px sans-serif;color:#0B2545">IF ACADEMY</div>${body}<p><small>Al-Farabi 19, Kostanay · intellectfirst.com</small></p></main></body></html>`;
}
