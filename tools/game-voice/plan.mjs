/* Prepares the games' saved recordings for the director's own upload page, /me/media-up.html?b=games .
     node tools/game-voice/plan.mjs <folder>
   <folder> holds a/if-world/voice/, a/kids-quest/town/voice/ and so on, each with index.json and its MP3 packs.
   It checks every pack and writes two lists (no sound goes into this public repository):
     lessons/audio-plan/games.json   which packs the upload page sends, and their names in the private "media" store
     netlify/lib/game-voice.json     which part of which pack is which line (read by netlify/functions/game-voice.mjs)
   Nothing is sent from here and no recording is made. */
import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
const PAGES = ['a/if-world', 'a/kids-quest/town', 'a/word-tiles/isles', 'a/mind-lab/museum', 'a/if-kart/rally'], here = p => fileURLToPath(new URL('../../' + p, import.meta.url));
const root = process.argv[2]; if (!root) { console.error('Which folder?'); process.exit(1); }
let bad = 0, n = 0; const lists = {}, tracks = [];
for (const p of PAGES) {
  const at = join(root, p, 'voice'); if (!existsSync(join(at, 'index.json'))) { console.log(p, 'has no recordings'); continue; }
  const list = JSON.parse(readFileSync(join(at, 'index.json'), 'utf8')), size = new Map(readdirSync(at).filter(f => f.endsWith('.mp3')).map(f => [f, readFileSync(join(at, f)).length]));
  for (const [k, [f, a, b]] of Object.entries(list.lines)) { n++; if (!(size.get(f) >= b && b > a)) { bad++; console.error(p, 'is missing', k); } }
  const used = [...new Set(Object.values(list.lines).map(l => l[0]))]; lists[p] = list; console.log(p, Object.keys(list.lines).length, 'lines in', used.length, 'packs');
  for (const f of used) tracks.push({ t: p.split('/').pop() + ' ' + f.slice(0, -4), l: 'Game recordings: ' + p, f: `kids/game-voice/${p}/${f}`, s: `${p}/voice/${f}` });
}
if (bad) process.exit(1);
writeFileSync(here('lessons/audio-plan/games.json'), JSON.stringify({ 'game-voice': { 1: tracks } }));
writeFileSync(here('netlify/lib/game-voice.json'), JSON.stringify(lists)); console.log(n, 'lines,', tracks.length, 'packs in the plan');
