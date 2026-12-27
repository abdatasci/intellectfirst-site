# Points, streak and coupons: contract for the IF apps (version 1)

Status: **test versions only**. On the live site every request answers 404 and an app shows nothing. No terms are agreed: percentages, points and
limits come from settings that are off by default. Numbers in tests are invented.

## For the student app

Load `/app/rewards/client.js` and ask for one thing:

```js
const r = await IFRewards().me();
// r.state: 'ok' | 'off' | 'signed-out' | 'none' | 'error'
```

| state | the app shows |
|---|---|
| `ok` | the points and the streak from `r.data` |
| `off` | nothing (live site today, or another contract version) |
| `signed-out` | the usual sign-in, nothing about points |
| `none` | nothing: guests, parents, staff and free accounts have no wallet |
| `error` | nothing, or "could not load"; never an old or a guessed number |

`r.data`:

```
active   true|false: does the wallet count at the moment? false: show nothing about earning points
contract 1, today 'YYYY-MM-DD' (Kostanay, the server's clock), learner { name }
points   { balance, today, dayMax, meaning: 'practice' }
streak   { days, today: true|false, best, week: [{ day, done } × 7] }
practice [ids of server-marked rounds]; empty while they pay nothing
tasks    [{ id, app, title, kind: 'lesson'|'game', done, reviews, reviewFrom, points }]   points: what a pass would add now, before the daily limit
bonus    [{ days, points, got }]
money    false → stop here. No value, coupon or invoice may be shown or promised.
```

Only when `money` is true: `points.onHold`, `points.used`, `tiers`, `couponDays`, `invoices`, `requests`.

Rules for every app:

1. IF English, IF Kids, IELTS and IF Games call the same route and get the same wallet and streak. No app keeps its own copy or adds to it.
2. XP, arcade coins and the streak in the browser (`ifx.v1`, `ifp:p:*`) stay as they are, under another name ("XP on this device"). Never add them to
   the balance, never send them to the server, never convert them.
3. The app never says who the student is. The server reads the sign-in. A request whose address contains `as`, `uid`, `sid`, `student`, `who`, `w`,
   `token`, `role` or similar is refused with 400 `identity`, so a page cannot come to depend on it.
4. The app never sends points, scores, events, days or amounts. There is no route for them; extra fields are ignored.
5. Made-up people exist only in `/app/rewards/test/` (header `X-IF-Demo`, a signed token that works in one deploy). Do not copy that code into an app.

### Routes of the student

| Route | Body | Answer or error |
|---|---|---|
| `GET me` | | above |
| `POST sync` | `{}` | `{ added, more }`; repeat while `more`. `client.me()` does this |
| `GET history` | | the last 50 entries |
| `POST practice/start` | `{ set }` | questions and a single-use `ticket`; `rest` after the daily number of rounds |
| `POST practice/finish` | `{ ticket, answers }` | `{ right, of, pct, counted }`; `fast`, `late`, `used`, `ticket` |
| `POST task/start` | `{ task }` | mixed questions and a single-use `ticket`; `rest`, `task` |
| `POST task/finish` | `{ ticket, answers }` | `{ right, of, passed, points, bonus }`; `fast`, `late`, `used`, `ticket`. Never which answers were wrong |
| `POST pilot/join`, `pilot/leave` | `{}` | `{ joined }`; `pilot-full`, `restricted`, `redemption-off` |
| `POST request` | `{ tier, invoice, key }` | the request; `points`, `month-used`, `no-stack`, `not-renewal`, `period`, `invoice`, `restricted`, `redemption-off` |
| `POST cancel` | `{ id }` | the request |
| `POST coupon/use` | `{ code, invoice }` | the request; `used`, `expired`, `no-stack`, `invoice-closed`, `invoice-issued`, `too-late`, `invoice-write` (nothing changed, try again) |

`key` is a random text made once per form, so that a repeated send is the same request.

## The rules for points (set by the director for test versions, 28 December 2026)

| What | Points | How often |
|---|---|---|
| A lesson finished for the first time, with mastery | 10 | once per student and lesson, on any device |
| A spaced review of a finished lesson, with mastery | 5 | 1, 3, 7, 14 and 30 days after the step before, each step once |
| A learning game finished with mastery | 5 | once per game round; winning, speed and coins in the game do not count |
| 7 days in a row / 30 days in a row | 20 / 50 | each once per student, outside the daily limit |

