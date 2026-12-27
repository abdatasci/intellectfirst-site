// Lesson resources (director, 25 Dec 2026): what the Resources panel beside a lesson shows (resources.js).
//   GET resources/<course>/<unit>/<lesson>   the worksheet, the teacher key (teachers only) and the links of one lesson
// The PDFs themselves, who may open them and how the director adds them: lib/materials.mjs.
import REG from './resources.json';
import * as M from './materials.mjs';
import { isStaff } from './codes.mjs';

const json = (o, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'private, no-store' } });

export async function resourcesRoute({ path, method, profile, uid, teachers, inOpenClass }) {
  if (method !== 'GET') return json({ error: 'method' }, 405);
  const l = Object.hasOwn(REG.lessons, path) ? REG.lessons[path] : null;
  if (!l) return json({ error: 'none' }, 404);
  const staff = isStaff(profile?.role), inClass = !staff && await inOpenClass(), files = [];
  const keyOk = M.mayOpenKey(profile, uid, staff ? await teachers() : []);
  const open = l.files.map(f => ({ ...f, key: M.parse(f.id).key })).filter(f => M.mayOpen(f, profile, inClass, keyOk));
  if (!open.length) return json({ error: 'members' }, 403);
  for (const f of open) {   // a student never learns that a teacher file exists, and never sees an empty item
    const ready = !!(await M.info(f.id));
    if (ready || staff) files.push({ id: f.id, title: f.title, note: f.note, ready, ...(f.key ? { teacher: true } : {}) });
  }
  const director = profile.role === 'admin' && profile.teacherId === 't-abdoulie';
  return json({ key: path, title: l.title, course: l.course, app: l.app, ...(staff || profile.role === 'student' ? { deck: l.deck } : {}), speaking: l.speaking, files, ...(director ? { canAdd: true } : {}) });
}
