# IF Alibi: One Evening

A class game for 3 to 12 players and one phone. Two suspects see their evening and remember it; detectives ask both the same questions, compare the answers, make one phone call and decide. In about half of the games one hour is a lie that the suspects invent together.

- `src/data.js` places, facts, questions at three levels, cases. `src/rules.js` rules without pictures. `src/view.js` the street and the interview room. `src/main.js` screens.
- Shared code: `tools/if-class` (stage, screens, models of places), `tools/if-world`, names and faces from `tools/if-guest`.
- `node build.mjs` writes `a/if-english/gameroom/one-evening/`. `node sim.mjs` tests the rules, `node check.mjs` plays the page on three screen sizes.
- Save: `one-evening.v1`. The classic Alibi is not touched. Text only, no voice service.
