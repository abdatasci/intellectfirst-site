// A made-up test, made-up people (prefix "fx") and the real tests function on storage in memory.
export const B = globalThis.__B = {};
export const put = (n, k, v) => (B[n] = B[n] || new Map()).set(k, JSON.stringify(v)), read = (n, k) => { const v = B[n]?.get(k); return v === undefined ? null : JSON.parse(v); };
for (const [k, p] of Object.entries({
  admin: { role: 'admin', name: 'FX Admin' }, teacher: { role: 'teacher', name: 'FX Teacher' }, student: { role: 'student', studentId: 'fx-s1', name: 'FX Student' }, student2: { role: 'student', studentId: 'fx-s2', name: 'FX Second' },
  maker: { role: 'student', studentId: 'fx-s3', name: 'FX Maker' }, guest: { role: 'guest', track: 'outside', name: 'FX Guest', trialUntil: '2020-01-01' }, investor: { role: 'investor', name: 'FX Investor' }
})) put('ielts', `u/fx-${k}/profile`, p);
put('school', 'students', ['fx-s1', 'fx-s2', 'fx-s3'].map(id => ({ id, name: id, classes: [], tests: [] })));
const q = (n, a) => ({ p: `FX question ${n} ___`, o: ['alpha', 'beta', 'gamma', 'delta'].map(w => w + n), a, x: `FXWHY${n}` });
export const CODE = 'FXTEST';
export const TEST = { code: CODE, title: 'FX test', course: 'FX course', level: 'B1', minutes: 10, by: 'fx-maker', byName: 'FX Maker', at: '2031-01-01T00:00:00.000Z',
  sections: [{ kind: 'grammar', title: 'Grammar', qs: [q(1, 0), q(2, 1), q(3, 2)] }, { kind: 'reading', title: 'Reading', text: 'FX text', heading: 'FX', qs: [q(4, 3), q(5, 0)] }, { kind: 'writing', title: 'Writing', task: 'FX task', points: ['one'], min: 5, max: 20, marks: 10 }] };
put('tests', 't/' + CODE, TEST);
globalThis.__AI = () => ({ writing: { score: 7, content: 3, organisation: 1, language: 3, level: 'B1', comment: 'FXCOMMENT', corrections: [{ original: 'a', better: 'b', why: 'c' }] }, advice: 'FXADVICE' });
const fn = (await import('../../../netlify/functions/tests-api.mjs')).default;
export const uid = k => k ? { id: 'fx-' + k, email: `fx-${k}@example.invalid` } : null;
export async function call(as, path, body) {
  globalThis.__USER = uid(as);
  const r = await fn(new Request('https://fx.invalid/api/tests/' + path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) }));
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {}
  return { s: r.status, t, j };
}
