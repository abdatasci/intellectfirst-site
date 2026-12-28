// The ONLY place that saves tuition payments (store "ifadmin", document c/payments: { 'YYYY-MM': { rows: { <student>: row } } }).
// All months are one document. Saving it blindly loses whatever somebody else saved a moment earlier, so every writer comes here:
//   the change is a function, worked out on the newest document and saved only if nobody saved in between; otherwise it is worked out again.
// A change that must not be repeated (a Kaspi invoice, a receipt, a button) has a permanent id, kept in the row itself (row.ops): sent twice = done once.
// A change that is based on what somebody saw on a screen says what that was; when the row is different by now it is refused, never merged by guessing.
// Errors have a code: 'stale' (rows: which ones), 'busy' (nothing was saved), 'unsure' (no answer from the storage: look before entering it again).
// Tests: tests/qa/payments/README.md
import { getStore } from '@netlify/blobs';

const A = () => getStore({ name: 'ifadmin', consistency: 'strong' }), KEY = 'c/payments', OPS = 40;
export const payError = (code, message, more) => Object.assign(new Error(message), { code, ...more });
const nap = i => new Promise(r => setTimeout(r, 15 + Math.random() * 40 * (i + 1)));
const sorted = v => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v;
/** The same content, whatever the order of the fields. Nothing and null are the same. */
export const same = (a, b) => JSON.stringify(sorted(a ?? null)) === JSON.stringify(sorted(b ?? null));
const bare = r => { if (!r) return null; const { ops, ...x } = r; return x; };
const rowsOf = d => (d && d.rows) || {};

export const readPayments = async () => (await A().get(KEY, { type: 'json' })) || {};
/** Tells open pages that payments changed. Never fails a payment that is already saved. */
export async function stamp(c = 'payments') {
  try { for (let i = 0; i < 6; i++) { const cur = await A().getWithMetadata('stamp', { type: 'json' }), st = (cur && cur.data) || {}; st[c] = Date.now(); if (cur && !cur.etag) break; if ((await A().setJSON('stamp', st, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true }))?.modified) return; await nap(i); } } catch (e) { console.error('stamp', e.message); }
}
/** fn(P) changes P (the newest document) and returns the caller's result, or { skip: true, … } to save nothing. It can run several times, so it must
    not send messages. It throws to refuse. */
export async function changePayments(fn, { tries = 15 } = {}) {
  let sent = null, out = null, lost = null;
  for (let i = 0; i < tries; i++) {
    if (i) await nap(i);
    let cur; try { cur = await A().getWithMetadata(KEY, { type: 'json' }); } catch (e) { if (sent) { lost = e; continue; } throw payError('busy', 'The payments could not be read. Nothing was saved.', { cause: e }); }
    const P = (cur && cur.data) || {}; if (sent && JSON.stringify(P) === sent) { await stamp(); return out; }   // the save without an answer did arrive
    if (cur && !cur.etag) throw payError('busy', 'The storage gave no version of the payments. Nothing was saved.');   // never save blindly
    const res = await fn(P); if (res && res.skip) return res;
    const next = JSON.stringify(P); let r;
    try { r = await A().setJSON(KEY, P, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true }); } catch (e) { sent = next; out = res; lost = e; continue; }
    if (r && r.modified === true) { await stamp(); return res; }
  }
  throw lost ? payError('unsure', 'The storage did not answer. Look at this month before entering it again: it may have been saved.', { cause: lost }) : payError('busy', 'Too many people are saving at the moment. Nothing was saved. Try again.');
}

/* ---- one row ---- */
export const rowOf = (P, month, sid) => rowsOf(P[month])[sid] || null;
export const hasOp = (row, op) => !!(row && Array.isArray(row.ops) && row.ops.includes(op));
export const addOp = (row, op) => { row.ops = [...(Array.isArray(row.ops) ? row.ops : []), op].slice(-OPS); };
export function putRow(P, month, sid, row) { const d = (P[month] ||= { rows: {} }); d.rows ||= {}; if (row) d.rows[sid] = row; else delete d.rows[sid]; }
/** Changes one row once. op: the permanent id. edit(P, row or null) changes P and returns anything the caller needs.
    → { prev, row, result } or, when this id was already saved, { repeated: true, row }. */
