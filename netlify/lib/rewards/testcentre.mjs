// The completion check for ONE activity: a test from the IF AI Test Centre (netlify/functions/tests-api.mjs). It only reads, and trusts no score:
// the answers are marked again here against the key. It reads the Test Centre's own records as they are:
//   t/<code>        { code, staff, at, sections: [{ kind, title, qs: [{ p, o, a }] } | { kind: 'writing' }] }
//   r/<code>/<rid>  { code, rid, uid, at, sections: [{ title, got, of }], answers: { <section>: { <question>: option } } }
//   u/<uid>         { taken: [{ code, at }] }        only used to find which tests to look at
// TEST VERSION: connected to made-up tests only (demo.mjs). For real tests see "Test Centre" in CONTRACT.md.
export const CODE = /^[A-Z0-9]{4,8}$/, LIMITS = { minQuestions: 5, pass: 50 };
const when = x => { const n = Date.parse(x || ''); return Number.isFinite(n) ? n : NaN; };
/** Marks the questions with options. Writing is left out: its mark comes from an AI. null = the key itself is not usable. */
export function grade(test, answers) {
  const parts = []; let right = 0, of = 0;
  for (const [i, s] of (test.sections || []).entries()) {
    if (!s || !s.qs) continue; let got = 0;
    for (const [k, q] of s.qs.entries()) {
      if (!Array.isArray(q.o) || q.o.length < 2 || !Number.isInteger(q.a) || q.a < 0 || q.a >= q.o.length) return null;
      const c = answers?.[i]?.[k]; if ((typeof c === 'number' || (typeof c === 'string' && c.trim() !== '')) && Number(c) === q.a) got++;
    }
    parts.push({ got, of: s.qs.length }); right += got; of += s.qs.length;
  }
  return { parts, right, of, pct: of ? Math.round(right / of * 100) : 0 };
}
/** Did this student finish this test? uids: ALL accounts of the student. isKnown(uid): does the school know whose account this is?
    → { ok: true, event: { code, at, pct } } or { ok: false, why }. Anything unclear is a "no". */
export function completion(test, results, uids, { now, isKnown }) {
  const no = why => ({ ok: false, why });
  if (!test || !CODE.test(test.code || '')) return no('no-test');
  if (test.staff !== true) return no('not-by-staff');                                                       // anyone signed in can make a test, also an easy one for themselves
  const made = when(test.at); if (!(made <= now)) return no('test-date');
  const list = (results || []).filter(r => r && r.code === test.code).map(r => ({ ...r, t: when(r.at) }));
  if (list.some(r => Number.isNaN(r.t))) return no('result-date');                                          // without a time nobody can say which was first
  list.sort((a, b) => a.t - b.t || (String(a.rid) < String(b.rid) ? -1 : 1));
  const i = list.findIndex(r => r.uid && uids.includes(r.uid)); if (i < 0) return no('not-taken'); const r = list[i];   // the first attempt; a later one never counts
  if (r.t < made || r.t > now) return no('result-date');
  if (list.some(x => x !== r && x.t <= r.t && !(x.uid && isKnown(x.uid)))) return no('answers-known');       // the Test Centre shows the right answers after sending: an earlier try without a known account could have been this student's
  const g = grade(test, r.answers); if (!g) return no('key'); if (g.of < LIMITS.minQuestions) return no('too-short');
  const kept = (r.sections || []).map(s => s.got + '/' + s.of).join(); if (kept !== g.parts.map(s => s.got + '/' + s.of).join()) return no('mismatch');   // the test or the result was changed afterwards
  return g.pct >= LIMITS.pass ? { ok: true, event: { code: test.code, at: new Date(r.t).toISOString(), pct: g.pct } } : { ok: false, why: 'below-pass', pct: g.pct };
}
/** Reads the records and checks every test this student has taken since `from` (ISO). read: { get(key), keys(prefix) }; there is no way to write. */
export async function completions(read, uids, { now, from, isKnown, also = [] }) {
  const codes = new Set(also.filter(c => CODE.test(c))); for (const u of uids) for (const x of ((await read.get('u/' + u)) || {}).taken || []) if (x && CODE.test(x.code || '') && !(when(x.at) < when(from))) codes.add(x.code);
  const out = await Promise.all([...codes].map(async code => { const [t, ks] = await Promise.all([read.get('t/' + code), read.keys(`r/${code}/`)]), rs = await Promise.all(ks.map(read.get)); if (rs.some(r => !r || r.code !== code)) return { ok: false, why: 'record' };   // a try that cannot be read could have been the first one
    return completion(t, rs, uids, { now, isKnown }); }));
  return out.filter(x => x.ok).map(x => x.event);
}
