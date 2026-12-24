# Taboo · Front Page
Source of `a/if-english/gameroom/front-page/` (the class adventure beside the classic Taboo in the Game Room).

- `node build.mjs` builds the page. The word cards are read from the Game Room page (`tools/if-class/words.mjs`), so both games always have the same words.
- `node sim.mjs` plays 1,500 weeks without pictures and checks the rules and the balance.
- `node check.mjs` plays the built page in Chrome with random choices and reloads (needs Playwright).

`src/data.js` has the phone calls in three levels (A2, B1, B2), `src/rules.js` the days, words and readers, `src/view.js` the city, `src/main.js` the screens. Shared by the class games: `tools/if-class/stage.js` (3D base) and `ui.js` (screens).
Save: `front-page.v1`. The classic game's settings are never read or changed. No voices and no services: the words are shown.
