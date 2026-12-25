# Storm Castle (IF Grammar Arena)

A strategy game where sentences are the controls. The player reads a weather forecast and writes orders such as
"While it is raining, the pump will work." The linking word decides when a machine moves and for how long, so
grammar changes what happens in the storm.

- `node build.mjs` writes `a/grammar-arena/storm-castle/` (uses the libraries installed in `tools/if-world`).
- `node check.mjs` checks each of the eight storms: the model answer is perfect and fits the star limit, and it counts the shorter answers.
- `src/rules.js` rules and wording, `src/levels.js` storms and forecasts (A2 to B1, B2 to C1), `src/view.js` 3D, `src/main.js` screen.
- Save: `stormcastle.v1`. Quest and Practice keep their own pages and saves.
- No voices: no recordings exist for these texts, so they are shown as text. Sound effects are made in code.
