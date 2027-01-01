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
    node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/rooms.test.mjs   # IF Detective, Secret Guest, Alias/Taboo/Hot Seat on phones: rights, detective, guest, guestpass, words, pass, solo, print
    node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/phase2.test.mjs  # chess, pause, tiles, tycoon, money, classic (the old Alibi and Spyfall)
    node --test tests/qa/games/{detective,guest,words,mission}-rules.test.mjs              # the rules, thousands of made-up games

Give a part's name (for example `rooms.test.mjs guest`) to run only that part. SHOTS=<folder> keeps the pictures.

The other adventures are played to the end by `tools/if-*/check.mjs`. Not covered: real phones and the real Ably service.
