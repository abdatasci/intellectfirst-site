// The wallet: one numbered list of entries per student. Entries are only ever added.
//   e/<uid>/<000001>  { seq, uid, at, type, ref, pts, held, …, prev, hash }   written with "only if this number is free"
//   h/<uid>           the running total up to entry n: a shortcut that can always be rebuilt from the entries
// Balance = sum of pts. On hold = sum of held. Two phones that write at the same moment want the same number: one wins, the other reads the
// new entry and decides again, so limits and "already paid" are always checked against the full history.
import { createHmac } from 'node:crypto';
import { get, putNew, change, secret, clock, dayOf, nap, err } from './store.mjs';
import { RULES } from './rules.mjs';

const K = (uid, n) => `e/${uid}/${String(n).padStart(6, '0')}`;
export const blank = () => ({ n: 0, hash: '', pts: 0, held: 0, spent: 0, ev: {}, day: {}, mon: {}, red: {}, open: {} });
const plus = (o, k, v) => { o[k] = (o[k] || 0) + v; };
/** Add one entry to a running total. Pure. */
export function fold(s, e) {
  s.n = e.seq; s.hash = e.hash; s.pts += e.pts; s.held += e.held;
  if (e.type === 'award') { s.ev[e.ref] = { on: true, pts: e.pts, asked: e.asked, turn: e.turn, day: e.day, kind: e.kind }; plus(s.day, e.day, e.pts); plus(s.mon, e.day.slice(0, 7), e.pts); }
  if (e.type === 'reverse') { const a = s.ev[e.ref]; a.on = false; plus(s.day, a.day, e.pts); plus(s.mon, a.day.slice(0, 7), e.pts); }
  if (e.type === 'hold') { s.open[e.ref] = { pts: e.held, tenge: e.tenge, month: e.month }; plus(s.red, e.month, e.tenge); }
  if (e.type === 'release') { const h = s.open[e.ref]; delete s.open[e.ref]; plus(s.red, h.month, -h.tenge); s.ev['closed:' + e.ref] = 'release'; }
  if (e.type === 'spend') { s.spent -= e.held; delete s.open[e.ref]; s.ev['closed:' + e.ref] = 'spend'; }
  return s;
}
/** Signature of an entry (without its own hash) or of a running total. */
const sign = async o => createHmac('sha256', await secret('ledger')).update(JSON.stringify(o)).digest('base64url'), seal = e => { const { hash, ...rest } = e; return sign('seq' in e ? rest : e); };

/** The wallet now. Stops with "integrity" when the shortcut and the entries disagree, so nothing is ever added to a damaged wallet. */
export async function load(uid) {
  const { sig, ...s } = (await get('h/' + uid)) || blank(); if (s.n && sig !== await seal(s)) throw err('integrity', 409);
  if (s.n) { const last = await get(K(uid, s.n)); if (!last || last.hash !== s.hash || last.hash !== await seal(last)) throw err('integrity', 409); }
  for (;;) { const e = await get(K(uid, s.n + 1)); if (!e) return s; if (e.prev !== s.hash || e.hash !== await seal(e)) throw err('integrity', 409); fold(s, e); }
}
/** make(wallet) → the entry to add, or null for "nothing to do". It runs again after every clash, against the newest history. */
async function append(uid, make) {
  for (let i = 0; i < 40; i++) {
    const s = await load(uid), d = make(s); if (!d) return { wallet: s, entry: null };
    const e = { seq: s.n + 1, uid, at: new Date(clock.now()).toISOString(), rules: RULES.version, held: 0, pts: 0, ...d, prev: s.hash }; e.hash = await seal(e);
    if (await putNew(K(uid, e.seq), e)) {
      fold(s, e); const head = { ...s, sig: await seal(s) };
      await change('h/' + uid, h => h && h.n >= s.n ? undefined : head).catch(x => console.error('rewards head', x.code || x.message));   // the entry is safe; the shortcut catches up next time
      return { wallet: s, entry: e };
    }
    await nap(Math.min(i, 6));
  }
  throw err('busy', 503);
}

