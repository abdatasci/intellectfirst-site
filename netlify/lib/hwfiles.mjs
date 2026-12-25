// Students hand in homework (director, 25 Dec 2026): photos, a PDF, a Word file or a voice recording, from their profile on
// the website or in the Telegram bot. The homework is marked done for that student at once; the teacher can open the files
// and still change the mark to part or not done, and the teacher's own mark is never overwritten by an upload.
//   store "hwfiles" (blobs): <homework id>/<student id>/<file id> → the file
//   the list of files is on the homework item: item.files = { [studentId]: [{ id, name, type, size, at }] }
import { getStore } from '@netlify/blobs';
import { changeHomework, loadHomework, forClasses, HW_FINAL } from './homework.mjs';
import { tg, tgSend, tgToken } from './bot-core.mjs';

const F = () => getStore({ name: 'hwfiles', consistency: 'strong' });
const S = () => getStore({ name: 'school', consistency: 'strong' });
export const MAX_FILES = 10, MAX_BYTES = 4 * 1024 * 1024;   // a function takes and returns up to about 4.5 MB
const TYPES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', pdf: 'application/pdf',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', txt: 'text/plain',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', oga: 'audio/ogg', wav: 'audio/wav' };
const INLINE = /^(image\/(jpeg|png|webp)|application\/pdf|audio\/)/;   // everything else is downloaded, never opened as a page
const typeOf = name => TYPES[(String(name).match(/\.([a-z0-9]+)$/i) || [])[1]?.toLowerCase()] || null;
const cleanName = n => String(n || '').replace(/[\\/\r\n"<>]/g, '_').slice(-100);
const err = code => Object.assign(new Error(code), { code });

/** Save one file for this student and mark the homework done. Throws { code } when it cannot be taken. */
export async function handIn(id, sid, name, bytes, can) {
  name = cleanName(name); const type = typeOf(name);
  if (!type) throw err('type');
  if (!bytes.length) throw err('empty');
  if (bytes.length > MAX_BYTES) throw err('too-big');
  const ok = h => !!h && h.kind === 'hw' && !h.url && can(h);
  if (!ok((await loadHomework()).find(x => x.id === id))) throw err('missing');
  const fid = Date.now().toString(36) + Math.random().toString(36).slice(2, 10), key = `${id}/${sid}/${fid}`, at = new Date().toISOString();
  await F().set(key, bytes, { metadata: { name, type } });
  try {
    return await changeHomework(l => {
      const h = l.find(x => x.id === id); if (!ok(h)) throw err('missing');
      const mine = ((h.files = h.files || {})[sid] = h.files[sid] || []);
      if (mine.length >= MAX_FILES) throw err('too-many');
      mine.push({ id: fid, name, type, size: bytes.length, at });
      h.checks = h.checks || {}; const cur = h.checks[sid];
      if (!cur || !HW_FINAL.includes(cur.s)) h.checks[sid] = { s: 'done', at, auto: true, ...(cur && cur.s === 'claimed' ? { claimed: cur.at } : {}) };
      return h;
    });
  } catch (e) { await F().delete(key).catch(() => {}); throw e; }
}
/** The student takes a file back (only before the teacher has marked the homework). Without files the automatic mark goes too. */
export async function takeBack(id, sid, fid, can) {
  const h = await changeHomework(l => {
    const h = l.find(x => x.id === id), mine = h && h.files && h.files[sid];
    if (!h || !can(h) || !mine || !mine.some(f => f.id === fid)) throw err('missing');
    const c = (h.checks || {})[sid];
    if (c && HW_FINAL.includes(c.s) && !c.auto) throw err('checked');
    h.files[sid] = mine.filter(f => f.id !== fid);
    if (!h.files[sid].length) { delete h.files[sid]; if (c && c.auto) { if (c.claimed) h.checks[sid] = { s: 'claimed', at: c.claimed }; else delete h.checks[sid]; } }
    return h;
  });
  await F().delete(`${id}/${sid}/${fid}`).catch(() => {});
  return h;
}
/** The file as a web response. The caller has already checked who is asking. */
export async function fileResponse(id, sid, fid) {
  const r = await F().getWithMetadata(`${id}/${sid}/${fid}`, { type: 'arrayBuffer' });
  if (!r) return new Response('Not found', { status: 404 });
  const { type = 'application/octet-stream', name = 'homework' } = r.metadata || {};
  return new Response(r.data, { headers: { 'Content-Type': type, 'Content-Disposition': `${INLINE.test(type) ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(name)}`, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=3600' } });
}

/* ---- in the Telegram bot: "📤 Hand in" under the homework → photos or files → "✅ Finished" ---- */
const FLOW = chatId => `bot/hsflow/${chatId}`, WAIT = 30 * 60e3;
const T = {
  en: { list: '📤 Hand in your homework here:', btn: 'Hand in', ask: t => `📤 ${t}\n\nSend photos, a PDF, a Word file or a voice message now: one or several. Press ✅ Finished at the end.`, got: (n, t) => `✅ Homework handed in and marked as done (${n} file${n === 1 ? '' : 's'}):\n${t}\n\nYou can send more, or press ✅ Finished.`, end: '✅ Finished', bye: n => n ? '✅ Thank you! Your teacher can see your homework.' : 'Closed. Nothing was handed in.',
    missing: 'This homework is no longer open. Press 📝 Homework & tests to see the list.', type: 'Please send a photo, PDF, Word file or voice message.', 'too-big': 'This file is too big (4 MB at most). Try a photo or a smaller file.', 'too-many': `You have already sent ${MAX_FILES} files, the most for one homework.`, err: 'This file could not be saved. Please send it again.' },
  ru: { list: '📤 Сдайте домашнее задание здесь:', btn: 'Сдать', ask: t => `📤 ${t}\n\nОтправьте фото, PDF, файл Word или голосовое сообщение: одно или несколько. В конце нажмите ✅ Готово.`, got: (n, t) => `✅ Домашнее задание сдано и отмечено как выполненное (файлов: ${n}):\n${t}\n\nМожно отправить ещё или нажать ✅ Готово.`, end: '✅ Готово', bye: n => n ? '✅ Спасибо! Учитель видит вашу работу.' : 'Закрыто. Ничего не отправлено.',
    missing: 'Это задание уже закрыто. Нажмите 📝 Homework & tests, чтобы увидеть список.', type: 'Отправьте фото, PDF, файл Word или голосовое сообщение.', 'too-big': 'Файл слишком большой (не более 4 МБ). Отправьте фото или файл поменьше.', 'too-many': `Вы уже отправили ${MAX_FILES} файлов — это максимум для одного задания.`, err: 'Не удалось сохранить файл. Отправьте его ещё раз.' },
  kk: { list: '📤 Үй тапсырмасын осында тапсырыңыз:', btn: 'Тапсыру', ask: t => `📤 ${t}\n\nФото, PDF, Word файлын немесе дауыстық хабарлама жіберіңіз: біреуін немесе бірнешеуін. Соңында ✅ Дайын батырмасын басыңыз.`, got: (n, t) => `✅ Үй тапсырмасы тапсырылды және орындалды деп белгіленді (файл саны: ${n}):\n${t}\n\nТағы жіберуге немесе ✅ Дайын басуға болады.`, end: '✅ Дайын', bye: n => n ? '✅ Рахмет! Мұғалім жұмысыңызды көре алады.' : 'Жабылды. Ештеңе жіберілмеді.',
    missing: 'Бұл тапсырма жабылған. Тізімді көру үшін 📝 Homework & tests басыңыз.', type: 'Фото, PDF, Word файлын немесе дауыстық хабарлама жіберіңіз.', 'too-big': 'Файл тым үлкен (4 МБ-тан аспауы керек). Фото немесе кішірек файл жіберіңіз.', 'too-many': `Сіз ${MAX_FILES} файл жібердіңіз — бір тапсырмаға ең көбі осы.`, err: 'Файл сақталмады. Қайта жіберіңіз.' }
};
const tx = lang => T[lang] || T.en;
export const handInButton = (h, lang) => ({ text: `📤 ${tx(lang).btn}: ${String(h.text).slice(0, 36)}`, callback_data: 'hs:o:' + h.id });
const endKb = lang => ({ reply_markup: { inline_keyboard: [[{ text: tx(lang).end, callback_data: 'hs:x' }]] } });
const realStudent = ctx => ctx && ctx.role === 'student' && ctx.profile.studentId && ctx.student ? ctx.student.id : null;
const openFor = (h, ctx) => h.kind === 'hw' && !h.url && ctx.classes.some(c => c.id === h.classId);

/** Buttons under "📝 Homework & tests": homework for the coming lessons and the last week that the teacher has not marked. */
export async function offerHandIn(chatId, ctx, lang) {
  const sid = realStudent(ctx); if (!sid) return;
  const l = forClasses(await loadHomework(), ctx.classes.map(c => c.id), { past: 7 }).filter(h => { const c = (h.checks || {})[sid]; return openFor(h, ctx) && !(c && HW_FINAL.includes(c.s) && !c.auto); }).slice(-6);
  if (l.length) await tgSend(chatId, tx(lang).list, { reply_markup: { inline_keyboard: l.map(h => [handInButton(h, lang)]) } });
}
/** hs:o:<homework id> opens the hand-in, hs:x finishes it. */
export async function handInCallback(q, ctx, lang) {
  const chatId = q.message?.chat?.id, data = String(q.data || ''), t = tx(lang), sid = realStudent(ctx);
  await tg('answerCallbackQuery', { callback_query_id: q.id }).catch(() => {});
  if (!chatId) return;
  if (data === 'hs:x') {
    const st = await S().get(FLOW(chatId), { type: 'json' }); await S().delete(FLOW(chatId));
    const h = st && sid && (await loadHomework()).find(x => x.id === st.id);
    if (st) await tgSend(chatId, t.bye(h && h.files && h.files[sid] ? h.files[sid].length : 0));
    return;
  }
  const h = sid && (await loadHomework()).find(x => x.id === data.slice(5));
  if (!h || !openFor(h, ctx)) { await tgSend(chatId, t.missing); return; }
  await S().setJSON(FLOW(chatId), { id: h.id, exp: Date.now() + WAIT });
  await tgSend(chatId, t.ask(h.text), endKb(lang));
}
/** A message while a hand-in is open. True when it was used. A menu button or command closes the hand-in, so a payment
    receipt sent afterwards goes to receipts as usual. */
export async function handInMessage(chatId, m, getCtx, lang) {
  const st = await S().get(FLOW(chatId), { type: 'json' }); if (!st) return false;
  if (st.exp < Date.now() || /^(🕑|📅|❓|📊|💳|📎|📝|🎯|📚|👤|🧪)|^\//.test(String(m.text || ''))) { await S().delete(FLOW(chatId)); return false; }
  const ph = (m.photo || []).at(-1), d = m.document, a = m.voice || m.audio;
  if (!ph && !d && !a) return false;
  const t = tx(lang), ctx = await getCtx(), sid = realStudent(ctx);
  if (!sid) { await S().delete(FLOW(chatId)); return false; }
  const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg' };
  const base = 'homework-' + m.message_id, x = d || m.audio;
  const name = ph ? base + '.jpg' : m.voice ? base + '.ogg' : typeOf(x.file_name) ? x.file_name : ext[x.mime_type] ? `${base}.${ext[x.mime_type]}` : '';
  let h;
  try {
    if (!name) throw err('type');
    if (+(ph || d || a).file_size > MAX_BYTES) throw err('too-big');
    const f = await tg('getFile', { file_id: (ph || d || a).file_id });
    const r = await fetch(`https://api.telegram.org/file/bot${tgToken()}/${f.file_path}`); if (!r.ok) throw new Error('telegram file ' + r.status);
    h = await handIn(st.id, sid, name, new Uint8Array(await r.arrayBuffer()), y => openFor(y, ctx));
  } catch (e) {
    if (!e.code) console.error('hand in', e.message);
    await tgSend(chatId, t[e.code] || t.err, endKb(lang)); return true;
  }
  await S().setJSON(FLOW(chatId), { ...st, exp: Date.now() + WAIT });
  if (m.media_group_id) {   // an album comes as separate messages: one answer, after the other pages are in
    const r = await S().set(`bot/hsalbum/${chatId}/${m.media_group_id}`, '1', { onlyIfNew: true });
    if (r && r.modified === false) return true;
    await new Promise(ok => setTimeout(ok, 2500));
    h = (await loadHomework()).find(y => y.id === st.id) || h;
  }
  await tgSend(chatId, t.got(((h.files || {})[sid] || []).length, h.text), endKb(lang));
  return true;
}
