/* Puts the saved recordings of the games into the site's private store "game-voice" (netlify/functions/game-voice.mjs reads it).
     node tools/game-voice/upload.mjs <folder>            checks the folder and lists what would be sent (sends nothing)
     NETLIFY_SITE_ID=… NETLIFY_AUTH_TOKEN=… node tools/game-voice/upload.mjs <folder> --send
   <folder> holds a/if-world/voice/, a/kids-quest/town/voice/ and so on, each with index.json and its MP3 packs.
   It writes to the live site's storage, so ask the director first. It makes no recordings and costs no ElevenLabs credits. */
import { readFileSync, readdirSync, existsSync } from 'node:fs'; import { join } from 'node:path';
import { PAGES } from '../../netlify/functions/game-voice.mjs';
const [root, flag] = process.argv.slice(2); if (!root) { console.error('Which folder?'); process.exit(1); }
const send = flag === '--send'; let store = null, bad = 0, files = [];
for (const p of PAGES) {
  const at = join(root, p, 'voice'); if (!existsSync(join(at, 'index.json'))) { console.log(p, 'has no recordings'); continue; }
  const lines = JSON.parse(readFileSync(join(at, 'index.json'), 'utf8')).lines, have = new Map(readdirSync(at).filter(f => f.endsWith('.mp3')).map(f => [f, readFileSync(join(at, f)).length]));
  for (const [k, [f, a, b]] of Object.entries(lines)) if (!(have.get(f) >= b && b > a)) { bad++; console.error(p, 'is missing', k); }
  const used = [...new Set(Object.values(lines).map(l => l[0]))]; console.log(p, Object.keys(lines).length, 'lines in', used.length, 'packs,', (used.reduce((n, f) => n + (have.get(f) || 0), 0) / 1e6).toFixed(1), 'MB');
  files.push(...used.map(f => [p + '/' + f, join(at, f)]), [p + '/index.json', join(at, 'index.json')]);   // the list goes last, when its packs are there
}
if (bad) process.exit(1);
if (!send) { console.log(files.length, 'files checked. Nothing was sent.'); process.exit(0); }
const { getStore } = await import('@netlify/blobs'); store = getStore({ name: 'game-voice', siteID: process.env.NETLIFY_SITE_ID, token: process.env.NETLIFY_AUTH_TOKEN, consistency: 'strong' });
for (const [key, file] of files) { const b = readFileSync(file); await store.set(key, b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); console.log('sent', key); }
