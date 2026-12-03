/* A2 English for Teens, modules 9–12 (original IF Academy material, director's 12-module plan, Dec 2026). */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  IFX.make('teens-a2', [
    { id: 'u9', t: 'Staying safe online', topic: 'Online safety',
      v: ['Online life and safety', `
password | noun | a secret word you use to open an account | Never share your password. | пароль
account | noun | your personal page on an app or website | I've got an account on three apps. | аккаунт
post | verb / noun | to put a photo or message online | She posts a photo every day. | публиковать; пост
share | verb | to let other people see or use something | Don't share your address online. | делиться
block | verb | to stop someone contacting you | If someone is rude, block them. | блокировать
stranger | noun | a person you don't know | Don't accept friend requests from strangers. | незнакомец
private | adjective | only for you or a few people | Make your account private. | личный, закрытый
cyberbullying | noun | being unkind to someone online | Cyberbullying is a serious problem. | кибербуллинг`],
      g: ['must, mustn\'t and should', "<p>Use <b>must</b> for strong rules, <b>mustn't</b> for things that are not allowed, and <b>should</b> for advice.</p><table><tr><td><b>must</b> + verb</td><td>You <b>must</b> use a strong password.</td></tr><tr><td><b>mustn't</b> + verb</td><td>You <b>mustn't</b> share your password with anyone.</td></tr><tr><td><b>should / shouldn't</b></td><td>You <b>should</b> tell an adult. You <b>shouldn't</b> post your address.</td></tr><tr><td>Compare</td><td><b>mustn't</b> = don't do it! · <b>don't have to</b> = it isn't necessary</td></tr></table>",
        [K.mc('You ___ share your password with your friends.', ['must', 'mustn\'t', 'should'], 1),
         K.mc('If someone is rude to you, you ___ tell an adult.', ['should', 'mustn\'t', 'shouldn\'t'], 0),
         K.mc('You ___ accept friend requests from strangers.', ['should', 'must', 'shouldn\'t'], 2),
         K.mc('It\'s the weekend, so we ___ get up early.', ['mustn\'t', 'don\'t have to', 'must'], 1),
         K.gap('You ___ use a strong password with letters and numbers.', 'must', 'should'),
         K.ord('You should make your account private.')]],
      r: ['My online mistake', "Hi, I'm Madina and I'm fourteen. Last year I made a big mistake online, and I want to tell you about it so you don't do the same.\n\nI had a public account with about three hundred followers. One day I posted a photo in my new school uniform. You could see the name of my school and the street behind me. A few days later, a stranger sent me a message. He knew my school and asked me to meet him after class. I was really scared.\n\nI told my mum, and she called the school. We blocked the man and reported him. Now my account is private and I only accept friends that I know in real life.\n\nMy advice? You mustn't post photos that show where you live or study. You should check your settings every month. And if something online makes you feel bad, you must tell an adult. It isn't your fault!",
        [K.mc('How many followers did Madina have?', ['about thirty', 'about three hundred', 'about three thousand'], 1),
         K.mc('What could people see in her photo?', ['her house', 'her school and street', 'her phone number'], 1),
         K.mc('Who did Madina tell?', ['her friend', 'her teacher', 'her mum'], 2),
         K.tf('Now her account is public.', false),
         K.tf('She says you should check your settings every month.', true)]] },

    { id: 'u10', t: 'Music and films', topic: 'Entertainment',
      v: ['What we watch and listen to', `
series | noun | a TV show with many episodes | I've just finished a great series. | сериал
episode | noun | one part of a series | Let's watch one more episode! | серия
soundtrack | noun | the music from a film | The soundtrack is amazing. | саундтрек
download | verb | to copy something from the internet to your device | I downloaded the album last night. | скачивать
recommend | verb | to say that something is good | Can you recommend a good film? | советовать
release | verb / noun | to make a new film or song available | Their new song was released today. | выпускать
fan | noun | a person who loves a singer, team or show | I'm a big fan of K-pop. | фанат
scary | adjective | making you afraid | The film was too scary for me. | страшный`],
      g: ['Present perfect: just, already, yet', "<p>Use the <b>present perfect</b> for recent things that matter now.</p><table><tr><td><b>just</b> — a very short time ago</td><td>I've <b>just</b> watched the new episode!</td></tr><tr><td><b>already</b> — earlier than you think</td><td>She's <b>already</b> seen the film three times.</td></tr><tr><td><b>yet</b> — questions and negatives, at the end</td><td>Have you heard their new song <b>yet</b>? I haven't finished the series <b>yet</b>.</td></tr></table><p>Not: <s>I've watched it yesterday.</s> → I <b>watched</b> it yesterday.</p>",
        [K.mc('Have you seen the new Marvel film ___?', ['already', 'just', 'yet'], 2),
         K.mc('I\'ve ___ downloaded the album. It finished a minute ago.', ['yet', 'just', 'ever'], 1),
         K.mc('No spoilers! I haven\'t watched the last episode ___.', ['yet', 'already', 'just'], 0),
         K.mc('He\'s ___ seen that film five times!', ['yet', 'already', 'ever'], 1),
         K.gap('They ___ (just / release) a new song.', "'ve just released", 'have just released'),
         K.ord('Have you finished the series yet?')]],
      r: ['Our class playlist', "This month our English class made a playlist of our favourite songs and a list of films we recommend. Here are some of our choices!\n\nAruzhan: \"I've just discovered a Kazakh band called Ninety One. Their songs are a mix of Q-pop and hip-hop. I've already listened to their new album ten times!\"\n\nTimur: \"I'm a big fan of film soundtracks. My favourite is from an old space film. I haven't seen the film yet, but I love the music.\"\n\nDana: \"I recommend a Korean series about a school for young chefs. I've watched all sixteen episodes. Some of them are funny and some are really sad.\"\n\nErlan: \"I don't like scary films, but my brother has just made me watch one. I didn't sleep all night!\"\n\nWhat's on your playlist? Have you found anything new this month?",
        [K.mc('What kind of music does Ninety One play?', ['rock and jazz', 'Q-pop and hip-hop', 'classical'], 1),
         K.mc('What hasn\'t Timur done yet?', ['listened to the soundtrack', 'seen the space film', 'downloaded the album'], 1),
         K.mc('How many episodes has Dana watched?', ['six', 'ten', 'sixteen'], 2),
         K.tf('Erlan loves scary films.', false),
         K.tf('Aruzhan has listened to the new album many times.', true)]] },

    { id: 'u11', t: 'Wild world', topic: 'Animals and nature',
      v: ['Animals and the environment', `
wildlife | noun | wild animals and plants | Kazakhstan has amazing wildlife. | дикая природа
endangered | adjective | in danger of disappearing for ever | The snow leopard is endangered. | вымирающий
habitat | noun | the natural home of an animal | Forests are the habitat of many birds. | среда обитания
protect | verb | to keep safe from danger | We must protect the steppe. | защищать
pollution | noun | dirty air, water or land | Pollution kills fish in the river. | загрязнение
plastic | noun | a light material used for bottles and bags | Plastic bags are bad for animals. | пластик
recycle | verb | to use again to make something new | We recycle paper at school. | перерабатывать
volunteer | verb / noun | to work for free to help others | I volunteer at an animal shelter. | волонтёрить; волонтёр`],
      g: ['First conditional', "<p>Use the <b>first conditional</b> to talk about possible future situations.</p><table><tr><td><b>If</b> + present simple, <b>will</b> + verb</td><td><b>If</b> we <b>recycle</b> more, there <b>will be</b> less rubbish.</td></tr><tr><td><b>will</b> + verb + <b>if</b> + present</td><td>The animals <b>will die</b> <b>if</b> we <b>don't protect</b> them.</td></tr><tr><td>Negative</td><td>If you <b>don't</b> hurry, you'<b>ll miss</b> the bus. You <b>won't</b> pass if you <b>don't</b> study.</td></tr></table><p>Not: <s>If it will rain…</s> → If it <b>rains</b>…</p>",
        [K.mc('If we ___ the forests, many animals will lose their habitat.', ['cut down', 'will cut down', 'cutting down'], 0),
         K.mc('If you use a metal bottle, you ___ less plastic.', ['use', 'will use', 'used'], 1),
         K.mc('Snow leopards will disappear if we ___ protect them.', ['won\'t', 'don\'t', 'didn\'t'], 1),
         K.mc('If it ___ tomorrow, we won\'t go to the lake.', ['rains', 'will rain', 'rain'], 0),
         K.gap('If everyone ___ (recycle), the city will be cleaner.', 'recycles'),
         K.ord('If we protect the steppe, the saiga will survive.')]],
      r: ['Teens who help the saiga', "The saiga is a strange-looking animal with a big nose. It lives on the steppe in Kazakhstan. Twenty years ago, saigas were endangered — there were only about twenty thousand of them. Today there are more than two million!\n\nPart of this success is thanks to young volunteers. In a village near Uralsk, a group of teenagers started an eco-club. They teach younger children about the saiga, collect plastic on the steppe and help scientists count the animals in spring.\n\n\"If we don't take care of the steppe, the saiga won't have a home,\" says Asel, fifteen, the leader of the club. \"Plastic is a big problem. If an animal eats a plastic bag, it can die.\"\n\nThe club has recycled more than two tonnes of plastic this year. Their next plan? \"If we get enough money, we'll make a film about the saiga and show it in schools all over Kazakhstan,\" Asel explains.",
        [K.mc('How many saigas were there twenty years ago?', ['about 2,000', 'about 20,000', 'about 2 million'], 1),
         K.mc('What do the volunteers do in spring?', ['plant trees', 'help count the animals', 'make films'], 1),
         K.mc('How much plastic has the club recycled this year?', ['two kilos', 'two tonnes', 'twenty tonnes'], 1),
         K.tf('Asel is the leader of the eco-club.', true),
         K.tf('The club has already made a film.', false)]] },

    { id: 'u12', t: 'Summer camp', topic: 'Camp and adventure',
      v: ['Adventures at camp', `
campfire | noun | a fire you make outside at a camp | We sang songs around the campfire. | костёр
cabin | noun | a small wooden house | Six of us slept in one cabin. | домик
hike | noun / verb | a long walk in the countryside | We went on a ten-kilometre hike. | поход
torch | noun | a small light you carry | I couldn't find my torch in the dark. | фонарик
get lost | phrase | not to know where you are | We got lost in the forest. | заблудиться
counsellor | noun | an older person who looks after children at camp | Our counsellor was really funny. | вожатый
homesick | adjective | sad because you are far from home | I was homesick on the first night. | тоскующий по дому
make friends | phrase | to start a friendship | I made friends from five cities. | заводить друзей`],
      g: ['Past continuous and past simple', "<p>Use the <b>past continuous</b> for background actions and the <b>past simple</b> for actions that interrupted them.</p><table><tr><td>Past continuous</td><td>We <b>were walking</b> in the forest. It <b>was raining</b>.</td></tr><tr><td>Past simple</td><td>Suddenly we <b>heard</b> a strange noise.</td></tr><tr><td><b>when</b> + past simple</td><td>We <b>were sitting</b> by the campfire <b>when</b> it <b>started</b> to rain.</td></tr><tr><td><b>while</b> + past continuous</td><td><b>While</b> I <b>was sleeping</b>, someone took my torch!</td></tr></table>",
        [K.mc('We ___ by the lake when we saw a fox.', ['walked', 'were walking', 'was walking'], 1),
         K.mc('While they were singing, the counsellor ___ a story.', ['told', 'was tell', 'tells'], 0),
         K.mc('I ___ when my phone rang.', ['slept', 'was sleeping', 'were sleeping'], 1),
         K.mc('What ___ you doing at ten o\'clock last night?', ['was', 'were', 'did'], 1),
         K.gap('It ___ (rain) when we left the cabin.', 'was raining'),
         K.ord('We were sitting around the campfire when we heard a noise.')]],
      r: ['The night we got lost', "Last July I went to summer camp near Burabay for two weeks. On the first night I was really homesick, but then I made friends with three girls from Almaty, Pavlodar and Shymkent.\n\nThe best — and worst — day was our long hike. We were walking through the forest with our counsellor, Daniyar, when it started to rain. Everyone was running to find a dry place, and somehow my group went the wrong way. When we stopped, we couldn't see the others. We were lost!\n\nIt was getting dark and my friend Zhanel was crying. I took out my torch and we waited under a big tree. While we were waiting, I remembered something from our training: \"If you get lost, stay in one place.\" After about an hour, we heard Daniyar shouting our names.\n\nThat evening, we were sitting around the campfire when Daniyar gave us a special prize — \"The Bravest Team\". It's still on my wall!",
        [K.mc('How long was the camp?', ['one week', 'two weeks', 'one month'], 1),
         K.mc('What happened during the hike?', ['It started to snow.', 'It started to rain.', 'Someone fell.'], 1),
         K.mc('What did the writer remember from training?', ['to stay in one place', 'to run back to camp', 'to call the police'], 0),
         K.tf('They waited for about an hour.', true),
         K.tf('The group got a prize for being the fastest.', false)]] }
  ]);
  IFX.listening('teens-a2', 'u9', { title: 'A strange message', intro: 'Timur asks his sister for advice.', script: [
    m('Timur', 'Aigerim, someone I don\'t know has sent me a message. He wants a photo of my new phone.'), f('Aigerim', 'You mustn\'t send it! Is your account private?'),
    m('Timur', 'No, it\'s public.'), f('Aigerim', 'You should make it private right now. And block him.'),
    m('Timur', 'Should I tell Mum?'), f('Aigerim', 'Yes, you must. And change your password too — it\'s still your birthday, isn\'t it?')], ex: [
    K.mc('What does the stranger want?', ['Timur\'s address', 'a photo of his phone', 'his password'], 1), K.mc('What does Aigerim say about his account?', ['Delete it.', 'Make it private.', 'Post more photos.'], 1),
    K.mc('Who should Timur tell?', ['his teacher', 'his friends', 'his mum'], 2), K.mc('What is Timur\'s password now?', ['his name', 'his birthday', 'his phone number'], 1)] });
  IFX.listening('teens-a2', 'u10', { title: 'Have you seen it yet?', intro: 'Two friends talk about a new film.', script: [
    f('Dana', 'Have you seen the new Spider film yet?'), m('Erlan', 'Not yet. I\'ve just bought the tickets for Saturday!'),
    f('Dana', 'I\'ve already seen it twice. The soundtrack is amazing.'), m('Erlan', 'Don\'t tell me anything! No spoilers!'),
    f('Dana', 'OK, OK. Have you downloaded the new Ninety One song?'), m('Erlan', 'Yes, I\'ve just listened to it on the bus. I love it!')], ex: [
    K.mc('When is Erlan going to see the film?', ['on Friday', 'on Saturday', 'on Sunday'], 1), K.mc('How many times has Dana seen it?', ['once', 'twice', 'three times'], 1),
    K.mc('What does Dana like about the film?', ['the soundtrack', 'the actors', 'the ending'], 0), K.mc('Where did Erlan listen to the new song?', ['at home', 'on the bus', 'at school'], 1)] });
  IFX.listening('teens-a2', 'u11', { title: 'The eco-club', intro: 'Asel talks about her club on school radio.', script: [
    m('Presenter', 'Asel, what does your eco-club do?'), f('Asel', 'We collect plastic on the steppe and teach younger children about the saiga.'),
    m('Presenter', 'Why is plastic a problem?'), f('Asel', 'If animals eat plastic, they\'ll get ill. Some of them will die.'),
    m('Presenter', 'How can students help?'), f('Asel', 'If everyone brings a metal bottle to school, we\'ll use a lot less plastic. And if you want to volunteer, come on Saturdays!')], ex: [
    K.mc('What animal does Asel\'s club help?', ['the snow leopard', 'the saiga', 'the eagle'], 1), K.mc('What happens if animals eat plastic?', ['They get ill.', 'They get stronger.', 'Nothing.'], 0),
    K.mc('What should students bring to school?', ['a plastic bag', 'a metal bottle', 'a sandwich'], 1), K.mc('When can students volunteer?', ['on Fridays', 'on Saturdays', 'every day'], 1)] });
  IFX.listening('teens-a2', 'u12', { title: 'A noise in the night', intro: 'Two friends remember a night at summer camp.', script: [
    f('Zhanel', 'Do you remember the night with the noise?'), f('Madina', 'Of course! We were telling scary stories in the cabin when we heard it.'),
    f('Zhanel', 'I was so scared. Someone was walking outside!'), f('Madina', 'And while you were hiding under your blanket, I took my torch and opened the door.'),
    f('Zhanel', 'And it was Daniyar! He was bringing us hot chocolate.'), f('Madina', 'Best counsellor ever!')], ex: [
    K.mc('What were they doing when they heard the noise?', ['sleeping', 'telling scary stories', 'singing songs'], 1), K.mc('Where was Zhanel hiding?', ['under the bed', 'under her blanket', 'behind the door'], 1),
    K.mc('Who opened the door?', ['Zhanel', 'Madina', 'Daniyar'], 1), K.mc('What was Daniyar bringing?', ['pizza', 'hot chocolate', 'a torch'], 1)] });
})();
