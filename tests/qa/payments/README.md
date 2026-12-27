# Saving tuition payments

All payments are one document (`c/payments`). `netlify/lib/paybook.mjs` is the only file that writes it: it saves only if nobody saved in between, works the
change out again if somebody did, does a change with an id once, and refuses one that is based on old numbers.

    node --import ./tests/qa/payments/register.mjs tests/qa/payments/payments.test.mjs
    PLAYWRIGHT=… CHROME=… node --import ./tests/qa/payments/register.mjs tests/qa/payments/page.test.mjs

Made-up people and amounts, storage in memory, no network.

| Writer | Id (done once) | Refused when |
|---|---|---|
| IF Admin page, `PUT/DELETE doc/payments/<month>` `{ seen, doc }` | sending the same save again changes nothing | a row this person changed is no longer as the page had it (409), or `seen` is missing (428) |
| The same route with the sync key | as above | as above. **A plain month without `seen` no longer works** |
| Assistant, `ai/apply` `{ ops, seen, key }` | `ai:<key>` | a payment changed since the proposal, `seen` missing |
| `ai/undo` | undone once | a payment changed after it; then nothing is undone |
| `restore` `{ collections, seenPayments }` | | payments changed since the question; the backup copy holds exactly what is replaced |
| Kaspi invoice | `kaspi:<invoice>` | |
| Receipt or cash confirmed | `receipt:<id>` | |
| Bot: payment, typed amount, fee, note | `bot:<chat>:<message>:<button>`, `note:`, `fee:`, `feenote:` | "the full amount" when the open amount has just changed |
| Bot: undo | | the payment was changed after it |
| Quiet correction | `already` | the row changed since it was checked |
| Daily rows | only adds missing rows | |

Errors: `payment-stale` 409, `payment-reload` 428, `payment-busy` and `payment-unsure` 503 (`unsure`: the storage did not answer, look before entering it again).

Data: a row can have one new field, `ops` (the last 40 ids). Nothing else changes, and there is no migration. Older code ignores the field, so going back is
a normal revert. Do not use the assistant's Undo across a release or a revert: the new code refuses undo records of the old one, and the old code would undo
everything except the payment.