/** Pay one verified event, once. The points are cut to what is left of the day and month limits; the result is final, even when it is 0. */
export const award = (uid, ev, by) => append(uid, s => {
  const had = s.ev[ev.id]; if (had && had.on) return null;
  const month = ev.day.slice(0, 7), left = Math.max(0, Math.min(RULES.dayMax - (s.day[ev.day] || 0), RULES.monthMax - (s.mon[month] || 0))), pts = Math.min(ev.points, left);
  return { type: 'award', ref: ev.id, kind: ev.kind, day: ev.day, pts, asked: ev.points, turn: (had ? had.turn : 0) + 1, by };
});
/** The record behind an award changed: take the points back with a new entry. The balance may go below 0 when they were already used. */
export const reverse = (uid, ref, by, why) => append(uid, s => { const a = s.ev[ref]; return a && a.on ? { type: 'reverse', ref, kind: a.kind, day: a.day, pts: a.pts ? -a.pts : 0, by, why } : null; });

const FROM_RECORDS = ['lesson', 'homework', 'test'];
/** Bring the wallet in line with the school's records. Safe to run any number of times, from any number of devices. */
export async function sync(uid, events, today) {
  const want = new Map(events.map(e => [e.id, e])), s = await load(uid), from = new Date(Date.parse(today) - RULES.backDays * 864e5).toISOString().slice(0, 10); let added = 0;
  for (const [ref, a] of Object.entries(s.ev)) if (a.on && FROM_RECORDS.includes(a.kind) && a.day >= from) {
    const w = want.get(ref); if (!w || w.points !== a.asked || w.day !== a.day) added += (await reverse(uid, ref, 'records', w ? 'mark changed' : 'record withdrawn')).entry ? 1 : 0;
  }
  for (const e of events) if ((await award(uid, e, 'records')).entry) added++;
  return { added };
}

/* holds for redemption requests (redeem.mjs) */
export const hold = (uid, r, limit) => append(uid, s => {
  if (s.open[r.id] || s.ev['closed:' + r.id]) return null;
  if (s.pts < r.points) throw err('points', 409);
  if ((s.red[r.month] || 0) + r.tenge > limit) throw err('student-limit', 409);
  return { type: 'hold', ref: r.id, pts: -r.points, held: r.points, tenge: r.tenge, month: r.month, by: uid };
});
export const release = (uid, id, by, why) => append(uid, s => { const h = s.open[id]; return h ? { type: 'release', ref: id, pts: h.pts, held: -h.pts, by, why } : null; });
export const spend = (uid, id, by) => append(uid, s => {
  const h = s.open[id]; if (h) return { type: 'spend', ref: id, held: -h.pts, tenge: h.tenge, month: h.month, by };
  if (s.ev['closed:' + id] !== 'spend') throw err('no-hold', 409); return null;
});

export async function entries(uid) { const out = []; for (let n = 1; ; n++) { const e = await get(K(uid, n)); if (!e) return out; out.push(e); } }
/** Read every entry again from number 1 and compare. Returns a list of problems: empty = the wallet is right. */
export async function audit(uid) {
  const list = await entries(uid), head = await get('h/' + uid), bad = [], s = blank(), paid = {};
  for (const e of list) {
    if (e.uid !== uid || e.seq !== s.n + 1) bad.push(`entry ${e.seq}: wrong number or owner`);
    if (e.prev !== s.hash) bad.push(`entry ${e.seq}: does not follow the one before`);
    if (e.hash !== await seal(e)) bad.push(`entry ${e.seq}: changed after it was written`);
    if (e.type === 'award') { if (paid[e.ref]) bad.push(`entry ${e.seq}: ${e.ref} paid twice`); paid[e.ref] = 1; if (e.pts < 0 || e.pts > Math.max(...Object.values(RULES.pay))) bad.push(`entry ${e.seq}: amount out of range`); }
    if (e.type === 'reverse') paid[e.ref] = 0;
    try { fold(s, e); } catch { bad.push(`entry ${e.seq}: has nothing to act on`); }
  }
  for (const [d, v] of Object.entries(s.day)) if (v > RULES.dayMax) bad.push(`${d}: over the day limit`);
  for (const [m, v] of Object.entries(s.mon)) if (v > RULES.monthMax) bad.push(`${m}: over the month limit`);
  if (s.held !== Object.values(s.open).reduce((a, h) => a + h.pts, 0)) bad.push('points on hold do not match the open requests');
  if (head && head.n > s.n) bad.push('entries are missing at the end');
  else if (head && head.n === s.n && (head.pts !== s.pts || head.held !== s.held || head.hash !== s.hash)) bad.push('the saved total differs from the entries');
  return { bad, wallet: s, entries: list };
}
export const summary = s => ({ points: s.pts, onHold: s.held, used: s.spent });
export const today = () => dayOf();
