/* A pretend server that runs inside the app. It exists so the challenge screens, the safety tools and account deletion can be tried with
   invented people and no network. It follows the rules the real one must follow: the server, not the phone, decides who may invite whom,
   what counts as an answer, the positions and the result. No storage, page or network code, so it runs in Node tests too. */
import { BANK } from './questions.js';

export const PEOPLE = [   // all invented
  { id: 'demo-maya', name: 'Maya', skill: .82, pace: 4200 }, { id: 'demo-leo', name: 'Leo', skill: .7, pace: 3600 },
  { id: 'demo-aisha', name: 'Aisha', skill: .9, pace: 5200 }, { id: 'demo-noah', name: 'Noah', skill: .6, pace: 4600, busy: true },
  { id: 'demo-sofia', name: 'Sofia', skill: .75, pace: 4800 } ];
export const REASONS = ['rude', 'cheating', 'too-many-invites', 'uncomfortable', 'other'];
export const PHRASES = ['good-game', 'well-played', 'good-luck'];
export const LIMITS = { inviteMs: 2 * 60e3, perWindow: 5, windowMs: 10 * 60e3, steps: 8, matchMs: 120e3, minAnswerMs: 250, coinsPerDay: 30 };

const err = code => Object.assign(new Error(code), { code });

export function createDemoServer({ now = Date.now, random = Math.random, saved = null } = {}) {
  const fresh = () => ({ me: null, blocked: [], muted: [], reports: [], wins: {}, coins: 0, coinDay: '', coinToday: 0, sent: [] });
  let D = Object.assign(fresh(), saved || {}), invites = {}, matches = {};
  const id = p => p + '-' + Array.from({ length: 12 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(random() * 31)]).join('');
  const need = () => { if (!D.me) throw err('sign-in'); }, person = x => { const p = PEOPLE.find(q => q.id === x); if (!p) throw err('unknown-person'); return p; };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const viewInvite = v => ({ id: v.id, dir: v.dir, who: { id: v.who, name: person(v.who).name }, level: v.level, status: statusOf(v), left: Math.max(0, v.until - now()), match: v.match || null });
  function statusOf(v) {
    if (v.status === 'open' && now() >= v.until) v.status = 'expired';
    if (v.status === 'open' && v.dir === 'out' && now() >= v.answerAt) { if (person(v.who).busy) v.status = 'declined'; else { v.status = 'accepted'; v.match = newMatch(v.who, v.level); } }
    return v.status;
  }
  function newMatch(who, level) {
    const p = person(who), m = { id: id('m'), who, level, start: now() + 3000, qs: shuffle(BANK[level]).slice(0, LIMITS.steps).map(([t, ...o]) => { const s = shuffle([0, 1, 2]); return { t, o: s.map(i => o[i]), right: s.indexOf(0) }; }), i: 0, me: { pos: 0, end: 0 }, last: 0, them: [], end: 0 };
    let t = 0; for (let i = 0; i < LIMITS.steps; i++) { t += p.pace * (.75 + random() * .5); m.them.push({ t, ok: random() < p.skill }); }
    matches[m.id] = m; return m.id;
  }
  function settle(m) {
    const t = now() - m.start, them = m.them.filter(s => s.t <= t), pos = them.filter(s => s.ok).length, done = them.length === LIMITS.steps;
    if (!m.me.end && t >= LIMITS.matchMs) m.me.end = LIMITS.matchMs;
    if (!m.end && m.me.end && done) {
      m.end = now(); const T = m.them[LIMITS.steps - 1].t; m.result = m.me.pos !== pos ? (m.me.pos > pos ? 'win' : 'lose') : m.me.end < T ? 'win' : m.me.end > T ? 'lose' : 'draw';
      const day = new Date(now()).toISOString().slice(0, 10); if (D.coinDay !== day) { D.coinDay = day; D.coinToday = 0; }
      m.coins = Math.min(m.result === 'win' ? 5 : 3, LIMITS.coinsPerDay - D.coinToday); D.coins += m.coins; D.coinToday += m.coins; if (m.result === 'win') D.wins.me = (D.wins.me || 0) + 1; else if (m.result === 'lose') D.wins[m.who] = (D.wins[m.who] || 0) + 1;
    }
    return { pos, done };
  }
  const base = { 'demo-maya': 6, 'demo-leo': 4, 'demo-aisha': 7, 'demo-noah': 2, 'demo-sofia': 3 };
  return {
    dump: () => JSON.parse(JSON.stringify(D)),
    signIn() { D.me = { id: 'demo-you', name: 'You' }; if (!Object.values(invites).some(v => v.dir === 'in')) this.incoming('demo-maya', 'B1'); return D.me; },
    signOut() { D.me = null; }, me: () => D.me && { ...D.me, coins: D.coins },
    incoming(who, level = 'B1') { if (D.blocked.includes(who)) return null; const v = { id: id('i'), dir: 'in', who, level, status: 'open', until: now() + LIMITS.inviteMs }; invites[v.id] = v; return viewInvite(v); },
    classmates() { need(); return PEOPLE.map(p => ({ id: p.id, name: p.name, blocked: D.blocked.includes(p.id), muted: D.muted.includes(p.id) })); },
    inbox() { need(); return Object.values(invites).map(viewInvite).filter(v => !D.blocked.includes(v.who.id) && !(v.dir === 'in' && D.muted.includes(v.who.id)) && (v.status === 'open' || v.status === 'accepted')); },
    invitation(x) { need(); const v = invites[x]; if (!v || D.blocked.includes(v.who)) throw err('not-found'); return viewInvite(v); },
    invite(who, level) {
      need(); person(who); if (!BANK[level]) throw err('bad-level'); if (D.blocked.includes(who)) throw err('blocked');
      D.sent = D.sent.filter(t => now() - t < LIMITS.windowMs); if (D.sent.length >= LIMITS.perWindow) throw err('too-many');
      if (Object.values(invites).some(v => v.dir === 'out' && v.who === who && statusOf(v) === 'open')) throw err('already-sent');
      D.sent.push(now()); const v = { id: id('i'), dir: 'out', who, level, status: 'open', until: now() + LIMITS.inviteMs, answerAt: now() + 2200 }; invites[v.id] = v; return viewInvite(v);
    },
    respond(x, yes) { need(); const v = invites[x]; if (!v || v.dir !== 'in' || D.blocked.includes(v.who)) throw err('not-found'); if (statusOf(v) !== 'open') throw err(v.status === 'expired' ? 'expired' : 'answered'); v.status = yes ? 'accepted' : 'declined'; if (yes) v.match = newMatch(v.who, v.level); return viewInvite(v); },
    cancel(x) { need(); const v = invites[x]; if (v && v.dir === 'out' && statusOf(v) === 'open') v.status = 'cancelled'; },
    match(x) {   // what one player may see: never the right answers, only the question in front of them
      need(); const m = matches[x]; if (!m) throw err('not-found'); const s = settle(m), q = m.qs[m.i], t = now() - m.start;
      return { id: m.id, who: { id: m.who, name: person(m.who).name }, level: m.level, startsIn: Math.max(0, -t), left: Math.max(0, LIMITS.matchMs - Math.max(0, t)), steps: LIMITS.steps, n: m.i, me: m.me.pos, them: s.pos, themDone: s.done, meDone: !!m.me.end, q: t >= 0 && !m.me.end && q ? { n: m.i, text: q.t, options: q.o } : null, over: !!m.end, result: m.result || null, coins: m.coins || 0 };
    },
    answer(x, n, choice) {
      need(); const m = matches[x]; if (!m) throw err('not-found'); settle(m); const t = now() - m.start;
      if (t < 0) throw err('not-started'); if (n < m.i) return { dup: true }; if (m.me.end) throw err('finished'); if (n !== m.i) throw err('bad-question'); if (t - m.last < LIMITS.minAnswerMs) throw err('too-fast');
      const q = m.qs[m.i], ok = choice === q.right; m.last = t; m.i++; if (ok) m.me.pos++; if (m.i === LIMITS.steps) m.me.end = t; settle(m); return { ok, right: q.right };
    },
    phrase(x, p) { need(); if (!matches[x]) throw err('not-found'); if (!PHRASES.includes(p)) throw err('not-allowed'); return { ok: true }; },
    report(who, reason, where = '') { need(); person(who); if (!REASONS.includes(reason)) throw err('bad-reason'); const r = { id: id('r'), who, reason, where, at: now() }; D.reports.push(r); return { id: r.id }; },
    block(who) { need(); person(who); if (!D.blocked.includes(who)) D.blocked.push(who); for (const v of Object.values(invites)) if (v.who === who && v.status === 'open') v.status = 'cancelled'; },
    unblock(who) { need(); D.blocked = D.blocked.filter(x => x !== who); },
    mute(who, on) { need(); person(who); D.muted = D.muted.filter(x => x !== who); if (on) D.muted.push(who); },
    board() { need(); return [...PEOPLE.filter(p => !D.blocked.includes(p.id)).map(p => ({ name: p.name, wins: base[p.id] + (D.wins[p.id] || 0) })), { name: D.me.name, me: true, wins: D.wins.me || 0 }].sort((a, b) => b.wins - a.wins); },
    deleteAccount() { need(); D = fresh(); invites = {}; matches = {}; return { deleted: true }; }
  };
}