export const changeRow = (month, sid, op, edit) => changePayments(async P => {
  const was = rowOf(P, month, sid); if (hasOp(was, op)) return { skip: true, repeated: true, row: was };
  const prev = was ? structuredClone(was) : null, result = await edit(P, was), row = rowOf(P, month, sid); if (!row) return { skip: true, prev, row: null, result };
  if (prev && prev.ops && !row.ops) row.ops = prev.ops; if (same(prev, row)) return { skip: true, prev, row, result };
  addOp(row, op); return { prev, row: structuredClone(row), result };
});
/** Puts a row back as it was before one change, only if that change is still the last one. The ids stay, so that the undone payment cannot come back by itself. */
export const undoRows = list => changePayments(P => {
  const bad = []; let n = 0;
  for (const { month, sid, before, after } of list) {
    const now = rowOf(P, month, sid); if (!same(now, after)) { if (!same(bare(now), bare(before))) bad.push({ month, sid }); continue; }   // equal to "before": undone already
    putRow(P, month, sid, before ? { ...structuredClone(before), ...(now && now.ops ? { ops: now.ops } : {}) } : null); n++;
  }
  if (bad.length) throw payError('stale', 'Somebody changed this payment after it was saved, so it was not undone. Please correct it in IF Admin.', { rows: bad });
  return n ? { undone: n } : { skip: true, undone: 0 };
});
/** Which rows differ between two payment documents. */
export function rowChanges(before, after) {
  const out = []; for (const month of new Set([...Object.keys(before || {}), ...Object.keys(after || {})])) { const a = rowsOf((before || {})[month]), b = rowsOf((after || {})[month]); for (const sid of new Set([...Object.keys(a), ...Object.keys(b)])) if (!same(a[sid], b[sid])) out.push({ month, sid, before: a[sid] || null, after: b[sid] || null }); }
  return out;
}

/* ---- a whole month from the payments page ---- */
/** seen: the month as the page had it before the edit (null: there was none). doc: as it wants it now (null: delete). Only what the person really changed
    is saved; other rows stay as they are now. A changed row that is no longer as it was seen stops the whole save.
    check(now, next): a last look at the newest month and the month about to be saved; it throws to refuse. */
export function saveMonth(month, seen, doc, check) {
  if (!/^\d{4}-\d{2}$/.test(month)) throw payError('bad', 'Not a month.');
  if (seen === undefined || doc === undefined) throw payError('reload', 'This page is out of date. Reload it and enter the change again. Nothing was saved.');
  return changePayments(P => {
    const now = P[month] || null, bad = [];
    if (doc === null) { if (!now) return { skip: true, doc: null }; if (!same(now, seen)) throw payError('stale', 'This month has changed since you opened it. Nothing was deleted.', { rows: [] }); delete P[month]; return { doc: null }; }
    const next = now ? structuredClone(now) : { rows: {} }; next.rows ||= {};
    for (const sid of new Set([...Object.keys(rowsOf(seen)), ...Object.keys(rowsOf(doc))])) {
      const a = rowsOf(seen)[sid], b = rowsOf(doc)[sid], c = next.rows[sid]; if (same(a, b) || same(bare(b), bare(c))) continue;   // not touched on the page, or already like that
      if (!same(a, c)) { bad.push({ month, sid }); continue; }
      if (b) next.rows[sid] = { ...b, ...(c && c.ops ? { ops: c.ops } : {}) }; else delete next.rows[sid];
    }
    for (const k of new Set([...Object.keys(seen || {}), ...Object.keys(doc)])) { if (k === 'rows' || same((seen || {})[k], doc[k]) || same(doc[k], next[k])) continue; if (!same((seen || {})[k], next[k])) { bad.push({ month, sid: '' }); continue; } if (doc[k] === undefined) delete next[k]; else next[k] = doc[k]; }
    if (bad.length) throw payError('stale', 'Somebody else changed this payment after you opened the page. Your change was not saved. The page now shows the newest numbers.', { rows: bad });
    if (same(now, next)) return { skip: true, doc: now }; if (check) check(now, next); P[month] = next; return { doc: next };
  });
}
/** Replaces everything (a backup file). keep(P): stores a copy of exactly what is being replaced, before it is replaced. */
export const replaceAll = (seen, all, keep) => changePayments(async P => { if (!same(P, seen)) throw payError('stale', 'Payments changed while you were deciding. Nothing was replaced. Reload and try again.', { rows: [] }); await keep(structuredClone(P)); for (const k of Object.keys(P)) delete P[k]; Object.assign(P, all); return { months: Object.keys(all).length }; });
