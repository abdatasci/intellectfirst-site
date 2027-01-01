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
    node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/pictures.test.mjs # young learners: picture cards in IF Live with the question bank, saved progress in Block Quest and Kids Quest
    node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/mine-start.test.mjs # Block Quest: first view, walking, slow and broken connections
    node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/block-classic.test.mjs # Block Quest without 3D (Classic picture): menu, all three games to the end, scores, 3D lost in the middle

The other adventures are played to the end by `tools/if-*/check.mjs`. Not covered: real phones and the real Ably service.

## Games hub (1 Jan 2027)
`hub.test.mjs` checks the Games hub (`app/games-map.js`, `app/games-hub.js`), IF Brain Training and the IF Multiplayer screens at 360 and 390 px. Parts: map, pages, launch, use, brain, kids, multi. A new game needs one entry in `app/games-map.js`; the part `map` fails until it has one.
