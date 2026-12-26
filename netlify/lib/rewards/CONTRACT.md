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
contract 1, today 'YYYY-MM-DD' (Kostanay, the server's clock), learner { name }
points   { balance, today, dayMax, meaning: 'practice' }
streak   { days, today: true|false, best, week: [{ day, done } × 7] }
practice [ids of server-marked rounds]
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
| `POST request` | `{ tier, invoice, key }` | the request; `points`, `month-used`, `no-stack`, `not-renewal`, `period`, `invoice`, `restricted`, `redemption-off` |
| `POST cancel` | `{ id }` | the request |
| `POST coupon/use` | `{ code, invoice }` | the request; `used`, `expired`, `no-stack`, `invoice-closed`, `invoice-write` (nothing changed, try again) |

`key` is a random text made once per form, so that a repeated send is the same request.

## What counts

The list is `netlify/lib/rewards/sources.mjs`; anything not in it, or marked `blocked`, pays nothing.

| Source | Event | State |
|---|---|---|
| Lesson | `lesson:<group>:<day>` | ready: the teacher marks the register |
| Homework | `homework:<id>` | ready: the teacher checked it |
| Test Centre | `test:<code>` | ready: made by staff, marked on the server, signed in, first attempt |
| IELTS writing | `ielts:writing:<task>` | ready with a teacher's confirmation, which the IELTS teacher view does not have yet |
| Practice rounds | `practice:<set>:<day>` | ready: set and marked by the server |
| IELTS reading, listening | | blocked: the page sends the score |
| IELTS speaking | | blocked: the page sends the text |
| IELTS vocabulary, app lessons, video courses, minutes | | blocked: reported by the page |
| Arcade, IF Live, IF Arena, IF Kart, adventures | | blocked: the browser decides the result |
| IF Live challenges (PR 236) | | blocked: judged on its server, but a pilot in a separate test store |

Opening a game, a lesson or an embedded page is not an event. To unblock a source, its server has to set the task, mark it, tie it to the
signed-in account and keep an id that never changes; then it is added to the list with a test.

"Ready" means tested on made-up records of the same shape. No real record is read yet.

## From points to a discount

```
new → waiting → checked → approved → applying → applied → returned
        (student)  (manager)  (director: coupon)  (student uses it)   (invoice cancelled or refunded)
refused / cancelled / expired: possible until the coupon is used; the points come back
```

- Points go on hold with the request and are used only after the invoice has the discount.
- One coupon, one student, one month, one renewal invoice, one time. One discount per student per month. No adding up with any other discount.
- The person who checks and the person who approves must be different.
- The amount is worked out on the server from the fee on the invoice, never above what was approved.
- Rules changed before approval: the request has to be made again. After approval: the coupon keeps what was approved. Switched off: nothing can be used.
- The storage has no transaction over several records. The request is locked first (`applying`, with an attempt number), then the invoice, then the
  wallet. A failed write is rolled back, and the failed attempt can never be written later. If the storage is down, the coupon stays locked until the next
  try or **Repair**. **Check the books** compares wallets, requests, invoices and the monthly total.
- A full cancellation or refund gives the points back once. A part refund is left to a person.

## What billing must offer before this can be real

`netlify/lib/rewards/invoices.mjs` is a made-up stand-in in its own test store. The real payments are one shared document that several functions read
and write back whole, without a check for changes in between. Two of them saving at the same moment can lose a discount or a payment, so coupons must not
be connected to it as it is. Needed:

1. one record per student and month (or compare-and-swap for every writer of payments);
2. a permanent invoice id, a status (open, paid, cancelled, refunded) and a mark for renewals;
3. a separate field for this discount, which the monthly job never copies forward and receipts show on its own line;
4. every way of changing a fee, discount, refund or cancellation going through the same checks.