At most 20 points a day without the bonuses. Signing in, being present, homework, tests and doing a rewarded thing again pay nothing. A day counts for the
streak when something on this list was done that day. IELTS lessons follow the same rules; nothing here reads or changes a band. The numbers are in `rules.mjs`.

Chosen by Claude and still to be confirmed: mastery is 80% (4 of 5), the days between reviews, a game round pays once ever and has no reviews, ten tries a
day, and a lesson finished after the daily limit gets no points later. A teacher can take a lesson back; reviews and bonuses built on it go too.

**The questions in `tasks.mjs` are made up and public**, so they may never count for a real student. A real lesson needs its own check, kept outside this repository.

## What counts

The list is `netlify/lib/rewards/sources.mjs`; anything not in it, or marked `blocked`, pays nothing.

| Source | Event | State |
|---|---|---|
| Lesson check | `check:<lesson>` | ready: set, mixed and marked by the server. **Pays** |
| Spaced review | `review:<lesson>:<step>` | ready: the same check when it is due. **Pays** |
| Game round | `game:<round>` | ready: its questions, marked by the server. **Pays** |
| Lesson | `lesson:<group>:<day>` | ready: the teacher marks the register |
| Homework | `homework:<id>` | ready: the teacher checked it |
| Test Centre | `test:<code>` | ready: `testcentre.mjs` checks the Test Centre's own records, see below |
| IELTS writing | `ielts:writing:<task>` | ready with a teacher's confirmation, which the IELTS teacher view does not have yet |
| Practice rounds | `practice:<set>:<day>` | ready: set and marked by the server |
| IELTS reading, listening | | blocked: the page sends the score |
| IELTS speaking | | blocked: the page sends the text |
| IELTS vocabulary, app lessons, video courses, minutes | | blocked: reported by the page |
| Arcade, IF Live, IF Arena, IF Kart, adventures | | blocked: the browser decides the result |
| IF Live challenges (PR 236) | | blocked: judged on its server, but a pilot in a separate test store |

Opening a game, a lesson or an embedded page is not an event. To unblock a source, its server has to set the task, mark it, tie it to the
signed-in account and keep an id that never changes; then it is added to the list with a test.

"Ready" means that the proof is good enough; only the rows with **Pays** have points today. It means tested on made-up records of the same shape. No real record is read yet.

### Test Centre: the worked example

`netlify/lib/rewards/testcentre.mjs` reads a test, its results and the student's list of tests, and answers "finished" or a reason. It has no way to
write. It says yes only when all of this is true:

| Check | Reason when not |
|---|---|
| the test was made by staff | `not-by-staff` |
| the result belongs to an account of this student, and it is their first one, on any of their accounts | `not-taken` |
| nobody without a known account sent the test before (the right answers are shown after sending) | `answers-known` |
| the times are readable, after the test was made and not in the future | `test-date`, `result-date` |
| marking the kept answers again gives the same marks as were kept | `mismatch`, `key` |
| at least 5 questions with options; writing marked by an AI is left out | `too-short` |
| at least half of them right | `below-pass` |

The event is `test:<code>`, on the Kostanay day of the result. It pays once, whatever the number of devices or tries. If the record stops matching later,
the points go back. Its tests also run it on records written by the real `tests-api.mjs`, so a change of shape there is noticed.

Before it may read real tests: (1) the Test Centre must keep the right answers back until the teacher closes the test, or give every student different
questions, because a classmate who finishes first can pass them on; (2) taking a test that counts must need a sign-in; (3) all accounts of a student must
be linked to one school record; (4) a start time should be kept. (1), (2) and (4) change the live Test Centre and need the director's approval.

### The way for the other activities

Every activity needs the same five things. Whoever connects one adds a small file like `testcentre.mjs`, a line in `sources.mjs` and the same tests.

1. **Set by the server**: which task, for whom, when. The key is not sent.
2. **Done by a signed-in student** with a school record; nothing is taken from the address, a form field or browser storage.
3. **Marked by the server** from the kept answers, or confirmed by a named teacher. A score that a page sends is never used.
4. **A permanent event id** of task and student, so that a repeat, a second device or a new attempt pays nothing.
5. **Kept records** (answers, time, who confirmed), so that the check can be made again and points can go back.

