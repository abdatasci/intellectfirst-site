# Alias · Summit Day
Source of `a/if-english/gameroom/summit/` (the class adventure beside the classic Alias in the Game Room).

- `node build.mjs` builds the page. The word cards are read from the Game Room page (`tools/if-class/words.mjs`), so both games always have the same words.
- `node sim.mjs` plays 1,500 climbs without pictures and checks the rules and the balance.
- `node check.mjs` plays the built page in Chrome with random choices and reloads (needs Playwright).

`src/data.js` has the weather reports, paths and gear in three levels (A2, B1, B2), `src/rules.js` the days and steps, `src/view.js` the mountain, `src/main.js` the screens. `tools/if-class/stage.js` is the 3D base shared by the class games.
Save: `summit-day.v1`. The classic game's settings are never read or changed. No voices and no services: the words are shown.
