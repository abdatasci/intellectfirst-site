# IF Games style bible

One collection, many worlds. Every IF game stands on the same base (type, buttons, controls, settings, sounds) and has its own place, light and weather. The code of this book is `a/_shared/ifg/`: `tokens.css` (values), `kit.css` (parts), `kit.js` (settings, sound, vibration, controls, loading, looks), `covers/` (cover pictures), `words/` (pictures for first words), `catalog.js` (which cover belongs to which game).

## 1. Promises to the player
1. **The world comes first.** The first screen is a place, never a list of questions. Panels stand at the side or the bottom; the middle of the picture stays free.
2. **English moves the story.** Understanding opens the door, wins the turbo or stops the plan. A question card is short, large, and gives way to the world again.
3. **One main action.** One large button in the key colour on each screen.
4. **Always known:** where I am, whose turn it is, what place I am in, how to stop.
5. **Fair.** Stars come from playing. They open looks only. Nothing is sold, nothing is random, nothing makes a player faster.

## 2. Worlds
| World | Games | Time and weather | Key colour |
|---|---|---|---|
| rally | IF Kart | harbour at evening, then rain; valley in morning mist, then sun and leaves | `#FF9A3D` |
| heist | IF Heist (own workstream) | blue hour in the city | `#E9B84E` |
| castle | Grammar Arena | storm breaking | `#FF8A4C` |
| bay | Block Quest | warm lagoon morning | `#FFB35C` |
| club | Chess | lamp light, evening | `#F0C878` |
| street | City Tycoon | market at dusk | `#7FE0B2` |
| road | Money Map | golden road, late sun | `#FFC24B` |
| cases | Mind Lab | cold morning | `#9BE3F5` |
| stage | party and live games | stage light | `#FF8FB4` |
| kids | Kids Quest, Word Tiles, Mind Lab Kids | bright day | `#FFD54A` |

Each world has five values: deep, mid (backgrounds), key (the main action and the player), glow (light and small headings), ink (text on key). Meaning colours are the same everywhere: right `#46DDA0`, wrong `#FF8778`, stars `#FFC24B`. A meaning colour never stands alone: add a word or a shape.

## 3. Type
Display: Sofia Sans Extra Condensed, 720 to 880, for titles, places, clocks. Text: Onest, 17 px or more for reading, never under 12 px. Kids: Baloo 2 with Nunito for Cyrillic. All fonts are local files, because the app has no internet for pages. No capitals for whole sentences.

## 4. Pictures
- Covers: painted 3D look, one clear subject, low camera, evening or morning light, calm space on the left for the title. 1280x720 and 640x360.
- First words: soft 3D clay on cream `#FFF6E3`, one object, no letters. 288x288. Use these instead of emojis (`IFG_WORD('cat')`).
- Everything is original. No characters, logos, music or tracks from other games. No real brands on signs.
- People have different skin, hair, ages and clothes. Names: Maya, Alex, Olivia, Noah, Aisha, Leo, Sofia, Daniel.

## 5. Light, weather, movement
- One warm main light, one cool sky light, soft shadows, haze in the distance.
- The place changes during a round (sun goes down, rain comes, mist lifts), so the last lap feels different from the first.
- Characters breathe, look where they go, lean into bends and celebrate. Spectators wave more when the player comes near.
- With “less movement” (or the phone's own setting): no camera swing, no zoom, no speed lines, no confetti. Nothing flashes more than three times a second.

## 6. Controls
- Touch parts: 48 px, main driving buttons 62 to 96 px, inside the safe areas, in reach of the thumbs. Pictures of the action, not letters.
- Every game works with touch, keyboard and a controller. Buttons change with the last thing used. Keys can be changed.
- Choice of arrows, thumb stick or halves of the screen; left or right hand; how strong; game speed when playing alone.
- A pressed button moves, sounds and (if wanted) vibrates.
- Esc or Menu stops the game. Alone, the game waits; with other people the sheet says that it goes on.

## 7. In the picture during play
Place top left, very large. Order below it: everybody on a computer, three rows on a phone. Lap, time and small map top right. Words that are spoken appear as a caption. Nothing covers the road or the board.

## 8. Sound
Three volumes: sounds, music, voice. Captions. Voices are saved natural recordings only, never the computer voice. No information by sound alone.

## 9. Loading, trouble, small phones
- Cover, title and one tip while loading; a line of text after eight seconds; “Try again” if a file is lost; another game if the phone has no 3D.
- A slow phone gets a lighter picture by itself (fewer dots, then no shadows). Rules and times never change with it.
- Leaving the page pauses a game played alone. Live games come back into the same room.

- A 3D game needs a 2D picture of itself. It is the same game: same code, questions, save and stars; only the drawing changes. `IFG.start(load, { name, flat, more })` shows one message with the true reason (no 3D on this device, 3D that fails, a lost file, no internet, a mistake in the game) and one button, "Play in 2D". Address: `?view=2d` (`?view=classic` works too); it is remembered and can be changed in the settings.
- Never say "check your internet" unless a file was lost or the device is offline. Extras that a game can do without (voice of the day, class service) carry `data-extra` and never stop it.

## 10. Safety for children
No chat between strangers, no real names needed, no links out, no shop, no countdown that pushes a child to stay.

## 11. Gates before anything goes live
Every line must be true. The first seven are `tests/qa/games/look.test.mjs`.
1. Fits 320x568, 375x667, 667x375, 1024x768 and a computer.
2. Everything to touch is 44 px or more. No text under 12 px.
3. Contrast, names and roles pass (axe, WCAG 2.2 AA). Text over a moving picture is checked by eye on real screenshots.
4. Touch, keyboard and controller can play a whole round. Pause works.
5. Reduced motion is respected.
6. No 3D, a lost file: the player gets a way on.
7. Old stars, saves and ids are still there. Looks do not change speed. Archived games do not appear.
8. The older tests in `tests/qa/games/` still pass.
9. Played on a real iPhone, a real iPad and a cheap Android phone. **Open: needs people with the devices.**
10. The director has said yes to this version.

Roll out one game at a time. Undo is the revert of one merge. Saves are never rewritten, so going back loses nothing.

## 12. Sources
Apple, Designing for Games and Game Controls (Human Interface Guidelines). gameaccessibilityguidelines.com, Basic. We take rules from them, not pictures.
