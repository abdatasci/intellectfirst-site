# IF Mind Lab: Case files

An investigation beside the brain-training games. The player has two hours of station time to search rooms, question four people, find statements that cannot be true, and decide what is fair. The brain-training games and their save (`ifml.v1`) are unchanged.

- `src/case1.js` the story, evidence, questions and endings. Every line is written twice: A2 to B1, and B2 to C1.
- `src/station.js` the 3D station, made with the IF World kit in `tools/if-world`.
- `src/main.js` time, trust, notebook, report and the save (`mindlab-cases.v1`).

Build: `npm install` in `tools/if-world`, then `node build.mjs` here. It writes `a/mind-lab/cases/`.

The people have no recordings yet, so their words are shown as text. There is no computer voice.
