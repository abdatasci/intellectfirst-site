# Reward wallet (test version)

Runs only on test versions, with made-up people and a store that belongs to that one deploy. On the live site `/api/rewards/*` answers 404 "off".
The money settings are off by default. No real discount, payment, receipt or message can be reached from this code.

Try it: `/app/rewards/test/` on a test version. `?w=<6–12 letters or digits>` keeps one set of made-up people.

    npm install
    node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/server.test.mjs    # abuse, several devices, duplicates, crashes, reconciliation
    node scripts/build.mjs                                                            # do not commit netlify/lib/public-kb.json
    PLAYWRIGHT=… CHROME=… OUT=/tmp/shots node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/pages.test.mjs

- `netlify/lib/rewards/rules.mjs`: what earns points, limits, money settings (`REWARDS_TEST_TERMS`, off unless complete; the numbers in the tests are invented).
- `ledger.mjs`: one numbered, signed list of entries per student; entries are only added. `redeem.mjs`: ask → manager checks → director decides.
- `practice.mjs`: single-use tickets marked by the server. `demo.mjs`: made-up people and records. `store.mjs`: test storage only.
- `practicePanel()` in `app/ifx.js`: practice points and streak in My progress. It reads the old scores and never changes them.

Before any launch, each needing the director's approval: real terms, a live store, sign-in with school accounts, reading the real register and
homework, a signing key kept outside the store, a separate field for this credit in payments (the monthly job copies a whole discount forward
when its note says "permanent" or "loyalty"), and a security review.
