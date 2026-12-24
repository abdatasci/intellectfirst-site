// Saved recordings for the games, read only.
//   GET /a/if-world/voice/index.json, /a/if-world/voice/<pack>.mp3 (and the four other pages in lib/game-voice.json)
// The recordings are made once and kept in the private "media" store under kids/game-voice/, never in this public repository.
// The director puts them there from their own sign-in on /me/media-up.html?b=games (tools/game-voice/plan.mjs writes its list).
// Only the packs named in lib/game-voice.json can be read here, nothing else in that store.
// This function never calls ElevenLabs and never writes. Until every pack of a page is there it answers 404 for the list,
// and the game shows the words on the screen.
import { getStore } from '@netlify/blobs';
import LISTS from '../lib/game-voice.json';

export const PAGES = Object.keys(LISTS);
export const packsOf = p => [...new Set(Object.values(LISTS[p].lines).map(l => l[0]))];
export const keyOf = (p, f) => `kids/game-voice/${p}/${f}`;
const gone = why => new Response(JSON.stringify({ error: why }), { status: 404, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async req => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('', { status: 405, headers: { allow: 'GET, HEAD' } });
  const m = new URL(req.url).pathname.match(/^\/(a\/[a-z/-]+)\/voice\/(index\.json|[a-f0-9-]{6,40}\.mp3)$/);
  if (!m || !PAGES.includes(m[1])) return gone('no such recording');
  const [, page, file] = m, store = getStore({ name: 'media', consistency: 'strong' }), packs = packsOf(page), send = (body, type, keep) => new Response(req.method === 'HEAD' ? null : body, { headers: { 'content-type': type, 'cache-control': keep } });
  try {
    if (file === 'index.json') {
      const there = await Promise.all(packs.map(f => store.getMetadata(keyOf(page, f))));
      return there.every(Boolean) ? send(JSON.stringify(LISTS[page]), 'application/json', 'public, max-age=300') : gone('no recordings yet');
    }
    const body = packs.includes(file) && await store.get(keyOf(page, file), { type: 'arrayBuffer' });
    if (body) return send(body, 'audio/mpeg', 'public, max-age=31536000, immutable');   // a pack's name comes from what is in it, so it never changes
  } catch (e) { console.error('game-voice', page, e && e.message); }
  return gone('no recording');
};

export const config = { path: PAGES.map(p => '/' + p + '/voice/*') };
