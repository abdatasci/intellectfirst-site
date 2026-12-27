# Who sees the right answers in the Test Centre

For tests made in the Test Centre (`/tests/`, `netlify/functions/tests-api.mjs`). Made-up people, storage in memory, no network.

    node --import ./tests/qa/test-answers/register.mjs tests/qa/test-answers/answers.test.mjs
    node scripts/build.mjs && PLAYWRIGHT=… CHROME=… node --import ./tests/qa/test-answers/register.mjs tests/qa/test-answers/page.test.mjs

| Who | After sending a test | Key page, results list |
|---|---|---|
| No account | score, marking of their own writing | refused |
| Signed in | also advice, and the right answer and explanation of each question they answered | refused |
| The person who made the test, teachers, managers | everything | everything |

Saved results, scores, the clock, the school record and what teachers see are unchanged.

Not covered: the ready-made course tests (`/a/*-tests/`) are marked in the browser, so their keys are in the page source.
