// Course-book video clips (director, 29 Dec 2026): who may play one, checked again at every request, so that the address of a clip is
// worth nothing by itself. Only for the video files of the English File books: media/ef/<level>/<name>.mp4. Everything else in the
// private media store keeps the rules it had.
//   - An address never carries a key. The older signed links (media-sign) are not made for clips and are not accepted for them.
//   - A browser: the person's own sign-in. Telegram's player cannot send the sign-in, so media-sign gives that window a ticket in a
//     cookie that scripts can't read. A ticket opens clips only and names the person, whose classes are still checked every time.
//   - Students: a class they are in now uses this book, or its teacher has a lesson of this book open. Teachers: the same for a class
//     they teach or cover. The director: always.
import { createHmac, timingSafeEqual } from 'node:crypto';

export const TICKET = 'if_clip', TICKET_S = 2 * 3600;
export const isClip = key => /^ef\/.*\.mp4$/i.test(String(key || ''));
/** 'ef/b1/name.mp4' → 'b-ef-b1' */
export const clipBook = key => { const m = /^ef\/([a-z0-9]{1,8})\/[\w.-]+\.mp4$/.exec(String(key || '')); return m ? 'b-ef-' + m[1] : ''; };
const lessonBook = id => { const m = /^(ef-[a-z0-9]{1,8})-/.exec(String(id || '')); return m ? 'b-' + m[1] : ''; };
export const usesBook = (c, book) => !!c && !!book && !c.left && ([c.bookId, c.deckBook, ...(Array.isArray(c.deckBooks) ? c.deckBooks : [])].includes(book) || lessonBook(c.lastDeck) === book);
/** classes: those the person is in, teaches or covers now. */
export const mayPlay = (key, { director, classes }) => { const book = clipBook(key); return !!book && (!!director || (classes || []).some(c => usesBook(c, book))); };

const secret = () => { const k = (globalThis.Netlify?.env?.get('IFADMIN_SYNC_KEY')) || process.env.IFADMIN_SYNC_KEY || ''; return k.length >= 32 ? k : ''; };
const sign = (uid, exp) => createHmac('sha256', secret()).update('clip-ticket|' + uid + '|' + exp).digest('hex');
/** The Set-Cookie line of a new ticket, '' when the site has no key. SameSite=None + Partitioned: Telegram on the web shows the app in a frame. */
export function ticketCookie(uid, now = Date.now()) {
  if (!secret() || !uid) return '';
  const exp = Math.floor(now / 1000) + TICKET_S;
  return `${TICKET}=${encodeURIComponent(uid)}.${exp}.${sign(uid, exp)}; Max-Age=${TICKET_S}; Path=/api/school/media; HttpOnly; Secure; SameSite=None; Partitioned`;
}
/** The person named by the ticket in this request, or ''. */
export function ticketUid(req, now = Date.now()) {
  const m = new RegExp('(?:^|;\\s*)' + TICKET + '=([^;.\\s]{1,160})\\.(\\d{9,11})\\.([a-f0-9]{64})(?:;|$)').exec(req.headers.get('cookie') || '');
  if (!m || !secret() || +m[2] < now / 1000) return '';
  let uid = ''; try { uid = decodeURIComponent(m[1]); } catch { return ''; }
  return timingSafeEqual(Buffer.from(sign(uid, m[2])), Buffer.from(m[3])) ? uid : '';
}
/** A clip opened as a page of its own (a pasted address) is refused: it plays only inside the lesson. */
export const asPage = req => /^(document|iframe|frame|embed|object)$/.test(req.headers.get('sec-fetch-dest') || '') || req.headers.get('sec-fetch-site') === 'cross-site';
/** No copy may stay in a shared cache or on the device, and no other site may show the clip. */
export function guard(res) {
  const h = new Headers(res.headers);
  h.set('Cache-Control', 'private, no-store'); h.set('Vary', 'Cookie'); h.set('Cross-Origin-Resource-Policy', 'same-origin'); h.set('X-Content-Type-Options', 'nosniff'); h.set('Referrer-Policy', 'no-referrer');
  return new Response(res.body, { status: res.status, headers: h });
}
