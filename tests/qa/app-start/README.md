# IF App start
- `scripts/app-split.mjs` runs at the end of every build. It turns the six app pages into two compressed packs (`core`, and `outline-<page>` with the course names); a course's content is a pack of its own, loaded when it is opened. Course files are unchanged.
- `scripts/app-boot.js` is the loader in the page: progress, time limits, retry, message in EN/RU/KK. Packs are compressed by the build, so they stay small through the relay for Russia.
- `/app/_v/<name>.<hash>.bin` never changes (kept by browsers and `sw.js`); `/app/content/<name>.txt` is the plain copy, used when a pack cannot be read.
- Adding content needs no extra step. A course file may add courses, units, lessons, words and pictures; if it leaves anything else behind, the build prints a WARNING and publishes the pages unsplit.
- Reading new course fields on a home, course or list page: add them to the outline in `app-split.mjs`, or call `need([course])` first (`app/ifx.js`).
- Switch off: `APP_SPLIT=off` in the build environment.
- Tests: `run.mjs content | screens | lessons | loading` (the same as the full page), `boot.mjs` (bad connection, account, offline copy).
