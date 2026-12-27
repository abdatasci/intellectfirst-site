// The wallet: one numbered list of entries per student. Entries are only ever added.
//   e/<uid>/<000001>  { seq, uid, at, type, ref, pts, held, …, prev, hash }   written with "only if this number is free"
//   h/<uid>           the running total up to entry n: a shortcut that can always be rebuilt from the entries
// Balance = sum of pts. On hold = sum of held. Two phones that write at the same moment want the same number: one wins, the other reads the
// new entry and decides again, so limits and "already paid" are always checked against the full history.
import { createHmac } from 'node:crypto';
import { get, putNew, change, secret, clock, dayOf, nap, err } from './store.mjs';
import { RULES } from './rules.mjs';
import { mayPay } from './sources.mjs';
import { spans, scopeOf, counts, isOn, firstDay } from './start.mjs';

const K = (uid, n) => `e/${uid}/${String(n).padStart(6, '0')}`;
export const blank = () => ({ n: 0, hash: '', pts: 0, held: 0, spent: 0, ev: {}, day: {}, mon: {}, red: {}, open: {}, used: {} });
const plus = (o, k, v) => { o[k] = (o[k] || 0) + v; };
/** Add one entry to a running total. Pure. */
export function fold(s, e) {
  s.n = e.seq; s.hash = e.hash; s.pts += e.pts; s.held += e.held;
  if (e.type === 'award') { s.ev[e.ref] = { on: true, pts: e.pts, asked: e.asked, turn: e.turn, day: e.day, kind: e.kind, when: e.when }; if (e.kind !== 'streak') { plus(s.day, e.day, e.pts); plus(s.mon, e.day.slice(0, 7), e.pts); } }   // a streak bonus is outside the limits
  if (e.type === 'adjust') { const a = s.ev[e.ref], now = a.pts + e.pts; plus(s.day, a.day, -a.pts); plus(s.mon, a.day.slice(0, 7), -a.pts); Object.assign(a, { pts: now, asked: e.asked, day: e.day, when: e.when }); plus(s.day, e.day, now); plus(s.mon, e.day.slice(0, 7), now); }
  if (e.type === 'reverse') { const a = s.ev[e.ref]; a.on = false; if (a.kind !== 'streak') { plus(s.day, a.day, e.pts); plus(s.mon, a.day.slice(0, 7), e.pts); } }
  // red: month → the one request that has this month's discount, so a second one for the same month cannot be held
  if (e.type === 'hold') { s.open[e.ref] = { pts: e.held, month: e.month }; s.red[e.month] = e.ref; }
  if (e.type === 'release') { const h = s.open[e.ref]; delete s.open[e.ref]; delete s.red[h.month]; s.used[e.ref] = { end: 'release' }; }
  if (e.type === 'spend') { const h = s.open[e.ref]; s.spent += h.pts; delete s.open[e.ref]; s.used[e.ref] = { end: 'spend', pts: h.pts, month: h.month }; }
  if (e.type === 'refund') { const u = s.used[e.ref]; s.spent -= u.pts; delete s.red[u.month]; u.end = 'refund'; }
  return s;
}
/** Signature of an entry (without its own hash) or of a running total. */
const sign = async o => createHmac('sha256', await secret('ledger')).update(JSON.stringify(o)).digest('base64url'), seal = e => { const { hash, ...rest } = e; return sign('seq' in e ? rest : e); };

