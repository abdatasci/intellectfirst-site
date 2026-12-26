# IF Heist: Operation Lost Gallery (pilot)

Page: `/live/heist/` (not linked from the site). Build: `node tools/if-heist/build.mjs` (once: `npm install` in `tools/if-world`).

| Address | What it does |
|---|---|
| `?host=1` | teacher's screen, real PIN (staff sign-in) |
| `?pin=123456` | a student's phone |
| `?solo=1&lv=B1` | alone, nothing is sent |
| `?host=1&bus=local&demo=8&go=1` | teacher's screen with eight made-up players, no sign-in, no internet game |
| `&view=classic` or `&view=3d` | choose the picture |

- `src/rules.js`, `map.js`, `content.js`: the game itself, without a screen. The teacher's device runs it (`host.js`) and checks every step.
- `src/phone.js`: what a player sees. `picture.js` changes between `view3d.js` and `view2d.js`; place, points and clock are not part of the picture.
- Clues, jobs and answers are encrypted for one phone each (`net.js`).
- Tests: `node tools/if-heist/sim.mjs` and `tests/qa/games/heist.test.mjs`.
- Text only: no voices are used or generated.
- Classic view (no 3D graphics): `art2d.js` paints stone, façades, trees and the ground once and keeps them; `person2d.js` draws walking people from a small skeleton; `view2d.js` is the camera and puts everything in order. A slow device gets a softer picture by itself. `prefers-reduced-motion` stops water, birds and swaying trees.
- The walk home: when a crew lifts its piece, Ada waits on the plaza (`MEET` in `map.js`), at most 30 seconds from every piece. This follows from "has the piece", so saved games need nothing new.

## IF Heist: Escape Race (`/live/heist/race/`)

An automatic forward chase: three lanes, dodge, jump, slide; old town, rooftops, park, gallery. English opens doors, gates and shortcuts. The walking version above is unchanged and keeps its own address and storage keys.

- Addresses: `?solo=1` (add `&lv=B1&len=quick` to start at once), `?host=1` (staff, PIN), `?host=1&bus=local&demo=8&go=1` (trial with made-up runners), `?pin=…`.
- Source `src/race/`: `words.js` (A1 to C2: 10 doors, 5 forks, 5 sentences each), `course.js` (course from a seed, how a runner moves), `rules.js` (race keeper: speed limit, no gate without an answer, points), `host.js`, `play.js` (phone), `teacher.js`, `view.js` + `scenery.js` + `runner.js` (chase camera on a 2D canvas, no 3D library, no picture files except the cover).
- Room mode is `heist`, through the existing `/api/live`. Storage keys: `heist.race.*`. Every phone runs its own race and reports three times a second; the keeper checks speed and counts the answers itself. All answers travel with every report, so a lost message loses nothing.
- The course, with its answers, is on every phone (it must react at once). A pupil who reads the page's code could find them.
- Tests: `node tools/if-heist/race-sim.mjs`, and `tests/qa/games/escape.test.mjs [keys|touch|class|eight|easy|pad]` (`LEN=full` for the long course, `SHOTS=folder` for pictures).
- `build.mjs` builds both versions.
