# IF Rally (IF Kart)

A 3D rally where the co-driver reads the road in English. At a fork she names a place (a word or a riddle) and the
player takes that road; the other road is mud. Between forks she warns about sheep, rocks and a broken bridge.
Understanding her is what wins the race against two other cars.

- `node build.mjs` writes `a/if-kart/rally/` (uses the libraries installed in `tools/if-world`).
- `node check.mjs` drives all four stages, once on the right roads and once on the wrong ones, and checks the recordings.
- `src/stage.js` roads, words, car physics; `src/view.js` 3D; `src/main.js` race and screens.
- Save: `ifrally.v1`. The kart race keeps its own page and save.
- Voices: saved recordings in `voice/` (kept out of this public repo). Without them the words are shown as text.
