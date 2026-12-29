// Worksheets, course booklets and answer keys (director, 25 Dec 2026): PDFs live in the private Blobs store "materials",
// never in the public repository or the site's files. The name says who may open a file:
//   <course>-booklet, <course>-<unit>-<lesson>-worksheet     students of that course, teachers
//                                                             (which courses an account may open: material-scope.mjs)
//   anything ending in -key                                   the director and verified IF teachers only (director, 27 Dec 2026):
//                                                             not managers, other staff, students, guests or investors.
//                                                             Paid tutors: see TUTOR_KEYS_ON_LIVE below
// Test versions of the site (Deploy Previews, branch deploys) use their own store, so nothing done there can read or change
// the academy's real files: see storeName().
// The store is separate from "media" on purpose: students in a class may read any "media" file.
import { getStore } from '@netlify/blobs';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { paidActive } from './access.mjs';
import { isDirector } from './investor-wall.mjs';
import { courseOf } from './class-course.mjs';
import { parse, sha256 } from './materials-manifest.mjs';
export { parse };

const REAL_HOSTS = ['intellectfirst.com', 'www.intellectfirst.com'];
/** 'materials' only on the published site. A Blobs store with a fixed name is shared by every deploy of the project, so a test
    version gets 'materials-preview'. When the kind of deploy is unknown and the address is not the academy's: the test store. */
export function storeName(c = globalThis.Netlify?.context) {
  const kind = c?.deploy?.context;
  if (kind) return kind === 'production' ? 'materials' : 'materials-preview';
  let host = ''; try { host = new URL(c.url).hostname; } catch {}
  return REAL_HOSTS.includes(host) ? 'materials' : 'materials-preview';
}
const st = () => getStore({ name: storeName(), consistency: 'strong' });

/** Paid tutors were promised answer keys in their Teacher plan. The stricter rule for them is only tried on test versions of the
    site; the published site keeps their access until the director decides otherwise (27 Dec 2026). To end it, set this to false
    and change the Teacher plan text in me/app.js in the same release. */
export const TUTOR_KEYS_ON_LIVE = true;
/** Who may open a teacher file. teachers: the academy's teacher records; the account must be the one written in its own record,
    so a role or a teacher id alone is not enough, and access ends as soon as the record is unlinked. */
export function mayOpenKey(profile, uid, teachers) {
  if (!profile || !uid || profile.disabled) return false;
  if (isDirector(profile)) return true;
  if (profile.role === 'guest' && profile.track === 'tutor') return TUTOR_KEYS_ON_LIVE && storeName() === 'materials' && paidActive(profile);
  if (profile.role !== 'teacher' || profile.manager || profile.smm || (profile.staffPos && profile.staffPos !== 'teacher')) return false;
  return !!profile.teacherId && (teachers || []).some(t => t.id === profile.teacherId && t.uid === uid);
}
const secret = () => (globalThis.Netlify?.env?.get('IFADMIN_SYNC_KEY')) || process.env.IFADMIN_SYNC_KEY || '';
const sig = (id, exp, uid) => secret().length >= 32 ? createHmac('sha256', secret()).update('material|' + id + '|' + exp + '|' + uid).digest('hex').slice(0, 32) : '';
const UID = /^[A-Za-z0-9-]{1,64}$/;
/** A link that works without the sign-in (Telegram downloads files itself); null when it cannot be signed. A student file: 10 minutes,
    a teacher file: 2 minutes. It is made for one account, and that account's right to open the file is checked again when it is used. */
export function signedPath(id, uid) {
  const mat = parse(id); if (!mat || !UID.test(uid || '')) return null;
  const exp = String(Math.floor(Date.now() / 1000) + (mat.key ? 120 : 600)), s = sig(id, exp, uid);
  return s ? `/api/school/mat/${id}/${exp}.${s}.${uid}.pdf` : null;
}
/** → { id, key, uid } or null. The caller must still ask whether uid may open the file. */
export function checkSigned(path) {
  const m = /^mat\/([a-z0-9-]+)\/(\d{1,12})\.([a-f0-9]{32})\.([A-Za-z0-9-]{1,64})\.pdf$/.exec(path), mat = m && parse(m[1]);
  if (!mat || +m[2] < Date.now() / 1000) return null;
  const want = sig(mat.id, m[2], m[4]);
  return want && timingSafeEqual(Buffer.from(want), Buffer.from(m[3])) ? { ...mat, uid: m[4] } : null;
}

/* One entry, 'current', lists every file on offer with its SHA-256: material-batch.mjs replaces it in one step. The pieces are
   stored under their file's SHA-256, so a new version never writes over the one in use. */
export const pieceKey = (f, i) => `${f.id}~${f.sha256.slice(0, 32)}~${i}`;
export const current = async () => (await st().get('current', { type: 'json' })) || { batch: null, files: {}, history: [] };
/* Courses for named classes (class-course.mjs) are not part of that list: they have a store of their own, which older versions of the
   site do not know, and arrive with release-files.mjs: <id>~meta = { v, n, size }, pieces <id>~<v>~<i>. */
const own = () => getStore({ name: 'class-' + storeName(), consistency: 'strong' });
async function sendOwn(id, m) {
  const piece = async i => { const b = await own().get(`${id}~${m.v}~${i}`, { type: 'arrayBuffer' }); if (!b) throw new Error('piece missing: ' + id); return new Uint8Array(b); };
  let i = 0, next; try { next = await piece(0); } catch { return Response.json({ error: 'damaged' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
  const body = new ReadableStream({ async pull(c) { try { c.enqueue(next); if (++i >= m.n) return c.close(); next = await piece(i); } catch (e) { c.error(e); } } });
  return new Response(body, { headers: headers(id, m.size) });
}
const headers = (id, size) => ({ 'Content-Type': 'application/pdf', 'Content-Length': String(size), 'Content-Disposition': `attachment; filename="IF Academy - ${id}.pdf"`, 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' });
export const info = async id => {
  if (courseOf(id)) return own().get(id + '~meta', { type: 'json' });
  const f = (await current()).files[id]; return f ? { id, ...f } : null;
};
export async function send(id) {
  const m = await info(id); if (!m) return Response.json({ error: 'missing' }, { status: 404 });
  if (courseOf(id)) return sendOwn(id, m);
  const piece = async i => {   // never send bytes that are not the approved ones
    const b = await st().get(pieceKey(m, i), { type: 'arrayBuffer' });
    if (!b || sha256(new Uint8Array(b)) !== m.parts[i]) throw new Error('stored piece is damaged: ' + id);
    return new Uint8Array(b);
  };
  let i = 0, next; try { next = await piece(0); } catch { return Response.json({ error: 'damaged' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }); }
  const body = new ReadableStream({
    async pull(c) {
      try { c.enqueue(next); if (++i >= m.parts.length) return c.close(); next = await piece(i); } catch (e) { c.error(e); }
    }
  });
  return new Response(body, { headers: headers(id, m.size) });
}
