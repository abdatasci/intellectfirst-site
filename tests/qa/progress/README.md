# Practice points and streak in My progress
`practicePanel()` in `app/ifx.js` shows the points (XP), today's goal, stars and the last seven days. It only reads what the app already keeps for the learner:
no new record, no request, no coins, no money. The numbers behind it (`S.xp`, `visibleStreak()`) are unchanged.

    node scripts/build.mjs        # do not commit netlify/lib/public-kb.json
    PLAYWRIGHT=… CHROME=… OUT=/tmp/shots node tests/qa/progress/progress.test.mjs

To take it back: revert the commit. Nothing is stored, so nothing has to be converted.
