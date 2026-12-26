// Invitations and matches, the same for every mode. Kept as:
//   m/<id>          the match: who was invited, who is ready, when it starts, the result
//   m/<id>/<p>      one player's own state (each phone writes only its own, so players never wait for each other)
//   u/<uid>         a student's choices (do not disturb, bot messages, blocked, muted) and the counts for the limits
//   in/<uid>        the matches this student belongs to
//   t/<hash>        a bot link: only its hash is kept
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { get, putNew, change, clock } from './store.mjs';
import { mayMeet, showName, refOf, prefsOf, isYoung } from './people.mjs';
import { MODES } from './modes.mjs';
import { LEVELS, levelFor } from './questions.mjs';
import { silent, message, mockSend } from './notify.mjs';

export const INVITE_MS = 10 * 60e3, COUNT_MS = 5000, LOBBY_MS = 20 * 60e3, REMATCH_MS = 3 * 60e3, GONE_MS = 5000;
export const LIMITS = { hour: 10, day: 20, pairDay: 5, inbox: 5, cool: 10 * 60e3, open: 3 };
const no = (code, status = 400) => Object.assign(new Error(code), { code, status });
const hash = s => createHash('sha256').update(s).digest('hex');
const seat = (m, uid) => m && m.party.find(x => x.uid === uid);
const live = x => x.st === 'accepted', mid = id => /^[a-f0-9]{24}$/.test(id || '') ? id : null;
const blocked = (a, b, pa, pb) => (pa.block || []).includes(b.uid) || (pb.block || []).includes(a.uid);

/** Invitations run out by the clock; nothing has to be deleted for that. */
function settle(m, now) {
  if (!m.start && !m.off) {
    for (const x of m.party) if (x.st === 'invited' && now > m.exp) x.st = 'expired';
    if (now > m.at + LOBBY_MS || !m.party.some(x => x.st === 'invited') && m.party.filter(live).length < 2) m.off = true;
  }
  return m;
}
export const phase = (m, now) => m.result ? 'done' : m.off ? 'off' : !m.start ? 'lobby' : now < m.start ? 'count' : 'play';
const begin = (m, now) => { m.party.forEach(x => { if (x.st === 'invited') x.st = 'missed'; }); m.start = now + COUNT_MS; };
const maybe = (m, now) => { const L = m.party.filter(live); if (!m.start && !m.off && L.length >= 2 && L.every(x => x.ready) && !m.party.some(x => x.st === 'invited')) begin(m, now); return m; };
const edit = (id, now, fn) => change('m/' + id, m => { if (!m) throw no('missing', 404); settle(m, now); const r = fn(m); return r === undefined ? m : r; });
const toInbox = (uid, m) => change('in/' + uid, L => [...(L || []).filter(x => x.m !== m.id && clock.now() - x.at < 864e5).slice(-20), { m: m.id, at: m.at }]);

/** The classmates this student may see and challenge. Someone who has blocked, or is blocked by, the student is simply not there. */
export async function mates(me, people) {
  const all = people.filter(p => mayMeet(me, p)), mine = await prefsOf(me.uid), out = [], off = [];
  await Promise.all(all.map(async p => {
    const pr = await prefsOf(p.uid), row = { ref: await refOf(me.uid, p.uid), name: showName(p, [me, ...all]) };
    if ((mine.block || []).includes(p.uid)) off.push(row); else if (!blocked(me, p, mine, pr)) out.push({ ...row, uid: p.uid, person: p, prefs: pr, muted: (mine.mute || []).includes(p.uid), rest: !!pr.dnd });
  }));
  const az = (a, b) => a.name.localeCompare(b.name); return { list: out.sort(az), blocked: off.sort(az), prefs: mine };
}
async function byRef(me, people, ref) { for (const p of people) if (mayMeet(me, p) && await refOf(me.uid, p.uid) === ref) return p; return null; }

