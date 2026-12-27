# Silent correction of a paid amount

For a payment that was typed too high: the right money came in, the number in IF Admin was wrong. The director opens `/me/ifadmin/correct.html`, checks the
row, writes the reason and saves. Code: `netlify/lib/paycorrect.mjs`, route `GET/POST /api/ifadmin/receipt/silent-correct`.

    node --import ./tests/qa/payments/register.mjs tests/qa/receipt-correction/correction.test.mjs
    PLAYWRIGHT=… CHROME=… node --import ./tests/qa/payments/register.mjs tests/qa/receipt-correction/page.test.mjs

Made-up people and amounts, storage in memory, no network.

- **Needs** `netlify/lib/paybook.mjs` (draft PR 245, "never save over somebody else's change"). Release that first.
- **Who:** the director's own signed-in account. Everybody else gets 401 or 403, and so does the sync key.
- **What changes:** `paid` in one row, plus an audit entry (old, new, who, when, why). Fee, status, payment date, method, note and other rows stay.
- **Receipts:** the old one stays in the list as superseded, with its PDF; one corrected internal receipt with the same payment date and method replaces it.
- **Refused:** anything changed since the page was read; not exactly one valid receipt; receipt and row differ; the new amount is not the fee less the
  discount, or not lower. The fee is never changed here.
- **All or nothing:** the storage cannot save three documents together. The correction is noted first (`rcpt/fix/…`), and while the note exists `settle()`
  sends nothing for that row. The payment row is saved last and decides. A repeat or the 15-minute check completes it or puts it back.
  After an unclear storage failure, a put-back row or receipt can keep an internal mark (`undone…`); it has no effect on amounts.
- **Messages:** none. The file has no way to send. A person can still send the new receipt by hand with the bot's "send again" button.
- **Also changed in `payreceipt.mjs`:** the receipt list and the receipt numbers are saved only if nobody saved in between. Ordinary receipts are sent as before.
