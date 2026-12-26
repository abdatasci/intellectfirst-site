# Tests for the game adventures

A closed copy of the site: `dist/` as it would be deployed, the real `live-api.mjs` in memory, made-up people, and a stand-in
for Ably. Nothing reaches the live site, its data, Ably or ElevenLabs.

    npm install && node scripts/build.mjs        # do not commit netlify/lib/public-kb.json, which the build rewrites
    export PLAYWRIGHT=… CHROME=… AXE=…/axe.min.js
    node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/app.test.mjs     # the Games page: who sees and opens what
    node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/pages.test.mjs   # keyboard, touch, accessibility, weight, old saves
    node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/play.test.mjs    # four adventures played to the end
    node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/pin.test.mjs     # Mafia Live, Mystery Live, IF Live, IF Kart with a PIN
    node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/answers.test.mjs # IF Live: last, rapid, late and repeated answers (PLAYER_JS=<file> tests another live/player.js)

The other adventures are played to the end by `tools/if-*/check.mjs`. Not covered: real phones and the real Ably service.

Classic picture (no graphics card needed): `classic.test.mjs` opens the eleven adventures without 3D and tests the one-tap change. To play them to the end that way, run `play.test.mjs` and `tools/if-*/check.mjs` with a CHROME that starts with `--disable-3d-apis`.