async function make(me, { id, mode, level, guests, names, from = null }, now) {
  const all = [me, ...guests], m = { id, mode, level, seed: randomInt(1, 2 ** 31), at: now, exp: now + (from ? REMATCH_MS : INVITE_MS), start: 0, prev: from, party: all.map((p, i) => ({ p: 'p' + (i + 1), uid: p.uid, n: names(p, all), st: i ? 'invited' : 'accepted', ready: false, car: i })) };
  m.g = MODES[mode].create(m); if (!await putNew('m/' + id, m)) return get('m/' + id);
  await Promise.all(all.map(p => toInbox(p.uid, m))); return m;
}
/** A new challenge to 1–3 classmates. key comes from the page, so that pressing twice makes one challenge. */
export async function create(me, people, b, send) {
  const now = clock.now(), M = MODES[b.mode], refs = [...new Set(Array.isArray(b.to) ? b.to : [])];
  if (!M || !LEVELS.includes(b.level) || !/^[\w-]{8,40}$/.test(b.key || '')) throw no('bad'); if (!refs.length || refs.length > M.max - 1) throw no('party');
  const id = hash(me.uid + '|' + b.key).slice(0, 24), had = await get('m/' + id); if (had) return { id };
  if (isYoung(me) && !['Starters', 'Movers', 'Flyers', 'A1', 'A2'].includes(b.level)) throw no('level');
  const M8 = await mates(me, people), to = refs.map(r => M8.list.find(x => x.ref === r)); if (to.some(x => !x)) throw no('not-allowed', 403);
  for (const x of to) {
    if (x.prefs.dnd) throw no('resting', 409); if (((x.prefs.cool || {})[me.uid] || 0) > now) throw no('later', 429);
    const box = await inbox(x.person, now); if (box.filter(i => i.phase === 'lobby' && i.mine === 'invited').length >= LIMITS.inbox) throw no('later', 429);
  }
  if ((await inbox(me, now)).filter(i => i.phase === 'lobby' && i.host).length >= LIMITS.open) throw no('open', 429);
  await change('u/' + me.uid, u => {                                                  // counted before sending, in one step: two quick requests cannot both slip under the limit
    u = u || {}; const L = (u.sent || []).filter(s => now - s[1] < 864e5), hour = L.filter(s => now - s[1] < 3600e3).length;
    if (hour + to.length > LIMITS.hour || L.length + to.length > LIMITS.day) throw no('limit', 429);
    for (const x of to) if (L.filter(s => s[0] === x.uid).length >= LIMITS.pairDay) throw no('limit-pair', 429);
    return { ...u, sent: [...L, ...to.map(x => [x.uid, now])] };
  });
  const m = await make(me, { id, mode: b.mode, level: b.level, guests: to.map(x => x.person), names: showName }, now);
  await Promise.all(to.map(x => tell(m, me, x, send, now).catch(e => console.error('notice', e.message))));
  return { id };
}
/** The bot message for one invited student: only if that student asked for such messages, and with a link only that student can use. */
async function tell(m, me, x, send, now) {
  const why = silent({ to: x.person, prefs: x.prefs, from: me, now, night: send.night !== false }); if (why) return why;
  const token = randomBytes(24).toString('base64url'); await putNew('t/' + hash(token), { m: m.id, uid: x.uid, exp: m.exp });
  await change('u/' + x.uid, u => ({ ...(u || {}), told: [...((u || {}).told || []).filter(t => now - t < 864e5), now] }));
  await mockSend(x.uid, message({ lang: x.person.lang, name: m.party[0].n, game: MODES[m.mode].title, minutes: INVITE_MS / 60e3, url: send.origin + '/live/challenge/?' + 'i=' + token }), now); return '';
}
/** Opens a bot link. The link does not sign anybody in: it only works for the student it was made for, signed in as usual. */
export async function openLink(me, token) {
  const t = /^[\w-]{32}$/.test(token || '') && await get('t/' + hash(token)); if (!t) throw no('link', 404); if (t.uid !== me.uid) throw no('other', 403);
  const m = await get('m/' + t.m); if (clock.now() > t.exp && !(seat(m, me.uid) && live(seat(m, me.uid)))) throw no('expired', 410); return { id: t.m };
}

