# City Tycoon · Market Street
Source of `a/city-tycoon/street/` (a one-player adventure beside the City Tycoon board game).

- `node build.mjs` builds the page (libraries come from `tools/if-world`).
- `node sim.mjs` plays 1,200 towns without pictures and checks the rules and the balance.
- `node check.mjs` plays the built page in Chrome with random choices and reloads (needs Playwright).

`src/data.js` has every sentence in three levels (A2, B1, B2), `src/rules.js` the week, the plan and the negotiation, `src/view.js` the town, `src/main.js` the screens.
Save: `market-street.v1`. The board game's save (`tycoon`) is never read or changed. No voices and no services: the words are shown.
