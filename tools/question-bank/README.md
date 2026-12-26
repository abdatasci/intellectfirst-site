# The IF question bank

Original questions for the games, made for this site. `src/*.txt` is the source, `build.mjs` checks it and writes `live/bank/<level>.json`.

    node tools/question-bank/build.mjs            # check and build (add --stamp after writing new lines: it gives them ids)
    node tools/question-bank/audit.mjs            # counts and repeats in the older lists, live/banks.json
    node tests/qa/question-bank/select.test.mjs   # 60 matches in a row for every level, fairness, reload, history (1 second)

An id such as `b1-g-0157` is given once and never changed or used again: the history on the phones depends on it. The source format is at the top of `build.mjs`.
Every item has a level, skill (g grammar, v vocabulary, c everyday English and mission clues, r reading, l listening), syllabus point (`u`), topic (`t`) and
difficulty (`d` 1-3, an estimate by the writer, not measured with students). The build stops on: a repeated question, a repeated or empty answer, a missing id or tag.
Items that are too alike get the same likeness group (`c`) and never meet in one match. Likeness is measured by shared words, not by meaning.

## Using it in a game

    <script src="/live/bank/select.js?v=1"></script>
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
Listening items are not played in any game yet; the ones marked `S|` still need a recording.

Browser tests, after `node scripts/build.mjs`: `tests/qa/question-bank/live.test.mjs <classic|timed|other>` and `arena.test.mjs <duel|chess|kart>`.
