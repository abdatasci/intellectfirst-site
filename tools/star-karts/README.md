# Star Karts

A kart race for young learners (Starters, Movers, Flyers). Asked for by the director on 27 December 2026. Page: `/a/star-karts/` (not linked from the site, `noindex`).

- `src/sim.js` rules, `src/track.js` road, `src/questions.js` questions, `src/main.js` page, `src/live.js` class race. No picture code in the first three, so tests run them without a screen.
- `src/view3d.js` (three.js) and `src/view2d.js` (canvas) draw the same race. `?view=2d` or Settings. Only the 3D file loads three.js.
- `src/models.js` drivers, karts and scenery made with the clay kit of `tools/yl-pictures`. `node render.mjs out && python3 pack.py out` draws the saved pictures in `a/star-karts/art`.
- `npm install && node build.mjs` builds `a/star-karts/*.js` and `content.json`.
- A checkpoint: three cards over three lanes in the same colours. Wrong: the word is named, the same question comes back with two lanes. Nobody leaves the race. The reading time follows the length of the question; "More time to read" adds 45 %.
- Questions: half from the shared cards (`IFPic`), half from our clues and the question bank; those seen longest ago first, no word twice in a race.
- Voices: only recordings that exist (`/api/voice` with `peek=1`). Without one there is no listening question.
- Saves on the device only (`starkarts.v1`). A class race never writes a score.
- Class race: `?host=1` (signed in) opens a room; children join on `/live/` with the PIN. Robots: `?host=1&demo=6` (no sign-in). Tabs instead of phones: `&bus=local`.
- Tests: `tests/qa/games/pin.test.mjs starkarts`, `tests/qa/games/starkarts.test.mjs`.
