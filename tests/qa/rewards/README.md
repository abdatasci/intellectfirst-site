# Reward wallet (test version)

Runs only on test versions, with made-up people and a store that belongs to that one deploy. On the live site `/api/rewards/*` answers 404 "off".
The money settings are off by default. No real discount, payment, receipt or message can be reached from this code.

Contract for the apps, states and open points: `netlify/lib/rewards/CONTRACT.md`.

Everything is off until the made-up director of a test world presses a start button; see "The start date" in the contract.

Try it: `/app/rewards/test/` on a test version. Director → Rehearse. The made-up person is kept in the browser tab, never in the address. To try a discount: Teacher → add
made-up lessons; Director → type invented money settings (kept in that one test); Student → ask; Manager → check; Director → approve; Student → use.

    npm install
    node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/server.test.mjs    # about 30 seconds; REWARDS_TRY_TERMS='{…}' for other settings
    node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/two-step.test.mjs  # start date, time limit, issued invoices, coupons taken off drafts, rounding, old records; ROUNDS=250 for more random rounds
    node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/review.test.mjs    # every fault the independent review of 27 Dec 2026 found
    node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/boundary.test.mjs  # school records and old invoices stay byte for byte, repeats count once, everybody at once; ROUNDS=120
    REWARDS_RULES=default node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/rules.test.mjs    # the rules of 28 Dec 2026: lessons, reviews, games, daily limit, streak bonuses, small group, budget; ROUNDS=40
    node tests/qa/rewards/storage.test.mjs                                            # the real @netlify/blobs client against a stand-in on this computer; about 35 seconds
    node --import ./tests/qa/investor-access/register.mjs tests/qa/rewards/testcentre.test.mjs    # the Test Centre check, also on records of the real tests-api.mjs
    node scripts/build.mjs                                                            # do not commit netlify/lib/public-kb.json
    REWARDS_RULES=default PLAYWRIGHT=… CHROME=… OUT=/tmp/shots node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/pages-rules.test.mjs    # no build needed
    PLAYWRIGHT=… CHROME=… OUT=/tmp/shots node --import ./tests/qa/rewards/register.mjs tests/qa/rewards/pages.test.mjs

The older tests run with the invented points in `placeholder.mjs`, so that a decision about points does not rewrite them. `REWARDS_RULES=default` runs with the real rules.

`storage.test.mjs` does not start when Netlify settings are present, refuses every address except this computer, and keeps all records in memory. It shows how the
client behaves (versions, conditions, repeats, pages of a list) and how the wallet deals with it. It does not show that the real service behaves like the stand-in: see
"Still to be shown" in the contract. Two facts to remember about the client: without a version it writes unconditionally, and after a lost answer it repeats and then
reports "not written" although it was.

In `netlify/lib/rewards/`: `start.mjs` the start date · `rules.mjs` points, limits, money settings (off unless complete; numbers in the tests are invented) · `sources.mjs` what may pay, and why
the rest may not · `ledger.mjs` one numbered, signed list of entries per student, and the streak · `redeem.mjs` request, coupon, repair, reconciliation ·
`invoices.mjs` made-up invoices in a second test store · `identity.mjs` the rule for real accounts (not connected) · `practice.mjs` single-use tickets ·
`testcentre.mjs` the check of a finished Test Centre test · `tasks.mjs` lesson checks, reviews and game rounds (made-up questions) · `pilot.mjs` the small group and its budget ·
`demo.mjs` made-up people · `store.mjs` test storage only.

`practicePanel()` in `app/ifx.js` shows practice points and streak of this device in My progress. It reads the old scores and never changes them.

Before any launch, each needing the director's approval: agreed terms, billing as described in the contract, a live store, sign-in with school accounts, reading
the real register, homework and tests, a signing key kept outside the store, and a security review.
