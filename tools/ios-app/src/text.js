// Words of the app in both languages. Everything about challenges and accounts is in text-online.js.
export const T = {
  en: {
    play: 'Play', progress: 'Progress', settings: 'Settings', playT: 'Pick a game', playS: 'Every game is on this device and works without the internet.', all: 'All', open: 'Play', level: 'Level', close: 'Close', oops: 'That did not work. Please try again.', prT: 'Your progress',
    days: 'Days you played', times: n => n === 1 ? 'Opened once' : `Opened ${n} times`, mins: n => n < 1 ? 'less than a minute' : n + ' min', never: 'Not played yet', prNote: 'This record stays on this device.', lang: 'Language', haptics: 'Vibration', privacy: 'Privacy', help: 'Help and contact',
    licences: 'Licences', erase: 'Erase my data on this device', eraseQ: 'Erase all progress and settings from this device? This can’t be undone.', eraseYes: 'Erase', erased: 'Everything has been erased.', app: 'App', about: 'About', version: 'Version 0.1', on: 'On', off: 'Off', data: 'Your data' },
  ru: {
    play: 'Игры', progress: 'Прогресс', settings: 'Настройки', playT: 'Выберите игру', playS: 'Все игры хранятся на устройстве и работают без интернета.', all: 'Все', open: 'Играть', level: 'Уровень', close: 'Закрыть', oops: 'Не получилось. Попробуйте ещё раз.', prT: 'Ваш прогресс',
    days: 'Дней с игрой', times: n => 'Запусков: ' + n, mins: n => n < 1 ? 'меньше минуты' : n + ' мин', never: 'Ещё не играли', prNote: 'Эти данные хранятся только на вашем устройстве.', lang: 'Язык', haptics: 'Вибрация', privacy: 'Конфиденциальность', help: 'Помощь и контакты', licences: 'Лицензии',
    erase: 'Стереть мои данные на устройстве', eraseQ: 'Стереть весь прогресс и настройки с этого устройства? Отменить это нельзя.', eraseYes: 'Стереть', erased: 'Все данные стёрты.', app: 'Приложение', about: 'О приложении', version: 'Версия 0.1', on: 'Вкл.', off: 'Выкл.', data: 'Ваши данные' }
};
export const PAGES = {
  privacy: { en: ['Privacy', 'IF Games has no account and works without the internet. Your progress and settings stay on this device and in your own device backups.', 'We do not collect any data, show advertising, use analytics or track you.', 'To remove everything, open Settings and choose “Erase my data on this device”, or delete the app.', 'Questions about privacy: info@intellectfirst.com'],
    ru: ['Конфиденциальность', 'В IF Games нет аккаунта, и приложение работает без интернета. Прогресс и настройки хранятся на вашем устройстве и в ваших собственных резервных копиях.', 'Мы не собираем данные, не показываем рекламу, не используем аналитику и не отслеживаем вас.', 'Чтобы удалить всё, откройте «Настройки» и выберите «Стереть мои данные на устройстве» или удалите приложение.', 'Вопросы о конфиденциальности: info@intellectfirst.com'] },
  help: { en: ['Help and contact', 'IF Academy (Intellect First), Al-Farabi 19, Kostanay, Kazakhstan', 'Email: info@intellectfirst.com', 'Progress is saved on this device. If a game stops, close the app, open it again and choose the same game.'],
    ru: ['Помощь и контакты', 'IF Academy (Intellect First), Казахстан, Костанай, проспект Аль-Фараби, 19', 'Почта: info@intellectfirst.com', 'Прогресс сохраняется на этом устройстве. Если игра остановилась, закройте приложение, откройте его снова и выберите ту же игру.'] }
};
