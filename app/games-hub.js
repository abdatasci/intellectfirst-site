/* IF Games: the student Games hub (#/games, #/games/<category>, #/games/all). ifx.js calls IFGames.view() and keeps every rule about
   accounts, class levels, the daily limit and opening a game; this file only arranges the cards.
   Kept on this device only, per account: the last games opened and the favourites (localStorage ifx.hub.v1:<account>). */
window.IFGames = (function () {
  'use strict';
  var M = window.IFG_MAP, C = null, F = { lv: '', who: '', age: '' }, COVER = '/a/_shared/ifg/covers/s/';
  var T = {
    find: ['Find a game', 'Найти игру', 'Ойын іздеу'], clear: ['Clear', 'Очистить', 'Тазалау'], all: ['All games', 'Все игры', 'Барлық ойындар'], back: ['Games', 'Игры', 'Ойындар'],
    cont: ['Continue', 'Продолжить', 'Жалғастыру'], last: ['Last played', 'Последняя игра', 'Соңғы ойын'], play: ['Play', 'Играть', 'Ойнау'], rec: ['Recommended for you', 'Рекомендуем вам', 'Сізге ұсынылады'],
    recd: ['Chosen for level', 'Подобрано для уровня', 'Мына деңгейге таңдалды:'], recn: ['A different choice every day', 'Каждый день новая подборка', 'Күн сайын жаңа таңдау'],
    quick: ['Quick play', 'Быстрая игра', 'Жылдам ойын'], quickd: ['One game, about two minutes', 'Одна игра, около двух минут', 'Бір ойын, шамамен екі минут'], fav: ['Favourites', 'Избранное', 'Таңдаулылар'], cats: ['Choose a category', 'Выберите категорию', 'Санатты таңдаңыз'],
    today: ['Today’s brain training', 'Тренировка на сегодня', 'Бүгінгі ой жаттығуы'], ready: ['short games for your level', 'короткие игры для вашего уровня', 'деңгейіңізге сай қысқа ойындар'], of: ['done', 'готово', 'дайын'], start: ['Start', 'Начать', 'Бастау'], resume: ['Resume', 'Продолжить', 'Жалғастыру'], doneAll: ['Done for today. Well played!', 'На сегодня всё. Отлично!', 'Бүгінге бітті. Жарайсыз!'], more: ['Play more', 'Играть ещё', 'Тағы ойнау'],
    pinT: ['Have a game PIN?', 'Есть PIN игры?', 'Ойынның PIN коды бар ма?'], pinL: ['6-digit game PIN', 'PIN из 6 цифр', '6 саннан тұратын PIN'], join: ['Join', 'Войти', 'Қосылу'], pinE: ['The PIN has 6 digits.', 'PIN состоит из 6 цифр.', 'PIN 6 саннан тұрады.'], scan: ['Scan QR', 'Сканировать QR', 'QR сканерлеу'],
    host: ['Host a class game', 'Провести игру для класса', 'Сыныпқа ойын өткізу'], hostd: ['Opens the host screen with the PIN and QR code', 'Откроется экран ведущего с PIN и QR-кодом', 'PIN және QR коды бар жүргізуші экраны ашылады'],
    phones: ['Everyone on their own phone', 'Каждый на своём телефоне', 'Әркім өз телефонында'], phonesd: ['One person hosts, the others join with a PIN', 'Один ведёт, остальные входят по PIN', 'Біреу жүргізеді, қалғандары PIN арқылы қосылады'], pass: ['One phone or one board', 'Один телефон или одна доска', 'Бір телефон немесе бір тақта'], passd: ['Sit together and take turns', 'Сядьте вместе и ходите по очереди', 'Бірге отырып, кезекпен ойнаңыз'], online: ['Find players online', 'Найти игроков онлайн', 'Онлайн ойыншылар табу'], onlined: ['Students who are online now', 'Ученики, которые сейчас онлайн', 'Қазір онлайн оқушылар'],
    lv: ['Level', 'Уровень', 'Деңгей'], who: ['Players', 'Игроки', 'Ойыншылар'], age: ['Age', 'Возраст', 'Жас'], any: ['Any', 'Любой', 'Кез келген'], solo: ['On my own', 'Один', 'Жалғыз'], tog: ['Together', 'Вместе', 'Бірге'], young: ['Young learners', 'Дети', 'Балалар'], teens: ['Teens', 'Подростки', 'Жасөспірімдер'], adults: ['Adults', 'Взрослые', 'Ересектер'],
    none: ['No game fits these filters.', 'Нет игр с такими фильтрами.', 'Бұл сүзгілерге сай ойын жоқ.'], noneq: ['No game found. Try another word, for example “memory” or “race”.', 'Ничего не найдено. Попробуйте другое слово, например “memory” или “race”.', 'Ештеңе табылмады. Басқа сөз жазып көріңіз, мысалы “memory” немесе “race”.'], reset: ['Show all', 'Показать все', 'Барлығын көрсету'],
    min: ['min', 'мин', 'мин'], rules: ['How to play', 'Как играть', 'Қалай ойнайды'], ways: ['Ways to play', 'Варианты игры', 'Ойын түрлері'], adv: ['New adventure', 'Новое приключение', 'Жаңа шытырман'], classic: ['Classic', 'Классика', 'Классика'], addf: ['Add to favourites', 'В избранное', 'Таңдаулыларға қосу'], remf: ['Remove from favourites', 'Убрать из избранного', 'Таңдаулылардан алу'], close: ['Close', 'Закрыть', 'Жабу'], locked: ['Free account needed', 'Нужен бесплатный аккаунт', 'Тегін аккаунт қажет'], games: ['games', 'игр', 'ойын'], one: ['game', 'игра', 'ойын'], about: ['About', 'Об игре:', 'Ойын туралы:']
  };
  var tx = function (a) { return a[C && C.lang === 'ru' ? 1 : C && C.lang === 'kk' ? 2 : 0]; }, t = function (k) { return tx(T[k]); };
  var ICON = { search: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>', heart: '<path d="M12 20S4 15 4 9a4 4 0 018-1.5A4 4 0 0120 9c0 6-8 11-8 11z"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', back: '<path d="M15 5l-7 7 7 7"/>', go: '<path d="M9 5l7 7-7 7"/>', play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    focus: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', speed: '<path d="M4 17a8 8 0 1116 0M12 17l4-6"/>', logic: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/><path d="M13 7.5h4.5V11M11 16.5H6.5V13"/>', vocab: '<path d="M5 18L10 6l5 12M7 14h6M17 9v9M15 12h4"/>', spell: '<path d="M4 20l4-1L19 8l-3-3L5 16z"/>', grammar: '<path d="M5 12l4 4L19 6"/>', listen: '<path d="M5 13a7 7 0 0114 0v5h-4v-5h4M5 13v5h4v-5H5"/>', speak: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>' };
  var ic = function (n) { return '<svg class="gh-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; };
  var today = function () { return new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); };   // the day in Kazakhstan, as in the rest of the app

  /* ---------- kept on this device ---------- */
  var key = function () { return 'ifx.hub.v1:' + (C.uid || 'guest'); };
  function load() { var s; try { s = JSON.parse(localStorage.getItem(key())); } catch (e) {} s = s && typeof s === 'object' ? s : {}; return { last: Array.isArray(s.last) ? s.last : [], fav: Array.isArray(s.fav) ? s.fav : [] }; }
  function keep(s) { try { localStorage.setItem(key(), JSON.stringify(s)); } catch (e) {} }

  /* ---------- the cards this person may see ---------- */
  var item = function (id) { return C.items.filter(function (x) { return x.id === id; })[0]; };
  function cards() {
    return M.games.map(function (g) {
      var id = g.mini && C.kids ? 'mind-lab-kids' : g.id, it = item(id); if (!it) return null;
      return Object.assign({}, g, { id: id, it: it, t: g.t || it.t, lv: g.mini && C.kids ? it.lv : g.lv || it.lv || [], lock: C.lock(it) });
    }).filter(Boolean);
  }
  var byKey = function (L, k) { return L.filter(function (g) { return g.k === k; })[0]; };
  function href(g, classic) { return '#/play/' + encodeURIComponent(g.id) + (classic ? '' : g.adv || g.go === 'adventure' ? '?mode=adventure' : g.go ? '?go=' + encodeURIComponent(g.go) : ''); }
  var ages = function (it) { var g = it.tags || [], y = it.tr === 'kids' || g.indexOf('kids') >= 0; return { young: y, teens: g.indexOf('teens') >= 0 || g.indexOf('pet') >= 0 || g.indexOf('ket') >= 0, adults: g.indexOf('adults') >= 0 || g.indexOf('general') >= 0 }; };
  var together = function (g) { return g.play.some(function (p) { return p !== 'solo'; }); };
  function passes(g) { return (!F.lv || g.lv.indexOf(F.lv) >= 0) && (!F.who || (F.who === 'solo' ? g.play.indexOf('solo') >= 0 : together(g))) && (!F.age || ages(g.it)[F.age]); }
  var plain = function (s) { return String(s || '').toLowerCase().replace(/[^a-zа-яёәғқңөұүһі0-9 ]/gi, ' '); };
  function found(L, q) {
    var ws = plain(q).split(/\s+/).filter(Boolean);
    return L.map(function (g) {
      var c = M.cats.filter(function (x) { return x.id === g.cat; })[0], s = (c.subs || []).filter(function (x) { return x[0] === g.sub; })[0], name = plain(g.t), text = name + ' ' + plain(g.it.t + ' ' + (g.it.adv && g.adv ? g.it.adv : '') + ' ' + g.d + ' ' + (g.aka || '') + ' ' + c.t.join(' ') + ' ' + (s ? s[1].join(' ') : '') + ' ' + g.lv.join(' ') + ' ' + (together(g) ? 'together multiplayer' : 'solo'));
      return { g: g, n: ws.every(function (w) { return text.indexOf(w) >= 0; }) ? (ws.every(function (w) { return name.indexOf(w) >= 0; }) ? 2 : 1) : 0 };
    }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; }).map(function (x) { return x.g; });
  }
  function recommended(L, not) {
    var last = load().last.slice(0, 4).map(function (x) { return x.k; }), seed = today(), lv = C.level, n = {};
    var jit = function (s) { var h = 7; s = seed + s; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 99991; return h / 99991; };
    return L.filter(function (g) { return !g.mini && g.k !== not && g.k !== 'mind-lab' && g.k !== 'mind-lab-kids'; }).map(function (g) { return { g: g, s: (lv && g.lv.indexOf(lv) >= 0 ? 2 : 0) + (last.indexOf(g.k) < 0 ? 1.5 : 0) + (g.play.indexOf('solo') >= 0 ? 1 : 0) + (C.kids && g.cat === 'kids' ? 2 : 0) + jit(g.k) }; })
      .sort(function (a, b) { return b.s - a.s; }).filter(function (x) { n[x.g.cat] = (n[x.g.cat] || 0) + 1; return n[x.g.cat] <= 2; }).slice(0, 6).map(function (x) { return x.g; });
  }

  /* ---------- pieces ---------- */
  var E = function (s) { return C.esc(s); };
  var pic = function (g, cls) { return g.mini && C.kids ? '<img class="gh-wp ' + (cls || '') + '" src="/a/_shared/ifg/words/' + M.words[g.k.slice(3)] + '.webp" alt="" width="160" height="160" loading="lazy" decoding="async">' : g.mini ? '<span class="gh-sym ' + (cls || '') + '" data-sub="' + g.sub + '">' + ic(g.sub) + '</span>' : '<img class="' + (cls || '') + '" src="' + COVER + g.art + '.webp" alt="" width="640" height="360" loading="lazy" decoding="async">'; };
  var range = function (lv) { return lv.length ? lv[0] + (lv.length > 1 ? '–' + lv[lv.length - 1] : '') : ''; };
  function meta(g) { return '<span class="gh-meta">' + [range(g.lv), '≈ ' + g.min + ' ' + t('min'), together(g) ? (g.ppl ? '👥 ' + g.ppl : t('tog')) : t('solo')].filter(Boolean).map(function (x) { return '<span>' + E(x) + '</span>'; }).join('') + '</span>'; }
  var lockB = function (g) { return g.lock ? '<span class="gh-lock">' + ic('lock') + t('locked') + '</span>' : ''; };
  function row(g) {
    return '<article class="gh-row' + (g.lock ? ' locked' : '') + '" data-k="' + E(g.k) + '"><a class="gh-main" href="' + href(g) + '">' + pic(g) + '<span class="gh-txt"><b>' + E(g.t) + '</b><span class="gh-d">' + E(g.d) + '</span>' + meta(g) + lockB(g) + '</span></a>' +
      '<button type="button" class="gh-b" data-info="' + E(g.k) + '" aria-label="' + t('rules') + ': ' + E(g.t) + '">' + ic('info') + '</button></article>';
  }
  function tile(g) {
    return '<a class="gh-tile' + (g.lock ? ' locked' : '') + '" data-k="' + E(g.k) + '" href="' + href(g) + '">' + pic(g) + '<b>' + E(g.t) + '</b>' + (g.mini ? '<small>' + E(g.d) + '</small>' : meta(g)) + lockB(g) + '</a>';
  }
  var head = function (title, sub, link) { return '<div class="gh-h"><div><h2>' + E(title) + '</h2>' + (sub ? '<p>' + E(sub) + '</p>' : '') + '</div>' + (link || '') + '</div>'; };
  var shelf = function (title, sub, L) { return L.length ? '<section class="gh-sec">' + head(title, sub) + '<div class="gh-shelf" tabindex="0" role="group" aria-label="' + E(title) + '">' + L.map(tile).join('') + '</div></section>' : ''; };
  var searchBox = function () { return '<div class="gh-search">' + ic('search') + '<input type="search" id="ghq" autocomplete="off" enterkeyhint="search" placeholder="' + t('find') + '" aria-label="' + t('find') + '"><button type="button" id="ghx" hidden aria-label="' + t('clear') + '">' + ic('x') + '</button></div>'; };
  function pinBox() {
    var tg = window.Telegram && Telegram.WebApp, scan = tg && tg.initData && tg.showScanQrPopup && tg.isVersionAtLeast && tg.isVersionAtLeast('6.4');
    return '<form class="gh-pin" id="ghpin" novalidate><label for="ghp">' + t('pinT') + '</label><div><input id="ghp" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000" aria-label="' + t('pinL') + '" aria-describedby="ghe"><button type="submit">' + t('join') + '</button>' + (scan ? '<button type="button" id="ghscan" class="alt">' + t('scan') + '</button>' : '') + '</div><p id="ghe" role="alert"></p></form>';
  }
  /* today's plan of IF Brain Training, read from its own save on this device (a/mind-lab/app.js writes it) */
  function plan() {
    var s; try { s = JSON.parse(localStorage.getItem(C.kids ? 'ifml.kids.v1' : 'ifml.v1')); } catch (e) {}
    var p = s && s.plan, d = today(); if (!p || p.d !== d || !Array.isArray(p.ids) || !p.ids.length) return { n: C.kids ? 3 : 4, done: 0 };
    var day = (s.days || {})[d] || {}; return { n: p.ids.length, done: p.ids.filter(function (x) { return day[x]; }).length };
  }
  function brain(L) {
    var g = byKey(L, C.kids ? 'mind-lab-kids' : 'mind-lab'); if (!g) return '';
    var p = plan(), all = p.done >= p.n;
    return '<a class="gh-today' + (g.lock ? ' locked' : '') + '" data-k="' + g.k + '" href="' + href(g) + '"><span class="gh-dots" aria-hidden="true">' + Array.from({ length: p.n }, function (_, i) { return '<i' + (i < p.done ? ' class="on"' : '') + '></i>'; }).join('') + '</span><span><b>' + t('today') + '</b><small>' + (all ? t('doneAll') : p.done ? p.done + ' / ' + p.n + ' ' + t('of') : p.n + ' ' + t('ready')) + '</small></span><em>' + (all ? t('more') : p.done ? t('resume') : t('start')) + '</em></a>';
  }
  function resumeCard(L) {
    var s = load(), g = null; s.last.some(function (x) { g = byKey(L, x.k); return !!g; }); if (!g || g.lock) return '';
    return '<a class="gh-cont" data-k="' + E(g.k) + '" href="' + href(g) + '">' + pic(g) + '<span><small>' + t('last') + '</small><b>' + E(g.t) + '</b></span><em>' + ic('play') + t('cont') + '</em></a>';
  }
  function filters() {
    var sel = function (k, label, opts) { return '<label class="gh-f' + (F[k] ? ' on' : '') + '"><span>' + label + '</span><select data-f="' + k + '"><option value="">' + t('any') + '</option>' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (F[k] === o[0] ? ' selected' : '') + '>' + E(o[1]) + '</option>'; }).join('') + '</select></label>'; };
    return '<div class="gh-fs">' + sel('lv', t('lv'), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(function (x) { return [x, x]; })) + sel('who', t('who'), [['solo', t('solo')], ['tog', t('tog')]]) + (C.kids ? '' : sel('age', t('age'), [['young', t('young')], ['teens', t('teens')], ['adults', t('adults')]])) + '</div>';
  }
  function lists(c, L) {   // the cards of one category, by its sub-groups; the large games first, then the short ones
    var big = function (X) { return X.length ? '<div class="gh-list">' + X.map(row).join('') + '</div>' : ''; }, out = '', X = L.filter(passes);
    if (!X.length) return '<div class="gh-none"><p>' + t('none') + '</p><button type="button" class="gh-btn" data-reset>' + t('reset') + '</button></div>';
    if (!c) return M.cats.map(function (k) { var Y = X.filter(function (g) { return g.cat === k.id; }); return Y.length ? '<section class="gh-sec">' + head(tx(k.t), Y.length + ' ' + (Y.length === 1 ? t('one') : t('games'))) + big(Y) + '</section>' : ''; }).join('');
    out += big(X.filter(function (g) { return !g.sub; }));
    (c.subs || []).forEach(function (s) { var Y = X.filter(function (g) { return g.sub === s[0]; }); if (Y.length) out += '<section class="gh-sec">' + head(tx(s[1]), '') + big(Y) + '</section>'; });
    return out;
  }

  /* ---------- pages ---------- */
  function home(L) {
    var s = load(), fav = s.fav.map(function (k) { return byKey(L, k); }).filter(Boolean), contK = (s.last.filter(function (x) { return byKey(L, x.k); })[0] || {}).k;
    var cats = M.cats.map(function (c) { var n = L.filter(function (g) { return c.id === 'multiplayer' ? together(g) : g.cat === c.id; }).length; return { c: c, n: n }; }).filter(function (x) { return x.n; });
    if (C.kids) cats.sort(function (a, b) { return (b.c.id === 'kids') - (a.c.id === 'kids'); });
    var rec = recommended(L, contK), quick = L.filter(function (g) { return g.mini && (!C.kids || ['memory', 'search', 'balloon', 'race', 'fishing', 'learn'].indexOf(g.k.slice(3)) >= 0) && g.k !== 'ml:voice'; }), d = today(), at = 0;
    for (var i = 0; i < d.length; i++) at = (at * 31 + d.charCodeAt(i)) % 997;
    quick = quick.length ? [0, 5, 10, 15, 20].map(function (o) { return quick[(at + o) % quick.length]; }).filter(function (g, i, A) { return A.indexOf(g) === i; }) : [];
    return resumeCard(L) + brain(L) +
      '<section class="gh-sec">' + head(t('cats'), '', '<a class="gh-link" href="#/games/all">' + t('all') + '</a>') + '<div class="gh-cats">' + cats.map(function (x) { return '<a class="gh-cat" style="--c:' + x.c.c + '" href="#/games/' + x.c.id + '"><img src="' + COVER + x.c.art + '.webp" alt="" width="640" height="360" decoding="async"><span><b>' + E(tx(x.c.t)) + '</b><small>' + x.n + ' ' + (x.n === 1 ? t('one') : t('games')) + '</small></span></a>'; }).join('') + '</div></section>' +
      pinBox() + shelf(t('fav'), '', fav) + shelf(t('rec'), C.level ? t('recd') + ' ' + C.level : t('recn'), rec) + shelf(t('quick'), t('quickd'), quick);
  }
  function multi(L) {
    var X = L.filter(together).filter(passes), used = {}, grp = function (p, h, d) { var Y = X.filter(function (g) { return !used[g.k] && g.play.indexOf(p) >= 0; }); Y.forEach(function (g) { used[g.k] = 1; }); return Y.length ? '<section class="gh-sec">' + head(h, d) + '<div class="gh-list">' + Y.map(row).join('') + '</div></section>' : ''; };
    return pinBox() + (C.staff ? '<a class="gh-host" href="/live/host/" target="_top"><span><b>' + t('host') + '</b><small>' + t('hostd') + '</small></span>' + ic('go') + '</a>' : '') + filters() + '<div id="ghl">' + grp('phones', t('phones'), t('phonesd')) + grp('online', t('online'), t('onlined')) + grp('pass', t('pass'), t('passd')) + (X.length ? '' : lists(null, [])) + '</div>';
  }
  function view(root, sub, ctx) {
    C = ctx; var L = cards(), c = M.cats.filter(function (x) { return x.id === sub; })[0], all = sub === 'all', at = '#/games' + (c || all ? '/' + sub : '');
    try { sessionStorage.setItem('ifx.hubat', at); } catch (e) {}
    if (view.at !== at) { F = { lv: '', who: '', age: '' }; view.at = at; }
    var title = c ? tx(c.t) : all ? t('all') : ctx.title;
    root.innerHTML = '<div class="gh game-grid' + (C.kids ? ' kids' : '') + '">' + (c || all ? '<a class="gh-back" href="#/games">' + ic('back') + t('back') + '</a>' : '') + '<h1>' + E(title) + '</h1>' + (c ? '<p class="gh-lead">' + E(tx(c.d)) + '</p>' : '') + searchBox() + (ctx.chip || '') +
      '<div id="ghr" aria-live="polite" hidden></div><div id="ghm">' + (c && c.id === 'multiplayer' ? multi(L) : c || all ? filters() + '<div id="ghl">' + lists(c, c ? L.filter(function (g) { return g.cat === c.id; }) : L) + '</div>' : home(L)) + '</div></div>';
    wire(root, sub, L);
  }
  function wire(root, sub, L) {
    var $ = function (s) { return root.querySelector(s); }, q = $('#ghq'), x = $('#ghx'), r = $('#ghr'), m = $('#ghm');
    var look = function () { var v = q.value.trim(); x.hidden = !v; r.hidden = !v; m.hidden = !!v; if (!v) { r.innerHTML = ''; return; } var X = found(L, v); r.innerHTML = X.length ? '<p class="gh-n">' + X.length + ' ' + (X.length === 1 ? t('one') : t('games')) + '</p><div class="gh-list">' + X.map(row).join('') + '</div>' : '<div class="gh-none"><p>' + t('noneq') + '</p></div>'; };
    q.oninput = look; q.onkeydown = function (e) { if (e.key === 'Escape' && q.value) { e.preventDefault(); q.value = ''; look(); } }; x.onclick = function () { q.value = ''; look(); q.focus(); };
    root.querySelectorAll('[data-f]').forEach(function (s) { s.onchange = function () { var k = s.dataset.f; F[k] = s.value; var c = C; view(root, sub, c); var n = root.querySelector('[data-f="' + k + '"]'); if (n) n.focus({ preventScroll: true }); }; });
    root.onclick = function (e) {
      var i = e.target.closest('[data-info]'); if (i) return sheet(byKey(L, i.dataset.info), i);
      if (e.target.closest('[data-reset]')) { F = { lv: '', who: '', age: '' }; return view(root, sub, C); }
      var a = e.target.closest('a[href*="#/play/"]'); if (a) from(a.getAttribute('href'));
    };
    var f = $('#ghpin'); if (f) {
      var p = $('#ghp'), er = $('#ghe'), join = function (pin) { var h = '#/play/live?go=pin' + pin; from(h); location.hash = h; };
      f.onsubmit = function (e) { e.preventDefault(); var v = p.value.replace(/\D/g, ''); if (v.length !== 6) { er.textContent = t('pinE'); p.setAttribute('aria-invalid', 'true'); p.focus(); return; } join(v); };
      p.oninput = function () { er.textContent = ''; p.removeAttribute('aria-invalid'); };
      var sc = $('#ghscan'); if (sc) sc.onclick = function () { Telegram.WebApp.showScanQrPopup({}, function (txt) { var n = /^https:\/\/[^/]+\/live\/?\?(?:.*&)?pin=(\d{6})\b/.exec(String(txt || '')); if (!n) return false; setTimeout(function () { join(n[1]); }, 0); return true; }); };
    }
  }

  /* ---------- "How to play": a sheet that closes with its button, Esc, a tap outside or the phone's Back ---------- */
  function sheet(g, opener) {
    if (!g) return; var d = document.createElement('dialog'), s = load(), fav = s.fav.indexOf(g.k) >= 0, fam = g.mini || g.go ? [] : Object.keys(M.edition).filter(function (k) { return M.edition[k] === g.k && k !== 'tower-kids' && C.edition(k); });
    d.className = 'gh-sheet'; d.setAttribute('aria-labelledby', 'ghst');
    var how = g.how || [g.d, 'The level moves with your answers.'];
    d.innerHTML = '<div class="gh-cov">' + pic(g) + '<button type="button" class="gh-x" data-x aria-label="' + t('close') + '">' + ic('x') + '</button></div><div class="gh-in"><h2 id="ghst" tabindex="-1">' + E(g.t) + '</h2>' + (g.adv && g.it.adv ? '<p class="gh-adv">' + t('adv') + ': ' + E(g.it.adv) + '</p>' : '') + meta(g) + '<h3>' + t('rules') + '</h3><ol>' + how.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ol>' +
      '<a class="gh-btn big" href="' + href(g) + '">' + ic(g.lock ? 'lock' : 'play') + (g.lock ? t('locked') : t('play')) + '</a>' +
      (g.adv || fam.length ? '<h3>' + t('ways') + '</h3><div class="gh-ways">' + (g.adv ? '<a href="' + href(g, true) + '">' + t('classic') + ' ' + E(g.it.t) + '</a>' : '') + fam.map(function (k) { return '<a href="#/play/' + k + '">' + E(C.edition(k).t) + '</a>'; }).join('') + '</div>' : '') +
      '<button type="button" class="gh-fav" aria-pressed="' + fav + '">' + ic('heart') + '<span>' + t(fav ? 'remf' : 'addf') + '</span></button></div>';
    document.body.appendChild(d); var gone = false, changed = false, pos = scrollY;
    var shut = function () { if (gone) return; gone = true; removeEventListener('popstate', pop); removeEventListener('hashchange', shut); if (d.open) d.close(); d.remove(); };
    var pop = function () { shut(); after(); }, close = function () { shut(); history.back(); after(); };
    var after = function () { if (changed && /^#\/games/.test(location.hash)) { var root = document.querySelector('#view'); view(root, view.at.split('/')[2], C); scrollTo(0, pos); } var b = document.querySelector('[data-info="' + g.k + '"]'); if (b) b.focus({ preventScroll: true }); else if (opener && opener.isConnected) opener.focus({ preventScroll: true }); };
    history.pushState({ gh: 1 }, ''); addEventListener('popstate', pop); addEventListener('hashchange', shut);
    d.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    d.addEventListener('click', function (e) {
      if (e.target === d || e.target.closest('[data-x]')) return close();
      var a = e.target.closest('a[href^="#/play/"]'); if (a) { e.preventDefault(); var h = a.getAttribute('href'); from(h); shut(); location.replace(h); return; }   // takes the sheet's own step in the history, so Back returns to the list
      var f = e.target.closest('.gh-fav'); if (f) { s = load(); fav = s.fav.indexOf(g.k) < 0; s.fav = fav ? [g.k].concat(s.fav).slice(0, 30) : s.fav.filter(function (k) { return k !== g.k; }); keep(s); changed = true; f.setAttribute('aria-pressed', fav); f.querySelector('span').textContent = t(fav ? 'remf' : 'addf'); }
    });
    d.showModal(); d.querySelector('h2').focus({ preventScroll: true });
  }

  /* ---------- opening and leaving a game ---------- */
  function from(h) { try { sessionStorage.setItem('ifx.hubgo', (h.match(/#\/play\/([^?]+)/) || [])[1] || ''); } catch (e) {} }
  /** Where "back" goes from a game: the hub page it was opened from ('' = not from the hub). */
  function back(id) { try { if (decodeURIComponent(sessionStorage.getItem('ifx.hubgo') || '') === id) return sessionStorage.getItem('ifx.hubat') || ''; } catch (e) {} return ''; }
  /** A game has opened: remember it for "Continue" (a class PIN is not remembered). */
  function opened(id, mode, go, uid) {
    var g = M.games.filter(function (x) { return x.id === id || (x.mini && id === 'mind-lab-kids'); }).filter(function (x) { return go ? x.go === go : mode === 'adventure' ? x.adv || x.go === 'adventure' : !x.go; })[0] || M.games.filter(function (x) { return x.k === (M.edition[id] || id); })[0];
    if (!g || /^pin/.test(go || '')) return; C = C || {}; C.uid = uid; var s = load(); s.last = [{ k: g.k, at: Date.now() }].concat(s.last.filter(function (x) { return x.k !== g.k; })).slice(0, 12); keep(s);
  }
  return { view: view, back: back, opened: opened, inside: M.inside, name: function (id, go) { var g = go && M.games.filter(function (x) { return x.go === go && (x.id === id || x.mini); })[0]; return g ? g.t : ''; } };
})();
