/* Young Learners — Movers (A1), children 8–10. 12 modules × 3 lessons: 1 Words · 2 Look and say · 3 Listen and play.
   Original IF Academy material (director, 3 Dec 2026). Pictures: app/pics.js. */
(function () {
  var W = function (w, pic, d, e, ru) { return { w: w, pic: pic, p: 'word', d: d, e: e, ru: ru }; };
  var f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  var U = function (n, title, topic, words, look, listen) {
    return { id: 'u' + n, title: title, topic: topic, lessons: [
      { id: 'v', type: 'vocab', title: 'Words: ' + title, words: words },
      { id: 'g', type: 'grammar', title: look.title, rule: look.rule, ex: look.ex },
      { id: 'li', type: 'listen', title: listen.title, intro: listen.intro, task: 'Listen and choose.', script: listen.script, ex: listen.ex }
    ] };
  };
  var R = function (lines) { return '<p>Look, listen and say.</p><table>' + lines.map(function (l) { return '<tr><td>' + l[0] + '</td><td>' + l[1] + '</td></tr>'; }).join('') + '</table>'; };
  if (window.IFX_PIC && IFX_PIC.add) IFX_PIC.add({ getup: '⏰', breakfast: '🥣', school: '🏫', lunch: '🍱', homework: '📝', tv: '📺', dinner: '🍽️', gotobed: '🛌',
    beard: '🧔', moustache: '🥸', curly: '👩‍🦱', fair: '👱', grey: '👩‍🦳', bald: '👨‍🦲', tall: '🦒', smile: '😊',
    shop: '🏪', hospital: '🏥', library: '📚', cafe: '☕', cinema: '🎬', busstop: '🚏', supermarket: '🛒', park: '🏞️',
    lion: '🦁', tiger: '🐯', elephant: '🐘', giraffe: '🦒', monkey: '🐒', bear: '🐻', kangaroo: '🦘', penguin: '🐧',
    sunny: '🌞', rainy: '🌧️', windy: '🌬️', cloudy: '⛅', snowy: '❄️', cold: '🥶', hot: '🥵', rainbow: '🌈',
    happy: '😀', sad: '😢', angry: '😠', tired: '😴', hungry: '😋', thirsty: '🥤', headache: '🤕', acold: '🤧',
    basketball: '🏀', tennis: '🎾', badminton: '🏸', hockey: '🏒', skating: '⛸️', skiing: '⛷️', climbing: '🧗', tabletennis: '🏓',
    picnic: '🧺', camping: '⛺', fishing: '🎣', cooking: '🍳', shopping: '🛍️', party: '🎉', museum: '🏛️', videogame: '🎮',
    pizza: '🍕', sandwich: '🥪', soup: '🍲', salad: '🥗', juice: '🧃', tea: '🍵', pancakes: '🥞', burger: '🍔',
    doctor: '🧑‍⚕️', nurse: '👩‍⚕️', teacher: '🧑‍🏫', farmer: '🧑‍🌾', pilot: '🧑‍✈️', cook: '🧑‍🍳', firefighter: '🧑‍🚒', dentist: '🦷',
    mountain: '⛰️', river: '🏞️', forest: '🌲', field: '🌾', farm: '🚜', village: '🏘️', cow: '🐄', sheep: '🐑',
    suitcase: '🧳', map: '🗺️', camera: '📷', ticket: '🎟️', hotel: '🏨', island: '🏝️', passport: '🛂', sunglasses: '🕶️' });

  IFX.course({
    id: 'yl-movers', track: 'kids', level: 'Movers', next: 'Flyers', icon: '🐯', kids: true,
    title: 'IF Young Learners: Movers', sub: 'Listen, read and talk — for children 8–10 (A1)',
    blurb: '12 modules, 36 lessons: my day, people, town, zoo, weather, feelings, sport, last weekend, café, jobs, countryside and holidays.',
    units: [
      U(1, 'My day', 'Daily routine and time', [
        W('get up', 'getup', 'leave your bed in the morning', 'I get up at seven o’clock.', 'вставать'),
        W('have breakfast', 'breakfast', 'eat your first meal of the day', 'We have breakfast in the kitchen.', 'завтракать'),
        W('go to school', 'school', 'go to your lessons', 'I go to school by bus.', 'ходить в школу'),
        W('have lunch', 'lunch', 'eat in the middle of the day', 'We have lunch at one o’clock.', 'обедать'),
        W('do homework', 'homework', 'do school work at home', 'I do my homework after school.', 'делать домашнее задание'),
        W('watch TV', 'tv', 'look at programmes on television', 'My brother watches TV in the evening.', 'смотреть телевизор'),
        W('have dinner', 'dinner', 'eat in the evening', 'We have dinner at seven.', 'ужинать'),
        W('go to bed', 'gotobed', 'go to sleep at night', 'I go to bed at nine o’clock.', 'ложиться спать')
      ], { title: 'Look and say: What time do you…?', rule: R([['What time do you get up?', 'I get up at seven o’clock.'], ['She gets up at half past six.', 'He doesn’t watch TV in the morning.'], ['Do you have lunch at school?', 'Yes, I do. / No, I don’t.']]), ex: [
        { t: 'mc', q: 'I … up at seven o’clock.', o: ['get', 'gets', 'getting'], a: 0 },
        { t: 'mc', q: 'My sister … breakfast at eight.', o: ['have', 'has', 'having'], a: 1 },
        { t: 'picmc', q: 'You do it after school.', o: ['homework', 'gotobed', 'breakfast'], a: 0 },
        { t: 'mc', q: 'What time … you go to bed?', o: ['do', 'does', 'are'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'have dinner', o: ['lunch', 'dinner', 'breakfast'], a: 1 },
        { t: 'order', a: 'I go to bed at nine o’clock.' }
      ] }, { title: 'Sam’s busy day', intro: 'Mia asks Sam about his day.', script: [
        f('Mia', 'Sam, what time do you get up?'),
        m('Sam', 'At half past six. Then I have breakfast with my dad.'),
        f('Mia', 'Do you go to school by bus?'),
        m('Sam', 'No, I walk. After school I play football and then I do my homework.'),
        f('Mia', 'And do you watch TV?'),
        m('Sam', 'Only on Saturdays! I go to bed at nine.')
      ], ex: [
        { t: 'mc', q: 'Sam gets up at …', o: ['six o’clock', 'half past six', 'seven o’clock'], a: 1 },
        { t: 'mc', q: 'How does Sam go to school?', o: ['by bus', 'by car', 'He walks.'], a: 2 },
        { t: 'picmc', q: 'What does Sam do after football?', o: ['tv', 'homework', 'dinner'], a: 1 },
        { t: 'mc', q: 'When does Sam watch TV?', o: ['every day', 'on Saturdays', 'never'], a: 1 }
      ] }),

      U(2, 'People', 'What people look like', [
        W('beard', 'beard', 'hair on a man’s chin', 'My grandpa has got a long white beard.', 'борода'),
        W('moustache', 'moustache', 'hair above a man’s mouth', 'The pirate has got a black moustache.', 'усы'),
        W('curly hair', 'curly', 'hair that goes round and round', 'My sister has got curly hair.', 'кудрявые волосы'),
        W('fair hair', 'fair', 'yellow, light hair', 'The boy with fair hair is my cousin.', 'светлые волосы'),
        W('grey hair', 'grey', 'hair that is white and black, like old people’s', 'My grandma has got grey hair.', 'седые волосы'),
        W('bald', 'bald', 'with no hair on your head', 'Our neighbour is bald.', 'лысый'),
        W('tall', 'tall', 'very high, not short', 'My dad is very tall.', 'высокий'),
        W('smile', 'smile', 'a happy face', 'She has got a lovely smile.', 'улыбка')
      ], { title: 'Look and say: What does he look like?', rule: R([['What does he look like?', 'He’s tall. He’s got a beard.'], ['She’s got long curly hair.', 'He hasn’t got any hair. He’s bald.'], ['the man with a moustache', 'the girl with fair hair']]), ex: [
        { t: 'mc', q: 'She … got curly hair.', o: ['has', 'have', 'is'], a: 0 },
        { t: 'picmc', q: 'Find the man with a beard.', say: 'beard', o: ['bald', 'beard', 'smile'], a: 1 },
        { t: 'mc', q: 'What does your dad look like? — He’s … and he’s got a moustache.', o: ['tall', 'curly', 'hair'], a: 0 },
        { t: 'mc', q: 'He hasn’t got any hair. He’s …', o: ['fair', 'bald', 'grey'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'grey hair', o: ['fair', 'curly', 'grey'], a: 2 },
        { t: 'order', a: 'My sister has got long fair hair.' }
      ] }, { title: 'Who is your teacher?', intro: 'Mia shows Sam a photo of her class.', script: [
        m('Sam', 'Who’s that man with the beard?'),
        f('Mia', 'That’s Mr Smith, our music teacher. He’s very tall.'),
        m('Sam', 'And the woman with curly hair?'),
        f('Mia', 'That’s Miss Aliya, our English teacher. She’s got a lovely smile.'),
        m('Sam', 'Who’s the boy with fair hair?'),
        f('Mia', 'That’s my friend Ben.')
      ], ex: [
        { t: 'mc', q: 'Mr Smith teaches …', o: ['English', 'music', 'sport'], a: 1 },
        { t: 'picmc', q: 'What has Mr Smith got?', o: ['beard', 'moustache', 'bald'], a: 0 },
        { t: 'mc', q: 'Miss Aliya has got … hair.', o: ['curly', 'grey', 'fair'], a: 0 },
        { t: 'mc', q: 'Who has got fair hair?', o: ['Sam', 'Ben', 'Mr Smith'], a: 1 }
      ] }),

      U(3, 'My town', 'Places in town', [
        W('shop', 'shop', 'a place where you buy things', 'The toy shop is next to the park.', 'магазин'),
        W('hospital', 'hospital', 'doctors and nurses help sick people here', 'My mum works at the hospital.', 'больница'),
        W('library', 'library', 'a place where you borrow books', 'I get books from the library.', 'библиотека'),
        W('café', 'cafe', 'a place where you eat and drink', 'Let’s have a drink at the café.', 'кафе'),
        W('cinema', 'cinema', 'a place where you watch films', 'We went to the cinema on Sunday.', 'кинотеатр'),
        W('bus stop', 'busstop', 'a place where you wait for the bus', 'The bus stop is opposite the school.', 'автобусная остановка'),
        W('supermarket', 'supermarket', 'a very big food shop', 'Dad buys milk at the supermarket.', 'супермаркет'),
        W('park', 'park', 'a green place with trees where you play', 'We play football in the park.', 'парк')
      ], { title: 'Look and say: Where’s the library?', rule: R([['Where’s the library?', 'It’s next to the café.'], ['opposite · between · behind · in front of', 'The bus stop is opposite the school.'], ['Go straight on.', 'Turn left. / Turn right.']]), ex: [
        { t: 'mc', q: 'The café is … the shop and the cinema.', o: ['between', 'next', 'opposite of'], a: 0 },
        { t: 'picmc', q: 'You borrow books here.', o: ['library', 'cinema', 'hospital'], a: 0 },
        { t: 'mc', q: 'The bus stop is … the school.', o: ['opposite', 'between', 'turn'], a: 0 },
        { t: 'picmc', q: 'You watch films here.', o: ['cafe', 'cinema', 'park'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'supermarket', o: ['shop', 'supermarket', 'hospital'], a: 1 },
        { t: 'order', a: 'Turn left at the park.' }
      ] }, { title: 'Where’s the cinema?', intro: 'A girl asks Sam the way.', script: [
        f('Girl', 'Excuse me, where’s the cinema, please?'),
        m('Sam', 'Go straight on and turn left at the park.'),
        f('Girl', 'Is it next to the library?'),
        m('Sam', 'No, it’s between the café and the supermarket.'),
        f('Girl', 'Thank you very much!')
      ], ex: [
        { t: 'picmc', q: 'Where does the girl want to go?', o: ['library', 'cinema', 'hospital'], a: 1 },
        { t: 'mc', q: 'Turn left at the …', o: ['park', 'school', 'bus stop'], a: 0 },
        { t: 'mc', q: 'The cinema is between the café and the …', o: ['library', 'supermarket', 'hospital'], a: 1 },
        { t: 'order', a: 'Go straight on and turn left.' }
      ] }),

      U(4, 'At the zoo', 'Wild animals', [
        W('lion', 'lion', 'a big wild cat with a lot of hair round its head', 'The lion is sleeping.', 'лев'),
        W('tiger', 'tiger', 'a big orange cat with black stripes', 'Tigers can swim.', 'тигр'),
        W('elephant', 'elephant', 'a very big grey animal with a long nose', 'The elephant is drinking water.', 'слон'),
        W('giraffe', 'giraffe', 'an animal with a very long neck', 'The giraffe is eating leaves.', 'жираф'),
        W('monkey', 'monkey', 'a funny animal that climbs trees', 'The monkey is eating a banana.', 'обезьяна'),
        W('bear', 'bear', 'a big strong animal with brown or white fur', 'Bears love honey.', 'медведь'),
        W('kangaroo', 'kangaroo', 'an animal from Australia that jumps', 'The baby kangaroo is in its mum’s pocket.', 'кенгуру'),
        W('penguin', 'penguin', 'a black and white bird that can’t fly but can swim', 'Penguins live where it’s cold.', 'пингвин')
      ], { title: 'Look and say: bigger, taller, faster', rule: R([['The elephant is bigger than the lion.', 'The giraffe is taller than the monkey.'], ['big → bigger · tall → taller · fast → faster', 'good → better · bad → worse'], ['Which is bigger?', 'The bear is bigger.']]), ex: [
        { t: 'mc', q: 'The giraffe is … than the kangaroo.', o: ['tall', 'taller', 'tallest'], a: 1 },
        { t: 'mc', q: 'An elephant is … than a monkey.', o: ['bigger', 'biger', 'more big'], a: 0 },
        { t: 'picmc', q: 'Which animal can’t fly but can swim?', o: ['penguin', 'kangaroo', 'giraffe'], a: 0 },
        { t: 'picmc', q: 'It’s orange with black stripes.', o: ['lion', 'tiger', 'bear'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'kangaroo', o: ['monkey', 'kangaroo', 'elephant'], a: 1 },
        { t: 'order', a: 'The lion is faster than the bear.' }
      ] }, { title: 'A school trip to the zoo', intro: 'Sam and Mia are at the zoo with their class.', script: [
        f('Mia', 'Look at the giraffe! It’s taller than the tree!'),
        m('Sam', 'I like the monkeys. They’re funnier than the bears.'),
        f('Mia', 'What’s the elephant doing?'),
        m('Sam', 'It’s washing the baby elephant with its long nose!'),
        f('Mia', 'Let’s go and see the penguins now. They’re my favourite.')
      ], ex: [
        { t: 'mc', q: 'The giraffe is taller than the …', o: ['elephant', 'tree', 'teacher'], a: 1 },
        { t: 'picmc', q: 'Which animals does Sam like?', o: ['monkey', 'bear', 'lion'], a: 0 },
        { t: 'picmc', q: 'Who is washing the baby?', o: ['giraffe', 'elephant', 'kangaroo'], a: 1 },
        { t: 'picmc', q: 'What are Mia’s favourite animals?', o: ['tiger', 'penguin', 'monkey'], a: 1 }
      ] }),

      U(5, 'The weather', 'Weather and seasons', [
        W('sunny', 'sunny', 'with a lot of sun', 'It’s sunny today. Let’s go to the park!', 'солнечно'),
        W('rainy', 'rainy', 'with a lot of rain', 'Take your umbrella. It’s rainy.', 'дождливо'),
        W('windy', 'windy', 'with a lot of wind', 'It’s windy. Let’s fly a kite!', 'ветрено'),
        W('cloudy', 'cloudy', 'with a lot of clouds', 'It’s cloudy and grey.', 'облачно'),
        W('snowy', 'snowy', 'with a lot of snow', 'In Kostanay, January is snowy.', 'снежно'),
        W('cold', 'cold', 'not warm', 'It’s very cold. Put on your hat.', 'холодно'),
        W('hot', 'hot', 'very warm', 'It’s hot in July.', 'жарко'),
        W('rainbow', 'rainbow', 'colours in the sky after rain', 'Look! A rainbow!', 'радуга')
      ], { title: 'Look and say: What’s the weather like?', rule: R([['What’s the weather like?', 'It’s windy. / It’s raining. / It’s snowing.'], ['When it’s cold, I wear a hat.', 'When it’s hot, I go swimming.'], ['in winter · in spring · in summer · in autumn', 'It’s snowy in winter.']]), ex: [
        { t: 'mc', q: 'What’s the weather like? — It’s …', o: ['raining', 'rain', 'rains'], a: 0 },
        { t: 'picmc', q: 'Let’s fly a kite! It’s …', o: ['windy', 'snowy', 'hot'], a: 0 },
        { t: 'mc', q: 'When it’s …, I wear a hat and a scarf.', o: ['hot', 'cold', 'sunny'], a: 1 },
        { t: 'mc', q: 'It’s snowy … winter.', o: ['in', 'on', 'at'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'rainbow', o: ['cloudy', 'rainbow', 'sunny'], a: 1 },
        { t: 'order', a: 'When it is hot, I go swimming.' }
      ] }, { title: 'The weather report', intro: 'Mia listens to the weather on the radio.', script: [
        f('Radio', 'Good morning! Here’s the weather for Kostanay. This morning it’s cloudy and cold.'),
        f('Radio', 'This afternoon it’s going to be windy, so hold on to your hats!'),
        f('Mia', 'Dad, can we go to the park?'),
        m('Dad', 'Yes, but put on your coat. And take your kite — it’s windy!'),
        f('Mia', 'Look, Dad! The sun is out and there’s a rainbow!')
      ], ex: [
        { t: 'picmc', q: 'What’s the weather like in the morning?', o: ['cloudy', 'hot', 'snowy'], a: 0 },
        { t: 'picmc', q: 'What’s the weather like in the afternoon?', o: ['rainy', 'windy', 'sunny'], a: 1 },
        { t: 'mc', q: 'What does Dad say to take?', o: ['an umbrella', 'a kite', 'a ball'], a: 1 },
        { t: 'picmc', q: 'What can Mia see at the end?', o: ['rainbow', 'cloudy', 'snowy'], a: 0 }
      ] }),

      U(6, 'How do you feel?', 'Feelings and health', [
        W('happy', 'happy', 'feeling good', 'I’m happy because it’s my birthday.', 'счастливый'),
        W('sad', 'sad', 'not happy', 'He’s sad because he lost his ball.', 'грустный'),
        W('angry', 'angry', 'feeling very cross', 'Mum is angry because my room is dirty.', 'сердитый'),
        W('tired', 'tired', 'wanting to sleep', 'I’m tired. I want to go to bed.', 'усталый'),
        W('hungry', 'hungry', 'wanting to eat', 'I’m hungry! What’s for lunch?', 'голодный'),
        W('thirsty', 'thirsty', 'wanting to drink', 'I’m thirsty. Can I have some water?', 'хочу пить'),
        W('headache', 'headache', 'a pain in your head', 'I’ve got a headache.', 'головная боль'),
        W('a cold', 'acold', 'an illness with a hot head and a wet nose', 'She’s got a cold. She’s at home today.', 'простуда')
      ], { title: 'Look and say: What’s the matter?', rule: R([['How do you feel?', 'I’m tired. / I’m happy.'], ['What’s the matter?', 'I’ve got a headache. / I’ve got a cold.'], ['I’m sad because…', 'Drink some water! Go to bed!']]), ex: [
        { t: 'mc', q: 'What’s the matter? — I’ve … a headache.', o: ['got', 'get', 'am'], a: 0 },
        { t: 'picmc', q: 'I want to drink. I’m …', o: ['hungry', 'thirsty', 'tired'], a: 1 },
        { t: 'mc', q: 'He’s sad … he lost his kite.', o: ['because', 'and', 'but'], a: 0 },
        { t: 'picmc', q: 'I want to sleep. I’m …', o: ['angry', 'tired', 'happy'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'angry', o: ['happy', 'sad', 'angry'], a: 2 },
        { t: 'order', a: 'I am hungry because I did not have breakfast.' }
      ] }, { title: 'At the doctor’s', intro: 'Sam is at the doctor’s with his mum.', script: [
        f('Doctor', 'Hello, Sam. What’s the matter?'),
        m('Sam', 'I’ve got a headache and I’m very tired.'),
        f('Doctor', 'Have you got a cold? Let me look… Yes, you have.'),
        f('Doctor', 'Drink a lot of water and go to bed early. Don’t go to school tomorrow.'),
        m('Sam', 'Can I watch TV?'),
        f('Mum', 'Only a little!')
      ], ex: [
        { t: 'picmc', q: 'What’s wrong with Sam?', o: ['headache', 'hungry', 'angry'], a: 0 },
        { t: 'mc', q: 'Sam has got …', o: ['a cold', 'a broken arm', 'a toothache'], a: 0 },
        { t: 'mc', q: 'The doctor says: drink a lot of …', o: ['milk', 'juice', 'water'], a: 2 },
        { t: 'mc', q: 'Tomorrow Sam …', o: ['goes to school', 'stays at home', 'goes to the park'], a: 1 }
      ] }),

      U(7, 'Sport', 'Sport and free time', [
        W('basketball', 'basketball', 'a game where you throw a ball into a high net', 'We play basketball in the school gym.', 'баскетбол'),
        W('tennis', 'tennis', 'a game with a small ball and rackets', 'My mum plays tennis on Saturdays.', 'теннис'),
        W('badminton', 'badminton', 'a game with rackets and a light shuttlecock', 'Let’s play badminton in the garden.', 'бадминтон'),
        W('hockey', 'hockey', 'a game on ice with sticks', 'Ice hockey is very popular in Kazakhstan.', 'хоккей'),
        W('skating', 'skating', 'moving on ice in special boots', 'We go skating in winter.', 'катание на коньках'),
        W('skiing', 'skiing', 'moving on snow with long boards', 'Skiing in the mountains is fun.', 'катание на лыжах'),
        W('climbing', 'climbing', 'going up rocks or a wall', 'Climbing is difficult but exciting.', 'скалолазание'),
        W('table tennis', 'tabletennis', 'tennis on a table with small bats', 'My brother is good at table tennis.', 'настольный теннис')
      ], { title: 'Look and say: How often?', rule: R([['always · often · sometimes · never', 'I always play football on Saturdays.'], ['How often do you go skating?', 'I sometimes go skating in winter.'], ['I’m good at tennis.', 'I’m not very good at climbing.']]), ex: [
        { t: 'mc', q: 'I … go skiing. I don’t like snow!', o: ['always', 'never', 'often'], a: 1 },
        { t: 'mc', q: 'She’s good … basketball.', o: ['at', 'in', 'on'], a: 0 },
        { t: 'picmc', q: 'You play it on ice with sticks.', o: ['tennis', 'hockey', 'badminton'], a: 1 },
        { t: 'mc', q: 'How often … you play tennis?', o: ['do', 'are', 'is'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'table tennis', o: ['tennis', 'tabletennis', 'basketball'], a: 1 },
        { t: 'order', a: 'I sometimes play badminton with my dad.' }
      ] }, { title: 'The sports club', intro: 'Mia and Sam talk about the school sports club.', script: [
        f('Mia', 'Sam, how often do you go to the sports club?'),
        m('Sam', 'Three times a week. I play basketball on Mondays and hockey on Fridays.'),
        f('Mia', 'Are you good at hockey?'),
        m('Sam', 'Yes, I am! And you?'),
        f('Mia', 'I never play hockey. I go climbing on Wednesdays. It’s great!')
      ], ex: [
        { t: 'mc', q: 'How often does Sam go to the club?', o: ['once a week', 'twice a week', 'three times a week'], a: 2 },
        { t: 'picmc', q: 'What does Sam play on Mondays?', o: ['basketball', 'tennis', 'hockey'], a: 0 },
        { t: 'picmc', q: 'What does Sam play on Fridays?', o: ['badminton', 'hockey', 'skiing'], a: 1 },
        { t: 'picmc', q: 'What does Mia do on Wednesdays?', o: ['skating', 'climbing', 'tabletennis'], a: 1 }
      ] }),

      U(8, 'Last weekend', 'Weekend activities (past)', [
        W('picnic', 'picnic', 'a meal you eat outside', 'We had a picnic in the park.', 'пикник'),
        W('camping', 'camping', 'sleeping in a tent outside', 'We went camping by the lake.', 'поход с палаткой'),
        W('fishing', 'fishing', 'catching fish', 'Grandpa went fishing on Sunday.', 'рыбалка'),
        W('cooking', 'cooking', 'making food', 'I helped Mum with the cooking.', 'готовка'),
        W('shopping', 'shopping', 'going to shops to buy things', 'We went shopping for new shoes.', 'поход по магазинам'),
        W('party', 'party', 'a time when friends eat, play and dance together', 'I went to Mia’s birthday party.', 'праздник, вечеринка'),
        W('museum', 'museum', 'a building with old and interesting things', 'We saw dinosaur bones at the museum.', 'музей'),
        W('video game', 'videogame', 'a game on a computer or TV', 'My brother played a video game all day!', 'видеоигра')
      ], { title: 'Look and say: What did you do?', rule: R([['What did you do last weekend?', 'I went fishing with Grandpa.'], ['go → went · have → had · see → saw · eat → ate', 'play → played · watch → watched · cook → cooked'], ['Did you go to the party?', 'Yes, I did. / No, I didn’t.']]), ex: [
        { t: 'mc', q: 'Last Sunday we … to the museum.', o: ['go', 'went', 'goed'], a: 1 },
        { t: 'mc', q: 'I … a sandwich at the picnic.', o: ['eat', 'eated', 'ate'], a: 2 },
        { t: 'mc', q: 'Did you play football? — No, I …', o: ['didn’t', 'don’t', 'wasn’t'], a: 0 },
        { t: 'picmc', q: 'We slept in a tent. We went …', o: ['shopping', 'camping', 'fishing'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'museum', o: ['party', 'museum', 'picnic'], a: 1 },
        { t: 'order', a: 'We had a picnic in the park.' }
      ] }, { title: 'Monday morning', intro: 'Sam and Mia talk about their weekend.', script: [
        f('Mia', 'Hi Sam! What did you do at the weekend?'),
        m('Sam', 'On Saturday I went fishing with my grandpa. I caught three fish!'),
        f('Mia', 'Wow! Did you eat them?'),
        m('Sam', 'Yes, we did. Grandma cooked them. What about you?'),
        f('Mia', 'I went to my cousin’s party on Saturday, and on Sunday we went to the museum.')
      ], ex: [
        { t: 'picmc', q: 'What did Sam do on Saturday?', o: ['fishing', 'camping', 'shopping'], a: 0 },
        { t: 'mc', q: 'How many fish did Sam catch?', o: ['two', 'three', 'four'], a: 1 },
        { t: 'mc', q: 'Who cooked the fish?', o: ['Grandpa', 'Sam', 'Grandma'], a: 2 },
        { t: 'picmc', q: 'Where did Mia go on Sunday?', o: ['party', 'museum', 'picnic'], a: 1 }
      ] }),

      U(9, 'At the café', 'Food and drink', [
        W('pizza', 'pizza', 'a round flat food with cheese and tomato', 'I’d like a big pizza, please.', 'пицца'),
        W('sandwich', 'sandwich', 'two pieces of bread with food between them', 'I’ve got a cheese sandwich for lunch.', 'бутерброд'),
        W('soup', 'soup', 'hot food you eat with a spoon', 'This tomato soup is very good.', 'суп'),
        W('salad', 'salad', 'cold vegetables mixed together', 'Mum always has a salad.', 'салат'),
        W('juice', 'juice', 'a drink made from fruit', 'Can I have an orange juice?', 'сок'),
        W('tea', 'tea', 'a hot drink, often with milk or lemon', 'Grandma drinks tea with milk.', 'чай'),
        W('pancakes', 'pancakes', 'thin round cakes you cook in a pan', 'We have pancakes on Sundays.', 'блины'),
        W('burger', 'burger', 'meat in a round bread roll', 'Dad ordered a burger and chips.', 'бургер')
      ], { title: 'Look and say: Would you like…?', rule: R([['Would you like some soup?', 'Yes, please. / No, thank you.'], ['What would you like?', 'I’d like a pizza, please.'], ['Can I have some juice, please?', 'some juice · a sandwich · an apple']]), ex: [
        { t: 'mc', q: '… you like some tea?', o: ['Would', 'Do', 'Are'], a: 0 },
        { t: 'mc', q: 'I’d like … orange juice, please.', o: ['a', 'an', 'some'], a: 1 },
        { t: 'picmc', q: 'You eat it with a spoon.', o: ['soup', 'pizza', 'burger'], a: 0 },
        { t: 'mc', q: 'Can I have … water, please?', o: ['a', 'some', 'an'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'pancakes', o: ['pizza', 'pancakes', 'salad'], a: 1 },
        { t: 'order', a: 'I would like a cheese sandwich, please.' }
      ] }, { title: 'At the IF Café', intro: 'Mia and her dad order lunch.', script: [
        m('Waiter', 'Hello! What would you like?'),
        f('Mia', 'I’d like a pizza with cheese and tomato, please.'),
        m('Dad', 'And I’d like the soup and a salad.'),
        m('Waiter', 'Would you like something to drink?'),
        f('Mia', 'Can I have an apple juice, please?'),
        m('Dad', 'And a tea for me, please. With lemon.')
      ], ex: [
        { t: 'picmc', q: 'What does Mia order?', o: ['burger', 'pizza', 'pancakes'], a: 1 },
        { t: 'picmc', q: 'What does Dad order with his soup?', o: ['sandwich', 'salad', 'pizza'], a: 1 },
        { t: 'mc', q: 'Mia’s juice is …', o: ['orange', 'apple', 'banana'], a: 1 },
        { t: 'mc', q: 'Dad has tea with …', o: ['milk', 'sugar', 'lemon'], a: 2 }
      ] }),

      U(10, 'Jobs', 'People and jobs', [
        W('doctor', 'doctor', 'a person who helps sick people get better', 'The doctor works in a hospital.', 'врач'),
        W('nurse', 'nurse', 'a person who looks after sick people', 'My aunt is a nurse.', 'медсестра'),
        W('teacher', 'teacher', 'a person who helps you learn at school', 'Our teacher is very kind.', 'учитель'),
        W('farmer', 'farmer', 'a person who works on a farm', 'The farmer has got fifty sheep.', 'фермер'),
        W('pilot', 'pilot', 'a person who flies a plane', 'The pilot flies to Astana every day.', 'пилот'),
        W('cook', 'cook', 'a person who makes food in a restaurant', 'The cook makes great pancakes.', 'повар'),
        W('firefighter', 'firefighter', 'a person who stops fires', 'Firefighters are very brave.', 'пожарный'),
        W('dentist', 'dentist', 'a doctor for your teeth', 'I go to the dentist twice a year.', 'стоматолог')
      ], { title: 'Look and say: What does she do?', rule: R([['What does she do?', 'She’s a nurse. She works in a hospital.'], ['He flies planes. He’s a pilot.', 'A farmer works on a farm.'], ['What do you want to be?', 'I want to be a doctor.']]), ex: [
        { t: 'mc', q: 'What does your mum do? — She … a teacher.', o: ['is', 'does', 'works'], a: 0 },
        { t: 'picmc', q: 'This person looks after your teeth.', o: ['dentist', 'doctor', 'cook'], a: 0 },
        { t: 'mc', q: 'A pilot … planes.', o: ['fly', 'flies', 'flying'], a: 1 },
        { t: 'mc', q: 'I want … a firefighter.', o: ['be', 'to be', 'being'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'farmer', o: ['farmer', 'pilot', 'nurse'], a: 0 },
        { t: 'order', a: 'My dad works in a hospital.' }
      ] }, { title: 'Family jobs', intro: 'Sam and Mia talk about their families’ jobs.', script: [
        f('Mia', 'What does your dad do, Sam?'),
        m('Sam', 'He’s a pilot. He flies to Almaty and Astana.'),
        f('Mia', 'Cool! My mum is a dentist and my uncle is a farmer.'),
        m('Sam', 'What do you want to be?'),
        f('Mia', 'I want to be a doctor. And you?'),
        m('Sam', 'A firefighter! They’re so brave.')
      ], ex: [
        { t: 'picmc', q: 'What does Sam’s dad do?', o: ['pilot', 'doctor', 'farmer'], a: 0 },
        { t: 'picmc', q: 'What does Mia’s mum do?', o: ['nurse', 'dentist', 'teacher'], a: 1 },
        { t: 'picmc', q: 'What does Mia want to be?', o: ['doctor', 'cook', 'pilot'], a: 0 },
        { t: 'picmc', q: 'What does Sam want to be?', o: ['farmer', 'firefighter', 'teacher'], a: 1 }
      ] }),

      U(11, 'In the countryside', 'Countryside', [
        W('mountain', 'mountain', 'a very high hill', 'There’s snow on the mountain.', 'гора'),
        W('river', 'river', 'water that goes across the land to the sea', 'The Tobol is a river in Kostanay.', 'река'),
        W('forest', 'forest', 'a place with a lot of trees', 'There are bears in the forest.', 'лес'),
        W('field', 'field', 'a big area of grass or plants on a farm', 'The cows are in the field.', 'поле'),
        W('farm', 'farm', 'land with animals and plants, and a house', 'My uncle lives on a farm.', 'ферма'),
        W('village', 'village', 'a very small town', 'Grandma lives in a village.', 'деревня'),
        W('cow', 'cow', 'a big farm animal that gives milk', 'The cow is black and white.', 'корова'),
        W('sheep', 'sheep', 'a farm animal with soft white wool', 'There are a lot of sheep on the hill.', 'овца')
      ], { title: 'Look and say: Is there a…?', rule: R([['Is there a river?', 'Yes, there is. / No, there isn’t.'], ['Are there any sheep?', 'Yes, there are some sheep.'], ['There isn’t a shop.', 'There aren’t any cars.']]), ex: [
        { t: 'mc', q: '… there a forest near the village?', o: ['Is', 'Are', 'Has'], a: 0 },
        { t: 'mc', q: 'Are there … cows on the farm?', o: ['a', 'any', 'an'], a: 1 },
        { t: 'picmc', q: 'It’s a very high hill.', o: ['field', 'mountain', 'river'], a: 1 },
        { t: 'mc', q: 'There … any shops in the village.', o: ['isn’t', 'aren’t', 'not'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'sheep', o: ['cow', 'sheep', 'horse'], a: 1 },
        { t: 'order', a: 'There are some sheep in the field.' }
      ] }, { title: 'Grandma’s village', intro: 'Sam tells Mia about his grandma’s village.', script: [
        f('Mia', 'Is your grandma’s village big?'),
        m('Sam', 'No, it’s very small. There isn’t a cinema or a supermarket.'),
        f('Mia', 'Is there a river?'),
        m('Sam', 'Yes, there is, and there’s a big forest. My uncle has got a farm with ten cows.'),
        f('Mia', 'Are there any sheep?'),
        m('Sam', 'Yes, there are lots!')
      ], ex: [
        { t: 'mc', q: 'The village is …', o: ['big', 'small', 'new'], a: 1 },
        { t: 'picmc', q: 'What isn’t in the village?', o: ['supermarket', 'river', 'forest'], a: 0 },
        { t: 'mc', q: 'How many cows has Sam’s uncle got?', o: ['five', 'ten', 'fifteen'], a: 1 },
        { t: 'mc', q: 'Are there any sheep?', o: ['Yes, there are lots.', 'No, there aren’t.'], a: 0 }
      ] }),

      U(12, 'Holidays', 'Holidays and travel', [
        W('suitcase', 'suitcase', 'a big bag for your clothes when you travel', 'My suitcase is very heavy.', 'чемодан'),
        W('map', 'map', 'a picture that shows where places are', 'Let’s look at the map.', 'карта'),
        W('camera', 'camera', 'you take photos with it', 'I took photos with my new camera.', 'фотоаппарат'),
        W('ticket', 'ticket', 'a paper you need to get on a plane or train', 'Here are our train tickets.', 'билет'),
        W('hotel', 'hotel', 'a building where you sleep on holiday', 'Our hotel is next to the beach.', 'гостиница'),
        W('island', 'island', 'land with water all round it', 'We went to a small island by boat.', 'остров'),
        W('passport', 'passport', 'a small book you need to go to other countries', 'Don’t forget your passport!', 'паспорт'),
        W('sunglasses', 'sunglasses', 'dark glasses for when it is sunny', 'Put on your sunglasses.', 'солнечные очки')
      ], { title: 'Look and say: I want to…', rule: R([['Where do you want to go?', 'I want to go to Burabay.'], ['What do you want to do?', 'I want to swim in the lake.'], ['Let’s take the camera!', 'Don’t forget your passport!']]), ex: [
        { t: 'mc', q: 'I want … a castle.', o: ['see', 'to see', 'seeing'], a: 1 },
        { t: 'picmc', q: 'You need it to go to another country.', o: ['ticket', 'passport', 'map'], a: 1 },
        { t: 'mc', q: '… forget your sunglasses!', o: ['Don’t', 'Not', 'No'], a: 0 },
        { t: 'picmc', q: 'Land with water all round it.', o: ['island', 'mountain', 'hotel'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'suitcase', o: ['camera', 'suitcase', 'ticket'], a: 1 },
        { t: 'order', a: 'I want to go to the beach.' }
      ] }, { title: 'Packing for holiday', intro: 'Mia is packing with her mum.', script: [
        f('Mum', 'Mia, is your suitcase ready? We go to the airport at eight.'),
        f('Mia', 'Nearly! I’ve got my T-shirts, my swimsuit and my sunglasses.'),
        f('Mum', 'Have you got your camera?'),
        f('Mia', 'Yes! I want to take photos of the island and the sea.'),
        f('Mum', 'Good. I’ve got the tickets and the passports. Let’s go!')
      ], ex: [
        { t: 'mc', q: 'What time do they go to the airport?', o: ['seven', 'eight', 'nine'], a: 1 },
        { t: 'picmc', q: 'What is in Mia’s suitcase?', o: ['sunglasses', 'map', 'passport'], a: 0 },
        { t: 'mc', q: 'Mia wants to take photos of the island and the …', o: ['hotel', 'sea', 'mountains'], a: 1 },
        { t: 'mc', q: 'Who has got the tickets and passports?', o: ['Mia', 'Mum', 'Dad'], a: 1 }
      ] })
    ]
  });
})();
