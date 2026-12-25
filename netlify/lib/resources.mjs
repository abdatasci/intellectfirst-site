// Lesson resources (director, 25 Dec 2026): the worksheet or booklet of a lesson, next to the lesson itself.
//   GET  resources/<course>/<unit>/<lesson>   what this person may see for the lesson (students never learn that a teacher file exists)
//   GET  resources/file/<id>                  the PDF; ?link=1 gives a 10-minute link for Telegram's own downloader
//   PUT  resources/file/<id>                  the director adds or replaces the PDF
// Access: enrolled learners and staff. Free accounts and 7-day trials have none. Teacher files: teaching staff only.
import { getStore } from '@netlify/blobs';
import { createHmac, timingSafeEqual } from 'node:crypto';
import REG from './resources.json';
import { isMember } from './access.mjs';
import { isStaff } from './codes.mjs';

const F = () => getStore({ name: 'resources', consistency: 'strong' });
const MAX = 4 * 1024 * 1024;   // Netlify functions take about 4.5 MB of binary data
const FILES = new Map(Object.values(REG.lessons).flatMap(l => l.files.map(f => [f.id, f])));
const json = (o, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'private, no-store' } });
const fail = (status, error) => json({ error }, status);
const teacherOk = p => !!p && isStaff(p.role) && !(p.smm && p.role !== 'admin');   // the social-media account is staff but does not teach
// An enrolled student keeps the worksheets of the class even in a month when the 90% activity rule closes other extras.
const enrolled = p => !!p && isMember({ ...p, trialUntil: null, ...(p.role === 'student' ? { fullUntil: '9999-01-01' } : {}) });
const maySee = (f, p) => f.for === 'teacher' ? teacherOk(p) : enrolled(p);
const isDirector = p => !!p && p.role === 'admin' && p.teacherId === 't-abdoulie';

function sig(id, exp) {
  const k = globalThis.Netlify?.env?.get('IFADMIN_SYNC_KEY') || process.env.IFADMIN_SYNC_KEY || '';
  return k.length >= 32 ? createHmac('sha256', k).update('resource|' + id + '|' + exp).digest('hex').slice(0, 32) : '';
}
async function send(f) {
  const bytes = await F().get(f.id, { type: 'arrayBuffer' });
  if (!bytes) return fail(404, 'missing');
  return new Response(bytes, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${f.name}"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
}

/** Signed link, opened without a sign-in cookie: resdl/<id>/<exp>.<sig>.pdf. Returns null when the path is something else. */
export async function resourceLink(path, method) {
  const m = path.match(/^resdl\/([a-z0-9-]+)\/(\d+)\.([a-f0-9]{32})\.pdf$/);
  if (!m || method !== 'GET') return null;
  const f = FILES.get(m[1]), want = f && sig(f.id, m[2]);
  if (!want || !timingSafeEqual(Buffer.from(want), Buffer.from(m[3]))) return fail(403, 'link');
  if (+m[2] < Date.now() / 1000) return fail(410, 'expired');
  return send(f);
}

export async function resourcesRoute({ path, method, req, profile }) {
  const fm = path.match(/^file\/([a-z0-9-]+)$/);
  if (fm) {
    const f = FILES.get(fm[1]);
    if (method === 'PUT') {
      if (!isDirector(profile)) return fail(403, 'director only');
      if (!f) return fail(404, 'none');
      const buf = await req.arrayBuffer();
      if (buf.byteLength > MAX) return fail(413, 'too big');
      if (Buffer.from(buf.slice(0, 5)).toString('latin1') !== '%PDF-') return fail(400, 'pdf');
      await F().set(f.id, buf);
      return json({ ok: true, size: buf.byteLength });
    }
    if (method !== 'GET') return fail(405, 'method');
    if (f && f.for === 'teacher' && !maySee(f, profile)) return fail(404, 'none');   // the same answer as for a file that does not exist
    if (!f) return fail(404, 'none');
    if (!maySee(f, profile)) return fail(403, 'members');
    if (new URL(req.url).searchParams.get('link')) {
      const exp = String(Math.floor(Date.now() / 1000) + 600), s = sig(f.id, exp);
      return s ? json({ url: `${new URL(req.url).origin}/api/school/resdl/${f.id}/${exp}.${s}.pdf`, name: f.name }) : fail(503, 'link');
    }
    return send(f);
  }
  if (method !== 'GET') return fail(405, 'method');
  const l = Object.hasOwn(REG.lessons, path) ? REG.lessons[path] : null;
  if (!l) return fail(404, 'none');
  if (!enrolled(profile)) return fail(403, 'members');
  const files = [];
  for (const f of l.files.filter(f => maySee(f, profile))) {
    const ready = !!(await F().getMetadata(f.id));
    if (ready || isStaff(profile.role)) files.push({ id: f.id, title: f.title, note: f.note, ready, ...(f.for === 'teacher' ? { teacher: true } : {}) });
  }
  return json({ key: path, title: l.title, course: l.course, app: l.app, ...(isStaff(profile.role) || profile.role === 'student' ? { deck: l.deck } : {}), speaking: l.speaking, files, ...(isDirector(profile) ? { canAdd: true } : {}) });
}
