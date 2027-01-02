// The ONLY place that saves expenses (store "ifadmin", document c/expenses: { 'YYYY-MM': { items: { <id>: {amt, cat, d, desc, fix, m, …} } } }), the list of
// paid salaries (store "school", salpaid/<month>) and the school ledger (store "school", finance). Each is one document written back whole, so saving it
// blindly loses what somebody else saved a moment earlier. As in paybook.mjs: the change is a function, worked out on the newest document and saved only if
// nobody saved in between. An expense that must not be entered twice has a permanent id of its own in the item (item.op): sent twice = saved once.
// Error codes are those of paybook.mjs: 'stale', 'busy' (nothing was saved), 'unsure' (no answer: look before entering it again), 'reload', 'bad'.
// Tests: tests/qa/expenses/README.md
import { getStore } from '@netlify/blobs';
import { payError, same, stamp } from './paybook.mjs';

const nap = i => new Promise(r => setTimeout(r, 15 + Math.random() * 40 * (i + 1)));
const bare = x => { if (!x) return null; const { op, ...r } = x; return r; };
const itemsOf = d => (d && d.items) || {};

/** fn(doc) changes the newest document and returns the caller's result, or { skip: true, … } to save nothing. It can run several times, so it must not send
    messages. It throws to refuse. */
async function change(store, key, empty, fn, tries = 20) {
  const St = getStore({ name: store, consistency: 'strong' }); let sent = null, out = null, lost = null;
  for (let i = 0; i < tries; i++) {
    if (i) await nap(i);
    let cur; try { cur = await St.getWithMetadata(key, { type: 'json' }); } catch (e) { if (sent) { lost = e; continue; } throw payError('busy', 'The records could not be read. Nothing was saved.', { cause: e }); }
    const D = (cur && cur.data) || empty(); if (sent && JSON.stringify(D) === sent) return out;   // the save without an answer did arrive
    if (cur && !cur.etag) throw payError('busy', 'The storage gave no version of the records. Nothing was saved.');   // never save blindly
    const res = await fn(D); if (res && res.skip) return res;
    const next = JSON.stringify(D); let r;
    try { r = await St.setJSON(key, D, cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true }); } catch (e) { sent = next; out = res; lost = e; continue; }
    if (r && r.modified === true) return res;
  }
  throw lost ? payError('unsure', 'The storage did not answer. Look before entering it again: it may have been saved.', { cause: lost }) : payError('busy', 'Too many people are saving at the moment. Nothing was saved. Try again.');
}

export const readExpenses = async () => (await getStore({ name: 'ifadmin', consistency: 'strong' }).get('c/expenses', { type: 'json' })) || {};
export async function changeExpenses(fn) { const r = await change('ifadmin', 'c/expenses', () => ({}), fn); if (!(r && r.skip)) await stamp('expenses'); return r; }
/** fn(list) changes the list of salaries paid for one month. */
export const changeSalaries = (month, fn) => change('school', 'salpaid/' + month, () => [], fn);
/** fn(list) returns the new ledger, or nothing to save nothing. → the ledger as it is now */
export const changeLedger = fn => change('school', 'finance', () => [], async L => { const was = JSON.stringify(L), n = await fn(L); if (!n || JSON.stringify(n) === was) return { skip: true, list: n || L }; if (n !== L) L.splice(0, L.length, ...n); return { list: L }; }).then(r => r.list);

/* ---- one expense ---- */
/** The item with this permanent id, in any month. */
export function byOp(E, op) { for (const [month, d] of Object.entries(E)) for (const [id, item] of Object.entries(itemsOf(d))) if (op && item && item.op === op) return { month, id, item }; return null; }
/** Adds expenses, each once. list: [{ month, item, op, mark }] (mark 'm': the manager's numbers e202612m00). check(E): a last look at the newest list; it throws to
    refuse. → [{ month, id, item, repeated }] */
