# Night at the Museum (IF Mind Lab Kids)

A 3D listening adventure. The player hears a word or a riddle, finds that exhibit in the dark museum and brings
everybody back to the door. A wrong exhibit sneezes and the robot guard comes to look, so listening well is what
keeps the player safe. Nobody is hurt: a player who is seen goes back to the door.

- `node build.mjs` writes `a/mind-lab/museum/` (uses the libraries installed in `tools/if-world`).
- `node check.mjs` checks the six maps: exhibits and guard rounds can all be reached, and every line has a saved recording.
- `src/nights.js` maps, words, riddles and path finding, `src/view.js` 3D, `src/main.js` play and screens.
- Save: `museum-night.v1`. The brain games keep their own page and save.
- Voices: saved recordings in `voice/` (kept out of this public repo). Without them the words are shown as text.
