# Word Tiles: Word Isles

The adventure side of IF Word Tiles. Words are bridges over the sea. The classic board game (`a/word-tiles/`, saves `wordtiles` and `wordtiles.names`) is separate and unchanged.

- `src/rules.js` the puzzle: bridges, chains, letter supply, gems, keys, gates, lighthouse, wishes. No screen code, so it can be tested in Node.
- `src/levels.js` the eight maps and the word lists for the wishes.
- `src/view.js` the 3D sea, made with the IF World kit in `tools/if-world`.
- `src/main.js` input, messages, panels and the save (`wordisles.v1`).

Build: `npm install` in `tools/if-world`, then `node build.mjs` here. It writes `a/word-tiles/isles/`.

Sound: only saved recordings in `voice/` (not in this public repository). A word with no recording is silent; nothing is generated while playing and there is no computer voice.
