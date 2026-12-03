/* Young Learners — Starters (Pre A1), children 6–8. 12 modules × 3 lessons: 1 Words · 2 Look and say · 3 Listen and play.
   Original IF Academy material (director, 3 Dec 2026). Pictures: app/pics.js (drawn cartoons, uploaded cartoon cards, then emoji). */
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

  IFX.course({
    id: 'yl-starters', track: 'kids', level: 'Starters', next: 'Movers', icon: '🧸', kids: true,
    title: 'IF Young Learners: Starters', sub: 'Look, listen and say — for children 6–8 (Pre A1)',
    blurb: '12 modules, 36 lessons: school, colours, family, animals, body, clothes, food, toys, home, transport, outdoors and play. Pictures, sounds and games on every page.',
    units: [
      U(1, 'Hello! My school', 'School things', [
        W('bag', 'bag', 'you carry your books in it', 'This is my school bag.', 'сумка'),
        W('book', 'book', 'you read it', 'Open your book, please.', 'книга'),
        W('pen', 'pen', 'you write with it', 'My pen is blue.', 'ручка'),
        W('pencil', 'pencil', 'you draw and write with it', 'I have got a pencil.', 'карандаш'),
        W('ruler', 'ruler', 'you draw straight lines with it', 'The ruler is long.', 'линейка'),
        W('crayon', 'crayon', 'a colour pencil for drawing', 'I draw with a red crayon.', 'мелок'),
        W('chair', 'chair', 'you sit on it', 'Sit on your chair.', 'стул'),
        W('computer', 'computer', 'a machine for games and work', 'The computer is on the desk.', 'компьютер')
      ], { title: 'Look and say: What’s this?', rule: R([['What’s this?', 'It’s a pen.'], ['Is it a book?', 'Yes, it is. / No, it isn’t.'], ['This is my bag.', 'This is my pencil.']]), ex: [
        { t: 'mc', pic: 'pen', q: 'What’s this?', o: ['It’s a pen.', 'It’s a book.', 'It’s a chair.'], a: 0 },
        { t: 'picmc', q: 'Find the ruler.', say: 'ruler', o: ['pencil', 'ruler', 'bag'], a: 1 },
        { t: 'mc', pic: 'book', q: 'Is it a bag?', o: ['Yes, it is.', 'No, it isn’t.'], a: 1 },
        { t: 'mc', scene: { pic: 'crayon', n: 4 }, q: 'How many crayons?', o: ['3', '4', '5'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'computer', o: ['chair', 'book', 'computer'], a: 2 },
        { t: 'order', a: 'This is my bag.' }
      ] }, { title: 'Lucy’s first day', intro: 'Lucy and Tom are at school.', script: [
        f('Lucy', 'Hello! I’m Lucy. What’s your name?'),
        m('Tom', 'Hi Lucy! I’m Tom. Look, this is my new bag.'),
        f('Lucy', 'Wow! It’s green. What’s this?'),
        m('Tom', 'It’s my pencil. And this is my ruler.'),
        f('Lucy', 'I’ve got a book and three crayons.')
      ], ex: [
        { t: 'mc', q: 'What’s the boy’s name?', o: ['Tom', 'Tim', 'Sam'], a: 0 },
        { t: 'picmc', q: 'What is new?', o: ['bag', 'chair', 'computer'], a: 0 },
        { t: 'mc', q: 'What colour is Tom’s bag?', o: ['red', 'green', 'blue'], a: 1 },
        { t: 'mc', scene: { pic: 'crayon', n: 3 }, q: 'How many crayons has Lucy got?', o: ['2', '3', '4'], a: 1 }
      ] }),

      U(2, 'Colours and shapes', 'Colours and shapes', [
        W('red', 'red', 'the colour of a strawberry', 'My hat is red.', 'красный'),
        W('blue', 'blue', 'the colour of the sky', 'The sea is blue.', 'синий'),
        W('green', 'green', 'the colour of grass', 'The frog is green.', 'зелёный'),
        W('yellow', 'yellow', 'the colour of the sun and bananas', 'The banana is yellow.', 'жёлтый'),
        W('circle', 'circle', 'a round shape', 'The sun is a circle.', 'круг'),
        W('square', 'square', 'a shape with four sides the same', 'The window is a square.', 'квадрат'),
        W('triangle', 'triangle', 'a shape with three sides', 'Draw a triangle.', 'треугольник'),
        W('star', 'star', 'a shape you see in the sky at night', 'I can see a star.', 'звезда')
      ], { title: 'Look and say: What colour is it?', rule: R([['What colour is it?', 'It’s red.'], ['a blue circle', 'a yellow star'], ['What shape is it?', 'It’s a triangle.']]), ex: [
        { t: 'mc', pic: 'sun', q: 'What colour is the sun?', o: ['yellow', 'blue', 'green'], a: 0 },
        { t: 'picmc', q: 'Find the triangle.', say: 'triangle', o: ['circle', 'square', 'triangle'], a: 2 },
        { t: 'picmc', q: 'Find the star.', say: 'star', o: ['star', 'heart', 'circle'], a: 0 },
        { t: 'mc', pic: 'circle', q: 'What shape is it?', o: ['It’s a square.', 'It’s a circle.', 'It’s a star.'], a: 1 },
        { t: 'picmc', q: 'Listen and choose the colour.', listen: 'green', o: ['red', 'green', 'blue'], a: 1 },
        { t: 'order', a: 'It is a yellow star.' }
      ] }, { title: 'Paint with Tom', intro: 'Tom and Lucy are painting.', script: [
        m('Tom', 'Look, Lucy! I’ve got a red circle.'),
        f('Lucy', 'Nice! My square is blue.'),
        m('Tom', 'What’s that? Is it a triangle?'),
        f('Lucy', 'Yes, it is. It’s a green triangle. And this is a yellow star.')
      ], ex: [
        { t: 'mc', q: 'What colour is Tom’s circle?', o: ['red', 'yellow', 'blue'], a: 0 },
        { t: 'picmc', q: 'What is blue?', o: ['circle', 'square', 'star'], a: 1 },
        { t: 'mc', q: 'The triangle is …', o: ['green', 'red', 'yellow'], a: 0 },
        { t: 'picmc', q: 'What is yellow?', o: ['triangle', 'star', 'circle'], a: 1 }
      ] }),

      U(3, 'My family', 'Family', [
        W('mum', 'mum', 'your mother', 'This is my mum.', 'мама'),
        W('dad', 'dad', 'your father', 'My dad is tall.', 'папа'),
        W('brother', 'brother', 'a boy in your family', 'My brother is six.', 'брат'),
        W('sister', 'sister', 'a girl in your family', 'My sister likes cats.', 'сестра'),
        W('grandma', 'grandma', 'your mum’s or dad’s mother', 'My grandma makes cakes.', 'бабушка'),
        W('grandpa', 'grandpa', 'your mum’s or dad’s father', 'My grandpa has got a dog.', 'дедушка'),
        W('baby', 'baby', 'a very young child', 'The baby is small.', 'малыш'),
        W('friend', 'friend', 'a person you like and play with', 'Lucy is my friend.', 'друг')
      ], { title: 'Look and say: Who’s this?', rule: R([['Who’s this?', 'This is my mum.'], ['He’s my brother.', 'She’s my sister.'], ['He’s happy. 😀', 'She’s sad. 😢']]), ex: [
        { t: 'mc', pic: 'grandma', q: 'Who’s this?', o: ['This is my grandma.', 'This is my dad.', 'This is my brother.'], a: 0 },
        { t: 'picmc', q: 'Find the baby.', say: 'baby', o: ['sister', 'baby', 'grandpa'], a: 1 },
        { t: 'mc', pic: 'brother', q: '… my brother.', o: ['He’s', 'She’s'], a: 0 },
        { t: 'mc', pic: 'sister', q: '… my sister.', o: ['He’s', 'She’s'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'dad', o: ['mum', 'dad', 'friend'], a: 1 },
        { t: 'order', a: 'This is my grandpa.' }
      ] }, { title: 'Tom’s photo', intro: 'Tom shows Lucy a family photo.', script: [
        f('Lucy', 'Who’s this, Tom?'),
        m('Tom', 'This is my grandpa. He’s funny!'),
        f('Lucy', 'And who’s this?'),
        m('Tom', 'That’s my sister, Anna. She’s seven. And this is our baby brother.'),
        f('Lucy', 'Oh, he’s small!')
      ], ex: [
        { t: 'picmc', q: 'Who is funny?', o: ['grandpa', 'mum', 'baby'], a: 0 },
        { t: 'mc', q: 'What’s Tom’s sister’s name?', o: ['Lucy', 'Anna', 'Kate'], a: 1 },
        { t: 'mc', q: 'How old is Anna?', o: ['6', '7', '8'], a: 1 },
        { t: 'picmc', q: 'Who is small?', o: ['grandpa', 'sister', 'baby'], a: 2 }
      ] }),

      U(4, 'Animals', 'Animals', [
        W('cat', 'cat', 'a small animal that says “miaow”', 'This is a cat.', 'кошка'),
        W('dog', 'dog', 'an animal that says “woof”', 'My dog is brown.', 'собака'),
        W('fish', 'fish', 'an animal that swims in water', 'The fish is blue.', 'рыба'),
        W('bird', 'bird', 'an animal that can fly', 'The bird is yellow.', 'птица'),
        W('snake', 'snake', 'a long animal with no legs', 'The snake is green.', 'змея'),
        W('spider', 'spider', 'a small animal with eight legs', 'A spider has got eight legs.', 'паук'),
        W('horse', 'horse', 'a big animal you can ride', 'The horse can run fast.', 'лошадь'),
        W('duck', 'duck', 'a bird that swims and says “quack”', 'The duck is in the water.', 'утка')
      ], { title: 'Look and say: How many?', rule: R([['How many birds?', 'Three birds.'], ['one cat', 'two cats'], ['It’s a dog.', 'They’re dogs.']]), ex: [
        { t: 'mc', scene: { pic: 'bird', n: 3 }, q: 'How many birds?', o: ['2', '3', '4'], a: 1 },
        { t: 'mc', scene: { pic: 'fish', n: 5 }, q: 'How many fish?', o: ['4', '5', '6'], a: 1 },
        { t: 'picmc', q: 'Which animal says “quack”?', o: ['duck', 'dog', 'cat'], a: 0 },
        { t: 'mc', pic: 'horse', q: 'What is it?', o: ['It’s a horse.', 'It’s a snake.', 'It’s a fish.'], a: 0 },
        { t: 'picmc', q: 'Which animal has eight legs?', o: ['bird', 'spider', 'snake'], a: 1 },
        { t: 'order', a: 'I can see two dogs.' }
      ] }, { title: 'Tom and his pets', intro: 'Listen to Tom and Lucy.', script: [
        m('Tom', 'Hello! I’m Tom. I’ve got a cat. Its name is Pickle. It’s orange!'),
        f('Lucy', 'I haven’t got a cat. I’ve got a fish. It’s very small.'),
        m('Tom', 'My grandma has got a dog and two ducks.'),
        f('Lucy', 'Look! A bird in the tree!')
      ], ex: [
        { t: 'picmc', q: 'What has Tom got?', o: ['dog', 'cat', 'fish'], a: 1 },
        { t: 'picmc', q: 'What has Lucy got?', o: ['fish', 'bird', 'spider'], a: 0 },
        { t: 'mc', scene: { pic: 'duck', n: 2 }, q: 'How many ducks has grandma got?', o: ['1', '2', '3'], a: 1 },
        { t: 'picmc', q: 'What is in the tree?', o: ['bird', 'cat', 'snake'], a: 0 }
      ] }),

      U(5, 'My body', 'Body and face', [
        W('eyes', 'eyes', 'you see with them', 'I’ve got two brown eyes.', 'глаза'),
        W('ears', 'ears', 'you hear with them', 'The rabbit has got long ears.', 'уши'),
        W('nose', 'nose', 'you smell with it', 'The clown has got a red nose.', 'нос'),
        W('mouth', 'mouth', 'you eat and talk with it', 'Open your mouth.', 'рот'),
        W('hands', 'hands', 'you hold things with them', 'Wash your hands.', 'руки (кисти)'),
        W('arms', 'arms', 'your hands are at the end of them', 'I’ve got two long arms.', 'руки'),
        W('legs', 'legs', 'you walk with them', 'A spider has got eight legs.', 'ноги'),
        W('monster', 'monster', 'a funny or scary animal from a story', 'The monster has got three eyes!', 'монстр')
      ], { title: 'Look and say: I’ve got…', rule: R([['I’ve got two eyes.', 'I haven’t got a tail.'], ['The monster has got three arms.', 'It hasn’t got a nose.'], ['Touch your nose!', 'Clap your hands!']]), ex: [
        { t: 'picmc', q: 'Touch your nose!', say: 'nose', o: ['ears', 'nose', 'mouth'], a: 1 },
        { t: 'mc', q: 'I’ve got two …', o: ['nose', 'eyes', 'mouth'], a: 1 },
        { t: 'picmc', q: 'Clap your hands!', say: 'hands', o: ['legs', 'arms', 'hands'], a: 2 },
        { t: 'mc', pic: 'monster', q: 'The monster … three eyes.', o: ['has got', 'have got'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'ears', o: ['ears', 'eyes', 'legs'], a: 0 },
        { t: 'order', a: 'I have got two hands.' }
      ] }, { title: 'Draw a monster', intro: 'Lucy tells Tom how to draw a monster.', script: [
        f('Lucy', 'Let’s draw a monster! It’s got a big green head.'),
        m('Tom', 'OK. How many eyes?'),
        f('Lucy', 'Three eyes! And a very big mouth.'),
        m('Tom', 'Has it got a nose?'),
        f('Lucy', 'No, it hasn’t. But it’s got four long arms!')
      ], ex: [
        { t: 'mc', q: 'The monster’s head is …', o: ['red', 'green', 'blue'], a: 1 },
        { t: 'mc', scene: { pic: 'eyes', n: 3 }, q: 'How many eyes?', o: ['2', '3', '4'], a: 1 },
        { t: 'picmc', q: 'The monster hasn’t got a …', o: ['mouth', 'nose', 'arms'], a: 1 },
        { t: 'mc', q: 'How many arms?', o: ['2', '3', '4'], a: 2 }
      ] }),

      U(6, 'Clothes', 'Clothes', [
        W('hat', 'hat', 'you wear it on your head', 'My hat is yellow.', 'шляпа, шапка'),
        W('T-shirt', 'tshirt', 'a shirt with short arms', 'I’m wearing a white T-shirt.', 'футболка'),
        W('dress', 'dress', 'a girl wears it; it is a top and skirt in one', 'Her dress is pink.', 'платье'),
        W('trousers', 'trousers', 'you wear them on your legs', 'His trousers are black.', 'брюки'),
        W('jacket', 'jacket', 'a short coat', 'Put on your jacket. It’s cold.', 'куртка'),
        W('socks', 'socks', 'you wear them on your feet in shoes', 'My socks are red.', 'носки'),
        W('shoes', 'shoes', 'you wear them on your feet outside', 'These are my new shoes.', 'туфли, обувь'),
        W('glasses', 'glasses', 'you wear them to see better', 'Grandpa is wearing glasses.', 'очки')
      ], { title: 'Look and say: I’m wearing…', rule: R([['I’m wearing a red hat.', 'She’s wearing a dress.'], ['He’s wearing blue trousers.', 'My socks are green.'], ['What are you wearing?', 'I’m wearing a T-shirt.']]), ex: [
        { t: 'picmc', q: 'Find the jacket.', say: 'jacket', o: ['dress', 'jacket', 'hat'], a: 1 },
        { t: 'mc', pic: 'glasses', q: 'Grandpa is wearing …', o: ['glasses', 'socks', 'a dress'], a: 0 },
        { t: 'mc', q: 'She’s … a pink dress.', o: ['wearing', 'wear'], a: 0 },
        { t: 'picmc', q: 'You wear them on your feet.', o: ['hat', 'shoes', 'tshirt'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'trousers', o: ['trousers', 'socks', 'dress'], a: 0 },
        { t: 'order', a: 'I am wearing a blue hat.' }
      ] }, { title: 'The school party', intro: 'Tom and Lucy are getting ready for a party.', script: [
        m('Tom', 'Lucy, what are you wearing to the party?'),
        f('Lucy', 'I’m wearing my new purple dress and white shoes.'),
        m('Tom', 'I’m wearing a blue T-shirt and black trousers.'),
        f('Lucy', 'And a hat?'),
        m('Tom', 'Yes! A big funny hat!')
      ], ex: [
        { t: 'picmc', q: 'What is Lucy wearing?', o: ['dress', 'trousers', 'jacket'], a: 0 },
        { t: 'mc', q: 'Lucy’s dress is …', o: ['pink', 'purple', 'red'], a: 1 },
        { t: 'mc', q: 'Tom’s T-shirt is …', o: ['blue', 'green', 'white'], a: 0 },
        { t: 'picmc', q: 'What is big and funny?', o: ['shoes', 'glasses', 'hat'], a: 2 }
      ] }),

      U(7, 'Food', 'Food', [
        W('apple', 'apple', 'a round red or green fruit', 'I like apples.', 'яблоко'),
        W('banana', 'banana', 'a long yellow fruit', 'The banana is yellow.', 'банан'),
        W('egg', 'egg', 'food that comes from a chicken', 'I have an egg for breakfast.', 'яйцо'),
        W('carrot', 'carrot', 'a long orange vegetable', 'Rabbits like carrots.', 'морковь'),
        W('bread', 'bread', 'you make sandwiches with it', 'Can I have some bread?', 'хлеб'),
        W('milk', 'milk', 'a white drink from a cow', 'I drink milk every day.', 'молоко'),
        W('cake', 'cake', 'sweet food for a birthday', 'Happy birthday! Here’s your cake.', 'торт'),
        W('ice cream', 'icecream', 'very cold sweet food', 'I love ice cream!', 'мороженое')
      ], { title: 'Look and say: I like…', rule: R([['I like apples. 😋', 'I don’t like carrots. 😖'], ['Do you like cake?', 'Yes, I do. / No, I don’t.'], ['Can I have some milk, please?', 'Here you are!']]), ex: [
        { t: 'picmc', q: 'Find the bread.', say: 'bread', o: ['cake', 'bread', 'egg'], a: 1 },
        { t: 'mc', q: 'Do you like bananas? — Yes, I …', o: ['do', 'like', 'am'], a: 0 },
        { t: 'mc', pic: 'milk', q: 'What is it?', o: ['It’s milk.', 'It’s an egg.', 'It’s a cake.'], a: 0 },
        { t: 'picmc', q: 'Which food is orange?', o: ['apple', 'carrot', 'milk'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'ice cream', o: ['cake', 'icecream', 'banana'], a: 1 },
        { t: 'order', a: 'I do not like eggs.' }
      ] }, { title: 'Lunch time', intro: 'Listen to Lucy and Tom at lunch.', script: [
        f('Lucy', 'I’m hungry! I’ve got a banana and an apple.'),
        m('Tom', 'I’ve got bread and an egg. I don’t like carrots!'),
        f('Lucy', 'Do you like cake?'),
        m('Tom', 'Yes, I do! And I love ice cream!'),
        f('Lucy', 'Can I have some milk, please?')
      ], ex: [
        { t: 'picmc', q: 'Which fruit has Lucy got?', o: ['banana', 'carrot', 'egg'], a: 0 },
        { t: 'picmc', q: 'What doesn’t Tom like?', o: ['cake', 'carrot', 'icecream'], a: 1 },
        { t: 'picmc', q: 'What does Tom love?', o: ['apple', 'egg', 'icecream'], a: 2 },
        { t: 'picmc', q: 'What does Lucy want to drink?', o: ['milk', 'bread', 'cake'], a: 0 }
      ] }),

      U(8, 'Toys', 'Toys', [
        W('ball', 'ball', 'a round toy you kick or throw', 'Let’s play with the ball!', 'мяч'),
        W('kite', 'kite', 'a toy that flies in the wind', 'My kite is in the sky.', 'воздушный змей'),
        W('car', 'car', 'a toy with four wheels', 'I have a red car.', 'машина'),
        W('robot', 'robot', 'a toy machine that looks like a person', 'My robot can talk.', 'робот'),
        W('balloon', 'balloon', 'a toy full of air', 'The balloon is red.', 'шарик'),
        W('teddy', 'teddy', 'a soft toy bear', 'My teddy is brown.', 'плюшевый мишка'),
        W('doll', 'doll', 'a toy that looks like a baby or a girl', 'My doll has got long hair.', 'кукла'),
        W('train', 'train', 'a long toy that goes on a track', 'The train goes round and round.', 'поезд')
      ], { title: 'Look and say: Have you got…?', rule: R([['I’ve got a kite.', 'I haven’t got a robot.'], ['Have you got a ball?', 'Yes, I have. / No, I haven’t.'], ['This is my teddy.', 'These are my balloons.']]), ex: [
        { t: 'picmc', q: 'Find the kite.', say: 'kite', o: ['car', 'kite', 'ball'], a: 1 },
        { t: 'mc', pic: 'robot', q: 'What is it?', o: ['a robot', 'a teddy', 'a doll'], a: 0 },
        { t: 'mc', scene: { pic: 'balloon', n: 6 }, q: 'How many balloons?', o: ['5', '6', '7'], a: 1 },
        { t: 'mc', q: 'Have you got a train? — No, I …', o: ['haven’t', 'don’t', 'isn’t'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'doll', o: ['teddy', 'doll', 'balloon'], a: 1 },
        { t: 'order', a: 'Have you got a ball?' }
      ] }, { title: 'At the toy shop', intro: 'Listen to Lucy in the toy shop.', script: [
        f('Lucy', 'Wow! Look at all the toys!'),
        m('Tom', 'I like the robot. It can talk!'),
        f('Lucy', 'Have you got a kite, Tom?'),
        m('Tom', 'No, I haven’t. But I’ve got a train.'),
        f('Lucy', 'I want the brown teddy. It’s so soft!')
      ], ex: [
        { t: 'picmc', q: 'What can talk?', o: ['teddy', 'robot', 'kite'], a: 1 },
        { t: 'picmc', q: 'What hasn’t Tom got?', o: ['kite', 'train', 'robot'], a: 0 },
        { t: 'picmc', q: 'What does Lucy want?', o: ['ball', 'doll', 'teddy'], a: 2 },
        { t: 'mc', q: 'The teddy is …', o: ['brown', 'white', 'red'], a: 0 }
      ] }),

      U(9, 'My home', 'House', [
        W('house', 'house', 'a building where a family lives', 'My house is big.', 'дом'),
        W('door', 'door', 'you open it to go in', 'Close the door, please.', 'дверь'),
        W('window', 'window', 'you look out of it', 'The cat is at the window.', 'окно'),
        W('bed', 'bed', 'you sleep in it', 'My teddy is on my bed.', 'кровать'),
        W('sofa', 'sofa', 'a long soft seat for two or three people', 'Dad is on the sofa.', 'диван'),
        W('bath', 'bath', 'you wash in it', 'The duck is in the bath.', 'ванна'),
        W('clock', 'clock', 'it tells you the time', 'The clock is on the wall.', 'часы'),
        W('mirror', 'mirror', 'you see your face in it', 'Look in the mirror!', 'зеркало')
      ], { title: 'Look and say: Where is it?', rule: R([['Where’s the cat?', 'It’s on the bed.'], ['in · on · under', 'The ball is under the sofa.'], ['There’s a clock.', 'There are two windows.']]), ex: [
        { t: 'mc', q: 'The duck is … the bath.', o: ['in', 'under'], a: 0 },
        { t: 'picmc', q: 'You sleep in it.', o: ['sofa', 'bed', 'bath'], a: 1 },
        { t: 'mc', pic: 'clock', q: 'Where’s the clock?', o: ['It’s on the wall.', 'It’s in the bath.'], a: 0 },
        { t: 'mc', scene: { pic: 'window', n: 4 }, q: 'How many windows?', o: ['There are three.', 'There are four.', 'There are five.'], a: 1 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'mirror', o: ['door', 'mirror', 'window'], a: 1 },
        { t: 'order', a: 'The ball is under the sofa.' }
      ] }, { title: 'Where’s Pickle?', intro: 'Tom can’t find his cat.', script: [
        m('Tom', 'Mum! Where’s Pickle?'),
        f('Mum', 'Is he on your bed?'),
        m('Tom', 'No, he isn’t. Is he under the sofa?'),
        f('Mum', 'No… Look! He’s in the bath!'),
        m('Tom', 'Pickle! You funny cat!')
      ], ex: [
        { t: 'mc', q: 'Pickle is a …', o: ['dog', 'cat', 'duck'], a: 1 },
        { t: 'picmc', q: 'Pickle isn’t on the …', o: ['bed', 'clock', 'mirror'], a: 0 },
        { t: 'picmc', q: 'Where is Pickle?', o: ['sofa', 'bath', 'window'], a: 1 },
        { t: 'order', a: 'He is in the bath.' }
      ] }),

      U(10, 'Let’s go!', 'Transport', [
        W('bus', 'bus', 'a big car for a lot of people', 'We go to school by bus.', 'автобус'),
        W('bike', 'bike', 'it has two wheels; you ride it', 'I ride my bike in the park.', 'велосипед'),
        W('boat', 'boat', 'it goes on water', 'The boat is on the lake.', 'лодка'),
        W('plane', 'plane', 'it flies in the sky', 'The plane is very fast.', 'самолёт'),
        W('lorry', 'lorry', 'a very big car that carries things', 'The lorry is long.', 'грузовик'),
        W('motorbike', 'motorbike', 'a big fast bike with an engine', 'Uncle Sam has got a motorbike.', 'мотоцикл'),
        W('helicopter', 'helicopter', 'it flies and goes up and down', 'The helicopter is noisy.', 'вертолёт'),
        W('jeep', 'jeep', 'a strong car for roads in the country', 'Grandpa drives a green jeep.', 'джип')
      ], { title: 'Look and say: Is it a…?', rule: R([['Is it a plane?', 'Yes, it is. / No, it isn’t.'], ['Let’s go by bus!', 'I go to school by car.'], ['It’s big. It’s fast.', 'It’s small. It’s slow.']]), ex: [
        { t: 'mc', pic: 'plane', q: 'Is it a boat?', o: ['Yes, it is.', 'No, it isn’t.'], a: 1 },
        { t: 'picmc', q: 'It goes on water.', o: ['boat', 'bus', 'jeep'], a: 0 },
        { t: 'picmc', q: 'It has got two wheels and no engine.', o: ['motorbike', 'bike', 'lorry'], a: 1 },
        { t: 'mc', q: 'Let’s go … bus!', o: ['by', 'on', 'in'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'helicopter', o: ['plane', 'helicopter', 'lorry'], a: 1 },
        { t: 'order', a: 'I go to school by bus.' }
      ] }, { title: 'A trip to Grandpa', intro: 'Lucy’s family visits Grandpa in the village.', script: [
        f('Lucy', 'Mum, how do we go to Grandpa’s house?'),
        f('Mum', 'We go by train, and then by bus.'),
        f('Lucy', 'Look! A helicopter in the sky!'),
        f('Mum', 'And there’s Grandpa with his green jeep!'),
        f('Lucy', 'Hello, Grandpa! Can we go in the boat on the lake?')
      ], ex: [
        { t: 'picmc', q: 'They go by train and then by …', o: ['bus', 'plane', 'bike'], a: 0 },
        { t: 'picmc', q: 'What is in the sky?', o: ['boat', 'helicopter', 'lorry'], a: 1 },
        { t: 'mc', q: 'Grandpa’s jeep is …', o: ['red', 'green', 'yellow'], a: 1 },
        { t: 'picmc', q: 'Lucy wants to go in the …', o: ['motorbike', 'jeep', 'boat'], a: 2 }
      ] }),

      U(11, 'Outside', 'Park and beach', [
        W('tree', 'tree', 'a big plant with leaves', 'The bird is in the tree.', 'дерево'),
        W('flower', 'flower', 'the pretty, coloured part of a plant', 'This flower is pink.', 'цветок'),
        W('sun', 'sun', 'it is yellow and hot in the sky', 'The sun is hot today.', 'солнце'),
        W('cloud', 'cloud', 'it is white or grey in the sky', 'There’s a big cloud.', 'облако'),
        W('sea', 'sea', 'a lot of salty water', 'The sea is blue.', 'море'),
        W('beach', 'beach', 'sand next to the sea', 'We play on the beach.', 'пляж'),
        W('shell', 'shell', 'you find it on the beach', 'I’ve got a pink shell.', 'ракушка'),
        W('frog', 'frog', 'a small green animal that jumps', 'The frog is on the flower.', 'лягушка')
      ], { title: 'Look and say: What can you see?', rule: R([['What can you see?', 'I can see a frog.'], ['There’s a tree.', 'There are three flowers.'], ['It’s sunny! ☀️', 'It’s cloudy. ☁️']]), ex: [
        { t: 'picmc', q: 'I can see a frog.', say: 'frog', o: ['duck', 'frog', 'fish'], a: 1 },
        { t: 'mc', scene: { pic: 'flower', n: 5 }, q: 'There are … flowers.', o: ['four', 'five', 'six'], a: 1 },
        { t: 'picmc', q: 'You find it on the beach.', o: ['shell', 'tree', 'cloud'], a: 0 },
        { t: 'mc', q: 'There … a big tree.', o: ['is', 'are'], a: 0 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'cloud', o: ['sun', 'cloud', 'sea'], a: 1 },
        { t: 'order', a: 'I can see the sea.' }
      ] }, { title: 'A day at the lake', intro: 'Tom and Lucy are at the lake.', script: [
        m('Tom', 'It’s sunny today! What can you see, Lucy?'),
        f('Lucy', 'I can see a frog! It’s on a big flower.'),
        m('Tom', 'And I can see two ducks in the water.'),
        f('Lucy', 'Look, I’ve got three shells!'),
        m('Tom', 'Oh no, a big grey cloud. Let’s go home!')
      ], ex: [
        { t: 'picmc', q: 'Where is the frog?', o: ['tree', 'flower', 'beach'], a: 1 },
        { t: 'mc', scene: { pic: 'duck', n: 2 }, q: 'How many ducks?', o: ['1', '2', '3'], a: 1 },
        { t: 'mc', q: 'How many shells has Lucy got?', o: ['2', '3', '4'], a: 1 },
        { t: 'mc', q: 'The cloud is …', o: ['white', 'grey', 'blue'], a: 1 }
      ] }),

      U(12, 'I can play!', 'Actions and sport', [
        W('run', 'run', 'go very fast on your legs', 'I can run fast.', 'бегать'),
        W('jump', 'jump', 'go up into the air', 'The frog can jump.', 'прыгать'),
        W('swim', 'swim', 'move in the water', 'Fish can swim.', 'плавать'),
        W('sing', 'sing', 'make music with your mouth', 'Let’s sing a song!', 'петь'),
        W('dance', 'dance', 'move to music', 'My sister can dance.', 'танцевать'),
        W('ride a bike', 'ridebike', 'go on a bike', 'I can ride a bike.', 'кататься на велосипеде'),
        W('play football', 'football', 'kick a ball with your friends', 'We play football after school.', 'играть в футбол'),
        W('draw', 'draw', 'make a picture with a pencil', 'Can you draw a cat?', 'рисовать')
      ], { title: 'Look and say: Can you…?', rule: R([['I can swim.', 'I can’t fly.'], ['Can you dance?', 'Yes, I can. / No, I can’t.'], ['Fish can swim.', 'Birds can fly.']]), ex: [
        { t: 'picmc', q: 'Fish can …', o: ['run', 'swim', 'sing'], a: 1 },
        { t: 'mc', q: 'Can you jump? — Yes, I …', o: ['can', 'am', 'do'], a: 0 },
        { t: 'mc', pic: 'snake', q: 'A snake … run.', o: ['can', 'can’t'], a: 1 },
        { t: 'picmc', q: 'Let’s sing a song!', say: 'sing', o: ['dance', 'draw', 'sing'], a: 2 },
        { t: 'picmc', q: 'Listen and choose.', listen: 'ride a bike', o: ['ridebike', 'football', 'swim'], a: 0 },
        { t: 'order', a: 'I can play football.' }
      ] }, { title: 'The talent show', intro: 'Children at IF Academy show what they can do.', script: [
        m('Tom', 'Hello! I’m Tom. I can play football and I can run very fast!'),
        f('Lucy', 'I’m Lucy. I can’t sing, but I can dance!'),
        m('Tom', 'Can you draw, Lucy?'),
        f('Lucy', 'Yes, I can! Look, this is my picture of a horse.'),
        m('Tom', 'Wow! Well done!')
      ], ex: [
        { t: 'picmc', q: 'What can Tom play?', o: ['football', 'draw', 'swim'], a: 0 },
        { t: 'picmc', q: 'What can’t Lucy do?', o: ['dance', 'sing', 'draw'], a: 1 },
        { t: 'picmc', q: 'What can Lucy do?', o: ['dance', 'swim', 'ridebike'], a: 0 },
        { t: 'picmc', q: 'What is in Lucy’s picture?', o: ['dog', 'horse', 'duck'], a: 1 }
      ] })
    ]
  });
})();
