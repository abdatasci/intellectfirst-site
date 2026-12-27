// The reward wallet, TEST VERSION. Answers only on test versions (Deploy Previews), with made-up people and a store of its own.
// On the live site every request gets 404 "off", whatever it asks. No real student, payment, receipt or message is reached from here.
// Contract for the apps: netlify/lib/rewards/CONTRACT.md. Parts: ../lib/rewards/ (see tests/qa/rewards/README.md).
import * as D from '../lib/rewards/demo.mjs';
import * as L from '../lib/rewards/ledger.mjs';
import * as R from '../lib/rewards/redeem.mjs';
import * as P from '../lib/rewards/practice.mjs';
import * as I from '../lib/rewards/invoices.mjs';
import * as K from '../lib/rewards/tasks.mjs';
import * as G from '../lib/rewards/pilot.mjs';
import { RULES, schoolEvents, offers } from '../lib/rewards/rules.mjs';
import { SOURCES, publicSources } from '../lib/rewards/sources.mjs';
import { namesSomebody } from '../lib/rewards/identity.mjs';
import { dayOf, err } from '../lib/rewards/store.mjs';

export const CONTRACT = 1;   // netlify/lib/rewards/CONTRACT.md
const json = (d, s = 200) => Response.json(d, { status: s, headers: { 'Cache-Control': 'no-store', 'X-IF-Contract': String(CONTRACT) } });
const TEST = ['deploy-preview', 'branch-deploy', 'dev'];
const mine = r => ({ id: r.id, points: r.points, percent: r.basisPoints ? r.basisPoints / 100 : undefined, tenge: r.result ? r.result.amount : r.amount, month: r.month, invoice: r.usedOn || r.invoice, state: r.state, coupon: ['approved', 'applying', 'applied'].includes(r.state) ? { code: r.coupon.code, until: new Date(r.coupon.exp).toISOString() } : null });
const bill = i => ({ id: i.id, sid: i.sid, month: i.month, kind: i.kind, fee: i.fee, otherDiscount: i.disc, reward: i.reward && !i.reward.void ? i.reward.amount : 0, toPay: I.toPay(i), status: i.status });
/** Who may call what. A path that is not in this list does not exist. */
const ALLOW = { me: ['student'], history: ['student'], sync: ['student'], 'practice/start': ['student'], 'practice/finish': ['student'], 'task/start': ['student'], 'task/finish': ['student'], 'pilot/join': ['student'], 'pilot/leave': ['student'], tests: ['student'], 'test/open': ['student'], 'test/send': ['student'], request: ['student'], cancel: ['student'], 'coupon/use': ['student'],
  marks: ['teacher'], mark: ['teacher'], withdraw: ['teacher'], queue: ['manager', 'director'], wallet: ['manager', 'director'], check: ['manager'], 'invoice/status': ['manager'], 'invoice/discount': ['manager'],
  decide: ['director'], reconcile: ['director'], repair: ['director'], 'demo/terms': ['director'], 'demo/start': ['director'], budget: ['director'], sources: ['student', 'teacher', 'manager', 'director'] };
const READ = ['me', 'tests', 'history', 'marks', 'queue', 'wallet', 'reconcile', 'sources'];
/** The one place that says who is asking. Test versions: a signed made-up person. For real accounts see principal() in identity.mjs: not connected. */
const who = req => D.user(req.headers.get('x-if-demo'));

