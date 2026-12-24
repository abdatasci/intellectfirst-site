# IF Block Quest: Builders' Bay

A block world where six people ask for something to be built. The player reads the request, finds the right blocks, builds, and shows it.
The person looks at what was really built and says what is right or wrong ("It is only two blocks wide, and I need three").

- `src/world.js` the block world: map, digging, building, water that runs into holes (no drawing, runs in Node)
- `src/jobs.js` the six requests in three levels of English, and the checks of the finished work. Numbers, materials and places change from game to game
- `src/view.js` drawing (three.js, shared people from `tools/if-world`), `src/main.js` play, controls and saving
- `solve.mjs` builds right and wrong answers; `node check.mjs` plays all jobs (add `say` to read every sentence)
- `node build.mjs` writes `a/block-quest/bay/`

Saved in the browser as `builders-bay.v1`. Word Mine, Grammar Obby and Tower Climb and their saves are not touched. No voice service is called; the words are shown.
