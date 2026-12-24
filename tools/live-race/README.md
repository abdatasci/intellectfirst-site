# IF Live: the race on the big screen

Draws Race mode of IF Live as a 3D street race: city, coast road, bridge, valley, mountain pass. It only draws. Questions, timer, PIN, scores and students stay in `live/host.js`, which calls `LIVE.Race3D.show(slot, list, opt)` exactly as before.

- `live/race-view.js` chooses the picture. Race mode gets the 3D world when the computer has a graphics card; all other modes, and any computer that cannot draw it, get the classic picture (`live/race3d.js`, unchanged).
- `live/race-world.js` is built from this folder. It is downloaded only when a race starts on a computer that can draw it. The classic picture is shown until it is ready.
- Too slow (under 27 pictures a second): fewer pixels, then a simpler world, then the classic picture.
- The button on the picture: Cinematic → Calm (one steady camera, slower) → Simple (classic). A computer set to reduced motion starts with Calm.
- Test addresses: add `?race=high`, `mid`, `low` or `classic` to `/live/host/`.

Build: `npm install && node build.mjs`, then raise the version numbers in `live/race-view.js` and `live/host/index.html`.
Test: `tests/qa/games/race.test.mjs` (after `node scripts/build.mjs`).

All cars, buildings, people and signs are original and drawn by code. The only library is three.js (MIT, see `live/race-world.licenses.txt`).