/** What every app shows about the signed-in student: the same answer for IF English, Kids, IELTS and Games. Takes nothing from the request. */
async function me(p, T) {
  const today = dayOf(), s = await L.load(p.uid), w = p.world;
  const out = { contract: CONTRACT, test: true, active: await D.started(w), learner: { name: p.name }, today, points: { balance: s.pts, today: s.day[today] || 0, dayMax: RULES.dayMax, meaning: 'practice' }, streak: L.streak(s, today), practice: RULES.pay.practice ? P.SET_IDS : [], tasks: K.list(s, today), bonus: Object.entries(RULES.bonus).map(([days, points]) => ({ days: +days, points, got: !!(s.ev['streak:' + days] || {}).on })), money: T.enabled && !p.paused };
  if (!out.money) return out;   // until launch: points and streak only. No value, limit, coupon or invoice is even mentioned
  const bills = (await I.all(w)).filter(i => i.sid === p.sid), now = today.slice(0, 7);
  return { ...out, points: { ...out.points, onHold: s.held, used: s.spent }, tiers: T.tiers.map(t => ({ points: t.points, percent: t.basisPoints / 100, maxTenge: T.maxTenge })), ...(T.mode === 'coins' ? { pilot: { ...await G.place(T, w, p.sid), perCoin: T.perCoin, minPoints: T.minPoints, maxTenge: T.maxTenge } } : {}), couponDays: T.couponDays,
    invoices: bills.filter(i => i.month >= now).map(i => ({ ...bill(i), sid: undefined, canUse: i.status === 'draft' && i.kind === 'renewal' && !i.disc && !i.reward && !s.red[i.month], offers: offers(T, i.fee, s.pts) })), requests: (await R.requests(w)).filter(r => r.uid === p.uid).map(mine) };
}

