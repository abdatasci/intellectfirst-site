/* General English B1, modules 9–12 (original IF Academy material, director's 12-module plan, Dec 2026). */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  IFX.make('ge-b1', [
    { id: 'u9', t: 'Then and now', topic: 'Changes over time',
      v: ['How life has changed', `
childhood | noun | the time when you are a child | I had a happy childhood in the village. | детство
grow up | phrasal verb | to change from a child to an adult | I grew up in Rudny. | вырасти
generation | noun | all the people born at about the same time | My parents' generation didn't have smartphones. | поколение
remember | verb | to have something in your mind from the past | I remember my first day at school. | помнить
modern | adjective | new, of the present time | Modern cities are full of glass buildings. | современный
old-fashioned | adjective | not modern any more | My grandfather's phone is very old-fashioned. | старомодный
nowadays | adverb | at the present time | Nowadays, everyone pays by card. | в наши дни
miss | verb | to feel sad that something is not there any more | I miss the long summer holidays. | скучать`],
      g: ['used to for past habits and states', "<p>Use <b>used to</b> + verb for things that were true or happened regularly in the past but don't now.</p><table><tr><td>+</td><td>I <b>used to</b> walk to school. We <b>used to</b> live in a village.</td></tr><tr><td>−</td><td>She <b>didn't use to</b> like vegetables.</td></tr><tr><td>?</td><td><b>Did</b> you <b>use to</b> play outside?</td></tr><tr><td>Present habit</td><td>Use <b>usually</b> + present simple: I <b>usually</b> take the bus now.</td></tr></table><p>Not: <s>I use to play football now.</s> · <s>Did you used to…?</s></p>",
        [K.mc('When I was a child, I ___ climb trees every day.', ['use to', 'used to', 'was used'], 1),
         K.mc('My parents ___ have a car. They went everywhere by bus.', ['didn\'t use to', 'didn\'t used to', 'used not'], 0),
         K.mc('___ you use to watch cartoons on Saturday mornings?', ['Do', 'Did', 'Were'], 1),
         K.mc('Choose the correct sentence.', ['I use to go to the gym now.', 'I usually go to the gym now.', 'I used to go to the gym now.'], 1),
         K.gap('Kostanay ___ (be) much smaller fifty years ago.', 'used to be'),
         K.ord('We used to spend every summer at my grandparents\' house.')]],
      r: ['Three generations, one city', "We asked three people from the same Kostanay family about growing up in their city.\n\nAkhmet, 78: \"When I was a boy, there used to be fields where the shopping centres are now. We didn't use to have a television, so we played football in the street until it was dark. In winter we used to go skating on the frozen river.\"\n\nRaushan, 49, his daughter: \"I grew up in the 1980s. We used to queue for hours to buy bread and sugar. But I remember that everybody knew their neighbours. We used to leave our doors open!\"\n\nAlina, 16, his granddaughter: \"My childhood was very different. I used to spend hours on my tablet, and I still do. Nowadays I order food and clothes online. But I envy my grandfather a little. His childhood sounds more exciting than mine. I miss going outside — and I'm only sixteen!\"\n\nWhat has changed most? All three agree: technology. What hasn't changed? \"The winters,\" laughs Akhmet. \"They are still very, very cold.\"",
        [K.mc('What used to be where the shopping centres are now?', ['houses', 'fields', 'a river'], 1),
         K.mc('What did Raushan\'s family use to do?', ['queue for food', 'go skating', 'shop online'], 0),
         K.mc('How does Alina feel about her grandfather\'s childhood?', ['It sounds boring.', 'It sounds exciting.', 'It sounds dangerous.'], 1),
         K.tf('Raushan says neighbours used to know each other well.', true),
         K.tf('Akhmet says winters are warmer now.', false)]] },

    { id: 'u10', t: 'Dream world', topic: 'Imagination and wishes',
      v: ['Dreams and possibilities', `
imagine | verb | to make a picture of something in your mind | Imagine you had a million dollars. | представлять
dream | noun / verb | something you really want to happen | Her dream is to open a restaurant. | мечта
lottery | noun | a game where you can win a lot of money | He won the lottery last year. | лотерея
quit | verb | to stop doing something, e.g. a job | I'd quit my job and travel. | бросать, уходить
charity | noun | an organisation that helps people in need | They gave half the money to charity. | благотворительность
invisible | adjective | impossible to see | If I were invisible, I'd visit the White House. | невидимый
superpower | noun | a special ability, like flying | What superpower would you choose? | суперспособность
realistic | adjective | possible to achieve | Is your plan realistic? | реалистичный`],
      g: ['Second conditional', "<p>Use the <b>second conditional</b> for imaginary or unlikely situations in the present or future.</p><table><tr><td><b>If</b> + past simple, <b>would</b> + verb</td><td><b>If</b> I <b>won</b> the lottery, I'<b>d buy</b> a house.</td></tr><tr><td><b>If I were</b> you…</td><td><b>If I were</b> you, I'<b>d apply</b> for the job. (advice)</td></tr><tr><td>Question</td><td>What <b>would</b> you <b>do if</b> you <b>could</b> fly?</td></tr><tr><td>Compare</td><td>If it <b>rains</b>, we'<b>ll</b> stay in. (real) · If I <b>had</b> wings, I'<b>d</b> fly. (imaginary)</td></tr></table>",
        [K.mc('If I ___ more time, I\'d learn Chinese.', ['have', 'had', 'would have'], 1),
         K.mc('What would you do if you ___ invisible?', ['are', 'were', 'will be'], 1),
         K.mc('If she won the lottery, she ___ her job.', ['will quit', 'would quit', 'quits'], 1),
         K.mc('If I ___ you, I\'d talk to the manager.', ['am', 'was being', 'were'], 2),
         K.gap('If we lived by the sea, we ___ (swim) every day.', "'d swim", 'would swim'),
         K.ord('What would you do if you could fly?')]],
      r: ['What would you do with a million?', "Every week, the radio programme \"Morning Kostanay\" asks listeners one question. This week it was: \"What would you do if you won a million dollars?\" Here are some of the answers.\n\n\"I wouldn't quit my job — I love being a doctor. But I'd buy my parents a house with a big garden, because they've worked hard all their lives.\" — Saule, 34\n\n\"If I won that much money, I'd travel around the world for a year. I'd start in Japan and finish in Brazil. Then I'd come home and open a small café.\" — Ruslan, 26\n\n\"Honestly? I'd be worried. I've read that a lot of lottery winners are unhappier after five years. If I were rich, my friends wouldn't be sure if they liked me or my money. I'd give most of it to charity.\" — Dina, 41\n\nAnd our favourite answer came from eight-year-old Timur: \"I'd buy a superpower. I'd be invisible so nobody could see me eating sweets.\"",
        [K.mc('Why wouldn\'t Saule quit her job?', ['She needs the money.', 'She loves her job.', 'Her parents work there.'], 1),
         K.mc('Where would Ruslan start his trip?', ['Brazil', 'Japan', 'Kazakhstan'], 1),
         K.mc('What would Dina do with most of the money?', ['give it to charity', 'buy a house', 'travel'], 0),
         K.tf('Dina thinks lottery winners are always happier.', false),
         K.tf('Timur would use his superpower to eat sweets secretly.', true)]] },

    { id: 'u11', t: 'Sport and competition', topic: 'Sport',
      v: ['Training and competing', `
athlete | noun | a person who is good at sport and competes | She's one of the best athletes in the country. | спортсмен
coach | noun | a person who trains a sports team or athlete | Our coach is very strict. | тренер
compete | verb | to try to win against others | He competed in the Asian Games. | соревноваться
train | verb | to practise a sport to get better | They train five times a week. | тренироваться
beat | verb | to win against someone | Kazakhstan beat Uzbekistan 2–1. | обыгрывать
injury | noun | damage to your body, e.g. in sport | He missed the match because of an injury. | травма
fit | adjective | healthy and strong because of exercise | You need to be very fit to play hockey. | в форме
give up | phrasal verb | to stop trying | Never give up! | сдаваться`],
      g: ['Ability: can, could, be able to', "<p>Use <b>can</b>, <b>could</b> and <b>be able to</b> to talk about ability.</p><table><tr><td><b>can / can't</b> — present</td><td>She <b>can</b> run 10 km in 40 minutes.</td></tr><tr><td><b>could / couldn't</b> — general past ability</td><td>I <b>could</b> swim when I was five.</td></tr><tr><td><b>was able to / managed to</b> — one success in the past</td><td>He was injured, but he <b>was able to</b> finish the race.</td></tr><tr><td><b>will be able to</b> — future</td><td>If you train hard, you'<b>ll be able to</b> compete next year.</td></tr><tr><td>After other verbs</td><td>I'd love <b>to be able to</b> ski. I've never <b>been able to</b> do a handstand.</td></tr></table>",
        [K.mc('When I was ten, I ___ do a handstand.', ['can', 'could', 'will be able to'], 1),
         K.mc('If you keep training, you ___ run a marathon next year.', ['can', 'could', 'will be able to'], 2),
         K.mc('The road was icy, but we ___ get to the stadium on time.', ['could', 'were able to', 'can'], 1),
         K.mc('I\'d love ___ play the guitar.', ['to can', 'to be able to', 'could'], 1),
         K.gap('I\'ve never ___ (be able to) swim well.', 'been able to'),
         K.ord('She was able to finish the race despite her injury.')]],
      r: ['From Kostanay to the podium', "When Elnura was eight, she couldn't swim at all. Today, at twenty-two, she is one of the best open-water swimmers in Central Asia.\n\n\"My parents took me to the pool because I was always ill,\" she remembers. \"I hated it at first. I couldn't put my face in the water!\" But her coach, Viktor Sergeyevich, saw something special. \"She wasn't the fastest, but she never gave up. That's more important than talent.\"\n\nThe road wasn't easy. At seventeen, Elnura had a serious shoulder injury and couldn't train for eight months. \"I thought I would never be able to compete again,\" she says. But after a long recovery, she was able to return to the pool stronger than before. Last year she beat swimmers from twelve countries to win a gold medal in the 10-kilometre race.\n\nNow she trains twice a day, six days a week. Her next dream? \"If everything goes well, I'll be able to compete at the Olympics. That's what I think about every time I get tired.\"",
        [K.mc('Why did Elnura start swimming?', ['Her friends swam.', 'She was often ill.', 'She loved water.'], 1),
         K.mc('What does her coach say is more important than talent?', ['speed', 'never giving up', 'a good pool'], 1),
         K.mc('How long couldn\'t she train after her injury?', ['two months', 'eight months', 'a year'], 1),
         K.tf('She won a gold medal in a 10-kilometre race.', true),
         K.tf('She trains every day of the week.', false)]] },

    { id: 'u12', t: 'Keeping in touch', topic: 'Communication',
      v: ['Messages and conversations', `
announce | verb | to tell people something officially | The company announced the news yesterday. | объявлять
mention | verb | to say something briefly | She mentioned that she was moving. | упоминать
reply | verb / noun | to answer a message or letter | He didn't reply to my email. | отвечать
gossip | noun | talk about other people's private lives | Don't believe all the gossip. | сплетни
rumour | noun | a story that may not be true | There's a rumour that the school will close. | слух
explain | verb | to make something clear | Can you explain the rule again? | объяснять
admit | verb | to agree that something bad is true | He admitted that he was wrong. | признавать
voice message | noun | a recorded spoken message | She sent me a three-minute voice message! | голосовое сообщение`],
      g: ['Reported speech: statements and questions', "<p>When we report what someone said, the verb usually moves <b>one tense back</b>.</p><table><tr><td>\"I <b>am</b> tired.\"</td><td>She said (that) she <b>was</b> tired.</td></tr><tr><td>\"We'<b>ll</b> call you.\"</td><td>They said they <b>would</b> call me.</td></tr><tr><td>\"I'<b>ve</b> finished.\"</td><td>He told me he <b>had</b> finished.</td></tr><tr><td>Questions</td><td>\"Where <b>do</b> you live?\" → She asked me where I <b>lived</b>. \"Are you OK?\" → He asked <b>if</b> I <b>was</b> OK.</td></tr></table><p><b>say</b> (something) · <b>tell</b> + person: She <b>told me</b>… Not: <s>She said me…</s></p>",
        [K.mc('\"I\'m busy.\" → He said he ___ busy.', ['is', 'was', 'were'], 1),
         K.mc('She ___ me that she was moving to Almaty.', ['said', 'told', 'asked'], 1),
         K.mc('\"Will you come?\" → He asked if I ___ come.', ['will', 'would', 'can'], 1),
         K.mc('\"Where do you work?\" → She asked me where I ___.', ['work', 'did work', 'worked'], 2),
         K.gap('\"I have lost my keys.\" → He said he ___ lost his keys.', 'had'),
         K.ord('She asked me if I wanted to join the team.')]],
      r: ['Are voice messages killing conversation?', "Voice messages are now the most popular way to communicate for many young people in Kazakhstan. But not everyone is a fan.\n\nWe asked our readers what they thought. Gulmira, 52, told us that her son sent her voice messages that were five minutes long. \"I asked him why he didn't just call me. He said that calling was 'too stressful'!\"\n\nMarat, 19, explained that he preferred voice messages because he could reply when he wanted. \"My friends said that phone calls were for emergencies only,\" he admitted.\n\nBut a psychologist we spoke to mentioned a problem. She said that people were losing the skill of real conversation — listening, waiting and responding in real time. \"A voice message is a speech, not a conversation,\" she explained. \"Nobody can interrupt you or ask a question.\"\n\nSo what should we do? Her advice was simple: \"Call someone you love this week. Don't send a message. Just talk.\"",
        [K.mc('How long are the voice messages from Gulmira\'s son?', ['one minute', 'five minutes', 'ten minutes'], 1),
         K.mc('Why does Marat prefer voice messages?', ['They are cheaper.', 'He can reply when he wants.', 'They are shorter.'], 1),
         K.mc('According to the psychologist, a voice message is like …', ['a speech', 'a letter', 'a phone call'], 0),
         K.tf('Marat\'s friends think phone calls are for emergencies.', true),
         K.tf('The psychologist advises sending more messages.', false)]] }
  ]);
  IFX.listening('ge-b1', 'u9', { title: 'Grandpa\'s Kostanay', intro: 'Alina interviews her grandfather for a school project.', script: [
    f('Alina', 'Grandpa, what did you use to do after school?'), m('Grandpa', 'We used to play football in the street. There weren\'t many cars then.'),
    f('Alina', 'Did you use to have homework?'), m('Grandpa', 'Of course! But we didn\'t use to have computers. I used to write everything by hand.'),
    f('Alina', 'What do you miss most?'), m('Grandpa', 'I miss the long summer evenings by the river. We used to swim and fish until it was dark.'),
    f('Alina', 'And what\'s better nowadays?'), m('Grandpa', 'Video calls! I can see your cousins in Germany every Sunday.')], ex: [
    K.mc('Where did Grandpa use to play football?', ['in a park', 'in the street', 'at school'], 1), K.mc('How did he use to do homework?', ['on a computer', 'by hand', 'with friends'], 1),
    K.mc('What does he miss most?', ['football', 'summer evenings by the river', 'his school'], 1), K.mc('What does he like about life nowadays?', ['video calls', 'cars', 'shopping centres'], 0)] });
  IFX.listening('ge-b1', 'u10', { title: 'If you could have a superpower…', intro: 'Two colleagues talk during a coffee break.', script: [
    f('Dana', 'Here\'s a question. If you could have one superpower, what would it be?'), m('Ruslan', 'Easy. I\'d be able to fly. I wouldn\'t need to sit in traffic every morning!'),
    f('Dana', 'Ha! I\'d choose to speak every language in the world.'), m('Ruslan', 'Really? Why?'),
    f('Dana', 'If I spoke every language, I\'d travel everywhere and talk to everyone. And I wouldn\'t need to study grammar!'),
    m('Ruslan', 'If I were you, I\'d choose to be invisible. Then you could take longer coffee breaks.')], ex: [
    K.mc('What superpower would Ruslan choose?', ['to fly', 'to be invisible', 'to speak every language'], 0), K.mc('Why?', ['to travel', 'to avoid traffic', 'to see friends'], 1),
    K.mc('What would Dana choose?', ['to fly', 'to be invisible', 'to speak every language'], 2), K.tf('Ruslan suggests Dana should be invisible.', true)] });
  IFX.listening('ge-b1', 'u11', { title: 'Interview with a coach', intro: 'A radio presenter talks to hockey coach Asylbek.', script: [
    f('Presenter', 'Asylbek, your junior team won the regional cup. Congratulations!'), m('Coach', 'Thank you. The boys trained really hard all season.'),
    f('Presenter', 'Two of your best players were injured, weren\'t they?'), m('Coach', 'Yes, but the other players were able to play brilliantly. Nobody gave up.'),
    f('Presenter', 'What can young players learn from this?'), m('Coach', 'That you don\'t need to be the best. If you work as a team, you\'ll be able to beat anyone.'),
    f('Presenter', 'What\'s next?'), m('Coach', 'The national championship in Astana in March.')], ex: [
    K.mc('What did the team win?', ['the national championship', 'the regional cup', 'a gold medal'], 1), K.mc('How many players were injured?', ['one', 'two', 'three'], 1),
    K.mc('What is the coach\'s main message?', ['Train every day.', 'Work as a team.', 'Find the best players.'], 1), K.mc('Where is the next competition?', ['Almaty', 'Kostanay', 'Astana'], 2)] });
  IFX.listening('ge-b1', 'u12', { title: 'What did she say?', intro: 'Two friends talk about a message from a classmate.', script: [
    f('Aruzhan', 'Did you hear from Dina?'), m('Ben', 'Yes, she sent me a voice message last night. She said she was leaving the course.'),
    f('Aruzhan', 'What? Why?'), m('Ben', 'She told me she had got a job in Astana and she would start next month.'),
    f('Aruzhan', 'Wow! Did she say anything about a party?'), m('Ben', 'She asked if we wanted to meet on Friday before she leaves.'),
    f('Aruzhan', 'Of course! Tell her I\'ll be there.')], ex: [
    K.mc('How did Dina contact Ben?', ['a phone call', 'a voice message', 'an email'], 1), K.mc('Why is Dina leaving the course?', ['She is ill.', 'She has a new job.', 'She is moving abroad.'], 1),
    K.mc('When will she start?', ['next week', 'next month', 'next year'], 1), K.mc('What did Dina ask?', ['if they could help her move', 'if they wanted to meet on Friday', 'if they knew Astana'], 1)] });
})();
