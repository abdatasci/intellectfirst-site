# IELTS packages: 8 lessons of 90 minutes (director, 27 Dec 2026)

    node --import ./tests/qa/payments/register.mjs tests/qa/ielts-package/run.mjs

Made-up people, dates and amounts; storage in memory; the clock is fixed at 27 December 2026; no network. Rule: `netlify/lib/pkgsize.mjs`.

- **On release nothing moves:** an IELTS package that started before 1 January 2027 is still counted as it was (12, or the size saved on the group).
- **From then on** every IELTS package is 8 lessons, and the rest of a month is fee ÷ 8 × lessons.
- **A running package** switches to 8 only when the group is saved with `pkg: 8` **and** the right package start (`ps`). `pkg: 8` alone, with the old
  start, gives wrong payment dates (the test shows it).
- Payments and attendance are never written. Payment rows that exist keep their amounts: a part-month row made with the old rule is corrected by hand.
- IF Admin's own page is locked and has its own default; it reads `pkg` from the group, so save `pkg: 8` there for new packages as well (not checked here).

Also here: a lesson taken off by a school break and brought back in the calendar is a normal lesson again (clock-in, reminders), with no attendance marked.
