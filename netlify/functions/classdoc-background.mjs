// A library book (PDF) to every student of one class in the bot (director, 15 Dec 2026).
// POST https://intellectfirst.com/.netlify/functions/classdoc-background  header x-if-sync-key
//   body {classId, book: '<library id, student's book only>', caption?, dry?}
// Background function (up to 15 minutes): the book is put together from its 4 MB pieces in the private "media" store,
// sent once to Telegram (limit 50 MB), then forwarded by its Telegram file id to the other students.
// The result is kept in the school store under "classdoc/last" (read it with GET /api/ifadmin/classdoc).
import { getStore } from '@netlify/blobs';
import { doc, tgToken } from '../lib/bot-core.mjs';
import { roster } from '../lib/classtask.mjs';
import catalog from '../lib/library.json';

const S = () => getStore({ name: 'school', consistency: 'strong' });
const M = () => getStore({ name: 'media', consistency: 'strong' });
function keyOk(k) {
  const want = (globalThis.Netlify?.env?.get('IFADMIN_SYNC_KEY')) || process.env.IFADMIN_SYNC_KEY || '';
  if (want.length < 32 || typeof k !== 'string' || k.length !== want.length) return false;
  let d = 0; for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ k.charCodeAt(i);
  return d === 0;
}
const done = r => S().setJSON('classdoc/last', { ...r, at: new Date().toISOString() });

export default async (req) => {
  if (req.method !== 'POST' || !keyOk(req.headers.get('x-if-sync-key'))) return new Response('no', { status: 403 });
  const b = await req.json().catch(() => ({}));
  try {
    const bk = catalog.books.find(x => x.id === String(b.book || '') && x.ed === 's');
    const cls = (await doc('classes')).find(c => c.id === String(b.classId || ''));
    if (!bk || !cls) return void await done({ ok: false, error: 'book or class' });
    const meta = await M().get('library/' + bk.id + '.pdf~meta', { type: 'json' });
    if (!meta) return void await done({ ok: false, error: 'book not uploaded' });
    const people = await roster(cls), on = people.filter(x => x.chatId), off = people.filter(x => !x.chatId).map(x => x.name);
    if (b.dry) return void await done({ ok: true, dry: true, book: bk.file, size: meta.size, to: on.map(x => x.name), off });
    const parts = [];
    for (let i = 0; i < meta.n; i++) { const p = await M().get('library/' + bk.id + '.pdf~' + i, { type: 'arrayBuffer' }); if (!p) return void await done({ ok: false, error: 'piece ' + i }); parts.push(new Uint8Array(p)); }
    const pdf = new Blob(parts, { type: 'application/pdf' }), caption = String(b.caption || '').slice(0, 1000);
    const api = (m, body) => fetch(`https://api.telegram.org/bot${tgToken()}/${m}`, body instanceof FormData ? { method: 'POST', body } : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()).catch(e => ({ ok: false, description: e.message }));
    let fileId = null; const sent = [], failed = [];
    for (const x of on) {
      let r;
      if (fileId) r = await api('sendDocument', { chat_id: x.chatId, document: fileId, caption });
      else { const fd = new FormData(); fd.append('chat_id', String(x.chatId)); if (caption) fd.append('caption', caption); fd.append('document', pdf, bk.file); r = await api('sendDocument', fd); if (r.ok) fileId = r.result?.document?.file_id || null; }
      (r.ok ? sent : failed).push(r.ok ? x.name : x.name + ': ' + (r.description || 'error'));
    }
    await done({ ok: true, book: bk.file, sent, failed, off });
  } catch (e) { await done({ ok: false, error: e.message }); }
  return new Response('ok');
};
