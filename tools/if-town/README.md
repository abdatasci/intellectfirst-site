# Kids Quest · Sunny Harbour

A small 3D town for young learners (Starters to Movers). Page: `/a/kids-quest/town/`. It shares the drawing kit, people and sound code of `tools/if-world`.

- Build: `npm ci` in `tools/if-world`, then `node build.mjs` here.
- `src/map.js` where everything stands and what is solid; `src/scene.js` the picture; `src/story.js` the people, the five missions and the festival; `src/main.js` moving, talking, buttons, saving.
- Saved progress: `kq-town.v1` on the device. The lands of Kids Quest keep their own save, `kq-save`.
- Voices: recordings only, from `voice/` beside the page (`index.json` plus one MP3). They are not in this public repository. A line without a recording is shown as words. The browser's computer voice is never used.
- `window.KT` steps the game for tests and filming.
