// Worksheets, course booklets and answer keys (director, 25 Dec 2026): PDFs live in the private Blobs store "materials",
// never in the public repository or the site's files. The name says who may open a file:
//   <course>-booklet, <course>-<unit>-<lesson>-worksheet     students of the academy, paid learners, teachers
//   anything ending in -key                                   the director and verified IF teachers only (director, 27 Dec 2026):
//                                                             not managers, other staff, students, guests or investors.
//                                                             Paid tutors: see TUTOR_KEYS_ON_LIVE below
// Test versions of the site (Deploy Previews, branch deploys) use their own store, so nothing done there can read or change
// the academy's real files: see storeName().
// The store is separate from "media" on purpose: students in a class may read any "media" file.
import { getStore } from '@netlify/blobs';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { isMember, paidActive, tier } from './access.mjs';
import { isDirector } from './investor-wall.mjs';
import { courseOf } from './class-course.mjs';

const PIECE = 4 * 1024 * 1024;      // upload size limit of a function
export const MAX_SIZE = 19e6;       // a streamed answer may be 20 MB at most
const REAL_HOSTS = ['intellectfirst.com', 'www.intellectfirst.com'];
/** 'materials' only on the published site. A Blobs store with a fixed name is shared by every deploy of the project, so a test
    version gets 'materials-preview'. When the kind of deploy is unknown and the address is not the academy's: the test store. */
export function storeName(c = globalThis.Netlify?.context) {
  const kind = c?.deploy?.context;
  if (kind) return kind === 'production' ? 'materials' : 'materials-preview';
  let host = ''; try { host = new URL(c.url).hostname; } catch {}
  return REAL_HOSTS.includes(host) ? 'materials' : 'materials-preview';
}
const st = id => getStore({ name: (courseOf(id) ? 'class-' : '') + storeName(), consistency: 'strong' });   // courses for named classes: a store of their own (lib/class-course.mjs)

/** 'ifge-b2-booklet' → { id, key } or null when it is not a material name */
export function parse(name) {
  const m = /^([a-z0-9]+(?:-[a-z0-9]+)*)-(booklet-key|booklet|worksheet|key)$/.exec(String(name || '').replace(/\.pdf$/, ''));
  return m && m[0].length <= 80 ? { id: m[0], key: /key$/.test(m[2]) } : null;
}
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
/** keyOk: the answer of mayOpenKey(). inClass: the learner is in an open class now (keeps a class student's booklet when the free-access rule ends) */
export function mayOpen(mat, profile, inClass, keyOk) {
  if (mat.key) return keyOk === true;
  if (tier(profile) === 'staff') return true;
  const paid = paidActive(profile);            // a free trial does not open downloads
  return paid || inClass || (profile?.role === 'student' && isMember(profile));
}

const secret = () => (globalThis.Netlify?.env?.get('IFADMIN_SYNC_KEY')) || process.env.IFADMIN_SYNC_KEY || '';
const sig = (id, exp, uid = '') => secret().length >= 32 ? createHmac('sha256', secret()).update('material|' + id + '|' + exp + (uid ? '|' + uid : '')).digest('hex').slice(0, 32) : '';
const UID = /^[A-Za-z0-9-]{1,64}$/;
/** A link that works without the sign-in (Telegram downloads files itself); null when it cannot be signed. A student file: 10 minutes.
    A teacher file: 2 minutes, made for one account, and that account's right to open it is checked again when the link is used. */
export function signedPath(id, uid) {
  const key = parse(id)?.key; if (key && !UID.test(uid || '')) return null;
  const exp = String(Math.floor(Date.now() / 1000) + (key ? 120 : 600)), s = sig(id, exp, key ? uid : '');
  return s ? `/api/school/mat/${id}/${exp}.${s}${key ? '.' + uid : ''}.pdf` : null;
}
/** → { id, key, uid } or null. For a key the caller must still ask mayOpenKey() for uid. */
export function checkSigned(path) {
  const m = /^mat\/([a-z0-9-]+)\/(\d{1,12})\.([a-f0-9]{32})(?:\.([A-Za-z0-9-]{1,64}))?\.pdf$/.exec(path), mat = m && parse(m[1]);
  if (!mat || +m[2] < Date.now() / 1000 || mat.key !== !!m[4]) return null;
  const want = sig(mat.id, m[2], m[4]);
  return want && timingSafeEqual(Buffer.from(want), Buffer.from(m[3])) ? { ...mat, uid: m[4] || '' } : null;
}

export const info = id => st(id).get(id + '~meta', { type: 'json' });
export async function send(id) {
  const m = await info(id); if (!m) return Response.json({ error: 'missing' }, { status: 404 });
  let i = 0;
  const body = new ReadableStream({
    async pull(c) {
      if (i >= m.n) return c.close();
      const b = await st(id).get(`${id}~${m.v}~${i++}`, { type: 'arrayBuffer' });
      if (!b) return c.error(new Error('piece missing'));
      c.enqueue(new Uint8Array(b));
    }
  });
  return new Response(body, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="IF Academy - ${id}.pdf"`, 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } });
}
/** Upload (director only, checked by the caller): ?v=<version>&part=0, 1, … then ?v=<version>&parts=<count>&size=<bytes>.
    The old version stays in use until the last call. */
export async function put(id, url, req) {
  const q = k => url.searchParams.get(k), v = q('v'), bad = w => Response.json({ error: w }, { status: 400 });
  if (!/^[a-z0-9]{6,20}$/.test(v || '')) return bad('version');
  if (q('part') != null) {
    const b = await req.arrayBuffer();
    if (!/^\d$/.test(q('part')) || !b.byteLength || b.byteLength > PIECE) return bad('part');
    if (q('part') === '0' && Buffer.from(b.slice(0, 5)).toString() !== '%PDF-') return bad('pdf');
    await st(id).set(`${id}~${v}~${q('part')}`, b); return Response.json({ ok: true });
  }
  const n = +q('parts'), size = +q('size');
  if (!(n >= 1 && n <= 9) || !(size > 0 && size <= MAX_SIZE) || Math.ceil(size / PIECE) !== n) return bad('size');
  let have = 0; for (let i = 0; i < n; i++) have += (await st(id).get(`${id}~${v}~${i}`, { type: 'arrayBuffer' }))?.byteLength || 0;
  if (have !== size) return bad('incomplete');
  await st(id).setJSON(id + '~meta', { v, n, size, at: new Date().toISOString() });
  return Response.json({ ok: true });
}