/** Every match of the last day this student belongs to, newest first. */
export async function inbox(me, now = clock.now()) {
  const L = (await get('in/' + me.uid)) || [], pr = await prefsOf(me.uid), out = await Promise.all(L.slice(-12).reverse().map(async x => {
    const m = await get('m/' + x.m), s = seat(m, me.uid); if (!s) return null; settle(m, now); const ph = phase(m, now), h = m.party[0];
    return { id: m.id, mode: m.mode, level: m.level, phase: ph === 'play' && now > m.start + MODES[m.mode].limit + 10e3 ? 'done' : ph, mine: s.st, host: h.uid === me.uid, from: h.n, with: m.party.filter(y => y.uid !== me.uid).map(y => y.n), left: Math.max(0, m.exp - now), again: !!m.prev, quiet: (pr.mute || []).includes(h.uid) || !!pr.dnd, block: (pr.block || []).includes(h.uid) };
  }));
  return out.filter(x => x && !(x.block && x.mine === 'invited'));
}
export async function act(me, people, id, b) {
  if (!mid(id)) throw no('missing', 404); const now = clock.now(), can = m => { const s = seat(m, me.uid); if (!s) throw no('missing', 404); return s; };
  if (b.act === 'rematch') return rematch(me, people, id, now);
  const m = await edit(id, now, m => {
    const s = can(m), host = m.party[0].uid === me.uid;
    if (b.act === 'accept') { if (s.st === 'accepted') return; if (s.st !== 'invited' || m.off) throw no(m.off || s.st === 'expired' ? 'expired' : 'late', 410); s.st = 'accepted'; }
    else if (b.act === 'decline') { if (s.st === 'declined') return; if (s.st !== 'invited') throw no('late', 410); s.st = 'declined'; settle(m, now); }
    else if (b.act === 'ready') { if (m.start) return; if (!live(s) || m.off) throw no('late', 410); s.ready = b.on !== false; if (Number.isInteger(b.car) && b.car >= 0 && b.car < 8) s.car = b.car; }
    else if (b.act === 'go') { if (m.start) return; if (!host) throw no('host', 403); const L = m.party.filter(live); if (m.off || L.length < 2 || !L.every(x => x.ready)) throw no('not-ready', 409); begin(m, now); }
    else if (b.act === 'leave') { if (m.result || s.st === 'left') return; if (host && !m.start) { m.off = true; s.st = 'left'; return; } if (live(s)) s.st = 'left'; else if (s.st === 'invited') s.st = 'declined'; settle(m, now); }
    else throw no('bad');
    maybe(m, now);
  });
  if (b.act === 'decline' && !m.prev) await change('u/' + me.uid, u => ({ ...(u || {}), cool: { ...((u || {}).cool || {}), [m.party[0].uid]: now + LIMITS.cool } }));
  return view(me, m, now);
}
/** Again with the same friends: the first to press opens a new lobby, the others are asked on the result screen. Nobody is put into a match without pressing. */
async function rematch(me, people, id, now) {
  const old = await get('m/' + id), s = seat(old, me.uid); if (!s) throw no('missing', 404); if (!old.result) throw no('not-over', 409); if (now - old.result.at > 15 * 60e3) throw no('expired', 410);
  const next = hash(id + '|again').slice(0, 24); let m = await get('m/' + next);
  if (!m) {
    const mine = await prefsOf(me.uid), others = []; for (const x of old.party) { if (x.uid === me.uid || !old.result.rows.some(r => r.p === x.p)) continue; const p = people.find(q => q.uid === x.uid), pr = p && await prefsOf(p.uid); if (p && mayMeet(me, p) && !blocked(me, p, mine, pr) && !pr.dnd) others.push(p); }
    if (!others.length) throw no('nobody', 409); const n = Object.fromEntries(old.party.map(x => [x.uid, x.n]));
    m = await make(me, { id: next, mode: old.mode, level: old.level, guests: others, names: p => n[p.uid], from: id }, now); await edit(id, now, o => { o.next = next; });
  }
  if (!seat(m, me.uid)) throw no('nobody', 409);
  if (seat(m, me.uid).st === 'invited') { m = await edit(next, now, x => { const y = seat(x, me.uid); if (x.off || y.st === 'expired') throw no('expired', 410); if (y.st === 'invited') y.st = 'accepted'; }); }
  return view(me, m, now);
}

/** What a phone gets to know about a match: names and seats, never account numbers, questions to come or right answers. */
export function view(me, m, now = clock.now()) {
  settle(m, now); const s = seat(m, me.uid); if (!s) throw no('missing', 404); const again = !!m.next;
  return { id: m.id, mode: m.mode, level: m.level, seed: m.seed, phase: phase(m, now), now, start: m.start, left: Math.max(0, m.exp - now), you: s.p, mine: s.st, host: m.party[0].p, again: !!m.prev, next: again ? m.next : null, party: m.party.map(x => ({ p: x.p, n: x.n, st: x.st, ready: !!x.ready, car: x.car })), result: m.result ? { rows: m.result.rows } : null };
}
export async function look(me, id) { const m = mid(id) && await get('m/' + id); if (!seat(m, me.uid)) throw no('missing', 404); return view(me, m); }

