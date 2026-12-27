# IF App start
- `scripts/app-split.mjs` runs at the end of every build. App pages load course names first; a course's content comes when it is opened. Source pages and course files are unchanged.
- Adding content needs no extra step. A course file may add courses, units, lessons, words and pictures; if it leaves anything else behind, the build prints a WARNING and publishes the pages unsplit.
- Reading new course fields on a home, course or list page: add them to the outline in `app-split.mjs`, or call `need([course])` first (`app/ifx.js`).
- Switch off: `APP_SPLIT=off` in the build environment.
- Tests: `run.mjs content | screens | lessons | loading`. Speed: `bench.mjs`.
