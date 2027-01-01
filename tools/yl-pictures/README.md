# Pictures and the big question card for the young learners games

Asked for by the director on 27 December 2026 after playing Word Mine Movers on a phone: big clear pictures instead of small emojis and text-only choices.

## The pictures
- `a/_shared/ifg/words/`: 305 of our own pictures (soft 3D clay on cream `#FFF6E3`, one thing, no written word on it). The first 90 are 288 px, the 215 newer ones 448 px.
- The newer ones are modelled in code, so they cost nothing: `src/kit.js` (shapes and one jointed person), `src/list1.js` (animals, nature, places), `src/list2.js` (people, actions, feelings, clothes, food, things, vehicles), `src/list3.js` (words from the class games), `src/studio.js` (light and camera).
- `npm install` in `tools/star-karts`, then `PLAYWRIGHT=… CHROME=… node render.mjs out kangaroo,field` draws PNG files. Save them as WebP in the words folder and add the word to the list in `words.js`.
- A picture must not show its own word (a bank has coins on it, not "BANK").

## The card (`a/_shared/ifg/pics.js`, `pics.css`)
- `IFPic.pick(banks, 'Movers', 10, { canSay })` gives questions, `IFPic.ask(q, { onDone })` shows one. `live/banks.json` is not changed: the card cleans its lines while reading them.
- Kinds take turns: find the picture, listen, read a meaning, one big picture, real sentences and dialogues, yes or no. A meaning is never called a sentence.
- Labels under pictures appear at once only when the task is to read a meaning. When the word itself is in the question they appear after the answer.
- Two pictures that could both be right are never side by side (`CLASH`). A new picture needs a place in `GROUPS`, and in `CLASH` when it is near another one.
- A wrong answer is named ("That's a leaf. Try again!") and can be tried again.
- Words seen least come first. This is kept on the device in `ifpic.v1`.
- Voices: only recordings that already exist. The card asks `/api/voice` with `peek=1`, which never makes a new one, so it costs no credits. Without a recording there is no speaker button and no listening question.
- Sizes: cards are at least 112 px high at 320 px width and 173 px on a phone held sideways (640 x 360).