| Activity | What is missing | Event | Size |
|---|---|---|---|
| IELTS writing | a "confirmed by" name and time from the teacher view (3) | `ielts:writing:<task>` | small |
| IELTS vocabulary | rounds set and marked by the server, as in `practice.mjs` (1, 3) | `ielts:vocab:<set>:<day>` | small |
| App lessons (English, Kids) | a short check at the end of a lesson, as in `practice.mjs`; XP stays local (1, 3) | `app:<course>:<lesson>` | medium |
| Video courses | the quiz marked on the server; watching never counts (1, 3) | `video:<course>:<unit>` | medium |
| IELTS reading, listening | the key taken out of the page, answers sent and marked on the server (1, 3, 5) | `ielts:<skill>:<test>` | medium |
| IELTS speaking | the recording kept and confirmed by a teacher (3, 5) | `ielts:speaking:<task>` | medium |
| IF Live challenges (PR 236) | its server judges already; needs approval of the pilot, a final record that can be read, school accounts (2, 5) | `challenge:<match>` | medium |
| IF Live in class | answers checked on the server, players tied to accounts, not names (1, 2, 3) | `live:<session>` | large |
| Adventures, IF Kart, arcade | only a question round set and marked by the server can count; speed, coins and wins never (1, 3) | `round:<game>:<set>:<day>` | large |
| IF Arena | moves checked on the server, both players signed in; two friends could still agree who wins, so finishing may count, winning may not (2, 3) | `arena:<match>` | large |
| Study time | not planned: an open page proves nothing | | |

Suggested order: IELTS writing, Test Centre, IELTS vocabulary, app lessons, then IELTS reading and listening. New events share the daily and monthly limits.

## The start date

Nothing counts until a start is set (`start.mjs`). There is no start by default, no setting that begins one, and no route for real accounts.

- The start is now or later, by the server's clock. Once it has passed, it cannot be moved.
- Only what happens after it counts. With an exact time (practice, tests): from that moment. With only a day (lessons, homework): from the next full day in
  Kostanay, because nobody can tell whether a lesson on the day of the start was before it.
- While the wallet is switched off nothing is added, requested, checked, approved or used, and that time never counts later. Corrections still take points
  back, and a request can still be refused or cancelled.
- Stop is always written down, also when nothing is on, so that a start whose answer was lost cannot arrive afterwards.
- A record that changes its time or day is checked against the start again. An essay belongs to its day in Kostanay.
- A test world can "rehearse": pretend that it began long ago, because its made-up lessons lie in the past. That works in a test world only.

## From points to a discount

```
new → waiting → checked → approved → applying → applied → returned
        (student)  (manager)  (director: coupon)  (student uses it)   (invoice cancelled or refunded)
refused / cancelled / expired: possible until the coupon is used; the points come back
applied → returned also when used points were taken back while the invoice was still a draft
```

- Points go on hold with the request and are used only after the invoice has the discount.
- One coupon, one student, one month, one renewal invoice, one time. One discount per student per month. No adding up with any other discount.
- The person who checks and the person who approves must be different.
- The amount is worked out on the server from the fee on the invoice, never above what was approved.
- Rules changed before approval: the request has to be made again. After approval: the coupon keeps what was approved. Switched off: nothing can be used.
- The storage has no transaction over several records. The request is locked first (`applying`, with an attempt number), then the invoice, then the
  wallet. The invoice decides. A failed write is rolled back, and the failed attempt can never be written later: it is closed on the invoice before the
  coupon is free again. One attempt has a time limit (`applyMinutes`); after it the student's next step or **Repair** closes it. Neither of them ever
  writes a discount: they only finish one that is on the invoice already, or free the coupon. A try never lasts longer than the coupon. **Check the books** compares wallets, requests, invoices and the monthly total.
- Invoices go draft → issued → paid → refunded. A coupon goes on or off a draft only. Leaving the draft seals amount, discount and total; **Check the
  books** finds any later change. The marks are read again just before an invoice is issued.
- Used points are taken back when a mark is corrected. A changed mark is one entry (`adjust`) with the difference, so nobody sees the wallet between "taken
  back" and "given again". A coupon comes off only after the student's records have just been read to the end. If the balance and the points on hold no longer cover them, coupons are taken off drafts, the newest
  first, and the academy's monthly promise becomes free. An issued invoice stays: the balance stays below zero and blocks new requests.
