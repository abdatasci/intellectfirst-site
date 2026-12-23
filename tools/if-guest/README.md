# IF Spyfall: The Secret Guest

A class game for 3 to 12 players and one phone. Everybody secretly sees the same 3D place and their job there; one guest sees only a clue. Questions, one surprise, a vote, and the guest's last chance.

- `src/data.js` places, jobs, clues, questions, surprises. `src/rules.js` rules without pictures. `src/view.js` the table and the 16 models. `src/main.js` screens.
- Shared code: `tools/if-class` (stage, screens) and `tools/if-world`. The page style starts from `tools/if-press/src/ui.css`.
- `node build.mjs` writes `a/if-english/gameroom/secret-guest/`. `node sim.mjs` tests the rules, `node check.mjs` plays the page on three screen sizes.
- Save: `secret-guest.v1`. The classic Spyfall settings (`ifgr.sc`) are not touched. Text only, no voice service.
