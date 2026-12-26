// The six finished adventures that go into the app. `from` is the built page in this repository; `save` is its own saved progress.
// Left out on purpose: Alias, Taboo and Spyfall (other companies' game names), KET / PET / Flyers editions (exam names), and anything
// that needs the site's sign-in, a voice service or a PIN room.
export const GAMES = [
  { id: 'bay', from: 'a/block-quest/bay', hook: 'BB', save: 'builders-bay.v1', name: 'Builders’ Bay', lv: 'A1–B2', skill: ['Reading', 'Чтение'],
    d: ['Six people need something built. Read what they want and build it block by block.', 'Шести жителям бухты нужна помощь. Прочитайте просьбу и постройте то, что нужно, из блоков.'] },
  { id: 'castle', from: 'a/grammar-arena/storm-castle', hook: 'SC', save: 'stormcastle.v1', name: 'Storm Castle', lv: 'A2–C1', skill: ['Grammar', 'Грамматика'],
    d: ['Your sentences run the castle. Write orders for its machines, then watch the storm test them.', 'Замком управляют ваши предложения. Напишите приказы машинам и посмотрите, выдержат ли они шторм.'] },
  { id: 'chess', from: 'a/if-english/gameroom/chess-club', hook: 'CC', save: 'ifchess-club.v1', name: 'Chess Club', lv: 'A2–C1', skill: ['Reading', 'Чтение'],
    d: ['Your opponents talk about their plans while they play. Understand them and you can stop them.', 'Соперники рассказывают о своих планах прямо во время игры. Поймёте план — сможете его сорвать.'] },
  { id: 'street', from: 'a/city-tycoon/street', hook: 'MS', save: 'market-street.v1', name: 'Market Street', lv: 'A2–B2', skill: ['Business', 'Бизнес'],
    d: ['Listen to the people on the street, choose what to open, and get a good price from the builder.', 'Узнайте, чего не хватает жителям улицы, решите, что открыть, и договоритесь со строителем о цене.'] },
  { id: 'road', from: 'a/money-map/road', hook: 'LR', save: 'lantern-road.v1', name: 'The Lantern Road', lv: 'A2–B2', skill: ['Travel', 'Путешествия'],
    d: ['Cross the country in seven days. Read the small print and look after your money.', 'Пересеките страну за семь дней. Читайте мелкий шрифт и следите за бюджетом.'] },
  { id: 'cases', from: 'a/mind-lab/cases', hook: 'CF', save: 'mindlab-cases.v1', name: 'The Silent Freezer', lv: 'A2–C1', skill: ['Detective', 'Детектив'],
    d: ['Two hours, four people, one missing block of ice. Find out what happened and decide what is fair.', 'Два часа, четыре человека и пропавший кусок льда. Выясните, что случилось, и примите справедливое решение.'] }
];
