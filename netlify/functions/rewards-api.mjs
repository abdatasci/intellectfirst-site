// The reward wallet, TEST VERSION. Answers only on test versions (Deploy Previews), with made-up people and a store of its own.
// On the live site every request gets 404 "off", whatever it asks. No real student, payment, receipt or message is reached from here.
// Parts: ../lib/rewards/ rules (what pays, money settings: off by default), ledger (the wallet), redeem, practice, demo. Tests: tests/qa/rewards/.
import * as D from '../lib/rewards/demo.mjs';
import * as L from '../lib/rewards/ledger.mjs';
import * as R from '../lib/rewards/redeem.mjs';
import * as P from '../lib/rewards/practice.mjs';
import { RULES, readTerms, schoolEvents, studentLimit } from '../lib/rewards/rules.mjs';
import { dayOf, err } from '../lib/rewards/store.mjs';

const json = (d, s = 200) => Response.json(d, { status: s, headers: { 'Cache-Control': 'no-store' } });
const TEST = ['deploy-preview', 'branch-deploy', 'dev'];
const mine = r => ({ id: r.id, points: r.points, tenge: r.tenge, month: r.month, state: r.state });
/** Who may call what. A path that is not in this list does not exist. */
const ALLOW = { home: ['student'], sync: ['student'], 'practice/start': ['student'], 'practice/finish': ['student'], request: ['student'], cancel: ['student'],
  marks: ['teacher'], mark: ['teacher'], queue: ['manager', 'director'], wallet: ['manager', 'director'], check: ['manager'], decide: ['director'], reconcile: ['director'] };
const READ = ['home', 'marks', 'queue', 'wallet', 'reconcile'];

export default async (req, context) => {
  if (!TEST.includes(context?.deploy?.context) || context.deploy.published) return json({ error: 'off' }, 404);   // unknown counts as live
  const url = new URL(req.url), path = url.pathname.replace(/^\/api\/rewards\/?/, ''), post = req.method === 'POST';
  if (post && !/^application\/json/.test(req.headers.get('content-type') || '')) return json({ error: 'type' }, 415);
  const text = post ? await req.text() : ''; if (text.length > 4000) return json({ error: 'long' }, 413);
  let b; try { b = JSON.parse(text || '{}'); } catch { return json({ error: 'json' }, 400); } if (!b || typeof b !== 'object' || Array.isArray(b)) return json({ error: 'json' }, 400);
  try {
    if (path === 'demo/enter' && post) return json({ token: await D.token(b.world, b.who), who: D.WHO_IDS });
    const me = await D.user(req.headers.get('x-if-demo')); if (!me) return json({ error: 'sign-in' }, 401);
    if (!Object.hasOwn(ALLOW, path)) return json({ error: 'unknown' }, 404);
    if (!ALLOW[path].includes(me.role)) return json({ error: 'role' }, 403);
    if (READ.includes(path) === post) return json({ error: 'method' }, 405);
    const T = readTerms(process.env.REWARDS_TEST_TERMS), w = me.world, rec = await D.records(w), today = dayOf();

    // the student: everything is about the signed-in account; an id, amount or balance in the request is never used
    if (path === 'home') {
      const base = { name: me.name, practiceOnly: !T.enabled, sets: P.SET_IDS }; if (!T.enabled) return json(base);   // until launch: practice points only, no wallet figures
      const s = await L.load(me.uid); return json({ ...base, wallet: L.summary(s), limit: studentLimit(T, rec.fees[me.sid]), minPoints: T.minPoints, tengePerPoint: T.tengePerPoint, month: today.slice(0, 7), requests: (await R.requests(w)).filter(r => r.uid === me.uid).map(mine) });
    }
    if (path === 'sync') return json(await L.sync(me.uid, schoolEvents(me.sid, rec, today), today));
    if (path === 'practice/start') return json(await P.start(me.uid, b.set));
    if (path === 'practice/finish') return json(await P.finish(me.uid, b.ticket, b.answers));
    if (path === 'request') return json(mine(await R.request(T, w, me, b, rec.fees[me.sid])));
    if (path === 'cancel') return json(mine(await R.cancel(w, me, b.id)));

    // staff
    if (path === 'marks') return json({ students: D.students(w).map(s => ({ sid: s.sid, name: s.name })), attendance: rec.attendance, homework: rec.homework });
    if (path === 'mark') { await D.mark(w, b); return json({ ok: true }); }
    const who = D.students(w);
    if (path === 'queue') return json({ redemption: T.enabled, terms: T, rules: RULES, students: await Promise.all(who.map(async s => ({ who: s.uid.split('-').pop(), name: s.name, ...L.summary(await L.load(s.uid)) }))), requests: await R.requests(w) });
    if (path === 'wallet') { const s = who.find(x => x.uid.split('-').pop() === url.searchParams.get('who')); if (!s) throw err('student', 404); return json({ name: s.name, entries: (await L.entries(s.uid)).reverse().slice(0, 200) }); }
    if (path === 'check') return json(await R.check(T, w, me, b.id));
    if (path === 'decide') { if (typeof b.approve !== 'boolean') throw err('approve'); return json(await R.decide(T, w, me, b.id, b.approve, b.why, uid => studentLimit(T, rec.fees[(D.students(w).find(s => s.uid === uid) || {}).sid]))); }
    if (path === 'reconcile') {
      const bad = []; for (const s of who) bad.push(...(await L.audit(s.uid)).bad.map(x => `${s.name}: ${x}`));
      try { bad.push(...await R.auditRequests(T, w)); } catch (e) { if (e.code !== 'integrity') throw e; bad.push('requests not compared: a wallet is damaged'); }
      return json({ ok: !bad.length, problems: bad, wallets: who.length });
    }
  } catch (e) { if (!e.code || !e.status) { console.error('rewards', path, e); return json({ error: 'server' }, 500); } return json({ error: e.code }, e.status); }
};
export const config = { path: ['/api/rewards/*'] };
