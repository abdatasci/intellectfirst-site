/* General English B2, modules 9–12 (original IF Academy material, director's 12-module plan, Dec 2026). */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  IFX.make('ge-b2', [
    { id: 'u9', t: 'Getting things done', topic: 'Services and convenience',
      v: ['Services we pay for', `
outsource | verb | to pay another person or company to do work for you | More families outsource cleaning and cooking. | передавать на аутсорсинг
convenience | noun | the quality of being easy and saving time | We pay for convenience. | удобство
delivery | noun | bringing goods to someone's home | Food delivery has become very popular. | доставка
repair | verb / noun | to fix something that is broken | I had my laptop repaired. | ремонтировать
maintenance | noun | work to keep something in good condition | The car needs regular maintenance. | техобслуживание
reliable | adjective | that you can trust to do what is expected | It's hard to find a reliable plumber. | надёжный
DIY | noun | do it yourself: making or repairing things yourself | My dad loves DIY. | «сделай сам»
hassle | noun | something annoying that takes time and effort | Moving house is such a hassle. | морока`],
      g: ['Causative: have / get something done', "<p>Use the <b>causative</b> when someone else does a job for you.</p><table><tr><td><b>have</b> + object + past participle</td><td>I <b>had my hair cut</b> yesterday. We're <b>having the kitchen painted</b>.</td></tr><tr><td><b>get</b> + object + past participle (more informal)</td><td>You should <b>get your eyes tested</b>.</td></tr><tr><td>Any tense</td><td>She'<b>s just had</b> her car <b>repaired</b>. I'<b>ll get</b> it <b>delivered</b>.</td></tr><tr><td>Bad experiences</td><td>He <b>had his phone stolen</b> on the bus.</td></tr></table><p>Compare: I cut my hair. (I did it) · I had my hair cut. (a hairdresser did it)</p>",
        [K.mc('I didn\'t fix the car myself. I ___ at a garage.', ['had it fixed', 'had fixed it', 'fixed it'], 0),
         K.mc('We\'re ___ next week, so the house will be a mess.', ['having painted the walls', 'having the walls painted', 'have the walls paint'], 1),
         K.mc('You should ___ — you can\'t read the board.', ['get your eyes tested', 'get tested your eyes', 'test your eyes get'], 0),
         K.mc('She ___ on the metro last week.', ['stole her bag', 'had her bag stolen', 'had stolen her bag'], 1),
         K.gap('Where do you usually ___ your hair ___ ? (have / cut)', 'have … cut', 'have cut'),
         K.ord('We are going to have our flat cleaned before the party.')]],
      r: ['The outsourced life', "A generation ago, most families in Kazakhstan did almost everything themselves. Mothers cooked every meal, fathers repaired the car on Sunday afternoons, and nobody had their groceries delivered. Today, a growing number of young professionals are choosing to outsource the hassle of daily life.\n\nAidar, a 32-year-old IT manager in Astana, is a typical example. He has his shirts washed and ironed by a laundry service, gets his meals delivered four times a week and has his flat cleaned every Friday. \"I work ten hours a day,\" he explains. \"If I can pay someone reliable to do these jobs, I get my weekends back. That's worth more than money.\"\n\nCritics argue that this convenience comes at a cost. Economists point out that a family that outsources cooking, cleaning and repairs may spend a quarter of its income on services. Others worry that young people are losing practical skills. \"My students can build an app, but they can't change a light bulb,\" one university lecturer complained.\n\nYet DIY is also making a comeback. Online videos showing how to fix a tap or paint a room get millions of views, and DIY shops report record sales. Perhaps the future isn't about choosing between doing everything and doing nothing, but about deciding which jobs are worth our time — and which we would rather have done for us.",
        [K.mc('How often does Aidar have his flat cleaned?', ['every day', 'every Friday', 'four times a week'], 1),
         K.mc('Why does Aidar outsource jobs?', ['to save money', 'to get his free time back', 'because he can\'t cook'], 1),
         K.mc('What do economists say?', ['Services are cheap.', 'Families may spend a quarter of their income on services.', 'Young people work too little.'], 1),
         K.tf('The lecturer thinks his students lack practical skills.', true),
         K.tf('DIY is becoming less popular.', false)]] },

    { id: 'u10', t: 'Science and discovery', topic: 'Science',
      v: ['How science works', `
experiment | noun | a scientific test to find out something | The experiment was repeated three times. | эксперимент
evidence | noun | facts that show something is true | There is no evidence that the drug works. | доказательства
hypothesis | noun | an idea that has not yet been proved | Scientists tested the hypothesis in the lab. | гипотеза
breakthrough | noun | an important new discovery | It was a major medical breakthrough. | прорыв
side effect | noun | an extra, often bad, effect of a medicine | The vaccine has very few side effects. | побочный эффект
funding | noun | money given for a project | The research lost its funding. | финансирование
peer review | noun | when experts check a study before it is published | All papers go through peer review. | рецензирование
by accident | phrase | without planning it | Penicillin was discovered by accident. | случайно`],
      g: ['The passive: all tenses and modals', "<p>Use the <b>passive</b> (be + past participle) when the action is more important than who does it.</p><table><tr><td>Present continuous</td><td>A new vaccine <b>is being tested</b>.</td></tr><tr><td>Present perfect</td><td>The results <b>have been published</b>.</td></tr><tr><td>Past perfect</td><td>The data <b>had been checked</b> twice.</td></tr><tr><td>Future</td><td>The findings <b>will be presented</b> next month.</td></tr><tr><td>Modal</td><td>The experiment <b>must be repeated</b>. It <b>could have been done</b> better.</td></tr></table><p>Use <b>by</b> only when the agent is important: It was discovered <b>by</b> a student.</p>",
        [K.mc('The new medicine ___ on patients at the moment.', ['is testing', 'is being tested', 'has tested'], 1),
         K.mc('Their results ___ in a top journal last month.', ['were published', 'have published', 'are publishing'], 0),
         K.mc('The study ___ before it can be published.', ['must review', 'must be reviewed', 'must reviewed'], 1),
         K.mc('By the time the error was found, the paper ___ by thousands of people.', ['had been read', 'has been read', 'was reading'], 0),
         K.gap('A cure for the disease ___ (may / find) in the next ten years.', 'may be found'),
         K.ord('The discovery was made completely by accident.')]],
      r: ['Happy accidents', "Science is usually imagined as a careful, planned process: a hypothesis is formed, experiments are designed and results are checked. But some of the greatest breakthroughs in history were made by accident.\n\nThe most famous example is penicillin. In 1928, Alexander Fleming returned from holiday to find that one of his dishes of bacteria had been ruined by mould. Instead of throwing it away, he noticed that the bacteria around the mould had been killed. His discovery led to antibiotics, which have since saved hundreds of millions of lives.\n\nThe microwave oven was invented in a similar way. In 1945, an engineer called Percy Spencer was working on radar equipment when he realised that a chocolate bar in his pocket had melted. Within two years, the first microwave ovens were being sold — although they were almost two metres tall.\n\nEven the sweetener saccharin was discovered because a chemist forgot to wash his hands before dinner.\n\nHowever, scientists warn that these stories can be misleading. \"Luck only helps a prepared mind,\" says Dr Saule Bekova, a researcher at a university in Almaty. \"Fleming wasn't the first person whose experiment was ruined by mould. He was the first who asked why.\" Today, she adds, accidental discoveries still happen — but only if research is properly funded and scientists are given the freedom to be curious.",
        [K.mc('What had ruined Fleming\'s experiment?', ['heat', 'mould', 'a chemical'], 1),
         K.mc('What did Percy Spencer notice?', ['His radar was broken.', 'A chocolate bar had melted.', 'His lunch was cold.'], 1),
         K.mc('How tall were the first microwave ovens?', ['about one metre', 'almost two metres', 'three metres'], 1),
         K.tf('Saccharin was discovered because a chemist didn\'t wash his hands.', true),
         K.tf('Dr Bekova believes discoveries depend only on luck.', false)]] },

    { id: 'u11', t: 'Working it out', topic: 'Conflict and compromise',
      v: ['Disagreeing and agreeing', `
compromise | noun / verb | an agreement where each side gives up something | We reached a compromise. | компромисс
conflict | noun | a serious disagreement | There's a conflict between the two departments. | конфликт
negotiate | verb | to discuss something to reach an agreement | They negotiated a new contract. | вести переговоры
point of view | noun | a way of thinking about something | I understand your point of view. | точка зрения
resolve | verb | to find a solution to a problem | The issue was resolved quickly. | разрешать
stubborn | adjective | not willing to change your mind | He's too stubborn to apologise. | упрямый
common ground | noun | ideas or interests that people share | Let's find some common ground. | общая позиция
back down | phrasal verb | to stop arguing or accept you were wrong | Neither side was willing to back down. | уступать`],
      g: ['Contrast: although, even though, despite, however', "<p>Use these words to show a <b>contrast</b> between two ideas.</p><table><tr><td><b>although / even though</b> + clause</td><td><b>Although</b> they disagreed, they stayed friends. (<b>even though</b> = stronger)</td></tr><tr><td><b>despite / in spite of</b> + noun / -ing</td><td><b>Despite</b> the argument, they stayed friends. <b>Despite having</b> a fight…</td></tr><tr><td><b>despite the fact that</b> + clause</td><td><b>Despite the fact that</b> they disagreed…</td></tr><tr><td><b>However,</b> (new sentence)</td><td>The talks were difficult. <b>However</b>, a deal was reached.</td></tr></table><p>Not: <s>Despite they disagreed…</s></p>",
        [K.mc('___ the rain, the match went ahead.', ['Although', 'Despite', 'However'], 1),
         K.mc('___ she was tired, she finished the report.', ['Despite', 'In spite of', 'Even though'], 2),
         K.mc('The meeting was tense. ___, we found a compromise.', ['Although', 'However', 'Despite'], 1),
         K.mc('In spite of ___ the most experience, he didn\'t get the job.', ['he had', 'having', 'have'], 1),
         K.gap('Despite the ___ that they argued, they remained close friends.', 'fact'),
         K.ord('Although we disagreed, we found some common ground.')]],
      r: ['The art of a good argument', "Most of us were taught that arguing is bad. Yet researchers who study relationships say that conflict, handled well, can actually make relationships stronger.\n\nAccording to a well-known study of married couples, the happiest pairs did not argue less than unhappy ones. In fact, some of them argued quite often. The difference was how they did it. Although happy couples disagreed, they avoided insults and kept talking about the problem, not about each other's personality. Despite raising their voices at times, they also used humour, apologised quickly and looked for common ground.\n\nThe same is true at work. A manager in Kostanay told us about a conflict between her sales and IT teams. \"Even though both teams wanted the same thing — happy customers — they blamed each other for every problem,\" she said. \"Nobody was willing to back down.\" The solution came when she asked each team to explain the other team's point of view. \"It sounded simple, but it changed everything. They realised they weren't enemies.\"\n\nExperts suggest a few rules for better arguments: focus on one issue at a time, listen to understand rather than to reply, and accept that the goal is not to win but to resolve the problem. However, they also warn that compromise isn't always possible. Sometimes, the healthiest thing to do is to agree to disagree.",
        [K.mc('What was different about the happiest couples?', ['They never argued.', 'They argued in a better way.', 'They argued less.'], 1),
         K.mc('What did happy couples avoid?', ['humour', 'insults', 'apologies'], 1),
         K.mc('How did the manager solve the conflict?', ['She fired a team leader.', 'Each team explained the other\'s view.', 'She separated the teams.'], 1),
         K.tf('The experts say the goal of an argument is to win.', false),
         K.tf('The text says compromise is not always possible.', true)]] },

    { id: 'u12', t: 'Turning points', topic: 'Life-changing moments',
      v: ['Moments that changed everything', `
turning point | noun | a moment when an important change happens | Moving abroad was a turning point in my life. | поворотный момент
setback | noun | a problem that stops progress | Losing the job was a big setback. | неудача
take the plunge | idiom | to decide to do something risky | She finally took the plunge and started her own business. | решиться
determined | adjective | wanting to do something very much and not letting anything stop you | He was determined to succeed. | решительный
regret | verb / noun | to feel sorry about something you did or didn't do | I don't regret leaving. | сожалеть
gamble | noun | a risky action | Quitting his job was a gamble. | риск, авантюра
look back | phrasal verb | to think about the past | When I look back, I'm proud of what I did. | оглядываться назад
out of the blue | idiom | suddenly and unexpectedly | The offer came out of the blue. | как гром среди ясного неба`],
      g: ['Narrative tenses: past perfect continuous', "<p>Use <b>narrative tenses</b> to tell stories clearly.</p><table><tr><td>Past simple — main events</td><td>She <b>opened</b> the letter and <b>screamed</b>.</td></tr><tr><td>Past continuous — background</td><td>It <b>was raining</b> and I <b>was waiting</b> for a bus.</td></tr><tr><td>Past perfect — earlier event</td><td>She <b>had</b> already <b>applied</b> to ten companies.</td></tr><tr><td>Past perfect continuous — longer activity up to a past moment</td><td>He <b>had been working</b> there for six years when he quit.</td></tr></table><p>Compare: I <b>had been reading</b> (activity, maybe unfinished) · I <b>had read</b> the book (finished).</p>",
        [K.mc('She ___ for the company for ten years when she decided to leave.', ['worked', 'had been working', 'was working'], 1),
         K.mc('I was tired because I ___ all night.', ['had been studying', 'was studied', 'have been studying'], 0),
         K.mc('When we arrived, the film ___. We missed the start.', ['already started', 'had already started', 'has already started'], 1),
         K.mc('It ___ heavily, so the roads were dangerous.', ['was snowing', 'snowed', 'had snowed'], 0),
         K.gap('How long ___ you ___ (wait) before the bus came?', 'had … been waiting', 'had been waiting'),
         K.ord('He had been saving for years before he took the plunge.')]],
      r: ['The day I said yes', "Five years ago, Zarina Akhmetova had been working as an accountant in a bank in Kostanay for almost a decade. The job was safe and well paid, and she had never seriously thought about leaving. Then, out of the blue, she received a message that changed everything.\n\n\"I had been baking cakes for friends' birthdays for years — just as a hobby,\" she remembers. \"One evening I was scrolling through my phone when a hotel manager wrote to me. Someone had shown him a photo of one of my cakes, and he wanted me to make desserts for his wedding season.\"\n\nZarina took the plunge. She left the bank, rented a tiny kitchen and started her own business. The first year was full of setbacks. Her oven broke twice, a large order was cancelled at the last minute, and she had spent most of her savings by the summer. \"There were nights when I sat in my kitchen and cried,\" she admits. \"I kept asking myself whether I had made a terrible mistake.\"\n\nBut she was determined. Slowly, word spread. Today, her bakery employs eleven people and supplies cafés across the region. When she looks back, does she have any regrets? \"Only one,\" she laughs. \"I wish I had taken the gamble earlier.\"",
        [K.mc('What was Zarina\'s job before?', ['a baker', 'an accountant', 'a hotel manager'], 1),
         K.mc('How did the hotel manager find her?', ['He saw her website.', 'Someone showed him a photo of her cake.', 'He met her at the bank.'], 1),
         K.mc('What happened in the first year?', ['Everything went well.', 'She had many problems.', 'She opened three cafés.'], 1),
         K.tf('Her bakery now employs eleven people.', true),
         K.tf('She regrets leaving the bank.', false)]] }
  ]);
  IFX.listening('ge-b2', 'u9', { title: 'A busy week', intro: 'Two colleagues talk on Monday morning.', script: [
    f('Aliya', 'You look exhausted. Busy weekend?'), m('Daniyar', 'Terrible. I was having the bathroom renovated, and the builders flooded the kitchen.'),
    f('Aliya', 'Oh no! Did you get it fixed?'), m('Daniyar', 'Not yet. I\'m having a plumber come round on Wednesday. And to make things worse, I had my bike stolen on Saturday.'),
    f('Aliya', 'You should get a better lock. I had mine stolen last year too.'), m('Daniyar', 'Next time I\'ll do the repairs myself. DIY can\'t be worse than this!')], ex: [
    K.mc('What was Daniyar having renovated?', ['the kitchen', 'the bathroom', 'the living room'], 1), K.mc('What happened to the kitchen?', ['It was painted.', 'It was flooded.', 'It was cleaned.'], 1),
    K.mc('When will the plumber come?', ['Monday', 'Wednesday', 'Saturday'], 1), K.mc('What happened to Daniyar on Saturday?', ['He lost his keys.', 'He had his bike stolen.', 'He broke his phone.'], 1)] });
  IFX.listening('ge-b2', 'u10', { title: 'Science on the radio', intro: 'A science journalist describes a new study.', script: [
    f('Host', 'So what\'s this new study about?'), m('Journalist', 'A new type of battery is being developed in Astana. It\'s made from salt instead of lithium.'),
    f('Host', 'Has it been tested yet?'), m('Journalist', 'Yes, it has been tested in the lab for two years, and the results have just been published.'),
    f('Host', 'When will it be used in phones?'), m('Journalist', 'Not soon. It must be tested on a much larger scale first. But it could be used in electric buses within five years.')], ex: [
    K.mc('What is the battery made from?', ['lithium', 'salt', 'sand'], 1), K.mc('How long has it been tested in the lab?', ['one year', 'two years', 'five years'], 1),
    K.mc('What has just happened?', ['The results have been published.', 'The project lost its funding.', 'It was sold to a company.'], 0), K.mc('Where could it be used within five years?', ['in phones', 'in electric buses', 'in planes'], 1)] });
  IFX.listening('ge-b2', 'u11', { title: 'A difficult meeting', intro: 'A manager talks to two team leaders about a conflict.', script: [
    f('Manager', 'I know there\'s been some conflict. Let\'s try to resolve it today.'), m('Sales lead', 'Although we\'ve asked many times, IT never fixes customer problems quickly.'),
    f('IT lead', 'Despite having only three people, we fix most problems within a day. However, sales sends us every small question.'),
    f('Manager', 'OK. Can we find some common ground? You both want happy customers.'), m('Sales lead', 'True. Maybe we could send only urgent problems directly.'),
    f('IT lead', 'And we could give sales a list of simple solutions. That\'s a fair compromise.')], ex: [
    K.mc('What does the sales lead complain about?', ['IT is too expensive.', 'IT is too slow.', 'IT is rude.'], 1), K.mc('How many people are in the IT team?', ['three', 'five', 'ten'], 0),
    K.mc('What will sales do?', ['send only urgent problems', 'hire new staff', 'stop contacting IT'], 0), K.tf('They reach a compromise.', true)] });
  IFX.listening('ge-b2', 'u12', { title: 'The moment that changed my life', intro: 'A podcast guest tells her story.', script: [
    f('Host', 'Tell us about your turning point.'), m('Guest', 'I\'d been studying law for three years when I went on a volunteer trip to a village school.'),
    f('Host', 'What happened there?'), m('Guest', 'The teacher had been ill for weeks, so I was asked to teach. I\'d never taught before, but I loved it.'),
    f('Host', 'So you changed courses?'), m('Guest', 'Yes. My parents were shocked — they had been saving for years to pay for law school. But I\'ve never regretted it.')], ex: [
    K.mc('What was the guest studying?', ['medicine', 'law', 'teaching'], 1), K.mc('Why did he have to teach?', ['The teacher was ill.', 'He wanted experience.', 'The school asked his university.'], 0),
    K.mc('How did his parents feel?', ['happy', 'shocked', 'proud'], 1), K.tf('He regrets changing courses.', false)] });
})();