export default async (req, context) => {
  if (!TEST.includes(context?.deploy?.context) || context.deploy.published) return json({ error: 'off' }, 404);   // unknown counts as live
  const url = new URL(req.url), path = url.pathname.replace(/^\/api\/rewards\/?/, ''), post = req.method === 'POST';
  if (post && !/^application\/json/.test(req.headers.get('content-type') || '')) return json({ error: 'type' }, 415);
  const text = post ? await req.text() : ''; if (text.length > 4000) return json({ error: 'long' }, 413);
  let b; try { b = JSON.parse(text || '{}'); } catch { return json({ error: 'json' }, 400); } if (!b || typeof b !== 'object' || Array.isArray(b)) return json({ error: 'json' }, 400);
  try {
    if (namesSomebody(url, path === 'wallet' ? ['who'] : [])) return json({ error: 'identity' }, 400);   // a person is never chosen by the address
    if (path === 'demo/enter' && post) return json({ token: await D.token(b.world, b.who), who: D.WHO_IDS });
    const p = await who(req); if (!p) return json({ error: 'sign-in' }, 401);
    if (!Object.hasOwn(ALLOW, path)) return json({ error: 'unknown' }, 404);
    if (!ALLOW[path].includes(p.role)) return json({ error: 'role' }, 403);
    if (READ.includes(path) === post) return json({ error: 'method' }, 405);
    const w = p.world, rec = await D.records(w), T = await D.terms(w), today = dayOf(), people = D.students(w);
    if (path === 'sources') return json(p.role === 'student' ? { sources: publicSources() } : { sources: SOURCES });

    // the student: everything is about the signed-in account; an id, amount or balance in the request is never used
    if (path === 'me') return json(await me(p, T));
    if (path === 'history') return json({ entries: (await L.entries(p.uid)).reverse().slice(0, 50).filter(e => T.enabled || ['award', 'reverse', 'adjust'].includes(e.type)).map(e => ({ at: e.at, type: e.type, kind: e.kind, day: e.day, points: e.pts })) });
    const recount = async (s, tidy = true) => { const r = await L.sync(s.uid, schoolEvents(s.sid, rec, today, await D.testEvents(w, s)), today); if (!r.more) await L.bonuses(s.uid); if (!r.more && tidy) await R.tidy(w, s.uid, true).catch(e => console.error('rewards tidy', e.code || e.message)); return r; };
    if (path === 'task/start') return json(await K.start(p.uid, b.task));
    if (path === 'task/finish') return json(await K.finish(p.uid, b.ticket, b.answers));
    if (path === 'pilot/join') return json(await G.join(T, w, p));
    if (path === 'pilot/leave') return json(await G.leave(w, p));
    if (path === 'sync') return json(await recount(p));
    if (path === 'practice/start') return json(await P.start(p.uid, b.set));
    if (path === 'practice/finish') return json(await P.finish(p.uid, b.ticket, b.answers));
    if (path === 'tests') return json({ tests: await D.tests(w) });
    if (path === 'test/open') return json(await D.openTest(w, b.code));
    if (path === 'test/send') return json(await D.sendTest(w, p, b.code, b.answers));
    if (path === 'request') return json(mine(await R.request(T, w, p, b)));
    if (path === 'cancel') return json(mine(await R.cancel(w, p, b.id)));
    if (path === 'coupon/use') return json(mine(await R.use(T, w, p, b)));

    // staff
    if (path === 'marks') return json({ students: people.map(s => ({ sid: s.sid, name: s.name })), attendance: rec.attendance, homework: rec.homework, ielts: rec.ielts, checks: await Promise.all(people.map(async s => ({ sid: s.sid, done: K.list(await L.load(s.uid), today).filter(t => t.done) }))) });
    if (path === 'mark' && b.what === 'history' && !RULES.pay.lesson) { const s = people.find(x => x.sid === b.sid); if (!s) throw err('student'); return json({ ok: true, more: await K.past(s.uid) }); }
    if (path === 'withdraw') { const s = people.find(x => x.sid === b.sid); if (!s) throw err('student'); const r = await K.withdraw(s.uid, b.task, p.uid); while ((await recount(s)).more); return json(r); }
    if (path === 'mark') { await D.mark(w, b); return json({ ok: true }); }
    if (path === 'queue') return json({ active: await D.started(w), redemption: T.enabled, terms: T, rules: RULES, students: await Promise.all(people.map(async s => { const x = await L.load(s.uid); return { who: s.uid.split('-').pop(), sid: s.sid, name: s.name, ...L.summary(x), streak: L.streak(x, today).days }; })), ...(T.mode === 'coins' ? { budgets: await G.budgets(w) } : {}), requests: (await R.requests(w)).map(({ coupon: c, ...r }) => ({ ...r, coupon: c ? { code: c.code, exp: c.exp } : null })), invoices: (await I.all(w)).map(bill) });
    if (path === 'wallet') { const s = people.find(x => x.uid.split('-').pop() === url.searchParams.get('who')); if (!s) throw err('student', 404); return json({ name: s.name, entries: (await L.entries(s.uid)).reverse().slice(0, 200) }); }
    if (path === 'check') return json(await R.check(T, w, p, b.id));
    if (path === 'decide') { if (typeof b.approve !== 'boolean') throw err('approve'); return json(await R.decide(T, w, p, b.id, b.approve, b.why)); }
    if (path === 'invoice/status' && b.status === 'issued') { const i = await I.find(w, b.id), s = i && people.find(x => x.sid === i.sid); if (s) while ((await recount(s)).more); return json(bill(await R.issue(w, b.id, true))); }   // the marks are read again first
    if (path === 'invoice/status') { const i = await I.setStatus(w, b.id, b.status); await R.settle(w, b.id); return json(bill(await I.find(w, i.id))); }
    if (path === 'invoice/discount') return json(bill(await I.setDiscount(w, b.id, b.disc)));
    if (path === 'budget') return json(await G.setBudget(w, p, b));
    if (path === 'demo/terms') return json(await D.setTerms(w, b.terms ?? null));
    if (path === 'demo/start') return json(await D.begin(w, p, b.how));
    if (path === 'repair') { const done = new Set(); for (const s of people) try { await L.bonuses(s.uid); const x = await L.load(s.uid); if (x.pts + x.held >= 0) continue; while ((await recount(s, false)).more); done.add(s.uid); } catch (e) { console.error('rewards recount', e.code || e.message); } return json({ did: await R.repair(w, uid => done.has(uid)) }); }
    if (path === 'reconcile') {
      const bad = []; for (const s of people) bad.push(...(await L.audit(s.uid)).bad.map(x => `${s.name}: ${x}`));
      try { bad.push(...await R.auditRequests(T, w)); } catch (e) { if (e.code !== 'integrity') throw e; bad.push('requests not compared: a wallet is damaged'); }
      return json({ ok: !bad.length, problems: bad, wallets: people.length, invoices: (await I.all(w)).length });
    }
  } catch (e) { if (!e.code || !e.status) { console.error('rewards', path, e); return json({ error: 'server' }, 500); } return json({ error: e.code }, e.status); }
};
export const config = { path: ['/api/rewards/*'] };
