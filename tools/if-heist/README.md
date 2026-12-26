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