/** The wallet now. Stops with "integrity" when the shortcut and the entries disagree, so nothing is ever added to a damaged wallet. */
export async function load(uid) {
  const { sig, ...s } = (await get('h/' + uid)) || blank(); if (s.n && sig !== await seal(s)) throw err('integrity', 409);
  if (s.n) { const last = await get(K(uid, s.n)); if (!last || last.uid !== uid || last.seq !== s.n || last.hash !== s.hash || last.hash !== await seal(last)) throw err('integrity', 409); }
  for (;;) { const e = await get(K(uid, s.n + 1)); if (!e) return s; if (e.uid !== uid || e.seq !== s.n + 1 || e.prev !== s.hash || e.hash !== await seal(e)) throw err('integrity', 409); fold(s, e); }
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

/** Pay one verified event, once. The points are cut to what is left of the day and month limits; the result is final, even when it is 0.
    An event from before the start date, or while the wallet is off, pays nothing. One that was paid before can be corrected at any time,
    as long as it is still the same event on the same day.
    change: the event is paid already, but its record has changed (another mark, another day). Then ONE entry holds the difference, so that nobody can
    see the wallet between "taken back" and "given again".
    allow(wallet): a last look at the newest history, for events that depend on earlier ones (a review that must be due). */
const same = (a, ev) => a.day === ev.day && (a.when || '') === (ev.at || '');
const given = async (uid, ev, by, change, allow) => {
  if (!mayPay(ev.kind) || !String(ev.id).startsWith(ev.kind + ':') || !Number.isInteger(ev.points) || ev.points < 1 || !(ev.points <= RULES.pay[ev.kind]) || !/^\d{4}-\d{2}-\d{2}$/.test(ev.day || '') || ev.day > dayOf()) throw err('event');   // the last gate: whatever code calls this, an unknown source or a larger amount pays nothing
  if (ev.at !== undefined) { const t = Date.parse(ev.at); if (!(t <= clock.now()) || dayOf(t) !== ev.day) throw err('event'); }
  const on = await spans(scopeOf(uid));
  return append(uid, s => {
  const had = s.ev[ev.id], edit = change && had && had.on; if (had && had.on && (!edit || (had.asked === ev.points && same(had, ev)))) return null;
  if (allow && !allow(s)) return null;
  if (!(had && same(had, ev)) && !counts(on, ev)) return edit ? { type: 'reverse', ref: ev.id, kind: had.kind, day: had.day, pts: had.pts ? -had.pts : 0, by, why: 'mark changed' } : null;
  const month = ev.day.slice(0, 7), mine = k => edit && had.day.startsWith(k) ? had.pts : 0, left = Math.max(0, Math.min(RULES.dayMax - (s.day[ev.day] || 0) + mine(ev.day), RULES.monthMax - (s.mon[month] || 0) + mine(month))), pts = Math.min(ev.points, left);
  if (edit) return { type: 'adjust', ref: ev.id, kind: ev.kind, day: ev.day, pts: pts - had.pts, asked: ev.points, ...(ev.at ? { when: ev.at } : {}), by, why: 'mark changed' };
  return { type: 'award', ref: ev.id, kind: ev.kind, day: ev.day, pts, asked: ev.points, turn: (had ? had.turn : 0) + 1, ...(ev.at ? { when: ev.at } : {}), by };
  });
};
export const award = (uid, ev, by, allow) => given(uid, ev, by, false, allow);
/** The record behind an award changed: take the points back with a new entry. The balance may go below 0 when they were already used. */
export const reverse = (uid, ref, by, why) => append(uid, s => { const a = s.ev[ref]; return a && a.on ? { type: 'reverse', ref, kind: a.kind, day: a.day, pts: a.pts ? -a.pts : 0, by, why } : null; });

const FROM_RECORDS = ['lesson', 'homework', 'test', 'ielts'], STEP = 20;
/** Bring the wallet in line with the school's records. Safe to run any number of times, from any number of devices.
    Adds at most STEP entries in one go; `more` says that another call is needed. */
export async function sync(uid, events, today) {
  const want = new Map(events.map(e => [e.id, e])), s = await load(uid), from = new Date(Date.parse(today) - RULES.backDays * 864e5).toISOString().slice(0, 10); let added = 0;
  for (const [ref, a] of Object.entries(s.ev)) if (a.on && FROM_RECORDS.includes(a.kind) && a.day >= from) {
    if (added >= STEP) return { added, more: true };
    const w = want.get(ref); if (!w) added += (await reverse(uid, ref, 'records', 'record withdrawn')).entry ? 1 : 0; else if (w.points !== a.asked || w.day !== a.day || (a.when && a.when !== w.at)) added += (await given(uid, w, 'records', true)).entry ? 1 : 0;
  }
  const now = await load(uid); for (const e of events) { if (now.ev[e.id] && now.ev[e.id].on) continue; if (added >= STEP) return { added, more: true }; if ((await award(uid, e, 'records')).entry) added++; }
  return { added, more: false };
}

/* holds for redemption requests (redeem.mjs) */
export const hold = (uid, r) => append(uid, s => {
  if (s.open[r.id] || s.used[r.id]) return null;
  if (s.red[r.month]) throw err('month-used', 409);
  if (s.pts < r.points) throw err('points', 409);
  return { type: 'hold', ref: r.id, pts: -r.points, held: r.points, month: r.month, by: uid };
});
export const release = (uid, id, by, why) => append(uid, s => { const h = s.open[id]; return h ? { type: 'release', ref: id, pts: h.pts, held: -h.pts, by, why } : null; });
export const spend = (uid, id, by) => append(uid, s => {
  const h = s.open[id]; if (h) return { type: 'spend', ref: id, held: -h.pts, month: h.month, by };
  if ((s.used[id] || {}).end !== 'spend') throw err('no-hold', 409); return null;
});
/** The invoice was cancelled or refunded: the points come back, once. */
export const refund = (uid, id, by, why) => append(uid, s => { const u = s.used[id]; return u && u.end === 'spend' ? { type: 'refund', ref: id, pts: u.pts, month: u.month, by, why } : null; });

/* the streak: days in a row (Kostanay time, the server's clock) with learning the server knows about. Nothing a page sends can change it. */
const learned = s => new Set(Object.values(s.ev).filter(a => a.on && a.kind !== 'streak').map(a => a.day)), back = (day, n) => new Date(Date.parse(day) - n * 864e5).toISOString().slice(0, 10);
export function streak(s, today) {
  const on = learned(s), run = d => { let n = 0; while (on.has(back(d, n))) n++; return n; };
  const last = on.has(today) ? today : back(today, 1); let best = 0; for (const d of on) if (!on.has(back(d, -1))) best = Math.max(best, run(d));
  return { days: run(last), today: on.has(today), best, week: [6, 5, 4, 3, 2, 1, 0].map(n => ({ day: back(today, n), done: on.has(back(today, n)) })) };
}

/** The first day on which this student had `n` days in a row, or ''. */
const reached = (s, n) => { const on = learned(s); return [...on].sort().find(d => { for (let i = 1; i < n; i++) if (!on.has(back(d, i))) return false; return true; }) || ''; };
/** The bonus for a number of days in a row: once per student and milestone, never again for a second streak. It is worked out from the entries, so
    nothing can ask for it, and every day in it has already passed the start date. When a day was taken back and the streak never got that long, the bonus goes back too. Safe to run any number of times. */
export async function bonuses(uid) {
  const on = await spans(scopeOf(uid)), got = [];
  for (const [n, points] of Object.entries(RULES.bonus)) {
    const ref = 'streak:' + n, r = await append(uid, s => {
      const had = s.ev[ref], day = reached(s, +n); if (had && had.on) return day ? null : { type: 'reverse', ref, kind: 'streak', day: had.day, pts: -had.pts, by: 'streak', why: 'streak corrected' };
      return day && isOn(on) ? { type: 'award', ref, kind: 'streak', day, pts: points, asked: points, turn: (had ? had.turn : 0) + 1, by: 'streak' } : null; });
    if (r.entry) got.push({ days: +n, points: r.entry.pts });
  }
  return got;
}

export async function entries(uid) { const out = []; for (let n = 1; ; n++) { const e = await get(K(uid, n)); if (!e) return out; out.push(e); } }
/** Read every entry again from number 1 and compare. Returns a list of problems: empty = the wallet is right. */
export async function audit(uid) {
  const list = await entries(uid), head = await get('h/' + uid), bad = [], s = blank(), paid = {};
  for (const e of list) {
    if (e.uid !== uid || e.seq !== s.n + 1) bad.push(`entry ${e.seq}: wrong number or owner`);
    if (e.prev !== s.hash) bad.push(`entry ${e.seq}: does not follow the one before`);
    if (e.hash !== await seal(e)) bad.push(`entry ${e.seq}: changed after it was written`);
    if (e.type === 'award') { if (paid[e.ref]) bad.push(`entry ${e.seq}: ${e.ref} paid twice`); paid[e.ref] = 1; if (e.pts < 0 || e.pts > (e.kind === 'streak' ? RULES.bonus[e.ref.slice(7)] || 0 : Math.max(...Object.values(RULES.pay)))) bad.push(`entry ${e.seq}: amount out of range`); }
    if (e.type === 'adjust' && !paid[e.ref]) bad.push(`entry ${e.seq}: changes something that is not paid`);
    if (e.type === 'reverse') paid[e.ref] = 0;
    try { fold(s, e); } catch { bad.push(`entry ${e.seq}: has nothing to act on`); }
  }
  const from = firstDay(await spans(scopeOf(uid))); if (Object.values(s.ev).some(a => !from || a.day < from)) bad.push(from ? `points for days before the start (${from})` : 'points were counted, but there is no start date');
  for (const n of Object.keys(RULES.bonus)) if ((s.ev['streak:' + n] || {}).on && !reached(s, +n)) bad.push(`the bonus for ${n} days in a row is not covered, press Repair`);
  for (const [d, v] of Object.entries(s.day)) if (v > RULES.dayMax) bad.push(`${d}: over the day limit`);
  for (const [m, v] of Object.entries(s.mon)) if (v > RULES.monthMax) bad.push(`${m}: over the month limit`);
  if (s.held !== Object.values(s.open).reduce((a, h) => a + h.pts, 0)) bad.push('points on hold do not match the open requests');
  if (s.spent !== Object.values(s.used).reduce((a, u) => a + (u.end === 'spend' ? u.pts : 0), 0)) bad.push('used points do not match the finished requests');
  if (head && head.n > s.n) bad.push('entries are missing at the end');
  else if (head && head.n === s.n && (head.pts !== s.pts || head.held !== s.held || head.hash !== s.hash)) bad.push('the saved total differs from the entries');
  return { bad, wallet: s, entries: list };
}
export const summary = s => ({ points: s.pts, onHold: s.held, used: s.spent });
export const today = () => dayOf();
