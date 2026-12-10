/* General English C2, modules 9–12 (original IF Academy material, director's 12-module plan, Dec 2026). */
(function () {
  var K = IFX.k, f = function (s, t) { return { s: s, g: 'f', t: t }; }, m = function (s, t) { return { s: s, g: 'm', t: t }; };
  IFX.make('ge-c2', [
    { id: 'u9', t: 'Power and influence', topic: 'Power and persuasion',
      v: ['The language of power', `
clout | noun | power and influence | The organisation has considerable political clout. | влияние, вес
sway | noun / verb | power to influence; to influence | Celebrities hold sway over young voters. | влияние; склонять
wield | verb | to have and use power | She wields enormous influence behind the scenes. | обладать (властью), пользоваться
nudge | verb / noun | to gently encourage someone towards a decision | The app nudges users to save money. | подталкивать
leverage | noun / verb | to use something to maximum advantage | They used their market position as leverage. | рычаг; использовать
complicit | adjective | involved with others in doing something wrong | Silence made them complicit. | соучастный
accountable | adjective | required to explain your actions | Leaders must be held accountable. | подотчётный
behind closed doors | idiom | in private, away from public view | The deal was agreed behind closed doors. | за закрытыми дверями`],
      g: ['Conditional inversion', "<p>In formal English, <b>if</b> can be dropped and the auxiliary moved to the front.</p><table><tr><td><b>Had</b> + subject + past participle (third)</td><td><b>Had</b> I <b>known</b> the truth, I would have spoken out. (= If I had known)</td></tr><tr><td><b>Were</b> + subject + to / adjective (second)</td><td><b>Were</b> the minister <b>to resign</b>, the coalition would collapse. <b>Were it not for</b> her support, …</td></tr><tr><td><b>Should</b> + subject + verb (first)</td><td><b>Should</b> you <b>require</b> assistance, please contact us.</td></tr><tr><td>Negative</td><td><b>Had</b> they <b>not</b> intervened, … (not <s>Hadn't they…</s>)</td></tr></table>",
        [K.mc('___ the warnings been heeded, the crisis could have been avoided.', ['Were', 'Had', 'Should'], 1),
         K.mc('___ you need further information, do not hesitate to contact us.', ['Should', 'Had', 'Were'], 0),
         K.mc('___ it not for the media, the scandal would never have emerged.', ['Had', 'Were', 'Should'], 1),
         K.mc('Choose the correct form.', ['Hadn\'t they intervened, …', 'Had they not intervened, …', 'Had not they intervened, …'], 1),
         K.gap('___ the board to reject the offer, shares would fall sharply.', 'Were'),
         K.ord('Had the decision been made in public, there would have been an outcry.')]],
      r: ['The quiet architecture of influence', "We tend to imagine power as something visible: a president signing a decree, a chief executive announcing redundancies. Yet much of the influence that shapes our lives is exercised far more quietly — through the design of choices rather than the issuing of commands.\n\nConsider the concept of the \"nudge\", popularised by behavioural economists. Were a government to require citizens to save for retirement, many would resent the coercion. Should it instead enrol everyone automatically while allowing them to opt out, participation rises dramatically, yet freedom of choice is formally preserved. Defaults, the order in which options are presented and the wording of a form all wield remarkable sway over our decisions.\n\nAdvocates argue that nudges are a benign, inexpensive way of helping people act in their own long-term interests. Critics are less sanguine. The very subtlety that makes nudges effective, they contend, also makes them difficult to scrutinise. A law is debated in parliament; a default setting is chosen behind closed doors by a designer whose name we will never know. And the techniques are hardly confined to public policy: technology companies deploy them with considerable clout to keep users scrolling, spending and sharing.\n\nThe question, then, is not whether choices will be shaped — some framing is unavoidable — but who does the shaping, in whose interest, and how they are held accountable. Had citizens been aware of how extensively their decisions were being steered, they might well have demanded more transparency long ago. That such awareness is now growing may itself be the most significant shift in the balance of power.",
        [K.mc('According to the writer, much influence is exercised through …', ['commands', 'the design of choices', 'elections'], 1),
         K.mc('Why are automatic enrolment schemes effective?', ['They are compulsory.', 'People rarely opt out of defaults.', 'They offer higher returns.'], 1),
         K.mc('What concern do critics raise about nudges?', ['They are expensive.', 'Their subtlety makes them hard to scrutinise.', 'They never work.'], 1),
         K.tf('The writer believes framing choices can be completely avoided.', false),
         K.tf('Technology companies are said to use nudging techniques.', true)]] },

    { id: 'u10', t: 'Mind and memory', topic: 'Memory and the brain',
      v: ['How memory works', `
recall | verb / noun | to bring a memory back into your mind | She could recall every detail of the conversation. | вспоминать
retain | verb | to keep information in your memory | Children retain languages remarkably well. | удерживать, запоминать
fallible | adjective | capable of making mistakes | Human memory is notoriously fallible. | подверженный ошибкам
vivid | adjective | very clear and detailed | I have a vivid memory of that day. | яркий
distort | verb | to change something so that it is no longer accurate | Emotion can distort what we remember. | искажать
reconstruct | verb | to build again from pieces | Each time we remember, we reconstruct the event. | воссоздавать
on the tip of my tongue | idiom | almost, but not quite, remembered | Her name is on the tip of my tongue. | вертится на языке
jog someone's memory | idiom | to help someone remember | This photo might jog your memory. | освежить память`],
      g: ['Future in formal English: be to, be due to, be on the verge of', "<p>Formal and journalistic English uses a range of <b>future forms</b>.</p><table><tr><td><b>be to</b> + verb — official arrangements, instructions</td><td>The findings <b>are to</b> be published in May. Staff <b>are</b> not <b>to</b> leave the building.</td></tr><tr><td><b>be due to</b> — scheduled</td><td>The conference <b>is due to</b> open on Monday.</td></tr><tr><td><b>be on the verge / brink / point of</b> + -ing / noun — very soon</td><td>Scientists <b>are on the verge of</b> a breakthrough.</td></tr><tr><td><b>be set to</b> / <b>be bound to</b></td><td>The project <b>is set to</b> expand. It <b>is bound to</b> cause controversy.</td></tr><tr><td>Future in the past</td><td>She <b>was to</b> become the first woman to lead the institute.</td></tr></table>",
        [K.mc('The new memory clinic ___ open in March, according to the schedule.', ['is due to', 'is on the verge of', 'is bound'], 0),
         K.mc('Researchers believe they are on the verge ___ a cure.', ['to find', 'of finding', 'finding'], 1),
         K.mc('Visitors ___ not to touch the exhibits.', ['are', 'are due', 'are set'], 0),
         K.mc('Little did he know that he ___ become one of the most famous neuroscientists of his time.', ['is to', 'was to', 'is due to'], 1),
         K.gap('The proposal is ___ to cause controversy; it always does.', 'bound'),
         K.ord('The results of the study are to be announced next week.')]],
      r: ['The unreliable witness inside us', "Most of us treat memory as a kind of recording: imperfect, perhaps, and prone to fading, but fundamentally faithful to what happened. Decades of research suggest that this assumption is profoundly mistaken.\n\nEvery time we recall an event, the brain does not simply play back a stored file. It reconstructs the experience from fragments, filling gaps with expectations, later knowledge and current emotions. The memory is then stored again, subtly altered. Over years, a recollection can drift so far from reality that it bears only a loose resemblance to the original — while feeling every bit as vivid.\n\nThe implications are most troubling in the courtroom. Eyewitness testimony has long been regarded as among the most persuasive forms of evidence, yet studies of wrongful convictions later overturned by DNA evidence have found that mistaken identification played a role in the majority of cases. Witnesses were not lying; they were sincerely recalling memories that had been distorted by leading questions, stress or exposure to photographs.\n\nYet fallibility may not be a flaw so much as a feature. A memory system that rigidly preserved every detail would be inefficient and, arguably, unbearable. By retaining the gist rather than the specifics, the brain allows us to generalise, to imagine the future and to revise painful experiences into stories we can live with.\n\nResearchers are now on the verge of understanding how memories are physically rewritten — knowledge that is bound to raise ethical questions. Were it possible to soften traumatic memories with a pill, should we? That debate is only just beginning.",
        [K.mc('According to the text, remembering involves …', ['playing back a recording', 'reconstructing from fragments', 'reading stored files'], 1),
         K.mc('What is said about eyewitnesses in wrongful convictions?', ['They usually lied.', 'Mistaken identification played a role in most cases.', 'They were rarely believed.'], 1),
         K.mc('Why might fallibility be \"a feature\"?', ['It helps us generalise and imagine the future.', 'It prevents all trauma.', 'It saves energy.'], 0),
         K.tf('Distorted memories always feel less vivid.', false),
         K.tf('The writer raises an ethical question about softening traumatic memories.', true)]] },

    { id: 'u11', t: 'Global citizens', topic: 'Globalisation and identity',
      v: ['Belonging in a connected world', `
cosmopolitan | adjective | containing or influenced by many cultures | Edinburgh has a cosmopolitan atmosphere. | космополитичный
rootless | adjective | having no strong ties to a place | Constant moving left her feeling rootless. | без корней
assimilate | verb | to become part of a different society | Immigrants often assimilate within two generations. | ассимилироваться
homogenise | verb | to make things the same | Globalisation is accused of homogenising culture. | унифицировать
parochial | adjective | interested only in local matters; narrow | The debate was depressingly parochial. | узколобый, местечковый
diaspora | noun | people living outside their country of origin | The Irish diaspora in the USA is large. | диаспора
straddle | verb | to exist on both sides of a line or category | Her work straddles two cultures. | охватывать, находиться между
the global village | phrase | the world seen as one community | We live in a global village. | глобальная деревня`],
      g: ['Register: formal and informal English', "<p>C2 speakers move between <b>registers</b> deliberately.</p><table><tr><td>Phrasal verb → single verb</td><td>find out → <b>ascertain</b> · put up with → <b>tolerate</b> · look into → <b>investigate</b></td></tr><tr><td>Personal → impersonal</td><td>We think… → <b>It is widely held that…</b> · You can see… → <b>As can be seen…</b></td></tr><tr><td>Verbs → nouns</td><td>People moved abroad a lot. → <b>Large-scale emigration</b> occurred.</td></tr><tr><td>Informal linking → formal</td><td>But → <b>However</b> · So → <b>Consequently</b> · Also → <b>Furthermore</b></td></tr><tr><td>Informal features</td><td>contractions, vague language (<b>kind of, stuff</b>), ellipsis (<b>Sounds good.</b>)</td></tr></table>",
        [K.mc('Formal equivalent of \"find out\":', ['ascertain', 'look up', 'get to know'], 0),
         K.mc('Which is most formal?', ['Loads of people left.', 'A lot of people left.', 'A considerable number of people emigrated.'], 2),
         K.mc('Formal equivalent of \"put up with\":', ['tolerate', 'accept up', 'stand for'], 0),
         K.mc('Best formal link: \"Costs rose. ___, many firms relocated.\"', ['So', 'Consequently', 'And then'], 1),
         K.gap('Formal: \"We think that…\" → \"It is widely ___ that…\"', 'held', 'believed', 'thought'),
         K.ord('As can be seen from the data, emigration has increased.')]],
      r: ['Citizens of everywhere?', "\"If you believe you are a citizen of the world,\" a British prime minister once declared, \"you are a citizen of nowhere.\" The remark provoked outrage among the growing number of people whose lives straddle several countries, languages and identities. Yet it touched on a genuine tension at the heart of globalisation.\n\nFor its champions, the global village represents unprecedented opportunity. A software developer in Manchester can collaborate with colleagues in Berlin and Seoul before lunch; students routinely complete degrees on two continents. Exposure to other cultures, the argument runs, breeds empathy and erodes the parochial prejudices that have fuelled so much conflict.\n\nSceptics counter that the benefits are unevenly distributed. The cosmopolitan elite who move effortlessly between capitals constitute a small minority; for many others, globalisation has meant factory closures, cultural homogenisation and a sense that decisions affecting their lives are made far away. Moreover, those who move frequently sometimes report feeling rootless — at home everywhere and nowhere.\n\nThe experience of diasporas complicates both positions. The Welsh community of Patagonia and the Lebanese communities of Brazil, for instance, have often preserved traditions with remarkable fidelity while assimilating to varying degrees into their host societies. Identity, these communities suggest, need not be a zero-sum choice between the local and the global. It is perfectly possible to have roots and wings.\n\nPerhaps, then, the more useful question is not whether one is a citizen of the world or of a particular place, but what obligations each kind of belonging entails — and how they might be reconciled.",
        [K.mc('What did the prime minister\'s remark suggest?', ['Global citizens belong nowhere.', 'Everyone should travel.', 'Globalisation is inevitable.'], 0),
         K.mc('According to sceptics, the benefits of globalisation are …', ['shared equally', 'unevenly distributed', 'exaggerated by the poor'], 1),
         K.mc('What do diaspora communities suggest about identity?', ['It must be local or global.', 'It need not be a zero-sum choice.', 'It disappears after one generation.'], 1),
         K.tf('Some frequent movers report feeling rootless.', true),
         K.tf('The writer concludes that global citizenship is impossible.', false)]] },

    { id: 'u12', t: 'Endings and beginnings', topic: 'Change and closure',
      v: ['Moving on', `
closure | noun | a feeling that something has ended and you can move on | The apology gave her a sense of closure. | завершённость
bittersweet | adjective | both happy and sad | Graduation is a bittersweet moment. | горько-сладкий
nostalgia | noun | a sentimental longing for the past | He spoke with nostalgia about his student days. | ностальгия
relinquish | verb | to give up power, control or a possession | She relinquished her role as director. | отказываться, уступать
wind down | phrasal verb | to gradually reduce activity before stopping | The project is winding down. | сворачивать(ся)
fresh start | noun | a chance to begin again | Moving to London was a fresh start. | новое начало
come full circle | idiom | to return to the original position | After twenty years abroad, he came full circle. | вернуться к исходному
turn the page | idiom | to start a new period after a difficult one | It's time to turn the page. | перевернуть страницу`],
      g: ['Tense and aspect for distance and tact', "<p>Past and continuous forms can make requests and opinions sound <b>more tentative and polite</b>.</p><table><tr><td>Past for distance</td><td>I <b>wondered</b> if you could help. · <b>Did</b> you <b>want</b> anything else?</td></tr><tr><td>Continuous for tentativeness</td><td>I <b>was wondering</b> whether we could talk. · I'<b>m hoping</b> to finish soon.</td></tr><tr><td>Past perfect continuous for a dashed hope</td><td>I'<b>d been hoping</b> to stay on, but…</td></tr><tr><td>Future continuous for neutral enquiries</td><td><b>Will</b> you <b>be staying</b> for the farewell dinner?</td></tr><tr><td>Modal softeners</td><td>It <b>might</b> be worth… · I <b>would</b> suggest… · I <b>would have thought</b>…</td></tr></table>",
        [K.mc('Most tactful request:', ['I want to talk to you.', 'I was wondering if we could talk.', 'We talk now.'], 1),
         K.mc('Neutral enquiry about plans:', ['Will you be joining us for dinner?', 'Do you join us for dinner?', 'Are you going to joining us?'], 0),
         K.mc('A disappointed hope:', ['I hope to stay.', 'I\'d been hoping to stay, but they closed the office.', 'I am hoping to stay, but they closed the office.'], 1),
         K.mc('Softened opinion:', ['That\'s wrong.', 'I would have thought there were better options.', 'There are better options, obviously.'], 1),
         K.gap('I ___ (wonder) whether you had a moment to discuss my contract.', 'was wondering'),
         K.ord('I was wondering whether you might reconsider your decision.')]],
      r: ['The art of ending well', "Our culture lavishes attention on beginnings. We celebrate launches, openings and first days; libraries are full of advice on starting a business, a relationship or a new habit. Endings, by contrast, tend to be handled awkwardly, avoided or rushed. Yet how something ends can shape how we remember it in its entirety.\n\nPsychologists have long observed what is known as the \"peak-end rule\": when evaluating an experience, people give disproportionate weight to its most intense moment and to its final moments. A holiday with a miserable last day may be recalled as disappointing overall; a difficult medical procedure that ends gently is remembered as less painful than a shorter one that ends abruptly. Endings, in other words, rewrite the story.\n\nThis has practical implications. Organisations that let employees go with dignity, through honest conversation and genuine acknowledgement of their contribution, find that former staff remain advocates rather than critics. Leaders who relinquish power gracefully — winding down their responsibilities and visibly supporting their successors — tend to preserve their legacy far better than those who cling on.\n\nPersonal endings matter too. Rituals such as farewell dinners, graduation ceremonies or even the simple act of writing a letter to someone we are leaving help provide closure. They allow nostalgia without regret and create a boundary between one chapter and the next.\n\nNone of this makes endings painless. Most remain bittersweet. But approached with intention, an ending can become something more than a loss: an opportunity to turn the page with gratitude, and perhaps to recognise that every fresh start is built on what came before.",
        [K.mc('What does the \"peak-end rule\" state?', ['We remember beginnings best.', 'The most intense and final moments shape our evaluation.', 'Longer experiences are remembered as worse.'], 1),
         K.mc('Organisations that let staff go with dignity …', ['save money', 'keep former staff as advocates', 'avoid legal problems'], 1),
         K.mc('According to the text, rituals help to …', ['avoid nostalgia', 'provide closure', 'make endings painless'], 1),
         K.tf('Leaders who cling on to power tend to preserve their legacy better.', false),
         K.tf('The writer says endings are usually bittersweet.', true)]] }
  ]);
  IFX.listening('ge-c2', 'u9', { title: 'Inside the lobby', intro: 'A journalist interviews a former lobbyist.', script: [
    f('Journalist', 'How much real influence do lobbyists wield?'), m('Former lobbyist', 'More than most people imagine, though rarely in the way they picture it. We didn\'t buy votes; we shaped the options on the table.'),
    f('Journalist', 'Isn\'t that more troubling?'), m('Former lobbyist', 'In a sense, yes. Had the public seen how early we were involved in drafting legislation, I suspect there would have been an outcry.'),
    f('Journalist', 'So why did you leave?'), m('Former lobbyist', 'I realised I\'d become complicit in a system that wasn\'t accountable to anyone. Were I starting again, I\'d work on transparency instead.')], ex: [
    K.mc('How did the lobbyist mainly exercise influence?', ['by buying votes', 'by shaping the options', 'through the media'], 1), K.mc('What does he think would have caused an outcry?', ['public knowledge of early involvement in drafting laws', 'his salary', 'a scandal'], 0),
    K.mc('Why did he leave?', ['He was fired.', 'He felt complicit in an unaccountable system.', 'He wanted more money.'], 1), K.mc('What would he do if he started again?', ['work on transparency', 'become a politician', 'lobby for charities'], 0)] });
  IFX.listening('ge-c2', 'u10', { title: 'False memories', intro: 'A psychologist describes an experiment on a podcast.', script: [
    m('Host', 'You claim you can implant a false memory. How?'), f('Psychologist', 'In one study, participants were shown a doctored photo of themselves as children on a hot-air balloon ride.'),
    m('Host', 'And they believed it?'), f('Psychologist', 'About half came to recall the ride, some in vivid detail. Each time they were interviewed, the memory was reconstructed and became richer.'),
    m('Host', 'That\'s unsettling.'), f('Psychologist', 'It is. A follow-up study is due to start next year, and it\'s bound to be controversial — we\'re looking at whether the effect can be reversed.')], ex: [
    K.mc('What did the doctored photo show?', ['a birthday party', 'a hot-air balloon ride', 'a school trip'], 1), K.mc('Roughly how many participants came to recall the event?', ['a few', 'about half', 'almost all'], 1),
    K.mc('What happened with each interview?', ['The memory faded.', 'The memory became richer.', 'Participants realised it was false.'], 1), K.mc('When is the follow-up study due to start?', ['next month', 'next year', 'in five years'], 1)] });
  IFX.listening('ge-c2', 'u11', { title: 'Two homes', intro: 'A researcher talks about growing up between two countries.', script: [
    f('Host', 'You grew up in Argentina but now live in Cardiff. Where is home?'), m('Researcher', 'Both, and occasionally neither. My family are part of the Welsh community in Patagonia.'),
    f('Host', 'Did you feel rootless?'), m('Researcher', 'Not as a child. Our traditions were preserved remarkably faithfully — sometimes more so than in Wales itself.'),
    f('Host', 'And now?'), m('Researcher', 'I straddle two worlds. Professionally, it\'s an asset. Personally, I\'ve accepted that belonging isn\'t a zero-sum choice.')], ex: [
    K.mc('Where did the researcher grow up?', ['Chile', 'Argentina', 'Turkey'], 1), K.mc('How were traditions preserved in his community?', ['poorly', 'remarkably faithfully', 'only by elders'], 1),
    K.mc('How does he see living between two worlds professionally?', ['as a disadvantage', 'as an asset', 'as irrelevant'], 1), K.tf('He believes belonging must be one place or the other.', false)] });
  IFX.listening('ge-c2', 'u12', { title: 'A farewell speech', intro: 'A retiring director speaks to her staff.', script: [
    f('Director', 'I\'d been hoping to keep this short, but after twenty-two years, that may be ambitious.'), f('Director', 'It\'s a bittersweet moment. I\'m relinquishing a role I\'ve loved, but I leave the institute in extraordinary hands.'),
    f('Director', 'I was wondering how to sum it all up, and I kept coming back to one word: gratitude.'), f('Director', 'In a sense, I\'ve come full circle — I started here as a junior researcher, and I\'ll be returning as a volunteer mentor.'),
    f('Director', 'So this isn\'t really goodbye. It\'s simply time to turn the page.')], ex: [
    K.mc('How long has the director worked there?', ['twelve years', 'twenty years', 'twenty-two years'], 2), K.mc('What word sums up her feelings?', ['pride', 'gratitude', 'relief'], 1),
    K.mc('How did she start at the institute?', ['as a director', 'as a junior researcher', 'as a volunteer'], 1), K.mc('What will she do next?', ['retire abroad', 'return as a volunteer mentor', 'write a book'], 1)] });
})();
