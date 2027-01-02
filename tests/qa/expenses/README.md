# Saving expenses, salaries and the school ledger

Each is one document (`c/expenses`, `salpaid/<month>`, `finance`). `netlify/lib/expbook.mjs` is the only file that writes them, in the way of `paybook.mjs`: saved only
if nobody saved in between, otherwise worked out again on the newest document.

    node --import ./tests/qa/payments/register.mjs tests/qa/expenses/expenses.test.mjs
    PLAYWRIGHT=… CHROME=… node --import ./tests/qa/payments/register.mjs tests/qa/expenses/page.test.mjs
    node --import ./tests/qa/payments/register.mjs tests/qa/expenses/before.mjs     # ten everyday situations; with the old netlify/ folder and OLD=1 all ten go wrong

Made-up people and amounts, storage in memory, no network. Nothing here has run on real Netlify storage.

| Writer | Saved once by | Refused when |
|---|---|---|
| IF Admin page, `PUT/DELETE doc/expenses/<month>` `{ seen, doc }` | sending the same save again changes nothing | the same expense was changed by somebody else (409), `seen` is missing (428). **A plain month without `seen` no longer works, with the sync key too** |
| Manager's form | `key` of the filled-in form | 20 a day, counted in the saved list inside the save |
| Bot: add an expense | the entry being added | |
| Bot: pay a salary | message, button and what was paid before | another payout to this person was saved meanwhile |
| Assistant `ai/apply` | `ai:<key>:<number>` | |
| Undo (bot, salary, assistant) | | the expense was changed after it was saved; then nothing is undone |
| `restore` | | never; what was saved since the backup copy goes to `backup/…-expenses` |

Data: an expense can have one new field, `op`; a payout `op` and `item`. No migration. Older code ignores them, so going back is a normal revert. Do not use the
assistant's or the bot's Undo across a release or a revert. IF Admin pages that are open during the release must be reloaded once.

Still saved the old way: attendance, students, groups, receipt list and numbers, website classes; the assistant's Undo puts back whole lists of students, groups and attendance.
