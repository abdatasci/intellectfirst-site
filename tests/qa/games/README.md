# Tests for the games

Everything runs on this computer with made-up people. Nothing touches the live site, its data, Ably or ElevenLabs.

    npm install && node scripts/build.mjs
    export PLAYWRIGHT=<path to playwright> CHROME=<path to Chrome> AXE=<path to axe-core/axe.min.js>
    R="node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games"
    $R/pages.test.mjs          # each page on a computer and a phone (about 5 minutes; add part of an address to test fewer, `old` for the classic pages)
    $R/play.test.mjs           # eight adventures from the start screen to the result
    $R/pin.test.mjs            # class games with a PIN: the real live-api.mjs in memory, each phone in its own browser
    node tools/if-*/check.mjs  # the other adventures have their own full test beside their source, and so has tools/if-world

Not covered here: real phones (speed, heat, sound), Ably itself, and a room full of people.

`upload.test.mjs` sends the saved recordings through the director's upload page on made-up storage (`VOICES=` the folder of packs).
