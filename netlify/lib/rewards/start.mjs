// The start date. Points are counted and coupons are possible only while the wallet is switched on. No record = off, and nothing here is on by default.
//   start/<scope>  { spans: [{ from, to }], log, rehearsal? }     from, to: server time in ms, to: null = still on
// scope: 'demo-<world>' for one test world, 'school' for everybody else. No route and no script can switch 'school' on: that is a later change
// which the director has to approve. What happened before the start, or while the wallet was off, never counts, also not later.
import { get, change, clock, dayOf, err } from './store.mjs';
const K = scope => 'start/' + scope, DAY = 864e5;
export const demoScope = w => 'demo-' + w;
export const scopeOf = uid => (/^demo-[a-z0-9]+(?=-)/.exec(uid) || ['school'])[0];
const whole = n => Number.isInteger(n) && n > 0;
/** The spans, or [] when there is no record or anything about it is odd. A rehearsal start is worth nothing outside a test world. */
export function readSpans(scope, rec) {
  const s = rec && rec.spans; if (!Array.isArray(s) || (rec.rehearsal && !scope.startsWith('demo-'))) return [];
  return s.every((x, i) => x && whole(x.from) && (x.to === null ? i === s.length - 1 : whole(x.to) && x.to >= x.from) && (!i || x.from >= s[i - 1].to)) ? s : [];
}
export const spans = async scope => readSpans(scope, await get(K(scope)));
export const isOn = (list, now = clock.now()) => list.some(x => x.from <= now && (x.to === null || now < x.to));
export const active = async scope => isOn(await spans(scope));
/** Was the wallet on when this happened? With an exact time: at that time. With only a day: during that whole day (Kostanay), so a lesson
    on the day of the start, which may have been before it, does not count. */
export function counts(list, ev) {
  const a = ev.at === undefined ? Date.parse(ev.day) - 5 * 3600e3 : Date.parse(ev.at), b = ev.at === undefined ? a + DAY : a;
  return isOn(list) && list.some(x => x.from <= a && (x.to === null || b <= x.to));
}
const boss = who => { if (!who || who.role !== 'director') throw err('role', 403); }, note = (r, who, did, from) => [...((r && r.log) || []), { at: new Date(clock.now()).toISOString(), by: who.uid, did, ...(from ? { from } : {}) }];
/** from: 'now' or later, by the server's clock. A start that has not come yet can be moved; one that has passed cannot. */
export async function setStart(scope, who, from) {
  boss(who); const now = clock.now(), asap = from === 'now'; if (asap) from = now; if (!whole(from) || from < now) throw err('start-past', 409);
  return change(K(scope), r => {
    const list = readSpans(scope, r), last = list.at(-1); if (last && last.to === null) { if (last.from === from || (asap && last.from <= now)) return undefined; if (last.from <= now) throw err('start-fixed', 409); list.pop(); }
    if (list.length && from < list.at(-1).to) throw err('start-past', 409);
    return { ...(r && r.rehearsal ? { rehearsal: true } : {}), spans: [...list, { from, to: null }], log: note(r, who, 'start', from) };
  });
}
/** Off from now on. Points that were counted stay, a corrected mark still takes points back, and open requests can still be refused or cancelled.
    It always writes, also when nothing is on: a start whose answer got lost can then not arrive afterwards. */
export const stop = (scope, who) => { boss(who); return change(K(scope), r => {
  const now = clock.now(), list = readSpans(scope, r), last = list.at(-1); const open = last && last.to === null;
  return { ...r, spans: !open ? list : last.from > now ? list.slice(0, -1) : [...list.slice(0, -1), { ...last, to: now }], log: note(r, who, 'stop') }; }); };
/** A test world can pretend that it started long ago, because its made-up lessons lie in the past. Only in a test world, only once, only before any other start. */
export const rehearse = (scope, who, days = 400) => { boss(who); if (!scope.startsWith('demo-')) throw err('rehearsal', 403);
  return change(K(scope), r => { if (readSpans(scope, r).length) { if (r.rehearsal) return undefined; throw err('start-fixed', 409); } return { rehearsal: true, spans: [{ from: Math.floor(clock.now() - days * DAY), to: null }], log: note(r, who, 'rehearsal') }; }); };
export const firstDay = list => list.length ? dayOf(list[0].from) : '';
