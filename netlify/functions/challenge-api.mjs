// IF Live challenges: students invite classmates to a game and play it from their own phones (/live/challenge/).
// Not the classroom games: those are live-api.mjs, with a teacher's PIN, and nothing here touches them.
// PILOT: answers only on test versions (Deploy Previews), with made-up students and a store of its own. On the live site every request gets
// 404 "off", whatever it asks. docs of the parts: ../lib/challenge/match.mjs (invitations, matches), modes.mjs (games), people.mjs (who may meet).
import { useStore, clock, get } from '../lib/challenge/store.mjs';
import { demoUser, demoToken, demoDirectory, DEMO_IDS, isYoung } from '../lib/challenge/people.mjs';
import { MODES } from '../lib/challenge/modes.mjs';
import * as C from '../lib/challenge/match.mjs';
import { LEVELS } from '../lib/challenge/questions.mjs';

const json = (d, s = 200) => Response.json(d, { status: s, headers: { 'Cache-Control': 'no-store' } });
const TEST = ['deploy-preview', 'branch-deploy', 'dev'];

/** The one place that says who is asking and who the others are. For the school: tgAccount / getUser and schoolDirectory(); for a phone app: a bearer token. */
async function who(req) { const u = await demoUser(req.headers.get('x-if-demo')); if (!u) return null; const people = await demoDirectory(u.world).all(); return { people, me: people.find(p => p.uid === u.uid) }; }

export default async (req, context) => {
  if (!TEST.includes(context?.deploy?.context) || context.deploy.published) return json({ error: 'off' }, 404);   // unknown counts as live
  useStore(true);
  const url = new URL(req.url), path = url.pathname.replace(/^\/api\/challenge\/?/, ''), post = req.method === 'POST';
  if (post && !/^application\/json/.test(req.headers.get('content-type') || '')) return json({ error: 'type' }, 415);
  const text = post ? await req.text() : '', now = clock.now(); if (text.length > 20000) return json({ error: 'long' }, 413);
  let b = {}; try { b = JSON.parse(text || '{}') || {}; } catch { return json({ error: 'json' }, 400); }
  try {
    if (path === 'demo/enter' && post) { const t = await demoToken(b.world, b.who); return t ? json({ token: t, who: DEMO_IDS }) : json({ error: 'bad' }, 400); }
    const W = await who(req); if (!W) return json({ error: 'sign-in' }, 401); const { me, people } = W, send = { origin: url.origin, night: false };

    if (path === 'demo/bot') return json({ messages: (await get('out/' + me.uid)) || [] });
    if (path === 'home') {
      const M = await C.mates(me, people), box = await C.inbox(me, now); await C.seen(me.uid, now, M.prefs.seen);
      return json({ now, me: { name: me.first, level: C.levelFor(me), young: isYoung(me), bot: me.bot }, levels: isYoung(me) ? LEVELS.slice(0, 5) : LEVELS.slice(3), modes: Object.entries(MODES).map(([id, m]) => ({ id, title: m.title, max: m.max })),
        mates: M.list.map(({ ref, name, muted, rest }) => ({ ref, name, muted, rest })), blocked: M.blocked, prefs: { dnd: !!M.prefs.dnd, bot: !!M.prefs.bot }, invites: box.filter(x => x.phase === 'lobby' && x.mine === 'invited'), active: box.find(x => x.mine === 'accepted' && ['lobby', 'count', 'play'].includes(x.phase)) || null });
    }
    if (path === 'match') return json(await C.look(me, url.searchParams.get('id')));
    if (!post) return json({ error: 'unknown' }, 404);
    if (path === 'sync') return json(await C.sync(me, b));
    if (path === 'create') return json(await C.create(me, people, b, send));
    if (path === 'act') return json(await C.act(me, people, b.id, b));
    if (path === 'open') return json(await C.openLink(me, b.token));
    if (path === 'prefs') { await C.setPrefs(me, b); return json({ ok: true }); }
    if (path === 'mate') { await C.setMate(me, people, b); return json({ ok: true }); }
    if (path === 'report') { await C.report(me, b); return json({ ok: true }); }
    return json({ error: 'unknown' }, 404);
  } catch (e) { if (!e.code || !e.status) { console.error('challenge', path, e); return json({ error: 'server' }, 500); } return json({ error: e.code }, e.status); }
};
export const config = { path: ['/api/challenge', '/api/challenge/*'] };
