/* General English A2, modules 9–12 (original IF Academy material, director's 12-module plan, Dec 2026). */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  IFX.make('ge-a2', [
    { id: 'u9', t: 'Shopping and money', topic: 'Shopping',
      v: ['Spending and saving', `
afford | verb | to have enough money to buy something | I can't afford a new phone. | позволить себе
discount | noun | a lower price than usual | There's a 20% discount on shoes today. | скидка
receipt | noun | the paper that shows what you paid | Keep the receipt in case it doesn't fit. | чек
save | verb | to keep money to use later | I'm saving for a laptop. | копить
spend | verb | to use money to buy things | How much do you spend on food? | тратить
size | noun | how big clothes or shoes are | Have you got this in a bigger size? | размер
fit | verb | to be the right size | These jeans don't fit me. | подходить по размеру
bargain | noun | something that is cheaper than usual | This jacket was a real bargain! | выгодная покупка`],
      g: ['too and (not) enough', "<p>Use <b>too</b> + adjective when there is more than you want; <b>(not) + adjective + enough</b> when there is less than you need.</p><table><tr><td><b>too</b> + adjective</td><td>This coat is <b>too expensive</b>. The shoes are <b>too small</b>.</td></tr><tr><td>adjective + <b>enough</b></td><td>The bag isn't <b>big enough</b> for my laptop.</td></tr><tr><td><b>enough</b> + noun</td><td>I haven't got <b>enough money</b>.</td></tr><tr><td><b>too much / too many</b> + noun</td><td>You spend <b>too much money</b>. There are <b>too many people</b>.</td></tr></table><p>Not: <s>It's enough big.</s> → It's <b>big enough</b>.</p>",
        [K.mc('I can\'t buy it. It\'s ___ expensive.', ['too', 'enough', 'very much'], 0),
         K.mc('These jeans aren\'t ___. I need a bigger size.', ['enough big', 'big enough', 'too big'], 1),
         K.mc('We haven\'t got ___ for a taxi.', ['money enough', 'enough money', 'too money'], 1),
         K.mc('There are ___ people in the shop. Let\'s come back later.', ['too much', 'too many', 'enough'], 1),
         K.gap('She\'s only fifteen. She isn\'t old ___ to drive.', 'enough'),
         K.ord('This phone is too expensive for me.')]],
      r: ['Black Friday: bargain or trap?', "Every November, shops in Kazakhstan have big discounts for Black Friday. Prices are 30, 50, sometimes even 70 percent lower. Many people wait all year for it.\n\nAsel, 24, from Kostanay, is a fan. \"Last year I bought a winter coat for half price. It was a real bargain. I save money all autumn so I have enough to spend on that day.\"\n\nBut not everyone agrees. Daniyar, 31, thinks Black Friday is a trap. \"People buy too many things that they don't need. Last year I bought three T-shirts because they were cheap. Two of them didn't fit me! The shops were too busy, so I couldn't try them on.\"\n\nHis advice? \"Make a list before you go. If something isn't on the list, don't buy it. And always keep your receipt.\"",
        [K.mc('How much cheaper was Asel\'s coat?', ['30 percent', 'half price', '70 percent'], 1),
         K.mc('When does Asel save money?', ['all year', 'in the autumn', 'in the summer'], 1),
         K.mc('Why couldn\'t Daniyar try the T-shirts on?', ['They were too cheap.', 'The shop was too busy.', 'He didn\'t have time.'], 1),
         K.tf('Daniyar thinks people buy too many things.', true),
         K.tf('Daniyar says you should throw away the receipt.', false)]] },

    { id: 'u10', t: 'At home', topic: 'Home and housework',
      v: ['Housework and moving house', `
do the washing-up | phrase | to wash plates, cups and pans | It's your turn to do the washing-up. | мыть посуду
tidy | verb | to make a room clean and in order | Tidy your room, please! | убирать
vacuum | verb | to clean the floor with a machine | I vacuum the flat every Saturday. | пылесосить
furniture | noun | tables, chairs, beds and sofas | We need new furniture for the living room. | мебель
move | verb | to go to live in a new home | We moved to a new flat last month. | переезжать
rent | verb | to pay money to live in a flat that isn't yours | They rent a flat in the city centre. | снимать (жильё)
landlord | noun | the person who owns the flat you rent | Our landlord is very nice. | арендодатель
neighbourhood | noun | the area around your home | It's a quiet neighbourhood. | район`],
      g: ['Present perfect: just, already, yet', "<p>Use the <b>present perfect</b> (have/has + past participle) for recent actions that matter now.</p><table><tr><td><b>just</b> = a short time ago</td><td>I've <b>just</b> cleaned the kitchen.</td></tr><tr><td><b>already</b> = before now, maybe earlier than expected</td><td>She's <b>already</b> paid the rent.</td></tr><tr><td><b>yet</b> = in questions and negatives, at the end</td><td>Have you done the washing-up <b>yet</b>? I haven't tidied my room <b>yet</b>.</td></tr></table><p>Not: <s>I've cleaned yesterday.</s> → I <b>cleaned</b> it yesterday (finished time = past simple).</p>",
        [K.mc('I\'ve ___ finished my homework. I finished two minutes ago.', ['yet', 'just', 'ever'], 1),
         K.mc('Have you vacuumed the living room ___?', ['already', 'just', 'yet'], 2),
         K.mc('We\'ve ___ bought the furniture, so we can move in.', ['already', 'yet', 'ever'], 0),
         K.mc('She hasn\'t paid the rent ___.', ['just', 'already', 'yet'], 2),
         K.gap('They ___ (just / move) to a new flat.', "'ve just moved", 'have just moved'),
         K.ord('Have you done the washing-up yet?')]],
      r: ['Our first flat', "Last month Madi and his wife Gulnur moved to their first flat. It's in a new building in a quiet neighbourhood near the Tobol river. They rent it from a friendly landlord who lives on the same floor.\n\n\"We've already bought a bed and a sofa,\" says Gulnur, \"but we haven't found a good table yet. We eat on the sofa!\"\n\nThey share the housework. Madi does the washing-up and vacuums the floors. Gulnur cooks and tidies the kitchen. \"We've just made a list of jobs for every day,\" Madi laughs. \"Before, we argued about it a lot!\"\n\nHave they met their neighbours yet? \"Yes, we've already had dinner with the family next door. They have two children and a very loud cat.\"",
        [K.mc('Where is the flat?', ['in the city centre', 'near the river', 'in a village'], 1),
         K.mc('What haven\'t they bought yet?', ['a bed', 'a sofa', 'a table'], 2),
         K.mc('Who does the washing-up?', ['Madi', 'Gulnur', 'the landlord'], 0),
         K.tf('They have already had dinner with their neighbours.', true),
         K.tf('The landlord lives in another city.', false)]] },

    { id: 'u11', t: 'People I admire', topic: 'Personality and achievements',
      v: ['Describing people', `
brave | adjective | not afraid to do difficult or dangerous things | The firefighters were very brave. | смелый
generous | adjective | happy to give money, time or help | My uncle is very generous. | щедрый
hard-working | adjective | working a lot and well | She's the most hard-working student in the class. | трудолюбивый
patient | adjective | able to wait calmly | A good teacher is patient. | терпеливый
achieve | verb | to do something difficult successfully | She achieved her dream of becoming a doctor. | достигать
win | verb | to be first in a competition | He won a gold medal. | выигрывать
famous | adjective | known by a lot of people | Dimash is famous all over the world. | известный
inspire | verb | to make someone want to do something good | My grandmother inspires me. | вдохновлять`],
      g: ['Defining relative clauses: who, which, where', "<p>Use a <b>relative clause</b> to say which person, thing or place you mean.</p><table><tr><td><b>who</b> (or that) for people</td><td>She's the teacher <b>who</b> helped me most.</td></tr><tr><td><b>which</b> (or that) for things</td><td>This is the medal <b>which</b> he won in Tokyo.</td></tr><tr><td><b>where</b> for places</td><td>That's the school <b>where</b> my mother works.</td></tr></table><p>Not: <s>The man who he lives next door…</s> → The man <b>who lives</b> next door…</p>",
        [K.mc('My aunt is the person ___ inspires me most.', ['which', 'who', 'where'], 1),
         K.mc('This is the café ___ we first met.', ['who', 'which', 'where'], 2),
         K.mc('The book ___ you gave me is great.', ['which', 'who', 'where'], 0),
         K.mc('Choose the correct sentence.', ['He\'s the boy who he won.', 'He\'s the boy who won.', 'He\'s the boy which won.'], 1),
         K.gap('Kostanay is the city ___ I was born.', 'where'),
         K.ord('She is the doctor who works at the new hospital.')]],
      r: ['Not all heroes are famous', "When we think of heroes, we often think of famous people: athletes who win gold medals or singers who fill stadiums. But this month, IF Academy students wrote about ordinary people who inspire them.\n\nErasyl, 17, wrote about his grandmother: \"She was a teacher in a small village where there was no electricity. She was patient and hard-working, and she taught three generations of children to read.\"\n\nKamila, 22, chose her neighbour, a nurse: \"During a terrible winter storm, she walked two kilometres in the snow to help an old man who was ill. That was very brave.\"\n\nAnd Lina, 15, wrote about her best friend: \"She's the most generous person I know. She always shares everything — her lunch, her notes, her time.\"",
        [K.mc('Who did the students write about?', ['famous athletes', 'ordinary people', 'singers'], 1),
         K.mc('What was Erasyl\'s grandmother\'s job?', ['a nurse', 'a teacher', 'a doctor'], 1),
         K.mc('How far did Kamila\'s neighbour walk?', ['one kilometre', 'two kilometres', 'ten kilometres'], 1),
         K.tf('The village had no electricity.', true),
         K.tf('Lina wrote about her sister.', false)]] },

    { id: 'u12', t: 'What if?', topic: 'Choices and consequences',
      v: ['Big decisions', `
decide | verb | to choose after thinking | I can't decide which course to take. | решать
choice | noun | what you choose | It was a difficult choice. | выбор
chance | noun | a possibility or opportunity | This is a great chance to learn English. | шанс
abroad | adverb | in or to another country | She wants to study abroad. | за границей
pass | verb | to be successful in an exam | If you study, you'll pass. | сдать (экзамен)
fail | verb | not to pass an exam | He failed his driving test. | провалить
worried | adjective | unhappy because you think something bad may happen | I'm worried about the exam. | обеспокоенный
apply | verb | to ask officially for a job or a place | I'm going to apply to three universities. | подавать заявление`],
      g: ['First conditional: if + present, will', "<p>Use the <b>first conditional</b> for possible situations in the future and their results.</p><table><tr><td><b>If</b> + present simple, <b>will</b> + verb</td><td><b>If</b> I <b>pass</b> the exam, I'<b>ll study</b> abroad.</td></tr><tr><td><b>will</b> + verb + <b>if</b> + present</td><td>She'<b>ll be</b> worried <b>if</b> you <b>don't call</b>.</td></tr><tr><td>Question</td><td>What <b>will</b> you <b>do if</b> you <b>don't get</b> the job?</td></tr></table><p>Not: <s>If it will rain, we will stay at home.</s> → If it <b>rains</b>, we'll stay at home.</p>",
        [K.mc('If you ___ hard, you\'ll pass.', ['study', 'will study', 'studied'], 0),
         K.mc('If it rains tomorrow, we ___ at home.', ['stay', 'will stay', 'stayed'], 1),
         K.mc('What will you do if you ___ the job?', ['don\'t get', 'won\'t get', 'didn\'t get'], 0),
         K.mc('She ___ angry if you\'re late again.', ['is', 'will be', 'be'], 1),
         K.gap('If I ___ (have) enough money, I\'ll travel abroad.', 'have'),
         K.ord('If you apply early, you will get a place.')]],
      r: ['The year that changes everything', "For many young people in Kazakhstan, the last year at school is the year of big decisions. In June, students take the UNT, the national exam. Their results decide which universities they can apply to.\n\nAidana, 17, from Kostanay, is worried. \"If I get a high score, I'll get a grant and study IT in Astana. If I don't, my parents will have to pay, and that's very expensive.\"\n\nHer friend Nurlan has a different plan. \"I want to study abroad. I'm taking the IELTS exam in March. If I pass with a 6.5, I'll apply to universities in Korea and the UK.\"\n\nTheir teacher has simple advice: \"Don't be too worried. If you plan your time and rest well, you'll do your best. And if one door closes, another will open.\"",
        [K.mc('When do students take the UNT?', ['in March', 'in June', 'in September'], 1),
         K.mc('What will Aidana study if she gets a grant?', ['English', 'IT', 'medicine'], 1),
         K.mc('What score does Nurlan need in IELTS?', ['5.5', '6.5', '7.5'], 1),
         K.tf('Nurlan wants to study in Korea or the UK.', true),
         K.tf('The teacher says students should study all night.', false)]] }
  ]);
  IFX.listening('ge-a2', 'u9', { title: 'Can I return these?', intro: 'A customer takes some jeans back to a shop.', script: [
    m('Assistant', 'Hello. Can I help you?'), f('Customer', 'Yes, I bought these jeans on Saturday, but they\'re too small. They don\'t fit.'),
    m('Assistant', 'No problem. Have you got the receipt?'), f('Customer', 'Yes, here it is. Have you got them in a bigger size?'),
    m('Assistant', 'Let me look… Sorry, we haven\'t got a 40. But these black ones are on discount — 30 percent off.'),
    f('Customer', 'Hmm, they\'re nice. And they\'re big enough. OK, I\'ll take them!')], ex: [
    K.mc('What\'s the problem with the jeans?', ['They\'re too big.', 'They\'re too small.', 'They\'re dirty.'], 1), K.mc('When did she buy them?', ['on Friday', 'on Saturday', 'yesterday'], 1),
    K.mc('How much is the discount on the black jeans?', ['20 percent', '30 percent', '50 percent'], 1), K.tf('In the end she buys the black jeans.', true)] });
  IFX.listening('ge-a2', 'u10', { title: 'Have you done it yet?', intro: 'Gulnur phones Madi before guests arrive.', script: [
    f('Gulnur', 'Madi, our guests are coming at seven. Have you tidied the living room yet?'), m('Madi', 'Yes, I\'ve already done it. And I\'ve just vacuumed the floor.'),
    f('Gulnur', 'Great! Have you bought the bread?'), m('Madi', 'Not yet. I\'m going to the shop now.'),
    f('Gulnur', 'And the washing-up?'), m('Madi', 'Oh no, I haven\'t done it yet! I\'ll do it when I get back.'),
    f('Gulnur', 'OK. I\'ve just left work. See you in twenty minutes!')], ex: [
    K.mc('What time are the guests coming?', ['six', 'seven', 'eight'], 1), K.mc('What has Madi just done?', ['vacuumed', 'cooked', 'bought bread'], 0),
    K.mc('What hasn\'t Madi done yet?', ['the tidying', 'the washing-up', 'the vacuuming'], 1), K.mc('When will Gulnur be home?', ['in ten minutes', 'in twenty minutes', 'in an hour'], 1)] });
  IFX.listening('ge-a2', 'u11', { title: 'My hero', intro: 'Two students talk about a person who inspires them.', script: [
    f('Kamila', 'Who did you write about for the project, Erasyl?'), m('Erasyl', 'My grandmother. She\'s the person who taught me to read.'),
    f('Kamila', 'That\'s nice. Was she a teacher?'), m('Erasyl', 'Yes, in a village where there was no school building. The lessons were in her house!'),
    f('Kamila', 'Wow, she was very hard-working.'), m('Erasyl', 'And very patient. Who did you choose?'),
    f('Kamila', 'My neighbour. She\'s the nurse who walked through the snow to help an old man.')], ex: [
    K.mc('Who did Erasyl write about?', ['his teacher', 'his grandmother', 'his neighbour'], 1), K.mc('Where were the lessons?', ['in a school', 'in her house', 'in a library'], 1),
    K.mc('What is Kamila\'s neighbour\'s job?', ['a teacher', 'a doctor', 'a nurse'], 2), K.tf('Erasyl says his grandmother was patient.', true)] });
  IFX.listening('ge-a2', 'u12', { title: 'Plan A and plan B', intro: 'Nurlan talks to his mum about university.', script: [
    f('Mum', 'Nurlan, what will you do if you don\'t get 6.5 in IELTS?'), m('Nurlan', 'If I don\'t get it in March, I\'ll take the exam again in May.'),
    f('Mum', 'And if you get it?'), m('Nurlan', 'Then I\'ll apply to universities in Korea. If they offer me a place, I\'ll start in September.'),
    f('Mum', 'Korea is very far. I\'ll be worried.'), m('Nurlan', 'Don\'t worry, Mum. If I go, I\'ll call you every day!')], ex: [
    K.mc('When is Nurlan taking IELTS first?', ['in March', 'in May', 'in September'], 0), K.mc('What will he do if he doesn\'t get 6.5?', ['study in Kazakhstan', 'take the exam again', 'find a job'], 1),
    K.mc('Where does he want to study?', ['in the UK', 'in Korea', 'in Astana'], 1), K.mc('What does he promise his mum?', ['to come home every month', 'to call every day', 'to study hard'], 1)] });
})();
