// Saved recordings for the games, read only.
//   GET /a/if-world/voice/index.json, /a/if-world/voice/<pack>.mp3 (and the four other pages in PAGES)
// The recordings are made once and kept in the Blobs store "game-voice", never in this public repository.
// This function only reads: it never calls ElevenLabs and never writes. Without a recording it answers 404 and the game
// shows the words on the screen. tools/game-voice/upload.mjs fills the store (run by hand, with the director's permission).
import { getStore } from '@netlify/blobs';

export const PAGES = ['a/if-world', 'a/kids-quest/town', 'a/word-tiles/isles', 'a/mind-lab/museum', 'a/if-kart/rally'];
const gone = why => new Response(JSON.stringify({ error: why }), { status: 404, headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=300' } });

export default async req => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('', { status: 405, headers: { allow: 'GET, HEAD' } });
  const m = new URL(req.url).pathname.match(/^\/(a\/[a-z/-]+)\/voice\/(index\.json|[a-f0-9-]{6,40}\.mp3)$/);
  if (!m || !PAGES.includes(m[1])) return gone('no such recording');
  const list = m[2] === 'index.json';
  let body = null;
  try { body = await getStore({ name: 'game-voice', consistency: 'strong' }).get(m[1] + '/' + m[2], { type: 'arrayBuffer' }); } catch (e) { console.error('game-voice', m[1], e && e.message); }
  if (!body) return gone('no recording');
  return new Response(req.method === 'HEAD' ? null : body, { headers: {
    'content-type': list ? 'application/json' : 'audio/mpeg',
    // a pack's name comes from what is in it, so it never changes; the list may
    'cache-control': list ? 'public, max-age=300' : 'public, max-age=31536000, immutable' } });
};

export const config = { path: PAGES.map(p => '/' + p + '/voice/*') };
