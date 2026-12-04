// Student feedback for the website: students write it in their account, the director approves it, the homepage shows it.
//   store "school": feedback → [{ id, uid, studentId, name, course, rating, text, lang, consent, status, at, editedAt, decidedAt }]
//   status: pending (waiting for the director) · shown (on the homepage) · hidden
import { getStore } from '@netlify/blobs';

const S = () => getStore({ name: 'school', consistency: 'strong' });
export const loadFeedback = async () => (await S().get('feedback', { type: 'json' })) || [];
const save = list => S().setJSON('feedback', list);
const str = (v, n) => (v == null ? '' : String(v)).replace(/\s+/g, ' ').trim().slice(0, n);

/** How a name shows on the website: first name and the first letter of the surname ("Aruzhan K."). */
export const shortName = n => { const w = str(n, 80).split(' ').filter(Boolean); return w.length ? w[0] + (w[1] ? ' ' + w[1][0].toUpperCase() + '.' : '') : ''; };

/** What visitors see: approved feedback only, newest first, no account details. */
export async function publicFeedback() {
  return (await loadFeedback()).filter(f => f.status === 'shown').sort((a, b) => (b.decidedAt || b.at).localeCompare(a.decidedAt || a.at))
    .map(f => ({ id: f.id, name: f.name, course: f.course, rating: f.rating, text: f.text, lang: f.lang, at: (f.at || '').slice(0, 10) }));
}
export async function mine(uid) { return (await loadFeedback()).find(f => f.uid === uid) || null; }

/** A student writes or edits their feedback (one per account). Every edit waits for approval again. */
export async function submit(uid, profile, studentName, b) {
  const text = str(b.text, 800), rating = Math.max(1, Math.min(5, Math.round(+b.rating || 0)));
  if (text.length < 20) { const e = new Error('short'); e.code = 'short'; throw e; }
  if (!b.consent) { const e = new Error('consent'); e.code = 'consent'; throw e; }
  const list = await loadFeedback(); let f = list.find(x => x.uid === uid); const now = new Date().toISOString();
  if (!f) { f = { id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), uid, at: now }; list.push(f); } else f.editedAt = now;
  Object.assign(f, { studentId: profile.studentId || null, name: shortName(studentName || profile.name), course: str(b.course, 80), rating, text, lang: ['en', 'ru', 'kk'].includes(b.lang) ? b.lang : 'en', consent: true, status: 'pending' });
  delete f.decidedAt;
  await save(list);
  { const { activity } = await import('./activity.mjs'); await activity(`💬 Feedback from ${f.name} (${rating}★) waiting for approval: “${text.slice(0, 120)}${text.length > 120 ? '…' : ''}”`, uid); }
  return f;
}
export async function removeMine(uid) { const list = await loadFeedback(); await save(list.filter(f => f.uid !== uid)); }

/** The director: status shown | hidden | pending, or delete; may correct the name or course shown. */
export async function decide(id, b, by) {
  const list = await loadFeedback(); const i = list.findIndex(f => f.id === id); if (i < 0) return null;
  if (b.delete) { list.splice(i, 1); await save(list); return { deleted: true }; }
  const f = list[i];
  if (['shown', 'hidden', 'pending'].includes(b.status)) { f.status = b.status; f.decidedAt = new Date().toISOString(); f.decidedBy = by || ''; }
  if ('name' in b) f.name = str(b.name, 60) || f.name;
  if ('course' in b) f.course = str(b.course, 80);
  await save(list); return f;
}

/* Exam results the director adds by hand (with the student's permission), shown on the homepage:
   store "school": results → [{ id, name, exam, score, at }] */
export const loadResults = async () => (await S().get('results', { type: 'json' })) || [];
export async function publicResults() {
  return (await loadResults()).sort((a, b) => (parseFloat(b.score) || 0) - (parseFloat(a.score) || 0)).map(r => ({ id: r.id, name: r.name, exam: r.exam, score: r.score }));
}
/** The director adds a result ({ name, exam, score }) or removes one ({ id, delete: true }). */
export async function editResult(b) {
  const list = await loadResults();
  if (b.delete) { await S().setJSON('results', list.filter(r => r.id !== b.id)); return { deleted: true }; }
  const name = str(b.name, 40), exam = str(b.exam, 40) || 'IELTS', score = str(b.score, 12);
  if (!name || !score) return null;
  const r = { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: name[0].toUpperCase() + name.slice(1), exam, score, at: new Date().toISOString() };
  list.push(r); await S().setJSON('results', list); return r;
}
