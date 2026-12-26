/* IF Games: which cover, world and weather belongs to which game (ids are those of /app/data.js).
   art = covers/<art>.webp (1280x720) and covers/s/<art>.webp (640x360); at = where the heroes stand, in % from the left, for tall screens;
   adv = the newer adventure opens first (same list as GAME_ADVENTURE in app/ifx.js, checked by tests/qa/games/look.test.mjs). */
window.IFG_CATALOG = {
  'if-kart':       { art: 'kart',    world: 'rally',  at: 71, air: 'rain',    d: 'Race through the harbour at night. A right answer is your turbo.' },
  'mind-lab':      { art: 'cases',   world: 'cases',  at: 72, air: 'dust',    d: 'Someone switched off the freezer. Question people, test clues, close the case.', adv: 1 },
  'gram-centre':   { art: 'castle',  world: 'castle', at: 72, air: 'rain',    d: 'The storm is coming. Fix the castle with the right grammar.' },
  'block-quest':   { art: 'bay',     world: 'bay',    at: 78, air: 'motes',   d: 'Six people need your help. Listen, choose the blocks and build it.', adv: 1 },
  'bq-kids':       { art: 'bay',     world: 'kids',   at: 78, air: 'motes',   d: 'Find words in the blocks, run, jump and climb the tower.' },
  'kids-quest':    { art: 'harbour', world: 'kids',   at: 82, air: 'motes',   d: 'Ten lands to visit, with stories, kart races and a word mine.' },
  'mind-lab-kids': { art: 'museum',  world: 'cases',  at: 62, air: 'dust',    d: 'Short brain games with words, spelling and listening.' },
  'chess':         { art: 'chess',   world: 'club',   at: 78, air: 'dust',    d: 'Play people who tell you their plans, or play a friend.', adv: 1 },
  'chess-lessons': { art: 'garden',  world: 'road',   at: 58, air: 'motes',   d: 'Learn chess in English, one clue board at a time.', adv: 1 },
  'word-tiles':    { art: 'isles',   world: 'street', at: 82, air: 'motes',   d: 'Build crossing words on the board. Two to four players, or the computer.' },
  'city-tycoon':   { art: 'street',  world: 'street', at: 72, air: 'motes',   d: 'Open your first shop. Hear what people need and agree a price.', adv: 1 },
  'money-map':     { art: 'road',    world: 'road',   at: 84, air: 'fire',    d: 'Every fork in the road is a choice about money.', adv: 1 },
  'arena':         { art: 'council', world: 'cases',  at: 72, air: 'dust',    d: 'Win twelve districts with good ideas and short speeches.', adv: 1 },
  'live':          { art: 'live',    world: 'stage',  at: 70, air: 'confetti', d: 'Choose a topic and play now, or join your teacher with a PIN.' },
  'alias':         { art: 'summit',  world: 'castle', at: 68, air: 'snow',    d: 'Explain the word. Your team climbs with every right guess.', adv: 1 },
  'taboo':         { art: 'press',   world: 'heist',  at: 72, air: 'dust',    d: 'Explain the word, but some words are not allowed.', adv: 1 },
  'spyfall':       { art: 'guest',   world: 'road',   at: 72, air: 'fire',    d: 'One guest does not know where the party is. Ask and find them.', adv: 1 },
  'alibi':         { art: 'alibi',   world: 'club',   at: 78, air: 'rain',    d: 'Two friends, one story. Do their answers match?', adv: 1 },
  'mafia-live':    { art: 'snow',    world: 'road',   at: 62, air: 'snow',    d: 'A secret card on every phone. Talk, listen and vote.' },
  'mystery-live':  { art: 'train',   world: 'stage',  at: 62, air: 'snow',    d: 'Everyone holds one clue. Share them and name the thief.' }
};
window.IFG_COVER = function (id, big) { var c = window.IFG_CATALOG[id]; return c ? '/a/_shared/ifg/covers/' + (big ? '' : 's/') + c.art + '.webp' : ''; };
