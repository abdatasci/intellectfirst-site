# The IF question bank

Original questions for the games, made for this site. `src/*.txt` is the source, `build.mjs` checks it and writes `live/bank/<level>.json`.

    node tools/question-bank/build.mjs            # check and build (add --stamp after writing new lines: it gives them ids)
    node tools/question-bank/audit.mjs            # counts and repeats in the older lists, live/banks.json
    node tests/qa/question-bank/select.test.mjs   # 60 matches in a row for every level, fairness, reload, history (1 second)

An id such as `b1-g-0157` is given once and never changed or used again: the history on the phones depends on it. The source format is at the top of `build.mjs`.
Every item has a level, skill (g grammar, v vocabulary, c everyday English and mission clues, r reading, l listening), syllabus point (`u`), topic (`t`) and
difficulty (`d` 1-3, an estimate by the writer, not measured with students). The build stops on: a repeated question, a repeated or empty answer, a missing id or tag.
Items that are too alike get the same likeness group (`c`) and never meet in one match. `build.mjs` compares words;
`meaning.py` compares meaning (all-MiniLM-L6-v2, on your own computer) and saves the close pairs in `src/likeness.json`. The build refuses two questions that say nearly the same
thing, and says so when questions changed after the last check by meaning:

    node tools/question-bank/build.mjs; python3 tools/question-bank/meaning.py <folder>; node tools/question-bank/build.mjs

`<folder>` holds `model.onnx` and `tokenizer.json`, from https://chroma-onnx-models.s3.amazonaws.com/all-MiniLM-L6-v2/onnx.tar.gz (`pip install onnxruntime tokenizers numpy`).

## Using it in a game

    <script src="/live/bank/select.js?v=2"></script>
    const pool = IFBank.filter(await IFBank.load(['B1']), { skills: ['g', 'v', 'c'] });          // Heist clues: items with m === 'heist'
    const m = IFBank.pick({ pool, n: 10, seed: matchId, now: startedAt, history: [historyA, historyB] });
    m.qs   // [{ id, p, o, a, x, k, … }]  p question, o answers, a index of the right one, x explanation
    m.ids  // keep these with the match

- `pick` is pure: the same input gives the same questions and answer places on every device or on the server. Do it once per match and share the result.
- `history` is `{ id: [last asked, times] }`, one per player or per class. New questions come first, then those rested for 14 days, then the oldest.
- After a reload use `IFBank.restore(pool, m.ids, seed)`. When a question has really been asked: `history = IFBank.trim(IFBank.mark(history, ids, startedAt), 3000)`.
- `IFBank.order(n, seed, player, 6)` gives neighbours a different order, but after every six questions all have had the same six.
- Node: `import '…/live/bank/select.js'`, then `globalThis.IFBank`; read the level file and pass it through `IFBank.unpack`.
- Small games can use `/live/bank/quick.js` (`IFQuick.get`, `IFQuick.mark`), which keeps the history on the device.

## Where it is used

IF Live with "General English" (`live/bank/bridge.js`), IF Arena (Word Duel, Quiz Chess, party games) and IF Kart, where it is mixed with the picture questions.
Not changed: book vocabulary, grammar sets, Young Learners books, PET, teachers' own questions, the Test Centre, Block Quest and games with their own story content.

## Listening

- `P|` lines use a recording that is already published on the site (`listen/audio/`, 30 seconds at most). Only these can be played: `IFBank.plays(q)`, file `q.r.f`, seconds `q.r.n`.
- `IFBank.filter` leaves every listening question out unless the game passes `audio: true`. Do that only if everybody hears the recording at the same time or has their own player.
- IF Live plays them in Classic mode, on the teacher's screen: 4 seconds to read, the recording, then the whole time to answer. The recording does not count in the points.
- `S|` lines still need a recording, `A|` lines have one in the private library. Both stay out of every game.

The app start never loads the bank; a level is one file (about 25 KB compressed), fetched when a game with that level starts, or when a teacher chooses it. `tests/qa/question-bank/load.test.mjs` checks this, and play without internet.

Browser tests, after `node scripts/build.mjs`: `tests/qa/question-bank/live.test.mjs <classic|timed|listen|other>` and `arena.test.mjs <duel|chess|kart>`.
