# Money Map · The Lantern Road
Source of `a/money-map/road/` (a one-player adventure beside the Money Map board game).

- `node build.mjs` builds the page (libraries come from `tools/if-world`).
- `node sim.mjs` plays 1,800 trips without pictures and checks the rules, the small print and the balance.
- `node check.mjs` plays the built page in Chrome with random choices and reloads (needs Playwright).

`src/data.js` has every sentence in three levels (A2, B1, B2), `src/rules.js` the trip, the offers and what they really cost, `src/view.js` the country, `src/main.js` the screens.
Save: `lantern-road.v1`. The board game's save (`moneymap`) is never read or changed. No voices and no services: the words are shown.
