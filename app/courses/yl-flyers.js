/* Young Learners — Flyers (A2), children 9–12. 12 modules × 3 lessons: 1 Words · 2 Language focus · 3 Listen and play.
   Original IF Academy material (director, 3 Dec 2026). Pictures: app/pics.js. */
(function () {
  var W = function (w, pic, d, e, ru) { return { w: w, pic: pic, p: 'word', d: d, e: e, ru: ru }; };
  var f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  var U = function (n, title, topic, words, look, listen) {
    return { id: 'u' + n, title: title, topic: topic, lessons: [
      { id: 'v', type: 'vocab', title: 'Words: ' + title, words: words },
      { id: 'g', type: 'grammar', title: look.title, rule: look.rule, ex: look.ex },
      { id: 'li', type: 'listen', title: listen.title, intro: listen.intro, task: 'Listen and answer.', script: listen.script, ex: listen.ex }
    ] };
  };
  var R = function (lines) { return '<p>Read, listen and say.</p><table>' + lines.map(function (l) { return '<tr><td>' + l[0] + '</td><td>' + l[1] + '</td></tr>'; }).join('') + '</table>'; };
  if (window.IFX_PIC && IFX_PIC.add) IFX_PIC.add({ maths: '➗', science: '🔬', history: '📜', geography: '🌍', art: '🖼️', music: '🎵', pe: '🤾', languages: '🔤',
    desert: '🏜️', jungle: '🌴', volcano: '🌋', bridge: '🌉', city: '🏙️', ocean: '🐋', compass: '🧭', flag: '🚩',
    scientist: '🧑‍🔬', engineer: '🧑‍🔧', artist: '🧑‍🎨', journalist: '📰', photographer: '📸', mechanic: '🔧', businessperson: '💼', singer: '🧑‍🎤',
    dragon: '🐉', castle: '🏰', king: '🤴', queen: '👸', treasure: '💰', cave: '🕳️', storm: '⛈️', ghost: '👻',
    planet: '🪐', moon: '🌙', rocket: '🚀', astronaut: '🧑‍🚀', alien: '👽', earth: '🌏', telescope: '🔭', comet: '☄️',
    medicine: '💊', temperature: '🤒', toothache: '😬', cough: '😷', ambulance: '🚑', plaster: '🩹', vegetables: '🥦', exercise: '🏋️',
    parachute: '🪂', surfing: '🏄', airballoon: '🎈', rollercoaster: '🎢', diving: '🤿', canoe: '🛶', snowboard: '🏂', horseriding: '🏇',
    wood: '🪵', metal: '🔩', glass: '🫙', plastic: '🧴', paper: '📄', wool: '🧶', gold: '🥇', stone: '🪨',
    cheetah: '🐆', tortoise: '🐢', whale: '🐋', feather: '🪶', ant: '🐜', eagle: '🦅', dinosaur: '🦕', mouse: '🐭',
    recycle: '♻️', rubbish: '🗑️', energy: '⚡', pollution: '🏭', nature: '🌿', water: '💧', plug: '🔌', bottle: '🍶',
    guitar: '🎸', piano: '🎹', drums: '🥁', violin: '🎻', concert: '🎶', film: '🎞️', actor: '🎭', cartoon: '🎬',
    invitation: '✉️', present: '🎁', candles: '🕯️', decorations: '🎊', fireworks: '🎆', costume: '🦸', games: '🎲', sweets: '🍬' });

  IFX.course({
    id: 'yl-flyers', track: 'kids', level: 'Flyers', next: 'A2 Key', icon: '🚀', kids: true,
    title: 'IF Young Learners: Flyers', sub: 'Read, listen and talk — for children 9–12 (A2)',
    blurb: '12 modules, 36 lessons: school, the world, future jobs, stories, space, health, adventures, materials, records, the planet, music and films, and parties.',
    units: [
      U(1, 'My school week', 'School subjects', [
        W('maths', 'maths', 'the subject about numbers', 'We have maths every day.', 'математика'),
        W('science', 'science', 'the subject about how the world works', 'In science we learn about plants.', 'естествознание'),
        W('history', 'history', 'the subject about the past', 'History is my favourite subject.', 'история'),
        W('geography', 'geography', 'the subject about countries, rivers and mountains', 'In geography we use maps.', 'география'),
        W('art', 'art', 'the subject where you draw and paint', 'We painted a picture in art.', 'изобразительное искусство'),
        W('music', 'music', 'the subject where you sing and play instruments', 'We sing songs in music.', 'музыка'),
        W('PE', 'pe', 'sport at school (physical education)', 'We play basketball in PE.', 'физкультура'),
        W('languages', 'languages', 'English, Kazakh, Russian and others', 'I learn three languages at school.', 'языки')
      ], { title: 'Language focus: my week (present simple)', rule: R([['On Mondays we have maths and science.', 'I usually walk to school.'], ['What’s your favourite subject?', 'It’s art, because I love drawing.'], ['Does she like history?', 'Yes, she does. / No, she doesn’t.']]), ex: [
        { t: 'mc', q: '… Tuesdays we have PE.', o: ['On', 'In', 'At'], a: 0 },
        { t: 'mc', q: 'My brother … like geography.', o: ['don’t', 'doesn’t', 'isn’t'], a: 1 },
        { t: 'picmc', q: 'In this subject you learn about numbers.', o: ['history', 'maths', 'music'], a: 1 },
        { t: 'gap', q: 'My favourite subject is art ___ I love drawing.', a: ['because'] },
        { t: 'picmc', q: 'Listen and choose.', listen: 'geography', o: ['geography', 'science', 'languages'], a: 0 },
        { t: 'order', a: 'We usually have science on Wednesdays.' }
      ] }, { title: 'A new timetable', intro: 'Aruzhan and Ben look at their new school timetable.', script: [
        f('Aruzhan', 'Look, Ben! Our new timetable. On Monday we have maths, English and PE.'),
        m('Ben', 'Great, I love PE. What do we have on Wednesday?'),
        f('Aruzhan', 'Science and history. Then art in the afternoon.'),
        m('Ben', 'History is boring for me. My favourite subject is science.'),
        f('Aruzhan', 'I prefer art. On Friday we have music — we’re learning a song for the school concert!')
      ], ex: [
        { t: 'picmc', q: 'Which subject do they have on Monday?', o: ['pe', 'art', 'music'], a: 0 },
        { t: 'mc', q: 'Ben’s favourite subject is …', o: ['history', 'science', 'art'], a: 1 },
        { t: 'mc', q: 'When do they have art?', o: ['Monday morning', 'Wednesday afternoon', 'Friday'], a: 1 },
        { t: 'gap', q: 'On Friday they are learning a song for the school ___.', a: ['concert'] }
      ] }),

      U(2, 'Around the world', 'Places and countries', [
        W('desert', 'desert', 'a very dry hot place with a lot of sand', 'Camels live in the desert.', 'пустыня'),
        W('jungle', 'jungle', 'a hot wet forest with a lot of plants', 'There are parrots in the jungle.', 'джунгли'),
        W('volcano', 'volcano', 'a mountain that can throw out fire and hot rock', 'Japan has a lot of volcanoes.', 'вулкан'),
        W('bridge', 'bridge', 'it goes over a river so you can cross', 'We walked over the old bridge.', 'мост'),
        W('city', 'city', 'a very big town', 'Astana is the capital city of Kazakhstan.', 'город'),
        W('ocean', 'ocean', 'a very big sea', 'Whales live in the ocean.', 'океан'),
        W('compass', 'compass', 'it shows you north, south, east and west', 'Use the compass to find north.', 'компас'),
        W('flag', 'flag', 'a piece of cloth with the colours of a country', 'The flag of Kazakhstan is blue and yellow.', 'флаг')
      ], { title: 'Language focus: in the north of…', rule: R([['Kostanay is in the north of Kazakhstan.', 'north · south · east · west'], ['There’s a desert in the south.', 'There are high mountains in the east.'], ['Where is it?', 'It’s near the ocean / on the river.']]), ex: [
        { t: 'mc', q: 'Kostanay is … the north of Kazakhstan.', o: ['in', 'on', 'at'], a: 0 },
        { t: 'picmc', q: 'It’s very dry and there’s a lot of sand.', o: ['jungle', 'desert', 'ocean'], a: 1 },
        { t: 'mc', q: 'A … can throw out fire.', o: ['bridge', 'volcano', 'compass'], a: 1 },
        { t: 'gap', q: 'Astana is the capital ___ of Kazakhstan.', a: ['city'] },
        { t: 'picmc', q: 'Listen and choose.', listen: 'compass', o: ['flag', 'compass', 'bridge'], a: 1 },
        { t: 'order', a: 'There are mountains in the east of Kazakhstan.' }
      ] }, { title: 'The geography quiz', intro: 'Ben and Aruzhan do a quiz in class.', script: [
        f('Teacher', 'Question one: where do camels live?'),
        m('Ben', 'In the desert!'),
        f('Teacher', 'Correct. Question two: what colour is the flag of Kazakhstan?'),
        f('Aruzhan', 'Blue and yellow. There’s a sun and an eagle on it.'),
        f('Teacher', 'Very good! Last question: what’s the biggest ocean?'),
        m('Ben', 'The Pacific Ocean!')
      ], ex: [
        { t: 'picmc', q: 'Where do camels live?', o: ['jungle', 'desert', 'city'], a: 1 },
        { t: 'mc', q: 'The flag of Kazakhstan is …', o: ['red and white', 'blue and yellow', 'green and white'], a: 1 },
        { t: 'mc', q: 'What is on the flag?', o: ['a sun and an eagle', 'a moon and a star', 'a horse'], a: 0 },
        { t: 'gap', q: 'The biggest ocean is the ___ Ocean.', a: ['Pacific'] }
      ] }),

      U(3, 'Future jobs', 'Jobs and plans', [
        W('scientist', 'scientist', 'a person who does experiments to learn new things', 'The scientist works in a lab.', 'учёный'),
        W('engineer', 'engineer', 'a person who designs machines, roads or bridges', 'My uncle is an engineer. He builds bridges.', 'инженер'),
        W('artist', 'artist', 'a person who paints or draws pictures', 'The artist painted the wall.', 'художник'),
        W('journalist', 'journalist', 'a person who writes news', 'The journalist asked a lot of questions.', 'журналист'),
        W('photographer', 'photographer', 'a person who takes photos for work', 'The photographer took our class photo.', 'фотограф'),
        W('mechanic', 'mechanic', 'a person who repairs cars', 'The mechanic fixed our car.', 'механик'),
        W('businessperson', 'businessperson', 'a person who works in business', 'She’s a businessperson with her own company.', 'предприниматель'),
        W('singer', 'singer', 'a person who sings for work', 'The singer gave a concert in Almaty.', 'певец, певица')
      ], { title: 'Language focus: I’m going to be…', rule: R([['I’m going to be a scientist.', 'She’s going to study art.'], ['What are you going to be?', 'I’m going to be an engineer.'], ['an engineer · an artist', 'a mechanic · a singer']]), ex: [
        { t: 'mc', q: 'I’m going … a journalist.', o: ['be', 'to be', 'being'], a: 1 },
        { t: 'mc', q: 'She wants to be … artist.', o: ['a', 'an', 'the'], a: 1 },
        { t: 'picmc', q: 'This person repairs cars.', o: ['mechanic', 'engineer', 'scientist'], a: 0 },
        { t: 'mc', q: 'What … you going to be?', o: ['are', 'do', 'will'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'photographer', o: ['journalist', 'photographer', 'singer'], a: 1 },
        { t: 'order', a: 'He is going to be an engineer.' }
      ] }, { title: 'Careers day', intro: 'A visitor talks to Aruzhan’s class.', script: [
        f('Visitor', 'Hello! I’m Dana. I’m a scientist. I study plants that grow in the desert.'),
        m('Ben', 'Is your job difficult?'),
        f('Visitor', 'Sometimes, but it’s really interesting. What are you going to be, Ben?'),
        m('Ben', 'I’m going to be an engineer. I want to build bridges.'),
        f('Aruzhan', 'And I’m going to be a photographer. I love taking photos of animals.')
      ], ex: [
        { t: 'picmc', q: 'What does Dana do?', o: ['scientist', 'artist', 'journalist'], a: 0 },
        { t: 'picmc', q: 'Dana studies plants in the …', o: ['jungle', 'desert', 'ocean'], a: 1 },
        { t: 'gap', q: 'Ben wants to build ___.', a: ['bridges'] },
        { t: 'picmc', q: 'What is Aruzhan going to be?', o: ['singer', 'photographer', 'mechanic'], a: 1 }
      ] }),

      U(4, 'Once upon a time', 'Stories', [
        W('dragon', 'dragon', 'a big animal in stories that has wings and breathes fire', 'The dragon lived in a cave.', 'дракон'),
        W('castle', 'castle', 'a big old building where kings and queens lived', 'The castle was on a hill.', 'замок'),
        W('king', 'king', 'a man who rules a country', 'The king had three sons.', 'король'),
        W('queen', 'queen', 'a woman who rules a country, or a king’s wife', 'The queen wore a gold crown.', 'королева'),
        W('treasure', 'treasure', 'gold, money and other things that cost a lot', 'They found the treasure under a tree.', 'сокровище'),
        W('cave', 'cave', 'a big hole in a mountain or in rocks', 'It was dark in the cave.', 'пещера'),
        W('storm', 'storm', 'very bad weather with wind, rain and noise', 'There was a big storm that night.', 'буря'),
        W('ghost', 'ghost', 'a dead person in stories, often white', 'Nobody saw the ghost.', 'привидение')
      ], { title: 'Language focus: was / were + -ing', rule: R([['The king was sleeping when the dragon came.', 'It was raining and the wind was blowing.'], ['What were you doing at eight o’clock?', 'I was reading a story.'], ['I / he / she / it was …', 'we / you / they were …']]), ex: [
        { t: 'mc', q: 'The queen … reading when the storm started.', o: ['was', 'were', 'is'], a: 0 },
        { t: 'mc', q: 'The children were … in the garden.', o: ['play', 'played', 'playing'], a: 2 },
        { t: 'picmc', q: 'It breathes fire.', o: ['ghost', 'dragon', 'king'], a: 1 },
        { t: 'mc', q: 'What … you doing at nine?', o: ['was', 'were', 'did'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'treasure', o: ['castle', 'treasure', 'cave'], a: 1 },
        { t: 'order', a: 'It was raining when we found the cave.' }
      ] }, { title: 'The dragon’s treasure', intro: 'Ben reads his story to the class.', script: [
        m('Ben', 'One night, there was a terrible storm. The king and queen were sleeping in the castle.'),
        m('Ben', 'Suddenly, a young girl called Zara saw a light in the mountains.'),
        m('Ben', 'She went to a cave. A green dragon was sitting on a box of treasure.'),
        m('Ben', 'The dragon wasn’t angry. It was crying! “I’m lonely,” it said.'),
        m('Ben', 'So Zara took the dragon home, and they were friends for ever.')
      ], ex: [
        { t: 'picmc', q: 'What was the weather like?', o: ['storm', 'sunny', 'snowy'], a: 0 },
        { t: 'mc', q: 'What were the king and queen doing?', o: ['eating', 'sleeping', 'dancing'], a: 1 },
        { t: 'picmc', q: 'Where did Zara go?', o: ['castle', 'cave', 'jungle'], a: 1 },
        { t: 'mc', q: 'Why was the dragon crying?', o: ['It was hungry.', 'It was lonely.', 'It was cold.'], a: 1 }
      ] }),

      U(5, 'Space', 'Space and the future', [
        W('planet', 'planet', 'a very big round thing that goes round a star', 'Mars is a red planet.', 'планета'),
        W('moon', 'moon', 'it goes round the Earth and shines at night', 'The moon is full tonight.', 'луна'),
        W('rocket', 'rocket', 'a machine that flies into space', 'The rocket went up from Baikonur.', 'ракета'),
        W('astronaut', 'astronaut', 'a person who travels into space', 'The astronaut lived in space for six months.', 'космонавт'),
        W('alien', 'alien', 'a creature from another planet in stories', 'The alien had green skin.', 'инопланетянин'),
        W('Earth', 'earth', 'the planet we live on', 'The Earth goes round the sun.', 'Земля'),
        W('telescope', 'telescope', 'you look at stars and planets with it', 'I saw Saturn through a telescope.', 'телескоп'),
        W('comet', 'comet', 'a bright object with a long tail in space', 'A comet flew across the sky.', 'комета')
      ], { title: 'Language focus: will for the future', rule: R([['People will live on the Moon one day.', 'I think robots will help us at home.'], ['Will we travel to Mars?', 'Yes, we will. / No, we won’t.'], ['I’ll · you’ll · we’ll', 'won’t = will not']]), ex: [
        { t: 'mc', q: 'In the future, people … go to Mars.', o: ['will', 'are', 'did'], a: 0 },
        { t: 'mc', q: 'I think aliens … visit us. They’re too far away.', o: ['will', 'won’t', 'don’t'], a: 1 },
        { t: 'picmc', q: 'You look at stars with it.', o: ['rocket', 'telescope', 'compass'], a: 1 },
        { t: 'gap', q: 'Kazakhstan’s rockets go up from ___.', a: ['Baikonur'] },
        { t: 'picmc', q: 'Listen and choose.', listen: 'astronaut', o: ['alien', 'astronaut', 'scientist'], a: 1 },
        { t: 'order', a: 'One day people will live on the Moon.' }
      ] }, { title: 'Space camp', intro: 'Aruzhan talks to an astronaut on a video call.', script: [
        f('Aruzhan', 'What was the best thing about space?'),
        m('Astronaut', 'Looking at the Earth from the window. It’s so blue and beautiful!'),
        f('Aruzhan', 'Will people live on Mars one day?'),
        m('Astronaut', 'I think they will, in about fifty years. But it will be very cold!'),
        f('Aruzhan', 'Will you go to space again?'),
        m('Astronaut', 'Yes, I will. Next year I’m going to the space station again.')
      ], ex: [
        { t: 'picmc', q: 'What did the astronaut love looking at?', o: ['moon', 'earth', 'comet'], a: 1 },
        { t: 'mc', q: 'When will people live on Mars?', o: ['in five years', 'in about fifty years', 'never'], a: 1 },
        { t: 'mc', q: 'Mars will be very …', o: ['hot', 'cold', 'windy'], a: 1 },
        { t: 'mc', q: 'When is the astronaut going to space again?', o: ['next month', 'next year', 'in ten years'], a: 1 }
      ] }),

      U(6, 'Staying healthy', 'Health and advice', [
        W('medicine', 'medicine', 'something you take when you are ill', 'Take this medicine twice a day.', 'лекарство'),
        W('temperature', 'temperature', 'when your body is too hot because you are ill', 'She’s got a high temperature.', 'температура'),
        W('toothache', 'toothache', 'a pain in your tooth', 'I’ve got toothache. I need a dentist.', 'зубная боль'),
        W('cough', 'cough', 'a noise when air comes out of your chest because you are ill', 'He’s got a bad cough.', 'кашель'),
        W('ambulance', 'ambulance', 'a car that takes people to hospital', 'The ambulance came very quickly.', 'скорая помощь'),
        W('plaster', 'plaster', 'a small thing you put on a cut', 'Put a plaster on your finger.', 'пластырь'),
        W('vegetables', 'vegetables', 'plants you eat, like carrots and potatoes', 'Eat more vegetables.', 'овощи'),
        W('exercise', 'exercise', 'moving your body to stay strong', 'Do some exercise every day.', 'упражнения')
      ], { title: 'Language focus: should / shouldn’t', rule: R([['You should drink more water.', 'You shouldn’t eat a lot of sweets.'], ['What should I do?', 'You should go to the doctor.'], ['I’ve got a cough.', 'You should stay in bed.']]), ex: [
        { t: 'mc', q: 'You’ve got a temperature. You … go to school.', o: ['should', 'shouldn’t'], a: 1 },
        { t: 'mc', q: 'You should … more vegetables.', o: ['eat', 'to eat', 'eating'], a: 0 },
        { t: 'picmc', q: 'It takes people to hospital.', o: ['ambulance', 'rocket', 'bus'], a: 0 },
        { t: 'mc', q: 'I’ve got toothache. — You should go to the …', o: ['dentist', 'mechanic', 'library'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'cough', o: ['cough', 'temperature', 'toothache'], a: 0 },
        { t: 'order', a: 'You should do some exercise every day.' }
      ] }, { title: 'The school nurse', intro: 'Ben goes to see the school nurse.', script: [
        f('Nurse', 'Hello Ben. What’s the matter?'),
        m('Ben', 'I fell over in PE. I’ve cut my knee.'),
        f('Nurse', 'Let me see… It’s not bad. I’ll put a plaster on it.'),
        m('Ben', 'Should I go home?'),
        f('Nurse', 'No, you shouldn’t. But you shouldn’t play football today. Sit down and have some water.')
      ], ex: [
        { t: 'mc', q: 'Where did Ben fall over?', o: ['in PE', 'in the park', 'at home'], a: 0 },
        { t: 'mc', q: 'What did Ben hurt?', o: ['his arm', 'his knee', 'his head'], a: 1 },
        { t: 'picmc', q: 'What does the nurse put on it?', o: ['medicine', 'plaster', 'ambulance'], a: 1 },
        { t: 'mc', q: 'What shouldn’t Ben do today?', o: ['drink water', 'play football', 'go to class'], a: 1 }
      ] }),

      U(7, 'Adventures', 'Experiences', [
        W('parachute', 'parachute', 'a big piece of cloth that helps you fall slowly from a plane', 'My uncle has jumped with a parachute.', 'парашют'),
        W('surfing', 'surfing', 'riding the waves on a board', 'Have you ever been surfing?', 'сёрфинг'),
        W('hot-air balloon', 'airballoon', 'a very big balloon that carries people', 'We flew in a hot-air balloon.', 'воздушный шар'),
        W('roller coaster', 'rollercoaster', 'a fast ride that goes up and down at a funfair', 'The roller coaster was scary!', 'американские горки'),
        W('diving', 'diving', 'swimming under the water with special equipment', 'I’ve seen turtles when I was diving.', 'дайвинг'),
        W('canoe', 'canoe', 'a long light boat you move with a paddle', 'We went down the river in a canoe.', 'каноэ'),
        W('snowboard', 'snowboard', 'a board for going down snowy mountains', 'She’s got a new snowboard.', 'сноуборд'),
        W('horse riding', 'horseriding', 'sitting on a horse and going places', 'I’ve been horse riding in the steppe.', 'верховая езда')
      ], { title: 'Language focus: Have you ever…?', rule: R([['Have you ever been in a canoe?', 'Yes, I have. / No, I haven’t.'], ['I’ve never ridden a horse.', 'She has flown in a hot-air balloon.'], ['go → gone/been · fly → flown · ride → ridden · see → seen', 'try → tried · visit → visited']]), ex: [
        { t: 'mc', q: 'Have you ever … a roller coaster?', o: ['ride', 'rode', 'ridden'], a: 2 },
        { t: 'mc', q: 'I’ve … been surfing.', o: ['ever', 'never', 'yet'], a: 1 },
        { t: 'mc', q: '… she ever flown in a balloon?', o: ['Has', 'Have', 'Did'], a: 0 },
        { t: 'picmc', q: 'You go under the water.', o: ['diving', 'canoe', 'snowboard'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'parachute', o: ['airballoon', 'parachute', 'rollercoaster'], a: 1 },
        { t: 'order', a: 'I have never been in a hot-air balloon.' }
      ] }, { title: 'The adventure quiz', intro: 'Aruzhan asks Ben questions for a class survey.', script: [
        f('Aruzhan', 'Ben, have you ever been on a roller coaster?'),
        m('Ben', 'Yes, I have. Lots of times! I love them.'),
        f('Aruzhan', 'Have you ever been horse riding?'),
        m('Ben', 'Yes — last summer in my grandpa’s village. But I’ve never been surfing.'),
        f('Aruzhan', 'Me neither. But I’ve been diving in Turkey. I saw a turtle!')
      ], ex: [
        { t: 'mc', q: 'Has Ben been on a roller coaster?', o: ['Yes, many times.', 'No, never.', 'Only once.'], a: 0 },
        { t: 'picmc', q: 'What did Ben do in his grandpa’s village?', o: ['surfing', 'horseriding', 'diving'], a: 1 },
        { t: 'picmc', q: 'What have they both never done?', o: ['surfing', 'canoe', 'snowboard'], a: 0 },
        { t: 'gap', q: 'Aruzhan saw a ___ when she was diving.', a: ['turtle'] }
      ] }),

      U(8, 'What is it made of?', 'Materials', [
        W('wood', 'wood', 'the hard material from trees', 'The table is made of wood.', 'дерево (материал)'),
        W('metal', 'metal', 'hard material like iron or steel', 'This spoon is made of metal.', 'металл'),
        W('glass', 'glass', 'hard material you can see through', 'Be careful! The bottle is made of glass.', 'стекло'),
        W('plastic', 'plastic', 'a light material made in factories', 'Don’t use so many plastic bags.', 'пластик'),
        W('paper', 'paper', 'thin material you write on', 'I made a bird out of paper.', 'бумага'),
        W('wool', 'wool', 'soft material from sheep', 'My scarf is made of wool.', 'шерсть'),
        W('gold', 'gold', 'a yellow metal that costs a lot', 'The queen’s crown is made of gold.', 'золото'),
        W('stone', 'stone', 'hard material from the ground', 'The old castle is made of stone.', 'камень')
      ], { title: 'Language focus: made of', rule: R([['What’s it made of?', 'It’s made of wood.'], ['These cups are made of paper.', 'This box is made from old bottles.'], ['a wooden chair · a metal spoon', 'a glass bottle · a paper bag']]), ex: [
        { t: 'mc', q: 'My jumper is made … wool.', o: ['of', 'in', 'with'], a: 0 },
        { t: 'picmc', q: 'You can see through it.', o: ['wood', 'glass', 'stone'], a: 1 },
        { t: 'mc', q: 'What … these bags made of?', o: ['is', 'are', 'do'], a: 1 },
        { t: 'picmc', q: 'It comes from sheep.', o: ['wool', 'paper', 'metal'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'plastic', o: ['plastic', 'paper', 'gold'], a: 0 },
        { t: 'order', a: 'The old bridge is made of stone.' }
      ] }, { title: 'The class museum', intro: 'Ben and Aruzhan bring things for the class museum.', script: [
        m('Ben', 'This is my great-grandpa’s cup. It’s made of metal and it’s very old.'),
        f('Aruzhan', 'And I’ve got a wooden box from my grandma. Inside there’s a small gold ring.'),
        m('Ben', 'Wow! What’s this, Aruzhan?'),
        f('Aruzhan', 'It’s a toy horse. It’s made of wool. My grandma made it.'),
        m('Ben', 'It’s beautiful!')
      ], ex: [
        { t: 'picmc', q: 'What is Ben’s cup made of?', o: ['glass', 'metal', 'plastic'], a: 1 },
        { t: 'picmc', q: 'What is Aruzhan’s box made of?', o: ['wood', 'paper', 'stone'], a: 0 },
        { t: 'picmc', q: 'What is inside the box?', o: ['gold', 'glass', 'wool'], a: 0 },
        { t: 'mc', q: 'Who made the toy horse?', o: ['Aruzhan', 'her grandma', 'Ben'], a: 1 }
      ] }),

      U(9, 'Animal records', 'Comparing', [
        W('cheetah', 'cheetah', 'a wild cat that runs very fast', 'The cheetah is the fastest animal on land.', 'гепард'),
        W('tortoise', 'tortoise', 'a slow animal with a hard shell', 'Tortoises can live for 150 years.', 'черепаха'),
        W('whale', 'whale', 'a very big animal that lives in the sea', 'The blue whale is the biggest animal in the world.', 'кит'),
        W('feather', 'feather', 'birds are covered in these', 'A feather is very light.', 'перо'),
        W('ant', 'ant', 'a very small insect that lives in big groups', 'An ant can carry heavy things.', 'муравей'),
        W('eagle', 'eagle', 'a big bird with strong eyes', 'Eagles can see better than people.', 'орёл'),
        W('dinosaur', 'dinosaur', 'an animal that lived millions of years ago', 'Some dinosaurs were taller than houses.', 'динозавр'),
        W('mouse', 'mouse', 'a very small grey or brown animal with a long tail', 'The mouse is smaller than the cat.', 'мышь')
      ], { title: 'Language focus: the fastest, the biggest', rule: R([['The cheetah is faster than the horse.', 'The cheetah is the fastest animal on land.'], ['big → bigger → the biggest', 'beautiful → more beautiful → the most beautiful'], ['good → better → the best', 'bad → worse → the worst']]), ex: [
        { t: 'mc', q: 'The blue whale is … animal in the world.', o: ['the bigger', 'the biggest', 'the most big'], a: 1 },
        { t: 'mc', q: 'A tortoise is … than a cheetah.', o: ['slower', 'slowest', 'more slow'], a: 0 },
        { t: 'mc', q: 'This is … beautiful bird in the zoo.', o: ['the more', 'the most', 'most'], a: 1 },
        { t: 'picmc', q: 'It’s the fastest animal on land.', o: ['tortoise', 'cheetah', 'mouse'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'eagle', o: ['eagle', 'feather', 'whale'], a: 0 },
        { t: 'order', a: 'An eagle can see better than a person.' }
      ] }, { title: 'Amazing animals', intro: 'Ben and Aruzhan watch a nature programme.', script: [
        m('Presenter', 'Did you know? The blue whale is the biggest animal that has ever lived — bigger than any dinosaur!'),
        f('Aruzhan', 'Wow! Is it the heaviest too?'),
        m('Presenter', 'Yes. And the oldest animals in the world are tortoises. Some live for more than 150 years.'),
        m('Ben', 'What’s the strongest animal?'),
        m('Presenter', 'For its size, the ant! It can carry fifty times its own weight.')
      ], ex: [
        { t: 'picmc', q: 'What is the biggest animal that has ever lived?', o: ['dinosaur', 'whale', 'cheetah'], a: 1 },
        { t: 'picmc', q: 'Which animals live the longest?', o: ['tortoise', 'eagle', 'mouse'], a: 0 },
        { t: 'gap', q: 'Some tortoises live for more than ___ years.', a: ['150'] },
        { t: 'picmc', q: 'For its size, the strongest animal is the …', o: ['ant', 'whale', 'eagle'], a: 0 }
      ] }),

      U(10, 'Our planet', 'Environment', [
        W('recycle', 'recycle', 'use old things again to make new things', 'We recycle paper and bottles.', 'перерабатывать'),
        W('rubbish', 'rubbish', 'things you throw away', 'Put your rubbish in the bin.', 'мусор'),
        W('energy', 'energy', 'power that makes machines and lights work', 'We can get energy from the sun.', 'энергия'),
        W('pollution', 'pollution', 'dirty air, water or land', 'Cars make a lot of air pollution.', 'загрязнение'),
        W('nature', 'nature', 'plants, animals and the land around us', 'We must protect nature.', 'природа'),
        W('water', 'water', 'the clear drink in rivers and seas', 'Don’t waste water.', 'вода'),
        W('turn off', 'plug', 'stop a machine or light working', 'Turn off the lights when you leave.', 'выключать'),
        W('bottle', 'bottle', 'you keep drinks in it', 'Use a metal water bottle, not plastic.', 'бутылка')
      ], { title: 'Language focus: must / mustn’t', rule: R([['We must recycle our rubbish.', 'You mustn’t drop litter.'], ['must = it is very important', 'mustn’t = don’t do it!'], ['We should walk more.', 'We must save water.']]), ex: [
        { t: 'mc', q: 'You … throw rubbish in the river.', o: ['must', 'mustn’t'], a: 1 },
        { t: 'mc', q: 'We … turn off the lights when we leave.', o: ['must', 'mustn’t'], a: 0 },
        { t: 'picmc', q: 'Use old things to make new things.', o: ['recycle', 'pollution', 'energy'], a: 0 },
        { t: 'gap', q: 'Cars make a lot of air ___.', a: ['pollution'] },
        { t: 'picmc', q: 'Listen and choose.', listen: 'rubbish', o: ['bottle', 'rubbish', 'water'], a: 1 },
        { t: 'order', a: 'We must not waste water.' }
      ] }, { title: 'The green team', intro: 'The school green team makes new rules.', script: [
        f('Aruzhan', 'OK, green team. Rule one: we must recycle all paper and plastic bottles.'),
        m('Ben', 'Rule two: we mustn’t leave the lights on in empty classrooms.'),
        f('Aruzhan', 'Good. And rule three: everyone should bring a metal water bottle.'),
        m('Ben', 'Can we plant some trees next to the school too?'),
        f('Aruzhan', 'Great idea! Let’s ask the director.')
      ], ex: [
        { t: 'mc', q: 'What must they recycle?', o: ['paper and plastic bottles', 'food', 'old clothes'], a: 0 },
        { t: 'picmc', q: 'What mustn’t they leave on?', o: ['water', 'plug', 'energy'], a: 1 },
        { t: 'mc', q: 'Everyone should bring a … water bottle.', o: ['plastic', 'glass', 'metal'], a: 2 },
        { t: 'gap', q: 'Ben wants to plant some ___ next to the school.', a: ['trees'] }
      ] }),

      U(11, 'Music and films', 'Entertainment', [
        W('guitar', 'guitar', 'an instrument with six strings', 'My brother plays the guitar.', 'гитара'),
        W('piano', 'piano', 'a big instrument with black and white keys', 'She’s learning the piano.', 'пианино'),
        W('drums', 'drums', 'an instrument you hit with sticks', 'The drums are very loud.', 'барабаны'),
        W('violin', 'violin', 'a small instrument with strings that you play with a bow', 'Playing the violin is difficult.', 'скрипка'),
        W('concert', 'concert', 'a show where people play music', 'We went to a concert on Saturday.', 'концерт'),
        W('film', 'film', 'a story you watch at the cinema', 'The film was really exciting.', 'фильм'),
        W('actor', 'actor', 'a person who plays a part in a film or play', 'My favourite actor is in this film.', 'актёр'),
        W('cartoon', 'cartoon', 'a film with drawn pictures', 'Little children love cartoons.', 'мультфильм')
      ], { title: 'Language focus: I love + -ing', rule: R([['I love playing the guitar.', 'She enjoys watching cartoons.'], ['I’m interested in music.', 'He’s good at singing.'], ['Do you like dancing?', 'No, I don’t. I prefer drawing.']]), ex: [
        { t: 'mc', q: 'I enjoy … the piano.', o: ['play', 'playing', 'to playing'], a: 1 },
        { t: 'mc', q: 'He’s interested … films.', o: ['in', 'on', 'at'], a: 0 },
        { t: 'picmc', q: 'You hit them with sticks.', o: ['violin', 'drums', 'guitar'], a: 1 },
        { t: 'mc', q: 'She’s good at … .', o: ['sing', 'singing', 'sings'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'violin', o: ['piano', 'guitar', 'violin'], a: 2 },
        { t: 'order', a: 'My sister loves watching cartoons.' }
      ] }, { title: 'The school band', intro: 'Ben and Aruzhan want to start a band.', script: [
        m('Ben', 'Let’s start a band for the school concert!'),
        f('Aruzhan', 'Good idea. I can play the piano. I’ve played it for four years.'),
        m('Ben', 'I’m learning the guitar. And my friend Timur is great at the drums.'),
        f('Aruzhan', 'Who’s going to sing?'),
        m('Ben', 'Not me! I’m terrible at singing. Let’s ask Lina — she loves singing.')
      ], ex: [
        { t: 'picmc', q: 'What can Aruzhan play?', o: ['piano', 'violin', 'drums'], a: 0 },
        { t: 'mc', q: 'How long has Aruzhan played?', o: ['two years', 'four years', 'six years'], a: 1 },
        { t: 'picmc', q: 'What is Timur good at?', o: ['guitar', 'drums', 'piano'], a: 1 },
        { t: 'mc', q: 'Who loves singing?', o: ['Ben', 'Timur', 'Lina'], a: 2 }
      ] }),

      U(12, 'Party planners', 'Plans and invitations', [
        W('invitation', 'invitation', 'a card that asks you to come to a party', 'Did you get my invitation?', 'приглашение'),
        W('present', 'present', 'something you give on a birthday', 'I bought a present for my friend.', 'подарок'),
        W('candles', 'candles', 'you put them on a birthday cake', 'Blow out the candles!', 'свечи'),
        W('decorations', 'decorations', 'pretty things you put up for a party', 'We put up the decorations.', 'украшения'),
        W('fireworks', 'fireworks', 'bright colours that explode in the sky at night', 'We watched the fireworks on New Year’s Eve.', 'фейерверк'),
        W('costume', 'costume', 'special clothes to look like someone else', 'I’m going to wear a pirate costume.', 'костюм'),
        W('games', 'games', 'things you play for fun', 'We played party games.', 'игры'),
        W('sweets', 'sweets', 'small sweet things like chocolate', 'Don’t eat too many sweets!', 'конфеты')
      ], { title: 'Language focus: going to and Shall we…?', rule: R([['We’re going to have a party on Saturday.', 'I’m going to make the invitations.'], ['Shall we buy some decorations?', 'Let’s play games! / Why don’t we have a costume party?'], ['Would you like to come to my party?', 'I’d love to! / Sorry, I can’t.']]), ex: [
        { t: 'mc', q: '… we buy some balloons?', o: ['Shall', 'Are', 'Do'], a: 0 },
        { t: 'mc', q: 'I’m going … a cake.', o: ['make', 'to make', 'making'], a: 1 },
        { t: 'picmc', q: 'You put them on a birthday cake.', o: ['candles', 'sweets', 'present'], a: 0 },
        { t: 'mc', q: 'Would you like to come to my party? — I’d … to!', o: ['like', 'love', 'want'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'fireworks', o: ['decorations', 'fireworks', 'costume'], a: 1 },
        { t: 'order', a: 'We are going to have a costume party.' }
      ] }, { title: 'The end-of-year party', intro: 'Aruzhan and Ben plan the class party.', script: [
        f('Aruzhan', 'The end-of-year party is on the twenty-fifth of May. Shall we have a costume party?'),
        m('Ben', 'Yes! I’m going to be an astronaut.'),
        f('Aruzhan', 'I’m going to make the invitations. Can you buy the decorations?'),
        m('Ben', 'OK. And what about food?'),
        f('Aruzhan', 'Everyone is going to bring something. But not too many sweets!')
      ], ex: [
        { t: 'mc', q: 'When is the party?', o: ['15 May', '25 May', '25 June'], a: 1 },
        { t: 'picmc', q: 'What kind of party is it?', o: ['costume', 'fireworks', 'games'], a: 0 },
        { t: 'picmc', q: 'What is Aruzhan going to make?', o: ['invitation', 'present', 'candles'], a: 0 },
        { t: 'picmc', q: 'What is Ben going to buy?', o: ['sweets', 'decorations', 'present'], a: 1 }
      ] })
    ]
  });
})();
