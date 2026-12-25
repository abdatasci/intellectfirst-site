# IF Chess Club

One page for two active games, Chess and Chess lessons and tips: `a/if-english/gameroom/chess-club/`.

- **Play people**: five opponents. After each move they say what they did and what they want to do next. The plan is worked out from the real position (`src/brain.js`), so a student who understands it can stop it. Daniel sometimes bluffs.
- **Garden of clues**: twelve boards, one clue and one right move each (`RESCUE` in `src/club.js`). `node check.mjs` proves the answers.
- Two levels of English for every line. Text only: no recordings, no device voice.
- Own save `ifchess-club.v1`. The Game Room's Chess and Chess lessons and their saves are not changed.
- `node build.mjs` builds the page. It reuses the Game Room's `chess-engine.js` and `chess-ai.js` without changing them.
- Link straight to the garden: `#garden`.
