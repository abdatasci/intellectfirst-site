# IF World: Mission Drive (pilot)

A 3D driving game in which understanding English is how you play: people in an airport town tell you where to go,
what to pick up, what to decide and what to say. Nothing in the game asks a quiz question.

| Track | Mission | Levels | Versions | Skills |
|---|---|---|---|---|
| Kids | Lost Luggage | A1, A2 | 3 | colours, numbers, left/right, next to |
| Teens | Drone Rescue | B1, B2 | 2 | sequences, conditions with *if*, routes, polite requests |
| Adults | The Delayed Delegation | B2, C1 | 2 | announcements, tone with clients, negotiating, summarising |

## Controls
| | Keyboard | Touch |
|---|---|---|
| Drive / brake and reverse / steer | W S A D or arrows, Space brakes | Go, Brake, gold wheel |
| Hear it again / show text / help | R / T / H | buttons on the message card |
| Back to the last checkpoint | C | Go back (appears after a wrong turn) |
| Answer | 1, 2, 3 | tap; the ear icon reads the answer aloud |
| Pause / engine sound on, off | P or Esc / M | pause button |

## Build and test
```
npm ci            # in tools/if-world
npm run build     # writes a/if-world/ (site) and preview/if-world.html (one private file)
npm test          # content, missions driven from start to finish, saving, vehicle
npm run test:browser   # the real page in Chrome: 3 tracks, touch, settings, map mode (needs Playwright)
```
`#q=low|medium|high` forces a detail level, `#2d` the map view, `#qa` stops the clock so tests can step the game.

## Files
`content/` missions and their schema · `src/world.js` the map as data · `physics.js` car · `mission.js` rules ·
`save.js` progress (localStorage `ifworld.v1`, this device only) · `view3d.js`, `town.js`, `car.js`, `people.js`, `textures.js` picture ·
`view2d.js` map view · `audio.js` sound and speech · `main.js` screens and loop.

## Adding a mission
Copy a mission in `content/missions.json`; `content/schema.json` describes every field. Each step names the speaker, the line for each
level, what the player must do (`pass`, `stop`, `collect`, `talk`), the help text and what to say for each likely mistake. `npm test`
then drives every version from start to finish and fails if a place does not exist or a correct drive is marked wrong.

## Privacy and cost
No accounts, microphone, names or analytics. The page loads only its own files.

## Voices
Every line is a recording made once with ElevenLabs and kept in the private IF audio library, not in this public repository.
The page looks for `voice/index.json` beside it (`{ "lines": { "who|words": ["file.mp3", first byte, end byte] } }`) and plays those files. There is no
computer voice: when a recording is missing, the words are shown as text. Playing costs nothing and calls no voice service.
`node voice-lines.mjs <folder>` lists every line with an ID and a hash of its words. After a script change, only lines with a new
hash need recording. `tools/pack.py <folder> if-world --order voice-lines.json` in the audio library makes the `voice` folder. `a/if-world/voice/` is ignored by git.
The page opts out of `/voice.js` (paid voices) and `/tg.js` (sign-in), which `scripts/build.mjs` adds to other pages.

## Putting it on the IF Games page (not done; needs the director's approval)
1. `app/data.js`: `{ id: 'if-world', s: 'games', t: 'IF World: Mission Drive', d: '…', lv: ['A1','A2','B1','B2','C1'], tr: 'general', tags: ['3d','listening','driving'], href: '/a/if-world/', icon: '🚙' }`
2. `app/ifx.js`: put `'if-world'` first in the `adv` list ("Adventure and racing"). It then opens at `#/play/if-world` with the same access and
   level rules as every other game, because those rules (`canOpen`, `useGame`) work from the entry.
3. No change to any existing id, saved key or rule. To undo it, remove those two lines.
