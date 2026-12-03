/* General English A1, modules 9–12 (original IF Academy material, director's 12-module plan, Dec 2026). */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  IFX.make('ge-a1', [
    { id: 'u9', t: 'Friends', topic: 'Friends and messages',
      v: ['People in my life', `
best friend | noun | the friend you like most | Dana is my best friend. | лучший друг
neighbour | noun | a person who lives next to you | Our neighbour has a big dog. | сосед
message | noun | words you send to someone on a phone | I sent her a message. | сообщение
call | verb | to talk to someone on the phone | I call my mum every evening. | звонить
meet | verb | to see someone at a place and time | Let's meet at the café at six. | встречаться
help | verb | to do something for someone | Can you help me with my homework? | помогать
funny | adjective | making you laugh | My brother is very funny. | смешной
kind | adjective | nice and friendly to other people | Our teacher is very kind. | добрый`],
      g: ['Object pronouns: me, you, him, her, us, them', "<p>Use <b>object pronouns</b> after a verb or a preposition.</p><table><tr><td>I → <b>me</b></td><td>Call <b>me</b> tonight.</td></tr><tr><td>he → <b>him</b> · she → <b>her</b></td><td>I like <b>him</b>. I sent <b>her</b> a message.</td></tr><tr><td>we → <b>us</b> · they → <b>them</b></td><td>Come with <b>us</b>! I see <b>them</b> every day.</td></tr><tr><td>it → <b>it</b> · you → <b>you</b></td><td>I love <b>it</b>. I can help <b>you</b>.</td></tr></table><p>Not: <s>She helps I.</s> → She helps <b>me</b>.</p>",
        [K.mc('Marat is my friend. I like ___ a lot.', ['he', 'him', 'his'], 1),
         K.mc('Aliya and Dana are here. Let\'s go with ___.', ['they', 'their', 'them'], 2),
         K.mc('Can you help ___? I\'m lost.', ['me', 'I', 'my'], 0),
         K.mc('My sister is in Astana. I call ___ every Sunday.', ['she', 'her', 'hers'], 1),
         K.gap('We\'re at the park. Come and meet ___!', 'us'),
         K.ord('I send him a message every day.')]],
      r: ['My best friend', "My name is Aruzhan and I live in Kostanay. My best friend is Dina. We are in the same English class at IF Academy. Dina is very funny and kind. She always helps me with my homework, and I help her with maths.\n\nWe don't live in the same street, but we meet every Saturday. We go to the park or to a café. On weekdays I send her messages and we call each other in the evening.\n\nDina has two brothers. They are very loud, but I like them. Her mum makes great baursaks. I love them!",
        [K.mc('Where do Aruzhan and Dina study English?', ['at school', 'at IF Academy', 'online'], 1),
         K.mc('Dina helps Aruzhan with …', ['maths', 'homework', 'cooking'], 1),
         K.mc('When do they meet?', ['every Saturday', 'every Sunday', 'every day'], 0),
         K.tf('Dina lives in the same street.', false),
         K.tf('Aruzhan likes Dina\'s brothers.', true)]] },

    { id: 'u10', t: 'Celebrations', topic: 'Holidays and parties',
      v: ['Special days', `
birthday | noun | the day you were born, every year | My birthday is in May. | день рождения
party | noun | a time when people eat, drink and dance together | Come to my party on Friday! | вечеринка
present | noun | something you give on a special day | Thank you for the present! | подарок
invite | verb | to ask someone to come to a party | I want to invite all my friends. | приглашать
celebrate | verb | to do something special on an important day | We celebrate Nauryz in March. | праздновать
guest | noun | a person you invite to your home | We have ten guests tonight. | гость
cake | noun | sweet food for a birthday | Let's make a chocolate cake. | торт
traditional | adjective | done in the same way for a long time | Beshbarmak is a traditional dish. | традиционный`],
      g: ['would like and want to', "<p>Use <b>would like</b> to ask and say what people want politely.</p><table><tr><td><b>Would you like</b> + noun?</td><td><b>Would you like</b> some tea? — Yes, please. / No, thank you.</td></tr><tr><td><b>I'd like</b> + noun / <b>to</b> + verb</td><td><b>I'd like</b> a piece of cake. <b>I'd like to</b> dance.</td></tr><tr><td><b>want to</b> + verb</td><td>I <b>want to</b> invite my friends. Do you <b>want to</b> come?</td></tr></table><p>Not: <s>I'd like dance.</s> → I'd like <b>to</b> dance.</p>",
        [K.mc('___ you like some juice?', ['Do', 'Would', 'Are'], 1),
         K.mc('I\'d like ___ my grandparents.', ['visit', 'to visit', 'visiting'], 1),
         K.mc('She wants ___ a cake.', ['make', 'to make', 'makes'], 1),
         K.mc('Would you like to come? — Yes, ___!', ['I would like', 'I\'d love to', 'I want'], 1),
         K.gap('I ___ like a cup of tea, please.', "'d", 'would'),
         K.ord('Would you like to come to my party?')]],
      r: ['Nauryz in our family', "Nauryz is on the twenty-second of March. It's the start of spring and the new year for many people in Kazakhstan. In my family, we celebrate it at my grandparents' house.\n\nMy grandmother makes nauryz kozhe, a traditional soup with seven things in it. We invite our neighbours and friends, and we have twenty guests! The children wear traditional clothes and sing songs. In the afternoon we go to the square in the city centre. There is music, dancing and horse games.\n\nThis year I'd like to help my grandmother in the kitchen. I want to learn how to make baursaks.",
        [K.mc('When is Nauryz?', ['1 January', '22 March', '25 December'], 1),
         K.mc('Nauryz kozhe is …', ['a cake', 'a soup', 'a dance'], 1),
         K.mc('How many guests come?', ['ten', 'twenty', 'seven'], 1),
         K.tf('The family goes to the city centre in the afternoon.', true),
         K.tf('The writer wants to learn to make a cake.', false)]] },

    { id: 'u11', t: 'Healthy living', topic: 'Health',
      v: ['My body and my health', `
head | noun | the top part of your body | My head hurts. | голова
back | noun | the part of your body behind you | I have a bad back. | спина
ill | adjective | not well | I'm ill today, so I'm at home. | больной
headache | noun | a pain in your head | I've got a headache. | головная боль
cold | noun | an illness with a hot head and a wet nose | She's got a cold. | простуда
medicine | noun | something you take when you are ill | Take this medicine three times a day. | лекарство
rest | verb | to relax and not work | You should rest this weekend. | отдыхать
healthy | adjective | good for your body | Fruit is healthy. | полезный, здоровый`],
      g: ['Imperatives and should', "<p>Use the <b>imperative</b> to give instructions, and <b>should</b> to give advice.</p><table><tr><td>Imperative +</td><td><b>Drink</b> a lot of water. <b>Go</b> to bed early.</td></tr><tr><td>Imperative −</td><td><b>Don't eat</b> a lot of sweets.</td></tr><tr><td><b>should</b> + verb</td><td>You <b>should</b> see a doctor. You <b>shouldn't</b> go to work.</td></tr><tr><td>Question</td><td><b>Should</b> I take some medicine?</td></tr></table><p>Not: <s>You should to rest.</s> → You should <b>rest</b>.</p>",
        [K.mc('You\'ve got a cold. You ___ stay at home.', ['should', 'shouldn\'t', 'don\'t'], 0),
         K.mc('___ eat too much sugar.', ['Not', 'Don\'t', 'No'], 1),
         K.mc('You should ___ more water.', ['drink', 'to drink', 'drinking'], 0),
         K.mc('I\'ve got a headache. ___ I take some medicine?', ['Do', 'Should', 'Am'], 1),
         K.gap('You ___ (not) play football today. You\'re ill.', "shouldn't", 'should not'),
         K.ord('You should go to bed early.')]],
      r: ['Ask Dr Aigerim', "Every week, Dr Aigerim answers your questions.\n\nDear Dr Aigerim, I'm a student and I often have headaches in the evening. I study for six hours every day on my computer. What should I do? — Timur, 19\n\nDear Timur, Don't sit at your computer for six hours! Stop every hour and walk for five minutes. You should drink more water — two litres a day. Go outside in the afternoon and get some fresh air. And don't use your phone in bed. You should sleep for eight hours. If the headaches don't stop, you should see a doctor. Good luck with your studies! — Dr Aigerim",
        [K.mc('When does Timur have headaches?', ['in the morning', 'in the evening', 'at night'], 1),
         K.mc('How many hours does he study on his computer?', ['four', 'six', 'eight'], 1),
         K.mc('How much water should he drink?', ['one litre', 'two litres', 'three litres'], 1),
         K.tf('Dr Aigerim says he should use his phone in bed.', false),
         K.tf('He should stop every hour and walk.', true)]] },

    { id: 'u12', t: 'Next summer', topic: 'Plans',
      v: ['Holiday plans', `
holiday | noun | time when you don't work or go to school | We're on holiday in July. | отпуск, каникулы
lake | noun | a lot of water with land all around it | We swim in the lake in summer. | озеро
mountains | noun | very high hills | They want to walk in the mountains. | горы
tent | noun | a small house of cloth for camping | We sleep in a tent. | палатка
ticket | noun | a paper you need to travel by train or plane | I've got the train tickets. | билет
pack | verb | to put things in a bag for a trip | Pack your bag tonight! | собирать вещи
stay | verb | to live somewhere for a short time | We're going to stay in a hotel. | останавливаться
relax | verb | to rest and enjoy yourself | I want to relax on the beach. | расслабляться`],
      g: ['be going to for plans', "<p>Use <b>be going to</b> + verb for plans and things you decided before.</p><table><tr><td>+</td><td>I'<b>m going to</b> visit Burabay. They'<b>re going to</b> stay in a tent.</td></tr><tr><td>−</td><td>She <b>isn't going to</b> work in August.</td></tr><tr><td>?</td><td><b>Are</b> you <b>going to</b> travel this summer? — Yes, I am. / No, I'm not.</td></tr><tr><td>Time</td><td>next week · next summer · this weekend · tomorrow</td></tr></table>",
        [K.mc('We ___ going to visit my aunt next week.', ['is', 'am', 'are'], 2),
         K.mc('I\'m going ___ in a hotel.', ['stay', 'to stay', 'staying'], 1),
         K.mc('___ she going to come with us?', ['Is', 'Are', 'Does'], 0),
         K.mc('They ___ going to fly. They\'re going to take the train.', ['aren\'t', 'don\'t', 'isn\'t'], 0),
         K.gap('What ___ you going to do next summer?', 'are'),
         K.ord('I am going to relax by the lake.')]],
      r: ['Our summer plans', "This summer my family is going to visit Burabay. It's a beautiful place in the north of Kazakhstan, with lakes, mountains and forests.\n\nWe're going to take the train from Kostanay to Kokshetau, and then a bus to the lake. We aren't going to stay in a hotel — we're going to sleep in a tent! My dad is going to fish every morning, and my mum is going to read and relax. My little brother and I are going to swim in the lake and walk in the mountains.\n\nI'm going to take a lot of photos. I'm going to pack my bag next week. I can't wait!",
        [K.mc('Where is Burabay?', ['in the south', 'in the north', 'in the east'], 1),
         K.mc('How are they going to travel to Kokshetau?', ['by plane', 'by car', 'by train'], 2),
         K.mc('Where are they going to sleep?', ['in a hotel', 'in a tent', 'in a flat'], 1),
         K.tf('Mum is going to fish every morning.', false),
         K.tf('The writer is going to pack next week.', true)]] }
  ]);
  IFX.listening('ge-a1', 'u9', { title: 'A message from Dana', intro: 'Aruzhan calls her friend Dana.', script: [
    f('Aruzhan', 'Hi Dana! Did you get my message?'), f('Dana', 'Yes, I did. Do you want to meet tomorrow?'),
    f('Aruzhan', 'Yes! Can we meet at the café at five?'), f('Dana', 'OK. Can my brother come with us? He wants to see you.'),
    f('Aruzhan', 'Of course! I like him. He\'s really funny.'), f('Dana', 'Great. See you tomorrow!')], ex: [
    K.mc('When do they want to meet?', ['today', 'tomorrow', 'on Sunday'], 1), K.mc('Where do they meet?', ['at the park', 'at the café', 'at school'], 1),
    K.mc('What time?', ['four o\'clock', 'five o\'clock', 'six o\'clock'], 1), K.mc('Who is going to come with Dana?', ['her sister', 'her brother', 'her mum'], 1)] });
  IFX.listening('ge-a1', 'u10', { title: 'A birthday invitation', intro: 'Marat invites Aliya to his birthday party.', script: [
    m('Marat', 'Aliya, it\'s my birthday on Saturday. Would you like to come to my party?'), f('Aliya', 'I\'d love to! What time?'),
    m('Marat', 'At seven o\'clock, at my flat. My mum is going to make a big cake.'), f('Aliya', 'Lovely! Would you like a book for a present?'),
    m('Marat', 'Oh, you don\'t need to bring a present! But I want to play games, so bring your guitar!'), f('Aliya', 'OK, see you on Saturday!')], ex: [
    K.mc('When is the party?', ['on Friday', 'on Saturday', 'on Sunday'], 1), K.mc('Where is the party?', ['at a café', 'at Marat\'s flat', 'at school'], 1),
    K.mc('Who is going to make the cake?', ['Marat', 'Aliya', 'Marat\'s mum'], 2), K.mc('What should Aliya bring?', ['a book', 'her guitar', 'a cake'], 1)] });
  IFX.listening('ge-a1', 'u11', { title: 'At the doctor\'s', intro: 'Timur is at the doctor\'s.', script: [
    f('Doctor', 'Good morning. What\'s the matter?'), m('Timur', 'I\'ve got a headache and a bad cold.'),
    f('Doctor', 'Let me see. You\'ve got a temperature too. You should stay in bed for two days.'), m('Timur', 'Should I take some medicine?'),
    f('Doctor', 'Yes. Take this medicine three times a day, after food. And drink a lot of water.'), m('Timur', 'Can I go to the gym?'),
    f('Doctor', 'No! Don\'t go to the gym this week. Rest!')], ex: [
    K.mc('What\'s the matter with Timur?', ['a bad back', 'a headache and a cold', 'a broken arm'], 1), K.mc('How long should he stay in bed?', ['one day', 'two days', 'a week'], 1),
    K.mc('How often should he take the medicine?', ['once a day', 'twice a day', 'three times a day'], 2), K.tf('Timur can go to the gym this week.', false)] });
  IFX.listening('ge-a1', 'u12', { title: 'Summer plans', intro: 'Two friends talk about the summer.', script: [
    m('Arman', 'What are you going to do this summer, Saule?'), f('Saule', 'I\'m going to visit my cousins in Almaty. We\'re going to walk in the mountains.'),
    m('Arman', 'Are you going to fly?'), f('Saule', 'No, we\'re going to take the train. It\'s cheaper. And you?'),
    m('Arman', 'I\'m not going to travel. I\'m going to work in my uncle\'s café in July.'), f('Saule', 'Oh! And in August?'),
    m('Arman', 'In August I\'m going to relax at the lake with my family.')], ex: [
    K.mc('Who is Saule going to visit?', ['her cousins', 'her grandmother', 'her friends'], 0), K.mc('How is Saule going to travel?', ['by plane', 'by train', 'by bus'], 1),
    K.mc('What is Arman going to do in July?', ['travel', 'work in a café', 'study'], 1), K.mc('Where is Arman going to be in August?', ['at the lake', 'in Almaty', 'at home'], 0)] });
})();