/** The heartbeat of a running match, about twice a second from each phone: takes this phone's inputs, returns the truth. */
export async function sync(me, b) {
  if (!mid(b.id)) throw no('missing', 404); const m = await get('m/' + b.id), s = seat(m, me.uid), now = clock.now(); if (!s) throw no('missing', 404); if (!m.start || !live(s)) return view(me, m, now);
  const M = MODES[m.mode], ms = now - m.start, key = p => `m/${m.id}/${p}`, players = m.party.filter(x => live(x) || x.st === 'left' && x.p !== s.p);
  if (m.result) { const st = (await get(key(s.p)) || {}).st; return { ...view(me, m, now), own: st ? M.own(m, st) : null }; }
  let mine = null;
  const seatNo = x => m.party.indexOf(x), first = x => ({ st: M.join(m, seatNo(x)), at: 0, sid: '' });
  const [rows] = await Promise.all([Promise.all(players.filter(x => x.p !== s.p).map(async x => [x, await get(key(x.p))])), change(key(s.p), old => {
    const r = old || first(s); if (b.hello) r.sid = String(b.sid || '').slice(0, 24);
    else if (r.sid && r.sid !== b.sid) { mine = { ...r, other: true }; return undefined; }                       // the same account opened the match on another phone: that one drives now
    if (ms >= 0) M.sync(m, r.st, b, ms); r.at = now; mine = r; return r;
  })]);
  if (mine.other) throw no('other-device', 409);
  const list = [{ x: s, r: mine }, ...rows.map(([x, r]) => ({ x, r: r || first(x) }))], L = list.map(q => ({ p: q.x.p, st: q.r.st, gone: q.x.st === 'left' }));
  let out = m;
  if (ms > 0 && (L.every(q => q.gone || M.done(q.st)) || M.over(m, L, ms) || ms > M.limit + 3500)) out = await finish(m.id, now);
  return { ...view(me, out, now), own: M.own(m, mine.st), others: list.slice(1).map(q => ({ p: q.x.p, ...M.pub(m, q.r.st, Math.max(0, ms)), state: q.x.st === 'left' ? 'left' : ms > GONE_MS && now - q.r.at > GONE_MS ? 'away' : 'on' })) };
}
/** Closes the match once, from the stored states, whoever asks first. */
async function finish(id, now) {
  const m = await get('m/' + id); if (m.result) return m; const M = MODES[m.mode], ms = now - m.start;
  const L = await Promise.all(m.party.map(async (x, i) => live(x) || x.st === 'left' ? { p: x.p, gone: x.st === 'left', st: ((await get(`m/${id}/${x.p}`)) || { st: M.join(m, i) }).st } : null)), rows = M.rank(m, L.filter(Boolean), ms).map(r => ({ ...r, gone: L.find(x => x && x.p === r.p).gone || undefined }));
  return change('m/' + id, x => x.result ? undefined : { ...x, result: { at: now, rows } });
}

/* ---------- a student's own choices ---------- */
export async function setPrefs(me, b) {
  if (b.bot && isYoung(me)) throw no('young', 403); if (b.bot && !me.bot) throw no('not-connected', 409);
  return change('u/' + me.uid, u => ({ ...(u || {}), ...('dnd' in b ? { dnd: !!b.dnd } : {}), ...('bot' in b ? { bot: !!b.bot } : {}) }));
}
export async function setMate(me, people, b) {
  const p = await byRef(me, people, b.ref), k = { block: 'block', unblock: 'block', mute: 'mute', unmute: 'mute' }[b.act]; if (!p || !k) throw no('bad');
  const open = b.act === 'block' ? await inbox(me) : [];
  await change('u/' + me.uid, u => { u = u || {}; const L = (u[k] || []).filter(x => x !== p.uid); if (!b.act.startsWith('un')) L.push(p.uid); return { ...u, [k]: L }; });
  for (const i of open) if (i.phase === 'lobby') { const m = await get('m/' + i.id); if (seat(m, p.uid) && (m.party[0].uid === p.uid || m.party[0].uid === me.uid)) await edit(i.id, clock.now(), x => { const s = seat(x, m.party[0].uid === me.uid ? p.uid : me.uid); if (s && ['invited', 'accepted'].includes(s.st)) s.st = 'expired'; settle(x, clock.now()); }); }
}
export const REASONS = ['name', 'unkind', 'too-many', 'cheating', 'other'];
/** A report about someone in a match (there is no chat, so the reasons are a fixed list). Kept for the school to look at; the other student is not told. */
export async function report(me, b) {
  const m = mid(b.id) && await get('m/' + b.id), s = seat(m, me.uid), x = m && m.party.find(y => y.p === b.who); if (!s || !x || x === s || !REASONS.includes(b.why)) throw no('bad');
  await putNew(`rep/${m.id}/${s.p}-${x.p}`, { at: clock.now(), by: me.uid, about: x.uid, match: m.id, mode: m.mode, why: b.why });
}
/** Takes a person out of everything kept here (for account deletion): their choices, messages and matches; old tables keep "Player". */
export async function forgetPerson(uid) {
  for (const i of (await get('in/' + uid)) || []) await change('m/' + i.m, m => { if (!m) return undefined; for (const x of m.party) if (x.uid === uid) { x.uid = 'gone'; x.n = 'Player'; if (!m.start) x.st = 'left'; } return m; });
  await change('u/' + uid, v => v ? {} : undefined); for (const k of ['in/', 'out/']) await change(k + uid, v => v ? [] : undefined);
}
export const seen = (uid, now, old) => now - (old || 0) < 20e3 ? null : change('u/' + uid, u => ({ ...(u || {}), seen: now }));
export { levelFor };
