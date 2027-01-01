/* IF App — one app for courses, vocabulary, grammar, games, tests and IELTS.
   Progress is kept on the device and, when signed in, in the account (so it follows you to the phone app and the website). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  var COURSES = [], BY = {};
  /* Catalogue names are presentation metadata only. IDs, course level, units and progress keys remain unchanged. */
  function catalogueName(c) {
    var names = { A0: 'Beginner', A1: 'Elementary', A2: 'Pre-intermediate', B1: 'Intermediate', 'B1+': 'Intermediate Plus', B2: 'Upper-intermediate', C1: 'Advanced', C2: 'Proficiency' };
    var m = /^(ifge|ge)-(a0|a1|a2|b1|b1p|b2|c1|c1x|c2)$/.exec(c.id || '');
    if (!m) return c.title;
    var level = m[2] === 'b1p' ? 'B1+' : m[2] === 'c1x' ? 'C1' : m[2].toUpperCase();
    if (m[2] === 'c1x') return 'C1 Advanced · Extra practice';
    if (m[1] === 'ifge') return level + ' ' + names[level] + ' · Classroom practice';
    return 'IF General English · ' + level + ' ' + names[level];
  }
  /* One General English course per level (draft, 29 Dec 2026): the earlier video course of a level sits inside the card of the course
     as its Activity Lab, like the C1 extra practice before. Its address, lessons and progress stay as they were, and it never adds
     to the progress of the course. A level without a course of its own in this app (B1+) keeps the card.
     The switch is "on" in lessons/ge-one.json, the same one as for the library and the server; off = the old list. The page starts with the
     last answer it had and draws the course lists again only if the answer has changed. */
  var ONE_COURSE = false; try { ONE_COURSE = localStorage.getItem('ifx.one') !== '0'; } catch (e) {}
  function oneSwitch() {
    fetch('/lessons/ge-switch.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || typeof d.on !== 'boolean') return; try { localStorage.setItem('ifx.one', d.on ? '1' : '0'); } catch (e) {}
      if (d.on === ONE_COURSE) return; ONE_COURSE = d.on; if (/^#?\/?(courses|course\/[\w-]+)?$/.test(location.hash.split('?')[0])) route();
    }).catch(function () {});
  }
  function labParent(c) { var m = ONE_COURSE && /^ifge-(a1|a2|b1|b2|c1)$/.exec(c.id || ''); return m && BY['ge-' + m[1]] && !ownLocked(BY['ge-' + m[1]]) ? BY['ge-' + m[1]] : null; }
  function inLab(c, shown) { var p = labParent(c); return !!p && shown.indexOf(p) >= 0; }   // only when the course itself is on the page
  function catalogueCourses(list, shown) {
    shown = shown || list; list = list.filter(function (c) { return !inLab(c, shown); });
    if (ONE_COURSE && shown.indexOf(BY['ge-c1']) >= 0) list = list.filter(function (c) { return c.id !== 'ifge-c1x'; });
    // Keep optional practice attached to its classroom course; never remove a standalone available course.
    var parent = list.some(function (c) { return c.id === 'ifge-c1'; });
    return list.filter(function (c) { return !parent || c.id !== 'ifge-c1x'; });
  }
  function labHTML(c) {
    var m = /^ge-(a1|a2|b1|b2|c1)$/.exec(c.id || ''), lab = m && BY['ifge-' + m[1]];
    if (!lab || labParent(lab) !== c || ownLocked(lab)) return '';
    var s = courseStats(lab);
    return '<details class="focus-disclosure" data-lab="' + esc(lab.id) + '" style="margin:6px 0 12px"><summary>Activity Lab ' + esc(c.level) + ' · ' + s.d + ' / ' + s.n + ' done</summary><a class="focus-link" href="#/course/' + esc(lab.id) + '">Earlier video lessons: articles, podcasts and films →</a><p class="note">Optional. Your earlier progress is kept here and is counted separately from the course.</p></details>';
  }
  function catalogueExtra(c) {
    var extra = c.id === 'ifge-c1' || (ONE_COURSE && c.id === 'ge-c1') ? BY['ifge-c1x'] : null;
    if (!extra || ownLocked(extra)) return labHTML(c);
    var s = courseStats(extra);
    return labHTML(c) + '<details class="focus-disclosure" style="margin:6px 0 12px"><summary>Optional C1 practice · ' + s.d + ' / ' + s.n + ' lessons completed</summary><a class="focus-link" href="#/course/' + esc(extra.id) + '">C1 Advanced · Extra practice →</a><p class="note">Articles, podcasts and videos. Your earlier progress is preserved.</p></details>';
  }
  function catalogueCard(c, markup) {
    var extra = catalogueExtra(c);
    return extra ? '<div class="catalogue-course-group">' + markup + extra + '</div>' : markup;
  }
  /* ---------- content on demand ----------
     On the published site scripts/app-split.mjs replaces the course files of the app pages with one small outline (titles, units and
     lesson names) and puts the content of each course in /app/_v/<id>.<hash>.bin (and /app/content/<id>.txt). A course marked _lz has only its outline; need() gets
     the rest when a lesson, word set, search or article is opened. Without the outline (source pages) every course is complete from
     the start and nothing here runs. */
  var LZ = null, lzJobs = {}, lzTurn = 0;
  function lzFill(c, full) {   // keeps the same course, unit and lesson objects, so what is already on screen stays correct
    var old = {}; c.units.forEach(function (u) { old[u.id] = u; });
    Object.keys(full).forEach(function (k) { if (k !== 'units' && k !== 'title') c[k] = full[k]; });
    c.units = full.units.map(function (U) {
      var u = old[U.id], ls = {}; if (!u) return U;
      u.lessons.forEach(function (l) { ls[l.id] = l; });
      Object.keys(U).forEach(function (k) { if (k !== 'lessons') u[k] = U[k]; });
      u.lessons = U.lessons.map(function (l) { return ls[l.id] ? Object.assign(ls[l.id], l) : l; });
      delete u._wn; return u;
    });
    delete c._lz; delete c._vn; delete c._vs;
  }
  function lzOnce(key, job) { return lzJobs[key] || (lzJobs[key] = job().catch(function (e) { delete lzJobs[key]; throw e; })); }
  function lzChain(list) { return list.reduce(function (p, src) { return p.then(function () { return lzOnce('js:' + src, function () { return IFLoad.run(src); }); }); }, Promise.resolve()); }
  function lzCourse(c) {
    if (!c._lz) return Promise.resolve();
    if (c.daily) return lzChain(LZ.articles).then(function () { ART = window.IF_ARTICLES || null; });
    return lzOnce(c.id, function () {
      var code = LZ.scripts[c.id], get = function () { return IFLoad.text(LZ.files[c.id]).then(JSON.parse); };
      return Promise.all([get(), code && IFLoad.run(code)]).then(function (got) {
        if (!c._lz) return;
        lzFill(c, got[0]);
        if (code) LZ.code[c.id].units.forEach(function (U) { U.lessons.forEach(function (x) { if (x.gen) c.units.forEach(function (u) { if (u.id === U.id) u.lessons.forEach(function (l) { if (l.id === x.id) l.gen = x.gen; }); }); }); });   // exercises made fresh every time (Maths)
      });
    });
  }
  /** Are these courses complete, and the lesson tools loaded? If not: show the loading line, get them, then open the same page again. */
  function need(list, tools) {
    if (!LZ) return false;
    var miss = list.filter(function (c) { return c && c._lz; }), getTools = tools && LZ.tools.some(function (x) { return !LZ.got[x]; });
    if (!miss.length && !getTools) return false;
    var turn = ++lzTurn, here = location.hash;
    view().innerHTML = '<p class="if-wait" role="status" style="text-align:center;margin-top:40px">' + L10('Loading…') + '</p>';
    var jobs = miss.map(lzCourse); if (getTools) jobs.push(lzTools());
    Promise.all(jobs).then(function () { if (turn === lzTurn && location.hash === here) route(); }, function () {
      if (turn !== lzTurn || location.hash !== here) return;
      view().innerHTML = '<div class="if-wait" role="alert" style="text-align:center;margin-top:40px"><p>' + L10('This page could not be loaded. Check your connection and try again.') + '</p><button type="button" class="btn gold" id="lzagain" style="min-height:48px">' + L10('Try again') + '</button></div>';
      $('#lzagain').onclick = route;
    });
    return true;
  }
  function lzTools() { return Promise.all(LZ.tools.map(function (x) { return lzOnce('js:' + x, function () { return IFLoad.run(x); }).then(function () { LZ.got[x] = 1; }); })); }
  /* When the first page is ready and the phone is idle: the lesson tools and the learner's own next course, so opening it does not wait.
     Where the offline copy is on, the other courses are saved too, one at a time, so they still open without internet as before. */
  function lzAhead() {
    if (!LZ) return;
    setTimeout(function () {
      var first = []; try { first = mine().map(planOf).map(function (p) { return p.course; }).filter(function (c) { return c && c._lz; }).slice(0, 2); } catch (e) {}
      var p = lzTools().catch(function () {});
      first.forEach(function (c) { p = p.then(function () { return lzCourse(c); }).catch(function () {}); });
      var line = navigator.connection || {};
      if (!(navigator.serviceWorker && navigator.serviceWorker.controller) || line.saveData || /2g|3g/.test(line.effectiveType || '')) return;   // a weak connection is kept for what the learner opens
      Object.keys(LZ.files).map(function (id) { return LZ.files[id]; }).concat(LZ.articles, Object.keys(LZ.scripts).map(function (id) { return LZ.scripts[id]; })).forEach(function (f) {
        p = p.then(function () { return IFLoad.keep(f); }).catch(function () {});
      });
    }, 2500);
  }
  var IFX = window.IFX = { course: function (c) { if (BY[c.id] && BY[c.id]._lz) { if (LZ.scripts[c.id]) LZ.code[c.id] = c; else lzFill(BY[c.id], c); return; } c.title = catalogueName(c); COURSES.push(c); BY[c.id] = c; },
    /** The outline made by scripts/app-split.mjs. */
    outline: function (list, files) { LZ = files; LZ.got = {}; LZ.code = {}; list.forEach(function (c) { COURSES.push(c); BY[c.id] = c; }); }, get: function (id) { return BY[id]; }, all: function () { return COURSES; },
    /** Add more units to a course (full courses are written in parts). */
    ruNotes: function (cid, map) { var c = BY[cid]; if (c) c.units.forEach(function (u) { if (map[u.id]) u.lessons.forEach(function (l) { if (l.type === 'grammar') l.ru = map[u.id]; }); }); },
    /* The word bank: more words for a unit's Vocabulary set (not for its lesson). "word | part of speech | meaning | example | Russian" */
    moreWords: function (cid, map) { var c = BY[cid]; if (c) c.units.forEach(function (u) { if (map[u.id]) u.xw = (u.xw || []).concat(String(map[u.id]).trim().split('\n').map(function (l) { var p = l.split('|').map(function (x) { return x.trim(); }); var w = { w: p[0], p: p[1], d: p[2], e: p[3], ru: p[4] || '' }; if (p[5]) w.c = p[5]; if (p[6]) w.ce = p[6]; return w; }).filter(function (w) { return w.w && w.d; })); }); },   // 6th and 7th fields (IF Lingo): how to say it, the example in English
    /* Put a course's units in a set order (ids not listed stay at the end, in their old order). Progress is kept: it is stored by unit id. */
    order: function (cid, ids) { var c = BY[cid]; if (c) c.units.sort(function (a, b) { var i = ids.indexOf(a.id), j = ids.indexOf(b.id); return (i < 0 ? 999 : i) - (j < 0 ? 999 : j); }); },
    units: function (cid, list) { var c = BY[cid]; if (c) list.forEach(function (u) { if (!c.units.some(function (x) { return x.id === u.id; })) c.units.push(u); }); },
    /** Add a listening lesson to a unit (before the unit check). */
    listening: function (cid, uid, l) { var c = BY[cid], u = c && c.units.filter(function (x) { return x.id === uid; })[0]; if (!u) return; l.type = 'listen'; l.id = l.id || 'li'; var i = u.lessons.map(function (x) { return x.type; }).indexOf('check'); u.lessons.splice(i < 0 ? u.lessons.length : i, 0, l); } };

  /* ---------- words on screen (English, Russian, Kazakh) ---------- */
  var T = {
    en: { home: 'Home', courses: 'Courses', vocab: 'Vocabulary', grammar: 'Grammar', games: 'Games', tests: 'Tests', ielts: 'IELTS', more: 'More', search: 'Search lessons, words, games, tests…', start: 'Start', cont: 'Continue', next: 'Next', check: 'Check', skip: 'Skip', correct: 'Correct!', wrong: 'Not quite', answer: 'Correct answer', lesson: 'Lesson', unit: 'Unit', yourPlan: 'Your plan for today', dailyGoal: 'Daily goal', streak: 'day streak', allLevels: 'All levels', forYou: 'For you', all: 'All', locked: 'Full access', signin: 'Sign in', level: 'Level', teach: 'Teach mode', reveal: 'Show answer' },
    ru: { home: 'Главная', courses: 'Курсы', vocab: 'Лексика', grammar: 'Грамматика', games: 'Игры', tests: 'Тесты', ielts: 'IELTS', more: 'Ещё', search: 'Поиск уроков, слов, игр, тестов…', start: 'Начать', cont: 'Продолжить', next: 'Далее', check: 'Проверить', skip: 'Пропустить', correct: 'Верно!', wrong: 'Не совсем', answer: 'Правильный ответ', lesson: 'Урок', unit: 'Раздел', yourPlan: 'Ваш план на сегодня', dailyGoal: 'Цель дня', streak: 'дней подряд', allLevels: 'Все уровни', forYou: 'Для вас', all: 'Все', locked: 'Полный доступ', signin: 'Войти', level: 'Уровень', teach: 'Режим учителя', reveal: 'Показать ответ' },
    kk: { home: 'Басты', courses: 'Курстар', vocab: 'Сөздік', grammar: 'Грамматика', games: 'Ойындар', tests: 'Тесттер', ielts: 'IELTS', more: 'Тағы', search: 'Сабақ, сөз, ойын, тест іздеу…', start: 'Бастау', cont: 'Жалғастыру', next: 'Келесі', check: 'Тексеру', skip: 'Өткізу', correct: 'Дұрыс!', wrong: 'Дұрыс емес', answer: 'Дұрыс жауап', lesson: 'Сабақ', unit: 'Бөлім', yourPlan: 'Бүгінгі жоспарыңыз', dailyGoal: 'Күндік мақсат', streak: 'күн қатарынан', allLevels: 'Барлық деңгей', forYou: 'Сізге', all: 'Барлығы', locked: 'Толық қолжетімділік', signin: 'Кіру', level: 'Деңгей', teach: 'Мұғалім режимі', reveal: 'Жауапты көрсету' }
  };
  var lang = (function () { try { return localStorage.getItem('if.lang') || 'en'; } catch (e) { return 'en'; } })();
  if (!T[lang]) lang = 'en';
  var t = function (k) { return (T[lang] && T[lang][k]) || T.en[k] || k; };
  /* Lines about the connection: the English text is the key. */
  var NET_TEXT = {
    'Loading…': ['Загрузка…', 'Жүктелуде…'],
    'This page could not be loaded. Check your connection and try again.': ['Не удалось загрузить страницу. Проверьте соединение и попробуйте ещё раз.', 'Бет жүктелмеді. Байланысты тексеріп, қайталап көріңіз.'],
    'Your account has not loaded: the connection is poor. Your progress is safe.': ['Аккаунт не загрузился: плохое соединение. Ваш прогресс сохранён.', 'Аккаунт жүктелмеді: байланыс нашар. Прогресіңіз сақталған.'],
    'Try again': ['Попробовать ещё раз', 'Қайталап көру']
  };
  var L10 = function (en) { var a = lang === 'en' ? null : NET_TEXT[en]; return (a && a[lang === 'ru' ? 0 : 1]) || en; };

  /* ---------- progress ---------- */
  var KEY = 'ifx.v1', S;
  function blank() { return { goal: '', level: '', xp: 0, streak: 0, last: '', today: { d: '', xp: 0 }, done: {}, words: {}, v: 1 }; }
  try { S = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch (e) { S = blank(); }
  var day = function (d) { d = d || new Date(); return new Date(d.getTime() + 5 * 3600e3).toISOString().slice(0, 10); };   // Kostanay time
  function save() { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} pushSoon(); }
  function addXP(n) {
    var d = day(); if (S.today.d !== d) S.today = { d: d, xp: 0 };
    if (S.last !== d) { var y = day(new Date(Date.now() - 864e5)); S.streak = S.last === y ? S.streak + 1 : 1; S.last = d; }
    S.xp += n; S.today.xp += n; save();
  }
  var GOAL_XP = 30;
  // A displayed activity streak expires after a missed Kostanay day. This is
  // informational only.
  function visibleStreak() {
    var yesterday = day(new Date(Date.now()-864e5));
    return S.last === day() || S.last === yesterday ? Math.max(0, +S.streak || 0) : 0;
  }
  var key3 = function (c, u, l) { return c + '/' + u + '/' + l; };
  var isDone = function (c, u, l) { return !!S.done[key3(c, u, l)]; };
  function courseStats(c) { var n = 0, d = 0; c.units.forEach(function (u) { u.lessons.forEach(function (l) { n++; if (isDone(c.id, u.id, l.id)) d++; }); }); return { n: n, d: d, p: n ? Math.round(d / n * 100) : 0 }; }
  function nextLesson(c) { for (var i = 0; i < c.units.length; i++) for (var j = 0; j < c.units[i].lessons.length; j++) { var u = c.units[i], l = u.lessons[j]; if (!isDone(c.id, u.id, l.id)) return { u: u, l: l, ui: i, li: j }; } return null; }

  /* ---------- account (optional) ---------- */
  var ME = null, meLoaded = false;
  /* Inside the Telegram bot: Telegram signs the launch data, and the server uses the chat's bot connection to sign the
     student in (no password), so their access and progress are the same as on the website. */
  var TGW = window.Telegram && window.Telegram.WebApp, TGI = '';
  try { TGI = (TGW && TGW.initData) || sessionStorage.getItem('if.tginit') || ''; if (TGI) sessionStorage.setItem('if.tginit', TGI); } catch (e) { TGI = (TGW && TGW.initData) || ''; }
  if (TGW && TGW.initData) { try { TGW.ready(); TGW.expand(); } catch (e) {} if (/tgWebApp/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#/'); document.documentElement.classList.add('in-tg'); }
  var hdrs = function (h) { h = h || {}; if (TGI) h['X-TG-Init'] = TGI; return h; };
  function access() {   // what this person may open
    var p = ME && ME.profile, tier = ME && ME.access;
    var staff = tier === 'staff', member = staff || tier === 'member';
    return { signed: !!p, member: member, staff: staff, teacher: staff || (p && p.track === 'tutor' && member), tutor: p && p.track === 'tutor', name: (p && p.name) || '' };
  }
  var FREE_UNITS = 1;   // the first unit of every course is free without an account (2 with a free account)
  // without an account: unit 1 of every course; with a free account: units 1 and 2; members: everything
  var unlocked = function (ui, cid) { return (ui < (access().signed ? 2 : FREE_UNITS) || access().member) && classOpen(ui, cid); };
  var _unlocked = unlocked; unlocked = function (ui, cid) { var c = BY[cid]; if (c && c.ef) { var u = c.units[ui]; if (!u) return false; if (EF[cid] && EF[cid].at) return !!EF[cid].open[u.id]; return ui < (access().signed ? 2 : FREE_UNITS) || !!access().member; } return _unlocked(ui, cid); };   // before the server's list has loaded (Grammar, Vocabulary and search pages): the same rule the server applies
  /* Free taster without an account: the first unit of every course (above), the placement test and these.
     Everything else asks visitors to create a free account (which also starts the full-access trial). */
  /* Director's rule, 21 Nov 2026: outsiders need a guest pass (QR or code, 3 days) or an account for every game.
     Only joining a class game with a PIN (IF Live) stays open, because students join it in class. */
  var FREE_IDS = { 'voc-a1': 1, 'voc-b1': 1, 'voc-ket': 1, 'live': 1, 'placement': 1, 'ielts-centre': 1, 'timetable': 1 };
  /* Guest pass (pass/pass.js saves it on this device): opens every game, with no daily limit, until it ends. */
  function passInfo() { try { var p = JSON.parse(localStorage.getItem('if.pass')); return p && p.until && Date.parse(p.until) > Date.now() ? p : null; } catch (e) { return null; } }
  var isGame = function (it) { return !!it && (it.s === 'games' || it.s === 'archive' || it.s === 'grammar' && !!it.href); };
  (function () { var p = passInfo(); if (!p || !p.code) return; fetch('/api/pass/' + encodeURIComponent(p.code)).then(function (r) { if (r.status === 404) return { left: 0 }; return r.ok ? r.json() : null; }).then(function (d) { if (!d) return; try { if (!d.left) localStorage.removeItem('if.pass'); else localStorage.setItem('if.pass', JSON.stringify({ code: p.code, until: d.until, level: d.level })); } catch (e) {} }).catch(function () {}); })();
  var isFree = function (it) { return !!(it && FREE_IDS[it.id]); };
  var LEVEL_WALL = false;
  var canOpen = function (it) { if (LEVEL_WALL && S.cls && !fullView() && !fits(it) && it.s !== 'more') return false; return isFree(it) || access().signed || (isGame(it) && !!passInfo()); };
  /* Where a locked unit sends you. Someone who is not signed in is told to sign in (an IF Academy student on a new device
     saw "Full access" and the price page, though signing in opens everything for them); a signed-in free account sees the plans. */
  function lockTo() {
    var top = (function () { try { return window.top !== window.self; } catch (e) { return true; } })();
    return access().signed ? { href: '/me/#/upgrade', label: '🔒 ' + t('locked'), attr: top ? ' target="_top"' : '' }
      : { href: '/me/#/login?next=' + encodeURIComponent(location.pathname + location.hash), label: '🔑 Sign in to open', attr: top ? ' target="_top"' : '' };
  }
  var JOIN = '/me/#/register?next=' + encodeURIComponent('/app/');
  function tasterHTML() { return meLoaded && !access().signed ? '<div class="taster"><div><b>You are trying IF App free — no account needed.</b><span>Open the first unit of every course, the placement test and a selection of games. Create a free account for the first two units of every course, a 7-day trial of everything, and your progress on every device.</span></div><a class="btn gold" href="' + JOIN + '">Create a free account</a></div>' : ''; }
  /* Full-access trial countdown (guests in their 7-day trial, not paid). */
  function trialHTML() {
    var p = ME && ME.profile;
    // Free access earned by activity (director, 3 Dec 2026): free for students until the end of December 2026; from January 2027
    // a month of free access needs 90% activity (lessons + homework + app use) the month before. Below that: the student plan.
    if (p && !p.forever && p.role === 'student') {
      var A = ME.activity, need = A ? A.need : 90, now = A && A.month || '';
      var sofar = A && A.score != null ? 'This month so far: <b>' + A.score + '% active</b>' + (A.att.of ? ' · lessons ' + A.att.done + '/' + A.att.of : '') + (A.hw.of ? ' · homework ' + A.hw.pct + '%' : '') + (A.app && A.app.days != null ? ' · app ' + A.app.days + '/' + A.app.of + ' days' : '') + '.' : '';
      if (ME.access === 'free') return '<div class="taster trial"><div><b>⏸ Free access is paused this month</b><span>Last month you were ' + (p.act && p.act.score != null ? p.act.score + '%' : 'under ' + need + '%') + ' active. Be ' + need + '% active this month to get it back next month, or take the student plan (4 990 ₸ a month). ' + sofar + '</span></div><a class="btn gold" href="/me/#/upgrade" target="_top">Student plan</a></div>';
      if (A && now < A.from) return '<div class="taster trial"><div><b>🎓 Everything is free for you until 31 December</b><span>From January, free access depends on your activity: be at least ' + need + '% active (lessons in class or online, homework, and the app at least 3 days a week) each month to keep it free the next month. ' + sofar + '</span></div></div>';
      if (A) return '<div class="taster trial"><div><b>🎓 Free access: be ' + need + '% active to keep it next month</b><span>' + (sofar || 'Attend your lessons (in class or online), do your homework and use the app at least 3 days a week to keep everything free.') + '</span></div></div>';
      return '';
    }
    if (!p || p.role !== 'guest' || !p.trialUntil) return '';
    if (p.paidUntil && Date.parse(p.paidUntil) > Date.now()) return '';
    var left = Math.ceil((Date.parse(p.trialUntil) - Date.now()) / 864e5);
    if (left <= 0 && (access().member || Date.parse(p.trialUntil) < 1e12)) return '';   // a student, or a phone that already had a trial
    if (left <= 0) return '<div class="taster trial"><div><b>Your free trial has ended</b><span>You still have the free account: the first two units of every course and ' + GAME_LIMIT + ' games a day. Get full access for everything again.</span></div><a class="btn gold" href="/me/#/upgrade">See plans</a></div>';
    return '<div class="taster trial"><div><b>⭐ Full access: ' + left + ' day' + (left > 1 ? 's' : '') + ' left</b><span>Every course, game and test is open during your trial. After it, the free account keeps the first two units of every course and ' + GAME_LIMIT + ' games a day.</span></div><a class="btn ghost" href="/me/#/upgrade">See plans</a></div>';
  }
  /* Free game allowance: without full access, 3 different games a day (any level); reopening one of today's is free.
     IF Live (joining a class game with a PIN) never counts. Members, students and staff: unlimited. */
  var GAME_LIMIT = 3, GKEY = 'ifx.games';
  var counted = function (it) { return it && (it.s === 'games' || it.s === 'grammar' || it.s === 'archive') && it.id !== 'live'; };
  function gamesToday() { var g; try { g = JSON.parse(localStorage.getItem(GKEY)); } catch (e) {} return g && g.d === day() ? g : { d: day(), ids: [] }; }
  function gameLeft() { return Math.max(0, GAME_LIMIT - gamesToday().ids.length); }
  function useGame(it) {   // true if this game may open now
    if (!counted(it) || access().member || passInfo()) return true;
    var g = gamesToday(); if (g.ids.indexOf(it.id) >= 0) return true;
    if (g.ids.length >= GAME_LIMIT) return false;
    g.ids.push(it.id); try { localStorage.setItem(GKEY, JSON.stringify(g)); } catch (e) {}
    return true;
  }
  function gamesChip(sec) {
    if (passInfo() && !access().member && sec === 'games') { var pd = Math.ceil((Date.parse(passInfo().until) - Date.now()) / 3600e3); return '<div class="gleft">🎟 Guest pass: every game is open · ' + (pd > 48 ? Math.ceil(pd / 24) + ' days' : pd + ' hours') + ' left</div>'; }
    if (!meLoaded || access().member || (sec !== 'games' && sec !== 'grammar')) return '';
    var n = gameLeft();
    return '<div class="gleft' + (n ? '' : ' none') + '">🎮 ' + (n ? n + ' of ' + GAME_LIMIT + ' free games left today' : 'No free games left today — come back tomorrow') + ' · <a href="/me/#/upgrade">Unlimited with full access</a></div>';
  }
  /* The app is on screen before the account arrives, so a slow answer must never hold it: each question has a time limit and is asked
     twice. ME stays null if there is no answer; meAgain() keeps asking quietly. */
  function ask(path, ms) {
    var ac = window.AbortController ? new AbortController() : null, timer, late = new Promise(function (ok, no) { timer = setTimeout(function () { no(new Error('slow')); if (ac) ac.abort(); }, ms); });
    var go = fetch(path, { credentials: 'same-origin', headers: hdrs(), signal: ac ? ac.signal : undefined }).then(function (r) { if (r.status >= 500) throw new Error('server'); return r.ok ? r.json() : null; });
    go.catch(function () {});
    return Promise.race([go, late]).then(function (d) { clearTimeout(timer); return d; }, function (e) { clearTimeout(timer); throw e; });
  }
  var synced = false;   // the account's progress has been read and merged; until then nothing is written over it
  async function loadMe() {
    var me = null;
    try { me = await ask('/api/school/me', 12000).catch(function () { return ask('/api/school/me', 20000); }); } catch (e) { return false; }
    ME = me;
    var pf = ME && ME.profile;
    if (pf) {   // the account decides: courses chosen at registration or in My account
      if (pf.study && pf.study.length) S.study = pf.study.slice();
      S.hide = Array.isArray(pf.hide) ? pf.hide.slice() : [];
      var ck = window.IFClass && IFClass.keys(ME);
      S.own = (window.IFClass && IFClass.own && IFClass.own(ME)) || '';
      if (ck) { S.cls = ck; S.study = ck.concat((pf.study || []).filter(function (k) { return (k === 'ielts' || /^be:/.test(k)) && ck.indexOf(k) < 0; })); } else delete S.cls;
      if (pf.track === 'parent') S.who = 'child'; if (pf.track === 'tutor' || ME.access === 'staff') { S.teacher = true; S.who = S.who || 'teach'; }
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    }
    if (ME && ME.profile) {
      await syncProgress();
      ownKeys();
      try { pushSoon(); loadGate(); } catch (e) {}   // tell the class this student's Unit 1 status, and fetch the class's
    }
    return true;
  }
  function syncProgress() {   // merge progress from the account
    return ask('/api/school/app/progress', 12000).catch(function () { return ask('/api/school/app/progress', 20000); }).then(function (d) {
      if (!d) return; if (d.progress && d.progress.done) mergeProgress(d.progress); synced = true;
    }).catch(function () {});
  }
  /** Draws the page again for the account. A lesson the learner has already started stays as it is; the next page is drawn new. */
  var tapAt = 0; ['pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { tapAt = Date.now(); }, { passive: true, capture: true }); });
  function showMe(since) {
    var draw = function () { frame(); route(); meNote(); document.documentElement.dataset.ready = 1; };
    if (document.body.classList.contains('in-lesson') && tapAt > since) window.addEventListener('hashchange', function f() { window.removeEventListener('hashchange', f); draw(); });
    else draw();
  }
  var meWait = 0, meTimer;
  function wasSigned() { try { return !!localStorage.getItem('gotrue.user') || !!window.IF_TG; } catch (e) { return false; } }
  function meNote() {   // only for somebody who is signed in on this device
    var n = $('#menote'); if (n) n.remove(); if (!meWait || !wasSigned() || !$('#view')) return;
    n = document.createElement('div'); n.id = 'menote'; n.setAttribute('role', 'status'); n.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:0 0 14px;padding:12px 14px;border-radius:14px;background:#fff4d6;color:#4a3200;font-weight:600';
    n.innerHTML = '<span>' + L10('Your account has not loaded: the connection is poor. Your progress is safe.') + '</span><button type="button" class="btn sm" style="min-height:48px">' + L10('Try again') + '</button>';
    n.querySelector('button').onclick = function () { this.disabled = true; meAgain(0); }; $('#view').before(n);
  }
  function meAgain(ms) {
    meWait = ms || 15000; clearTimeout(meTimer); meNote();
    meTimer = setTimeout(async function () { var since = Date.now(), ok = await loadMe(); if (!ok) return meAgain(Math.min(meWait * 2, 240000)); meWait = 0; showMe(since); }, ms);
  }
  window.addEventListener('online', function () { if (meWait) meAgain(0); });
  function mergeProgress(srv) {
    Object.keys(srv.done || {}).forEach(function (k) { if (!S.done[k] || (srv.done[k].at || 0) > (S.done[k].at || 0)) S.done[k] = srv.done[k]; });
    if ((srv.xp || 0) > S.xp) { S.xp = srv.xp; }
    if ((srv.streak || 0) > S.streak && srv.last >= S.last) { S.streak = srv.streak; S.last = srv.last; }
    if ((!S.study || !S.study.length) && srv.study && srv.study.length) S.study = srv.study;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  var pushT;
  /* ---------- study activity: time in the app and what was finished, saved to the account so the school, the
     student's own teachers and the parents can see it (signed-in accounts only; nothing is sent for visitors) ---------- */
  var ACT = { secs: 0, ev: [], touch: Date.now(), play: null, busy: false };
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, function () { ACT.touch = Date.now(); }, { passive: true, capture: true }); });
  setInterval(function () {   // count 15 seconds when the page is on screen and in use (a game runs in its own frame, so an open game counts while it is on screen)
    if (document.visibilityState !== 'visible' || !ME || !ME.profile) return;
    if (ACT.play ? Date.now() - ACT.play.t0 < 3 * 3600e3 : Date.now() - ACT.touch < 90000) ACT.secs += 15;
  }, 15000);
  function actEvent(k, id, title, score, secs) { if (!ME || !ME.profile) return; ACT.ev.push({ k: k, id: id, t: title, s: score, d: secs }); if (ACT.ev.length > 40) ACT.ev.shift(); actSend(); }
  function actSend() {   // each report has its own id; without an answer the same report is sent again, and the server counts it once
    if (!ME || !ME.profile || ACT.busy || (!ACT.wait && !ACT.secs && !ACT.ev.length)) return;
    var body = ACT.wait, again = !!body;
    if (!body) { body = { id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12), secs: ACT.secs, ev: ACT.ev.splice(0, 20) }; ACT.secs = 0; } ACT.wait = body; ACT.busy = true;
    fetch('/api/school/app/activity', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: hdrs({ 'Content-Type': 'application/json' }), body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok && r.status >= 500) throw 0; ACT.wait = null; }).catch(function () {}).then(function () { ACT.busy = false; if (again && !ACT.wait) actSend(); });
  }
  function actPlayEnd() { var g = ACT.play; if (!g) return; ACT.play = null; var d = Math.round((Date.now() - g.t0) / 1000); if (d >= 20) actEvent('game', g.id, g.t, null, Math.min(d, 3 * 3600)); }
  setInterval(actSend, 120000);
  window.addEventListener('pagehide', function () { actPlayEnd(); actSend(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') actSend(); });

  var pushN = 0;   // tries without an answer
  /** Sends this device's progress to the account. The server adds it to what is there, so sending the same again changes nothing.
      When the server is busy or the connection is gone, it is sent again after 5, 10, 20 … seconds (at most 5 minutes apart). */
  function pushSoon(ms) {
    if (!ME || !ME.profile) return; clearTimeout(pushT);
    pushT = setTimeout(async function () {
      if (!synced) { var since = Date.now(); await syncProgress(); if (!synced) return pushAgain(); if (/^#?\/?$/.test(location.hash)) showMe(since); }
      fetch('/api/school/app/progress', { method: 'PUT', credentials: 'same-origin', headers: hdrs({ 'Content-Type': 'application/json' }), body: JSON.stringify(Object.assign({}, S, { u1: unit1Done(), vp: undefined, vself: undefined })) })
        .then(function (r) { if (r.status >= 500 || r.status === 429) throw 0; pushN = 0; loadGate(); }).catch(pushAgain);
    }, ms > 0 ? ms : 1500);
  }
  function pushAgain() { if (pushN >= 8) return; pushN++; pushSoon(Math.min(300000, 2500 * Math.pow(2, pushN)) + Math.random() * 1000); }
  window.addEventListener('online', function () { if (pushN) { pushN = 0; pushSoon(); } });
  /** Courses whose Unit 1 (every lesson) this student has finished. */
  function unit1Done() { var o = {}; COURSES.forEach(function (c) { var u = c.units && c.units[0]; if (u && u.lessons.length && u.lessons.every(function (l) { return isDone(c.id, u.id, l.id); })) o[c.id] = 1; }); return o; }
  /** Class gate: Unit 2 opens only when the whole class has finished Unit 1 (teachers and students without a class are not held back). */
  var GATE = null, gateAt = 0;
  function loadGate() { if (!ME || !ME.profile || access().staff || S.teacher) { GATE = null; return Promise.resolve(); } gateAt = Date.now(); return fetch('/api/school/app/gate', { credentials: 'same-origin', headers: hdrs() }).then(function (r) { return r.ok ? r.json() : null; }).then(function (g) { var was = JSON.stringify(GATE); GATE = g && g.class ? g : null; if (CLASS_GATE && JSON.stringify(GATE) !== was && /^#\/(course|lesson)/.test(location.hash)) route(); }).catch(function () {}); }
  /* Director's rule from 20 Nov 2026: IF Academy students open every unit of their level. The older class rule
     (Unit 2 waits until every classmate has finished Unit 1) is switched off here; set CLASS_GATE to true to bring it back. */
  var CLASS_GATE = false;
  function classOpen(ui, cid) { return !CLASS_GATE || ui !== 1 || !GATE || S.own || (GATE.done[cid] || 0) >= GATE.total; }
  /* A student with a personal level (set by staff) sees that level only. When 80% of the level's AI course or of its
     coursebook is done, the next level opens as well. Returns the level that has just opened, or ''. */
  var OWN_PASS = 80;
  function ownKeys() {
    if (!S.own || !window.IFClass || !IFClass.forLevel) return '';
    var lv = S.own, keys = [], top = lv;
    for (var guard = 0; lv && guard < 8; guard++) {
      top = lv; IFClass.forLevel(lv).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
      var ids = ['ge-' + (lv === 'A0' ? 'a1' : lv.toLowerCase())].concat(IFClass.forLevel(lv).filter(function (k) { return /^book:/.test(k); }).map(function (k) { return k.slice(5); }));
      var passed = ids.some(function (id) { var c = BY[id]; return c && courseStats(c).n && courseStats(c).p >= OWN_PASS; });
      if (!passed) break; lv = IFClass.nextLevel(lv);
    }
    var was = S.ownTop || S.own, opened = top !== was && ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(top) > ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(was) ? top : '';
    S.ownTop = top; S.cls = keys; S.study = keys.slice();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    return opened;
  }

  /* ---------- small helpers ---------- */
  function toast(m) { var el = $('#toast'); el.textContent = m; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('on'); }, 2600); }
  /** Play a listening script: each line in the speaker's voice (woman / man), one after another. */
  function playScript(lines, onLine, onDone) {
    try { speechSynthesis.cancel(); } catch (e) {}
    if (lines.length > 1 && window.IFVoice && IFVoice.cast && !lines.some(function (x) { return x.v; })) IFVoice.cast(lines);   // multi-cast: each speaker their own voice
    lines.forEach(function (x, i) {
      try {
        var u = new SpeechSynthesisUtterance(x.t); u.lang = langOf(x.t); u.rate = .95; u.ifVoice = x.v || (x.g === 'm' ? 'male' : 'female'); if (x.a) u.ifAccent = x.a;
        u.onstart = function () { onLine && onLine(x); };
        if (i === lines.length - 1) u.onend = function () { onLine && onLine(null); onDone && onDone(); };
        speechSynthesis.speak(u);
      } catch (e) {}
    });
  }
  /* IF Lingo: the voice follows the language of the text. Chinese characters and Arabic script are read in the open course's
     variety (zh-CN / zh-TW, ar-SA / ar-EG); Cyrillic in the course language, or Kazakh when it has Kazakh-only letters; Latin
     text in a Spanish course is Spanish unless it reads as English (meanings, instructions). Everything else: en-GB. */
  function courseLang() { var m = /^#\/(?:lesson|course|words|set)\/([^/]+)/.exec(location.hash), c = m && BY[m[1]]; return (c && c.lang) || ''; }
  var EN_WORDS = /\b(the|is|are|you|what|this|that|my|your|it|of|to|do|does|have|has|with|and|she|they|we|was|where|how|please|thank|hello|who|which|I'm|it's)\b/i;
  function langOf(text) {
    text = text || ''; var cl = courseLang();
    if (/[\u3400-\u9FFF]/.test(text)) return /^zh/.test(cl) ? cl : 'zh-CN';
    if (/[\u0600-\u06FF]/.test(text)) return /^ar/.test(cl) ? cl : 'ar-SA';
    if (/[\u0400-\u04FF]/.test(text)) {
      if (/[әғқңөұүһіӘҒҚҢӨҰҮҺІ]/.test(text)) return 'kk-KZ';
      return /^(ru|kk)/.test(cl) ? cl : 'ru-RU';
    }
    if (/^es/.test(cl) && /[a-záéíóúñü]/i.test(text) && (/[áéíóúñü¿¡]/i.test(text) || !EN_WORDS.test(text))) return cl;
    return 'en-GB';
  }
  function say(text) { try { var u = new SpeechSynthesisUtterance(text), lg = langOf(text); u.lang = lg; u.rate = lg === 'en-GB' ? .92 : .85; var v = speechSynthesis.getVoices().filter(function (x) { return lg === 'en-GB' ? /^en-(GB|US)/.test(x.lang) : x.lang.replace('_', '-').toLowerCase().indexOf(lg.slice(0, 2)) === 0; }), ex = v.filter(function (x) { return x.lang.replace('_', '-').toLowerCase() === lg.toLowerCase(); }); if (ex.length) v = ex; if (v.length) u.voice = v.find(function (x) { return /Google|Natural|Daniel|Samantha/.test(x.name); }) || v[0]; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
  var AC; function beep(ok) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination); var n = AC.currentTime; if (ok) { o.frequency.setValueAtTime(660, n); o.frequency.setValueAtTime(880, n + .09); } else { o.type = 'square'; o.frequency.setValueAtTime(220, n); o.frequency.setValueAtTime(180, n + .1); } g.gain.setValueAtTime(.08, n); g.gain.exponentialRampToValueAtTime(.001, n + .28); o.start(n); o.stop(n + .3); } catch (e) {} }
  function photo(id, alt) {
    if (!id) return '';
    var local = id.charAt(0) === '/', src = local ? id : 'https://unsplash.com/photos/' + id + '/download?w=1200';
    return '<figure><img src="' + esc(src) + '" alt="' + esc(alt || '') + '" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()">' + (local ? '' : '<figcaption>Photo: Unsplash</figcaption>') + '</figure>';
  }
  var COLORS = { video: '#b91c1c', podcast: '#0891b2', article: 'var(--c-reading)', test: '#b91c1c', context: '#7c3aed', listen: '#0891b2', vocab: 'var(--c-vocab)', grammar: 'var(--c-grammar)', skill: 'var(--c-skill)', reading: 'var(--c-reading)', check: 'var(--c-check)', look: '#0ea5e9', maths: '#f59e0b' };
  var ICONS = { video: '🎬', podcast: '🎧', article: '📰', test: '📝', context: '🎯', listen: '🎧', vocab: '🔤', grammar: '🧠', skill: '🛠️', reading: '📖', check: '🏁', look: '👀', maths: '🔢' };
  COLORS.speaking = '#db2777'; ICONS.speaking = '🗣️';
  var TYPE = { video: 'Video', podcast: 'Podcast', article: 'Reading', test: 'Mock test', context: 'In context', listen: 'Listening', vocab: 'Vocabulary', grammar: 'Grammar', skill: 'Skills', reading: 'Reading', check: 'Unit check', look: 'Look and choose', maths: 'Maths' };
  TYPE.speaking = 'Speaking';
  var UNIT_DOODLE = { 'ge-a2/u1': 'clock', 'ge-a2/u2': 'coffee', 'ge-a2/u3': 'suitcase', 'ge-b1/u1': 'laptop', 'ge-b1/u2': 'phone', 'be-b1/u1': 'talk', 'be-b1/u2': 'envelope', 'ielts/u1': 'chart', 'ielts/u2': 'pen', 'ielts/u3': 'book', 'ge-a1/u1': 'talk', 'ge-a1/u2': 'clock', 'ge-b2/u1': 'bulb', 'ge-b2/u2': 'phone', 'ge-c1/u1': 'talk', 'ge-c1/u2': 'laptop', 'ge-c2/u1': 'book', 'ge-c2/u2': 'globe', 'be-a2/u1': 'coffee', 'be-a2/u2': 'envelope', 'be-b2/u1': 'talk', 'be-b2/u2': 'chart', 'be-c1/u1': 'bulb', 'be-c1/u2': 'globe', 'ef-c2/u1': 'bulb', 'ef-c2/u2': 'suitcase', 'ef-c2/u3': 'book', 'ef-c2/u4': 'laptop', 'ef-c2/u5': 'globe', 'ef-c2/u6': 'chart', 'ef-c2/u7': 'pen', 'ef-c2/u8': 'coffee' };
  var DOODLE = function (c, u, cls) { var n = UNIT_DOODLE[c + '/' + u]; return n && window.IFX_DOODLE ? IFX_DOODLE(n, cls || 'doodle') : ''; };
  var PIC = function (n, c) { return window.IFX_PIC ? IFX_PIC(n, c) : ''; };
  function scene(sc) {   // pictures to count: n things, or n + m / n − m
    var row = function (k, gone) { var h = ''; for (var i = 0; i < k; i++) h += '<span class="sc-i' + (gone ? ' gone' : '') + '">' + PIC(sc.pic, 'pic') + '</span>'; return '<span class="sc-g">' + h + '</span>'; };
    if (!sc.op) return '<div class="scene">' + row(sc.n) + '</div>';
    if (sc.op === '+') return '<div class="scene">' + row(sc.n) + '<b class="sc-op">+</b>' + row(sc.m) + '<b class="sc-op">= ?</b></div>';
    return '<div class="scene"><span class="sc-g">' + row(sc.n - sc.m).replace(/^<span class="sc-g">|<\/span>$/g, '') + row(sc.m, true).replace(/^<span class="sc-g">|<\/span>$/g, '') + '</span><b class="sc-op">= ?</b></div>';
  }
  var tagFor = function (tr) { return tr === 'exam' ? 'ex' : tr === 'business' ? 'bz' : tr === 'kids' ? 'kd' : 'lv'; };

  /* ---------- frame ---------- */
  var NAV = [['home', '🏠'], ['courses', '📘'], ['vocab', '🔤'], ['grammar', '🧠'], ['games', '🎮'], ['tests', '📝'], ['ielts', '🎓']];

  /* ================= IF General English · IF Business English · IF IELTS =================
     Three apps on one account. Each app is this same shell opened with window.IFX_APP set (app/general, app/business,
     app/ielts); progress, XP and the account are shared because they are stored under the same keys as before. */
  var APP = window.IFX_APP || '';
  var APPS = {
    ge: { name: 'IF English', icon: '🌍', path: '/app/general/', track: 'general', d: 'General English, live lessons and workplace English', nav: [['home', '🏠'], ['courses', '📘'], ['vocab', '🔤'], ['grammar', '🧠'], ['tests', '📝']] },
    be: { name: 'IF Business English', icon: '💼', path: '/app/business/', track: 'business', d: 'Meetings, presentations, emails, interviews and negotiations', nav: [['home', '🏠'], ['courses', '📘']] },
    ielts: { name: 'IF Exams', icon: '🎓', path: '/app/ielts/', track: 'exam', d: 'Listening, Reading, Writing and Speaking: lessons, then practice', nav: [['home', '🏠'], ['courses', '📘']] },
    kids: { name: 'IF Kids', icon: '★', path: '/app/kids/', track: 'kids', d: 'Starters, Movers and Flyers', nav: [['home', '🏠'], ['courses', '📘'], ['games', '🎮']] },
    /* IF Lingo (22 Nov 2026): other languages, for people who already speak English. Russian and Kazakh from zero. */
    lang: { name: 'IF Lingo', icon: '🗣️', path: '/app/lingo/', track: 'lang', d: 'Russian and Kazakh from zero, explained in English', nav: [['home', '🏠'], ['courses', '📘'], ['vocab', '🔤']] }
  };
  if (APP && APPS[APP]) NAV = APPS[APP].nav; else APP = '';
  var appCourses = function () { return COURSES.filter(function (c) { return !c.daily && (APP === 'kids' ? c.track === 'kids' : c.track === APPS[APP].track && !/^(ket|pet)/.test(c.id)); }); };
  var appItem = function (x) { return APP === 'kids' ? x.tr === 'kids' : APP === 'lang' ? false : APP === 'ge' ? x.tr === 'general' : APP === 'ielts' ? (x.tags || []).indexOf('ielts') >= 0 : x.tr === 'business'; };
  /* Young learners (Starters, Movers, Flyers, KET and PET, director 12 Dec 2026) only see the apps meant for them: no Business
     English, IELTS or IF Lingo tiles and no IELTS tab. Staff and teachers still see everything. */
  function youngLearner() {
    if (fullView()) return false;
    var YL = /starters|movers|flyers|\bket\b|\bpet\b|family and friends|young/i;
    return S.who === 'child' || mine().some(function (k) { return /^(yl:|maths$|ket$|pet$)/.test(k); }) ||
      ((ME && ME.classes) || []).some(function (c) { return YL.test((c.label || '') + ' ' + (c.bookId || '') + ' ' + (c.deckBook || '')); });
  }
  function appsStrip() { return '<div class="sec"><h2>IF Academy apps</h2></div><div class="grid apps3">' + (youngLearner() ? ['ge'] : ['ge', 'be', 'ielts', 'lang']).map(function (k) { var a = APPS[k]; return '<a class="card" href="' + a.path + '"><span class="ic">' + a.icon + '</span><h3>' + esc(a.name) + '</h3><p>' + esc(a.d) + '</p></a>'; }).join('') + '</div>'; }
  /* Owner-only tiles (IF Audiobooks): the list comes from /api/school/me and only for the director's own account, so there is
     no link here for anyone else. Shown on the hub home only, never in the menu or in course content. */
  function ownerStrip() {
    var L = ME && ME.profile && Array.isArray(ME.ownerApps) ? ME.ownerApps.filter(function (a) { return a && /^https:\/\//.test(a.url || '') && /^\/brand\/[\w.-]+$/.test(a.icon || ''); }) : [];
    if (!L.length) return '';
    return '<div class="sec own-apps"><h2>Only for you</h2></div><div class="grid apps3 own-apps">' + L.map(function (a) { return '<a class="card" data-own="' + esc(a.id) + '" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer"><span class="ic"><img src="' + esc(a.icon) + '" alt="" width="44" height="44" style="display:block;border-radius:10px"></span><h3>' + esc(a.name) + '</h3><p>' + esc(a.d || '') + '</p><div class="meta"><span class="tag">🔒 Owner only</span></div></a>'; }).join('') + '</div>';
  }
  /* Online classroom from the app (director, 12 Dec 2026): students and teachers join their class's online lesson here too,
     not only from My IF Academy. Same rooms as /me/#/room/<class>. */
  var CLS = null;
  function classStrip() {
    if (!ME || !ME.profile) return;
    var put = function () {
      if (!CLS || !CLS.length || $('.cls-strip') || !view()) return;
      var h = '<div class="sec cls-strip"><h2>🎥 Online classroom</h2></div><div class="grid apps3 cls-strip">' + CLS.slice(0, 6).map(function (c) {
        return '<a class="card" href="/me/#/room/' + encodeURIComponent(c.id) + '"><span class="ic">🎥</span><h3>' + esc(c.label || 'My class') + '</h3><p>' + esc(c.schedule || 'Join the online lesson') + '</p><span class="btn gold sm" style="margin-top:8px;display:inline-block">Join online lesson →</span></a>';
      }).join('') + '<a class="card" href="/me/#/classroom"><span class="ic">📖</span><h3>Lessons and slides</h3><p>Your class’s book and lessons</p></a></div>';
      var at = view().querySelector('.page-h') || view().querySelector('.hero') || view().firstElementChild;
      if (at) at.insertAdjacentHTML('afterend', h); else view().insertAdjacentHTML('afterbegin', h);
    };
    if (CLS) return put();
    fetch('/api/school/classroom', { credentials: 'same-origin', headers: hdrs() }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { CLS = (d && d.classes || []).filter(function (c) { return c && c.id; }); put(); }).catch(function () {});
  }
  function unitCard(c, u, ui) {
    var n = u.lessons.length, d = u.lessons.filter(function (l) { return isDone(c.id, u.id, l.id); }).length, open = unlocked(ui, c.id), nx = u.lessons.filter(function (l) { return !isDone(c.id, u.id, l.id); })[0] || u.lessons[0];
    return '<a class="card" href="' + (open ? '#/lesson/' + c.id + '/' + u.id + '/' + nx.id : '#/course/' + c.id) + '"><span class="ic">' + (open ? c.icon : '🔒') + '</span><h3>' + esc(u.title) + '</h3><p>' + esc(c.title) + '</p><div class="bar" style="height:10px;margin-top:6px"><i style="width:' + Math.round(d / n * 100) + '%"></i></div><div class="meta"><span class="tag ' + tagFor(c.track) + '">' + esc(c.level) + '</span><span class="tag">' + d + ' / ' + n + ' lessons</span></div></a>';
  }
  function appHero(title, lead, list) {
    var best = null; list.forEach(function (c) { var s = courseStats(c), nx = nextLesson(c); if (nx && s.d && (!best || s.d > best.s.d)) best = { c: c, s: s, nx: nx }; });
    if (!best) { var P = mine().map(planOf).filter(function (p) { return p.course && list.indexOf(p.course) >= 0; })[0], c0 = (P && P.course) || list[0]; if (c0 && nextLesson(c0)) best = { c: c0, s: courseStats(c0), nx: nextLesson(c0) }; }
    var ik = { ge: 'english', be: 'business', ielts: 'ielts', lang: 'lingo' }[APP] || 'app', bs = best ? courseStats(best.c) : null;
    var al = [S.streak ? '🔥 ' + S.streak + '-day streak' : '🔥 Start a streak', S.today && S.today.xp ? '⚡ +' + S.today.xp + ' XP today' : (S.xp ? '⚡ ' + S.xp + ' XP' : ''), bs && bs.d ? '📘 ' + bs.d + '/' + bs.n + ' lessons' : ''];
    return '<div class="page-h"><div><p class="h-eyebrow">IF ACADEMY</p><h1>' + esc(title) + '</h1><p>' + esc(lead) + '</p></div>' + (window.IFAppIcon ? '<div class="learner-brand-art" style="padding:10px 18px 14px 0">' + IFAppIcon.html(ik, al, 110) + '</div>' : '') + '</div>' +
      (best ? '<div class="hello"><div class="plan"><p class="h-eyebrow" style="color:var(--gold2)">' + esc(best.c.title) + '</p><h2>' + esc(best.nx.l.title) + '</h2><p>' + best.s.d + ' / ' + best.s.n + ' lessons</p><a class="btn gold" href="#/course/' + best.c.id + '">' + (best.s.d ? t('cont') : t('start')) + ' →</a><div class="lvbar"><div class="bar"><i style="width:' + best.s.p + '%"></i></div></div></div></div>' : '');
  }
  var BE_TASKS = [
    ['Meetings', '🗓️', /meeting/i, 'You lead the weekly team meeting. Sales fell by 12% last month. Open the meeting, ask two colleagues for their ideas, deal politely with an interruption, and close with clear action points and names.', ['Shall we get started?', 'Could I just come in here?', 'So, to sum up, …', 'Who is going to take this on?']],
    ['Presentations', '📊', /present|pitch/i, 'You have five minutes to present last quarter\'s results to the directors. Give the headline number first, explain one success and one problem, and finish with your recommendation. Your partner asks two difficult questions.', ['I\'d like to start with the headline figure.', 'As you can see from this chart, …', 'This brings me to my next point.', 'That\'s a fair question. Let me explain.']],
    ['Emails', '✉️', /email/i, 'A customer has written to complain that an order arrived two weeks late. Write a reply of 80–100 words: apologise, explain briefly, say what you will do and by when. Then read it to your partner, who answers as the customer.', ['Thank you for your email of …', 'I am sorry to hear that …', 'We will send a replacement by Friday.', 'Please let me know if you need anything else.']],
    ['Interviews', '🤝', /interview|recruit/i, 'You are being interviewed for a job you really want. Your partner is the interviewer and asks about your experience, one strength, one weakness and why you want this job. Then change roles.', ['I have three years\' experience in …', 'One of my strengths is …', 'I am working on improving …', 'What I find most attractive about this role is …']],
    ['Negotiations', '⚖️', /negotiat/i, 'You are buying 500 office chairs. The supplier wants $90 a chair and delivery in six weeks; you can pay $75 and need them in three. Find an agreement both sides can accept, and say it clearly at the end.', ['What if we ordered more?', 'I\'m afraid that is above our budget.', 'We could agree to that if you …', 'So, we have a deal: …']]
  ];
  var IELTS_SKILLS = [['Listening', '🎧', /listening/i, ['listen']], ['Reading', '📖', /reading/i, []], ['Writing', '✍️', /writing|essay|task 1|task 2/i, ['writing']], ['Speaking', '🗣️', /speaking/i, ['speaking']]];
  function vAppHome() {
    setNav('home');
    var list = appCourses().filter(function (c) { return !ownLocked(c); }), h = '';
    if (APP === 'kids') {
      h=appHero('IF Kids','Starters, Movers and Flyers',list)+'<div class="grid">'+list.map(courseCard).join('')+'</div>';
    } else if (APP === 'lang') {
      var LG = [['ru-RU', '🇷🇺 Russian', 'Русский язык'], ['kk-KZ', '🇰🇿 Kazakh', 'Қазақ тілі'],
        ['zh-CN', '🀄 Mandarin Chinese · Simplified', '中文 · 简体字 (mainland China, Singapore) · HSK 3.0'], ['zh-TW', '🀄 Mandarin Chinese · Traditional', '中文 · 繁體字 (Taiwan, Hong Kong) · HSK 3.0 / TOCFL'],
        ['es-ES', '🇪🇸 Spanish · Spain', 'Español de España · CEFR (Instituto Cervantes)'], ['es-MX', '🌎 Spanish · Latin America', 'Español de América Latina · CEFR (Instituto Cervantes)'],
        ['ar-SA', '🌙 Arabic · Modern Standard', 'العربية الفصحى · CEFR'], ['ar-EG', '🇪🇬 Arabic · Egyptian', 'العامية المصرية · spoken Arabic']];
      h = appHero('IF Lingo', 'Russian, Kazakh, Mandarin Chinese, Spanish and Arabic from zero. Every word has its sound, its meaning in English and an example; grammar is explained in English.', list) +
        LG.map(function (g) { var cs = list.filter(function (c) { return c.lang === g[0]; }); return cs.length ? '<div class="sec"><h2>' + g[1] + '</h2><p class="sec-d">' + g[2] + '</p></div><div class="grid">' + cs.map(courseCard).join('') + '</div>' : ''; }).join('') +
        '<p class="note" style="margin-top:18px">🔊 The voice is your device\'s own voice for that language (Russian, Kazakh, Chinese, Spanish or Arabic). If a word is silent, add that language in your phone\'s text-to-speech settings. Read the pronunciation line under each word: pinyin with tones for Chinese, a Latin spelling for Arabic.</p>' +
        '<p class="note">🌍 Live online lessons in Chinese, Spanish and Arabic, and the teachers’ guide: <a href="/languages/">IF World Languages</a>.</p>';
    } else if (APP === 'ge') {
      var myLv = (S.cls || []).filter(function (k) { return /^ge:/.test(k); }).map(function (k) { return 'ge-' + k.slice(3).toLowerCase(); }), ai = list.filter(function (c) { return /^ge-/.test(c.id); }).sort(function (a, b) { return (myLv.indexOf(b.id) >= 0) - (myLv.indexOf(a.id) >= 0); }), bookOfMine = mine().filter(function (k) { return /^book:/.test(k); }).map(function (k) { return k.slice(5); });
      var ef = list.filter(function (c) { return c.ef || c.book; }).sort(function (a, b) { return (bookOfMine.indexOf(b.id) >= 0) - (bookOfMine.indexOf(a.id) >= 0); });
      var vid = list.filter(function (c) { return c.video && !inLab(c, list); }), rest = list.filter(function (c) { return ai.indexOf(c) < 0 && ef.indexOf(c) < 0 && vid.indexOf(c) < 0 && !inLab(c, list); });
      h = appHero('IF General English', 'Choose a track. You can follow both: your progress is kept for each.', list) +
        (teensCards() ? '<div class="sec"><h2>🧑‍🎓 English for Teenagers</h2><p class="sec-d">Your class book: lessons and slides in IF Online Classroom, words and tests here.</p></div><div class="grid">' + teensCards() + '</div>' : '') +
        (vid.length ? '<div class="sec"><h2>🎬 IF General English · Video lessons</h2><p class="sec-d">The lessons you study in class: key words, the TED-Ed video, grammar, the Guardian article and the BBC podcast, with questions after each.</p></div><div class="grid">' + vid.map(courseCard).join('') + '</div>' : '') +
        '<div class="sec"><h2>🤖 IF General English</h2><p class="sec-d">Original IF Academy units for every level, built around everyday communication: vocabulary, grammar, reading, listening and speaking in a clear order.</p></div><div class="grid">' + ai.map(courseCard).join('') + '</div>' +
        '<div class="sec"><h2>📚 English Files</h2><p class="sec-d">The units of your coursebook, in the order you study them at IF Academy. Every unit of your level is open.</p></div><div class="grid">' + ef.map(function (c) { return courseCard(c).replace('<h3>', bookOfMine.indexOf(c.id) >= 0 ? '<span class="tag" style="float:right">Your class book</span><h3>' : '<h3>'); }).join('') + '</div>' +
        (rest.length ? '<div class="sec"><h2>More General English</h2></div><div class="grid">' + rest.map(courseCard).join('') + '</div>' : '');
    } else if (APP === 'be') {
      var used = {}, units = []; list.forEach(function (c) { c.units.forEach(function (u, ui) { units.push({ c: c, u: u, ui: ui }); }); });
      h = appHero('IF Business English', 'Organised by what you do at work. Each task has lessons at several levels and a role-play to do with a partner or your teacher.', list);
      BE_TASKS.forEach(function (T) {
        var hit = units.filter(function (x) { if (used[x.c.id + x.u.id] || !T[2].test(x.u.title)) return false; used[x.c.id + x.u.id] = 1; return true; });
        h += '<div class="sec"><h2>' + T[1] + ' ' + T[0] + '</h2></div><details class="roleplay"><summary>🎭 Role-play: ' + esc(T[0].toLowerCase()) + '</summary><p>' + esc(T[3]) + '</p><p class="rp-ph"><b>Useful language</b>' + T[4].map(function (p) { return '<button class="chip" data-say="' + esc(p) + '">🔊 ' + esc(p) + '</button>'; }).join('') + '</p></details>' + (hit.length ? '<div class="grid">' + hit.map(function (x) { return unitCard(x.c, x.u, x.ui); }).join('') + '</div>' : '<p class="sec-d">Lessons for this task are being written.</p>');
      });
      var other = units.filter(function (x) { return !used[x.c.id + x.u.id]; });
      if (other.length) h += '<div class="sec"><h2>🧰 More workplace skills</h2></div><div class="grid">' + other.map(function (x) { return unitCard(x.c, x.u, x.ui); }).join('') + '</div>';
      h += '<div class="sec"><h2>By level</h2></div><div class="grid">' + list.map(courseCard).join('') + '</div>';
    } else if (ownLocked(BY.ielts)) {
      h = '<div class="hero"><h1>🔒 IF IELTS</h1><p>IELTS materials open from Upper-intermediate (B2). Your account shows the courses and books of your class level, so you always know what to study.</p><p><a class="btn gold" href="/app/general/">Go to my courses</a></p></div>';
    } else {
      var c = BY.ielts, tools = IFX_DIR.filter(function (x) { return x.s === 'ielts'; }), usedU = {};
      h = appHero('IF IELTS', 'Four skills. In each one: learn the language and the strategy first, then practise with real-format tasks.', list);
      h += '<div id="ielts-band"></div>'; setTimeout(ieltsBand, 0);
      h += '<div class="sec"><h2>💡 IF IELTS EDGE tips</h2></div><div class="grid"><a class="card" href="/a/ielts/tips/"><span class="ic">💡</span><h3>IF IELTS EDGE tips</h3><p>36 short strategy cards for Listening, Reading, Writing and Speaking, each with a common trap and a quick practice task.</p></a></div>';
      var books = COURSES.filter(function (k) { return k.track === 'ielts' && k.ef; });
      if (books.length) h += '<div class="sec"><h2>📘 Coursebook vocabulary</h2><p class="sec-d">Cambridge Vocabulary for IELTS, unit by unit: words, reading, listening, speaking and a unit check.</p></div><div class="grid">' + books.map(courseCard).join('') + '</div>';
      if (slidesOK('ielts')) { h += '<div id="ielts-slides"></div>'; setTimeout(ieltsSlides, 0); }
      IELTS_SKILLS.forEach(function (K) {
        var us = c ? c.units.map(function (u, ui) { return { u: u, ui: ui }; }).filter(function (x) { if (!K[2].test(x.u.title)) return false; usedU[x.u.id] = 1; return true; }) : [];
        var tl = tools.filter(function (x) { return K[3].some(function (g) { return (x.tags || []).indexOf(g) >= 0; }) || (K[0] === 'Reading' || K[0] === 'Listening' ? x.id === 'ielts-centre' : false); });
        h += '<div class="sec"><h2>' + K[1] + ' ' + K[0] + '</h2></div><div class="grid">' + us.map(function (x) { return unitCard(c, x.u, x.ui); }).join('') + tl.map(itemCard).join('') + '</div>';
      });
      var lang = c ? c.units.map(function (u, ui) { return { u: u, ui: ui }; }).filter(function (x) { return !usedU[x.u.id]; }) : [];
      h += (lang.length ? '<div class="sec"><h2>🧩 Language for IELTS</h2></div><div class="grid">' + lang.map(function (x) { return unitCard(c, x.u, x.ui); }).join('') + '</div>' : '') +
        '<div class="sec"><h2>Full tests, video course and vocabulary</h2></div><div class="grid">' + tools.filter(function (x) { return x.id === 'ielts-centre' || x.id === 'ielts-video'; }).concat(IFX_DIR.filter(function (x) { return x.s === 'vocab' && (x.tags || []).indexOf('ielts') >= 0; })).map(itemCard).join('') + '<span id="ielts-mods" style="display:contents"></span></div>';
    }
    view().innerHTML = h + '<p style="text-align:center;margin:26px 0 8px"><a class="btn ghost sm" href="/app/">🧩 All IF Academy apps</a></p>';
    styleLearnerAppHome();
    // On a signed-in General English home, show assigned courses before the optional catalogue.
    // Course access, lesson routes and progress remain controlled by the existing app.
    if (APP === 'ge' && view().classList.contains('if-learner-home') && access().signed) {
      var picked = mine().map(planOf).map(function(p){return p.course;}).filter(function(c,i,arr){return c && list.indexOf(c)>=0 && arr.indexOf(c)===i;});
      var plan = view().querySelector('.hello');
      if (picked.length && plan) {
        var browse=document.createElement('details');browse.className='learner-catalog';
        browse.innerHTML='<summary><span>Explore more courses</span><span aria-hidden="true">+</span></summary>';
        var remaining=[];for(var after=plan.nextElementSibling;after;after=after.nextElementSibling) remaining.push(after);
        var assigned=document.createElement('section');assigned.className='learner-assigned';
        assigned.innerHTML='<div class="sec"><h2>My courses</h2></div><div class="grid">'+picked.map(courseCard).join('')+'</div>';
        plan.after(assigned);assigned.after(browse);remaining.forEach(function(el){browse.appendChild(el);});
        var lead=view().querySelector('.page-h p:not(.h-eyebrow)');if(lead) lead.textContent='Start with your own course. Explore other courses whenever you like.';
        var btn=plan.querySelector('a.btn');if(btn) btn.textContent='Open my course →';
      }
    }
    $$('[data-say]').forEach(function (b) { b.onclick = function () { say(b.dataset.say); }; });
  }

  /* ---------- IELTS app: the vocabulary slide lessons from IF Online Classroom ----------
     The same encrypted presentations teachers show in class (lessons/index.json, book b-ielts, units V1 to V25). They open
     in the My account viewer, which checks the level again and gives the key only to staff and to students in a class. */
  var SLIDES = null;
  function slidesOK(key) { return !!(access().staff || S.teacher || (ME && ME.student && (S.cls || []).indexOf(key) >= 0)); }
  /* The student's account card and band ladder (lowest → 9.0) from the IELTS Centre, with the way into the full mock exams (3 Dec 2026). */
  function ieltsBand() {
    var box = $('#ielts-band'); if (!box || !ME || !ME.profile) return;
    var load = window.IFLadder ? Promise.resolve() : new Promise(function (ok) { var sc = document.createElement('script'); sc.src = '/a/ielts/ladder.js?v=7'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
    Promise.all([load, fetch('/api/ielts/me', { credentials: 'same-origin', headers: hdrs() }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })]).then(function (r) {
      var d = r[1], box2 = $('#ielts-band'); if (!box2 || !window.IFLadder) return;
      var p = (d && d.profile) || {}, cta = '<div class="ifl-cta"><a class="btn gold" href="/a/ielts/#/exam">Full mock exam · 4 skills</a><a class="btn ghost" href="/a/ielts/#/progress">Set my target</a></div>';
      box2.innerHTML = IFLadder.html(IFLadder.compute(d ? d.attempts : [], p), { icon: 'ielts', goalHref: '/a/ielts/#/progress', name: p.name || ME.profile.name || '', email: (d && d.user && d.user.email) || '', access: ME.access === 'free' ? 'Free account' : 'Full access', cta: cta });
    });
  }
  function ieltsSlides() {
    if (!$('#ielts-slides')) return;
    (SLIDES ? Promise.resolve(SLIDES) : fetch('/lessons/index.json').then(function (r) { return r.json(); }).then(function (d) { SLIDES = d; return d; })).then(function (d) {
      var all = (d.decks || []).filter(function (x) { return x.book === 'b-ielts'; });
      var card = function (x, name) { return '<a class="card" href="/me/#/present/' + esc(x.id) + '"><span class="ic">🖥️</span><h3>' + esc(name) + '</h3><p>' + x.slides + ' slides</p><div class="meta"><span class="tag ex">IELTS</span><span class="tag">Slides</span></div></a>'; };
      var box = $('#ielts-slides'), list = all.filter(function (x) { return /^V\d+$/.test(x.unit); });
      if (box && list.length) box.innerHTML = '<div class="sec"><h2>🖥️ Vocabulary presentations</h2><p class="sec-d">Cambridge Vocabulary for IELTS: the ' + list.length + ' slide lessons from class, one per unit. They open in IF Online Classroom and cannot be downloaded.</p></div><div class="grid">' +
        list.map(function (x) { return card(x, x.unit.replace('V', 'Unit ') + ' · ' + x.title); }).join('') + '</div>';
      /* the four skills presentations (M1 to M4) sit with the video course */
      var mods = $('#ielts-mods'), ml = all.filter(function (x) { return /^M\d+$/.test(x.unit); });
      if (mods && ml.length) mods.innerHTML = ml.map(function (x) { return card(x, 'Video course · ' + x.title.replace(/ module$/i, '') + ' presentation'); }).join('');
    }).catch(function () {});
  }

  /* ---------- English Files: coursebook units. Every unit is open to a subscriber; "Covered" only marks where the class is ---------- */
  var EF = {};   // book id → { open: {unitId: 1}, mode, classes, at }
  function efLoad(book) {
    return fetch('/api/ef/' + book, { credentials: 'same-origin', headers: hdrs() }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d) throw 0; var o = {}; (d.open || []).forEach(function (id) { o[id] = 1; });
      EF[book] = { open: o, mode: d.mode, classes: d.classes || [], className: d.className || '', covered: d.covered || [], at: Date.now() }; return EF[book];
    }).catch(function () { var c = BY[book], o = {}; if (c && c.units[0]) o[c.units[0].id] = 1; EF[book] = EF[book] || { open: o, mode: 'offline', classes: [], at: 0 }; return EF[book]; });
  }
  function vEfCourse(c) {
    var e = EF[c.id], here = location.hash;
    if (!e || Date.now() - e.at > 60000) efLoad(c.id).then(function () { if (location.hash === here) vEfCourse(c); });
    if (!e) { view().innerHTML = '<p style="text-align:center;margin-top:40px">Loading…</p>'; return; }
    var s = courseStats(c), nx = nextLesson(c), nOpen = c.units.filter(function (u) { return e.open[u.id]; }).length;
    var note = c.self && e.mode === 'staff' ? '👩‍🏫 <span>Staff see every unit. Students with a subscription (and all IF Academy students) have every unit open; others get Unit 1 free, and Unit 2 with a free account.</span>'
      : c.self && e.mode === 'member' ? '✅ <span>Every unit is open for you. Work through them in order, or jump to the topic you need.</span>'
      : e.mode === 'class' ? '🏫 <span>Your class: <b>' + esc(e.className) + '</b>. All ' + c.units.length + ' units are open. ✅ marks the units your teacher has covered in class.</span>'
      : e.mode === 'staff' ? '👩‍🏫 <span>' + (e.classes.length ? 'Tick <b>Covered</b> under a unit to show the class where you are. Every unit stays open to students.' : 'None of your classes is set to this coursebook, so there is nothing to release here. Set the class coursebook in My account → Classes.') + '</span>'
      : e.mode === 'member' ? '✅ <span>You are not in an IF Academy class on this book, so every unit is open with your subscription.</span>'
      : e.mode === 'offline' ? '⚠️ <span>Could not check your access. Unit 1 is open; reload when you are online.</span>'
      : '🎁 <span>Unit 1 is free' + (access().signed ? ', and so is Unit 2 with your free account' : '') + '. <a href="/me/#/upgrade">Subscribe</a> to open the rest.</span>';
    var html = '<div class="course-head"><span class="ic">' + c.icon + '</span><div class="grow"><p class="h-eyebrow">' + esc(c.level) + ' · ' + esc(c.series || 'English Files') + '</p><h1 style="font-size:28px">' + esc(c.title) + '</h1><p style="margin:4px 0 8px;color:var(--soft)">' + esc(c.blurb) + '</p><div class="bar" style="height:12px"><i style="width:' + s.p + '%"></i></div><p style="margin:6px 0 0;font-size:13.5px;color:var(--soft)">' + s.d + ' / ' + s.n + ' lessons · ' + s.p + '%</p></div></div><div class="goalbar">' + note + '</div>';
    c.units.forEach(function (u, ui) {
      var open = !!e.open[u.id];
      var cov = e.mode === 'staff' && e.classes.length ? '<div class="cover">' + e.classes.map(function (k) { var on = k.covered.indexOf(u.id) >= 0; return '<label class="chip' + (on ? ' on' : '') + '"><input type="checkbox" data-cover="' + esc(k.id) + '" data-unit="' + esc(u.id) + '"' + (on ? ' checked' : '') + '> Covered · ' + esc(k.label) + '</label>'; }).join('') + '</div>' : '';
      html += '<section class="unit' + (open ? '' : ' unit-locked') + '"><div class="unit-h"><div style="flex:1"><small>' + (u.test ? '📝 Mock test' : u.extra ? '🗣️ Speaking words' : u.label ? esc(u.label) : esc(t('unit')) + ' ' + esc(u.id)) + (u.g ? ' · ' + esc(u.g) : '') + (e.mode === 'class' && (e.covered || []).indexOf(u.id) >= 0 ? ' · ✅ covered in class' : '') + '</small><h3>' + esc(u.title) + '</h3>' + (open ? '<ul class="objs">' + u.obj.map(function (o) { return '<li>🎯 ' + esc(o) + '</li>'; }).join('') + '</ul>' : '') + cov + '</div>' +
        (open ? IFXPath.ring(u.lessons.filter(function (l) { return isDone(c.id, u.id, l.id); }).length, u.lessons.length) : e.mode === 'class' ? '<span class="btn sm gold" style="cursor:default">🔒 Not covered in class yet</span>' : '<a class="btn sm gold" href="' + lockTo().href + '"' + lockTo().attr + '>' + esc(lockTo().label) + '</a>') + '</div>' +
        (open ? IFXPath.html(u.lessons.map(function (l) {
          var done = isDone(c.id, u.id, l.id), isNext = nx && nx.u.id === u.id && nx.l.id === l.id;
          return { href: '#/lesson/' + c.id + '/' + u.id + '/' + l.id, title: l.title, type: l.type, state: done ? 'done' : isNext ? 'next' : 'todo', sub: TYPE[l.type] + (done ? ' · ' + S.done[key3(c.id, u.id, l.id)].score + '%' : '') };
        }), t('cont')) : '') + '</section>';
    });
    view().innerHTML = html;
    IFXPath.draw(view());
    $$('[data-cover]').forEach(function (b) {
      b.onchange = function () {
        b.disabled = true;
        fetch('/api/ef/' + c.id + '/cover', { method: 'POST', credentials: 'same-origin', headers: hdrs({ 'Content-Type': 'application/json' }), body: JSON.stringify({ classId: b.dataset.cover, unit: b.dataset.unit, on: b.checked }) })
          .then(function (r) { if (!r.ok) throw 0; return r.json(); })
          .then(function (d) { e.classes.forEach(function (k) { if (k.id === b.dataset.cover) k.covered = d.covered; }); toast(b.checked ? 'Unit ' + b.dataset.unit + ' is marked as covered' : 'Unit ' + b.dataset.unit + ' is no longer marked as covered'); b.disabled = false; b.parentNode.classList.toggle('on', b.checked); })
          .catch(function () { b.checked = !b.checked; b.disabled = false; toast('Could not save. Please try again.'); });
      };
    });
  }
  function efFill(u, U) {
    var words = U.words.map(function (w) { return { w: w[0], p: '', d: w[1], e: w[4] || '', c: w[5] || '', ce: w[6] || '', ru: w[2], rd: w[3] }; });
    u.words = words; u.talk = U.talk; u.pool = (U.pool || []).map(function (w) { return { w: w }; });
    u.lessons.forEach(function (x) {
      var src = U.lessons.filter(function (y) { return y.id === x.id; })[0] || {};
      if (x.type === 'vocab') x.words = words.slice(src.from || 0, src.to || words.length);
      else if (x.type === 'grammar' && U.g) { x.rule = U.g.rule; x.ru = U.g.ru || ''; x.ex = U.g.ex; }
      else if (x.type === 'reading' && U.r) { x.text = U.r.text; x.ex = U.r.ex; }
      else if (x.type === 'listen' && U.l) { x.intro = U.l.intro; x.script = U.l.script; x.ex = U.l.ex; }
      else if (x.type === 'speaking') x.ex = [];
      else if (x.type === 'test' && U.t) { x.ex = U.t.ex; x.mins = U.t.mins || 30; }
      else if (x.type === 'check') x.gen = efCheck(u, U.g);
      x.ready = true;
    });
  }
  function efFetch(c, u) { return fetch('/api/ef/' + c.id + '/' + encodeURIComponent(u.id), { credentials: 'same-origin', headers: hdrs() }).then(function (r) { if (r.status === 403) throw 'locked'; if (!r.ok) throw 'net'; return r.json(); }).then(function (d) { efFill(u, d.unit); (EF[c.id] = EF[c.id] || { open: {}, classes: [], at: 0 }).open[u.id] = 1; }); }
  // a lesson of the English Files track: ask the server for the unit (it refuses a unit that is not open), then build the lessons
  function efOpen(c, u, ui, l, teach) {
    view().innerHTML = '<p style="text-align:center;margin-top:40px">Loading…</p>';
    var here = location.hash;
    fetch('/api/ef/' + c.id + '/' + encodeURIComponent(u.id), { credentials: 'same-origin', headers: hdrs() }).then(function (r) { if (r.status === 403) throw 'locked'; if (!r.ok) throw 'net'; return r.json(); }).then(function (d) {
      L0c = c; efFill(u, d.unit);
      (EF[c.id] = EF[c.id] || { open: {}, classes: [], at: 0 }).open[u.id] = 1;
      if (location.hash === here) vLesson(c.id, u.id, l.id, teach);
    }).catch(function (err) { if (location.hash !== here) return; if (err === 'locked') { toast('This unit is not open for you yet.'); if (EF[c.id]) delete EF[c.id].open[u.id]; return go('#/course/' + c.id); } view().innerHTML = '<p style="text-align:center;margin-top:40px">This lesson could not be loaded. Check your connection and <a href="' + esc(here) + '" onclick="location.reload();return false">try again</a>.</p>'; });
  }
  /* ================= Vocabulary: every course's words by unit, with five ways to study =================
     Replaces the old Vocabulary Arenas in the menus. Words come from the course lessons themselves (English Files
     units are fetched from /api/ef, so a unit that is not open cannot be studied here either). */
  var VREPL = { 'voc-a1': 'ef-a1', 'voc-a2': 'ef-a2', 'voc-b1': 'ef-b1', 'voc-b2': 'ef-b2', 'voc-c1': 'ef-c1', 'voc-ielts': 'ielts' };
  var VMODES = [['cards', '01', 'Flashcards', 'Remember the meaning, flip and review'], ['learn', '02', 'Learn', 'Recall each word twice, in different ways'], ['write', '03', 'Write', 'Read the meaning and type the word'], ['match', '04', 'Match', 'Pair words and meanings against the clock'], ['test', '05', 'Test', 'Ten mixed questions with a score']];
  if (!S.vk) S.vk = {}; if (!S.vs) S.vs = {};
  function wordsOf(u) { if (u.words) return u.words; var a = [], seen = {}; u.lessons.forEach(function (l) { if (l.type === 'vocab') (l.words || []).forEach(function (w) { if (w.w && w.d && !seen[w.w]) { seen[w.w] = 1; a.push(w); } }); }); (u.xw || []).forEach(function (w) { if (!seen[w.w]) { seen[w.w] = 1; a.push(w); } }); return a; }
  var wordCount = function (c, u) { return c._lz ? (u._wn || 0) : c.ef && !u.words ? (u.n || 0) : wordsOf(u).length; };
  var ruC = function (c) { return /^(PA1|A0|A1|A2)/.test(c.level || ''); };
  function vocCourses() { var list = APP ? appCourses() : fullView() ? COURSES.filter(function (c) { return !c.daily; }) : myCourses(); return list.filter(function (c) { return c.units.some(function (u) { return wordCount(c, u) > 0; }); }); }
  /* Vocabulary sets. A unit with a word bank (u.xw) is shown as several sets of about 22 words, so no set is too long to study
     in one sitting: "My day 1" holds the 8 lesson words and the first of the bank, "My day 2…4" the rest. Each part carries
     its own words, its own id (u1, u1.2, u1.3…) for progress, and the index of its unit (_ui) for the lock. */
  var VSET = 22;
  function vsets(c) {
    if (c._vs) return c._vs;
    var out = [];
    c.units.forEach(function (u, i) {
      if (!u.xw || !u.xw.length) { out.push(u); return; }
      var all = wordsOf(u), n = Math.max(1, Math.round(all.length / VSET)), size = Math.ceil(all.length / n);
      for (var k = 0; k < n; k++) out.push({ id: k ? u.id + '.' + (k + 1) : u.id, title: u.title + ' ' + (k + 1), words: all.slice(k * size, (k + 1) * size), lessons: [], _ui: i });
    });
    return (c._vs = out);
  }
  function vState(w) { var K = IFVocab.Know; return K.mastered(S, w.w) ? '★ Mastered in practice' : K.self(S, w.w) ? 'You said you know it' : S.vk[w.w] ? 'Marked as known' : ''; }
  function knownIn(c, u) { return wordsOf(u).filter(function (w) { return S.vk[w.w]; }).length; }
  function vTop(back, pct, label) {
    pct=Math.max(0,Math.min(100,Math.round(pct)||0));
    return '<div class="p-top"><a class="x pback" href="' + back + '" aria-label="Back to vocabulary set">← Back</a><div class="bar" id="vbar" role="progressbar" aria-label="Practice progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><i style="width:'+pct+'%"></i></div><span class="v-pct" id="vpct">'+pct+'%</span></div><p class="p-title">' + esc(label) + '</p>';
  }
  function vProgress(pct) {
    var b=$('#vbar'), p=$('#vpct');pct=Math.max(0,Math.min(100,Math.round(pct)||0));
    if(b){b.setAttribute('aria-valuenow',pct);b.firstElementChild.style.width=pct+'%';} if(p)p.textContent=pct+'%';
  }
  function vFeedback(ok, answer, message, done) {
    var box=$('#v-response');
    if(!box){box=document.createElement('div');box.id='v-response';$('.if-vocab-drill .player').appendChild(box);}
    box.className='v-response '+(ok?'ok':'bad');
    box.innerHTML='<div role="status" aria-live="polite"><strong>'+(ok?'✓ Correct!':'Try again next time')+'</strong>'+(answer?'<p>Answer: <b>'+esc(answer)+'</b></p>':'')+(message?'<p>'+esc(message)+'</p>':'')+'</div><button id="vnext" class="btn '+(ok?'ok':'bad')+'">Continue →</button>';
    $('#vnext').onclick=function(){this.disabled=true;done(ok);};
    $('#vnext').focus({preventScroll:true}); box.scrollIntoView({block:'nearest'});
  }
  function vWords(cid, uid, mode) {
    setNav('vocab'); recStop();
    document.body.classList.remove('if-vocab-study','if-vocab-drill');
    view().classList.add('if-vocab-hub');
    S.vk = S.vk || {}; S.vs = S.vs || {};
    var c = cid && BY[cid];
    if (!c || c.daily) {
      var list = vocCourses(), other = APP ? [] : IFX_DIR.filter(function (x) { return x.s === 'vocab' && !VREPL[x.id] && (fullView() || fits(x)); });
      view().innerHTML = '<div class="page-h"><div><p class="h-eyebrow">' + esc(t('vocab')) + '</p><h1>Vocabulary</h1><p>The words of your courses, unit by unit. Study each set five ways: flashcards, learn, write, match and test.</p></div></div>' +
        '<div class="grid">' + list.map(function (k) {
          var n = 0; k.units.forEach(function (u) { n += wordCount(k, u); });
          return '<a class="card" href="#/words/' + k.id + '"><span class="ic">' + k.icon + '</span><h3>' + esc(k.title) + '</h3><p>' + (k._lz ? k._vn : vsets(k).length) + ' sets · ' + n + ' words</p><div class="meta"><span class="tag ' + tagFor(k.track) + '">' + esc(k.level) + '</span>' + (k.ef || k.book ? '<span class="tag">English Files</span>' : '') + '</div></a>';
        }).join('') + '</div>' + (list.length ? '' : '<p class="sec-d">Choose your courses first: <a href="#/onboard">My courses and levels</a>.</p>') +
        (other.length ? '<div class="sec"><h2>Word lists for young learners and Cambridge exams</h2></div><div class="grid">' + other.map(itemCard).join('') + '</div>' : '');
      return;
    }
    if (c.ef && (!EF[c.id] || Date.now() - EF[c.id].at > 60000)) { var here = location.hash, had = !!(EF[c.id] && EF[c.id].at); efLoad(c.id).then(function () { if (location.hash === here && !had) vWords(cid, uid, mode); }); if (!had) { view().innerHTML = '<p style="text-align:center;margin-top:40px">Loading…</p>'; return; } }
    if (need([c], true)) return;
    var VS = vsets(c), vi = uid ? VS.findIndex(function (x) { return x.id === uid; }) : -1, u = VS[vi], ui = u ? (u._ui != null ? u._ui : c.units.indexOf(u)) : -1;
    if (!u) {
      view().innerHTML = '<div class="page-h"><div><p class="h-eyebrow"><a href="#/vocab">← Vocabulary</a></p><h1>' + esc(c.title) + '</h1><p>Choose a set. Locked sets open with the unit itself.</p></div></div><div class="vsets">' + VS.map(function (x) {
        var i = x._ui != null ? x._ui : c.units.indexOf(x), n = wordCount(c, x); if (!n) return '';
        var open = unlocked(i, c.id), k = x.words || !c.ef ? knownIn(c, x) : 0, sc = S.vs[c.id + '/' + x.id] || {};
        return '<a class="vset' + (open ? '' : ' locked') + '" href="' + (open ? '#/words/' + c.id + '/' + encodeURIComponent(x.id) : c.ef && EF[c.id] && EF[c.id].mode === 'class' ? '#/course/' + c.id : '/me/#/upgrade') + '"><b>' + (open ? '' : '🔒 ') + esc(c.ef ? x.id + ' · ' + x.title : x.title) + '</b><span>' + n + ' words' + (k ? ' · ' + k + ' known' : '') + (sc.test != null ? ' · test ' + sc.test + '%' : '') + '</span><i style="width:' + Math.round(k / n * 100) + '%"></i></a>';
      }).join('') + '</div>';
      return;
    }
    if (!unlocked(ui, c.id)) { if (!meLoaded) { view().innerHTML = '<p style="text-align:center;margin-top:40px">Loading…</p>'; return; } return go('#/words/' + c.id); }
    if (c.ef && !u.words) {
      var h2 = location.hash; view().innerHTML = '<p style="text-align:center;margin-top:40px">Loading…</p>';
      efFetch(c, u).then(function () { if (location.hash === h2) vWords(cid, uid, mode); }).catch(function (err) { if (location.hash !== h2) return; if (err === 'locked') { toast('This unit is not open for you yet.'); return go('#/words/' + c.id); } view().innerHTML = '<p style="text-align:center;margin-top:40px">These words could not be loaded. Check your connection and try again.</p>'; });
      return;
    }
    var ws = wordsOf(u), base = '#/words/' + c.id + '/' + encodeURIComponent(u.id), key = c.id + '/' + u.id;
    if (ws.length < 4) mode = '';
    if (!mode) {
      var sc2 = S.vs[key] || {}, kn = knownIn(c, u), K = IFVocab.Know, mast = ws.filter(function (w) { return K.mastered(S, w.w); }).length, said = ws.filter(function (w) { return S.vk[w.w] && !K.mastered(S, w.w); });
      view().innerHTML = '<div class="page-h"><div><p class="h-eyebrow"><a href="#/words/' + c.id + '">← ' + esc(c.title) + '</a></p><h1>' + esc(u.title) + '</h1><p>' + ws.length + ' words · ' + kn + ' known' + (mast ? ' · ' + mast + ' mastered' : '') + (sc2.test != null ? ' · best test ' + sc2.test + '%' : '') + (sc2.match ? ' · best match ' + sc2.match + ' s' : '') + '</p></div></div>' +
        (ws.length >= 4 ? '<section class="if-v-mode-section"><h2>Choose your practice</h2><div class="vmodes">' + VMODES.map(function (m) { return '<a class="vmode" href="' + base + '/' + m[0] + '"><span class="v-mode-index" aria-hidden="true">' + m[1] + '</span><div><b>' + m[2] + '</b><small>' + m[3] + '</small></div><span class="v-mode-arrow" aria-hidden="true">→</span></a>'; }).join('') + '</div></section>' : '') +
        (said.length && ws.length >= 4 ? '<section class="v-said"><div><b>' + said.length + (said.length === 1 ? ' word' : ' words') + ' marked as known</b><small>Not checked twice yet. A short check shows if you can use ' + (said.length === 1 ? 'it' : 'them') + '. Press ✓ below to put a word back.</small></div><a class="btn ghost sm" id="vsaid" href="' + base + '/known">Check ' + (said.length === 1 ? 'it' : 'them') + ' →</a></section>' : '') +
        '<div class="vlist">' + ws.map(function (w, i) { return '<div class="vrow' + (S.vk[w.w] ? ' known' : '') + '"><button class="say sm" data-w="' + i + '" aria-label="Listen">🔊</button><div><b>' + esc(w.w) + '</b>' + (w.p ? ' <i>' + esc(w.p) + '</i>' : '') + '<p>' + esc(w.d) + '</p>' + (w.e ? '<p class="ve">“' + esc(w.e) + '”</p>' : '') + (w.c ? '<p class="ve"><b>' + esc(w.c) + '</b>' + (w.ce ? ' · ' + esc(w.ce) : '') + '</p>' : '') + (w.ru ? (ruC(c) ? ruChip(w.ru + (w.rd ? '\n' + w.rd : '')) : '<p class="ve">🇷🇺 ' + esc(w.ru) + '</p>') : '') + '<p class="v-state" data-s="' + i + '">' + vState(w) + '</p></div><button class="vk" data-k="' + i + '" aria-pressed="' + (!!S.vk[w.w]) + '" aria-label="I know ' + esc(w.w) + '" title="I know this word">✓</button></div>'; }).join('') + '</div>';
      bindRu();
      $$('[data-w]').forEach(function (b) { b.onclick = function () { var w = ws[+b.dataset.w]; say(w.w + (w.e ? '. ' + w.e : '')); }; });
      $$('[data-k]').forEach(function (b) { b.onclick = function () { var w = ws[+b.dataset.k]; if (S.vk[w.w]) IFVocab.Know.forget(S, w.w); else IFVocab.Know.say(S, w.w); save(); $('[data-s="' + b.dataset.k + '"]').innerHTML = vState(w); b.parentNode.classList.toggle('known', !!S.vk[w.w]); b.setAttribute('aria-pressed',String(!!S.vk[w.w])); }; });
      return;
    }
    if(mode!=='known'&&!VMODES.some(function(m){return m[0]===mode;}))return go(base);
    document.body.classList.add('if-vocab-study','if-vocab-drill');
    view().classList.remove('if-vocab-hub');
    var V = { t0: Date.now(), n: 0, ok: 0 }, v = view(), mName = mode === 'known' ? 'Known words' : (VMODES.filter(function (m) { return m[0] === mode; })[0] || VMODES[0])[2], label = mName + ' · ' + u.title;
    var ctx = vCtx(c, u._ui != null ? c.units[u._ui] : u, ws), used = {}, Vo = IFVocab;
    var end = function (title, line, score, idle) {   // idle: no word was opened or answered, so no XP and no streak
      var secs = Math.round((Date.now() - V.t0) / 1000); if (idle) save(); else { addXP(5 + Math.round((score == null ? 100 : score) / 25)); save(); actEvent('vocab', key + '/' + mode, mName + ': ' + u.title, score == null ? null : score, secs); }
      v.innerHTML = '<div class="player">' + vTop(base, 100, label) + '<article class="if-vocab-word learn-card v-finish"><p class="if-vocab-label">PRACTICE COMPLETE</p><div class="w" role="status">' + esc(title) + '</div><div class="d">' + esc(line) + '</div><div class="v-actions"><a class="btn" href="' + base + '/' + mode + '" id="again">Practise again</a><a class="btn ghost" href="' + base + '">Back to the set</a></div></article></div>';
      $('#again').onclick = function (ev) { ev.preventDefault(); vWords(cid, uid, mode); };
    };
    // one recall question: the kind changes with the word, the level and earlier attempts; the answer is remembered as "shown", not "said"
    var askQ = function (x, stage, done, only) {
      var p = (S.vp || {})[x.w] || {}, T = (only && Vo.make(x, only, Object.assign({ free: true }, ctx))) || Vo.task(x, ctx, stage, used, p.f, p.n);
      used[T.form] = (used[T.form] || 0) + 1;
      return { html: '<article class="v-question">' + vqHead(T) + '</article>' + vqBody(T), bind: function () { vqBind(T, ctx, function (ok, info) { Vo.Know.seen(S, x.w, ok, T.form); save(); vqDone(T, ok, info, c, done); }, function () { ctx.mute = true; show(null, askQ(x, stage, done)); }); } };
    };
    var shown = 0, show = function (pct, q) { if (pct == null) pct = shown; shown = pct; v.innerHTML = '<div class="player">' + vTop(base, pct, label) + q.html + '</div>'; q.bind(); };
    if (mode === 'cards') {
      var q = shuffle(ws), i = 0, again = 0, knew = 0, opened = 0, seenAgain = {};
      var card = function () {
        if (i >= q.length) return end('Set finished 🎉', knew + ' marked as known · ' + again + ' to practise again' + (opened ? '' : '. You opened no meanings, so this round gives no XP.'), null, !opened);
        var w = q[i], model = w.w + (w.e ? '. ' + w.e : '');
        v.innerHTML = '<div class="player">' + vTop(base, i / q.length * 100, label) + '<article class="if-vocab-word learn-card"><p class="if-vocab-label">FLASHCARD · '+(i+1)+' / '+q.length+'</p><div class="w">' + esc(w.w) + '</div>' + (w.p ? '<div class="pos">' + esc(w.p) + '</div>' : '') + '<p class="v-card-hint">Recall the meaning before revealing it.</p><button class="if-vocab-audio" id="sy" aria-label="Listen to the word">▶ Listen</button><button class="btn ghost v-reveal" id="vflip" aria-expanded="false" aria-controls="vdef">Show meaning</button><div id="vdef" hidden><div class="d">' + esc(w.d) + '</div>' + (w.e ? '<div class="if-vocab-context">“' + esc(w.e) + '”</div>' : '') + (w.c ? '<div class="patt"><b>' + esc(w.c) + '</b>' + (w.ce ? '<span>' + esc(w.ce) + '</span>' : '') + '</div>' : '') + (vRu(c, w) ? ruChip(vRu(c, w)) : '') + recBox(model,12) + '</div></article><div class="v-actions"><button class="btn ghost" id="vno">Still learning</button><button class="btn" id="vyes">I know it / Next →</button></div></div>';
        var flip=$('#vflip'),def=$('#vdef');
        flip.onclick=function(){opened=1;def.hidden=!def.hidden;flip.setAttribute('aria-expanded',String(!def.hidden));flip.textContent=def.hidden?'Show meaning':'Hide meaning';if(def.hidden)recStop();};
        $('#sy').onclick = function () { say(w.w); }; bindRu(); bindRec(model);
        $('#vno').onclick = function () { recStop(); Vo.Know.unsay(S, w.w); if (!seenAgain[w.w]) { seenAgain[w.w] = 1; again++; q.push(w); } i++; card(); };
        $('#vyes').onclick = function () { recStop(); if (!Vo.Know.mastered(S, w.w)) Vo.Know.say(S, w.w); knew++; i++; card(); };
      };
      return card();
    }
    if (mode === 'learn') {
      var Q = shuffle(ws).slice(0, 12).map(function (w) { return { w: w, need: 2 }; }), total = Q.length * 2, got = 0, miss = 0;
      var nextL = function () {
        var it = Q.shift(); if (!it) return end('All learned 🎉', total / 2 + ' words · ' + miss + ' mistakes', Math.max(0, Math.round((1 - miss / (total + miss)) * 100)));
        show(got / total * 100, askQ(it.w, it.need === 1 ? 2 : 1, function (ok) { if (ok) { got++; it.need--; if (it.need > 0) Q.push(it); else S.vk[it.w.w] = 1; } else { miss++; got -= 2 - it.need; it.need = 2; Q.splice(Math.min(3, Q.length), 0, it); } nextL(); }));
      };
      return nextL();
    }
    if (mode === 'write') {
      var QW = shuffle(ws).slice(0, 10), nW = QW.length, okW = 0, redo = {};
      var nextW = function () {
        var w = QW.shift(); if (!w) return end('Writing finished', okW + ' of ' + nW + ' right first time', Math.round(okW / nW * 100));
        show((nW - QW.length - 1) / nW * 100, askQ(w, 2, function (ok) { if (ok && !redo[w.w]) okW++; if (!ok && !redo[w.w]) { redo[w.w] = 1; QW.push(w); } nextW(); }, 'type'));
      };
      return nextW();
    }
    if (mode === 'match') {
      var six = shuffle(ws).slice(0, 6), left = shuffle(six.map(function (w, k) { return { s: w.w, k: k }; })), right = shuffle(six.map(function (w, k) { return { s: Vo.mask(w.d, w.w), k: k }; })), sel = null, done = 0, tm = setInterval(function () { var el = $('#vtime'); if (!el) return clearInterval(tm); el.textContent = ((Date.now() - V.t0) / 1000).toFixed(1) + ' s'; }, 100);
      v.innerHTML = '<div class="player">' + vTop(base, 0, label) + '<article class="v-question"><p class="if-vocab-label">MATCHING CHALLENGE · <span id="vtime" aria-live="off">0.0 s</span></p><h2 class="qh">Match the pairs.</h2><p class="v-card-hint">Choose a word, then its meaning.</p></article><p id="vmatch-msg" role="status" aria-live="polite">Choose a word to begin.</p><div class="match v-match"><div class="opts" id="ml" role="group" aria-label="Words"><h3>Words</h3>' + left.map(function (x) { return '<button class="opt" aria-pressed="false" data-k="' + x.k + '">' + esc(x.s) + '</button>'; }).join('') + '</div><div class="opts" id="mr" role="group" aria-label="Meanings"><h3>Meanings</h3>' + right.map(function (x) { return '<button class="opt" data-k="' + x.k + '">' + esc(x.s) + '</button>'; }).join('') + '</div></div></div>';
      var pick = function (b, side) {
        if (side === 'l') { $$('#ml .opt').forEach(function (z) { z.classList.remove('sel');z.setAttribute('aria-pressed','false'); }); b.classList.add('sel');b.setAttribute('aria-pressed','true');sel = b;$('#vmatch-msg').textContent='Choose its meaning.';return; }
        if (!sel) return;
        if (sel.dataset.k === b.dataset.k) { sel.classList.remove('sel');sel.setAttribute('aria-pressed','false'); sel.classList.add('gone'); b.classList.add('gone');sel.disabled=true;b.disabled=true;beep(true); sel = null; done++;vProgress(done/six.length*100);$('#vmatch-msg').textContent='Match found! '+done+' of '+six.length+' pairs.'; if (done === six.length) { clearInterval(tm); var s = +((Date.now() - V.t0) / 1000).toFixed(1), o = S.vs[key] = S.vs[key] || {}; var best = !o.match || s < o.match; if (best) o.match = s; end(s + ' seconds', best ? 'Your best time for this set!' : 'Your best: ' + o.match + ' s', null); } }
        else { V.t0 -= 2000; b.classList.add('bad'); beep(false);$('#vmatch-msg').textContent='Not a match. Try again. +2 seconds.'; setTimeout(function () { b.classList.remove('bad'); }, 400); }
      };
      $$('#ml .opt').forEach(function (b) { b.onclick = function () { pick(b, 'l'); }; }); $$('#mr .opt').forEach(function (b) { b.onclick = function () { pick(b, 'r'); }; });
      return;
    }
    if (mode === 'known') {   // words the student marked as known: one question each, no new words
      var QK = shuffle(ws.filter(function (w) { return S.vk[w.w] && !Vo.Know.mastered(S, w.w); })).slice(0, 10), nK = QK.length, okK = 0, back = [];
      if (!nK) return go(base);
      var nextK = function () {
        var w = QK.shift(); if (!w) return end(okK + ' of ' + nK + ' right', back.length ? 'Back in your practice: ' + back.join(', ') : 'You can use every word you marked.', Math.round(okK / nK * 100));
        show((nK - QK.length - 1) / nK * 100, askQ(w, 2, function (ok) { if (ok) okK++; else { delete S.vk[w.w]; save(); back.push(w.w); } nextK(); }));
      };
      return nextK();
    }
    // test
    var QT = shuffle(ws).slice(0, 10), nT = QT.length, okT = 0, k = 0;
    var nextT = function () {
      if (k >= nT) { var sc3 = Math.round(okT / nT * 100), o = S.vs[key] = S.vs[key] || {}; o.test = Math.max(o.test || 0, sc3); return end(sc3 + '%', okT + ' of ' + nT + ' correct' + (sc3 >= 80 ? ' · well done!' : ' · study the set and try again'), sc3); }
      var w = QT[k], kind = k % 4, after = function (ok) { if (ok) okT++; k++; nextT(); };
      if (kind === 3) return show(k / nT * 100, askQ(w, 2, after, 'type'));
      if (kind === 2) { var other = Vo.distract(w, ws, [], 1, { def: true })[0] || shuffle(ws.filter(function (y) { return y.d !== w.d; }))[0], truth = Math.random() < .5 || !other, d = truth ? w.d : other.d;
        return show(k / nT * 100, { html: '<h2 class="qh">True or false?</h2><div class="rule" style="text-align:center"><p style="font-size:19px;margin:0"><b>' + esc(w.w) + '</b> means: ' + esc(Vo.mask(d, truth ? w.w : other.w)) + '</p></div><div class="opts" style="margin-top:14px"><button class="opt" data-k="1">True</button><button class="opt" data-k="0">False</button></div>', bind: function () { $$('.opts .opt').forEach(function (b) { b.onclick = function () { var ok = (b.dataset.k === '1') === truth; $$('.opts .opt').forEach(function (z) { z.disabled = true; }); Vo.Know.seen(S, w.w, ok, 'tf'); save(); b.classList.add(ok ? 'ok' : 'bad'); beep(ok);vFeedback(ok,truth?'True':'False',w.w+' · '+w.d,after); }; }); } }); }
      show(k / nT * 100, askQ(w, 1, after));
    };
    nextT();
  }

  function efCheck(u, g) {   // ten fresh questions each time: the unit's words, then its grammar
    var pool = [], ctx = function () { return { words: u.words, pool: [], unit: u, level: (L0c && L0c.level) || 'B1', n: 2 }; };
    var three = function (x) { var d = IFVocab.distract(x, u.words, [], 2, { def: true }); return shuffle([x].concat(d.length === 2 ? d : shuffle(u.words.filter(function (y) { return y !== x && y.d !== x.d; })).slice(0, 2))); };
    var meaning = function (x) { var o = three(x); return { t: 'mc', q: 'What does “' + x.w + '” mean?', o: o.map(function (y) { return IFVocab.mask(y.d, y.w); }), a: o.indexOf(x), say: x.w, why: x.e || '' }; };
    var item = function (i) {
      if (i === 0) pool = shuffle(u.words);
      var x = pool[i % pool.length];
      if (i < 5) {
        var T = i % 2 ? IFVocab.make(x, 'gap', ctx()) : IFVocab.make(x, 'mean', ctx());
        if (T) return { t: 'mc', q: T.form === 'gap' ? T.q + (T.clue ? ' (' + T.clue + ')' : '') : 'Which word or phrase means: “' + T.q + '”?', o: T.o, a: T.a, why: T.full || x.e || '' };
      }
      if (i < 7) return meaning(x);
      if (i === 7) return { t: 'match', p: shuffle(u.words).slice(0, 4).map(function (y) { return [y.w, mside(y)]; }) };
      return (g && g.ex && g.ex.length ? shuffle(g.ex)[0] : null) || meaning(x);
    };
    return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return function () { return item(i); }; });
  }

  /* ---------- Russian support for A0–A2+: English first, Russian on tap ---------- */
  var ruLevel = function () { return !!(L && L.c && /^(PA1|A0|A1|A2)/.test(L.c.level || '')); };
  var RUQ = [[/^Complete the sentence\.$/, 'Дополните предложение.'], [/^Put the words in order\.$/, 'Расставьте слова по порядку.'], [/^Match the pairs\.$/, 'Соедините пары.'], [/^Say it aloud\.?/, 'Скажите это вслух.'], [/^Listen and choose\.$/, 'Послушайте и выберите.'], [/^What is it\?$/, 'Что это?'], [/^Find the (.+)\.$/, 'Найдите: $1.'], [/^What does “(.+)” mean\?$/, 'Что означает «$1»?'], [/^Which word or phrase means: “(.+)”\?$/, 'Какое слово или фраза подходит к этому значению?'], [/^True or false\?$/i, 'Верно или неверно?']];
  function ruOf(s) { for (var i = 0; i < RUQ.length; i++) if (RUQ[i][0].test(s)) return String(s).replace(RUQ[i][0], RUQ[i][1]); return ''; }
  // the right-hand side of a matching exercise: Russian where it helps, the English definition in IELTS (no translation activities)
  function mside(y) { return (APP === 'ielts' || (L && L.c && /^ielts/.test(L.c.id))) ? (y.d || y.ru) : (y.ru || y.d); }
  function ruChip(text) { return text ? '<p class="ru-tap"><button class="chip" data-ru="' + esc(text) + '">🇷🇺 Show Russian</button></p>' : ''; }
  function bindRu() { $$('[data-ru]').forEach(function (b) { b.onclick = function () { var p = b.parentNode; p.innerHTML = '<span class="ru-shown">🇷🇺 ' + esc(b.dataset.ru).replace(/\n/g, '<br>') + '</span>'; }; }); }
  function ruHint(e) {
    if (!ruLevel() || L.teach) return;
    var q = $('.player .qh'); if (!q) return;
    var txt = e.ru || ruOf(((q.childNodes[0] && q.childNodes[0].textContent) || '').trim()); if (!txt) return;
    q.insertAdjacentHTML('afterend', ruChip(txt)); bindRu();
  }

  /* ---------- Listen → Repeat → Record: the model voice next to the student's own recording ---------- */
  var REC = { ok: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder), mr: null, url: '', to: 0 };
  function recStop() { clearTimeout(REC.to); try { if (REC.mr && REC.mr.state !== 'inactive') REC.mr.stop(); } catch (e) {} }
  function recStart(max, done) {
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      var ch = [], mr = REC.mr = new MediaRecorder(st);
      mr.ondataavailable = function (ev) { if (ev.data && ev.data.size) ch.push(ev.data); };
      mr.onstop = function () { st.getTracks().forEach(function (x) { x.stop(); }); if (REC.url) { try { URL.revokeObjectURL(REC.url); } catch (e) {} } REC.url = ch.length ? URL.createObjectURL(new Blob(ch, { type: mr.mimeType || 'audio/webm' })) : ''; REC.mr = null; done(REC.url); };
      mr.start(); REC.to = setTimeout(recStop, max * 1000);
    }).catch(function () { done(null); });
  }
  function recBox(model, max) {
    return '<div class="lrr" data-max="' + (max || 12) + '"><div class="lrr-steps">' + (model ? '<button class="lrr-b" id="rcL"><b>1</b> 🔊 Listen</button><span class="lrr-b idle"><b>2</b> 🗣 Repeat aloud</span>' : '') +
      (REC.ok ? '<button class="lrr-b rec" id="rcR"><b>' + (model ? 3 : 1) + '</b> 🎙 Record</button>' : '') + '</div>' +
      (REC.ok ? '<div class="lrr-play" id="rcP" hidden><button class="btn ghost sm" id="rcMine">▶ My recording</button>' + (model ? '<button class="btn ghost sm" id="rcModel">🔊 Model</button>' : '') + '<button class="btn ghost sm" id="rcAgain">↺ Record again</button></div><p class="lrr-msg" id="rcM"></p>'
        : '<p class="lrr-msg">Recording is not available in this browser. ' + (model ? 'Listen, then repeat aloud.' : 'Speak aloud for about a minute.') + '</p>') + '</div>';
  }
  function bindRec(model) {
    var box = $('.lrr'); if (!box) return; var max = +box.dataset.max, au = null, R = $('#rcR'), M = $('#rcM'), P = $('#rcP');
    if ($('#rcL')) $('#rcL').onclick = function () { say(model); };
    if (!R) return;
    var start = function () {
      if (REC.mr) return recStop();
      try { speechSynthesis.cancel(); } catch (e) {}
      R.classList.add('on'); R.innerHTML = '⏹ Stop'; M.textContent = 'Recording… speak now.'; P.hidden = true;
      recStart(max, function (url) {
        R.classList.remove('on'); R.innerHTML = '🎙 Record';
        if (url === null) { M.textContent = 'The microphone is blocked. Allow it in your browser settings, or just repeat aloud.'; return; }
        if (!url) { M.textContent = 'Nothing was recorded. Try again.'; return; }
        M.textContent = model ? 'Now compare: play your recording, then the model.' : 'Listen to yourself. Record again if you want a better version.'; P.hidden = false;
      });
    };
    R.onclick = start; $('#rcAgain').onclick = start;
    $('#rcMine').onclick = function () { try { speechSynthesis.cancel(); if (au) au.pause(); au = new Audio(REC.url); au.play(); } catch (e) {} };
    if ($('#rcModel')) $('#rcModel').onclick = function () { if (au) au.pause(); say(model); };
  }
  /* ---------- Say the word: the student says it, the word turns green when it is clear, and listening stops by itself.
     Chrome/Android browsers hear it live; iPhone and the Telegram mini-app record until the student stops speaking
     and the server (/api/stt) writes down what it heard. ---------- */
  var SAY_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var SAY_TG = !!(window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData) || /Telegram/i.test(navigator.userAgent);
  var SAY_SR = (SAY_IOS || SAY_TG) ? null : (window.SpeechRecognition || window.webkitSpeechRecognition);
  function sayTarget(w) { return String(w).split('/')[0].replace(/\(.*?\)/g, ' ').replace(/\b(sb|sth|someone|something)\b/gi, ' ').replace(/^\s*to\s+/i, '').replace(/\s+/g, ' ').trim(); }
  function lev(a, b) { var m = a.length, n = b.length, d = []; for (var i = 0; i <= m; i++) { d[i] = [i]; } for (var j = 1; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  function sayMatch(target, heard) {
    var want = words(target), got = words(heard); if (!want.length || !got.length) return false;
    var hit = want.filter(function (x) { var tol = x.length >= 8 ? 2 : x.length >= 4 ? 1 : 0; return got.some(function (y) { return y === x || lev(x, y) <= tol; }); }).length;
    return hit / want.length >= (want.length > 2 ? 0.75 : 1);
  }
  function sayBox(target) {
    return '<div class="lrr say-it"><div class="lrr-steps"><button class="lrr-b" id="rcL"><b>1</b> 🔊 Listen</button><button class="lrr-b rec" id="rcR"><b>2</b> 🎙 Say it</button></div>' +
      '<p class="lrr-msg" id="rcM">Press <b>Say it</b> and say “' + esc(target) + '”. It turns green when it sounds right.</p>' +
      '<div class="lrr-play" id="rcP" hidden><button class="btn ghost sm" id="rcMine">▶ My voice</button><button class="btn ghost sm" id="rcModel">🔊 Model</button></div></div>';
  }
  function bindSay(target, wEl) {
    var R = $('#rcR'), M = $('#rcM'), P = $('#rcP'), au = null, S = null;
    $('#rcL').onclick = function () { say(target); };
    $('#rcModel').onclick = function () { if (au) au.pause(); say(target); };
    $('#rcMine').onclick = function () { try { speechSynthesis.cancel(); if (au) au.pause(); au = new Audio(REC.url); au.play(); } catch (e) {} };
    function idle(label) { R.classList.remove('on'); R.innerHTML = '<b>2</b> ' + (label || '🎙 Say it'); wEl.classList.remove('listening'); }
    function finish(ok, heard, why) {
      if (!S || S.done) return; S.done = true; var s = S;
      clearTimeout(s.to); try { if (s.sr) s.sr.abort(); } catch (e) {} try { if (s.ac && s.ac.state !== 'closed') s.ac.close().catch(function () {}); } catch (e) {}
      if (s.mr && s.mr.state !== 'inactive') { s.keep = true; try { s.mr.stop(); } catch (e) {} } else if (s.st) s.st.getTracks().forEach(function (x) { x.stop(); });
      idle(ok ? '🎙 Again' : '🎙 Try again');
      wEl.classList.toggle('good', !!ok); wEl.classList.toggle('try', !ok && !why);
      if (ok) { M.innerHTML = '<span class="say-ok">✅ ' + esc(target) + '</span> Great pronunciation!'; try { navigator.vibrate && navigator.vibrate(40); } catch (e) {} }
      else M.innerHTML = why || (heard ? 'I heard “<b>' + esc(heard) + '</b>”. Listen to the model and try again.' : 'I didn’t hear the word. Press <b>Try again</b> and speak a little louder.');
    }
    function check(txt) { if (S && !S.done && sayMatch(target, txt)) finish(true, txt); }
    R.onclick = function () {
      if (S && !S.done) { S.stopNow ? S.stopNow() : finish(false, S.heard); return; }
      try { speechSynthesis.cancel(); } catch (e) {} if (au) au.pause();
      wEl.classList.remove('good', 'try'); wEl.classList.add('listening'); P.hidden = true;
      R.classList.add('on'); R.innerHTML = '<b>2</b> ⏹ Listening…'; M.textContent = 'Say it now…';
      S = { done: false, heard: '' }; var s = S;
      var blocked = SAY_IOS && SAY_TG ? 'Telegram cannot use the microphone. On the iPhone: Settings → Telegram → Microphone on, then try again.' : 'The microphone is blocked. Allow it for this page, then try again.';
      if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { if (!SAY_SR) return finish(false, '', 'Recording is not available here. Listen and repeat aloud.'); }
      var gum = navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ audio: true }) : Promise.resolve(null);
      gum.then(function (st) {
        if (s.done) { if (st) st.getTracks().forEach(function (x) { x.stop(); }); return; }
        s.st = st; var ch = [];
        if (st && window.MediaRecorder) {
          var mr = s.mr = new MediaRecorder(st);
          mr.ondataavailable = function (ev) { if (ev.data && ev.data.size) ch.push(ev.data); };
          mr.onstop = function () {
            st.getTracks().forEach(function (x) { x.stop(); });
            var blob = ch.length ? new Blob(ch, { type: mr.mimeType || 'audio/webm' }) : null;
            if (blob) { if (REC.url) { try { URL.revokeObjectURL(REC.url); } catch (e) {} } REC.url = URL.createObjectURL(blob); P.hidden = false; }
            if (!s.keep && !SAY_SR) send(blob);   // iPhone / Telegram: the server writes down what was said
          };
          mr.start();
        }
        if (SAY_SR) {   // live: green the moment the word is heard
          var r = s.sr = new SAY_SR(); r.lang = 'en-GB'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 5;
          r.onresult = function (ev) { var all = []; for (var i = 0; i < ev.results.length; i++) for (var k = 0; k < ev.results[i].length; k++) { all.push(ev.results[i][k].transcript); } s.heard = ev.results[ev.results.length - 1][0].transcript.trim(); all.forEach(check); };
          r.onerror = function (ev) { if (ev && /not-allowed|service/.test(ev.error)) finish(false, '', blocked); };
          r.onend = function () { if (!s.done) finish(false, s.heard); };
          try { r.start(); } catch (e) { finish(false, ''); }
          s.to = setTimeout(function () { finish(false, s.heard); }, 7000);
          return;
        }
        if (!st) return finish(false, '', 'Recording is not available here. Listen and repeat aloud.');
        // no live recognition: stop by itself once the student has spoken and gone quiet
        s.stopNow = function () { clearTimeout(s.to); try { if (s.ac && s.ac.state !== 'closed') s.ac.close().catch(function () {}); } catch (e) {} if (s.mr && s.mr.state !== 'inactive') s.mr.stop(); };
        try {
          var AC = window.AudioContext || window.webkitAudioContext, ac = s.ac = new AC(), an = ac.createAnalyser(); an.fftSize = 1024;
          ac.createMediaStreamSource(st).connect(an);
          var buf = new Float32Array(an.fftSize), spoke = 0, quiet = 0, t0 = Date.now(), base = 0.012;
          (function tick() {
            if (s.done || ac.state === 'closed' || !s.mr || s.mr.state === 'inactive') return;
            an.getFloatTimeDomainData(buf); var e = 0; for (var i = 0; i < buf.length; i++) e += buf[i] * buf[i]; e = Math.sqrt(e / buf.length);
            if (Date.now() - t0 < 300) base = Math.max(base, e * 1.8);
            if (e > Math.max(0.02, base)) { spoke += 1; quiet = 0; } else if (spoke > 4) quiet += 1;
            if ((spoke > 4 && quiet > 22) || Date.now() - t0 > 6000) return s.stopNow();
            requestAnimationFrame(tick);
          })();
        } catch (e) { s.to = setTimeout(s.stopNow, 3500); }
        s.to = setTimeout(s.stopNow, 6500);
      }).catch(function () { finish(false, '', blocked); });
      function send(blob) {
        if (s.done) return;
        if (!blob || blob.size < 800) return finish(false, '');
        M.textContent = 'Checking…';
        fetch('/api/stt', { method: 'POST', headers: { 'Content-Type': blob.type || 'audio/mp4' }, body: blob })
          .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
          .then(function (d) { var txt = String(d.text || '').trim(); s.heard = txt; if (sayMatch(target, txt)) finish(true, txt); else finish(false, txt); })
          .catch(function () { finish(false, '', 'I couldn’t check the recording just now. Play <b>My voice</b> and compare it with the model.'); });
      }
    };
  }
  function drawLearn() {   // teach mode: the whole set, one card after another, on the projector
    var w = L.l.words[L.card], v = view(), ruTxt = w.ru ? w.ru + (w.rd ? '\n' + w.rd : '') : '';
    recStop();
    v.innerHTML = '<div class="player">' + pTop() + '<div class="learn-card">' + (w.pic ? '<div class="qpic">' + PIC(w.pic, 'pic big') + '</div>' : L.card === 0 ? '<div class="qpic">' + DOODLE(L.c.id, L.u.id, 'doodle lc') + '</div>' : '') +
      '<button class="say" id="sy" aria-label="Listen to the word">🔊</button><div class="w">' + esc(w.w) + '</div>' + (w.p ? '<div class="pos">' + esc(w.p) + '</div>' : '') + '<div class="d">' + esc(w.d) + '</div>' +
      (w.e ? '<div class="e">“' + esc(w.e) + '” <button class="say sm" id="sye" aria-label="Listen to the sentence">🔊</button></div>' : '') +
      (w.c ? '<div class="patt"><b>' + esc(w.c) + '</b>' + (w.ce ? '<span>' + esc(w.ce) + '</span>' : '') + '</div>' : '') +
      (ruTxt ? (ruLevel() || !w.ru ? ruChip(ruTxt) : '<span class="ru">🇷🇺 ' + esc(w.ru) + '</span>') : '') +
      (L.teach || w.pic || L.c.lang ? '' : sayBox(sayTarget(w.w))) + '</div>' +
      '<div class="dots">' + L.l.words.map(function (_, k) { return '<i class="' + (k === L.card ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div style="display:flex;gap:10px;justify-content:center"><button class="btn ghost" id="pv"' + (L.card ? '' : ' disabled') + '>‹</button><button class="btn" id="nx">' + (L.card < L.l.words.length - 1 ? t('next') + ' ›' : 'Practise →') + '</button></div></div>';
    bindTop(); bindRu(); if ($('.say-it')) bindSay(sayTarget(w.w), $('.learn-card .w')); say(w.w);
    $('#sy').onclick = function () { say(w.w); };
    if ($('#sye')) $('#sye').onclick = function () { say(w.e); };
    $('#pv').onclick = function () { recStop(); L.card--; drawStep(); };
    $('#nx').onclick = function () { recStop(); if (L.card < L.l.words.length - 1) { L.card++; drawStep(); } else { L.i++; drawStep(); } };
  }
  /* ---------- vocabulary practice (26 Dec 2026): one player for every course ----------
     Which word, when and how: app/vocab-engine.js. New sentences, situations and pictures: app/vocab-bank.js.
     Here: the screens. The place in a lesson is kept on this device, per account, so a student can close Telegram and carry on. */
  function vCtx(c, u, words) {
    var all = words.slice(), bank = (window.IFVocabBank || {})[c.id + '/' + u.id] || {};
    try { wordsOf(u).forEach(function (w) { if (all.indexOf(w) < 0) all.push(w); }); } catch (e) {}
    return { words: all, pool: otherWords(c, u), unit: u, level: c.level, lang: c.lang || '', bank: function (w) { return bank[w.w]; } };
  }
  function vRu(c, w) { return w.ru && !/^C/.test(c.level || '') && !/ielts/.test(c.id) ? w.ru + (w.rd ? '\n' + w.rd : '') : ''; }
  function vVoice(w, c) { return w.pic || (c && c.lang) ? w.w : sayTarget(w.w); }   // the same line as on the introduction, so no new recording is needed
  function vqHead(T) {
    return '<p class="if-vocab-label">' + T.label + '</p>' + (T.pic ? '<div class="qpic">' + IFX_PIC(T.pic, 'pic big', T.alt) + '</div>' : '') +
      '<h2 class="qh" tabindex="-1">' + esc(T.q).replace('_____', '<span class="v-gap" role="img" aria-label="gap"></span>') + '</h2>' +
      (T.lines ? '<div class="v-talk">' + T.lines.map(function (x) { return '<p><b>' + esc(x[0]) + '</b><span>' + esc(x[1]).replace('_____', '<span class="v-gap" role="img" aria-label="gap"></span>') + '</span></p>'; }).join('') + '</div>' : '') +
      (T.audio ? '<button class="btn v-play" id="vplay">▶ Listen</button>' : '') +
      (T.clue ? '<p class="v-clue"><span>Meaning</span> ' + esc(T.clue) + '</p>' : '') + (T.ctx ? '<p class="v-clue"><span>Example</span> ' + esc(T.ctx).replace('_____', '<span class="v-gap" role="img" aria-label="gap"></span>') + '</p>' : '') +
      (T.note ? '<p class="v-card-hint">' + esc(T.note) + '</p>' : '');
  }
  function vqBody(T) {
    if (T.kind === 'mc') return '<div class="opts" role="group" aria-label="Answers">' + T.o.map(function (o, k) { return '<button class="opt" data-k="' + k + '">' + esc(o) + '</button>'; }).join('') + '</div>' + (T.audio ? '<button class="v-quiet" id="vmute">I can’t listen now</button>' : '');
    if (T.kind === 'pics') return '<div class="opts pics" role="group" aria-label="Pictures">' + T.o.map(function (o, k) { return '<button class="opt" data-k="' + k + '" aria-label="Picture ' + (k + 1) + ': ' + esc(T.alts[k]) + '">' + IFX_PIC(o, 'pic', '') + '</button>'; }).join('') + '</div>' + (T.audio ? '<button class="v-quiet" id="vmute">I can’t listen now</button>' : '');
    if (T.kind === 'build') return '<div class="v-build ' + T.mode + '"><div class="v-line" id="vline" role="group" aria-label="Your answer"></div><div class="v-bank" id="vbank" role="group" aria-label="' + (T.mode === 'letters' ? 'Letters' : 'Words') + '"></div></div><div class="v-actions"><button class="btn" id="vck" disabled>Check</button><button class="btn ghost" id="vdk">I don’t know</button></div>';
    return '<label class="v-answer-label" for="gi">Your answer</label><input class="v-answer" id="gi" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" inputmode="text" enterkeyhint="done" placeholder="Type here"><p class="v-hint" id="vhint" role="status"></p><div class="v-actions"><button class="btn" id="vck">Check</button><button class="btn ghost" id="vdk">I don’t know</button></div>' + (T.first ? '<button class="v-quiet" id="vfirst">Show the first letters</button>' : '');
  }
  /* onAnswer(ok, {chosen}) is called once. onMute: the student cannot listen now, so the same word is asked another way. */
  function vqBind(T, ctx, onAnswer, onMute) {
    var done = false, fin = function (ok, info) { if (done) return; done = true; $$('.player .opt, .player .v-tile, #vck, #vdk, #vmute, #vfirst').forEach(function (b) { b.disabled = true; }); ['#vmute', '#vfirst'].forEach(function (q) { if ($(q)) $(q).hidden = true; }); beep(ok); onAnswer(ok, info || {}); };
    if ($('#vplay')) { var line = vVoice(T.w, ctx.lang ? { lang: ctx.lang } : null); $('#vplay').onclick = function () { say(line); }; setTimeout(function () { if (!done && $('#vplay')) say(line); }, 300); }
    if ($('#vmute')) $('#vmute').onclick = function () { if (done) return; done = true; try { speechSynthesis.cancel(); } catch (e) {} onMute(); };
    $$('.player .opt').forEach(function (b) { b.onclick = function () { var k = +b.dataset.k, ok = k === T.a, all = $$('.player .opt'); all[T.a].classList.add('ok'); if (!ok) b.classList.add('bad'); all.forEach(function (x, i) { if (i === T.a) x.setAttribute('aria-label', (x.getAttribute('aria-label') || x.textContent) + ', correct answer'); }); fin(ok, { chosen: ok ? null : T.words[k] }); }; });
    if (T.kind === 'build') {
      var pick = [], full = T.answer.length, sep = T.mode === 'letters' ? '' : ' ';
      var paint = function () {
        var html = '', k = 0, slot = function (i) { return pick[i] != null ? '<button class="v-tile in" data-p="' + i + '" aria-label="' + esc(T.tiles[pick[i]]) + ', place ' + (i + 1) + '. Press to take it back">' + esc(T.tiles[pick[i]]) + '</button>' : '<span class="v-slot"></span>'; };
        if (T.mode === 'letters') T.sizes.forEach(function (n) { html += '<span class="v-word">'; for (var j = 0; j < n; j++) html += slot(k++); html += '</span>'; }); else for (; k < full; k++) html += slot(k);
        $('#vline').innerHTML = html;
        $('#vbank').innerHTML = T.tiles.map(function (x, i) { return '<button class="v-tile" data-b="' + i + '"' + (pick.indexOf(i) >= 0 ? ' disabled' : '') + '>' + esc(x) + '</button>'; }).join('');
        $('#vck').disabled = pick.length !== full;
        $$('[data-b]').forEach(function (b) { b.onclick = function () { if (done || pick.length >= full) return; pick.push(+b.dataset.b); paint(); var n = pick.length === full ? $('#vck') : $('#vbank .v-tile:not([disabled])'); if (n) n.focus({ preventScroll: true }); }; });
        $$('[data-p]').forEach(function (b) { b.onclick = function () { if (done) return; pick.splice(+b.dataset.p, 1); paint(); }; });
      };
      paint();
      $('#vck').onclick = function () { var got = pick.map(function (i) { return T.tiles[i]; }).join(sep), ok = norm(got) === norm(T.answer.join(sep)); $('#vline').classList.add(ok ? 'ok' : 'bad'); fin(ok, { typed: got }); };
      $('#vdk').onclick = function () { fin(false, { skip: true }); };
    }
    if (T.kind === 'type') {
      var gi = $('#gi'), near = 0, check = function () {
        if (done) return; if (!gi.value.trim()) return gi.focus(); var r = IFVocab.typed(T, gi.value);
        if (r === 'near' && !near) { near = 1; $('#vhint').textContent = 'Almost! Check the spelling: one letter is not right.'; gi.focus(); return; }
        gi.disabled = true; gi.classList.add(r === 'ok' ? 'ok' : 'bad'); fin(r === 'ok', { typed: gi.value });
      };
      gi.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); check(); } };
      $('#vck').onclick = check; $('#vdk').onclick = function () { gi.disabled = true; gi.classList.add('bad'); fin(false, { skip: true }); };
      if ($('#vfirst')) $('#vfirst').onclick = function () { $('#vhint').textContent = T.first; this.hidden = true; gi.focus(); };
    }
  }
  /* after the answer: the word, what it means, the whole sentence, and why the chosen answer is not right */
  function vqDone(T, ok, info, c, next, extra) {
    var w = T.w, ru = vRu(c, w), box = $('#v-response'), spoken = !w.pic && !c.lang, ch = info.chosen;
    if (!box) { box = document.createElement('div'); box.id = 'v-response'; $('.player').appendChild(box); }
    box.className = 'v-response ' + (ok ? 'ok' : 'bad');
    var full = T.lines && typeof T.full === 'object' ? T.full.map(function (x) { return '<b>' + esc(x[0]) + ':</b> ' + esc(x[1]); }).join('<br>') : T.full ? '“' + esc(T.full) + '”' : w.e ? '“' + esc(w.e) + '”' : '';
    box.innerHTML = '<div role="status" aria-live="polite"><strong>' + (ok ? '✓ Correct!' : info.skip ? 'Here is the answer' : '✗ Not quite') + '</strong>' +
      '<p class="v-ans"><b>' + esc(w.w) + '</b>' + (w.p && w.p !== 'word' ? ' <i>' + esc(w.p) + '</i>' : '') + ' <button class="if-vocab-audio" id="vsay" aria-label="Listen to the word">▶ Listen</button></p><p>' + esc(w.d) + '</p>' + (full ? '<p class="v-full">' + full + '</p>' : '') +
      (ch ? '<p class="v-why">You chose <b>' + esc(ch.w) + '</b>' + (ch.d ? ': ' + esc(ch.d) : '') + '.</p>' : info.typed && !ok ? '<p class="v-why">You wrote <b>' + esc(info.typed) + '</b>.</p>' : '') + (extra ? '<p class="v-why">' + esc(extra) + '</p>' : '') + '</div>' +
      (ru ? ruChip(ru) : '') + (spoken ? '<button class="v-quiet" id="vtalk" aria-expanded="false">🎙 Say it aloud (optional)</button><div id="vtalkbox"></div>' : '') +
      '<button id="vnext" class="btn ' + (ok ? 'ok' : 'bad') + '">Continue →</button>';
    bindRu(); $('#vsay').onclick = function () { say(vVoice(w, c)); };
    if ($('#vtalk')) $('#vtalk').onclick = function () { this.hidden = true; $('#vtalkbox').innerHTML = sayBox(sayTarget(w.w)); bindSay(sayTarget(w.w), $('.v-ans b')); };
    $('#vnext').onclick = function () { this.disabled = true; recStop(); try { speechSynthesis.cancel(); } catch (e) {} next(ok); };
    $('#vnext').focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest' });
  }

  function vfWho() { return ME && ME.user && ME.user.id ? 'u' + IFVocab.hash(ME.user.id).toString(36) : 'guest'; }
  function vfSave() { try { L.vf.at = Date.now(); localStorage.setItem(L.rk, JSON.stringify(L.vf)); } catch (e) {} }
  function vfOpen(c, u, ui, l, fresh) {
    if (!meLoaded) { view().innerHTML = '<p style="text-align:center;margin-top:40px">Loading…</p>'; return; }   // the saved place belongs to the account
    var Run = IFVocab.Run, rk = 'ifx.vrun.' + vfWho() + '.' + key3(c.id, u.id, l.id), R = null, kid = IFVocab.level(c.level) === 'kid';
    if (!fresh) try { R = JSON.parse(localStorage.getItem(rk)); } catch (e) {}
    var again = Run.ok(R, l.words);
    if (!again) R = Run.start(l.words, { size: kid ? 3 : 4, mix: isDone(c.id, u.id, l.id) });
    else if (R.q[R.i].a) Run.next(R);   // closed after the answer, before Continue
    L = { t0: Date.now(), c: c, u: u, ui: ui, l: l, items: [{}], i: 0, total: 0, right: 0, tried: {}, card: 0, teach: false, vf: R, rk: rk, ctx: vCtx(c, u, l.words), note: again && R.i > 0 ? 'resume' : '' };
    if (R.mute) L.ctx.mute = true;
    vfSave(); vfDraw();
  }
  function vfDraw() {
    var R = L.vf, it = IFVocab.Run.now(R); recStop();
    if (!it || R.over) { L.right = R.right; L.total = R.total; try { localStorage.removeItem(L.rk); } catch (e) {} return finish(); }
    if (it.k === 'new') vfIntro(it); else vfAsk(it);
    window.scrollTo(0, 0);
  }
  // a small line above the task: undo after "I know it", or "start again" after a resume
  function vfNote() {
    var R = L.vf, w = IFVocab.Run.canUndo(R) && L.l.words[R.undo.w];
    if (w) return '<div class="v-note" role="status"><span>“' + esc(w.w) + '” is marked as known. You will get one quick check later.</span><button id="vundo">Undo</button></div>';
    return L.note === 'resume' ? '<div class="v-note" role="status"><span>You are back where you stopped.</span><button id="vfresh">Start again</button></div>' : '';
  }
  function vfBindNote() {
    if ($('#vundo')) $('#vundo').onclick = function () { var w = L.l.words[L.vf.undo.w]; if (!L.vf.undo.had) IFVocab.Know.unsay(S, w.w); else if (S.vself) delete S.vself[w.w]; IFVocab.Run.undo(L.vf); save(); vfSave(); vfDraw(); };
    if ($('#vfresh')) $('#vfresh').onclick = function () { vfOpen(L.c, L.u, L.ui, L.l, true); };
    L.note = '';
  }
  function vfIntro(it) {
    var w = L.l.words[it.w], c = L.c, R = L.vf, Run = IFVocab.Run, v = view(), bank = L.ctx.bank(w) || {}, pic = bank.pic || w.pic, speech = !w.pic && !c.lang, ru = vRu(c, w);
    var no = R.q.slice(0, R.i + 1).filter(function (x) { return x.k === 'new'; }).length;
    L.items = [{ k: 'learn' }];
    v.innerHTML = '<div class="player if-vocab-player">' + pTop() + vfNote() +
      '<article class="if-vocab-word learn-card"><p class="if-vocab-label">NEW WORD · ' + no + ' / ' + L.l.words.length + '</p>' + (pic ? '<div class="qpic">' + IFX_PIC(pic, 'pic big') + '</div>' : '') +
      '<div class="if-vocab-wordhead"><div class="w" tabindex="-1">' + esc(w.w) + '</div>' + (speech ? '' : '<button class="if-vocab-audio" id="sy" aria-label="Listen to the word">▶ Listen</button>') + '</div>' +
      (w.p && w.p !== 'word' ? '<div class="pos">' + esc(w.p) + '</div>' : '') + '<div class="d">' + esc(w.d) + '</div>' +
      (w.e ? '<div class="if-vocab-context"><span class="if-vocab-label">IN CONTEXT</span><p>“' + esc(w.e) + '”</p><button class="if-vocab-example" id="sye" aria-label="Listen to example sentence">▶ Listen to example</button></div>' : '') +
      (w.c ? '<div class="patt"><b>' + esc(w.c) + '</b>' + (w.ce && c.lang ? '<span>' + esc(w.ce) + '</span>' : '') + '</div>' : '') +   // the second example is kept for the practice
      (ru ? ruChip(ru) : '') + (speech ? sayBox(sayTarget(w.w)) : '') + '</article>' +
      '<div class="if-vocab-action two"><button class="btn ghost" id="vknow">I know it / Next →</button><button class="btn" id="nx">Practise this word</button></div><p class="v-card-hint v-center">You will practise it soon, mixed with other words.</p></div>';
    bindTop(); bindRu(); vfBindNote();
    if ($('.say-it')) bindSay(sayTarget(w.w), $('.learn-card .w'));
    if ($('#sy')) $('#sy').onclick = function () { say(w.w); };
    if ($('#sye')) $('#sye').onclick = function () { say(w.e); };
    var leave = function (f) { return function () { recStop(); try { speechSynthesis.cancel(); } catch (e) {} f(); save(); vfSave(); vfDraw(); }; };
    $('#nx').onclick = leave(function () { Run.learn(R); });
    // Said, not shown: no XP, no streak, no score. One quick check at the end of the lesson decides.
    $('#vknow').onclick = leave(function () { var had = !!(S.vk || {})[w.w]; if (!IFVocab.Know.mastered(S, w.w)) IFVocab.Know.say(S, w.w); Run.know(R); R.undo.had = had; });
  }
  function vfAsk(it) {
    var w = L.l.words[it.w], R = L.vf, p = (S.vp || {})[w.w] || {}, v = view();
    var T = IFVocab.task(w, L.ctx, it.r === 1 ? 1 : 2, R.used, R.last[it.w] || p.f, p.n);
    L.items = [{ k: 'ex', e: { t: 'mc', q: T.q + (T.clue ? ' (' + T.clue + ')' : ''), o: T.o || [w.w], a: T.a || 0 } }];   // what "Report a problem" sends
    v.innerHTML = '<div class="player if-vocab-player" data-form="' + T.form + '">' + pTop() + vfNote() + (it.r === 'k' ? '<p class="v-tag">Quick check · you marked this word as known</p>' : it.r === 'x' ? '<p class="v-tag">One more try</p>' : '') +
      '<article class="v-question">' + vqHead(T) + '</article>' + vqBody(T) + '</div>';
    bindTop(); vfBindNote();
    vqBind(T, L.ctx, function (ok, info) {
      var said = it.r === 'k', first = IFVocab.Run.answer(R, ok, T.form);
      if (first) IFVocab.Know.seen(S, w.w, ok, T.form);
      save(); vfSave(); if ($('#vundo')) $('.v-note').remove();
      vqDone(T, ok, info, L.c, function () { IFVocab.Run.next(R); vfSave(); vfDraw(); }, !ok && said ? 'We put this word back in your practice.' : !ok && it.r !== 'x' ? 'You will see this word again soon.' : '');
    }, function () { L.ctx.mute = true; R.mute = 1; vfSave(); vfDraw(); });
    var h = $('.v-question .qh'); if (h && T.kind !== 'type') h.focus({ preventScroll: true });
  }
  function vfSummary() {
    var R = L.vf, K = IFVocab.Know, ws = L.l.words, box = view().querySelector('.done-box'); if (!box) return;
    var row = function (w, i) { return '<li><span><b>' + esc(w.w) + '</b><small>' + esc(w.d) + '</small></span><em class="' + (R.miss[i] ? 'weak' : 'good') + '">' + (R.miss[i] ? 'Practise again' : K.mastered(S, w.w) ? '★ Mastered' : K.self(S, w.w) ? 'You said you know it' : 'Learning') + '</em>' + (K.self(S, w.w) ? '<button class="v-quiet" data-back="' + i + '">Put back</button>' : '') + '</li>'; };
    box.insertAdjacentHTML('beforeend', '<section class="v-sum"><h3>Your words</h3><ul>' + ws.map(row).join('') + '</ul><p><a class="btn ghost sm" href="#/lesson/' + L.c.id + '/' + L.u.id + '/' + L.l.id + '" id="vagain">Practise this set again</a> <a class="btn ghost sm" href="#/words/' + L.c.id + '/' + encodeURIComponent(L.u.id) + '">All words of this unit</a></p></section>');
    $$('[data-back]').forEach(function (b) { b.onclick = function () { var w = ws[+b.dataset.back]; K.unsay(S, w.w); save(); b.previousElementSibling.textContent = 'Learning'; b.remove(); }; });
    var c = L.c, u = L.u, ui = L.ui, l = L.l; $('#vagain').onclick = function (e) { e.preventDefault(); document.body.classList.add('in-lesson', 'if-vocab-study'); vfOpen(c, u, ui, l, true); };
  }
  function drawTalk() {
    var u = L.u, qs = u.talk && u.talk.length ? u.talk : ['Talk for about a minute about this topic: “' + u.title + '”. Give your own examples.', 'Then tell a short story or give your opinion using the new words.'];
    var ws = shuffle(u.words || []).slice(0, 8), ru = ruLevel() ? 'Говорите около минуты. Используйте не меньше пяти слов из списка. Запишите себя и послушайте.' : '';
    view().innerHTML = '<div class="player">' + pTop() + '<h2 class="qh">Speaking task</h2><div class="rule talk"><p>Prepare for 30 seconds, then speak for about a minute. Use at least <b>five</b> of the words below.</p>' + ruChip(ru) + '<ol>' + qs.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol><p class="talk-w">' + ws.map(function (w) { return '<button class="chip" data-say="' + esc(w.w) + '">🔊 ' + esc(w.w) + '</button>'; }).join('') + '</p>' + (L.teach ? '' : recBox('', 90)) + '</div><p style="text-align:center;margin-top:18px"><button class="btn" id="nx">I have done it →</button></p></div>';
    bindTop(); bindRu(); bindRec('');
    $$('[data-say]').forEach(function (b) { b.onclick = function () { say(b.dataset.say); }; });
    $('#nx').onclick = function () { recStop(); L.i++; drawStep(); };
  }

  /* Learner information architecture: presentation-only. Existing lesson keys, account API,
     enrollment and lock checks remain authoritative. Staff retain the original navigation. */
  function focused() { return meLoaded && !S.teacher && !access().staff && !access().teacher && APP !== 'lang'; }
  function focusKind() {
    if (youngLearner()) { var hasExam=mine().some(function(k){return k==='pet'||k==='ket';}), hasKids=mine().some(function(k){return /^(yl:|maths$)/.test(k);}); return hasExam&&(APP==='ielts'||!hasKids)?'ielts':'kids'; }
    if (APP === 'kids') return 'kids';
    if (APP === 'ielts') return 'ielts';
    if (APP === 'be') return 'ge';
    if (APP === 'ge') return 'ge';
    if (mine().indexOf('ielts') >= 0 && !mine().some(function(k){return /^(ge:|be:|book:)/.test(k);})) return 'ielts';
    return mine().length ? 'ge' : '';
  }
  function focusText(en,ru,kk) { return lang === 'ru' ? ru : lang === 'kk' ? kk : en; }
  function focusLabel(k) { return {home:focusText('Learn','Учёба','Оқу'),practice:focusText('Practice','Практика','Жаттығу'),progress:focusText('Progress','Прогресс','Ілгерілеу'),account:focusText('Account','Аккаунт','Аккаунт')}[k]; }
  function focusNavMarkup() {
    return [['home','home','#/'],['practice','games','#/practice'],['progress','courses','#/progress'],['account','apps','/me/#/']].map(function(n){
      return '<a href="'+n[2]+'" data-k="'+n[0]+'"><i>'+IFXPath.nav(n[1])+'</i>'+focusLabel(n[0])+'</a>';
    }).join('');
  }
  function focusBelongs(c,kind) {
    if(!c || c.daily) return false;
    if(kind==='kids') return c.track==='kids' && !/^(ket|pet)$/.test(c.id);
    if(kind==='ielts') return c.track==='exam' || c.id==='cvi-ielts' || /^(ket|pet|ielts)$/.test(c.id);
    return (c.track==='general'||c.track==='business') && !/^(yl-|maths$|ket|pet)/.test(c.id);
  }
  function focusAssigned(kind) {
    var keys=mine(), plans=keys.map(planOf), picked=plans.map(function(p){
      // A0 has no canonical ge-a0; use the existing A0 book, not a made-up course.
      return p.course || (p.key==='ge:A0' ? BY['ef-a0'] : null);
    }).filter(function(c,i,arr){return focusBelongs(c,kind)&&!ownLocked(c)&&arr.indexOf(c)===i;});
    if(kind==='ielts'&&keys.indexOf('pet')>=0&&BY['pet-teens']&&!ownLocked(BY['pet-teens'])&&picked.indexOf(BY['pet-teens'])<0)picked.push(BY['pet-teens']);
    // Prefer original GE over a companion book; retain an explicitly selected or previously studied book.
    picked.sort(function(a,b){var pa=plans.find(function(p){return p.course===a;}),pb=plans.find(function(p){return p.course===b;});return (pb&&pb.key===S.active?100:0)-(pa&&pa.key===S.active?100:0) || (courseStats(b).d>0?10:0)-(courseStats(a).d>0?10:0) || (/^ge-/.test(b.id)?1:0)-(/^ge-/.test(a.id)?1:0);});
    if(APP==='be') picked=picked.filter(function(c){return c.track==='business';});
    return picked;
  }
  function focusCard(c) {
    var name=c.title;
    var s=courseStats(c);
    return catalogueCard(c, '<a class="focus-course" href="#/course/'+esc(c.id)+'"><span class="focus-book">'+esc(c.level||'IF')+'</span><span><strong>'+esc(name)+'</strong><small>'+s.d+' / '+s.n+' '+focusText('lessons','уроков','сабақ')+'</small></span><b>›</b></a>');
  }
  function focusHeader(kind,title,sub) {
    view().classList.add('if-learner-home','if-focus'); view().dataset.learner=kind==='kids'?'child':kind==='ielts'?'exam':'general';
    return '<div class="focus-heading"><p>IF ACADEMY / '+esc(kind&&APPS[kind]?APPS[kind].name:'IF Learning')+'</p><h1>'+esc(title)+'</h1><div>'+esc(sub)+'</div></div>';
  }
  function focusApps(kind) {
    var options=youngLearner()? ['kids','ielts'].filter(function(k){return k===kind||focusAssigned(k).length;}) : ['ge','kids','ielts'];
    return '<div class="focus-products">'+options.map(function(k){var a=APPS[k];return '<a class="focus-product" data-product="'+k+'" href="'+a.path+'"><span class="focus-product-art">'+({ge:'EN',kids:'ABC',ielts:'9'}[k])+'</span><strong>'+esc(a.name)+'</strong><small>'+esc(a.d)+'</small><span class="focus-arrow">→</span></a>';}).join('')+'</div>';
  }
  function focusHome() {
    setNav('home');var kind=focusKind(),a=access(),picked=focusAssigned(kind),p=picked.find(function(c){return !!nextLesson(c);})||picked[0],nx=p&&nextLesson(p);
    var title=a.name?focusText('Hello, ','Привет, ','Сәлем, ')+a.name.split(' ')[0]+'!':focusText('Your learning journey','Ваш путь обучения','Оқу жолыңыз');
    var h=focusHeader(kind,title,focusText('One step at a time. Learn, speak, apply.','Шаг за шагом: учитесь, говорите, применяйте.','Бір қадамнан: үйреніңіз, сөйлеңіз, қолданыңыз.'));
    if(p){
      var st=courseStats(p),href=nx&&unlocked(nx.ui,p.id)?'#/lesson/'+p.id+'/'+nx.u.id+'/'+nx.l.id:'#/course/'+p.id;
      h+='<div class="focus-hero"><div class="focus-art" aria-hidden="true"><span>'+esc((p.level||'IF').length>4 ? 'IF' : p.level||'IF')+'</span><i></i></div><div><p class="focus-overline">'+esc(p.title)+'</p><h2>'+esc(nx?nx.l.title:focusText('Course complete!','Курс завершён!','Курс аяқталды!'))+'</h2><p>'+esc(nx?nx.u.title:focusText('Review your progress','Проверьте прогресс','Ілгерілеуді қараңыз'))+'</p><div class="focus-meter"><i style="width:'+st.p+'%"></i></div><small>'+st.d+' / '+st.n+' '+focusText('lessons','уроков','сабақ')+'</small><a class="btn gold focus-main" href="'+esc(href)+'">'+esc(nx?focusText('Continue learning','Продолжить учёбу','Оқуды жалғастыру'):focusText('Review course','Повторить курс','Курсты қайталау'))+' →</a></div></div>';
      if(picked.length>1)h+='<details class="focus-disclosure"><summary>'+focusText('Other assigned courses','Другие назначенные курсы','Басқа бекітілген курстар')+'</summary>'+picked.filter(function(c){return c!==p;}).map(focusCard).join('')+'</details>';
    }else if(kind){
      h+='<div class="focus-hero"><div><p class="focus-overline">'+esc(APPS[kind].name)+'</p><h2>'+focusText('Choose your learning plan','Выберите план обучения','Оқу жоспарын таңдаңыз')+'</h2><p>'+focusText('Find your level or browse the courses for this app.','Определите уровень или выберите курс.','Деңгейіңізді анықтаңыз немесе курс таңдаңыз.')+'</p><a class="btn gold focus-main" href="#/courses">'+focusText('Choose a course','Выбрать курс','Курс таңдау')+' →</a></div></div>';
    }else{h+=focusApps(kind);}
    var rooms=(ME&&ME.classes||[]).filter(function(c){return c&&c.id;});
    if(kind)h+='<div class="focus-actions"><a href="'+(rooms.length===1?'/me/#/room/'+encodeURIComponent(rooms[0].id):rooms.length?'/me/#/':'/online/')+'"><strong>'+focusText(rooms.length===1?'Join live lesson':rooms.length?'Live class & homework':'Live classes',rooms.length===1?'Войти на урок':rooms.length?'Уроки и домашние задания':'Онлайн-уроки',rooms.length===1?'Сабаққа қосылу':rooms.length?'Тікелей сабақ және үй жұмысы':'Онлайн сабақтар')+'</strong><small>'+ (rooms.length?focusText('Open your classroom','Открыть кабинет','Сыныпты ашу'):focusText('Explore teacher-led learning','Узнайте об уроках с преподавателем','Мұғаліммен оқу туралы'))+'</small> →</a><a href="#/practice"><strong>'+focusText('Daily practice','Ежедневная практика','Күнделікті жаттығу')+'</strong><small>'+focusText('Review and play','Повторение и игры','Қайталау және ойындар')+'</small> →</a></div>';
    if(kind==='ielts'&&(!youngLearner()||mine().indexOf('ielts')>=0))h+='<a class="focus-link" href="/a/ielts/tips/">💡 IF IELTS EDGE tips →</a>';
    if(!p&&kind==='ge')h+='<p><a href="/a/placement-test/">'+focusText('Not sure? Take a placement test','Не знаете уровень? Пройдите тест','Деңгейіңізді білмейсіз бе? Тест тапсырыңыз')+'</a></p>';
    h+= '<details class="focus-disclosure"><summary>'+focusText('More learning options','Другие возможности','Басқа мүмкіндіктер')+'</summary>' +(kind?'<a class="focus-link" href="#/courses">'+focusText('Course library','Библиотека курсов','Курс кітапханасы')+'</a>':'')+(youngLearner()?(focusAssigned('kids').length&&focusAssigned('ielts').length?focusApps(kind):''):(kind?focusApps(kind):'')+'<a class="focus-link" href="/app/lingo/">IF Lingo →</a>')+'<a class="focus-link" href="/me/#/">'+focusText('My account and settings','Настройки аккаунта','Аккаунт параметрлері')+'</a></details>';
    h+=ownerStrip()+trialHTML()+tasterHTML();
    view().innerHTML=h;
    if(rooms.length&&kind&&a.signed)focusUpcoming(rooms);
  }
  function focusUpcoming(rooms) {
    var hero=$('.focus-hero'), parent=view();
    if(!hero)return;
    fetch('/api/school/me/lessons',{credentials:'same-origin',headers:hdrs()}).then(function(r){return r.ok?r.json():null;}).then(function(d){
      if(!d||!hero.isConnected||!parent.contains(hero)||!Array.isArray(d.lessons))return;
      var now=Date.now();
      var lesson=d.lessons.filter(function(x){var at=Date.parse(x.at);return !x.cancelled&&at>=now&&at-now<=10*60000&&rooms.some(function(c){return String(c.id)===String(x.key||'').split('|')[0];});}).sort(function(a,b){return Date.parse(a.at)-Date.parse(b.at);})[0];
      if(!lesson)return;
      var id=String(lesson.key).split('|')[0],minutes=Math.max(1,Math.ceil((Date.parse(lesson.at)-now)/60000));
      var banner=document.createElement('section');banner.className='focus-live';banner.innerHTML='<div><strong>'+focusText('Your live lesson starts soon','Скоро начнётся урок','Сабақ жақында басталады')+'</strong><small>'+esc(lesson.label||'')+' · '+minutes+' min</small></div><a class="btn gold" href="/me/#/room/'+encodeURIComponent(id)+'">'+focusText('Join lesson','Войти на урок','Сабаққа қосылу')+' →</a>';
      var btn=hero.querySelector('.focus-main');if(btn){btn.classList.remove('gold');btn.classList.add('focus-secondary');}hero.before(banner);
    }).catch(function(){});

  }
  function focusCourses() {
    setNav('home');var kind=focusKind()||'ge',p=focusAssigned(kind),all=COURSES.filter(function(c){return focusBelongs(c,kind)&&!ownLocked(c);});
    if(youngLearner()&&mine().length)all=all.filter(function(c){return p.indexOf(c)>=0;});
    if(APP==='be')all=all.filter(function(c){return c.track==='business';});
    var main=all.filter(function(c){return kind!=='ge'||/^ge-/.test(c.id)||c.track==='business';});
    var rest=catalogueCourses(all.filter(function(c){return main.indexOf(c)<0&&p.indexOf(c)<0;}),all);
    var h=focusHeader(kind,focusText('My courses','Мои курсы','Менің курстарым'),focusText('Start with your assigned course.','Начните с назначенного курса.','Бекітілген курстан бастаңыз.'));
    if(p.length)h+='<div class="focus-list">'+p.map(focusCard).join('')+'</div>';
    if(kind==='ge'&&!youngLearner()) {
      var companions=all.filter(function(c){return c.ef&&p.indexOf(c)>=0;});
      if(companions.length)h+='<p class="note">English File · class companion. Your previous progress is kept.</p>';
    }
    if(main.some(function(c){return p.indexOf(c)<0;}))h+='<details class="focus-disclosure" '+(!p.length?'open':'')+'><summary>'+focusText('Explore courses','Другие курсы','Басқа курстар')+'</summary>'+main.filter(function(c){return p.indexOf(c)<0;}).map(focusCard).join('')+'</details>';
    if(rest.length)h+='<details class="focus-disclosure"><summary>'+focusText('Supplementary books and video lessons','Дополнительные книги и видео','Қосымша кітаптар мен бейне сабақтар')+'</summary>'+rest.map(focusCard).join('')+'</details>';
    h+='<a class="focus-link" href="#/onboard">'+focusText('Change study plan','Изменить план обучения','Оқу жоспарын өзгерту')+'</a>';
    view().innerHTML=h;
  }
  function focusPractice(){
    setNav('practice');var kind=focusKind()||'ge',ps=mine().map(planOf),p=focusAssigned(kind),items=[];
    function add(x){if(x&&x.s!=='archive'&&items.indexOf(x)<0)items.push(x);}
    ps.filter(function(x){return p.indexOf(x.course)>=0;}).forEach(function(x){add(x.voc);add(x.game);add(x.test);});
    var games=curatedGames(kind);
    var h=focusHeader(kind,focusText('Practise and play','Практика и игры','Жаттығу және ойындар'),focusText('Strengthen the English you are learning.','Закрепляйте изученный английский.','Үйренген ағылшын тіліңізді бекітіңіз.'));
    if(items.length)h+='<div class="sec"><h2>'+focusText('For your course','Для вашего курса','Курсыңыз үшін')+'</h2></div><div class="grid">'+items.slice(0,3).map(itemCard).join('')+'</div>';
    if(kind==='ielts'&&(!youngLearner()||mine().indexOf('ielts')>=0))h+='<a class="focus-link" href="/a/ielts/">IELTS Exam Centre →</a><details class="focus-disclosure"><summary>IELTS skill practice and vocabulary</summary><div class="grid">'+IFX_DIR.filter(function(x){return x.s==='ielts'||(x.s==='vocab'&&(x.tags||[]).indexOf('ielts')>=0);}).map(itemCard).join('')+'</div></details>';
    h+='<details class="focus-disclosure"><summary>'+focusText('Games and missions','Игры и миссии','Ойындар мен тапсырмалар')+'</summary>'+gameShelf(games.filter(function(x){return items.indexOf(x)<0;}))+'</details>';
    h+='<a class="focus-link" href="/live/"> '+focusText('Join a class game with a PIN','Присоединиться к игре по PIN','PIN арқылы ойынға қосылу')+' →</a>';
    if(kind==='ge')h+='<a class="focus-link" href="#/vocab">'+focusText('Vocabulary review','Повторение слов','Сөздерді қайталау')+' →</a><a class="focus-link" href="#/grammar">'+focusText('Grammar practice','Практика грамматики','Грамматика жаттығуы')+' →</a>';
    view().innerHTML=h;
  }
  function focusProgress(){
    setNav('progress');var kind=focusKind()||'ge',p=focusAssigned(kind);
    var h=focusHeader(kind,focusText('My progress','Мой прогресс','Менің ілгерілеуім'),focusText('Track what you have completed.','Следите за своими результатами.','Нәтижелеріңізді бақылаңыз.'));
    h+='<div class="focus-metrics"><div><strong>'+S.xp+'</strong><small>XP</small></div><div><strong>'+visibleStreak()+'</strong><small>'+focusText('Day streak','Дней подряд','Күн қатарынан')+'</small></div></div><div class="focus-list">'+p.map(focusCard).join('')+'</div>';
    h+='<a class="focus-link" href="/me/#/activity/me">'+focusText('Study report','Отчёт об учёбе','Оқу есебі')+' →</a>';
    if(kind==='ielts'&&(!youngLearner()||mine().indexOf('ielts')>=0)){
      h+='<section class="if-ielts-progress"><h2>IELTS preparation</h2><p>See skills practice, feedback and mock results separately. Rewards never influence your band.</p><div class="if-reward-grid">'+['Listening','Reading','Speaking','Writing'].map(function(skill){
        return '<a href="/a/ielts/#/progress" class="if-ielts-skill">'+skill+' <span>View progress →</span></a>';
      }).join('')+'</div><a class="focus-link" href="/a/ielts/tips/">Study strategies and tips →</a><a class="focus-link" href="/a/ielts/#/progress">View IELTS reports and full mock results →</a></section>';
    }
    view().innerHTML=h;
  }
  function frame() {
    var a = access();
    var emb = document.body.classList.contains('embed');
    document.body.innerHTML =
      '<header class="top"><div class="top-in"><a class="brand" href="#/"><img src="/brand/if-shield-3d-180.webp" alt=""><span>' + (focused() && focusKind() ? esc(APPS[focusKind()].name) : APP ? esc(APPS[APP].name) : 'IF App') + '<small>IF ACADEMY</small></span></a>' +
      '<label class="srch"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="q" type="search" placeholder="' + esc(t('search')) + '" autocomplete="off" aria-label="Search"></label>' +
      '<div class="stats"><span class="stat" title="' + esc(t('streak')) + '">🔥 <b id="stS">' + visibleStreak() + '</b></span><span class="stat xp" title="XP">⚡ <b id="stX">' + S.xp + '</b></span>' +
      (window.IFVoice ? '<button class="lang" id="vox" title="Voice: British female / male" aria-label="Voice">' + (IFVoice.get() === 'male' ? '👨' : '👩') + '</button>' : '') +
      '<button class="lang" id="lng" aria-label="Language">' + lang.toUpperCase() + '</button>' +
      (a.signed ? '<a class="acct" href="/me/" title="' + esc(a.name) + '">' + esc((a.name || '?').charAt(0).toUpperCase()) + '</a>' : '<a class="btn sm" href="/me/#/login?next=/app/">' + esc(t('signin')) + '</a>') + '</div></div></header>' +
      '<div class="shell"><nav class="side nav" aria-label="Sections">' + (focused() ? focusNavMarkup() : NAV.map(function (n) { return '<a href="#/' + (n[0] === 'home' ? '' : n[0]) + '" data-k="' + n[0] + '"><i>' + (IFXPath.nav(n[0]) || n[1]) + '</i>' + esc(t(n[0])) + '</a>'; }).join('') + (APP ? '<a class="more-link" href="/app/"><i>' + IFXPath.nav('apps') + '</i>All IF apps</a>' : '<a class="more-link" href="#/more" data-k="more"><i>' + IFXPath.nav('apps') + '</i>' + esc(t('more')) + '</a>')) + '</nav><main class="main" id="view"></main></div><div class="toast" id="toast" role="status"></div>';
    document.body.classList.toggle('focused-learner', focused());
    if (emb) document.body.classList.add('embed');
    var q = $('#q'), qt;
    q.oninput = function () { clearTimeout(qt); qt = setTimeout(function () { var v = q.value.trim(); if (v) { if (location.hash.indexOf('#/search') !== 0) history.pushState(null, '', '#/search'); vSearch(v); } }, 180); };
    q.onkeydown = function (e) { if (e.key === 'Enter') { location.hash = '#/search'; vSearch(q.value.trim()); } };
    if ($('#vox')) $('#vox').onclick = function () { var n = IFVoice.toggle(); this.textContent = n === 'male' ? '👨' : '👩'; toast(n === 'male' ? 'British male voice' : 'British female voice'); say(n === 'male' ? 'Hello! This is the British male voice.' : 'Hello! This is the British female voice.'); };
    $('#lng').onclick = function () { lang = { en: 'ru', ru: 'kk', kk: 'en' }[lang]; try { localStorage.setItem('if.lang', lang); } catch (e) {} document.documentElement.lang = lang; frame(); route(); };
  }
  function setNav(k) { if(focused()){if(['courses','course','lesson','onboard','level'].indexOf(k)>=0)k='home';if(['games','grammar','vocab','tests'].indexOf(k)>=0)k='practice';} var yl = !APP && youngLearner(); $$('.nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.k === k); if(a.dataset.k===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current'); if (a.dataset.k === 'ielts') a.hidden = yl; }); var x = $('#stS'); if (x) { x.textContent = visibleStreak(); $('#stX').textContent = S.xp; } }
  var view = function () { return $('#view'); };

  /* ---------- what each person studies: one or more courses and levels (from registration, changeable here) ---------- */
  var STUDY = [
    ['General English', '🌍', [['ge:A1', 'A1'], ['ge:A2', 'A2'], ['ge:B1', 'B1'], ['ge:B2', 'B2'], ['ge:C1', 'C1'], ['ge:C2', 'C2']]],
    ['Business English', '💼', [['be:A2', 'A2'], ['be:B1', 'B1'], ['be:B2', 'B2'], ['be:C1', 'C1']]],
    ['Exams', '🎯', [['ielts', 'IELTS'], ['ket', 'KET (A2 Key)'], ['pet', 'PET (B1 Preliminary)']]],
    ['Young learners (6–12)', '🧸', [['yl:starters', 'Starters'], ['yl:movers', 'Movers'], ['yl:flyers', 'Flyers'], ['maths', 'Maths in English']]],
    ['Coursebooks (up to 2)', '📗', [['book:ef-a0', 'English File Beginner (A0)'], ['book:ef-a1', 'English File Elementary (A1)'], ['book:ef-a2', 'English File Pre-intermediate (A2)'], ['book:ef-b1', 'English File Intermediate (B1)'], ['book:ef-b1p', 'English File Intermediate Plus (B1+)'], ['book:ef-b2', 'English File Upper-intermediate (B2)'], ['book:ef-c1', 'English File Advanced (C1)'], ['book:ef-c2', 'English File Advanced Plus'], ['book:teens-b1', 'English for Teenagers B1–B2'], ['book:teens-b2', 'English for Teenagers B2–C1'], ['book:giu', 'Grammar in Use']]]
  ];
  var SNAME = {}, SICON = {};
  STUDY.forEach(function (g) { g[2].forEach(function (x) { SNAME[x[0]] = /^ge:/.test(x[0]) ? 'General English ' + x[1] : /^be:/.test(x[0]) ? 'Business English ' + x[1] : /^yl:/.test(x[0]) ? x[1] : x[1]; SICON[x[0]] = g[1]; }); });
  SNAME.maths = 'Maths in English'; SICON.maths = '🔢';
  var mine = function () { var all = (S.study || []).filter(function (k) { return SNAME[k]; }), hid = S.hide || [], m = all.filter(function (k) { return hid.indexOf(k) < 0; }); return m.length ? m : all; };   // materials the student switched off stay out
  /* what a study choice opens: its course (if written), its vocabulary, games and tests */
  function planOf(k) {
    var lv = (k.split(':')[1] || '').toUpperCase(), P = { key: k, name: SNAME[k], icon: SICON[k] };
    if (/^ge:/.test(k)) { P.course = BY['ge-' + lv.toLowerCase()]; P.level = lv; P.voc = byId('voc-' + lv.toLowerCase()); P.test = IFX_DIR.filter(function (x) { return x.s === 'tests' && (x.tags || []).indexOf('book') >= 0 && (x.lv || []).indexOf(lv) >= 0; })[0]; }
    else if (/^be:/.test(k)) { P.course = BY['be-' + lv.toLowerCase()]; P.level = lv; P.voc = byId('voc-' + lv.toLowerCase()); }
    else if (k === 'ielts') { P.course = BY.ielts; P.voc = byId('band9'); P.test = byId('ielts-centre'); P.level = 'IELTS'; }
    else if (k === 'ket') { P.course = BY.ket; P.voc = byId('voc-ket'); P.game = byId('ket-quest'); P.test = byId('test-centre'); P.level = 'A2'; }
    else if (k === 'pet') { P.course = BY.pet; P.voc = byId('voc-pet'); P.game = byId('pet-arcade'); P.test = byId('pet-tests'); P.level = 'B1'; }
    else if (/^yl:/.test(k)) { var y = k.split(':')[1]; P.course = BY['yl-' + y]; P.voc = byId('voc-' + y) || byId('yl'); P.game = byId('kids-quest'); P.test = byId(y + '-t'); P.kids = true; }
    else if (k === 'maths') { P.course = BY.maths; P.game = byId('yl-games'); P.kids = true; }
    else if (/^book:/.test(k)) { var bk = k.slice(5), BL = { 'ef-a0': 'A1', 'ef-a1': 'A1', 'ef-a2': 'A2', 'ef-b1': 'B1', 'ef-b1p': 'B1', 'ef-b2': 'B2', 'ef-c1': 'C1', 'ef-c2': 'C2', 'teens-b1': 'B1', 'teens-b2': 'B2', giu: 'B1' }; P.level = BL[bk]; P.book = true;
      if (bk === 'ef-a0') { P.test = byId('ef-a1'); P.voc = byId('voc-a1'); P.game = byId('mind-lab'); }   // Beginner (A0): the Elementary materials until Beginner ones exist
      else if (/^ef-/.test(bk)) { P.test = byId(bk); P.voc = byId('voc-' + bk.slice(3)); P.game = byId('mind-lab'); }
      else if (/^teens-/.test(bk)) { P.test = byId(bk); P.voc = byId(bk === 'teens-b1' ? 'voc-tb1' : 'voc-tb2'); P.game = byId('mafia-live'); }
      else { P.voc = byId('gram-centre'); P.game = byId('mind-lab'); P.test = byId('test-centre'); }
      P.course = BY[bk] || BY['ge-' + (P.level || '').toLowerCase()]; }
    if (!P.game) P.game = IFX_DIR.filter(function (x) { return x.s === 'games' && fitsKey(x, k); })[0];
    return P;
  }
  var byId = function (id) { return IFX_DIR.filter(function (x) { return x.id === id; })[0]; };
  function fitsKey(it, k) {
    var lv = (k.split(':')[1] || '').toUpperCase(), tags = (it.tags || []).join(' ');
    if (/^ge:/.test(k)) return it.tr === 'general' && (!it.lv || !it.lv.length || it.lv.indexOf(lv) >= 0);
    if (/^be:/.test(k)) return it.tr === 'business' || (it.tr === 'general' && (it.lv || []).indexOf(lv) >= 0);
    if (k === 'ielts') return /ielts/.test(tags);
    if (k === 'ket') return /ket/.test(tags) || (it.tr === 'general' && (it.lv || []).indexOf('A2') >= 0 && it.s === 'grammar');
    if (k === 'pet') return /pet/.test(tags) || (!S.cls && it.tr === 'general' && (it.lv || []).indexOf('B1') >= 0 && it.s === 'grammar');   // a PET class sees only PET material
    if (/^yl:|^maths$/.test(k)) return it.tr === 'kids';
    if (/^book:/.test(k)) { var bk = k.slice(5); if (bk === 'ef-a0') bk = 'ef-a1'; return it.id === bk || (bk === 'teens-b1' && it.id === 'voc-tb1') || (bk === 'teens-b2' && it.id === 'voc-tb2') || (/^teens/.test(bk) && /teens/.test(tags) && it.s !== 'tests' && it.s !== 'vocab') || (bk === 'giu' && /gram|giu/.test(it.id)) || (/^ef-/.test(bk) && it.id === 'voc-' + bk.slice(3)); }
    return false;
  }
  /* full view: staff, teachers, or anyone who hasn't chosen goals yet. Everyone else sees only what fits their goals. */
  /* young learner (director, 6 Dec 2026): only children's courses, so no adult Mind Lab, no adult apps or courses */
  function kidOnly() { var m = mine(); return !fullView() && m.length > 0 && m.every(function (k) { return /^(yl:|maths$)/.test(k); }); }
  function fullView() { var a = access(); return a.staff || a.teacher || S.teacher || !mine().length; }
  function addOns() {
    var m = mine(), hasGE = m.some(function (k) { return /^ge:/.test(k); }), hasBE = m.some(function (k) { return /^be:/.test(k); }), hasI = m.indexOf('ielts') >= 0;
    var lvOf = function (k) { var B = { 'ef-b2': 'B2', 'ef-c1': 'C1', 'ef-c2': 'C2', 'teens-b2': 'B2' }; return /^(ge|be):/.test(k) ? k.split(':')[1] : /^book:/.test(k) ? B[k.slice(5)] || '' : ''; };
    var top = m.map(lvOf).filter(function (l) { return /^(B2|C1|C2)$/.test(l); }).sort().pop(), out = [];
    if (top && !hasI) out.push(['ielts', 'IELTS']);
    if ((top || hasI) && !hasBE) out.push(['be:' + (top === 'C1' || top === 'C2' ? 'C1' : 'B2'), 'Business English ' + (top === 'C1' || top === 'C2' ? 'C1' : 'B2')]);
    if (hasI && !hasGE) ['B2', 'C1', 'C2'].forEach(function (l) { out.push(['ge:' + l, 'General English ' + l]); });
    return out;
  }
  function addOnHTML() { var a = addOns(); return a.length ? '<span class="addons">' + a.map(function (x) { return '<button class="addon" data-add="' + x[0] + '">+ ' + esc(x[1]) + '</button>'; }).join('') + '</span>' : ''; }
  function wireAddOns() { $$('[data-add]').forEach(function (b) { b.onclick = function () { var k = b.dataset.add, sel = mine().slice(), courses = sel.filter(function (x) { return !/^book:/.test(x); });
    if (sel.indexOf(k) >= 0) return; if (courses.length >= 3) { toast('Up to 3 courses — remove one first.'); return go('#/onboard'); }
    if (/^ge:/.test(k)) sel = sel.filter(function (x) { return !/^ge:/.test(x); });
    sel.push(k); S.study = sel; save(); saveStudy(sel); toast('Added: ' + SNAME[k]); route(); }; }); }
  function goalBar() { if (S.cls) return '<div class="goalbar">' + (S.own ? '🎚' : '🏫') + ' <span>' + (S.own ? 'Your level' : 'Your class') + ': <b>' + esc(mine().map(function (k) { return SNAME[k]; }).join(' · ')) + '</b></span>' + addOnHTML() + (ME && ME.student ? '<a href="#/level">Change level & materials</a>' : '') + '</div>'; return '<div class="goalbar">🎯 <span>For your goals: <b>' + esc(mine().map(function (k) { return SNAME[k]; }).join(' · ')) + '</b></span>' + addOnHTML() + '<a href="#/onboard">Change goals</a></div>'; }
  function secCount(k) { if (k === 'ielts') return mine().indexOf('ielts') >= 0 ? 1 : 0; var n = IFX_DIR.filter(function (x) { return x.s === k && fits(x); }).length; if (k === 'grammar' || k === 'vocab') n += lessonsOf([k === 'grammar' ? 'grammar' : 'vocab']).filter(function (x) { return myCourses().indexOf(x.c) >= 0; }).length; return n; }
  function focusNav() { if (APP) return; var full = fullView(); $$('a[data-k]').forEach(function (a) { var k = a.dataset && a.dataset.k; if (!k || ['grammar', 'games', 'tests', 'ielts'].indexOf(k) < 0) return; a.style.display = full || secCount(k) ? '' : 'none'; }); }
  function fits(it) { var m = mine(); if (!m.length || S.teacher || it.all) return true;   // all: for every learner, whatever the class or level (chess)
    if (S.cls && it.id === 'placement') return false;   // already placed in a class
    if (S.cls && (it.s === 'tests' || it.s === 'vocab')) {   // class tests and vocabulary: exactly their book / Cambridge level
      var own = { 'book:teens-b1': ['teens-b1', 'voc-tb1'], 'book:teens-b2': ['teens-b2', 'voc-tb2'], 'yl:starters': ['starters-t', 'voc-starters'], 'yl:movers': ['movers-t', 'voc-movers'], 'yl:flyers': ['flyers-t', 'voc-flyers'] };
      var ownIds = [].concat.apply([], Object.keys(own).map(function (k) { return own[k]; })), ex = m.filter(function (k) { return own[k]; }); if (ex.length && ownIds.indexOf(it.id) >= 0) return ex.some(function (k) { return own[k].indexOf(it.id) >= 0; });
    }
    if (S.cls && (it.tags || []).indexOf('book') >= 0 && (it.s === 'tests' || it.s === 'vocab')) {   // coursebook tests and vocabulary: their own coursebook only
      var bk = m.filter(function (k) { return /^book:/.test(k); }); if (bk.length) return bk.some(function (k) { return fitsKey(it, k); });
    }
    return m.some(function (k) { return fitsKey(it, k); }); }
  /* Director's rule, 23 Nov 2026: a student whose level is A0 to B1 sees in Courses exactly the courses of their level:
     General English of the level, the English Files book of the level (their class book if it is one), the PET or KET course when the class studies that exam and, in a teen
     class, the Teens course of the level where one exists. Nothing else is listed. Other levels still open by link. */
  var LOWLV = ['A0', 'A1', 'A2', 'B1'];
  function isTeenClass() {
    if ((S.cls || []).some(function (k) { return /^book:teens-/.test(k); })) return true;
    var books = (ME && ME.books) || [];
    return ((ME && ME.classes) || []).some(function (c) { var b = books.filter(function (x) { return x.id === c.bookId; })[0]; return /teen|подрост/i.test(((b && b.title) || '') + ' ' + (c.label || '')); });
  }
  function levelCourses() {
    var keys = S.cls || []; if (!keys.length || S.teacher || access().staff || access().teacher) return null;
    if (keys.some(function (k) { return /^(yl:|be:|maths$|ielts$)/.test(k); })) return null;
    var BL = { 'ef-a0': 'A0', 'ef-a1': 'A1', 'ef-a2': 'A2', 'ef-b1': 'B1', 'ef-b1p': 'B1', 'ef-b2': 'B2', 'ef-c1': 'C1', 'ef-c2': 'C2', 'teens-b1': 'B1', 'teens-b2': 'B2', giu: 'B1' };
    var lvs = [], add = function (l) { if (l && lvs.indexOf(l) < 0) lvs.push(l); };
    keys.forEach(function (k) { if (/^ge:/.test(k)) add(k.slice(3)); else if (/^book:/.test(k)) add(BL[k.slice(5)]); else if (k === 'pet') add('B1'); else if (k === 'ket') add('A2'); });
    if (keys.indexOf('book:ef-a0') >= 0) lvs = lvs.filter(function (l) { return l !== 'A1' || keys.indexOf('book:ef-a1') >= 0; });   // a Beginner class: A0, not A1 as well
    if (!lvs.length || lvs.some(function (l) { return LOWLV.indexOf(l) < 0; })) return null;
    lvs.sort(function (a, b) { return LOWLV.indexOf(a) - LOWLV.indexOf(b); });
    var teen = !S.own && isTeenClass(), out = [], put = function (id) { var c = BY[id]; if (c && out.indexOf(c) < 0) out.push(c); };
    if (keys.indexOf('pet') >= 0) { put('pet'); put('pet-teens'); }   // director, 29 Nov 2026: a PET or KET student sees the exam course first; 13 Dec 2026: then IF PET Teens B1+
    if (keys.indexOf('ket') >= 0) put('ket');
    lvs.forEach(function (l) {
      var lo = l.toLowerCase(), own = keys.filter(function (k) { return /^book:ef-/.test(k) && BL[k.slice(5)] === l; }).map(function (k) { return k.slice(5); });
      put('ge-' + (l === 'A0' ? 'a1' : lo));
      (own.length ? own : ['ef-' + lo]).forEach(put);
      if (teen) put('teens-' + lo);
    });
    return out;
  }
  function myCourses() {
    var out = []; mine().forEach(function (k) { var c = planOf(k).course; if (c && out.indexOf(c) < 0) out.push(c); });
    if (S.teacher || (!out.length && !S.cls)) COURSES.forEach(function (c) { if (!c.daily && out.indexOf(c) < 0) out.push(c); });
    return out;
  }
  function pickerHTML(sel, kidsFirst) {
    var gs = kidsFirst ? [STUDY[3]].concat(STUDY.slice(0, 3), STUDY.slice(4)) : STUDY;
    return gs.map(function (g) { return '<div class="sg"><h3>' + g[1] + ' ' + esc(g[0]) + '</h3><div class="chips">' + g[2].map(function (x) { return '<button class="chip' + (sel.indexOf(x[0]) >= 0 ? ' on' : '') + '" data-s="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div></div>'; }).join('');
  }
  function vOnboard(step) {
    setNav('home');
    if (S.cls) return go('#/');
    if (step !== 'pick') {
      view().innerHTML = tasterHTML() + trialHTML() + '<div class="onb"><p class="h-eyebrow">IF App</p><h1>Who is learning?</h1><p class="lead">We\'ll show what fits — and keep the rest out of the way.</p><div class="pick">' +
        [['me', '🙋', 'Me', 'Teens and adults: General, Business, IELTS, KET, PET'], ['child', '🧸', 'My child', 'Young Learners (6–12) and Maths in English'], ['teach', '👩‍🏫', 'I am a teacher', 'Use every course in class with Teach mode']].map(function (g) { return '<button data-w="' + g[0] + '"><i>' + g[1] + '</i><span><b>' + g[2] + '</b><span>' + g[3] + '</span></span></button>'; }).join('') + '</div></div>';
      $$('[data-w]').forEach(function (b) { b.onclick = function () { S.who = b.dataset.w; S.teacher = S.who === 'teach'; save(); if (S.teacher) { S.study = S.study && S.study.length ? S.study : []; save(); return go('#/'); } vOnboard('pick'); }; });
      return;
    }
    var sel = (S.study || []).slice(), kid = S.who === 'child';
    /* Director, 24 Nov 2026: a learner first chooses their English level, and the app gives them that level's courses
       and materials (General English + the English Files book of the level). "Choose courses myself" keeps the old picker. */
    if (!kid && !vOnboard.custom && window.IFClass) {
      var LV7 = [['A0', 'Beginner'], ['A1', 'Elementary'], ['A2', 'Pre-intermediate'], ['B1', 'Intermediate'], ['B2', 'Upper-intermediate'], ['C1', 'Advanced'], ['C2', 'Proficiency']];
      view().innerHTML = '<div class="onb lvpage"><p class="h-eyebrow">Step 2 of 2</p><h1>What is your English level?</h1><p class="lead">We will give you the courses and materials of your level. You can change it any time.</p><div class="lvgrid">' +
        LV7.map(function (l) { return '<button class="lvb" data-lv="' + l[0] + '"><b>' + l[0] + '</b><span>' + l[1] + '</span></button>'; }).join('') + '</div>' +
        '<p style="margin-top:22px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn ghost" href="/a/placement-test/index.html">🧭 Not sure? Free placement test</a><button class="btn ghost" id="own">Choose courses myself</button></p></div>';
      $$('[data-lv]').forEach(function (b) { b.onclick = function () { var k = IFClass.forLevel(b.dataset.lv).filter(function (x) { return x !== 'ielts' && SNAME[x]; }); S.study = k; S.active = k[0]; save(); saveStudy(k); if (ME && ME.profile) fetch('/api/school/profile', { method: 'PUT', credentials: 'same-origin', headers: hdrs({ 'Content-Type': 'application/json' }), body: JSON.stringify({ level: b.dataset.lv }) }).catch(function () {}); go('#/'); }; });
      $('#own').onclick = function () { vOnboard.custom = true; vOnboard('pick'); };
      return;
    }
    view().innerHTML = '<div class="onb" style="text-align:left"><p class="h-eyebrow" style="text-align:center">Step 2 of 2</p><h1 style="text-align:center">' + (kid ? 'What should your child study?' : 'What do you want to study?') + '</h1><p class="lead" style="text-align:center">Choose up to <b>3 courses</b> and up to <b>2 coursebooks</b>. You can change them any time.</p><div class="study-pick">' + pickerHTML(sel, kid) + '</div>' +
      '<p style="text-align:center;margin-top:22px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn ghost" href="/a/placement-test/index.html">🧭 Not sure? Placement test</a><button class="btn gold" id="ok">Save →</button></p></div>';
    $$('[data-s]').forEach(function (b) { b.onclick = function () { var k = b.dataset.s, i = sel.indexOf(k), book = /^book:/.test(k);
      if (i < 0 && sel.filter(function (x) { return /^book:/.test(x) === book; }).length >= (book ? 2 : 3)) return toast(book ? 'Up to 2 coursebooks.' : 'Up to 3 courses — untick one first.');
      if (i >= 0) sel.splice(i, 1); else sel.push(k); b.classList.toggle('on', i < 0); }; });
    $('#ok').onclick = function () { if (!sel.length) return toast('Choose at least one.'); S.study = sel; S.active = sel[0]; save(); saveStudy(sel); go('#/'); };
  }
  /* ---------- My level & materials: a class student chooses their own level (or follows the class) and which of
     that level's materials appear in the app. The level is saved on the school record (appLevel), the choice of
     materials on the account (hide). ---------- */
  function vLevel() {
    setNav('home');
    if (!ME || !ME.student || !window.IFClass) { view().innerHTML = '<div class="onb"><h1>My level</h1><p class="lead">Sign in with your IF Academy account to choose your level.</p><p><a class="btn" href="/me/">Sign in</a></p></div>'; return; }
    var cur = S.own || '', clsLv = (function () { var me2 = Object.assign({}, ME, { student: Object.assign({}, ME.student, { appLevel: '' }) }), k = IFClass.keys(me2) || []; for (var i = 0; i < k.length; i++) { if (/^ge:/.test(k[i])) return k[i].slice(3); } return ''; })();
    var LVS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'], all = (S.study || []).filter(function (k) { return SNAME[k]; }), hid = (S.hide || []).slice();
    view().innerHTML = '<div class="onb lvpage" style="text-align:left"><p class="h-eyebrow">My level</p><h1>Level and materials</h1><p class="lead">Choose the level you want to study in the app. Your class stays the same; this only changes what the app shows you.</p>' +
      '<div class="lvgrid"><button class="lvb' + (!cur ? ' on' : '') + '" data-lv=""><b>🏫 My class</b><span>' + (clsLv ? esc(clsLv + ' · ' + IFClass.levelName(clsLv)) : 'Follow my group') + '</span></button>' +
      LVS.map(function (l) { return '<button class="lvb' + (cur === l ? ' on' : '') + '" data-lv="' + l + '"><b>' + l + '</b><span>' + esc(IFClass.levelName(l)) + '</span></button>'; }).join('') + '</div>' +
      '<h3 style="margin-top:26px">Materials</h3><p class="sec-d">Switch off what you don’t want to see. At least one stays on.</p><div class="chips">' +
      all.map(function (k) { return '<button class="chip' + (hid.indexOf(k) < 0 ? ' on' : '') + '" data-mat="' + k + '">' + (SICON[k] || '') + ' ' + esc(SNAME[k]) + '</button>'; }).join('') + '</div>' + addOnHTML() +
      '<p style="margin-top:22px"><a class="btn" href="#/courses">Done →</a></p></div>';
    $$('[data-lv]').forEach(function (b) { b.onclick = function () {
      var lv = b.dataset.lv; if (lv === cur) return;
      $$('[data-lv]').forEach(function (x) { x.disabled = true; }); b.classList.add('busy');
      fetch('/api/school/me/level', { method: 'PUT', credentials: 'same-origin', headers: hdrs({ 'Content-Type': 'application/json' }), body: JSON.stringify({ level: lv }) })
        .then(function (r) { if (!r.ok) throw 0; S.hide = []; return fetch('/api/school/profile', { method: 'PUT', credentials: 'same-origin', headers: hdrs({ 'Content-Type': 'application/json' }), body: JSON.stringify({ hide: [] }) }); })
        .then(function () { return loadMe(); })
        .then(function () { toast(lv ? 'Level: ' + lv + ' ' + IFClass.levelName(lv) : 'Following your class again'); vLevel(); })
        .catch(function () { toast('Could not save. Check the connection and try again.'); vLevel(); });
    }; });
    $$('[data-mat]').forEach(function (b) { b.onclick = function () {
      var k = b.dataset.mat, i = hid.indexOf(k);
      if (i >= 0) hid.splice(i, 1); else { if (all.filter(function (x) { return hid.indexOf(x) < 0; }).length <= 1) return toast('Keep at least one.'); hid.push(k); }
      S.hide = hid.slice(); save(); b.classList.toggle('on', hid.indexOf(k) < 0);
      fetch('/api/school/profile', { method: 'PUT', credentials: 'same-origin', headers: hdrs({ 'Content-Type': 'application/json' }), body: JSON.stringify({ hide: hid }) }).catch(function () {});
    }; });
  }
  function saveStudy(sel) {   // keep the account in step (My account shows the same choices)
    if (!ME || !ME.profile) return;
    fetch('/api/school/profile', { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ study: sel, goals: sel.map(function (k) { return SNAME[k]; }).join(', ') }) }).catch(function () {});
  }

  /* ---------- home ---------- */
  // Home presentation only: leave route, progress, entitlements and teacher mode unchanged.
  function styleLearnerAppHome() {
    if (S.teacher || access().staff) return;
    view().classList.add('if-learner-home');
    view().dataset.learner = youngLearner() ? 'child' : 'general';
  }
  function vHome() {
    setNav('home');
    var a = access();
    if (!mine().length && !S.teacher) return vOnboard();
    var keys = mine(), act = keys.indexOf(S.active) >= 0 ? S.active : keys[0], P = act ? planOf(act) : {};
    var main = P.course || (S.teacher ? COURSES[0] : null), nx = main && nextLesson(main), st = main ? courseStats(main) : { p: 0, d: 0 };
    var goalPct = Math.min(100, Math.round((S.today.d === day() ? S.today.xp : 0) / GOAL_XP * 100));
    var lvPct = P.level && LEVELS.indexOf(P.level) >= 0 ? (function () { var cs = COURSES.filter(function (c) { return c.level === P.level && (c.track === 'general' || c.track === 'business'); }); var n = 0, d = 0; cs.forEach(function (c) { var s2 = courseStats(c); n += s2.n; d += s2.d; }); return n ? Math.round(d / n * 100) : 0; })() : null;
    var nextLv = P.level ? LEVELS[LEVELS.indexOf(P.level) + 1] : null;
    var html = tasterHTML() + trialHTML() + '<div class="page-h"><div><p class="h-eyebrow">' + (S.teacher ? '👩‍🏫 Teacher' : S.who === 'child' ? '🧸 Young learner' : 'IF App') + '</p><h1>' + (a.name ? 'Hi, ' + esc(a.name.split(' ')[0]) + '!' : 'Welcome to IF App') + '</h1></div><a class="chip" href="#/onboard">✎ My courses</a></div>' +
      (keys.length ? '<div class="chips mycourses">' + keys.map(function (k) { return '<button class="chip' + (k === act ? ' on' : '') + '" data-a="' + k + '">' + SICON[k] + ' ' + esc(SNAME[k]) + '</button>'; }).join('') + '</div>' : '') +
      (S.teacher ? '' : myCoursesHTML()) +
      '<div class="hello"><div class="plan">' + (main ? '<p class="h-eyebrow" style="color:var(--gold2)">' + esc(t('yourPlan')) + '</p><h2>' + (nx ? esc(nx.l.title) : 'Course complete! 🎉') + '</h2><p>' + esc(main.title) + (nx ? ' · ' + esc(t('unit')) + ' ' + (nx.ui + 1) + ': ' + esc(nx.u.title) : '') + '</p>' +
        (nx ? '<a class="btn gold" href="#/lesson/' + main.id + '/' + nx.u.id + '/' + nx.l.id + '">' + (st.d ? t('cont') : t('start')) + ' →</a>' : '<a class="btn gold" href="#/courses">Next course →</a>')
        : '<p class="h-eyebrow" style="color:var(--gold2)">' + esc(t('yourPlan')) + '</p><h2>' + esc(P.name || '') + '</h2><p>' + (P.voc ? 'Start with the vocabulary course, then play and test yourself.' : 'Choose a course.') + '</p>' + (P.voc ? '<a class="btn gold" href="' + '#/play/' + P.voc.id + '">' + esc(P.voc.t) + ' →</a>' : '<a class="btn gold" href="#/courses">Courses →</a>')) +
        (lvPct != null ? '<div class="lvbar"><div class="row"><span>' + esc(P.level) + (nextLv ? ' → ' + nextLv : '') + '</span><span>' + lvPct + '%</span></div><div class="bar"><i style="width:' + lvPct + '%"></i></div></div>' : '') + '</div>' +
      '<div class="goal"><div class="ring" style="--p:' + goalPct + '"><b>' + (S.today.d === day() ? S.today.xp : 0) + '<small>/ ' + GOAL_XP + ' XP</small></b></div><div><h3>' + esc(t('dailyGoal')) + '</h3><p style="margin:4px 0 0;color:var(--soft)">🔥 ' + S.streak + ' ' + esc(t('streak')) + ' · ⚡ ' + S.xp + ' XP</p>' +
        '<p style="margin:8px 0 0;font-size:14px;color:var(--soft)">One lesson ≈ 12–15 XP. Two lessons a day keeps your streak alive.</p></div></div></div>' +
      (a.signed && !S.actSeen ? '<div class="artnote" id="actNote" style="background:var(--card);border:2px solid var(--line);border-radius:16px;padding:12px 14px;margin:12px 0">📊 IF Academy now keeps a study report for your account: your time in the IF App and what you finish. Your teachers can see it, and the school can share it with your parents. You can open it from your profile. <a href="/privacy/">Privacy</a> · <a href="#" id="actOk">OK, got it</a></div>' : '') +
      artHomeHTML() +
      '<div class="sec"><h2>Today\'s three steps</h2></div><div class="steps">' +
        step(1, main && nx ? { href: '#/lesson/' + main.id + '/' + nx.u.id + '/' + nx.l.id, t: nx.l.title, d: main.title + ' · ' + TYPE[nx.l.type] } : P.voc ? { href: '#/play/' + P.voc.id, t: P.voc.t, d: 'Next unit' } : null, 'Lesson') +
        step(2, P.voc && main ? { href: '#/play/' + P.voc.id, t: P.voc.t, d: 'Learn 10 new words' } : P.test ? { href: '#/play/' + P.test.id, t: P.test.t, d: 'Check your progress' } : null, 'Words') +
        step(3, P.game ? { href: '#/play/' + P.game.id, t: P.game.t, d: 'Play to review' } : null, 'Game') +
      '</div>' +
      (S.teacher || a.teacher ? teacherBox(a) : '') +
      (S.teacher ? '<div class="sec"><h2>' + esc(t('forYou')) + '</h2><a href="#/courses">' + esc(t('all')) + ' →</a></div><div class="grid">' + myCourses().slice(0, 6).map(courseCard).join('') + '</div>' : '');
    if (!S.teacher && addOns().length) html += '<div class="goalbar" style="margin-top:18px">✨ <span>Ready for more?</span>' + addOnHTML() + '</div>';
    view().innerHTML = html;
    styleLearnerAppHome();
    $$('[data-a]').forEach(function (b) { b.onclick = function () { S.active = b.dataset.a; save(); vHome(); }; });
    var ok = $('#actOk'); if (ok) ok.onclick = function (e) { e.preventDefault(); S.actSeen = 1; save(); var n = $('#actNote'); if (n) n.remove(); };
  }
  /* Director, 24 Nov 2026: a student's home starts with their own courses ("Students should not see all these on the
     first page of their app as it overwhelms them"). The other IF apps are listed at the bottom, small. */
  function myCoursesHTML() {
    var cs = levelCourses() || myCourses(), tb = teensCards(); if (!cs.length && !tb) return '';   // the same list as the Courses tab
    return '<div class="sec"><h2>My courses</h2><a href="#/courses">' + esc(t('all')) + ' →</a></div><div class="grid">' + tb + cs.slice(0, tb ? 5 : 6).map(courseCard).join('') + '</div>';
  }
  /* English for Teenagers B1–B2 / B2–C1 (director, 8 Dec 2026): the class book's lessons and slides live in IF Online Classroom,
     its tests and words here — a student who chose it sees it in My courses. */
  function teensCards() {
    var T = { 'book:teens-b1': ['b-teens-b1', 'English for Teenagers B1–B2', 'B1', 'voc-tb1', 'teens-b1'], 'book:teens-b2': ['b-teens-b2', 'English for Teenagers B2–C1', 'B2', 'voc-tb2', 'teens-b2'] };
    return mine().filter(function (k) { return T[k]; }).map(function (k) { var x = T[k];
      return '<div class="card"><a href="/me/#/classroom/' + x[0] + '" style="text-decoration:none;color:inherit"><span class="ic">🧑‍🎓</span><h3>' + x[1] + '</h3><p>Your class book: every lesson with its slides, in IF Online Classroom.</p></a>' +
        '<div class="meta"><span class="tag">' + x[2] + '</span><a class="tag" href="/me/#/classroom/' + x[0] + '">📖 Lessons</a><a class="tag" href="#/play/' + x[3] + '">🔤 Words</a><a class="tag" href="#/play/' + x[4] + '">📝 Tests</a></div></div>'; }).join('');
  }
  function step(n, x, label) {
    if (!x) return '';
    return '<a class="step" href="' + esc(x.href) + '"><span class="n">' + n + '</span><span><b>' + esc(x.t) + '</b><span>' + esc(label + ' · ' + x.d) + '</span></span><span class="go">›</span></a>';
  }
  function teacherBox(a) {
    return '<div class="sec"><h2>👩‍🏫 For teachers</h2></div><div class="card" style="flex-direction:row;gap:16px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h3>Teach with IF App</h3><p>Choose a lesson, then press <b>👩‍🏫 Teach mode</b> at the top: big text for the projector, answers shown when you choose. Or host a class game in IF Live.</p></div>' +
      (a.teacher ? '<div style="display:flex;flex-direction:column;gap:8px;align-items:stretch"><span class="tbadge" style="text-align:center">TEACHER PLAN ACTIVE</span><a class="btn gold" href="#/courses">📚 Choose a lesson to teach</a><a class="btn ghost" href="/live/host/">🎮 Host an IF Live game</a><a class="btn ghost" href="/me/#/materials">⬇ Teaching materials (PowerPoints, worksheets)</a></div>' : '<a class="btn gold" href="/me/#/register/teacher">Get the Teacher plan</a>') + '</div>';
  }
  function courseCard(c) {
    var s = courseStats(c);
    return catalogueCard(c, '<a class="card" href="#/course/' + c.id + '"><span class="ic">' + c.icon + '</span><h3>' + esc(c.title) + '</h3><p>' + esc(c.sub) + '</p>' +
      '<div class="bar" style="height:10px;margin-top:6px"><i style="width:' + s.p + '%"></i></div><div class="meta"><span class="tag ' + tagFor(c.track) + '">' + esc(c.level) + '</span><span class="tag">' + c.units.length + ' units · ' + s.n + ' lessons</span>' + (s.d ? '<span class="tag">' + s.p + '% done</span>' : '') + '</div></a>');
  }

  /* ---------- courses ---------- */
  var CTRACK = [['all', 'All'], ['general', 'General English'], ['business', 'Business English'], ['exam', 'IELTS'], ['kids', 'Young learners']];
  function vCourses(f) {
    setNav('courses'); f = f || 'all';
    var full = fullView(), lc = (!APP || APP === 'ge') && !kidOnly() ? levelCourses() : null, list = lc || (APP ? appCourses() : full ? COURSES.filter(function (c) { return !c.daily && (f === 'all' || c.track === f); }) : myCourses());
    view().innerHTML = '<div class="page-h"><div><p class="h-eyebrow">' + esc(t('courses')) + '</p><h1>Real English courses</h1><p>Each unit: new words, the grammar, a reading with photos, and a unit check. Finish a level to unlock the next one.</p></div></div>' +
      (APP ? (ME && ME.student ? '<div class="goalbar">🎚 <span>Level: <b>' + esc(myLevel() || '—') + '</b></span><a href="#/level">Change level & materials</a></div>' : '') : full && !lc ? '<div class="chips">' + CTRACK.map(function (x) { return '<button class="chip' + (x[0] === f ? ' on' : '') + '" data-f="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>' : goalBar()) +
      '<div class="grid">' + teensCards() + catalogueCourses(list).map(courseCard).join('') + '</div>' ;
    $$('[data-f]').forEach(function (b) { b.onclick = function () { vCourses(b.dataset.f); }; });
  }
  /* A level course outside this student's level. Class students see their own level only (class-access.js gives the keys);
     a student with a personal level sees it until the next level opens. Staff and people without a class see everything. */
  /* Director's rule from 21 Nov 2026: during the free period every signed-in student opens every level and every course.
     Their own level is still listed first. Set LEVEL_WALL to true to bring the level rule back. */
  function ownLocked(c) {
    if (!LEVEL_WALL) return false;
    var keys = S.cls || [];
    if (!c || !keys.length || S.teacher || access().staff || access().teacher) return false;
    var has = function (lv) { return keys.indexOf('ge:' + lv) >= 0 || keys.indexOf('be:' + lv) >= 0; };
    var m = /^(ge|be)-(a1|a2|b1|b2|c1|c2)$/.exec(c.id);
    if (m) return !has(m[2].toUpperCase());
    if (c.id === 'pet') return keys.indexOf('pet') < 0 && !has('B1');
    if (c.id === 'ket') return keys.indexOf('ket') < 0 && !has('A2');
    if (c.id === 'ielts' || c.id === 'cvi-ielts' || (c.track === 'ielts' && !/^(ket|pet)/.test(c.id))) return keys.indexOf('ielts') < 0;
    if (/^(ef|teens)-/.test(c.id)) return keys.indexOf('book:' + c.id) < 0 && !(c.id === 'ef-a0' && has('A1') && !keys.some(function (k) { return /^book:ef-/.test(k); }));
    if (c.track === 'general' && /^(A1|A2|B1|B2|C1|C2)$/.test(c.level || '')) return !has(c.level);
    return false;
  }
  function ownWall(c) {
    var top = S.ownTop || S.own, nm = window.IFClass ? IFClass.levelName(top) : '';
    var why = S.own ? 'Your teacher has set your level to <b>' + esc(top) + ' ' + esc(nm) + '</b>. This course opens when you have finished ' + OWN_PASS + '% of your ' + esc(top) + ' course.' : 'This course is for another level. Your account shows the courses and books of your class level, so you always know what to study.';
    view().innerHTML = '<a class="back" href="#/courses">← ' + esc(t('back')) + '</a><div class="hero" style="margin-top:14px"><h1>🔒 ' + esc(c.title) + '</h1><p>' + why + '</p><p><a class="btn gold" href="#/courses">Go to my courses</a></p></div>';
  }
  /* booklets and answer keys: any [data-mat] button; the server decides who may open what (netlify/lib/materials.mjs) */
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('[data-mat]'); if (!b) return;
    e.preventDefault(); if (b.dataset.busy) return; b.dataset.busy = 1;
    var u = '/api/school/material/' + b.dataset.mat, W = TGW && TGW.initData ? TGW : null;
    try {
      var r = await fetch(u + (W ? '?link=1' : '?check=1'), { credentials: 'same-origin', headers: hdrs() }), d = await r.json().catch(function () { return {}; });
      if (!r.ok) toast(r.status === 401 ? 'Please sign in first.' : d.error === 'teachers' ? 'Answer keys are for teachers.' : d.error === 'members' || d.error === 'course' ? (/-key$/.test(b.dataset.mat) ? 'This key opens for teachers of the course. Ask the director if you are covering it.' : 'This booklet is for students of the course.') : r.status === 404 ? 'This PDF is not on the website yet.' : 'The PDF could not be downloaded. Please try again.');
      else if (!W) location.href = u;
      else if (W.downloadFile && W.isVersionAtLeast && W.isVersionAtLeast('8.0')) W.downloadFile({ url: d.url, file_name: d.name });
      else W.openLink(d.url);
    } catch (x) { toast('The PDF could not be downloaded. Please try again.'); }
    delete b.dataset.busy;
  });
  function vCourse(id) {
    setNav('courses');
    var c = BY[id]; if (!c) return go('#/courses');
    if (c.daily) return go('#/articles');
    if (ownLocked(c)) return ownWall(c);
    if (c.ef) return vEfCourse(c);
    var s = courseStats(c), nx = nextLesson(c), a = access();
    var html = '<div class="course-head"><span class="ic">' + c.icon + '</span><div class="grow"><p class="h-eyebrow">' + esc(c.level) + ' · ' + esc(c.track === 'exam' ? 'Exam' : c.track === 'business' ? 'Business English' : c.track === 'lang' ? 'IF Lingo' : c.track === 'kids' ? 'Young learners' : 'General English') + '</p><h1 style="font-size:28px">' + esc(c.title) + '</h1><p style="margin:4px 0 8px;color:var(--soft)">' + esc(c.blurb) + '</p><div class="bar" style="height:12px"><i style="width:' + s.p + '%"></i></div><p style="margin:6px 0 0;font-size:13.5px;color:var(--soft)">' + s.d + ' / ' + s.n + ' lessons · ' + s.p + '%' + (c.next ? ' · then: ' + esc(c.next) : '') + '</p></div></div>';
    html += catalogueExtra(c);
    var sd = window.IFStd && IFStd.course(c.id);
    if (/^(teens-a2|ge-(a1|a2|b1|b2|c1|c2))$/.test(c.id)) html += '<p style="margin:4px 0 14px;display:flex;gap:8px;flex-wrap:wrap"><a class="btn ghost" href="/a/coursebook/?c=' + c.id + '">📘 Coursebook (online · print)</a><a class="btn ghost" href="/a/block-quest/?course=' + c.id + '">⛏️ Block Quest</a></p>';
    // director, 25 Dec 2026: the student booklet has no answers; the answer keys are a separate PDF for teachers (/api/school/material)
    if (/^(pet-teens|ifge-(a1|a2|b1|b1p|b2|c1))$/.test(c.id)) html += '<p style="margin:4px 0 14px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost" data-mat="' + c.id + '-booklet">📘 Student booklet: all worksheets (PDF)</button>' + (ME && ME.keyCourses && (ME.keyCourses === '*' || ME.keyCourses.indexOf(c.id) >= 0) ? '<button type="button" class="btn ghost" data-mat="' + c.id + '-booklet-key">🔑 Answer keys, for teachers (PDF)</button>' : '') + '</p>';
    if (sd) html += '<div class="std"><div class="std-l"><b>' + esc(sd.level) + '</b><span>Standard</span></div><div class="grow"><p class="std-ref">📐 Referenced to the ' + esc(sd.ref) + '</p><p>' + esc(sd.desc) + '</p><div class="std-m">' + sd.modes.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + '</div></div></div>';
    c.units.forEach(function (u, ui) {
      var open = unlocked(ui, c.id), waitC = !open && ui === 1 && GATE && (GATE.done[c.id] || 0) < GATE.total;
      html += '<section class="unit"><div class="unit-h">' + DOODLE(c.id, u.id, 'doodle uh') + '<div style="flex:1"><small>' + esc(t('unit')) + ' ' + (ui + 1) + ' · ' + esc(u.topic) + '</small><h3>' + esc(u.title) + '</h3>' + (window.IFStd && IFStd.unit(c.id, u.id) ? '<p class="cando">🎯 ' + esc(IFStd.unit(c.id, u.id)) + '</p>' : '') + '</div>' + (open ? IFXPath.ring(u.lessons.filter(function (l) { return isDone(c.id, u.id, l.id); }).length, u.lessons.length) : waitC ? '<span class="btn sm gold" style="cursor:default">🔒 Opens when your class finishes Unit 1 (' + (GATE.done[c.id] || 0) + ' of ' + GATE.total + ')</span>' : '<a class="btn sm gold" href="' + lockTo().href + '"' + lockTo().attr + '>' + esc(lockTo().label) + '</a>') + '</div>' +
        IFXPath.html(u.lessons.map(function (l) {
          var done = isDone(c.id, u.id, l.id), isNext = nx && nx.u.id === u.id && nx.l.id === l.id;
          return { href: open ? '#/lesson/' + c.id + '/' + u.id + '/' + l.id : waitC ? '#/course/' + c.id : lockTo().href, top: !open && !waitC, title: l.title, type: l.type, state: !open ? 'locked' : done ? 'done' : isNext ? 'next' : 'todo', sub: TYPE[l.type] + (done ? ' · ' + S.done[key3(c.id, u.id, l.id)].score + '%' : '') };
        }), t('cont')) + '</section>';
    });
    if (a.teacher) html += '<p style="text-align:center;color:var(--soft)">👩‍🏫 Teacher: open a lesson and press <b>Teach mode</b> to show it on the projector.</p>';
    view().innerHTML = html;
    IFXPath.draw(view());
  }

  /* ---------- lesson player ---------- */
  var L = null;   // current lesson state
  function vLesson(cid, uid, lid, teach) {
    setNav('courses');
    var c = BY[cid]; if (!c) return go('#/courses');
    if (ownLocked(c)) return ownWall(c);
    if (c.daily && need([c], true)) return;
    var ui = c.units.findIndex(function (u) { return u.id === uid; }); var u = c.units[ui]; if (!u) return go('#/course/' + cid);
    var l = u.lessons.filter(function (x) { return x.id === lid; })[0]; if (!l) return go('#/course/' + cid);
    if (c.ef && need([], true)) return;
    if (c.ef && !l.ready) return efOpen(c, u, ui, l, teach);
    if (c.daily) { if (!artOpen(c, u)) { if (!meLoaded) { view().innerHTML = '<p style="text-align:center;margin-top:40px">Loading…</p>'; return; } return go('#/articles'); } }
    else if (!unlocked(ui, cid)) { if (!meLoaded) { view().innerHTML = '<p style="text-align:center;margin-top:40px">Loading…</p>'; return; } return go('#/course/' + cid); }
    if (need([c], true)) return;
    teach = !!teach && access().teacher;
    if (!teach && IXC_LESSONS[key3(cid, uid, lid)]) return ixcOpen(c, u, l);   // the new one-task-per-screen design (teach mode keeps the classic player)
    document.body.classList.toggle('teach', teach); document.body.classList.add('in-lesson');
    var items = [];
    document.body.classList.toggle('if-vocab-study',l.type==='vocab'&&!teach);
    if (l.type === 'vocab') {
      if (!teach && l.words && l.words.length) return vfOpen(c, u, ui, l);   // introductions, then spaced, varied recall
      items.push({ k: 'learn' }); items = items.concat(vocabEx(l.words, otherWords(c, u)));
    }
    if (l.gen) l.ex = l.gen.map(function (f) { return f(); });   // fresh numbers every time
    if (l.type === 'context') { L0c = c; items = contextEx(u).map(function (e) { return { k: 'ex', e: e }; }); }
    if (l.type === 'vocab' || l.type === 'context') {}
    else if (l.type === 'grammar' || l.type === 'skill' || l.type === 'maths') { items.push({ k: 'rule' }); items = items.concat(l.ex.map(function (e) { return { k: 'ex', e: e }; })); }
    else if (l.type === 'video' || l.type === 'podcast' || l.type === 'article') { items.push({ k: 'media' }); items = items.concat(l.ex.map(function (e) { return { k: 'ex', e: e }; })); }
    else if (l.type === 'listen') { items.push({ k: 'listen' }); items = items.concat(l.ex.map(function (e) { return { k: 'ex', e: e }; })); }
    else if (l.type === 'reading') { items.push({ k: 'read' }); items = items.concat(l.ex.map(function (e) { return { k: 'ex', e: e }; })); }
    else items = l.ex.map(function (e) { return { k: 'ex', e: e }; });
    if (l.type === 'speaking') items = [{ k: 'talk' }];
    if (l.type === 'test') { L = { t0: Date.now(), c: c, u: u, ui: ui, l: l, items: [], i: 0, total: l.ex.length, right: 0, tried: {}, card: 0, teach: false }; return drawMock(); }
    L = { t0: Date.now(), c: c, u: u, ui: ui, l: l, items: items, i: 0, total: items.filter(function (x) { return x.k === 'ex'; }).length, right: 0, tried: {}, card: 0, teach: teach };
    drawStep();
  }
  /* A mock test as in the book: every question on one page, choose A–D, a countdown, then the score with the answers and why. */
  function drawMock() {
    var l = L.l, ex = l.ex, end = Date.now() + (l.mins || 30) * 60000, pick = {}, tick, done = false, LET = 'ABCD';
    var v = view();
    v.innerHTML = '<div class="player mock"><div class="p-top"><button class="x pback" id="px" aria-label="Back">← Back</button><div class="bar"><i id="mbar" style="width:0%"></i></div><b class="mclock" id="mclock"></b></div>' +
      '<h2 style="margin:6px 0 2px">' + esc(l.title) + '</h2><p style="color:var(--soft);margin:0 0 14px">Choose the correct letter <b>A, B, C or D</b>. ' + ex.length + ' questions · ' + (l.mins || 30) + ' minutes. You see your score and the answers when you finish.</p>' +
      ex.map(function (e, i) { return '<div class="mq" id="mq' + i + '"><p><b>' + (i + 1) + '</b>  ' + esc(e.q) + '</p><div class="mo">' + e.o.map(function (o, k) { return '<button class="mopt" data-q="' + i + '" data-k="' + k + '"><b>' + LET[k] + '</b> ' + esc(o) + '</button>'; }).join('') + '</div><p class="mwhy" hidden></p></div>'; }).join('') +
      '<p style="text-align:center;margin:20px 0"><button class="btn gold" id="msub">Finish and check →</button></p></div>';
    $('#px').onclick = function () { clearInterval(tick); document.body.classList.remove('in-lesson'); go('#/course/' + L.c.id); };
    var css = document.getElementById('mockcss'); if (!css) { css = document.createElement('style'); css.id = 'mockcss'; css.textContent = '.mock .mq{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:0 0 10px;background:var(--card,#fff)}.mock .mq p{margin:0 0 8px;line-height:1.5}.mock .mo{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px}.mock .mopt{text-align:left;border:1px solid var(--line);background:transparent;border-radius:10px;padding:8px 10px;font:inherit;cursor:pointer;color:inherit}.mock .mopt b{margin-right:6px}.mock .mopt.on{border-color:var(--navy,#0B2545);background:rgba(11,37,69,.08);font-weight:600}.mock .mopt.ok{border-color:#16a34a;background:#dcfce7;color:#14532d}.mock .mopt.bad{border-color:#dc2626;background:#fee2e2;color:#7f1d1d}.mock .mq.miss{border-color:#f59e0b}.mock .mwhy{font-size:14px;color:var(--soft);margin:8px 0 0}.mock .mclock{font-variant-numeric:tabular-nums;min-width:56px;text-align:right}'; document.head.appendChild(css); }
    function clock() { var s = Math.max(0, Math.round((end - Date.now()) / 1000)), el = $('#mclock'); if (!el) return clearInterval(tick); el.textContent = '⏱ ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (!s) submit(true); }
    tick = setInterval(clock, 1000); clock();
    $$('.mopt').forEach(function (b) { b.onclick = function () { if (done) return; var i = +b.dataset.q; pick[i] = +b.dataset.k; $$('#mq' + i + ' .mopt').forEach(function (x) { x.classList.toggle('on', x === b); }); $('#mq' + i).classList.remove('miss'); $('#mbar').style.width = Math.round(Object.keys(pick).length / ex.length * 100) + '%'; }; });
    function submit(timeUp) {
      if (done) return;
      var left = ex.length - Object.keys(pick).length;
      if (!timeUp && left && !confirm2()) return;
      done = true; clearInterval(tick);
      var right = 0, review = ex.map(function (e, i) { var ok = pick[i] === e.a; if (ok) right++; return '<div class="mq"><p><b>' + (i + 1) + '</b>  ' + esc(e.q) + '</p><p>' + (ok ? '✅ ' : '❌ ') + (pick[i] == null ? '<i>No answer</i> · ' : (ok ? '' : 'You chose <b>' + LET[pick[i]] + ' ' + esc(e.o[pick[i]]) + '</b> · ')) + 'Answer: <b>' + LET[e.a] + ' ' + esc(e.o[e.a]) + '</b></p>' + (e.why ? '<p class="mwhy">' + esc(e.why) + '</p>' : '') + '</div>'; });
      L.right = right; L.total = ex.length;
      finish();
      var box = view().querySelector('.done-box');
      if (box) box.insertAdjacentHTML('beforeend', '<div class="player mock" style="text-align:left;margin-top:18px"><h3>' + right + ' / ' + ex.length + ' correct' + (timeUp ? ' · time was up' : '') + '</h3><p style="color:var(--soft)">' + (right >= 27 ? 'Excellent control of this vocabulary.' : right >= 21 ? 'Good. Revise the words you missed, then try again.' : 'Go back to the units, study the words you missed with Flashcards, then take the test again.') + '</p>' + review.join('') + '<p style="text-align:center"><a class="btn ghost" href="#/lesson/' + L.c.id + '/' + L.u.id + '/' + L.l.id + '">↻ Take the test again</a></p></div>');
    }
    function confirm2() {
      var first = ex.findIndex(function (e, i) { return pick[i] == null; });
      var b = $('#msub'); if (b.dataset.sure) return true;
      ex.forEach(function (e, i) { if (pick[i] == null) $('#mq' + i).classList.add('miss'); });
      b.dataset.sure = 1; b.textContent = 'Finish anyway (' + (ex.length - Object.keys(pick).length) + ' unanswered) →';
      var m = $('#mq' + first); if (m) m.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    $('#msub').onclick = function () { submit(false); };
  }
  function kidsEx(words) {   // picture words: find it, name it, listen and choose
    var w = shuffle(words), out = [], three = function (x) { return shuffle([x].concat(shuffle(words.filter(function (y) { return y !== x; })).slice(0, 2))); };
    w.slice(0, 3).forEach(function (x) { var o = three(x); out.push({ k: 'ex', e: { t: 'picmc', q: 'Find the ' + x.w + '.', say: x.w, o: o.map(function (y) { return y.pic; }), a: o.indexOf(x) } }); });
    w.slice(3, 5).forEach(function (x) { var o = three(x); out.push({ k: 'ex', e: { t: 'mc', pic: x.pic, q: 'What is it?', o: o.map(function (y) { return y.w; }), a: o.indexOf(x), say: x.w } }); });
    w.slice(5).concat(w.slice(0, 1)).slice(0, 2).forEach(function (x) { var o = three(x); out.push({ k: 'ex', e: { t: 'picmc', q: 'Listen and choose.', listen: x.w, o: o.map(function (y) { return y.pic; }), a: o.indexOf(x) } }); });
    out.push({ k: 'ex', e: { t: 'match', p: shuffle(words).slice(0, 4).map(function (x) { return [x.w, mside(x)]; }) } });
    return out;
  }
  /* Gap for a word in its example sentence. Handles phrases whose words change form ("remain stable" in "remained stable")
     and never cuts inside another word. Returns '' when no clean gap can be made (irregular forms), so the caller asks about
     the meaning instead of showing the sentence with the answer still in it. */
  function gapOf(w, e) {
    if (!w || !e) return '';
    var rx = function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    var stem = function (t) { t = rx(t); return t.length > 3 ? t.replace(/(e|y)$/i, '') : t; };
    var parts = String(w).replace(/\(.*?\)/g, '').replace(/\b(sb|sth|someone|something|somebody|one's|your)\b/gi, ' ').trim().split(/\s+/).filter(Boolean);
    while (parts.length > 1 && /^(to|a|an|the|be)$/i.test(parts[0])) parts.shift();
    parts = parts.filter(function (x, i) { return i === 0 || !/^(a|an|the)$/i.test(x); });
    if (!parts.length) return '';
    var re;
    try { re = new RegExp('(^|[^A-Za-z])(' + parts.map(function (x) { return stem(x) + "[A-Za-z']*"; }).join("(?:[\\s-]+(?:[A-Za-z']+[\\s-]+){0,2}?)") + ')', 'i'); } catch (err) { return ''; }
    if (!re.test(e)) return '';
    var out = e.replace(re, function (a, b) { return b + '_____'; });
    var head = parts.reduce(function (a, b) { return b.length > a.length ? b : a; }, '');
    if (head.length > 3 && new RegExp('(^|[^A-Za-z])' + stem(head), 'i').test(out)) return '';
    return out;
  }
  /* Wrong choices for a gap question come from the course's OTHER units. A word from the same unit is often the same kind
     of thing and fits the sentence too ("I don't eat ___ because I'm allergic to seafood": prawns / salmon). Words of the
     same shape (one word or a phrase; -ing, -ed, -s, -ly) are preferred, so the answer cannot be guessed from its form. */
  function otherWords(c, u) {
    if (u.pool && u.pool.length) return u.pool;
    var a = [], seen = {}; (c && c.units || []).forEach(function (v) { if (v === u) return; [].concat.apply(v.words ? v.words.slice() : [], (v.lessons || []).map(function (l) { return l.type === 'vocab' ? l.words || [] : []; })).forEach(function (w) { if (w && w.w && !w.pic && !seen[w.w]) { seen[w.w] = 1; a.push(w); } }); });
    return a;
  }
  function shapeOf(w) {
    var t = String(w).toLowerCase().replace(/\(.*?\)/g, ' ').trim(), ws = t.split(/\s+/), last = ws[ws.length - 1] || '';
    return (ws.length > 1 ? 'm' : '1') + (/ing$/.test(last) ? 'ing' : /ed$/.test(last) ? 'ed' : /ly$/.test(last) ? 'ly' : /[^s]s$/.test(last) ? 's' : '');
  }
  function gapWrong(x, words, pool, sentence) {
    var mine = {}; words.forEach(function (y) { mine[y.w.toLowerCase()] = 1; });
    var low = String(sentence || '').toLowerCase(), sh = shapeOf(x.w);
    var c = shuffle(pool.filter(function (y) { var k = y.w.toLowerCase(); return !mine[k] && low.indexOf(k) < 0 && y.w.length < 40; }));
    var out = c.filter(function (y) { return shapeOf(y.w) === sh; }).slice(0, 2);
    c.forEach(function (y) { if (out.length < 2 && out.indexOf(y) < 0) out.push(y); });
    shuffle(words.filter(function (y) { return y !== x; })).forEach(function (y) { if (out.length < 2) out.push(y); });   // no other units: the old way
    return out;
  }
  function vocabEx(words, pool) {
    if (words[0] && words[0].pic) return kidsEx(words);
    var w = shuffle(words), out = []; pool = pool || [];
    var near = function (x, o) { var d = IFVocab.distract(x, words, pool, 2, o); return shuffle([x].concat(d.length === 2 ? d : shuffle(words.filter(function (y) { return y !== x && y.d !== x.d; })).slice(0, 2))); };
    w.slice(0, 4).forEach(function (x) { var o = near(x, { def: true }); out.push({ k: 'ex', e: { t: 'mc', q: 'What does “' + x.w + '” mean?', o: o.map(function (y) { return y.d; }), a: o.indexOf(x), say: x.w } }); });
    w.slice(4, 8).forEach(function (x) {
      var o = near(x), g = gapOf(x.w, x.e);
      if (g) o = shuffle([x].concat(gapWrong(x, words, pool, x.e)));
      if (g) out.push({ k: 'ex', e: { t: 'mc', q: g, o: o.map(function (y) { return y.w; }), a: o.indexOf(x), why: x.e } });
      else out.push({ k: 'ex', e: { t: 'mc', q: 'Which word or phrase means: “' + x.d + '”?', o: o.map(function (y) { return y.w; }), a: o.indexOf(x), say: x.w, why: x.e || '' } });
    });
    out.push({ k: 'ex', e: { t: 'match', p: shuffle(words).slice(0, 4).map(function (x) { return [x.w, mside(x)]; }) } });
    return out;
  }
  function pTop() {
    var p = L.vf ? IFVocab.Run.pct(L.vf) : L.items.length ? Math.round(L.i / L.items.length * 100) : 0;
    return '<div class="p-top"><button class="x pback" id="px" aria-label="Back">← Back</button><div class="bar" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><i style="width:' + p + '%"></i></div>' + (access().teacher ? '<button class="chip' + (L.teach ? ' on' : '') + '" id="tm">👩‍🏫 ' + esc(t('teach')) + '</button>' : '') + (canReport() ? '<button class="x" id="qrep" title="Report a problem with this question" aria-label="Report a problem with this question" style="padding:6px 10px;opacity:.55;font-size:15px">⚑</button>' : '') + '</div><p class="p-title">' + esc(TYPE[L.l.type]) + ' · ' + esc(L.l.title) + '</p>';
  }
  function bindTop() {
    $('#px').onclick = function () { document.body.classList.remove('teach'); go('#/course/' + L.c.id); };
    var tm = $('#tm'); if (tm) tm.onclick = function () { if (L.l.type === 'vocab') return vLesson(L.c.id, L.u.id, L.l.id, !L.teach); L.teach = !L.teach; document.body.classList.toggle('teach', L.teach); document.body.classList.toggle('if-vocab-study', L.l.type==='vocab'&&!L.teach); drawStep(); };
    var qr = $('#qrep'); if (qr) qr.onclick = reportAsk;
  }
  /* "Report a problem with this question" (director, 26 Nov 2026: moved off the answer bar, where students pressed it by
     accident). A small ⚑ in the lesson's top bar opens a box that asks first; only "Yes, report it" sends the report to the
     administrators (account note and Telegram bot, netlify/lib/qreport.mjs). It never changes the score. */
  function canReport() { var it = L && L.items[L.i]; return !!(it && it.k === 'ex' && !it.retry && it.e && ME && ME.profile); }
  function reportAsk() {
    var it = L.items[L.i], e = it && it.e; if (!e) return;
    var plain = function (x) { return String(x == null ? '' : x).replace(/<[^>]*>/g, ''); };
    var q = plain(e.q || (e.p && e.p.map ? e.p.map(function (y) { return y.join(' = '); }).join('; ') : e.p) || '');
    var box = document.createElement('div'); box.className = 'qrep-sheet';
    box.style.cssText = 'position:fixed;inset:0;background:rgba(10,20,40,.45);display:flex;align-items:flex-end;justify-content:center;z-index:9999';
    box.innerHTML = '<div style="background:var(--card,#fff);color:var(--ink,#152238);border-radius:18px 18px 0 0;padding:20px;max-width:520px;width:100%;box-shadow:0 -8px 30px rgba(0,0,0,.2)"><h3 style="margin:0 0 6px">Report a problem with this question?</h3><p style="margin:0 0 14px;color:var(--soft,#667)">Only if the question or its answer is wrong. Your teacher will check it.</p><p style="margin:0 0 16px;font-size:14px"><i>' + esc(q.slice(0, 160)) + '</i></p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" id="qrno">Cancel</button><button class="btn ghost" id="qryes">⚑ Yes, report it</button></div></div>';
    document.body.appendChild(box);
    box.onclick = function (ev) { if (ev.target === box) box.remove(); };
    $('#qrno', box).onclick = function () { box.remove(); };
    $('#qryes', box).onclick = function () {
      try { fetch('/api/school/app/qreport', { method: 'POST', credentials: 'same-origin', headers: hdrs({ 'Content-Type': 'application/json' }), body: JSON.stringify({ lesson: L.c.title + ' · ' + L.u.title + ' · ' + L.l.title, q: q, right: e.o && e.a != null ? plain(e.o[e.a]) : plain(e.a || '') }) }); } catch (x) {}
      box.innerHTML = '<div style="background:var(--card,#fff);color:var(--ink,#152238);border-radius:18px 18px 0 0;padding:20px;max-width:520px;width:100%"><b>✓ Reported. Thank you — we will check it.</b></div>';
      setTimeout(function () { box.remove(); }, 1600);
    };
  }
  function drawStep() {
    var it = L.items[L.i]; if (!it) return finish();
    var v = view();
    if (it.k === 'learn') return drawLearn();
    if (it.k === 'talk') return drawTalk();
    if (it.k === 'rule') {
      v.innerHTML = '<div class="player">' + pTop() + '<div class="rulehead"><h2 class="qh">' + esc(L.l.title) + '</h2>' + DOODLE(L.c.id, L.u.id, 'doodle rh') + '</div>' + (window.IFXInfo ? IFXInfo.render(L.l.rule, L.l.title) : '<div class="rule">' + L.l.rule + '</div>') + (L.l.ru && (ruLevel() || /^B1/.test(L.c.level || '')) ? ruChip(L.l.ru) : '') + '<p style="text-align:center;margin-top:18px"><button class="btn" id="nx">Practise →</button></p></div>';
      bindTop(); bindRu(); $('#nx').onclick = function () { L.i++; drawStep(); }; return;
    }
    if (it.k === 'listen') {
      // Listening "video": a sci-fi studio where the humanoid presenters perform the script (real voices), with
      // subtitles, a timeline, play/pause, replay and full screen. Each speaker gets a presenter (by voice).
      var sp = {}, names = []; L.l.script.forEach(function (x) { if (!sp[x.s]) { sp[x.s] = x.g; names.push(x.s); } });
      var cast = names.slice(0, 3), botOf = function (n) { var k = cast.indexOf(n); if (k >= 0) return k; var same = cast.filter(function (c) { return sp[c] === sp[n]; })[0]; return same ? cast.indexOf(same) : 0; };
      var lines = L.l.script; if (window.IFVoice && IFVoice.cast) IFVoice.cast(lines); var V = L.v = { i: 0, on: false, cc: true, done: false, tok: 0 };
      var skyline = '<svg class="vsky" viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden="true">' + [[0, 120, 60], [55, 70, 40], [100, 100, 70], [175, 40, 35], [215, 90, 60], [280, 60, 45], [330, 20, 30], [365, 80, 70], [440, 50, 40], [485, 110, 55], [545, 30, 45], [595, 85, 60], [660, 55, 40], [705, 100, 95]].map(function (b) { var w = '', x0 = b[0], top = b[1], wd = b[2]; for (var yy = top + 10; yy < 190; yy += 14) for (var xx = x0 + 6; xx < x0 + wd - 6; xx += 10) if ((xx * 7 + yy * 3) % 5 < 2) w += '<rect x="' + xx + '" y="' + yy + '" width="3" height="5" class="w' + ((xx + yy) % 3) + '"/>'; return '<rect x="' + x0 + '" y="' + top + '" width="' + wd + '" height="' + (200 - top) + '" class="b"/>' + w; }).join('') + '</svg>';
      v.innerHTML = '<div class="player">' + pTop() + '<article class="listen-v"><div class="lv-head"><span class="lv-ep">🎬 ' + (L.c.lang ? 'IF LINGO' : 'IF ENGLISH') + ' · LISTENING</span><h3>' + esc(L.l.title) + '</h3><p>' + esc(L.l.intro || '') + '</p></div>' +
        '<div class="vplayer" id="vp"><div class="vscene"><div class="vbg"></div>' + skyline + '<div class="vring"></div><div class="vgrid"></div>' +
          (window.IFBots ? '<div class="ifbots vbots">' + cast.map(function (n) { return IFBots.html(sp[n], n, cast.length === 1); }).join('') + '</div>' : '') +
          '<div class="vcap" id="vcap"></div><button class="vbig" id="vbig" aria-label="Play">▶</button><div class="vlive"><i></i>REC</div></div>' +
          '<div class="vbar"><button id="vpp" aria-label="Play">▶</button><button id="vre" aria-label="Replay">↺</button><div class="vtl" id="vtl"><i id="vprog"></i></div><span id="vtime">0 / ' + lines.length + '</span><button id="vcc" class="on" aria-label="Subtitles">CC</button><button id="vfs" aria-label="Full screen">⛶</button></div></div>' +
        '<p class="small" style="text-align:center;color:var(--muted);margin-top:10px">' + (L.l.task ? esc(L.l.task) : 'Watch and listen, then answer the questions. You can listen again during the questions.') + '</p>' +
        '<details class="peek"><summary>📄 Transcript (read it after you listen)</summary><div class="txt">' + lines.map(function (x) { return '<p><b>' + esc(x.s) + ':</b> ' + esc(x.t) + '</p>'; }).join('') + '</div></details></article>' +
        '<p style="text-align:center;margin-top:18px"><button class="btn" id="nx">Questions →</button></p></div>';
      bindTop();
      var bots = $$('.vbots .ifbot'), vp = $('#vp');
      // get every line ready first, so the whole dialogue is in the real voices (it does not turn robotic half-way)
      if (window.IFVoice && IFVoice.warm && !L.l.warm) {
        var hold = [$('#vbig'), $('#vpp'), $('#vre')]; hold.forEach(function (b) { b.disabled = true; }); $('#vcap').textContent = 'Preparing the voices…';
        var lsn = L.l; IFVoice.warm(lines, function (n, m) { if (L && L.l === lsn && $('#vcap')) $('#vcap').textContent = 'Preparing the voices… ' + n + ' / ' + m; }).then(function (ok) {
          lsn.warm = ok; if (!L || L.l !== lsn || !$('#vcap')) return;
          hold.forEach(function (b) { b.disabled = false; }); $('#vcap').textContent = ok ? '' : 'The studio voices are not available just now, so this plays in your phone\'s own voice. Try again later for the real voices.';
        });
      }
      function ui() {
        $('#vpp').textContent = V.on ? '❚❚' : '▶'; $('#vbig').hidden = V.on; vp.classList.toggle('playing', V.on);
        $('#vprog').style.width = (V.i / lines.length * 100) + '%'; $('#vtime').textContent = Math.min(V.i + (V.on ? 1 : 0), lines.length) + ' / ' + lines.length;
      }
      function say(k) {
        if (!V.on || L.v !== V) return;
        if (k >= lines.length) { V.on = false; V.i = 0; V.done = true; $('#vcap').innerHTML = '<b>THE END</b> · Now answer the questions'; if (window.IFBots) IFBots.talk(null); ui(); return; }
        V.i = k; var x = lines[k], b = bots[botOf(x.s)];
        $('#vcap').innerHTML = V.cc ? '<b>' + esc(x.s) + '</b> ' + esc(x.t) : '';
        bots.forEach(function (e) { e.classList.toggle('lead', e === b); });
        if (window.IFBots) IFBots.talk(b || null);
        ui();
        var tok = ++V.tok; playScript([x], null, function () { if (tok !== V.tok) return; setTimeout(function () { if (tok === V.tok) say(k + 1); }, 250); });
      }
      function play() { if (V.on) { V.on = false; V.tok++; try { speechSynthesis.cancel(); } catch (e) {} ui(); return; } V.on = true; V.done = false; say(V.i); }
      $('#vbig').onclick = $('#vpp').onclick = play;
      $('#vre').onclick = function () { try { speechSynthesis.cancel(); } catch (e) {} V.on = true; say(0); };
      $('#vcc').onclick = function () { V.cc = !V.cc; this.classList.toggle('on', V.cc); if (!V.cc) $('#vcap').innerHTML = ''; };
      $('#vfs').onclick = function () { try { if (document.fullscreenElement) document.exitFullscreen(); else (vp.requestFullscreen || vp.webkitRequestFullscreen).call(vp); } catch (e) {} };
      $('#vtl').onclick = function (ev) { var r = this.getBoundingClientRect(), k = Math.max(0, Math.min(lines.length - 1, Math.floor((ev.clientX - r.left) / r.width * lines.length))); try { speechSynthesis.cancel(); } catch (e) {} V.on = true; say(k); };
      $('#nx').onclick = function () { V.on = false; try { speechSynthesis.cancel(); } catch (e) {} L.i++; drawStep(); }; ui(); return;
    }
    /* IF General English C1 · Video (13 Dec 2026): the TED-Ed video (YouTube), the BBC podcast (the BBC's own MP3) and the
       Guardian article (opens on the Guardian) of a class lesson, then the questions. Nothing is copied into the app. */
    if (it.k === 'media') {
      var ml = L.l, mh = '';
      if (ml.type === 'video') mh = '<div class="mframe"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(ml.yt) + '?rel=0&modestbranding=1&playsinline=1" title="' + esc(ml.title) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="small" style="text-align:center;color:var(--muted);margin-top:8px">' + esc(ml.src || 'TED-Ed on YouTube') + ' · <a href="https://www.youtube.com/watch?v=' + esc(ml.yt) + '" target="_blank" rel="noopener">open on YouTube</a></p>';
      else if (ml.type === 'podcast') mh = (ml.mp3 ? '<audio class="maud" controls preload="metadata" src="' + esc(ml.mp3) + '"></audio><div class="mspd">Speed <button class="chip" data-r="0.8">0.8×</button><button class="chip on" data-r="1">1×</button><button class="chip" data-r="1.2">1.2×</button></div>' : '<p class="note">This episode plays on the BBC page.</p>') + '<p class="small" style="text-align:center;margin-top:8px"><a href="' + esc(ml.page) + '" target="_blank" rel="noopener">BBC Learning English page: transcript and quiz</a></p>';
      else mh = '<p style="text-align:center;margin:14px 0"><a class="btn gold" href="' + esc(ml.url) + '" target="_blank" rel="noopener">📰 Open the article</a></p><p class="small" style="text-align:center;color:var(--muted)">It opens on the Guardian in a new tab. Read it, then come back here for the questions.</p>';
      v.innerHTML = '<div class="player">' + pTop() + '<article class="reading mlesson"><p class="h-eyebrow">' + (ml.type === 'video' ? '🎬 Video' : ml.type === 'podcast' ? '🎧 Podcast · BBC ' + esc(ml.series || '6 Minute English') : '📰 Reading · The Guardian') + '</p><h3>' + esc(ml.title.replace(/^\d+\.\d+ \w+: /, '')) + '</h3><p>' + esc(ml.intro || '') + '</p>' + mh + '</article>' +
        '<p style="text-align:center;margin-top:18px"><button class="btn" id="nx">Questions →</button></p></div>';
      bindTop();
      $$('.mspd [data-r]').forEach(function (b) { b.onclick = function () { var a = $('.maud'); if (a) a.playbackRate = +b.dataset.r; $$('.mspd [data-r]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
      $('#nx').onclick = function () { var a = $('.maud'); if (a) a.pause(); L.i++; drawStep(); }; return;
    }
    if (it.k === 'read') {
      v.innerHTML = '<div class="player">' + pTop() + '<article class="reading">' + (L.l.chart ? '<div class="chart">' + (typeof L.l.chart === 'object' && window.IFXChart ? IFXChart(L.l.chart) : chartSVG()) + '</div>' : photo(L.l.photo, L.l.alt)) + '<h3>' + esc(L.l.title) + '</h3><div class="txt" id="rtxt">' + parasS(L.l.text) + '</div></article>' +
        '<p style="text-align:center;margin-top:18px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn ghost" id="sy">🔊 Listen</button><button class="btn" id="nx">Questions →</button></p></div>';
      bindTop(); readAloud($('#rtxt'), $('#sy')); $('#nx').onclick = function () { try { speechSynthesis.cancel(); } catch (e) {} L.i++; drawStep(); }; return;
    }
    drawEx(it.e);
  }
  /* a text split into sentences, so "Listen" can highlight each sentence while it is read aloud */
  /* IF Lingo readings: a Chinese or Arabic line followed by its pinyin / Latin line shows the romanization under it, left to right */
  var NONLAT = /[\u3400-\u9FFF\u0600-\u06FF]/;
  var parasS = function (s) { var n = 0; return String(s).split(/\n\s*\n/).map(function (p) {
    var ln = p.split('\n'), rom = '';
    if (ln.length === 2 && NONLAT.test(ln[0]) && !NONLAT.test(ln[1])) { p = ln[0]; rom = '<span class="rom" dir="ltr">' + esc(ln[1]) + '</span>'; }
    return '<p' + (/^\s*\(/.test(p) ? ' class="gl"' : '') + '>' + (p.replace(/\n/g, ' ').match(/[^.!?。！？؟]+[.!?。！？؟]+["”’)」]*\s*|[^.!?。！？؟]+$/g) || [p]).map(function (x) { return '<span class="rs" data-s="' + (n++) + '">' + esc(x) + '</span>'; }).join('') + rom + '</p>'; }).join(''); };
  function readAloud(root, btn) {
    var on = false, tok = 0, spans = $$('.rs', root);
    var clear = function () { spans.forEach(function (x) { x.classList.remove('on'); }); };
    var stop = function () { on = false; tok++; try { speechSynthesis.cancel(); } catch (e) {} clear(); btn.textContent = '🔊 Listen'; };
    var start = function (from) {
      on = true; var my = ++tok; btn.textContent = '⏹ Stop'; try { speechSynthesis.cancel(); } catch (e) {}
      spans.slice(from).forEach(function (el, k) {
        try {
          var u = new SpeechSynthesisUtterance(el.textContent.trim()); u.lang = langOf(el.textContent); u.rate = .95;
          u.onstart = function () { if (my !== tok) return; clear(); el.classList.add('on'); try { var r = el.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 110) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} };
          if (from + k === spans.length - 1) u.onend = function () { if (my === tok) stop(); };
          speechSynthesis.speak(u);
        } catch (e) {}
      });
    };
    btn.onclick = function () { if (on) stop(); else start(0); };
    spans.forEach(function (el, k) { el.onclick = function () { start(k); }; });   // tap a sentence to listen from there
  }
  var paras = function (s) { return String(s).split(/\n\s*\n/).map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join(''); };
  function drawEx(e) {
    var v = view(), peek = L.l.type === 'video' ? '<details class="peek" id="mpk"><summary>Watch again</summary><div class="mframe" data-yt="' + esc(L.l.yt) + '"></div></details>' : L.l.type === 'podcast' && L.l.mp3 ? '<details class="peek"><summary>🎧 Listen again</summary><audio class="maud" controls preload="none" src="' + esc(L.l.mp3) + '" style="width:100%;margin-top:8px"></audio></details>' : L.l.type === 'article' ? '<p style="text-align:center;margin:0 0 8px"><a class="btn ghost sm" href="' + esc(L.l.url) + '" target="_blank" rel="noopener">📰 Open the article again</a></p>' : L.l.type === 'reading' ? '<details class="peek"><summary>📖 Look at the text</summary><div class="txt">' + paras(L.l.text) + '</div></details>' : L.l.type === 'listen' ? '<p style="text-align:center;margin:0 0 8px"><button class="btn ghost sm" id="replay">🎧 Listen again</button></p>' : '';
    var body = '';
    var vis = (e.pic ? '<div class="qpic">' + PIC(e.pic, 'pic big') + '</div>' : '') + (e.scene ? scene(e.scene) : '');
    var sayBtn = e.say || e.listen ? ' <button class="say" style="width:38px;height:38px;font-size:16px;vertical-align:middle" id="sq" aria-label="Listen">🔊</button>' : '';
    if (e.t === 'mc' || e.t === 'tf') {
      var opts = e.t === 'tf' ? ['True', 'False'] : e.o;
      body = vis + '<h2 class="qh">' + esc(e.q) + sayBtn + '</h2><div class="opts">' + opts.map(function (o, k) { return '<button class="opt" data-k="' + k + '">' + esc(o) + '</button>'; }).join('') + '</div>';
    } else if (e.t === 'picmc') {
      body = vis + '<h2 class="qh">' + esc(e.q) + sayBtn + '</h2><div class="opts pics">' + e.o.map(function (o, k) { return '<button class="opt" data-k="' + k + '" aria-label="Picture ' + (k + 1) + '">' + PIC(o, 'pic') + '</button>'; }).join('') + '</div>';
    } else if (e.t === 'gap') {
      body = '<h2 class="qh">' + esc(e.h || 'Complete the sentence.') + sayBtn + '</h2><p class="gapq">' + esc(e.q).replace('___', '<input id="gi" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Answer">') + '</p>';
    } else if (e.t === 'order') {
      var ws = e.a.replace(/[.?!]$/, '').split(' '), punct = (e.a.match(/[.?!]$/) || [''])[0];
      L.ord = { ws: shuffle(ws.map(function (w, k) { return { w: w, k: k }; })), pick: [], punct: punct };
      while (L.ord.ws.map(function (x) { return x.w; }).join(' ') === ws.join(' ') && ws.length > 2) L.ord.ws = shuffle(L.ord.ws);
      body = '<h2 class="qh">' + esc(e.h || 'Put the words in order.') + sayBtn + '</h2><div class="ord-line" id="ol"></div><div class="ord-bank" id="ob"></div>';
    } else if (e.t === 'speak') {
      body = '<h2 class="qh">Say it aloud. <button class="say" style="width:38px;height:38px;font-size:16px;vertical-align:middle" id="sq2" aria-label="Listen">🔊</button></h2><p class="speakq">' + esc(e.a) + '</p>' +
        '<div class="speak"><button class="btn gold" id="mic">🎙 ' + (SR ? 'Press and speak' : 'Read it aloud') + '</button>' + (SR ? ' <button class="btn ghost sm" id="skp">Can\'t speak now — skip</button>' : '') + '<p class="heard" id="hd">' + (SR ? 'Listen first if you like, then press the button and read the sentence.' : 'Your browser cannot listen. Read the sentence aloud, then press Check.') + '</p></div>';
    } else if (e.t === 'match') {
      L.mt = { left: shuffle(e.p.map(function (p, k) { return { s: p[0], k: k }; })), right: shuffle(e.p.map(function (p, k) { return { s: p[1], k: k }; })), sel: null, ok: 0, miss: 0 };
      body = '<h2 class="qh">Match the pairs.</h2><div class="match"><div class="opts" id="ml">' + L.mt.left.map(function (x) { return '<button class="opt" data-k="' + x.k + '">' + esc(x.s) + '</button>'; }).join('') + '</div><div class="opts" id="mr">' + L.mt.right.map(function (x) { return '<button class="opt" data-k="' + x.k + '">' + esc(x.s) + '</button>'; }).join('') + '</div></div>';
    }
    var teach = L.teach ? '<div class="teachbar"><button class="btn ghost sm" id="rv">👁 ' + esc(t('reveal')) + '</button><button class="btn sm" id="tn">' + esc(t('next')) + ' ›</button></div>' : '';
    v.innerHTML = '<div class="player">' + pTop() + peek + body + teach + '</div>' + (e.t === 'mc' || e.t === 'tf' || e.t === 'picmc' || e.t === 'match' || L.teach ? '' : '<div class="fb" id="fb"><div class="fb-in"><span class="msg"></span><button class="btn" id="ck" disabled>' + esc(t('check')) + '</button></div></div>');
    bindTop(); ruHint(e);
    var mpk = $('#mpk'); if (mpk) mpk.addEventListener('toggle', function () { var f = mpk.querySelector('.mframe'); if (mpk.open && !f.innerHTML) f.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(f.dataset.yt) + '?rel=0&modestbranding=1&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'; });
    if ($('#replay')) $('#replay').onclick = function () { playScript(L.l.script); };
    if (e.say || e.listen) { $('#sq').onclick = function () { say(e.listen || e.say); }; if (e.listen || e.t === 'picmc') setTimeout(function () { say(e.listen || e.say); }, 250); }
    if (L.teach) {
      $('#rv').onclick = function () { reveal(e); };
      $('#tn').onclick = function () { L.i++; drawStep(); };
    }
    if (e.t === 'mc' || e.t === 'tf' || e.t === 'picmc') {
      $$('.opts .opt').forEach(function (b) { b.onclick = function () { if (L.teach) { b.classList.add('sel'); return; } var k = +b.dataset.k, ok = e.t === 'tf' ? (k === 0) === e.a : k === e.a; $$('.opts .opt').forEach(function (x) { x.disabled = true; }); b.classList.add(ok ? 'ok' : 'bad'); if (!ok) $$('.opts .opt')[e.t === 'tf' ? (e.a ? 0 : 1) : e.a].classList.add('ok'); result(ok, e); }; });
    } else if (e.t === 'gap') {
      var gi = $('#gi'), ck = $('#ck'); if (!L.teach) { gi.oninput = function () { ck.disabled = !gi.value.trim(); }; gi.onkeydown = function (ev) { if (ev.key === 'Enter' && gi.value.trim()) ck.click(); }; setTimeout(function () { gi.focus(); }, 50);
        ck.onclick = function () { var val = norm(gi.value), ok = e.a.some(function (x) { return norm(x) === val || norm(x).replace(/^i /, '') === val; }); gi.classList.add(ok ? 'ok' : 'bad'); gi.disabled = true; result(ok, e, ok ? '' : e.a[0]); }; }
    } else if (e.t === 'order') {
      drawOrder(e);
    } else if (e.t === 'match') {
      bindMatch(e);
    } else if (e.t === 'speak' && !L.teach) bindSpeak(e);
  }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var words = function (s) { return norm(s).replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean); };
  /* "Say it aloud" exercise. Chrome and Android hear the sentence live. iPhone, iPad and the Telegram mini-app cannot
     (their built-in recognition hangs, which left this step stuck on "Listening…" with Check greyed out), so there the
     sentence is recorded and the server (/api/stt) writes down what it heard. Whatever goes wrong, the step can never
     trap the student: it stops by itself, and after a failed attempt Check opens so they can read aloud and carry on. */
  function bindSpeak(e) {
    var ck = $('#ck'), hd = $('#hd'), mic = $('#mic'), score = 0, fails = 0, cur = null;
    // "five" and "5", "per cent" and "%" count as the same word, and one wrong letter in a long word is forgiven
    var NUM = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12', fifteen: '15', twenty: '20', thirty: '30', forty: '40', fifty: '50', sixty: '60', seventy: '70', eighty: '80', ninety: '90', hundred: '100', percent: '%' };
    var nums = function (a) { return a.join(' ').replace(/per cent/g, 'percent').split(' ').map(function (w) { return NUM[w] || w; }).filter(function (w) { return w !== 'dollars' && w !== 'dollar' && w !== '%'; }); };
    var want = nums(words(String(e.a).replace(/%/g, ' percent '))), maxMs = Math.min(15000, 4000 + want.length * 700);
    $('#sq2').onclick = function () { say(e.a); };
    function grade(alts) {
      var best = '', bs = -1;
      alts.forEach(function (tr) { var said = nums(words(tr)), hit = want.filter(function (w) { return said.some(function (y) { return y === w || (w.length >= 5 && lev(w, y) <= 1); }); }).length / want.length; if (hit > bs) { bs = hit; best = tr; } });
      score = Math.round(Math.max(0, bs) * 100);
      hd.innerHTML = 'I heard: <b>“' + esc(best) + '”</b> · ' + score + '% of the words';
      ck.disabled = false;
    }
    function idle(label) { mic.disabled = false; mic.classList.remove('on'); mic.textContent = label || '🎙 Try again'; }
    function selfCheck(msg) { fails++; hd.textContent = msg; score = 100; ck.disabled = false; idle(); }   // could not listen: the student reads aloud and presses Check
    function unheard() { fails++; idle(); if (fails >= 2) return selfCheck('I still could not hear you. Read the sentence aloud, then press Check.'); hd.textContent = 'I could not hear you. Press Try again and speak a little louder.'; }
    if (!(SAY_SR || (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder))) { ck.disabled = false; ck.onclick = function () { result(true, e); }; return; }
    mic.onclick = function () {
      if (cur) { cur.stop(); return; }   // second press = stop now
      try { speechSynthesis.cancel(); } catch (x) {}
      hd.textContent = ''; ck.disabled = true; score = 0; mic.classList.add('on');
      var me = cur = { done: false, stop: function () {} };
      var end = function (fn) { if (me.done) return; me.done = true; clearTimeout(me.to); if (cur === me) cur = null; fn(); };
      if (SAY_SR) {
        var r = new SAY_SR(); r.lang = 'en-GB'; r.interimResults = false; r.maxAlternatives = 3;
        mic.textContent = '🎙 Listening…';
        me.stop = function () { try { r.abort(); } catch (x) {} end(unheard); };
        r.onresult = function (ev) { var a = []; for (var k = 0; k < ev.results[0].length; k++) a.push(ev.results[0][k].transcript); end(function () { idle(); grade(a); }); };
        r.onerror = function (ev) { var off = ev && /not-allowed|service/.test(ev.error); end(function () { off ? selfCheck('The microphone is off for this page. Read the sentence aloud, then press Check.') : unheard(); }); };
        r.onend = function () { end(unheard); };
        try { r.start(); } catch (x) { return end(unheard); }
        me.to = setTimeout(me.stop, maxMs + 3000);
        return;
      }
      mic.textContent = '⏹ Stop';
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
        if (me.done) { st.getTracks().forEach(function (x) { x.stop(); }); return; }
        var ch = [], mr;
        try { mr = new MediaRecorder(st); } catch (x) { st.getTracks().forEach(function (y) { y.stop(); }); return end(function () { selfCheck('Recording is not available here. Read the sentence aloud, then press Check.'); }); }
        mr.ondataavailable = function (ev) { if (ev.data && ev.data.size) ch.push(ev.data); };
        mr.onstop = function () {
          st.getTracks().forEach(function (x) { x.stop(); });
          var blob = ch.length ? new Blob(ch, { type: mr.mimeType || 'audio/mp4' }) : null;
          if (!blob || blob.size < 800) return end(unheard);
          mic.disabled = true; mic.classList.remove('on'); mic.textContent = '… Checking';
          var gone = setTimeout(function () { end(function () { selfCheck('I couldn’t check the recording just now. Read the sentence aloud, then press Check.'); }); }, 12000);
          fetch('/api/stt', { method: 'POST', headers: { 'Content-Type': blob.type || 'audio/mp4' }, body: blob })
            .then(function (res) { return res.ok ? res.json() : Promise.reject(res.status); })
            .then(function (d) { clearTimeout(gone); var txt = String(d.text || '').trim(); end(function () { if (!txt) return unheard(); idle(); grade([txt]); }); })
            .catch(function () { clearTimeout(gone); end(function () { selfCheck('I couldn’t check the recording just now. Read the sentence aloud, then press Check.'); }); });
        };
        me.stop = function () { clearTimeout(me.to); if (mr.state !== 'inactive') { try { mr.stop(); } catch (x) {} } };
        hd.textContent = 'Recording… say the sentence, then press Stop.';
        mr.start(); me.to = setTimeout(me.stop, maxMs);
      }).catch(function () { end(function () { selfCheck(SAY_IOS && SAY_TG ? 'Telegram cannot use the microphone. Read the sentence aloud, then press Check.' : 'The microphone is off for this page. Read the sentence aloud, then press Check.'); }); });
    };
    $('#skp').onclick = function () { if (cur) cur.stop(); mic.disabled = true; this.remove(); result(true, e, '', true); };
    ck.onclick = function () { if (cur) cur.stop(); mic.disabled = true; result(score >= 70, e, score >= 70 ? '' : 'Try to say every word: ' + e.a); };
  }
  var norm = function (s) { return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').replace(/[.?!]$/, '').trim(); };
  function reveal(e) {
    if (e.t === 'mc' || e.t === 'picmc') $$('.opts .opt')[e.a].classList.add('ok');
    else if (e.t === 'tf') $$('.opts .opt')[e.a ? 0 : 1].classList.add('ok');
    else if (e.t === 'gap') { var gi = $('#gi'); gi.value = e.a[0]; gi.classList.add('ok'); }
    else if (e.t === 'order') { $('#ol').innerHTML = '<b style="font-size:22px">' + esc(e.a) + '</b>'; }
    else if (e.t === 'match') { $('.match').innerHTML = '<div class="rule" style="grid-column:1/-1">' + e.p.map(function (p) { return '<p><b>' + esc(p[0]) + '</b> — ' + esc(p[1]) + '</p>'; }).join('') + '</div>'; }
    if (e.why) toast(e.why);
  }
  function drawOrder(e) {
    var ol = $('#ol'), ob = $('#ob'), ck = $('#ck');
    ol.innerHTML = L.ord.pick.map(function (x, k) { return '<button class="wchip" data-p="' + k + '">' + esc(x.w) + '</button>'; }).join('');
    ob.innerHTML = L.ord.ws.map(function (x, k) { var used = L.ord.pick.indexOf(x) >= 0; return '<button class="wchip' + (used ? ' used' : '') + '" data-b="' + k + '">' + esc(x.w) + '</button>'; }).join('');
    $$('[data-b]', ob).forEach(function (b) { b.onclick = function () { var x = L.ord.ws[+b.dataset.b]; if (L.ord.pick.indexOf(x) < 0) { L.ord.pick.push(x); drawOrder(e); } }; });
    $$('[data-p]', ol).forEach(function (b) { b.onclick = function () { L.ord.pick.splice(+b.dataset.p, 1); drawOrder(e); }; });
    if (ck) { ck.disabled = L.ord.pick.length !== L.ord.ws.length; ck.onclick = function () { var got = L.ord.pick.map(function (x) { return x.w; }).join(' ') + L.ord.punct, ok = norm(got) === norm(e.a); result(ok, e, ok ? '' : e.a); }; }
  }
  function bindMatch(e) {
    var M = L.mt;
    $$('#ml .opt, #mr .opt').forEach(function (b) {
      b.onclick = function () {
        if (L.teach) return;
        var side = b.parentNode.id;
        if (!M.sel || M.sel.parentNode.id === side) { if (M.sel) M.sel.classList.remove('sel'); M.sel = b; b.classList.add('sel'); return; }
        var a = M.sel; M.sel = null; a.classList.remove('sel');
        if (a.dataset.k === b.dataset.k) { a.classList.add('gone'); b.classList.add('gone'); M.ok++; beep(true); if (M.ok === e.p.length) result(M.miss === 0, e, '', true); }
        else { M.miss++; beep(false); a.classList.add('bad'); b.classList.add('bad'); setTimeout(function () { a.classList.remove('bad'); b.classList.remove('bad'); }, 500); }
      };
    });
  }
  function result(ok, e, ans, quiet) {
    var it = L.items[L.i];
    if (!it.retry) { if (ok) L.right++; }
    if (!ok && !it.retry) L.items.push({ k: it.k, e: it.e, retry: true });   // one more try at the end (not scored)
    if (!quiet) beep(ok);
    var fb = $('#fb');
    if (!fb) { fb = document.createElement('div'); fb.className = 'fb'; fb.id = 'fb'; fb.innerHTML = '<div class="fb-in"><span class="msg"></span><button class="btn" id="ck"></button></div>'; document.body.appendChild(fb); }
    fb.className = 'fb ' + (ok ? 'ok' : 'bad');
    $('.msg', fb).innerHTML = '<b>' + (ok ? '✓ ' + esc(t('correct')) : '✗ ' + esc(t('wrong'))) + '</b>' + (ans ? '<span>' + esc(t('answer')) + ': <b style="display:inline;font-size:inherit">' + esc(ans) + '</b></span>' : '') + (e.why ? '<span style="display:block">' + esc(e.why) + '</span>' : '');
    var ck = $('#ck'); ck.disabled = false; ck.className = 'btn ' + (ok ? 'ok' : 'bad'); ck.textContent = t('cont');
    ck.onclick = function () { fb.remove(); L.i++; drawStep(); }; setTimeout(function () { ck.focus(); }, 30);
  }
  /* a finished lesson: best score, XP and streak, the words, the teacher's activity list and the account (pushSoon) */
  function record(c, u, l, right, total, t0) {
    var score = total ? Math.round(right / total * 100) : 100;
    var k = key3(c.id, u.id, l.id), first = !S.done[k];
    var xp = (first ? 10 : 4) + Math.round(score / 20);
    S.done[k] = { score: Math.max(score, (S.done[k] || {}).score || 0), at: Date.now() };
    if (l.words) l.words.forEach(function (w) { S.words[w.w] = 1; });
    actEvent(c.daily ? (l.type === 'vocab' ? 'vocab' : 'article') : (l.type || 'lesson'), k, c.title + ' · ' + l.title, score, t0 ? Math.min(7200, Math.round((Date.now() - t0) / 1000)) : null);
    addXP(xp);
    var newLv = ownKeys(); if (newLv) setTimeout(function () { try { toast('🎉 Level ' + newLv + ' ' + IFClass.levelName(newLv) + ' is now open for you!'); } catch (e) {} }, 900);
    return { score: score, xp: xp, first: first };
  }
  /* ---------- lessons in the new design (app/lessons/<name>/): one task per screen, in a shadow root so the styles stay
     apart; progress goes through record() above, so XP, streak and the account work exactly as for every other lesson ---------- */
  var IXC_LESSONS = { 'ielts/u1/v': 'ielts-change' }, IXC = null, IXC_V = 2;
  function ixcBack() { var h = $('#ixc-host'); return h && h.shadowRoot ? h.shadowRoot.querySelector('#px') : null; }
  function ixcClose() { if (IXC) { try { IXC.unmount(); } catch (e) {} IXC = null; document.body.classList.remove('in-lesson'); } }
  var ixcFiles = {};   // each file once; one that failed is asked for again, one still on its way is waited for
  function ixcLoad(name) {
    var srcs = ['charts.js', 'steps.js', 'lesson.js'].map(function (f) { return '/app/lessons/' + name + '/' + f + '?v=' + IXC_V; });
    return srcs.reduce(function (p, src) { return p.then(function () { return ixcFiles[src] || (ixcFiles[src] = new Promise(function (ok, no) { var sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = function (e) { delete ixcFiles[src]; sc.remove(); no(e); }; document.head.appendChild(sc); })); }); }, Promise.resolve());
  }
  function ixcOpen(c, u, l) {
    if (!meLoaded) { view().innerHTML = '<p style="text-align:center;margin-top:40px">Loading…</p>'; return; }   // the saved place belongs to the account, so wait for it
    var k = key3(c.id, u.id, l.id), here = location.hash, qs = new URLSearchParams(here.split('?')[1] || ''), t0 = Date.now();
    var who = ME && ME.user && ME.user.id ? 'u' + String(ME.user.id).split('').reduce(function (h, ch) { return (h * 33 + ch.charCodeAt(0)) >>> 0; }, 5381).toString(36) : 'guest';
    var RK = 'ifx.run.' + who + '.' + k;   // the place in the lesson, on this device, per account
    if (!document.getElementById('ixccss')) { var st = document.createElement('style'); st.id = 'ixccss'; st.textContent = '.ixc-host{position:fixed;inset:0;z-index:60;overflow-y:auto;overscroll-behavior:contain;background:#F8F3E7}'; document.head.appendChild(st); }
    document.body.classList.add('in-lesson');
    view().innerHTML = '<div id="ixc-host" class="ixc-host" role="region" aria-label="' + esc(l.title) + '"></div>';
    ixcLoad(IXC_LESSONS[k]).then(function () {
      var host = $('#ixc-host'); if (!host || location.hash !== here || IXC) return;
      IXC = window.IXChange.mount({
        course: c, unit: u, lesson: l, host: host,
        test: { audio: qs.get('audio') === 'off', mic: qs.get('mic') === 'denied', motion: qs.get('motion') === 'off' },
        load: function () { try { return JSON.parse(localStorage.getItem(RK)); } catch (e) { return null; } },
        save: function (run) { try { if (run) localStorage.setItem(RK, JSON.stringify(run)); else localStorage.removeItem(RK); } catch (e) {} },
        know: function (w, yes) { if (yes) { if (!IFVocab.Know.mastered(S, w)) IFVocab.Know.say(S, w); } else if (S.vself && S.vself[w]) IFVocab.Know.unsay(S, w); else return; save(); },
        complete: function (right, total) { var r = record(c, u, l, right, total, t0); return { score: r.score, xp: r.xp, first: r.first, streak: S.streak }; }
      });
    }).catch(function () { var host = $('#ixc-host'); if (host) host.outerHTML = '<div class="player" style="text-align:center"><p>This lesson could not load. Check your connection and try again.</p><p><a class="btn gold" href="' + esc(here) + '" onclick="location.reload();return false">Try again</a></p></div>'; document.body.classList.remove('in-lesson'); });
  }
  function finish() {
    var fb = $('#fb'); if (fb) fb.remove();
    document.body.classList.remove('if-vocab-study');
    document.body.classList.remove('teach'); document.body.classList.remove('playing'); document.body.classList.remove('game-full'); document.body.classList.remove('in-lesson');
    var rec = record(L.c, L.u, L.l, L.right, L.total, L.t0), score = rec.score, xp = rec.xp;
    if (L.c.daily) return artDone(score, xp);
    var nx = nextLesson(L.c), st = courseStats(L.c);
    view().innerHTML = '<div class="player done-box"><div class="big">' + (score >= 80 ? '🏆' : score >= 50 ? '⭐' : '💪') + '</div><h2>' + (score >= 80 ? 'Excellent!' : score >= 50 ? 'Well done!' : 'Good effort!') + '</h2><p style="color:var(--soft)">' + esc(L.l.title) + ' · ' + esc(L.c.title) + '</p>' + (window.IFStd && IFStd.unit(L.c.id, L.u.id) ? '<p class="cando done">🎯 Unit goal · ' + esc(IFStd.unit(L.c.id, L.u.id)) + '</p>' : '') +
      '<div class="kpis"><div class="kpi"><b>+' + xp + '</b><span>XP</span></div><div class="kpi"><b>' + score + '%</b><span>accuracy</span></div><div class="kpi"><b>🔥 ' + S.streak + '</b><span>' + esc(t('streak')) + '</span></div></div>' +
      '<div class="bar" style="max-width:420px;margin:0 auto 6px;height:12px;background:var(--line)"><i style="width:' + st.p + '%"></i></div><p style="color:var(--soft);font-size:14px">' + esc(L.c.title) + ': ' + st.p + '%</p>' +
      '<p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:20px"><a class="btn ghost" href="#/course/' + L.c.id + '">Course map</a>' +
      (nx ? (unlocked(nx.ui, L.c.id) ? '<a class="btn gold" href="#/lesson/' + L.c.id + '/' + nx.u.id + '/' + nx.l.id + '">Next: ' + esc(nx.l.title) + ' →</a>' : '<a class="btn gold" href="/me/#/upgrade">🔒 Unlock the next unit</a>') : '<a class="btn gold" href="#/courses">🎉 Course complete — next level</a>') + '</p></div>';
    if (L.vf) vfSummary();
    confetti(score >= 50 ? 120 : 40);
    setNav('courses');
  }
  function confetti(n) {
    var c = document.createElement('canvas'); c.className = 'confetti'; c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
    var x = c.getContext('2d'), P = []; for (var i = 0; i < n; i++) P.push({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .5, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 4, r: Math.random() * 6.28, s: 5 + Math.random() * 6, c: ['#C9A227', '#0B2545', '#16a34a', '#2f80ed', '#ea580c', '#db2777'][i % 6] });
    var f = 0; (function tick() { f++; x.clearRect(0, 0, c.width, c.height); P.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.r += .1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (f < 160) requestAnimationFrame(tick); else c.remove(); })();
  }
  function chartSVG() {   // line graph for the IELTS Task 1 model answer
    var W = 560, H = 300, P = 44, xs = [2005, 2015, 2025], data = [['Germany', '#0B2545', [60, 80, 95]], ['Kazakhstan', '#C9A227', [10, 70, 90]], ['Brazil', '#16a34a', [15, 50, 85]]];
    var X = function (i) { return P + i * (W - P * 2) / 2; }, Y = function (v) { return H - P - v / 100 * (H - P * 1.8); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Households with internet access, 2005–2025"><text x="' + W / 2 + '" y="18" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">Households with internet access (%)</text>';
    [0, 25, 50, 75, 100].forEach(function (v) { s += '<line x1="' + P + '" x2="' + (W - P) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#999" stroke-opacity=".25"/><text x="' + (P - 8) + '" y="' + (Y(v) + 4) + '" font-size="11" text-anchor="end" fill="currentColor" opacity=".7">' + v + '</text>'; });
    xs.forEach(function (yr, i) { s += '<text x="' + X(i) + '" y="' + (H - P + 18) + '" font-size="12" text-anchor="middle" fill="currentColor" opacity=".8">' + yr + '</text>'; });
    data.forEach(function (d, k) { s += '<polyline fill="none" stroke="' + d[1] + '" stroke-width="3.5" stroke-linejoin="round" points="' + d[2].map(function (v, i) { return X(i) + ',' + Y(v); }).join(' ') + '"/>' + d[2].map(function (v, i) { return '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="4.5" fill="' + d[1] + '"/>'; }).join('') + '<rect x="' + (P + 10 + k * 130) + '" y="' + (H - 16) + '" width="14" height="5" fill="' + d[1] + '"/><text x="' + (P + 30 + k * 130) + '" y="' + (H - 10) + '" font-size="12" fill="currentColor">' + d[0] + '</text>'; });
    return s + '</svg>';
  }

  /* ---------- directory sections (vocabulary, grammar, games, tests, IELTS) ---------- */
  var SEC = {
    vocab: { h: 'Vocabulary', p: 'Words by level, by coursebook and for exams — with audio, games and progress.', f: [['fit', 'For you'], ['level', 'By level'], ['general', 'General'], ['business', 'Business'], ['exam', 'Exams'], ['book', 'Coursebooks'], ['young', 'Young learners'], ['all', 'All']] },
    grammar: { h: 'Grammar', p: 'Grammar from A1 to C2: short explanations, then practice and games.', f: [['fit', 'For you'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2'], ['C1', 'C1'], ['C2', 'C2'], ['all', 'All']] },
    games: { h: 'Games', p: 'Learn by playing — alone, or with your class on the big screen.', f: [['all', 'All'], ['fit', 'For you'], ['teens', 'Teens & adults'], ['young', 'Young learners'], ['ielts', 'IELTS'], ['business', 'Business'], ['class', 'Class games']] },
    tests: { h: 'Tests', p: 'Find your level, check your progress and prepare for exams. Results are saved to your account.', f: [['fit', 'For you'], ['book', 'Coursebook tests'], ['cambridge', 'Cambridge'], ['ielts', 'IELTS'], ['young', 'Young learners'], ['all', 'All']] }
  };
  function match(it, f) {
    if (f === 'all') return true; if (f === 'fit') return fits(it);
    if (LEVELS.indexOf(f) >= 0) return (it.lv || []).indexOf(f) >= 0;
    var tg = it.tags || [];
    if (f === 'teens') return tg.indexOf('teens') >= 0 || tg.indexOf('adults') >= 0 || tg.indexOf('pet') >= 0;   // PET (B1) suits teens too
    if (f === 'young') return it.tr === 'kids' || tg.indexOf('kids') >= 0 || tg.indexOf('ket') >= 0 || tg.indexOf('pet') >= 0 || tg.indexOf('starters') >= 0;
    if (f === 'general' || f === 'business' || f === 'exam' || f === 'kids') return it.tr === f || (it.tags || []).indexOf(f) >= 0;
    return (it.tags || []).indexOf(f) >= 0;
  }
  /* One canonical game card per family. Old #/play/:id URLs remain classic;
     adventure links pass mode=adventure through the same account gate. */
  var GAME_ADVENTURE = {
    'mind-lab':'/a/mind-lab/cases/', 'city-tycoon':'/a/city-tycoon/street/', 'money-map':'/a/money-map/road/',
    'block-quest':'/a/block-quest/bay/', 'chess':'/a/if-english/gameroom/chess-club/',
    'chess-lessons':'/a/if-english/gameroom/chess-club/#garden', 'alias':'/a/if-english/gameroom/summit/',
    'taboo':'/a/if-english/gameroom/front-page/', 'spyfall':'/a/if-english/gameroom/secret-guest/',
    'alibi':'/a/if-english/gameroom/one-evening/', 'arena':'/play/districts/'
  };
  // Each game has one primary catalogue category. Age and play mode are separate filters.
  var GAME_GROUPS = [
    ['brain','Brain Training','Тренировка мозга','Ми жаттығулары','🧠','Memory, focus, speed and language.',['mind-lab','mind-lab-kids']],
    ['adventure','Action & Adventure','Приключения','Шытырман оқиғалар','🏁','Race, explore and solve challenges.',['if-kart','kart-ket','kart-pet','block-quest','bq-kids','bq-ket','bq-pet','obby-ket','obby-pet','tower-climb','tower-kids','kids-quest','kq-ket','kq-pet','kq-flyers']],
    ['language','Word & Speaking Games','Словесные и разговорные игры','Сөз және сөйлеу ойындары','💬','Explain, guess and build English words.',['alias','taboo','word-tiles']],
    ['detective','Detective Games','Детективные игры','Детектив ойындары','🔎','Find clues, question suspects and solve mysteries.',['alibi','spyfall','mafia-live','mystery-live']],
    ['strategy','Board & Strategy','Настольные и стратегические игры','Үстел және стратегия ойындары','♟','Plan, negotiate, invest and play chess.',['chess','chess-lessons','city-tycoon','money-map']],
    ['multiplayer','Play Together','Играть вместе','Бірге ойнау','🤝','Join a class room or challenge friends online.',['live','arena']]
  ];
  var GAME_MODE = {
    'mind-lab':['solo'],'mind-lab-kids':['solo'],'alias':['group'],'taboo':['group'],'word-tiles':['solo','group'],
    'alibi':['group'],'spyfall':['group'],'mafia-live':['group','online'],'mystery-live':['solo','group','online'],
    'chess':['solo','group'],'chess-lessons':['solo'],'city-tycoon':['group'],'money-map':['group'],
    'live':['solo','group','online'],'arena':['online'],
    'if-kart':['solo'],'kart-ket':['solo'],'kart-pet':['solo'],'block-quest':['solo'],'bq-kids':['solo'],
    'bq-ket':['solo'],'bq-pet':['solo'],'obby-ket':['solo'],'obby-pet':['solo'],'tower-climb':['solo'],'tower-kids':['solo'],
    'kids-quest':['solo'],'kq-ket':['solo'],'kq-pet':['solo'],'kq-flyers':['solo']
  };
  var GAME_OLD_NAME = {"live":"IF Live","mafia-live":"Mafia Live","mystery-live":"Mystery Live","spyfall":"Spyfall","alibi":"Alibi","alias":"Alias","taboo":"Taboo","arena":"IF Arena: play online","word-tiles":"Word Tiles","city-tycoon":"City Tycoon","money-map":"Money Map","chess":"Chess","chess-lessons":"Chess lessons and tips","mind-lab":"IF Mind Lab","mind-lab-kids":"IF Mind Lab Kids","if-kart":"IF Kart 3D","kart-ket":"IF Kart 3D · A2 Key","kart-pet":"IF Kart 3D · B1 PET","bq-ket":"Block Quest · A2 Key","obby-ket":"Grammar Obby · A2 Key","kq-ket":"Kids Quest · A2 Key race","bq-pet":"Block Quest · B1 PET","obby-pet":"Grammar Obby · B1 PET","kq-pet":"Kids Quest · B1 PET race","kq-flyers":"Kids Quest · Flyers race","bq-kids":"Block Quest for kids · Starters–Flyers","tower-kids":"Tower Climb for kids · Starters–Flyers","block-quest":"IF Block Quest (3D)","tower-climb":"IF Tower Climb (3D obby)","kids-quest":"IF Kids Quest"};
  var GAME_VARIANTS = {
    'block-quest': [['tower-climb','Tower Climb'],['obby-ket','Grammar Parkour · A2 Key'],['obby-pet','Grammar Parkour · B1 Preliminary']],
    'bq-kids': [['tower-kids','Tower Climb Kids']],
    'chess': [['chess-lessons','Learn Chess']]
  };
  function gameGroup(id){return GAME_GROUPS.filter(function(g){return g[6].indexOf(id)>=0;})[0];}
  function gameGroupTitle(g){return focusText(g[1],g[2],g[3]);}
  function modeLabel(mode){return {solo:focusText('Solo','Соло','Жеке'),group:focusText('Group / class','Группа / класс','Топ / сынып'),online:focusText('Online','Онлайн','Онлайн')}[mode]||mode;}
  function gameBackCategory(c){return c==='all'||c==='recommended'||c==='young'||GAME_GROUPS.some(function(g){return g[0]===c;})?c:'';}
  function gameRoute(id,mode,back){var q=mode?'mode='+encodeURIComponent(mode):'';back=gameBackCategory(back);if(back)q+=(q?'&':'')+'gh='+encodeURIComponent(back);return '#/play/'+encodeURIComponent(id)+(q?'?'+q:'');}
  function gamesReturn(back){back=gameBackCategory(back);return '#/games'+(back?'?cat='+encodeURIComponent(back):'');}
  function isYoungGame(it){return it.tr==='kids'||(it.tags||[]).some(function(t){return /^(kids|starters|movers|flyers)$/.test(t);});}
  function relatedGames(it){
    var arr=(GLEVELS[it.id]||[]).filter(function(a){return a[0]!==it.id&&(a[0]!=='bq-kids'||kindKidsForGame(it));}).concat(GAME_VARIANTS[it.id]||[]);
    if(it.id==='block-quest'&&kindKidsForGame(it))arr.push(['tower-kids','Tower Climb Kids']);
    // The existing child-specific Block Quest entry exposes its own Tower mode.
    return arr.filter(function(a,i){return byId(a[0])&&arr.findIndex(function(b){return b[0]===a[0];})===i;});
  }
  function gameHubRows(list){return list.filter(function(it){return it.id!=='chess-lessons'||!list.some(function(x){return x.id==='chess';});});}
  function gamesRecommended(list){
    var preferred=kidOnly()||APP==='kids'?['mind-lab-kids','if-kart','kids-quest','bq-kids','live']:['mind-lab','block-quest','word-tiles','live','chess','arena'];
    var usable=list.filter(function(x){return fits(x)&&canOpen(x);}), ordered=preferred.map(function(id){return usable.find(function(x){return x.id===id;});}).filter(Boolean).concat(usable), seen={},cats={};
    return ordered.filter(function(x){var cat=(gameGroup(x.id)||[])[0]||x.id;if(seen[x.id]||cats[cat])return false;seen[x.id]=cats[cat]=true;return true;}).slice(0,3);
  }
  function gameHubMatch(it,mode,level,q){
    var candidates=[it].concat(relatedGames(it).map(function(a){return byId(a[0]);}).filter(Boolean));
    return candidates.some(function(x){
      if(mode!=='all'&&(GAME_MODE[x.id]||[]).indexOf(mode)<0)return false;
      if(level!=='all'&&(x.lv||[]).indexOf(level)<0)return false;
      return !q||[x.t,x.id,x.adv,x.d,GAME_OLD_NAME[x.id]].concat(x.tags||[],x.lv||[]).filter(Boolean).join(' ').toLowerCase().indexOf(q)>=0;
    });
  }
  function curatedGames(kind) {
    var kidsOK=fullView()||mine().some(function(q){return /^(yl:|maths|ket|pet)/.test(q);});
    var kidsOnly=kind==='kids'||kidOnly();
    return IFX_DIR.filter(function(x){
      if(x.s!=='games')return false;
      if(/^(kart|bq|obby|kq)-(ket|pet|flyers)$/.test(x.id)||/^(tower-climb|tower-kids)$/.test(x.id))return false;
      if(kidsOnly)return x.tr==='kids'||x.id==='chess'||x.id==='chess-lessons'||x.id==='live';
      if(x.id==='bq-kids')return false;
      if(x.tr==='kids'&&!kidsOK)return false;
      return true; // keep previously accessible non-archived games discoverable
    });
  }
  // Original, resolution-independent IF Games iconography; no external assets or emoji art.
  function hubIcon(key){
    var icons={
      recommended:'<path d="m12 2 2.8 6.5 7 .7-5.3 4.7 1.6 6.9-6.1-3.6-6.1 3.6 1.6-6.9-5.3-4.7 7-.7L12 2Z" fill="currentColor" stroke="none"/>',
      all:'<rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/>',
      brain:'<path d="M12 5a4 4 0 0 0-7.5 2A4 4 0 0 0 3 14.6 4 4 0 0 0 8 20a4 4 0 0 0 4-2.7M12 5a4 4 0 0 1 7.5 2A4 4 0 0 1 21 14.6 4 4 0 0 1 16 20a4 4 0 0 1-4-2.7V5m-4 4 4 2m4-2-4 2m-5 5 5-2m5 2-5-2"/>',
      adventure:'<path d="M3 19V5m0 1c6-4 12 4 18 0v9c-6 4-12-4-18 0m5-9v9m6-8v9"/><path d="M8 11h6m0 1h7"/>',
      language:'<path d="M3 4h15a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-6 4v-4H3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M6 9h9m-9 4h6"/><path d="m20 11 2 0v8l-3-2h-3"/>',
      detective:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5M8 10.5h5m-2.5-2.5v5"/>',
      strategy:'<path d="M9 3h7v4l3 4-3 4v3h3v3H5v-3h3v-4l-3-1 2-7 2-3Z"/><circle cx="12" cy="8" r="1" fill="currentColor"/><path d="M8 18h8"/>',
      multiplayer:'<path d="M5 8h14c2 0 3 2 4 6l.3 2a3 3 0 0 1-5 2l-3-2H9l-3 2a3 3 0 0 1-5-2l.3-2C2 10 3 8 5 8Z"/><path d="M5 13h5m-2.5-2.5v5m8-3.5h.1m3 2h.1M7 5h10"/>',
      young:'<path d="M12 20V9M12 11C4 11 3 6 3 3c6 0 9 2 9 8Zm0 4c8 0 9-5 9-8-6 0-9 2-9 8Z"/><path d="M6 21h12"/>'
    };
    return '<svg class="gh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(icons[key]||icons.all)+'</svg>';
  }
  function gameArtwork(id) {
    var shape, ink='#101B32',gold='#E8B94F',cream='#FFF1CA',blue='#A4D7EF',mint='#A7E6D0',violet='#D9C6FF',coral='#FFC6A7';
    // Composition designed as individual collectible covers.
    if(/^mind-lab/.test(id)) shape='<g stroke="#101B32" stroke-width="2.8" stroke-linejoin="round"><path d="M79 23c-12-15-33-4-33 10-13 3-17 18-7 27 1 13 13 20 25 17 2 10 12 15 15 6V23Z" fill="'+blue+'"/><path d="M81 23c12-15 33-4 33 10 13 3 17 18 7 27-1 13-13 20-25 17-2 10-12 15-15 6V23Z" fill="'+cream+'"/><path d="M54 38l14 7-8 13 12 10m35-30-14 7 8 13-12 10M80 44l-12 12 12 12 12-12Z" fill="none"/><circle cx="54" cy="37" r="4" fill="'+gold+'"/><circle cx="106" cy="37" r="4" fill="'+gold+'"/><circle cx="80" cy="55" r="6" fill="'+gold+'"/></g><path d="M21 27h13m-7-7v14m101 41h13m-7-7v14" stroke="'+cream+'" stroke-width="2.5" stroke-linecap="round"/>';
    else if(/kart/.test(id))shape='<g transform="translate(0 3)"><path d="M14 74 66 25h27l52 49-20 8H34Z" fill="#192B42"/><path d="m80 33-1 13m0 10v12" fill="none" stroke="'+cream+'" stroke-width="3" stroke-dasharray="6 4"/><path d="m48 64 10-16h43l13 16v13H48Z" fill="'+gold+'" stroke="'+ink+'" stroke-width="3"/><path d="M64 51h31l8 13H57Z" fill="'+blue+'" stroke="'+ink+'" stroke-width="2"/><rect x="45" y="68" width="14" height="18" rx="6" fill="'+ink+'"/><rect x="103" y="68" width="14" height="18" rx="6" fill="'+ink+'"/><path d="M54 71h8m39 0h8M18 45h27m82 0h21" stroke="'+cream+'" stroke-width="3" stroke-linecap="round"/></g>';
    else if(/^block-quest$|^bq-/.test(id))shape='<g stroke="'+ink+'" stroke-width="2" stroke-linejoin="round"><path d="m22 48 36-21 36 21-36 21Z" fill="'+mint+'"/><path d="M22 48v31l36 19V69Z" fill="#398B77"/><path d="M94 48v31L58 98V69Z" fill="#1C615A"/><path d="m72 29 30-17 31 17-31 18Z" fill="'+cream+'"/><path d="M72 29v34l30 17V47Z" fill="#B78640"/><path d="M133 29v34l-31 17V47Z" fill="#8A602B"/><path d="m46 24 15-9 15 9-15 9Z" fill="'+gold+'"/></g>';
    else if(/tower|obby/.test(id))shape='<g stroke="'+ink+'" stroke-width="2"><path d="m37 88 28-17 53 15-28 15Z" fill="'+mint+'"/><path d="M65 70V30l20-12 23 12v44l-23 13Z" fill="'+cream+'"/><path d="M85 40v47l23-13V30Z" fill="#9AAAFF"/><path d="m65 30 20 10 23-10-23-12Z" fill="'+gold+'"/><path d="M56 59h20v7H56Zm34-18h31v7H90ZM48 76h20v7H48Z" fill="'+gold+'"/><circle cx="118" cy="26" r="7" fill="'+cream+'"/></g>';
    else if(/^kids-quest$|^kq-/.test(id))shape='<g stroke="'+ink+'" stroke-width="2.5" stroke-linejoin="round"><path d="M79 13c-18 15-31 39-24 58l25 9 25-9c7-19-6-43-26-58Z" fill="'+cream+'"/><path d="M55 60 39 79l20-4m46-15 16 19-20-4" fill="'+coral+'"/><circle cx="80" cy="43" r="13" fill="'+blue+'"/><path d="M70 80 80 98l10-18" fill="'+gold+'"/></g><path d="M25 25h12m-6-6v12m95 4h12m-6-6v12" stroke="'+cream+'" stroke-width="3" stroke-linecap="round"/>';
    else if(/^chess/.test(id))shape='<g stroke="'+ink+'" stroke-width="2.5" stroke-linejoin="round"><path d="m22 80 58-19 57 19-57 21Z" fill="'+blue+'"/><path d="m22 80 15-5 14 5-14 5 15 5 14-5 14 4 15-5-15-5 15-5 14 5 15-5 13 5-57 21Z" fill="#314B67"/><path d="M55 73h48v9H55Z" fill="'+gold+'"/><path d="M60 72c-1-12 8-20 22-29l-15 6-14-6 8-15 16-8 14 4 8-3 8 14c11 9 15 26-5 37Z" fill="'+cream+'"/><circle cx="81" cy="34" r="3" fill="'+ink+'"/></g>';
    else if(id==='city-tycoon')shape='<g stroke="'+ink+'" stroke-width="2"><path d="M12 88h138v8H12Z" fill="#46695E"/><path d="M30 43h28v45H30Z" fill="'+mint+'"/><path d="M66 21h36v67H66Z" fill="'+cream+'"/><path d="M110 52h22v36h-22Z" fill="'+blue+'"/><path d="M37 53h14m-14 11h14m20-30h24m-24 14h24m-24 14h24m18 2h13m-13 11h13" stroke="#26445B" stroke-width="3"/><path d="m15 34 31-10 22 5 51-16 15 2" fill="none" stroke="'+gold+'" stroke-width="4" stroke-linecap="round"/></g>';
    else if(id==='money-map')shape='<g stroke="'+ink+'" stroke-width="2.5"><path d="m25 33 36-8 36 9 37-8-5 59-34 7-33-9-33 8Z" fill="'+cream+'"/><path d="m61 25 1 58m35-49-2 58" stroke="#A27235"/><path d="M38 71c15-23 25 8 39-19 10-18 26 6 41-13" stroke="#386C61" stroke-width="4" stroke-linecap="round" fill="none" stroke-dasharray="6 4"/><circle cx="112" cy="44" r="19" fill="'+gold+'"/><path d="M117 36h-8l-4 4 4 4h5l4 4-4 4h-9m6-19v22" stroke="'+ink+'" fill="none"/></g>';
    else if(id==='word-tiles')shape='<g stroke="'+ink+'" stroke-width="2.5" font-family="system-ui,sans-serif" font-size="24" font-weight="800" text-anchor="middle" fill="'+ink+'"><rect x="31" y="18" width="42" height="42" rx="8" fill="'+cream+'"/><text x="52" y="47" stroke="none">W</text><rect x="78" y="18" width="42" height="42" rx="8" fill="'+gold+'"/><text x="99" y="47" stroke="none">O</text><rect x="78" y="65" width="42" height="33" rx="8" fill="'+mint+'"/><text x="99" y="90" stroke="none">R</text><rect x="31" y="65" width="42" height="33" rx="8" fill="'+blue+'"/><text x="52" y="90" stroke="none">D</text></g>';
    else if(id==='alias'||id==='taboo')shape='<g stroke="'+ink+'" stroke-width="2.5" stroke-linejoin="round"><path d="M24 24h80v39H72L52 79V63H24Z" fill="'+mint+'"/><path d="M83 47h51v37h-12l-13 12V84H83Z" fill="'+cream+'"/><path d="M39 37h48M39 46h32m56 15h-31m31 8h-22" stroke="#3B716A" stroke-width="3" stroke-linecap="round"/>'+(id==='taboo'?'<circle cx="117" cy="27" r="16" fill="'+coral+'"/><path d="m105 38 24-23" stroke="#8F3332" stroke-width="4"/>':'<path d="M9 12h13m-6-6v12m105 3 10-7" stroke="'+gold+'" stroke-width="3" stroke-linecap="round"/>')+'</g>';
    else if(id==='mafia-live'||id==='spyfall')shape='<g stroke="'+ink+'" stroke-width="2.5"><path d="M28 34 47 19l46 14 46-14-7 38-39 33L38 64Z" fill="'+violet+'"/><path d="M35 41c13 3 27 3 40 14-11 13-31 7-40-14Zm88 0c-13 3-27 3-40 14 11 13 31 7 40-14Z" fill="'+ink+'"/><path d="M74 73h13" stroke="#573B80" stroke-linecap="round" stroke-width="4"/><circle cx="24" cy="20" r="7" fill="'+gold+'"/></g>';
    else if(id==='alibi'||id==='mystery-live')shape='<g stroke="'+ink+'" stroke-width="2.5"><path d="M34 22h45l10 11h31v56H34Z" fill="'+cream+'"/><path d="M47 46h45M47 56h32m-32 10h26" stroke="#786444" stroke-width="3" stroke-linecap="round"/><circle cx="107" cy="66" r="20" fill="'+blue+'"/><circle cx="107" cy="66" r="12" fill="#45678D"/><path d="m122 82 20 18" stroke="'+gold+'" stroke-width="9" stroke-linecap="round"/><path d="m100 60 12-4" stroke="'+cream+'" stroke-width="3" stroke-linecap="round"/></g>';
    else if(id==='live'||id==='arena')shape='<g stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"><path d="M44 32h72c13 0 20 13 25 35 4 16-10 22-20 14l-20-15H59L39 81c-10 8-24 2-20-14 5-22 12-35 25-35Z" fill="'+blue+'"/><path d="M48 42h17v9h9v17H57V59h-9Z" fill="'+cream+'"/><circle cx="110" cy="47" r="6" fill="'+gold+'"/><circle cx="121" cy="58" r="6" fill="'+coral+'"/><path d="M61 18h38m-31-7h23" stroke="'+cream+'" stroke-width="4" stroke-linecap="round"/></g>';
    else shape='<rect x="32" y="25" width="96" height="63" rx="15" fill="'+cream+'" stroke="'+ink+'" stroke-width="3"/><path d="M52 56h56m-28-19v38" stroke="'+gold+'" stroke-width="5" stroke-linecap="round"/>';
    if(id==='mind-lab-kids')shape+='<path d="M22 64l4-9 4 9 10 1-8 7 3 10-9-5-8 5 2-10-7-7Z" fill="'+gold+'" stroke="'+ink+'" stroke-width="1.5"/>';
    if(id==='spyfall')shape+='<path d="M124 11c-8 0-13 6-13 13 0 11 13 20 13 20s13-9 13-20c0-7-5-13-13-13Z" fill="'+gold+'" stroke="'+ink+'" stroke-width="2"/><circle cx="124" cy="24" r="4" fill="'+ink+'"/>';
    if(id==='alibi')shape+='<circle cx="44" cy="86" r="13" fill="'+gold+'" stroke="'+ink+'" stroke-width="2"/><path d="M44 76v10l7 4" stroke="'+ink+'" stroke-width="2" fill="none" stroke-linecap="round"/>';
    if(id==='arena')shape+='<path d="m113 18 2-12 11 7 10-7 2 12 9-5-3 19h-35l-3-19Z" fill="'+gold+'" stroke="'+ink+'" stroke-width="2"/>';
    return '<svg class="game-illustration" viewBox="0 0 160 108" aria-hidden="true" focusable="false"><path d="M15 22 48 3h80l20 24-8 48-36 22H30L10 70Z" fill="#FFFFFF" opacity=".055"/><ellipse cx="80" cy="98" rx="58" ry="7" fill="#061122" opacity=".38"/>'+shape+'</svg>';
  }
  function kindKidsForGame(it){return fullView()||mine().some(function(q){return /^(yl:|maths|ket|pet)/.test(q);});}
  function gameTile(it,back) {
    var modern=GAME_ADVENTURE[it.id], classicPrimary=it.id==='mind-lab'||it.id==='arena', lock=meLoaded&&!canOpen(it), lv=it.lv||[], primary=modern&&!classicPrimary?'adventure':'';
    var label=primary?'Play adventure':'Play game', modes=(GAME_MODE[it.id]||[]).map(modeLabel).join(' · ');
    var related=relatedGames(it),genre=(gameGroup(it.id)||[])[0]||'all', genreTitle=gameGroup(it.id)?gameGroupTitle(gameGroup(it.id)):focusText('Games','Игры','Ойындар');
    return '<article class="game-tile" data-genre="'+esc(genre)+'" data-game-id="'+esc(it.id)+'"><a class="card game-main'+(lock?' locked':'')+'" href="'+esc(gameRoute(it.id,primary,back))+'">'+
      (lock?'<span class="lockb">🔒 Account / level</span>':'')+
      '<div class="game-art" data-game="'+esc(it.id)+'">'+gameArtwork(it.id)+'</div>'+
      '<div class="game-copy"><span class="game-kicker">'+esc(genreTitle)+'</span><h3>'+esc(it.t)+'</h3>'+
      (it.adv?'<p class="game-story">'+esc(it.adv)+(primary?' · Story mode':' · Extra adventure')+'</p>':'')+
      '<p class="game-desc">'+esc(it.d)+'</p>'+
      '<div class="meta">'+(lv.length?'<span class="tag">'+esc(lv[0]+(lv.length>1?'–'+lv[lv.length-1]:''))+'</span>':'')+
      (modes?'<span class="tag">'+esc(modes)+'</span>':'')+'</div>'+
      '<span class="game-cta">'+(lock?'Open details':label)+' →</span></div></a>'+
      (modern?'<a class="game-classic" href="'+esc(gameRoute(it.id,classicPrimary?'adventure':'',back))+'">'+esc(classicPrimary?it.adv+' · Play adventure':'Original '+it.t)+' →</a>':'')+
      (related.length?'<details class="game-editions"><summary>'+focusText('Levels & other modes','Уровни и другие режимы','Деңгейлер мен басқа режимдер')+' ('+related.length+')</summary><div>'+related.map(function(a){return '<a class="chip" href="'+esc(gameRoute(a[0],'',back))+'">'+esc(a[1])+'</a>';}).join('')+'</div></details>':'')+'</article>';
  }
  function gameShelf(list,back) {
    var used={},out='',rowsAll=gameHubRows(list);
    function section(title,desc,rows){if(!rows.length)return '';rows.forEach(function(x){used[x.id]=true;});
      return '<section class="game-section"><div class="sec"><h2>'+esc(title)+'</h2><p class="sec-d">'+esc(desc)+'</p></div><div class="game-grid">'+rows.map(function(x){return gameTile(x,back);}).join('')+'</div></section>';
    }
    GAME_GROUPS.forEach(function(g){var rows=g[6].map(function(id){return rowsAll.find(function(x){return x.id===id;});}).filter(Boolean);out+=section(gameGroupTitle(g),g[5],rows);});
    out+=section('More games','Choose another game to practise.',rowsAll.filter(function(x){return !used[x.id];}));
    return out;
  }
  function gameHub(gl,initial) {
    var active=gameBackCategory(initial)||'recommended', full=fullView(), title=focusText('Play & practise','Играйте и учитесь','Ойнаңыз және үйреніңіз');
    var all=gameHubRows(gl), tiles=GAME_GROUPS.filter(function(g){return all.some(function(x){return g[6].indexOf(x.id)>=0;});});
    var younger=all.some(isYoungGame);
    if(active==='young'&&!younger)active='all';
    if(active!=='all'&&active!=='recommended'&&active!=='young'&&!tiles.some(function(g){return g[0]===active;}))active='all';
    function catButton(key,name,icon){return '<button type="button" class="gh-cat" data-gh-cat="'+key+'" aria-pressed="'+(active===key)+'"><span class="gh-cat-art" aria-hidden="true">'+hubIcon(key)+'</span><b>'+esc(name)+'</b><span class="gh-cat-arrow" aria-hidden="true">›</span></button>';}
    function opt(v,n){return '<option value="'+esc(v)+'">'+esc(n)+'</option>';}
    view().innerHTML='<div class="games-hub"><div class="gh-intro"><div class="gh-intro-copy"><p class="h-eyebrow">IF GAMES</p><h1>'+esc(title)+'</h1><p>'+esc(focusText('Pick a skill or a game mode. Your progress stays with you.','Выберите навык или режим игры. Ваш прогресс сохраняется.','Дағдыны немесе ойын режимін таңдаңыз. Ілгерілеуіңіз сақталады.'))+'</p></div><div class="gh-hero-art" aria-hidden="true">'+gameArtwork('live')+'</div></div>'+
      (full?'':goalBar())+gamesChip('games')+
      '<div class="gh-tools"><label for="gh-search">'+focusText('Find a game','Найти игру','Ойын іздеу')+'</label><input id="gh-search" type="search" autocomplete="off" placeholder="'+esc(focusText('Game name or skill','Название или навык','Атауы немесе дағды'))+'"><div class="gh-filter-row"><label>'+focusText('Play mode','Режим','Режим')+'<select id="gh-mode">'+opt('all',focusText('Any mode','Все режимы','Барлық режимдер'))+['solo','group','online'].map(function(m){return opt(m,modeLabel(m));}).join('')+'</select></label><label>'+focusText('Level','Уровень','Деңгей')+'<select id="gh-level">'+opt('all',focusText('All levels','Все уровни','Барлық деңгейлер'))+['A1','A2','B1','B2','C1','C2'].map(function(l){return opt(l,l);}).join('')+'</select></label></div></div>'+
      '<h2 class="gh-heading">'+focusText('Choose a category','Выберите категорию','Санатты таңдаңыз')+'</h2><div class="gh-cats" aria-label="'+esc(focusText('Game categories','Категории игр','Ойын санаттары'))+'">'+
      catButton('recommended',focusText('For you','Для вас','Сіз үшін'),'★')+catButton('all',focusText('All games','Все игры','Барлық ойындар'),'▦')+
      tiles.map(function(g){return catButton(g[0],gameGroupTitle(g),g[4]);}).join('')+
      (younger?catButton('young',focusText('Young Learners','Для детей','Балаларға'),'🌱'):'')+'</div>'+
      '<p class="gh-status" id="gh-status" role="status" aria-live="polite"></p><div id="gh-results"></div></div>';
    function render(){
      var query=$('#gh-search').value.trim().toLowerCase(),mode=$('#gh-mode').value,level=$('#gh-level').value, filterOn=!!query||mode!=='all'||level!=='all';
      var group=GAME_GROUPS.find(function(g){return g[0]===active;}), base=all, chosen=active;
      if(active==='young')base=base.filter(isYoungGame);
      else if(group&&!query)base=base.filter(function(x){return group[6].indexOf(x.id)>=0;});
      var result=base.filter(function(x){return gameHubMatch(x,mode,level,query);});
      if(active==='recommended'&&!filterOn)result=gamesRecommended(result);
      if((active==='recommended'&&filterOn)||(query&&active!=='young'))chosen='all';
      $('#gh-status').textContent=result.length+' '+focusText('games','игр','ойын')+(active==='recommended'&&!filterOn?' · '+focusText('Recommended for you','Рекомендовано для вас','Сізге ұсынылады'):'');
      $('#gh-results').innerHTML=result.length?(active==='all'&&!query?gameShelf(result,chosen):'<div class="game-grid">'+result.map(function(x){return gameTile(x,chosen);}).join('')+'</div>'):'<p class="empty">'+focusText('No matches. Try another category, level or game name.','Ничего не найдено. Измените категорию, уровень или название.','Ештеңе табылмады. Басқа санат, деңгей немесе атауды таңдаңыз.')+'</p>';
      $$('.gh-cat').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.ghCat===active));});
    }
    $$('.gh-cat').forEach(function(b){b.onclick=function(){active=b.dataset.ghCat;$('#gh-search').value='';try{history.replaceState(null,'',gamesReturn(active));}catch(e){}render();};});
    $('#gh-search').oninput=render;$('#gh-mode').onchange=render;$('#gh-level').onchange=render;
    render();
  }
  function itemCard(it) {
    var lock = meLoaded && !canOpen(it);
    return '<a class="card' + (lock ? ' locked' : '') + '" href="#/play/' + it.id + '">' + (lock ? '<span class="lockb">🔒 Free account</span>' : (!access().signed && isFree(it) ? '<span class="lockb free">Free to try</span>' : '')) + '<span class="ic">' + it.icon + '</span><h3>' + esc(it.t) + '</h3><p>' + esc(it.d) + '</p>' + (it.adv ? '<p class="advn"><b>New adventure</b> ' + esc(it.adv) + '</p>' : '') + '<div class="meta">' + (it.lv || []).slice(0, 3).map(function (l) { return '<span class="tag ' + tagFor(it.tr) + '">' + l + '</span>'; }).join('') + ((it.lv || []).length > 3 ? '<span class="tag">+</span>' : '') + (it.tr === 'exam' ? '<span class="tag ex">Exam</span>' : it.tr === 'kids' ? '<span class="tag kd">Kids</span>' : '') + '</div></a>';
  }
  function lessonsOf(type) {   // course lessons of a kind, as cards
    var out = [];
    COURSES.forEach(function (c) { if (c.daily) return; c.units.forEach(function (u, ui) { u.lessons.forEach(function (l) { if (type.indexOf(l.type) >= 0) out.push({ c: c, u: u, ui: ui, l: l }); }); }); });
    return out;
  }
  function lessonCard(x) {
    var done = isDone(x.c.id, x.u.id, x.l.id), open = unlocked(x.ui, x.c.id);
    return '<a class="card" href="' + (open ? '#/lesson/' + x.c.id + '/' + x.u.id + '/' + x.l.id : '/me/#/upgrade') + '">' + (open ? '' : '<span class="lock">🔒</span>') + '<span class="ic">' + ICONS[x.l.type] + '</span><h3>' + esc(x.l.title) + '</h3><p>' + esc(x.c.title) + ' · ' + esc(t('unit')) + ' ' + (x.ui + 1) + '</p><div class="meta"><span class="tag ' + tagFor(x.c.track) + '">' + esc(x.c.level) + '</span>' + (done ? '<span class="tag" style="background:var(--ok-bg);color:var(--ok)">✓ ' + S.done[key3(x.c.id, x.u.id, x.l.id)].score + '%</span>' : '') + '</div></a>';
  }
  function vSection(k, f) {
    setNav(k); var sc = SEC[k]; var full = fullView(); f = full ? (f || (mine().length ? 'fit' : 'all')) : 'fit';
    var items = IFX_DIR.filter(function (x) { return x.s === k && (APP ? appItem(x) : match(x, f)); });
    if (k === 'games') { var TOP = ['mind-lab', 'mind-lab-kids']; items.sort(function (a, b) { var ia = TOP.indexOf(a.id), ib = TOP.indexOf(b.id); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); }); }   // IF Mind Lab first
    var EDITION = /^(kart|bq|obby|kq)-(ket|pet|flyers)$/;   // KET / PET / Flyers editions of the young learners' games
    if (k === 'games') {
      var gl=curatedGames(APP==='kids'?'kids':APP==='ge'?'ge':null);
      gameHub(gl,new URLSearchParams(location.hash.split('?')[1]||'').get('cat'));
      return;
    }
    var extra = '';
    if (k === 'vocab') { var vl = lessonsOf(['vocab']).filter(function (x) { return f === 'all' || f === 'level' || (f === 'business' ? x.c.track === 'business' : f === 'exam' ? x.c.track === 'exam' : f === 'general' ? x.c.track === 'general' : f === 'fit' ? myCourses().indexOf(x.c) >= 0 : false); }); if (vl.length) extra = '<div class="sec"><h2>Vocabulary lessons</h2></div><div class="grid">' + vl.map(lessonCard).join('') + '</div>'; }
    if (k === 'grammar') { var gl = lessonsOf(['grammar']).filter(function (x) { return f === 'all' || f === 'fit' ? (f === 'all' || myCourses().indexOf(x.c) >= 0) : x.c.level === f; }); if (gl.length) extra = '<div class="sec"><h2>Grammar lessons</h2></div><div class="grid">' + gl.map(lessonCard).join('') + '</div>'; }
    view().innerHTML = '<div class="page-h"><div><p class="h-eyebrow">' + esc(t(k)) + '</p><h1>' + esc(sc.h) + '</h1><p>' + esc(sc.p) + '</p></div></div>' +
      (full ? '<div class="chips">' + sc.f.map(function (x) { return '<button class="chip' + (x[0] === f ? ' on' : '') + '" data-f="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>' : goalBar()) + gamesChip(k) +
      (k === 'grammar' ? extra : '') + (items.length ? (k === 'grammar' ? '<div class="sec"><h2>Grammar games and practice</h2></div>' : '') + '<div class="grid">' + items.map(itemCard).join('') + '</div>' : (k === 'grammar' && extra ? '' : (full ? '<div class="empty">Nothing here for this filter yet. Try “All”.</div>' : '<div class="empty">Nothing for your goals here yet. <a href="#/onboard">Change goals</a></div>'))) + (k === 'vocab' ? extra : '');
    $$('[data-f]').forEach(function (b) { b.onclick = function () { vSection(k, b.dataset.f); }; });
  }
  /* Games play inside IF App: the game opens in the app frame, with a way back and a full-screen option. */
  var OLD_IDS = { 'skill-games': 'mind-lab', 'g-skill': 'mind-lab', 'g-gram': 'gram-centre', 'ielts-tests': 'ielts-centre', 'mind-lab-ielts': 'mind-lab' };
  /* the student's level from their class or goals: A0 (Beginner), A1 … C2, or PA1/A1/A2 for Starters/Movers/Flyers */
  function myLevel() {
    var m = mine(), BLV = { 'ef-a0': 'A0', 'ef-a1': 'A1', 'ef-a2': 'A2', 'ef-b1': 'B1', 'ef-b1p': 'B1', 'ef-b2': 'B2', 'ef-c1': 'C1', 'ef-c2': 'C2', 'teens-b1': 'B1', 'teens-b2': 'B2' }, Y = { 'yl:starters': 'PA1', 'yl:movers': 'A1', 'yl:flyers': 'A2' };
    for (var i = 0; i < m.length; i++) { var k = m[i]; if (/^book:/.test(k) && BLV[k.slice(5)]) return BLV[k.slice(5)]; }
    for (i = 0; i < m.length; i++) { k = m[i]; if (/^(ge|be):/.test(k)) return k.split(':')[1]; if (Y[k]) return Y[k]; if (k === 'ket') return 'A2'; if (k === 'pet') return 'B1'; }
    return '';
  }
  /* one game, several levels: the level is chosen on the game, not from separate entries in the list */
  var GLEVELS = { 'if-kart': [['if-kart', 'All levels'], ['kart-ket', 'A2 Key'], ['kart-pet', 'B1 PET']], 'block-quest': [['block-quest', 'All levels'], ['bq-kids', 'Kids A1'], ['bq-ket', 'A2 Key'], ['bq-pet', 'B1 PET']], 'kids-quest': [['kids-quest', 'All levels'], ['kq-flyers', 'Flyers'], ['kq-ket', 'A2 Key'], ['kq-pet', 'B1 PET']] };
  var GFAMILY = {}; Object.keys(GLEVELS).forEach(function (f) { GLEVELS[f].forEach(function (x) { GFAMILY[x[0]] = f; }); });
  function levelRow(fam, cur, named, kidsOK, back) { var L2 = GLEVELS[fam]; if (!L2) return ''; if (kidsOK === false) L2 = L2.filter(function (x) { return x[0] !== 'bq-kids'; }); var g = byId(fam); return '<div class="eds"><b>' + (named && g ? esc(g.t) + ' · level:' : 'Level:') + '</b> ' + L2.filter(function (x) { return byId(x[0]); }).map(function (x) { return '<a class="chip' + (x[0] === cur && !named ? ' on' : '') + '" href="' + esc(gameRoute(x[0],'',back)) + '">' + esc(x[1]) + '</a>'; }).join('') + '</div>'; }
  function vPlay(id, mode, back) {
    if (OLD_IDS[id]) id = OLD_IDS[id];
    if (VREPL[id] && BY[VREPL[id]]) return go('#/words/' + VREPL[id]);
    var it = IFX_DIR.filter(function (x) { return x.id === id; })[0];
    if (!it) return vSection('games');
    setNav(it.s === 'kids' ? 'more' : it.s);
    var backPath=it.s==='games'?gamesReturn(back):'#/'+(SEC[it.s]?it.s:'more');
    if (!canOpen(it)) {
      if (!meLoaded) { view().innerHTML = '<p style="text-align:center;margin-top:40px">Loading…</p>'; return; }
      if (S.cls && access().signed) { view().innerHTML = '<div class="join"><span class="ic">🏫</span><h2>' + esc(it.t) + '</h2><p>This isn\'t part of your class. You can open everything for your class and level: ' + esc(mine().map(function (k) { return SNAME[k]; }).join(', ')) + '.</p><div class="row" style="justify-content:center"><a class="btn gold" href="#/">Back to my class</a></div></div>'; return; }
      view().innerHTML = '<div class="join"><span class="ic">' + it.icon + '</span><h2>' + esc(it.t) + '</h2>' + (it.adv ? '<p class="advn"><b>New adventure</b> ' + esc(it.adv) + '</p>' : '') + '<p>This is part of the full IF App. Create a free account (it takes a minute) to open it — you also get the first two units of every course and 7 days of full access.</p>' +
        '<div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap"><a class="btn gold" href="' + JOIN + '">Create a free account</a><a class="btn ghost" href="/me/#/login?next=' + encodeURIComponent('/app/#/play/' + it.id) + '">Sign in</a></div>' +
        '<p class="note">🎟 Have a guest pass from IF Academy? <a href="/pass/">Scan your QR code again or type your code</a>: every game opens for 3 days.</p>' +
        '<p class="note">Free without an account: the first unit of every course, the placement test, joining a class game (IF Multiplayer), the IELTS Centre and three vocabulary courses.</p>' +
        '<a class="chip" href="' + esc(backPath) + '">← Back</a></div>';
      return;
    }
    if (!useGame(it)) {
      view().innerHTML = '<div class="join"><span class="ic">🎮</span><h2>That\'s ' + GAME_LIMIT + ' games today!</h2><p>The free account includes ' + GAME_LIMIT + ' different games a day, at every level. You can still replay today\'s games (' + gamesToday().ids.map(function (x) { var g = IFX_DIR.filter(function (y) { return y.id === x; })[0]; return g ? '<a href="#/play/' + x + '">' + esc(g.t) + '</a>' : ''; }).filter(Boolean).join(', ') + '), do your lessons, or come back tomorrow.</p>' +
        '<div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap"><a class="btn gold" href="/me/#/upgrade">Unlimited games with full access</a>' + (access().signed ? '' : '<a class="btn ghost" href="' + JOIN + '">Create a free account</a>') + '</div>' +
        '<p class="note">IF Academy students and Abdoulie\'s individual students have unlimited games free with their lessons.</p>' +
        '<a class="chip" href="' + esc(backPath) + '">← Back</a></div>';
      return;
    }
    if (mode==='adventure' && GAME_ADVENTURE[it.id]) it=Object.assign({},it,{href:GAME_ADVENTURE[it.id]});
    if (/^mind-lab/.test(it.id)) { var mlv = myLevel(); if (mlv) it = Object.assign({}, it, { href: it.href + (it.href.indexOf('?') >= 0 ? '&' : '?') + 'lv=' + mlv }); }   // Mind Lab opens at the student's level
    view().innerHTML = '<div class="playbar"><a class="chip" href="' + esc(backPath) + '">← ' + esc(SEC[it.s] ? t(it.s) : t('more')) + '</a><b>' + it.icon + ' ' + esc(it.t) + '</b><a class="chip" href="' + esc(it.href) + '"' + (window.IF_TG ? '' : ' target="_blank" rel="noopener"') + ' data-gf="1">⛶ Full screen</a></div>' + levelRow(GFAMILY[it.id], it.id,false,undefined,back) +
      (ACT.play = { id: it.id, t: it.t, t0: Date.now() }, '') +
      '<div class="playwrap" id="pw"><iframe src="' + esc(it.href) + '" title="' + esc(it.t) + '" allow="autoplay; fullscreen; microphone" allowfullscreen></iframe>' +
      '<div class="gfx"><button type="button" id="gx" aria-label="Exit game">✕</button><button type="button" id="gf" aria-label="Full screen">⛶</button></div></div>';
    document.body.classList.add('playing'); PLAYBACK = backPath;
    gameFull(view(), window.matchMedia && matchMedia('(max-width:760px), (pointer:coarse) and (max-height:500px)').matches);
  }
  /* Leaving a game never uses history.back(): a game that changes its own page inside the frame adds steps to the
     history, and going back then only moves the frame (in the Telegram app this left a black screen). */
  var PLAYBACK = '#/games';
  function leaveGame() { var f = view().querySelector('#pw iframe'); if (f) f.remove(); document.body.classList.remove('game-full'); location.replace(location.pathname + location.search + PLAYBACK); }
  window.IF_BACK = function () { if (!document.body.classList.contains('playing')) return false; leaveGame(); return true; };   // used by the site's floating Back button (if-nav.js)
  /* game mode: the game fills the whole phone screen like a mobile game (✕ to leave, ⛶ for true full screen) */
  function gameFull(root, on) {
    var pw = root.querySelector('#pw'); if (!pw) return;
    var native = function () { var f = pw.requestFullscreen || pw.webkitRequestFullscreen; if (f) { try { var r = f.call(pw); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
      try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(function () {}); } catch (e) {} };
    var set = function (v) { document.body.classList.toggle('game-full', !!v); if (!v && (document.fullscreenElement || document.webkitFullscreenElement)) { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} } };
    var fs = root.querySelector('[data-gf]'); if (fs) fs.onclick = function (e) { e.preventDefault(); set(true); native(); };
    pw.querySelector('#gf').onclick = function () { if (document.fullscreenElement || document.webkitFullscreenElement) set(false); else { set(true); native(); } };
    pw.querySelector('#gx').onclick = function () { if (document.body.classList.contains('game-full')) set(false); else leaveGame(); };
    set(on);
  }
  function vIelts() {
    setNav('ielts');
    var c = BY.ielts, s = courseStats(c), nx = nextLesson(c);
    view().innerHTML = '<div class="page-h"><div><p class="h-eyebrow">IELTS</p><h1>IELTS: learn, then practise</h1><p>Start with the lessons — they teach the language and strategy for each part. Then practise with real-format tasks and AI marking.</p></div></div>' +
      '<div class="hello"><div class="plan"><p class="h-eyebrow" style="color:var(--gold2)">Step 1 · Lessons</p><h2>' + (nx ? esc(nx.l.title) : 'All lessons done 🎉') + '</h2><p>' + esc(c.title) + ' · ' + s.d + ' / ' + s.n + ' lessons</p>' + (nx ? '<a class="btn gold" href="#/lesson/ielts/' + nx.u.id + '/' + nx.l.id + '">' + (s.d ? t('cont') : t('start')) + ' →</a>' : '') + '<div class="lvbar"><div class="bar"><i style="width:' + s.p + '%"></i></div></div></div>' +
      '<div class="goal" style="flex-direction:column;align-items:flex-start"><h3>How to use it</h3><p style="margin:0;color:var(--soft)">1. Do a lesson. 2. Practise that part in IELTS Studio or the Speaking Lab. 3. Take a full test in the IELTS Centre to see your band.</p><a class="btn ghost sm" href="#/course/ielts">See all IELTS lessons</a></div></div>' +
      '<div class="sec"><h2>Step 2 · Practise</h2></div><div class="grid">' + IFX_DIR.filter(function (x) { return x.s === 'ielts'; }).map(itemCard).join('') + '</div>' +
      '<div class="sec"><h2>IELTS vocabulary</h2></div><div class="grid">' + IFX_DIR.filter(function (x) { return x.s === 'vocab' && (x.tags || []).indexOf('ielts') >= 0; }).map(itemCard).join('') + '</div>';
  }
  function vMore() {
    setNav('more');
    view().innerHTML = '<div class="page-h"><div><h1>More</h1></div></div><div class="grid">' + IFX_DIR.filter(function (x) { return x.s === 'more' || x.s === 'kids'; }).map(itemCard).join('') +
      '<a class="card" href="#/onboard"><span class="ic">🎯</span><h3>My courses and levels</h3><p>' + esc(mine().map(function (k) { return SNAME[k]; }).join(', ') || 'Not chosen yet') + '</p></a>' +
      '<a class="card" href="/privacy/"><span class="ic">🔒</span><h3>Privacy</h3><p>What IF Academy keeps about your study, and who can see it.</p></a>' +
      '<a class="card" href="https://t.me/intellectfirst" target="_blank" rel="noopener"><span class="ic">📣</span><h3>IF Academy on Telegram</h3><p>Join the channel: news, daily English and school announcements.</p></a>' +
      '<a class="card" href="/me/#/upgrade"><span class="ic">⭐</span><h3>Plans</h3><p>Full access for students — and the Teacher plan for classes.</p></a></div>';
  }

  /* ---------- search ---------- */
  function vSearch(q) {
    setNav('');
    var input = $('#q'); if (input && input.value !== q) input.value = q || '';
    var n = norm(q || ''); if (!n) { view().innerHTML = '<div class="empty">Type to search lessons, words, games and tests.</div>'; return; }
    if (need(COURSES.filter(function (c) { return !c.daily; }))) return;
    var words = n.split(' '), hit = function (s) { s = norm(s); return words.every(function (w) { return s.indexOf(w) >= 0; }); };
    var hl = function (s) { var out = esc(s); words.forEach(function (w) { if (w.length > 1) out = out.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return out; };
    var R = { lessons: [], words: [], apps: [] }, visibleYoung=focused()&&youngLearner()?focusAssigned(focusKind()):null;
    COURSES.forEach(function (c) { if (c.daily || (visibleYoung&&visibleYoung.indexOf(c)<0)) return; c.units.forEach(function (u, ui) { u.lessons.forEach(function (l) {
      if (hit(c.title + ' ' + u.title + ' ' + u.topic + ' ' + l.title + ' ' + TYPE[l.type] + ' ' + c.level)) R.lessons.push({ c: c, u: u, ui: ui, l: l });
      (l.words || []).forEach(function (w) { if (hit(w.w + ' ' + w.d + ' ' + (w.ru || ''))) R.words.push({ c: c, u: u, l: l, w: w }); });
    }); }); });
    IFX_DIR.forEach(function (it) { if (focused() && (it.s === 'archive' || (youngLearner() && !(focusKind()==='kids'?it.tr==='kids':fits(it)&&it.tr!=='business'&&(it.tags||[]).some(function(t){return t==='pet'||t==='ket';}))))) return; if (hit(it.t + ' ' + it.d + ' ' + (it.lv || []).join(' ') + ' ' + (it.tags || []).join(' ') + ' ' + it.s)) R.apps.push(it); });
    var html = '<div class="page-h"><div><p class="h-eyebrow">Search</p><h1>“' + esc(q) + '”</h1></div></div>';
    if (R.lessons.length) html += '<div class="res-grp"><h3>Lessons</h3>' + R.lessons.slice(0, 12).map(function (x) { return '<a class="res" href="#/lesson/' + x.c.id + '/' + x.u.id + '/' + x.l.id + '"><i>' + ICONS[x.l.type] + '</i><span><b>' + hl(x.l.title) + '</b><small>' + hl(x.c.title + ' · ' + x.u.title) + '</small></span></a>'; }).join('') + '</div>';
    if (R.words.length) html += '<div class="res-grp"><h3>Words</h3>' + R.words.slice(0, 12).map(function (x) { return '<a class="res" href="#/lesson/' + x.c.id + '/' + x.u.id + '/' + x.l.id + '"><i>🔤</i><span><b>' + hl(x.w.w) + '</b> <small>' + hl(x.w.d) + (x.w.ru ? ' · ' + hl(x.w.ru) : '') + ' — ' + esc(x.c.title) + '</small></span></a>'; }).join('') + '</div>';
    if (R.apps.length) html += '<div class="res-grp"><h3>Courses, games and tests</h3>' + R.apps.slice(0, 16).map(function (x) { return '<a class="res" href="' + esc(x.href) + '"><i>' + x.icon + '</i><span><b>' + hl(x.t) + '</b><small>' + hl(x.d) + '</small></span></a>'; }).join('') + '</div>';
    if (!R.lessons.length && !R.words.length && !R.apps.length) html += '<div class="empty">Nothing found. Try another word — e.g. “past simple”, “IELTS”, “meeting”, “B1”.</div>';
    view().innerHTML = html;
  }

  /* ---------- daily articles (teens and adults): today's article at the student's level, plus the earlier ones ---------- */
  var ART = null;   // set when the page is ready (app/articles.js loads after this file)
  var fmtDate = function (iso) { try { return new Date(iso + 'T00:00:00Z').toLocaleDateString(lang === 'en' ? 'en-GB' : lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }); } catch (e) { return iso; } };
  /** The level for articles: the one chosen on the Articles page, or the level of the active course. null = young learner (no articles). */
  function artLevel() {
    if (!ART && !LZ) return null;
    if (S.artLv && LEVELS.indexOf(S.artLv) >= 0) return S.artLv;
    var keys = mine(), act = keys.indexOf(S.active) >= 0 ? S.active : keys[0];
    var plans = (act ? [act] : []).concat(keys).map(planOf).filter(function (P) { return !P.kids; });
    if (!plans.length) return keys.length && !S.teacher ? null : 'B1';
    var lv = plans[0].level;
    return LEVELS.indexOf(lv) >= 0 ? lv : lv === 'IELTS' ? 'B2' : 'B1';
  }
  var artCourse = function (lv) { return BY['art-' + lv.toLowerCase()]; };
  /** Today's article is open to everyone; earlier articles need a (free) account. Articles for later days are closed. */
  function artOpen(c, u) {
    if (!ART.open(c.level, u.id)) return false;
    var td = ART.today(c.level); return (td && td.id === u.id) || access().signed;
  }
  function artHomeHTML() {
    var lv = artLevel();
    if (lv && !ART) {   // the articles arrive after the page itself
      lzCourse(COURSES.filter(function (c) { return c.daily; })[0]).then(function () { var box = $('#arthome'); if (box) box.outerHTML = artHomeHTML(); }).catch(function () {});
      return '<div id="arthome" style="min-height:190px"></div>';
    }
    var a = lv && ART.today(lv); if (!a) return '';
    var cid = 'art-' + lv.toLowerCase(), done = isDone(cid, a.id, 'r');
    return '<div class="sec"><h2>📰 Today\'s article</h2><a href="#/articles">All articles →</a></div>' +
      '<a class="artcard' + (done ? ' done' : '') + '" href="#/lesson/' + cid + '/' + a.id + '/r"><div><p class="h-eyebrow">' + esc(fmtDate(ART.dateOf(a))) + ' · ' + esc(lv) + ' · ' + esc(a.topic) + '</p><h3>' + esc(a.t) + '</h3>' +
      '<p>' + esc(a.text.split('\n')[0].slice(0, 150).replace(/\s+\S*$/, '')) + '…</p></div><span class="btn ' + (done ? 'ghost' : 'gold') + '">' + (done ? '✓ Read again' : 'Read · ' + ART.minutes(a) + ' min') + '</span></a>';
  }
  function vArticles(lvArg) {
    setNav('home');
    if (need(COURSES.filter(function (c) { return c.daily; }).slice(0, 1))) return;
    if (!ART) return go('#/');
    if (lvArg && LEVELS.indexOf(lvArg.toUpperCase()) >= 0) { S.artLv = lvArg.toUpperCase(); save(); }
    var lv = artLevel() || 'A1', cid = 'art-' + lv.toLowerCase(), list = ART.list(lv), td = list[0], signed = access().signed;
    var html = '<div class="page-h"><div><p class="h-eyebrow">IF App · Daily articles</p><h1>A new article every day</h1><p>One original article at your level, with key words on flashcards and five questions. Reading it counts towards your daily goal.</p></div></div>' +
      '<div class="chips">' + LEVELS.map(function (l) { return '<a class="chip' + (l === lv ? ' on' : '') + '" href="#/articles/' + l + '">' + l + '</a>'; }).join('') + '</div>';
    if (!td) html += '<div class="empty">The first article arrives soon.</div>';
    else {
      var d0 = isDone(cid, td.id, 'r'), w0 = isDone(cid, td.id, 'v');
      html += '<div class="arthero"><p class="h-eyebrow" style="color:var(--gold2)">Today · ' + esc(fmtDate(ART.dateOf(td))) + ' · ' + esc(td.topic) + '</p><h2>' + esc(td.t) + '</h2><p>' + esc(td.text.split('\n')[0]) + '</p>' +
        '<p class="row" style="gap:10px;flex-wrap:wrap;margin-top:16px"><a class="btn gold" href="#/lesson/' + cid + '/' + td.id + '/r">' + (d0 ? '✓ Read again' : 'Read the article · ' + ART.minutes(td) + ' min') + ' →</a><a class="btn ghost light" href="#/lesson/' + cid + '/' + td.id + '/v">🔤 Key words' + (w0 ? ' ✓' : '') + '</a></p></div>';
      if (list.length > 1) {
        html += '<div class="sec"><h2>Earlier articles</h2></div>' + (signed ? '' : '<p class="artnote">Today\'s article is free for everyone. <a href="' + JOIN + '">Create a free account</a> to read the earlier ones.</p>') +
          '<div class="artlist">' + list.slice(1).map(function (a) {
            var dn = isDone(cid, a.id, 'r');
            return '<a class="artrow' + (signed ? '' : ' locked') + '" href="' + (signed ? '#/lesson/' + cid + '/' + a.id + '/r' : JOIN) + '"><span class="d">' + esc(fmtDate(ART.dateOf(a))) + '</span><span class="t"><b>' + esc(a.t) + '</b><small>' + esc(a.topic) + ' · ' + ART.minutes(a) + ' min</small></span><span class="s">' + (signed ? (dn ? '✓ ' + S.done[key3(cid, a.id, 'r')].score + '%' : '→') : '🔒') + '</span></a>';
          }).join('') + '</div>';
      }
    }
    view().innerHTML = html;
  }
  function artDone(score, xp) {
    var u = L.u, cid = L.c.id, other = u.lessons.filter(function (x) { return x.id !== L.l.id && !isDone(cid, u.id, x.id); })[0];
    view().innerHTML = '<div class="player done-box"><div class="big">' + (score >= 80 ? '🏆' : score >= 50 ? '⭐' : '💪') + '</div><h2>' + (score >= 80 ? 'Excellent!' : score >= 50 ? 'Well done!' : 'Good effort!') + '</h2><p style="color:var(--soft)">' + esc(u.title) + ' · Daily article ' + esc(L.c.level) + '</p>' +
      '<div class="kpis"><div class="kpi"><b>+' + xp + '</b><span>XP</span></div><div class="kpi"><b>' + score + '%</b><span>accuracy</span></div><div class="kpi"><b>🔥 ' + S.streak + '</b><span>' + esc(t('streak')) + '</span></div></div>' +
      '<p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:20px"><a class="btn ghost" href="#/articles">All articles</a>' +
      (other ? '<a class="btn gold" href="#/lesson/' + cid + '/' + u.id + '/' + other.id + '">' + (other.type === 'vocab' ? '🔤 Learn the key words →' : '📖 Read the article →') + '</a>' : '<a class="btn gold" href="#/">Back to Home →</a>') + '</p></div>';
    confetti(score >= 50 ? 120 : 40);
    setNav('home');
  }

  /* ---------- router ---------- */
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function route() {
    lzTurn++;
    try { speechSynthesis.cancel(); } catch (e) {}
    ixcClose();
    actPlayEnd();
    if (ME && Date.now() - gateAt > 20000) loadGate();
    var fb = $('#fb'); if (fb) fb.remove();
    document.body.classList.remove('teach','if-vocab-study','if-vocab-drill','in-lesson');
    view().classList.remove('if-learner-home','if-focus','if-vocab-hub');
    delete view().dataset.learner;
    var p = location.hash.replace(/^#\/?/, '').split('?')[0].split('/'), qs = new URLSearchParams(location.hash.split('?')[1] || '');
    window.scrollTo(0, 0);
    try { focusNav(); } catch (e) {}
    try {   // the lesson bar sits just under the sticky header; Telegram's own Back button works too
      var tp = $('.top'); if (tp) document.documentElement.style.setProperty('--toph', tp.offsetHeight + 'px');
      var BB = window.Telegram && Telegram.WebApp && Telegram.WebApp.BackButton;
      if (BB && Telegram.WebApp.initData) {
        if (!window.__ifBB) { window.__ifBB = 1; BB.onClick(function () { var px = $('#px') || ixcBack(); if (px) px.click(); else if (window.IF_BACK()) return; else if (history.length > 1) history.back(); else go('#/'); }); }
        if (p[0]) BB.show(); else BB.hide();
      }
    } catch (e) {}
    setTimeout(function () { try { wireAddOns(); } catch (e) {} }, 0);
    switch (p[0]) {
      case '': if(focused()) return focusHome(); setTimeout(classStrip, 0); if (APP) return vAppHome(); vHome();
        if ((mine().length || S.teacher) && !$('.apps3') && !kidOnly()) { if (S.teacher || access().staff) { if (view().firstElementChild) view().firstElementChild.insertAdjacentHTML('afterend', appsStrip()); } else view().insertAdjacentHTML('beforeend', appsStrip().replace('<h2>IF Academy apps</h2>', '<h2>More IF Academy apps</h2>')); }
        if (!$('.own-apps')) { var os = ownerStrip(), a3 = $('.apps3'); if (os) { if (a3) a3.insertAdjacentHTML('afterend', os); else view().insertAdjacentHTML('beforeend', os); } }
        return;
      case 'onboard': return vOnboard();
      case 'level': return vLevel();
      case 'courses': return focused() ? focusCourses() : vCourses(p[1]);
      case 'practice': return focused() ? focusPractice() : vSection('games');
      case 'progress': return focused() ? focusProgress() : vHome();
      case 'course': return vCourse(p[1]);
      case 'lesson': return vLesson(p[1], p[2], p[3], qs.get('teach') === '1');
      case 'vocabulary': return vWords();
      case 'words': return vWords(p[1], p[2] && decodeURIComponent(p[2]), p[3]);
      case 'join': return focused() && mine().length ? focusHome() : mine().length ? vHome() : vOnboard();
      case 'vocab': return vWords();
      case 'grammar': case 'games': case 'tests': return vSection(p[0]);
      case 'play': return vPlay(p[1],qs.get('mode'),qs.get('gh'));
      case 'ielts': return vIelts();
      case 'articles': return vArticles(p[1]);
      case 'more': return vMore();
      case 'search': return vSearch(($('#q') || {}).value || qs.get('q') || '');
      default: return APP ? vAppHome() : vHome();
    }
  }
  /* C1–C2 and IELTS courses are English only (no Russian translations), and every teen/adult unit gets an "In context"
     lesson: listen and choose, listen and write, which sentence is right, listen and order, then say it aloud. */
  function prepCourses() {
    COURSES.forEach(function (c) {
      if (c.daily || c.ef || c._lz) return;   // an outline and its content are made after this step
      var adv = /^C/.test(c.level || '') || /^ielts/.test(c.id);   // IELTS is English only too (director, 24 Nov 2026: no translation activities)
      c.units.forEach(function (u) {
        u.lessons.forEach(function (l) { if (adv) (l.words || []).forEach(function (w) { delete w.ru; }); });
        if (c.track === 'kids' || u.lessons.some(function (l) { return l.type === 'context'; })) return;
        if (unitWords(u).length < 4) return;
        var i = u.lessons.map(function (x) { return x.type; }).indexOf('check');
        u.lessons.splice(i < 0 ? u.lessons.length : i, 0, { id: 'cx', type: 'context', title: 'Words in context: listen, write, speak' });
      });
    });
  }
  function unitWords(u) { var a = []; u.lessons.forEach(function (l) { if (l.type === 'vocab') (l.words || []).forEach(function (w) { if (!w.pic && w.e) a.push(w); }); }); return a; }
  // the exact text of the word inside its example sentence ("split hairs" in "Let's not split hairs…"), or null
  function inEx(w) { var full = w.w.replace(/\s*\(.*?\)\s*/g, ' ').trim(), j = w.e.toLowerCase().indexOf(full.toLowerCase()); if (j >= 0 && full.length > 1) return w.e.substr(j, full.length); var b = w.w.replace(/^(to |a |an |the )/i, '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/ (sb|sth|someone|something)\b/gi, '').trim(); if (b.length < 2) return null; var i = w.e.toLowerCase().indexOf(b.toLowerCase()); return i < 0 ? null : w.e.substr(i, b.length); }
  var L0c = null;
  function contextEx(u) {
    var all = unitWords(u), ok = shuffle(all.filter(inEx)), out = [], used = {};
    var pick = function (n, f) { var r = []; ok.forEach(function (w) { if (r.length < n && !used[w.w] && (!f || f(w))) { used[w.w] = 1; r.push(w); } }); return r; };
    var three = function (x) { var d = IFVocab.distract(x, all, [], 2, { text: x.e }); return shuffle([x].concat(d.length === 2 ? d : shuffle(all.filter(function (y) { return y !== x; })).slice(0, 2))); };
    pick(3).forEach(function (x) { var o = three(x); out.push({ t: 'mc', q: 'Listen. Which word or phrase do you hear?', listen: x.e, o: o.map(function (y) { return y.w; }), a: o.indexOf(x), why: x.e }); });
    pick(3).forEach(function (x) { var m = inEx(x); out.push({ t: 'gap', h: 'Listen and write the missing word or phrase.', listen: x.e, q: x.e.replace(m, '___'), a: [m, x.w], why: x.e }); });
    pick(2).forEach(function (x) {
      var far = (L0c ? otherWords(L0c, u) : []).filter(function (y) { return y.e && inEx(y); }), src = far.length >= 2 ? far : ok.filter(function (y) { return y !== x; });   // other units: a same-topic sentence may still be right with the swapped word
      var bad = shuffle(src).slice(0, 2).map(function (y) { return y.e.replace(inEx(y), inEx(x)); });
      if (bad.length < 2) return; var o = shuffle([x.e].concat(bad));
      out.push({ t: 'mc', q: 'Which sentence uses “' + x.w + '” correctly?', o: o, a: o.indexOf(x.e), why: x.w + ': ' + x.d });
    });
    pick(1, function (w) { var n = w.e.split(' ').length; return n >= 5 && n <= 13; }).forEach(function (x) { out.push({ t: 'order', h: 'Listen, then put the words in order.', listen: x.e, a: x.e }); });
    shuffle(all).slice(0, 2).forEach(function (x) { out.push({ t: 'speak', a: x.e, why: x.w + ': ' + x.d }); });
    return out;
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('DOMContentLoaded', async function () {
    document.documentElement.lang = lang;
    if (/[?&]embed=1/.test(location.search)) { document.body.classList.add('embed'); document.addEventListener('click', function (e) { var a = e.target.closest('a[href]'); if (a && a.getAttribute('href').charAt(0) !== '#') a.target = '_top'; }); }
    ART = window.IF_ARTICLES || null;
    prepCourses(); if (window.IFX_BUILD) return;   // scripts/app-split.mjs only needs the finished courses
    frame(); route(); oneSwitch();
    var asked = Date.now(), ok = await loadMe(); meLoaded = true; showMe(asked); lzAhead();
    if (!ok) meAgain(15000);
  });
})();