- The discount is a multiple of `roundStep`, rounded `down` or to the `nearest`, never above the limit. A coupon keeps the rounding it was approved with.
- An approval that stopped half way keeps its place in the monthly limit until somebody approves again or refuses. The check names it.
- A full cancellation or refund gives the points back once. A part refund is left to a person.

### A small group with a fixed value for each point

A second kind of money settings, `mode: 'coins'`, off like the first: `perCoin`, `minPoints`, `maxTenge` per student and month, `academyMonthMax`, `maxStudents`,
`couponDays`, `applyMinutes`. The numbers belong in a private setting, never in this repository. Everything above stays true, and in addition:

- A student has to join. The number of places is limited; a place that was used stays used until the end of the month. Leaving stops new requests and approvals.
- **No approval without a budget.** The director writes down the checked profit of the last closed month and the amount for discounts. A loss, or an amount above
  the profit, is refused. The limit of a month is the smaller one of the budget and `academyMonthMax`. The code cannot check the profit itself.
- The discount is all or nothing: when the fee is smaller, the coupon is refused and stays free. No cash, no passing on to another student, no adding up.

## What billing must offer before this can be real

`netlify/lib/rewards/invoices.mjs` is a made-up stand-in in its own test store. The real payments are one shared document that several functions read
and write back whole, without a check for changes in between. Two of them saving at the same moment can lose a discount or a payment, so coupons must not
be connected to it as it is. Needed:

1. one record per student and month (or compare-and-swap for every writer of payments);
2. a permanent invoice id, a status (draft, issued, paid, cancelled, refunded) and a mark for renewals;
3. a separate field for this discount, which the monthly job never copies forward and receipts show on its own line;
4. every way of changing a fee, discount, refund or cancellation going through the same checks.

## From the first version to this one: nothing to run

There is no migration script, and none is needed. A record without the new fields is read as it is and never rewritten:

| Old record | What it means now |
|---|---|
| no start date | off: nothing is added, asked, approved or used |
| money settings without `roundStep`, `roundMode`, `applyMinutes` | off, not guessed |
| an invoice with status `open` | takes no coupon, because nobody knows whether the family has seen it; a person can still mark it paid or cancelled |
| an old request or coupon | readable, its signature and amount stay valid; usable only after a start and only on a draft |

The test compares every record byte for byte before and after reading, syncing, checking and repairing.

**A store for real accounts must start empty.** Points that a test store collected before a start date existed stay in it, and a start does not remove them.

**Going back to the first version** is safe only when both are true: no coupon is approved, being used or on an invoice, and the functions of this version no
longer run. The first version does not know drafts, issued invoices, the start date or the `adjust` entry: it refuses coupons approved here (`integrity`)
and would count records of the last 45 days although the wallet is stopped. Better: stop, and repair forwards.

## Known limits, accepted for the test version

- The seal of an invoice covers amount, discount and total, not its status or the name of the test world.
- Two tries of one test kept with exactly the same time are ordered by their random ids.
- The signing key of the test version lies beside the data. It shows mistakes, not an attacker who can write to the store (see 3 below).
- Anybody who can open a test version can enter as any made-up person, the director included.
- Points cut by the daily or monthly limit are not added later when room appears.

## Still to be shown before anything real

These cannot be answered by tests on one computer. None is done, and each needs the director's approval.

**Storage**
1. The same checks against real Netlify Blobs, in a store made only for this and with made-up records: does the service compare and write in one step when
   several functions write at the same moment, does every read bring a version, how old can a list be.
2. The time one step takes there. The client waits 5 seconds before it repeats a lost request, up to 5 times; a function can be stopped before that. `applyMinutes`
   must be longer than the longest function.
3. A store for the live site, a signing key kept outside that store, a copy to restore from, and a practised restore.
4. Repair and the check of the books on a schedule, and who is told when they find something.

**Supervised trial**
5. Billing with drafts, issued invoices and one record per student and month (below). Today's payments have none of these.
6. School sign-in connected (`identity.mjs`), with two different people for the check and the approval.
7. Real lesson checks and game rounds with unpublished questions, and only sources that are ready, read from the real register without writing to it.
8. All money settings and the start date set by the director, in writing; a named person who watches; a way to stop (it exists) and to tell families.
9. A dry run beside the real invoices that writes no discount, compared by hand.
10. A security review.
