/* General English C1, modules 9–12 (original IF Academy material, director's 12-module plan, Dec 2026). */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  IFX.make('ge-c1', [
    { id: 'u9', t: 'Generations', topic: 'Generational differences',
      v: ['Talking about generations', `
stereotype | noun | a fixed and oversimplified idea about a group | It's a stereotype that young people are lazy. | стереотип
entitled | adjective | believing you deserve special treatment | Older workers sometimes call graduates entitled. | избалованный, с завышенными ожиданиями
resilient | adjective | able to recover quickly from difficulties | Her generation is remarkably resilient. | стойкий
generation gap | noun | differences in attitudes between young and old | The generation gap is widening. | конфликт поколений
upbringing | noun | the way a child is raised | She had a strict upbringing. | воспитание
pass down | phrasal verb | to give knowledge or objects to younger people | Recipes are passed down from mother to daughter. | передавать (по наследству)
look down on | phrasal verb | to think you are better than someone | Don't look down on people with less experience. | смотреть свысока
bridge the gap | idiom | to reduce the differences between two groups | Mentoring schemes can help bridge the gap. | преодолевать разрыв`],
      g: ['Cleft sentences for emphasis', "<p><b>Cleft sentences</b> split a sentence in two to focus on one part.</p><table><tr><td><b>It is/was … that/who</b></td><td><b>It was</b> my grandmother <b>who</b> taught me to cook. <b>It's</b> the attitude <b>that</b> annoys me, not the age.</td></tr><tr><td><b>What … is/was</b></td><td><b>What</b> young people need <b>is</b> more trust. <b>What</b> surprised me <b>was</b> their honesty.</td></tr><tr><td><b>All … is/was</b></td><td><b>All</b> I'm asking for <b>is</b> a little respect.</td></tr><tr><td><b>The thing/reason/place …</b></td><td><b>The reason</b> I left <b>was</b> the long hours.</td></tr></table>",
        [K.mc('___ annoys me is the assumption that we\'re lazy.', ['That', 'What', 'It'], 1),
         K.mc('It was my father ___ encouraged me to study abroad.', ['which', 'who', 'what'], 1),
         K.mc('All I want ___ a chance to prove myself.', ['is', 'are', 'that'], 0),
         K.mc('Choose the best emphasis: \"Her patience impressed me.\"', ['What impressed me was her patience.', 'It impressed me what her patience was.', 'What her patience impressed me was.'], 0),
         K.gap('___ was in 2019 that we finally met.', 'It'),
         K.ord('What older generations often forget is how expensive housing has become.')]],
      r: ['Are we really so different?', "Every generation, it seems, is convinced that the one after it is in decline. Ancient Greek writers complained that the young had bad manners and no respect for their elders; today, headlines describe young people as entitled, fragile and addicted to their phones. Yet a growing body of research suggests that the generation gap is narrower than we think.\n\nWhat surveys consistently show is that people of all ages want broadly the same things: secure work, close relationships and a sense of purpose. It is circumstances, rather than values, that differ. A 25-year-old in Almaty today faces housing costs that her parents could hardly have imagined at the same age, while also navigating a job market reshaped by automation. What looks like a lack of commitment, sociologists argue, is often a rational response to instability.\n\nNor is the influence one-way. Older people increasingly learn from the young — about technology, but also about mental health and work-life balance. The reason many companies now run \"reverse mentoring\" schemes, in which junior staff advise senior managers, is that both sides benefit.\n\nThis is not to say there are no differences. Upbringing shapes expectations, and each generation is marked by the events of its youth. But what divides us is often less important than what we share. All it may take to bridge the gap is the willingness to listen before passing judgement.",
        [K.mc('According to the text, what differs most between generations?', ['their values', 'their circumstances', 'their goals'], 1),
         K.mc('Sociologists say that apparent lack of commitment is often …', ['laziness', 'a rational response to instability', 'caused by phones'], 1),
         K.mc('In reverse mentoring, …', ['managers train graduates', 'junior staff advise senior managers', 'retired people return to work'], 1),
         K.tf('The writer claims there are no differences between generations.', false),
         K.tf('Complaints about young people date back to ancient times.', true)]] },

    { id: 'u10', t: 'Science on trial', topic: 'Scientific mistakes and ethics',
      v: ['When science goes wrong', `
flawed | adjective | containing a mistake that makes something less effective | The study was deeply flawed. | ошибочный
replicate | verb | to repeat an experiment and get the same results | Nobody could replicate his findings. | воспроизводить
retract | verb | to officially withdraw a published statement or paper | The journal retracted the article. | отзывать (публикацию)
fraud | noun | deliberate deception for gain | The researcher was accused of fraud. | мошенничество
oversight | noun | a mistake caused by not noticing something | The error was an oversight, not fraud. | недосмотр
scrutiny | noun | careful and detailed examination | Her work came under intense scrutiny. | тщательная проверка
conflict of interest | noun | a situation where personal interests could influence judgement | The authors did not declare a conflict of interest. | конфликт интересов
in hindsight | phrase | thinking about a past event with knowledge you have now | In hindsight, the warning signs were obvious. | оглядываясь назад`],
      g: ['Modals in the past: speculation and criticism', "<p>Use <b>modal + have + past participle</b> to speculate about or criticise past actions.</p><table><tr><td><b>must have / can't have</b> — deduction</td><td>He <b>must have</b> known the data was wrong. They <b>can't have</b> checked it.</td></tr><tr><td><b>might / may / could have</b> — possibility</td><td>The samples <b>might have</b> been contaminated.</td></tr><tr><td><b>should / shouldn't have</b> — criticism</td><td>The journal <b>should have</b> spotted the error.</td></tr><tr><td><b>needn't have</b> vs <b>didn't need to</b></td><td>We <b>needn't have</b> worried. (we did, but it wasn't necessary) · We <b>didn't need to</b> worry. (so we didn't)</td></tr><tr><td><b>would have</b> — unreal past</td><td>Without peer review, the mistake <b>would have</b> spread.</td></tr></table>",
        [K.mc('The figures are impossible. Someone ___ invented them.', ['must have', 'should have', 'needn\'t have'], 0),
         K.mc('The reviewers ___ noticed such an obvious error.', ['should have', 'needn\'t have', 'must'], 0),
         K.mc('We ___ brought so much equipment — the lab had everything.', ['mustn\'t have', 'needn\'t have', 'couldn\'t'], 1),
         K.mc('She ___ seen the email; she was on holiday.', ['can\'t have', 'must have', 'should have'], 0),
         K.gap('The results ___ (might / affect) by the temperature in the lab.', 'might have been affected'),
         K.ord('In hindsight, they should have shared the raw data.')]],
      r: ['When good science goes bad', "In 2011, a group of psychologists published a paper suggesting that people could sense future events before they happened. The study had been carried out according to accepted methods and passed peer review in a respected journal. Its conclusions, however, were almost certainly wrong — and the controversy that followed helped trigger what is now called the \"replication crisis\".\n\nWhen researchers tried to replicate dozens of well-known studies in psychology and medicine, they found that many results could not be reproduced. In most cases, nobody had committed fraud. Rather, small samples, flexible analysis and the pressure to publish surprising findings meant that chance results had been mistaken for real effects. As one statistician put it, the scientists didn't lie; they simply fooled themselves.\n\nIn hindsight, the warning signs should have been obvious. Journals preferred exciting positive results and rarely published failed replications. Researchers whose careers depended on publications had little incentive to check their own work too carefully. Some studies were funded by companies with a clear conflict of interest.\n\nYet the crisis may also have been science's finest hour. Scientists themselves exposed the problem, and reforms followed: many journals now require researchers to register their methods before collecting data and to share it openly. Critics who claim the crisis proves science cannot be trusted have missed the point. What it really shows is that science's ability to correct itself, though slow and sometimes painful, still works.",
        [K.mc('What did the 2011 paper claim?', ['People could sense the future.', 'Memory improves with sleep.', 'Small samples are reliable.'], 0),
         K.mc('According to the text, most unreproducible results were caused by …', ['deliberate fraud', 'researchers fooling themselves', 'faulty equipment'], 1),
         K.mc('Which reform is mentioned?', ['banning private funding', 'registering methods before collecting data', 'publishing only replications'], 1),
         K.tf('Journals used to prefer exciting positive results.', true),
         K.tf('The writer concludes that science cannot be trusted.', false)]] },

    { id: 'u11', t: 'The creative mind', topic: 'Creativity',
      v: ['Creativity and innovation', `
original | adjective | new and different, not copied | It's a truly original idea. | оригинальный
inspiration | noun | something that gives you new ideas | Nature is her main source of inspiration. | вдохновение
think outside the box | idiom | to think in a new, unusual way | We need someone who can think outside the box. | мыслить нестандартно
trial and error | noun | trying different methods until one works | He learned to code by trial and error. | метод проб и ошибок
far-fetched | adjective | very unlikely to be true | The plot seemed rather far-fetched. | надуманный
open-minded | adjective | willing to consider new ideas | Good designers are open-minded. | непредвзятый
breakthrough moment | noun | the moment when a solution suddenly appears | Her breakthrough moment came in the shower. | момент озарения
stifle | verb | to stop something from developing | Strict rules can stifle creativity. | подавлять`],
      g: ['Compound adjectives and complex noun phrases', "<p>Advanced writing packs information into <b>compound adjectives</b> and <b>noun phrases</b>.</p><table><tr><td>number + noun</td><td>a <b>three-hour</b> workshop, a <b>ten-year-old</b> girl (no plural -s)</td></tr><tr><td>adjective/adverb + participle</td><td>a <b>well-known</b> artist, a <b>long-awaited</b> album, <b>open-minded</b> people</td></tr><tr><td>noun + participle / adjective</td><td><b>time-consuming</b> work, an <b>award-winning</b> design, <b>world-famous</b></td></tr><tr><td>noun phrase with prepositions / relative ideas</td><td>a <b>recent study of 2,000 designers in four countries</b></td></tr></table><p>Not: <s>a three-hours workshop</s> · <s>a ten-years-old girl</s></p>",
        [K.mc('It was a ___ meeting.', ['two-hours', 'two-hour', 'two hour\'s'], 1),
         K.mc('She\'s a ___ architect whose buildings appear in every guidebook.', ['world-famous', 'famous-world', 'world-famed-ly'], 0),
         K.mc('Editing film is extremely ___.', ['time-consumed', 'time-consuming', 'consuming-time'], 1),
         K.mc('Which phrase is correct?', ['an award-winning novel', 'an award-won novel', 'a winning-award novel'], 0),
         K.gap('Their ___ (long / await) second album finally came out.', 'long-awaited'),
         K.ord('Her open-minded approach led to a breakthrough.')]],
      r: ['Can creativity be taught?', "For centuries, creativity was seen as a mysterious gift: a well-known composer hearing a symphony in a dream, a brilliant scientist struck by a sudden idea. Today, however, a growing number of psychologists argue that creativity is less about rare genius than about habits that almost anyone can learn.\n\nOne of the most widely cited findings is that creative breakthroughs rarely come from nowhere. They usually follow long periods of focused work, followed by a break in which the mind is allowed to wander. This is why so many people report having their best ideas in the shower or on a walk. The time-consuming preparation is essential; the breakthrough moment simply reveals what the brain has been working on unconsciously.\n\nAnother key factor is quantity. In a famous experiment, a ceramics teacher divided his class into two groups. One would be graded on a single perfect pot, the other purely on the number of pots produced. At the end of term, the best pots all came from the quantity group. Through trial and error, they had learned more than those who spent their time planning perfection.\n\nIf creativity can be developed, why do many organisations stifle it? Researchers point to fear of failure. In environments where mistakes are punished, people stop proposing far-fetched ideas — and with them, the original ones. The most innovative companies, by contrast, treat failure as data. As one designer at a Kazakh tech start-up told us: \"What we reward is not being right. It's being curious.\"",
        [K.mc('Psychologists now see creativity mainly as …', ['a rare gift', 'learnable habits', 'a result of intelligence'], 1),
         K.mc('Why do people have ideas in the shower?', ['Water stimulates the brain.', 'The mind wanders after focused work.', 'They are relaxed and happy.'], 1),
         K.mc('In the ceramics experiment, the best pots came from …', ['the quality group', 'the quantity group', 'the teacher'], 1),
         K.tf('Fear of failure can stifle creativity.', true),
         K.tf('The start-up designer says they reward being right.', false)]] },

    { id: 'u12', t: 'Leaving a legacy', topic: 'Legacy and values',
      v: ['What we leave behind', `
legacy | noun | something that remains from a person or time | Her greatest legacy is the school she founded. | наследие
philanthropy | noun | giving money and time to help others | He devoted his later life to philanthropy. | благотворительность
heritage | noun | traditions and culture passed down over time | We must protect our cultural heritage. | наследие (культурное)
endure | verb | to continue to exist for a long time | Her ideas have endured for centuries. | сохраняться
make a mark | idiom | to have a lasting effect | He made his mark on Kazakh literature. | оставить след
selfless | adjective | caring more about others than yourself | It was a selfless act. | самоотверженный
posthumous | adjective | happening after a person's death | She received a posthumous award. | посмертный
pay it forward | idiom | to repay kindness by being kind to someone else | My teacher helped me, so now I pay it forward. | передать добро дальше`],
      g: ['Discourse markers in speech', "<p><b>Discourse markers</b> organise spoken English and show your attitude.</p><table><tr><td>Adding a contrast or reservation</td><td><b>Mind you</b>, it wasn't cheap. · <b>Admittedly</b>, he made mistakes. · <b>That said</b>, …</td></tr><tr><td>Changing topic / returning</td><td><b>By the way</b>, … · <b>Anyway</b>, as I was saying… · <b>Speaking of</b> which…</td></tr><tr><td>Giving your real view</td><td><b>Frankly</b>, … · <b>To be honest</b>, … · <b>As far as I'm concerned</b>, …</td></tr><tr><td>Coincidence / clarification</td><td><b>As it happens</b>, I know her. · <b>In other words</b>, … · <b>What I mean is</b>, …</td></tr></table>",
        [K.mc('He was a great leader. ___, he could be very difficult to work with.', ['As it happens', 'Mind you', 'By the way'], 1),
         K.mc('\"Do you know anyone at the foundation?\" — \"___, my cousin works there.\"', ['As it happens', 'Admittedly', 'In other words'], 0),
         K.mc('___, I think the award should have gone to her.', ['Anyway', 'Frankly', 'Speaking of which'], 1),
         K.mc('He never gave interviews. ___, he was a very private man.', ['In other words', 'By the way', 'Mind you'], 0),
         K.gap('___, he wasn\'t perfect, but his achievements were remarkable.', 'Admittedly'),
         K.ord('Anyway, as I was saying, her legacy still matters today.')]],
      r: ['What will you be remembered for?', "Towards the end of their lives, many people begin to ask a question they may have avoided for decades: what will I leave behind? For some, the answer is obvious — a business, a body of work, a fortune given to good causes. For most of us, however, legacy is far less visible, and arguably far more important.\n\nPsychologists who study ageing describe a stage of life in which people become increasingly concerned with \"generativity\": the desire to nurture and guide the next generation. Those who find ways to do so — through teaching, mentoring, volunteering or simply raising children with care — tend to report greater wellbeing than those who focus on personal achievement alone. Admittedly, the research cannot prove cause and effect. That said, the pattern appears across very different cultures.\n\nIn Kazakhstan, the idea is deeply rooted. The tradition of knowing one's ancestors back seven generations — \"zheti ata\" — reflects a belief that each life is a link in a much longer chain. Elders are expected to pass down not only property but stories, values and a sense of belonging.\n\nPhilanthropists are often celebrated for their posthumous impact, and rightly so. Yet the most enduring legacies may be the least recorded: the teacher who changed a student's direction, the neighbour whose kindness was paid forward many times over. As one retired doctor in Kostanay put it: \"Nobody will put up a statue of me, and frankly, I don't want one. What I hope is that somebody, somewhere, is a little better at their job because I once took the time to explain something.\"",
        [K.mc('What is \"generativity\"?', ['the wish to become famous', 'the desire to guide the next generation', 'the ability to make money'], 1),
         K.mc('What does the research about generativity show?', ['It proves cause and effect.', 'It shows a pattern linked to wellbeing.', 'It only applies in Kazakhstan.'], 1),
         K.mc('\"Zheti ata\" refers to …', ['seven generations of ancestors', 'a Kazakh holiday', 'a type of property'], 0),
         K.tf('The retired doctor would like a statue.', false),
         K.tf('The writer suggests the most lasting legacies are often unrecorded.', true)]] }
  ]);
  IFX.listening('ge-c1', 'u9', { title: 'Reverse mentoring', intro: 'A senior manager and a junior employee discuss a mentoring scheme.', script: [
    f('Gulnara', 'I\'ll be honest — I was sceptical. What could a 23-year-old teach me after thirty years in banking?'), m('Arman', 'And what surprised me was how much you already knew. You just hadn\'t had time to use the tools.'),
    f('Gulnara', 'It was the social media side that I struggled with. You made it feel manageable.'), m('Arman', 'And it\'s you who taught me how to handle difficult clients. I used to take every complaint personally.'),
    f('Gulnara', 'What we both learned, I think, is that the stereotypes are mostly wrong.'), m('Arman', 'Exactly. All it took was an hour a week.')], ex: [
    K.mc('How did Gulnara feel at first?', ['excited', 'sceptical', 'nervous'], 1), K.mc('What did Gulnara struggle with?', ['managing staff', 'social media', 'difficult clients'], 1),
    K.mc('What did Arman learn?', ['how to handle difficult clients', 'how to use new tools', 'banking law'], 0), K.mc('How much time did the scheme take?', ['an hour a day', 'an hour a week', 'a day a month'], 1)] });
  IFX.listening('ge-c1', 'u10', { title: 'A retracted paper', intro: 'Two researchers discuss a colleague\'s retracted study.', script: [
    m('Timur', 'Did you hear the journal has retracted Nurlan\'s paper?'), f('Dana', 'I did. He can\'t have committed fraud, surely?'),
    m('Timur', 'No, it was an oversight. Someone must have mixed up two data files. The results simply couldn\'t be replicated.'),
    f('Dana', 'The reviewers should have spotted it. The numbers were almost too perfect.'), m('Timur', 'In hindsight, yes. But he\'s handled it well. He contacted the journal himself as soon as he found the error.'),
    f('Dana', 'Then he needn\'t have worried so much about his reputation. That\'s exactly what a good scientist does.')], ex: [
    K.mc('What caused the problem?', ['fraud', 'mixed-up data files', 'a conflict of interest'], 1), K.mc('Who contacted the journal?', ['a reviewer', 'Nurlan himself', 'Timur'], 1),
    K.mc('Dana thinks the reviewers …', ['did a good job', 'should have spotted the error', 'were biased'], 1), K.tf('Dana believes Nurlan\'s reputation is ruined.', false)] });
  IFX.listening('ge-c1', 'u11', { title: 'The creative process', intro: 'An award-winning illustrator talks about her work.', script: [
    m('Interviewer', 'Where do your ideas come from?'), f('Aisulu', 'Honestly, mostly from boredom. I take long walks without my phone, and my mind starts making connections.'),
    m('Interviewer', 'Do you plan every illustration in detail?'), f('Aisulu', 'Not at all. I do dozens of quick sketches. It\'s a time-consuming process, but most of the good ideas appear by trial and error.'),
    m('Interviewer', 'What stifles creativity, in your view?'), f('Aisulu', 'Fear. When I worked at a large agency, every idea had to be safe. I left to work freelance, and that was my breakthrough moment.')], ex: [
    K.mc('Where do Aisulu\'s ideas mostly come from?', ['other artists', 'boredom and walks', 'her clients'], 1), K.mc('How does she plan illustrations?', ['in great detail', 'with many quick sketches', 'with software'], 1),
    K.mc('What stifles creativity, in her view?', ['fear', 'money', 'technology'], 0), K.mc('What was her breakthrough moment?', ['winning an award', 'leaving to work freelance', 'joining an agency'], 1)] });
  IFX.listening('ge-c1', 'u12', { title: 'A teacher remembered', intro: 'Two former students talk at a school reunion.', script: [
    f('Saule', 'Do you remember Mr Bekov, our physics teacher?'), m('Erlan', 'How could I forget? Frankly, he\'s the reason I became an engineer.'),
    f('Saule', 'As it happens, I visited him last month. He\'s ninety now.'), m('Erlan', 'Really? How is he?'),
    f('Saule', 'Sharp as ever. Mind you, he still complained about my handwriting!'), m('Erlan', 'Ha! Anyway, I\'d love to see him. I want to tell him I now mentor students myself — paying it forward, in a way.')], ex: [
    K.mc('What subject did Mr Bekov teach?', ['maths', 'physics', 'chemistry'], 1), K.mc('How old is Mr Bekov now?', ['eighty', 'eighty-five', 'ninety'], 2),
    K.mc('What did he still complain about?', ['Saule\'s handwriting', 'Erlan\'s job', 'modern schools'], 0), K.mc('What does Erlan do now?', ['He teaches physics.', 'He mentors students.', 'He runs a school.'], 1)] });
})();