export async function addItems(list, check) {
  let out; await changeExpenses(E => {
    let n = 0; out = list.map(({ month, item, op, mark = '' }) => { const had = byOp(E, op); if (had) return { ...had, repeated: true }; if (!n++ && check) check(E);
      const d = (E[month] ||= { items: {} }); d.items ||= {}; const pre = 'e' + month.replace('-', '') + mark; let k = 0; while (Object.hasOwn(d.items, pre + String(k).padStart(2, '0'))) k++;
      const id = pre + String(k).padStart(2, '0'); d.items[id] = { ...item, ...(op ? { op } : {}) }; return { month, id, item: structuredClone(d.items[id]) }; });
    return n ? {} : { skip: true };
  }); return out;
}
/** Takes out exactly these expenses: [{ month, id, item }], item as it was saved. One that somebody changed since, or a number that is another expense by now,
    stops the whole thing. One that is gone already is fine. dry: only look. */
export async function removeItems(list, { dry = false } = {}) {
  const go = E => { const bad = []; let n = 0; for (const { month, id, item } of list) {
    const now = itemsOf(E[month])[id], own = item && item.op; if (!now || (own && now.op !== own)) continue;   // gone; the number belongs to another expense now
    if (!same(now, item)) { bad.push({ month, id }); continue; } delete E[month].items[id]; n++; }
    if (bad.length) throw payError('stale', 'This expense was changed after it was saved, so it was not removed. Please correct it in IF Admin.', { rows: bad }); return n ? { removed: n } : { skip: true, removed: 0 }; };
  return dry ? go(await readExpenses()) : changeExpenses(go);
}

/* ---- a whole month from the expenses page ---- */
/** seen: the month as the page had it before the edit (null: none). doc: as it should be (null: delete). Only what the person changed is saved; everything else stays as
    it is now. Something they changed that is no longer as they saw it stops the whole save. */
export function saveExpenseMonth(month, seen, doc) {
  if (!/^\d{4}-\d{2}$/.test(month)) throw payError('bad', 'Not a month.');
  if (seen === undefined || doc === undefined) throw payError('reload', 'This page is out of date. Reload it and enter the change again. Nothing was saved.');
  return changeExpenses(E => {
    const now = E[month] || null, bad = [];
    if (doc === null) { if (!now) return { skip: true, doc: null }; if (!same(now, seen)) throw payError('stale', 'This month has changed since you opened it. Nothing was deleted.', { rows: [] }); delete E[month]; return { doc: null }; }
    const next = now ? structuredClone(now) : { items: {} }; next.items ||= {};
    for (const id of new Set([...Object.keys(itemsOf(seen)), ...Object.keys(itemsOf(doc))])) {
      const a = itemsOf(seen)[id], b = itemsOf(doc)[id], c = next.items[id]; if (same(bare(a), bare(b)) || same(bare(b), bare(c))) continue;   // not touched on the page, or already like that
      if (!same(bare(a), bare(c))) { bad.push({ month, id }); continue; }
      if (b) next.items[id] = { ...bare(b), ...(c && c.op ? { op: c.op } : {}) }; else delete next.items[id];
    }
    for (const k of new Set([...Object.keys(seen || {}), ...Object.keys(doc)])) { if (k === 'items' || same((seen || {})[k], doc[k]) || same(doc[k], next[k])) continue; if (!same((seen || {})[k], next[k])) { bad.push({ month, id: '' }); continue; } if (doc[k] === undefined) delete next[k]; else next[k] = doc[k]; }
    if (bad.length) throw payError('stale', 'Somebody else saved an expense after you opened the page. Your last change was not saved. The page now shows the newest list: please enter it again.', { rows: bad });
    if (same(now, next)) return { skip: true, doc: now }; E[month] = next; return { doc: next };
  });
}
/** Replaces everything (a backup file). keep(E): stores a copy of exactly what is being replaced, before it is replaced. */
export const replaceExpenses = (all, keep) => changeExpenses(async E => { await keep(structuredClone(E)); for (const k of Object.keys(E)) delete E[k]; Object.assign(E, all); return { months: Object.keys(all).length }; });
