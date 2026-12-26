# Tests for vocabulary practice

The rules live in `app/vocab-engine.js`, the hand-written sentences and drawings in `app/vocab-bank.js`, the screens in `app/ifx.js`.

    node scripts/build.mjs                       # do not commit netlify/lib/public-kb.json, which the build rewrites
    node --test tests/qa/vocab/engine.test.mjs   # every word of every course: no leaks, fair wrong answers, order, "known" against mastered
    PLAYWRIGHT=… node --test tests/qa/vocab/app.test.mjs   # the real app at phone size (SHOTS=/folder saves pictures)

`PART=1/2` and `PART=2/2` split the engine test over two runs. Accounts are made up and every `/api/*` call is answered by the test,
so nothing reaches the live site or ElevenLabs. Not covered: real phones, the real Telegram app.
