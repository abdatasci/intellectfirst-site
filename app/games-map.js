/* IF Games: where every active game belongs. One game, one primary category; "multiplayer" is a way to play, so the same card is
   also listed on the Play together page. The ids are those of /app/data.js and never change: only names and order live here.
   Checked by tests/qa/games/hub.test.mjs (every active game is mapped once; archived games are not here).
   k     key of the card (also used for favourites and "continue" on this device)
   id    the game in /app/data.js: its access rule, daily limit and address stay as they are
   adv   1: the card opens the newer adventure, the classic game is under "Ways to play"
   go    a place inside the game (only the ones in GO below)
   play  solo · phones (every player on a phone, room PIN) · pass (one phone or one board) · online (find other players)
   art   a/_shared/ifg/covers/s/<art>.webp, IF's own pictures */
window.IFG_MAP = (function () {
  'use strict';
  var CATS = [
    { id: 'brain', t: ['Brain Training', 'Тренировка ума', 'Ой жаттығуы'], d: ['Memory, focus, speed and puzzles', 'Память, внимание, скорость и головоломки', 'Есте сақтау, зейін, жылдамдық және жұмбақтар'], art: 'museum', c: '#6b5bd2',
      subs: [['focus', ['Focus and memory', 'Внимание и память', 'Зейін және есте сақтау']], ['speed', ['Speed', 'Скорость', 'Жылдамдық']], ['logic', ['Logic and puzzles', 'Логика и головоломки', 'Логика және жұмбақтар']]] },
    { id: 'english', t: ['English Practice', 'Практика английского', 'Ағылшын жаттығуы'], d: ['Words, sounds, grammar, listening', 'Слова, звуки, грамматика, аудирование', 'Сөздер, дыбыстар, грамматика, тыңдалым'], art: 'press', c: '#1f7a8c',
      subs: [['vocab', ['Vocabulary', 'Лексика', 'Сөздік']], ['spell', ['Spelling', 'Правописание', 'Емле']], ['grammar', ['Grammar', 'Грамматика', 'Грамматика']], ['listen', ['Listening', 'Аудирование', 'Тыңдалым']], ['speak', ['Speaking and pronunciation', 'Говорение и произношение', 'Сөйлеу және айтылым']]] },
    { id: 'action', t: ['Action & Adventure', 'Экшен и приключения', 'Экшн және шытырман'], d: ['Race, build and climb', 'Гонки, стройка и башни', 'Жарыс, құрылыс және мұнара'], art: 'kart', c: '#c8553d' },
    { id: 'board', t: ['Detective & Board Games', 'Детективы и настольные игры', 'Детектив және үстел ойындары'], d: ['Solve a case or plan your move', 'Раскройте дело или продумайте ход', 'Істі ашыңыз немесе жүрісті ойлаңыз'], art: 'train', c: '#8a5a2b',
      subs: [['case', ['Detective and secret roles', 'Детективы и тайные роли', 'Детектив және құпия рөлдер']], ['table', ['Board and strategy', 'Настольные и стратегии', 'Үстел және стратегия']]] },
    { id: 'kids', t: ['Young Learners', 'Для детей', 'Балаларға'], d: ['Starters, Movers and Flyers', 'Starters, Movers и Flyers', 'Starters, Movers және Flyers'], art: 'harbour', c: '#2f8f5b' },
    { id: 'multiplayer', t: ['Play together', 'Играть вместе', 'Бірге ойнау'], d: ['Join with a PIN or start a game', 'Войдите по PIN или начните игру', 'PIN арқылы қосылыңыз немесе бастаңыз'], art: 'live', c: '#9a3f8f' }
  ];
  var A = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  /* the short games inside IF Brain Training: [key, name, sub, kind (play = its own games, w = word games), what you do, category] */
  var MINI = [
    ['signal', 'Signal Lock', 'focus', 'play', 'Tap the words that fit the rule. Leave the rest.', 'brain'],
    ['search', 'Word Search', 'focus', 'w', 'Find the hidden words in the grid.', 'brain'],
    ['memory', 'Memory', 'focus', 'w', 'Turn two cards and pair each word with its meaning.', 'brain'],
    ['hyper', 'Hyperread', 'speed', 'play', 'Read a text that flashes past, then answer.', 'brain'],
    ['speed', 'Speed Quiz', 'speed', 'w', '60 seconds. Match as many meanings as you can.', 'brain'],
    ['gravity', 'Gravity', 'speed', 'w', 'Type the word before its meaning lands.', 'brain'],
    ['fusion', 'Fusion Core', 'logic', 'play', 'Slide and join the tiles. Words repair the board.', 'brain'],
    ['cipher', 'Cipher Rain', 'logic', 'play', 'Letters fall. Take them in the right order.', 'brain'],
    ['skyline', 'Skyline', 'logic', 'play', 'Drop each floor in the right place.', 'brain'],
    ['precise', 'Precision', 'vocab', 'play', 'Change a vague word for the exact one.', 'english'],
    ['learn', 'Learn', 'vocab', 'w', 'Meet new words, then type them.', 'english'],
    ['blast', 'Blast', 'vocab', 'w', 'Shoot the asteroid with the right meaning.', 'english'],
    ['treasure', 'Treasure Hunt', 'vocab', 'w', 'Answer to open chests and win the most gold.', 'english'],
    ['fishing', 'Fishing', 'vocab', 'w', 'Answer to cast your line.', 'english'],
    ['race', 'Word Race', 'vocab', 'w', 'Every right answer moves your car.', 'english'],
    ['factory', 'Factory', 'vocab', 'w', 'Answer, earn and build machines.', 'english'],
    ['cafe', 'Café', 'vocab', 'w', 'Answer to serve your customers in time.', 'english'],
    ['defense', 'Monster Defense', 'vocab', 'w', 'Answer to defend the castle.', 'english'],
    ['boss', 'Boss Battle', 'vocab', 'w', 'Answer to hit the dragon first.', 'english'],
    ['balloon', 'Balloon Pop', 'vocab', 'w', 'Pop the balloon with the right word.', 'english'],
    ['glyph', 'Glyph Forge', 'spell', 'play', 'Hear a word and spell it.', 'english'],
    ['write', 'Write', 'spell', 'w', 'Read the meaning and write the word.', 'english'],
    ['spell', 'Spell', 'spell', 'w', 'Listen and type what you hear.', 'english'],
    ['scramble', 'Scramble', 'spell', 'w', 'Put the letters back in order.', 'english'],
    ['fault', 'Fault Line', 'grammar', 'play', 'Find the one wrong word in the sentence.', 'english'],
    ['echo', 'Echo', 'listen', 'play', 'Listen once and rebuild the sentence.', 'english'],
    ['rapid', 'Rapid Ear', 'listen', 'play', 'Catch the meaning of fast speech.', 'english'],
    ['voice', 'Voice Gate', 'speak', 'play', 'Read the sentence aloud. Needs a microphone.', 'english']
  ];
  /* young learners see a picture from a/_shared/ifg/words/ instead of a line drawing */
  var WORDS = { signal: 'camera', hyper: 'book', echo: 'piano', rapid: 'guitar', glyph: 'pencil', precise: 'star', fault: 'book', voice: 'mouth', skyline: 'house', fusion: 'robot', cipher: 'tree', learn: 'book', write: 'pencil', spell: 'piano', scramble: 'kite', speed: 'clock', gravity: 'apple', search: 'eye', memory: 'cat', blast: 'star', treasure: 'boat', fishing: 'fish', race: 'car', factory: 'robot', cafe: 'apple', defense: 'house', boss: 'elephant', balloon: 'ball' };
  var GAMES = [
    { k: 'mind-lab', id: 'mind-lab', cat: 'brain', t: 'IF Brain Training', aka: 'mind lab', d: 'Your daily plan: a few short games for your level.', play: ['solo'], art: 'museum', min: '8',
      how: ['Press Start. Today’s games open one after another.', 'Each game takes one to two minutes.', 'Three right answers in a row move you up; two mistakes move you down.'] },
    { k: 'gram-centre', id: 'gram-centre', cat: 'english', sub: 'grammar', t: 'IF Grammar Arena', aka: 'storm castle grammar centre quest', d: 'Fix the castle with the right grammar, or practise one unit.', play: ['solo'], art: 'castle', min: '10',
      how: ['Choose Storm Castle, the Quest or one grammar unit.', 'Read the sentence and choose the form that fits.', 'A wrong answer shows the rule.'] },
    { k: 'live-solo', id: 'live', go: 'practice', cat: 'english', sub: 'vocab', t: 'Quick Questions', aka: 'if live practise practice ai', d: 'Choose a level and a topic. New questions every time.', play: ['solo'], art: 'live', min: '5',
      how: ['Choose your level, a focus and a topic.', 'Answer ten questions. You see the right answer each time.', 'Play again for new questions.'] },
    { k: 'alias', id: 'alias', adv: 1, cat: 'english', sub: 'speak', d: 'Explain the word without saying it.', play: ['pass'], ppl: '4+', art: 'summit', min: '15',
      how: ['Make two teams and pass one phone.', 'Explain the word. Do not say it or translate it.', 'Your team climbs with every right guess.'] },
    { k: 'taboo', id: 'taboo', adv: 1, cat: 'english', sub: 'speak', d: 'Explain the word. Some words are not allowed.', play: ['pass'], ppl: '4+', art: 'press', min: '15',
      how: ['One person explains, the others guess.', 'The words under the main word are not allowed.', 'The other team listens for mistakes.'] },
    { k: 'if-kart', id: 'if-kart', cat: 'action', t: 'IF Kart', aka: 'race 3d', d: 'Race in 3D. A right answer is your turbo.', play: ['solo', 'phones'], ppl: '2+', art: 'kart', min: '5',
      how: ['Steer with the arrows or the buttons on the screen.', 'Drive through a gift box and answer the question.', 'A right answer gives you a turbo.'] },
    { k: 'block-quest', id: 'block-quest', adv: 1, cat: 'action', t: 'IF Block Quest', aka: 'word mine grammar obby tower climb 3d', d: 'Listen, choose the blocks and build what people need.', play: ['solo'], art: 'bay', min: '10',
      how: ['Listen to what the person needs.', 'Choose the right blocks and build it.', 'Classic has Word Mine, Grammar Obby and Tower Climb.'] },
    { k: 'case-files', id: 'mind-lab', go: 'adventure', cat: 'board', sub: 'case', t: 'Case Files: The Silent Freezer', aka: 'mind lab detective', d: 'Search the station, question four people, close the case.', play: ['solo'], art: 'cases', min: '20', lv: ['B1', 'B2', 'C1'],
      how: ['Search the rooms and collect clues.', 'Question four people and compare their words.', 'Decide who did it and what is fair.'] },
    { k: 'mystery-live', id: 'mystery-live', cat: 'board', sub: 'case', d: 'Everyone holds one clue. Share them and name the thief.', play: ['phones', 'solo'], ppl: '3+', art: 'train', min: '25',
      how: ['One person hosts. The others join with the PIN.', 'Read your secret card, ask questions and take notes.', 'Name the thief together. You can also solve a case alone.'] },
    { k: 'mafia-live', id: 'mafia-live', cat: 'board', sub: 'case', d: 'A secret card on every phone. Talk, listen and vote.', play: ['phones'], ppl: '5+', art: 'snow', min: '20',
      how: ['One person hosts. The others join with the PIN.', 'Look at your secret card and show nobody.', 'Talk in the day, vote, then sleep at night.'] },
    { k: 'alibi', id: 'alibi', adv: 1, cat: 'board', sub: 'case', d: 'Two friends, one story. Do their answers match?', play: ['pass'], ppl: '4+', art: 'alibi', min: '20',
      how: ['Two suspects agree on a story.', 'The others question them one by one.', 'Find the answers that do not match.'] },
    { k: 'spyfall', id: 'spyfall', adv: 1, cat: 'board', sub: 'case', d: 'One guest does not know the place. Ask and find them.', play: ['pass'], ppl: '4+', art: 'guest', min: '10',
      how: ['Pass the phone. Everyone sees the place, except the spy.', 'Ask each other questions about it.', 'Find the spy before the time ends.'] },
    { k: 'chess', id: 'chess', adv: 1, cat: 'board', sub: 'table', d: 'Play people who tell you their plans, or play a friend.', play: ['solo', 'pass'], ppl: '1–2', art: 'chess', min: '15',
      how: ['Choose a person to play, or play a friend.', 'They say their plan in English. Listen and answer on the board.', 'Checkmate wins.'] },
    { k: 'chess-lessons', id: 'chess-lessons', adv: 1, cat: 'board', sub: 'table', t: 'Learn Chess', aka: 'lessons tips', d: 'Learn chess in English, one clue board at a time.', play: ['solo'], art: 'garden', min: '10',
      how: ['Read the clue.', 'Make the move on the board.', 'Classic has ten lessons and ten tips.'] },
    { k: 'word-tiles', id: 'word-tiles', cat: 'board', sub: 'table', d: 'Build crossing words. Play the computer or friends.', play: ['solo', 'pass'], ppl: '1–4', art: 'isles', min: '20',
      how: ['Make a word with your tiles.', 'It must touch a word on the board.', 'Rare letters and bonus squares give more points.'] },
    { k: 'city-tycoon', id: 'city-tycoon', adv: 1, cat: 'board', sub: 'table', d: 'Open your first shop. Hear what people need and agree a price.', play: ['solo', 'pass'], ppl: '1–6', art: 'street', min: '20',
      how: ['Listen to three people and choose what to open.', 'Agree a price with the builder.', 'Classic is the board game for two to six players.'] },
    { k: 'money-map', id: 'money-map', adv: 1, cat: 'board', sub: 'table', d: 'Every fork in the road is a choice about money.', play: ['solo', 'pass'], ppl: '1–6', art: 'road', min: '20',
      how: ['Choose a road and read what happens.', 'Decide what to buy, save or refuse.', 'Classic is the board game for two to six players.'] },
    { k: 'districts', id: 'arena', go: 'adventure', cat: 'board', sub: 'table', t: 'Twelve Districts', aka: 'arena', d: 'Win the city with good ideas and short speeches.', play: ['pass'], ppl: '2 teams', art: 'council', min: '25',
      how: ['Make two teams around one phone or one screen.', 'Find out what the people of a district want.', 'Offer the right project and speak for it.'] },
    { k: 'kids-quest', id: 'kids-quest', cat: 'kids', d: 'Ten lands with stories, kart races and a word mine.', play: ['solo'], art: 'harbour', min: '10',
      how: ['Choose a land.', 'Listen, race and find the words.', 'Win stars to open the next place.'] },
    { k: 'mind-lab-kids', id: 'mind-lab-kids', cat: 'kids', t: 'IF Brain Training Kids', aka: 'mind lab', d: 'Three short games with pictures and words.', play: ['solo'], art: 'museum', min: '5',
      how: ['Press the big button.', 'Play three short games.', 'Good answers open the next level.'] },
    { k: 'bq-kids', id: 'bq-kids', cat: 'kids', t: 'Block Quest Kids', aka: 'tower climb word mine', d: 'Find words in the blocks, run, jump and climb.', play: ['solo'], art: 'bay', min: '10',
      how: ['Make your player.', 'Find the block with the right picture.', 'Run, jump and climb the tower.'] },
    { k: 'live', id: 'live', cat: 'multiplayer', t: 'IF Multiplayer', aka: 'if live class pin kahoot race heist treasure hunt tug of war boss battle balloon', d: 'Join your class with the PIN. Twelve ways to play.', play: ['phones'], ppl: '2+', art: 'live', min: '10',
      how: ['Type the PIN from the host’s screen, or scan the QR code.', 'Press “I’m ready” and wait for the start.', 'Answer on your phone and watch your place.'] },
    { k: 'arena', id: 'arena', cat: 'multiplayer', t: 'IF Arena', aka: 'online friends connect four word duel chess', d: 'See who is online and challenge them.', play: ['online'], ppl: '2–8', art: 'council', min: '10',
      how: ['See who is online now.', 'Choose a game and send a challenge.', 'Play 1 against 1, or up to 8 players.'] }
  ];
  MINI.forEach(function (m) { GAMES.push({ k: 'ml:' + m[0], id: 'mind-lab', go: m[3] + '/' + m[0], cat: m[5], sub: m[2], t: m[1], d: m[4], aka: 'brain training mind lab', play: ['solo'], min: '2', mini: 1, lv: A }); });
  /* editions of a game for one level: the same game, its own address; listed under "Ways to play" */
  var EDITION = { 'kart-ket': 'if-kart', 'kart-pet': 'if-kart', 'bq-ket': 'block-quest', 'obby-ket': 'block-quest', 'bq-pet': 'block-quest', 'obby-pet': 'block-quest', 'tower-climb': 'block-quest', 'tower-kids': 'bq-kids', 'kq-ket': 'kids-quest', 'kq-pet': 'kids-quest', 'kq-flyers': 'kids-quest' };
  /** What a link from the hub may open inside a game. Everything else is ignored. */
  function inside(id, go) {
    if (!go) return '';
    if (id === 'live') return go === 'practice' ? { q: 'practice=1' } : /^pin\d{6}$/.test(go) ? { q: 'pin=' + go.slice(3) } : '';
    if (/^mind-lab(-kids)?$/.test(id)) return MINI.some(function (m) { return m[3] + '/' + m[0] === go; }) ? { hash: '#/' + go } : '';
    return '';
  }
  return { cats: CATS, words: WORDS, games: GAMES, mini: MINI, edition: EDITION, inside: inside };
})();
