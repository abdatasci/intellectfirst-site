# IF Live student challenges (pilot, test versions only)

Students invite classmates and play from their own phones: `/live/challenge/`. Try it with two phones on one page: `/live/challenge/test/`.
On the live site the server answers 404 "off" and the page says "Not open yet". It never touches the classroom games (`live-api.mjs`, PINs, hosts, scores, `banks.json`).

| Part | File |
| --- | --- |
| Requests, sign-in in one place: `who(req)` | `netlify/functions/challenge-api.mjs` |
| Invitations, lobby, matches, limits, reports, `forgetPerson(uid)` | `netlify/lib/challenge/match.mjs` |
| Who may meet whom, names, made-up students, school list (written, not switched on) | `netlify/lib/challenge/people.mjs` |
| One entry for each game: the adapter | `netlify/lib/challenge/modes.mjs` |
| IF Bot notice (mock sender only) | `netlify/lib/challenge/notify.mjs` |
| Race rules, the same file on the server and the phone | `live/challenge/race-core.js` |
| Screens: around a game, Race, Classic | `live/challenge/app.js`, `play-race.js`, `play-classic.js` |
| 3D picture (built from `tools/live-race`, read only) | `LIBS=<folder with three, esbuild> node tools/live-challenge/build.mjs` |

Adding a game: one entry in `MODES` (server rules and score) and one `play-<mode>.js` with `mount(root, match, { done, leave })`. Invitations, lobby, reconnecting, results and rematch come with it. Rule for every game: a player's actions never lower another player's score.

After publishing a change to a browser file, raise `?v=` in `index.html`, `app.js` and the imports (sw.js keeps old copies).

Tests (nothing leaves the computer):

    node --import ./tests/qa/challenge/register.mjs tests/qa/challenge/server.test.mjs
    node --import ./tests/qa/challenge/register.mjs tests/qa/challenge/browser.test.mjs [part of a test name]

Trying it: `?as=maya&w=<6 to 12 letters>`, `&view=high|mid|low|light`, `&auto=1` (drives itself), `&lag=300`.
