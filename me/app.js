/* My IF Academy: accounts, student and teacher profiles, classes, admin. */
(function () {
  'use strict';
  var ID = window.NFIdentity, $ = function (s, r) { return (r || document).querySelector(s); };
  var view = $('#view'), USER = null, ME = null, RECOVERY = null, ADMIN = null;

  /* ---------- helpers ---------- */
  /* Yes/No question that works everywhere: the browser's dialog where it shows; inside Telegram (which blocks it)
     Telegram's own dialog or a small box on the page. */
  function ask(msg) {
    return new Promise(function (res) {
      var W = window.Telegram && window.Telegram.WebApp;
      if (W && W.initData && W.showConfirm) { try { W.showConfirm(String(msg), function (ok) { res(!!ok); }); return; } catch (e) {} }
      var t0 = Date.now(), r = false; try { r = window.confirm(msg); } catch (e) {}
      if (r) return res(true);
      if (Date.now() - t0 > 80) return res(false);   // the person pressed Cancel
      var o = document.createElement('div'); o.className = 'askbox';
      o.innerHTML = '<div class="askc" role="dialog" aria-modal="true"><p>' + esc(msg) + '</p><div class="row" style="gap:10px;justify-content:flex-end"><button class="btn ghost" data-a="0">No</button><button class="btn primary" data-a="1">Yes</button></div></div>';
      document.body.appendChild(o);
      o.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b && e.target !== o) return; o.remove(); res(!!(b && b.dataset.a === '1')); });
    });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function band(b) { return typeof b === 'number' ? (b % 1 ? b.toFixed(1) : b + '.0') : '–'; }
  function when(iso) { if (!iso) return '–'; var d = new Date(iso); return isNaN(d) ? esc(iso) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function initials(n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 3200); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  /* Where a lesson stopped is kept per class (director, 21 Dec 2026: one group must never pick up another group's slide).
     The browser's copy is keyed by class and lesson; without a class (a student on their own) by lesson only.
     The class's copy on the server is saved 2.5 s after the last move, and at once when the teacher leaves the lesson or the page. */
  function posKey(deck, cls) { return 'ifc:pos:' + (cls ? cls + ':' : '') + deck; }
  var POSQ = null;
  function queuePos(cls, deck, n) { if (POSQ && (POSQ.cls !== cls || POSQ.deck !== deck)) flushPos(); if (POSQ) clearTimeout(POSQ.t); POSQ = { cls: cls, deck: deck, n: n }; POSQ.t = setTimeout(flushPos, 2500); }
  function flushPos(beacon) {
    var q = POSQ; if (!q) return; clearTimeout(q.t); POSQ = null;
    var body = { class: q.cls, deck: q.deck, n: q.n };
    if (beacon && navigator.sendBeacon) { try { if (navigator.sendBeacon('/api/school/classroom/pos', new Blob([JSON.stringify(body)], { type: 'application/json' }))) return; } catch (e) {} }
    api('classroom/pos', { method: 'POST', body: body }).catch(function () {});
  }
  addEventListener('pagehide', function () { flushPos(true); });
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function role() { return ME && ME.profile && ME.profile.role; }
  function staff() { return role() === 'teacher' || role() === 'admin'; }
  /* answer keys: the director and verified IF teachers (and paid tutors on the live site); the server decides (lib/materials.mjs, mayOpenKey) */
  /* answer keys of one course ('ifge-b2' or 'b-ifge-b2'); the server decides again on every download */
  function mayKeys(course) { var k = ME && ME.keyCourses; return k === '*' || !!(k && k.indexOf(String(course).replace(/^b-/, '')) >= 0); }
  function paidActive(p) { return !!(p && p.paidUntil && Date.parse(p.paidUntil) > Date.now()); }
  function freeAcct() { var p = ME.profile; return role() === 'guest' && !paidActive(p) && !(p && p.trialUntil && Date.parse(p.trialUntil) > Date.now()); }
  var TRACKS = {
    'if': ['An IF Academy student', 'I study in a class or group at IF Academy'],
    'private': ['An individual student of Abdoulie Manneh', 'I have private lessons with Abdoulie'],
    'alumni': ['IF Alumni', 'I finished my course at IF Academy'],
    'outside': ['Learning on my own', 'Free account. Full access is paid'],
    'parent': ['A parent', 'My child (6–12) learns English: Young Learners and Maths in English'],
    'tutor': ['A teacher from outside IF Academy', 'I teach English and want IF App for my classes (Teacher plan)'],
    'staff': ['IF Academy staff', 'I work at IF Academy: teacher, manager, SMM, reception…']
  };
  var STAFF_POS = { teacher: 'Teacher', manager: 'Manager / administrator', smm: 'SMM (social media)', reception: 'Reception', other: 'Other' };
  function whoPicker(sel) {
    return '<label class="f">I am…</label><div class="who4" role="radiogroup">' + Object.keys(TRACKS).map(function (k) {
      return '<label class="who4c"><input type="radio" name="trk" value="' + k + '"' + (k === (sel || 'if') ? ' checked' : '') + '><span><b>' + esc(TRACKS[k][0]) + '</b><small>' + esc(TRACKS[k][1]) + '</small></span></label>';
    }).join('') + '</div><div id="posw" style="display:none;margin:-4px 0 14px"><label class="f">My position at IF Academy</label><select class="inp" id="pos">' + Object.keys(STAFF_POS).map(function (k) { return '<option value="' + k + '">' + STAFF_POS[k] + '</option>'; }).join('') + '</select><p class="small" style="margin:6px 0 0">The director or the manager confirms your staff account.</p></div>';
  }
  // main goal → the apps that fit it (lock = part of full access)
  var GOALS = [
    ['General English', [['IF App vocabulary', '/app/#/vocab', 1], ['IF Skill Games', '/a/skill-games/'], ['Grammar Game Centre', '/a/grammar-game-centre/'], ['Grammar in Use Quest', '/a/grammar-in-use-quest/'], ['Test Centres A1–C1', '/a/ef-b1-tests/', 1], ['AI practice', '/live/'], ['AI tests', '/tests/']]],
    ['IELTS', [['IELTS Centre (AI marking)', '/a/ielts/', 1], ['IELTS Speaking Lab', '/a/ielts-speaking/'], ['Band 9 Lexis', '/a/band9-lexis/'], ['AI tests', '/tests/']]],
    ['Cambridge exams (KET, PET, Flyers)', [['KET Quest', '/a/ket-quest/'], ['KET Booster Arcade', '/a/ket-booster/'], ['PET Quest', '/a/pet-quest/'], ['PET Arcade', '/a/pet-arcade/'], ['Flyers Arcade', '/a/flyers-arcade/'], ['IF Kids Quest', '/a/kids-quest/'], ['PET Test Centre', '/a/pet-tests/', 1], ['Young Learners tests', '/a/yl-tests/', 1]]],
    ['English for children', [['IF Kids Quest (story game)', '/a/kids-quest/'], ['IF Kids English', '/a/kids-english/'], ['Young Learners Centre', '/a/young-learners/'], ['Flyers Arcade', '/a/flyers-arcade/'], ['Young Learners tests', '/a/yl-tests/', 1]]],
    ['Business English', [['IF App vocabulary', '/app/#/vocab', 1], ['IF Skill Games', '/a/skill-games/'], ['AI tests', '/tests/'], ['AI practice', '/live/']]],
    ['Kazakh or Russian', [['Kazakh A1–B1', '/a/kazakh-a1-b1/'], ['Russian A1–B1', '/a/russian-a1-b1/']]]
  ];
  function goalOf(p) { var g = String((p && p.goals) || ''); for (var i = 0; i < GOALS.length; i++) if (g.indexOf(GOALS[i][0]) === 0) return GOALS[i]; return null; }
  function goalSelect(id, val) { return '<select class="inp" id="' + id + '"><option value="">Choose…</option>' + GOALS.map(function (g) { return '<option' + (String(val || '').indexOf(g[0]) === 0 ? ' selected' : '') + '>' + esc(g[0]) + '</option>'; }).join('') + '</select>'; }
  /* what to study: one or more courses and levels (changeable later in My account and in IF App) */
  var STUDY = [
    ['General English', [['ge:A1', 'A1 Beginner'], ['ge:A2', 'A2 Elementary'], ['ge:B1', 'B1 Intermediate'], ['ge:B2', 'B2 Upper-intermediate'], ['ge:C1', 'C1 Advanced'], ['ge:C2', 'C2 Proficiency']]],
    ['Business English', [['be:A2', 'Business A2'], ['be:B1', 'Business B1'], ['be:B2', 'Business B2'], ['be:C1', 'Business C1']]],
    ['Exams', [['ielts', 'IELTS'], ['ket', 'KET (A2 Key)'], ['pet', 'PET (B1 Preliminary)']]],
    ['Young learners (6–12)', [['yl:starters', 'Starters'], ['yl:movers', 'Movers'], ['yl:flyers', 'Flyers'], ['maths', 'Maths in English']]],
    ['Coursebooks (optional, up to 2)', [['book:ef-a1', 'English File Elementary'], ['book:ef-a2', 'English File Pre-intermediate'], ['book:ef-b1', 'English File Intermediate'], ['book:ef-b2', 'English File Upper-intermediate'], ['book:ef-c1', 'English File Advanced'], ['book:ef-c2', 'English File Advanced Plus (C2)'], ['book:teens-b1', 'English for Teenagers B1–B2'], ['book:teens-b2', 'English for Teenagers B2–C1'], ['book:giu', 'Grammar in Use (Intermediate)']]]
  ];
  var STUDY_NAME = {}; STUDY.forEach(function (g) { g[1].forEach(function (x) { STUDY_NAME[x[0]] = (g[0] === 'General English' ? 'General English ' : g[0] === 'Young learners (6–12)' && x[0] !== 'maths' ? 'Young Learners ' : '') + x[1]; }); });
  function studyPicker(sel, kidsFirst, compact) {
    sel = sel || []; var gs = kidsFirst ? [STUDY[3]].concat(STUDY.slice(0, 3), STUDY.slice(4)) : STUDY.slice();
    var legacy = sel.filter(function(k){return !STUDY_NAME[k] && /^book:(ef-a0|ef-b1p)$/.test(k);});
    if (legacy.length) gs.push(['Your existing coursebooks', legacy.map(function(k){return [k, k === 'book:ef-a0' ? 'English File Beginner' : 'English File Intermediate Plus'];})]);
    return '<div class="study" id="study">' + gs.map(function (g) { return '<div class="sg"><b>' + esc(g[0]) + '</b><div>' + g[1].map(function (x) { return '<label class="schip"><input type="checkbox" value="' + x[0] + '"' + (sel.indexOf(x[0]) >= 0 ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>'; }).join('') + '</div></div>'; }).join('') +
      '<p class="hint" style="margin:0">Up to <b>3 courses</b> and <b>2 coursebooks</b>.</p>' + (compact ? '' : '<label class="schip ns"><input type="checkbox" value="placement"><span>🧭 Not sure of my level: I\'ll take the placement test</span></label>') + '</div>';
  }
  /* keep to 3 courses and 2 coursebooks */
  document.addEventListener('change', function (e) { var i = e.target; if (!i.closest || !i.closest('#study') || !i.checked || i.value === 'placement') return; var book = /^book:/.test(i.value), n = [].slice.call(document.querySelectorAll('#study input:checked')).filter(function (x) { return x.value !== 'placement' && /^book:/.test(x.value) === book; }).length; if (n > (book ? 2 : 3)) { i.checked = false; toast(book ? 'You can choose up to 2 coursebooks.' : 'You can choose up to 3 courses. Untick one first.'); } });
  /* Registration, director's rule 24 Nov 2026: a learner first chooses their English level; the app then gives them the
     courses and materials of that level (General English + the English Files book of the level, and the teenagers'
     book for 12–17-year-olds at B1 or B2). Parents still choose their child's courses. */
  var LVS = [['A0', 'Beginner', 'I am just starting'], ['A1', 'Elementary', 'Simple everyday phrases'], ['A2', 'Pre-intermediate', 'Short talks about daily life'], ['B1', 'Intermediate', 'I can manage most everyday situations'], ['B2', 'Upper-intermediate', 'I speak quite fluently'], ['C1', 'Advanced', 'Complex topics, work and study'], ['C2', 'Proficiency', 'Near-native']];
  function levelPicker() {
    return '<div class="lvpick" id="lvpick">' + LVS.map(function (l) { return '<label class="schip lvo"><input type="radio" name="englv" value="' + l[0] + '"><span><b>' + l[0] + ' · ' + esc(l[1]) + '</b><small style="display:block;font-weight:400;color:var(--muted)">' + esc(l[2]) + '</small></span></label>'; }).join('') +
      '<label class="schip ns lvo"><input type="radio" name="englv" value="placement"><span>🧭 Not sure: I\'ll take the free placement test</span></label></div>';
  }
  function levelKeys(lv, age) {
    if (!lv || lv === 'placement') return [];
    var P = window.IFClass ? IFClass.forLevel(lv).filter(function (k) { return k !== 'ielts'; }) : ['ge:' + (lv === 'A0' ? 'A1' : lv)];
    if (age >= 12 && age < 18 && (lv === 'B1' || lv === 'B2')) P.push('book:teens-' + lv.toLowerCase());
    return P;
  }
  function levelValue() { var r = document.querySelector('#lvpick input:checked'); return r ? r.value : ''; }
  /* Registration, director's rule 3 Dec 2026: do not show every course. Ask the level and the kind of course (General,
     Business or Exam preparation), then suggest the courses that fit and let the learner choose ONE. */
  var KINDS = [['gen', 'General English', 'Everyday English, speaking and grammar'], ['biz', 'Business English', 'English for work and careers'], ['exam', 'Exam preparation', 'IELTS, KET, PET or Young Learners exams']];
  function kindPicker() { return '<div class="lvpick" id="kdpick">' + KINDS.map(function (k, i) { return '<label class="schip lvo"><input type="radio" name="crskind" value="' + k[0] + '"' + (i ? '' : ' checked') + '><span><b>' + esc(k[1]) + '</b><small style="display:block;font-weight:400;color:var(--muted)">' + esc(k[2]) + '</small></span></label>'; }).join('') + '</div>'; }
  function kindValue() { var r = document.querySelector('#kdpick input:checked'); return r ? r.value : 'gen'; }
  var EFN = { A0: 'English File Beginner', A1: 'English File Elementary', A2: 'English File Pre-intermediate', B1: 'English File Intermediate', B2: 'English File Upper-intermediate', C1: 'English File Advanced', C2: 'English File Advanced Plus' };
  /* the courses to suggest for a level, a kind of course and an age (first = recommended) */
  function suggestCourses(lv, kind, age) {
    if (!lv || lv === 'placement') return [];
    var ge = lv === 'A0' ? 'A1' : lv, kid = age < 12, teen = age >= 12 && age < 18, out = [];
    var yl = lv === 'A0' || lv === 'A1' ? 'starters' : lv === 'A2' ? 'movers' : 'flyers';
    if (kind === 'biz') { var bl = lv === 'A0' || lv === 'A1' ? 'A2' : lv === 'C2' ? 'C1' : lv; out.push(['be:' + bl, 'Business English ' + bl, 'IF Academy business course: meetings, emails, presentations']); }
    else if (kind === 'exam') {
      if (kid) out.push(['yl:' + yl, 'Young Learners ' + yl.charAt(0).toUpperCase() + yl.slice(1), 'Cambridge Young Learners exam course (ages 6–12)']);
      if (/^(B2|C1|C2)$/.test(lv)) out.push(['ielts', 'IELTS', 'Academic and General Training: all four skills, AI marking']);
      if (lv === 'B1') out.push(['pet', 'PET (B1 Preliminary)', 'Cambridge B1 exam course']);
      if (lv === 'A2' || lv === 'A1' || lv === 'A0') out.push(['ket', 'KET (A2 Key)', 'Cambridge A2 exam course']);
      if (lv === 'B1') out.push(['ielts', 'IELTS (from B1, for later)', 'Start preparing early: skills and vocabulary']);
      if (lv === 'A2') out.push(['pet', 'PET (B1 Preliminary, next step)', 'For when you reach B1']);
    } else {
      if (kid) out.push(['yl:' + yl, 'Young Learners ' + yl.charAt(0).toUpperCase() + yl.slice(1), 'Pictures, songs and games (ages 6–12)']);
      out.push(['ge:' + ge, 'General English ' + ge, 'IF Academy course: 12 modules with video lessons and practice']);
      if (EFN[lv]) out.push(['book:' + (window.IFClass && IFClass.PRIMARY ? IFClass.PRIMARY[lv] : 'ef-' + lv.toLowerCase()), EFN[lv], 'Coursebook lessons, unit by unit']);
      if (teen && (lv === 'B1' || lv === 'B2')) out.splice(1, 0, ['book:teens-' + lv.toLowerCase(), 'English for Teenagers B1–B2', 'For 12–17-year-olds']);
    }
    return out;
  }
  function coursePicker(list) {
    if (!list.length) return '<p class="hint" style="margin:0">Choose your level above (or the placement test) and we will suggest a course.</p>';
    return '<div class="lvpick" id="crpick">' + list.map(function (c, i) { return '<label class="schip lvo"><input type="radio" name="crs" value="' + esc(c[0]) + '"' + (i ? '' : ' checked') + '><span><b>' + esc(c[1]) + (i ? '' : ' <small style="color:var(--gold,#b08d46)">· suggested</small>') + '</b><small style="display:block;font-weight:400;color:var(--muted)">' + esc(c[2]) + '</small></span></label>'; }).join('') + '</div>';
  }
  function courseValue() { var r = document.querySelector('#crpick input:checked'); return r ? r.value : ''; }
  function studyValue() { return [].slice.call(document.querySelectorAll('#study input:checked')).map(function (i) { return i.value; }).filter(function (v) { return v !== 'placement'; }); }
  function studySummary(a) { return (a || []).map(function (k) { return STUDY_NAME[k] || k; }).join(', '); }
  /* Today's article at the student's level (from their class, or the courses chosen in their account). Young learners have none. */
  function articleBox(p) {
    var A = window.IF_ARTICLES; if (!A) return '';
    var keys = (window.IFClass && IFClass.keys(ME)) || p.study || [], lv = '', kids = false;
    var BL = { 'ef-a0': 'A1', 'ef-a1': 'A1', 'ef-a2': 'A2', 'ef-b1': 'B1', 'ef-b2': 'B2', 'ef-c1': 'C1', 'ef-c2': 'C2', 'teens-b1': 'B1', 'teens-b2': 'B2', giu: 'B1' };
    keys.forEach(function (k) {
      if (/^yl:|^maths$/.test(k)) { kids = true; return; }
      var l = /^(ge|be):/.test(k) ? k.split(':')[1].toUpperCase() : /^book:/.test(k) ? BL[k.slice(5)] : k === 'ielts' ? 'B2' : k === 'ket' ? 'A2' : k === 'pet' ? 'B1' : '';
      if (l && !lv) lv = l;
    });
    if (!lv) { if (kids) return ''; try { lv = (JSON.parse(localStorage.getItem('ifx.v1')) || {}).artLv || ''; } catch (e) {} }
    if (A.levels.indexOf(lv) < 0) lv = 'B1';
    var a = A.today(lv); if (!a) return '';
    var intro = a.text.split('\n')[0]; if (intro.length > 190) intro = intro.slice(0, 190).replace(/\s+\S*$/, '') + '…';
    return '<div class="box"><h3>📰 Today\'s article · ' + lv + '</h3><p style="margin:0 0 6px"><b>' + esc(a.t) + '</b></p><p class="small" style="margin-bottom:12px">' + esc(intro) + '</p>' +
      '<a class="btn sm" href="/app/#/lesson/art-' + lv.toLowerCase() + '/' + a.id + '/r">Read · ' + A.minutes(a) + ' min</a> <a class="btn ghost sm" href="/app/#/articles/' + lv + '">All articles</a></div>';
  }
  /* How the learner studies (director, 3 Dec 2026): online, offline at IF Academy, or both. Asked at registration; shown on the profile. */
  var MODES = [['online', '💻 Online', 'Video lessons in IF Online Classroom'], ['offline', '🏫 Offline', 'In class at IF Academy, Al-Farabi 19'], ['both', '🔁 Both', 'In class and online']];
  function modePicker(val, id) { return '<div class="lvpick mdpick" id="' + (id || 'mdpick') + '">' + MODES.map(function (m) { return '<label class="schip lvo"><input type="radio" name="' + (id || 'mdpick') + '" value="' + m[0] + '"' + (val === m[0] ? ' checked' : '') + '><span><b>' + m[1] + '</b><small style="display:block;font-weight:400;color:var(--muted)">' + esc(m[2]) + '</small></span></label>'; }).join('') + '</div>'; }
  function modeValue(id) { var r = document.querySelector('#' + (id || 'mdpick') + ' input:checked'); return r ? r.value : ''; }
  function modeBox(p) {
    return '<div class="box"><h3>How I study</h3><p class="small" style="margin:0 0 8px">' + (p.studyMode ? 'You chose: <b>' + esc((MODES.filter(function (m) { return m[0] === p.studyMode; })[0] || [0, p.studyMode])[1]) + '</b>. Change it any time.' : 'Online, offline or both? Tell us how you want to study.') + '</p>' +
      modePicker(p.studyMode || '', 'mdbox') + '<div class="row" style="margin-top:10px"><button class="btn" id="mdsave" style="width:auto">Save</button></div></div>';
  }
  function wireMode() { var b = $('#mdsave'); if (b) b.onclick = async function () { var v = modeValue('mdbox'); if (!v) return toast('Choose online, offline or both.'); b.disabled = true; try { await api('profile', { method: 'PUT', body: { studyMode: v } }); await loadMe(); toast('Saved'); } catch (e) { toast('Could not save. Please try again.'); } b.disabled = false; }; }
  /* My courses (director, 8 Dec 2026): the student's courses as 3D books they click to open — the class book (slides in
     IF Online Classroom) and every course they chose (IF App). */
  function myCoursesBox(p, classes) {
    var out = [], seen = {}, add = function (key, title, sub, href, g) { if (seen[key]) return; seen[key] = 1; out.push('<a class="mycrs" href="' + href + '"><div class="cover3d g' + g + '"><i></i><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></div><span>Open course</span></a>'); };
    (classes || []).forEach(function (c) {
      var bk = c.bookId || c.deckBook; if (!bk) return; var b = bookOf(bk);
      add(bk, b ? b.title.replace(/\s*\(.*\)$/, '') : c.label, 'My class', '#/classroom/' + encodeURIComponent(bk), /^b-ef-/.test(bk) ? 1 : /^b-(teens|gold|flyers|yl|ff)/.test(bk) ? 2 : /^b-(ket|pet|ielts)$/.test(bk) ? 3 : 0);
    });
    (p.study || []).forEach(function (k) {
      var nm = STUDY_NAME[k] || k, m;
      if ((m = /^ge:(\w+)$/.exec(k))) add(k, nm, 'IF App · course', '/app/general/#/course/ge-' + (m[1] === 'A0' ? 'a1' : m[1].toLowerCase()), 0);
      else if ((m = /^book:(ef-\w+)$/.exec(k))) add('b-' + m[1], nm, 'IF App · English File', '/app/general/#/course/' + m[1], 1);
      else if ((m = /^book:(teens-b[12])$/.exec(k))) add('b-' + m[1], nm, 'Lessons and slides', '#/classroom/b-' + m[1], 2);
      else if (/^be:/.test(k)) add(k, nm, 'IF App · Business', '/app/business/', 4);
      else if (k === 'ielts') add(k, 'IELTS', 'IF App · Exam', '/app/ielts/', 3);
      else if ((m = /^yl:(starters|movers|flyers)$/.exec(k))) add(k, nm, 'IF App · Young Learners', '/app/kids/#/course/yl-' + m[1], 2);   // straight to the course, not the app hub (QA 21 Dec 2026)
      else if (k === 'ket' || k === 'pet') add(k, nm, 'IF App · Exam', '/app/ielts/#/course/' + k, 3);
      else if (k === 'maths') add(k, nm, 'IF App · Young Learners', '/app/kids/#/course/maths', 2);
      else add(k, nm, 'IF App', '/app/', 5);
    });
    var pending = !out.length && !p.studentId && (p.placementPending || p.level === 'Not sure');
    var status = p.placementAssigned ? '<span class="hq-course-source">Placement: ' + esc(p.placementAssigned.level === 'A0' ? 'Pre-A1' : p.placementAssigned.level) + '</span>' : '';
    return '<div class="box wide2 hq-course-card"><h3>' + (p.track === 'parent' ? 'My child\'s courses' : 'My courses') + '</h3>' +
      (out.length ? '<div class="hq-course-selected"><p class="small">Your learning plan' + (p.study && p.study.length ? ' · ' + esc(studySummary(p.study)) : '') + '</p>' + status + '</div><div class="mycourses">' + out.join('') + '</div>' :
        '<div class="hq-course-intake"><h4>' + (pending ? 'Find the right level' : 'Choose your learning plan') + '</h4><p class="small">' + (pending ? 'Take your placement test. Your result will recommend and select your first app course automatically. You can change it afterwards.' : 'Your courses will appear here. Use the menu to choose a course or take a placement test.') + '</p><a class="btn sm" href="/a/placement-test/">Take placement test</a></div>') +
      (pending ? '' : goalBox(p)) + '</div>';
  }
  function goalBox(p) {
    var st = p.study || [];
    return '<details class="hq-course-menu" id="hq-course-menu"><summary><span>Change course or level</span><span class="hq-course-menu-chevron" aria-hidden="true"></span></summary><div class="hq-course-edit"><p class="small">Choose the app courses you want to study. This does not change your academy class or subscription.</p>' +
      studyPicker(st, p.track === 'parent', true) + '<div class="row hq-course-actions"><button class="btn" id="stsave" type="button">Save changes</button><button class="btn ghost" id="stcancel" type="button">Cancel</button><a href="/a/placement-test/">Retake placement test</a></div></div></details>';
  }
  function wireGoal() {
    var b = $('#stsave'), cancel = $('#stcancel'), menu = $('#hq-course-menu');
    if (!b) return;
    if (cancel) cancel.onclick = function () {
      var selected = ME.profile.study || [];
      menu.querySelectorAll('#study input').forEach(function(i){i.checked = selected.indexOf(i.value) >= 0;});
      menu.open = false; menu.querySelector('summary').focus();
    };
    b.onclick = async function () {
      var s = studyValue(); if (!s.length) return toast('Choose at least one course or level.');
      b.disabled = true;
      var body = { study: s, goals: studySummary(s) };
      var levels = s.filter(function(k){return /^(ge|be):/.test(k);}).map(function(k){return k.split(':')[1];});
      if (levels.length && levels.every(function(l){return l === levels[0];})) body.level = levels[0];
      try {
        var r = await api('profile', { method: 'PUT', body: body });
        ME.profile = r.profile; await vProfile(); toast('Saved. Your learning plan is updated.');
        var summary = $('#hq-course-menu summary'); if (summary) summary.focus({preventScroll:true});
      } catch (e) { toast('Could not save. Please try again.'); b.disabled = false; }
    };
  }
  function track() { var r = $('input[name=trk]:checked'); return r ? r.value : 'if'; }
  function welcomeMsg(res) {
    if (res && res.access && res.access !== 'free') return 'Welcome to IF Academy';
    var t = res && res.profile && res.profile.track;
    return t && t !== 'outside' ? 'Account created. Abdoulie will confirm you soon; until then you have a free account.' : 'Welcome! Your free account is ready.';
  }
  function avatar(uid, name, ver, size) {
    return '<span class="avatar ' + (size || '') + '">' + (uid && ver ? '<img src="/api/school/photo/' + uid + '?v=' + ver + '" alt="" onerror="this.remove()">' : '') + esc(initials(name)) + '</span>';
  }
  function statusChip(s) {
    var m = { active: ['ok', 'Active'], frozen: ['warn', 'Paused'], withdrawn: ['mute', 'Left'], finished: ['mute', 'Finished'] }[String(s || 'active').toLowerCase()] || ['mute', s];
    return '<span class="chip2 ' + m[0] + '">' + esc(m[1]) + '</span>';
  }
  async function api(path, opts) {
    opts = opts || {};
    var init = { method: opts.method || 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin' };
    if (opts.body) init.body = JSON.stringify(opts.body);
    var res = await fetch('/api/school/' + path, init);
    if (res.status === 401 && !opts.retried) { try { await ID.refreshSession(); } catch (e) {} return api(path, Object.assign({}, opts, { retried: true })); }
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) { var e = new Error(data.error || res.status); e.code = data.error; e.status = res.status; throw e; }
    return data;
  }
  async function aapi(path, opts) {
    opts = opts || {};
    var init = { method: opts.method || 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin' };
    if (opts.body) init.body = JSON.stringify(opts.body);
    var res = await fetch('/api/assistant/' + path, init);
    if (res.status === 401 && !opts.retried) { try { await ID.refreshSession(); } catch (e) {} return aapi(path, Object.assign({}, opts, { retried: true })); }
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) { var e = new Error(data.error || res.status); e.code = data.error; e.status = res.status; throw e; }
    return data;
  }
  async function loadMe() {
    try { USER = await ID.getUser(); } catch (e) { USER = null; }
    // signed in by a one-time link from the bot or a personal QR code (the device cookie, 14 Dec 2026): the server knows who it is
    if (!USER) { try { ME = await fetch('/api/school/me', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }); } catch (e) { ME = null; }
      if (ME) { USER = { id: (ME.user && ME.user.id) || 'device', email: (ME.user && ME.user.email) || '', user_metadata: {}, app_metadata: {}, device: true }; return; } }
    if (!USER) { ME = null; return; }
    try { ME = await api('me'); } catch (e) { ME = null; if (e.status === 401) USER = null; }
  }
  function header() {
    var who = $('#who');
    if (USER) {
      who.innerHTML = '<button class="btn ghost sm" id="out">Sign out</button>';
      $('#out').onclick = async function () { try { await ID.logout(); } catch (e) {} try { await fetch('/api/school/qr/out', { credentials: 'same-origin', redirect: 'manual' }); } catch (e) {} USER = null; ME = null; header(); go('#/login'); toast('Signed out'); };
    } else who.innerHTML = '';
    $('[data-nav=classes]').hidden = !staff();
    var cn = $('[data-nav=calendar]'); if (cn) cn.hidden = !staff();
    var rn = $('[data-nav=results]'); if (rn) rn.hidden = !staff();
    var an = $('[data-nav=activity]'); if (an) an.hidden = !staff();
    var fbn = $('[data-nav=feedback]'); if (fbn) fbn.hidden = !role() || staff();
    $('[data-nav=admin]').hidden = role() !== 'admin';
    var inv = $('[data-nav=investor]'); if (inv) inv.hidden = !(role() === 'investor' || (role() === 'admin' && !hqManager()));
    var bin = $('[data-nav=bi]'); if (bin) bin.hidden = !(role() === 'admin' && ME.profile.teacherId === 't-abdoulie');   // Business Intelligence: the director only
    if (role() === 'investor' && !/^#\/(login|register)/.test(location.hash)) { location.replace('/investor/'); return; }
    if (role() === 'admin' && !hqManager() && !window.__ifaAIload) { window.__ifaAIload = true; var sc = document.createElement('script'); sc.src = '/me/ifadmin/ai-chat.js'; document.body.appendChild(sc); }
    var ifa = $('[data-nav=ifadmin]'); if (ifa) ifa.hidden = true;   // merged into Admin
    $('[data-nav=classroom]').hidden = !role();
    var mtn = $('[data-nav=materials]'); if (mtn) mtn.hidden = !(staff() || (ME && ME.profile && ME.profile.track === 'tutor'));   // Teaching materials (director, 19 Dec 2026)
    $('[data-nav=assistant]').hidden = !role();
    var otn = $('[data-nav=teachers]'); if (otn) otn.hidden = !role();
    var lv = $('[data-nav=live]'); if (lv) { lv.hidden = !role(); lv.href = staff() ? '/live/host/' : '/live/'; }
  }
  // "More" menu (5 Dec 2026): the nav bar scrolls sideways (overflow-x:auto), which cut the dropdown off, so it opens
  // as a fixed panel under the button instead
  (function () { var mo = document.getElementById('navMore'); if (!mo) return; var mm = mo.querySelector('.nav-more-menu');
    function place() { if (!mo.open) return; var r = mo.querySelector('summary').getBoundingClientRect(); mm.style.position = 'fixed'; mm.style.top = (r.bottom + 6) + 'px'; mm.style.right = Math.max(8, innerWidth - r.right) + 'px'; mm.style.left = 'auto'; mm.style.zIndex = 1000; }
    mo.addEventListener('toggle', place); addEventListener('resize', place); addEventListener('scroll', place, { passive: true });
    document.addEventListener('click', function (e) { if (mo.open && !mo.contains(e.target)) mo.open = false; }); })();
  function setNav(k) { document.querySelectorAll('.nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.nav === k); }); var mo = document.getElementById('navMore'); if (mo) { mo.open = false; mo.classList.toggle('on', !!mo.querySelector('a.on')); } }
  var BOOK_NAMES = { 'b-ifteens13-b2': 'IF General English Teen B2, Book 1', 'b-ge-b1p': 'IF General English B1+', 'b-yl-starters': 'IF Young Learners: Starters', 'b-yl-movers': 'IF Young Learners: Movers', 'b-yl-flyers': 'IF Young Learners: Flyers', 'b-ff': 'Family and Friends (Oxford)', 'b-ff1': 'Family and Friends 1 (Oxford)', 'b-ff2': 'Family and Friends 2 (Oxford)', 'b-ff3': 'Family and Friends 3 (Oxford)', 'b-yl': 'Fun for Starters / Movers (Cambridge)', 'b-ef-a0': 'English File Beginner (A0)', 'b-ef-b1p': 'English File Intermediate Plus (B1+)', 'b-ef-c1p': 'English File Advanced Plus (C1+)', 'b-flyers': 'A2 Flyers (Fun for Flyers)', 'b-starters': 'Pre A1 Starters (Fun for Starters)', 'b-movers': 'A1 Movers (Fun for Movers)', 'b-ownit2': 'Own It! 2 (Cambridge) · PET', 'b-pet': 'B1 Preliminary (PET)', 'b-ket': 'A2 Key (KET)', 'b-gold-b2': 'Gold Experience B2', 'b-teens-b1': 'English for Teens 13–15 (B1–B2)',
    'b-speak-a2b1': 'IF Speak A2–B1', 'b-conv-b2': 'IF Conversation B2 · new', 'b-teensbook-a2b1': 'IF Teens A2–B1 · Coursebook lessons', 'b-tourism': 'IF Tourism and Hospitality · Coursebook lessons', 'b-ifge-c1': 'IF General English C1 · Video lessons', 'b-ifge-a1': 'IF General English A1 · Video lessons', 'b-ifge-a2': 'IF General English A2 · Video lessons', 'b-ifge-b1': 'IF General English B1 · Video lessons', 'b-ifge-b1p': 'IF General English B1+ · Video lessons', 'b-ifge-b2': 'IF General English B2 · Video lessons', 'b-pet-teens': 'IF PET Teens B1+ · Video and article lessons', 'b-eslb-a1': 'IF Conversation A1', 'b-eslb-a2': 'IF Conversation A2', 'b-eslb-a2b1-biz': 'IF Conversation A2–B1 Business', 'b-eslb-b1': 'IF Conversation B1', 'b-eslb-b1b2-teen': 'IF Conversation B1–B2 Teens',
    'b-eslb-b2': 'IF Conversation B2 · old slides', 'b-eslb-b2c1': 'IF Conversation B2–C1', 'b-eslb-c1': 'IF Conversation C1', 'b-eslb-c1c2': 'IF Conversation C1–C2' };
  function bookOf(id) { return ((ME && ME.books) || []).filter(function (b) { return b.id === id; })[0] || (BOOK_NAMES[id] ? { id: id, title: BOOK_NAMES[id] } : /^b-(ge|ef|teens)-[a-c][0-2]$/.test(id || '') ? { id: id, title: { ge: 'IF General English ', ef: 'English File ', teens: 'IF Teens ' }[id.split('-')[1]] + id.split('-')[2].toUpperCase() } : undefined); }
  function teacherOf(id) { return ((ME && ME.teachers) || []).filter(function (t) { return t.id === id; })[0]; }
  function modal(html) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; }
  function closeModal() { $('#modal').hidden = true; $('#modalBody').innerHTML = ''; if (closeModal.stop) { closeModal.stop(); closeModal.stop = null; } }
  $('#modalX').onclick = closeModal;
  $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });
  function panel(title, sub, inner) { return '<div class="panel"><h2>' + title + '</h2><p class="sub">' + sub + '</p>' + inner + '</div>'; }
  function err(el, msg) { var e = $('.err', el) || $('.ok-msg', el); if (e) e.remove(); var d = document.createElement('div'); d.className = 'err'; d.textContent = msg; el.appendChild(d); }
  function okm(el, msg) { var e = $('.err', el) || $('.ok-msg', el); if (e) e.remove(); var d = document.createElement('div'); d.className = 'ok-msg'; d.textContent = msg; el.appendChild(d); }
  /* logins made by the school are the phone number (sisters/brothers: 7012345678-2) → <login>@students.intellectfirst.com */
  function loginEmail(v) {
    v = String(v || '').trim();
    if (v.indexOf('@') >= 0) return v;
    var x = v.toLowerCase().replace(/\s+/g, ''), m = x.match(/^(.*\d.*)(-[2-9])$/), head = x, tail = '';
    if (m && m[1].replace(/\D/g, '').length >= 10) { head = m[1]; tail = m[2]; }
    var d = head.replace(/\D/g, '');
    var id = /^if/.test(head) ? head.replace(/[^a-z0-9]/g, '') : (d.length >= 10 ? d.slice(-10) : d);
    return id + tail + '@students.intellectfirst.com';
  }
  function authMsg(e) {
    var m = String((e && e.message) || e || '');
    if (/invalid_grant|Invalid login|No user found/i.test(m)) return 'That login and password do not match. Check the phone number or email, and the password from the school.';
    if (/confirm/i.test(m)) return 'Please confirm your email first, then sign in.';
    if (/already registered|exists/i.test(m)) return 'An account with this email already exists. Sign in instead.';
    if (/at least|weak|short/i.test(m)) return 'Choose a password with at least 8 characters.';
    return m || 'Something went wrong. Please try again.';
  }

  /* ---------- auth ---------- */
  function vLogin() {
    setNav('');
    view.innerHTML = panel('Sign in', 'One account for your IF Academy profile, classes and the IELTS Centre.',
      '<form id="f" novalidate><label class="f">Phone number or email</label><input class="inp" id="em" type="text" inputmode="email" autocomplete="username" placeholder="701 234 56 78  or  name@mail.com"><p class="hint">Got a login from the school? Type the phone number it shows.</p><label class="f">Password</label><input class="inp" id="pw" type="password" autocomplete="current-password"><button class="btn" type="submit">Sign in</button></form>' +
      '<p class="alt"><a href="#/forgot">Forgot password?</a> · New here? <a href="#/register">Create an account</a><br>Teacher or staff? <a href="#/staff">Staff registration</a></p>');
    $('#f').onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, b = $('button', f); b.disabled = true;
      try { await ID.login(loginEmail($('#em').value), $('#pw').value); await loadMe(); header(); if (!afterAuth()) go(role() ? '#/' : '#/activate'); }
      catch (e) { err(f, authMsg(e)); b.disabled = false; }
    };
  }
  /** After signing in or registering: back to the page that sent them here (e.g. the IF App). */
  function afterAuth() {
    var nx = null; try { nx = sessionStorage.getItem('if.next'); } catch (e) {}
    if (!nx || !role()) return false;
    try { sessionStorage.removeItem('if.next'); } catch (e) {}
    location.href = nx; return true;
  }
  function vRegister(isStaff, as) {
    setNav('');
    view.innerHTML = panel(isStaff ? 'Staff registration' : 'Create your account', isStaff ? 'For IF Academy teachers and staff. Your classes are linked to your account automatically by your name; if not, the administrator links them for you.' : 'For IF Academy students, Abdoulie\'s individual students, IF Alumni, parents, teachers and anyone learning English. Use the phone number you gave the school, so we can find your record.',
      '<form id="f" novalidate><div class="grid2"><div><label class="f">First name</label><input class="inp" id="fn" autocomplete="given-name"></div><div><label class="f">Surname</label><input class="inp" id="ln" autocomplete="family-name"></div></div>' +
      '<label class="f">Phone number</label><input class="inp" id="ph" type="tel" autocomplete="tel" placeholder="+7 7__ ___ __ __">' + (isStaff ? '' : '<p class="hint">Students: your own number or your parent\'s, as given to the school.</p>') +
      '<div class="grid2"><div><label class="f">Date of birth</label><input class="inp" id="bd" type="date" autocomplete="bday" max="' + new Date().toISOString().slice(0, 10) + '"></div><div><label class="f">City</label><input class="inp" id="ct" autocomplete="address-level2" value="Kostanay"></div></div>' +
      (isStaff ? '' : '<div id="parw" style="display:none"><div class="grid2"><div><label class="f">Parent / guardian</label><input class="inp" id="pn" autocomplete="off" placeholder="Name"></div><div><label class="f">Parent\'s phone</label><input class="inp" id="pp" type="tel" placeholder="+7 7__ ___ __ __"></div></div><p class="hint">For students under 18.</p></div>') +
      (isStaff ? '' : whoPicker(as === 'teacher' ? 'tutor' : as === 'parent' ? 'parent' : 'if') +
        '<div id="chw"><label class="f">Your child\'s name</label><input class="inp" id="ch" autocomplete="off" placeholder="e.g. Amina"></div>' +
        '<div id="placement-intro" hidden class="hq-course-intake"><h3>Start with your placement test</h3><p class="small">After creating your account, take the placement test. Your first IF App course is selected automatically from your result. You can change it later.</p></div><div id="lvw"><label class="f" id="lvl">Your English level</label>' + levelPicker() +
          '<label class="f" style="margin-top:14px">Type of course</label>' + kindPicker() +
          '<label class="f" style="margin-top:14px">Your course <span style="font-weight:400;color:var(--muted)">Choose one</span></label><div id="crw">' + coursePicker([]) + '</div>' +
          '<p class="hint">You can change your course any time in the app.</p></div>' +
        '<div id="mdw"><label class="f">How do you want to study?</label>' + modePicker('') + '</div>' +
        '<div class="grid2">' +
        '<div id="clw"><label class="f">Your class</label><select class="inp" id="cl"><option value="">Loading…</option></select></div></div><p class="hint" id="clh">Not in a class yet? Choose “New student”.</p>') +
      '<div id="ccw"><label class="f">' + (isStaff ? 'Staff code' : 'Code <span style="font-weight:400;color:var(--muted)">(optional)</span>') + '</label><input class="inp" id="cc" name="school-code" type="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true"><p class="hint">' + (isStaff ? 'Given to you by the school director.' : 'From your teacher: it gives full access straight away. No code? Abdoulie confirms you after you register.') + '</p></div>' +
      '<label class="f">Email <span style="font-weight:400;color:var(--muted)">(optional)</span></label><input class="inp" id="em" type="email" autocomplete="email"><p class="hint">No email? Leave it empty: you will sign in with your phone number.</p>' +
      '<label class="f">Password</label><input class="inp" id="pw" name="new-password" type="password" autocomplete="new-password" passwordrules="minlength: 8;"><p class="hint">At least 8 characters. On iPhone you can accept “Use Strong Password” or tap “Other Options” to type your own.</p>' +
      '<button class="btn" type="submit">Create account</button></form><p class="alt">Already registered? <a href="#/login">Sign in</a>' + (isStaff ? '' : ' · Teacher? <a href="#/staff">Staff registration</a>') + '</p>');
    function newIntake() { var t=track(), cl=$('#cl'); return !isStaff && (t==='outside' || t==='parent' || (t==='if' && cl && cl.value==='New student')); }
    function syncIntake() {
      if (isStaff) return;
      var isNew=newIntake(), t=track(), hide=isNew || t==='tutor' || t==='staff';
      $('#placement-intro').hidden=!isNew; $('#lvw').style.display=hide?'none':'';
      if (isNew) { var placement=document.querySelector('input[name=englv][value=placement]'); if (placement) placement.checked=true; }
      drawCourses();
    }
    function syncWho() {
      if (isStaff) return; var t = track();
      if ($('#posw')) $('#posw').style.display = t === 'staff' ? '' : 'none';
      if ($('#parw')) { var bd = $('#bd').value, age = bd ? (Date.now() - Date.parse(bd)) / 31557600000 : 99; $('#parw').style.display = (t !== 'parent' && t !== 'staff' && t !== 'tutor' && age < 18) ? '' : 'none'; }
      $('#clw').style.display = t === 'if' ? '' : 'none'; $('#clh').style.display = t === 'if' ? '' : 'none';
      $('#ccw').style.display = t === 'outside' || t === 'tutor' || t === 'parent' || t === 'staff' ? 'none' : '';
      syncIntake();
      if ($('#lvl')) $('#lvl').textContent = t === 'parent' ? 'Your child\'s English level' : 'Your English level';
      drawCourses();
      $('#chw').style.display = t === 'parent' ? '' : 'none';
      if ($('#mdw')) $('#mdw').style.display = t === 'tutor' || t === 'staff' ? 'none' : '';
      $('#clw').closest('.grid2').style.display = t === 'if' ? '' : 'none';
    }
    function drawCourses() {
      if (isStaff || !$('#crw')) return;
      var bd = $('#bd').value, age = bd ? (Date.now() - Date.parse(bd)) / 31557600000 : (track() === 'parent' ? 9 : 99);
      var keep = courseValue(), list = suggestCourses(levelValue(), kindValue(), age);
      $('#crw').innerHTML = coursePicker(list);
      if (keep) { var k = document.querySelector('#crpick input[value="' + keep + '"]'); if (k) k.checked = true; }
    }
    view.querySelectorAll('input[name=englv], input[name=crskind]').forEach(function (r) { r.addEventListener('change', drawCourses); });
    view.querySelectorAll('input[name=trk]').forEach(function (r) { r.onchange = syncWho; }); if ($('#bd')) $('#bd').addEventListener('change', syncWho); syncWho();
    if ($('#cl')) $('#cl').addEventListener('change', syncIntake);
    if ($('#cl')) fetch('/api/school/classes').then(function (r) { return r.json(); }).then(function (d) {
      var cls = (d.classes || []).filter(function (c) { return c.kind !== 'alumni'; }), ind = function (c) { return c.kind === 'individual' || /\(individual/i.test(c.label) || /^c-ind/.test(c.id || ''); };
      var opt = function (c) { return '<option value="' + esc(c.label) + '">' + esc(c.label) + (c.schedule ? ' · ' + esc(c.schedule) : '') + '</option>'; };
      $('#cl').innerHTML = '<option value="">Choose…</option><optgroup label="Groups">' + cls.filter(function (c) { return !ind(c); }).map(opt).join('') + '</optgroup><optgroup label="Individual lessons at IF Academy">' + cls.filter(ind).map(opt).join('') + '</optgroup><optgroup label="Other">' +
        '<option value="__pv">Other (individual) · private lessons with Abdoulie</option><option value="New student">New student (no class yet)</option></optgroup>';
    }).catch(function () { $('#cl').innerHTML = '<option value="New student">New student (no class yet)</option>'; });
    $('#f').onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, b = $('button', f);
      var name = ($('#fn').value.trim() + ' ' + $('#ln').value.trim()).trim(), ph = $('#ph').value.trim(), em = $('#em').value.trim(), pw = $('#pw').value, cc = $('#cc').value.trim();
      var trk = isStaff ? '' : track();
      if (cc && cc === pw) cc = '';   // iPhone's password AutoFill can paste the new password into the code box
      if (!name || !ph || (isStaff && !cc)) return err(f, isStaff ? 'Please fill in your name, phone number and staff code.' : 'Please fill in your name and phone number.');
      if (trk === 'outside' || trk === 'tutor' || trk === 'parent' || trk === 'staff') cc = '';
      var bdv = $('#bd') ? $('#bd').value : '', age = bdv ? (Date.now() - Date.parse(bdv)) / 31557600000 : 99, elv = levelValue();
      var crs = isStaff || newIntake() ? '' : courseValue(), study = isStaff || !crs ? [] : [crs], notSure = !isStaff && (newIntake() || elv === 'placement');   // one course (director, 3 Dec 2026)
      var lv = notSure ? 'Not sure' : (elv && elv !== 'placement' ? elv : ''), cl = $('#cl') ? $('#cl').value : '';
      if (cl === '__pv') trk = 'private';   // "Other (individual)" in the class list: Abdoulie's own private students
      if (trk === 'alumni') cl = 'IF Alumni'; else if (trk === 'private') cl = 'Individual (Abdoulie Manneh)'; else if (trk === 'outside' || trk === 'tutor' || trk === 'parent' || trk === 'staff') cl = '';
      if (!isStaff && trk !== 'tutor' && trk !== 'staff' && !study.length && !notSure) return err(f, !elv ? (trk === 'parent' ? 'Please choose your child\'s English level, or “Not sure”.' : 'Please choose your English level, or “Not sure”.') : 'Please choose one course.');
      var smode = isStaff ? '' : modeValue();
      if (!isStaff && trk !== 'tutor' && trk !== 'staff' && !smode) return err(f, 'Please choose how you want to study: online, offline or both.');
      if (trk === 'if' && !cl) return err(f, 'Please choose your class, or “New student”.');
      if (ph.replace(/\D/g, '').length < 10) return err(f, 'Please type the full phone number, for example +7 701 234 56 78.');
      if (em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return err(f, 'That email does not look right. Check it, or leave it empty.');
      var byPhone = !em;
      if (pw.length < 8) return err(f, 'Choose a password with at least 8 characters.');
      b.disabled = true; b.innerHTML = '<span class="spin"></span> Creating account';
      try {
        var u = null;
        if (byPhone) {   // no email: the login is the phone number (a brother or sister on the same number gets -2, -3)
          for (var k = 1; k <= 6 && !u; k++) {
            em = loginEmail(ph.replace(/\D/g, '').slice(-10) + (k > 1 ? '-' + k : ''));
            try { u = await ID.signup(em, pw, { full_name: name }); }
            catch (e4) { if (!/already|exists|registered/i.test(String(e4 && e4.message))) throw e4; }
          }
          if (!u) throw new Error('This phone number already has accounts. Sign in instead, or add an email.');
        } else u = await ID.signup(em, pw, { full_name: name });
        var actBody = { code: cc, name: name, phone: ph, level: lv, classChoice: cl, birth: $('#bd') ? $('#bd').value : '', city: $('#ct') ? $('#ct').value.trim() : '', parent: $('#pn') ? $('#pn').value.trim() : '', parentPhone: $('#pp') ? $('#pp').value.trim() : '', track: trk || undefined, staffPos: trk === 'staff' && $('#pos') ? $('#pos').value : undefined, study: study, child: $('#ch') ? $('#ch').value.trim() : '', goals: studySummary(study) || (notSure ? 'Placement test first' : ''), studyMode: smode || undefined };
        lsSet('if.pending', actBody);
        if (u && !u.confirmedAt && u.id) {   // confirm straight away so the student can sign in now
          try { var cr = await fetch('/api/school/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: u.id, email: em }) }); if (cr.ok) u.confirmedAt = new Date().toISOString(); } catch (e3) {}
        }
        if (u && u.confirmedAt) {
          await ID.login(em, pw); await loadMe(); header();
          var act = null;
          try { act = await api('activate', { method: 'POST', body: actBody }); lsSet('if.pending', null); }
          catch (e2) {
            if (e2.code === 'code' && !isStaff && actBody.code) {   // wrong student code: register anyway, the director confirms later
              try { actBody.code = ''; act = await api('activate', { method: 'POST', body: actBody }); lsSet('if.pending', null); await loadMe(); header(); toast('That code was not right, so your account is waiting for Abdoulie to confirm it. ' + welcomeMsg(act)); return go('#/'); } catch (e5) {}
            }
            toast(e2.code === 'code' ? 'Account created, but that code is not right.' : 'Account created. Please check your details.'); return go('#/activate'); }
          await loadMe(); header(); toast((byPhone ? 'Your login is your phone number: ' + em.split('@')[0] + '. ' : '') + welcomeMsg(act)); if (!afterAuth()) go('#/');
        } else f.innerHTML = '<div class="ok-msg">Almost done: open the confirmation link we emailed to <b>' + esc(em) + '</b>.</div>';
      } catch (e) { b.disabled = false; b.textContent = 'Create account'; err(f, authMsg(e)); }
    };
  }
  function vActivate() {
    setNav('');
    if (!USER) return go('#/login');
    var p = lsGet('if.pending') || {};
    view.innerHTML = panel('Finish your account', 'Tell us who you are. A code from your teacher gives full access straight away; without one you start with a free account.',
      '<form id="f" novalidate>' + whoPicker(p.track || (ME && ME.profile && ME.profile.track) || 'if') + '<label class="f">Full name</label><input class="inp" id="nm" value="' + esc(p.name || (ME && ME.profile && ME.profile.name) || USER.name || '') + '">' +
      '<label class="f">Phone number</label><input class="inp" id="ph" type="tel" value="' + esc(p.phone || (ME && ME.profile && ME.profile.phone) || '') + '">' +
      '<label class="f">Code <span style="font-weight:400;color:var(--muted)">(optional: class, individual-student or staff code)</span></label><input class="inp" id="cc" value="' + esc(p.code || '') + '"><button class="btn" type="submit">Continue</button></form>');
    var syncPos = function () { if ($('#posw')) $('#posw').style.display = track() === 'staff' ? '' : 'none'; }; view.querySelectorAll('input[name=trk]').forEach(function (r) { r.addEventListener('change', syncPos); }); syncPos();
    $('#f').onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, b = $('button', f); b.disabled = true;
      var t = track();
      try { var act = await api('activate', { method: 'POST', body: Object.assign({}, p, { code: t === 'outside' ? '' : $('#cc').value.trim(), name: $('#nm').value.trim(), phone: $('#ph').value.trim(), track: t, staffPos: t === 'staff' && $('#pos') ? $('#pos').value : undefined, classChoice: t === 'alumni' ? 'IF Alumni' : t === 'private' ? 'Individual (Abdoulie Manneh)' : (p.classChoice || '') }) }); lsSet('if.pending', null); await loadMe(); header(); toast(welcomeMsg(act)); if (!afterAuth()) go('#/'); }
      catch (e) { b.disabled = false; err(f, e.code === 'code' ? 'That code is not right. Check it with your teacher.' : 'Could not check the code. Try again.'); }
    };
  }
  function vForgot(byTg) {
    var tgm = byTg === true;
    view.innerHTML = panel('Reset your password', tgm ? 'Get the reset link in the IF Academy Telegram bot.' : 'Type your email, or the phone number you sign in with.',
      '<div class="row" style="gap:8px;margin-bottom:12px"><button type="button" class="btn ' + (tgm ? 'ghost' : '') + '" id="byEm" style="flex:1">📧 Email</button><button type="button" class="btn ' + (tgm ? '' : 'ghost') + '" id="byTg" style="flex:1">✈️ Telegram</button></div>' +
      '<form id="f" novalidate><label class="f">' + (tgm ? 'Your Telegram phone number' : 'Email or phone number') + '</label><input class="inp" id="em" ' + (tgm ? 'type="tel" inputmode="tel" placeholder="+7 7__ ___ __ __"' : 'autocomplete="username"') + '>' +
      (tgm ? '<p class="hint">The number your Telegram uses, connected to <a href="https://t.me/IF_Academy_bot" target="_blank" rel="noopener">@IF_Academy_bot</a>. Not connected yet? Open the bot, press “📱 Connect with my phone number”, then come back here.</p>' : '') +
      '<button class="btn" type="submit">Send reset link</button></form><p class="alt"><a href="#/login">Back to sign in</a></p>');
    $('#byEm').onclick = function () { vForgot(false); }; $('#byTg').onclick = function () { vForgot(true); };
    $('#f').onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, v = $('#em').value.trim(), b = $('button[type=submit]', f);
      if (tgm && v.replace(/\D/g, '').length < 10) return err(f, 'Type your full phone number.');
      if (v.length < 5) return err(f, 'Type your email or phone number.');
      b.disabled = true; var real = !tgm && v.indexOf('@') > 0 && !/@students\.intellectfirst\.com$/i.test(v);
      try { await api('recover', { method: 'POST', body: { who: v } }); } catch (e) {}
      if (real) { try { await ID.requestPasswordRecovery(v); } catch (e) {} }
      b.disabled = false;
      okm(f, tgm ? 'If this number is connected to the IF Academy bot, the reset link is in Telegram now. Open the bot and press “Get a new password”.' :
        (real ? 'If that email has an account, a reset link is on its way (check Spam too). ' : '') + 'If your account is connected to the IF Academy Telegram bot, the reset link is in the bot now. No message? Use ✈️ Telegram above, or ask the school administrator.');
    };
  }
  function vReset() {
    if (!RECOVERY) return go('#/forgot');
    view.innerHTML = panel('Choose a new password', '', '<form id="f" novalidate><label class="f">New password</label><input class="inp" id="pw" type="password" autocomplete="new-password"><button class="btn" type="submit">Save password</button></form>');
    $('#f').onsubmit = async function (ev) {
      ev.preventDefault(); var pw = $('#pw').value; if (pw.length < 8) return err(ev.target, 'At least 8 characters.');
      try { await ID.recoverPassword(RECOVERY, pw); RECOVERY = null; await loadMe(); header(); go('#/'); } catch (e) { err(ev.target, 'This link has expired. Request a new one.'); }
    };
  }

  /* ---------- photo ---------- */
  function photoDialog() {
    modal('<h2>Profile photo</h2><p class="sub" style="color:var(--muted);margin-bottom:14px">Take a photo with your camera or upload one. It is shown only to you, your teachers and the school.</p>' +
      '<div id="camWrap" hidden><video class="cam" id="cam" playsinline autoplay muted></video><div class="row" style="margin-top:10px"><button class="btn" id="snap">Take photo</button><button class="btn ghost" id="camStop">Cancel</button></div></div>' +
      '<div class="row" id="pick"><button class="btn" id="useCam">Use camera</button><label class="btn ghost" style="cursor:pointer">Upload a photo<input type="file" accept="image/*" id="file" hidden></label>' +
      (ME.profile.photo ? '<button class="btn ghost" id="rm">Remove photo</button>' : '') + '</div>');
    var stream = null;
    closeModal.stop = function () { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); };
    $('#useCam').onclick = async function () {
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 720, height: 720 } }); }
      catch (e) { return toast('Camera not available. Upload a photo instead.'); }
      $('#cam').srcObject = stream; $('#camWrap').hidden = false; $('#pick').hidden = true;
    };
    var cs = $('#camStop'); if (cs) cs.onclick = function () { closeModal.stop(); $('#camWrap').hidden = true; $('#pick').hidden = false; };
    $('#snap').onclick = function () { var v = $('#cam'); upload(v, v.videoWidth, v.videoHeight); };
    $('#file').onchange = function () {
      var f = this.files[0]; if (!f) return;
      var img = new Image(); img.onload = function () { upload(img, img.naturalWidth, img.naturalHeight); URL.revokeObjectURL(img.src); };
      img.onerror = function () { toast('That file is not a photo we can read.'); };
      img.src = URL.createObjectURL(f);
    };
    var rm = $('#rm'); if (rm) rm.onclick = async function () { await api('photo', { method: 'DELETE' }); await loadMe(); closeModal(); route(); };
    async function upload(src, w, h) {
      var size = 480, s = Math.min(w, h), c = document.createElement('canvas'); c.width = c.height = size;
      c.getContext('2d').drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, size, size);
      var data = c.toDataURL('image/jpeg', 0.85);
      try { await api('photo', { method: 'POST', body: { image: data } }); await loadMe(); closeModal(); toast('Photo saved'); route(); }
      catch (e) { toast('Could not save the photo. Try a smaller one.'); }
    }
  }

  /* ---------- profile ---------- */
  function testsTable(tests) {
    if (!tests || !tests.length) return '<p class="small">No test results yet.</p>';
    return '<div class="tscroll"><table class="t"><thead><tr><th>Date</th><th>Test</th><th>Score</th></tr></thead><tbody>' +
      tests.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).map(function (t) {
        return '<tr><td>' + esc(t.date || '–') + '</td><td>' + esc(t.test) + (t.note ? '<br><small style="color:var(--muted)">' + esc(t.note) + '</small>' : '') + '</td><td><b>' + esc(t.score || '') + (t.max ? ' / ' + esc(t.max) : '') + (t.band ? ' · band ' + esc(t.band) : '') + '</b></td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function ieltsBox(i, link) {
    i = i || {};
    var w = i.writing, s = i.speaking;
    return '<div class="box"><h3>IELTS Centre</h3><dl class="kv"><dt>Writing</dt><dd>' + (w ? 'latest ' + band(w.latest) + ' · best ' + band(w.best) + ' · ' + w.count + ' marked' : 'not started') + '</dd>' +
      '<dt>Speaking</dt><dd>' + (s ? 'latest ' + band(s.latest) + ' · best ' + band(s.best) + ' · ' + s.count + ' tests' : 'not started') + '</dd></dl>' +
      (link ? '<div class="row" style="margin-top:12px"><a class="btn sm" href="/a/ielts/">Open IELTS Centre</a></div>' : '') + '</div>';
  }
  /* the student's next lessons, with "Can't come": free 8+ hours before, counted later; a reason is required; 2 a month */
  async function lessonsBox(el) {
    var d; try { d = await api('me/lessons'); } catch (e) { el.innerHTML = '<h3>My next lessons</h3><p class="small">Could not load your lessons.</p>'; return; }
    var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var day = function (l) { return DN[new Date(l.date + 'T00:00:00Z').getUTCDay()] + ' ' + l.date.slice(8) + '.' + l.date.slice(5, 7); };
    var rules = '<ul class="small" style="margin:6px 0 0;padding-left:18px;line-height:1.5">' +
      '<li>Cancel at least <b>' + d.freeHours + ' hours</b> before the lesson: it is <b>not counted</b>.</li>' +
      '<li>Less than ' + d.freeHours + ' hours before (or not coming without cancelling): the lesson <b>is counted</b> from your package.</li>' +
      '<li>Up to <b>' + d.max + ' free cancellations a month</b>. From the third cancellation in a month, every cancellation is counted, even if it is early.</li>' +
      '<li>A reason is required. Your teacher, the manager and the director are told.</li></ul>';
    var rows = (d.lessons || []).slice(0, 6).map(function (l, i) {
      var right = l.cancelled ? '<span class="chip2 ' + (l.cancelled.early ? 'mute' : 'bad') + '">' + (l.cancelled.early ? 'Cancelled · not counted' : 'Cancelled · counted') + '</span>'
        : '<button class="btn ghost sm" data-cx="' + i + '">Can’t come</button>';
      return '<div class="cls"><div style="flex:1"><b>' + esc(l.label) + '</b><p>' + esc(day(l)) + ' · ' + esc(l.start) + (l.end ? '–' + esc(l.end) : '') + (l.room ? ' · ' + esc(l.room) : '') + '</p>' +
        (l.cancelled ? '<p class="small">Reason: ' + esc(l.cancelled.reason) + '</p>' : '') + '</div>' + right + '</div>';
    }).join('');
    el.innerHTML = '<h3>My next lessons</h3>' + (rows || '<p class="small">No lessons in the next two weeks.</p>') +
      '<details style="margin-top:10px"><summary class="small"><b>Cancellation rules</b></summary>' + rules + '</details>';
    el.querySelectorAll('[data-cx]').forEach(function (b) {
      b.onclick = function () {
        var l = d.lessons[+b.dataset.cx];
        var outcome = l.free ? '<p class="chip2 ok" style="display:inline-block;white-space:normal">✅ This cancellation will NOT be counted.</p>'
          : !l.inTime ? '<p class="chip2 bad" style="display:inline-block;white-space:normal">⚠️ Less than ' + d.freeHours + ' hours before: this lesson WILL be counted.</p>'
          : '<p class="chip2 bad" style="display:inline-block;white-space:normal">⚠️ You have used your ' + d.max + ' free cancellations this month: this lesson WILL be counted.</p>';
        modal('<h2 style="margin-top:0">⚠️ Before you cancel</h2><p><b>' + esc(l.label) + '</b><br>' + esc(day(l)) + ' · ' + esc(l.start) + (l.end ? '–' + esc(l.end) : '') + '</p>' + outcome +
          '<div style="background:#fff8e6;border:1px solid #f1d58a;border-radius:12px;padding:10px 14px;margin:10px 0"><b class="small">IF Academy cancellation rules</b>' + rules +
          '<p class="small" style="margin:6px 0 0">Free cancellations left this month: <b>' + l.left + ' of ' + d.max + '</b>.</p></div>' +
          '<label class="small" for="cxr"><b>Reason</b> (required)</label><textarea class="inp" id="cxr" rows="3" maxlength="300" placeholder="e.g. I am ill / family trip / exam at school" style="width:100%;margin:6px 0 10px"></textarea>' +
          '<label class="small" style="display:flex;gap:8px;align-items:flex-start;margin-bottom:12px"><input type="checkbox" id="cxa" style="margin-top:3px"> I have read the rules and understand ' + (l.free ? 'how cancellations work.' : 'that this lesson will be counted.') + '</label>' +
          '<div class="row" style="gap:8px"><button class="btn primary" id="cxok" disabled>Yes, cancel the lesson</button><button class="btn ghost" id="cxno">Keep it</button></div>');
        var r = $('#cxr'), a = $('#cxa'), ok = $('#cxok');
        var upd = function () { ok.disabled = r.value.trim().length < 3 || !a.checked; };
        r.oninput = upd; a.onchange = upd;
        $('#cxno').onclick = closeModal;
        ok.onclick = async function () {
          ok.disabled = true;
          try {
            var x = await api('me/lessons/cancel', { method: 'POST', body: { key: l.key, reason: r.value.trim() } });
            closeModal(); toast(x.early ? 'Lesson cancelled. It will not be counted.' : 'Lesson cancelled. It is counted as a lesson.');
            lessonsBox(el);
          } catch (e) {
            upd();
            toast(e.code === 'started' ? 'This lesson has already started.' : e.code === 'already' ? 'You have already cancelled this lesson.' : e.code === 'reason' ? 'Please write the reason.' : 'Could not cancel. Please try again.');
          }
        };
        r.focus();
      };
    });
  }
  /* the student's online lesson, first on their page and on its own (director, 5 Dec 2026: students found it hard to join) */
  function joinBand(classes) {
    classes = (classes || []).filter(function (c) { return c && c.id; });
    if (!classes.length) return '';
    return '<section class="joinband"><div class="jb-ic">🎥</div><div class="jb-tx"><div class="eyebrow">Online lesson</div><h2>Join your lesson from here</h2><p>Open it at lesson time: video, slides and chat on one page. Allow the camera and microphone when your browser asks.</p></div><div class="jb-go">' +
      classes.map(function (c) { return '<a class="jb-btn" href="#/room/' + esc(c.id) + '">▶ Join online lesson' + (classes.length > 1 ? '<small>' + esc(c.label) + (c.schedule ? ' · ' + esc(c.schedule) : '') + '</small>' : (c.schedule ? '<small>' + esc(c.schedule) + '</small>' : '')) + '</a>'; }).join('') + '</div></section>';
  }
  function classBox(classes) {
    if (!classes || !classes.length) return '';
    return '<div class="box"><h3>My classes</h3>' + classes.map(function (c) {
      var b = bookOf(c.bookId), t = teacherOf(c.teacherId);
      return '<div class="cls"><div style="flex:1"><b>' + esc(c.label) + '</b><p>' + esc(c.schedule || 'Schedule to be confirmed') + (c.room ? ' · ' + esc(c.room) : '') + '</p>' +
        (t ? '<p>Teacher: ' + esc(t.name) + '</p>' : '') + (b ? '<p>Book: ' + esc(b.title) + (b.ebook ? ' · <a href="' + esc(b.ebook) + '" target="_blank" rel="noopener">Open e-book ↗</a>' : '') + '</p>' : '') + '</div></div>';
    }).join('') + '</div>';
  }
  function detailsForm(p) {
    return '<div class="box"><h3>My details</h3><form id="det" novalidate><div class="grid2">' +
      '<div><label class="f">Full name</label><input class="inp" name="name" value="' + esc(p.name) + '"></div>' +
      '<div><label class="f">Phone</label><input class="inp" name="phone" type="tel" value="' + esc(p.phone) + '"></div>' +
      '<div><label class="f">Date of birth</label><input class="inp" name="birth" type="date" value="' + esc(p.birth) + '"></div>' +
      '<div><label class="f">City</label><input class="inp" name="city" value="' + esc(p.city) + '"></div>' +
      ((p.role === 'student' || p.role === 'guest') ? '<div><label class="f">Parent / guardian</label><input class="inp" name="parent" value="' + esc(p.parent) + '"></div><div><label class="f">Parent\'s phone</label><input class="inp" name="parentPhone" type="tel" value="' + esc(p.parentPhone) + '"></div>' : '') +
      '<div class="full"><label class="f">' + ((p.role === 'student' || p.role === 'guest') ? 'My goals' : 'Teaching focus') + '</label><input class="inp" name="goals" value="' + esc(p.goals) + '" placeholder="' + ((p.role === 'student' || p.role === 'guest') ? 'e.g. IELTS 7.0 by June' : 'e.g. Cambridge exams, teens') + '"></div>' +
      '<div class="full"><label class="f">About me</label><textarea class="inp" name="about" rows="3">' + esc(p.about) + '</textarea></div></div>' +
      '<button class="btn sm" type="submit" style="margin-top:14px">Save details</button></form></div>';
  }
  /* ---------- teachers: qualifications, experience, skills, interests and certificates ---------- */
  var PRO = [['education', 'Qualifications & education', 'e.g. BA in Linguistics, Kostanay University (2019)\nCELTA (2022)'], ['experience', 'Teaching experience', 'e.g. 5 years teaching teens and adults; IELTS preparation since 2021'],
    ['skillsHard', 'Hard skills', 'e.g. IELTS examining, lesson planning, Russian–English translation'], ['skillsSoft', 'Soft skills', 'e.g. patience, communication, classroom management'], ['hobbies', 'Interests & hobbies', 'e.g. chess, hiking, photography']];
  function lines(t) { return esc(t || '').replace(/\n/g, '<br>'); }
  function proView(p, mine, uid) {
    var certs = p.certs || [], any = PRO.some(function (f) { return p[f[0]]; }) || certs.length;
    var h = '<div class="box pro"><h3>Professional profile</h3>' + (any ? '<div class="prog">' + PRO.map(function (f) { return p[f[0]] ? '<div><b>' + f[1] + '</b><p>' + lines(p[f[0]]) + '</p></div>' : ''; }).join('') + '</div>' : (mine ? '<p class="small">Add your qualifications, experience, skills, interests and certificates. The director and your colleagues see them.</p>' : '<p class="small">Not filled in yet.</p>')) +
      '<h3 style="margin-top:16px">Certificates' + (certs.length ? ' <small>(' + certs.length + ')</small>' : '') + '</h3>' +
      (certs.length ? '<ul class="certs">' + certs.map(function (c) { return '<li><div><b>' + esc(c.title) + '</b><span class="small">' + esc([c.issuer, c.year].filter(Boolean).join(' · ')) + '</span></div>' + (c.file ? '<a class="linkbtn" target="_blank" rel="noopener" href="/api/school/cert/' + esc(uid || ME.user.id) + '/' + esc(c.id) + '">View ' + (/pdf/.test(c.file.type) ? 'PDF' : 'image') + '</a>' : '') + (mine ? ' <button class="linkbtn" data-cdel="' + esc(c.id) + '" style="color:var(--bad)">Remove</button>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="small">' + (mine ? 'No certificates added yet.' : 'None added.') + '</p>') +
      (mine ? '<div class="row" style="gap:10px;margin-top:12px"><button class="btn sm" id="proEdit">Edit professional profile</button><button class="btn ghost sm" id="certAdd">Add a certificate</button></div>' : '') + '</div>';
    return h;
  }
  function wirePro() {
    var e = $('#proEdit'); if (!e) return;
    e.onclick = function () {
      var p = ME.profile;
      modal('<h2>Professional profile</h2><form id="pf" novalidate>' + PRO.map(function (f) { return '<label class="f">' + f[1] + '</label><textarea class="inp" name="' + f[0] + '" rows="3" placeholder="' + esc(f[2]) + '">' + esc(p[f[0]] || '') + '</textarea>'; }).join('') + '<div class="box" style="margin-top:14px"><label class="f">Where I teach</label><select class="inp" name="teachMode">' + [['offline', 'I teach offline (at the school)'], ['online', 'I teach online'], ['both', 'Both: online and offline']].map(function (o) { var cur = p.teachMode || (p.online ? 'online' : 'offline'); return '<option value="' + o[0] + '"' + (cur === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select><p class="small">Online or both: students can see your profile and choose you for online lessons.</p><label class="f">Online levels / courses</label><input class="inp" name="onlineLevels" value="' + esc(p.onlineLevels || '') + '" placeholder="e.g. A2–C1 · IELTS · Business English"><label class="f">One line for students</label><input class="inp" name="onlineIntro" value="' + esc(p.onlineIntro || '') + '" placeholder="e.g. Speaking-first lessons for busy adults"><p class="small">Students see your professional profile and photo, never your phone or email.</p></div>' + '<button class="btn" type="submit" style="margin-top:14px">Save</button></form>');
      $('#pf').onsubmit = async function (ev) { ev.preventDefault(); var body = {}; new FormData(ev.target).forEach(function (v, k) { body[k] = v; }); body.online = body.teachMode !== 'offline'; try { await api('profile', { method: 'PUT', body: body }); await loadMe(); closeModal(); toast('Professional profile saved'); route(); } catch (x) { toast('Could not save. Try again.'); } };
    };
    $('#certAdd').onclick = function () {
      modal('<h2>Add a certificate</h2><form id="cf2" novalidate><label class="f">Certificate or training</label><input class="inp" name="title" placeholder="e.g. CELTA, TKT Module 1, IELTS Examiner training"><div class="grid2"><div><label class="f">Issued by</label><input class="inp" name="issuer" placeholder="e.g. Cambridge English"></div><div><label class="f">Year</label><input class="inp" name="year" inputmode="numeric" placeholder="2024"></div></div>' +
        '<label class="f">File (optional): PDF or photo, up to 4 MB</label><input class="inp" type="file" id="cfile" accept="application/pdf,image/jpeg,image/png,image/webp"><button class="btn" type="submit" style="margin-top:14px">Add certificate</button><p class="small" id="cmsg"></p></form>');
      $('#cf2').onsubmit = async function (ev) {
        ev.preventDefault(); var f = ev.target, body = { title: f.title.value.trim(), issuer: f.issuer.value.trim(), year: f.year.value.trim() }, file = $('#cfile').files[0];
        if (!body.title) { $('#cmsg').textContent = 'Please type the name of the certificate.'; return; }
        if (file && file.size > 4 * 1024 * 1024) { $('#cmsg').textContent = 'That file is bigger than 4 MB. Try a smaller photo or PDF.'; return; }
        $('button', f).disabled = true; $('#cmsg').innerHTML = '<span class="spin"></span> Saving…';
        try {
          if (file) { body.name = file.name; body.file = await new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(file); }); }
          await api('cert', { method: 'POST', body: body }); await loadMe(); closeModal(); toast('Certificate added'); route();
        } catch (x) { $('button', f).disabled = false; $('#cmsg').textContent = x.status === 413 ? 'The file is too big (4 MB at most).' : 'Could not save. Try again.'; }
      };
    };
    view.querySelectorAll('[data-cdel]').forEach(function (b) { b.onclick = async function () { if (!(await ask('Remove this certificate?'))) return; await api('cert/' + b.dataset.cdel, { method: 'DELETE' }); await loadMe(); route(); }; });
  }
  /* Online teachers (director, 3 Dec 2026): students and new clients see the teachers who teach online and choose one;
     the director and the manager are told in the bot and arrange the lessons. No phone numbers or emails on either side. */
  async function vTeachers(open) {
    setNav('teachers'); if (!USER) return go('#/login'); if (!role()) return go('#/activate');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    var d; try { d = await api('online-teachers'); } catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">Could not load the teachers. Try again.</div>'; return; }
    var T = d.teachers || [], mine = d.mine;
    var ph = function (t, size) { return '<span class="avatar ' + (size || '') + '">' + (t.photo ? '<img src="/api/school/online-teachers/photo/' + t.uid + '?v=' + t.photo + '" alt="" onerror="this.remove()">' : '') + esc(initials(t.name)) + '</span>'; };
    var show = function (t) {
      var PF = [['education', 'Qualifications & education'], ['experience', 'Teaching experience'], ['skillsHard', 'Skills'], ['skillsSoft', 'Strengths'], ['hobbies', 'Interests']];
      // the profile pops up over the list, like the staff profiles on the homepage (director, 3 Dec 2026)
      modal('<div class="tpop"><div class="tpop-h">' + ph(t) + '<div><div class="eyebrow">Online teacher' + (t.levels ? ' · ' + esc(t.levels) : '') + '</div><h2>' + esc(t.name) + '</h2>' + (t.intro ? '<p class="small">' + esc(t.intro) + '</p>' : '') + '</div></div>' +
        '<div>' + (t.about ? '<h3>About</h3><p>' + lines(t.about) + '</p>' : '') + PF.map(function (f) { return t[f[0]] ? '<h3 style="margin-top:14px">' + f[1] + '</h3><p>' + lines(t[f[0]]) + '</p>' : ''; }).join('') +
        (t.certs.length ? '<h3 style="margin-top:14px">Certificates</h3><ul class="certs">' + t.certs.map(function (c) { return '<li><div><b>' + esc(c.title) + '</b><span class="small">' + esc([c.issuer, c.year].filter(Boolean).join(' · ')) + '</span></div></li>'; }).join('') + '</ul>' : '') + '</div>' +
        '<div class="box"><h3>' + (mine && mine.uid === t.uid ? 'Your teacher' : 'Study with ' + esc(t.name.split(' ')[0])) + '</h3>' +
        (mine && mine.uid === t.uid ? '<p class="small">You chose ' + esc(t.name) + '. IF Academy will contact you to arrange your first online lesson.</p>' :
          '<form id="chf" novalidate><label class="f">Good days and times for you</label><input class="inp" name="times" placeholder="e.g. Mon and Wed after 18:00"><label class="f">Your goal (optional)</label><textarea class="inp" name="note" rows="3" placeholder="e.g. speaking for work, IELTS 7.0"></textarea><button class="btn" type="submit" style="margin-top:12px">Choose ' + esc(t.name.split(' ')[0]) + '</button></form><p class="small" style="margin-top:10px">Lessons are in IF Online Classroom: video, slides and chat on one page. IF Academy confirms the time and the price with you.</p>') + '</div></div>');
      var f = $('#chf'); if (f) f.onsubmit = async function (ev) { ev.preventDefault(); var fd = new FormData(f); try { await api('online-teachers/choose', { method: 'POST', body: { teacher: t.uid, times: fd.get('times'), note: fd.get('note') } }); await loadMe(); closeModal(); toast('Sent. IF Academy will contact you soon.'); go('#/teachers'); vTeachers(); } catch (x) { toast('Could not send. Try again.'); } };
    };
    view.innerHTML = '<div class="hero"><div class="eyebrow">IF Academy online</div><h1>Choose your teacher</h1><p class="lead">Online lessons with video, slides and chat in IF Online Classroom. Open a profile and choose who you would like to study with.</p></div>' +
      (mine ? '<div class="banner">You chose <b>' + esc(mine.name) + '</b>. IF Academy will contact you to arrange your lessons. You can choose another teacher at any time.</div>' : '') +
      (T.length ? '<div class="tgrid">' + T.map(function (x) { return '<a class="tcardp" href="#/teachers/' + x.uid + '" data-t="' + esc(x.uid) + '">' + ph(x) + '<b>' + esc(x.name) + '</b>' + '<small>' + (x.mode === 'both' ? 'Online · also at the school' : 'Online') + (x.levels ? ' · ' + esc(x.levels) : '') + '</small>' + (x.intro ? '<p>' + esc(x.intro) + '</p>' : '') + (mine && mine.uid === x.uid ? '<span class="chip2 ok">Your choice</span>' : '<span class="linkbtn">View profile →</span>') + '</a>'; }).join('') + '</div>'
        : '<div class="empty" style="margin-top:20px">Online teachers will appear here soon.</div>');
    document.querySelectorAll('.tcardp[data-t]').forEach(function (c) { c.onclick = function (ev) { ev.preventDefault(); show(T.filter(function (x) { return x.uid === c.dataset.t; })[0]); }; });
    var t0 = open && T.filter(function (x) { return x.uid === open; })[0]; if (t0) show(t0);   // a shared link opens that profile
  }
  async function vTeacher(uid) {
    setNav('admin'); if (!staff()) return go('#/');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    try {
      var d = await api('teacher-profile/' + uid), p = d.profile;
      view.innerHTML = '<div class="row" style="margin-top:18px"><a class="btn ghost sm" href="javascript:history.back()">← Back</a></div><section class="prof">' + avatar(uid, p.name, p.photo) + '<div><div class="eyebrow">' + (p.role === 'admin' ? 'Director' : 'Teacher') + '</div><h1>' + esc(p.name) + '</h1>' + (p.about ? '<p class="lead" style="font-size:15.5px">' + esc(p.about) + '</p>' : '') + '</div></section><section class="section">' + proView(p, false, uid) + '</section>';
    } catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">This profile is not available.</div>'; }
  }
  function wireDetails() {
    var f = $('#det'); if (!f) return;
    f.onsubmit = async function (ev) {
      ev.preventDefault(); var body = {}; new FormData(f).forEach(function (v, k) { body[k] = v; });
      try { var had = ME.profile.studentId; await api('profile', { method: 'PUT', body: body }); await loadMe(); toast(!had && ME.profile.studentId ? 'Saved, and we found your school record!' : 'Details saved'); route(); }
      catch (e) { toast('Could not save. Try again.'); }
    };
  }
  function vNewPassword() {
    setNav('');
    view.innerHTML = panel('Choose your own password', 'You signed in with the one-time password from IF Academy. Choose a password only you know; you will use it from now on.',
      '<form id="f" novalidate><label class="f">New password</label><input class="inp" id="p1" type="password" autocomplete="new-password"><p class="hint">At least 8 characters.</p><label class="f">Repeat it</label><input class="inp" id="p2" type="password" autocomplete="new-password"><button class="btn" type="submit">Save my password</button></form>' +
      (/@students\.intellectfirst\.com$/.test(ME.user.email) ? '<p class="alt">Your login stays your phone number: <b>' + esc(ME.user.email.split('@')[0]) + '</b></p>' : ''));
    $('#f').onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, b = $('button', f), a = $('#p1').value, c = $('#p2').value;
      if (a.length < 8) return err(f, 'Choose a password with at least 8 characters.');
      if (a !== c) return err(f, 'The two passwords are different.');
      b.disabled = true;
      try { await ID.updateUser({ password: a }); await api('password-changed', { method: 'POST' }); await loadMe(); toast('Password saved'); go('#/'); }
      catch (e) { b.disabled = false; err(f, authMsg(e)); }
    };
  }
  function wirePw() {
    var f = $('#pwf'); if (!f) return;
    f.onsubmit = async function (ev) {
      ev.preventDefault();
      var a = $('#np1').value, c = $('#np2').value, b = f.querySelector('button');
      if (a.length < 8) return err(f, 'Choose a password with at least 8 characters.');
      if (a !== c) return err(f, 'The two passwords are different.');
      b.disabled = true;
      try { await api('my-password', { method: 'POST', body: { password: a } }); $('#np1').value = $('#np2').value = ''; var e0 = $('.err', f); if (e0) e0.remove(); $('#pwbox').open = false; toast('New password saved'); }
      catch (e) { err(f, e.status === 401 ? 'Your session is old. Close the window, open it again from the bot (or sign in again), then try once more.' : e.code === 'weak' ? 'Choose a password with at least 8 characters.' : 'The password was not saved. Please try again.'); }
      b.disabled = false;
    };
  }
  function trialOn(p) { return !!(p && p.trialUntil && Date.parse(p.trialUntil) > Date.now()); }
  function daysLeft(iso) { return Math.max(1, Math.ceil((Date.parse(iso) - Date.now()) / 864e5)); }
  function kzt(n) { return Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₸'; }
  function plansOf(m) { var P = (m && m.plans) || {}; return [1, 3, 6, 12].filter(function (k) { return +P[k] > 0; }).map(function (k) { return { months: k, total: +P[k], per: +P[k] / k }; }); }
  function fromPrice(m) { var L = plansOf(m); return L.length ? Math.min.apply(null, L.map(function (x) { return x.per; })) : 0; }
  document.addEventListener('click', async function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-hwdone]'); if (!b) return;
    b.disabled = true;
    try { var r = await api('me/homework/' + b.dataset.hwdone + '/done', { method: 'POST', body: {} }); (ME.homework || []).forEach(function (x) { if (x.id === r.item.id) x.my = r.item.my; });
      hwRefresh(r.item); toast('Sent. Your teacher will check it.'); }
    catch (e) { b.disabled = false; toast('Could not send. Please try again.'); }
  });
  /* Hand in homework: photos (made smaller on the phone first), a PDF, a Word file or a recording. It is marked done at once. */
  var HWACC = 'image/*,.heic,.pdf,.doc,.docx,.txt,.mp3,.m4a,.ogg,.wav', HWERR = { type: 'Please choose a photo, PDF, Word file or sound file.', 'too-big': 'This file is too big (4 MB at most). Try a photo or a smaller file.', 'too-many': 'You can hand in up to 10 files for one homework.', missing: 'This homework is no longer open.', checked: 'Your teacher has already checked this homework.' };
  function shrinkPhoto(f) {
    return new Promise(function (ok) {
      if (!/^image\//.test(f.type)) return ok({ body: f, name: f.name });
      var u = URL.createObjectURL(f), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(u); ok({ body: f, name: f.name }); };
      im.onload = function () {
        var k = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        c.toBlob(function (b) { ok(b ? { body: b, name: f.name.replace(/\.[^.]*$/, '') + '.jpg' } : { body: f, name: f.name }); }, 'image/jpeg', 0.85);
      };
      im.src = u;
    });
  }
  async function sendHwFile(id, f) {
    var x = await shrinkPhoto(f); if (x.body.size > 4 * 1024 * 1024) { var e = new Error('too-big'); e.code = 'too-big'; throw e; }
    var go = function () { return fetch('/api/school/me/homework/' + id + '/file', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/octet-stream', 'X-File-Name': encodeURIComponent(x.name) }, body: x.body }); };
    var r = await go(); if (r.status === 401) { try { await ID.refreshSession(); } catch (e2) {} r = await go(); }
    var d = await r.json().catch(function () { return {}; }); if (!r.ok) { var er = new Error(d.error || r.status); er.code = d.error; throw er; }
    return d.item;
  }
  function hwRefresh(item) {   // redraw this homework's row only
    (ME.homework || []).forEach(function (x) { if (x.id === item.id) { x.my = item.my; x.myFiles = item.myFiles; } });
    document.querySelectorAll('[data-hwmine="' + item.id + '"]').forEach(function (el) { el.innerHTML = hwMine((ME.homework || []).find(function (x) { return x.id === item.id; }) || item); });
  }
  document.addEventListener('change', async function (ev) {
    var i = ev.target; if (!i.matches || !i.matches('[data-hwup]')) return;
    var id = i.dataset.hwup, files = Array.prototype.slice.call(i.files || []); if (!files.length) return;
    var lab = i.closest('label'), item = null, bad = ''; i.disabled = true; lab.classList.add('busy');
    for (var n = 0; n < files.length; n++) {
      lab.querySelector('span').textContent = 'Sending ' + (n + 1) + ' of ' + files.length + '…';
      try { item = await sendHwFile(id, files[n]); } catch (e) { bad = HWERR[e.code] || 'Could not send ' + files[n].name + '. Please try again.'; if (e.code === 'too-many' || e.code === 'missing') break; }
    }
    hwRefresh(item || (ME.homework || []).find(function (x) { return x.id === id; }) || { id: id });
    toast(bad || 'Homework handed in and marked as done. Well done!');
  });
  document.addEventListener('click', async function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-hwrm]'); if (!b) return;
    var p = b.dataset.hwrm.split('|'); if (!(await ask('Remove this file from your homework?'))) return;
    b.disabled = true;
    try { hwRefresh((await api('me/homework/' + p[0] + '/file/' + p[1], { method: 'DELETE' })).item); }
    catch (e) { b.disabled = false; toast(HWERR[e.code] || 'Could not remove the file. Please try again.'); }
  });
  function hwFileLinks(id, sid, files, rm) {
    return files.length ? '<div class="hwfiles">' + files.map(function (f) { return '<span class="hwfile"><a href="/api/school/homework-file/' + esc(id) + '/' + esc(sid) + '/' + esc(f.id) + '" target="_blank" rel="noopener">' + (/^image/.test(f.type) ? '🖼' : /^audio/.test(f.type) ? '🎧' : '📄') + ' ' + esc(f.name) + '</a>' + (rm ? '<button type="button" data-hwrm="' + esc(id) + '|' + esc(f.id) + '" aria-label="Remove ' + esc(f.name) + '">✕</button>' : '') + '</span>'; }).join('') + '</div>' : '';
  }
  var HWS = { done: ['ok', '✅ Checked by your teacher: done'], part: ['mid', '🟡 Checked by your teacher: partly done'], not: ['no', '❌ Checked by your teacher: not done'], claimed: ['wait', '⏳ Waiting for your teacher to check'] };
  function hwMine(x) {
    var my = x.my, files = x.myFiles || [], open = !my || my.auto || my.s === 'claimed', m = my && (my.auto ? ['ok', '✅ Done: handed in'] : HWS[my.s]);
    return (m ? '<span class="hwst ' + m[0] + '">' + m[1] + '</span>' : '') + hwFileLinks(x.id, (ME.profile || {}).studentId || '', files, open) +
      '<div class="hwacts">' + (files.length < 10 && !(my && my.s === 'done' && !my.auto) ? '<label class="btn sm hwup' + (files.length ? ' ghost' : '') + '"><input type="file" multiple accept="' + HWACC + '" data-hwup="' + esc(x.id) + '"><span>' + (files.length ? 'Add another file' : 'Upload homework') + '</span></label>' : '') +
      (my || files.length ? '' : '<button class="btn ghost sm hwdone" data-hwdone="' + esc(x.id) + '">I’ve done it on paper</button>') + '</div>';
  }
  function hwBox(list) {
    var t = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
    var up = list.filter(function (x) { return x.due >= t; }), past = list.filter(function (x) { return x.due < t; }).reverse();
    var mine = function (x) { return x.kind !== 'hw' || x.url ? '' : '<div class="hwmine" data-hwmine="' + esc(x.id) + '">' + hwMine(x) + '</div>'; };
    var row = function (x) { return '<div class="hwrow' + (x.due < t && !(x.my && x.my.s !== 'claimed') ? ' past' : '') + '"><span class="hwk">' + (x.url ? '🖥 Online test' : x.kind === 'test' ? '🧪 Test' : '📝 Homework') + '</span><b>' + esc(x.text) + (x.url ? ' <a class="btn sm" style="margin-left:8px" href="' + esc(x.url + (x.test ? '?t=' + encodeURIComponent(x.test) + '&cls=' + encodeURIComponent(x.classLabel || '') + (ME.student ? '&name=' + encodeURIComponent(((ME.student.first || '') + ' ' + (ME.student.last || '')).trim()) : '') : '')) + '">Open the test</a>' : '') + '</b><small>' + esc(x.classLabel) + ' · ' + (x.kind === 'test' ? 'on ' : 'due ') + when(x.due) + (x.time ? ' ' + esc(x.time) : '') + '</small>' + mine(x) + '</div>'; };
    return '<div class="box"><h3>Homework and tests</h3>' + (up.length ? up.map(row).join('') : '<p class="small">Nothing set for the coming days.</p>') + (past.length ? '<details style="margin-top:8px"' + (past.some(function (x) { return x.my; }) ? ' open' : '') + '><summary class="small">Last two weeks</summary>' + past.map(row).join('') + '</details>' : '') + '<p class="small" style="margin-top:8px">Reminders come on Telegram the evening before. Upload a photo, PDF or Word file and your homework is marked as done; your teacher can open it. “I’ve done it on paper” asks your teacher to check it in class.</p></div>';
  }
  function accessBand(p) {
    if (role() !== 'guest') return '';
    var rq = p.request, L = TRACKS[p.track] ? TRACKS[p.track][0] : '', fp = fromPrice(ME.membership);
    if (paidActive(p)) return '<div class="acc ok"><b>Full access until ' + when(p.paidUntil) + '</b><span>All test centres, IF App, IELTS marking, unlimited AI tests and the assistant.</span><a class="btn ghost sm" href="#/upgrade">Extend</a></div>';
    if (rq && rq.paid) return '<div class="acc wait"><b>Payment sent for checking</b><span>Your full access starts as soon as the school confirms the payment (' + rq.months + ' month' + (rq.months > 1 ? 's' : '') + ').</span></div>';
    var trial = trialOn(p) ? '<div class="acc ok"><b>Full access trial: ' + daysLeft(p.trialUntil) + ' day' + (daysLeft(p.trialUntil) > 1 ? 's' : '') + ' left</b><span>Everything is open: every test centre, IF App, IELTS marking and unlimited AI practice. Make the most of it!</span><a class="btn ghost sm" href="#/upgrade">See plans</a></div>' : '';
    if (rq) return trial + '<div class="acc wait"><b>Waiting for confirmation</b><span>Abdoulie will confirm you as: ' + esc(L.replace(/^An? /, '')) + '. Have a code from your teacher? <a href="#/activate">Enter it</a> for full access now.</span></div>';
    if (trial) return trial;
    if (p.trialUntil) return '<div class="acc"><b>Your free trial has ended</b><span>Keep full access' + (fp ? ' from <b>' + kzt(fp) + ' a month</b>' : '') + ': every test centre, IF App, IELTS marking and unlimited AI practice.</span><a class="btn sm" href="#/upgrade">Keep full access</a></div>';
    return '<div class="acc"><b>Free account</b><span>Games, quests, the placement test and a little AI practice every day. Full access opens every test centre, IF App, IELTS marking and unlimited AI practice.</span><a class="btn sm" href="#/upgrade">Get full access</a></div>';
  }
  function vUpgrade() {
    setNav('home');
    if (!USER) return go('#/login');
    if (!role()) return go('#/activate');
    var p = ME.profile, m0 = ME.membership || {}, r = role(), student = r !== 'guest', paid = paidActive(p), trial = trialOn(p), tutor = p.track === 'tutor';
    var m = tutor ? Object.assign({}, m0, { plans: m0.teacherPlans || {} }) : m0;
    var tick = function (a) { return '<ul class="plist">' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; };
    var free = ['IF App: the first two units of every course', '3 games a day, at every level (Kart, Block Quest, Skill Games, Grammar Game Centre…)', 'Free placement test', 'Join IF Live games with a PIN', '2 AI practice tests a day', '6 rounds of AI practice a day', 'Notifications on Telegram'];
    var full = ['Everything in the free account', 'Every unit of every IF App course', 'Unlimited games', 'All Test Centres: A1–C1, KET, PET, Young Learners, Teens', 'IF App: 12 vocabulary courses with audio and games', 'IELTS Centre: AI marking of Writing and Speaking', 'Unlimited AI tests and AI practice', 'AI study assistant', 'Results saved on your profile'];
    if (tutor) full = ['Every IF App course and lesson, for you and in class', 'Teaching materials to download free: editable PowerPoint lessons, worksheets, answer keys and student booklets', 'Teach mode: big text for the projector, answers shown when you choose', 'IF Live: host class games with a PIN or QR code, with AI questions', 'All Test Centres and the IELTS lessons, Studio and Speaking Lab', 'Vocabulary, grammar and game banks for every level'];
    var L = plansOf(m), base = L.length ? L[0].per : 0, fp = fromPrice(m);
    var act = ME.activity || null, lost = student && ME.access === 'free', need = act ? act.need : 90;
    var actLine = act ? 'This month so far: ' + (act.score == null ? 'nothing recorded yet' : act.score + '% active') + (act.att.of ? ' · attendance ' + act.att.done + '/' + act.att.of : '') + (act.hw.of ? ' · homework ' + act.hw.pct + '%' : '') + (act.app && act.app.days != null ? ' · app use ' + act.app.days + '/' + act.app.of + ' days' : '') + '.' : '';
    var lead = lost ? 'Last month you were ' + (p.act && p.act.score != null ? p.act.score + '%' : 'less than ' + need + '%') + ' active, so free access is paused this month. Be ' + need + '% active (lessons attended in class or online, homework done and the app used at least 3 days a week) to get it back next month, or take the student plan now. ' + actLine :
      student ? 'As ' + (p.track === 'private' ? 'Abdoulie\'s individual student' : 'an IF Academy student') + ', full access is free while you are active: at least ' + need + '% active each month (lessons in class or online, homework, and the app at least 3 days a week) keeps it free for the next month. ' + actLine :
      paid ? 'Your access runs until ' + when(p.paidUntil) + '. You can extend it below.' :
      trial ? 'Your free trial ends in ' + daysLeft(p.trialUntil) + ' day' + (daysLeft(p.trialUntil) > 1 ? 's' : '') + '. Choose a plan to keep everything open.' :
      'IF Academy students and Abdoulie\'s individual students get full access free with their lessons. Everyone else can join online.';
    // Longest plan first (the year), highlighted and chosen by default, with the monthly price and the saving beside it.
    var top = L.length ? L[L.length - 1] : null, order = L.slice().reverse();
    var cards = order.map(function (x) {
      var save = base && x.months > 1 ? Math.round((1 - x.per / base) * 100) : 0, free = base && x.months > 1 ? Math.floor((base * x.months - x.total) / base) : 0, best = x === top && L.length > 1;
      return '<label class="plan' + (best ? ' best' : '') + '"><input type="radio" name="pl" value="' + x.months + '"' + (best || L.length === 1 ? ' checked' : '') + '>' +
        (best ? '<span class="tag">' + (free >= 1 ? free + ' month' + (free > 1 ? 's' : '') + ' free' : 'Best value') + '</span>' : '') +
        '<b>' + (x.months === 12 ? '1 year' : x.months + ' month' + (x.months > 1 ? 's' : '')) + '</b>' +
        '<span class="pm">' + (x.months > 1 ? kzt(x.total) : kzt(x.per) + '<small> / month</small>') + '</span>' +
        '<span class="tot">' + (x.months > 1 ? '≈ ' + kzt(x.per) + ' a month' + (save > 0 ? ' · save ' + save + '%' : '') + (base ? '<s>' + kzt(base * x.months) + '</s>' : '') : 'Pay monthly, stop any time') + '</span></label>';
    }).join('');
    view.innerHTML = '<section class="hero" style="padding-bottom:4px"><div class="eyebrow">' + (tutor ? 'Teacher plan' : 'IF Academy online') + '</div><h1>' + (student || paid ? 'You have full access' : trial ? 'Keep full access' : tutor ? 'Teach with IF App' : 'Get full access') + '</h1><p class="lead">' + lead + '</p></section>' +
      '<section class="section plans"><div class="box"><h3>Free account</h3>' + tick(free) + '</div><div class="box hl"><h3>' + (tutor ? 'Teacher plan' : 'Full access') + '</h3>' + (lost ? '<p class="price">' + kzt(+(m0.studentPlan || 4990)) + ' <small>a month · student plan</small></p>' : student ? '<p class="price">Free while you are ' + need + '% active</p>' : fp ? '<p class="price">from ' + kzt(fp) + ' <small>a month</small></p>' : '') + tick(full) + '</div></section>' +
      (lost ? '<section class="section"><div class="panel wide"><h2>Student plan: ' + kzt(+(m0.studentPlan || 4990)) + ' a month</h2><p class="sub">Full access to IF App, the IELTS platform and every test until you are active again.</p>' +
        '<form id="pf" class="payrow"><h3 style="margin:12px 0 4px">How to pay</h3><p class="sub" style="white-space:pre-line">' + esc(m.how || '') + '</p>' +
        '<label class="f">Note for the school <span style="font-weight:400;color:var(--muted)">(optional)</span></label><input class="inp" id="nt" maxlength="300">' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn" type="submit">I have paid: switch on my access</button></div></form></div></section>' :
      student ? '' :
      '<section class="section"><div class="panel wide"><h2>Choose your plan</h2>' + (m.offer ? '<p class="offer">' + esc(m.offer) + '</p>' : '') +
        '<form id="pf" class="payrow"><div class="plancards">' + cards + '</div>' +
        '<h3 style="margin:18px 0 4px">How to pay</h3><p class="sub" style="white-space:pre-line">' + esc(m.how || '') + '</p>' +
        '<label class="f">Note for the school <span style="font-weight:400;color:var(--muted)">(optional: e.g. the name on the Kaspi payment)</span></label><input class="inp" id="nt" maxlength="300">' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn" type="submit">I have paid: switch on my access</button><a class="btn ghost" id="tgq" target="_blank" rel="noopener" href="#">Ask a question on Telegram</a></div></form>' +
        '<p class="small" style="margin-top:14px">Want lessons with a teacher? IF Academy courses include full access free. <a href="/a/placement-test/">Take the free placement test</a> and we will suggest a group.</p></div></section>' +
      '<section class="section"><div class="panel wide"><h2>Already an IF Academy or individual student?</h2><p class="sub">You do not need to pay. Enter the code from your teacher, or ask Abdoulie to confirm you.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#/activate">Enter a code</a><button class="btn ghost" id="askp">I am Abdoulie\'s individual student</button><button class="btn ghost" id="aski">I study at IF Academy</button></div></div></section>');
    var tg = $('#tgq'); if (tg) tg.href = 'https://t.me/abliem?text=' + encodeURIComponent('Hello! I would like full access to the IF Academy website. My name: ' + (p.name || '') + ', phone: ' + (p.phone || ''));
    var pf = $('#pf'); if (pf) pf.onsubmit = async function (ev) {
      ev.preventDefault(); var b = $('button', pf); b.disabled = true;
      try { await api('upgrade', { method: 'POST', body: lost ? { months: 1, note: $('#nt').value.trim() } : { track: 'outside', months: +((view.querySelector('input[name=pl]:checked') || {}).value || 1), note: $('#nt').value.trim() } }); await loadMe(); toast('Thank you! Your access starts when the school confirms the payment.'); go('#/'); }
      catch (e) { b.disabled = false; err(pf, 'Could not send. Please try again.'); }
    };
    ['askp', 'aski'].forEach(function (id) { var el = $('#' + id); if (el) el.onclick = async function () {
      el.disabled = true; try { await api('upgrade', { method: 'POST', body: { track: id === 'askp' ? 'private' : 'if' } }); await loadMe(); toast('Sent. Abdoulie will confirm you soon.'); go('#/'); } catch (e) { el.disabled = false; toast('Could not send. Please try again.'); }
    }; });
  }
  async function vProfile() {
    setNav('home');
    if (!USER) return go('#/login');
    if (!role()) return go('#/activate');
    if (ME.profile && ME.profile.mustChange) return vNewPassword();
    var p = ME.profile, st = ME.student, r = role();
    var roleLbl = r === 'admin' ? (p.teacherId === 't-abdoulie' ? 'Founder &amp; Director · Teacher' : 'Manager' + (p.teacherId ? ' · Teacher' : '')) : r === 'teacher' ? (p.smm ? 'SMM · Social media' : 'Teacher') : p.alumni ? '🎓 IF Alumni' : r === 'guest' ? (paidActive(p) ? 'Full access' : trialOn(p) ? 'Full access trial' : 'Free account') : p.track === 'private' ? 'Individual student' : 'Student';
    var h = '<section class="prof"><div style="position:relative">' + avatar(ME.user.id, p.name, p.photo) + '<button class="avbtn" id="ph" style="border-radius:0 0 60px 60px">Change</button></div>' +
      '<div><div class="eyebrow">' + roleLbl + (st ? ' · ' + esc((st.classes || []).join(', ')) : '') + '</div><h1>' + esc(p.name) + '</h1><p class="lead" style="font-size:15.5px">' + (/@students\.intellectfirst\.com$/.test(ME.user.email) ? 'Login: ' + esc(ME.user.email.split('@')[0]) : esc(ME.user.email)) + (p.phone ? ' · ' + esc(p.phone) : '') + '</p>' +
      '<div class="chips">' + (st ? statusChip(st.status) : '') + (st && st.appLevel && window.IFClass ? '<span class="chip2">App level: ' + esc(st.appLevel) + ' ' + esc(IFClass.levelName(st.appLevel)) + '</span>' : '') + (p.goals ? '<span class="chip2">Goal: ' + esc(p.goals) + '</span>' : '') + (p.since ? '<span class="chip2 mute">Member since ' + when(p.since) + '</span>' : '') + '<button class="btn ghost sm" id="editbtn" type="button">✏️ Edit profile</button></div></div></section>';
    if (r === 'student' || r === 'guest') h += joinBand(ME.classes);
    if (r === 'admin') { h += '<div id="todo"></div>'; loadTasks().then(function () { drawTasks(); sxBrief(); }); }
    if (p.smm && r !== 'admin') h += '<div class="panel wide" style="margin:14px 0"><div class="eyebrow">SMM</div><h2 style="margin:4px 0 6px">Today at IF Academy</h2><p class="small" style="margin:0 0 12px">Every lesson with its teacher and room — to plan filming and posts. Every morning at 08:00 the day\'s lessons also come to you on Telegram, and any change during the day.</p><div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn sm" href="#/calendar">📆 Week calendar</a><a class="btn ghost sm" href="/live/">🎮 IF Live (class games to film)</a><a class="btn ghost sm" href="/#apps">IF App</a></div></div>';
    if ((r === 'teacher' || r === 'admin') && !(p.smm && r !== 'admin')) { h += '<div id="hrs"><p class="sub"><span class="spin"></span> Loading your hours…</p></div>'; loadHours().then(drawHours); }
    h += accessBand(p);
    if (r === 'student' && !st && p.track !== 'private' && !p.alumni) h += '<div class="banner"><b>We have not found your school record yet.</b> Open Account to check that your phone number is the one you gave IF Academy (yours or your parent\'s). If it still does not match, your teacher can link your account.</div>';
    h += '<div id="tgband"></div>';
    h += '<section class="section cols">';
    if (r === 'student' || r === 'guest') {
      h += myCoursesBox(p, ME.classes) + modeBox(p);
      h += '<div class="box"><h3>Online lessons</h3><p class="small" style="margin-bottom:12px">' + (p.teacherChoice ? 'You chose <b>' + esc(p.teacherChoice.name) + '</b> on ' + esc(String(p.teacherChoice.at).slice(8, 10) + '.' + String(p.teacherChoice.at).slice(5, 7)) + '. IF Academy will contact you to set up your first lesson.' : 'Study with IF Academy online: see our teachers\' profiles and choose who you would like to work with.') + '</p><a class="btn sm" href="#/teachers">' + (p.teacherChoice ? 'See teachers' : 'Choose a teacher') + '</a></div>';
      h += articleBox(p);
      h += '<div class="box"><h3>' + (p.track === 'parent' ? 'My child\'s study report' : 'My study report') + '</h3><p class="small" style="margin-bottom:12px">Time in the IF App, what was finished and progress by course. IF Academy and your teachers can see this report too, and the school can share it with your parents. <a href="/privacy/">Privacy</a></p><a class="btn sm" href="#/activity/me">Open the report</a></div>';
      if (r === 'student' || st) h += classBox(ME.classes);
      if (r === 'student' && (ME.classes || []).length) h += '<div class="box" id="lsnbox"><h3>My next lessons</h3><p class="small"><span class="spin"></span></p></div>';
      h += '<div class="box"><h3>Test results</h3>' + testsTable(st && st.tests) + '</div>';
      h += attBox(ME.attendance);
      h += ieltsBox(ME.ielts, true);
      h += freeAcct() ? '<div class="box"><h3>Vocabulary</h3><p class="small" style="margin-bottom:12px">IF App: 12 vocabulary courses with flashcards, audio and games. Included in full access.</p><a class="btn sm" href="#/upgrade">See full access</a></div>'
        : '<div class="box"><h3>Vocabulary</h3><p class="small" style="margin-bottom:12px">Practise the words for your course with flashcards, audio and games.</p><a class="btn sm" href="/app/#/vocab">Open IF App</a></div>';
      h += '<div class="box"><h3>Games and practice</h3><p class="small" style="margin-bottom:12px">Games, quests and AI practice for every level' + (freeAcct() ? ' (free accounts: a few AI rounds a day)' : '') + '.</p><a class="btn sm" href="/#apps">Open the apps</a> <a class="btn ghost sm" href="/live/">AI practice</a> <a class="btn ghost sm" href="/tests/">AI tests</a></div>';
      if (r === 'student' || (ME.homework || []).length) h += hwBox(ME.homework || []);
      if (st) h += '<div class="box" id="tuibox"><h3>Tuition</h3><p class="small"><span class="spin"></span></p></div>';
    } else {
      h += '<div id="todaybox" class="wide2"></div>';
      var tc = ME.teaching || [];
      h += '<div class="box"><h3>' + (r === 'admin' || p.smm ? 'All classes' : 'My classes') + '</h3>' + (tc.length ? tc.slice(0, 8).map(function (c) { return '<div class="cls"><div style="flex:1"><b><a href="#/class/' + c.id + '" style="text-decoration:none">' + esc(c.label) + '</a></b><p>' + esc(c.schedule || '') + (c.room ? ' · ' + esc(c.room) : '') + '</p></div></div>'; }).join('') + (tc.length > 8 ? '<a class="btn ghost sm" href="#/classes">All ' + tc.length + ' classes</a>' : '') :
        '<p class="small">No classes are linked to your account yet. The administrator can assign them.</p>') + '</div>';
      h += ieltsBox(ME.ielts, true);
      h += '<div class="box"><h3>Teaching materials</h3><p class="small" style="margin-bottom:12px">Lesson presentations for every book, with animations: present them full-screen in class.</p><a class="btn sm" href="#/classroom">Open IF Online Classroom</a></div>';
    }
    h += '</section><details class="editp" id="editp"><summary><span>✏️ Edit profile</span><small>Name, phone, date of birth, city' + (staff() ? ', teaching focus, about me, public teacher page' : '') + '</small></summary>' + (staff() ? '<section class="section">' + proView(p, true) + '</section>' : '') + '<section class="section">' + detailsForm(p) + '<p class="small" style="margin-top:12px">Have a staff or administrator code? <a href="#/activate">Enter it here</a>.</p></section></details>' +
      // any signed-in user (also those who joined through the Telegram bot) sets a new password; the old one is not asked (director, 22 Dec 2026)
      '<details class="editp" id="pwbox"><summary><span>🔑 Change password</span><small>Choose a new password for signing in on the website</small></summary><section class="section"><form id="pwf" novalidate>' +
      '<p class="small" style="margin:0 0 10px">You sign in as <b>' + esc(ME.user.email || '') + '</b>' + (/@students\.intellectfirst\.com$/i.test(ME.user.email || '') ? ' (or just your phone number)' : '') + '.</p>' +
      '<label class="f">New password</label><input class="inp" id="np1" type="password" autocomplete="new-password"><p class="hint">At least 8 characters.</p>' +
      '<label class="f">Repeat it</label><input class="inp" id="np2" type="password" autocomplete="new-password"><button class="btn" type="submit">Save new password</button></form></section></details>';
    // Student redesign (Dot + Claude, Dec 2026): students and guests get the grouped layout.
    // Staff dashboards (Dot + Claude, 23 Dec 2026): teachers get the teacher layout; managers and the director keep theirs.
    // Staff home redesign (24 Dec 2026, for review): the director, the manager and teachers get the staff layout (layoutStaffHome).
    var learnerHome = r === 'student' || r === 'guest';
    var staffHome = sxKind();
    view.innerHTML = learnerHome ? '<div class="hq-student-home">' + h + '</div>' : staffHome ? '<div class="sx-home sx-' + staffHome + '">' + h + '</div>' : h;
    if (learnerHome) layoutLearnerHome(p, ME.classes || []);
    if (staffHome) layoutStaffHome(staffHome);
    $('#ph').onclick = photoDialog; if ($('#editbtn')) $('#editbtn').onclick = function () { var d = $('#editp'); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; wireDetails(); wirePw(); tgBand(); wirePro(); wireGoal(); wireMode();
    if (staff()) todayBox($('#todaybox'));
    if ($('#tuibox')) tuitionBox($('#tuibox'));
    if ($('#lsnbox')) lessonsBox($('#lsnbox'));
  }
  /* Presentation only: group existing learner cards; preserve their content and IDs.
     Unrecognised future cards are retained in the additional-services group. */
  function layoutLearnerHome(p, classes) {
    var home = view.querySelector('.hq-student-home'), original = home && home.querySelector('.section.cols');
    if (!original) return;
    // Presentation only: distinguish family, young-learner, teen and adult workspaces
    // using the already assigned plans/classes. No access or account changes.
    var hints = (p.study || []).join(' ') + ' ' + classes.map(function(c) {
      return [c.label, c.bookId, c.deckBook].join(' ');
    }).join(' ');
    home.dataset.learner = p.track === 'parent' ? 'parent' :
      /(?:yl:|starters|movers|flyers|young|family and friends)/i.test(hints) ? 'child' :
      /teen|\bket\b|\bpet\b/i.test(hints) ? 'teen' : 'adult';
    var groups = [
      ['study', 'Learn', ['courses', 'homework', 'lessons', 'classes']],
      ['progress', 'Progress', ['attendance', 'report', 'results', 'ielts']],
      ['practice', 'Practice', ['article', 'vocabulary', 'games', 'online']],
      ['settings', 'Account', ['tuition', 'mode', 'levels', 'other']]
    ];
    var cards = Array.from(original.children), names = {
      'My courses':'courses',"My child's courses":'courses','My next lessons':'lessons','Homework and tests':'homework',
      'My classes':'classes','Attendance':'attendance','My study report':'report',
      "My child's study report":'report','Test results':'results','IELTS Centre':'ielts',
      'Vocabulary':'vocabulary','Games and practice':'games','Online lessons':'online',
      'Tuition':'tuition','How I study':'mode','My courses and levels':'levels'
    };
    cards.forEach(function(card) {
      var title = card.querySelector('h3'), name = title ? title.textContent.trim() : '';
      card.dataset.hq = names[name] || (name.indexOf("Today's article") >= 0 ? 'article' :
        card.querySelector('#stsave') ? 'levels' : 'other');
    });
    var nav = document.createElement('nav'); nav.className = 'hq-hub-nav';
    nav.setAttribute('aria-label','Dashboard sections');
    var prof=home.querySelector('.prof');
    var intro=document.createElement('div'); intro.className='hq-learner-intro';
    var kicker=document.createElement('span'); kicker.className='hq-learner-kicker'; kicker.textContent='INTELLECT FIRST • LEARNING SPACE';
    var headline=document.createElement('h2'); headline.textContent=home.dataset.learner==='parent' ? 'Your child’s classroom' : 'Hello, ' + (String(p.name || '').trim().split(/\s+/)[0] || 'learner') + '!';
    var detail=document.createElement('p'); detail.textContent=home.dataset.learner==='parent' ? 'Join a live class, open your child’s course or check their progress.' : home.dataset.learner==='child' ? 'Let’s learn something new today!' : 'Your lessons, homework and English practice — all in one place.';
    var words=document.createElement('div'); words.append(kicker,headline,detail);
    var image=document.createElement('img'); image.src='/brand/apps/english-256.webp'; image.alt=''; image.width=90; image.height=90; image.className='hq-learner-art'; intro.append(words,image);
    // Put the existing online join action before account details.
    if (prof) prof.before(intro); else original.before(intro);
    var join=home.querySelector('.joinband');
    if (join && prof) prof.before(join);
    if (join) {
      join.querySelector('.jb-ic').innerHTML='<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="5" width="13" height="14" rx="3"/><path d="m15 10 6-4v12l-6-4"/></svg>';
      join.querySelector('h2').textContent='Live class with your teacher';
      join.querySelector('p').textContent='At lesson time, tap Join online lesson. Allow your camera and microphone.';
    }
    var guide=document.createElement('details'); guide.className='hq-first-steps';
    guide.innerHTML='<summary><span>Need help getting started?</span><span aria-hidden="true">+</span></summary><div class="hq-guide-inner"><div class="hq-guide-lang" role="group" aria-label="Help language"><button type="button" data-lang="en" aria-pressed="true">English</button><button type="button" data-lang="ru" aria-pressed="false">Русский</button><button type="button" data-lang="kk" aria-pressed="false">Қазақша</button></div><ol class="hq-guide-list"></ol></div>';
    var guideText={
      en:[['Live class','At lesson time, tap Join online lesson (if you have a class). Allow camera and microphone.'],['Study on your own','Tap Open course. Your course contains the lessons and practice.'],['Homework and results','Find homework under Learn, results under Progress. Use Account for payments or password.']],
      ru:[['Урок с преподавателем','В назначенное время нажмите Join online lesson (если у вас есть группа). Разрешите доступ к камере и микрофону.'],['Самостоятельное обучение','Нажмите Open course, чтобы открыть ваш курс и задания.'],['Домашние задания и результаты','Задания находятся в Learn, результаты — в Progress, оплата и пароль — в Account.']],
      kk:[['Мұғаліммен сабақ','Сабақ уақытында Join online lesson батырмасын басыңыз (тобыңыз болса). Камера мен микрофонға рұқсат беріңіз.'],['Өз бетіңізше оқу','Курсыңызды және тапсырмаларды ашу үшін Open course батырмасын басыңыз.'],['Үй тапсырмасы және нәтижелер','Үй тапсырмасы — Learn, нәтижелер — Progress, төлем мен құпиясөз — Account.']]
    };
    function showGuide(lang){var list=guide.querySelector('.hq-guide-list');list.innerHTML='';list.lang=lang;guideText[lang].forEach(function(t){var li=document.createElement('li'),b=document.createElement('b'),p=document.createElement('p');b.textContent=t[0];p.textContent=t[1];li.append(b,p);list.appendChild(li);});guide.querySelectorAll('[data-lang]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.lang===lang));});}
    guide.querySelectorAll('[data-lang]').forEach(function(b){b.onclick=function(){showGuide(b.dataset.lang);};});showGuide('en');
    (join||intro).after(guide);
    if (prof) prof.after(nav); else original.before(nav);
    groups.forEach(function(g) {
      var members = [];
      g[2].forEach(function(key) { cards.forEach(function(card) { if (card.dataset.hq === key) members.push(card); }); });
      if (!members.length) return;
      var section = document.createElement('section'); section.className = 'hq-group'; section.id = 'hq-' + g[0];
      var title = document.createElement('h2'); title.className = 'hq-group-heading'; title.textContent = g[1];
      title.id = section.id + '-heading'; title.tabIndex = -1; section.setAttribute('aria-labelledby',title.id);
      var grid = document.createElement('div'); grid.className = 'hq-grid';
      section.append(title, grid);
      if (g[0]==='settings') {
        if (prof) section.insertBefore(prof,grid);
        home.querySelectorAll('details.editp').forEach(function(d){section.appendChild(d);});
      }
      members.forEach(function(card) { grid.appendChild(card); });
      original.before(section);
      var button = document.createElement('button'); button.type = 'button';
      var iconPaths={study:'<path d="M3 4h7a2 2 0 0 1 2 2v15a3 3 0 0 0-3-3H3zM21 4h-7a2 2 0 0 0-2 2v15a3 3 0 0 1 3-3h6z"/>',progress:'<path d="M3 20h18M6 16v-5m6 5V5m6 11V8"/>',practice:'<path d="m13 2-9 12h7l-1 8 10-13h-8z"/>',settings:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2z"/>'};
      button.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+iconPaths[g[0]]+'</svg><span>'+g[1]+'</span>';
      button.setAttribute('aria-controls',section.id);
      button.dataset.section=g[0];
      if(g[0]==='study') button.setAttribute('aria-current','true'); else section.hidden=true;
      button.onclick = function() {
        nav.querySelectorAll('button').forEach(function(b){b.removeAttribute('aria-current');});
        home.querySelectorAll('.hq-group').forEach(function(s){s.hidden=s!==section;});
        intro.hidden=g[0]!=='study'; if(join) join.hidden=g[0]!=='study'; guide.hidden=g[0]!=='study';
        button.setAttribute('aria-current','true');
        title.focus({preventScroll:true});
        if(g[0]==='study') window.scrollTo({top:0,behavior:'auto'}); else section.scrollIntoView({block:'start',behavior:'auto'});
      };
      nav.appendChild(button);
      if (g[0]==='practice') nav.appendChild(gamesTab());
    });
    if (!nav.querySelector('[data-section="games"]')) nav.appendChild(gamesTab());
    original.remove();
    /* Games is a tab of its own (director, 30 Dec 2026). It opens the whole active catalogue in IF App. */
    function gamesTab() {
      var a = document.createElement('a'); a.href = '/app/#/games'; a.dataset.section = 'games';
      a.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 8h10a5 5 0 0 1 5 5v1a3 3 0 0 1-5.4 1.8L15.5 14h-7l-1.1 1.8A3 3 0 0 1 2 14v-1a5 5 0 0 1 5-5z"/><path d="M7 11v3M5.5 12.5h3"/></svg><span>Games</span>';
      return a;
    }
  }
  /* Tuition on the profile: this month's status; pay by Kaspi and send the receipt to the bot, or report a cash payment */
  async function tuitionBox(el) {
    var d; try { d = (await api('tuition')).tuition; } catch (e) { d = null; }
    if (!d) { el.remove(); return; }
    var st = d.status, paid = st && st.paid;
    var h = '<h3>Tuition</h3><p class="small" style="margin-bottom:10px">' + esc(monthLabel(d.month)) + ': ' + (paid ? '<span class="chip2 ok">Paid</span>' : st && st.state === 'overdue' ? '<span class="chip2 bad">Overdue</span>' : '<span class="chip2 mute">Not paid yet</span>') + (d.fee ? ' · ' + money(d.fee) : '') + '</p>';
    var k = d.kaspi && d.kaspi.ready ? d.kaspi : null;
    if (k && k.open) h += '<p class="small" style="margin-bottom:10px">💳 ' + (k.test ? 'TEST · ' : '') + 'Kaspi invoice of ' + money(k.open.amount) + (k.open.phone ? ' sent to ' + esc(k.open.phone) : ' sent') + '. Open the Kaspi app and pay it within 24 hours; it is confirmed here automatically. <a href="#" id="kchk">Check now</a></p>';
    else if (k && k.amount >= 100 && k.phones.length && !d.waiting) h += '<p class="small" style="margin-bottom:6px">Pay ' + money(k.amount) + ' for ' + esc(monthLabel(k.month)) + ' in the Kaspi app. We send the invoice to your Kaspi and it is confirmed automatically, no receipt needed.</p><div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
      k.phones.map(function (p) { return '<button class="btn sm kpay" type="button" data-k="' + p.k + '">💳 Pay with Kaspi' + (k.phones.length > 1 ? ' · ' + (p.k === 'p' ? 'parent ' : 'student ') : ' · ') + esc(p.mask) + '</button>'; }).join('') + '</div>';
    if (d.waiting) h += '<p class="small">' + (d.waiting.cash ? '💵 Cash payment' : '📎 Receipt') + (d.waiting.amount ? ' of ' + money(d.waiting.amount) : '') + ' sent — waiting for the school to confirm it.</p>';
    else h += '<p class="small" style="margin-bottom:10px">Paid by Kaspi or bank? Send the receipt to the IF Academy bot (📎 Send receipt). Paid in cash at the school? Tell us here:</p>' +
      '<form id="cashf" class="row" style="gap:8px;flex-wrap:wrap"><input class="inp" id="cashA" type="number" min="1" step="1" style="max-width:160px" value="' + (d.fee || '') + '" placeholder="Amount ₸"><button class="btn sm" type="submit">💵 I paid in cash</button></form>';
    el.innerHTML = h;
    if ($('#kchk')) $('#kchk').onclick = function (ev) { ev.preventDefault(); tuitionBox(el); };
    Array.prototype.forEach.call(el.querySelectorAll('.kpay'), function (b) {
      b.onclick = async function () {
        if (!(await ask('Send a Kaspi invoice of ' + money(k.amount) + ' for ' + monthLabel(k.month) + ' to ' + b.textContent.split('· ').pop() + '?'))) return;
        b.disabled = true;
        try { var r = await api('tuition/kaspi', { method: 'POST', body: { phone: b.getAttribute('data-k') } }); toast(r.already ? 'The invoice is already in the Kaspi app.' : 'Invoice sent. Open the Kaspi app to pay.'); tuitionBox(el); }
        catch (e) { b.disabled = false; toast('The Kaspi invoice could not be sent. Please try again, or pay by transfer and send the receipt to the bot.'); }
      };
    });
    var f = $('#cashf'); if (f) f.onsubmit = async function (ev) {
      ev.preventDefault(); var a = +$('#cashA').value; if (!(a > 0)) return toast('Type the amount you paid.');
      if (!(await ask('Report a cash payment of ' + money(a) + ' for ' + monthLabel(d.month) + '? The school confirms it once they have the cash.'))) return;
      try { await api('tuition/cash', { method: 'POST', body: { amount: a } }); toast('Thank you! The school will confirm your cash payment.'); tuitionBox(el); } catch (e) { toast('Could not send. Please try again.'); }
    };
  }

  /* ---------- calendar: a week of lessons; cancel, move, restore or add a lesson (students are told; the bot follows) ---------- */
  var CAL = { from: null, teacher: '' };
  function mondayOf(d) { var x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); return x.toISOString().slice(0, 10); }
  function addDays(s, n) { var x = new Date(s + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
  function fmtD(s) { return String(s || '').slice(8) + '.' + String(s || '').slice(5, 7); }
  async function vCalendar(start) {
    setNav('calendar'); if (!staff()) return go('#/');
    var today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
    CAL.from = /^\d{4}-\d{2}-\d{2}$/.test(start || '') ? mondayOf(new Date(start + 'T00:00:00Z')) : CAL.from || mondayOf(new Date(today + 'T00:00:00Z'));
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    var d; try { d = await api('teach/calendar?from=' + CAL.from + '&days=7' + (CAL.teacher ? '&teacher=' + encodeURIComponent(CAL.teacher) : '')); } catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">The calendar could not be loaded.</div>'; return; }
    var days = []; for (var i = 0; i < 7; i++) days.push(addDays(CAL.from, i));
    var DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var stCls = function (l) { return l.movedTo ? 'moved' : l.state === 'cancelled' ? 'cancelled' : l.kind === 'extra' ? 'extra' : l.kind === 'moved' ? 'movedin' : l.state === 'in' || l.state === 'in-late' ? 'done' : l.state === 'missed' ? 'missed' : ''; };
    var tag = function (l) { if (l.coverFor && !l.movedTo && l.state !== 'cancelled') { var base0 = tag0(l); return '🔁 ' + (l.coverForName ? (l.teacherId === d.me ? 'Covering for ' + l.coverForName : l.teacher + ' covers for ' + l.coverForName) : 'Cover: ' + l.teacher) + (base0 ? ' · ' + base0 : ''); } return tag0(l); };
    var tag0 = function (l) { return l.movedTo ? '→ moved to ' + fmtD(l.movedTo.date) + ' ' + l.movedTo.start : l.state === 'cancelled' ? 'Cancelled' : l.kind === 'extra' ? 'Extra lesson' : l.kind === 'moved' ? 'Moved from ' + fmtD(l.movedFrom.date) + ' ' + l.movedFrom.start : l.state === 'in' ? '✓ Checked in' : l.state === 'in-late' ? '⏱ Late check-in' : l.state === 'missed' ? 'No check-in' : ''; };
    view.innerHTML = '<section class="hero" style="padding:16px 0 6px"><div class="eyebrow">' + (role() === 'admin' ? 'All teachers' : 'My timetable') + '</div><h1>Calendar</h1><p class="lead">Your lessons this week. Tap a lesson to cancel it, move it or bring it back. Students are told on Telegram, WhatsApp and the website, and the bot\'s timetable and reminders change too.</p></section>' +
      '<div class="calbar"><button class="btn ghost sm" id="cprev">← Previous</button><b>' + fmtD(days[0]) + ' – ' + fmtD(days[6]) + '.' + days[6].slice(0, 4) + '</b><button class="btn ghost sm" id="cnext">Next →</button><button class="btn ghost sm" id="ctoday">This week</button><span class="spacer"></span>' +
      (d.teachers.length ? '<select class="inp sm" id="cteach"><option value="">My lessons</option><option value="all"' + (CAL.teacher === 'all' ? ' selected' : '') + '>All teachers</option>' + d.teachers.map(function (t) { return '<option value="' + esc(t.id) + '"' + (CAL.teacher === t.id ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select>' : '') +
      '<button class="btn sm" id="cadd">＋ Extra lesson</button></div><div id="cform"></div>' +
      '<div class="calgrid">' + days.map(function (day, i) {
        var L = d.lessons.filter(function (l) { return l.date === day; });
        return '<div class="calday' + (day === today ? ' today' : '') + '"><div class="cdh"><b>' + DN[i] + '</b> ' + fmtD(day) + '</div>' + (L.length ? L.map(function (l) {
          var k = d.lessons.indexOf(l);
          return '<button class="cl ' + stCls(l) + '" data-k="' + k + '"><span class="ct">' + esc(l.start) + (l.end ? '–' + esc(l.end) : '') + '</span><span class="cn">' + esc(l.label) + '</span>' + (l.teacher && CAL.teacher === 'all' ? '<span class="cx">' + esc(l.teacher) + '</span>' : '') + (l.room ? '<span class="cx">' + esc(l.room) + '</span>' : '') + (tag(l) ? '<span class="cs">' + esc(tag(l)) + '</span>' : '') + '</button>';
        }).join('') : '<p class="small cnone">No lessons</p>') + '</div>';
      }).join('') + '</div><div id="cpanel"></div>';
    $('#cprev').onclick = function () { CAL.openKey = null; CAL.from = addDays(CAL.from, -7); vCalendar(CAL.from); };
    $('#cnext').onclick = function () { CAL.openKey = null; CAL.from = addDays(CAL.from, 7); vCalendar(CAL.from); };
    $('#ctoday').onclick = function () { CAL.openKey = null; CAL.from = null; vCalendar(); };
    if ($('#cteach')) $('#cteach').onchange = function () { CAL.teacher = this.value; vCalendar(CAL.from); };
    $('#cadd').onclick = function () {
      $('#cform').innerHTML = '<div class="panel wide calform"><h3>Add an extra lesson</h3><div class="row" style="gap:10px;flex-wrap:wrap"><select class="inp" id="xc">' + d.classes.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.label) + '</option>'; }).join('') + '</select><input class="inp" type="date" id="xd" value="' + today + '"><input class="inp" type="time" id="xs" value="16:00"><input class="inp" type="time" id="xe" value="17:00"></div><input class="inp" id="xn" placeholder="Note for students (optional)" maxlength="160" style="margin-top:8px"><label class="small" style="display:block;margin:8px 0"><input type="checkbox" id="xt" checked> Tell the students</label><button class="btn" id="xsave">Add lesson</button> <button class="btn ghost" id="xcancel">Close</button></div>';
      $('#xcancel').onclick = function () { $('#cform').innerHTML = ''; };
      $('#xsave').onclick = async function () { this.disabled = true; try { var r = await api('teach/lesson-change', { method: 'POST', body: { action: 'extra', classId: $('#xc').value, date: $('#xd').value, start: $('#xs').value, end: $('#xe').value, note: $('#xn').value, notify: $('#xt').checked } }); toast(told(r)); vCalendar(CAL.from); } catch (e) { this.disabled = false; toast('Could not add the lesson.'); } };
    };
    view.querySelectorAll('.cl').forEach(function (b) {
      b.onclick = function () {
        var l = d.lessons[+b.dataset.k], off = l.movedTo || l.state === 'cancelled';
        view.querySelectorAll('.cl.sel').forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel');
        CAL.openKey = l.key;
        $('#cpanel').innerHTML = '<div class="panel wide calform"><h3>' + esc(l.label) + ' · ' + DN[(new Date(l.date + 'T00:00:00Z').getUTCDay() + 6) % 7] + ' ' + fmtD(l.date) + ' ' + esc(l.start) + (l.end ? '–' + esc(l.end) : '') + '</h3>' + (tag(l) ? '<p class="small">' + esc(tag(l)) + (l.note ? ' · ' + esc(l.note) : '') + '</p>' : '') +
          (off ? '' : clockBox(l, d)) +
          (off ? '<button class="btn" id="crest">↩ Bring the lesson back</button>' :
            '<div class="calacts"><div><b>Move to</b><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:6px"><input class="inp" type="date" id="md" value="' + l.date + '"><input class="inp" type="time" id="ms" value="' + l.start + '"><input class="inp" type="time" id="me" value="' + (l.end || '') + '"><button class="btn" id="cmove">🔁 Move</button></div></div>' +
            '<div><b>Cancel</b><div class="row" style="gap:8px;margin-top:6px"><button class="btn ghost" id="ccan" style="color:#b0372f">❌ Cancel this lesson</button></div></div>' +
            (role() === 'admin' && (d.teachers || []).length ? '<div><b>Who teaches this lesson?</b> <span class="small">(cover: a colleague takes it instead of ' + esc((l.coverFor ? l.coverForName : l.teacher) || 'the class teacher') + ')</span><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:6px"><select class="inp" id="cvt"><option value="">' + esc(((l.coverFor ? l.coverForName : l.teacher) || 'Class teacher') + ' (class teacher)' + (l.coverFor ? ' — remove the cover' : '')) + '</option>' + d.teachers.filter(function (t) { return t.id !== (l.coverFor || l.teacherId) || l.coverFor; }).map(function (t) { return '<option value="' + esc(t.id) + '"' + (l.coverFor && t.id === l.teacherId ? ' selected' : '') + '>' + esc(t.name) + ' covers</option>'; }).join('') + '</select><button class="btn" id="cvset">🔁 Save</button></div><p class="small" style="margin:4px 0 0">Teachers can also arrange covers themselves in the Telegram bot (🔁 Cover a lesson).</p></div>' : '') + '</div>') +
          '<input class="inp" id="cnote" placeholder="Note for students (optional), e.g. the teacher is ill" maxlength="160" style="margin-top:10px"><label class="small" style="display:block;margin:8px 0"><input type="checkbox" id="ctell" checked> Tell the students (Telegram, WhatsApp, website)</label>' +
          '<p class="small"><a href="#/class/' + esc(l.classId) + '">Open the class page</a>' + (l.date === today ? ' · check in and take the register on <a href="#/">Today</a>' : '') + '</p></div>';
        var send = async function (body, okMsg) { body.key = l.key; body.note = $('#cnote').value; body.notify = $('#ctell').checked; try { var r = await api('teach/lesson-change', { method: 'POST', body: body }); toast(okMsg + ' ' + told(r)); vCalendar(CAL.from); } catch (e) { toast(e.message === 'time' ? 'Choose a date and a start time.' : 'Could not save.'); } };
        if ($('#crest')) $('#crest').onclick = function () { send({ action: 'restore' }, 'Lesson back on.'); };
        if ($('#cmove')) $('#cmove').onclick = function () { send({ action: 'move', date: $('#md').value, start: $('#ms').value, end: $('#me').value }, 'Lesson moved.'); };
        if ($('#cvset')) $('#cvset').onclick = async function () { this.disabled = true; try { await api('teach/lesson-change', { method: 'POST', body: { action: 'cover', key: l.key, teacherId: $('#cvt').value } }); toast($('#cvt').value ? 'Cover saved — the teacher is told on Telegram.' : 'Cover removed.'); vCalendar(CAL.from); } catch (e) { this.disabled = false; toast('Could not save the cover.'); } };
        if ($('#ccan')) $('#ccan').onclick = async function () { if (await ask('Cancel ' + l.label + ' on ' + fmtD(l.date) + ' at ' + l.start + '?')) send({ action: 'cancel' }, 'Lesson cancelled.'); };
        wireClock(l, d);
        $('#cpanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      };
    });
    if (CAL.openKey) { var again = d.lessons.findIndex(function (x) { return x.key === CAL.openKey; }); var bb = again >= 0 && view.querySelector('.cl[data-k="' + again + '"]'); if (bb) bb.click(); }
  }
  /* clock in from the calendar (from 5 minutes before the start), then mark attendance — saved to IF Admin */
  function clockBox(l, d) {
    var own = l.teacherId && l.teacherId === d.me, admin = role() === 'admin', e = l.entry || {}, today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
    if (!own && !admin) return '';
    var opens = hm(new Date(Date.parse(l.at) - (d.early || 5) * 60000).toISOString()), h = '<div class="clockbox"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><b>Clock in and attendance</b><span class="spacer"></span>' + lessonLine(l) + '</div>';
    if (l.state === 'upcoming') h += '<button class="btn primary" disabled style="margin-top:10px">⏰ Clock in</button><p class="small" style="margin:6px 0 0">Clock-in opens ' + (l.date === today ? 'today' : 'on ' + fmtD(l.date)) + ' at <b>' + opens + '</b>, 5 minutes before the lesson.</p>';
    else if ((l.state === 'open' || l.state === 'overdue') && own) h += '<button class="btn primary" id="clockin" style="margin-top:10px">✅ Clock in: I\'m here</button>' + (l.state === 'overdue' ? '<p class="small" style="margin:6px 0 0;color:#b0372f">The lesson has started: this clock-in counts as late.</p>' : '');
    else if (admin && !own && !e.checkIn && !l.auto && l.state !== 'upcoming' && l.state !== 'cancelled' && l.state !== 'moved') h += '<div class="forteacher" style="margin-top:10px;padding:10px 12px;border-radius:12px;background:#fff7e6;border:1px solid #f0d9a8"><b>Clock in for ' + esc(l.teacher || 'the teacher') + '</b> <span class="small">(for teachers without an account — entered by the administrator)</span><div class="row" style="gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><label class="small">Arrived at</label><input class="inp" type="time" id="arrt" value="' + esc(l.start) + '" style="max-width:130px"><button class="btn primary" id="clockfor">✅ Clock in</button></div></div>';
    else if (l.state === 'missed' && !admin) h += '<p class="small" style="margin:8px 0 0">This lesson ended without a clock-in. If it took place, ask the administrator to correct it.</p>';
    var canReg = (e.checkIn || l.auto || (admin && l.state !== 'upcoming')) && !e.cancelled && (admin || l.date === today);   // the register opens once the lesson has started
    if (canReg) h += '<p class="small" style="margin:10px 0 6px">Mark each student — it goes to IF Admin automatically.</p><div class="reg" id="calreg" hidden></div>';
    else if (!e.cancelled && l.state !== 'cancelled' && !l.movedTo && (own || admin) && l.date >= today) h += '<div class="regsoon"><b>📋 Register</b><span>' + (l.date === today ? 'Opens when you clock in (from <b>' + opens + '</b>). Then mark every student — or press ✅ All present — and save.' : 'Opens on ' + l.date.slice(8) + '.' + l.date.slice(5, 7) + ', when you clock in.') + '</span></div>';
    return h + '</div>';
  }
  function wireClock(l, d) {
    var b = $('#clockin');
    if (b) b.onclick = async function () { b.disabled = true; try { await api('teach/checkin', { method: 'POST', body: { key: l.key } }); toast('Clocked in ✓ Now mark attendance.'); vCalendar(CAL.from); } catch (e) { b.disabled = false; toast(e.message === 'early' ? 'Clock-in opens 5 minutes before the lesson.' : e.message === 'over' ? 'This lesson has already ended.' : 'Could not clock in. Try again.'); } };
    var cf = $('#clockfor');
    if (cf) cf.onclick = async function () {
      var t = ($('#arrt').value || l.start).split(':'), st = l.start.split(':'), late = (+t[0] * 60 + +t[1]) - (+st[0] * 60 + +st[1]);
      cf.disabled = true;
      try {
        await api('admin/lesson', { method: 'POST', body: { key: l.key, set: late > (d.grace || 2) ? 'late' : 'on', lateMin: Math.max(0, late), note: 'Clocked in by the administrator for ' + (l.teacher || 'the teacher') } });
        toast('Clocked in for ' + (l.teacher || 'the teacher') + ' ✓ Now mark attendance.'); vCalendar(CAL.from);
      } catch (e) { cf.disabled = false; toast('Could not save. Try again.'); }
    };
    var box = $('#calreg'); if (box) register(box, l, function () { vCalendar(CAL.from); });
  }
  function told(r) { return r && r.told ? r.told.students + ' student' + (r.told.students === 1 ? '' : 's') + ' told.' : ''; }

  /* ---------- lessons: teacher check-in and the register ---------- */
  var LSTATE = { upcoming: ['mute', 'Later today'], open: ['mute', 'Check in now'], overdue: ['bad', 'Not checked in'], missed: ['bad', 'Missed: no check-in'], 'in': ['ok', 'Checked in on time'], 'in-late': ['bad', 'Checked in late'], cancelled: ['mute', 'Cancelled'] };
  function hm(iso) { var d = new Date(new Date(iso).getTime() + 5 * 3600e3); return d.toISOString().slice(11, 16); }
  function lessonLine(l) {
    var st = LSTATE[l.state] || ['mute', l.state], e = l.entry || {};
    var when = e.checkIn ? ' · ' + hm(e.checkIn) + (e.lateMin > 0 ? ' (' + e.lateMin + ' min after start)' : '') : '';
    return '<span class="chip2 ' + st[0] + '">' + st[1] + when + '</span>' + (e.takenAt ? ' <span class="chip2 ok">Register taken</span>' : '');
  }
  /* ---------- Staff home: the director, the manager and teachers (redesign for review, 24 Dec 2026) ----------
     Presentation only. vProfile builds the same cards, ids and handlers as before; this moves them into the new layout
     and adds summaries from endpoints each role already uses: teach/today, teach/calendar, hours/me, admin/tasks,
     admin/all (admin accounts) and bi (the director only). Nothing is written except through the existing buttons. */
  var SX = { kind: '', today: null, school: null, bi: null, days: 30, index: null };
  function sxKind() { var r = role(); if (r === 'admin') return hqManager() ? 'manager' : 'director'; return r === 'teacher' && !(ME.profile && ME.profile.smm) ? 'teacher' : ''; }
  function sxToday() { return kzNow().toISOString().slice(0, 10); }
  function sxNum(n) { return Math.round(+n || 0).toLocaleString('en-US').replace(/,/g, ' '); }
  function sxPct(a, b) { return b > 0 ? Math.round(a / b * 100) : null; }
  function sxKpi(o) {
    var tag = o.href ? 'a' : 'div';
    return '<' + tag + ' class="sx-kpi ' + (o.tone || '') + '"' + (o.href ? ' href="' + esc(o.href) + '"' : '') + '><span>' + esc(o.label) + '</span><strong' + (o.id ? ' id="' + o.id + '"' : '') + '>' + esc(o.value) + '</strong><small' + (o.id ? ' id="' + o.id + '-note"' : '') + '>' + esc(o.note || '') + '</small></' + tag + '>';
  }
  var SX_NAV = {
    teacher: [
      ['Workday', [['home', 'Today', '⌂'], ['calendar', 'Calendar', '▦'], ['classes', 'My classes', '▤']]],
      ['Teach', [['classroom', 'Online classroom', '▣'], ['materials', 'Teaching materials', '▱'], ['live', 'IF Live', '▷']]],
      ['Review', [['activity', 'Student activity', '↗'], ['results', 'Test results', '✓'], ['tests', 'Test centres', '▧'], ['ielts', 'IELTS Centre', '▥']]],
      ['Support', [['teachers', 'Online teachers', '○'], ['assistant', 'Assistant', '◇']]]
    ],
    manager: [
      ['Workday', [['home', 'Today', '⌂'], ['calendar', 'Calendar', '▦'], ['classes', 'Classes', '▤']]],
      ['Office', [['#/admin/overview', 'Manager workspace', '▣'], ['#/admin/students', 'Student records', '▤'], ['#/admin/attendance', 'Attendance', '✓'], ['#/admin/payments', 'Payments', '₸'], ['#/admin/rem', 'Payment reminders', '◷'], ['#/admin/expense', 'Office expense', '+']]],
      ['Teach', [['classroom', 'Online classroom', '▣'], ['materials', 'Teaching materials', '▱'], ['live', 'IF Live', '▷']]],
      ['Review', [['activity', 'Student activity', '↗'], ['results', 'Test results', '✓'], ['tests', 'Test centres', '▧'], ['ielts', 'IELTS Centre', '▥']]],
      ['Support', [['teachers', 'Online teachers', '○'], ['assistant', 'Assistant', '◇']]]
    ],
    director: [
      ['Workday', [['home', 'Today', '⌂'], ['calendar', 'Calendar', '▦'], ['classes', 'Classes', '▤']]],
      ['School', [['admin', 'School admin', '▣'], ['#/admin/students', 'Students', '▤'], ['#/admin/attendance', 'Attendance', '✓'], ['#/admin/payments', 'Payments', '₸']]],
      ['Reports', [['bi', 'Business Intelligence', '▥'], ['investor', 'Performance', '↗']]],
      ['Teach', [['classroom', 'Online classroom', '▣'], ['materials', 'Teaching materials', '▱'], ['live', 'IF Live', '▷']]],
      ['Review', [['activity', 'Student activity', '↗'], ['results', 'Test results', '✓'], ['tests', 'Test centres', '▧'], ['ielts', 'IELTS Centre', '▥']]],
      ['Support', [['teachers', 'Online teachers', '○'], ['assistant', 'Assistant', '◇']]]
    ]
  };
  /** The sidebar: only links the header would show this account (role checks stay in header() and on the server). */
  function sxSidebar(kind) {
    var used = {}, h = '';
    function src(key) { var a = document.querySelector('#nav a[data-nav="' + key + '"]'); return a && !a.hidden ? a : null; }
    function link(key, label, glyph) {
      var href;
      if (key.charAt(0) === '#') { if (role() !== 'admin') return ''; href = key; }
      else { var a = src(key); if (!a) return ''; href = a.getAttribute('href'); used[key] = 1; }
      return sxNavLink(href, label, glyph);
    }
    SX_NAV[kind].forEach(function (g) {
      var links = g[1].map(function (x) { return link(x[0], x[1], x[2]); }).join('');
      if (links) h += '<p class="sx-side-label">' + esc(g[0]) + '</p>' + links;
    });
    // anything else the header offers this account stays reachable
    var rest = Array.prototype.filter.call(document.querySelectorAll('#nav a[data-nav]'), function (a) { return !a.hidden && !used[a.dataset.nav]; });
    if (rest.length) h += '<p class="sx-side-label">More</p>' + rest.map(function (a) { return sxNavLink(a.getAttribute('href'), a.textContent.trim(), '·'); }).join('');
    if (kind === 'director') h += '<button type="button" class="sx-side-ai" onclick="window.IFAdminAI&&IFAdminAI.open()"><span class="sx-ico" aria-hidden="true">✦</span>AI assistant</button>';
    var title = { teacher: 'Teacher workspace', manager: 'Manager workspace', director: 'Director workspace' }[kind];
    return '<aside class="sx-side" aria-label="' + title + '"><div class="sx-side-head"><span class="sx-mark" aria-hidden="true">IF</span><b>' + title + '</b>' +
      '<button type="button" class="sx-menu-btn" aria-expanded="false" aria-controls="sx-side-nav">Menu</button></div><nav id="sx-side-nav" aria-label="' + title + ' pages">' + h + '</nav></aside>';
  }
  // Keep the role-specific navigation outside #view, which each route replaces.
  // External tools open separately so the original staff workspace stays available.
  function sxNavLink(href, label, glyph) {
    var external = href.charAt(0) !== '#';
    return '<a href="' + esc(href) + '"' + (external ? ' target="_blank" rel="noopener" title="Opens in a new tab"' : '') + '><span class="sx-ico" aria-hidden="true">' + esc(glyph) + '</span><span class="sx-link-label">' + esc(label) + '</span>' + (external ? '<span class="sx-external" aria-label="opens in a new tab">↗</span>' : '') + '</a>';
  }
  function sxWorkspace(parts) {
    var key = parts[0], kind = sxKind(), shell = document.getElementById('sx-workspace');
    var allowed = ['', 'calendar', 'classes', 'class', 'student', 'activity', 'admin', 'classroom', 'books', 'play', 'assistant', 'materials', 'results', 'teacher', 'teachers', 'staff'];
    var show = kind && USER && !(ME.profile && ME.profile.mustChange) && allowed.indexOf(key) !== -1;
    if (!show) {
      if (shell) { var host = document.getElementById('ifaHost'); shell.parentNode.insertBefore(view, shell); if (host && shell.contains(host)) shell.parentNode.insertBefore(host, shell); shell.remove(); }
      return;
    }
    if (!shell) {
      shell = document.createElement('div'); shell.id = 'sx-workspace'; shell.className = 'sx-workspace';
      view.parentNode.insertBefore(shell, view);
      var content = document.createElement('div'); content.className = 'sx-content'; shell.appendChild(content); content.appendChild(view);
      var host = document.getElementById('ifaHost'); if (host) content.appendChild(host);
    }
    if (shell.dataset.kind !== kind) {
      var old = shell.querySelector('.sx-side'); if (old) old.remove();
      shell.insertAdjacentHTML('afterbegin', sxSidebar(kind)); shell.dataset.kind = kind;
      if (!shell.querySelector('.sx-skip')) {
        shell.insertAdjacentHTML('afterbegin', '<a class="sx-skip" href="#view">Skip to content</a>');
        shell.querySelector('.sx-skip').onclick = function(e) {
          e.preventDefault(); var t = document.querySelector(this.getAttribute('href')); if (t) { t.focus({preventScroll:true}); t.scrollIntoView({block:'start'}); }
        };
      }
      var side = shell.querySelector('.sx-side'), mb = side.querySelector('.sx-menu-btn');
      function menu(open) { mb.setAttribute('aria-expanded', String(open)); side.classList.toggle('open', open); }
      mb.onclick = function () { menu(mb.getAttribute('aria-expanded') !== 'true'); };
      side.addEventListener('keydown', function (e) { if (e.key === 'Escape' && side.classList.contains('open')) { menu(false); mb.focus(); } });
      side.addEventListener('click', function (e) { if (e.target.closest('a[href^="#/"]') && side.classList.contains('open')) menu(false); });
    }
    var skip = shell.querySelector('.sx-skip'); skip.href = key === '' ? '#sx-today' : '#view'; skip.textContent = key === '' ? 'Skip to today' : 'Skip to content';
    // Select the most specific menu destination, with sensible parents for detail pages.
    var target = '#/' + parts.join('/');
    if (key === 'class' || key === 'student') target = '#/classes';
    if (key === 'books' || key === 'play') target = '#/classroom';
    if (key === 'teacher') target = '#/teachers';
    if (key === 'staff') target = '#/admin';
    var links = Array.prototype.slice.call(shell.querySelectorAll('.sx-side a[href^="#/"]'));
    var match = links.filter(function (a) { var h = a.getAttribute('href'); return h === target || (h !== '#/' && target.indexOf(h + '/') === 0); })
      .sort(function (a,b) { return b.getAttribute('href').length - a.getAttribute('href').length; })[0];
    if (!match && key === 'admin') match = links.find(function (a) { return a.getAttribute('href') === '#/admin/overview'; });
    links.forEach(function (a) { if (a === match) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (match) {
      var side = shell.querySelector('.sx-side'), rect = match.getBoundingClientRect(), sr = side.getBoundingClientRect();
      if (rect.height && (rect.bottom > sr.bottom || rect.top < sr.top)) side.scrollTop += rect.top - sr.top - 56;
    }
  }
  function sxTop(kind, p) {
    var now = kzNow(), hr = now.getUTCHours(), first = String(p.name || '').trim().split(/\s+/)[0] || 'there';
    var date = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
    var acts = {
      teacher: [['#/calendar', 'Week calendar', ''], ['#/classroom', 'Open classroom', 'ghost']],
      manager: [['#/admin/expense', '+ Office expense', ''], ['#/admin/students', 'Student records', 'ghost']],
      director: [['/bi/', 'Business Intelligence', ''], ['#/admin', 'School admin', 'ghost']]
    }[kind];
    return '<header class="sx-top"><div class="sx-hello"><p class="sx-date">' + esc(date) + ' · Kostanay</p><h1>' + (hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + ', ' + esc(first) + '</h1></div>' +
      '<div class="sx-search" role="search"><label class="sx-sr" for="sx-q">Search</label><input id="sx-q" type="search" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="sx-q-list" placeholder="' + (kind === 'teacher' ? 'Search classes and pages' : 'Search students, classes, pages') + '"><ul id="sx-q-list" role="listbox" aria-label="Search results" hidden></ul></div>' +
      '<div class="sx-actions">' + acts.map(function (a) { return '<a class="sx-btn ' + a[2] + '" href="' + a[0] + '">' + esc(a[1]) + '</a>'; }).join('') + '</div></header>';
  }
  /** Lays out the staff home. Called by vProfile after it has written its cards, before their handlers are wired. */
  function layoutStaffHome(kind) {
    var home = view.querySelector('.sx-home'), cols = home && home.querySelector('.section.cols'); if (!cols) return;
    SX.kind = kind; SX.index = null; var p = ME.profile;
    var take = function (sel) { var n = home.querySelector(sel); if (n) n.remove(); return n; };
    var prof = take('.prof'), todo = take('#todo'), hrs = take('#hrs'), tg = take('#tgband'), editp = take('#editp'), pwbox = take('#pwbox');
    var today = cols.querySelector('#todaybox'), cards = Array.prototype.slice.call(cols.children).filter(function (c) { return c !== today; });
    var byTitle = function (t) { return cards.filter(function (c) { var h = c.querySelector('h3'); return h && h.textContent.trim() === t; })[0]; };
    var classes = byTitle('My classes') || byTitle('All classes'), materials = byTitle('Teaching materials');
    var rest = Array.prototype.slice.call(home.children).filter(function (n) { return n !== cols; });   // notices (access band and the like), kept in order
    cols.remove(); rest.forEach(function (n) { n.remove(); });
    var tc = ME.teaching || [];
    home.innerHTML = '<div class="sx-main" id="sx-main">' + sxTop(kind, p) + '<div class="sx-notices"></div>' +
      '<section class="sx-focus" id="sx-today" tabindex="-1" aria-label="Today">' + sxFocus(kind, tc) + '</section>' +
      (kind === 'director' ? '<section class="sx-analytics" aria-labelledby="sx-an-h"><div class="sx-sec-head"><div><h2 id="sx-an-h">School at a glance</h2><p>From the Business Intelligence figures. <a href="/bi/">Open full reports</a></p></div>' +
        '<div class="sx-range" role="group" aria-label="Date range">' + [7, 30, 90].map(function (n) { return '<button type="button" data-days="' + n + '" aria-pressed="' + (n === SX.days) + '">' + n + ' days</button>'; }).join('') + '</div></div><div class="sx-charts" id="sx-charts"><p class="sx-muted"><span class="spin"></span> Loading reports…</p></div></section>' : '') +
      '<div class="sx-grid"><div class="sx-col-main"></div><div class="sx-col-side"></div></div>' +
      '<section class="sx-sec sx-hours" aria-labelledby="sx-hrs-h"><div class="sx-sec-head"><h2 id="sx-hrs-h">' + (kind === 'teacher' ? 'My hours and pay' : 'My hours') + '</h2></div></section>' +
      '<section class="sx-sec sx-more" aria-labelledby="sx-more-h" hidden><div class="sx-sec-head"><h2 id="sx-more-h">More for you</h2></div><div class="sx-cards"></div></section>' +
      '<section class="sx-sec sx-account" id="sx-account" aria-labelledby="sx-acc-h"><div class="sx-sec-head"><h2 id="sx-acc-h">My account</h2></div></section></div>';
    var main = home.querySelector('.sx-col-main'), side = home.querySelector('.sx-col-side'), notices = home.querySelector('.sx-notices');
    rest.forEach(function (n) { notices.append(n); });
    if (kind !== 'teacher') {
      main.insertAdjacentHTML('beforeend', '<section class="sx-card sx-school" aria-labelledby="sx-sc-h"><div class="sx-card-head"><h2 id="sx-sc-h">Today at school</h2><a href="#/calendar">Calendar</a></div><div id="sx-school"><p class="sx-muted"><span class="spin"></span> Loading today\'s lessons…</p></div></section>');
      main.insertAdjacentHTML('beforeend', '<section class="sx-card sx-follow" aria-labelledby="sx-fu-h"><h2 id="sx-fu-h">Follow-up</h2></section>');
      if (todo) main.querySelector('.sx-follow').append(todo);
    }
    if (today) main.append(today);
    if (kind === 'manager') side.insertAdjacentHTML('beforeend', '<section class="sx-card sx-quick" aria-labelledby="sx-q-h"><h2 id="sx-q-h">Quick actions</h2><div class="sx-quick-list">' +
      [['#/admin/expense', '+', 'Add an office expense', 'Add-only: it goes to the director'], ['#/admin/students', '▤', 'Student records', 'Profiles, classes and parents'], ['#/admin/accounts', '○', 'Account requests', 'Approve new sign-ups'], ['#/admin/rem', '◷', 'Payment reminders', 'Who to remind today'], ['#/admin/attendance', '✓', 'Attendance', 'Registers by class']]
        .map(function (q) { return '<a href="' + q[0] + '"><span aria-hidden="true">' + q[1] + '</span><b>' + q[2] + '</b><small>' + q[3] + '</small></a>'; }).join('') + '</div></section>');
    if (kind === 'director') side.insertAdjacentHTML('beforeend', '<section class="sx-card sx-quick" aria-labelledby="sx-q-h"><h2 id="sx-q-h">Drill down</h2><div class="sx-quick-list">' +
      [['/bi/', '▥', 'Business Intelligence', 'Income, expenses, groups, teachers'], ['#/admin/payments', '₸', 'Payments', 'Who paid and who has not'], ['#/admin/attendance', '✓', 'Attendance', 'Registers by class'], ['#/admin/hours', '◷', 'Team hours', 'Teaching and admin hours'], ['/investor/', '↗', 'Performance', 'The investor view']]
        .map(function (q) { return '<a href="' + q[0] + '"><span aria-hidden="true">' + q[1] + '</span><b>' + q[2] + '</b><small>' + q[3] + '</small></a>'; }).join('') + '</div></section>');
    if (classes) side.append(classes);
    if (materials) { materials.dataset.sx = 'prep'; side.append(materials); }
    var more = home.querySelector('.sx-more');
    cards.forEach(function (c) { if (c !== classes && c !== materials) more.querySelector('.sx-cards').append(c); });
    more.hidden = !more.querySelector('.sx-cards').children.length;
    if (hrs) home.querySelector('.sx-hours').append(hrs);
    var acc = home.querySelector('.sx-account');
    if (prof) { var h1 = prof.querySelector('h1'); if (h1) { var h2 = document.createElement('h3'); h2.innerHTML = h1.innerHTML; h1.replaceWith(h2); } acc.append(prof); }
    [tg, editp, pwbox].forEach(function (n) { if (n) acc.append(n); });
    sxWire(home, kind);
    if (kind !== 'teacher') sxSchool();
    if (kind === 'manager') sxManagerKpis();
    if (kind === 'director') sxDirector();
  }
  function sxFocus(kind, tc) {
    if (kind === 'teacher') return '<div class="sx-next sx-card" aria-live="polite"><p class="sx-muted"><span class="spin"></span> Loading your next lesson…</p></div><div class="sx-kpis" aria-label="Teaching overview">' +
      sxKpi({ label: 'Lessons today', id: 'hq-today-count', value: '–', note: 'On your timetable' }) +
      sxKpi({ label: 'Registers taken', id: 'hq-register-count', value: '–', note: 'Today', tone: 'ok' }) +
      sxKpi({ label: 'Teaching hours', id: 'hq-hours-count', value: '–', note: 'This month', href: '#sx-hrs-h' }) +
      sxKpi({ label: 'My classes', id: 'hq-classes-count', value: String(tc.length), note: 'Linked to your account', href: '#/classes' }) + '</div>';
    if (kind === 'manager') return '<div class="sx-brief sx-card" aria-live="polite"><p class="sx-muted"><span class="spin"></span> Loading today…</p></div><div class="sx-kpis" aria-label="School overview">' +
      sxKpi({ label: 'Lessons today', id: 'sx-k-lessons', value: '–', note: 'Across the school', href: '#/calendar' }) +
      sxKpi({ label: 'Active students', id: 'sx-k-active', value: '–', note: 'Student records', href: '#/admin/students' }) +
      sxKpi({ label: 'Account requests', id: 'sx-k-req', value: '–', note: 'Awaiting review', href: '#/admin/accounts' }) +
      sxKpi({ label: 'Overdue tuition', id: 'sx-k-overdue', value: '–', note: 'Active students, this month', href: '#/admin/payments', tone: 'warn' }) + '</div>';
    return '<div class="sx-brief sx-card" aria-live="polite"><p class="sx-muted"><span class="spin"></span> Loading today…</p></div><div class="sx-kpis" aria-label="School overview">' +
      sxKpi({ label: 'Active students', id: 'sx-k-active', value: '–', note: 'Today', href: '#/admin/students' }) +
      sxKpi({ label: 'Tuition collected', id: 'sx-k-paid', value: '–', note: 'This month', href: '#/admin/payments' }) +
      sxKpi({ label: 'Attendance', id: 'sx-k-att', value: '–', note: 'Last 30 days', href: '#/admin/attendance', tone: 'ok' }) +
      sxKpi({ label: 'On-time check-ins', id: 'sx-k-ontime', value: '–', note: 'Last 30 days', href: '#/admin/hours' }) + '</div>';
  }
  function sxSet(id, v, note) { var e = document.getElementById(id); if (e) e.textContent = v; var n = document.getElementById(id + '-note'); if (n && note != null) n.textContent = note; }
  /* the next lesson and its one action; the buttons press the real ones in Today, so check-in and the register work as before */
  function sxNext(L, d) {
    var box = view.querySelector('.sx-next'); if (!box) return;
    var live = function (l) { return l.state !== 'cancelled' && !l.movedTo && !(l.entry && l.entry.cancelled); };
    var pick = L.filter(function (l) { return live(l) && (l.state === 'open' || l.state === 'overdue') && !(l.entry && l.entry.checkIn); })[0] ||
      L.filter(function (l) { return live(l) && l.entry && l.entry.checkIn && !l.entry.takenAt; })[0] ||
      L.filter(function (l) { return live(l) && l.state === 'upcoming'; })[0];
    if (!pick) { box.innerHTML = '<p class="sx-eyebrow">Next lesson</p><h2 class="sx-next-title">' + (L.length ? 'All done for today' : 'No lessons today') + '</h2><p class="sx-muted">' + (L.length ? 'Every lesson today is checked in and has its register.' : 'Nothing on your timetable today.') + '</p><div class="sx-next-acts"><a class="sx-btn ghost" href="#/calendar">See the week</a><a class="sx-btn ghost" href="#/classroom">Prepare a lesson</a></div>'; return; }
    var i = L.indexOf(pick), e = pick.entry || {}, act;
    if (!e.checkIn && (pick.state === 'open' || pick.state === 'overdue')) act = '<button type="button" class="sx-btn" data-sx="checkin">✓ Check in: I\'m here</button>';
    else if (e.checkIn) act = '<button type="button" class="sx-btn" data-sx="register">📋 Take the register</button>';
    else act = '<span class="sx-wait">Check-in opens at <b>' + hm(new Date(Date.parse(pick.at) - (d.early || 5) * 60000).toISOString()) + '</b></span>';
    box.innerHTML = '<p class="sx-eyebrow">Next lesson' + (pick.state === 'overdue' ? ' · <span class="sx-bad">started</span>' : '') + '</p>' +
      '<div class="sx-next-row"><div class="sx-next-time"><b>' + esc(pick.start) + '</b><span>' + esc(pick.end || '') + '</span></div><div class="sx-next-what"><h2 class="sx-next-title"><a href="#/class/' + esc(pick.classId) + '">' + esc(pick.label) + '</a></h2>' +
      '<p class="sx-muted">' + [pick.room, (pick.students || []).length + ' student' + ((pick.students || []).length === 1 ? '' : 's'), pick.coverFor ? 'Cover' : ''].filter(Boolean).map(esc).join(' · ') + '</p><p>' + lessonLine(pick) + '</p></div></div>' +
      '<div class="sx-next-acts">' + act + '<a class="sx-btn ghost" href="#/classroom">Lesson slides</a><a class="sx-btn ghost" href="#/class/' + esc(pick.classId) + '">Class page</a></div>';
    var b = box.querySelector('[data-sx]'); if (!b) return;
    b.onclick = function () {
      var t = b.dataset.sx === 'checkin' ? document.querySelector('#todaybox .checkin[data-k="' + CSS.escape(pick.key) + '"]') : document.querySelector('#todaybox .regbtn[data-i="' + i + '"]');
      if (!t) return toast('Open the lesson in Today below.');
      if (b.dataset.sx === 'register') { var reg = document.getElementById('reg' + i); if (reg && !reg.hidden) { reg.scrollIntoView({ block: 'start' }); return; } }
      t.click();
      if (b.dataset.sx === 'register') { var r = document.getElementById('reg' + i); if (r) { r.scrollIntoView({ block: 'start' }); var f = r.querySelector('button'); if (f) f.focus({ preventScroll: true }); } }
    };
  }
  /** Called by todayBox with the signed-in account's own lessons today. */
  function hqTeacherToday(el, lessons, d) {
    if (!el || el.id !== 'todaybox' || !el.closest('.sx-home')) return;
    if (!lessons) { var nx = view.querySelector('.sx-next'); if (nx) nx.innerHTML = '<p class="sx-eyebrow">Next lesson</p><p class="sx-muted">Today\'s lessons could not be loaded. <a href="#/calendar">Open the calendar</a></p>'; SX.today = []; if (SX.kind !== 'teacher') sxBrief(); return; }
    var live = lessons.filter(function (l) { return l.state !== 'cancelled' && !l.movedTo && !(l.entry && l.entry.cancelled); });
    sxSet('hq-today-count', String(live.length));
    sxSet('hq-register-count', String(live.filter(function (l) { return l.entry && l.entry.takenAt; }).length), live.length ? 'of ' + live.length + ' today' : 'Today');
    SX.today = lessons; sxNext(lessons, d || {});
    if (SX.kind !== 'teacher') sxBrief();
  }
  /* admins: every lesson at the school today (the calendar's "All teachers" view) */
  async function sxSchool() {
    var el = document.getElementById('sx-school'); if (!el) return;
    var d; try { d = await api('teach/calendar?from=' + sxToday() + '&days=1&teacher=all'); } catch (e) { el.innerHTML = '<p class="sx-muted">Today\'s lessons could not be loaded. <a href="#/calendar">Open the calendar</a></p>'; return; }
    if (!document.getElementById('sx-school')) return;
    var L = (d.lessons || []).filter(function (l) { return l.date === sxToday(); }).sort(function (a, b) { return String(a.start).localeCompare(String(b.start)); });
    SX.school = L;
    el.innerHTML = L.length ? '<ul class="sx-timeline">' + L.map(function (l) {
      var st = LSTATE[l.movedTo ? 'cancelled' : l.state] || ['mute', l.state], bad = l.state === 'missed' || l.state === 'overdue', e = l.entry || {};
      return '<li class="' + (bad ? 'bad' : l.state === 'cancelled' || l.movedTo ? 'off' : '') + '"><time>' + esc(l.start) + (l.end ? '<small>' + esc(l.end) + '</small>' : '') + '</time><div><a href="#/class/' + esc(l.classId) + '">' + esc(l.label) + '</a><span>' + [l.teacher, l.room].filter(Boolean).map(esc).join(' · ') + '</span></div>' +
        '<span class="chip2 ' + st[0] + '">' + (l.movedTo ? 'Moved' : st[1]) + '</span>' + (e.takenAt ? '<span class="chip2 ok">Register</span>' : '') + '</li>';
    }).join('') + '</ul>' : '<p class="sx-muted">No lessons at the school today.</p>';
    var live = L.filter(function (l) { return l.state !== 'cancelled' && !l.movedTo; });
    sxSet('sx-k-lessons', String(live.length), live.length ? live.filter(function (l) { return l.state === 'in' || l.state === 'in-late'; }).length + ' checked in so far' : 'Across the school');
    sxBrief();
  }
  /* the manager's and the director's "today" card: what needs attention first */
  function sxBrief() {
    var box = view.querySelector('.sx-brief'); if (!box) return;
    var L = SX.school, own = SX.today, items = [];
    if (L) {
      var live = L.filter(function (l) { return l.state !== 'cancelled' && !l.movedTo; });
      var missed = live.filter(function (l) { return l.state === 'missed' || l.state === 'overdue'; });
      var noReg = live.filter(function (l) { return (l.state === 'in' || l.state === 'in-late') && !(l.entry && l.entry.takenAt); });
      var next = live.filter(function (l) { return l.state === 'upcoming' || l.state === 'open'; })[0];
      if (missed.length) items.push(['bad', missed.length + ' lesson' + (missed.length === 1 ? '' : 's') + ' without a check-in', missed.map(function (l) { return l.start + ' ' + l.label + (l.teacher ? ' (' + l.teacher + ')' : ''); }).join(', '), '#/calendar']);
      if (noReg.length) items.push(['warn', noReg.length + ' register' + (noReg.length === 1 ? '' : 's') + ' still open', noReg.map(function (l) { return l.start + ' ' + l.label; }).join(', '), '#/calendar']);
      if (next) items.push(['', 'Next at school: ' + next.start + ' ' + next.label, [next.teacher, next.room].filter(Boolean).join(' · '), '#/class/' + next.classId]);
    }
    if (TASKS && TASKS.length) items.push(['', TASKS.length + ' follow-up task' + (TASKS.length === 1 ? '' : 's'), 'Payments, attendance and requests', '#sx-fu-h']);
    var mine = own && own.filter(function (l) { return l.state !== 'cancelled' && !l.movedTo && !(l.entry && l.entry.takenAt) && l.state !== 'missed'; })[0];
    if (mine) items.push(['', 'Your lesson: ' + mine.start + ' ' + mine.label, mine.state === 'open' || mine.state === 'overdue' ? 'Check in now' : mine.entry && mine.entry.checkIn ? 'Take the register' : 'Later today', '#todaybox']);
    box.innerHTML = '<p class="sx-eyebrow">Needs attention</p><h2 class="sx-next-title">' + (L ? (items.some(function (x) { return x[0]; }) ? 'Start here' : 'All on track') : 'Today') + '</h2>' +
      (items.length ? '<ul class="sx-brief-list">' + items.map(function (x) { return '<li class="' + x[0] + '"><a href="' + esc(x[3]) + '"><b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></a></li>'; }).join('') + '</ul>' : '<p class="sx-muted">' + (L ? 'Nothing needs attention right now.' : 'Loading…') + '</p>');
  }
  async function sxManagerKpis() {
    try { await loadAdmin(); } catch (e) { ['sx-k-active', 'sx-k-req', 'sx-k-overdue'].forEach(function (id) { sxSet(id, '–', 'Not available'); }); return; }
    if (!view.querySelector('.sx-manager')) return;
    var active = ADMIN.students.filter(hqManagerActive), req = (ADMIN.accounts || []).filter(function (a) { return !!a.request; });
    var overdue = active.filter(function (s) { var st = payState(s); return st && st.state === 'overdue'; });
    sxSet('sx-k-active', String(active.length), 'Of ' + ADMIN.students.length + ' student records');
    sxSet('sx-k-req', String(req.length), req.length ? 'Awaiting review' : 'Nothing waiting');
    sxSet('sx-k-overdue', String(overdue.length), 'Active students, this month');
    SX.index = null;
  }

  /* ---- the director: figures from the existing Business Intelligence report (director-only endpoint) ---- */
  async function sxDirector() {
    var el = document.getElementById('sx-charts');
    try { SX.bi = await api('bi'); } catch (e) { SX.bi = null; }
    if (!document.getElementById('sx-charts')) return;
    if (!SX.bi || !Array.isArray(SX.bi.daily)) { el.innerHTML = '<p class="sx-muted">The reports could not be loaded. <a href="/bi/">Open Business Intelligence</a></p>'; ['sx-k-active', 'sx-k-paid', 'sx-k-att', 'sx-k-ontime'].forEach(function (id) { sxSet(id, '–', 'Not available'); }); return; }
    var B = SX.bi, cur = (B.monthly || []).filter(function (m) { return String(m.month).slice(0, 7) === B.current; })[0];
    var act = (B.daily || []).filter(function (r) { return r.active_students != null; }).slice(-1)[0];
    sxSet('sx-k-active', act ? String(act.active_students) : cur && cur.students != null ? String(cur.students) : '–', act ? (act.frozen_students ? act.frozen_students + ' paused · ' : '') + 'as of ' + dm(act.day) : 'This month');
    if (cur && cur.income != null) sxSet('sx-k-paid', sxNum(cur.income) + ' ₸', cur.expected ? (sxPct(cur.income, cur.expected) + '% of ' + sxNum(cur.expected) + ' ₸ expected') : monthLabel(B.current));
    else sxSet('sx-k-paid', '–', 'No figures yet');
    view.querySelectorAll('.sx-range button').forEach(function (b) { b.onclick = function () { SX.days = +b.dataset.days; view.querySelectorAll('.sx-range button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); sxCharts(); }; });
    sxCharts();
  }
  function sxRange() {
    var B = SX.bi, end = B.today || sxToday(), from = addDays(end, -(SX.days - 1));
    return (B.daily || []).filter(function (r) { return r.day >= from && r.day <= end; });
  }
  function sxCharts() {
    var el = document.getElementById('sx-charts'); if (!el || !SX.bi) return;
    var R = sxRange(), sum = function (k) { return R.reduce(function (a, r) { return a + (+r[k] || 0); }, 0); };
    var marked = sum('attendance_marked'), present = sum('attendance_present'), chk = sum('lessons_checked_in'), late = sum('lessons_late');
    var att = sxPct(present, marked), ontime = sxPct(chk - late, chk), lbl = 'Last ' + SX.days + ' days';
    sxSet('sx-k-att', att == null ? '–' : att + '%', att == null ? 'No registers in ' + lbl.toLowerCase() : present + ' of ' + marked + ' marks · ' + lbl.toLowerCase());
    sxSet('sx-k-ontime', ontime == null ? '–' : ontime + '%', ontime == null ? 'No check-ins' : late + ' late of ' + chk + ' · ' + lbl.toLowerCase());
    el.innerHTML = sxTrend(R, lbl, chk, att) + sxDonut() + sxHeat();
  }
  function sxTable(head, rows) { return '<details><summary>Show as a table</summary><div class="tscroll"><table class="t small"><thead><tr>' + head.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + esc(c) + '</td>' : '<th scope="row">' + esc(c) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></details>'; }
  function sxTrend(R, lbl, chk, att) {
    var W = 560, H = 190, pl = 30, pr = 34, pt = 12, pb = 26, n = Math.max(1, R.length), bw = (W - pl - pr) / n;
    var maxL = Math.max(1, Math.max.apply(null, R.map(function (r) { return +r.lessons_checked_in || 0; })));
    var y = function (v, m) { return pt + (H - pt - pb) * (1 - v / m); };
    var bars = R.map(function (r, i) { var v = +r.lessons_checked_in || 0; return v ? '<rect x="' + (pl + i * bw + bw * 0.18).toFixed(1) + '" y="' + y(v, maxL).toFixed(1) + '" width="' + Math.max(1, bw * 0.64).toFixed(1) + '" height="' + (H - pb - y(v, maxL)).toFixed(1) + '" rx="2" class="b"><title>' + dm(r.day) + ': ' + v + ' lessons</title></rect>' : ''; }).join('');
    var pts = R.map(function (r, i) { var p = sxPct(+r.attendance_present || 0, +r.attendance_marked || 0); return p == null ? null : [pl + i * bw + bw / 2, y(p, 100), r.day, p]; });
    var path = '', on = false; pts.forEach(function (q) { if (!q) { on = false; return; } path += (on ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); on = true; });
    var dots = SX.days <= 30 ? pts.filter(Boolean).map(function (q) { return '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.6" class="d"><title>' + dm(q[2]) + ': ' + q[3] + '% attendance</title></circle>'; }).join('') : '';
    var ticks = R.length ? [0, Math.floor((R.length - 1) / 2), R.length - 1].map(function (i) { return '<text x="' + (pl + i * bw + bw / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + dm(R[i].day) + '</text>'; }).join('') : '';
    var peak = R.reduce(function (a, r) { return (+r.lessons_checked_in || 0) > (+a.lessons_checked_in || 0) ? r : a; }, R[0] || {});
    var aria = lbl + ': ' + chk + ' lessons delivered' + (att == null ? '' : ', attendance ' + att + '%') + (peak && peak.day ? '; busiest day ' + dm(peak.day) + ' with ' + (peak.lessons_checked_in || 0) + ' lessons' : '') + '.';
    return '<figure class="sx-chart sx-chart-wide"><figcaption><b>Lessons and attendance</b><span class="sx-legend"><i class="lb"></i>Lessons delivered <i class="ll"></i>Attendance %</span></figcaption>' +
      '<svg id="sx-trend" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(aria) + '">' +
      [0, 50, 100].map(function (v) { var yy = y(v, 100).toFixed(1); return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" class="g"/><text x="' + (W - pr + 4) + '" y="' + (+yy + 4) + '" class="r">' + v + '%</text>'; }).join('') +
      '<text x="' + (pl - 6) + '" y="' + (pt + 8) + '" text-anchor="end">' + maxL + '</text><text x="' + (pl - 6) + '" y="' + (H - pb) + '" text-anchor="end">0</text>' + bars + '<path d="' + path + '" class="l"/>' + dots + ticks + '</svg>' +
      sxTable(['Day', 'Lessons delivered', 'Late check-ins', 'Attendance'], R.slice().reverse().map(function (r) { var p = sxPct(+r.attendance_present || 0, +r.attendance_marked || 0); return [dm(r.day), String(r.lessons_checked_in || 0), String(r.lessons_late || 0), p == null ? '–' : p + '% (' + r.attendance_present + ' of ' + r.attendance_marked + ')']; })) + '</figure>';
  }
  function sxDonut() {
    var B = SX.bi, cur = (B.monthly || []).filter(function (m) { return String(m.month).slice(0, 7) === B.current; })[0];
    if (!cur || cur.income == null || !(cur.expected > 0)) return '<figure class="sx-chart"><figcaption><b>Tuition this month</b></figcaption><p class="sx-muted">No tuition figures for this month yet.</p></figure>';
    var paid = Math.max(0, +cur.income), out = cur.unpaid != null ? Math.max(0, +cur.unpaid) : Math.max(0, cur.expected - paid), tot = paid + out || 1, pc = sxPct(paid, cur.expected);
    var C = 2 * Math.PI * 42, a = C * Math.min(1, paid / tot);
    var aria = 'Tuition, ' + monthLabel(B.current) + (cur.is_partial ? ' so far' : '') + ': ' + sxNum(paid) + ' ₸ collected, ' + sxNum(out) + ' ₸ outstanding, ' + pc + '% of ' + sxNum(cur.expected) + ' ₸ expected.';
    return '<figure class="sx-chart"><figcaption><b>Tuition · ' + esc(monthLabel(B.current)) + '</b><span class="sx-legend"><i class="lb"></i>Collected <i class="lg"></i>Outstanding</span></figcaption><div class="sx-donut">' +
      '<svg viewBox="0 0 100 100" role="img" aria-label="' + esc(aria) + '"><circle cx="50" cy="50" r="42" class="o"/><circle cx="50" cy="50" r="42" class="p" stroke-dasharray="' + a.toFixed(2) + ' ' + C.toFixed(2) + '" transform="rotate(-90 50 50)"/><text x="50" y="49" text-anchor="middle" class="big">' + pc + '%</text><text x="50" y="62" text-anchor="middle">collected</text></svg>' +
      '<dl><div><dt>Collected</dt><dd>' + sxNum(paid) + ' ₸</dd></div><div><dt>Outstanding</dt><dd>' + sxNum(out) + ' ₸</dd></div><div><dt>Expected</dt><dd>' + sxNum(cur.expected) + ' ₸</dd></div></dl></div>' +
      sxTable(['Month', 'Collected', 'Outstanding', 'Expected'], (B.monthly || []).slice().reverse().filter(function (m) { return m.income != null; }).map(function (m) { return [monthLabel(String(m.month).slice(0, 7)) + (m.is_partial ? ' (so far)' : ''), sxNum(m.income) + ' ₸', m.unpaid == null ? '–' : sxNum(m.unpaid) + ' ₸', m.expected == null ? '–' : sxNum(m.expected) + ' ₸']; })) + '</figure>';
  }
  function sxHeat() {
    var B = SX.bi, end = B.today || sxToday(), weeks = 12, start = addDays(mondayOf(new Date(end + 'T00:00:00Z')), -7 * (weeks - 1)), by = {};
    (B.daily || []).forEach(function (r) { by[r.day] = r; });
    var max = 1, cols = [];
    for (var w = 0; w < weeks; w++) { var col = []; for (var k = 0; k < 7; k++) { var day = addDays(start, w * 7 + k), r = by[day]; var v = day > end ? null : r ? +r.lessons_checked_in || 0 : null; if (v > max) max = v; col.push([day, v]); } cols.push(col); }
    var cs = 13, gap = 3, DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], W = 30 + weeks * (cs + gap), H = 7 * (cs + gap) + 16;
    var busy = [0, 0, 0, 0, 0, 0, 0], total = 0;
    var cells = cols.map(function (col, w) { return col.map(function (c, k) { if (c[1] != null) { busy[k] += c[1]; total += c[1]; } var lv = c[1] == null ? 'n' : c[1] === 0 ? '0' : Math.min(4, Math.ceil(c[1] / max * 4)); return '<rect x="' + (30 + w * (cs + gap)) + '" y="' + (k * (cs + gap)) + '" width="' + cs + '" height="' + cs + '" rx="3" class="h' + lv + '"><title>' + dm(c[0]) + ': ' + (c[1] == null ? 'no data' : c[1] + ' lessons') + '</title></rect>'; }).join(''); }).join('');
    var top = busy.indexOf(Math.max.apply(null, busy));
    var aria = 'Lessons delivered per day over the last ' + weeks + ' weeks: ' + total + ' in total; the busiest weekday is ' + DN[top] + '.';
    return '<figure class="sx-chart"><figcaption><b>Teaching workload</b><span class="sx-legend">Lessons per day · last ' + weeks + ' weeks</span></figcaption><div class="sx-heat"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(aria) + '">' +
      [0, 2, 4, 6].map(function (k) { return '<text x="0" y="' + (k * (cs + gap) + 10) + '">' + DN[k] + '</text>'; }).join('') + cells + '</svg></div>' +
      sxTable(['Week from', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], cols.slice().reverse().map(function (col) { return [dm(col[0][0])].concat(col.map(function (c) { return c[1] == null ? '–' : String(c[1]); })); })) + '</figure>';
  }

  /* ---- search: pages, classes and (for admin accounts) students; keyboard: ↑ ↓ Enter Escape ---- */
  function sxIndex() {
    if (SX.index) return SX.index;
    var out = [];
    document.querySelectorAll('#sx-workspace .sx-side nav a').forEach(function (a) { out.push({ t: a.textContent.replace(/^\W+/, '').trim(), s: 'Page', h: a.getAttribute('href') }); });
    (ME.teaching || []).forEach(function (c) { out.push({ t: c.label, s: [c.schedule, c.room].filter(Boolean).join(' · ') || 'Class', h: '#/class/' + c.id }); });
    if (role() === 'admin' && ADMIN && ADMIN.students) ADMIN.students.forEach(function (s) { var n = ((s.first || '') + ' ' + (s.last || '')).trim(); if (n) out.push({ t: n, s: 'Student · ' + (s.classes || []).join(', '), h: s.uid ? '#/student/' + encodeURIComponent(s.id) : '#/admin/students' }); });
    return (SX.index = out);
  }
  function sxWire(home, kind) {
    home.querySelectorAll('.sx-kpi[href^="#sx-"], .sx-brief-list a[href^="#sx-"], .sx-brief-list a[href="#todaybox"]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); var t = document.querySelector(a.getAttribute('href')); if (t) { t.scrollIntoView({ block: 'start' }); } }; });
    home.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#sx-"], .sx-skip, a[href="#todaybox"]'); if (!a) return;
      e.preventDefault(); var t = document.querySelector(a.getAttribute('href')); if (t) { if (!t.hasAttribute('tabindex')) t.tabIndex = -1; t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'start' }); }
    });
    var q = home.querySelector('#sx-q'), list = home.querySelector('#sx-q-list'), hits = [], at = -1;
    function close() { list.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); at = -1; }
    function draw() {
      var t = q.value.trim().toLowerCase(); if (!t) { hits = []; return close(); }
      hits = sxIndex().filter(function (x) { return (x.t + ' ' + x.s).toLowerCase().indexOf(t) >= 0; }).slice(0, 8);
      list.innerHTML = hits.length ? hits.map(function (x, i) { return '<li role="option" id="sx-o' + i + '" aria-selected="' + (i === at) + '" data-i="' + i + '"><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small></li>'; }).join('') : '<li class="none" role="option" aria-disabled="true">No matches</li>';
      list.hidden = false; q.setAttribute('aria-expanded', 'true');
      if (at >= 0) q.setAttribute('aria-activedescendant', 'sx-o' + at); else q.removeAttribute('aria-activedescendant');
    }
    function open(i) { var x = hits[i]; if (!x) return; close(); q.value = ''; if (x.h.charAt(0) === '#') location.hash = x.h; else location.href = x.h; }
    q.addEventListener('focus', function () { if (role() === 'admin' && !ADMIN) loadAdmin().then(function () { SX.index = null; if (q.value) draw(); }, function () {}); });
    q.addEventListener('input', function () { at = -1; draw(); });
    q.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!hits.length) return; e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); open(at >= 0 ? at : 0); }
      else if (e.key === 'Escape') { close(); }
    });
    list.addEventListener('mousedown', function (e) { var li = e.target.closest('[data-i]'); if (li) { e.preventDefault(); open(+li.dataset.i); } });
    q.addEventListener('blur', function () { setTimeout(close, 150); });
  }
  /** Today's lessons for the signed-in teacher: check in, then take the register. `el` is filled; `onlyClass` limits it to one class. */
  async function todayBox(el, onlyClass) {
    if (!el) return;
    var d; try { d = await api('teach/today'); } catch (e) { el.innerHTML = ''; hqTeacherToday(el, null); return; }
    var L = d.lessons.filter(function (l) { return !onlyClass || l.classId === onlyClass; });
    hqTeacherToday(el, L, d);
    if (!L.length) { el.innerHTML = onlyClass ? '' : '<div class="box lessonsbox"><h3>Today</h3><p class="small">No lessons on your timetable today.</p>' + punct(d.me) + '</div>'; return; }
    el.innerHTML = '<div class="box lessonsbox"><h3>' + (onlyClass ? 'Today\'s lesson' : 'Today: your lessons') + '</h3><p class="small" style="margin:0 0 10px">Check in when you arrive (from ' + d.early + ' minutes before the start). Checking in is required before every lesson; after ' + d.grace + ' minutes past the start it counts as late. Then take the register.</p>' +
      L.map(function (l, i) {
        var e = l.entry || {}, can = l.state === 'open' || l.state === 'overdue';
        return '<div class="lesson" data-i="' + i + '"><div class="lh"><b>' + esc(l.start) + (l.end ? '–' + esc(l.end) : '') + '</b> <a href="#/class/' + esc(l.classId) + '">' + esc(l.label) + '</a>' + (l.room ? ' <span class="small">· ' + esc(l.room) + '</span>' : '') + '<span class="spacer"></span>' + lessonLine(l) + '</div>' +
          (can ? '<button class="btn primary checkin" data-k="' + esc(l.key) + '">✅ Check in: I\'m here</button>' : '') +
          (e.checkIn && !e.cancelled ? '<button class="btn sm ' + (e.takenAt ? 'ghost' : '') + ' regbtn" data-i="' + i + '">' + (e.takenAt ? 'Edit the register' : '📋 Take the register') + '</button><div class="reg" id="reg' + i + '" hidden></div>' : '') +
          (l.state === 'upcoming' ? '<p class="small" style="margin:6px 0 0">Check-in opens at ' + hm(new Date(Date.parse(l.at) - d.early * 60000).toISOString()) + '.</p>' : '') +
          (l.state === 'missed' ? '<p class="small" style="margin:6px 0 0">This lesson ended without a check-in. If it did not take place, tell the administrator.</p>' : '') + '</div>';
      }).join('') + (onlyClass ? '' : punct(d.me)) + '</div>';
    el.querySelectorAll('.checkin').forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true;
        try { await api('teach/checkin', { method: 'POST', body: { key: b.dataset.k } }); toast('Checked in ✓'); todayBox(el, onlyClass); }
        catch (e) { b.disabled = false; toast(e.message === 'early' ? 'Check-in opens 5 minutes before the lesson.' : e.message === 'over' ? 'This lesson has already ended.' : 'Could not check in. Try again.'); }
      };
    });
    el.querySelectorAll('.regbtn').forEach(function (b) { b.onclick = function () { register(el.querySelector('#reg' + b.dataset.i), L[+b.dataset.i], function () { todayBox(el, onlyClass); }); }; });
  }
  function punct(me) {
    if (!me || !me.lessons) return '';
    return '<p class="small" style="margin:12px 0 0;border-top:1px solid var(--line);padding-top:10px"><b>Your punctuality this month:</b> ' + me.onTime + ' of ' + me.lessons + ' lessons on time' + (me.late ? ' · ' + me.late + ' late (average ' + me.avgLate + ' min)' : '') + (me.missed ? ' · <span style="color:#b0372f">' + me.missed + ' without check-in</span>' : '') + ' · registers taken: ' + me.registers + '</p>';
  }
  function register(box, l, done) {
    if (!box) return; box.hidden = !box.hidden; if (box.hidden) return;
    var e = l.entry || {}, M = e.marks || {}, LB = e.lateBy || {};
    var opts = [['on', 'Present'], ['late', 'Late'], ['exc', 'Absent (EA)'], ['abs', 'Late cancellation (UA)']];
    // nobody is marked in advance: the teacher marks every student (or presses "All present"), so an absent student is never saved as present by mistake
    box.innerHTML = (l.students.length ? '<div class="row" style="gap:8px;align-items:center;margin-bottom:8px"><button type="button" class="btn ghost sm allp">✅ All present</button><span class="small regcount"></span></div><div class="regrows">' + l.students.map(function (s) {
      var cx = (e.cancels || {})[s.sid], m = M[s.sid] || (cx ? (cx.early ? 'exc' : 'abs') : '');
      return '<div class="regrow" data-sid="' + esc(s.sid) + '"><span class="rn">' + esc(s.name) + (s.frozen ? ' <span class="small">(frozen)</span>' : '') + (cx ? ' <span class="small" title="' + esc(cx.reason) + '">🗓 cancelled' + (cx.early ? '' : ' late') + ': ' + esc(cx.reason) + '</span>' : '') + '</span><span class="seg2">' + opts.map(function (o) { return '<button type="button" data-m="' + o[0] + '" class="' + (m === o[0] ? 'on ' + o[0] : '') + '">' + o[1] + '</button>'; }).join('') + '</span><input class="inp lm" type="number" min="1" max="180" placeholder="min" value="' + (LB[s.sid] || '') + '" ' + (m === 'late' ? '' : 'hidden') + ' title="Minutes late"></div>';
    }).join('') + '</div><div class="row" style="gap:10px;margin-top:10px"><button class="btn primary savereg">Save the register</button><span class="small">Saved to IF Admin attendance straight away: present and late = P, absent = EA, late cancellation = UA.</span></div>' : '<p class="small">No students in this class.</p>');
    box.querySelectorAll('.regrow').forEach(function (r) {
      r.querySelectorAll('[data-m]').forEach(function (b) {
        b.onclick = function () { r.querySelectorAll('[data-m]').forEach(function (x) { x.className = ''; }); b.className = 'on ' + b.dataset.m; r.querySelector('.lm').hidden = b.dataset.m !== 'late'; if (b.dataset.m === 'late') r.querySelector('.lm').focus(); count(); };
      });
    });
    var need = function () { return [].filter.call(box.querySelectorAll('.regrow'), function (r) { return !r.querySelector('[data-m].on') && !/\(frozen\)/.test(r.querySelector('.rn').textContent); }); };
    var count = function () { var c = box.querySelector('.regcount'), n = need().length, t = box.querySelectorAll('.regrow').length; if (c) c.textContent = n ? (t - n) + ' of ' + t + ' marked — mark everyone before saving' : 'Everyone marked ✓'; var sv0 = box.querySelector('.savereg'); if (sv0) sv0.classList.toggle('ghost', n > 0); };
    var ap = box.querySelector('.allp'); if (ap) ap.onclick = function () { box.querySelectorAll('.regrow').forEach(function (r) { if (r.querySelector('[data-m].on') || /\(frozen\)/.test(r.querySelector('.rn').textContent)) return; var b = r.querySelector('[data-m="on"]'); r.querySelectorAll('[data-m]').forEach(function (x) { x.className = ''; }); b.className = 'on on'; }); count(); };
    count();
    var sv = box.querySelector('.savereg'); if (sv) sv.onclick = async function () {
      var left = need(); if (left.length) { toast('Mark every student first: ' + left.length + ' not marked yet (or press ✅ All present).'); left[0].scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      var marks = {}, lateBy = {};
      box.querySelectorAll('.regrow').forEach(function (r) { var on = r.querySelector('[data-m].on'); if (on) { marks[r.dataset.sid] = on.dataset.m; if (on.dataset.m === 'late') lateBy[r.dataset.sid] = +r.querySelector('.lm').value || 0; } });
      sv.disabled = true;
      try { await api('teach/register', { method: 'POST', body: { key: l.key, marks: marks, lateBy: lateBy } }); toast('Register saved ✓'); done && done(); }
      catch (e) { sv.disabled = false; toast(e.message === 'checkin' ? 'Check in first, then take the register.' : e.message === 'closed' ? 'Registers can be changed on the day of the lesson. Ask the administrator.' : 'Could not save. Try again.'); }
    };
  }
  /** A class's attendance: grid of recent lessons, each student's totals, and the teachers' check-ins. */
  async function classAttBox(el, classId) {
    if (!el) return;
    var d; try { d = await api('teach/attendance/' + classId); } catch (e) { el.innerHTML = ''; return; }
    var dates = d.dates.slice(-12), lab = { P: '✓', L: 'L', UA: '✗', EA: 'E', FZ: '·' };
    var rows = d.rows.filter(function (r) { return !/withdrawn|finished/i.test(r.status || ''); });
    el.innerHTML = '<h3 style="margin:22px 0 8px">Attendance</h3>' + (rows.length && dates.length ?
      '<div class="attwrap"><table class="attgrid"><thead><tr><th>Student</th>' + dates.map(function (x) { return '<th>' + x.slice(8) + '.' + x.slice(5, 7) + '</th>'; }).join('') + '<th>Present</th><th>Late</th><th>Absent</th></tr></thead><tbody>' +
      rows.map(function (r) { var st = r.stats; return '<tr><td>' + esc(r.name) + '</td>' + dates.map(function (x) { var m = r.marks[x] || ''; return '<td class="m ' + m + '" title="' + (m === 'L' && r.lateMins[x] > 0 ? r.lateMins[x] + ' min late' : '') + '">' + (lab[m] || '') + '</td>'; }).join('') + '<td><b>' + (st.rate == null ? '–' : st.rate + '%') + '</b></td><td>' + st.late + '</td><td>' + st.absent + (st.excused ? ' <span class="small">+' + st.excused + ' exc.</span>' : '') + '</td></tr>'; }).join('') +
      '</tbody></table></div><p class="small">✓ present · L late · E absent · ✗ late cancellation (UA) · last ' + dates.length + ' lessons. Present % counts on time and late.</p>' : '<p class="small">No attendance marked for this class yet.</p>') +
      (d.lessons.length ? '<details class="more" style="margin-top:10px"><summary>Teacher check-ins (' + d.lessons.length + ')</summary><table class="t small"><tr><th>Date</th><th>Lesson</th><th>Check-in</th><th>Register</th></tr>' + d.lessons.slice(0, 30).map(function (x) { return '<tr><td>' + x.date.slice(8) + '.' + x.date.slice(5, 7) + '</td><td>' + esc(x.start) + '</td><td>' + (x.cancelled ? 'Cancelled' : x.checkIn ? esc(x.by) + ' ' + hm(x.checkIn) + (x.lateMin > 2 ? ' <span style="color:#b0372f">(' + x.lateMin + ' min late)</span>' : ' ✓') : '<span style="color:#b0372f">No check-in</span>') + '</td><td>' + (x.register ? '✓' : '–') + '</td></tr>'; }).join('') + '</table></details>' : '');
  }

  /* ---------- teacher ---------- */
  // Presentation-only filters: never request archived or extra records from the server.
  function classClosed(c) { return !!(c.left || c.archived || c.closed || /^(closed|archived|finished)$/i.test(c.status || '')); }
  function classLevel(c) {
    var bk = bookOf(c.bookId), t = [c.level, c.label, bk && bk.title].filter(Boolean).join(' ');
    var m = t.match(/\b(A0|A1|A2|B1|B2|C1|C2)\b(\s*\+)?/i);
    return m ? (m[1] + (m[2] ? '+' : '')).toUpperCase() : (/starters|movers|flyers/i.exec(t) || ['Other'])[0].replace(/^./, function(x){return x.toUpperCase();});
  }
  async function vClasses() {
    setNav('classes'); if (!staff()) return go('#/');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    var d = await api('teach/classes'), all = d.classes || [], active = all.filter(function(c){return !classClosed(c);});
    var mine = ME.profile.teacherId || '', closedN = all.length - active.length;
    var tname = function(c){var t=teacherOf(c.teacherId);return t ? t.name : 'Unassigned';};
    var kinds = function(c){return /individual|^c-ind|^c-pv-/i.test([c.label,c.id].join(' ')) || /^c-ind|^c-pv-/.test(c.id) ? 'Individual' : 'Group';};
    var options = function(list, f, label){return '<option value="">'+label+'</option>'+Array.from(new Set(list.map(f))).filter(Boolean).sort().map(function(x){return '<option value="'+esc(x)+'">'+esc(x)+'</option>';}).join('');};
    view.innerHTML = '<section class="if-workspace if-class-index"><header class="ifw-header"><div><p class="ifw-kicker">Teaching workspace / Classes</p><h1>'+ (role()==='admin'?'Classes':'My classes') +'</h1><p>Find a class, open its materials or take attendance.</p></div><button id="exp" class="btn ghost sm">Export test results (Excel)</button></header>'+
      '<div class="ifw-stats"><div><span>Active classes</span><strong>'+active.length+'</strong></div><div><span>Class enrolments</span><strong>'+active.reduce(function(n,c){return n+(Number(c.count)||0);},0)+'</strong></div><div><span>My classes</span><strong>'+active.filter(function(c){return c.teacherId===mine;}).length+'</strong></div></div>'+
      '<section class="ifw-panel"><div class="ifw-topline"><h2>Class directory</h2><div class="ifw-switch" role="group" aria-label="Layout"><button type="button" id="ifw-grid" aria-pressed="true">Grid</button><button type="button" id="ifw-list" aria-pressed="false">List</button></div></div>'+
      '<div class="ifw-filters"><label>Search<input id="ifw-q" type="search" placeholder="Class, teacher or course"></label><label>Level<select id="ifw-level">'+options(all,classLevel,'All levels')+'</select></label><label>Type<select id="ifw-kind">'+options(all,kinds,'All types')+'</select></label>'+
      (role()==='admin'?'<label>Teacher<select id="ifw-teacher">'+options(all,tname,'All teachers')+'</select></label>':'')+
      '<label>Status<select id="ifw-status"><option value="active">Active</option><option value="all">All available</option>'+(closedN?'<option value="closed">Closed / archived</option>':'')+'</select></label></div><p id="ifw-count" class="ifw-muted" role="status"></p><div id="ifw-results"></div></section></section>';
    $('#exp').onclick=function(){exportDialog('',all);};
    var listMode=false;
    function tile(c) {
      var b=bookOf(c.bookId), lv=classLevel(c), label=esc(c.label), url='#/class/'+esc(c.id), teacher=tname(c);
      return '<article class="ifw-class-card"><div class="ifw-tags"><span class="ifw-badge">'+esc(lv)+'</span><span class="ifw-tag">'+esc(kinds(c))+'</span><span class="ifw-state '+(classClosed(c)?'past':'')+'">'+(classClosed(c)?'Closed':'Active')+'</span></div><h3><a href="'+url+'">'+label+'</a></h3><p class="ifw-course">'+esc(b?b.title:'Course not assigned')+'</p><dl><div><dt>Schedule</dt><dd>'+esc(c.schedule||'Not set')+'</dd></div><div><dt>Teacher</dt><dd>'+esc(teacher)+'</dd></div><div><dt>Room</dt><dd>'+esc(c.room||(c.online?'Online':'Not set'))+'</dd></div><div><dt>Learners</dt><dd>'+esc(String(c.count == null?'—':c.count))+'</dd></div></dl><div class="ifw-card-actions"><a class="btn sm" href="'+url+'">Open class</a><a class="btn ghost sm" href="'+url+'" data-ifw-att="'+esc(c.id)+'">Attendance</a></div></article>';
    }
    function draw(){
      var q=$('#ifw-q').value.trim().toLowerCase(), lv=$('#ifw-level').value, k=$('#ifw-kind').value, t=$('#ifw-teacher'), st=$('#ifw-status').value;
      var found=all.filter(function(c){var bk=bookOf(c.bookId), hay=[c.label,c.schedule,c.room,tname(c),bk&&bk.title].filter(Boolean).join(' ').toLowerCase(); return (!q||hay.indexOf(q)>=0)&&(!lv||classLevel(c)===lv)&&(!k||kinds(c)===k)&&(!t||!t.value||tname(c)===t.value)&&(st==='all'||(st==='closed'?classClosed(c):!classClosed(c)));});
      found.sort(function(a,b){return Number(classClosed(a))-Number(classClosed(b))||Number(b.teacherId===mine)-Number(a.teacherId===mine)||String(a.label).localeCompare(String(b.label));});
      var live=found.filter(function(c){return !classClosed(c);}), past=found.filter(classClosed);
      var grid=function(x){return '<div class="ifw-class-grid'+(listMode?' ifw-list':'')+'">'+x.map(tile).join('')+'</div>';};
      $('#ifw-count').textContent=found.length+' '+(found.length===1?'class':'classes');
      $('#ifw-results').innerHTML=found.length?(live.length?grid(live):'')+(past.length?'<details class="ifw-archive"'+(st==='closed'?' open':'')+'><summary>Closed / archived ('+past.length+')</summary>'+grid(past)+'</details>':''):'<div class="empty">No matching classes. Try different filters.</div>';
      $('#ifw-results').querySelectorAll('[data-ifw-att]').forEach(function(a){a.addEventListener('click',function(){try{sessionStorage.setItem('ifw:attendance',a.dataset.ifwAtt);}catch(e){}});});
    }
    view.querySelectorAll('.ifw-filters input,.ifw-filters select').forEach(function(x){x.addEventListener(x.tagName==='INPUT'?'input':'change',draw);});
    ['grid','list'].forEach(function(m){$('#ifw-'+m).onclick=function(){listMode=m==='list';$('#ifw-grid').setAttribute('aria-pressed',String(!listMode));$('#ifw-list').setAttribute('aria-pressed',String(listMode));draw();};});
    draw();
  }
  function studentCard(v) {
    var s = v.record, p = v.profile, i = v.ielts || {}, w = i.writing, sp = i.speaking;
    return '<a class="person" href="#/student/' + s.id + '">' + avatar(s.uid, s.first + ' ' + s.last, p && p.photo, 'sm') +
      '<div><b>' + esc(s.first + ' ' + s.last) + '</b><small>' + (p ? 'Registered' : 'Not registered yet') + ((s.tests || []).length ? ' · ' + s.tests.length + ' tests' : '') + (w ? ' · W ' + band(w.latest) : '') + (sp ? ' · S ' + band(sp.latest) : '') + '</small></div>' +
      '<span style="margin-left:auto">' + statusChip(s.status) + '</span></a>';
  }
  async function vClass(id) {
    setNav('classes'); if (!staff()) return go('#/');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    try {
      var d = await api('teach/class/' + id), c = d.class, b = bookOf(c.bookId), t = teacherOf(c.teacherId);
      var act = d.students.filter(function (v) { return !/withdrawn|finished/i.test(v.record.status || ''); }), past = d.students.filter(function (v) { return /withdrawn|finished/i.test(v.record.status || ''); });
      view.innerHTML = '<div class="row" style="margin-top:18px"><a class="btn ghost sm" href="#/classes">← All classes</a></div>' +
        '<section class="hero" style="padding:16px 0 10px"><div class="eyebrow">' + esc(c.room || '') + (t ? ' · ' + esc(t.name) : '') + '</div><h1>' + esc(c.label) + '</h1><p class="lead">' + esc(c.schedule || '') + (b ? ' · ' + esc(b.title) + (b.ebook ? ' · <a href="' + esc(b.ebook) + '" target="_blank" rel="noopener">e-book ↗</a>' : '') : '') + '</p><div class="row" style="margin-top:12px"><button class="btn sm" id="exp">Export this class\'s results</button></div></section>' +
        '<section class="hwset"><h3 style="margin:10px 0 6px">Homework and tests</h3><form id="hwf" class="hwform"><select class="inp" id="hwk"><option value="hw">📝 Homework</option><option value="test">🧪 Test date</option><option value="online">🖥 Online test (students do it now)</option></select><select class="inp" id="hwc" hidden>' + TCENTRES.map(function (x) { return '<option value="' + x[0] + '">' + esc(x[1]) + '</option>'; }).join('') + '</select><select class="inp" id="hwx" hidden aria-label="Which test"></select><input class="inp" id="hwt" placeholder="e.g. Workbook p.24 ex. 1–3, or Unit 3 test" maxlength="600"><input class="inp" type="date" id="hwd"><input class="inp" type="time" id="hwtm" title="Test time (optional)"><button class="btn sm" type="submit">Add and tell the class</button></form><div id="hwl"><p class="small">Loading…</p></div><p class="small">Students get it on Telegram (or WhatsApp) right away, and a reminder the evening before it is due; tests also on the morning.</p></section>' +
        '<h3 style="margin:10px 0">Students (' + act.length + ')</h3>' + (act.length ? '<div class="people">' + act.map(studentCard).join('') + '</div>' : '<div class="empty">No students in this class yet.</div>') +
        (past.length ? '<h3 style="margin:22px 0 10px">Former students</h3><div class="people">' + past.map(studentCard).join('') + '</div>' : '');
      $('#exp').onclick = function () { exportDialog(c.id, [c]); };
      wireHw(c, act);
      var tdy = document.createElement('div'); tdy.id = 'ctoday'; var hero = view.querySelector('.hero'); if (hero) hero.after(tdy); todayBox(tdy, c.id);
      var lsb = document.createElement('div'); lsb.id = 'clessons'; tdy.after(lsb); classLessonsBox(lsb, c.id);
      var eb = document.createElement('div'); eb.id = 'cef'; view.appendChild(eb); efCoverBox(eb, c);
      var ab = document.createElement('div'); ab.id = 'catt'; var hw = view.querySelector('.hwset'); if (hw) hw.after(ab); else view.appendChild(ab); classAttBox(ab, c.id);
      try { var attTarget = sessionStorage.getItem('ifw:attendance'); sessionStorage.removeItem('ifw:attendance'); if (attTarget === c.id) { ab.setAttribute('tabindex','-1'); ab.focus(); ab.scrollIntoView({block:'start'}); } } catch(e) {}
    } catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">This class could not be loaded.</div>'; }
  }
  /* The class's lessons and slides on its own page (director, 5 Dec 2026: for lessons in class): continue where the class stopped,
     present the next lesson, or open any lesson of the book; the whole library is one click away. */
  async function classLessonsBox(el, cid) {
    el.innerHTML = '<section class="panel wide" style="margin-top:18px"><h3 style="margin:0">Lessons and slides</h3><p class="small"><span class="spin"></span></p></section>';
    try {
      var c = ((await api('classroom')).classes || []).filter(function (x) { return x.id === cid; })[0];
      var idx = await lessonsIndex(), byBook = Object.assign({}, idx.live); idx.decks.forEach(function (d) { (byBook[d.book] = byBook[d.book] || []).push(d); });
      var bk = c && (c.deckBook && byBook[c.deckBook] ? c.deckBook : c.bookId && byBook[c.bookId] ? c.bookId : ''), list = bk ? byBook[bk] : [], taught = (c && c.taught) || {};
      ((c && c.deckBooks) || []).forEach(function (x) { if (x !== bk && byBook[x]) list = list.concat(byBook[x]); });   // several lesson books (12 Dec 2026)
      var lib = '<a class="btn ghost sm" href="#/classroom/library">📚 Library</a>';
      if (!c || !list.length) { el.innerHTML = '<section class="panel wide" style="margin-top:18px"><h3 style="margin:0 0 6px">Lessons and slides</h3><p class="small">No book with slides is set for this class yet. Choose it in <a href="#/classroom">IF Online Classroom</a> (Book), or open any lesson from the library.</p><div class="row" style="margin-top:10px">' + lib + '</div></section>'; return; }
      var ids = list.map(function (d) { return d.id; }), li = ids.indexOf(c.lastDeck), undone = function (d) { return !taught[d.id]; };
      var next = (li >= 0 && list.slice(li + 1).filter(undone)[0]) || list.filter(undone)[0];
      var ld = li >= 0 ? list[li] : null, lp = ld && c.pos ? +c.pos[ld.id] : 0, cont = ld && lp > 1 && lp < ld.slides ? ld : null;
      var done = list.filter(function (d) { return taught[d.id]; }).length, bkt = bookOf(bk), url = function (d) { return deckUrl(d, cid); };
      el.innerHTML = '<section class="panel wide" style="margin-top:18px"><div class="row" style="justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px"><h3 style="margin:0">Lessons and slides</h3><span class="small">' + esc(bkt ? bkt.title.replace(/\s*\(.*\)$/, '') : bk) + ' · ' + done + ' of ' + list.length + ' done</span></div>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap;margin:12px 0">' +
        (cont ? '<a class="btn sm" href="' + url(cont) + '">▶ Continue: ' + esc(cont.unit) + ' ' + esc(cont.title) + ' · slide ' + lp + '</a>' : '') +
        (next ? '<a class="btn ' + (cont ? 'ghost ' : '') + 'sm" href="' + url(next) + '">' + (cont ? '' : '▶ ') + 'Present next: ' + esc(next.unit) + ' ' + esc(next.title) + '</a>' : '') +
        '<a class="btn ghost sm" href="#/room/' + esc(cid) + '">🎥 Join online lesson</a>' + lib + '</div>' +
        '<details class="clsdecks"><summary class="small" style="cursor:pointer;font-weight:700">All lessons in this book (' + list.length + ')</summary><div class="decks" style="margin-top:10px">' + list.map(function (d) { var t = taught[d.id]; return '<a class="deck' + (t ? ' done' : '') + '" href="' + url(d) + '"><b>' + (t ? '✓' : esc(d.unit)) + '</b><span>' + (t ? esc(d.unit) + ' · ' : '') + esc(d.title) + '</span><small>' + (t === 'earlier' ? 'Done earlier' : t ? 'Done ' + esc(t.slice(8) + '.' + t.slice(5, 7)) : deckSize(d)) + '</small></a>'; }).join('') + '</div></details>' +
        '<p class="small" style="margin-top:8px">Presenting a lesson from here ticks it ✓ for this class and remembers the slide you stop at.</p></section>';
    } catch (e) { el.innerHTML = ''; }
  }
  /* English Files (IF General English): the teacher ticks a unit as Covered to show the class where they are. Since 20 Nov 2026 every unit is open to students anyway. */
  async function efCoverBox(el, c) {
    try {
      var r = await fetch('/api/ef/class/' + encodeURIComponent(c.id), { credentials: 'same-origin' }); if (!r.ok) return; var d = await r.json(); if (!d.book) return;
      var draw = function () {
        el.innerHTML = '<section class="panel wide" style="margin-top:18px"><h3 style="margin:0 0 4px">English Files in the app · units covered (' + d.covered.length + ' of ' + d.units.length + ')</h3><p class="small" style="margin:0 0 10px">Tick a unit when you have covered it in class. Students see the mark in <a href="/app/general/#/course/' + esc(d.book) + '">IF General English → English Files</a>. Every unit is open to them either way.</p><div class="row" style="flex-wrap:wrap;gap:8px">' +
          d.units.map(function (u) { var on = d.covered.indexOf(u.id) >= 0; return '<label class="chip2' + (on ? ' ok' : '') + '" style="cursor:pointer;display:inline-flex;gap:6px;align-items:center"><input type="checkbox" data-efu="' + esc(u.id) + '"' + (on ? ' checked' : '') + '> ' + esc(u.id) + ' · ' + esc(u.title) + '</label>'; }).join('') + '</div></section>';
        Array.prototype.forEach.call(el.querySelectorAll('[data-efu]'), function (b) {
          b.onchange = async function () {
            b.disabled = true;
            try { var x = await fetch('/api/ef/' + d.book + '/cover', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ classId: c.id, unit: b.dataset.efu, on: b.checked }) }); if (!x.ok) throw 0; d.covered = (await x.json()).covered; }
            catch (e) { alert('Could not save. Please try again.'); }
            draw();
          };
        });
      };
      draw();
    } catch (e) {}
  }
  var TCENTRES = [['/a/ef-a1-tests/','English File Elementary (A1)'],['/a/ef-a2-tests/','English File Pre-intermediate (A2)'],['/a/ef-b1-tests/','English File Intermediate (B1)'],['/a/ef-b2-tests/','English File Upper-intermediate (B2)'],['/a/ef-c1-tests/','English File Advanced (C1)'],['/a/teens-b1-tests/','English for Teenagers B1–B2'],['/a/teens-b2-tests/','English for Teenagers B2–C1'],['/a/pet-tests/','PET (B1 Preliminary)'],['/a/yl-tests/','Young Learners (Starters–Flyers)'],['/a/ielts/','IELTS Centre'],['/a/placement-test/','IF Placement Test']];
  var OPENCK = {};
  function wireHw(c, studs) {
    studs = (studs || []).map(function (v) { return v.record; });
    var t = new Date(Date.now() + 5 * 3600e3), d = new Date(t.getTime() + 2 * 864e5); $('#hwd').value = d.toISOString().slice(0, 10);
    function draw(list) {
      $('#hwl').innerHTML = list.length ? list.slice().reverse().map(function (x) { return '<div class="hwrow" data-hwrow="' + esc(x.id) + '"><span class="hwk">' + (x.url ? '🖥 Online test' : x.kind === 'test' ? '🧪 Test' : '📝 Homework') + '</span><b>' + esc(x.text) + (x.url ? ' <a href="' + esc(x.url) + '" target="_blank" rel="noopener">Open ↗</a>' : '') + '</b><small>' + (x.kind === 'test' ? 'on ' : 'due ') + when(x.due) + (x.time ? ' ' + esc(x.time) : '') + ' · ' + esc(x.by || '') + ' <button class="linkbtn" data-del="' + x.id + '">Delete</button></small></div>'; }).join('') : '<p class="small">Nothing set yet.</p>';
      view.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = async function () { var hx = list.find(function (y) { return y.id === b.dataset.del; }); if (!(await ask(hx && Object.keys(hx.files || {}).length ? 'Delete this homework and the files students handed in?' : 'Delete this?'))) return; await api('teach/homework/' + b.dataset.del, { method: 'DELETE' }); load(); }; });
      // homework check: ✓ done / ½ part / ✗ not for every student; "said done" shows who pressed "I've done it"
      list.forEach(function (x) {
        if (x.kind !== 'hw' || x.url || !studs.length) return;
        var rowEl = $('#hwl').querySelector('[data-hwrow="' + x.id + '"]'); if (!rowEl) return;
        var ck = x.checks || {}, fin = studs.filter(function (s) { return ck[s.id] && ck[s.id].s !== 'claimed'; }).length, said = studs.filter(function (s) { return ck[s.id] && ck[s.id].s === 'claimed'; }).length, fl = x.files || {}, sent = studs.filter(function (s) { return (fl[s.id] || []).length; }).length;
        var btn = document.createElement('button'); btn.className = 'btn ghost sm hwckb'; btn.textContent = '✓ Check homework · ' + fin + '/' + studs.length + (sent ? ' · 📤 ' + sent + ' handed in' : '') + (said ? ' · ' + said + ' say done' : '');
        var pan = document.createElement('div'); pan.className = 'hwck'; pan.hidden = !OPENCK[x.id];
        pan.innerHTML = studs.map(function (s) {
          var v = ck[s.id] && ck[s.id].s;
          return '<div class="hwckr"><span>' + esc(s.first + ' ' + s.last) + (v === 'claimed' || (ck[s.id] && ck[s.id].claimed) ? ' <small class="said">said done</small>' : '') + ((ck[s.id] || {}).auto ? ' <small class="said">done on upload</small>' : '') + hwFileLinks(x.id, s.id, fl[s.id] || []) + '</span>' +
            [['done', '✓ Done'], ['part', '½ Part'], ['not', '✗ Not done']].map(function (o) { return '<button class="hwcko ' + o[0] + (v === o[0] ? ' on' : '') + '" data-ck="' + x.id + '|' + s.id + '|' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
        }).join('');
        btn.onclick = function () { pan.hidden = !pan.hidden; OPENCK[x.id] = !pan.hidden; };
        rowEl.appendChild(btn); rowEl.appendChild(pan);
      });
      $('#hwl').querySelectorAll('[data-ck]').forEach(function (b) {
        b.onclick = async function () {
          var p = b.dataset.ck.split('|'), off = b.classList.contains('on'); b.disabled = true;
          try { await api('teach/homework/' + p[0] + '/check', { method: 'POST', body: { sid: p[1], s: off ? '' : p[2] } }); load(); }
          catch (e) { b.disabled = false; toast('Could not save. Please try again.'); }
        };
      });
    }
    async function load() { try { draw((await api('teach/homework/' + c.id)).homework); } catch (e) { $('#hwl').innerHTML = '<p class="small">Could not load.</p>'; } }
    // which test inside the centre: the students' link opens that test with their class and name already chosen
    var CAT = null, tests = async function () {
      if (!CAT) { try { CAT = await (await fetch('/tests/catalog.json?v=1')).json(); } catch (e) { CAT = {}; } }
      var u = $('#hwc').value, k = String(u).replace(/^\/a\//, '').replace(/-tests\/$/, ''), L = (CAT && CAT[k]) || [];
      $('#hwx').innerHTML = '<option value="">Which test? (students choose)</option>' + L.map(function (x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }).join('');
      $('#hwx').hidden = $('#hwk').value !== 'online' || !L.length;
    };
    $('#hwc').onchange = tests;
    $('#hwk').onchange = function () { var on = this.value === 'online'; $('#hwc').hidden = !on; $('#hwd').hidden = on; $('#hwtm').hidden = on; $('#hwt').placeholder = on ? 'Note for the students (optional)' : 'e.g. Workbook p.24 ex. 1–3, or Unit 3 test'; if (on) tests(); else $('#hwx').hidden = true; };
    $('#hwf').onsubmit = async function (ev) {
      ev.preventDefault(); var b = $('button', this), online = $('#hwk').value === 'online';
      if (!online && (!$('#hwt').value.trim() || !$('#hwd').value)) return toast('Write the task and choose the date.');
      b.disabled = true;
      try { var r = await api('teach/homework', { method: 'POST', body: online ? { classId: c.id, kind: 'online', url: $('#hwc').value, test: $('#hwx').value, text: $('#hwt').value.trim() || ($('#hwx').value ? $('#hwx').selectedOptions[0].text : ''), due: new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10) } : { classId: c.id, kind: $('#hwk').value, text: $('#hwt').value.trim(), due: $('#hwd').value, time: $('#hwtm').value } }); $('#hwt').value = ''; draw(r.homework); toast('Added. ' + r.sent + ' student' + (r.sent === 1 ? '' : 's') + ' told on Telegram/WhatsApp; all see it on their profile.'); }
      catch (e) { toast('Could not save. Please try again.'); }
      b.disabled = false;
    };
    load();
  }
  async function vStudent(id) {
    setNav('classes'); if (!staff()) return go('#/');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    try {
      var v = await api('teach/student/' + id), s = v.record, p = v.profile;
      var h = '<div class="row" style="margin-top:18px"><a class="btn ghost sm" href="javascript:history.back()">← Back</a></div>' +
        '<section class="prof">' + avatar(s.uid, s.first + ' ' + s.last, p && p.photo) + '<div><div class="eyebrow">Student · ' + esc((s.classes || []).join(', ')) + '</div><h1>' + esc(s.first + ' ' + s.last) + '</h1>' +
        '<div class="chips">' + statusChip(s.status) + (p ? '<span class="chip2 ok">Registered</span>' : '<span class="chip2 mute">Not registered</span>') + (s.level ? '<span class="chip2">Level ' + esc(s.level) + '</span>' : '') + (s.appLevel ? '<span class="chip2">App level ' + esc(s.appLevel) + '</span>' : '') + (p && p.goals ? '<span class="chip2">Goal: ' + esc(p.goals) + '</span>' : '') + '</div></div></section>' +
        '<section class="section cols">' + (v.contactsHidden ? '<div class="box"><h3>Contact</h3><p class="small">Teachers do not see students\' contacts. Write to the student in IF Online Classroom chat, or ask the manager.</p></div>' : '<div class="box"><h3>Contact</h3><dl class="kv"><dt>Phone</dt><dd>' + esc(s.phone || '–') + '</dd><dt>Parent</dt><dd>' + esc(s.parent || '–') + '</dd><dt>Parent phone</dt><dd>' + esc(s.parentPhone || '–') + '</dd><dt>Email</dt><dd>' + esc((p && p.email) || s.email || '–') + '</dd><dt>Birthday</dt><dd>' + esc(s.birth || '–') + '</dd></dl>' + (p && p.about ? '<p style="margin-top:10px" class="small">' + esc(p.about) + '</p>' : '') + '</div>') +
        '<div class="box"><h3>Test results</h3>' + testsTable(s.tests) + '</div>' + attBox(v.attendance) + ieltsBox(v.ielts) +
        '<div class="box" style="grid-column:1/-1"><h3>IF App activity</h3>' + (s.uid && window.IFActView ? IFActView.html(v.activity, 'en') + '<p style="margin-top:14px"><button class="btn ghost sm" id="actShare">Copy the report link for parents</button> <span class="small">A private page in Russian, Kazakh and English, with no sign-in. The link works for 90 days.</span></p>' : '<p class="small">This student has no account yet, so there is nothing to show. Activity is recorded once they sign in to the IF App.</p>') + '</div>' +
        '<div class="box"><h3>Teacher comments</h3><div id="cm">' + ((s.comments || []).slice().reverse().map(function (c) { return '<div class="comment">' + esc(c.text) + '<small>' + esc(c.by) + ' · ' + when(c.at) + '</small></div>'; }).join('') || '<p class="small">No comments yet.</p>') + '</div>' +
        '<form id="cf" style="margin-top:12px"><textarea class="inp" rows="2" id="ct" placeholder="Add a comment (visible to teachers and the school)"></textarea><button class="btn sm" style="margin-top:8px">Add comment</button></form></div></section>';
      view.innerHTML = h;
      var sh = $('#actShare'); if (sh) sh.onclick = async function () {
        try { var r = await api('teach/student/' + id + '/share', { method: 'POST' }); try { await navigator.clipboard.writeText(r.link); toast('Link copied. Send it to the parent.'); } catch (e) { prompt('Copy this link and send it to the parent:', r.link); } }
        catch (e) { toast(e.code === 'not-configured' ? 'Report links are not switched on for this site yet.' : 'Could not make the link.'); }
      };
      $('#cf').onsubmit = async function (ev) { ev.preventDefault(); var t = $('#ct').value.trim(); if (!t) return; await api('teach/student/' + id + '/note', { method: 'POST', body: { text: t } }); toast('Comment added'); vStudent(id); };
    } catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">This student could not be loaded.</div>'; }
  }

  /* ---------- Study activity: who is studying in the IF App (the director and the manager see every student, a teacher their own classes) ---------- */
  async function vActivity(sub) {
    if (sub === 'me') {   // your own report (a student, or a parent whose child uses this account)
      setNav('home'); view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
      try { var mine = await api('app/activity'); view.innerHTML = '<div class="row" style="margin-top:18px"><a class="btn ghost sm" href="#/">← Back</a></div><section class="section"><div class="box"><h3>My study in the IF App</h3>' + IFActView.html(mine.activity, 'en') + '</div></section>'; }
      catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">Your report could not be loaded.</div>'; }
      return;
    }
    setNav('activity'); if (!staff()) return go('#/');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span> Loading activity…</p>';
    var rows; try { rows = (await api('teach/activity')).rows || []; } catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">Could not load the activity list.</div>'; return; }
    var today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10), ago = function (d) { return d ? Math.round((Date.parse(today) - Date.parse(d)) / 864e5) : null; };
    rows.forEach(function (r) { r.ago = ago(r.last); });
    rows.sort(function (a, b) { return (a.ago == null ? 1e6 : a.ago) - (b.ago == null ? 1e6 : b.ago) || a.name.localeCompare(b.name); });
    var f = vActivity.f || 'all', q = '';
    var n = { all: rows.length, week: rows.filter(function (r) { return r.ago != null && r.ago < 7; }).length, quiet: rows.filter(function (r) { return r.registered && (r.ago == null || r.ago >= 7); }).length, none: rows.filter(function (r) { return !r.registered; }).length };
    view.innerHTML = '<section class="section"><h1 style="margin:18px 0 4px">Study activity</h1><p class="small">Time and finished work in the IF App, for ' + (role() === 'admin' ? 'every student, plus everyone else who used the app in the last 28 days (individual students and app users without a school record)' : 'the students in your classes') + '. Open a student for the full report and the link for parents.</p>' +
      '<div class="chips" id="af" style="margin:14px 0">' + [['all', 'All'], ['week', 'Active this week'], ['quiet', 'Quiet for 7 days or more'], ['none', 'No account yet']].map(function (x) { return '<button class="chip2 ' + (f === x[0] ? 'ok' : 'mute') + '" data-f="' + x[0] + '" style="cursor:pointer;border:0">' + x[1] + ' · ' + n[x[0]] + '</button>'; }).join('') + '</div>' +
      '<input class="inp" id="aq" placeholder="Search a name or a class" style="max-width:320px;margin-bottom:12px"><div id="at"></div></section>';
    function draw() {
      var list = rows.filter(function (r) { return (f === 'all' || (f === 'week' && r.ago != null && r.ago < 7) || (f === 'quiet' && r.registered && (r.ago == null || r.ago >= 7)) || (f === 'none' && !r.registered)) && (!q || (r.name + ' ' + (r.classes || []).join(' ')).toLowerCase().indexOf(q) >= 0); });
      $('#at').innerHTML = list.length ? '<div class="tscroll"><table class="t"><thead><tr><th>Student</th><th>Last active</th><th>Minutes (7 days)</th><th>Days (of 7)</th><th>Finished (7 days)</th><th>Streak</th><th>Lessons in total</th></tr></thead><tbody>' + list.map(function (r) {
        var w = r.week || { mins: 0, days: 0, items: 0 }, last = !r.registered ? '<span class="chip2 mute">No account</span>' : r.ago == null ? '<span class="chip2 mute">Never</span>' : r.ago === 0 ? '<span class="chip2 ok">Today</span>' : r.ago === 1 ? '<span class="chip2 ok">Yesterday</span>' : '<span class="chip2 ' + (r.ago < 7 ? 'ok' : 'warn') + '">' + r.ago + ' days ago</span>';
        return '<tr><td><b>' + (r.sid ? '<a href="#/student/' + esc(r.sid) + '">' + esc(r.name || '–') + '</a>' : esc(r.name || '–')) + '</b><div class="small">' + esc((r.classes || []).join(', ') || r.level || '') + '</div></td><td>' + last + '</td><td>' + (r.registered ? w.mins : '–') + '</td><td>' + (r.registered ? w.days : '–') + '</td><td>' + (r.registered ? w.items : '–') + '</td><td>' + (r.registered ? (r.streak || 0) : '–') + '</td><td>' + (r.registered ? (r.lessons || 0) : '–') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty">Nobody in this list.</div>';
    }
    $('#af').onclick = function (e) { var b = e.target.closest('[data-f]'); if (!b) return; vActivity.f = b.dataset.f; vActivity(); };
    $('#aq').oninput = function () { q = this.value.trim().toLowerCase(); draw(); };
    draw();
  }

  /* ---------- IF Online Classroom: online lessons (Jitsi) + lesson slides (view-only) ---------- */
  var LESSONS = null, CKEYS = {}, VIEWER = null;
  var BOOKS_ORDER = ['b-speak-a2b1', 'b-conv-b2', 'b-teensbook-a2b1', 'b-tourism', 'b-ifge-a1', 'b-ifge-a2', 'b-ifge-b1', 'b-ifge-b1p', 'b-ifge-b2', 'b-ifge-c1', 'b-teens-a2', 'b-teens-b1', 'b-ifteens13-b2', 'b-ef-a0', 'b-ef-a1', 'b-ef-a2', 'b-ef-b1', 'b-ef-b1p', 'b-ef-b2', 'b-ef-c1', 'b-ef-c1p', 'b-gold-b2', 'b-teens-b2', 'b-ge-a1', 'b-ge-a2', 'b-ge-b1', 'b-ge-b2', 'b-ge-c1', 'b-ge-c2', 'b-wl', 'b-starters', 'b-movers', 'b-flyers', 'b-ket', 'b-ownit2', 'b-pet', 'b-pet-teens', 'b-ielts', 'b-giu', 'b-eslb-a1', 'b-eslb-a2', 'b-eslb-a2b1-biz', 'b-eslb-b1', 'b-eslb-b1b2-teen', 'b-eslb-b2', 'b-eslb-b2c1', 'b-eslb-c1', 'b-eslb-c1c2'];
  var REPLACED_BY = { 'b-teens-a2': 'b-teensbook-a2b1' };   // AI-written slides and coursebook give way to the IF coursebook and its lessons (the app course stays)
  var COURSEBOOKS = { 'b-teens-a2': 1, 'b-ge-a1': 1, 'b-ge-a2': 1, 'b-ge-b1': 1, 'b-ge-b2': 1, 'b-ge-c1': 1, 'b-ge-c2': 1 };   // IF's own courses: online + PDF coursebook
  function meetUrl(c) { return 'https://meet.jit.si/' + encodeURIComponent(c.meet) + '#userInfo.displayName=%22' + encodeURIComponent((ME && ME.profile && ME.profile.name) || '') + '%22'; }
  /** study PDF from /api/school/download/<id>: Telegram's own downloader in the mini-app, a normal download elsewhere */
  /* booklets, worksheets and answer keys: any [data-mat] button; the server decides who may open what (lib/materials.mjs) */
  function matBtn(id, label) { return '<button type="button" class="btn ghost sm" data-mat="' + esc(id) + '">' + label + '</button>'; }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('[data-mat]'); if (!b) return;
    e.preventDefault(); if (b.dataset.busy) return; b.dataset.busy = 1;
    var id = b.dataset.mat, TG = window.Telegram && Telegram.WebApp && Telegram.WebApp.initData ? Telegram.WebApp : null;
    try {
      var d = await api('material/' + id + (TG ? '?link=1' : '?check=1'));
      if (TG) { if (TG.downloadFile && TG.isVersionAtLeast && TG.isVersionAtLeast('8.0')) TG.downloadFile({ url: d.url, file_name: d.name }); else TG.openLink(d.url); }
      else location.href = '/api/school/material/' + id;
    } catch (x) { toast(x.code === 'teachers' ? 'Answer keys are for teachers.' : x.code === 'members' || x.code === 'course' ? (/-key$/.test(id) ? 'This key opens for teachers of the course. Ask the director if you are covering it.' : 'This PDF is for students of the course.') : x.status === 401 ? 'Please sign in first.' : x.status === 404 ? 'This PDF is not on the website yet.' : 'The PDF could not be downloaded. Please try again.'); }
    delete b.dataset.busy;
  });
  async function pdfDownload(id) {
    var TG = window.Telegram && Telegram.WebApp && Telegram.WebApp.initData ? Telegram.WebApp : null;
    try {
      if (TG) { var d = await api('download/' + id + '?link=1'); if (TG.downloadFile && TG.isVersionAtLeast && TG.isVersionAtLeast('8.0')) TG.downloadFile({ url: d.url, file_name: d.name }); else TG.openLink(d.url); return; }
      location.href = '/api/school/download/' + id;
    } catch (e) { toast('The PDF could not be downloaded. Please try again.'); }
  }
  /* lessons in book order: 1A, 1B, 2A … 10A (not 10A before 1A), a starter unit first (director, 11 Dec 2026) */
  function unitKey(u) { u = String(u || '').toLowerCase(); if (/^(s|starter|intro|welcome)/.test(u)) return [-1, u]; var m = u.match(/\d+/); return [m ? +m[0] : 999, u.replace(/\d+/, '')]; }
  /* a lesson without slides opens in the class's online room; every other one opens as slides */
  function deckUrl(d, cid) { return d.live ? '#/room/' + esc(cid) + '/' + esc(d.id) : '#/present/' + esc(d.id) + '/' + esc(cid); }
  function deckSize(d) { return d.live ? 'Interactive · 60–90 min' : d.slides + (d.min ? ' slides · ' + d.min + ' min' : ' slides'); }
  async function lessonsIndex() {
    if (!LESSONS) {
      var r = await fetch('/lessons/index.json', { cache: 'no-cache' }); LESSONS = r.ok ? await r.json() : { decks: [] };
      // more decks kept in their own index (12 Dec 2026: Fun for Starters/Movers and Own It! 2 while another session is changing index.json)
      try { var r2 = await fetch('/lessons/index-more.json', { cache: 'no-cache' }); if (r2.ok) { var have = {}; LESSONS.decks.forEach(function (d) { have[d.id] = 1; }); ((await r2.json()).decks || []).forEach(function (d) { if (!have[d.id]) LESSONS.decks.push(d); }); } } catch (e) {}
      // courses that are only interactive lessons, without slides (29 Dec 2026: General English A0): they show in the classes that use them, never in the library
      LESSONS.live = {}; try { var r3 = await fetch('/lessons/index-live.json', { cache: 'no-cache' }); if (r3.ok) { var had = {}; LESSONS.decks.forEach(function (d) { had[d.id] = 1; }); ((await r3.json()).decks || []).forEach(function (d) { if (!had[d.id]) { d.live = true; (LESSONS.live[d.book] = LESSONS.live[d.book] || []).push(d); } }); } } catch (e) {}
      // one General English course per level (draft, 29 Dec 2026): the library shows the course; the earlier video lessons become its Activity Lab. Books of classes, lessons done and old links stay as they are
      LESSONS.one = null; try { var r4 = await fetch('/lessons/ge-one.json', { cache: 'no-cache' }), one = r4.ok ? await r4.json() : null; if (one && one.on && one.books && one.lessons) LESSONS.one = one; } catch (e) {}
      // only books whose units are all like 1A, 2B, 10 are re-ordered; others (Starter, Fluency Time …) keep their own order
      var first = {}, plainU = {}; LESSONS.decks.forEach(function (d, i) { if (!(d.book in first)) { first[d.book] = i; plainU[d.book] = true; } if (!/^\d+[a-z]?$/i.test(String(d.unit || ''))) plainU[d.book] = false; });
      LESSONS.decks = LESSONS.decks.map(function (d, i) { return [d, i]; }).sort(function (x, y) {
        var a = x[0], b = y[0]; if (a.book !== b.book) return first[a.book] - first[b.book];
        if (!plainU[a.book]) return x[1] - y[1];
        var ka = unitKey(a.unit), kb = unitKey(b.unit); return ka[0] - kb[0] || (ka[1] < kb[1] ? -1 : ka[1] > kb[1] ? 1 : x[1] - y[1]);
      }).map(function (x) { return x[0]; });
    }
    return LESSONS;
  }
  /** the AES key of a deck's slides: d.k names a second key (e.g. 'eslb', purchased lessons; set in Netlify), none = IF's own key */
  async function contentKey(kind) {
    kind = kind || 'main';
    if (CKEYS[kind]) return CKEYS[kind];
    var d = await api('materials'); VIEWER = d.viewer;
    var b = kind === 'main' ? d.key : (d.keys || {})[kind];
    if (!b) return null;
    var raw = Uint8Array.from(atob(b), function (c) { return c.charCodeAt(0); });
    CKEYS[kind] = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    return CKEYS[kind];
  }
  /* Slide lessons a student may open: the books of their own level (the same keys IF App uses). */
  var BOOK_LEVEL = { 'ef-a0': 'A1', 'ef-a1': 'A1', 'ef-a2': 'A2', 'ef-b1': 'B1', 'ef-b1p': 'B1', 'ef-b2': 'B2', 'ef-c1': 'C1', 'ef-c1p': 'C1', 'teens-a2': 'A2', 'teens-b1': 'B1', 'teens-b2': 'B2', 'gold-b2': 'B2' };
  var ESLB_BY_LEVEL = {};   // the ESL Brains conversation lessons were taken off the site (director, 12 Dec 2026)
  function studentBooks() {
    var keys = (window.IFClass && IFClass.keys(ME)) || (ME && ME.profile && ME.profile.study) || [], out = [];   // no class: the course chosen at registration
    keys.forEach(function (k) { var b = /^book:/.test(k) ? 'b-' + k.slice(5) : /^ge:/.test(k) ? 'b-ge-' + k.slice(3).toLowerCase() : k === 'ket' ? 'b-ket' : k === 'pet' ? 'b-pet' : k === 'yl:flyers' ? 'b-flyers' : k === 'yl:starters' ? 'b-starters' : k === 'yl:movers' ? 'b-movers' : k === 'ielts' ? 'b-ielts' : ''; if (b && out.indexOf(b) < 0) out.push(b); if (b === 'b-pet' && out.indexOf('b-ownit2') < 0) out.push('b-ownit2'); if (b === 'b-pet' && out.indexOf('b-pet-teens') < 0) out.push('b-pet-teens'); if (b === 'b-ge-b2' && out.indexOf('b-ifge-b2') < 0) out.push('b-ifge-b2'); });
    // IF Conversation (ESL Brains lessons, director 30 Nov 2026): the conversation books of the student's level
    keys.forEach(function (k) {
      var lv = /^(ge|be):/.test(k) ? k.split(':')[1].toUpperCase() : /^book:/.test(k) ? BOOK_LEVEL[k.slice(5)] : { ket: 'A2', pet: 'B1', 'yl:flyers': 'A2', ielts: 'B2' }[k];
      (ESLB_BY_LEVEL[lv] || []).concat(k === 'ielts' ? ESLB_BY_LEVEL.C1 : []).forEach(function (b) { if (out.indexOf(b) < 0) out.push(b); });
    });
    /* 6 Dec 2026: the books the student's classes use (the teacher's choice: deckBook, then bookId) always open, so a
       lesson listed under "Your course" never says "belongs to another course" (C1 Teen saw that for English File Advanced) */
    ((ME && ME.classes) || []).forEach(function (c) { [c.deckBook, c.bookId].concat(c.deckBooks || []).forEach(function (b) { if (b && out.indexOf(b) < 0) out.push(b); }); });
    return out;
  }
  /* Teaching materials (director, 19 Dec 2026): "Make the materials (worksheets/booklets and lesson ppt) on sale for teachers who
     subscribed. They can access and download the materials for free." IF Academy's own courses: the editable PowerPoint of every
     lesson (lessons/<deck>/slides.pptx, made by tools/<course>/to-pptx-edit.py --site), the worksheet, the answer key and the
     student booklet. Free to download for IF Academy staff and for teachers with a paid Teacher plan (not during the free trial);
     everyone else sees the list and the way to the Teacher plan. Booklets, worksheets and answer keys come from the private store
     (/api/school/material, lib/materials.mjs); the PowerPoints are ordinary site files. */
  var MATERIALS = [
    { book: 'b-ifge-a1', title: 'IF General English A1', sub: 'Teens and adults · very easy real research, authentic podcasts and videos', booklet: 'ifge-a1-booklet', pptx: true },
    { book: 'b-ifge-a2', title: 'IF General English A2', sub: 'Teens and adults · easy real research, authentic podcasts and videos', booklet: 'ifge-a2-booklet', pptx: true },
    { book: 'b-ifge-b1', title: 'IF General English B1', sub: 'Teens and adults · real research, authentic podcasts and videos', booklet: 'ifge-b1-booklet', pptx: true },
    { book: 'b-ifge-b1p', title: 'IF General English B1+', sub: 'Teens and adults · real articles, authentic podcasts and videos', booklet: 'ifge-b1p-booklet', pptx: true },
    { book: 'b-ifge-b2', title: 'IF General English B2', sub: 'Teens and adults · real articles, authentic podcasts and videos', booklet: 'ifge-b2-booklet', pptx: true },
    { book: 'b-ifge-c1', title: 'IF General English C1', sub: 'Adults · real articles, authentic podcasts and videos', booklet: 'ifge-c1-booklet', pptx: true },
    { book: 'b-pet-teens', title: 'IF PET Teens B1+', sub: 'Ages 12–14 · B1 Preliminary practice with real articles and videos', booklet: 'pet-teens-booklet', pptx: true }
  ];
  function canMaterials() { var p = ME && ME.profile; return staff() || !!(p && p.track === 'tutor' && paidActive(p)); }
  async function vMaterials(sel) {
    setNav('materials'); if (!USER) return go('#/login'); if (!role()) return go('#/activate');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    var idx = await lessonsIndex(), ok = canMaterials(), p = ME.profile || {}, tutor = p.track === 'tutor';
    var books = MATERIALS.map(function (m) { return Object.assign({}, m, { decks: idx.decks.filter(function (d) { return d.book === m.book && d.ws; }) }); }).filter(function (m) { return m.decks.length; });
    var cur = books.filter(function (m) { return m.book === sel; })[0] || books[0];
    var lock = function (label) { return '<span class="btn ghost sm off" title="Free with the Teacher plan">🔒 ' + label + '</span>'; };
    var dl = function (href, label, file) { return ok ? '<a class="btn ghost sm" href="' + href + '" download="' + esc(file) + '" target="_blank" rel="noopener">' + label + '</a>' : lock(label); };
    var mat = function (id, label) { return ok ? matBtn(id, label) : lock(label); };
    var safe = function (t) { return String(t).replace(/[\\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim(); };
    var h = '<section class="hero" style="padding-bottom:6px"><div class="eyebrow">' + (staff() ? 'IF Academy teachers' : 'Teacher plan') + '</div><h1>Teaching materials</h1><p class="lead">' +
      'IF Academy’s own courses, ready to teach: an editable PowerPoint for every lesson, the student worksheet, the answer key and a printable student booklet for the whole course. ' +
      (ok ? (staff() ? 'Free for IF Academy teachers.' : 'Included in your Teacher plan' + (p.paidUntil ? ' (until ' + esc(when(p.paidUntil)) + ')' : '') + ': download as many as you need.') :
        tutor ? 'Free to download with the Teacher plan.' : 'For teachers with the Teacher plan.') + '</p></section>';
    if (!ok) h += '<section class="section"><div class="panel wide"><h2>' + (tutor && trialOn(p) ? 'Downloads open with a paid Teacher plan' : 'Download everything with the Teacher plan') + '</h2><p class="sub">' +
      (tutor && trialOn(p) ? 'During the free trial you can teach every lesson on screen in IF App. Choose a plan to download the PowerPoints, worksheets and booklets.' : 'The Teacher plan includes every IF App course and lesson for your classes, Teach mode and IF Live, and all these materials to download free.') +
      '</p><div class="row" style="gap:10px;flex-wrap:wrap"><a class="btn gold" href="' + (tutor ? '#/upgrade' : '/me/#/register/teacher') + '">' + (tutor ? 'Choose a Teacher plan' : 'Get the Teacher plan') + '</a></div></div></section>';
    h += '<section class="section"><div class="chips" style="margin-bottom:14px">' + books.map(function (m) { return '<a class="chip' + (m === cur ? ' on' : '') + '" href="#/materials/' + m.book + '">📘 ' + esc(m.title) + ' · ' + m.decks.length + '</a>'; }).join('') + '</div>';
    if (cur) {
      h += '<div class="panel wide"><h2>' + esc(cur.title) + '</h2><p class="sub">' + esc(cur.sub) + ' · ' + cur.decks.length + ' lessons of 90 minutes</p>' +
        (cur.booklet ? '<p style="margin:10px 0 4px">' + mat(cur.booklet, '📘 Student booklet: all worksheets (PDF)') + (!ok || mayKeys(cur.book) ? ' ' + mat(cur.booklet + '-key', '🔑 Answer keys for the whole course (PDF)') : '') + '</p>' : '') +
        '<div class="mrows" style="margin-top:12px">' + cur.decks.map(function (d) {
          var nm = safe(d.unit + ' ' + d.title), base = '/lessons/' + d.id + '/';
          return '<div class="mrow"><div><b>' + esc(d.unit) + ' ' + esc(d.title) + '</b><small>' + d.slides + (d.min ? ' slides · ' + d.min + ' min' : ' slides') + '' + (staff() ? ' · <a href="#/present/' + d.id + '">open in class</a>' : '') + '</small></div><div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">' +
            (cur.pptx ? dl(base + 'slides.pptx?v=' + d.v, '⬇ Slides (PowerPoint)', nm + ' – slides.pptx') : '') +
            mat(d.id + '-worksheet', '⬇ Worksheet') +
            (d.wk && (!ok || mayKeys(cur.book)) ? mat(d.id + '-key', '⬇ Answer key') : '') + '</div></div>';
        }).join('') + '</div><p class="small" style="margin-top:12px">The PowerPoints open in PowerPoint, Keynote and Google Slides; the answers appear on click, as in IF Online Classroom. Photos are from Unsplash, credited on the slides.</p></div>';
    }
    view.innerHTML = h + '</section>';
  }
  async function vClassroom(tab) {
    setNav('classroom'); if (!role()) return go('#/');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    var cl = (await api('classroom')).classes || [];
    var h = '<div class="ifc' + (staff() ? ' if-workspace if-classroom-workspace' : '') + '"><section class="hero ifc-hero" style="padding-bottom:6px"><div class="eyebrow">IF Online Classroom</div><h1>' + (staff() ? 'Classroom' : 'Your lessons') + '</h1><p class="lead">' +
      (staff() ? 'Your classes, their books and online lessons.' : 'Your course book and your online lessons.') + '</p>' + (staff() ? '<p style="margin-top:8px"><a class="btn ghost sm" href="#/materials">⬇ Teaching materials: PowerPoints, worksheets, booklets</a></p>' : '') + '</section>';
    if (staff()) h += '<section class="ifw-next" id="ifw-next" aria-label="Next classroom session"><div><p class="ifw-kicker">Today’s teaching</p><h2>Find your next class</h2><p>Open a class below or browse the lesson library.</p></div><a class="btn ghost sm" href="#/calendar">View timetable</a></section>';
    var online = '<h3 style="margin:34px 0 10px">Online lessons</h3>' + (cl.length ? (staff()
      ? '<p class="small" style="margin-bottom:10px"><b>Join online lesson</b> puts the video call and your slides on one page: students see the slide you show, click by click — no screen sharing needed.</p><div class="mrows">' + cl.map(function (c) {
          return '<div class="mrow"><div><b>' + esc(c.label) + '</b><small>' + esc(c.schedule || (/individual/i.test(c.label) ? 'Timetable not set yet' + (role() === 'admin' ? ' · add it in Admin → Classes' : '') : '')) + '</small></div><a class="btn sm" href="#/room/' + esc(c.id) + '">▶ Join online lesson</a><button class="btn ghost sm" data-copy="' + esc(location.origin + '/me/#/room/' + c.id) + '">🔗 Copy student link</button></div>';
        }).join('') + '</div>'
      : '<div class="grid">' + cl.map(function (c) {
          return '<div class="card"><span class="tag">' + esc(c.schedule || 'Online room') + '</span><h3>' + esc(c.label) + '</h3><p>Video lesson room for your class.</p><div class="row" style="margin-top:10px"><a class="btn sm" href="#/room/' + esc(c.id) + '">▶ Join online lesson</a></div></div>';
        }).join('') + '</div>')
      : '<div class="empty">' + (staff() ? 'No classes are linked to your account yet.' : 'Your class is not linked yet. Ask the school to check your phone number.') + '</div>');
    /* Director, 2 Dec 2026: each class (or individual student) has its own book pinned at the top, with the lessons
       already taught ticked, for the teacher and the students alike; the whole library stays one search away. */
    var idx = await lessonsIndex(), byBook = Object.assign({}, idx.live);
    /* Director, 11 Dec 2026: the IF coursebook (PDF, re-designed) paired with the class's slides opens from the class card too */
    var libAll = []; try { libAll = (await api('library')).books || []; } catch (e) {}
    var libBooks = libAll.filter(function (b) { return b.ed === 's' && b.deck; });
    var cbFor = function (deck) { return libBooks.filter(function (b) { return b.deck === deck; })[0]; };
    idx.decks.forEach(function (d) { (byBook[d.book] = byBook[d.book] || []).push(d); });
    /* Director, 11 Dec 2026: IELTS students see the four skills modules (M1–M4) and Cambridge Vocabulary for IELTS (V1–V25)
       first, then the speaking toolkit; the IF IELTS course book speaking lessons (S, Linguahouse) only when an IF IELTS
       course book is assigned to their class in the IF Library. Staff see everything in the same order. */
    if (byBook['b-ielts']) {
      var lhOn = staff() || libAll.some(function (b) { return b.fam === 'IELTS' && b.ed === 's'; }), rank = { M: 0, V: 1, T: 2, S: 3 };
      byBook['b-ielts'] = byBook['b-ielts'].filter(function (d) { return lhOn || !/^S\d/.test(d.unit); })
        .sort(function (a, b) { var x = rank[a.unit[0]], y = rank[b.unit[0]]; x = x == null ? 9 : x; y = y == null ? 9 : y; return x - y || (parseInt(a.unit.slice(1), 10) || 0) - (parseInt(b.unit.slice(1), 10) || 0); });
    }
    // the library's course types; also colour the class tiles (director, 14 Dec 2026)
    var GROUPS = [['IF Coursebook', /^b-(ifge-|ge-|teens-a2$)/], ['English File', /^b-ef-/], ['Young Learners', /^b-(ff\d*|yl|yl-.*|flyers|starters|movers)$/], ['Teens', /^b-(teensbook-|teens-b|gold-)/], ['Exams', /^b-(ket|pet|ownit2|ielts)$/], ['Speaking & Conversation', /^b-(eslb-|speak-|conv-)/], ['Grammar & Business', /^b-(giu|wl|tourism)$/]];
    var groupOf = function (b) { for (var g = 0; g < GROUPS.length; g++) if (GROUPS[g][1].test(b)) return g; return GROUPS.length - 1; };
    var one = idx.one, courseOfBook = function (b) { var x = one && Object.prototype.hasOwnProperty.call(one.books, b) ? one.books[b] : ''; return x && byBook[x] ? x : ''; };   // an earlier video book → the course of its level
    var bname = function (b) { if (one && staff() && one.names[b]) return one.names[b]; var bk = bookOf(b), n = bk ? bk.title.replace(/\s*\(.*\)$/, '') : b; return staff() && courseOfBook(b) ? n.replace('Video lessons', 'Earlier video lessons') : n; };
    var mineBooks = staff() ? [] : studentBooks();
    /* Director, 4 Dec 2026: the teacher chooses the class's book; students see that book (young learners keep the IF course in
       the app as well). Young learners: Family and Friends, Fun for Starters/Movers/Flyers or IF Young Learners. */
    var dirHere = role() === 'admin' && ME.profile.teacherId === 't-abdoulie';   // a course without slides opens only through the director
    var bookPick = function (c, cur) {
      var t = String(c.label || '').toLowerCase(), yl = (t.match(/starters|movers|flyers/) || [''])[0], list;
      // kids' lessons are book-based only (director, 18 Dec 2026): Fun for Starters/Movers/Flyers and Family and Friends; the IF Young Learners decks are no longer offered
      if (yl) list = [yl === 'flyers' ? 'b-flyers' : yl === 'starters' ? 'b-starters' : 'b-movers'].concat(yl === 'starters' ? ['b-ff1'] : yl === 'movers' ? ['b-ff2', 'b-ff3'] : ['b-ff3', 'b-ff']);
      else list = Object.keys(byBook).filter(function (b) { return !/^b-(yl-|ff\d*$)/.test(b) && (!idx.live[b] || dirHere); });
      if (!yl) list = list.filter(function (b) { return !courseOfBook(b); });   // an earlier video book isn't offered for a new choice; the class that has it keeps it (next line)
      if (cur && list.indexOf(cur) < 0) list.unshift(cur);
      var have = (c.deckBooks && c.deckBooks.length ? c.deckBooks : [cur]).filter(Boolean), all = Object.keys(byBook).filter(function (b) { return have.indexOf(b) < 0 && !/^b-yl-/.test(b) && !courseOfBook(b) && (!idx.live[b] || dirHere); });
      return '<label class="dd" style="margin-left:auto"><span>Book</span><select data-bookfor="' + esc(c.id) + '">' + (cur ? '' : '<option value="">— choose —</option>') +
        list.map(function (b) { return '<option value="' + esc(b) + '"' + (b === cur ? ' selected' : '') + '>' + esc(bname(b)) + (byBook[b] ? '' : ' (no slides yet)') + '</option>'; }).join('') + '</select></label>' +
        (cur ? '<label class="dd"><span>+ Add a lesson book</span><select data-bookadd="' + esc(c.id) + '" data-have="' + esc(have.join(',')) + '"><option value="">— add —</option>' +
          all.map(function (b) { return '<option value="' + esc(b) + '">' + esc(bname(b)) + '</option>'; }).join('') + '</select></label>' : '');
    };
    var bookDrop = function (c, b) { return '<button class="btn ghost sm" style="margin-left:auto" data-bookdrop="' + esc(c.id) + '" data-book="' + esc(b) + '" data-have="' + esc((c.deckBooks || []).join(',')) + '">✕ Remove this book from the class</button>'; };
    /* several lesson books per class (director, 12 Dec 2026): one card per book; the first is the class's main book */
    /* General English C1, B2 and A2 (Adult), 28 Dec 2026: booklet, teacher key and interactive lessons only for the classes the director opened it for
       (netlify/lib/class-course.mjs; the server decides, this only shows the buttons) */
    var ownCourse = function (c, books) {
      var dir = role() === 'admin' && ME.profile.teacherId === 't-abdoulie';
      return [['b-ifteens13-b2', 'it13-b2', 'B2', 'tests', 'Teen B2, Book 1'], ['b-ge-c2', 'ge-c2', 'C2', 'tests'], ['b-ge-c1', 'ge-c1', 'C1', 'tests'], ['b-ge-b2', 'ge-b2', 'B2', 'tests'], ['b-ge-b1p', 'ge-b1p', 'B1+', 'tests'], ['b-ge-b1', 'ge-b1', 'B1', 'tests'], ['b-ge-a2', 'ge-a2', 'A2', 'tests'], ['b-ge-a1', 'ge-a1', 'A1', 'tests'], ['b-ge-a0', 'ge-a0', 'A0', 'tests']].map(function (o) {
      var b = o[0], L = o[4] || o[2] + ' Adult'; if ((books || []).indexOf(b) < 0) return '';
      if ((c.own || []).indexOf(b) >= 0) return staff() && !c.ownKey ? (c.mine ? '<span class="btn ghost sm off" title="The director opens it for a new teacher or account">🔒 ' + L + ' booklet and key: ask the director</span>' : '') : matBtn(o[1] + '-booklet', '📘 ' + L + ' booklet (PDF)') + (staff() ? matBtn(o[1] + '-booklet-key', '🔑 ' + L + ' teacher key (PDF)') + (o[3] ? matBtn(o[1] + '-tests-key', '📝 ' + L + ' tests with key (PDF, teacher only)') : '') : '');
      return dir ? '<button type="button" class="btn gold sm" data-own="' + esc(c.id) + '" data-have="' + esc(books.join(',')) + '">Open the ' + L + ' booklet and interactive lessons for this class</button>' : '';
      }).join('');
    };
    var geMain = function (c) {
      var bk = c.bookId ? bookOf(c.bookId) : null, text = (c.label || '') + ' ' + ((bk && bk.title) || ''), t = text.toLowerCase();
      if (/^c-ind-/.test(c.id || '') || /individual|1[- ]?(to|on)[- ]?1/.test(t)) return '';                       // one-to-one lessons keep their own plan
      if (/starters|movers|flyers|young|kids|family and friends/.test(t)) return '';                                  // children: book-based (18 Dec 2026)
      if (/\b(pet|ket|ielts|fce|cae|preliminary|a2 key|b2 first)\b|business|tourism/.test(t)) return '';            // exam and specialist groups
      var lv = /b1\s*(\+|plus)|intermediate\s*(\+|plus)/.test(t) ? 'b1p' : String((window.IFClass && IFClass.level(text)) || '').toLowerCase();
      if (lv === 'a0') lv = 'a1'; if (!lv) return '';
      return ['b-ifge-' + lv, 'b-ge-' + lv].concat(lv === 'b1p' ? ['b-ge-b1'] : []).filter(function (x) { return byBook[x] && !idx.live[x]; })[0] || '';
    };
    var pinned = [];
    cl.forEach(function (c) {
      /* Director, 19 Dec 2026: "Make the General English the main materials assigned to offline groups too except when a teacher
         assigns extra materials like English files." A group's main book is the IF General English of its level (the video lessons
         where they exist) unless a teacher has chosen a book for it; the coursebook set in Admin stays as a second tab. */
      var b = (c.deckBook && byBook[c.deckBook]) ? c.deckBook : geMain(c) || ((c.bookId && byBook[c.bookId]) ? c.bookId : (!staff() && mineBooks.filter(function (x) { return byBook[x]; })[0]) || '');
      // one card per class (director, 12 Dec 2026: two PET cards looked like two classes); its books are tabs inside the card
      var books = [b].concat((c.deckBooks || []).filter(function (x) { return x !== b && byBook[x]; })).concat(c.bookId && c.bookId !== b && byBook[c.bookId] && (c.deckBooks || []).indexOf(c.bookId) < 0 ? [c.bookId] : []).filter(Boolean), sel = lsGet('ifc:bk:' + c.id);
      var cur = books.indexOf(sel) >= 0 ? sel : b;
      pinned.push({ c: c, book: cur, main: b, books: books, list: cur ? byBook[cur] : [], taught: c.taught || {} });
    });
    /* Director, 3 Dec 2026: "the page loads and scrolls me back to the top … a dropdown menu would be better". Two views
       (classes, library) switched in place; the library is picked from two dropdowns and redrawn without a page load. */
    var seg = (tab && tab !== 'classes') || lsGet('ifc:seg') === 'lib' ? 'lib' : 'cls';
    /* Director, 11 Dec 2026: the director's page has My classes (the ones he teaches), All IF classes (Online / Offline) and the Library */
    /* Director, 14 Dec 2026: his own individual students stay under My classes only, never under All IF classes (the server already hides them from other staff) */
    var soloMine = function (c) { return !!c && (c.private === true || /^c-pv-/.test(c.id || '') || (c.mine && (c.kind === 'individual' || /^c-ind/.test(c.id || '') || /\(individual/i.test(c.label || '')))); };
    var pc = pinned.filter(function (p) { return !p.extra; }), allPc = pc.filter(function (p) { return !soloMine(p.c); }), dirView = role() === 'admin', mineN = pc.filter(function (p) { return p.c.mine; }).length;
    var cf = dirView ? (lsGet('ifc:cf') || (mineN ? 'mine' : 'all')) : 'all';
    if (dirView) h += '<div class="seg3d seg3" id="seg"><button type="button" data-seg="cls" data-cf="mine" class="' + (seg === 'cls' && cf === 'mine' ? 'on' : '') + '">My classes <small>' + mineN + '</small></button><button type="button" data-seg="cls" data-cf="all" class="' + (seg === 'cls' && cf !== 'mine' ? 'on' : '') + '">All IF classes <small>' + allPc.length + '</small></button><button type="button" data-seg="lib" class="' + (seg === 'lib' ? 'on' : '') + '">Library <small>' + idx.decks.length + '</small></button></div>';
    else h += '<div class="seg3d" id="seg"><button type="button" data-seg="cls" class="' + (seg === 'cls' ? 'on' : '') + '">' + (staff() ? 'Your classes' : 'Your course') + ' <small>' + cl.length + '</small></button><button type="button" data-seg="lib" class="' + (seg === 'lib' ? 'on' : '') + '">' + (staff() ? 'Library' : 'My course book') + ' <small>' + (staff() ? idx.decks.length : '') + '</small></button></div>';
    h += '<div class="row" style="margin:12px 0 0"><a class="btn gold sm" href="#/books">📚 ' + (staff() ? 'IF Library: coursebooks (PDF) to read and assign' : 'My coursebooks (PDF)') + '</a></div>';
    h += '<div id="segcls"' + (seg === 'cls' ? '' : ' hidden') + '>';
    var onN = allPc.filter(function (p) { return p.c.online; }).length, mode = lsGet('ifc:mode') || 'all';
    if (dirView) h += '<div id="cfhead"></div>';
    else h += '<h3 style="margin:24px 0 4px">' + (staff() ? 'Your classes' : 'Your course') + '</h3><p class="small">' + (staff() ? 'Each class shows its own book. Lessons you present to a class are ticked ✓ for you and for the students.' : 'The book your class uses. ✓ = done in class.') + '</p>';
    if (staff()) h += '<label class="ifw-classroom-search">Find a class<input type="search" id="ifw-classroom-q" placeholder="Search class, timetable or course"></label>';
    var metBefore = function (p, d) { if (!one || !staff() || p.taught[d.id]) return ''; var k = Object.keys(one.lessons).filter(function (x) { return one.lessons[x][0] === d.id && one.lessons[x][1] === 'R' && p.taught[x]; })[0]; return k ? 'Topic met before · ' : ''; };
    // the Activity Lab inside a class on the course: extras with their own ✓, outside the count of lessons
    var labFor = function (p) {
      if (!one || !staff()) return ''; var from = Object.keys(one.books).filter(function (k) { return one.books[k] === p.book; })[0]; if (!from || p.books.indexOf(from) >= 0) return '';
      var U = function (d) { return parseInt(one.lessons[d.id][0].split('-').pop(), 10); }, L = (byBook[from] || []).filter(function (d) { var m = one.lessons[d.id]; return m && (m[1] !== 'R' || p.taught[d.id]); }).sort(function (a, b) { return U(a) - U(b); }); if (!L.length) return '';
      return '<details class="gelab" style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Activity Lab: ' + L.length + ' optional activities</summary><div class="decks" style="margin-top:10px">' + L.map(function (d) { var t = p.taught[d.id], m = one.lessons[d.id]; return '<a class="deck' + (t ? ' done' : '') + '" href="' + deckUrl(d, p.c.id) + '"><b>' + (t ? '✓' : 'U' + U(d)) + '</b><span>' + (t ? 'U' + U(d) + ' · ' : '') + esc(m[1] === 'R' ? d.title : m[2]) + '</span><small>' + (t === 'earlier' ? 'Done earlier' : t ? 'Done ' + esc(t.slice(8) + '.' + t.slice(5, 7)) : m[1] === 'K' ? 'Extra grammar' : 'Extra') + '</small></a>'; }).join('') + '</div></details>';
    };
    h += pinned.length ? '<div class="pins">' + pinned.map(function (p) {
      // the next lesson: the first one not done after the last lesson taught (Orkhan started IELTS with Writing, 5 Dec 2026), else the first not done
      var li = p.list.map(function (d) { return d.id; }).indexOf(p.c.lastDeck), undone = function (d) { return !p.taught[d.id]; };
      var done = p.list.filter(function (d) { return p.taught[d.id]; }).length, next = (li >= 0 && p.list.slice(li + 1).filter(undone)[0]) || p.list.filter(undone)[0];
      // a lesson stopped part-way (director, 5 Dec 2026): carry on from that slide
      var ld = p.list.filter(function (d) { return d.id === p.c.lastDeck; })[0], lp = ld && p.c.pos && +p.c.pos[ld.id], cont = ld && lp > 1 && lp < ld.slides ? ld : null;
      var pct = p.list.length ? Math.round(100 * done / p.list.length) : 0;
      /* Director, 14 Dec 2026: class blocks like the Classes page (3D tiles), in IF Classroom colours: one colour per course type */
      var tone = p.book ? 'k' + groupOf(p.book) : 'kx', tag = p.c.online ? '💻 Online' : (p.c.room || (p.book ? GROUPS[groupOf(p.book)][0] : 'Class'));
      return '<details class="pin ifc-tile ' + tone + '" data-mine="' + (p.c.mine ? 1 : 0) + '" data-solo="' + (soloMine(p.c) ? 1 : 0) + '" data-online="' + (p.c.online ? 1 : 0) + '"' + (pinned.length === 1 ? ' open' : '') + '><summary aria-label="' + esc(p.c.label + ', ' + done + ' of ' + p.list.length + ' lessons done') + '"><span class="ifc-top"><span class="ifc-tag">' + esc(tag) + '</span><span class="ifc-n" title="Lessons done">' + done + '</span></span>' +
        '<span class="pin-h"><b>' + esc(p.c.label) + '</b><span class="ifc-when">' + esc(p.c.schedule || 'No timetable yet') + '</span></span>' +
        '<span class="ifc-foot"><span class="ifc-bk">' + esc(p.books && p.books.length > 1 ? p.books.map(bname).join(' + ') : p.book ? bname(p.book) : 'No book set yet') + '</span>' +
        (p.list.length ? '<span class="pin-p"><span>' + done + ' of ' + p.list.length + ' lessons</span><i><u style="width:' + pct + '%"></u></i></span>' : '') + '</span><span class="ifc-open" aria-hidden="true"></span></summary>' +
        '<div class="pin-b">' + (p.books && p.books.length > 1 ? '<div class="chips" style="margin-bottom:10px">' + p.books.map(function (x) { return '<button type="button" class="chip' + (x === p.book ? ' on' : '') + '" data-bksel="' + esc(p.c.id) + '" data-b="' + esc(x) + '">📘 ' + esc(bname(x)) + '</button>' + (staff() && x !== p.main ? '<button type="button" class="chip" title="Remove this book from the class" data-bookdrop="' + esc(p.c.id) + '" data-book="' + esc(x) + '" data-have="' + esc((p.c.deckBooks || []).join(',')) + '">✕</button>' : ''); }).join('') + '</div>' : '') + '<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">' +
        (staff() && cont ? '<a class="btn sm" href="' + deckUrl(cont, p.c.id) + '">Continue: ' + esc(cont.unit) + ' ' + esc(cont.title) + ' · slide ' + lp + '</a>' : '') +
        (next ? '<a class="btn ' + (staff() && cont ? 'ghost ' : '') + 'sm" href="' + deckUrl(next, p.c.id) + '">' + (staff() ? next.live ? 'Open next: ' : 'Present next: ' : 'Next: ') + esc(next.unit) + ' ' + esc(next.title) + '</a>' : '') +
        (p.book && cbFor(p.book) ? (cbFor(p.book).ready ? '<a class="btn gold sm" href="#/books/read/' + esc(cbFor(p.book).id) + '">📖 ' + (staff() ? 'Student’s book' : 'Open my coursebook') + '</a>' : '<span class="btn ghost sm off" title="The PDF is not uploaded yet">📖 Coursebook coming soon</span>') : '') +
        '<a class="btn ' + (next ? 'ghost ' : '') + 'sm" href="#/room/' + esc(p.c.id) + '">▶ ' + 'Join online lesson' + '</a>' +
        /* the course booklet from the class panel: students get the worksheets, teachers also get the separate answer keys (director, 25 Dec 2026) */
        MATERIALS.filter(function (m) { return p.book === m.book || (p.books && p.books.indexOf(m.book) >= 0); }).map(function (m) { return matBtn(m.booklet, '📘 ' + m.title.replace(/^IF (General English )?/, '') + ' booklet (PDF)') + (mayKeys(m.book) ? matBtn(m.booklet + '-key', '🔑 Answer keys (PDF)') : ''); }).join('') +
        ownCourse(p.c, p.books) +
        (staff() ? '<button class="btn ghost sm" data-copy="' + esc(location.origin + '/me/#/room/' + p.c.id) + '">🔗 Student link</button>' + bookPick(p.c, p.main) : '') + '</div>' +
        (p.list.length ? '<div class="decks">' + p.list.map(function (d) { var t = p.taught[d.id]; return '<a class="deck' + (t ? ' done' : '') + '" href="' + deckUrl(d, p.c.id) + '"><b>' + (t ? '✓' : esc(d.unit)) + '</b><span>' + (t ? esc(d.unit) + ' · ' : '') + esc(d.title) + '</span><small>' + (t === 'earlier' ? 'Done earlier' : t ? 'Done ' + esc(t.slice(8) + '.' + t.slice(5, 7)) : metBefore(p, d) + deckSize(d)) + '</small></a>'; }).join('') + '</div>' : '<div class="empty">Open any lesson from the library while teaching this class and its book is pinned here.</div>') + labFor(p) +
        '</div></details>';
    }).join('') + '</div>' : '<div class="empty">' + (staff() ? 'No classes are linked to your account yet.' : 'Your class is not linked yet. Ask the school to check your phone number.') + '</div>';
    h += '</div>';
    // the library: two dropdowns (kind of course, book) and a search; changing them redraws only the lesson grid
    var ids = Object.keys(byBook).sort(function (a, b) { return (BOOKS_ORDER.indexOf(a) + 99) % 99 - (BOOKS_ORDER.indexOf(b) + 99) % 99; });
    // kids' lessons are book-based only (director, 18 Dec 2026): the IF Young Learners decks stay only for a class that still has them
    ids = ids.filter(function (b) { return !idx.live[b] || (one && staff() && one.names[b]); }).filter(function (b) { return !/^b-yl-/.test(b) || pinned.some(function (p) { return p.book === b; }); });
    /* Director, 3 Dec 2026: a student's classroom shows their own course only (the class book, or the one course they chose) */
    if (!staff()) { var ownB = pinned.map(function (p) { return p.book; }).filter(Boolean); if (!ownB.length) ownB = mineBooks.filter(function (x) { return byBook[x]; }).slice(0, 1); ids = ids.filter(function (b) { return ownB.indexOf(b) >= 0; }); }
    // the old address of an earlier video book opens the course of its level, with the earlier lessons unfolded; a student whose class uses that book still sees the book itself
    var earlier = false, toCourse = function (b) { var x = staff() && courseOfBook(b); if (x) earlier = true; return x || b; };
    if (staff()) ids = ids.filter(function (b) { return !courseOfBook(b); });
    if (one && staff()) { var GE1 = Object.keys(one.names), at = ids.findIndex(function (b) { return one.names[b]; }); if (at >= 0) { ids = ids.filter(function (b) { return !one.names[b]; }); ids.splice.apply(ids, [at, 0].concat(GE1.filter(function (b) { return byBook[b]; }))); } }   // A0 to C2 in order
    tab = tab && byBook[tab] ? toCourse(tab) : tab;
    var book = tab && byBook[tab] ? tab : (lsGet('ifc:book') && byBook[lsGet('ifc:book')] ? (staff() && courseOfBook(lsGet('ifc:book'))) || lsGet('ifc:book') : ids[0]);
    if (!staff() && ids.indexOf(book) < 0) book = ids[0];
    var booksIn = function (g) { return ids.filter(function (b) { return groupOf(b) === g; }); };
    h += '<div id="seglib"' + (seg === 'lib' ? '' : ' hidden') + '><div class="libbar">' +
      '<label class="dd"><span>Course type</span><select id="libg">' + GROUPS.map(function (g, n) { return booksIn(n).length ? '<option value="' + n + '">' + esc(g[0]) + ' (' + booksIn(n).length + ')</option>' : ''; }).join('') + '</select></label>' +
      '<label class="dd"><span>Book</span><select id="libk"></select></label>' +
      '<label class="dd q"><span>Search</span><input id="libq" type="search" placeholder="Book, unit or title"></label></div>' +
      '<div id="libd"></div></div>';
    var cover = function (b) { var g = groupOf(b); return '<div class="cover3d g' + g + '"><i></i><b>' + esc(bname(b)) + '</b><small>' + esc(GROUPS[g][0]) + '</small></div>'; };
    var deckHTML = function (d, sub) { if (d.live) return '<div class="deck"><b>' + esc(d.unit) + '</b><span>' + esc(d.title) + '</span><small>' + esc(sub || deckSize(d)) + '</small></div>'; return '<a class="deck" href="#/present/' + d.id + '"><b>' + esc(d.unit) + '</b><span>' + esc(d.title) + '</span><small>' + esc(sub || d.slides + (d.min ? ' slides · ' + d.min + ' min' : ' slides') + '') + '</small></a>'; };
    /* The Activity Lab of a course: the earlier video lessons, by unit. They keep their own ids, slides, worksheets and ticks. */
    var showOld = false;
    var labHTML = function (book) {
      if (!one || !staff()) return '';
      var from = Object.keys(one.books).filter(function (k) { return one.books[k] === book; })[0], list = from && byBook[from] || []; if (!list.length) return '';
      var U = function (d) { return parseInt(one.lessons[d.id][0].split('-').pop(), 10); }, pick = function (k) { return list.filter(function (d) { return one.lessons[d.id] && one.lessons[d.id][1] === k; }).sort(function (a, b) { return U(a) - U(b); }); };
      var card = function (d) { var m = one.lessons[d.id]; return '<a class="deck" data-lab="' + m[1] + '" href="#/present/' + d.id + '"><b>U' + U(d) + '</b><span>' + esc(m[2]) + '</span><small>' + esc('Earlier lesson ' + d.unit + ' · ' + d.title + ' · goes with ' + m[0].split('-').pop().toUpperCase()) + '</small></a>'; };
      var K = pick('K'), L = pick('L'), P = pick('R');
      var mats = MATERIALS.filter(function (m) { return m.book === from; }).map(function (m) { return '<div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0">' + matBtn(m.booklet, '📘 Earlier booklet (PDF)') + (mayKeys(m.book) ? matBtn(m.booklet + '-key', '🔑 Earlier answer keys (PDF)') : '') + '</div>'; }).join('');
      return '<section id="gelab" style="margin-top:28px"><h3 style="margin:0 0 4px">Activity Lab</h3><p class="small">Optional activities for each unit. A lesson from the Lab gets its own ✓. It never counts as one of the ' + byBook[book].length + ' lessons of the course.</p>' +
        (L.length ? '<h4 style="margin:14px 0 6px">More to talk about (' + L.length + ')</h4><div class="decks">' + L.map(card).join('') + '</div>' : '') +
        (K.length ? '<h4 style="margin:14px 0 6px">More grammar practice (' + K.length + ')</h4><p class="small">The course teaches this grammar in its own lessons. These are a second look at it.</p><div class="decks">' + K.map(card).join('') + '</div>' : '') +
        // Lessons that repeat the course stay out of the normal pages: only on request, or when somebody comes by the old address of the book
        '<div id="gewas" style="margin-top:16px">' + (earlier || showOld ? '<h4 style="margin:0 0 6px">Earlier video lessons, in their old order (' + list.length + ')</h4><p class="small">' + P.length + ' of them repeat a topic of the course and are marked. They all still open, and classes that use this book keep it.</p>' + mats +
        '<div class="decks">' + list.map(function (d) { return deckHTML(d, one.lessons[d.id] && one.lessons[d.id][1] === 'R' ? 'Repeats ' + one.lessons[d.id][0].split('-').pop().toUpperCase() : ''); }).join('') + '</div>' + (list.some(function (d) { return d.ws; }) ? '<p class="small" style="margin-top:10px"><b>Worksheets (PDF, to print):</b> ' + list.filter(function (d) { return d.ws; }).map(function (d) { return '<a href="#" data-mat="' + d.id + '-worksheet">' + esc(d.unit) + '</a>' + (d.wk && mayKeys(from) ? ' (<a href="#" data-mat="' + d.id + '-key">key</a>)' : ''); }).join(' · ') + '</p>' : '')
          : '<button type="button" class="btn ghost sm" id="geold">Show the earlier book' + (P.length ? ' and ' + P.length + ' repeated lessons' : '') + '</button>') + '</div></section>';
    };
    var drawLib = function () {
      var gS = $('#libg'), kS = $('#libk'), out = $('#libd'), q = $('#libq'); if (!gS) return;
      if (!book) { out.innerHTML = '<div class="empty" style="margin-top:14px">Your course book appears here once your course or class is set. Ask your teacher.</div>'; return; }
      var t = q.value.trim().toLowerCase();
      if (t) {
        var ws = t.split(/\s+/), hit = idx.decks.filter(function (d) { if (!staff() && ids.indexOf(d.book) < 0) return false; if (d.book === 'b-ielts' && byBook['b-ielts'].indexOf(d) < 0) return false; var hay = (bname(d.book) + ' ' + d.unit + ' ' + d.title).toLowerCase(); return ws.every(function (w) { return hay.indexOf(w) >= 0; }); }), again = function (d) { return staff() && one && one.lessons[d.id] && one.lessons[d.id][1] === 'R'; };
        hit = hit.filter(function (d) { return !again(d); }).concat(hit.filter(again)).slice(0, 80);
        out.innerHTML = '<p class="small" style="margin:14px 0 8px">' + hit.length + (hit.length === 80 ? '+' : '') + ' lessons found</p>' + (hit.length ? '<div class="decks">' + hit.map(function (d) { return deckHTML(d, bname(d.book) + (again(d) ? ' · repeats ' + one.lessons[d.id][0].split('-').pop().toUpperCase() : '')); }).join('') + '</div>' : '<div class="empty">Nothing found for “' + esc(q.value) + '”.</div>');
        return tilt();
      }
      if (!idx.live[book]) lsSet('ifc:book', book);
      try { history.replaceState(null, '', '#/classroom/' + book); } catch (e) {}
      out.innerHTML = '<div class="libhead">' + cover(book) + '<div><div class="eyebrow">' + esc(GROUPS[groupOf(book)][0]) + '</div><h2>' + esc(bname(book)) + '</h2><p class="small">' + byBook[book].length + ' lessons · ' + (idx.live[book] ? 'interactive, 60 minutes and up to 90. They open in the online room of a class that has this course' : 'slides open here and are not downloadable') + '</p>' +
        (staff() && COURSEBOOKS[book] ? '<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><a class="btn sm" target="_blank" rel="noopener" href="/a/coursebook/?c=' + book.slice(2) + '">📘 Online coursebook ↗</a><button class="btn ghost sm" id="cbpdf" data-c="' + book.slice(2) + '">⬇ Printable PDF</button><a class="btn ghost sm" target="_blank" rel="noopener" href="/a/block-quest/?course=' + book.slice(2) + '">⛏️ Block Quest</a><a class="btn ghost sm" target="_blank" rel="noopener" href="/live/host/?bank=v-' + book.slice(2) + '">🎮 IF Live</a></div>' : '') + '</div></div>' +
        (REPLACED_BY[book] && byBook[REPLACED_BY[book]] ? '<div class="empty" style="margin:12px 0;text-align:left">These slides and this coursebook are being replaced by <b>' + esc(bname(REPLACED_BY[book])) + '</b> (' + byBook[REPLACED_BY[book]].length + ' lessons ready so far). The course in the IF App stays. <a href="#/classroom/' + REPLACED_BY[book] + '">Open the new lessons →</a></div>' : '') +
        (byBook[book].some(function (d) { return d.ws; }) ? '<div class="empty" style="margin:12px 0;text-align:left">' + MATERIALS.filter(function (m) { return m.book === book; }).map(function (m) { return '<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">' + matBtn(m.booklet, '📘 Student booklet: all ' + byBook[book].filter(function (d) { return d.ws; }).length + ' worksheets (PDF)') + (mayKeys(m.book) ? matBtn(m.booklet + '-key', '🔑 Answer keys, for teachers (PDF)') : '') + '</div>'; }).join('') + '<b>Worksheets (PDF, to print):</b> ' + byBook[book].filter(function (d) { return d.ws; }).map(function (d) { return '<a href="#" data-mat="' + d.id + '-worksheet">' + esc(d.unit + ' ' + d.title) + '</a>' + (d.wk && mayKeys(book) ? ' (<a href="#" data-mat="' + d.id + '-key">answer key</a>)' : ''); }).join(' · ') + '</div>' : '') +
        '<div class="decks">' + byBook[book].map(function (d) { return deckHTML(d); }).join('') + '</div>' + labHTML(book);
      var old = $('#geold'); if (old) old.onclick = function () { showOld = true; drawLib(); };
      wirePdf(); tilt();
    };
    var fillBooks = function () { var g = +$('#libg').value; $('#libk').innerHTML = booksIn(g).map(function (b) { return '<option value="' + b + '"' + (b === book ? ' selected' : '') + '>' + esc(bname(b)) + ' · ' + byBook[b].length + '</option>'; }).join(''); if (groupOf(book) !== g) book = booksIn(g)[0]; };
    // a gentle 3D tilt on the lesson cards (desktop pointer only)
    var tilt = function () { if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      document.querySelectorAll('#seglib .deck, #segcls .deck').forEach(function (c) { c.onmousemove = function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = 'perspective(700px) rotateX(' + (-y * 7) + 'deg) rotateY(' + (x * 9) + 'deg) translateZ(6px)'; }; c.onmouseleave = function () { c.style.transform = ''; }; }); };
    var wirePdf = function () { var cbp = $('#cbpdf'); if (cbp) cbp.onclick = function () { pdfDownload('coursebook-' + cbp.dataset.c); }; };
    setTimeout(function () {
      var gS = $('#libg'); if (!gS) return;
      gS.value = String(groupOf(book)); fillBooks(); drawLib();
      gS.onchange = function () { fillBooks(); drawLib(); };
      $('#libk').onchange = function () { book = this.value; drawLib(); };
      $('#libq').oninput = drawLib;
      var applyCf = function () {
        if (!staff()) return;
        var head = $('#cfhead'), q = $('#ifw-classroom-q'), text = q ? q.value.trim().toLowerCase() : '';
        var offN = allPc.length - onN, show = function (el) { var m = el.dataset.mine === '1', o = el.dataset.online === '1'; if (dirView && (cf === 'mine' ? !m : el.dataset.solo === '1' || (mode === 'online' ? !o : mode === 'offline' ? o : false))) return false; return !text || el.querySelector('summary').textContent.toLowerCase().indexOf(text) >= 0; };
        if (head) head.innerHTML = cf === 'mine'
          ? '<h3 style="margin:24px 0 4px">My classes</h3><p class="small">The classes and individual students you teach yourself. Lessons you present are ticked ✓ for you and for the students.</p>'
          : '<h3 style="margin:24px 0 4px">All IF classes</h3><p class="small">Every class at IF Academy (your own individual students are under My classes only). Online = the class has 💻 Online class switched on in its room.</p>' +
            '<div class="chips" id="cfmode">' + [['all', 'All', allPc.length], ['online', '💻 Online', onN], ['offline', '🏫 Offline', offN]].map(function (x) { return '<button type="button" class="chip' + (mode === x[0] ? ' on' : '') + '" data-mode="' + x[0] + '">' + x[1] + ' <small>' + x[2] + '</small></button>'; }).join('') + '</div>';
        var shown = 0; document.querySelectorAll('#segcls .pin').forEach(function (el) { var v = show(el); el.hidden = !v; if (v) shown++; });
        var em = $('#cfempty'); if (!em) { var pins = $('#segcls .pins'); if (!pins) return; em = document.createElement('div'); em.id = 'cfempty'; em.className = 'empty'; pins.after(em); }
        em.hidden = !!shown; em.textContent = text ? 'No classes match your search.' : !dirView ? 'No classes here.' : cf === 'mine' ? 'No classes are set to you as their teacher yet. In Admin → Classes, set Teacher to Abdoulie.' : mode === 'online' ? 'No class is marked online yet. Open a class room and tick 💻 Online class.' : 'No classes here.';
        var cm = $('#cfmode'); if (cm) cm.onclick = function (e) { var b = e.target.closest('[data-mode]'); if (!b) return; mode = b.dataset.mode; lsSet('ifc:mode', mode); applyCf(); };
      };
      applyCf(); var classSearch = $('#ifw-classroom-q'); if (classSearch) classSearch.oninput = applyCf;
      // closed class tiles tilt gently under the pointer, like the Classes page blocks
      if (window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('#segcls .ifc-tile').forEach(function (el) {
        el.addEventListener('pointermove', function (e) { if (el.open) return; var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.setProperty('--ry', (x * 12) + 'deg'); el.style.setProperty('--rx', (-y * 12) + 'deg'); });
        el.addEventListener('pointerleave', function () { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
        el.addEventListener('toggle', function () { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
      });
      document.querySelectorAll('#seg [data-seg]').forEach(function (b) { b.onclick = function () { var v = b.dataset.seg; lsSet('ifc:seg', v); if (b.dataset.cf) { cf = b.dataset.cf; lsSet('ifc:cf', cf); applyCf(); } document.querySelectorAll('#seg [data-seg]').forEach(function (x) { x.classList.toggle('on', x === b); }); $('#segcls').hidden = v !== 'cls'; $('#seglib').hidden = v !== 'lib'; try { history.replaceState(null, '', v === 'lib' ? '#/classroom/' + book : '#/classroom'); } catch (e) {} tilt(); }; });
      tilt();
    }, 0);
    if (staff()) h += '<h3 style="margin:30px 0 6px">📋 Online lesson records</h3><p class="small">Who joined each online lesson and for how long (counted while the lesson room is open).</p><div class="row" style="gap:8px;margin:8px 0"><input type="month" class="inp sm" id="orm" value="' + new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 7) + '" style="max-width:180px"></div><div id="orl"><span class="spin"></span></div>';
    h += '</div>';
    view.innerHTML = h;
    if (staff()) {
      var nextBox = $('#ifw-next');
      api('teach/today').then(function(data){
        if (!nextBox || !nextBox.isConnected) return;
        var next = (data.lessons || []).filter(function(l){return cl.some(function(c){return c.id===l.classId&&!classClosed(c);}) && /^(open|upcoming|in)$/.test(l.state||'') && !(l.entry && (l.entry.cancelled || l.entry.takenAt)) && (l.state!=='in'||(l.end && data.now && l.date && Date.parse(l.date+'T'+l.end+':00+05:00') > Date.parse(data.now)));}).sort(function(a,b){return String(a.at||a.start).localeCompare(String(b.at||b.start));})[0];
        if(!next) return;
        nextBox.innerHTML='<div><p class="ifw-kicker">Today’s teaching · '+esc(next.start||'')+'</p><h2>'+esc(next.label)+'</h2><p>'+esc([next.end?'Until '+next.end:'',next.room].filter(Boolean).join(' · '))+'</p></div><div class="ifw-next-actions"><a class="btn sm" href="#/room/'+esc(next.classId)+'">Open lesson room</a><a class="btn ghost sm" href="#/class/'+esc(next.classId)+'">Class &amp; register</a></div>';
      }).catch(function(){});
      var loadRec = async function () {
        var box = $('#orl'); if (!box) return; box.innerHTML = '<span class="spin"></span>';
        try {
          var r = await api('classroom/records?month=' + encodeURIComponent($('#orm').value));
          var hh = function (m) { return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };
          box.innerHTML = r.list.length ? '<div class="tscroll"><table class="t orec"><thead><tr><th>Date</th><th>Class</th><th>Teacher</th><th>Students</th><th>Time</th></tr></thead><tbody>' + r.list.map(function (x) {
            var t = x.people.filter(function (p) { return p.staff; }), st = x.people.filter(function (p) { return !p.staff; });
            var who = function (p) { return '<div>' + esc(p.n) + ' <small>' + esc(p.first) + '–' + esc(p.last) + ' · ' + hh(p.mins) + (p.video ? ' · 🎥' : '') + '</small></div>'; };
            var start = x.people.map(function (p) { return p.first; }).sort()[0], end = x.people.map(function (p) { return p.last; }).sort().pop(), lead = t[0] ? t[0].mins : Math.max.apply(null, x.people.map(function (p) { return p.mins; }));
            return '<tr><td>' + esc(x.date.slice(8) + '.' + x.date.slice(5, 7)) + '</td><td>' + esc(x.label) + '</td><td>' + (t.map(who).join('') || '<small>—</small>') + '</td><td>' + (st.map(who).join('') || '<small>no student joined</small>') + '</td><td><b>' + hh(lead) + '</b><br><small>' + esc(start) + '–' + esc(end) + '</small></td></tr>';
          }).join('') + '</tbody></table></div><p class="small" style="margin-top:6px">' + r.list.length + ' online lesson' + (r.list.length === 1 ? '' : 's') + ' · 🎥 = was in the video call</p>' : '<div class="empty">No online lessons recorded this month yet.</div>';
        } catch (e) { box.innerHTML = '<div class="empty">Could not load the records.</div>'; }
      };
      $('#orm').onchange = loadRec; loadRec();
    }
    var cbp = $('#cbpdf'); if (cbp) cbp.onclick = function () { pdfDownload('coursebook-' + cbp.dataset.c); };
    view.querySelectorAll('[data-copy]').forEach(function (b) { b.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy) : Promise.reject()).then(function () { toast('Link copied'); }, function () { prompt('Copy this link', b.dataset.copy); }); }; });
    var setBooks = function (cid, books, msg) { api('classroom/book', { method: 'POST', body: { class: cid, books: books } }).then(function () { toast(msg); route(); }).catch(function () { toast('Could not change the books'); }); };
    view.querySelectorAll('[data-bookadd]').forEach(function (sel) { sel.onclick = function (ev) { ev.stopPropagation(); }; sel.onchange = function () { if (!sel.value) return; setBooks(sel.dataset.bookadd, sel.dataset.have.split(',').filter(Boolean).concat(sel.value), 'Book added — students will see it'); }; });
    view.querySelectorAll('[data-own]').forEach(function (bt) { bt.onclick = function (ev) { ev.preventDefault(); setBooks(bt.dataset.own, bt.dataset.have.split(','), 'Opened for this class: booklet, teacher key and interactive lessons'); }; });
    view.querySelectorAll('[data-bksel]').forEach(function (bt) { bt.onclick = function (ev) { ev.preventDefault(); ev.stopPropagation(); lsSet('ifc:bk:' + bt.dataset.bksel, bt.dataset.b); route(); }; });
    view.querySelectorAll('[data-bookdrop]').forEach(function (bt) { bt.onclick = function (ev) { ev.preventDefault(); ev.stopPropagation(); setBooks(bt.dataset.bookdrop, bt.dataset.have.split(',').filter(function (x) { return x && x !== bt.dataset.book; }), 'Book removed from the class'); }; });
    view.querySelectorAll('[data-bookfor]').forEach(function (sel) { sel.onclick = function (ev) { ev.stopPropagation(); }; sel.onchange = function () { api('classroom/book', { method: 'POST', body: { class: sel.dataset.bookfor, book: sel.value } }).then(function () { toast('Book set — students will see it'); route(); }).catch(function () { toast('Could not change the book'); }); }; });
  }
  function unlockBox() {
    return '<div class="panel" style="max-width:560px;margin-top:24px"><h2>Unlock lesson slides</h2><p class="sub">Slides are stored encrypted. Enter the staff or admin code once and they open for every teacher.</p><form id="uf"><label class="f" for="uc">Staff or admin code</label><input class="inp" id="uc" autocomplete="off" required><button class="btn" style="margin-top:12px">Unlock</button></form></div>';
  }
  async function vPresent(id, cls) {
    setNav('classroom'); if (!role()) return go('#/');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    var idx = await lessonsIndex(), d = idx.decks.filter(function (x) { return x.id === id; })[0];
    // students: their own books, and IF's own lessons from the library (director, 2 Dec 2026: they may look up other materials)
    if (d && !staff() && studentBooks().indexOf(d.book) < 0 && !d.plain) { view.innerHTML = '<div class="row" style="margin-top:18px"><a class="btn ghost sm" href="#/classroom">← IF Online Classroom</a></div><div class="empty" style="margin-top:20px">This lesson belongs to another course. Ask your teacher if you would like to study it.</div>'; return; }
    // a teacher presenting from a class's pinned book: the lesson is ticked as done for that class
    if (d && staff() && cls) api('classroom/deck', { method: 'POST', body: { class: cls, deck: d.id, book: d.book } }).then(function (r) { var b = $('#ptaught'); if (b && !(r && r.other)) b.hidden = false; }).catch(function () {});
    if (!d) { view.innerHTML = '<div class="empty" style="margin-top:30px">This lesson was not found. <a href="#/classroom">Back</a></div>'; return; }
    var key = null; try { key = (d.plain || d.store) ? null : await contentKey(d.k); } catch (e) { key = null; }   // plain: IF's own AI-written slides are not encrypted
    if (!key && !d.plain && !d.store && !staff()) { view.innerHTML = '<div class="row" style="margin-top:18px"><a class="btn ghost sm" href="#/classroom">← IF Online Classroom</a></div><div class="empty" style="margin-top:20px">These slides are not open yet. Please tell your teacher.</div>'; return; }
    if (!key && !d.plain && !d.store && d.k) { view.innerHTML = '<div class="row" style="margin-top:18px"><a class="btn ghost sm" href="#/classroom">← IF Online Classroom</a></div><div class="empty" style="margin-top:20px">These slides need their key in Netlify (' + esc(d.k === 'bk' ? 'BOOKS' : d.k.toUpperCase()) + '_KEY). Please tell the director.</div>'; return; }
    if (!key && !d.plain && !d.store) {
      view.innerHTML = '<div class="row" style="margin-top:18px"><a class="btn ghost sm" href="#/classroom">← IF Online Classroom</a></div>' + unlockBox();
      $('#uf').onsubmit = async function (ev) { ev.preventDefault(); try { await api('materials/unlock', { method: 'POST', body: { code: $('#uc').value } }); CKEYS = {}; toast('Slides unlocked'); vPresent(id); } catch (e) { err(ev.target, 'That code did not work.'); } };
      return;
    }
    var bk = bookOf(d.book);
    view.innerHTML = '<div class="pres" id="pres"><div class="pvbar"><a class="btn ghost sm" href="#/classroom' + (cls ? '' : '/' + d.book) + '">← Lessons</a><div class="ptitle"><small>' + esc(bk ? bk.title : '') + ' · ' + esc(d.unit) + '</small><b>' + esc(d.title) + '</b></div>' +
      '<span class="spacer"></span>' + (staff() && cls ? '<button class="btn ghost sm" id="ptaught" hidden title="Remove the ✓ for this class">✓ Done with this class · undo</button>' : '') + '<button class="btn ghost sm" id="pg" title="All slides (G)">Slides</button><button class="btn ghost sm" id="pf" title="Full screen (F)">' + (staff() ? 'Present' : 'Full screen') + ' ⛶</button></div>' + stageHtml(d) + '</div>';
    var pt = $('#ptaught'); if (pt) pt.onclick = function () { api('classroom/deck', { method: 'POST', body: { class: cls, deck: d.id, undo: true } }).then(function () { pt.hidden = true; toast('Unticked for this class'); }).catch(function () { toast('Could not save'); }); };
    var cpos = 0; if (staff() && cls) { try { var cr = (await api('classroom')).classes.filter(function (x) { return x.id === cls; })[0]; cpos = cr && cr.pos ? +cr.pos[id] || 0 : 0; } catch (e) {} }
    var savePos = function (n) { if (staff() && cls) queuePos(cls, id, n); };
    await mountDeck(d, key, { start: cpos || +(lsGet(posKey(id, cls)) || 1), posKey: posKey(id, cls), onMove: function (n) { savePos(n); } });
    if (cpos > 1) toast('Opened at slide ' + cpos + ', where this class stopped');
    audioQR(d); ifgeMedia(d);
  }
  /* KET and PET (IF's own courses): the unit's listening as audio with a link and a QR code (/listen/<deck>/), like the
     Linguahouse audio links. A "🎧" button on the slide toolbar shows the QR big, so students scan it from the board. */
  function audioQR(d) {
    fetch('/listen/index.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (ix) {
      // a deck can have more than one listening (lid = deck, or deck-slide): the one at or before the current slide
      var all = Object.keys(ix).map(function (k) { return Object.assign({ lid: k }, ix[k]); }).filter(function (x) { return (x.deck || x.lid) === d.id; }).sort(function (a, b) { return (a.slide || 0) - (b.slide || 0); });
      var bar = document.querySelector('#pst .ptools'); if (!all.length || !bar || bar.querySelector('[data-aqr]')) return;
      var curSlide = function () { var k = ($('#pk') || {}).textContent || ''; return parseInt(k, 10) || 1; };
      var b = document.createElement('button'); b.dataset.aqr = 1; b.title = 'Listening: audio, link and QR code'; b.textContent = '🎧';
      bar.insertBefore(b, bar.children[1]);
      b.onclick = function (e) {
        e.stopPropagation(); var pst = $('#pst'), old = pst.querySelector('.aqr'); if (old) return old.remove();
        var L = all.filter(function (x) { return (x.slide || 0) <= curSlide(); }).pop() || all[0];
        var m = document.createElement('div'); m.className = 'aqr';
        m.innerHTML = '<div class="aqr-in"><button class="aqr-x" aria-label="Close">×</button><div class="eyebrow">Listening · scan to play</div><h3>' + esc(L.title) + '</h3>' +
          '<img src="/listen/qr/' + esc(L.lid) + '.svg" alt="QR code"><p><a href="' + esc(L.url) + '" target="_blank" rel="noopener">' + esc(L.url.replace('https://', '')) + '</a></p>' +
          '<audio controls preload="none" src="/listen/audio/' + esc(L.lid) + '.mp3"></audio></div>';
        m.onclick = function (ev) { if (ev.target === m || ev.target.classList.contains('aqr-x')) m.remove(); ev.stopPropagation(); };
        pst.appendChild(m);
      };
    }).catch(function () {});
  }
  /* IF General English C1 (director, 12 Dec 2026): each lesson's YouTube video and BBC podcast play right here in the
     app, and a lesson opens with Duolingo-style flashcards of its key words. Data: /lessons/ifge-media.json, built from
     the decks (video and podcast slides, MP3 links from the BBC pages, the key words). Nothing is copied: a cleared
     film or podcast plays here in the official player, the rest opens on the publisher's own page. */
  var IFGE = null;
  function ifgeMedia(d) {
    if (!d || !/^(ifge|pet-teens|ge)-/.test(d.id)) return;   // also IF PET Teens B1+ (13 Dec 2026) and the IF General English A1–C2 listening (19 Dec 2026)
    var get = function (f) { return fetch(f + '?v=' + (d.v || 1) + 'm').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); };
    (IFGE ? Promise.resolve(IFGE) : Promise.all([get('/lessons/ifge-media.json'), get('/lessons/ge-media.json')]).then(function (x) { return Object.assign({}, x[1], x[0]); })).then(function (ix) {
      IFGE = ix; var M = ix[d.id], pst = $('#pst'), bar = pst && pst.querySelector('.ptools'); if (!M || !pst || pst.querySelector('.ifchip')) return;
      var cur = function () { return parseInt((($('#pk') || {}).textContent || ''), 10) || 1; };
      if (bar && !bar.querySelector('[data-ifge]')) {
        var tb = function (t, label, title, fn) { var b = document.createElement('button'); b.dataset.ifge = t; b.title = title; b.textContent = label; b.onclick = function (e) { e.stopPropagation(); fn(); }; bar.insertBefore(b, bar.children[1]); };
        if (M.podcast) tb('pod', '🎧', M.podcast.ok ? 'Play the podcast here' : 'Open the podcast page', function () { ifgePod(pst, M.podcast); });
        if (M.video) tb('vid', '▶', M.video.ok ? 'Play the video here' : 'Watch on YouTube', function () { ifgeVideo(pst, M.video); });
        if (M.words && M.words.length) tb('fc', '🃏', 'Key words: flashcards', function () { ifgeCards(pst, d, M.words); });
      }
      // on the slides with the QR codes: a button to play it here instead of scanning
      var chip = document.createElement('button'); chip.className = 'ifchip'; chip.hidden = true; pst.appendChild(chip);
      function sync() {
        var n = cur(), a = null;
        if (M.video && M.video.slides.indexOf(n) >= 0) a = [M.video.ok ? '▶ Play the video here' : '▶ Watch on YouTube', function () { ifgeVideo(pst, M.video); }];
        else if (M.podcast && M.podcast.slides.indexOf(n) >= 0) a = [M.podcast.ok ? '🎧 Play the podcast here' : '🎧 Listen on the BBC page', function () { ifgePod(pst, M.podcast); }];
        else if (M.article && M.article.slides.indexOf(n) >= 0) a = ['📰 Open the article', function () { window.open(M.article.url, '_blank', 'noopener'); }];
        chip.hidden = !a; if (a) { chip.textContent = a[0]; chip.onclick = function (e) { e.stopPropagation(); a[1](); }; }
      }
      var pk = $('#pk'); if (pk && window.MutationObserver) new MutationObserver(sync).observe(pk, { childList: true, characterData: true, subtree: true }); sync();
      // the first time a lesson is opened on this screen: offer the words before slide 1
      if (M.words && M.words.length && cur() <= 1 && !lsGet('ifc:fc:' + d.id)) {
        var inv = document.createElement('div'); inv.className = 'ifinv';
        inv.innerHTML = '<div><b>Start with the ' + M.words.length + ' key words</b><small>Flashcards and a quick check · about 3 minutes</small></div><button class="duo-btn" data-go>Start</button><button class="ifinv-x" data-no>Later</button>';
        inv.onclick = function (e) { e.stopPropagation(); if (e.target.closest('[data-go]')) { inv.remove(); ifgeCards(pst, d, M.words); } else if (e.target.closest('[data-no]')) inv.remove(); };
        pst.appendChild(inv);
      }
    }).catch(function () {});
  }
  /* A button under every QR code on the slides (director, 24 Dec 2026: "so the teacher presenting can click to play instead of
     scanning"). The slides are pictures, so the button and the code are links drawn over them, in an SVG that grows and turns with
     the slide. Data: /lessons/qr-links.json (tools/slides/qr-links.py): {deck: {slide: [[url, kind, code box, button box]]}}.
     IF's own recordings and cleared films and podcasts open in the player on the slide; everything else opens in a new tab. */
  var QRL = null, QRT = { play: 'Click to play', audio: 'Click to listen', video: 'Click to watch', read: 'Click to read', cards: 'Open the flashcards', game: 'Click to play' };
  function qrLinks(d) {
    var box = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), D = null, now = 0, cv = $('#pc');
    if (!cv) return function () {};   // the slides were closed or replaced while they were loading
    box.setAttribute('class', 'qrl'); box.setAttribute('viewBox', '0 0 1600 ' + Math.round(1600 * d.h / d.w)); cv.parentNode.insertBefore(box, cv.nextSibling);   // under the pen layer
    function draw() {
      box.innerHTML = ((D || {})[now] || []).map(function (q) {
        var c = q[2], b = q[3], t = QRT[q[1]] || QRT.play, fs = Math.min(24, b[3] * .48, b[2] / (t.length * .56 + 2)), tw = t.length * fs * .53, x = b[0] + (b[2] - tw - fs * 1.1) / 2, y = b[1] + b[3] / 2;
        return '<a href="' + esc(q[0]) + '" target="_blank" rel="noopener" aria-label="' + esc(t) + '"><rect class="qrc" x="' + c[0] + '" y="' + c[1] + '" width="' + c[2] + '" height="' + c[3] + '"/>' +
          '<rect class="qrb" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" rx="' + b[3] / 2 + '"/>' +
          '<path d="M' + x + ' ' + (y - fs * .42) + 'l' + fs * .75 + ' ' + fs * .42 + 'l' + -fs * .75 + ' ' + fs * .42 + 'z"/><text x="' + (x + fs * 1.1) + '" y="' + (y + fs * .35) + '" font-size="' + fs + '" textLength="' + tw + '" lengthAdjust="spacingAndGlyphs">' + esc(t) + '</text></a>';
      }).join('');
    }
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.stopPropagation(); });   // Enter on the button plays, it does not turn the slide
    box.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return; e.stopPropagation();
      var pst = $('#pst'), u = a.getAttribute('href'), own = /^https:\/\/intellectfirst\.com\/listen\/([^\/]+)/.exec(u), yt = /youtube\.com\/watch\?v=([\w-]+)/.exec(u), chip = pst.querySelector('.ifchip');
      if (own) { e.preventDefault(); ifgePod(pst, { ok: 1, title: d.title || 'Listening', src: 'IF Academy · Listening', mp3: '/listen/audio/' + own[1] + '.mp3', page: u, pageT: 'Open the listening page' }); }
      else {   // a film or podcast that may play here opens in the player on the slide; everything else opens on the publisher's own page
        var W = (IFGE || {})[d.id] || {}, md = yt ? W.video : W.podcast;
        if (md && md.ok && chip && !chip.hidden) { e.preventDefault(); chip.click(); }
      }
    });
    (QRL ? Promise.resolve(QRL) : fetch('/lessons/qr-links.json?v=20270101m').then(function (r) { return r.ok ? r.json() : {}; })).then(function (x) { QRL = x; D = x[d.id] || null; draw(); }).catch(function () {});
    return function (n) { if (n !== now) { now = n; draw(); } };
  }
  // an overlay on the slide; while it is open the arrow keys and Enter belong to it, not to the slides
  function ifgeLayer(pst, cls, html, keys) {
    var old = pst.querySelector('.ifov'); if (old && old._close) old._close();
    var m = document.createElement('div'); m.className = 'ifov ' + cls + (pst.clientHeight < 460 ? ' fix' : ''); m.innerHTML = html;   // a phone or a small window: the whole screen, not the small slide
    function kd(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (keys) keys(e); e.stopImmediatePropagation(); if (/^(Arrow|Page| |Enter|Backspace|Home|End)/.test(e.key) || e.key === ' ') e.preventDefault(); }
    function close() { removeEventListener('keydown', kd, true); var v = m.querySelector('iframe'); if (v) v.src = 'about:blank'; var a = m.querySelector('audio'); if (a) a.pause(); m.remove(); }
    m._close = close; addEventListener('keydown', kd, true);
    m.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === m || e.target.closest('[data-x]')) close(); });
    ['pointerdown', 'touchstart', 'touchend'].forEach(function (ev) { m.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); });
    pst.appendChild(m); return m;
  }
  /* Rights rule (director, 30 Dec 2026): only an item marked ok in the data (public domain or an open licence, checked in the media
     register) plays inside the slides. Everything else opens on the publisher's own page in a new tab. cl: the cleared parts, [[start, end], …] in seconds. */
  function ifgePart(x) { var f = function (n) { return Math.floor(n / 60) + ':' + ('0' + n % 60).slice(-2); }; return (x.cl || []).map(function (p) { return f(p[0]) + '–' + f(p[1]); }); }
  function ifgeEmb(V, i) { var p = (V.cl || [])[i] || [0, 0]; return 'https://www.youtube-nocookie.com/embed/' + V.yt + '?autoplay=1&rel=0&modestbranding=1&playsinline=1' + (p[0] ? '&start=' + p[0] : '') + (p[1] ? '&end=' + p[1] : ''); }
  function ifgeVideo(pst, V) {
    if (!V.ok) { window.open('https://www.youtube.com/watch?v=' + V.yt, '_blank', 'noopener'); return; }
    var ps = ifgePart(V), m = ifgeLayer(pst, 'ifvid', '<div class="ifbox"><div class="ifhd"><span>▶ ' + esc(V.title) + '<small>' + esc((V.src || 'YouTube') + (ps.length === 1 ? ' · ' + ps[0] : '')) + '</small></span><a href="https://www.youtube.com/watch?v=' + esc(V.yt) + '" target="_blank" rel="noopener">Open on YouTube</a>' + (V.more ? '<a href="' + esc(V.more.url) + '" target="_blank" rel="noopener" title="' + esc('“' + V.more.t + '” · ' + V.more.by + ' · opens on YouTube') + '">TED talk</a>' : '') + '<button class="ifx" data-x aria-label="Close">×</button></div>' +
      '<div class="ifframe"><iframe src="' + esc(ifgeEmb(V, 0)) + '" title="' + esc(V.title) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>' +
      (ps.length > 1 ? '<div class="ifspd">' + ps.map(function (t, i) { return '<button data-p="' + i + '"' + (i ? '' : ' class="on"') + '>Part ' + (i + 1) + ' · ' + t + '</button>'; }).join('') + '</div>' : '') + '</div>');
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b) return; m.querySelector('iframe').src = ifgeEmb(V, +b.dataset.p); m.querySelectorAll('[data-p]').forEach(function (x) { x.classList.toggle('on', x === b); }); });
  }
  function ifgePod(pst, P) {
    if (!P.ok) { window.open(P.page, '_blank', 'noopener'); return; }
    var ps = ifgePart(P), m = ifgeLayer(pst, 'ifpod', '<div class="ifbox"><div class="ifhd"><span>🎧 ' + esc(P.title) + '<small>' + esc((P.src || 'Podcast') + (ps.length === 1 ? ' · ' + ps[0] : '')) + '</small></span><button class="ifx" data-x aria-label="Close">×</button></div>' +
      (P.mp3 ? '<audio controls autoplay preload="auto" src="' + esc(P.mp3 + (P.cl ? '#t=' + P.cl[0].join(',') : '')) + '"></audio><div class="ifspd">Speed <button data-r="0.8">0.8×</button><button data-r="1" class="on">1×</button><button data-r="1.2">1.2×</button><button data-b>↺ 10 s</button></div>' +
        (ps.length > 1 ? '<div class="ifspd">' + ps.map(function (t, i) { return '<button data-p="' + i + '"' + (i ? '' : ' class="on"') + '>Part ' + (i + 1) + ' · ' + t + '</button>'; }).join('') + '</div>' : '')
        : '<p class="ifnote">This episode has no download on the BBC site. Play it on the BBC page:</p>') +
      '<p class="ifnote"><a href="' + esc(P.page) + '" target="_blank" rel="noopener">' + esc(P.pageT || 'The page of this episode') + '</a></p></div>',
      function (e) { var a = m && m.querySelector('audio'); if (!a) return; if (e.key === ' ') { if (a.paused) a.play(); else a.pause(); } else if (e.key === 'ArrowLeft') a.currentTime = Math.max(0, a.currentTime - 10); else if (e.key === 'ArrowRight') a.currentTime += 10; });
    m.addEventListener('click', function (e) {
      var a = m.querySelector('audio'), b = e.target.closest('button'); if (!a || !b) return;
      if (b.dataset.r) { a.playbackRate = +b.dataset.r; m.querySelectorAll('[data-r]').forEach(function (x) { x.classList.toggle('on', x === b); }); }
      if (b.dataset.p) { var sp = a.playbackRate; a.src = P.mp3 + '#t=' + P.cl[+b.dataset.p].join(','); a.playbackRate = sp; a.play(); m.querySelectorAll('[data-p]').forEach(function (x) { x.classList.toggle('on', x === b); }); }
      if (b.hasAttribute('data-b')) a.currentTime = Math.max(0, a.currentTime - 10);
    });
  }
  /* Duolingo-style key words: first every card (word, then tap to see the meaning), then a check: for each meaning
     choose the word from three. A wrong answer comes back at the end. Progress bar, green and red answer bars. */
  function ifgeCards(pst, d, W) {
    var words = W.map(function (w) { return { w: w[0], m: w[1] }; }), N = words.length;
    var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    var queue = words.map(function (x) { return { k: 'learn', x: x }; }).concat(shuffle(words).map(function (x) { return { k: 'check', x: x } })), total = queue.length, doneN = 0, right = 0, tries = 0, pick = null, state = 'ask';
    var m = ifgeLayer(pst, 'duo', '<div class="duo-top"><button class="duo-x" data-x aria-label="Close">×</button><div class="duo-bar"><i></i></div></div><div class="duo-body"></div><div class="duo-foot"></div>', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { var b = m.querySelector('.duo-foot .duo-btn:not([disabled])'); if (b) b.click(); }
      var n = parseInt(e.key, 10); if (n >= 1 && n <= 3) { var t = m.querySelectorAll('.duo-opt')[n - 1]; if (t) t.click(); }
    });
    var body = m.querySelector('.duo-body'), foot = m.querySelector('.duo-foot'), barI = m.querySelector('.duo-bar i');
    function prog() { barI.style.width = Math.round(100 * doneN / total) + '%'; }
    function next() {
      prog(); var q = queue.shift(); foot.className = 'duo-foot'; pick = null;
      if (!q) return finish();
      if (q.k === 'learn') {
        body.innerHTML = '<div class="duo-h">New word</div><button class="duo-card" title="Tap to turn"><span class="duo-w">' + esc(q.x.w) + '</span><span class="duo-m" hidden>' + esc(q.x.m) + '</span><small>Tap the card to see the meaning</small></button>';
        foot.innerHTML = '<button class="duo-btn">Continue</button>';
        var card = body.querySelector('.duo-card'), btn = foot.querySelector('.duo-btn');
        card.onclick = function () { var mm = card.querySelector('.duo-m'), on = mm.hidden; mm.hidden = !on; card.classList.toggle('flip', on); card.querySelector('small').textContent = on ? 'Say the word aloud, then continue' : 'Tap the card to see the meaning'; };
        // Continue (or Enter) on a new card: first show the meaning, then move on
        btn.onclick = function () { if (card.querySelector('.duo-m').hidden) return card.click(); doneN++; next(); };
        return;
      }
      var others = shuffle(words.filter(function (x) { return x !== q.x; })).slice(0, 2), opts = shuffle([q.x].concat(others));
      body.innerHTML = '<div class="duo-h">Which word means…</div><div class="duo-q">' + esc(q.x.m) + '</div><div class="duo-opts">' + opts.map(function (o, i) { return '<button class="duo-opt" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd>' + esc(o.w) + '</button>'; }).join('') + '</div>';
      foot.innerHTML = '<button class="duo-btn" disabled>Check</button>'; state = 'ask';
      var btn2 = foot.querySelector('.duo-btn');
      body.querySelectorAll('.duo-opt').forEach(function (b) { b.onclick = function () { if (state !== 'ask') return; pick = opts[+b.dataset.i]; body.querySelectorAll('.duo-opt').forEach(function (x) { x.classList.toggle('sel', x === b); }); btn2.disabled = false; }; });
      btn2.onclick = function () {
        if (state === 'ask') {
          if (!pick) return; state = 'done'; tries++; var ok = pick === q.x;
          body.querySelectorAll('.duo-opt').forEach(function (b) { var o = opts[+b.dataset.i]; if (o === q.x) b.classList.add('ok'); else if (o === pick) b.classList.add('bad'); b.disabled = true; });
          if (ok) { right++; doneN++; } else { queue.push({ k: 'check', x: q.x }); total++; doneN++; }
          foot.className = 'duo-foot ' + (ok ? 'good' : 'wrong');
          foot.innerHTML = '<div class="duo-fb"><b>' + (ok ? ['Nice!', 'Correct!', 'Great job!', 'Excellent!'][right % 4] : 'Correct answer:') + '</b>' + (ok ? '' : '<span>' + esc(q.x.w) + '</span>') + '</div><button class="duo-btn">Continue</button>';
          foot.querySelector('.duo-btn').onclick = next; prog();
        }
      };
    }
    function finish() {
      lsSet('ifc:fc:' + d.id, String(Date.now()));
      var acc = tries ? Math.round(100 * N / tries) : 100;
      body.innerHTML = '<div class="duo-end"><div class="duo-badge">✓</div><h3>Lesson words complete!</h3><div class="duo-stats"><div><small>Words</small><b>' + N + '</b></div><div><small>Accuracy</small><b>' + Math.min(100, acc) + '%</b></div><div><small>Checks</small><b>' + tries + '</b></div></div></div>';
      foot.className = 'duo-foot'; foot.innerHTML = '<button class="duo-btn">Start the lesson</button>'; foot.querySelector('.duo-btn').onclick = function () { m._close(); };
      barI.style.width = '100%';
    }
    next();
  }
  function stageHtml(d) {
    return '<div class="pstage" id="pst"><div class="pcw"><div class="pzi"><canvas id="pc" width="' + d.w + '" height="' + d.h + '"></canvas><canvas id="pdr" width="' + d.w + '" height="' + d.h + '"></canvas></div></div><button class="pnav l" id="pp" aria-label="Previous">‹</button><button class="pnav r" id="pn" aria-label="Next">›</button><div class="pcount" id="pk"></div></div>' +
      '<div class="pgrid" id="pgd" hidden>' + Array.from({ length: d.slides }, function (_, i) { return '<button data-go="' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('') + '</div>';
  }
  /* Zoom on the slides (director, 29 Dec 2026): everybody makes the slide larger for themselves: two fingers, the + and - buttons,
     Ctrl and the wheel, or the keys + - 0. It is never sent, and it stays when the teacher goes to another slide or clicks.
     Slide, arrows, pen, pointer and links are one layer, so everything stays where it belongs. A drag moves the enlarged slide. */
  function slideZoom(pst, o) {
    var box = pst.querySelector('.pcw'), inn = pst.querySelector('.pzi'); if (!box || !inn) return null;
    var z = 1, told = 1, x = 0, y = 0, dead = 0, pin = null, pan = null, L = [1, 1.25, 1.5, 2, 2.5, 3], me = {};
    var sv = function (d) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    var ui = document.createElement('div'); ui.className = 'pzm'; ui.setAttribute('role', 'group'); ui.setAttribute('aria-label', 'Slide size, only on your screen');
    ui.innerHTML = '<button type="button" data-z="-" aria-label="Smaller">' + sv('M6 12h12') + '</button><button type="button" data-z="0"></button><button type="button" data-z="+" aria-label="Larger">' + sv('M12 6v12M6 12h12') + '</button><span role="status" aria-live="polite"></span>';
    pst.appendChild(ui);
    function rot() { return !!pst.closest('.rot'); }
    function size() { return [box.clientWidth, box.clientHeight]; }
    /* a point of the glass in the slide area's own units, also when the page is turned sideways */
    function pt(cx, cy) { var r = box.getBoundingClientRect(); return rot() ? [cy - r.top, r.right - cx] : [cx - r.left, cy - r.top]; }
    function draw(say) {
      var s = size(); var full = inn.offsetHeight * z; x = Math.min(0, Math.max(s[0] * (1 - z), x)); y = full <= s[1] ? (s[1] - full) / 2 : Math.min(0, Math.max(s[1] - full, y)); if (z === 1) x = y = 0;   // the room can give an enlarged slide more height than its own (a phone held upright)
      inn.style.transform = z === 1 ? '' : 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')'; if (pst.classList.contains('zoomed') !== (z !== 1)) pst.classList.toggle('zoomed', z !== 1); if (z !== told) { told = z; pst.dispatchEvent(new CustomEvent('slidezoom', { bubbles: true, detail: z })); }
      var t = Math.round(z * 100) + '%', b = ui.children; b[0].disabled = z === 1; b[2].disabled = z === 3; b[1].innerHTML = '<b>' + t + '</b>' + (z === 1 ? '' : sv('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5')); b[1].setAttribute('aria-label', 'Fit to the screen. Now ' + t); if (say) b[3].textContent = 'Size ' + t;
    }
    function to(n, px, py, say) { n = Math.max(1, Math.min(3, n)); if (Math.abs(n - 1) < .03) n = 1; var s = size(); if (px == null) { px = s[0] / 2; py = s[1] / 2; } x = px - (px - x) * n / z; y = py - (py - y) * n / z; z = n; draw(say); }
    function step(d) { to(d ? d > 0 ? L.filter(function (q) { return q > z + .02; })[0] || 3 : L.filter(function (q) { return q < z - .02; }).pop() || 1 : 1, null, null, true); }
    ui.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest('button'); if (!b || b.disabled) return; step({ '-': -1, '+': 1 }[b.dataset.z] || 0); if (b.disabled) ui.children[1].focus(); });
    function drawing() { return pst.classList.contains('inking'); }
    function two(e) { var a = pt(e.touches[0].clientX, e.touches[0].clientY), b = pt(e.touches[1].clientX, e.touches[1].clientY); return [Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    box.addEventListener('touchstart', function (e) { if (drawing()) return; if (e.touches.length === 2) { var t = two(e); pin = { d: t[0], z: z, x: t[1], y: t[2] }; pan = null; dead = Date.now(); } else if (e.touches.length === 1 && z > 1) pan = { p: pt(e.touches[0].clientX, e.touches[0].clientY), on: false }; }, { passive: true });
    box.addEventListener('touchmove', function (e) {
      if (pin && e.touches.length === 2) { if (e.cancelable) e.preventDefault(); var t = two(e); x += t[1] - pin.x; y += t[2] - pin.y; pin.x = t[1]; pin.y = t[2]; to(pin.z * t[0] / pin.d, t[1], t[2]); dead = Date.now(); }
      else if (pan && e.touches.length === 1) { if (e.cancelable) e.preventDefault(); move(pt(e.touches[0].clientX, e.touches[0].clientY)); }
    }, { passive: false });
    function move(p) { if (!pan.on && Math.hypot(p[0] - pan.p[0], p[1] - pan.p[1]) < 6) return; pan.on = true; dead = Date.now(); x += p[0] - pan.p[0]; y += p[1] - pan.p[1]; pan.p = p; draw(); }
    ['touchend', 'touchcancel'].forEach(function (ev) { box.addEventListener(ev, function (e) { if (pin && e.touches.length < 2) { pin = null; dead = Date.now(); ui.children[3].textContent = 'Size ' + Math.round(z * 100) + '%'; } if (!e.touches.length) pan = null; }); });
    box.addEventListener('mousedown', function (e) { if (z === 1 || e.button || drawing()) return; pan = { p: pt(e.clientX, e.clientY), on: false }; e.preventDefault(); });
    function mm(e) { if (pan && !pin) move(pt(e.clientX, e.clientY)); } function mu() { if (pan && pan.on) dead = Date.now(); pan = null; }
    addEventListener('mousemove', mm); addEventListener('mouseup', mu);
    box.addEventListener('wheel', function (e) { if (!e.ctrlKey) return; e.preventDefault(); var p = pt(e.clientX, e.clientY); to(z * Math.exp(-Math.max(-40, Math.min(40, e.deltaY)) / 120), p[0], p[1]); }, { passive: false });
    box.addEventListener('click', function (e) { if (Date.now() - dead < 350) { e.preventDefault(); e.stopPropagation(); } }, true);   // the end of a drag or of two fingers is not a click on the slide
    function key(e) {
      if (!pst.isConnected) return removeEventListener('keydown', key, true);
      if (e.ctrlKey || e.metaKey || e.altKey || !pst.offsetWidth || e.target.closest && e.target.closest('input,textarea,select,[contenteditable],[role=separator],.cv')) return;
      if (e.key === '+' || e.key === '=') step(1); else if (e.key === '-' || e.key === '_') step(-1); else if (e.key === '0') step(0);
      else if (z > 1 && /^Arrow/.test(e.key) && (o.arrows || e.shiftKey)) { x += { ArrowLeft: 70, ArrowRight: -70 }[e.key] || 0; y += { ArrowUp: 70, ArrowDown: -70 }[e.key] || 0; draw(); } else return;   // the teacher's arrow keys change the slide; with Shift they move an enlarged one
      e.preventDefault(); e.stopPropagation();
    }
    addEventListener('keydown', key, true);
    var ro = window.ResizeObserver ? new ResizeObserver(function () { draw(); }) : null; if (ro) ro.observe(box);
    me.on = function () { return z > 1 || !!pin || Date.now() - dead < 350; }; me.stop = function () { removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); removeEventListener('keydown', key, true); if (ro) ro.disconnect(); ui.remove(); };
    draw(); return me;
  }
  /* Pen and whiteboard on the slides (director, 29 Nov 2026): a toolbar on the slide with full screen, pen, highlighter,
     eraser, colours, clear and a blank whiteboard. What is drawn stays with its slide while the teacher moves around
     the lesson (kept only on this screen, not saved, not sent to students). Keys: P pen, H highlighter, E eraser,
     B whiteboard, C clear, Esc back to clicking through the slides. */
  function inkLayer(d, pst, fsEl, cur, o) {
    o = o || {};
    var dr = document.getElementById('pdr'), cv = document.getElementById('pc'); if (!dr || !pst) return null;
    var g = dr.getContext('2d'), pages = {}, tool = '', col = '#d62828', drawing = null, me = { page: 0, board: false };
    var COLS = [['#d62828', 'Red'], ['#0b1f3a', 'Navy'], ['#1f8a4c', 'Green'], ['#1f6feb', 'Blue'], ['#c9a24a', 'Gold']], U = d.w / 1440;
    /* live lessons: the teacher's strokes go to the students (o.emit); a student's layer only shows them (o.view) */
    var emit = o.emit || null, sid = null, pend = [], ftm = 0, snapT = 0;
    function flush() { ftm = 0; if (!emit || !drawing || !pend.length) return; emit({ op: 'seg', p: key(), id: sid, t: drawing.t, c: drawing.c, w: Math.round(drawing.w), pts: pend }); pend = []; }
    function snap(k) { if (!emit || o.student) return; clearTimeout(snapT); snapT = setTimeout(function () { var m = { op: 'page', p: k, s: (pages[k] || []).map(function (x) { return { t: x.t, c: x.c, w: Math.round(x.w), pts: x.pts }; }) }; if (JSON.stringify(m).length < 60000) emit(m); }, 700); }
    var bar = document.createElement('div'); bar.className = 'ptools' + (o.view && !o.student ? ' view' : '') + (o.student ? ' stu' : '');
    bar.innerHTML = '<button data-t="fs" title="Full screen (F)">⛶</button><span class="psep"></span>' +
      '<button data-t="pen" title="Pen (P)">✏️</button><button data-t="hl" title="Highlighter (H)">🖍️</button><button data-t="er" title="Eraser (E)">🧽</button>' +
      COLS.map(function (c) { return '<button class="pcol" data-c="' + c[0] + '" title="' + c[1] + '" style="--c:' + c[0] + '"></button>'; }).join('') +
      '<button data-t="clr" title="Clear this page (C)">🗑</button><span class="psep"></span><button data-t="board" title="Whiteboard (B)">⬜ Board</button>' +
      (o.live ? '<span class="psep"></span><button data-t="allow" class="pallow" title="Let students draw on the slide">✋ Students draw</button>' : '');
    if (o.view && !o.student) bar.innerHTML = '';
    // a student whom the teacher lets draw: pen, highlighter, eraser and colours only (no clear, no whiteboard)
    if (o.student) { bar.innerHTML = '<span class="plbl">✏️ You can draw</span><button data-t="pen" title="Pen">✏️</button><button data-t="hl" title="Highlighter">🖍️</button><button data-t="er" title="Eraser">🧽</button>' + COLS.map(function (c) { return '<button class="pcol" data-c="' + c[0] + '" title="' + c[1] + '" style="--c:' + c[0] + '"></button>'; }).join(''); bar.hidden = true; }
    pst.appendChild(bar);
    function key() { return me.board ? 'board' : String(me.page); }
    function list() { return pages[key()] || (pages[key()] = []); }
    function stroke(st) {
      var p = st.pts; if (!p.length) return;
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      g.globalCompositeOperation = st.t === 'er' ? 'destination-out' : 'source-over';
      g.globalAlpha = st.t === 'hl' ? 0.32 : 1; g.strokeStyle = st.c; g.lineWidth = st.w;
      g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); if (p.length === 1) g.lineTo(p[0][0] + 0.1, p[0][1]);
      g.stroke(); g.restore();
    }
    function redraw() {
      g.clearRect(0, 0, d.w, d.h);
      if (me.board) { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, d.w, d.h); g.strokeStyle = 'rgba(11,31,58,.06)'; g.lineWidth = 2 * U; for (var y = 60 * U; y < d.h; y += 60 * U) { g.beginPath(); g.moveTo(0, y); g.lineTo(d.w, y); g.stroke(); } }
      list().forEach(stroke);
    }
    function ui() {
      pst.classList.toggle('inking', !!tool); pst.classList.toggle('boarding', me.board);
      bar.querySelectorAll('[data-t]').forEach(function (b) { b.classList.toggle('on', b.dataset.t === tool || (b.dataset.t === 'board' && me.board)); });
    }
    function setTool(t) { tool = tool === t ? '' : t; ui(); }   // the same button again: back to clicking through the slides
    function setBoard(on) { me.board = on; if (on && !tool) tool = 'pen'; if (!on) me.page = cur(); ui(); redraw(); }
    function pos(e) { var q = slideXY(dr, e); return [q[0] * d.w, q[1] * d.h]; }
    dr.addEventListener('pointerdown', function (e) {
      if (!tool) return; e.preventDefault(); dr.setPointerCapture(e.pointerId);
      var p0 = pos(e).map(Math.round); drawing = { t: tool, c: tool === 'er' ? '#000' : col, w: (tool === 'hl' ? 30 : tool === 'er' ? 46 : 7) * U, pts: [p0] };
      sid = Math.random().toString(36).slice(2, 9); pend = [p0]; list().push(drawing); redraw(); flush();
    });
    dr.addEventListener('pointermove', function (e) { if (!drawing) return; var q = pos(e).map(Math.round); drawing.pts.push(q); pend.push(q); stroke({ t: drawing.t, c: drawing.c, w: drawing.w, pts: drawing.pts.slice(-2) }); if (emit && !ftm) ftm = setTimeout(flush, 90); });
    ['pointerup', 'pointercancel'].forEach(function (ev) { dr.addEventListener(ev, function () { if (drawing) { clearTimeout(ftm); flush(); drawing = null; redraw(); snap(key()); } }); });
    function fs() { fsToggle(fsEl); }
    bar.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; e.stopPropagation();
      if (b.dataset.c) { col = b.dataset.c; bar.querySelectorAll('.pcol').forEach(function (x) { x.classList.toggle('on', x === b); }); if (!tool || tool === 'er') setTool('pen'); return; }
      var t = b.dataset.t;
      if (t === 'fs') return fs();
      if (t === 'clr') { pages[key()] = []; if (emit) emit({ op: 'clr', p: key() }); return redraw(); }
      if (t === 'board') { setBoard(!me.board); if (emit) emit({ op: 'board', on: me.board }); return; }
      if (t === 'allow') { me.allowed = !me.allowed; b.classList.toggle('on', me.allowed); b.textContent = me.allowed ? '✋ Students draw: ON' : '✋ Students draw'; if (o.onAllow) o.onAllow(me.allowed); return; }
      setTool(t);
    };
    if (bar.querySelector('.pcol')) bar.querySelector('.pcol').classList.add('on');
    me.go = function (i) { me.page = i; redraw(); };
    // the teacher turned student drawing on or off (students only)
    me.allow = function (on) { if (!o.student) return; on = !!on; if (bar.hidden === !on) return; bar.hidden = !on; if (!on) { tool = ''; drawing = null; ui(); } else if (o.onAllowed) o.onAllowed(); };
    // a student: the teacher's pen (live segments, a whole page when it is finished, clear, whiteboard on/off)
    me.apply = function (m) {
      if (!m || !m.op) return; var p = String(m.p);
      if (m.op === 'seg') { var L = pages[p] || (pages[p] = []), st = null; for (var i = L.length - 1; i >= 0; i--) if (L[i].id === m.id) { st = L[i]; break; }
        if (!st) { st = { id: m.id, t: m.t, c: m.c, w: +m.w, pts: [] }; L.push(st); } st.pts = st.pts.concat(m.pts || []); }
      else if (m.op === 'page') pages[p] = (m.s || []).map(function (x) { return { t: x.t, c: x.c, w: +x.w, pts: x.pts || [] }; });
      else if (m.op === 'clr') pages[p] = [];
      else if (m.op === 'board') { me.board = !!m.on; if (!me.board) me.page = cur(); pst.classList.toggle('boarding', me.board); }
      if (m.op === 'board' || p === key()) redraw();
    };
    if (o.live && o.allowed0) { me.allowed = true; var ab = bar.querySelector('.pallow'); if (ab) { ab.classList.add('on'); ab.textContent = '✋ Students draw: ON'; } }
    me.key = function (e) {
      var k = e.key.toLowerCase();
      if (e.key === 'Escape' && (tool || me.board)) { tool = ''; if (me.board) { setBoard(false); if (emit) emit({ op: 'board', on: false }); } else ui(); return true; }
      if (e.metaKey || e.ctrlKey || e.altKey) return false;
      if (k === 'p') { setTool('pen'); return true; } if (k === 'h') { setTool('hl'); return true; } if (k === 'e') { setTool('er'); return true; }
      if (k === 'b') { setBoard(!me.board); if (emit) emit({ op: 'board', on: me.board }); return true; } if (k === 'c') { pages[key()] = []; if (emit) emit({ op: 'clr', p: key() }); redraw(); return true; }
      if (me.board && /^(arrow|page|home|end| |enter|backspace)/i.test(e.key)) { setBoard(false); if (emit) emit({ op: 'board', on: false }); }
      return false;
    };
    me.go(cur());
    return me;
  }
  /** Draws a slide deck into #pc (with click animations). opts.start: first slide; opts.onMove(n, s): after every move;
      opts.follow: no controls of its own (a student in a live lesson) — the page calls .set(n, s). Returns { set, stop }. */
  async function mountDeck(d, key, opts) {
    opts = opts || {};
    var id = d.id, n = Math.min(Math.max(1, opts.start || 1), d.slides), cache = {}, want = 0, live = true;
    var cv = $('#pc'), cx = cv.getContext('2d'), wm = VIEWER ? (VIEWER.name + ' · ' + VIEWER.email) : 'IF Academy';
    cv.oncontextmenu = function (e) { e.preventDefault(); };
    // click animations: base image per slide + one patch per click (steps.json: {slide: [[x, y], ...]})
    var steps = {}, s = 0, busy = Promise.resolve(), still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SRC = d.store ? '/api/school/media/lessons/' + id + '/' + (d.sk ? d.sk + '/' : '') : '/lessons/' + id + '/';   // sk: a store folder per rebuild, so a new version never shows on the live deck before it is published   // d.store: private media store (book pages, audio), never in the public repo
    try { var sr = await fetch(SRC + 'steps.json?v=' + d.v); if (!sr.ok && d.store) sr = await fetch('/lessons/' + id + '/steps.json?v=' + d.v); if (sr.ok) steps = await sr.json(); } catch (e) {}   // store decks (English File B1, folder g1) keep their clicks in the public steps.json: without it every click jumped to the next slide and the slides looked empty (14 Dec 2026)
    var AUD = {}; if (d.store || d.aud) { try { var ar = await fetch(d.pa ? '/lessons/' + id + '/audio.json?v=' + (d.av || d.v) : '/api/school/media/lessons/' + id + '/audio' + (d.ak ? '-' + d.ak : '') + '.json?v=' + (d.av || d.v)); if (ar.ok) AUD = audShift(await ar.json(), d); } catch (e) {} }   // pa: the audio map sits next to the public steps.json (rebuilt English File decks, 14 Dec 2026); the audio itself stays in the private store
    var SG = await signMedia(AUD);
    // ins: page-question slides from the private store put in after a slide (director 12 Dec 2026). {"16": 6} = six slides q/1…q/6 after
    // slide 16 of the deck as built; d.slides counts them. Everything else (sp, steps.json, audio, .bin) keeps the deck's own numbers.
    var VM = null, QST = {}, XST = {}, XTX = null;
    // bnk: [at, n] = n Grammar/Vocabulary Bank pages (lessons/<id>/bk/1…n.webp) after slide "at" of the deck as built (and after
    // its page questions), director 12 Dec 2026; d.slides counts them too
    // hide: slides of the deck as built that are not shown (IF AI listening removed from English File, director 20 Dec 2026);
    // d.slides already leaves them out. Their files stay, so sp, steps.json and audio keep the deck's own numbers.
    if (d.ins || d.bnk || d.hide) {
      var INS = d.ins || {}, BK = d.bnk || [0, 0], HID = d.hide || [];
      VM = []; var qn = 0, os = d.slides + HID.length - BK[1] - Object.keys(INS).reduce(function (a, k) { return a + INS[k]; }, 0);
      for (var o = 1; o <= os; o++) { if (HID.indexOf(o) >= 0) continue; VM.push(o); for (var j = 0; j < (INS[o] || 0); j++) VM.push('q' + (++qn)); if (o === BK[0]) for (var jb = 1; jb <= BK[1]; jb++) VM.push('k' + jb); }
      // qf: the redrawn page-question slides (bigger text, director 13 Dec 2026); the old folder q is used until they are uploaded
      var QF = 'q', QV = d.qv || d.v;
      if (d.ins && d.qf) try { var qr2 = await fetch('/api/school/media/lessons/' + id + '/' + d.qf + '/steps.json?v=' + d.qfv); if (qr2.ok) { QST = await qr2.json(); QF = d.qf; QV = d.qfv; } } catch (e) {}
      if (d.ins && QF === 'q') try { var qr = await fetch('/api/school/media/lessons/' + id + '/q/steps.json?v=' + (d.qv || d.v)); if (qr.ok) QST = await qr.json(); } catch (e) {}
      var A2 = {}; Object.keys(AUD).forEach(function (k) { if (HID.indexOf(+k) >= 0) return; var at = k === '*' ? -1 : VM.indexOf(+k); A2[at < 0 ? k : String(at + 1)] = AUD[k]; });
      // a page-question slide plays the audio of the book page it asks about (director, 13 Dec 2026), not the lesson's videos
      var par = null; VM.forEach(function (e, i) { if (typeof e === 'number') par = String(i + 1); else if (e.charAt(0) === 'q' && par && A2[par] && !A2[String(i + 1)]) A2[String(i + 1)] = A2[par].map(function (a) { var c = Object.assign({}, a); delete c.r; return c; }); });
      AUD = A2;
    }
    // mix: the running order of a longer young learners lesson (director, 23 Dec 2026): a number = a slide of the deck as built,
    // "x3" = IF's own new slide lessons/<id>/x/3.webp (tools/slides/build-longer.py). d.slides counts the running order.
    if (d.mix) {
      VM = d.mix.slice();
      try { var xr = await fetch('/lessons/' + id + '/x/steps.json?v=' + d.xv); if (xr.ok) XST = await xr.json(); } catch (e) {}
      if (d.xt) { wordFonts(); XTX = function () { return XTX.p || (XTX.p = fetch('/lessons/' + id + '/x/texts.json?v=' + d.xv).then(function (r) { if (!r.ok) throw new Error('texts'); return r.json(); }).then(function (j) { return j.s; }).catch(function (e) { XTX.p = null; throw e; })); }; XTX().catch(function () {}); }
      var A3 = {}; Object.keys(AUD).forEach(function (k) { if (k === '*') { A3[k] = AUD[k]; return; } var at3 = VM.indexOf(+k); if (at3 >= 0) A3[String(at3 + 1)] = AUD[k]; }); AUD = A3;
    }
    var fr = document.createElement('canvas'), fx; fr.width = d.w; fr.height = d.h; fx = fr.getContext('2d');   // the current frame, no watermark
    var old = document.createElement('canvas'), ox; old.width = d.w; old.height = d.h; ox = old.getContext('2d');
    function img(name, raw) {
      if (raw) { if (cache['o' + name]) return cache['o' + name]; } else if (cache[name]) return cache[name];
      var vn = name, vq = null;
      if (VM && !raw) { var mm = /^(\d+)(-\d+)?$/.exec(name), e0 = mm && VM[+mm[1] - 1]; if (typeof e0 === 'string') vq = e0 + (mm[2] || ''); else if (e0) name = e0 + (mm[2] || ''); }
      if (vq && vq.charAt(0) === 'x' && XTX) { cache[vn] = XTX().then(function (T) { return wordSlide(T, vq.slice(1)); }); cache[vn].catch(function () { delete cache[vn]; }); return cache[vn]; }
      if (vq && vq.charAt(0) === 'x') { cache[vn] = (async function () { var rx = await fetch('/lessons/' + id + '/x/' + vq.slice(1) + '.webp?v=' + d.xv); if (!rx.ok) throw new Error('slide ' + vn); return createImageBitmap(await rx.blob()); })(); cache[vn].catch(function () { delete cache[vn]; }); return cache[vn]; }
      if (vq) { cache[vn] = (async function () { var bk = vq.charAt(0) === 'k', rq = await fetch('/api/school/media/lessons/' + id + (bk ? '/bk/' : '/' + QF + '/') + vq.slice(1) + '.webp?v=' + (bk ? (d.bkv || d.v) : QV)); if (!rq.ok) throw new Error('slide ' + vn); return createImageBitmap(await rq.blob()); })(); cache[vn].catch(function () { delete cache[vn]; }); return cache[vn]; }
      if (VM && !raw) { cache[vn] = img(name, true); cache[vn].catch(function () { delete cache[vn]; }); return cache[vn]; }
      var ck = raw ? 'o' + name : name;
      cache[ck] = (async function () {
        // sp: slides replaced from the private store in a locked deck (answer slides with the book page, director 9 Dec 2026)
        if (d.sp && d.sp.indexOf(parseInt(name, 10)) >= 0) { var rs = await fetch('/api/school/media/lessons/' + id + '/' + name + '.webp?v=' + d.v); if (!rs.ok) throw new Error('slide ' + name); return createImageBitmap(await rs.blob()); }
        if (d.plain || d.store) { var rp = await fetch(SRC + name + '.webp?v=' + d.v); if (!rp.ok) throw new Error('slide ' + name); return createImageBitmap(await rp.blob()); }
        var r = await fetch('/lessons/' + id + '/' + name + '.bin?v=' + d.v); if (!r.ok) throw new Error('slide ' + name);
        var buf = new Uint8Array(await r.arrayBuffer());
        var plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
        return createImageBitmap(new Blob([plain], { type: 'image/webp' }));
      })();
      cache[ck].catch(function () { delete cache[ck]; });
      return cache[ck];
    }
    function slide(i) {
      Object.keys(cache).forEach(function (k) { if (!(Math.abs(parseInt(k.replace('o', ''), 10) - i) <= 6)) delete cache[k]; });
      return img(String(i));
    }
    function stepsOf(i) { if (VM) { var e1 = VM[i - 1]; return (typeof e1 === 'string' ? (e1.charAt(0) === 'x' ? XST[e1.slice(1)] : e1.charAt(0) === 'q' ? QST[e1.slice(1)] : null) : steps[e1]) || []; } return steps[i] || []; }
    function mark() { /* no name watermark: the slides already carry the IF logo */ }
    // fade the new frame in over the old one
    function present(ms) {
      return new Promise(function (done) {
        if (still || !ms) { cx.clearRect(0, 0, d.w, d.h); cx.drawImage(fr, 0, 0); mark(); return done(); }
        var t0 = performance.now();
        (function tick(t) {
          var a = Math.min(1, (t - t0) / ms); a = a * a * (3 - 2 * a);
          cx.globalAlpha = 1; cx.drawImage(old, 0, 0); cx.globalAlpha = a; cx.drawImage(fr, 0, 0); cx.globalAlpha = 1; mark();
          if (a < 1) requestAnimationFrame(tick); else done();
        })(t0);
      });
    }
    var SC = 1;
    function pdraw(bm, p) { var w = bm.naturalWidth || bm.width, h = bm.naturalHeight || bm.height; fx.drawImage(bm, p[0] * SC, p[1] * SC, w * SC, h * SC); }
    async function compose(i, upto) {
      var list = [slide(i)], st = stepsOf(i);
      for (var k = 1; k <= upto; k++) list.push(img(i + '-' + k));
      var bms = await Promise.all(list);
      fx.clearRect(0, 0, d.w, d.h); fx.drawImage(bms[0], 0, 0, d.w, d.h);
      SC = d.w / (bms[0].naturalWidth || bms[0].width || d.w);   // rebuilt decks (g2) are drawn at 2x (2880 px wide): their click patches and positions are in that size, so scale them to the canvas (15 Dec 2026)
      for (k = 1; k <= upto; k++) pdraw(bms[k], st[k - 1]);
    }
    function queue(fn) { busy = busy.then(fn, fn); return busy; }
    function show(i, end, fade) {
      i = Math.min(Math.max(1, i), d.slides);
      return queue(async function () {
        var wantS = end ? stepsOf(i).length : 0;
        n = i; s = wantS; want = n; if (!opts.follow) lsSet(opts.posKey || posKey(id), n); moved();
        $('#pk').textContent = n + ' / ' + d.slides;
        ox.clearRect(0, 0, d.w, d.h); ox.drawImage(fr, 0, 0);
        try { await compose(i, wantS); if (want !== i) return; await present(fade === false ? 0 : 260); }
        catch (e) { toast('Could not load slide ' + i); }
        [n + 1, n + 2, n - 1].forEach(function (k) { if (k >= 1 && k <= d.slides) slide(k).catch(function () {}); });
        stepsOf(n).forEach(function (_, k) { img(n + '-' + (k + 1)).catch(function () {}); });
        if (n < d.slides) stepsOf(n + 1).slice(0, 3).forEach(function (_, k) { img((n + 1) + '-' + (k + 1)).catch(function () {}); });
      });
    }
    function fwd() {
      if (s >= stepsOf(n).length) { if (n < d.slides) show(n + 1); return; }
      queue(async function () {
        if (s >= stepsOf(n).length) return;
        var k = s + 1, p = stepsOf(n)[k - 1];
        try {
          var bm = await img(n + '-' + k);
          ox.clearRect(0, 0, d.w, d.h); ox.drawImage(fr, 0, 0);
          pdraw(bm, p); s = k; moved();
          await present(220);
        } catch (e) { toast('Could not load the next step'); }
      });
    }
    function back() {
      if (s > 0) { var i = n, k = s - 1; queue(async function () { await compose(i, k); s = k; moved(); await present(0); }); }
      else if (n > 1) show(n - 1, true, false);
    }
    /* audio of the slide (audio.json: {slide: [{t: label, f: file in the media store, r: [x, y, w, h] on the slide image]}]}):
       click the headphones on the slide, or the 🎧 button above it; one player, the same for teacher and students */
    var AU = null;
    function audHit(e) {
      var L = AUD[n]; if (!L) return null; var q = slideXY(cv, e), x = q[0] * d.w, y = q[1] * d.h;
      var inb = function (q) { return q && x >= q[0] && x <= q[0] + q[2] && y >= q[1] && y <= q[1] + q[3]; };   // rs: more buttons for the same track
      return L.filter(function (a) { return inb(a.r) || (a.rs || []).some(inb); })[0] || null;
    }
    function audPlay(a, silent) {
      var pst = $('#pst'); if (!pst) return;
      if (!AU) { AU = document.createElement('div'); AU.className = 'paud'; pst.appendChild(AU); }
      var src = mediaSrc(a.f, d.v, SG);
      AU.className = 'paud' + (a.v ? ' pvid' : '');
      var home = (a.v && cv.closest('.pcw')) || pst; if (AU.parentNode !== home) home.appendChild(AU);   // a video fills the slide, a recording stays a small bar
      AU.innerHTML = '<span>' + (a.v ? '🎬 ' : '🎧 ') + esc(audLabel(a)) + '</span>' + (a.v ? '<video controls controlslist="nodownload" autoplay playsinline src="' + src + '"></video>' : '<audio controls autoplay src="' + src + '"></audio>') +
        '<button data-qr title="Play on a phone: QR code" aria-label="QR code">▦</button><button data-x aria-label="Close">×</button>';
      AU.hidden = false; AU.dataset.f = a.f; AU.dataset.n = n; delete AU.dataset.shut;
      AU.querySelector('[data-x]').onclick = function (ev) { ev.stopPropagation(); AU.querySelector('audio,video').pause(); AU.hidden = true; AU.dataset.shut = '1'; var q = $('#pst .paud-qr'); if (q) q.remove(); if (opts.onAudio && !silent) opts.onAudio({ op: 'stop' }); };
      AU.querySelector('[data-qr]').onclick = function (ev) { ev.stopPropagation(); audQr(); };
      AU.onclick = function (ev) { ev.stopPropagation(); };
      /* online lesson (director, 10 Dec 2026): the call does not carry this sound, so the teacher's play / pause / seek
         is sent to the students and their own browser plays the same track in step */
      var me = AU.querySelector('audio,video');
      // a file that is not in the store (or can't be decoded) says so, instead of an empty box
      // The clip is asked for again once by itself: a sign-in that ran out, or a lesson that was opened a moment ago. The place is kept.
      var no = function (text) { if (!me.isConnected || AU.querySelector('.paud-no')) return; me.hidden = true; var x = document.createElement('div'); x.className = 'paud-no'; x.setAttribute('role', 'alert'); x.textContent = text + ' '; var ag = document.createElement('button'); ag.className = 'btn sm'; ag.textContent = 'Try again'; ag.onclick = function (ev) { ev.stopPropagation(); x.remove(); me.hidden = false; again(); }; x.appendChild(ag); AU.appendChild(x); };
      var again = async function () { var t = me.currentTime || at, went = Date.now(), on = !me.paused || !me.readyState, r = await signMedia({ x: [a] }, 1); at = t; if (!me.isConnected) return;
        if (r.no && r.no.indexOf(a.f) >= 0) return no('This video opens only for a class that uses this book.');
        for (var k in r) if (k !== 'no') SG[k] = r[k];
        me.src = mediaSrc(a.f, d.v, SG); me.addEventListener('loadedmetadata', function () { if (silent && on) at += (Date.now() - went) / 1000; if (at > 0 && Math.abs(me.currentTime - at) > 0.6) { me._led = Date.now(); me.currentTime = at; } if (on) { me._led = Date.now(); var p = me.play(); if (p && p.catch) p.catch(function () {}); } }, { once: true }); };
      var at = 0, tried = 0; me.addEventListener('timeupdate', function () { if (me.currentTime > 0) at = me.currentTime; });
      me.addEventListener('error', function () { if (Date.now() - tried > 60000) { tried = Date.now(); at = me.currentTime || at; return void setTimeout(again, 1200); } no('This ' + (a.v ? 'video' : 'recording') + ' could not be played. The connection may be weak, or the file is not uploaded yet.'); });
      // a student's own play or pause is respected until the teacher presses something again (see audio)
      me.addEventListener('playing', function () { if (me._sk && Date.now() - me._sk > 3000 && !me._pl) me._slow = true; me._pl = true; }); me.addEventListener('seeking', function () { me._pl = false; });
      if (silent) me._led = 9e15;   // the teacher's command starts it, not the student
      me.addEventListener('play', function () { if (Date.now() - (me._led || 0) > 800) me._own = true; }); me.addEventListener('pause', function () { if (!me.ended && Date.now() - (me._led || 0) > 800) me._own = true; });
      if (opts.onAudio && !silent) {
        // every 5 seconds the place is told again, so a student who joins late or comes back gets the clip too
        var hb = setInterval(function () { if (!me.isConnected || !live) return clearInterval(hb); if (!AU.hidden && me.readyState && !me.ended && me.currentTime > 0) tell(me.paused ? 'pause' : 'play', 1); }, 5000);
        var tell = function (op, again) { opts.onAudio({ hb: again ? 1 : 0, op: op, f: a.f, tr: a.t, l: a.l || '', v: a.v ? 1 : 0, t: me.currentTime, at: Date.now() }); };
        me.addEventListener('play', function () { tell('play'); }); me.addEventListener('pause', function () { if (!me.ended && !AU.hidden) tell('pause'); });   // not after ×: this event comes late and opened the closed clip again for the students
        me.addEventListener('seeked', function () { tell(me.paused ? 'pause' : 'play'); });
      }
      return me;
    }
    function audLabel(a) { return a.l || (a.v ? 'Video ' : 'Track ') + a.t; }
    /* QR code: the slide's audio and video on a phone (intellectfirst.com/me/#/play/<lesson>/<slide>; signed-in students) */
    async function audQr() {
      var pst = $('#pst'), o = pst.querySelector('.paud-qr'); if (o) return o.remove();
      if (!window.qrcode) await new Promise(function (ok) { var sc = document.createElement('script'); sc.src = '/live/vendor/qrcode.js'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
      var link = location.origin + '/me/#/play/' + id + '/' + n, img = ''; try { var q = qrcode(0, 'M'); q.addData(link); q.make(); img = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch (e) {}
      var m = document.createElement('div'); m.className = 'paud-qr';
      m.innerHTML = '<button aria-label="Close">×</button><b>Scan to play on your phone</b>' + img + '<a href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(link.replace(/^https?:\/\//, '')) + '</a>';
      m.onclick = function (ev) { ev.stopPropagation(); if (ev.target.tagName === 'BUTTON') m.remove(); };
      pst.appendChild(m);
    }
    function audUi() {
      var once = function (a, i, A) { return A.findIndex(function (b) { return b.f === a.f; }) === i; }, all = AUD['*'] || [], own = (AUD[n] || []).filter(once);
      var L = own.length ? own : all.filter(once);   // '*': media for the whole lesson (on slides with no tracks of their own)
      var B = own.length ? all.filter(function (a) { return a.b && !own.some(function (o) { return o.f === a.f; }); }).filter(once) : [];   // b: a clip of the coursebook lesson, offered on every slide
      var on = AU && !AU.hidden && AU.dataset.f, clip = on && all.some(function (a) { return a.b && a.f === on; });
      // a clip of the whole lesson covers the slide, so turning the page closes it
      if (on && (!L.concat(B).some(function (a) { return on === a.f; }) || (clip && +AU.dataset.n !== n))) { AU.querySelector('audio,video').pause(); AU.hidden = true; var q0 = $('#pst .paud-qr'); if (q0) q0.remove(); }
      var bar = document.querySelector('#pst .ptools'); if (!bar) return;
      bar.querySelectorAll('[data-aud],[data-vids]').forEach(function (x) { x.remove(); }); var o0 = $('#pst .paud-pick'); if (o0) o0.remove();
      var add = function (L, key, text) {
        if (!L.length) return;
        var b = document.createElement('button'); b.dataset[key] = 1; b.title = key === 'vids' ? 'The coursebook videos of this lesson' : 'Play the audio or video of this slide'; b.textContent = text;
        b.onclick = function (ev) { ev.stopPropagation(); var o = $('#pst .paud-pick'); if (o) { o.remove(); if (o.dataset.k === key) return; }   // the same button again closes its list
          if (L.length === 1) return audPlay(L[0]); var m = document.createElement('div'); m.className = 'paud-pick'; m.dataset.k = key;
          m.innerHTML = L.map(function (a, i) { return '<button data-i="' + i + '">▶ ' + esc(audLabel(a)) + '</button>'; }).join('');
          m.onclick = function (e2) { e2.stopPropagation(); var t = e2.target.closest('[data-i]'); if (t) audPlay(L[+t.dataset.i]); m.remove(); };
          $('#pst').appendChild(m); };
        bar.insertBefore(b, bar.children[1]);
      };
      add(B, 'vids', '🎬 Videos (' + B.length + ')');
      add(L, 'aud', L.length > 2 && L.every(function (a) { return a.v; }) ? '🎬 Videos (' + L.length + ')' : (L.every(function (a) { return a.v; }) ? '🎬 ' : '🎧 ') + L.map(function (a) { return a.v ? 'Video' : a.t; }).join(' · '));
    }
    if (d.store || d.aud) cv.addEventListener('mousemove', function (e) { cv.style.cursor = audHit(e) ? 'pointer' : ''; });
    var qrGo = qrLinks(d);
    function moved() { audUi(); qrGo(VM ? VM[n - 1] : n); var pk = document.getElementById('pk'); if (pk) pk.textContent = n + ' / ' + d.slides; if (ink && ink.page !== n && !ink.board) ink.go(n); if (opts.onMove) opts.onMove(n, s); }
    var ink = null;
    /* a student in a live lesson: go straight to the teacher's slide and click */
    function set(i, k) {
      i = Math.min(Math.max(1, i | 0), d.slides);
      return queue(async function () {
        if (!live) return;
        var st = stepsOf(i), kk = Math.min(Math.max(0, k | 0), st.length);
        ox.clearRect(0, 0, d.w, d.h); ox.drawImage(fr, 0, 0);
        n = i; s = kk; want = i; moved();
        try { await compose(i, kk); await present(i === n ? 220 : 0); } catch (e) {}
        [i + 1, i + 2].forEach(function (x) { if (x <= d.slides) slide(x).catch(function () {}); });
        st.forEach(function (_, x) { img(i + '-' + (x + 1)).catch(function () {}); });
      });
    }
    if (!cv.isConnected) { live = false; var no = function () {}; return { set: no, stop: no, ink: no, allow: no, audio: no, now: function () { return [n, s]; } }; }   // the lesson was changed or left while the files of this one were still loading
    var ZM = slideZoom(cv.closest('.pstage'), { arrows: !!opts.follow });
    if (opts.follow) {
      ink = inkLayer(d, $('#pst'), opts.fsEl || $('#pst'), function () { return n; }, { view: true, student: !!opts.onInk, emit: opts.onInk, onAllowed: opts.onAllowed });
      ['pp', 'pn', 'pg'].forEach(function (x) { var el = document.getElementById(x); if (el) el.hidden = true; });
      var pf0 = document.getElementById('pf'), st0 = document.getElementById('pst');
      if (pf0 && !opts.noFs) pf0.onclick = function () { fsToggle(st0); };
      cv.onclick = function (e) { var a = audHit(e); if (a) audPlay(a); };   // students can play the slide's audio themselves
      set(n, 0);
      // the teacher's audio, played here in step (see onAudio)
      var lags = [], audio = function (m) {
        if (m.op === 'stop') { if (AU && !AU.hidden) { AU.querySelector('audio,video').pause(); AU.hidden = true; } return; }
        if (!m.f) return;
        if (m.hb && AU && AU.dataset.f === m.f && (AU.dataset.shut || (!AU.hidden && AU.querySelector('audio,video')._own))) return;
        var el = AU && !AU.hidden && AU.dataset.f === m.f ? AU.querySelector('audio,video') : audPlay({ f: m.f, t: m.tr, l: m.l, v: m.v }, true);
        if (!el) return;
        // two devices never show the same time: the quickest of the last messages is taken as "no delay", the rest counts from there
        var got = Date.now(), late = 0; if (m.at) { lags.push(got - m.at); if (lags.length > 6) lags.shift(); late = Math.max(0, Math.min(5000, got - m.at - Math.min.apply(null, lags))); }
        if (!m.hb) el._own = false;
        var go = function () { var t = (m.t || 0) + (m.op === 'play' ? (late + Date.now() - got) / 1000 : 0); el._led = Date.now(); if (m.hb && el.ended) return;
          // a weak connection: every jump starts the loading again, so while the clip is still loading it is left alone, and after a slow jump for 30 seconds
          var leave = m.hb && el._sk && (el.readyState < 3 || (el._slow && Date.now() - el._sk < 30000));
          try { if (!leave && Math.abs(el.currentTime - t) > (m.hb ? 1 : 0.6)) { el.currentTime = t; el._sk = Date.now(); el._slow = false; } } catch (e) {}
          if (m.op === 'pause') return el.pause(); if (m.hb && !el.paused) return;
          var p = el.play(); if (p && p.catch) p.catch(function () { if (AU.querySelector('.paud-tap')) return; var b = document.createElement('button'); b.className = 'paud-tap'; b.textContent = '🔊 Tap to hear the audio'; b.onclick = function (ev) { ev.stopPropagation(); b.remove(); el._led = Date.now(); el.play().catch(function () {}); }; AU.appendChild(b); }); };
        if (el.readyState >= 1) go(); else el.addEventListener('loadedmetadata', go, { once: true });
      };
      return { set: set, stop: function () { live = false; if (ZM) ZM.stop(); }, ink: function (m) { if (ink) ink.apply(m); }, allow: function (on) { if (ink) ink.allow(on); }, audio: audio };
    }
    $('#pp').onclick = back; $('#pn').onclick = fwd;
    cv.onclick = function (e) { var a = audHit(e); if (a) return audPlay(a); if (slideXY(cv, e)[0] < 1 / 3) back(); else fwd(); };
    if ($('#pg')) $('#pg').onclick = function () { $('#pgd').hidden = !$('#pgd').hidden; };
    $('#pgd').onclick = function (e) { var b = e.target.closest('[data-go]'); if (b) { $('#pgd').hidden = true; show(+b.dataset.go); } };
    var stage = opts.fsEl || $('#pres') || $('#pst');
    if ($('#pf') && !opts.noFs) $('#pf').onclick = function () { fsToggle(stage); };
    ink = inkLayer(d, $('#pst'), stage, function () { return n; }, { emit: opts.onInk, live: !!opts.onAllow, onAllow: opts.onAllow, allowed0: opts.allowed });
    document.onkeydown = function (e) {
      if (!document.getElementById('pc') || /input|textarea|audio|video/i.test(e.target.tagName)) return;   // Space and the arrows belong to the player while it has the focus
      if (ink && ink.key(e)) return;
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); fwd(); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].indexOf(e.key) >= 0) { e.preventDefault(); back(); }
      else if (e.key === 'Home') show(1); else if (e.key === 'End') show(d.slides);
      else if (e.key === 'f' || e.key === 'F') $('#pf').click(); else if (e.key === 'g' || e.key === 'G') $('#pg').click();
    };
    var tx = null, rotT = function () { return !!(cv.closest && cv.closest('.rot')); };   // turned sideways: a swipe along the slide is up/down on the glass
    cv.addEventListener('touchstart', function (e) { tx = rotT() ? e.touches[0].clientY : e.touches[0].clientX; }, { passive: true });
    cv.addEventListener('touchend', function (e) { if (tx == null) return; if (ZM && ZM.on()) { tx = null; return; } var dx = (rotT() ? e.changedTouches[0].clientY : e.changedTouches[0].clientX) - tx; if (Math.abs(dx) > 40) { if (dx < 0) fwd(); else back(); } tx = null; });
    show(n, false, false);
    return { set: function (i, k) { show(i).then(function () { var go = Math.min(k | 0, stepsOf(n).length); for (var x = 0; x < go; x++) fwd(); }); }, stop: function () { live = false; document.onkeydown = null; if (ZM) ZM.stop(); }, now: function () { return [n, s]; } };
  }


  /* ---------- IF Live Lesson: the video call and the lesson slides on one page (like a webinar room) ----------
     The teacher picks a deck and moves through it; every student's slides follow (Ably channel class:<room>, rewind 1
     so late joiners land on the current slide). Video: JaaS embedded when set up, otherwise the call opens in its own window. */
  var ROOM = null;
  var JSP = {};   // files that are loaded or on their way; one that failed is asked for again next time
  function loadJs(src) { return JSP[src] || (JSP[src] = new Promise(function (ok, no) { if (document.querySelector('script[src="' + src + '"]')) return ok(); var t = document.createElement('script'); t.src = src; t.onload = ok; t.onerror = function (e) { delete JSP[src]; t.remove(); no(e); }; document.head.appendChild(t); })); }
  /* The lesson player's version (29 Dec 2026). The server names the one that belongs to it (PLAYER in netlify/lib/canvas.mjs) in every
     answer; a page that was opened before a release then loads the new player by itself, so nobody teaches with an old one.
     CVFIT: what this page gives a player (the call of mount in openCanvas). A player that needs more has a higher number in
     "needs"; then this page keeps the player it has and the teacher is asked to reload. */
  var CVER = '11', CVFIT = 4, CVP = {};
  async function loadCanvas() {   // the player of version CVER, or the one this page already has
    var v = CVER, src = '/me/canvas.js?v=' + v, last = window.IFCanvas; if (CVP[v]) return CVP[v];
    try { await loadJs(src); } catch (e) { if (!last) throw e; }
    var got = window.IFCanvas; if (got && got.v && (got.needs || 0) <= CVFIT) CVP[got.v] = got; else if (last) window.IFCanvas = last;
    if (!CVP[v]) { delete JSP[src]; document.querySelectorAll('script[src="' + src + '"]').forEach(function (t) { t.remove(); }); }   // not the one that was asked for: ask again next time
    return CVP[v] || last || got;
  }
  function canvasCss(v) { var l = document.getElementById('cv-css'), h = '/me/canvas.css?v=' + v; if (!l) { l = document.createElement('link'); l.id = 'cv-css'; l.rel = 'stylesheet'; document.head.appendChild(l); } if (l.getAttribute('href') !== h) l.href = h; }
  // full screen that also works on iPhone/iPad (they have no full-screen for pages): the element then covers the window (.fsx)
  /* phones (director, 12 Dec 2026): full-screen slides turn sideways when the phone is held upright, so a 16:9 slide
     fills the screen; the Telegram Mini App cannot turn itself, so the page turns (.rot). Taps are mapped back (slideXY). */
  var ROT_MQ = window.matchMedia ? matchMedia('(orientation: portrait) and (pointer: coarse) and (max-width: 900px)') : null;
  function rotFit() {
    var el = document.querySelector('.fsx') || document.fullscreenElement || document.webkitFullscreenElement;
    document.querySelectorAll('.rot').forEach(function (x) { if (x !== el) x.classList.remove('rot'); });
    if (!el || el === document.documentElement || el.classList.contains('room')) return;
    el.classList.toggle('rot', !!(ROT_MQ && ROT_MQ.matches));
  }
  if (ROT_MQ) { try { ROT_MQ.addEventListener('change', rotFit); } catch (e) { ROT_MQ.addListener && ROT_MQ.addListener(rotFit); } }
  document.addEventListener('fullscreenchange', function () { setTimeout(rotFit, 0); });
  document.addEventListener('webkitfullscreenchange', function () { setTimeout(rotFit, 0); });
  // a point on a slide canvas (0–1), also when the page is turned sideways
  function slideXY(el, e) {
    var r = el.getBoundingClientRect();
    if (el.closest && el.closest('.rot')) return [(e.clientY - r.top) / r.height, 1 - (e.clientX - r.left) / r.width];
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  }
  function fsToggle(el) {
    if (!el) return;
    // the page kept its full-screen look after a browser prompt (recording) closed full screen: this click makes it real again
    if (el.classList.contains('fsx-temp') && !document.fullscreenElement && (el.requestFullscreen || el.webkitRequestFullscreen)) {
      try { var p0 = (el.requestFullscreen || el.webkitRequestFullscreen).call(el); if (p0 && p0.then) p0.then(function () { el.classList.remove('fsx', 'fsx-temp'); document.body.classList.remove('fsx-on'); }).catch(function () {}); } catch (e) {}
      return;
    }
    var on = document.fullscreenElement || document.webkitFullscreenElement || document.querySelector('.fsx');
    if (on) { if (document.querySelector('.fsx')) { document.querySelectorAll('.fsx').forEach(function (x) { x.classList.remove('fsx'); }); document.body.classList.remove('fsx-on'); document.dispatchEvent(new Event('fullscreenchange')); } else (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    var fallback = function () { el.classList.add('fsx'); document.body.classList.add('fsx-on'); document.dispatchEvent(new Event('fullscreenchange')); };
    if (!req) return fallback();
    try { var pr = req.call(el); if (pr && pr.then) pr.then(function () { try { if (el !== document.documentElement && !el.classList.contains('room') && ROT_MQ && ROT_MQ.matches && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); } catch (e2) {} }, fallback); } catch (e) { fallback(); }
  }
  function leaveRoom() { if (ROOM && ROOM.ui) ROOM.ui.destroy(); document.body.classList.remove('inroom', 'fsx-on'); document.querySelectorAll('.fsx').forEach(function (x) { x.classList.remove('fsx'); }); if (!ROOM) return; clearInterval(ROOM.hereT); clearInterval(ROOM.permT); clearInterval(ROOM.stateT); try { ROOM.deck && ROOM.deck.stop(); ROOM.canvas && ROOM.canvas.stop(); } catch (e) {} try { ROOM.client && ROOM.client.close(); } catch (e) {} try { if (ROOM.jitsi) { ROOM.jitsi.executeCommand('hangup'); var J0 = ROOM.jitsi; setTimeout(function () { try { J0.dispose(); } catch (e) {} }, 300); } } catch (e) {} ROOM = null; }
  /* larger-text slides (tools/slides/slide_text.py): the words are text, drawn here over a drawing that lessons share; a slide costs a few KB */
  var WF = null, WART = {}, WN = ['Carlito-Regular', 'Carlito-Bold', 'Carlito-Italic', 'Carlito-BoldItalic', 'Caladea-Regular', 'Caladea-Bold', 'Caladea-Italic', 'Caladea-BoldItalic'];
  function wordFonts() {      // our own two fonts; without them (blocked, very old browser) the words come in the device's fonts, fitted to the same width
    if (!WF) WF = Promise.race([new Promise(function (d) { setTimeout(d, 8000); }), Promise.all(WN.map(function (n, i) { try { var f = new FontFace('IFslide' + i, 'url(/lessons/x-art/fonts/' + n + '.woff2)', { weight: i & 1 ? 'bold' : 'normal', style: i & 2 ? 'italic' : 'normal' }); document.fonts.add(f); return f.load().catch(function () { }); } catch (e) { return null; } }))]);
    return WF;
  }
  function wordArt(k) {
    if (!WART[k]) { WART[k] = fetch('/lessons/x-art/' + k + '.webp').then(function (r) { if (!r.ok) throw new Error('drawing ' + k); return r.blob(); }); WART[k].catch(function () { delete WART[k]; }); }
    return WART[k].then(function (b) { return createImageBitmap(b); });
  }
  async function wordSlide(T, name) {
    var e = T[name], b0 = T[name.split('-')[0]]; if (!e) throw new Error('slide ' + name);
    var r = e.b || [0, 0, 2880, 1620], got = await Promise.all([wordArt(e.a || b0.a), wordFonts()]), art = got[0], c = document.createElement('canvas'), g, k = art.width / 2880; c.width = r[2]; c.height = r[3]; g = c.getContext('2d');
    if (e.a) g.drawImage(art, 0, 0, r[2], r[3]); else g.drawImage(art, r[0] * k, r[1] * k, r[2] * k, r[3] * k, 0, 0, r[2], r[3]);
    if (art.close) art.close();
    g.textBaseline = 'alphabetic';
    e.t.forEach(function (l) {
      g.font = (l[0] & 2 ? 'italic ' : '') + (l[0] & 1 ? 'bold ' : '') + l[1] + 'px IFslide' + l[0] + (l[0] > 3 ? ', Cambria, Georgia, serif' : ', Calibri, Arial, sans-serif'); g.fillStyle = '#' + l[2];
      for (var i = 0; i < l[4].length; i += 3) (function (w) { var m = g.measureText(w[2]).width, q = m ? w[1] / m : 1; g.save(); g.translate(w[0], l[3]); if (Math.abs(q - 1) > .004) g.scale(q, 1); g.fillText(w[2], 0, 0); g.restore(); })(l[4].slice(i, i + 3));
    });
    var o = await createImageBitmap(c); c.width = c.height = 0; return o;
  }
  async function vRoom(classId, deckId) {
    setNav('classroom'); if (!role()) return go('#/');
    leaveRoom(); document.body.classList.add('inroom');   // the AI assistant button stays out of the lesson
    view.innerHTML = '<p class="rm-open" role="status"><span class="spin"></span> Opening the classroom…</p>'; var ixP = lessonsIndex().catch(function () { LESSONS = null; return null; });   // the list of lessons loads together with the class, not after it
    /* IF Call (11 Dec 2026): opening the room from ru.intellectfirst.com switches the class to the call that works in Russia */
    var RUQ = /^ru\./.test(location.hostname) ? '&ru=1' : '';
    var L; try { L = await api('classroom/live?class=' + encodeURIComponent(classId) + RUQ); } catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">This online room was not found. <a href="#/classroom">Back</a></div>'; return; }
    // line icons for the call bar (director, 3 Dec 2026: modern camera window, chat on the video)
    var sv = function (d) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    var IC = { mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'), micOff: sv('<path d="M3 3l18 18M9 9v2a3 3 0 0 0 5 2.2M15 9.3V6a3 3 0 0 0-5.7-1.3M5 11a7 7 0 0 0 11.5 5.4M19 11a7 7 0 0 1-.6 2.8M12 18v3"/>'),
      cam: sv('<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/>'), link: sv('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'), end: sv('<path d="M3 14.5c5-4.7 13-4.7 18 0l-2.4 2.4-3.3-1.6v-2.6a12 12 0 0 0-6.6 0v2.6l-3.3 1.6z"/>'), scr: sv('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M12 13V7M9 10l3-3 3 3"/>'), camOff: sv('<path d="M3 3l18 18M16 16v0a3 3 0 0 1-3 2H6a3 3 0 0 1-3-3V9a3 3 0 0 1 2-2.8M9 6h4a3 3 0 0 1 3 3v1l5-3v10"/>'),
      chat: sv('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/>'), re: sv('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>'), sz: sv('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>'), min: sv('<path d="M5 12h14"/>'), rec: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.5" fill="#ff5a5f"/></svg>', stop: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>' };
    var c = L.class, teach = L.teacher, idx = await ixP;
    if (!idx) { view.innerHTML = '<div class="empty" style="margin-top:30px">The classroom could not load. Check the internet and try again.<br><button type="button" class="btn" id="rretry" style="margin-top:14px">Try again</button></div>'; $('#rretry').onclick = function () { vRoom(classId, deckId); }; return; }
    var R = ROOM = { deck: null, id: null, client: null, ch: null, jitsi: null };
    var bkOfClass = (ME.books || []).filter(function (b) { return b.id === c.bookId; })[0];
    var decks = idx.decks.concat.apply(idx.decks, [c.deckBook].concat(c.deckBooks || []).filter(function (b, i, l) { return idx.live[b] && l.indexOf(b) === i; }).map(function (b) { return idx.live[b]; })), mineFirst = decks.filter(function (d) { return c.deckBook ? d.book === c.deckBook : bkOfClass && bookOf(d.book) && bookOf(d.book).title === bkOfClass.title; });
    var bookName = function (k) { var b = bookOf(k); return b ? b.title : k; };
    view.innerHTML = '<div class="room" id="room"><div class="rmain"><div class="pvbar"><a class="btn ghost sm" href="#/classroom">← IF Online Classroom</a><div class="ptitle"><small>Online lesson</small><b>' + esc(c.label) + '</b></div><span class="spacer"></span>' +
      (teach ? '<div class="rpick"><input class="inp sm" id="rdq" autocomplete="off" placeholder="🔍 Search slides: book, unit or title"><div class="rdl" id="rdl" hidden></div></div><button type="button" class="btn ghost sm" id="rnext" hidden title="Open the next lesson of this book">Next lesson ▸</button>' : '<span class="tag" id="rstate">Waiting for the teacher’s slides…</span>') +
      (teach ? '<label class="ronl" title="Students of this class get the room link from the Telegram bot 15 minutes before each lesson"><input type="checkbox" id="ronl"' + (c.online ? ' checked' : '') + '> 💻 Online class</label><button class="btn ghost sm" id="rlink" title="Copy the link students open to join this lesson">🔗 Student link</button>' : '') + '<button class="btn ghost sm" id="rchatb" title="Chat">💬 Chat<span class="rbadge" id="rbadge" hidden></span></button><button class="btn ghost sm" id="rvshow" hidden>🎥 Show video</button><button class="btn ghost sm" id="pf" title="Full screen: slides and video (F)">⛶</button></div><div id="rslides"><div class="empty" style="padding:60px 10px">' + (teach ? 'Search the lesson slides above (the student’s book comes first). Every student in the room sees the slide you show, click by click, your pen and your pointer.' : 'The slides appear here when your teacher starts presenting.') + '</div></div>' +
      '<p class="small" id="rsync" style="margin-top:8px"></p></div>' +
      '<aside class="rside"><div class="rvid" id="rvid"><div class="rvh" id="rvh"><span class="rvdot"></span><b>Live</b><small id="rvst"></small><span class="spacer"></span><button id="rvmic" class="ic" title="Microphone on/off" hidden>' + IC.mic + '</button><button id="rvcam" class="ic" title="Camera on/off" hidden>' + IC.cam + '</button><button id="rvscr" class="ic" title="Share your screen" hidden>' + IC.scr + '</button>' + (teach ? '<button id="rvguest" class="ic" title="Guest link: people join the video with or without an account">' + IC.link + '</button>' : '') + '<button id="rvend" class="ic end" title="End the call" hidden>' + IC.end + '</button>' + (teach ? '<button id="rvrec" class="ic rec" title="Record the lesson">' + IC.rec + '</button><span class="rvtime" id="rvtime" hidden></span>' : '') + '<button id="rvchat" class="ic" title="Chat">' + IC.chat + '<span class="rbadge" id="rbadge3" hidden></span></button><button class="ic" data-vre title="Restart the video">' + IC.re + '</button><button class="ic rvlay" data-vlay title="Video layout: side by side / stacked / strip at the bottom">▭</button><button class="ic" data-vsz title="Bigger / smaller">' + IC.sz + '</button><button class="ic vclose" data-vmin title="Close the video: the slides fill the screen (the call keeps going; 🎥 Show video brings it back)" aria-label="Close the video">✕</button></div><div class="rvb" id="rvideo"></div></div>' +
      '<div class="rchat" id="rchat" hidden><div class="rch"><b>Chat</b><span class="spacer"></span><button data-cx title="Close">✕</button></div><div class="rcl" id="rcl"><p class="small rce">Messages and files here go to everyone in the lesson.</p></div>' +
      '<form class="rcf" id="rcf"><div class="rcto">To: <b>Everyone</b></div><textarea class="rci" id="rci" rows="2" maxlength="500" autocomplete="off" placeholder="Type message here…"></textarea><div class="rctools"><label class="rcatt" title="Send a file (5 MB max)"><input type="file" id="rcfile" hidden>📎 File</label><span id="rcup" class="small"></span><span class="spacer"></span><button class="rcsend" title="Send" aria-label="Send"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M3 20.5 21 12 3 3.5l.01 6.6L15 12 3.01 13.9z"/></svg></button></div></form></div></aside>' +
      '<button class="rfsx" id="rfsx" title="Leave full screen">✕</button><button class="rfschat" id="rfschat" title="Chat">💬<span class="rbadge" id="rbadge2" hidden></span></button></div>';
    /* inside the Telegram bot the camera does not work on iPhone/iPad (Kseniia, 14 Dec 2026): students get one tap to open
       this room in Safari/Chrome, already signed in (a one-time link, browser-link). Android: a smaller hint. */
    (function () {
      if (teach) return;
      var W = window.Telegram && Telegram.WebApp, mini = !!(window.IF_TG || (W && W.initData)), ua = navigator.userAgent || '';
      var ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
      var inApp = mini || /Telegram/i.test(ua) || !!window.TelegramWebviewProxy;
      if (!inApp) return;
      var ru = !/^en/i.test(navigator.language || '');
      var b = document.createElement('div'); b.className = 'rtgbar' + (ios ? ' big' : '');
      b.innerHTML = '<b>📷 ' + (ios ? (ru ? 'В Telegram камера на iPhone/iPad не работает.' : 'The camera does not work inside Telegram on iPhone/iPad.') : (ru ? 'Камера не включается?' : 'Camera not working?')) + '</b> ' +
        '<span>' + (ru ? 'Откройте урок в браузере — вы уже будете в своём аккаунте.' : 'Open the lesson in your browser — you will already be signed in.') + '</span>' +
        '<button type="button" class="btn sm">' + (ios ? (ru ? '🧭 Открыть в Safari' : '🧭 Open in Safari') : (ru ? '🌐 Открыть в браузере' : '🌐 Open in the browser')) + '</button><button type="button" class="rtgx" title="Close">✕</button>';
      b.querySelector('.rtgx').onclick = function () { b.remove(); };
      b.querySelector('.btn').onclick = async function () {
        var btn = this; btn.disabled = true;
        var url = location.origin + '/me/#/room/' + classId;
        try { var x = await api('browser-link', { method: 'POST', body: { room: classId } }); if (x && x.link) url = x.link; } catch (e) {}
        if (W && W.openLink) { try { W.openLink(url); btn.disabled = false; if (/[?&]ext=1/.test(location.search) && W.close) setTimeout(function () { try { W.close(); } catch (e) {} }, 1200); return; } catch (e) {} }   // the bot's Join button: the room opens in the browser only (not twice)
        if (ios) { location.href = 'x-safari-' + url; setTimeout(function () { btn.disabled = false; }, 1500); return; }
        try { await navigator.clipboard.writeText(url); toast(ru ? 'Ссылка скопирована: вставьте её в Chrome или Safari' : 'Link copied: paste it into Chrome or Safari'); } catch (e) { prompt(ru ? 'Откройте эту ссылку в браузере' : 'Open this link in your browser', url); }
        btn.disabled = false;
      };
      var main = $('#room .rmain'); if (main) main.insertBefore(b, main.firstChild.nextSibling);
      if (/[?&]ext=1/.test(location.search) && mini) setTimeout(function () { try { b.querySelector('.btn').click(); } catch (e) {} }, 400);
    })();
    // the video: fixed at the top of the right-hand column (in full screen: pinned top right), like Zoom/Teams
    (function () {
      var w = $('#rvid');
      if (lsGet('ifc:rvid-big') === '1') w.classList.add('big');
      w.querySelector('[data-vsz]').onclick = function () { w.classList.toggle('big'); lsSet('ifc:rvid-big', w.classList.contains('big') ? '1' : '0'); };
      // minimised video (13 Dec 2026): in full screen the top bar is gone, so a floating "Show video" button brings it back
      var pill = document.createElement('button'); pill.className = 'rvpill'; pill.type = 'button'; pill.textContent = '🎥 Show video'; pill.hidden = true; $('#room').appendChild(pill);
      function vshow(on) { w.hidden = !on; $('#rvshow').hidden = on; pill.hidden = on; $('#room').classList.toggle('novid', !on); setTimeout(function () { if (ROOM && ROOM.redrawVideo) ROOM.redrawVideo(); try { dispatchEvent(new Event('resize')); } catch (e) {} }, 250); }   // 20 Dec 2026: a closed video gives its column to the slides
      w.querySelector('[data-vmin]').onclick = function () { vshow(false); };
      $('#rvshow').onclick = pill.onclick = function () { vshow(true); };
      // full screen like Zoom's screen-share view (5 Dec 2026): the slide fills the screen and the video floats on top,
      // side by side at the top right (h), stacked at the bottom right (v) or as a strip along the bottom (s).
      // Drag it by its bar; the layout and the place are remembered on this computer.
      var room = $('#room'), LAY = ['r', 'h', 'v', 's'], ICON = { r: '◨', h: '▭', v: '▯', s: '▁' };   // r (default, 13 Dec 2026): a column at the right, the slide moves left so nothing is covered
      var lay = LAY.indexOf(lsGet('ifc:vlay2')) >= 0 ? lsGet('ifc:vlay2') : 'r';
      var pos = null; try { pos = JSON.parse(lsGet('ifc:vpos-' + lay) || 'null'); } catch (e) {}
      function fs() { return !!(document.fullscreenElement || room.classList.contains('fsx')) && innerWidth >= 900 && !room.classList.contains('chaton'); }
      function place() {
        room.dataset.vlay = lay; w.querySelector('[data-vlay]').textContent = ICON[lay];
        if (!fs() || lay === 's' || lay === 'r' || !pos) { w.style.left = w.style.top = ''; if (lay === 'r' || lay === 's') w.style.width = w.style.height = ''; return; }
        if (pos.w) { w.style.setProperty('width', pos.w + 'px', 'important'); w.style.setProperty('height', pos.h + 'px', 'important'); }
        var r = w.getBoundingClientRect(), x = Math.min(Math.max(0, pos.x * innerWidth), innerWidth - r.width), y = Math.min(Math.max(0, pos.y * innerHeight), innerHeight - r.height);
        w.style.left = x + 'px'; w.style.top = y + 'px';
      }
      w.querySelector('[data-vlay]').onclick = function () {
        lay = LAY[(LAY.indexOf(lay) + 1) % LAY.length]; lsSet('ifc:vlay2', lay); pos = null; try { pos = JSON.parse(lsGet('ifc:vpos-' + lay) || 'null'); } catch (e) {}
        place(); setTimeout(function () { if (ROOM && ROOM.redrawVideo) ROOM.redrawVideo(); }, 250);
      };
      var bar = w.querySelector('.rvh');
      bar.addEventListener('pointerdown', function (e) {
        if (!fs() || lay === 's' || lay === 'r' || e.target.closest('button')) return;
        e.preventDefault(); var r = w.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; w.classList.add('drag');
        // the video iframe would swallow the mouse while dragging: a cover over it
        function mv(ev) { var x = Math.min(Math.max(0, ev.clientX - dx), innerWidth - r.width), y = Math.min(Math.max(0, ev.clientY - dy), innerHeight - r.height); w.style.left = x + 'px'; w.style.top = y + 'px'; }
        function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); w.classList.remove('drag');
          var q = w.getBoundingClientRect(); pos = { x: q.left / innerWidth, y: q.top / innerHeight, w: w.style.width ? q.width : 0, h: w.style.height ? q.height : 0 }; lsSet('ifc:vpos-' + lay, JSON.stringify(pos)); }
        addEventListener('pointermove', mv); addEventListener('pointerup', up);
      });
      // the floating box (▭ ▯) can be resized from the corner handle; the size is remembered with the place
      var grip = document.createElement('div'); grip.className = 'rvgrip'; grip.title = 'Drag to resize'; w.appendChild(grip);
      grip.addEventListener('pointerdown', function (e) {
        if (!fs() || lay === 's' || lay === 'r') return;
        e.preventDefault(); e.stopPropagation(); var r = w.getBoundingClientRect(); w.classList.add('drag');
        w.style.left = r.left + 'px'; w.style.top = r.top + 'px';
        function mv(ev) { var nw = Math.max(220, Math.min(innerWidth - r.left, ev.clientX - r.left)), nh = Math.max(160, Math.min(innerHeight - r.top, ev.clientY - r.top));
          w.style.setProperty('width', nw + 'px', 'important'); w.style.setProperty('height', nh + 'px', 'important'); }
        function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); w.classList.remove('drag');
          var q = w.getBoundingClientRect(); pos = { x: q.left / innerWidth, y: q.top / innerHeight, w: q.width, h: q.height }; lsSet('ifc:vpos-' + lay, JSON.stringify(pos));
          if (ROOM && ROOM.redrawVideo) setTimeout(ROOM.redrawVideo, 150); }
        addEventListener('pointermove', mv); addEventListener('pointerup', up);
      });
      document.addEventListener('fullscreenchange', function () { setTimeout(place, 80); });
      addEventListener('resize', place); new MutationObserver(function () { setTimeout(place, 30); }).observe(room, { attributes: true, attributeFilter: ['class'] });
      place();
    })();
    // video (JaaS inside the video box; ⟳ starts it again; the bar says how it is going)
    var rv = $('#rvideo');
    function vst(t, bad) { var e = $('#rvst'); if (e) { e.textContent = t ? ' · ' + t : ''; e.className = bad ? 'bad' : ''; } }
    // the lesson has ended (director, 5 Dec 2026): a clear "Lesson ended" card instead of a dark video box
    function hm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
    function endedCard(kind, at) {
      if (R.jitsi) { var j = R.jitsi; R.jitsi = null; R.vRestart = true; try { j.executeCommand('hangup'); } catch (e) {} setTimeout(function () { try { j.dispose(); } catch (e) {} R.vRestart = false; }, 600); }
      var mins = R.t0 ? Math.max(1, Math.round((at - R.t0) / 60000)) : 0;
      var title = kind === 'left' ? 'You left the lesson' : 'Lesson ended', sub = kind === 'teacher' ? 'Your teacher ended the lesson at ' + hm(at) + '. See you next time!' : kind === 'left' ? 'The lesson may still be going on.' : 'Ended at ' + hm(at) + (mins ? ' · ' + mins + ' min' : '') + '. Students see that the lesson has ended.';
      rv.innerHTML = '<div class="rcall rend"><div class="rend-ic">' + (kind === 'left' ? '👋' : '✓') + '</div><b>' + title + '</b><p class="small">' + sub + '</p><div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn sm" id="rvrejoin">⟳ ' + (teach ? 'Start again' : 'Join again') + '</button><a class="btn ghost sm" href="' + (teach ? '#/classroom' : '#/') + '">' + (teach ? '← IF Online Classroom' : '← My page') + '</a></div></div>';
      vst(kind === 'left' ? 'you left' : 'lesson ended', true);
      $('#rvrejoin').onclick = function () { var o = $('#rendov'); if (o) o.remove(); startVideo(); };
      if (kind === 'teacher' && !$('#rendov')) { var ov = document.createElement('div'); ov.id = 'rendov'; ov.className = 'rendov'; ov.innerHTML = '<div><div class="rend-ic">✓</div><h2>The lesson has ended</h2><p>' + esc(sub) + '</p><button class="btn ghost sm" type="button">Close</button></div>'; ov.querySelector('button').onclick = function () { ov.remove(); }; var rm = $('#room .rmain'); (rm || $('#room')).appendChild(ov); }
    }
    R.endedCard = endedCard;
    async function startVideo() {
      if (R.jitsi) { R.vRestart = true; try { R.jitsi.executeCommand('hangup'); } catch (e) {} await new Promise(function (r) { setTimeout(r, 500); }); try { R.jitsi.dispose(); } catch (e) {} }   // leave the call before joining again (no copies of you)
      R.jitsi = null; R.vRestart = false; R.vJoined = false;
      // one video call per person: a tab that starts the video tells every other room tab to leave its call
      try { R.vbc = R.vbc || new BroadcastChannel('ifc-video'); R.vtab = R.vtab || Math.random().toString(36).slice(2); R.vbc.postMessage({ room: classId, tab: R.vtab });
        R.vbc.onmessage = function (m) { var v = m.data || {}; if (v.tab !== R.vtab && R.jitsi && ROOM === R) { try { R.jitsi.executeCommand('hangup'); R.jitsi.dispose(); } catch (e) {} R.jitsi = null; rv.innerHTML = '<div class="rcall"><p class="small">You joined a video call in another tab' + (v.room !== classId ? ' (another lesson)' : '') + ', so this one was closed.</p><button class="btn" id="rvhere">🎥 Use the video here</button></div>'; $('#rvhere').onclick = startVideo; vst('in another tab'); } };
      } catch (e) {}
      var ifc = L.vmode === 'if' || !L.video;
      if (!ifc && !L.video) { rv.innerHTML = videoFallback(c); bindVideoButtons(); return; }
      rv.innerHTML = '<div id="jaas" class="jaas' + (ifc ? ' ifc' : '') + '"></div>'; vst('connecting…');
      try {
        if (R.vstarted) { var fresh = await api('classroom/live?class=' + encodeURIComponent(classId) + RUQ); if (fresh.video) L.video = fresh.video; if (fresh.rtc) L.rtc = fresh.rtc; if (fresh.vmode) L.vmode = fresh.vmode; }   // a new sign-in token
        R.vstarted = true;
        if (ifc) {
          await loadJs('/me/ifcall.js?v=3');
          for (var w = 0; w < 60 && !(R.client && R.client.connection.state === 'connected'); w++) await new Promise(function (r) { setTimeout(r, 250); });
          if (!R.client) throw new Error('the live connection is not ready');
          R.myCallId = R.myCallId || (((ME.user && ME.user.id) || 'u') + '-' + Math.random().toString(36).slice(2, 7));
          R.jitsi = new IFCall({ channel: R.client.channels.get(L.channel + ':rtc'), me: { id: R.myCallId, name: (ME.profile && ME.profile.name) || '' }, iceServers: (L.rtc || {}).iceServers, parentNode: $('#jaas'), teacher: teach,
            stream: R.pre && R.pre.stream, mic: R.pre && R.pre.mic, cam: R.pre && R.pre.cam, audioId: R.pre && R.pre.audioId, videoId: R.pre && R.pre.videoId });
          if (R.pre) R.pre.stream = null;   // used once: joining again asks the browser again
          if (R.ui) R.ui.call(R.jitsi);
        } else {
        await loadJs('https://8x8.vc/' + L.video.appId + '/external_api.js');
        R.jitsi = new JitsiMeetExternalAPI(L.video.domain, { roomName: L.video.room, jwt: L.video.jwt, parentNode: $('#jaas'), width: '100%', height: '100%',
          configOverwrite: { prejoinConfig: { enabled: false },
            /* clearer sound (director, 8 Dec 2026): the browser's echo cancelling, noise removal, level control and low-hum filter stay on,
               lost sound packets are sent twice (Opus RED: less robotic or broken speech on weak connections), mono voice at a steady
               bit rate, a warning when a microphone only picks up noise. AI noise removal stays off: on top of the browser's own it made voices shake (8 Dec) */
            disableAP: false, disableAEC: false, disableNS: false, disableAGC: false, disableHPF: false, enableOpusRed: true, enableNoisyMicDetection: true,
            audioQuality: { stereo: false, opusMaxAverageBitrate: 40000, enableOpusDtx: false },
            /* voices shaking on both ends (8 Dec): video was taking the bandwidth the voice needs. Cameras now send at most 360p
               (about 0.5 Mbps instead of up to 2.5), only the 4 most recent speakers' videos are received */
            resolution: 360, constraints: { video: { height: { ideal: 360, max: 360 }, width: { ideal: 640, max: 640 }, frameRate: { max: 20 } } },
            videoQuality: { maxBitratesVideo: { low: 150000, standard: 450000, high: 600000 } }, channelLastN: 4, enableLayerSuspension: true, prejoinPageEnabled: false, tileView: { numberOfVisibleTiles: 9 }, disableTileEnlargement: true, disableResponsiveTiles: false, disableSelfViewSettings: false, disableDeepLinking: true, startWithAudioMuted: false, startWithVideoMuted: false, toolbarButtons: ['microphone', 'camera', 'desktop', 'settings', 'hangup'], hideConferenceSubject: true, hideConferenceTimer: true, hideParticipantsStats: true, disableReactions: true, notifications: [], disableSelfViewSettings: true, toolbarConfig: { initialTimeout: 2500, timeout: 2500 } }, interfaceConfigOverwrite: { FILM_STRIP_MAX_HEIGHT: 90, SHOW_JITSI_WATERMARK: false, SHOW_WATERMARK_FOR_GUESTS: false, SHOW_BRAND_WATERMARK: false, DISABLE_JOIN_LEAVE_NOTIFICATIONS: true },
          userInfo: { displayName: (ME.profile && ME.profile.name) || '' } });
        }
        if (R.rtcMode) R.rtcMode();
        R.jitsi.addListener('videoConferenceJoined', function () { try { R.jitsi.executeCommand('setNoiseSuppressionEnabled', { enabled: false }); } catch (e) {} });   // the call remembers this per device: make sure it is off again after the 8 Dec test
        R.jitsi.addListener('videoConferenceJoined', function () { vst('connected'); tiles(); setTimeout(sizeBox, 800); if (teach) try { R.jitsi.executeCommand('toggleLobby', false); } catch (e) {} });
        // both of you side by side (tile view), also when someone joins later
        function tiles() { try { R.jitsi.executeCommand('setTileView', true); } catch (e) {} }
        // full screen / chat opened: the videos went dark (5 Dec 2026). Tile view off and on again makes Jitsi draw them in the new size.
        R.redrawVideo = function () { try { R.jitsi.executeCommand('setTileView', false); setTimeout(tiles, 180); } catch (e) {} };
        var lastN = 0, sizeBox = function () { try { var n = R.jitsi.getNumberOfParticipants(), w = $('#rvid'); w.classList.toggle('many', n >= 3);
          // tiles in one row (▭ and ▁) or one column (▯), not a cut-off 2×2 grid (director, 12 Dec 2026): the box grows with the number of people
          w.style.setProperty('--vn', Math.max(1, Math.min(n, 8))); if (n !== lastN) { lastN = n; if (R.redrawVideo) setTimeout(R.redrawVideo, 250); } } catch (x) {} };   // 3 or more people: a taller video box so every tile keeps its shape
        R.jitsi.addListener('participantJoined', function () { setTimeout(tiles, 400); setTimeout(sizeBox, 600); });
        R.jitsi.addListener('participantLeft', function () { setTimeout(sizeBox, 600); });
        // the microphone: a button in the bar shows whether the others can hear you (🔇 = they cannot)
        var mic = $('#rvmic'); mic.hidden = false;
        function micUi(muted) { mic.innerHTML = muted ? IC.micOff : IC.mic; mic.classList.toggle('off', !!muted); mic.title = muted ? 'Your microphone is OFF: the others cannot hear you. Click to turn it on.' : 'Microphone on. Click to mute.'; if (muted) vst('your microphone is off — click 🔇', true); else if (($('#rvst') || {}).textContent.indexOf('microphone') >= 0) vst('connected'); }
        mic.onclick = function () { try { R.jitsi.executeCommand('toggleAudio'); } catch (e) {} };
        R.jitsi.addListener('audioMuteStatusChanged', function (e) { micUi(e && e.muted); R.micMuted = !!(e && e.muted); if (!teach && R.micLocked && !R.micMuted) { try { R.jitsi.executeCommand('toggleAudio'); } catch (x) {} toast('Your teacher has muted you. Wait until the teacher lets you speak.'); } });
        R.jitsi.addListener('videoConferenceJoined', function (e) { R.myPid = e && e.id; });
        if (!teach) {
          var micClick = mic.onclick; mic.onclick = function () { if (R.micLocked && R.micMuted) { toast('Your teacher has muted you. Wait until the teacher lets you speak.'); return; } micClick(); };
          R.applyMic = function (was) { if (R.micLocked) { if (!R.micMuted) try { R.jitsi.executeCommand('toggleAudio'); } catch (x) {} if (!was) toast('🔇 Your teacher muted your microphone.'); } else if (was) toast('🎤 You can speak now: click the microphone.'); };
        } else {
          // the teacher: 👥 people list, mute one student (he cannot unmute) or everyone, and allow them again
          R.micLocks = R.micLocks || []; R.micAll = !!R.micAll;
          var sendMic = function () { if (R.ch) R.ch.publish('mic', { locks: R.micLocks, all: R.micAll }).catch(function () {}); };
          clearInterval(R.micT); R.micT = setInterval(function () { if (ROOM === R && (R.micAll || R.micLocks.length)) sendMic(); }, 10000);
          // the redesigned room shows the same list in its People panel: '*' = everyone, otherwise one person (ids = everyone in the call)
          R.setMicLock = function (id, ids) {
            if (id === '*') { R.micAll = !R.micAll; if (!R.micAll) R.micLocks = []; else try { R.jitsi.executeCommand('muteEveryone', 'audio'); } catch (x) {} }
            else { if (R.micAll) { R.micAll = false; R.micLocks = ids.slice(); } var i = R.micLocks.indexOf(id); if (i >= 0) R.micLocks.splice(i, 1); else R.micLocks.push(id); }
            sendMic();
          };
          var pb = document.getElementById('rvppl');
          if (R.ui) pb = document.createElement('button');
          else if (!pb) { pb = document.createElement('button'); pb.id = 'rvppl'; pb.className = 'ic'; pb.title = 'People: mute a student'; pb.textContent = '👥'; mic.parentNode.insertBefore(pb, mic); }
          pb.onclick = async function () {
            var old = document.getElementById('rvpop'); if (old) { old.remove(); return; }
            var ps = []; try { ps = await R.jitsi.getRoomsInfo().then(function (r) { return ((r && r.rooms && r.rooms[0]) || {}).participants || []; }); } catch (x) {}
            if (!ps.length) try { ps = R.jitsi.getParticipantsInfo(); } catch (x) {}
            ps = ps.map(function (p) { return { id: p.participantId || p.id, name: p.displayName || p.formattedDisplayName || 'Guest' }; }).filter(function (p) { return p.id && p.id !== R.myPid; });
            var pop = document.createElement('div'); pop.id = 'rvpop'; pop.className = 'rvpop';
            var draw = function () {
              pop.innerHTML = '<div class="rvpop-h"><b>People</b><button data-all="1" class="btn sm ' + (R.micAll ? '' : 'ghost') + '">' + (R.micAll ? '🎤 Allow everyone' : '🔇 Mute everyone') + '</button></div>' +
                (ps.length ? ps.map(function (p) { var l = R.micAll || R.micLocks.indexOf(p.id) >= 0; return '<div class="rvpop-r"><span>' + esc(p.name) + '</span><button data-id="' + esc(p.id) + '" class="btn sm ' + (l ? '' : 'ghost') + '">' + (l ? '🎤 Allow' : '🔇 Mute') + '</button></div>'; }).join('') : '<p class="small">No students in the call yet.</p>') +
                '<p class="small">A muted student cannot turn the microphone on until you allow it.</p>';
              pop.querySelectorAll('button').forEach(function (b) { b.onclick = function () {
                if (b.dataset.all) { R.micAll = !R.micAll; if (!R.micAll) R.micLocks = []; else try { R.jitsi.executeCommand('muteEveryone', 'audio'); } catch (x) {} }
                else { var id = b.dataset.id, i = R.micLocks.indexOf(id); if (R.micAll) { R.micAll = false; R.micLocks = ps.map(function (p) { return p.id; }); i = R.micLocks.indexOf(id); } if (i >= 0) R.micLocks.splice(i, 1); else R.micLocks.push(id); }
                sendMic(); draw(); }; });
            };
            draw(); $('#rvid').appendChild(pop);
          };
        }
        var cam = $('#rvcam'); cam.hidden = false;
        function camUi(off) { cam.innerHTML = off ? IC.camOff : IC.cam; cam.classList.toggle('off', !!off); cam.title = off ? 'Your camera is OFF: click to turn it on (allow the camera if the browser asks).' : 'Camera on. Click to turn it off.'; }
        cam.onclick = function () { try { R.jitsi.executeCommand('toggleVideo'); } catch (e) {} };
        R.jitsi.addListener('videoMuteStatusChanged', function (e) { camUi(e && e.muted); });
        // end the call (director, 17 Dec 2026): IF Call had no hang-up button. The teacher ending it ends the lesson for everyone.
        var endb = $('#rvend');
        if (endb) { endb.hidden = false; endb.title = teach ? 'End the call (ends the lesson for everyone)' : 'Leave the call';
          endb.onclick = function () { if (teach && !confirm('End the call? The lesson ends for everyone.')) return; try { R.jitsi.executeCommand('hangup'); } catch (e) {} }; }
        // guest link (director, 17 Dec 2026): anyone with the link joins the video; signed-in students can open the full room
        var gb = $('#rvguest');
        if (gb) gb.onclick = async function () {
          try { var x = await api('classroom/guest-link?class=' + encodeURIComponent(classId)); var ok = false; try { await navigator.clipboard.writeText(x.link); ok = true; } catch (e) {}
            modal('<h2>Guest link</h2><p class="small">' + (ok ? 'Copied. ' : '') + 'Send it to anyone who should join the video. People with an IF account can join with it; others type their name and join as a guest (video only, no slides or chat). It works for 24 hours.</p><input class="inp" readonly value="' + esc(x.link) + '" onclick="this.select()">');
          } catch (e) { toast('Could not make the guest link. Try again.'); }
        };
        // share the screen (director, 16 Dec 2026): both calls; not on phones (their browsers cannot share a screen)
        var scrb = $('#rvscr');
        if (scrb) {
          var canShare = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) && !/iPhone|iPad|Android/i.test(navigator.userAgent);
          scrb.hidden = !canShare; scrb.classList.remove('on'); scrb.title = 'Share your screen';
          scrb.onclick = function () { try { R.jitsi.executeCommand('toggleShareScreen'); } catch (e) {} };
          R.jitsi.addListener('screenSharingStatusChanged', function (e) { var on = !!(e && e.on); scrb.classList.toggle('on', on); scrb.title = on ? 'Stop sharing your screen' : 'Share your screen'; vst(on ? 'sharing your screen' : 'connected'); });
        }
        R.jitsi.addListener('videoConferenceJoined', function () { R.jitsi.isVideoMuted().then(camUi).catch(function () {}); });
        R.jitsi.addListener('videoConferenceJoined', function () { R.jitsi.isAudioMuted().then(micUi).catch(function () {}); });   // nobody waits to be let in
        R.jitsi.addListener('videoConferenceJoined', function () { R.t0 = R.t0 || Date.now(); });
        R.jitsi.addListener('videoConferenceJoined', function () { R.vJoined = true; });
        R.jitsi.addListener('videoConferenceLeft', function () {
          if (R.vRestart || ROOM !== R) return;
          if (!R.vJoined && L.vmode !== 'if') { L.vmode = 'if'; toast('The standard call failed: moving to IF Call.'); startVideo(); return; }   // 17 Dec 2026: a call that never started is not the end of the lesson
          var at = Date.now();
          if (teach) { if (R.ch) R.ch.publish('end', { at: at }).catch(function () {}); endedCard('ended', at); }   // the teacher left: the lesson is over for everyone
          else endedCard('left', at);
        });
        R.jitsi.addListener('errorOccurred', function (e) { var x = (e && e.error) || e || {}; vst((x.name || x.type || 'error') + (x.message ? ': ' + String(x.message).slice(0, 80) : ''), true);
          // 17 Dec 2026: when 8x8 refuses the call, move everyone to IF Call by itself (the teacher's page switches the class)
          var nm = String(x.name || x.type || '') + ' ' + String(x.message || '');
          if (L.vmode !== 'if' && /conferenceRequestFailed|connectionDropped|conference\.authenticationRequired|connection\.otherError|notAllowed/i.test(nm)) {
            if (teach) { api('classroom/live?class=' + encodeURIComponent(classId) + '&vmode=if').then(function (x2) { L.vmode = 'if'; if (x2.rtc) L.rtc = x2.rtc; if (R.client) R.client.channels.get(L.channel + ':rtc').publish('mode', { vmode: 'if' }).catch(function () {}); toast('The standard call failed: moving to IF Call.'); startVideo(); if (R.rtcMode) R.rtcMode(); }).catch(function () {}); }
            else { L.vmode = 'if'; toast('The standard call failed: moving to IF Call.'); startVideo(); }
          }
        });
        R.jitsi.addListener('cameraError', function (e) { vst('camera: ' + ((e && e.message) || 'not allowed'), true); });
        R.jitsi.addListener('micError', function (e) { vst('microphone: ' + ((e && e.message) || 'not allowed'), true); });
      } catch (e) { vst('could not start: ' + String(e && e.message || e).slice(0, 60), true); rv.innerHTML = videoFallback(c); bindVideoButtons(); }
    }
    function bindVideoButtons() {
      rv.querySelectorAll('[data-pop]').forEach(function (b) { b.onclick = function () { window.open(meetUrl(c), 'ifmeet', 'popup,width=520,height=760,left=' + Math.max(0, screen.availWidth - 540) + ',top=40'); }; });
      rv.querySelectorAll('[data-copy]').forEach(function (b) { b.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy) : Promise.reject()).then(function () { toast('Link copied'); }, function () { prompt('Copy this link', b.dataset.copy); }); }; });
    }
    $('#rvid [data-vre]').onclick = function () { startVideo(); };
    /* IF Call: the teacher can switch the class between the two kinds of call; students follow automatically */
    R.rtcMode = function () {
      var old = $('#rvmode'); if (old) old.remove(); return;   // 17 Dec 2026: 8x8 refuses every call, so there is nothing to switch to; IF Call only
      var b = document.createElement('button'); b.id = 'rvmode'; b.type = 'button'; b.className = 'rvmode small';
      b.textContent = L.vmode === 'if' ? '🌍 IF Call (works in Russia) · switch to the standard call' : 'Student in Russia? Switch to IF Call';
      b.onclick = async function () {
        var to = L.vmode === 'if' ? 'jaas' : 'if';
        try { var x = await api('classroom/live?class=' + encodeURIComponent(classId) + '&vmode=' + to); L.vmode = x.vmode; if (x.video) L.video = x.video; if (x.rtc) L.rtc = x.rtc; } catch (e) { return toast('Could not switch'); }
        if (R.client) R.client.channels.get(L.channel + ':rtc').publish('mode', { vmode: L.vmode }).catch(function () {});
        startVideo();
      };
      var rv0 = $('#rvid'); if (rv0) rv0.appendChild(b);
    };
    // the right-hand column always fits the screen, so the chat's typing line stays in view
    function fitSide() {
      var sd = document.querySelector('.rside'); if (!sd || ROOM !== R) return;
      if (document.fullscreenElement || document.querySelector('.fsx') || innerWidth < 900) { sd.style.height = ''; return; }
      var top = Math.max(12, sd.getBoundingClientRect().top); sd.style.height = Math.max(380, innerHeight - top - 12) + 'px';
    }
    addEventListener('scroll', fitSide, { passive: true }); addEventListener('resize', fitSide); document.addEventListener('fullscreenchange', function () { setTimeout(fitSide, 60); [450, 1500].forEach(function (t) { setTimeout(function () { if (ROOM === R) R.redrawVideo && R.redrawVideo(); }, t); }); });   // full screen: Jitsi redraws the videos in the new size (they went dark before) setTimeout(fitSide, 50);
    // the lesson record: check in now and once a minute while the room is open (who was there and for how long)
    function here() { if (ROOM !== R) return clearInterval(R.hereT); api('classroom/here', { method: 'POST', body: { class: classId, video: !!R.jitsi, deck: R.id || '' } }).catch(function () {}); }
    here(); R.hereT = setInterval(here, 60000);
    if ($('#ronl')) $('#ronl').onchange = function () { var on = this.checked; api('classroom/online', { method: 'POST', body: { class: classId, on: on } }).then(function () { c.online = on; toast(on ? 'Online class: students get the room link in Telegram 15 minutes before each lesson' : 'Online class switched off'); }, function () { toast('Could not save'); }); };
    if ($('#rlink')) $('#rlink').onclick = function () { var u = location.origin + '/me/#/room/' + classId; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('Student link copied: they sign in and join the video and slides at once'); }, function () { prompt('Copy this link for your students', u); }); };
    /* the redesigned room (me/room-ui.js): it arranges the elements above and asks for the camera before joining */
    R.ui = window.IFRoomUI ? IFRoomUI.mount({ R: R, teach: teach, label: c.label, name: (ME.profile && ME.profile.name) || '', toast: toast, toggleChat: toggleChat, start: startVideo }) : null;
    if (R.ui) R.ui.check(function (pre) { if (ROOM !== R) return; R.pre = pre; startVideo(); }); else startVideo();
    addEventListener('pagehide', function () { try { R.jitsi && R.jitsi.executeCommand('hangup'); } catch (e) {} });
    // the teacher's mouse on the slide: students see it as a red dot (sent at most 10 times a second)
    var ptrT = 0, ptrTrail = 0, ptrDot = null, ptrHide = 0;
    function sendPtr(e) {
      if (!teach || !R.inkCh) return;
      var pst = $('#pst'), cv = $('#pc'); if (!pst || !cv || pst.classList.contains('inking')) return;
      var q = slideXY(cv, e), x = q[0], y = q[1], now = Date.now();
      var out = x < 0 || x > 1 || y < 0 || y > 1;
      clearTimeout(ptrTrail);
      if (!out && now - ptrT < 100) { ptrTrail = setTimeout(function () { sendPtr(e); }, 110 - (now - ptrT)); return; }   // the last position always goes
      ptrT = now;
      R.inkCh.publish('ink', out ? { op: 'ptr', deck: R.id, hide: 1 } : { op: 'ptr', deck: R.id, x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 }).catch(function () {});
    }
    function showPtr(v) {
      var cw = document.querySelector('#pst .pzi'); if (!cw) return;
      if (!ptrDot || !cw.contains(ptrDot)) { ptrDot = document.createElement('div'); ptrDot.className = 'rptr'; cw.appendChild(ptrDot); }
      if (v.hide) { ptrDot.hidden = true; return; }
      ptrDot.hidden = false; ptrDot.style.left = (v.x * 100) + '%'; ptrDot.style.top = (v.y * 100) + '%';
      clearTimeout(ptrHide); ptrHide = setTimeout(function () { if (ptrDot) ptrDot.hidden = true; }, 4000);
    }
    // class chat (30 Nov 2026): everyone in the room writes; kept on this device for the lesson (Ably <channel>:chat)
    var chatKey = 'ifc:chat:' + classId, chatLog = [], unread = 0, myName = (ME.profile && ME.profile.name) || (teach ? 'Teacher' : 'Student');
    try { chatLog = JSON.parse(sessionStorage.getItem(chatKey) || '[]') || []; } catch (e) {}
    function chatOpen() { return !$('#rchat').hidden; }
    function badge() { ['rbadge', 'rbadge2', 'rbadge3'].forEach(function (id) { var b = $('#' + id); if (b) { b.hidden = !unread; b.textContent = unread > 9 ? '9+' : unread; } }); }
    function addMsg(m, mine) {
      if (!m || !(m.t || m.f) || chatLog.some(function (x) { return x.id === m.id; })) return;
      chatLog.push(m); chatLog = chatLog.slice(-200); try { sessionStorage.setItem(chatKey, JSON.stringify(chatLog)); } catch (e) {}
      drawMsg(m, mine);
      if (!mine && !chatOpen()) { unread++; badge(); }
    }
    function drawMsg(m, mine) {
      var l = $('#rcl'); if (!l) return; var e0 = l.querySelector('.rce'); if (e0) e0.remove();
      var me = m.u === myId(), d = document.createElement('div'); d.className = 'rcm' + (me ? ' me' : '') + (m.teach ? ' tch' : '');
      var t = new Date(m.at || Date.now()), nm = me ? 'Me' : (m.n || ''), ini = (nm.replace(/[^\p{L} ]/gu, '').trim().split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2) || '?').toUpperCase();
      var body = m.t ? '<div class="rct">' + esc(m.t) + '</div>' : '';
      if (m.f && m.f.id) {
        var fu = '/api/school/classroom/file?class=' + encodeURIComponent(classId) + '&id=' + encodeURIComponent(m.f.id), kb = m.f.size > 1048576 ? (m.f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(m.f.size / 1024)) + ' KB';
        body += /^image\//.test(m.f.type || '') ? '<a class="rcimg" href="' + fu + '" target="_blank" rel="noopener"><img src="' + fu + '" alt="' + esc(m.f.name) + '" loading="lazy"></a>'
          : '<a class="rcfile" href="' + fu + '&dl=1"><span class="rcfi">' + esc((m.f.name.split('.').pop() || 'file').slice(0, 4).toUpperCase()) + '</span><span><b>' + esc(m.f.name) + '</b><small>' + kb + ' · Download</small></span></a>';
      }
      d.innerHTML = '<span class="rcav">' + esc(ini) + '</span><div class="rcbx"><small><b>' + esc(nm) + '</b>' + (m.teach && !me ? ' · Teacher' : '') + ' <span>' + ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2) + '</span></small>' + body + '</div>';
      l.appendChild(d); l.scrollTop = l.scrollHeight;
    }
    function myId() { return (USER && USER.id) || myName; }
    chatLog.forEach(function (m) { drawMsg(m); });
    if (lsGet('ifc:chat-closed') !== '1' && !(R.ui && R.ui.narrow())) setTimeout(function () { toggleChat(true, true); }, 0);   // the chat shows from the start (closing it is remembered)
    function toggleChat(on, quiet) { var c = $('#rchat'); c.hidden = on == null ? !c.hidden : !on; $('#room').classList.toggle('chaton', !c.hidden); if ((document.fullscreenElement || document.querySelector('.room.fsx')) && R.redrawVideo) setTimeout(R.redrawVideo, 300); if (!c.hidden) { unread = 0; badge(); setTimeout(function () { var i = $('#rci'); if (i && !quiet) i.focus(); var l = $('#rcl'); l.scrollTop = l.scrollHeight; }, 30); } }
    $('#rchatb').onclick = function () { toggleChat(); }; $('#rfschat').onclick = function () { toggleChat(); }; $('#rvchat').onclick = function () { toggleChat(); if (!$('#rchat').hidden) lsSet('ifc:chat-closed', '0'); };
    $('#rchat').querySelector('[data-cx]').onclick = function () { toggleChat(false); lsSet('ifc:chat-closed', '1'); };
    $('#rchatb').addEventListener('click', function () { if (!$('#rchat').hidden) lsSet('ifc:chat-closed', '0'); });
    $('#rci').addEventListener('keydown', function (e) { e.stopPropagation(); });   // typing does not move the slides
    /* Recording (director, 3 Dec 2026): the teacher records the lesson tab (slides, video call, sound) together with their
       microphone, in the browser; the file is saved on the teacher's computer when the recording stops. Everyone in the
       lesson is told in the chat when recording starts and stops. Nothing is uploaded. */
    (function () {
      var b = $('#rvrec'); if (!b) return;
      var rec = null, parts = [], streams = [], t0 = 0, tick = null, tm = $('#rvtime');
      var say = function (t) { var m = { id: Date.now().toString(36), u: myId(), n: myName, t: t, at: Date.now(), teach: true }; addMsg(m, true); if (R.chatCh) R.chatCh.publish('msg', m).catch(function () {}); };
      var stopAll = function () { streams.forEach(function (st) { st.getTracks().forEach(function (k) { try { k.stop(); } catch (e) {} }); }); streams = []; clearInterval(tick); tm.hidden = true; b.innerHTML = IC.rec; b.classList.remove('on'); b.title = 'Record the lesson'; };
      var mmss = function (x) { x = Math.floor(x / 1000); return (x >= 3600 ? Math.floor(x / 3600) + ':' : '') + String(Math.floor(x / 60) % 60).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
      b.onclick = async function () {
        if (rec) { try { rec.stop(); } catch (e) {} return; }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia || !window.MediaRecorder) { toast('Recording needs Chrome, Edge or Firefox on a computer'); return; }
        try {
          toast('Choose “This tab” and tick “Share tab audio” to record the slides and the call');
          // the browser's "choose what to share" prompt closes full screen (5 Dec 2026): keep the full-screen look, and go back to real full screen if allowed
          var wasFs = !!(document.fullscreenElement || document.querySelector('.room.fsx')), roomEl = $('#room');
          var keepLook = function () { if (wasFs && !document.fullscreenElement && roomEl && !roomEl.classList.contains('fsx')) { roomEl.classList.add('fsx', 'fsx-temp'); document.body.classList.add('fsx-on'); document.dispatchEvent(new Event('fullscreenchange')); } };
          var backToFs = function () {
            if (!wasFs || document.fullscreenElement || !roomEl) return;
            keepLook();
            try { var pr = (roomEl.requestFullscreen || roomEl.webkitRequestFullscreen).call(roomEl); if (pr && pr.then) pr.then(function () { roomEl.classList.remove('fsx', 'fsx-temp'); document.body.classList.remove('fsx-on'); }).catch(function () { toast('Recording. Press F or ⛶ to fill the whole screen again'); }); } catch (e) {}
          };
          var onFs = function () { if (!document.fullscreenElement && wasFs) { document.removeEventListener('fullscreenchange', onFs); setTimeout(keepLook, 0); } };
          document.addEventListener('fullscreenchange', onFs); setTimeout(function () { document.removeEventListener('fullscreenchange', onFs); }, 60000);
          var scr = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 24 }, audio: true, preferCurrentTab: true, selfBrowserSurface: 'include', systemAudio: 'include' }); streams.push(scr);
          var mic = null; try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); streams.push(mic); } catch (e) {}
          backToFs();
          var ac = new (window.AudioContext || window.webkitAudioContext)(), dst = ac.createMediaStreamDestination();
          [scr, mic].forEach(function (st) { if (st && st.getAudioTracks().length) ac.createMediaStreamSource(st).connect(dst); });
          var mix = new MediaStream(scr.getVideoTracks().concat(dst.stream.getAudioTracks()));
          var type = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].filter(function (x) { return MediaRecorder.isTypeSupported(x); })[0] || '';
          rec = new MediaRecorder(mix, type ? { mimeType: type, videoBitsPerSecond: 2500000 } : undefined); parts = [];
          rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) parts.push(ev.data); };
          rec.onstop = function () {
            var ext = /mp4/.test(rec.mimeType) ? 'mp4' : 'webm', blob = new Blob(parts, { type: rec.mimeType || 'video/webm' }), a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = 'IF lesson ' + c.label.replace(/[^\w\- ]+/g, '') + ' ' + new Date().toISOString().slice(0, 16).replace('T', ' ').replace(':', '-') + '.' + ext;
            document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 60000);
            try { ac.close(); } catch (e) {} rec = null; stopAll(); say('⏹ Recording stopped.'); toast('Recording saved to your Downloads');
          };
          scr.getVideoTracks()[0].addEventListener('ended', function () { if (rec && rec.state !== 'inactive') rec.stop(); });   // "Stop sharing" in the browser bar
          rec.start(5000); t0 = Date.now(); tm.hidden = false; tm.textContent = '00:00'; tick = setInterval(function () { tm.textContent = mmss(Date.now() - t0); }, 1000);
          b.innerHTML = IC.stop; b.classList.add('on'); b.title = 'Stop recording (the file is saved on this computer)';
          say('⏺ This lesson is being recorded by the teacher.');
          if (!scr.getAudioTracks().length) toast('No tab sound shared: only your microphone is recorded. Stop and choose “Share tab audio” to include the students.');
        } catch (e) { rec = null; stopAll(); if (e && e.name !== 'NotAllowedError') toast('Recording could not start'); }
      };
      window.addEventListener('beforeunload', function (ev) { if (rec) { ev.preventDefault(); ev.returnValue = ''; } });
    })();
    $('#rci').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#rcf').requestSubmit(); } });
    $('#rcfile').onchange = async function () {
      var f = this.files && this.files[0]; this.value = ''; if (!f) return;
      if (f.size > 5 * 1024 * 1024) { toast('Files up to 5 MB'); return; }
      if (!R.chatCh) { toast('Chat needs the live connection'); return; }
      var up = $('#rcup'); up.innerHTML = '<span class="spin"></span> ' + esc(f.name);
      try {
        var send = function () { return fetch('/api/school/classroom/file?class=' + encodeURIComponent(classId), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-File-Name': encodeURIComponent(f.name) }, body: f }); };
        var res = await send(); if (res.status === 401) { try { await ID.refreshSession(); } catch (e) {} res = await send(); }
        var d = await res.json().catch(function () { return {}; }); if (!res.ok || !d.file) throw new Error(d.error || res.status);
        var m = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), u: myId(), n: myName, t: '', f: d.file, at: Date.now(), teach: !!teach };
        addMsg(m, true); R.chatCh.publish('msg', m).catch(function () { toast('File not sent: no connection'); });
        up.textContent = '';
      } catch (e) { up.textContent = ''; toast(e.message === 'too-big' ? 'Files up to 5 MB' : 'The file could not be sent. Please try again.'); }
    };
    $('#rcf').onsubmit = function (e) {
      e.preventDefault(); var i = $('#rci'), t = i.value.trim(); if (!t) return;
      var m = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), u: myId(), n: myName, t: t.slice(0, 500), at: Date.now(), teach: !!teach };
      i.value = ''; addMsg(m, true);
      if (R.chatCh) R.chatCh.publish('msg', m).catch(function () { toast('Message not sent: no connection'); });
      else toast('Chat needs the live connection');
    };
    if (teach) { $('#rslides').addEventListener('pointermove', sendPtr); $('#rslides').addEventListener('pointerleave', function () { if (R.inkCh && R.id) R.inkCh.publish('ink', { op: 'ptr', deck: R.id, hide: 1 }).catch(function () {}); }); }
    // slides
    async function open(id, n, k) {
      var d = decks.filter(function (x) { return x.id === id; })[0]; if (!d) return;
      if (d.live) { if (R.canvas && R.id === id) return; closeCanvas(); R.lock = null; R.cur = { n: 1 }; if (teach) { await openCanvas(id); if (R.onOpen) R.onOpen(); } return; }   // no slides: straight to the tasks
      var key = null; try { key = (d.plain || d.store) ? null : await contentKey(d.k); } catch (e) {}
      if (!d.plain && !d.store && !key) { R.lock = teach ? id : null; canvasBtn();   // locked slides do not lock the interactive lesson
        $('#rslides').innerHTML = '<div class="empty" style="padding:40px 10px">' + (teach ? 'Unlock the lesson slides once in <a href="#/present/' + d.id + '">IF Online Classroom</a>, then come back.' : 'These slides are not open yet. Please tell your teacher.') + '</div>'; return; }
      if (R.deck) R.deck.stop(); closeCanvas();
      R.id = id; R.lock = null; R.cur = { n: n || 1, s: undefined }; $('#rslides').innerHTML = stageHtml(d); if (R.onOpen) R.onOpen();
      if (!teach) { var st = $('#rstate'); if (st) st.textContent = d.unit + ' · ' + d.title; }
      R.deck = await mountDeck(d, key, teach ? { start: n || 1, noFs: true, fsEl: R.ui ? document.documentElement : $('#room'), onAudio: function (m) { if (R.ch) { m.deck = R.id; R.ch.publish('aud', m).catch(function () {}); } }, posKey: posKey(id, classId), onMove: function (i, x) { publish(i, x); queuePos(classId, id, i); }, onInk: function (m) { if (R.inkCh) { m.deck = R.id; R.inkCh.publish('ink', m).catch(function () {}); } }, allowed: !!R.allow, onAllow: function (on) { R.allow = on; sendPerm(); toast(on ? 'Students can now draw on the slide' : 'Students can no longer draw'); } }
        : { start: n || 1, follow: true, noFs: true, fsEl: R.ui ? document.documentElement : $('#room'), onInk: function (m) { if (R.inkCh && R.allow) { m.deck = R.id; R.inkCh.publish('ink', m).catch(function () {}); } }, onAllowed: function () { toast('Your teacher lets you draw on the slide ✏️'); } });
      if (!teach && R.deck.allow) R.deck.allow(!!R.allow);
      if (teach) { audioQR(d); ifgeMedia(d); }
      (R.inkWait || []).forEach(function (m) { if (m.deck === R.id && R.deck.ink) R.deck.ink(m); }); R.inkWait = [];
      if (!teach && k) R.deck.set(n, k);
    }
    /* Interactive lessons (27 Dec 2026, me/canvas.js + netlify/lib/canvas.mjs): the same lesson as tasks that each student does on
       their own screen, in the place of the slides. The slides stay one tap away. "state" says which of the two is open: cv is
       the number of the last change, and a student's page asks the server for its own view when that number is new. */
    function stateMsg() { var m = { deck: R.id, n: R.cur.n, s: R.cur.s }; if (R.canvas) m.cv = R.cv || 1; return m; }
    function closeCanvas() { if (R.canvas) { R.canvas.stop(); R.canvas = null; $('#room').classList.remove('cv-on'); if (R.ui && R.ui.place) R.ui.place(); } canvasBtn(); }
    function cvApi(q, o) { return api(q + '&pv=' + CVER, o).then(function (x) { if (x && x.player) newer(x.player); return x; }); }
    /* The server has a newer player: load it and put it in the place of the old one, when nobody is in the middle of something there.
       Answers that were not sent yet and the teacher's own copy are kept in the tab and come back with the new player. The call and
       the rest of the room stay as they are. */
    async function newer(v) {
      if (v === CVER || R.cvTry && R.cvTry.v === v && Date.now() - R.cvTry.at < 60e3) return; R.cvTry = { v: v, at: Date.now() };
      var was = CVER, P = null; CVER = v; try { P = await loadCanvas(); } catch (e) {}
      if (!P || P.v !== v) { CVER = was; if (teach && ROOM === R && R.cvSaid !== v) { R.cvSaid = v; toast('A new version of the lesson player is ready. Please reload this page after the lesson.'); } return; }
      (function swap() {
        if (ROOM !== R || !R.canvas || R.canvas.v === v) return; if (R.canvas.busy && R.canvas.busy()) return void setTimeout(swap, 1000);
        R.canvas.stop(); $('#rslides').innerHTML = '<div class="cv" id="cv"></div>'; R.cvMount(P); if (R.ui && R.ui.place) R.ui.place();
      })();
    }
    async function openCanvas(id, cv, home) {   // home: a student's homework, on their own; the lesson replaces it when the teacher opens something
      if (R.canvasWait) return; R.canvasWait = true;
      try {
        var P = await loadCanvas(); if (ROOM !== R) return;
        var q = 'classroom/canvas?class=' + encodeURIComponent(classId);
        if (teach) { R.cv = (await cvApi(q, { method: 'POST', body: { op: 'open', lesson: id } })).rev; P = await loadCanvas(); }   // the answer may name a newer player
        if (ROOM !== R) return; if (R.deck) { R.deck.stop(); R.deck = null; }
        R.id = id; R.homeOn = !!home; R.cur = R.cur || { n: 1 }; if (!teach && !home) { var cd = decks.filter(function (x) { return x.id === id; })[0]; if (cd && $('#rstate')) $('#rstate').textContent = cd.unit + ' · ' + cd.title; } $('#rslides').innerHTML = '<div class="cv" id="cv"></div>'; $('#room').classList.add('cv-on');
        R.cvMount = function (P) { canvasCss(P.v || CVER); R.canvas = P.mount({ root: $('#cv'), teach: teach, toast: toast, home: !!home, homework: function () { return cvApi(q + '&home=1'); }, leave: home ? function () { closeCanvas(); R.id = null; R.homeOn = false; $('#rslides').innerHTML = '<div class="empty" style="padding:40px 10px">Your teacher opens the lesson here.</div>'; } : null, call: function (body) { return cvApi(q, body ? { method: 'POST', body: body } : {}); }, media: function (f, hw) { return '/api/school/' + q + (hw ? '&hw=' + encodeURIComponent(hw) : '') + '&media=' + encodeURIComponent(f); },
          moved: function (rev) { R.cv = rev; if (R.ch) R.ch.publish('state', stateMsg()).catch(function () {}); }, nudge: function () { if (R.inkCh) R.inkCh.publish('cv', {}).catch(function () {}); }, live: function () { return !!(R.client && R.client.connection.state === 'connected'); },
          slides: function () { open(id, R.cur.n || 1); setTimeout(function () { publish(R.cur.n, R.cur.s); }, 300); } }); };
        R.cvMount(P);
        if (R.ui && R.ui.place) R.ui.place(); canvasBtn(); if (teach && R.ch) R.ch.publish('state', stateMsg()).catch(function () {});
      } catch (e) { if (teach) toast((idx.live[c.deckBook] || []).some(function (x) { return x.id === id; }) ? 'This lesson did not open. The director opens the course for a class in IF Online Classroom.' : 'The interactive lesson did not open. The slides are still here.'); } finally { R.canvasWait = false; }
    }
    if (!teach) cvApi('classroom/canvas?home=1&class=' + encodeURIComponent(classId)).then(function (x) {
      var todo = (x.home || []).filter(function (h) { return !h.done; }).length; if (ROOM !== R || !(x.home || []).length || $('#rhw')) return;
      var b = document.createElement('button'); b.type = 'button'; b.id = 'rhw'; b.className = 'btn ghost sm'; b.textContent = 'Homework' + (todo ? ' (' + todo + ')' : ''); b.onclick = function () { if (!R.canvas) openCanvas(null, 0, true); else if (!R.homeOn) toast('Your homework is under “At home” at the end of the lesson.'); }; $('.pvbar').appendChild(b);
    }).catch(function () {});
    function canvasBtn() { var b = $('#rcv'); if (!b) return; var id = R.lock || R.id; b.hidden = !id || (R.canvases || []).indexOf(id) < 0 || decks.some(function (x) { return x.id === id && x.live; }); b.setAttribute('aria-pressed', String(!!R.canvas)); b.textContent = R.canvas ? 'Slides' : 'Interactive'; b.title = R.canvas ? 'Go back to the slides' : 'Open this lesson as interactive tasks'; }
    if (teach) cvApi('classroom/canvas?list=1&class=' + encodeURIComponent(classId)).then(function (x) {
      if (ROOM !== R || !(x.lessons || []).length) return; R.canvases = x.lessons;
      var b = document.createElement('button'); b.type = 'button'; b.id = 'rcv'; b.className = 'btn ghost sm'; b.onclick = function () { if (R.canvas) R.canvas.slides(); else openCanvas(R.lock || R.id); };
      $('.pvbar').insertBefore(b, $('.rpick') ? $('.rpick').nextSibling : null); canvasBtn();
    }).catch(function () {});   // switched off: the room is as before
    var last = 0, timer = null;
    function sendPerm() { if (R.inkCh) R.inkCh.publish('ink', { op: 'perm', on: !!R.allow }).catch(function () {}); }
    function publish(i, x) {
      if (!R.ch) return;
      R.cur = { n: i, s: x };
      var send = function () { last = Date.now(); R.ch.publish('state', stateMsg()).catch(function () {}); };
      clearTimeout(timer); if (Date.now() - last > 120) send(); else timer = setTimeout(send, 120);
    }
    if (L.token) {
      try {
        await loadJs('/live/vendor/ably.min.js');
        var A = window.AblyPubSub || window.Ably, o = { authCallback: function (p, cb) { api('classroom/live?class=' + encodeURIComponent(classId)).then(function (x) { cb(null, x.token); }, function (e) { cb(String(e), null); }); }, echoMessages: false, disconnectedRetryTimeout: 2000 };
        R.client = A.createClient ? A.createClient(o) : new A.Realtime(o);
        R.ch = R.client.channels.get(L.channel, teach ? undefined : { params: { rewind: '1' } });
        // IF Call: someone joined with IF Call (a student in Russia), or the teacher switched: everyone moves to the same kind of call
        R.client.channels.get(L.channel + ':rtc').subscribe(function (m) {
          if (ROOM !== R) return; var d = m.data || {};
          var to = m.name === 'mode' ? d.vmode : (m.name === 'rtc' && d.t === 'hello' ? 'if' : '');
          if (!to || to === L.vmode || (to === 'if' && L.vmode === 'if')) return;
          L.vmode = to; if (to === 'if') toast('🌍 Someone joined from Russia: the video moves to IF Call.'); startVideo();
        });
        R.client.connection.on(function (x) {
          var el = $('#rsync'); if (!el || ROOM !== R) return;
          if (R.ui) R.ui.live(x.current);
          if (x.current === 'connected') { el.textContent = teach ? '● Live: students see your slide, pen and pointer.' : '● Live: your slides follow the teacher.'; el.className = 'small live-ok'; return; }
          var why = x.reason ? ' (' + (x.reason.code ? x.reason.code + ': ' : '') + String(x.reason.message || '').slice(0, 120) + ')' : '';
          el.className = 'small live-bad';
          el.textContent = x.current === 'connecting' ? 'Connecting the live slides…' : x.current === 'failed' || x.current === 'suspended' ? '⚠️ Live slides are not connected' + why + '. Reload the page; if it stays, tell the director.' : 'Reconnecting…' + why;
        });
        R.inkCh = R.client.channels.get(L.channel + ':ink', teach ? undefined : { params: { rewind: '1' } });
        if (L.chat !== false) { R.chatCh = R.client.channels.get(L.channel + ':chat', { params: { rewind: '50' } }); R.chatCh.subscribe('msg', function (m) { if (ROOM === R) addMsg(m.data || {}, (m.data || {}).u === myId()); }); }
        // students' pen (5 Dec 2026): only while the teacher allows it; the teacher's "perm" message says so (and is repeated for late joiners)
        R.inkCh.subscribe('ink', function (m) { var v = m.data || {}, fromStu = /^stu-/.test(m.clientId || ''); if (ROOM !== R) return;
          if (v.op === 'perm') { if (fromStu) return; R.allow = !!v.on; if (R.deck && R.deck.allow) R.deck.allow(R.allow); return; }
          if (fromStu && (!R.allow || v.op !== 'seg')) return;
          if (teach && !fromStu) return;
          if (teach) { if (v.deck === R.id && R.deck && R.deck.ink) R.deck.ink(v); return; }
          if (v.op === 'ptr') { if (v.deck === R.id) showPtr(v); return; } if (v.deck === R.id && R.deck && R.deck.ink) R.deck.ink(v); else { R.inkWait = (R.inkWait || []).slice(-40); R.inkWait.push(v); } });
        if (teach) R.permT = setInterval(function () { if (ROOM === R && R.allow) sendPerm(); }, 15000);
        /* Director, 11 Dec 2026: a student who joined after the last slide change saw no slides until the teacher moved on.
           The teacher now sends the current slide when a student comes in, and every 10 s for anyone still waiting. */
        if (teach) {
          var resend = function () { if (ROOM === R && R.ch && R.id && R.cur) R.ch.publish('state', stateMsg()).catch(function () {}); };
          R.ch.presence.subscribe('enter', function () { setTimeout(resend, 300); });
          R.stateT = setInterval(resend, 10000);
          setTimeout(resend, 1500);
        }
        // mic lock (5 Dec 2026): a student the teacher muted cannot unmute until the teacher allows it
        if (!teach) R.ch.subscribe('mic', function (m) { var v = m.data || {}; if (ROOM !== R) return; var was = !!R.micLocked; R.micLocked = !!v.all || (v.locks || []).indexOf(R.myPid) >= 0; if (R.applyMic) R.applyMic(was); });
        if (!teach) R.ch.subscribe('end', function (m) { if (ROOM === R && m.data && m.data.at && Date.now() - m.data.at < 20 * 60e3) endedCard('teacher', m.data.at); });
        if (!teach) R.ch.subscribe('aud', function (m) { var v = m.data || {}; if (ROOM !== R || v.deck !== R.id || !R.deck || !R.deck.audio) return; R.deck.audio(v); });
        if (teach) R.inkCh.subscribe('cv', function () { if (ROOM === R && R.canvas) R.canvas.poke(); });
        if (!teach) R.ch.subscribe('state', function (m) { var v = m.data || {}; if (ROOM !== R || !v.deck) return; if (R.homeOn) { closeCanvas(); R.id = null; R.homeOn = false; } if (v.cv) { if (R.canvas && R.id === v.deck) R.canvas.poke(v.cv); else openCanvas(v.deck, v.cv); return; } if (R.canvas) { open(v.deck, v.n, v.s); return; } if (v.deck !== R.id) open(v.deck, v.n, v.s); else if (R.deck) R.deck.set(v.n, v.s); });
        else R.ch.presence.enter({ teacher: true }).catch(function () {});
        if (!teach) R.ch.presence.enter({ student: true }).catch(function () {});
      } catch (e) { $('#rsync').textContent = 'Live sync is not available right now — students can still follow on the shared screen.'; }
    } else $('#rsync').textContent = teach ? 'Live sync needs the Ably key (the same one as IF Live).' : '';
    if (teach) {
      // the slide picker: the student's own book first (remembered for this class), search across every book
      var q = $('#rdq'), dl = $('#rdl');
      function label(d) { return d.unit + ' · ' + d.title; }
      function list(term) {
        term = String(term || '').toLowerCase().trim();
        var words = term.split(/\s+/).filter(Boolean), hit = function (d) { var t = (bookName(d.book) + ' ' + d.book + ' ' + d.unit + ' ' + d.title).toLowerCase(); return words.every(function (w) { return t.indexOf(w) >= 0; }); };
        var score = function (d) { var u = String(d.unit).toLowerCase(); return words.some(function (w) { return w === u; }) ? 0 : 1; };   // "1a" finds unit 1A before 11A
        var mine = mineFirst.filter(hit), rest = decks.filter(function (d) { return mineFirst.indexOf(d) < 0 && hit(d); });
        if (words.length) { mine.sort(function (a, b) { return score(a) - score(b); }); rest.sort(function (a, b) { return score(a) - score(b); }); }
        if (!term) rest = [];   // empty search: only the class's book (type to search the others)
        var by = {}, order = []; rest.forEach(function (d) { if (!by[d.book]) { by[d.book] = []; order.push(d.book); } by[d.book].push(d); });
        var h = '';
        if (mine.length) h += '<div class="rdg">⭐ ' + esc(bookName(mineFirst[0].book)) + ' · this class</div>' + mine.slice(0, 80).map(function (d) { return '<button data-d="' + esc(d.id) + '"' + (d.id === R.id ? ' class="on"' : '') + '>' + esc(label(d)) + '</button>'; }).join('');
        order.slice(0, 12).forEach(function (b) { h += '<div class="rdg">' + esc(bookName(b)) + '</div>' + by[b].slice(0, 40).map(function (d) { return '<button data-d="' + esc(d.id) + '">' + esc(label(d)) + '</button>'; }).join(''); });
        if (!h) h = '<p class="small" style="padding:10px">' + (term ? 'Nothing found for “' + esc(term) + '”.' : 'Type a book, unit or title, e.g. “gold 2a” or “bucket list”.') + '</p>';
        if (!term && mine.length) h += '<p class="small" style="padding:8px 10px;opacity:.75">Type to search every book.</p>';
        dl.innerHTML = h; dl.hidden = false;
      }
      function pick(id) {
        var d = decks.filter(function (x) { return x.id === id; })[0]; if (!d) return;
        dl.hidden = true; q.value = bookName(d.book) + ' · ' + label(d); q.blur();
        open(id, id === c.lastDeck ? +(lsGet(posKey(id, classId)) || (L.class.pos || {})[id] || 1) : 1); history.replaceState(null, '', location.pathname + location.search + '#/room/' + classId + '/' + id);
        if (d.book !== c.deckBook) mineFirst = decks.filter(function (x) { return x.book === d.book; });
        c.deckBook = d.book; c.lastDeck = id;
        api('classroom/deck', { method: 'POST', body: { class: classId, deck: id, book: d.book } }).catch(function () {});
      }
      /* Director, 11 Dec 2026: move to the next lesson during the call — the next deck of the same book, in book order;
         the students' screens follow as with any slide change */
      var nextOf = function () { var cur = decks.filter(function (x) { return x.id === R.id; })[0]; if (!cur) return null; var same = decks.filter(function (x) { return x.book === cur.book; }); return same[same.indexOf(cur) + 1] || null; };
      var nb = $('#rnext');
      R.onOpen = function () { canvasBtn(); var nx = nextOf(); if (!nb) return; nb.hidden = !nx; if (nx) nb.title = 'Next lesson: ' + label(nx); };
      if (nb) nb.onclick = function () { var nx = nextOf(); if (nx) pick(nx.id); };
      q.addEventListener('focus', function () { q.select(); list(''); });
      q.addEventListener('input', function () { list(q.value); });
      q.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') { dl.hidden = true; q.blur(); } if (e.key === 'Enter') { var b = dl.querySelector('button[data-d]'); if (b) pick(b.dataset.d); } });
      dl.addEventListener('mousedown', function (e) { var b = e.target.closest('[data-d]'); if (b) { e.preventDefault(); pick(b.dataset.d); } });
      document.addEventListener('mousedown', function (e) { if (dl && !dl.hidden && !e.target.closest('.rpick')) dl.hidden = true; });
      var first = deckId || c.lastDeck;
      if (first && decks.some(function (x) { return x.id === first; })) { var d0 = decks.filter(function (x) { return x.id === first; })[0]; q.value = bookName(d0.book) + ' · ' + label(d0); open(first, +((L.class.pos || {})[first] || lsGet(posKey(first, classId)) || 1)); if (!deckId) history.replaceState(null, '', location.pathname + location.search + '#/room/' + classId + '/' + first); }
    }
    $('#pf').onclick = function () { fsToggle(R.ui ? document.documentElement : $('#room')); };   // the redesigned room already fills the page, so messages stay visible in full screen
    $('#rfsx').onclick = function () { var r0 = $('#room'); if (r0.classList.contains('fsx-temp')) { r0.classList.remove('fsx', 'fsx-temp'); document.body.classList.remove('fsx-on'); document.dispatchEvent(new Event('fullscreenchange')); } else fsToggle(r0); };
  }
  function groupOptions(decks, first) {
    var by = {}, order = [];
    first.concat(decks).forEach(function (d) { var b = d.book; if (!by[b]) { by[b] = []; order.push(b); } if (by[b].indexOf(d) < 0) by[b].push(d); });
    return order.map(function (b) { var bk = bookOf(b); return '<optgroup label="' + esc(bk ? bk.title : b) + '">' + by[b].map(function (d) { return '<option value="' + esc(d.id) + '">' + esc(d.unit + ' · ' + d.title) + '</option>'; }).join('') + '</optgroup>'; }).join('');
  }
  function videoFallback(c) {
    return '<div class="rcall"><p class="small">The call opens in its own small window. Keep this page open: the slides here follow the teacher.</p>' +
      '<button class="btn" data-pop>🎥 Open video call</button><button class="btn ghost sm" style="margin-top:8px" data-copy="' + esc('https://meet.jit.si/' + c.meet) + '">Copy call link</button>' +
      (staff() ? '<p class="small" style="margin-top:10px;opacity:.8">To have the video right here (like Zoom), the director adds the free Jitsi as a Service key (jaas.8x8.vc) in Netlify: JAAS_APP_ID, JAAS_KID, JAAS_PRIVATE_KEY.</p>' : '') + '</div>';
  }

  /* ---------- admin ---------- */
  /* Records (the IF Admin app: students, payments, attendance, expenses, salaries, results) are part of Admin.
     They run in one frame that stays loaded while you switch between the record tabs. */
  var REC = [['overview', 'Overview'], ['students', 'Students'], ['payments', 'Payments'], ['expenses', 'Expenses'], ['salaries', 'Staff & salaries'], ['cash', 'Cash flow'], ['attendance', 'Attendance'], ['rem', 'Payment reminders'], ['results', 'Test results'], ['access', 'Student access']];
  var RECKEY = { salaries: 'staff' };
  function recHost() {
    var h = document.getElementById('ifaHost');
    if (!h) {
      h = document.createElement('div'); h.id = 'ifaHost'; h.className = 'wrap'; h.hidden = true;
      h.innerHTML = '<iframe id="ifaFrame" title="School records" style="width:100%;border:0;display:block;min-height:70vh;background:transparent"></iframe>';
      view.parentNode.insertBefore(h, view.nextSibling);
      var f = h.firstChild;
      setInterval(function () { if (h.hidden) return; try { var d = f.contentDocument, ht = Math.max(d.documentElement.scrollHeight, d.body ? d.body.scrollHeight : 0); if (ht && Math.abs(ht - f.offsetHeight) > 4) f.style.height = ht + 'px'; } catch (e) {} }, 400);
      window.addEventListener('ifadmin:changed', function () { try { f.contentWindow.dispatchEvent(new Event('ifadmin:changed')); } catch (e) {} });
    }
    return h;
  }
  function showRec(tab) {
    var h = recHost(), f = h.firstChild, k = RECKEY[tab] || tab;
    if (!f.getAttribute('src')) f.src = '/me/ifadmin/?embed=1#' + k;
    else { try { f.contentWindow.location.hash = k; } catch (e) { f.src = '/me/ifadmin/?embed=1#' + k; } }
    h.hidden = false;
  }
  function hideRec() { var h = document.getElementById('ifaHost'); if (h) h.hidden = true; }
  async function loadAdmin() { ADMIN = await api('admin/all'); try { ADMIN.att = (await api('admin/attendance')).attendance; } catch (e) { ADMIN.att = {}; } ME.books = ADMIN.books; ME.teachers = ADMIN.teachers; return ADMIN; }
  function hqManager() { return role() === 'admin' && ME.profile.teacherId !== 't-abdoulie'; }
  function adminTabs(on) {
    if (hqManager()) return hqManagerTabs(on);
    var acc = (ADMIN && ADMIN.accounts) || [];
    return '<div class="tabs2 rec">' + REC.map(function (t) { return '<a href="#/admin/' + t[0] + '" class="' + (on === t[0] ? 'on' : '') + '">' + t[1] + '</a>'; }).join('') + '</div><div class="tabs2">' + [['lessons', 'Lessons'], ['staff', 'Staff'], ['hours', 'Hours'], ['telegram', 'Telegram'], ['receipts', 'Receipts'], ['feedback', 'Feedback'], ['logins', 'Student logins'], ['accounts', 'Accounts' + (acc.filter(function (x) { return x.request; }).length ? ' (' + acc.filter(function (x) { return x.request; }).length + ' waiting)' : '')], ['classes', 'Classes'], ['teachers', 'Teachers'], ['books', 'Books'], ['export', 'Export results'], ['placement', 'Placement tests'], ['bot', 'Bot & reminders']].map(function (t) {
      return '<a href="#/admin/' + t[0] + '" class="' + (on === t[0] ? 'on' : '') + '">' + t[1] + '</a>';
    }).join('') + '<a href="/online/admin/">🌐 IF Online</a><a href="#" onclick="window.IFAdminAI&&IFAdminAI.open();return false" style="border-color:#C9A227">✨ AI assistant</a></div>';
  }

  /* Manager presentation layer; no new permissions or server endpoints. */
  function hqManagerTabs(on) {
    var acc = (ADMIN && ADMIN.accounts) || [], waiting = acc.filter(function(x){return x.request;}).length;
    var groups = [
      ['Workspace',[['overview','Overview','⌂'],['students','Student records','▤'],['accounts','Accounts'+(waiting?' ('+waiting+')':''),'○'],['logins','Student logins','⚿'],['access','Student access','✓']]],
      ['School operations',[['lessons','Lessons','▦'],['attendance','Attendance','✓'],['classes','Classes','▣'],['teachers','Teachers','○'],['books','Books','▱']]],
      ['Tuition operations',[['payments','Payments','₸'],['receipts','Receipts','▧'],['rem','Payment reminders','◷'],['expense','Office expense','+']]],
      ['Performance & communication',[['results','Test results','▥'],['placement','Placement tests','▤'],['feedback','Feedback','◇'],['telegram','Telegram','▷'],['bot','Bot & reminders','◷']]]
    ];
    var label = groups.reduce(function(out,g){return out.concat(g[1]);},[]).filter(function(t){return t[0]===on;})[0];
    return '<nav class="hq-manager-nav" aria-label="Manager workspace"><button type="button" class="hq-manager-mobile" aria-expanded="false" aria-controls="hq-manager-links"><span>Manager navigation</span><b>'+esc(label?label[1]:'Overview')+' ▾</b></button><div id="hq-manager-links"><h2>Manager workspace</h2>'+groups.map(function(g){
      return '<div class="hq-m-nav-group"><p>'+esc(g[0])+'</p>'+g[1].map(function(t){return '<a href="#/admin/'+t[0]+'" '+(on===t[0]?'aria-current="page" class="on"':'')+'><span class="hq-m-icon" aria-hidden="true">'+esc(t[2])+'</span>'+esc(t[1])+'</a>';}).join('')+'</div>';
    }).join('')+'</div></nav>';
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('.hq-manager-mobile');if(!b)return;
    var open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));b.closest('.hq-manager-nav').classList.toggle('menu-open',open);
  });
  function hqManagerActive(s){return String(s.status||'active').trim().toLowerCase()==='active';}
  async function hqManagerOverview() {
    var h = adminTabs('overview')+'<section class="hq-m-hero"><div><div class="eyebrow">School operations</div><h1>Manager workspace</h1><p>Students, classes, tuition and daily follow-up.</p></div><div class="hq-m-date"><span>Current month</span><b>'+esc(monthLabel(monthKeyOf(kzNow())))+'</b></div></section>';
    view.innerHTML=h+'<div class="hq-m-load"><span class="spin"></span> Loading school records…</div>';
    var key=location.hash;
    try{await Promise.all([loadAdmin(),loadTasks()]);}
    catch(e){if(location.hash!==key)return;view.innerHTML=h+'<div class="empty">School records could not be loaded. Please try again.</div>';return;}
    if(location.hash!==key)return;
    var active=ADMIN.students.filter(hqManagerActive), pending=ADMIN.accounts.filter(function(a){return !!a.request;});
    var overdue=active.filter(function(s){var st=payState(s);return st&&st.state==='overdue';});
    var kpi=function(label,n,sub,target,tone){return '<a class="hq-m-kpi '+tone+'" href="#/admin/'+target+'"><span>'+esc(label)+'</span><strong>'+esc(n)+'</strong><small>'+esc(sub)+'</small></a>';};
    var revisedNav=adminTabs('overview');h=revisedNav+h.slice(h.indexOf('<section class="hq-m-hero">'));
    h+='<section class="hq-m-kpis" aria-label="School overview">'+
      kpi('Active students',active.length,'Of '+ADMIN.students.length+' student records','students','navy')+
      kpi('Classes',ADMIN.classes.length,ADMIN.teachers.length+' teacher records','classes','gold')+
      kpi('Account requests',pending.length,'Awaiting review','accounts','navy')+
      kpi('Overdue tuition',overdue.length,'Active students · this month','payments',overdue.length?'warn':'gold')+'</section>';
    h+='<section class="hq-m-work"><div class="hq-m-work-main"><h2 class="hq-m-heading">Daily follow-up</h2><div id="todo">'+(TASKS===null?'<div class="box"><p class="small">Tasks unavailable. Open the relevant records directly.</p></div>':tasksHTML())+'</div></div><div class="hq-m-action-card"><h2 class="hq-m-heading">Quick actions</h2><a href="#/admin/students">Student records <span>Manage</span></a><a href="#/admin/receipts">Payment receipts <span>Review</span></a><a href="#/admin/attendance">Attendance <span>Open</span></a><a href="#/admin/lessons">Lesson monitor <span>Today</span></a><a href="#/admin/expense">Office expense <span>Add</span></a></div></section>';
    h+='<section class="hq-m-directory" aria-labelledby="hq-m-student-heading"><div class="hq-m-directory-head"><div><h2 id="hq-m-student-heading">Student directory</h2><p>Search school records and open existing student profiles.</p></div><a class="btn sm" href="#/admin/students">Manage students</a></div>'+
      '<div class="hq-m-filters"><label>Search<input class="inp" id="hq-ms-q" placeholder="Student name or class"></label><label>Status<select class="inp" id="hq-ms-status"><option value="">All statuses</option><option value="active">Active</option><option value="frozen">Paused</option><option value="withdrawn">Left</option><option value="finished">Finished</option></select></label><label>Tuition<select class="inp" id="hq-ms-pay"><option value="">All tuition</option><option value="overdue">Overdue</option><option value="due">Due today</option><option value="paid">Paid</option><option value="upcoming">Upcoming</option><option value="open">No due day</option><option value="none">No plan</option></select></label></div>'+
      '<div id="hq-ms-summary" class="hq-m-count" role="status"></div><div id="hq-ms-table" class="tscroll" tabindex="0" aria-label="Student directory table"></div><div class="hq-m-pagination"><button type="button" class="btn ghost sm" id="hq-ms-prev">Previous</button><span id="hq-ms-page"></span><button type="button" class="btn ghost sm" id="hq-ms-next">Next</button></div></section>';
    view.innerHTML=h;hqManagerDirectory();
  }
  /* Office expense, add-only (director, 24 Dec 2026): the server saves it and answers with a reference only. Nothing here
     reads the expense list or totals, and the manager's earlier submissions are not shown again. */
  var EXP_CATS = ['Office supplies', 'Stationery & printing', 'Cleaning & household', 'Kitchen & hospitality', 'Small equipment & repairs', 'Transport & delivery', 'Other office expense'];
  function hqExpenseForm() {
    hideRec();
    var today = kzNow().toISOString().slice(0, 10);
    view.innerHTML = adminTabs('expense') + '<section class="hq-m-hero"><div><div class="eyebrow">Tuition &amp; office</div><h1>Office expense</h1><p>Record something you paid for the office. It goes to the director; the expense list and totals stay with the director.</p></div></section>' +
      '<section class="hq-m-directory hq-exp"><form id="hq-exp" novalidate>' +
      '<div class="hq-m-filters"><label>Date<input class="inp" type="date" id="hx-d" required max="' + today + '" value="' + today + '"></label>' +
      '<label>Category<select class="inp" id="hx-c" required><option value="">Choose…</option>' + EXP_CATS.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select></label>' +
      '<label>Amount (₸)<input class="inp" id="hx-a" inputmode="numeric" pattern="[0-9]*" required placeholder="e.g. 4500"></label></div>' +
      '<div style="padding:0 clamp(12px,2vw,18px) clamp(12px,2vw,18px)"><label class="f" for="hx-n">What was it for?</label><input class="inp" id="hx-n" maxlength="200" required placeholder="e.g. Printer paper, 2 packs">' +
      '<p class="hint">Up to 200 000 ₸ and 45 days back. Salaries, rent and other payments are recorded by the director.</p>' +
      '<button class="btn" type="submit">Submit expense</button><div id="hx-msg" role="status" aria-live="polite" style="margin-top:12px"></div></div></form></section>';
    var f = $('#hq-exp'), msg = $('#hx-msg');
    f.onsubmit = async function (e) {
      e.preventDefault();
      var body = { date: $('#hx-d').value, cat: $('#hx-c').value, amount: String($('#hx-a').value).replace(/\s/g, ''), desc: $('#hx-n').value };
      var why = !body.date ? 'Choose the date.' : !body.cat ? 'Choose a category.' : !/^\d+$/.test(body.amount) || +body.amount < 1 ? 'Type the amount in tenge, digits only.' : +body.amount > 200000 ? 'Amounts over 200 000 ₸ are recorded by the director.' : body.desc.trim().length < 3 ? 'Say what it was for.' : '';
      if (why) { msg.innerHTML = '<div class="acc warn">' + esc(why) + '</div>'; return; }
      var btn = f.querySelector('button'); btn.disabled = true; msg.innerHTML = '<span class="spin"></span> Sending…';
      try {
        var r = await api('admin/expense-submit', { method: 'POST', body: { date: body.date, cat: body.cat, amount: +body.amount, desc: body.desc } });
        f.reset(); $('#hx-d').value = today;
        msg.innerHTML = '<div class="acc ok"><b>Expense submitted ✓</b><span>Reference ' + esc(r.ref || '') + '. The director sees it in IF Admin.</span></div>';
      } catch (er) {
        var t = { date: 'Check the date (today or up to 45 days back).', category: 'Choose a category from the list.', amount: 'Check the amount (1 to 200 000 ₸).', description: 'Say what it was for (3 to 200 characters).', limit: 'That is the most for today. Ask the director to add the rest.' }[er.code] || 'Could not send. Please try again.';
        msg.innerHTML = '<div class="acc warn">' + esc(t) + '</div>';
      }
      btn.disabled = false;
    };
  }
  function hqManagerDirectory(){
    var q=$('#hq-ms-q'), status=$('#hq-ms-status'), pay=$('#hq-ms-pay'), prev=$('#hq-ms-prev'), next=$('#hq-ms-next'), page=0,size=12;
    function draw(){
      var term=q.value.toLowerCase().trim(), filter=status.value, pf=pay.value;
      var list=ADMIN.students.filter(function(s){
        var st=String(s.status||'active').trim().toLowerCase(), ps=payState(s);
        return (!filter||filter===st)&&(!pf||(pf==='none'?!ps:ps&&ps.state===pf))&&(!term||[s.first,s.last,(s.classes||[]).join(' ')].join(' ').toLowerCase().indexOf(term)>=0);
      }).sort(function(a,b){return (String(a.last||'')+' '+String(a.first||'')).localeCompare(String(b.last||'')+' '+String(b.first||''));});
      var pages=Math.max(1,Math.ceil(list.length/size));page=Math.min(page,pages-1);
      $('#hq-ms-summary').textContent=list.length+' of '+ADMIN.students.length+' student records';
      $('#hq-ms-page').textContent='Page '+(page+1)+' of '+pages;
      prev.disabled=page===0;next.disabled=page+1>=pages;
      $('#hq-ms-table').innerHTML=list.length?'<table class="t"><thead><tr><th scope="col">Student</th><th scope="col">Classes</th><th scope="col">Status</th><th scope="col">Tuition</th><th scope="col">Attendance</th><th scope="col">Account</th></tr></thead><tbody>'+list.slice(page*size,(page+1)*size).map(function(s){
        var name=(s.first||'')+' '+(s.last||''), label=name.trim()||'Unnamed student';
        var ava=((s.first||'?').charAt(0)+(s.last||'').charAt(0)).toUpperCase();
        return '<tr><td><div class="hq-m-person"><span class="hq-m-avatar" aria-hidden="true">'+esc(ava)+'</span><div>'+(s.uid?'<a href="#/student/'+encodeURIComponent(s.id)+'"><b>'+esc(label)+'</b></a>':'<b>'+esc(label)+'</b>')+(s.level?'<small>'+esc(s.level)+'</small>':'')+'</div></div></td><td>'+esc((s.classes||[]).join(', ')||'—')+'</td><td>'+statusChip(s.status)+'</td><td>'+payChip(s)+'</td><td>'+attChip(ADMIN.att&&ADMIN.att[s.id])+'</td><td>'+(s.uid?'<span class="chip2 ok">Linked</span>':'<span class="chip2 mute">Not linked</span>')+'</td></tr>';
      }).join('')+'</tbody></table>':'<div class="hq-m-empty">No students match these filters.</div>';
    }
    [q,status,pay].forEach(function(el){el.addEventListener(el===q?'input':'change',function(){page=0;draw();});});
    prev.onclick=function(){if(page>0){page--;draw();}};next.onclick=function(){page++;draw();};draw();
  }

  /* ---------- working hours: teaching hours (lessons that took place) and administrative hours (shifts) ---------- */
  var HRS = { d: null }, PAYV = false;
  function hh(h) { h = +h || 0; var m = Math.round(h * 60); if (m < 60) return m + ' min'; return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); }
  function hm(iso) { return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Qostanay' }); }
  async function loadHours() { try { HRS.d = await api('hours/me'); } catch (e) { HRS.d = null; } return HRS.d; }
  function hoursHTML() {
    var d = HRS.d; if (!d || (!d.teaching && !d.admin)) return '';
    var T = d.teaching, A = d.admin, mon = monthLabel(d.month);
    var stat = function (n, l) { return '<div class="hstat"><b>' + n + '</b><span>' + l + '</span></div>'; };
    var h = '<div class="panel wide hours"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">My hours · ' + esc(mon) + '</h2>' + (role() === 'admin' ? '<a class="btn ghost sm" href="#/admin/hours">Team hours →</a>' : '') + '</div><div class="hgrid">';
    if (T) h += '<div class="hcol"><div class="eyebrow">📚 Teaching</div>' + '<div class="hbig">' + hh(T.hours) + '</div><p class="sub">' + T.lessons + ' lesson' + (T.lessons === 1 ? '' : 's') + ' taught this month. Only lessons that took place count — cancelled or missed lessons don\'t.</p>' +
      '<div class="hstats">' + stat(hh(T.today), 'today') + stat(hh(T.week), 'this week') + stat(hh(T.planned), 'still planned (' + T.plannedLessons + ')') + '</div>' +
      (T.list.length ? '<details class="more"><summary>Lessons counted</summary><table class="t small">' + T.list.slice().reverse().map(function (l) { return '<tr><td>' + l.date.slice(8) + '.' + l.date.slice(5, 7) + '</td><td>' + esc(l.start) + '–' + esc(l.end) + '</td><td>' + esc(l.label) + (l.late ? ' <span class="chip2 bad">late</span>' : '') + '</td><td>' + hh(l.h) + '</td></tr>'; }).join('') + '</table></details>' : '') + '</div>';
    if (A) {
      var o = A.open;
      h += '<div class="hcol"><div class="eyebrow">🗂️ Administrative work</div>' +
        '<div class="hshift ' + (o ? 'on' : '') + '">' + (o ? '<span class="dot"></span><div><b>Working since ' + hm(o.in) + '</b><span>' + hh((Date.now() - new Date(o.in)) / 3.6e6) + ' so far</span></div><button class="btn" data-hrs="out">Finish work</button>' : '<div><b>Not clocked in</b><span>Press Start when you begin admin work.</span></div><button class="btn" data-hrs="in">▶ Start work</button>') + '</div>' +
        '<div class="hbig">' + hh(A.hours) + '</div><p class="sub">this month · ' + A.days + ' day' + (A.days === 1 ? '' : 's') + '</p>' +
        '<div class="hstats">' + stat(hh(A.today), 'today') + stat(hh(A.week), 'this week') + '</div>' +
        '<button class="btn ghost sm" data-hrs="add">+ Add time worked away from the desk</button>' +
        (A.list.length ? '<details class="more"><summary>Entries (' + A.list.length + ')</summary><table class="t small">' + A.list.map(function (x) { return '<tr><td>' + x.day.slice(8) + '.' + x.day.slice(5, 7) + '</td><td>' + hm(x.in) + '–' + (x.out ? hm(x.out) : 'now') + '</td><td>' + hh(x.h) + '</td><td>' + (x.manual ? '<span class="chip2 mute">added</span> ' : '') + (x.auto ? '<span class="chip2 bad">not finished — closed after 8 h</span> ' : '') + esc(x.note || '') + '</td><td>' + (x.manual || x.auto ? '<button class="btn ghost sm" data-hrs="rm" data-id="' + esc(x.id) + '">Remove</button>' : '') + '</td></tr>'; }).join('') + '</table></details>' : '') + '</div>';
    }
    h += '</div>';
    if (d.pay) h += payHTML(d.pay);
    return h + '</div>';
  }
  function dm(d) { return +d.slice(8) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+d.slice(5, 7) - 1]; }
  function tg(n) { return (Math.round(+n || 0)).toLocaleString('en-US').replace(/,/g, ' ') + ' ₸'; }
  var PAYK = { unrecorded: ['bad', 'not recorded yet'], extra: ['ok', 'recorded'], taught: ['ok', 'taught'], nobody: ['mute', 'nobody came · ½'], latecancel: ['mute', 'late cancellation'], missed: ['bad', 'missed'], deduct: ['bad', 'deduction'] };
  function payItems(items, admin) {
    return '<table class="t small"><tr><th>Date</th><th>Lesson</th><th>Time</th><th></th><th style="text-align:right">Pay</th>' + (admin ? '<th></th>' : '') + '</tr>' + items.map(function (x) {
      var k = PAYK[x.kind] || ['mute', x.kind];
      return '<tr><td>' + x.date.slice(8) + '.' + x.date.slice(5, 7) + '</td><td>' + esc(x.label) + (x.cover ? ' <span class="chip2 mute">cover</span>' : '') + (x.lateMin ? ' <span class="chip2 bad">' + x.lateMin + ' min late</span>' : '') + '<br><small class="mini">' + esc(x.note || x.how || '') + '</small></td><td>' + esc(x.start) + '–' + esc(x.end || '') + '</td><td><span class="chip2 ' + k[0] + '">' + k[1] + '</span></td><td style="text-align:right"><b>' + (x.pay == null ? '–' : tg(x.pay)) + '</b></td>' +
        (admin ? '<td>' + (x.kind === 'unrecorded' ? '<button class="btn ghost sm" data-rec="' + esc(x.key) + '">Record</button>' : '') + (x.kind === 'latecancel' ? '<button class="btn ghost sm" data-atschool="' + esc(x.key) + '" data-on="' + (x.pay ? '' : '1') + '">' + (x.pay ? 'Not at school' : '📍 Was at school') + '</button>' : '') + '</td>' : '') + '</tr>';
    }).join('') + '</table>';
  }
  function salaryHTML(S) {   // the director's salary: groups by size and lessons conducted, the base and the director's compensation
    var T = S.terms || {}, ge = T.ge || {}, ie = T.ielts || {}, f = function (k, l, v) { return '<label class="small" style="display:block;margin:6px 0">' + l + '<br><input class="inp" data-sal="' + k + '" inputmode="numeric" value="' + (+v || 0) + '" style="width:150px"></label>'; };
    return '<table class="t" style="margin-top:8px"><tr><th>Group</th><th>Students</th><th>Lessons conducted</th><th style="text-align:right">Rate</th><th style="text-align:right">Earned</th></tr>' + S.groups.map(function (g) { return '<tr><td>' + esc(g.label) + ' <small class="mini">' + esc(g.kind) + '</small></td><td>' + g.students + ' <small class="mini">(' + esc(g.size) + ')</small></td><td>' + (g.done || 0) + ' conducted' + (g.credit ? ' + ' + g.credit + ' brought forward' : '') + (g.forward ? ' · ' + g.forward + ' forwarded to next month' : '') + (g.missed ? ' · <b>' + g.missed + ' missed</b> <small class="mini">(−' + tg(g.cut || 0) + ', rate ÷ ' + (g.per || 8) + ' each)</small>' : ' <span class="chip2 ok">none missed</span>') + '</td><td style="text-align:right">' + tg(g.amount) + '</td><td style="text-align:right"><b>' + tg(g.earned || 0) + '</b></td></tr>'; }).join('') +
      '<tr><td colspan="3"><b>Groups total</b> <small class="mini">(a month is 8 lessons of 90 minutes; each one missed takes off the rate ÷ 8; lessons beyond 8 are forwarded to the next month)</small></td><td style="text-align:right">' + tg(S.full || 0) + '</td><td style="text-align:right"><b>' + tg(S.teaching) + '</b></td></tr>' +
      '<tr><td colspan="4">Base (minimum)' + (S.teaching < S.base ? ' — applies for now' : '') + '</td><td style="text-align:right">' + tg(S.base) + '</td></tr>' +
      '<tr><td colspan="4">Director’s compensation <small class="mini">(up to ' + tg(S.compMax) + ', only from what is left after all expenses and staff pay' + (S.money ? ': income ' + tg(S.money.income) + ' − expenses ' + tg(S.money.expenses) + ' − staff pay ' + tg(S.money.staff) + ' − your teaching pay ' + tg(S.money.own) + ' = ' + tg(S.money.left) : '') + ')</small></td><td style="text-align:right">' + tg(S.comp) + '</td></tr>' +
      '<tr><td colspan="4"><b>Salary</b> = ' + (S.teaching < S.base ? 'base' : 'groups') + ' + compensation</td><td style="text-align:right"><b>' + tg(S.total) + '</b></td></tr>' + (S.short ? '<tr><td colspan="4">Covered by the school\u2019s income so far <small class="mini">(income − expenses − staff pay; not covered yet: ' + tg(S.short) + ')</small></td><td style="text-align:right">' + tg(S.covered || 0) + '</td></tr>' : '') + '</table>' +
      '<details class="more"><summary>Change my salary terms</summary><div data-salform>' + f('base', 'Base (minimum), ₸', T.base) + f('geBig', 'General English, group of 5–6, ₸', ge.big) + f('geSmall', 'General English, group of 2–4, ₸', ge.small) + f('ieBig', 'IELTS, group of 5–6, ₸', ie.big) + f('ieSmall', 'IELTS, group of 3–4, ₸', ie.small) + f('comp', 'Director’s compensation, ₸', T.comp) + '<button class="btn sm" data-salsave>Save</button> <small class="mini">Only you can see or change this.</small></div></details>';
  }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest('[data-salsave]'); if (!b) return;
    var box = b.closest('[data-salform]'), v = function (k) { var el = box.querySelector('[data-sal="' + k + '"]'); return Math.max(0, Math.round(+String(el && el.value || '').replace(/[^\d.]/g, '') || 0)); };
    b.disabled = true;
    try { await api('pay/director', { method: 'PUT', body: { base: v('base'), comp: v('comp'), ge: { big: v('geBig'), small: v('geSmall') }, ielts: { big: v('ieBig'), small: v('ieSmall') } } }); toast('Salary terms saved ✓'); var m = document.getElementById('hmon'); if (m && m.onchange) m.onchange.call(m); else location.reload(); }
    catch (er) { toast('Could not save.'); b.disabled = false; }
  });
  function payHTML(P, title) {
    var h = '<div class="salbox" style="margin-top:18px;border-top:1px solid var(--line,#e5e7eb);padding-top:16px"><div class="eyebrow">💰 ' + (title || 'My salary') + ' · ' + (P.from ? esc(dm(P.from) + ' – ' + dm(P.to)) : 'this month') + ' (so far)</div>';
    if (P.salary) return h + '<div class="hbig">' + tg(P.salary.total) + '</div><p class="sub">' + (P.lessons || 0) + ' lessons · ' + hh(P.hours || 0) + ' taught · ' + esc(P.salary.rule) + '</p>' + salaryHTML(P.salary) + '</div>';
    if (P.own) return h + '<p class="sub">' + esc(P.rule) + '.</p></div>';
    h += '<div class="hbig">' + tg(P.total) + '</div><p class="sub">' + (P.lessons || 0) + ' lesson' + (P.lessons === 1 ? '' : 's') + ' · ' + hh(P.hours || 0) + ' taught · ' + (title ? 'rate: ' : 'your rate: ') + esc(P.rule || 'not set yet') + '</p>' +
      (P.late && P.late.n ? '<p class="small">⏰ Late clock-ins this month: ' + P.late.n + ' (' + P.late.min + ' min in total).</p>' : '') +
      (P.items && P.items.length ? '<details class="more"><summary>Lessons and pay (' + P.items.length + ')</summary>' + payItems(P.items.slice().reverse(), false) + '</details>' : '') +
      '<details class="more"><summary>How pay is worked out</summary><ul class="small" style="margin:8px 0 0 18px;line-height:1.5">' + (P.rules || []).map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></details>';
    return h + '</div>';
  }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest('[data-rec],[data-recall]'); if (!b) return;
    var body = { month: (document.getElementById('hmon') || {}).value || undefined };
    if (b.dataset.rec) body.keys = [b.dataset.rec]; else { var f = b.parentNode.querySelector('[data-recfrom]'); body.teacherId = b.dataset.recall; body.from = f && f.value; }
    b.disabled = true;
    try { var r = await api('pay/record', { method: 'POST', body: body }); toast(r.recorded + ' lesson' + (r.recorded === 1 ? '' : 's') + ' recorded ✓'); var m = document.getElementById('hmon'); if (m && m.onchange) m.onchange.call(m); else b.disabled = false; }
    catch (er) { toast('Could not record.'); b.disabled = false; }
  });
  document.addEventListener('click', async function (e) {
    var b = e.target.closest('[data-atschool]'); if (!b) return;
    b.disabled = true;
    try { await api('pay/atschool', { method: 'POST', body: { key: b.dataset.atschool, on: !!b.dataset.on } }); toast('Saved ✓'); var m = document.getElementById('hmon'); if (m) m.onchange.call(m); }
    catch (er) { toast('Could not save.'); b.disabled = false; }
  });
  function drawHours() {
    var el = document.getElementById('hrs'); if (el) el.innerHTML = hoursHTML();
    var kpi = document.getElementById('hq-hours-count');
    if (kpi) kpi.textContent = HRS.d && HRS.d.teaching ? hh(HRS.d.teaching.hours) : '–';
    var P = HRS.d && HRS.d.pay;   // the teacher's own pay so far, as hours/me already gives it
    if (kpi && P && P.total != null && !P.own && !P.salary) sxSet('hq-hours-count', kpi.textContent, 'This month · ' + tg(P.total) + ' so far');
  }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest('[data-hrs]'); if (!b) return;
    var k = b.dataset.hrs, r;
    try {
      if (k === 'in' || k === 'out') { b.disabled = true; r = await api('hours/shift', { method: 'POST', body: { action: k } }); toast(k === 'in' ? 'Started ✓ Have a good day!' : 'Finished ✓'); }
      else if (k === 'rm') { if (!(await ask('Remove this entry?'))) return; r = await api('hours/remove', { method: 'POST', body: { month: HRS.d.month, id: b.dataset.id } }); }
      else if (k === 'add') {
        var td = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
        modal('<h2>Add time worked</h2><p class="sub">For admin work away from the desk — for example answering WhatsApp or Instagram enquiries in the evening.</p>' +
          '<label class="lbl">Date</label><input class="inp" type="date" id="hd" value="' + td + '" max="' + td + '"><div class="row" style="gap:10px"><div style="flex:1"><label class="lbl">From</label><input class="inp" type="time" id="hf" value="19:00"></div><div style="flex:1"><label class="lbl">To</label><input class="inp" type="time" id="ht" value="20:00"></div></div>' +
          '<label class="lbl">What did you do?</label><input class="inp" id="hn" maxlength="200" placeholder="e.g. WhatsApp: 6 enquiries, 2 trial lessons booked"><p style="margin-top:14px"><button class="btn" id="hsave">Save</button></p>');
        $('#hsave').onclick = async function () {
          try { var x = await api('hours/add', { method: 'POST', body: { date: $('#hd').value, from: $('#hf').value, to: $('#ht').value, note: $('#hn').value } }); if (x.admin && HRS.d && $('#hd').value.slice(0, 7) === HRS.d.month) HRS.d.admin = x.admin; closeModal(); drawHours(); toast('Added ✓'); }
          catch (er) { toast('Check the date and times (the end must be after the start, not in the future).'); }
        };
        return;
      }
      if (r && r.admin && HRS.d) HRS.d.admin = r.admin; drawHours();
    } catch (er) { toast(er && /open/.test(er.message) ? 'You are already clocked in.' : 'Could not save. Try again.'); b.disabled = false; }
  });
  async function aHours(head, month) {
    PAYV = !!(ME && ME.profile && ME.profile.teacherId === 't-abdoulie');
    view.innerHTML = head + '<p><span class="spin"></span></p>';
    month = month || new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 7);
    var d; try { d = await api('hours/team?month=' + month); } catch (e) { view.innerHTML = head + '<div class="empty">Could not load hours.</div>'; return; }
    view.innerHTML = head + '<div class="panel wide"><div class="row" style="gap:12px;align-items:center;flex-wrap:wrap"><h2 style="margin:0">Team hours</h2><input class="inp" type="month" id="hmon" value="' + d.month + '" style="max-width:180px"></div>' +
      '<h3 style="margin-top:16px">Teaching (lessons that took place)</h3>' + (d.teaching.length ? '<table class="t"><tr><th>Teacher</th><th>Hours</th><th>Lessons</th><th>This week</th><th>Still planned</th>' + (PAYV ? '<th>Pay so far</th>' : '') + '</tr>' + d.teaching.map(function (t) { return '<tr><td><a href="#/staff/' + esc(t.id) + '"' + (PAYV ? ' data-texp="' + esc(t.id) + '"' : '') + '><b>' + esc(t.name) + '</b></a></td><td>' + hh(t.hours) + '</td><td>' + t.lessons + '</td><td>' + hh(t.week) + '</td><td>' + hh(t.planned) + '</td>' + (PAYV ? '<td>' + (t.pay == null ? '<span class="mini">own</span>' : '<b>' + tg(t.pay) + '</b>') + '</td>' : '') + '</tr>'; }).join('') + '</table>' : '<p class="sub">No lessons yet.</p>') +
      '<h3 style="margin-top:18px">Administrative work (shifts)</h3>' + (d.admin.length ? '<table class="t"><tr><th>Name</th><th>Hours</th><th>Days</th><th>This week</th><th>Now</th></tr>' + d.admin.map(function (a) { return '<tr><td><a href="#/staff/' + esc(a.uid) + '"><b>' + esc(a.name) + '</b></a></td><td>' + hh(a.hours) + '</td><td>' + a.days + '</td><td>' + hh(a.week) + '</td><td>' + (a.open ? '<span class="chip2 ok">working since ' + hm(a.open.in) + '</span>' : '—') + '</td></tr>'; }).join('') + '</table>' : '<p class="sub">No shifts recorded this month. Administrators press “Start work” at the top of the admin page.</p>') +
      '<p class="small" style="margin-top:12px">WhatsApp and Instagram conversations are not tracked automatically; time worked on them away from the desk can be added with “+ Add time”.</p></div>' +
      (PAYV ? '<div class="panel wide" id="payroll"><span class="spin"></span></div>' : '');
    $('#hmon').onchange = function () { aHours(head, this.value); };
    if (PAYV) payroll(d.month);
  }
  // Team hours (director): a teacher's name opens their lessons and pay right under their row
  var PAYP = null;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-texp]'); if (!a) return;
    e.preventDefault();
    var tr = a.closest('tr'), nx = tr.nextElementSibling;
    if (nx && nx.classList.contains('texp')) { nx.remove(); return; }
    var id = a.dataset.texp, row = document.createElement('tr'), td = document.createElement('td'), h;
    row.className = 'texp'; td.colSpan = tr.children.length; td.style.cssText = 'background:#faf8f3;padding:14px 16px';
    if (!PAYP) h = '<p class="small">Pay is still loading. Click the name again in a moment.</p>';
    else {
      var t = (PAYP.teachers || []).filter(function (x) { return x.teacherId === id; })[0];
      var fx = (PAYP.fixed || []).filter(function (x) { return x.teacherId === id; })[0];
      var fxh = fx ? '<p style="margin:8px 0 0"><b>Fixed monthly pay:</b> ' + tg(fx.amount) + (fx.deduct ? ' − ' + tg(fx.deduct) + (fx.note ? ' <small class="mini">(' + esc(fx.note) + ')</small>' : '') + ' = <b>' + tg(fx.total) + '</b>' : '') + ' · <b>Total so far: ' + tg((fx.total || 0) + ((t && t.total) || 0)) + '</b></p>' : '';
      if (!t) h = '<p class="small">No lessons recorded for this pay period yet.</p>' + fxh;
      else h = '<p style="margin:0 0 6px"><b>' + (t.own && !t.salary ? 'Own pay arrangement' : 'Pay so far: ' + tg(t.total)) + '</b> · ' + (t.lessons || 0) + ' lessons · ' + hh(t.hours || 0) + ' taught' + (PAYP.from ? ' <small class="mini">(' + esc(dm(PAYP.from) + ' – ' + dm(PAYP.to)) + ')</small>' : '') + '</p>' +
        '<p class="small" style="margin:0 0 6px">Rate: ' + esc(t.rule || 'not set yet') + (t.late && t.late.n ? ' · ⏰ ' + t.late.n + ' late (' + t.late.min + ' min)' : '') + (t.unpaidLate ? ' · ' + t.unpaidLate + ' late cancellation' + (t.unpaidLate > 1 ? 's' : '') + ' not paid' : '') + '</p>' +
        (t.salary ? salaryHTML(t.salary) : '') + fxh + recBar(t) + (t.items && t.items.length ? payItems(t.items.slice().reverse(), true) : '');
    }
    td.innerHTML = h + '<p class="small" style="margin:10px 0 0"><a href="#/staff/' + esc(id) + '">Open staff profile →</a></p>';
    row.appendChild(td); tr.parentNode.insertBefore(row, tr.nextSibling);
  });
  function recBar(t) {
    var u = t.items.filter(function (x) { return x.kind === 'unrecorded'; }).map(function (x) { return x.date; }).sort(); if (!u.length) return '';
    var d0 = u.indexOf('2026-10-30') >= 0 || u[0] < '2026-10-30' ? '2026-10-30' : u[0];
    return '<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0"><b class="small">' + u.length + ' lesson' + (u.length > 1 ? 's' : '') + ' not recorded</b><span class="small">from</span><input class="inp" type="date" data-recfrom value="' + d0 + '" style="max-width:150px"><button class="btn sm" data-recall="' + esc(t.teacherId) + '">Record them as taught</button></div>';
  }
  async function payroll(month) {
    var el = document.getElementById('payroll'); if (!el) return;
    var P; PAYP = null; try { P = await api('pay/month?month=' + month); } catch (e) { el.innerHTML = '<div class="empty">Could not load pay.</div>'; return; }
    PAYP = P;
    var tot = 0; P.teachers.forEach(function (t) { tot += t.total; }); P.fixed.forEach(function (f) { tot += f.total; });
    var h = '<h2 style="margin:0 0 4px">💰 Payroll · ' + esc(monthLabel(P.month)) + (P.from ? ' <small class="mini">(' + esc(dm(P.from) + ' – ' + dm(P.to)) + ')</small>' : '') + '</h2><p class="sub">Worked out automatically from clock-ins, registers, covers and cancellations. Each teacher sees their own total on their hours page. Total so far: <b>' + tg(tot) + '</b></p>';
    h += P.teachers.map(function (t) {
      return '<details class="more" style="margin-top:10px"><summary><b>' + esc(t.name) + '</b> — ' + (t.salary ? '<b>' + tg(t.total) + '</b> · director\u2019s salary · ' + hh(t.hours) + ' taught' : t.own ? 'own pay arrangement · ' + hh(t.hours) + ' taught' : '<b>' + tg(t.total) + '</b> · ' + t.lessons + ' lessons · ' + hh(t.hours)) + (t.unpaidLate ? ' · ' + t.unpaidLate + ' late cancellation' + (t.unpaidLate > 1 ? 's' : '') + ' not paid' : '') + (t.late.n ? ' · ⏰ ' + t.late.n + ' late (' + t.late.min + ' min)' : '') + '</summary><p class="small">Rate: ' + esc(t.rule) + '</p>' + (t.salary ? salaryHTML(t.salary) : '') + recBar(t) + payItems(t.items, true) + '</details>';
    }).join('');
    if (P.fixed.length) h += '<h3 style="margin-top:16px">Fixed monthly pay</h3><table class="t"><tr><th>Name</th><th>Duty</th><th>Salary</th><th>Deduction</th><th>To pay</th></tr>' + P.fixed.map(function (f) { return '<tr><td>' + esc(f.name) + '</td><td>' + (f.duty === 'smm' ? 'SMM' : 'Manager') + '</td><td>' + tg(f.amount) + '</td><td>' + (f.deduct ? tg(f.deduct) + (f.note ? ' <small class="mini">' + esc(f.note) + '</small>' : '') : '—') + '</td><td><b>' + tg(f.total) + '</b></td></tr>'; }).join('') + '</table>';
    // rates (director)
    var R = P.rates || {}, T = R.teachers || {}, row = function (id, name, r, own) {
      r = r || {};
      return '<tr data-tid="' + esc(id) + '"><td>' + esc(name) + '</td><td><input class="inp" type="number" min="0" step="50" data-k="amount" value="' + (r.amount || '') + '" placeholder="' + (id ? 'default' : '') + '" style="max-width:110px"></td><td><select class="inp" data-k="per" style="max-width:110px">' + [60, 90, 45].map(function (m) { return '<option value="' + m + '"' + ((r.per || 60) === m ? ' selected' : '') + '>per ' + m + ' min</option>'; }).join('') + '</select></td><td>' + (id ? '<label class="small"><input type="checkbox" data-k="share"' + (r.solo === 'share' ? ' checked' : '') + '> 50% of fee</label>' : '') + '</td><td>' + (id ? '<label class="small"><input type="checkbox" data-k="own"' + (own ? ' checked' : '') + '> own pay</label>' : '') + '</td></tr>';
    };
    h += '<details class="more" style="margin-top:16px"><summary>⚙️ Pay rates</summary><p class="small">Empty = the default rate. “50% of fee” = individual students pay the teacher half the student\'s fee per lesson. “Own pay” = hours only (not calculated).</p><table class="t small" id="rates"><tr><th>Teacher</th><th>Amount ₸</th><th>Per</th><th>Individual</th><th></th></tr>' +
      row('', 'Default (everyone else)', R.default, false) + P.teachersList.map(function (t) { return row(t.id, t.name, T[t.id], (R.skip || []).indexOf(t.id) >= 0); }).join('') + '</table>' +
      '<div class="row" style="gap:10px;flex-wrap:wrap;margin-top:10px"><label class="small">Manager ₸ <input class="inp" type="number" id="fxm" value="' + ((R.fixed || {}).manager || {}).amount + '" style="max-width:120px"></label><label class="small">minus ₸ <input class="inp" type="number" id="fxmd" value="' + (((R.fixed || {}).manager || {}).deduct || 0) + '" style="max-width:110px"></label><label class="small">for <input class="inp" id="fxmn" value="' + esc(((R.fixed || {}).manager || {}).note || '') + '" style="max-width:150px"></label><label class="small">SMM ₸ <input class="inp" type="number" id="fxs" value="' + (((R.fixed || {}).smm || {}).amount || '') + '" style="max-width:120px"></label></div>' +
      ((P.solo || []).length ? '<h3 style="margin-top:14px">Individual students — lesson price</h3><p class="small">The teacher gets 50% of this per lesson. Worked out from IF Admin (fee ÷ lessons) until you type the real price of one lesson.</p><table class="t small" id="solo"><tr><th>Student</th><th>Price of one lesson ₸</th></tr>' + P.solo.map(function (x) { return '<tr><td>' + esc(x.label) + '</td><td><input class="inp" type="number" min="0" step="1" data-sid="' + esc(x.sid) + '" value="' + (x.set ? x.each : '') + '" placeholder="' + x.each + ' (worked out)" style="max-width:170px"></td></tr>'; }).join('') + '</table>' : '') +
      '<p><button class="btn sm" id="rsave">Save rates</button></p></details>';
    el.innerHTML = h;
    $('#rsave').onclick = async function () {
      var solo = Object.assign({}, R.solo || {}); document.querySelectorAll('#solo [data-sid]').forEach(function (i) { if (+i.value > 0) solo[i.dataset.sid] = +i.value; else delete solo[i.dataset.sid]; });
      var out = { periodStart: R.periodStart || 28, solo: solo, teachers: {}, skip: [], fixed: { manager: { amount: $('#fxm').value, deduct: $('#fxmd').value, note: $('#fxmn').value }, smm: { amount: $('#fxs').value } } };
      document.querySelectorAll('#rates tr[data-tid]').forEach(function (tr) {
        var id = tr.dataset.tid, g = function (k) { return tr.querySelector('[data-k=' + k + ']'); }, r = { amount: g('amount').value, per: g('per').value };
        if (!id) { out.default = r; return; }
        if (g('share').checked) { r.solo = 'share'; r.share = 0.5; }
        if (g('own').checked) out.skip.push(id);
        if (+r.amount || r.solo) { if (!+r.amount) r.amount = (out.default || {}).amount; out.teachers[id] = r; }
      });
      try { await api('pay/rates', { method: 'PUT', body: out }); toast('Rates saved ✓'); payroll(month); } catch (e) { toast('Could not save.'); }
    };
  }

  /* ---------- staff pages: the director and the manager open any teacher's or staff member's page and amend it ---------- */
  function aStaff(head) {
    var T = ADMIN.teachers || [], A = (ADMIN.accounts || []).filter(function (a) { return (a.role === 'admin' || a.role === 'teacher') && !T.some(function (t) { return t.uid === a.id || (a.teacherId && t.id === a.teacherId); }); });
    var row = function (id, name, title, linked) { return '<tr><td><b>' + esc(name || '—') + '</b><div class="small">' + esc(title || '') + '</div></td><td>' + (linked ? '<span class="chip2 ok">Has an account</span>' : '<span class="chip2 mute">No account — the administrator enters for them</span>') + '</td><td><a class="btn sm" href="#/staff/' + esc(id) + '">Open page →</a></td></tr>'; };
    view.innerHTML = head + '<div class="panel wide"><h2>Staff pages</h2><p class="sub">Open any teacher\'s or staff member\'s page to see their classes and hours, and to amend their details, profile and hours.</p><table class="t">' +
      T.map(function (t) { return row(t.id, t.name, t.role, !!(t.uid || (ADMIN.accounts || []).some(function (a) { return a.teacherId === t.id; }))); }).join('') +
      A.map(function (a) { return row(a.id, a.name, a.role === 'admin' ? 'Administrator' : 'Teacher', true); }).join('') + '</table></div>';
  }
  async function vStaff(id, month) {
    setNav('admin'); if (role() !== 'admin') return go('#/');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    var d; try { d = await api('admin/staff/' + encodeURIComponent(id) + (month ? '?month=' + month : '')); } catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">This staff page is not available.</div>'; return; }
    var t = d.teacher || {}, p = d.profile, name = (p && p.name) || t.name || 'Staff member', T = d.teaching, A = d.admin;
    var inp = function (k, label, v, area) { return '<label class="lbl">' + label + '</label>' + (area ? '<textarea class="inp" name="' + k + '" rows="3">' + esc(v || '') + '</textarea>' : '<input class="inp" name="' + k + '" value="' + esc(v || '') + '">'); };
    var stat = function (n, l) { return '<div class="hstat"><b>' + n + '</b><span>' + l + '</span></div>'; };
    var h = '<div class="row" style="margin-top:18px;gap:8px;flex-wrap:wrap"><a class="btn ghost sm" href="#/admin/staff">← All staff</a>' + (t.id ? '<button class="btn ghost sm" id="stcal">📅 Their calendar</button>' : '') + '<input class="inp" type="month" id="stmon" value="' + d.month + '" style="max-width:170px"></div>' +
      '<section class="prof">' + (d.uid ? avatar(d.uid, name, p && p.photo) : '') + '<div><div class="eyebrow">' + esc((p && p.role === 'admin') ? 'Administrator' : (t.role || 'Teacher')) + '</div><h1>' + esc(name) + '</h1><p class="lead" style="font-size:15px">' + (p ? esc(p.email || '') : 'No website account — the administrator clocks in and takes the register for this teacher.') + '</p></div></section>';
    h += '<div class="panel wide hours"><h2>Hours · ' + esc(monthLabel(d.month)) + '</h2><div class="hgrid">';
    if (T) h += '<div class="hcol"><div class="eyebrow">📚 Teaching</div><div class="hbig">' + hh(T.hours) + '</div><p class="sub">' + T.lessons + ' lessons that took place</p><div class="hstats">' + stat(hh(T.week), 'this week') + stat(hh(T.planned), 'still planned') + '</div>' +
      (T.list.length ? '<details class="more"><summary>Lessons counted</summary><table class="t small">' + T.list.slice().reverse().map(function (l) { return '<tr><td>' + l.date.slice(8) + '.' + l.date.slice(5, 7) + '</td><td>' + esc(l.start) + '–' + esc(l.end) + '</td><td>' + esc(l.label) + (l.late ? ' <span class="chip2 bad">late</span>' : '') + '</td><td>' + hh(l.h) + '</td></tr>'; }).join('') + '</table></details>' : '') + '<p class="small">To amend a lesson (on time, late, cancelled, register) use <a href="#/admin/lessons">Admin → Lessons</a> or their calendar.</p></div>';
    if (d.uid && ((p && p.role === 'admin') || (A && A.list.length) || !T)) { A = A || { hours: 0, week: 0, days: 0, list: [] };
      h += '<div class="hcol"><div class="eyebrow">🗂️ Administrative work</div><div class="hbig">' + hh(A.hours) + '</div><p class="sub">' + A.days + ' days' + (A.open ? ' · working now since ' + hm(A.open.in) : '') + '</p><div class="hstats">' + stat(hh(A.week), 'this week') + '</div>' +
        '<button class="btn ghost sm" id="staddh">+ Add time for ' + esc(name.split(' ')[0]) + '</button>' +
        (A.list.length ? '<details class="more" open><summary>Entries (' + A.list.length + ')</summary><table class="t small">' + A.list.map(function (x) { return '<tr><td>' + x.day.slice(8) + '.' + x.day.slice(5, 7) + '</td><td>' + hm(x.in) + '–' + (x.out ? hm(x.out) : 'now') + '</td><td>' + hh(x.h) + '</td><td>' + esc(x.note || '') + (x.auto ? ' <span class="chip2 bad">closed after 8 h</span>' : '') + '</td><td><button class="btn ghost sm strm" data-id="' + esc(x.id) + '">Remove</button></td></tr>'; }).join('') + '</table></details>' : '') + '</div>'; }
    h += '</div>';
    if (d.pay) {   // the director sees the pay so far: lessons (it follows every clock-in) plus any fixed monthly pay
      var fx = d.pay.fixed;
      h += payHTML(d.pay, fx ? 'Pay for lessons' : 'Salary') +
        (fx ? '<p style="margin-top:12px"><b>Fixed monthly pay:</b> ' + tg(fx.amount) + (fx.deduct ? ' − ' + tg(fx.deduct) + (fx.note ? ' <small class="mini">(' + esc(fx.note) + ')</small>' : '') + ' = <b>' + tg(fx.total) + '</b>' : '') + ' · <b>Total so far: ' + tg((fx.total || 0) + (d.pay.total || 0)) + '</b></p>' : '');
    }
    h += '</div>';
    if (d.classes.length) h += '<div class="panel wide"><h2>Classes</h2><table class="t">' + d.classes.map(function (c) { return '<tr><td><a href="#/class/' + esc(c.id) + '"><b>' + esc(c.label) + '</b></a></td><td>' + esc(c.schedule) + '</td><td>' + esc(c.room) + '</td></tr>'; }).join('') + '</table></div>';
    h += '<div class="panel wide"><h2>Details</h2><form id="stform">' + (d.teacher ? '<div class="g2">' + inp('t_name', 'Name (school records)', t.name) + inp('t_role', 'Title', t.role) + inp('t_phone', 'Phone', t.phone) + inp('t_email', 'Email', t.email) + '</div>' : '') +
      (p ? '<h3 style="margin-top:16px">Account profile</h3><div class="g2">' + inp('name', 'Full name', p.name) + inp('phone', 'Phone', p.phone) + inp('city', 'City', p.city) + inp('birth', 'Date of birth', p.birth) + '</div>' + inp('about', 'About', p.about, 1) +
        '<h3 style="margin-top:16px">Professional profile</h3>' + inp('education', 'Education', p.education, 1) + inp('experience', 'Experience', p.experience, 1) + inp('skillsHard', 'Hard skills', p.skillsHard, 1) + inp('skillsSoft', 'Soft skills', p.skillsSoft, 1) + inp('hobbies', 'Hobbies', p.hobbies, 1) : '') +
      '<p style="margin-top:14px"><button class="btn">Save changes</button></p></form></div>';
    view.innerHTML = h;
    $('#stmon').onchange = function () { vStaff(id, this.value); };
    if ($('#stcal')) $('#stcal').onclick = function () { CAL.teacher = t.id; go('#/calendar'); };
    $('#stform').onsubmit = async function (ev) {
      ev.preventDefault(); var f = new FormData(this), body = {};
      if (d.teacher) body.teacher = { name: f.get('t_name'), role: f.get('t_role'), phone: f.get('t_phone'), email: f.get('t_email') };
      if (p) { body.profile = {}; ['name', 'phone', 'city', 'birth', 'about', 'education', 'experience', 'skillsHard', 'skillsSoft', 'hobbies'].forEach(function (k) { body.profile[k] = f.get(k); }); }
      try { await api('admin/staff/' + encodeURIComponent(id), { method: 'PUT', body: body }); toast('Saved ✓'); ADMIN = null; vStaff(id, d.month); } catch (e) { toast('Could not save. Try again.'); }
    };
    if ($('#staddh')) $('#staddh').onclick = function () {
      var td = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
      modal('<h2>Add time for ' + esc(name) + '</h2><label class="lbl">Date</label><input class="inp" type="date" id="hd" value="' + td + '" max="' + td + '"><div class="row" style="gap:10px"><div style="flex:1"><label class="lbl">From</label><input class="inp" type="time" id="hf" value="10:00"></div><div style="flex:1"><label class="lbl">To</label><input class="inp" type="time" id="ht" value="14:00"></div></div><label class="lbl">Note</label><input class="inp" id="hn" maxlength="200" placeholder="e.g. forgot to press Start"><p style="margin-top:14px"><button class="btn" id="hsave">Save</button></p>');
      $('#hsave').onclick = async function () { try { await api('hours/add', { method: 'POST', body: { for: d.uid, date: $('#hd').value, from: $('#hf').value, to: $('#ht').value, note: $('#hn').value } }); closeModal(); toast('Added ✓'); vStaff(id, d.month); } catch (e) { toast('Check the date and times.'); } };
    };
    view.querySelectorAll('.strm').forEach(function (b) { b.onclick = async function () { if (!(await ask('Remove this entry?'))) return; try { await api('hours/remove', { method: 'POST', body: { for: d.uid, month: d.month, id: b.dataset.id } }); vStaff(id, d.month); } catch (e) { toast('Could not remove.'); } }; });
  }

  /* ---------- the manager's to-do list (also sent on Telegram and WhatsApp until done) ---------- */
  var TASKS = null;
  async function loadTasks() { try { TASKS = (await api('admin/tasks')).tasks; } catch (e) { TASKS = null; } return TASKS; }
  function tasksHTML() {
    if (!TASKS) return '';
    var ICON = { attendance: '📋', reschedule: '🔁', payment: '💳', accounts: '👤' };
    if (!TASKS.length) return '<div class="panel wide todo ok"><b>✅ Nothing waiting.</b> <span class="sub">Attendance, payments, make-up lessons and requests are all up to date.</span></div>';
    return '<div class="panel wide todo"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h2 style="margin:0">To do · ' + TASKS.length + '</h2><span class="small">Reminders go to the manager on Telegram, WhatsApp and here every 2 hours until each task is done.</span></div><ul class="todol">' +
      TASKS.map(function (t, i) { return (i === 10 ? '</ul><details class="more"><summary>Show all ' + TASKS.length + '</summary><ul class="todol">' : '') + '<li><span class="ti">' + (ICON[t.kind] || '•') + '</span><a href="' + esc(t.link) + '">' + esc(t.text) + '</a><button class="btn ghost sm" data-done="' + esc(t.key) + '" title="Mark as done or not needed">Done</button></li>'; }).join('') + '</ul>' + (TASKS.length > 10 ? '</details>' : '') + '</div>';
  }
  function drawTasks() { var el = document.getElementById('todo'); if (el) el.innerHTML = tasksHTML(); }
  document.addEventListener('click', async function (e) {
    var b = e.target.closest('[data-done]'); if (!b) return;
    b.disabled = true; try { TASKS = (await api('admin/tasks/done', { method: 'POST', body: { key: b.dataset.done } })).tasks; drawTasks(); toast('Done ✓'); } catch (er) { b.disabled = false; toast('Could not save.'); }
  });
  async function vAdmin(tab) {
    setNav('admin'); if (role() !== 'admin') return go('#/');
    if (!tab) tab = 'overview';
    // Presentation only: protected data routes still require server-side role and record checks.
    if (hqManager() && ['overview','students','accounts','logins','access','lessons','attendance','classes','teachers','books','payments','receipts','rem','results','placement','feedback','telegram','bot','expense'].indexOf(tab) < 0) { hideRec(); view.innerHTML=adminTabs('overview')+'<section class="box"><h2>Director-only area</h2><p>This view is not part of the manager workspace.</p><a class="btn" href="#/admin/overview">Return to overview</a></section>'; return; }
    if (tab === 'finance' || tab === 'import') tab = 'payments';
    if (tab === 'overview' && hqManager()) return hqManagerOverview();
    if (tab === 'expense') return hqExpenseForm();
    if (tab === 'results') { view.innerHTML = '<section class="hero" style="padding-bottom:4px"><div class="eyebrow">Administrator</div><h1>School admin</h1></section>' + adminTabs(tab); return aResultsAll(); }
    if (REC.some(function (t) { return t[0] === tab; })) {
      view.innerHTML = '<section class="hero" style="padding-bottom:4px"><div class="eyebrow">Administrator</div><h1>School admin</h1></section>' + adminTabs(tab);
      showRec(tab); return;
    }
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span> Loading school records…</p>';
    await Promise.all([loadAdmin(), loadHours(), loadTasks()]);
    var head = '<section class="hero" style="padding-bottom:4px"><div class="eyebrow">Administrator</div><h1>School admin</h1><p class="lead">' + ADMIN.students.length + ' students · ' + ADMIN.classes.length + ' classes · ' + ADMIN.teachers.length + ' teachers · ' + ADMIN.accounts.length + ' accounts</p></section>' +
      '<div id="todo">' + tasksHTML() + '</div><div id="hrs">' + hoursHTML() + '</div>' + adminTabs(tab);
    ({ lessons: aLessons, telegram: aTelegram, receipts: aReceipts, feedback: aFeedback, students: aStudents, classes: aClasses, teachers: aTeachers, books: aBooks, accounts: aAccounts, logins: aLogins, import: aImport, export: aExport, placement: aPlacement, finance: aFinance, bot: aBot, hours: aHours, staff: aStaff }[tab] || aAccounts)(head);
  }

  /* ---------- test results: every test a student took, one column per test (File Test 1, 2, 3 …), per level ---------- */
  var RES = { lv: null, g: '', q: '' };
  async function aResultsAll() {
    var box = document.createElement('div'); box.id = 'resAll'; view.appendChild(box);
    box.innerHTML = '<p><span class="spin"></span> Loading results…</p>';
    var d; try { var r = await fetch('/api/ifadmin/all', { credentials: 'same-origin' }); if (r.status === 401) { await ID.refreshSession(); r = await fetch('/api/ifadmin/all', { credentials: 'same-origin' }); } d = (await r.json()).collections; } catch (e) { box.innerHTML = '<div class="empty">Could not load the results.</div>'; return; }
    var St = d.students || {}, G = d.groups || {}, rows = Object.values(d.results || {}).filter(function (x) { return x && x.max && x.tot != null; });
    var grp = function (x) { var s = St[x.sid]; return s && G[s.g] ? (G[s.g].n || s.g) : (x.cls || ''); };
    var nm = function (x) { var s = St[x.sid]; return s ? s.n : x.name; };
    var num = function (t) { var m = String(t).match(/(\d+)/); return m ? +m[1] : 999; };
    var lvls = {}; rows.forEach(function (x) { var l = x.centre || 'Other'; (lvls[l] = lvls[l] || []).push(x); });
    var order = ['Starters', 'Movers', 'Flyers', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'IELTS'];
    var L = Object.keys(lvls).sort(function (a, b) { var i = order.indexOf(a), j = order.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || a.localeCompare(b); });
    if (!rows.length) { box.innerHTML = '<div class="empty">No test results yet.</div>'; return; }
    if (!RES.lv || !lvls[RES.lv]) RES.lv = rows.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); })[0].centre || L[0];
    function draw() {
      var R = lvls[RES.lv] || [], byS = {}, tests = {};
      R.forEach(function (x) {
        var k = x.sid || String(x.name).toLowerCase(), t = x.title || x.test;
        var s = byS[k] = byS[k] || { name: nm(x), g: grp(x), t: {} };
        if (!s.t[t] || String(x.date) > String(s.t[t].date)) s.t[t] = x;
        tests[t] = 1;
      });
      var T = Object.keys(tests).sort(function (a, b) { return num(a) - num(b) || a.localeCompare(b); });
      var groups = {}; Object.values(byS).forEach(function (s) { if (s.g) groups[s.g] = 1; });
      var list = Object.values(byS).filter(function (s) { return (!RES.g || s.g === RES.g) && (!RES.q || s.name.toLowerCase().indexOf(RES.q.toLowerCase()) >= 0); });
      list.forEach(function (s) {
        var done = T.filter(function (t) { return s.t[t]; }), p = done.map(function (t) { var x = s.t[t]; return Math.round(x.tot / x.max * 100); });
        s.n = done.length; s.avg = p.length ? Math.round(p.reduce(function (a, b) { return a + b; }, 0) / p.length) : null;
        s.ch = p.length > 1 ? p[p.length - 1] - p[p.length - 2] : null;
      });
      list.sort(function (a, b) { return (b.avg || 0) - (a.avg || 0) || a.name.localeCompare(b.name); });
      var col = function (v) { return v >= 85 ? '#15803d' : v >= 70 ? '#14213D' : v >= 60 ? '#a16207' : '#b42318'; };
      var cell = function (x) {
        if (!x) return '<td style="text-align:center;color:#94a3b8">—</td>';
        var v = Math.round(x.tot / x.max * 100), tip = (x.S || []).map(function (q) { return q.n + ' ' + ((x.secs || {})[q.k] != null ? x.secs[q.k] : '–') + '/' + q.max; }).join(' · ');
        return '<td title="' + esc(tip + (x.date ? ' · ' + String(x.date).slice(8, 10) + '.' + String(x.date).slice(5, 7) : '')) + '" style="text-align:center;white-space:nowrap"><b style="color:' + col(v) + '">' + v + '%</b><br><small class="muted">' + x.tot + '/' + x.max + '</small></td>';
      };
      box.innerHTML =
        '<div class="row" style="flex-wrap:wrap;gap:6px;margin:14px 0 8px">' + L.map(function (l) { return '<button class="btn ' + (l === RES.lv ? '' : 'ghost ') + 'sm" data-rlv="' + esc(l) + '">' + esc(l) + ' · ' + lvls[l].length + '</button>'; }).join('') + '</div>' +
        '<div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:10px"><select id="rg"><option value="">All groups</option>' + Object.keys(groups).sort().map(function (g) { return '<option' + (g === RES.g ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select><input id="rq" placeholder="Search a student" value="' + esc(RES.q) + '" style="max-width:240px"></div>' +
        '<p class="small" style="margin:0 0 10px">' + list.length + ' students · ' + T.length + ' tests. Every test has its own column; hover a score for its sections and date. Change = last test vs the one before.</p>' +
        '<div style="overflow-x:auto"><table class="t"><thead><tr><th>#</th><th>Student</th><th>Group</th>' + T.map(function (t) { return '<th style="text-align:center">' + esc(t) + '</th>'; }).join('') + '<th style="text-align:center">Change</th><th style="text-align:center">Average</th></tr></thead><tbody>' +
        list.map(function (s, i) {
          return '<tr><td>' + (i + 1) + '</td><td><b>' + esc(s.name) + '</b><br><small class="muted">' + s.n + ' of ' + T.length + ' tests</small></td><td>' + esc(s.g) + '</td>' + T.map(function (t) { return cell(s.t[t]); }).join('') +
            '<td style="text-align:center;font-weight:700;color:' + (s.ch == null ? '#94a3b8' : s.ch >= 0 ? '#15803d' : '#b42318') + '">' + (s.ch == null ? '—' : (s.ch > 0 ? '+' : s.ch < 0 ? '−' : '') + Math.abs(s.ch) + ' pts') + '</td><td style="text-align:center;font-weight:700">' + (s.avg == null ? '—' : s.avg + '%') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      box.querySelectorAll('[data-rlv]').forEach(function (b) { b.onclick = function () { RES.lv = b.dataset.rlv; RES.g = ''; draw(); }; });
      box.querySelector('#rg').onchange = function () { RES.g = this.value; draw(); };
      var q = box.querySelector('#rq'); q.oninput = function () { RES.q = this.value; var pos = this.selectionStart; draw(); var n = box.querySelector('#rq'); n.focus(); n.setSelectionRange(pos, pos); };
    }
    draw();
  }

  /* ---------- lessons monitor: every lesson of a day, teachers' check-ins and registers, punctuality this month ---------- */
  async function aLessons(head, date) {
    view.innerHTML = head + '<p><span class="spin"></span></p>';
    var d; try { d = await api('admin/lessons' + (date ? '?date=' + date : '')); } catch (e) { view.innerHTML = head + '<div class="empty">Could not load lessons.</div>'; return; }
    var L = d.lessons, n = function (st) { return L.filter(function (l) { return st.indexOf(l.state) >= 0; }).length; };
    var reg = function (l) { var e = l.entry || {}, m = e.marks || {}, v = Object.keys(m).map(function (k) { return m[k]; }); return e.takenAt ? v.filter(function (x) { return x === 'on' || x === 'late'; }).length + '/' + v.length + ' present' + (v.filter(function (x) { return x === 'late'; }).length ? ' · ' + v.filter(function (x) { return x === 'late'; }).length + ' late' : '') + (v.filter(function (x) { return x === 'abs'; }).length ? ' · ' + v.filter(function (x) { return x === 'abs'; }).length + ' absent' : '') : (e.checkIn ? '<span class="small">not taken yet</span>' : '–'); };
    view.innerHTML = head +
      '<div class="panel wide"><div class="row" style="gap:12px;flex-wrap:wrap;align-items:center"><h2 style="margin:0">Lessons</h2><input class="inp" type="date" id="ldate" value="' + d.date + '" style="max-width:180px"><button class="btn ghost sm" id="lnow">Today</button><span class="spacer"></span>' +
      '<span class="chip2 ok">' + n(['in']) + ' on time</span><span class="chip2 bad">' + n(['in-late']) + ' late</span><span class="chip2 bad">' + n(['overdue', 'missed']) + ' no check-in</span><span class="chip2 mute">' + n(['upcoming', 'open']) + ' to come</span></div>' +
      (L.length ? '<div class="attwrap"><table class="t lessons"><tr><th>Time</th><th>Class</th><th>Teacher</th><th>Check-in</th><th>Register</th><th></th></tr>' + L.map(function (l, i) {
        return '<tr class="' + l.state + '"><td><b>' + esc(l.start) + '</b>' + (l.end ? '–' + esc(l.end) : '') + '</td><td><a href="#/class/' + esc(l.classId) + '">' + esc(l.label) + '</a><div class="small">' + esc(l.room || '') + ' · ' + l.size + ' students</div></td><td>' + esc(l.teacher || '—') + '</td><td>' + (l.auto ? '<span class="chip2 ok">On time</span> <span class="small">(before check-in started)</span>' : lessonLine(l).replace(' <span class="chip2 ok">Register taken</span>', '')) + ((l.entry || {}).correctedAt ? ' <span class="small">· corrected</span>' : '') + ((l.entry || {}).note ? '<div class="small">' + esc(l.entry.note) + '</div>' : '') + '</td><td>' + reg(l) + '</td><td class="lfix"><select class="inp sm lset" data-k="' + esc(l.key) + '" title="Correct this lesson"><option value="">Correct…</option><option value="on">✓ On time</option><option value="late">⏱ Late…</option><option value="missed">✗ No check-in</option><option value="cancelled">Lesson cancelled</option><option value="clear">Reset</option></select> <button class="linkbtn lreg" data-i="' + i + '">Register</button></td></tr><tr class="regrow-admin" hidden><td colspan="6"><div class="reg" id="areg' + i + '" hidden></div></td></tr>';
      }).join('') + '</table></div>' : '<p class="sub">No lessons on the timetable on this day.</p>') + '</div>' +
      '<div class="panel wide"><h2>Teachers\' punctuality · ' + esc(monthLabel(d.date.slice(0, 7))) + '</h2><p class="sub">Lessons so far this month (cancelled lessons not counted). Teachers must check in on the website at the start of every lesson; more than ' + d.grace + ' minutes after the start counts as late. Lessons before check-in started (' + (d.since ? new Date(d.since).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Qostanay' }) : 'today') + ') count as on time. Use “Correct…” on any lesson to fix it.</p>' +
      (d.teachers.length ? '<table class="t"><tr><th>Teacher</th><th>Lessons</th><th>On time</th><th>Late</th><th>No check-in</th><th>Registers</th></tr>' + d.teachers.map(function (t) { return '<tr><td><b>' + esc(t.name) + '</b></td><td>' + t.lessons + '</td><td>' + t.onTime + (t.lessons ? ' <span class="small">(' + Math.round(t.onTime / t.lessons * 100) + '%)</span>' : '') + '</td><td>' + (t.late ? t.late + ' <span class="small">avg ' + t.avgLate + ' min</span>' : '0') + '</td><td>' + (t.missed ? '<b style="color:#b0372f">' + t.missed + '</b>' : '0') + '</td><td>' + t.registers + '/' + t.lessons + '</td></tr>'; }).join('') + '</table>' : '<p class="sub">No lessons yet this month.</p>') +
      (d.missedList.length ? '<details class="more" style="margin-top:12px"><summary>Lessons without a check-in (' + d.missedList.length + ')</summary><table class="t small">' + d.missedList.map(function (m) { return '<tr><td>' + m.date.slice(8) + '.' + m.date.slice(5, 7) + ' ' + esc(m.start) + '</td><td>' + esc(m.label) + '</td><td>' + esc(m.teacher) + '</td><td><button class="linkbtn lcan" data-k="' + esc(m.key) + '">Lesson cancelled</button></td></tr>'; }).join('') + '</table></details>' : '') + '</div>';
    $('#ldate').onchange = function () { aLessons(head, this.value); };
    $('#lnow').onclick = function () { aLessons(head); };
    view.querySelectorAll('.lset').forEach(function (sel) {
      sel.onchange = async function () {
        var v = sel.value; if (!v) return;
        var body = { key: sel.dataset.k, set: v };
        if (v === 'late') { var m = prompt('How many minutes late?', '10'); if (m === null) { sel.value = ''; return; } body.lateMin = +m || 0; }
        if (v === 'cancelled' || v === 'missed') { var n = prompt(v === 'cancelled' ? 'Why was the lesson cancelled? (optional)' : 'Note (optional)'); if (n === null) { sel.value = ''; return; } body.note = n; }
        try { await api('admin/lesson', { method: 'POST', body: body }); toast('Saved ✓'); aLessons(head, $('#ldate').value); } catch (e) { toast('Could not save.'); sel.value = ''; }
      };
    });
    view.querySelectorAll('.lreg').forEach(function (b) {
      b.onclick = function () { var row = b.closest('tr').nextElementSibling; row.hidden = false; register($('#areg' + b.dataset.i), L[+b.dataset.i], function () { aLessons(head, $('#ldate').value); }); };
    });
    view.querySelectorAll('.lcan,.lun').forEach(function (b) {
      b.onclick = async function () {
        var cancel = b.classList.contains('lcan'), note = cancel ? prompt('Why was the lesson cancelled? (optional)') : '';
        if (cancel && note === null) return;
        try { await api('admin/lesson', { method: 'POST', body: { key: b.dataset.k, cancelled: cancel, note: note || '' } }); aLessons(head, $('#ldate').value); } catch (e) { toast('Could not save.'); }
      };
    });
  }

  /* ---------- student logins: the school makes the accounts, students get a login and a one-time password ---------- */
  /* who is connected to the Telegram bot; one-tap personal invites for the rest */
  async function aTelegram(head, keep) {
    view.innerHTML = head + '<p><span class="spin"></span> Loading…</p>';
    var d; try { d = await aapi('bot/students'); } catch (e) { view.innerHTML = head + '<div class="empty">Could not load the list.</div>'; return; }
    if (!d.ready) { view.innerHTML = head + '<div class="empty">The Telegram bot is not connected yet: open <b>Bot &amp; reminders</b> and press Connect bot.</div>'; return; }
    var st = keep || { f: 'no', g: '', q: '' }, L = d.students;
    var groups = []; L.forEach(function (x) { x.classes.forEach(function (c) { if (groups.indexOf(c) < 0) groups.push(c); }); }); groups.sort();
    var on = L.filter(function (x) { return x.connected; }).length;
    var wa = function (p) { var n = String(p || '').replace(/\D/g, ''); if (n.length === 10) n = '7' + n; if (n.length === 11 && n[0] === '8') n = '7' + n.slice(1); return n.length >= 11 ? n : ''; };
    var msg = function (x, url) { var f = x.name.split(' ')[0]; return 'Здравствуйте! Это IF Academy.\nПодключите нашего Telegram-бота: напоминания о занятиях, домашних заданиях, тестах и оплате, а также отправка чеков.\n' + f + ', откройте ссылку и нажмите «Start»:\n' + url + '\n\nHello from IF Academy! Open the link above and press Start to get lesson, homework and payment reminders in Telegram.'; };
    function list() {
      var q = st.q.toLowerCase();
      return L.filter(function (x) { return (st.f === 'all' || (st.f === 'no' ? !x.connected : !!x.connected)) && (!st.g || x.classes.indexOf(st.g) >= 0) && (!q || x.name.toLowerCase().indexOf(q) >= 0); });
    }
    function rows() {
      var R = list();
      return R.length ? R.map(function (x) {
        var phones = [x.phone, x.parentPhone].filter(Boolean);
        return '<tr><td><b>' + esc(x.name) + '</b><div class="small">' + esc(x.classes.join(', ')) + (x.status === 'frozen' ? ' · frozen' : '') + '</div></td><td class="small">' + (phones.length ? phones.map(esc).join('<br>') : '<span style="color:#b42318">no phone in IF Admin</span>') + '</td><td>' +
          (x.connected ? '<span class="chip2 ok">✓ Connected' + (x.connected.username ? ' @' + esc(x.connected.username) : '') + '</span>'
            : '<div class="row" style="gap:6px;flex-wrap:wrap">' + phones.map(function (p, i) { return wa(p) ? '<button class="btn sm" data-wa="' + x.id + '" data-n="' + wa(p) + '">WhatsApp' + (phones.length > 1 ? (i ? ' parent' : ' student') : '') + '</button>' : ''; }).join('') +
              '<button class="btn ghost sm" data-cp="' + x.id + '">Copy invite</button><button class="btn ghost sm" data-qr="' + x.id + '">QR</button></div><div class="small qrout" id="q-' + x.id + '"></div>') + '</td></tr>';
      }).join('') : '<tr><td colspan="3"><div class="empty">Nobody here.</div></td></tr>';
    }
    view.innerHTML = head + '<p class="small" style="margin-bottom:12px"><b>' + on + ' of ' + L.length + '</b> students are connected to <a href="https://t.me/' + esc(d.bot) + '" target="_blank" rel="noopener">@' + esc(d.bot) + '</a>. For the others, press <b>WhatsApp</b>: it opens WhatsApp with a personal link already written. They tap it, press <b>Start</b> in Telegram, and they are connected (no sign-in). Links work once, for 30 days. In class, show the <b>QR</b> code instead.</p>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><select class="inp" id="tf" style="max-width:190px"><option value="no">Not connected</option><option value="yes">Connected</option><option value="all">Everyone</option></select><select class="inp" id="tg" style="max-width:240px"><option value="">All groups</option>' + groups.map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('') + '</select><input class="inp" id="tq" placeholder="Search a name" style="max-width:220px"></div>' +
      '<div class="tscroll"><table class="t"><thead><tr><th>Student</th><th>Phone</th><th>Telegram</th></tr></thead><tbody id="trows"></tbody></table></div>';
    var T = d.teachers || [];
    if (T.length) view.insertAdjacentHTML('beforeend', '<h3 style="margin:22px 0 6px">Teachers</h3><p class="small" style="margin:0 0 10px">Teachers clock in and take the register in the bot with buttons — no website account needed. They connect with the <b>📱 phone number</b> in their teacher record (Admin → Teachers), or with a personal invite below.</p>' +
      '<div class="tscroll"><table class="t"><thead><tr><th>Teacher</th><th>Phone</th><th>Telegram</th></tr></thead><tbody>' + T.map(function (x) {
        var n = wa(x.phone);
        return '<tr><td><b>' + esc(x.name) + '</b></td><td class="small">' + (x.phone ? esc(x.phone) : '<span style="color:#b42318">no phone</span>') + '</td><td>' + (x.connected ? '<span class="chip2 ok">✓ Connected' + (x.connected.username ? ' @' + esc(x.connected.username) : '') + '</span>'
          : '<div class="row" style="gap:6px;flex-wrap:wrap">' + (n ? '<button class="btn sm" data-twa="' + x.id + '" data-n="' + n + '">WhatsApp</button>' : '') + '<button class="btn ghost sm" data-tcp="' + x.id + '">Copy invite</button><button class="btn ghost sm" data-tqr="' + x.id + '">QR</button></div><div class="small qrout" id="tq-' + x.id + '"></div>') + '</td></tr>';
      }).join('') + '</tbody></table></div>');
    var tmsg = function (x, url) { return 'Hello ' + x.name.split(' ')[0] + '! This is IF Academy.\nPlease connect to our Telegram bot: you can clock in and take the register for your lessons with buttons, and get a reminder before each lesson.\nOpen the link and press "Start":\n' + url; };
    var tinv = async function (id) { return aapi('bot/invite', { method: 'POST', body: { teacherId: id } }); };
    view.querySelectorAll('[data-twa]').forEach(function (b) { b.onclick = async function () { var x = T.find(function (y) { return y.id === b.dataset.twa; }), w = window.open('', '_blank'); try { var r = await tinv(x.id), u = 'https://wa.me/' + b.dataset.n + '?text=' + encodeURIComponent(tmsg(x, r.url)); if (w) w.location = u; else location.href = u; } catch (e) { if (w) w.close(); toast('Could not create the link'); } }; });
    view.querySelectorAll('[data-tcp]').forEach(function (b) { b.onclick = async function () { var x = T.find(function (y) { return y.id === b.dataset.tcp; }); try { var r = await tinv(x.id); await navigator.clipboard.writeText(tmsg(x, r.url)); toast('Invite copied'); } catch (e) { toast('Could not copy'); } }; });
    view.querySelectorAll('[data-tqr]').forEach(function (b) { b.onclick = async function () { var x = T.find(function (y) { return y.id === b.dataset.tqr; }), out = $('#tq-' + x.id); try { var r = await tinv(x.id), qr = qrcode(0, 'M'); qr.addData(r.url); qr.make(); out.innerHTML = '<div class="tgqrbox">' + qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) + '<p>' + esc(x.name.split(' ')[0]) + ': point your phone camera here, then press <b>Start</b>.</p></div>'; } catch (e) { toast('Could not create the code'); } }; });
    $('#tf').value = st.f; $('#tg').value = st.g; $('#tq').value = st.q;
    function draw() {
      $('#trows').innerHTML = rows();
      view.querySelectorAll('[data-wa]').forEach(function (b) { b.onclick = async function () {
        var x = L.find(function (y) { return y.id === b.dataset.wa; }), w = window.open('', '_blank');
        try { var r = await aapi('bot/invite', { method: 'POST', body: { studentId: x.id } }); var u = 'https://wa.me/' + b.dataset.n + '?text=' + encodeURIComponent(msg(x, r.url)); if (w) w.location = u; else location.href = u; }
        catch (e) { if (w) w.close(); toast('Could not create the link'); }
      }; });
      view.querySelectorAll('[data-cp]').forEach(function (b) { b.onclick = async function () {
        var x = L.find(function (y) { return y.id === b.dataset.cp; });
        try { var r = await aapi('bot/invite', { method: 'POST', body: { studentId: x.id } }); await navigator.clipboard.writeText(msg(x, r.url)); toast('Invite copied: paste it into WhatsApp, Telegram or SMS'); } catch (e) { toast('Could not copy'); }
      }; });
      view.querySelectorAll('[data-qr]').forEach(function (b) { b.onclick = async function () {
        var x = L.find(function (y) { return y.id === b.dataset.qr; }), out = $('#q-' + x.id);
        try { var r = await aapi('bot/invite', { method: 'POST', body: { studentId: x.id } }), qr = qrcode(0, 'M'); qr.addData(r.url); qr.make(); out.innerHTML = '<div class="tgqrbox">' + qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true }) + '<p>' + esc(x.name.split(' ')[0]) + ': point your phone camera here, then press <b>Start</b>.</p></div>'; } catch (e) { toast('Could not create the code'); }
      }; });
    }
    $('#tf').onchange = function () { st.f = this.value; draw(); }; $('#tg').onchange = function () { st.g = this.value; draw(); }; $('#tq').oninput = function () { st.q = this.value; draw(); };
    draw();
  }
  async function aReceipts(head) {
    view.innerHTML = head + '<p><span class="spin"></span> Loading receipts…</p>';
    var d; try { d = await api('admin/receipts'); } catch (e) { view.innerHTML = head + '<div class="empty">Could not load receipts.</div>'; return; }
    var L = d.receipts || [], mn = function (m) { return new Date(m + '-15').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }); };
    var card = function (r) {
      return '<div class="rcard ' + r.status + '">' + (r.cash ? '<span class="rthumb"><span style="font-size:34px">💵</span></span>' : '<a href="/api/school/admin/receipt-file/' + r.id + '" target="_blank" rel="noopener" class="rthumb">' + (/^image/.test(r.type) ? '<img src="/api/school/admin/receipt-file/' + r.id + '" alt="Receipt" loading="lazy">' : '<span>PDF</span>') + '</a>') +
        '<div class="rinfo"><b>' + esc(r.name || 'Not linked to a student') + '</b><small>' + mn(r.month) + ' · sent ' + when(r.at) + '</small><p>' + (r.cash ? 'Paid in cash (reported by the student): <b>' : 'AI read: <b>') + (r.amount ? r.amount.toLocaleString('ru-RU') + ' ₸' : 'amount not readable') + '</b>' + (r.date ? ' · ' + esc(r.date) : '') + (r.payer ? ' · ' + esc(r.payer) : '') + (r.method ? ' · ' + esc(r.method) : '') + (r.isReceipt === false ? ' · ⚠️ may not be a receipt' : '') + '</p>' +
        (r.status === 'pending' ? '<div class="row"><button class="btn sm" data-rc="1" data-id="' + r.id + '">✅ Confirm payment</button><button class="btn ghost sm" data-rc="0" data-id="' + r.id + '">❌ Not right</button></div>' : '<span class="chip2 ' + (r.status === 'confirmed' ? 'ok' : 'mute') + '">' + (r.status === 'confirmed' ? 'Confirmed' + (r.saved ? ' · saved in IF Admin' : '') : 'Not right') + '</span>') + '</div></div>';
    };
    var P = L.filter(function (r) { return r.status === 'pending'; }), done = L.filter(function (r) { return r.status !== 'pending'; });
    view.innerHTML = head + '<p class="small" style="margin-bottom:12px">Students send their payment receipt (photo or PDF) to the Telegram bot. AI reads the amount; you confirm. Confirming marks the month paid in IF Admin, stops the reminders and thanks the student. You also get each receipt in Telegram with the same buttons.</p>' +
      '<h3 style="margin:6px 0 10px">Waiting (' + P.length + ')</h3>' + (P.length ? '<div class="rgrid">' + P.map(card).join('') + '</div>' : '<div class="empty">No receipts waiting.</div>') +
      (done.length ? '<h3 style="margin:22px 0 10px">Done</h3><div class="rgrid">' + done.slice(0, 40).map(card).join('') + '</div>' : '');
    view.querySelectorAll('[data-rc]').forEach(function (b) { b.onclick = async function () { b.disabled = true; try { await api('admin/receipts/' + b.dataset.id, { method: 'POST', body: { ok: b.dataset.rc === '1' } }); toast(b.dataset.rc === '1' ? 'Confirmed and saved in IF Admin' : 'Marked not right; the student was told'); aReceipts(head); } catch (e) { b.disabled = false; toast('Could not save'); } }; });
  }
  async function aLogins(head) {
    view.innerHTML = head + '<div class="panel wide"><span class="spin"></span></div>';
    var d; try { d = await api('admin/logins'); } catch (e) { view.innerHTML = head + '<div class="panel wide">Could not load.</div>'; return; }
    var showFormer = false, all = d.rows.filter(function (r) { return !r.former; }), formerN = all.filter(function (r) { return r.former; }).length;
    var rows = all.filter(function (r) { return showFormer ? r.former : !r.former; }), none = rows.filter(function (r) { return !r.uid && !r.match; }), pending = rows.filter(function (r) { return r.pw; });
    var site = location.origin + '/me/';
    function msg(r) {
      return 'IF Academy — ' + r.name + '\nYour student account / Ваш аккаунт ученика:\n' + site + '\nLogin / Логин: ' + r.login + '\nPassword / Пароль: ' + r.pw +
        '\nSave this message: the password is permanent. You can change it in My account. / Сохраните это сообщение: пароль постоянный. Изменить его можно в «Мой аккаунт».';
    }
    function wa(r) { var ph = String(r.phone || '').replace(/\D/g, ''); if (ph.length === 10) ph = '7' + ph; if (ph.length === 11 && ph[0] === '8') ph = '7' + ph.slice(1); return ph.length >= 11 ? 'https://wa.me/' + ph + '?text=' + encodeURIComponent(msg(r)) : null; }
    view.innerHTML = head +
      '<div class="panel wide"><h2>Student logins</h2><p class="sub">Make an account for every student in IF Admin. The login is the student\'s phone number. The password is permanent until the student changes it, and it goes to the student\'s chat with the bot. No bot: send it by WhatsApp or print it.</p>' +
            '<div class="row" style="gap:10px;flex-wrap:wrap"><button class="btn" id="mkall"' + (none.length ? '' : ' disabled') + '>Create accounts for ' + none.length + ' student' + (none.length === 1 ? '' : 's') + '</button>' +
      (pending.length ? '<button class="btn ghost" id="cpall">Copy all ' + pending.length + ' messages</button><button class="btn ghost" onclick="print()">Print</button>' : '') + '<span class="small" id="prog"></span></div>' +
      '<div style="overflow-x:auto;margin-top:14px"><table class="t"><thead><tr><th>Student</th><th>Phone</th><th>Login</th><th>Password</th><th>Status</th><th></th></tr></thead><tbody>' +
      rows.map(function (r) {
        var st = r.match ? '<span class="chip2 warn">' + (r.match.staff ? 'Staff account' : 'Has an account, not linked') + '</span><div class="small">' + esc(r.match.email) + '</div>' : r.botOnly ? '<span class="chip2 ok">Uses the bot</span><div class="small">no website login yet</div>' : !r.uid ? '<span class="chip2 mute">No account</span>' : r.alumni && !r.pw ? '<span class="chip2 ok">🎓 Alumni</span>' : r.pw ? '<span class="chip2 ok">Password given</span>' : r.own ? '<span class="chip2 ok">Own account</span>' : '<span class="chip2 ok">Active</span>';
        var w = r.pw && wa(r);
        return '<tr><td><b>' + esc(r.name) + '</b><div class="small">' + esc((r.classes || []).join(', ')) + '</div></td><td>' + esc(r.phone || '–') + '</td><td><code>' + esc(r.login || (r.email || '–')) + '</code></td><td>' + (r.pw ? '<code style="font-size:15px">' + esc(r.pw) + '</code>' : '–') + '</td><td>' + st + '</td><td style="white-space:nowrap">' +
          (r.pw && r.bot ? '<button class="linkbtn" data-bs="' + esc(r.sid) + '">Send by bot</button> · ' : '') + (r.pw ? (w ? '<a class="linkbtn" target="_blank" rel="noopener" href="' + w + '">WhatsApp</a> · ' : '') + '<button class="linkbtn" data-cp="' + esc(r.sid) + '">Copy</button> · ' : '') +
          (r.match ? (r.match.staff ? '' : '<button class="linkbtn" data-lk="' + esc(r.sid) + '">Link</button>') : !r.uid ? '<button class="linkbtn" data-mk="' + esc(r.sid) + '">Create</button>' : '<button class="linkbtn" data-rs="' + esc(r.sid) + '">New password</button> · <button class="linkbtn" data-qrs="' + esc(r.sid) + '">QR</button>') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
    var byId = {}; rows.forEach(function (r) { byId[r.sid] = r; });
    async function run(path, ids) {
      var p = $('#prog'), all = ids.slice(), errs = 0, sent = 0;
      for (var i = 0; i < all.length; i += 10) {
        p.innerHTML = '<span class="spin"></span> ' + Math.min(i + 10, all.length) + ' of ' + all.length + '…';
        try { var r = await api(path, { method: 'POST', body: { sids: all.slice(i, i + 10) } }); errs += r.errors.length; sent += (r.sent || []).length; } catch (e) { errs += 10; }
      }
      toast(errs ? 'Done, but ' + errs + ' could not be made. Try again.' : sent ? 'Done. Password sent to ' + sent + ' in the bot' : 'Done. Not in the bot yet: send it by WhatsApp or Copy'); aLogins(head);
    }
    var mk = $('#mkall'); if (mk) mk.onclick = async function () { if (await ask('Create accounts for ' + none.length + ' students? Those who use the bot get their password there.')) run('admin/logins/create', none.map(function (r) { return r.sid; })); };
    view.querySelectorAll('[data-mk]').forEach(function (b) { b.onclick = function () { run('admin/logins/create', [b.dataset.mk]); }; });
    view.querySelectorAll('[data-bs]').forEach(function (b) { b.onclick = async function () {
      if (!(await ask('Send ' + byId[b.dataset.bs].name + ' the login and password in the bot?'))) return; b.disabled = true;
      try { var r = await api('admin/logins/send', { method: 'POST', body: { sids: [b.dataset.bs] } }); toast(r.result === 'sent' ? 'Sent in the bot' : 'Could not send in the bot. Use Copy.'); } catch (e) { toast('Could not send. Try again.'); }
      b.disabled = false; }; });
    view.querySelectorAll('[data-lk]').forEach(function (b) { b.onclick = async function () {
      var r = byId[b.dataset.lk]; if (!(await ask('Link ' + r.name + ' to the account ' + r.match.email + '?'))) return; b.disabled = true;
      try { await api('admin/link', { method: 'POST', body: { uid: r.match.uid, studentId: r.sid } }); toast('Linked'); aLogins(head); } catch (e) { b.disabled = false; toast('Could not link'); } }; });
    // QR sign-in card (6 Dec 2026): the student scans it with the phone camera and stays signed in on that phone
    view.querySelectorAll('[data-qrs]').forEach(function (b) { b.onclick = async function () {
      var st = byId[b.dataset.qrs]; if (!(await ask('Make a QR sign-in code for ' + st.name + '? An older QR code for this student stops working.'))) return;
      var r; try { r = await api('admin/logins/qr', { method: 'POST', body: { sids: [b.dataset.qrs] } }); } catch (e) { toast('Could not make the QR code.'); return; }
      if (!window.qrcode) await new Promise(function (ok) { var sc = document.createElement('script'); sc.src = '/live/vendor/qrcode.js'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
      var img = ''; try { var q = qrcode(0, 'M'); q.addData(r.link); q.make(); img = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); } catch (e) {}
      var ov = document.createElement('div'); ov.className = 'qrcard-ov';
      ov.innerHTML = '<div class="qrcard"><button class="qrx" aria-label="Close">×</button><img src="/brand/if-shield-3d-180.webp" alt="" style="width:54px"><h2>' + esc(r.name) + '</h2><p>IF Academy · scan with the phone camera to sign in<br>Отсканируйте камерой телефона, чтобы войти</p><div class="qrimg">' + img + '</div>' +
        '<div class="row noprint" style="justify-content:center;gap:10px"><button class="btn" data-p>Print</button><button class="btn ghost" data-c>Copy link</button></div></div>';
      document.body.appendChild(ov);
      ov.querySelector('.qrx').onclick = function () { ov.remove(); };
      ov.querySelector('[data-p]').onclick = function () { document.body.classList.add('printqr'); print(); setTimeout(function () { document.body.classList.remove('printqr'); }, 500); };
      ov.querySelector('[data-c]').onclick = function () { try { navigator.clipboard.writeText(r.link); toast('Link copied'); } catch (e) {} };
    }; });
    view.querySelectorAll('[data-rs]').forEach(function (b) { b.onclick = async function () { if (await ask('Give ' + byId[b.dataset.rs].name + ' a new permanent password? Their current password stops working, and the new one goes to their chat with the bot.')) run('admin/logins/reset', [b.dataset.rs]); }; });
    view.querySelectorAll('[data-cp]').forEach(function (b) { b.onclick = function () { try { navigator.clipboard.writeText(msg(byId[b.dataset.cp])); toast('Message copied'); } catch (e) {} }; });
    var cp = $('#cpall'); if (cp) cp.onclick = function () { try { navigator.clipboard.writeText(pending.map(msg).join('\n\n———\n\n')); toast('All messages copied'); } catch (e) {} };
  }

  /* ---------- tuition (student.pay = {fee, dueDay, paid:{'YYYY-MM': 'YYYY-MM-DD'}}) ---------- */
  function kzNow() { return new Date(Date.now() + 5 * 3600000); }
  function monthKeyOf(d) { return d.toISOString().slice(0, 7); }
  function monthLabel(k) { var p = k.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, 1)).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }); }
  function payState(s) {
    var p = s && s.pay; if (!p || s.noFee || (!(+p.dueDay >= 1) && !(+p.fee > 0))) return null;
    var n = kzNow(), k = monthKeyOf(n), day = n.getUTCDate(), paid = (p.paid || {})[k];
    if (!(+p.dueDay >= 1)) return { month: k, paid: paid, due: 0, fee: +p.fee || 0, state: paid ? 'paid' : 'open' };
    var due = Math.min(28, Math.max(1, +p.dueDay)), ov = (p.dueDates || {})[k]; if (ov && ov.slice(0, 7) === k) due = +ov.slice(8);
    return { month: k, paid: paid, due: due, fee: +p.fee || 0, state: paid ? 'paid' : day < due ? 'upcoming' : day === due ? 'due' : 'overdue' };
  }
  function money(n) { return n ? '₸' + Math.round(n).toLocaleString('en-US') : ''; }
  function payChip(s) {
    var st = payState(s); if (!st) return '<span class="chip2 mute">No plan</span>';
    if (st.paid) return '<span class="chip2 ok">Paid</span>';
    if (!st.due) return '<span class="chip2 mute">Not paid · no due day</span>';
    var dd = st.due + ' ' + monthLabel(st.month).split(' ')[0];
    return st.state === 'overdue' ? '<span class="chip2 bad">Overdue · ' + dd + '</span>' : st.state === 'due' ? '<span class="chip2 warn">Due today</span>' : '<span class="chip2 mute">Due ' + dd + '</span>';
  }

  function attStats(a) { a = (a || []).filter(function (x) { return x.m !== 'FZ'; }); var p = a.filter(function (x) { return x.m === 'P'; }).length; return { n: a.length, p: p, ua: a.filter(function (x) { return x.m === 'UA'; }).length, ea: a.filter(function (x) { return x.m === 'EA'; }).length, pct: a.length ? Math.round(p / a.length * 100) : null }; }
  function attChip(a) { var t = attStats(a); if (t.pct == null) return '<span class="chip2 mute">—</span>'; return '<span class="chip2 ' + (t.pct >= 85 ? 'ok' : t.pct >= 70 ? 'warn' : 'bad') + '" title="' + t.p + ' present, ' + t.ea + ' excused, ' + t.ua + ' unexcused">' + t.pct + '%</span>'; }
  function attBox(a) {
    var t = attStats(a); if (t.pct == null) return '';
    var recent = (a || []).slice(-12).reverse();
    var lbl = { P: ['Present', 'ok'], UA: ['Absent', 'bad'], EA: ['Excused', 'warn'], FZ: ['Paused', 'mute'] };
    return '<div class="box"><h3>Attendance</h3><p style="font-size:32px;font-weight:700;margin:4px 0;color:var(--navy)">' + t.pct + '%</p><p class="small">' + t.p + ' of ' + t.n + ' lessons attended · ' + t.ea + ' excused · ' + t.ua + ' missed</p><div class="chips" style="margin-top:10px">' +
      recent.map(function (x) { var l = lbl[x.m] || [x.m, 'mute']; return '<span class="chip2 ' + l[1] + '" title="' + esc(x.c) + '">' + esc(x.d.slice(8) + '.' + x.d.slice(5, 7)) + ' · ' + l[0] + '</span>'; }).join('') + '</div></div>';
  }

  function markPaid(s, done) {
    var st = payState(s) || { month: monthKeyOf(kzNow()), fee: +((s.pay || {}).fee) || 0, due: +((s.pay || {}).dueDay) || 0 };
    var today = kzNow().toISOString().slice(0, 10), n = kzNow(), months = [];
    for (var i = -3; i <= 1; i++) months.push(monthKeyOf(new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + i, 1))));
    var p = s.pay || {}, paid = p.paid || {};
    function dueFor(m) { var dd = (p.dueDates || {})[m]; if (dd) return dd; var d = +p.dueDay || 0; return d ? m + '-' + ('0' + d).slice(-2) : ''; }
    modal('<h2>Record a payment</h2><p class="sub">' + esc(s.first + ' ' + s.last) + '</p><form id="mp" novalidate><div class="grid2">' +
      '<div><label class="f">Month the payment is for</label><select class="inp" name="month">' + months.map(function (m) { return '<option value="' + m + '"' + (m === st.month ? ' selected' : '') + '>' + monthLabel(m) + (paid[m] ? ' · paid ' + esc(paid[m]) : '') + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="f">Amount (₸)</label><input class="inp" name="amt" inputmode="numeric" value="' + (((p.amounts || {})[st.month]) || st.fee || '') + '"></div>' +
      '<div><label class="f">Due date</label><input class="inp" name="due" type="date" value="' + esc(dueFor(st.month)) + '"></div>' +
      '<div><label class="f">Paid on</label><input class="inp" name="date" type="date" value="' + esc(paid[st.month] || today) + '"></div>' +
      '<div><label class="f">Paid by</label><select class="inp" name="method">' + ['Cash', 'Kaspi Transfer', 'Kaspi Invoice', 'Card', 'Bank transfer', 'Barter', 'Other'].map(function (m) { return '<option' + (((p.methods || {})[st.month]) === m ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="row" style="margin-top:18px"><button class="btn" type="submit">Save payment</button>' + (paid[st.month] ? '<button class="btn ghost" type="button" id="unpay">Mark unpaid</button>' : '') + '</div></form>');
    var f0 = $('#mp');
    f0.elements.month.onchange = function () { var m = this.value; f0.elements.due.value = dueFor(m); f0.elements.date.value = paid[m] || today; f0.elements.amt.value = ((p.amounts || {})[m]) || p.fee || ''; if ((p.methods || {})[m]) f0.elements.method.value = p.methods[m]; };
    async function store(pay, msg) {
      try { await api('admin/students', { method: 'PUT', body: { item: { id: s.id, pay: pay } } }); s.pay = pay; closeModal(); toast(msg); await done(); }
      catch (e) { toast('Could not save. Try again.'); }
    }
    f0.onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, m = f.elements.month.value, amt = Math.round(+String(f.elements.amt.value).replace(/[^\d]/g, '')) || 0, d = f.elements.date.value || today, due = f.elements.due.value;
      var pay = Object.assign({ fee: 0, dueDay: 0 }, s.pay); ['paid', 'methods', 'amounts', 'dueDates'].forEach(function (k) { pay[k] = Object.assign({}, pay[k]); });
      if (due) { pay.dueDates[m] = due; if (!(+pay.dueDay >= 1)) pay.dueDay = Math.min(28, +due.slice(8)); }
      // re-saving an already paid month: clear it first so the income entry is rewritten with the new amount/date
      if (pay.paid[m]) { var tmp = Object.assign({}, pay, { paid: Object.assign({}, pay.paid) }); delete tmp.paid[m]; await api('admin/students', { method: 'PUT', body: { item: { id: s.id, pay: tmp } } }); }
      pay.paid[m] = d; pay.methods[m] = f.elements.method.value; pay.amounts[m] = amt;
      $('button', f).disabled = true;
      await store(pay, 'Payment saved: ' + monthLabel(m) + ' · ' + money(amt) + ' · ' + f.elements.method.value);
    };
    var up = $('#unpay'); if (up) up.onclick = async function () {
      var m = f0.elements.month.value; if (!paid[m]) return toast('That month is not marked paid.');
      if (!(await ask('Mark ' + monthLabel(m) + ' as not paid? The tuition income entry for it is removed.'))) return;
      var pay = Object.assign({}, s.pay); pay.paid = Object.assign({}, pay.paid); delete pay.paid[m];
      await store(pay, monthLabel(m) + ' marked unpaid');
    };
  }

  function opts(list, val, label, empty) { return (empty ? '<option value="">' + empty + '</option>' : '') + list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === val ? ' selected' : '') + '>' + esc(label(x)) + '</option>'; }).join(''); }
  function aStudents(head) {
    var q = '', pf = '';
    function draw() {
      var list = ADMIN.students.filter(function (s) { if (pf) { var st = payState(s); if (pf === 'none' ? st : !st || st.state !== pf) return false; } return !q || (s.first + ' ' + s.last + ' ' + (s.phone || '') + ' ' + (s.classes || []).join(' ')).toLowerCase().indexOf(q) >= 0; })
        .sort(function (a, b) { return (a.last + a.first).localeCompare(b.last + b.first); });
      $('#tbl').innerHTML = list.length ? '<table class="t"><thead><tr><th>Name</th><th>Phone</th><th>Classes</th><th>Status</th><th>Attendance</th><th>Tuition</th><th>Account</th><th></th></tr></thead><tbody>' + list.map(function (s) {
        return '<tr><td><b>' + esc(s.first + ' ' + s.last) + '</b></td><td>' + esc(s.phone || '–') + '</td><td>' + esc((s.classes || []).join(', ')) + '</td><td>' + statusChip(s.status) + '</td><td>' + attChip(ADMIN.att && ADMIN.att[s.id]) + '</td><td style="white-space:nowrap">' + payChip(s) + ' <button class="linkbtn" data-paid="' + s.id + '">' + (payState(s) && !payState(s).paid ? 'Mark paid' : 'Payment') + '</button>' + '</td><td>' + (s.uid ? '<span class="chip2 ok">Linked</span>' : '<span class="chip2 mute">—</span>') + '</td><td style="white-space:nowrap"><button class="linkbtn" style="color:var(--navy)" data-ed="' + s.id + '">Edit</button>' + (s.uid ? ' · <a href="#/student/' + s.id + '">Profile</a>' : '') + '</td></tr>';
      }).join('') + '</tbody></table>' : '<div class="empty">No students yet. Use <a href="#/admin/import">Import</a> to add your student list, or add one by hand.</div>';
      view.querySelectorAll('[data-ed]').forEach(function (b) { b.onclick = function () { editStudent(ADMIN.students.filter(function (s) { return s.id === b.dataset.ed; })[0]); }; });
      view.querySelectorAll('[data-paid]').forEach(function (b) { b.onclick = async function () {
        markPaid(ADMIN.students.filter(function (x) { return x.id === b.dataset.paid; })[0], draw);
      }; });
    }
    view.innerHTML = head + '<div class="toolbar"><input class="inp" id="q" placeholder="Search name, phone or class"><select class="inp" id="pf" style="max-width:200px"><option value="">All tuition</option><option value="overdue">Overdue</option><option value="due">Due today</option><option value="upcoming">Not yet paid</option><option value="open">Unpaid, no due day</option><option value="paid">Paid this month</option><option value="none">No plan</option></select><button class="btn sm" id="add">Add student</button></div><div class="tscroll" id="tbl"></div>';
    $('#q').oninput = function () { q = this.value.toLowerCase().trim(); draw(); };
    $('#pf').onchange = function () { pf = this.value; draw(); };
    $('#add').onclick = function () { editStudent({ first: '', last: '', classes: [], status: 'active', tests: [] }); };
    draw();
  }
  function editStudent(s) {
    var labels = ADMIN.classes.map(function (c) { return c.label; });
    modal('<h2>' + (s.id ? 'Edit student' : 'Add student') + '</h2><form id="es" novalidate><div class="grid2">' +
      [['first', 'First name'], ['last', 'Surname'], ['phone', 'Phone'], ['email', 'Email'], ['parent', 'Parent / guardian'], ['parentPhone', 'Parent phone'], ['birth', 'Date of birth'], ['level', 'Level']].map(function (f) {
        return '<div><label class="f">' + f[1] + '</label><input class="inp" name="' + f[0] + '" value="' + esc(s[f[0]] || '') + '"></div>';
      }).join('') +
      '<div><label class="f">App level (personal)</label><select class="inp" name="appLevel"><option value="">Follow the class</option>' + [['A0', 'Beginner'], ['A1', 'Elementary'], ['A2', 'Pre-intermediate'], ['B1', 'Intermediate'], ['B2', 'Upper-intermediate'], ['C1', 'Advanced'], ['C2', 'Proficiency']].map(function (x) { return '<option value="' + x[0] + '"' + (s.appLevel === x[0] ? ' selected' : '') + '>' + x[0] + ' ' + x[1] + ' only, then onwards</option>'; }).join('') + '</select><div class="small">The app shows this level only. The next level opens when 80% is done.</div></div>' +
      '<div><label class="f">Status</label><select class="inp" name="status">' + ['active', 'frozen', 'withdrawn', 'finished'].map(function (x) { return '<option' + (String(s.status || 'active').toLowerCase() === x ? ' selected' : '') + ' value="' + x + '">' + { active: 'Active', frozen: 'Paused', withdrawn: 'Left', finished: 'Finished' }[x] + '</option>'; }).join('') + '</select></div>' +
      '<div class="full"><label class="f">Classes</label><div class="chips">' + labels.map(function (l) { return '<label class="chip2 mute" style="cursor:pointer"><input type="checkbox" name="cls" value="' + esc(l) + '"' + ((s.classes || []).indexOf(l) >= 0 ? ' checked' : '') + '> ' + esc(l) + '</label>'; }).join('') + '</div></div>' +
      '<div class="full"><label class="f">Notes (staff only)</label><textarea class="inp" name="notes" rows="2">' + esc(s.notes || '') + '</textarea></div></div>' +
      payEditor(s.pay) +
      '<h3 style="margin-top:18px">Test results</h3><div id="tl">' + testsEditor(s.tests || []) + '</div>' +
      '<div class="row" style="margin-top:18px"><button class="btn" type="submit">Save</button>' + (s.id ? '<button class="btn ghost" type="button" id="del">Delete student</button>' : '') + '</div></form>');
    var tests = (s.tests || []).slice();
    function wireTests() {
      $('#tl').innerHTML = testsEditor(tests);
      $('#tl').querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { tests.splice(+b.dataset.rm, 1); wireTests(); }; });
      $('#addT').onclick = function () { var t = { test: $('#tN').value.trim(), date: $('#tD').value, score: $('#tS').value.trim(), max: $('#tM').value.trim() }; if (!t.test) return; tests.push(t); wireTests(); };
    }
    wireTests();
    $('#es').onsubmit = async function (ev) {
      ev.preventDefault(); var f = ev.target, item = Object.assign({}, s);
      ['first', 'last', 'phone', 'email', 'parent', 'parentPhone', 'birth', 'level', 'appLevel', 'status', 'notes'].forEach(function (k) { item[k] = f.elements[k].value.trim(); });
      item.classes = [].slice.call(f.querySelectorAll('[name=cls]:checked')).map(function (x) { return x.value; });
      item.tests = tests;
      item.pay = readPay(f, s.pay);
      if (!item.first && !item.last) return toast('Enter a name.');
      await api('admin/students', { method: 'PUT', body: { item: item } }); closeModal(); toast('Saved'); vAdmin('students');
    };
    var d = $('#del'); if (d) d.onclick = async function () { if (!(await ask('Delete ' + s.first + ' ' + s.last + '? Their account (if any) stays but is unlinked.'))) return; await api('admin/students/' + s.id, { method: 'DELETE' }); closeModal(); vAdmin('students'); };
  }

  function payEditor(p) {
    p = p || {}; var n = kzNow(), months = [];
    for (var i = -3; i <= 1; i++) months.push(monthKeyOf(new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + i, 1))));
    return '<h3 style="margin-top:18px">Tuition</h3><p class="small">Used by the assistant and for payment reminders (3 days before, on the day, and 3 days late if not marked paid).</p><div class="grid2">' +
      '<div><label class="f">Monthly fee (₸)</label><input class="inp" name="payFee" inputmode="numeric" value="' + esc(p.fee || '') + '" placeholder="e.g. 45000"></div>' +
      '<div><label class="f">Due day of month (1–28)</label><input class="inp" name="payDay" inputmode="numeric" value="' + esc(p.dueDay || '') + '" placeholder="e.g. 5 — leave empty for no reminders"></div>' +
      '<div class="full"><label class="f">Paid months</label><div class="chips">' + months.map(function (k) {
        var on = (p.paid || {})[k]; return '<label class="chip2 ' + (on ? 'ok' : 'mute') + '" style="cursor:pointer"><input type="checkbox" name="payM" value="' + k + '"' + (on ? ' checked' : '') + '> ' + monthLabel(k) + (on ? ' · ' + esc(on) : '') + '</label>';
      }).join('') + '</div></div></div>';
  }
  function readPay(f, old) {
    var fee = Math.round(+String(f.elements.payFee.value).replace(/[^\d]/g, '')) || 0, day = Math.round(+f.elements.payDay.value) || 0;
    var paid = Object.assign({}, (old && old.paid) || {}), today = kzNow().toISOString().slice(0, 10);
    [].forEach.call(f.querySelectorAll('[name=payM]'), function (c) { if (c.checked) paid[c.value] = paid[c.value] || today; else delete paid[c.value]; });
    if (!fee && !day && !Object.keys(paid).length) return null;
    return { fee: fee, dueDay: day >= 1 && day <= 28 ? day : 0, paid: paid };
  }
  function testsEditor(tests) {
    return (tests.length ? '<table class="t" style="margin-top:6px"><tbody>' + tests.map(function (t, i) { return '<tr><td>' + esc(t.date || '') + '</td><td>' + esc(t.test) + '</td><td>' + esc(t.score || '') + (t.max ? '/' + esc(t.max) : '') + '</td><td><button type="button" class="linkbtn" data-rm="' + i + '">Remove</button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="small">No results yet.</p>') +
      '<div class="grid2" style="margin-top:8px"><input class="inp" id="tN" placeholder="Test name (e.g. Unit 3 test)"><input class="inp" id="tD" type="date"><input class="inp" id="tS" placeholder="Score"><input class="inp" id="tM" placeholder="Out of (optional)"></div><button type="button" class="btn ghost sm" id="addT" style="margin-top:8px">Add result</button>';
  }
  function simpleList(head, key, cols, fields, title) {
    var list = ADMIN[key];
    view.innerHTML = head + '<div class="toolbar"><button class="btn sm" id="add">Add ' + title + '</button></div><div class="tscroll"><table class="t"><thead><tr>' + cols.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' +
      list.map(function (x) { return '<tr>' + cols.map(function (c) { return '<td>' + (c[2] ? c[2](x) : esc(x[c[0]] || '–')) + '</td>'; }).join('') + '<td><button class="linkbtn" style="color:var(--navy)" data-ed="' + x.id + '">Edit</button></td></tr>'; }).join('') + '</tbody></table></div>';
    function edit(x) {
      modal('<h2>' + (x.id ? 'Edit ' : 'Add ') + title + '</h2><form id="ef" novalidate>' + fields.map(function (f) {
        return '<label class="f">' + f[1] + '</label>' + (f[2] ? '<select class="inp" name="' + f[0] + '">' + f[2](x[f[0]]) + '</select>' : '<input class="inp" name="' + f[0] + '" value="' + esc(x[f[0]] || '') + '">');
      }).join('') + '<div class="row" style="margin-top:18px"><button class="btn" type="submit">Save</button>' + (x.id ? '<button class="btn ghost" type="button" id="del">Delete</button>' : '') + '</div></form>');
      $('#ef').onsubmit = async function (ev) { ev.preventDefault(); var it = Object.assign({}, x); fields.forEach(function (f) { it[f[0]] = ev.target.elements[f[0]].value.trim(); }); await api('admin/' + key, { method: 'PUT', body: { item: it } }); closeModal(); toast('Saved'); vAdmin(key); };
      var d = $('#del'); if (d) d.onclick = async function () { if (!(await ask('Delete this ' + title + '?'))) return; await api('admin/' + key + '/' + x.id, { method: 'DELETE' }); closeModal(); vAdmin(key); };
    }
    view.querySelectorAll('[data-ed]').forEach(function (b) { b.onclick = function () { edit(list.filter(function (x) { return x.id === b.dataset.ed; })[0]); }; });
    $('#add').onclick = function () { edit({}); };
  }
  function aClasses(head) {
    simpleList(head, 'classes', [['label', 'Class'], ['teacherId', 'Teacher', function (c) { var t = teacherOf(c.teacherId); return t ? esc(t.name) : '–'; }], ['bookId', 'Book', function (c) { var b = bookOf(c.bookId); return b ? esc(b.title) : '–'; }], ['schedule', 'Schedule'], ['room', 'Room'],
      ['count', 'Students', function (c) { return ADMIN.students.filter(function (s) { return (s.classes || []).indexOf(c.label) >= 0 && !/withdrawn|finished/i.test(s.status || ''); }).length; }]],
      [['label', 'Class name (as used in records)'], ['teacherId', 'Teacher', function (v) { return opts(ADMIN.teachers, v, function (t) { return t.name; }, '—'); }], ['bookId', 'Book', function (v) { return opts(ADMIN.books, v, function (b) { return b.title; }, '—'); }], ['schedule', 'Schedule (e.g. Mon 15:15–16:45 · Wed 15:15–16:45)'], ['startDate', 'First lesson date (YYYY-MM-DD), only if the class started later than its timetable'], ['room', 'Room']], 'class');
  }
  function aTeachers(head) {
    simpleList(head, 'teachers', [['name', 'Name'], ['role', 'Title'], ['phone', 'Phone'], ['email', 'Email'], ['uid', 'Account', function (t) { return t.uid ? '<span class="chip2 ok">Linked</span> <a href="#/teacher/' + esc(t.uid) + '" onclick="event.stopPropagation()">Profile</a>' : '<span class="chip2 mute">—</span>'; }]],
      [['name', 'Full name'], ['role', 'Title (e.g. English teacher)'], ['phone', 'Phone (used to link their account)'], ['email', 'Email']], 'teacher');
  }
  function aBooks(head) {
    simpleList(head, 'books', [['title', 'Book'], ['publisher', 'Publisher'], ['ebook', 'E-book link', function (b) { return b.ebook ? '<a href="' + esc(b.ebook) + '" target="_blank" rel="noopener">Open ↗</a>' : '–'; }]],
      [['title', 'Title'], ['publisher', 'Publisher'], ['ebook', 'Official e-book link (https://…)']], 'book');
  }
  function onlineBlock(A) {
    var G = A.filter(function (a) { return a.role === 'guest' || a.request || a.paidUntil; });
    var asked = G.filter(function (a) { return a.request; }), rest = G.filter(function (a) { return !a.request && a.role === 'guest'; });
    var trk = function (t) { return TRACKS[t] ? TRACKS[t][0] : 'Outside learner'; };
    var acts = function (a) {
      if (a.request && a.request.track === 'staff') return '<div class="accts"><select class="inp" data-spos="' + a.id + '" style="padding:6px 8px">' + Object.keys(STAFF_POS).map(function (k) { return '<option value="' + k + '"' + (k === (a.request.position || a.staffPos) ? ' selected' : '') + '>' + STAFF_POS[k] + '</option>'; }).join('') + '</select><select class="inp" data-stid="' + a.id + '" style="padding:6px 8px"><option value="">Teacher record: —</option>' + (ADMIN.teachers || []).map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.name) + '</option>'; }).join('') + '</select><button class="btn sm" data-acc="staff" data-u="' + a.id + '">✓ Approve as staff</button><button class="btn ghost sm" data-acc="decline" data-u="' + a.id + '">Decline</button></div>';
      return '<div class="accts"><button class="btn sm" data-acc="approve" data-trk="if" data-u="' + a.id + '">IF student</button><button class="btn sm" data-acc="approve" data-trk="private" data-u="' + a.id + '">Individual student</button><button class="btn sm' + ((a.request && a.request.track === 'alumni') ? ' gold' : '') + '" data-acc="approve" data-trk="alumni" data-u="' + a.id + '">🎓 IF Alumni (1 year free)</button><button class="btn sm' + ((a.request && a.request.track === 'outside') ? ' gold' : '') + '" data-acc="subscriber" data-u="' + a.id + '">💳 Non-IF student · paid subscriber (7-day free trial)</button>' +
        '<span class="paybox"><select class="inp" data-mo="' + a.id + '">' + [1, 3, 6, 12].map(function (n) { return '<option value="' + n + '"' + (a.request && +a.request.months === n ? ' selected' : '') + '>' + n + ' mo</option>'; }).join('') + '</select><input class="inp" data-amt="' + a.id + '" placeholder="Plan price" title="Empty = the plan price" inputmode="numeric"><button class="btn ghost sm" data-acc="paid" data-u="' + a.id + '">Paid</button></span>' +
        (a.request ? '<button class="btn ghost sm" data-acc="decline" data-u="' + a.id + '">Decline</button>' : '') + (a.paidUntil ? '<button class="btn ghost sm" data-acc="stop" data-u="' + a.id + '">Stop access</button>' : '') + '</div>';
    };
    var row = function (a) {
      var rq = a.request, what = rq ? (rq.paid ? (rq.plan === 'student' ? '🎓 Student plan (below 90% active) · ' : '') + '💳 Says they paid · ' + rq.months + ' mo' + (rq.note ? ' · “' + esc(rq.note) + '”' : '') : (rq.track === 'staff' ? '🏫 Staff sign-up · ' + esc(STAFF_POS[rq.position] || 'Staff') : 'Asks to be confirmed as: ' + esc(trk(rq.track)))) : a.paidUntil && Date.parse(a.paidUntil) > Date.now() ? 'Full access until ' + when(a.paidUntil) : a.trialUntil && Date.parse(a.trialUntil) > Date.now() ? 'Trial until ' + when(a.trialUntil) : a.trialUntil ? 'Free account (trial ended)' : 'Free account';
      return '<tr><td><b>' + esc(a.name) + '</b><div class="small">' + esc([a.phone, a.level, a.goals].filter(Boolean).join(' · ')) + '</div></td><td>' + what + (rq ? '<div class="small">' + when(rq.at) + '</div>' : '') + '</td><td>' + acts(a) + '</td></tr>';
    };
    var M = ADMIN.membership || ME.membership || {};
    return '<div class="panel wide" style="margin-bottom:16px"><h2>Online access' + (asked.length ? ' <span class="chip2 warn">' + asked.length + ' waiting</span>' : '') + '</h2>' +
      '<p class="sub">IF Academy students and your individual students get full access free: approve them with one tap. Outside learners start free; mark them paid for 1–12 months (the amount goes to Finance as “Online membership”).</p>' +
      (asked.length ? '<h3 style="margin:10px 0 6px">Waiting for you</h3><div class="tscroll"><table class="t"><tbody>' + asked.map(row).join('') + '</tbody></table></div>' : '<p class="small">Nobody is waiting right now.</p>') +
      (rest.length ? '<details style="margin-top:12px"><summary><b>Free and paid online accounts (' + rest.length + ')</b></summary><div class="tscroll"><table class="t"><tbody>' + rest.map(row).join('') + '</tbody></table></div></details>' : '') +
      '<details style="margin-top:12px"><summary><b>Online plans, trial and how to pay</b> (seen only by signed-in learners)</summary><form id="msf" style="margin-top:10px"><div class="grid3">' +
        [1, 3, 6, 12].map(function (k) { return '<div><label class="f">' + (k === 12 ? '1 year' : k + ' month' + (k > 1 ? 's' : '')) + ' (₸ total)</label><input class="inp" data-plan="' + k + '" inputmode="numeric" value="' + esc((M.plans || {})[k] || '') + '"></div>'; }).join('') +
        '</div><label class="f">Free trial for new accounts (days, 0 = no trial)</label><input class="inp" id="mst" inputmode="numeric" value="' + esc(M.trialDays == null ? 7 : M.trialDays) + '" style="max-width:120px">' +
        '<label class="f">Offer line <span style="font-weight:400;color:var(--muted)">(optional, e.g. “First month 50% off until 31 December”)</span></label><input class="inp" id="mso" value="' + esc(M.offer || '') + '">' +
        '<label class="f">How to pay</label><textarea class="inp" id="msh" rows="3">' + esc(M.how || '') + '</textarea><button class="btn sm" style="margin-top:10px" type="submit">Save</button></form></details></div>';
  }
  function wireOnline() {
    view.querySelectorAll('[data-acc]').forEach(function (b) { b.onclick = async function () {
      var u = b.dataset.u, body = { uid: u, action: b.dataset.acc, track: b.dataset.trk }; if (b.dataset.acc === 'staff') { var ps = view.querySelector('[data-spos="' + u + '"]'), ti = view.querySelector('[data-stid="' + u + '"]'); body.position = ps ? ps.value : ''; body.teacherId = ti ? ti.value : ''; }
      if (body.action === 'paid') { body.months = +$('[data-mo="' + u + '"]').value; body.amount = $('[data-amt="' + u + '"]').value; }
      b.disabled = true;
      try { await api('admin/access', { method: 'POST', body: body }); toast({ staff: 'Staff account approved', approve: 'Approved: full access', subscriber: 'Subscriber: 7-day free trial started', paid: 'Marked paid', decline: 'Request declined', stop: 'Access stopped' }[body.action]); vAdmin('accounts'); }
      catch (e) { b.disabled = false; toast('Could not save'); }
    }; });
    var f = $('#msf'); if (f) f.onsubmit = async function (ev) {
      ev.preventDefault(); var plans = {}; f.querySelectorAll('[data-plan]').forEach(function (i) { plans[i.dataset.plan] = i.value; });
      try { var r = await api('admin/membership', { method: 'PUT', body: { plans: plans, trialDays: +$('#mst').value || 0, offer: $('#mso').value, how: $('#msh').value } }); ME.membership = r.membership; toast('Saved'); } catch (e) { toast('Could not save'); }
    };
  }
  // Investor accounts (director only; the server checks it): a separate sign-in that opens the read-only summary at /investor/ and nothing else
  async function investorBlock(shown) {
    var box = $('#invacc'), d; if (!box) return;
    try { d = await api('admin/investors'); } catch (e) { box.innerHTML = '<h2>Investor access</h2><p class="small">Could not load investor accounts.</p>'; return; }
    box.innerHTML = '<h2>Investor access</h2><p class="sub">An investor signs in and sees only the school’s monthly totals and their own agreed share. No students, classes, staff or other pages. Only you can see this box.</p>' +
      (shown ? '<div class="panel" style="margin:10px 0"><b>' + esc(shown.title) + '</b><p style="font-family:monospace;overflow-wrap:anywhere;user-select:all">' + esc(shown.value) + '</p><p class="small">Copy it now and give it to the investor privately. It is not saved and will not be shown again.</p></div>' : '') +
      (d.investors.length ? '<div class="tscroll"><table class="t"><thead><tr><th>Name</th><th>Sign-in</th><th>Share line</th><th></th></tr></thead><tbody>' + d.investors.map(function (v) {
        var btn = function (act, label) { return '<button class="btn ghost sm" type="button" data-inv="' + act + '" data-u="' + esc(v.id) + '">' + label + '</button> '; };
        return '<tr><td><b>' + esc(v.name) + '</b>' + (v.disabled ? ' <span class="chip2 mute">Switched off</span>' : '') + '</td><td>' + (v.via === 'qr' ? 'QR link only' : esc(v.email)) + '</td><td>' + esc(v.share || '—') + '</td><td>' +
          (v.disabled ? btn('enable', 'Switch on') : (v.via === 'qr' ? '' : btn('password', 'New password')) + btn('qr', 'New QR link') + btn('disable', 'Switch off')) + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="small">No investor accounts yet.</p>') +
      '<details style="margin-top:12px"><summary><b>Add an investor</b></summary><form id="invf" style="margin-top:10px"><label class="f">Full name</label><input class="inp" id="invn" required maxlength="80" autocomplete="off"><label class="f">Email (not used by another account)</label><input class="inp" id="inve" type="email" required maxlength="160" autocomplete="off">' +
      '<label class="f">Agreed share to show them</label><select class="inp" id="invs"><option value="">None</option>' + d.shares.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('') + '</select><button class="btn sm" style="margin-top:10px" type="submit">Create account</button></form></details>';
    var ERR = { 'email-in-use': 'This email already has an account', email: 'Check the email', name: 'Check the name', disabled: 'This account is switched off' };
    var send = async function (b, path, body, title) {
      b.disabled = true;
      try { var r = await api('admin/investors' + path, { method: 'POST', body: body || {} }); investorBlock(r.password || r.link ? { title: title + ' · ' + r.investor.name, value: r.password || r.link } : null); }
      catch (e) { b.disabled = false; toast(ERR[e.code] || 'Could not save'); }
    };
    box.querySelectorAll('[data-inv]').forEach(function (b) { b.onclick = function () {
      var act = b.dataset.inv, ask = { password: 'Make a new password? The old one stops working.', qr: 'Make a new QR link? The old link stops working.', disable: 'Switch off this investor’s access?' }[act];
      if (!ask || confirm(ask)) send(b, '/' + b.dataset.u + '/' + act, null, act === 'qr' ? 'Sign-in link' : 'Password');
    }; });
    $('#invf').onsubmit = function (ev) { ev.preventDefault(); send(ev.target.querySelector('button'), '', { name: $('#invn').value, email: $('#inve').value, share: $('#invs').value }, 'Password'); };
  }
  function aAccounts(head) {
    var A = ADMIN.accounts.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    view.innerHTML = head + onlineBlock(A) + (hqManager() ? '' : '<div class="panel wide" id="invacc" style="margin-bottom:16px"></div>') + '<p class="small" style="margin-bottom:10px">Everyone who has registered. Change a role, or link an account to a student or teacher record by hand when the phone number did not match.</p>' +
      '<div class="tscroll"><table class="t"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Linked record</th><th></th></tr></thead><tbody>' + A.map(function (a) {
        return '<tr><td><b>' + esc(a.name) + '</b>' + (a.level || a.classChoice ? '<div class="small">' + esc([a.level, a.classChoice].filter(Boolean).join(' · ')) + '</div>' : '') + (a.phone ? '<div class="small">' + esc(a.phone) + '</div>' : '') + (a.track === 'private' ? '<div class="small">Individual student</div>' : '') + (a.role === 'student' ? '<label class="small" style="display:flex;gap:6px;align-items:center;margin-top:4px;cursor:pointer"><input type="checkbox" data-alum="' + a.id + '"' + (a.alumni ? ' checked' : '') + '> 🎓 IF Alumni</label>' : '') + '</td><td>' + esc(/@students\.intellectfirst\.com$/.test(a.email || '') ? 'login ' + a.email.split('@')[0] : a.email) + '</td><td><select class="inp" data-role="' + a.id + '" style="padding:6px 8px">' + [['guest', 'free / online'], ['student', 'student'], ['teacher', 'teacher'], ['admin', 'admin']].map(function (r) { return '<option value="' + r[0] + '"' + (a.role === r[0] ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select></td>' +
          '<td>' + ((a.role === 'teacher' || a.role === 'admin') ? '<select class="inp" data-duty="' + a.id + '" style="padding:6px 8px;margin-bottom:6px" title="Duty: gets the day\'s lessons every morning"><option value="">Duty: —</option><option value="manager"' + (a.duty === 'manager' ? ' selected' : '') + '>Manager</option><option value="smm"' + (a.duty === 'smm' ? ' selected' : '') + '>SMM</option></select>' : '') + '<select class="inp" data-link="' + a.id + '" data-kind="' + ((a.role === 'student' || a.role === 'guest') ? 'studentId' : 'teacherId') + '" style="padding:6px 8px">' +
          ((a.role === 'student' || a.role === 'guest') ? opts(ADMIN.students.slice().sort(function (x, y) { return (x.first + x.last).localeCompare(y.first + y.last); }), a.studentId, function (s) { return s.first + ' ' + s.last + (s.phone ? ' · ' + s.phone : ''); }, '— not linked —')
            : opts(ADMIN.teachers, a.teacherId, function (t) { return t.name; }, '— not linked —')) + '</select></td><td></td></tr>';
      }).join('') + '</tbody></table></div>';
    wireOnline(); if (!hqManager()) investorBlock();
    view.querySelectorAll('[data-alum]').forEach(function (c) { c.onchange = async function () { await api('admin/link', { method: 'POST', body: { uid: c.dataset.alum, alumni: c.checked } }); toast(c.checked ? 'Moved to IF Alumni' : 'Removed from IF Alumni'); }; });
    view.querySelectorAll('[data-duty]').forEach(function (s) { s.onchange = async function () { await api('admin/link', { method: 'POST', body: { uid: s.dataset.duty, duty: s.value } }); toast(s.value === 'smm' ? 'SMM: gets every day\'s lessons on Telegram and the website' : s.value === 'manager' ? 'Manager: day\'s lessons and the to-do reminders' : 'Duty removed'); vAdmin('accounts'); }; });
    view.querySelectorAll('[data-role]').forEach(function (s) { s.onchange = async function () { await api('admin/link', { method: 'POST', body: { uid: s.dataset.role, role: s.value } }); toast('Role updated'); vAdmin('accounts'); }; });
    view.querySelectorAll('[data-link]').forEach(function (s) { s.onchange = async function () { var b = { uid: s.dataset.link }; b[s.dataset.kind] = s.value || null; await api('admin/link', { method: 'POST', body: b }); toast('Link updated'); vAdmin('accounts'); }; });
  }



  /* ---------- Finance (admin) ---------- */
  var MONTHS_RX = [/^jan|^янв|^қаң/i, /^feb|^фев|^ақп/i, /^mar|^мар|^нау/i, /^apr|^апр|^сәу/i, /^may|^мая|^май|^мам/i, /^jun|^июн|^мау/i, /^jul|^июл|^шіл/i, /^aug|^авг|^там/i, /^sep|^сен|^қыр/i, /^oct|^окт|^қаз/i, /^nov|^ноя|^қар/i, /^dec|^дек|^жел/i];
  function parseMonth(v, fallbackYear) {
    v = String(v == null ? '' : v).trim(); if (!v) return '';
    var m;
    if ((m = v.match(/^(\d{4})[-./](\d{1,2})(?:[-./](\d{1,2}))?/))) return m[1] + '-' + ('0' + m[2]).slice(-2);
    if ((m = v.match(/^(\d{1,2})[./](\d{1,2})[./](\d{2,4})$/))) { var y = m[3].length === 2 ? '20' + m[3] : m[3]; return y + '-' + ('0' + m[2]).slice(-2); } // dd.mm.yyyy
    if ((m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))) { var y2 = m[3].length === 2 ? '20' + m[3] : m[3]; return y2 + '-' + ('0' + m[1]).slice(-2); } // m/d/yy (Excel)
    if ((m = v.match(/^(\d{1,2})[./-](\d{4})$/))) return m[2] + '-' + ('0' + m[1]).slice(-2);
    for (var i = 0; i < 12; i++) if (MONTHS_RX[i].test(v.replace(/^[^A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі]+/, ''))) {
      var yy = (v.match(/(\d{4})/) || [])[1] || ((v.match(/['’.\s-](\d{2})\b/) || [])[1] ? '20' + v.match(/['’.\s-](\d{2})\b/)[1] : fallbackYear);
      return yy ? yy + '-' + ('0' + (i + 1)).slice(-2) : '';
    }
    return '';
  }
  function parseDate(v) { v = String(v || '').trim(); var m;
    if ((m = v.match(/^(\d{4})-(\d{2})-(\d{2})/))) return m[0];
    if ((m = v.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/))) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    return ''; }
  function num(v) { var s2 = String(v == null ? '' : v).replace(/\s|₸|тг|kzt/gi, ''); if (/,\d{1,2}$/.test(s2)) s2 = s2.replace(/\./g, '').replace(',', '.'); else s2 = s2.replace(/,/g, ''); var n = parseFloat(s2.replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; }
  function kindOf(t) { t = String(t || ''); return /income|доход|приход|поступ|выручк|tuition|оплат|кіріс|revenue/i.test(t) ? 'income' : /expens|расход|затрат|трат|шығыс|cost|salary|зарплат|аренд|rent/i.test(t) ? 'expense' : ''; }
  var FIN = null;
  async function aFinance(head) {
    view.innerHTML = head + '<p><span class="spin"></span> Loading finance…</p>';
    try { FIN = (await api('admin/finance')).entries; } catch (e) { view.innerHTML = head + '<div class="empty">Could not load finance.</div>'; return; }
    var range = lsGet('if.finrange') || '12', openMonth = null;
    function months() { var ms = {}; FIN.forEach(function (e) { ms[e.month] = 1; }); return Object.keys(ms).sort(); }
    function inRange(m) { if (range === 'all') return true; var n = kzNow(), k = monthKeyOf(n); if (range === 'year') return m.slice(0, 4) === k.slice(0, 4) && m <= k; var d = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() - (+range - 1), 1)); return m >= monthKeyOf(d) && m <= k; }
    function tuitionNow() {
      var k = monthKeyOf(kzNow()), exp = 0, got = 0, owe = [];
      ADMIN.students.forEach(function (s) { var st = payState(s); if (!st || /withdrawn|finished|frozen/i.test(s.status || '')) return; exp += st.fee; if (st.paid) got += st.fee; else owe.push({ s: s, st: st }); });
      owe.sort(function (a, b) { return (a.st.due || 99) - (b.st.due || 99); });
      var noDay = ADMIN.students.filter(function (s) { var st = payState(s); return st && !st.due && !/withdrawn|finished/i.test(s.status || ''); }).length;
      return { k: k, exp: exp, got: got, owe: owe, noDay: noDay };
    }
    function draw() {
      var ms = months().filter(inRange), by = {};
      ms.forEach(function (m) { by[m] = { inc: 0, exp: 0 }; });
      var cats = { income: {}, expense: {} };
      var inv = 0; FIN.forEach(function (e) { if (!by[e.month]) return; if (e.investor) { by[e.month].inv = (by[e.month].inv || 0) + e.amount; inv += e.amount; return; } if (e.type === 'income') by[e.month].inc += e.amount; else by[e.month].exp += e.amount; cats[e.type][e.category] = (cats[e.type][e.category] || 0) + e.amount; });
      var tI = 0, tE = 0; ms.forEach(function (m) { tI += by[m].inc; tE += by[m].exp; });
      var t = tuitionNow();
      var kpi = '<div class="stats4"><div><b>' + money(tI) + '</b><span>Income</span></div><div><b>' + money(tE) + '</b><span>Expenses</span></div><div><b style="color:' + (tI - tE < 0 ? '#a3261b' : 'var(--navy)') + '">' + (tI - tE < 0 ? '−' : '') + money(Math.abs(tI - tE)) + '</b><span>Profit</span></div><div><b>' + money(t.got) + ' <small style="font-size:14px;color:var(--muted)">/ ' + money(t.exp) + '</small></b><span>Tuition collected, ' + monthLabel(t.k) + '</span></div></div>';
      var chart = ms.length ? finChart(ms, by) : '<div class="empty">No income or expenses recorded for this period yet. Import your ledger or add entries below.</div>';
      var table = ms.length ? '<div class="tscroll"><table class="t"><thead><tr><th>Month</th><th style="text-align:right">Income</th><th style="text-align:right">Expenses</th><th style="text-align:right">Profit</th>' + (inv ? '<th style="text-align:right" title="Expenses paid from the investor\'s own money, not from school income">Paid by investor</th>' : '') + '<th></th></tr></thead><tbody>' + ms.slice().reverse().map(function (m) {
        var p = by[m].inc - by[m].exp; return '<tr><td><b>' + monthLabel(m) + '</b></td><td style="text-align:right">' + money(by[m].inc) + '</td><td style="text-align:right">' + money(by[m].exp) + '</td><td style="text-align:right;color:' + (p < 0 ? '#a3261b' : 'inherit') + '">' + (p < 0 ? '−' : '') + money(Math.abs(p)) + '</td>' + (inv ? '<td style="text-align:right;color:var(--muted)">' + (by[m].inv ? money(by[m].inv) : '–') + '</td>' : '') + '<td><button class="linkbtn" data-m="' + m + '">' + (openMonth === m ? 'Hide' : 'Details') + '</button></td></tr>' +
          (openMonth === m ? '<tr><td colspan="' + (inv ? 6 : 5) + '">' + entryList(FIN.filter(function (e) { return e.month === m; })) + '</td></tr>' : '');
      }).join('') + '</tbody><tfoot><tr><th>Total</th><th style="text-align:right">' + money(tI) + '</th><th style="text-align:right">' + money(tE) + '</th><th style="text-align:right">' + (tI - tE < 0 ? '−' : '') + money(Math.abs(tI - tE)) + '</th>' + (inv ? '<th style="text-align:right">' + money(inv) + '</th>' : '') + '<th></th></tr></tfoot></table></div>' : '';
      function catBox(kind, title) { var c = cats[kind], keys = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }), tot = keys.reduce(function (n, k) { return n + c[k]; }, 0);
        return '<div class="box"><h3>' + title + '</h3>' + (keys.length ? '<div class="catl">' + keys.map(function (k) { return '<div><span>' + esc(k) + '</span><i style="width:' + Math.max(2, Math.round(c[k] / tot * 100)) + '%"></i><b>' + money(c[k]) + '</b></div>'; }).join('') + '</div>' : '<p class="small">None in this period.</p>') + '</div>'; }
      var owe = '<div class="box"><h3>Tuition still open · ' + monthLabel(t.k) + '</h3>' + (t.owe.length ? '<div class="tscroll"><table class="t"><tbody>' + t.owe.map(function (o) { return '<tr><td><b>' + esc(o.s.first + ' ' + o.s.last) + '</b><br><span class="small">' + esc((o.s.classes || []).join(', ')) + '</span></td><td>' + payChip(o.s) + '</td><td style="text-align:right">' + money(o.st.fee) + '</td><td><button class="linkbtn" data-paid="' + o.s.id + '">Mark paid</button></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="small">' + (t.exp ? 'Everyone has paid this month. 🎉' : 'No tuition plans yet. Add a monthly fee and due day under Students → Edit.') + '</p>') + '</div>';
      view.innerHTML = head +
        '<div class="toolbar"><select class="inp" id="rg" style="max-width:220px"><option value="3">Last 3 months</option><option value="6">Last 6 months</option><option value="12">Last 12 months</option><option value="year">This year</option><option value="all">All time</option></select><button class="btn sm" id="addE">Add entry</button><button class="btn ghost sm" id="impE">Import ledger</button><button class="btn ghost sm" id="expE">Download Excel</button></div>' +
        kpi + '<div class="panel wide"><h2>Income and expenses by month</h2>' + chart + table + '</div>' +
        '<section class="section cols">' + owe + catBox('income', 'Income by category') + catBox('expense', 'Expenses by category') + '</section>' +
        (t.noDay ? '<div class="banner" style="margin-top:14px"><b>' + t.noDay + ' students have a monthly fee but no due day</b>, so they get no payment reminders. Set one due day for all of them: <input class="inp" id="ddAll" inputmode="numeric" style="width:80px;display:inline-block;margin:0 6px" placeholder="e.g. 10"><button class="btn sm" id="ddGo">Apply</button> <span class="small">(you can still change individual students under Students → Edit)</span></div>' : '') +
        '<p class="small" style="margin-top:8px">Private: only administrator accounts can see this page. Marking a student paid adds a Tuition income entry for that month automatically.</p>';
      $('#rg').value = range; $('#rg').onchange = function () { range = this.value; lsSet('if.finrange', range); draw(); };
      $('#addE').onclick = function () { editEntry({ type: 'expense', month: monthKeyOf(kzNow()), date: kzNow().toISOString().slice(0, 10) }); };
      $('#impE').onclick = finImport; $('#expE').onclick = finExport;
      var dg = $('#ddGo'); if (dg) dg.onclick = async function () { var d = Math.round(+$('#ddAll').value); if (!(d >= 1 && d <= 28)) return toast('Enter a day from 1 to 28.'); dg.disabled = true; var r = await api('admin/pay-default', { method: 'POST', body: { dueDay: d } }); ADMIN.students = r.students; toast('Due day ' + d + ' set for ' + r.updated + ' students'); draw(); };
      view.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { openMonth = openMonth === b.dataset.m ? null : b.dataset.m; draw(); }; });
      view.querySelectorAll('[data-fe]').forEach(function (b) { b.onclick = function () { editEntry(FIN.filter(function (e) { return e.id === b.dataset.fe; })[0]); }; });
      view.querySelectorAll('[data-paid]').forEach(function (b) { b.onclick = async function () {
        markPaid(ADMIN.students.filter(function (x) { return x.id === b.dataset.paid; })[0], async function () { FIN = (await api('admin/finance')).entries; draw(); });
      }; });
    }
    function entryList(list) {
      list = list.slice().sort(function (a, b) { return (a.type > b.type ? -1 : a.type < b.type ? 1 : 0) || b.amount - a.amount; });
      return '<table class="t" style="margin:4px 0"><tbody>' + list.map(function (e) { return '<tr><td>' + (e.type === 'income' ? '<span class="chip2 ok">Income</span>' : e.investor ? '<span class="chip2 warn">Paid by investor</span>' : '<span class="chip2 mute">Expense</span>') + '</td><td>' + esc(e.category) + (e.note ? '<br><span class="small">' + esc(e.note) + '</span>' : '') + '</td><td>' + esc(e.date || '') + '</td><td style="text-align:right"><b>' + money(e.amount) + '</b></td><td>' + (e.source ? '<span class="small">auto</span>' : '<button class="linkbtn" data-fe="' + e.id + '">Edit</button>') + '</td></tr>'; }).join('') + '</tbody></table>';
    }
    function editEntry(e) {
      var catsList = {}; FIN.forEach(function (x) { catsList[x.category] = 1; });
      modal('<h2>' + (e.id ? 'Edit entry' : 'Add entry') + '</h2><form id="fe" novalidate><div class="grid2">' +
        '<div><label class="f">Type</label><select class="inp" name="type"><option value="income"' + (e.type === 'income' ? ' selected' : '') + '>Income</option><option value="expense"' + (e.type !== 'income' ? ' selected' : '') + '>Expense</option></select></div>' +
        '<div><label class="f">Amount (₸)</label><input class="inp" name="amount" inputmode="numeric" value="' + esc(e.amount || '') + '"></div>' +
        '<div><label class="f">Month</label><input class="inp" name="month" type="month" value="' + esc(e.month || '') + '"></div>' +
        '<div><label class="f">Date (optional)</label><input class="inp" name="date" type="date" value="' + esc(e.date || '') + '"></div>' +
        '<div class="full"><label class="f">Category</label><input class="inp" name="category" list="fcats" value="' + esc(e.category || '') + '" placeholder="e.g. Rent, Salaries, Marketing, Tuition"><datalist id="fcats">' + Object.keys(catsList).concat(['Tuition', 'Rent', 'Salaries', 'Utilities', 'Marketing', 'Books & materials', 'Equipment', 'Taxes', 'Internet & phone', 'Events']).filter(function (v, i, a) { return a.indexOf(v) === i; }).map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist></div>' +
        '<div class="full"><label class="f">Note</label><input class="inp" name="note" value="' + esc(e.note || '') + '"></div></div>' +
        '<div class="row" style="margin-top:18px"><button class="btn" type="submit">Save</button>' + (e.id ? '<button class="btn ghost" type="button" id="delE">Delete</button>' : '') + '</div></form>');
      $('#fe').onsubmit = async function (ev) { ev.preventDefault(); var f = ev.target, it = { id: e.id, type: f.elements.type.value, amount: num(f.elements.amount.value), month: f.elements.month.value, date: f.elements.date.value, category: f.elements.category.value.trim(), note: f.elements.note.value.trim() };
        if (!it.amount || !it.month) return toast('Enter an amount and a month.');
        try { FIN = (await api('admin/finance', { method: 'PUT', body: { item: it } })).entries; closeModal(); toast('Saved'); draw(); } catch (x) { toast('Could not save.'); } };
      var d = $('#delE'); if (d) d.onclick = async function () { if (!(await ask('Delete this entry?'))) return; FIN = (await api('admin/finance/' + e.id, { method: 'DELETE' })).entries; closeModal(); draw(); };
    }
    function finImport() {
      modal('<h2>Import income and expenses</h2><p class="small">Excel or CSV. Works with a ledger (one row per payment: date, type, category, amount) or a monthly summary (one row per month with Income and Expenses columns). Re-importing the same rows does not duplicate them.</p><label class="btn" style="cursor:pointer;margin-top:10px">Choose file<input type="file" id="ff" accept=".xlsx,.xls,.csv" hidden></label><div id="fmap"></div>');
      $('#ff').onchange = async function () {
        var f = this.files[0]; if (!f) return; $('#fmap').innerHTML = '<p><span class="spin"></span> Reading…</p>';
        try { await loadXLSX(); } catch (e) { $('#fmap').innerHTML = '<div class="err">Could not load the spreadsheet reader.</div>'; return; }
        var wb = /\.csv$/i.test(f.name) ? XLSX.read((await f.text()).replace(/^﻿/, ''), { type: 'string', raw: true }) : XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: true });
        sheet(wb, wb.SheetNames.filter(function (n) { return /financ|income|expens|доход|расход|ledger|summary/i.test(n); })[0] || wb.SheetNames[0]);
      };
      function sheet(wb, name) {
        var rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '', raw: false, dateNF: 'yyyy-mm-dd' });
        var hi = rows.findIndex(function (r) { return r.filter(function (c) { return String(c).trim(); }).length >= 2; }); if (hi < 0) hi = 0;
        var H = rows[hi].map(function (h, i) { return String(h).trim() || 'Column ' + (i + 1); }), data = rows.slice(hi + 1).filter(function (r) { return r.some(function (c) { return String(c).trim(); }); });
        var F = [['month', 'Month or date', /month|date|period|месяц|дата|период|ай|күн/i], ['type', 'Type (income / expense)', /^type$|тип|вид|income.?\/.?expense|direction/i], ['category', 'Category', /categor|катег|статья|item|description|назначен|санат/i], ['amount', 'Amount', /^amount$|sum|сумма|amount|total ?₸|₸/i], ['income', 'Income column', /income|revenue|доход|выручк|приход|кіріс/i], ['expense', 'Expenses column', /expens|cost|расход|затрат|шығыс/i], ['note', 'Note', /note|comment|примеч|коммент|student|name|ученик/i]];
        var used = {}, g = {}; F.forEach(function (x) { var i = H.findIndex(function (h, k) { return !used[k] && x[2].test(h); }); if (i >= 0) { g[x[0]] = i; used[i] = 1; } });
        if (g.income != null || g.expense != null) { if (g.amount != null && (g.amount === g.income || g.amount === g.expense)) delete g.amount; }
        $('#fmap').innerHTML = (wb.SheetNames.length > 1 ? '<label class="f">Sheet</label><select class="inp" id="fsh">' + wb.SheetNames.map(function (n) { return '<option' + (n === name ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select>' : '') +
          '<p class="small" style="margin-top:12px">' + data.length + ' rows. Match the columns (leave unused ones on “skip”):</p><div class="grid2">' + F.map(function (x) { return '<div><label class="f">' + x[1] + '</label><select class="inp" data-ff="' + x[0] + '"><option value="">— skip —</option>' + H.map(function (h, i) { return '<option value="' + i + '"' + (g[x[0]] === i ? ' selected' : '') + '>' + esc(h) + '</option>'; }).join('') + '</select></div>'; }).join('') +
          '<div><label class="f">Rows with no type are</label><select class="inp" id="fdef"><option value="expense">Expenses</option><option value="income">Income</option></select></div><div><label class="f">Year (if the month has none)</label><input class="inp" id="fyr" value="' + kzNow().getUTCFullYear() + '"></div></div>' +
          '<div class="preview-tbl"><table class="t"><thead><tr>' + H.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + data.slice(0, 5).map(function (r) { return '<tr>' + H.map(function (h, i) { return '<td>' + esc(r[i]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
          '<div id="fprev" class="small" style="margin-top:10px"></div><div class="row" style="margin-top:12px"><button class="btn" id="fgo">Import</button></div>';
        var sh = $('#fsh'); if (sh) sh.onchange = function () { sheet(wb, sh.value); };
        function build() {
          var map = {}; document.querySelectorAll('[data-ff]').forEach(function (x) { if (x.value !== '') map[x.dataset.ff] = +x.value; });
          var out = [], bad = 0, lastMonth = '', yr = $('#fyr').value.trim(), def = $('#fdef').value;
          data.forEach(function (r) {
            var cell = function (k) { return map[k] == null ? '' : r[map[k]]; };
            var mc = String(cell('month') || '').trim(), cat = String(cell('category') || '').trim(), note = String(cell('note') || '').trim();
            if (/^(итого|итог|total|всего|барлығы|жиыны|sum)(\s|:|$)/i.test(mc) || /^(итого|итог|total|всего|барлығы|жиыны)(\s|:|$)/i.test(cat)) return;
            var m = mc ? parseMonth(mc, yr) : lastMonth; if (mc && m) lastMonth = m;
            if (!m) { bad++; return; }
            var date = parseDate(mc);
            if (map.income != null && num(cell('income'))) out.push({ month: m, date: date, type: 'income', category: cat || 'Income', amount: Math.abs(num(cell('income'))), note: note });
            if (map.expense != null && num(cell('expense'))) out.push({ month: m, date: date, type: 'expense', category: cat || 'Expenses', amount: Math.abs(num(cell('expense'))), note: note });
            if (map.amount != null && num(cell('amount'))) { var a = num(cell('amount')), k = kindOf(cell('type')) || kindOf(cat) || (a < 0 ? 'expense' : def); out.push({ month: m, date: date, type: k, category: cat || (k === 'income' ? 'Income' : 'Expenses'), amount: Math.abs(a), note: note }); }
          });
          return { out: out, bad: bad };
        }
        function prev() { var b = build(), i = 0, e = 0; b.out.forEach(function (x) { if (x.type === 'income') i += x.amount; else e += x.amount; }); $('#fprev').innerHTML = b.out.length + ' entries ready: income ' + money(i) + ', expenses ' + money(e) + (b.bad ? ' · ' + b.bad + ' rows without a recognisable month will be skipped' : ''); }
        document.querySelectorAll('[data-ff],#fdef,#fyr').forEach(function (x) { x.onchange = prev; x.oninput = prev; }); prev();
        $('#fgo').onclick = async function () { var b = build(); if (!b.out.length) return toast('Nothing to import: choose the month and amount columns.'); this.disabled = true; this.innerHTML = '<span class="spin"></span> Importing';
          try { var r = await api('admin/finance/import', { method: 'POST', body: { rows: b.out } }); FIN = (await api('admin/finance')).entries; closeModal(); toast(r.added + ' entries added' + (r.skipped ? ', ' + r.skipped + ' already there or skipped' : '')); range = 'all'; lsSet('if.finrange', range); draw(); }
          catch (x) { toast('Import failed.'); this.disabled = false; this.textContent = 'Import'; } };
      }
    }
    async function finExport() {
      await loadXLSX(); var wb = XLSX.utils.book_new(), ms = months(), by = {};
      FIN.forEach(function (e) { by[e.month] = by[e.month] || { i: 0, x: 0 }; if (e.type === 'income') by[e.month].i += e.amount; else by[e.month].x += e.amount; });
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Month', 'Income (₸)', 'Expenses (₸)', 'Profit (₸)']].concat(ms.map(function (m) { return [monthLabel(m), by[m].i, by[m].x, by[m].i - by[m].x]; }))), 'Monthly summary');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Month', 'Date', 'Type', 'Category', 'Amount (₸)', 'Note']].concat(FIN.slice().sort(function (a, b) { return a.month < b.month ? -1 : 1; }).map(function (e) { return [e.month, e.date, e.type, e.category, e.amount, e.note]; }))), 'Entries');
      XLSX.writeFile(wb, 'IF_Academy_Finance_' + kzNow().toISOString().slice(0, 10) + '.xlsx');
    }
    draw();
  }
  function finChart(ms, by) {
    var W = 760, H = 240, pl = 64, pb = 28, pt = 12, max = 1;
    ms.forEach(function (m) { max = Math.max(max, by[m].inc, by[m].exp); });
    var step = Math.pow(10, Math.floor(Math.log10(max))), top = Math.ceil(max / step) * step; if (top / step < 4) { step /= 2; }
    var n = ms.length, gw = (W - pl - 8) / n, bw = Math.max(4, Math.min(22, gw * 0.32)), y = function (v) { return pt + (H - pt - pb) * (1 - v / top); };
    var g = '';
    for (var v = 0; v <= top + 1; v += step) g += '<line x1="' + pl + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e7e1d6"/><text x="' + (pl - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="#7a7f87">' + (v >= 1e6 ? (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : v) + '</text>';
    var line = [];
    ms.forEach(function (m, i) { var cx = pl + gw * i + gw / 2, d = by[m];
      g += '<rect x="' + (cx - bw - 1) + '" y="' + y(d.inc) + '" width="' + bw + '" height="' + (H - pb - y(d.inc)) + '" rx="3" fill="#0F2342"><title>' + monthLabel(m) + ' income ' + money(d.inc) + '</title></rect>';
      g += '<rect x="' + (cx + 1) + '" y="' + y(d.exp) + '" width="' + bw + '" height="' + (H - pb - y(d.exp)) + '" rx="3" fill="#B8895A"><title>' + monthLabel(m) + ' expenses ' + money(d.exp) + '</title></rect>';
      if (n <= 14 || i % Math.ceil(n / 12) === 0) g += '<text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#7a7f87">' + monthLabel(m).replace(' 20', ' ’') + '</text>';
    });
    return '<div class="finchart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Income and expenses by month">' + g + '</svg><div class="ch-legend"><span><i style="background:#0F2342"></i>Income</span><span><i style="background:#B8895A"></i>Expenses</span></div></div>';
  }
  async function waPanel() {
    var box = $('#wap'); if (!box) return;
    var w; try { w = await aapi('whatsapp'); } catch (e) { box.innerHTML = '<h2>WhatsApp reminders</h2><p class="sub">Could not load.</p>'; return; }
    var head = '<h2>WhatsApp reminders</h2><p class="sub">The same lesson, homework, test and payment reminders as the Telegram bot, sent on WhatsApp to each student\'s phone number in IF Admin (and the parent\'s number when there is one). ' + w.withPhone + ' of ' + w.active + ' current students have a phone number.</p>';
    if (!w.ready) {
      box.innerHTML = head + '<ol class="small" style="line-height:1.9"><li>Sign up at <a href="https://green-api.com" target="_blank" rel="noopener">green-api.com</a> and create an instance (the <b>Business</b> plan for sending to students).</li>' +
        '<li>In the instance, press <b>Scan QR code</b> and scan it with the school\'s WhatsApp (WhatsApp → Linked devices). Use the school number, e.g. ' + esc('+7 707 381 0988') + '.</li>' +
        '<li>Copy <b>idInstance</b>, <b>apiTokenInstance</b> and <b>apiUrl</b> from the instance page, and add them in Netlify → Project configuration → Environment variables as <code>WA_INSTANCE</code>, <code>WA_TOKEN</code> and <code>WA_API_URL</code> (mark the token as secret). Then deploy the site again.</li><li>Come back here and send a test message to your own phone.</li></ol>';
      return;
    }
    var ok = w.state === 'authorized';
    box.innerHTML = head + '<p>' + (ok ? '<span class="chip2 ok">Connected</span>' : '<span class="chip2 bad">' + esc(w.state === 'notAuthorized' ? 'WhatsApp not linked: scan the QR code in Green API' : 'Status: ' + w.state) + '</span>') + '</p>' +
      '<div class="row" style="gap:10px;flex-wrap:wrap;margin-top:10px"><input class="inp" id="wtp" placeholder="Phone for a test, e.g. +7 701 234 56 78" style="max-width:280px"><button class="btn ghost" id="wtb">Send a test message</button></div>';
    $('#wtb').onclick = async function () { this.disabled = true; try { await aapi('whatsapp/test', { method: 'POST', body: { phone: $('#wtp').value.trim() } }); toast('Test message sent'); } catch (e) { toast('Could not send: ' + (e.code || e.message)); } this.disabled = false; };
  }
  async function aBot(head) {
    view.innerHTML = head + '<p><span class="spin"></span> Checking the bot…</p>';
    var st; try { st = await aapi('bot/status'); } catch (e) { view.innerHTML = head + '<div class="empty">Could not load the bot status.</div>'; return; }
    var steps = !st.token
      ? '<div class="panel wide"><h2>1. Create the Telegram bot</h2><ol class="small" style="line-height:1.8"><li>In Telegram, open <b>@BotFather</b> and send <code>/newbot</code>.</li><li>Name it, e.g. <b>IF Academy Assistant</b>, and choose a username ending in <b>bot</b> (e.g. <b>IFAcademyKostanayBot</b>).</li><li>BotFather replies with a <b>token</b>. In Netlify, open <b>Project configuration → Environment variables → Add a variable</b>: key <code>TELEGRAM_BOT_TOKEN</code>, value = the token. Then redeploy (Deploys → Trigger deploy).</li><li>Come back here and press <b>Connect bot</b>.</li></ol><p class="small">Keep the token private: anyone with it can control the bot.</p></div>'
      : '';
    var hookOk = st.webhook && st.webhook.url && /telegram-background/.test(st.webhook.url);
    view.innerHTML = head + steps +
      '<div class="panel wide"><h2>Telegram bot</h2><p class="sub">' + (st.bot ? 'Bot <b>@' + esc(st.bot.username) + '</b> · ' : '') + (st.token ? 'Token set' : 'No token yet') + ' · Webhook ' + (hookOk ? '<span class="chip2 ok">connected</span>' : '<span class="chip2 warn">not connected</span>') + (st.webhook && st.webhook.lastError ? ' · last error: ' + esc(st.webhook.lastError) : '') + '</p>' +
      '<div class="row"><button class="btn" id="setup"' + (st.token ? '' : ' disabled') + '>' + (hookOk ? 'Reconnect bot' : 'Connect bot') + '</button><button class="btn ghost" id="tst">Send me a test message</button><a class="btn ghost" href="#/assistant">Link my Telegram</a></div></div>' +
      '<div class="stats4"><div><b>' + st.linked + '</b><span>chats connected</span></div><div><b>' + st.accounts + '</b><span>student accounts</span></div><div><b>' + st.withPay + '</b><span>students with a tuition plan</span></div><div><b>' + st.sentThisMonth + '</b><span>reminders sent this month</span></div></div>' +
      '<div class="panel wide" id="wap"><h2>WhatsApp reminders</h2><p class="sub"><span class="spin"></span></p></div>' +
      '<div class="panel wide"><h2>Coming up (next 48 hours)</h2><p class="sub">What the reminder job will send. Lessons: the evening before (19:00) and 2 hours before. Tuition: 3 days before, on the due day, and 3 days late if not marked paid. Set fees and due days in <a href="#/admin/students">Students → Edit</a>.</p><div id="pv"><span class="spin"></span></div></div>';
    $('#setup').onclick = async function () { this.disabled = true; try { var r = await aapi('bot/setup', { method: 'POST' }); toast('Bot @' + r.bot.username + ' connected'); aBot(head); } catch (e) { toast('Could not connect: ' + (e.message || e)); this.disabled = false; } };
    $('#tst').onclick = async function () { try { await aapi('bot/test', { method: 'POST' }); toast('Sent — check Telegram'); } catch (e) { toast(e.code === 'not_linked' ? 'Link your own Telegram first (Assistant page).' : 'Could not send: ' + e.message); } };
    try {
      waPanel();
      var pv = await aapi('bot/preview');
      $('#pv').innerHTML = pv.reminders.length ? '<div class="tscroll"><table class="t"><thead><tr><th>When</th><th>Student</th><th>Message</th></tr></thead><tbody>' + pv.reminders.map(function (r) {
        var d = new Date(new Date(r.at).getTime() + 5 * 3600000);
        return '<tr><td style="white-space:nowrap">' + d.toISOString().slice(5, 10).split('-').reverse().join('.') + ' ' + d.toISOString().slice(11, 16) + '</td><td>' + esc(r.student) + '</td><td>' + esc(r.text) + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="small">Only students whose website account is linked to their school record receive reminders. They get them on Telegram once they connect the bot, and always in their account on the website.</p>' : '<div class="empty">Nothing due in the next 48 hours. Reminders go to students whose account is linked to their record; lesson reminders need a time in the class schedule.</div>';
    } catch (e) { $('#pv').textContent = 'Could not load the preview.'; }
  }
  async function aPlacement(head) {
    view.innerHTML = head + '<p><span class="spin"></span></p>';
    var L = (await api('admin/placements')).placements || [], LV = ['Pre-A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    var lab = function (x) { if (x == null) return '–'; var f = Math.floor(x); return LV[f] + (x - f >= .5 && f < 6 ? '+' : ''); };
    var sk = ['grammar', 'vocabulary', 'reading', 'listening', 'writing', 'speaking'];
    view.innerHTML = head + '<div class="toolbar"><a class="btn sm" href="/a/placement-test/" target="_blank" rel="noopener">Open the placement test ↗</a><button class="btn ghost sm" id="px"' + (L.length ? '' : ' disabled') + '>Download Excel</button><span class="small">' + L.length + ' results · newest first. Results from students whose phone matches a school record are also added to their test results.</span></div>' +
      (L.length ? '<div class="tscroll"><table class="t"><thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Age</th><th>Level</th>' + sk.map(function (k) { return '<th>' + k[0].toUpperCase() + k.slice(1, 5) + '</th>'; }).join('') + '<th>Course</th><th>Record</th></tr></thead><tbody>' +
        L.map(function (r) { return '<tr><td>' + when(r.at) + '</td><td><b>' + esc(r.name) + '</b>' + (r.email ? '<br><small>' + esc(r.email) + '</small>' : '') + '</td><td>' + esc(r.phone || '') + '</td><td>' + esc({ child: '6–12', teen: '13–17', adult: '18+' }[r.age] || '') + '</td><td><b>' + lab(r.overall) + '</b></td>' +
          sk.map(function (k) { return '<td>' + lab((r.skills || {})[k]) + '</td>'; }).join('') + '<td>' + esc(r.course || '') + '</td><td>' + (r.studentId ? '<a href="#/student/' + esc(r.studentId) + '">Linked</a>' : '–') + '</td></tr>'; }).join('') + '</tbody></table></div>'
        : '<div class="empty">No placement tests yet. Share <b>intellectfirst.com/a/placement-test/</b> with new students.</div>');
    var b = $('#px'); if (b) b.onclick = async function () {
      await loadXLSX();
      var rows = [['Date', 'Name', 'Phone', 'Email', 'Age group', 'Overall'].concat(sk.map(function (k) { return k[0].toUpperCase() + k.slice(1); })).concat(['Recommended course', 'Minutes', 'Linked to record'])];
      L.forEach(function (r) { rows.push([String(r.at || '').slice(0, 10), r.name, r.phone, r.email, r.age, lab(r.overall)].concat(sk.map(function (k) { return lab((r.skills || {})[k]); })).concat([r.course, r.minutes, r.studentId ? 'Yes' : 'No'])); });
      var wb = XLSX.utils.book_new(), ws = XLSX.utils.aoa_to_sheet(rows); ws['!cols'] = rows[0].map(function () { return { wch: 16 }; });
      XLSX.utils.book_append_sheet(wb, ws, 'Placement tests'); XLSX.writeFile(wb, 'IF-Academy-placement-tests-' + new Date().toISOString().slice(0, 10) + '.xlsx');
    };
  }
  /* ---------- export (Excel) ---------- */
  function exportForm(classId, classes) {
    return '<div class="grid2"><div class="full"><label class="f">Class</label><select class="inp" id="xc">' +
      (classes.length > 1 ? '<option value="">' + (role() === 'admin' ? 'Whole school (all classes)' : 'All my classes') + '</option>' : '') +
      classes.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === classId ? ' selected' : '') + '>' + esc(c.label) + '</option>'; }).join('') + '</select></div>' +
      '<div class="full" style="margin-top:10px"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="xr" checked> Registered students only</label>' +
      '<label style="display:flex;gap:8px;align-items:center;font-weight:600;margin-top:6px"><input type="checkbox" id="xl"> Include students who left or finished</label></div></div>' +
      '<p class="small" style="margin-top:10px">The Excel file has three sheets: <b>Students</b> (one row each, with latest scores), <b>Test results</b> (every school test on record) and <b>IELTS</b> (every AI-scored Writing and Speaking attempt with criterion bands).</p>' +
      '<div class="row" style="margin-top:14px"><button class="btn" id="xgo">Download Excel</button></div><div id="xmsg"></div>';
  }
  function wireExport() {
    $('#xgo').onclick = async function () {
      var b = this, box = $('#xmsg'); b.disabled = true; b.innerHTML = '<span class="spin"></span> Preparing…'; box.innerHTML = '';
      try {
        var cid = $('#xc').value, d = await api('export' + (cid ? '?class=' + encodeURIComponent(cid) : ''));
        await loadXLSX();
        var n = buildWorkbook(d, $('#xr').checked, $('#xl').checked);
        box.innerHTML = n ? '<div class="ok-msg">Downloaded: ' + n + ' student' + (n === 1 ? '' : 's') + '.</div>' : '<div class="err">No students match. Untick "Registered students only" to export everyone on the class list.</div>';
      } catch (e) { box.innerHTML = '<div class="err">Export failed: ' + esc(e.message || e) + '</div>'; }
      b.disabled = false; b.textContent = 'Download Excel';
    };
  }
  function exportDialog(classId, classes) {
    modal('<h2>Export test results</h2><p class="sub">Download an Excel file of your students\' results.</p>' + exportForm(classId, classes));
    wireExport();
  }
  function aExport(head) {
    view.innerHTML = head + '<div class="panel" style="max-width:640px"><h2>Export test results</h2><p class="sub">Choose the whole school or one class. Registered students are those who created an account and were matched to their school record.</p>' + exportForm('', ADMIN.classes) + '</div>';
    wireExport();
  }
  function buildWorkbook(d, regOnly, withPast) {
    var rows = d.rows.filter(function (r) { return (!regOnly || r.registered) && (withPast || !/withdrawn|finished|left/i.test(r.status || '')); })
      .sort(function (a, b) { return ((a.classes[0] || '~') + a.last + a.first).localeCompare((b.classes[0] || '~') + b.last + b.first); });
    if (!rows.length) return 0;
    var day = function (iso) { if (!iso) return ''; var t = new Date(iso); return isNaN(t) ? String(iso) : t.toISOString().slice(0, 10); };
    var num = function (v) { if (v == null || v === '') return ''; var n = Number(String(v).replace(',', '.')); return isNaN(n) ? v : n; };
    var stat = function (r, skill) { var l = r.ielts.filter(function (a) { return a.skill === skill && typeof a.band === 'number'; }); return l.length ? [l.length, l[l.length - 1].band, Math.max.apply(null, l.map(function (a) { return a.band; }))] : ['', '', '']; };
    var who = function (r) { return [r.first, r.last, r.classes.join(', ')]; };
    var S1 = [['First name', 'Surname', 'Classes', 'Status', 'Level', 'Phone', 'Registered', 'Account email', 'Registered on', 'Last active', 'School tests', 'Latest test', 'Latest test date', 'Latest score', 'IELTS Writing attempts', 'Writing latest band', 'Writing best band', 'IELTS Speaking attempts', 'Speaking latest band', 'Speaking best band']];
    var S2 = [['First name', 'Surname', 'Classes', 'Test', 'Date', 'Score', 'Out of', 'Percent', 'Band / grade', 'Comment']];
    var keys = ['TA', 'TR', 'CC', 'FC', 'LR', 'GRA', 'P'], S3 = [['First name', 'Surname', 'Classes', 'Date', 'Skill', 'Type', 'Task', 'Overall band', 'Task Achievement', 'Task Response', 'Coherence & Cohesion', 'Fluency & Coherence', 'Lexical Resource', 'Grammar (GRA)', 'Pronunciation', 'Words']];
    rows.forEach(function (r) {
      var t = r.tests.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }), last = t[t.length - 1], w = stat(r, 'writing'), sp = stat(r, 'speaking');
      S1.push(who(r).concat([r.status || '', r.level, r.phone, r.registered ? 'Yes' : 'No', r.email, day(r.since), day(r.lastActive), t.length || '', last ? last.test : '', last ? last.date : '', last ? (last.score || '') + (last.max ? '/' + last.max : '') + (last.band ? ' (' + last.band + ')' : '') : '']).concat(w, sp));
      t.forEach(function (x) { var sc = num(x.score), mx = num(x.max); S2.push(who(r).concat([x.test, x.date || '', sc, mx, typeof sc === 'number' && typeof mx === 'number' && mx ? Math.round(sc / mx * 100) / 100 : '', x.band || '', x.note || ''])); });
      r.ielts.forEach(function (a) { var c = a.criteria || {}; S3.push(who(r).concat([day(a.at), a.skill === 'speaking' ? 'Speaking' : 'Writing', a.mock ? 'Mock test' : 'Practice', a.title || a.task || '', typeof a.band === 'number' ? a.band : 'not scored']).concat(keys.map(function (k) { return c[k] == null ? '' : c[k]; })).concat([a.words == null ? '' : a.words])); });
    });
    var wb = XLSX.utils.book_new();
    [['Students', S1], ['Test results', S2], ['IELTS', S3]].forEach(function (p) {
      var data = p[1].length > 1 ? p[1] : p[1].concat([['No results yet']]);
      var ws = XLSX.utils.aoa_to_sheet(data);
      ws['!cols'] = data[0].map(function (h, i) { var m = String(h).length; data.forEach(function (row) { m = Math.max(m, String(row[i] == null ? '' : row[i]).length); }); return { wch: Math.min(Math.max(m + 2, 8), 42) }; });
      ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: data.length - 1, c: data[0].length - 1 } }) };
      if (p[0] === 'Test results') for (var i = 1; i < data.length; i++) { var cell = ws[XLSX.utils.encode_cell({ r: i, c: 7 })]; if (cell && typeof cell.v === 'number') cell.z = '0%'; }
      XLSX.utils.book_append_sheet(wb, ws, p[0]);
    });
    var slug = String(d.scope || 'results').replace(/[^\wА-Яа-яЁё-]+/g, '-').replace(/^-|-$/g, '');
    XLSX.writeFile(wb, 'IF-Academy-results-' + slug + '-' + new Date().toISOString().slice(0, 10) + '.xlsx');
    return rows.length;
  }

  /* ---------- import (Excel / CSV) ---------- */
  var FIELDS = {
    students: [['name', 'Full name'], ['first', 'First name'], ['last', 'Surname'], ['phone', 'Phone'], ['classes', 'Class / group'], ['otherClasses', 'Other classes'], ['status', 'Status'], ['email', 'Email'], ['parent', 'Parent'], ['parentPhone', 'Parent phone'], ['birth', 'Date of birth'], ['level', 'Level'], ['notes', 'Notes']],
    tests: [['name', 'Student name'], ['first', 'First name'], ['last', 'Surname'], ['phone', 'Phone'], ['test', 'Test name'], ['date', 'Date'], ['score', 'Score'], ['max', 'Out of'], ['band', 'Band / grade'], ['note', 'Comment']]
  };
  var GUESS = { name: /^(full ?name|name|student|фио|имя и фамилия|аты-жөні)$/i, first: /^(first|first name|имя|аты)$/i, last: /^(last|surname|last name|фамилия|тегі)$/i, phone: /phone|тел|номер|whatsapp/i, classes: /^(class|classes|group|class name|group name|группа|класс|сынып)$/i, otherClasses: /other.?(groups?|class)/i, status: /status|статус/i, email: /mail|почта/i, parent: /^(parent|родител)/i, parentPhone: /parent.*(phone|тел)/i, birth: /birth|д\.?р|рожд/i, level: /level|уровень/i, notes: /note|примеч|comment/i, test: /test|exam|тест/i, date: /date|дата/i, score: /score|result|балл|mark/i, max: /out of|max|из/i, band: /band|grade|оценка/i, note: /comment|note/i };
  function loadXLSX() { return window.XLSX ? Promise.resolve() : new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function aImport(head) {
    view.innerHTML = head + '<div class="box"><h3>Import from Excel or CSV</h3><p class="small" style="margin:6px 0 14px">Upload a spreadsheet with one row per student (or per test result). Existing students are updated, matched by phone number or name; nothing is deleted.</p>' +
      '<div class="row"><select class="inp" id="kind" style="max-width:260px"><option value="students">Student list</option><option value="tests">Test results</option></select><label class="btn" style="cursor:pointer">Choose file<input type="file" id="xf" accept=".xlsx,.xls,.csv" hidden></label></div><div id="map"></div></div>';
    $('#xf').onchange = async function () {
      var f = this.files[0]; if (!f) return;
      $('#map').innerHTML = '<p style="margin-top:14px"><span class="spin"></span> Reading…</p>';
      try { await loadXLSX(); } catch (e) { $('#map').innerHTML = '<div class="err">Could not load the spreadsheet reader. Check your connection.</div>'; return; }
      var wb = /\.csv$/i.test(f.name) ? XLSX.read((await f.text()).replace(/^\ufeff/, ''), { type: 'string', raw: true }) : XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: true });
      if (wb.SheetNames.indexOf('Students') >= 0 && (wb.SheetNames.indexOf('Payments') >= 0 || wb.SheetNames.indexOf('Expenses') >= 0)) return fullExport(wb);
      showSheet(wb, wb.SheetNames[0]);
    };
    function fullExport(wb) {
      function sheet(n) { var ws = wb.Sheets[n]; if (!ws) return []; return XLSX.utils.sheet_to_json(ws, { defval: '', raw: true }).map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { var v = r[k]; o[k] = v instanceof Date ? v.toISOString().slice(0, 10) : v; }); return o; }); }
      var D = { students: sheet('Students'), payments: sheet('Payments'), expenses: sheet('Expenses'), tests: sheet('Test Results'), attendance: sheet('Attendance') };
      var sum = function (a, k) { return a.reduce(function (n, r) { return n + (+r[k] || 0); }, 0); };
      $('#map').innerHTML = '<div class="box" style="margin-top:14px"><h3>IF Admin export detected</h3><p class="small">Everything below is imported in one go. Existing records are updated, nothing is duplicated if you import again, and nothing is deleted.</p><ul class="nlist" style="margin:12px 0">' +
        '<li><b>' + D.students.length + ' students</b><span>groups, level, phone, status and notes</span></li>' +
        '<li><b>' + D.payments.length + ' payment rows</b><span>' + money(sum(D.payments, 'paid')) + ' collected · each student\'s monthly fee and paid months</span></li>' +
        '<li><b>' + D.expenses.length + ' expenses</b><span>' + money(sum(D.expenses, 'amount')) + ' · into Finance, by category</span></li>' +
        '<li><b>' + D.tests.length + ' test results</b><span>with skill breakdown</span></li>' +
        '<li><b>' + D.attendance.length + ' attendance marks</b><span>present, excused, unexcused, frozen</span></li></ul>' +
        '<p class="small">Not imported: Staff (salary details stay in your spreadsheet), Groups (the website keeps its current timetable) and Cash Flow (Finance calculates it).</p>' +
        '<div class="row" style="margin-top:12px"><button class="btn" id="goAll">Import everything</button></div></div>';
      $('#goAll').onclick = async function () {
        this.disabled = true; this.innerHTML = '<span class="spin"></span> Importing…';
        try {
          var r = await api('admin/import-all', { method: 'POST', body: D });
          $('#map').innerHTML = '<div class="ok-msg">Done. Students: ' + r.students.added + ' added, ' + r.students.updated + ' updated (' + r.total + ' in total). Tuition plans: ' + r.plans + '. Finance: ' + r.income + ' payments and ' + r.expenses + ' expenses added. Test results: ' + r.tests + '. Attendance marks: ' + r.marks + '.</div><p class="small" style="margin-top:10px"><a href="#/admin/finance">Open Finance</a> · <a href="#/admin/students">Open Students</a></p>';
        } catch (e) { this.disabled = false; this.textContent = 'Import everything'; toast('Import failed. Please try again.'); }
      };
    }
    function showSheet(wb, name) {
      var rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '', raw: false });
      var hi = rows.findIndex(function (r) { return r.filter(function (c) { return String(c).trim(); }).length >= 2; }); if (hi < 0) hi = 0;
      var headers = rows[hi].map(function (h, i) { return String(h).trim() || 'Column ' + (i + 1); }), data = rows.slice(hi + 1).filter(function (r) { return r.some(function (c) { return String(c).trim(); }); });
      var kind = $('#kind').value, fields = FIELDS[kind];
      var guess = {}, used = {}; fields.forEach(function (f) { var i = headers.findIndex(function (h, k) { return !used[k] && !/(^|[_ ])id$/i.test(h) && GUESS[f[0]] && GUESS[f[0]].test(h); }); if (i >= 0) { guess[f[0]] = i; used[i] = 1; } });
      if (guess.name != null && (guess.first === guess.name || guess.last === guess.name)) { delete guess.first; delete guess.last; }
      $('#map').innerHTML = (wb.SheetNames.length > 1 ? '<label class="f">Sheet</label><select class="inp" id="sh" style="max-width:320px">' + wb.SheetNames.map(function (n) { return '<option' + (n === name ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select>' : '') +
        '<p class="small" style="margin-top:14px">' + data.length + ' rows found. Match your columns to the school fields:</p><div class="grid2">' + fields.map(function (f) {
          return '<div><label class="f">' + f[1] + '</label><select class="inp" data-f="' + f[0] + '"><option value="">— skip —</option>' + headers.map(function (h, i) { return '<option value="' + i + '"' + (guess[f[0]] === i ? ' selected' : '') + '>' + esc(h) + '</option>'; }).join('') + '</select></div>';
        }).join('') + '</div><div class="preview-tbl"><table class="t"><thead><tr>' + headers.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + data.slice(0, 6).map(function (r) { return '<tr>' + headers.map(function (h, i) { return '<td>' + esc(r[i]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
        '<div class="row" style="margin-top:14px"><button class="btn" id="go">Import ' + data.length + ' rows</button></div>';
      var sh = $('#sh'); if (sh) sh.onchange = function () { showSheet(wb, sh.value); };
      $('#go').onclick = async function () {
        var map = {}; view.querySelectorAll('[data-f]').forEach(function (s) { if (s.value !== '') map[s.dataset.f] = +s.value; });
        if (kind === 'students' && map.name == null && map.first == null && map.last == null) return toast('Choose which column has the names.');
        if (kind === 'tests' && map.test == null) return toast('Choose which column has the test name.');
        var out = data.map(function (r) { var o = {}; Object.keys(map).forEach(function (k) { o[k] = String(r[map[k]] == null ? '' : r[map[k]]).trim(); }); return o; });
        this.disabled = true; this.innerHTML = '<span class="spin"></span> Importing';
        try {
          var res = await api('admin/import', { method: 'POST', body: { kind: kind, rows: out } });
          $('#map').innerHTML = '<div class="ok-msg">' + (kind === 'tests' ? res.added + ' results added.' + (res.missing.length ? ' Not matched: ' + esc(res.missing.join(', ')) + '.' : '') : res.added + ' students added, ' + res.updated + ' updated. Total: ' + res.total + '.') + '</div>';
        } catch (e) { $('#map').innerHTML = '<div class="err">Import failed. Please try again.</div>'; }
      };
    }
  }


  /* ---------- IF Assistant ---------- */
  var CHAT = lsGet('if.chat') || [];
  async function vAssistant() {
    setNav('assistant'); if (!USER) return go('#/login');
    var first = ((ME && ME.profile && ME.profile.name) || '').split(' ')[0];
    view.innerHTML = '<section class="hero" style="padding-bottom:6px"><div class="eyebrow">IF Assistant</div><h1>Hi' + (first ? ', ' + esc(first) : '') + '!</h1><p class="lead">Ask about your classes, timetable, results or tuition — or practise English. Reminders for lessons and payments appear here and on Telegram.</p></section>' +
      (role() === 'admin' && !hqManager() ? '<div class="acc ok" style="margin:4px 0 14px"><b>Updating records? Use the IF Admin AI</b><span>Payments, attendance, expenses and students (e.g. “Iskander Kayir is back on active in B1 Teen-C”): it shows the exact changes and saves them when you press Apply. This chat only answers questions.</span><button class="btn sm" type="button" onclick="window.IFAdminAI&&IFAdminAI.open()">✨ Open IF Admin AI</button></div>' : '') +
      '<div class="asst"><div class="asst-chat"><div class="msgs" id="msgs" aria-live="polite"></div><form id="cf" class="cform"><textarea class="inp" id="ci" rows="1" maxlength="1500" placeholder="Type a message… (English, Русский, Қазақша)"></textarea><button class="btn" type="submit" aria-label="Send">Send</button></form>' +
      '<div class="chips sugg" id="sugg">' + ['When is my next lesson?', 'Have I paid for this month?', 'How are my test results?', 'Correct my sentence: "I am agree with you"', 'Give me 5 new B1 words'].map(function (q) { return '<button type="button" class="chip2 mute">' + esc(q) + '</button>'; }).join('') + '</div></div>' +
      '<aside class="asst-side"><div class="panel" id="tgp"><h2>Telegram</h2><p class="sub"><span class="spin"></span></p></div><div class="panel"><h2>Reminders</h2><div id="notes"><span class="spin"></span></div></div></aside></div>';
    var box = $('#msgs');
    function draw() {
      box.innerHTML = (CHAT.length ? '' : '<div class="msg bot">Hello! I\'m the IF Academy assistant. How can I help today?</div>') + CHAT.map(function (m) { return '<div class="msg ' + (m.role === 'user' ? 'me' : 'bot') + '">' + esc(m.content).replace(/\n/g, '<br>') + '</div>'; }).join('');
      box.scrollTop = box.scrollHeight;
    }
    async function send(text) {
      text = String(text || '').trim(); if (!text) return;
      CHAT.push({ role: 'user', content: text }); draw();
      box.insertAdjacentHTML('beforeend', '<div class="msg bot typing"><i></i><i></i><i></i></div>'); box.scrollTop = box.scrollHeight;
      $('#ci').value = ''; $('#cf button').disabled = true;
      try { var r = await aapi('chat', { method: 'POST', body: { messages: CHAT.slice(-12) } }); CHAT.push({ role: 'assistant', content: r.reply }); }
      catch (e) { CHAT.push({ role: 'assistant', content: e.code === 'members' ? 'The AI assistant is part of full access. See “Get full access” on your profile page.' : e.code === 'quota' ? 'You have reached today\'s message limit. Please try again tomorrow.' : 'Sorry, I couldn\'t answer just now. Please try again.' }); }
      CHAT = CHAT.slice(-40); lsSet('if.chat', CHAT); $('#cf button').disabled = false; draw(); $('#ci').focus();
    }
    draw();
    $('#cf').onsubmit = function (ev) { ev.preventDefault(); send($('#ci').value); };
    $('#ci').onkeydown = function (ev) { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); send(this.value); } };
    $('#sugg').querySelectorAll('button').forEach(function (b) { b.onclick = function () { send(b.textContent); }; });
    if (CHAT.length) $('#sugg').insertAdjacentHTML('beforeend', '<button type="button" class="linkbtn" id="clr">Clear chat</button>');
    var clr = $('#clr'); if (clr) clr.onclick = function () { CHAT = []; lsSet('if.chat', null); draw(); clr.remove(); };
    tgPanel();
    try {
      var n = await aapi('notes');
      var up = (n.next || []).map(function (l) { return '<li><b>' + esc(l.label) + '</b><span>' + esc(l.date.slice(8) + '.' + l.date.slice(5, 7)) + ' · ' + esc(l.start) + (l.end ? '–' + esc(l.end) : '') + (l.room ? ' · ' + esc(l.room) : '') + '</span></li>'; }).join('');
      var pay = n.pay ? '<p class="small" style="margin:10px 0 0">Tuition ' + esc(monthLabel(n.pay.month)) + ': ' + (n.pay.paid ? '<span class="chip2 ok">Paid</span>' : n.pay.state === 'overdue' ? '<span class="chip2 bad">Overdue</span>' : '<span class="chip2 mute">Due ' + esc(n.pay.dueDate.slice(8) + '.' + n.pay.dueDate.slice(5, 7)) + '</span>') + (n.pay.fee ? ' ' + money(n.pay.fee) : '') + '</p>' : '';
      $('#notes').innerHTML = (up ? '<h3 class="small" style="margin:0 0 6px">Next lessons</h3><ul class="nlist">' + up + '</ul>' : '') + pay +
        (n.notes.length ? '<h3 class="small" style="margin:14px 0 6px">Recent reminders</h3><ul class="nlist">' + n.notes.slice(0, 8).map(function (x) { return '<li' + (x.read ? '' : ' class="new"') + '><span>' + esc(x.text) + '</span><small>' + when(x.at) + '</small></li>'; }).join('') + '</ul>' : (up || pay ? '' : '<p class="small">No reminders yet.</p>'));
      if (n.notes.some(function (x) { return !x.read; })) aapi('notes/read', { method: 'POST' }).catch(function () {});
    } catch (e) { $('#notes').innerHTML = '<p class="small">Could not load reminders.</p>'; }
  }
  /* Telegram: one tap on a phone, QR code on a computer */
  function tgConnectUI(el, bot, compact) {
    el.innerHTML = '<div class="tgc"><button class="btn tgbtn" type="button"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13 1.4 11.5c-1-.3-1.1-1 .2-1.5L20.6 2.9c.9-.3 1.6.2 1.3 1.4z"/></svg> Connect Telegram</button>' +
      (compact ? '' : '<button class="linkbtn tgqr" type="button">On a computer? Show a QR code</button>') + '</div>' + (compact ? '' : '<p class="small" style="margin-top:8px">Or open <a href="https://t.me/IF_Academy_bot" target="_blank" rel="noopener">@IF_Academy_bot</a> in Telegram on your phone and press <b>📱 Connect with my phone number</b>.</p>') + '<div class="tgout small"></div>';
    var out = el.querySelector('.tgout');
    async function link() { var r = await aapi('telegram/link', { method: 'POST' }); return r; }
    // iPhone/iPad only hand a link to the Telegram app when the tap itself opens it, so the link is made in advance and
    // the button becomes a real link (opening an empty tab and redirecting it later left students on about:blank).
    var btn = el.querySelector('.tgbtn'), ready = null;
    function shown(r) {
      out.innerHTML = '<p style="margin-top:10px">Telegram is opening. Press <b>Start</b> in the chat with <b>@' + esc(r.bot) + '</b>, then come back here.</p><p class="small">Telegram didn\'t open? <a href="' + esc(r.url) + '" target="_blank" rel="noopener">Tap here</a>' + (r.url.indexOf('start=') > 0 ? ', or <a href="tg://resolve?domain=' + esc(r.bot) + '&start=' + esc(r.url.split('start=')[1]) + '">open the Telegram app</a>' : '') + '. No Telegram yet? Install it from the App Store or Google Play first.</p>';
      tgWatch();
    }
    function arm(r) {
      ready = r; ready.at = Date.now();
      var a = document.createElement('a'); a.className = btn.className; a.innerHTML = btn.innerHTML; a.href = r.url; a.target = '_blank'; a.rel = 'noopener';
      a.onclick = function () { if (Date.now() - ready.at > 25 * 60000) { a.href = '#'; link().then(function (x) { arm(x); location.href = x.url; }); return false; } setTimeout(function () { shown(ready); }, 300); };
      btn.replaceWith(a); btn = a;
    }
    link().then(arm).catch(function () {
      btn.onclick = async function () {   // could not prepare the link: make it on tap and open it in this tab
        try { var r = await link(); shown(r); location.href = r.url; } catch (e) { toast('Could not create the link. Try again.'); }
      };
    });
    var q = el.querySelector('.tgqr');
    if (q) q.onclick = async function () {
      try { var r = await link(), qr = qrcode(0, 'M'); qr.addData(r.url); qr.make();
        out.innerHTML = '<div class="tgqrbox">' + qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true }) + '<p>Open your <b>phone camera</b> and point it at this code. Telegram opens the chat with <b>@' + esc(r.bot) + '</b>: press <b>Start</b>. The code works for 30 minutes.</p></div>';
        tgWatch(); }
      catch (e) { toast('Could not create the code. Try again.'); }
    };
  }
  /* after a link is made, check every few seconds until the bot reports the account as connected */
  function tgWatch() {
    clearInterval(tgWatch.t); var n = 0;
    tgWatch.t = setInterval(async function () {
      if (++n > 60) return clearInterval(tgWatch.t);
      try { var t = await aapi('telegram'); if (t.linked) { clearInterval(tgWatch.t); toast('Telegram connected ✓'); if ($('#tgp')) tgPanel(); if ($('#tgband')) tgBand(); } } catch (e) {}
    }, 4000);
  }
  async function tgPanel() {
    var p = $('#tgp'); if (!p) return;
    try {
      var t = await aapi('telegram');
      if (t.linked) {
        p.innerHTML = '<h2>Telegram</h2><p class="sub"><span class="chip2 ok">Connected</span>' + (t.linked.username ? ' @' + esc(t.linked.username) : '') + '</p><p class="small">Reminders and chat also work in Telegram' + (t.bot ? ' with <a href="https://t.me/' + esc(t.bot) + '" target="_blank" rel="noopener">@' + esc(t.bot) + '</a>' : '') + '.</p><button class="linkbtn" id="tgx">Disconnect</button>';
        $('#tgx').onclick = async function () { if (!(await ask('Stop Telegram reminders?'))) return; await aapi('telegram', { method: 'DELETE' }); tgPanel(); };
      } else if (t.ready) {
        p.innerHTML = '<h2>Telegram</h2><p class="sub">Get lesson and payment reminders on your phone, and chat with the assistant in Telegram' + (t.bot ? ' (<b>@' + esc(t.bot) + '</b>)' : '') + '.</p><div id="tgui"></div>';
        tgConnectUI($('#tgui'), t.bot);
      } else p.innerHTML = '<h2>Telegram</h2><p class="sub">The Telegram bot is being set up. For now, reminders appear here.</p>';
    } catch (e) { p.innerHTML = '<h2>Telegram</h2><p class="sub">Not available right now.</p>'; }
  }
  /* big invitation on the profile page until the student has connected */
  async function tgBand() {
    var b = $('#tgband'); if (!b) return;
    try {
      var t = await aapi('telegram');
      if (t.linked) { b.innerHTML = '<p class="small" style="margin:6px 0 0"><span class="chip2 ok">Telegram connected</span> Reminders come to ' + (t.linked.username ? '@' + esc(t.linked.username) : 'your Telegram') + (t.bot ? ' from <a href="https://t.me/' + esc(t.bot) + '" target="_blank" rel="noopener">@' + esc(t.bot) + '</a>' : '') + '.</p>'; return; }
      if (!t.ready) { b.innerHTML = ''; return; }
      b.innerHTML = '<div class="tgband"><div class="tgicon" aria-hidden="true">✈</div><div style="flex:1;min-width:220px"><b>Get your lesson and payment reminders on Telegram</b><p class="small" style="margin:4px 0 10px">Connect once with our bot' + (t.bot ? ' <b>@' + esc(t.bot) + '</b>' : '') + ': reminders before every lesson, tuition reminders, and you can ask the IF Assistant anything right in Telegram.</p><div id="tgbui"></div></div></div>';
      tgConnectUI($('#tgbui'), t.bot);
    } catch (e) { b.innerHTML = ''; }
  }

  /* ---------- test results from every test centre and the AI Test Centre (teachers) ---------- */
  async function vResults() {
    setNav('results'); if (!staff()) return go('#/');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span> Loading results…</p>';
    var rows; try { var r = await fetch('/api/tests/recent', { credentials: 'same-origin' }); rows = (await r.json()).rows || []; } catch (e) { view.innerHTML = '<div class="empty" style="margin-top:30px">Could not load results.</div>'; return; }
    var mine = (ME.teaching || []).map(function (c) { return c.label; });
    var f = vResults.f || (role() === 'admin' || !mine.length ? 'all' : 'mine'), q = vResults.q || '';
    function draw() {
      var list = rows.filter(function (r) {
        if (f === 'mine' && !(r.classes || []).some(function (c) { return mine.indexOf(c) >= 0; })) return false;
        return !q || (r.name + ' ' + r.test + ' ' + r.cls).toLowerCase().indexOf(q.toLowerCase()) >= 0;
      });
      $('#rt').innerHTML = list.length ? '<div class="tscroll"><table class="t"><thead><tr><th>When</th><th>Student</th><th>Test</th><th>Score</th><th>Sections</th></tr></thead><tbody>' + list.slice(0, 300).map(function (r) {
        var cls = r.pct >= 85 ? 'ok' : r.pct >= 60 ? 'warn' : 'bad';
        return '<tr><td class="small" style="white-space:nowrap">' + when(r.at) + '</td><td><b>' + (r.studentId ? '<a href="#/student/' + esc(r.studentId) + '">' + esc(r.name || '–') + '</a>' : esc(r.name || '–')) + '</b>' + (r.cls ? '<div class="small">' + esc(r.cls) + '</div>' : '') + '</td><td>' + esc(r.test) + (r.kind === 'ai' ? ' <span class="chip2 mute">AI</span>' : '') + '</td><td style="white-space:nowrap"><span class="chip2 ' + cls + '">' + r.pct + '%</span><div class="small">' + r.score + ' / ' + r.max + '</div></td><td class="small">' + esc(r.note || '') + (r.comment ? '<div style="margin-top:4px;color:var(--navy)">' + esc(r.comment) + '</div>' : '') + (r.typedSpeaking && r.typedSpeaking.length ? '<details style="margin-top:6px"><summary>Typed speaking answers (voice was not available)</summary>' + r.typedSpeaking.map(function (a) { return '<p style="margin:6px 0 0"><b>' + esc(a.q) + '</b><br>' + esc(a.text || '–') + '</p>'; }).join('') + '</details>' : '') + (/^ifr-/.test(r.key || '') && /speak/i.test(r.note || '') ? '<div style="margin-top:6px"><a href="#" data-sm="' + esc(r.key) + '">Enter speaking marks</a></div>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<div class="empty">No results yet. They appear here as soon as a student finishes a test.</div>';
    }
    view.innerHTML = '<section class="hero" style="padding-bottom:6px"><div class="eyebrow">Teachers</div><h1>Test results</h1><p class="lead">Every finished test, as soon as the student submits it: the Test Centres and the IF Test Centre. Results are also on each student\'s profile.</p></section>' +
      '<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:12px">' + (mine.length ? '<div class="tabs2" style="margin:0"><a href="#" data-f="mine" class="' + (f === 'mine' ? 'on' : '') + '">My classes</a><a href="#" data-f="all" class="' + (f === 'all' ? 'on' : '') + '">All students</a></div>' : '') +
      '<input class="inp" id="rq" placeholder="Search student, test or class" value="' + esc(q) + '" style="max-width:300px"></div><div id="rt"></div>';
    view.querySelectorAll('[data-f]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); vResults.f = f = a.dataset.f; view.querySelectorAll('[data-f]').forEach(function (b) { b.classList.toggle('on', b === a); }); draw(); }; });
    $('#rq').oninput = function () { vResults.q = q = this.value; draw(); };
    $('#rt').onclick = function (e) {
      var a = e.target.closest && e.target.closest('[data-sm]'); if (!a) return; e.preventDefault();
      var key = a.dataset.sm, box = a.parentNode;
      box.innerHTML = '<div class="small" style="margin-bottom:4px">Speaking, each task out of 10</div><div class="row" style="gap:6px;flex-wrap:wrap">' + [1, 2, 3].map(function (n) { return '<input class="inp smk" type="number" min="0" max="10" step="0.5" placeholder="Task ' + n + '" style="width:80px">'; }).join('') + '<button class="btn" type="button" id="smsave">Save</button></div>';
      box.querySelector('#smsave').onclick = async function () {
        var v = [].map.call(box.querySelectorAll('.smk'), function (x) { return x.value === '' ? null : +x.value; });
        if (v.some(function (x) { return x == null || x < 0 || x > 10; })) return toast('Enter all three marks, 0 to 10');
        try {
          var r = await fetch('/api/tests/marks', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ rid: key, marks: v }) }), j = await r.json();
          if (!r.ok) throw new Error(j.error || r.status);
          rows.forEach(function (x) { if (x.key === key) { x.score = j.score; x.pct = j.pct; x.note = j.note; } }); toast('Speaking marks saved'); draw();
        } catch (er) { toast('Could not save: ' + er.message); }
      };
    };
    draw();
  }


  /* ---------- student feedback: written here, approved by the director, shown on the homepage ---------- */
  async function vFeedback() {
    setNav('feedback'); if (!role()) return go('#/login');
    if (staff()) return go('#/admin/feedback');
    view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    var f = null; try { f = (await api('feedback')).feedback; } catch (e) {}
    var cls = ((ME.student && ME.student.classes) || [])[0] || ((ME.classes || [])[0] || {}).label || '';
    var rating = f ? f.rating : 5, st = f ? { pending: ['warn', 'Waiting for approval'], shown: ['ok', 'On the website'], hidden: ['mute', 'Not shown on the website'] }[f.status] : null;
    view.innerHTML = '<section class="hero" style="padding-bottom:6px"><div class="eyebrow">Your voice</div><h1>Feedback</h1><p class="lead">How are your lessons at IF Academy? Your words help other students choose — and help us get better. After the director reads it, your feedback can appear on our homepage with your first name and the first letter of your surname.</p></section>' +
      '<div class="panel wide fb-form">' + (st ? '<p><span class="chip2 ' + st[0] + '">' + st[1] + '</span> <span class="small">sent ' + when(f.editedAt || f.at) + '</span></p>' : '') +
      '<label class="f">Your rating</label><div class="fb-stars" id="fbs" role="radiogroup" aria-label="Rating">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" role="radio" data-n="' + n + '" aria-label="' + n + ' of 5">★</button>'; }).join('') + '</div>' +
      '<label class="f" for="fbc">Your course or class</label><input class="inp" id="fbc" maxlength="80" placeholder="e.g. IELTS Preparation, Starters, Business English" value="' + esc(f ? f.course : cls) + '">' +
      '<label class="f" for="fbt">Your feedback</label><textarea class="inp" id="fbt" rows="6" maxlength="800" placeholder="What do you like about the lessons, the teachers and the school? What has changed for you since you started?">' + esc(f ? f.text : '') + '</textarea><p class="hint"><span id="fbn">0</span> / 800 · at least 20 characters · English, Russian or Kazakh</p>' +
      '<label class="chk" style="display:flex;gap:8px;align-items:flex-start;margin:12px 0"><input type="checkbox" id="fbk"' + (f ? ' checked' : '') + '> <span>I agree that IF Academy may show this feedback on its website with my first name and the first letter of my surname.</span></label>' +
      '<div class="row"><button class="btn" id="fbsend">' + (f ? 'Save changes' : 'Send feedback') + '</button>' + (f ? '<button class="btn ghost" id="fbdel">Delete my feedback</button>' : '') + '</div>' +
      (f ? '<p class="hint">Changing your feedback sends it to the director again before it shows on the website.</p>' : '') + '</div>';
    var paint = function () { view.querySelectorAll('#fbs button').forEach(function (b) { var on = +b.dataset.n <= rating; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(+b.dataset.n === rating)); }); };
    view.querySelectorAll('#fbs button').forEach(function (b) { b.onclick = function () { rating = +b.dataset.n; paint(); }; }); paint();
    var cnt = function () { $('#fbn').textContent = $('#fbt').value.trim().length; }; $('#fbt').oninput = cnt; cnt();
    $('#fbsend').onclick = async function () {
      var text = $('#fbt').value.trim();
      if (text.length < 20) return toast('Please write a little more (at least 20 characters).');
      if (!$('#fbk').checked) return toast('Please tick the box to agree to show it on the website.');
      this.disabled = true;
      var lang = /[әғқңөұүһі]/i.test(text) ? 'kk' : /[а-яё]/i.test(text) ? 'ru' : 'en';
      try { await api('feedback', { method: 'POST', body: { rating: rating, course: $('#fbc').value, text: text, consent: true, lang: lang } }); toast('Thank you! The director will read it soon.'); vFeedback(); }
      catch (e) { this.disabled = false; toast('Could not send it. Please try again.'); }
    };
    if ($('#fbdel')) $('#fbdel').onclick = async function () { if (!(await ask('Delete your feedback?'))) return; try { await api('feedback', { method: 'DELETE' }); toast('Deleted.'); vFeedback(); } catch (e) { toast('Could not delete.'); } };
  }

  async function aFeedback(head) {
    view.innerHTML = head + '<p><span class="spin"></span> Loading feedback…</p>';
    var d; try { d = await api('admin/feedback'); } catch (e) { view.innerHTML = head + '<div class="empty">Could not load feedback.</div>'; return; }
    var L = d.feedback || [], f = aFeedback.f || 'pending';
    var n = function (k) { return L.filter(function (x) { return x.status === k; }).length; };
    var draw = function () {
      var list = L.filter(function (x) { return f === 'all' || x.status === f; });
      $('#fbl').innerHTML = list.length ? list.map(function (x) {
        var st = { pending: ['warn', 'Waiting'], shown: ['ok', 'On the website'], hidden: ['mute', 'Hidden'] }[x.status] || ['mute', x.status];
        return '<div class="fb-admin" data-id="' + x.id + '"><div class="fb-top"><b>' + esc(x.name) + '</b>' + (x.course ? ' · <span class="small">' + esc(x.course) + '</span>' : '') + ' <span class="fb-r">' + '★★★★★'.slice(0, x.rating) + '<i>' + '★★★★★'.slice(x.rating) + '</i></span> <span class="chip2 ' + st[0] + '">' + st[1] + '</span><span class="small" style="margin-left:auto">' + when(x.editedAt || x.at) + (x.studentId ? ' · <a href="#/student/' + esc(x.studentId) + '">student record</a>' : '') + '</span></div>' +
          '<p class="fb-text">“' + esc(x.text) + '”</p><div class="row">' +
          (x.status !== 'shown' ? '<button class="btn sm" data-a="shown">✓ Show on website</button>' : '') + (x.status !== 'hidden' ? '<button class="btn ghost sm" data-a="hidden">Hide</button>' : '') +
          '<button class="btn ghost sm" data-a="name">Edit name / course</button><button class="btn ghost sm" data-a="delete" style="color:#b42318">Delete</button></div></div>';
      }).join('') : '<div class="empty">' + (f === 'pending' ? 'Nothing waiting. New feedback from students appears here (you also get a Telegram message).' : 'No feedback here yet.') + '</div>';
      view.querySelectorAll('.fb-admin [data-a]').forEach(function (b) {
        b.onclick = async function () {
          var id = b.closest('.fb-admin').dataset.id, x = L.find(function (y) { return y.id === id; }), a = b.dataset.a, body;
          if (a === 'delete') { if (!(await ask('Delete this feedback for good?'))) return; body = { delete: true }; }
          else if (a === 'name') { var nm = window.prompt('Name shown on the website', x.name); if (nm == null) return; var co = window.prompt('Course shown on the website', x.course || ''); if (co == null) return; body = { name: nm, course: co }; }
          else body = { status: a };
          try { await api('admin/feedback/' + id, { method: 'POST', body: body }); toast(a === 'shown' ? 'Now on the website.' : a === 'hidden' ? 'Hidden.' : a === 'delete' ? 'Deleted.' : 'Saved.'); aFeedback(head); } catch (e) { toast('Could not save.'); }
        };
      });
    };
    view.innerHTML = head + '<div class="panel wide"><h2>Student feedback</h2><p class="sub">Students write feedback in their account (menu “Feedback”). Nothing appears on the homepage until you press “Show on website”.</p>' +
      '<div class="tabs2" style="margin:10px 0">' + [['pending', 'Waiting (' + n('pending') + ')'], ['shown', 'On the website (' + n('shown') + ')'], ['hidden', 'Hidden (' + n('hidden') + ')'], ['all', 'All (' + L.length + ')']].map(function (t) { return '<a href="#" data-f="' + t[0] + '" class="' + (f === t[0] ? 'on' : '') + '">' + t[1] + '</a>'; }).join('') + '</div><div id="fbl"></div></div>';
    view.insertAdjacentHTML('beforeend', '<div class="panel wide" id="resp"><h2>Exam results on the website</h2><p class="sub">Add a result only with the student’s permission. First name only, e.g. Anzhelika · IELTS · 7.5.</p><div id="resl"><span class="spin"></span></div><div class="row" style="margin-top:10px"><button class="btn sm" id="resadd">+ Add a result</button></div></div>');
    var resDraw = async function () {
      var R = []; try { R = (await api('admin/results')).results || []; } catch (e) { $('#resl').innerHTML = '<div class="empty">Could not load results.</div>'; return; }
      $('#resl').innerHTML = R.length ? R.map(function (r) { return '<div class="fb-admin" data-id="' + r.id + '"><div class="fb-top"><b>' + esc(r.name) + '</b> · ' + esc(r.exam) + ' <b>' + esc(r.score) + '</b> <button class="btn ghost sm" data-rdel style="color:#b42318;margin-left:auto">Remove</button></div></div>'; }).join('') : '<div class="empty">No results on the website yet.</div>';
      view.querySelectorAll('[data-rdel]').forEach(function (b) { b.onclick = async function () { if (!(await ask('Remove this result from the website?'))) return; try { await api('admin/results', { method: 'POST', body: { id: b.closest('.fb-admin').dataset.id, delete: true } }); toast('Removed.'); resDraw(); } catch (e) { toast('Could not save.'); } }; });
    };
    $('#resadd').onclick = async function () {
      var nm = window.prompt('First name shown on the website'); if (!nm) return; var ex = window.prompt('Exam', 'IELTS'); if (ex == null) return; var sc = window.prompt('Score or band, e.g. 7.5'); if (!sc) return;
      try { await api('admin/results', { method: 'POST', body: { name: nm, exam: ex, score: sc } }); toast('Now on the website.'); resDraw(); } catch (e) { toast('Could not save.'); }
    };
    resDraw();
    view.querySelectorAll('[data-f]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); aFeedback.f = f = a.dataset.f; view.querySelectorAll('[data-f]').forEach(function (b) { b.classList.toggle('on', b === a); }); draw(); }; });
    draw();
  }

  /* ---------- router ---------- */
  /* a slide's coursebook audio and video on a phone (QR code in the lesson player): #/play/<lesson>/<slide> */
  /* bb [at, n]: n Grammar/Vocabulary Bank slides were put in at slide at (12 Dec 2026); audio.json keeps the old slide numbers */
  /* signed links for the lesson's audio and video (12 Dec 2026): inside the Telegram Mini App the sign-in travels in a
     header that <audio> and <video> cannot send, so they get links that work for 6 hours */
  async function signMedia(A, all) {   // all: also "no", the clips this person may not play now (lib/clips.mjs)
    var keys = []; Object.keys(A || {}).forEach(function (k) { (A[k] || []).forEach(function (a) { if (a && a.f && keys.indexOf(a.f) < 0) keys.push(a.f); }); });
    if (!keys.length) return {};
    try { var r = await api('media-sign', { method: 'POST', body: { keys: keys } }); var S = (r && r.s) || {}; if (all) S.no = r.no;
      else if (r && r.gone && r.gone.length) Object.keys(A).forEach(function (k) { A[k] = A[k].filter(function (a) { return r.gone.indexOf(a.f) < 0; }); if (!A[k].length) delete A[k]; });   // a clip that is not on the site gets no button
      return S; } catch (e) { return {}; }
  }
  function mediaSrc(f, v, SG) { return '/api/school/media/' + esc(f) + '?v=' + esc(v) + (SG && SG[f] ? '&s=' + esc(SG[f]) : ''); }
  function audShift(A, d) {
    if (d && A && d.hide) { var h = {}; Object.keys(A).forEach(function (k) { if (d.hide.indexOf(+k) < 0) h[k] = A[k]; }); A = h; }   // hidden slides (IF AI listening) play nothing
    if (!d || !A || (!d.bb && !d.cut)) return A; var o = {}, cut = d.cut || [];
    // cut: slides taken out of the deck after its audio was mapped (12 Dec 2026), in the numbers audio.json uses
    Object.keys(A).forEach(function (k) {
      if (k === '*') { o[k] = A[k]; return; }
      var n = +k; if (cut.indexOf(n) >= 0) return;
      n -= cut.filter(function (c) { return c < n; }).length;
      if (d.bb && n >= d.bb[0]) n += d.bb[1];
      o[String(n)] = A[k];
    });
    return o;
  }
  async function vPlay(id, sn) {
    view.innerHTML = '<div class="empty" style="margin-top:30px">Loading…</div>';
    var d = ((await lessonsIndex()).decks || []).filter(function (x) { return x.id === id; })[0];
    var A = null; try { var r = await fetch(d && d.pa ? '/lessons/' + id + '/audio.json?v=' + (d.av || d.v) : '/api/school/media/lessons/' + id + '/audio' + (d && d.ak ? '-' + d.ak : '') + '.json?v=' + (d ? d.av || d.v : '')); if (r.status === 403) A = 403; else if (r.ok) A = audShift(await r.json(), d); } catch (e) {}
    var SG = A && A !== 403 ? await signMedia(A) : {};
    if (A === 403) { view.innerHTML = '<div class="empty" style="margin-top:30px">This audio is for IF Academy students and teachers. Please sign in with your school account.</div>'; return; }
    if (!d || !A) { view.innerHTML = '<div class="empty" style="margin-top:30px">No audio found for this lesson. <a href="#/">Back</a></div>'; return; }
    var keys = Object.keys(A).filter(function (k) { return k !== '*'; }).map(Number).sort(function (a, b) { return a - b; }), here = +sn || keys[0], seen = {};
    var item = function (a) { var src = mediaSrc(a.f, d.v, SG); return '<div class="play-it"><b>' + (a.v ? '🎬 ' : '🎧 ') + esc(a.l || (a.v ? 'Video ' : 'Track ') + a.t) + '</b>' + (a.v ? '<video controls playsinline preload="metadata" src="' + src + '"></video>' : '<audio controls preload="none" src="' + src + '"></audio>') + '</div>'; };
    var bk = bookOf(d.book), mine = (A[here] || []).filter(function (a) { if (seen[a.f]) return false; seen[a.f] = 1; return true; });
    if (!mine.length && A['*']) mine = A['*'].filter(function (a) { if (seen[a.f]) return false; seen[a.f] = 1; return true; });
    var rest = []; keys.concat(A['*'] ? ['*'] : []).forEach(function (k) { if (k === here) return; A[k].forEach(function (a) { if (!seen[a.f]) { seen[a.f] = 1; rest.push(a); } }); });
    view.innerHTML = '<div class="play"><small>' + esc(bk ? bk.title : '') + ' · ' + esc(d.unit) + '</small><h2>' + esc(d.title) + '</h2>' + mine.map(item).join('') +
      (rest.length ? '<details' + (mine.length ? '' : ' open') + '><summary>All audio and video of this lesson (' + rest.length + ')</summary>' + rest.map(item).join('') + '</details>' : '') + '</div>';
  }
  /* what me/books.js (IF Library) uses from this page */
  window.IFME = { api: api, view: view, esc: esc, toast: toast, modal: modal, closeModal: closeModal, setNav: setNav, go: go, bname: function (b) { var x = bookOf(b); return x ? String(x.title).replace(/\s*\(.*\)$/, '') : b; } };
  async function route() {
    closeModal(); window.scrollTo(0, 0); flushPos();
    // "#/login?next=/app/" or "#/register?next=…": remember where to go after signing in, then drop the query
    var hq = location.hash.split('?');
    if (hq.length > 1) { try { var nx = new URLSearchParams(hq.slice(1).join('?')).get('next'); if (nx && /^\/(?![\/\\])/.test(nx)) sessionStorage.setItem('if.next', nx); } catch (e) {} history.replaceState(null, '', location.pathname + location.search + hq[0]); }
    var parts = hq[0].replace(/^#\/?/, '').split('/');
    hideRec(); if (parts[0] !== 'room') leaveRoom();
    sxWorkspace(parts);
    try {
      switch (parts[0]) {
        case '': return vProfile();
        case 'login': return USER && role() ? go('#/') : vLogin();
        case 'register': return USER && role() ? go(parts[1] === 'teacher' ? '#/upgrade' : '#/') : vRegister(false, parts[1]);
        case 'staff': if (parts[1] && USER && role()) return vStaff(parts[1]);   // a staff member's page (Admin → Hours)
          return USER && role() ? go('#/') : vRegister(true);   // staff registration
        case 'activate': return vActivate();
        case 'forgot': return vForgot();
        case 'reset': return vReset();
        case 'classes': return vClasses();
        case 'calendar': return vCalendar(parts[1]);
        case 'class': return vClass(parts[1]);
        case 'student': return vStudent(parts[1]);
        case 'activity': return vActivity(parts[1]);
        case 'admin': return vAdmin(parts[1]);
        case 'classroom': return vClassroom(parts[1]);
        case 'books': return role() && window.IFBooks ? window.IFBooks.view(parts[1], parts[2]) : go('#/');   // IF Library: PDF coursebooks (me/books.js)
        case 'present': return vPresent(parts[1], parts[2]);
        case 'play': return vPlay(parts[1], parts[2]);
        case 'room': return vRoom(parts[1], parts[2]);
        case 'assistant': return vAssistant();
        case 'upgrade': return vUpgrade();
        case 'materials': return vMaterials(parts[1]);
        case 'results': return vResults();
        case 'feedback': return vFeedback();
        case 'teacher': return vTeacher(parts[1]);
        case 'teachers': return vTeachers(parts[1]);
        default: return go('#/');
      }
    } catch (e) { console.error(e); view.innerHTML = '<div class="empty" style="margin-top:30px">Something went wrong loading this page. <a href="#/">Back</a></div>'; }
  }
  async function boot() {
    var hash = location.hash;
    if (/recovery_token=/.test(hash)) { RECOVERY = new URLSearchParams(hash.replace(/^#/, '')).get('recovery_token'); history.replaceState(null, '', location.pathname + '#/reset'); }
    else if (/(confirmation_token|access_token|invite_token|email_change_token)=/.test(hash)) {
      try { await ID.handleAuthCallback(); toast('Email confirmed'); } catch (e) { toast('That link has expired. Please sign in.'); }
      history.replaceState(null, '', location.pathname + '#/');
    }
    await loadMe();
    if (USER && !role()) { var p = lsGet('if.pending'); if (p && p.code) { try { await api('activate', { method: 'POST', body: p }); lsSet('if.pending', null); await loadMe(); } catch (e) {} } }
    if (!USER && /^#\/play\//.test(location.hash)) history.replaceState(null, '', location.pathname + '#/login?next=' + encodeURIComponent('/me/' + location.hash));   // a QR code from a lesson: sign in, then play
    else if (!USER && !/^#\/(login|register|staff|forgot|reset)/.test(location.hash)) history.replaceState(null, '', location.pathname + '#/login');
    header(); window.addEventListener('hashchange', route); route();
  }
  boot();
})();
