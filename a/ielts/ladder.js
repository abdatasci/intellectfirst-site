/* IF IELTS: the student's account card and band ladder (lowest band on the left, 9.0 on the right), shared by the
   IELTS Centre (Progress page) and the IF IELTS app. window.IFLadder.compute(attempts, profile) works out the latest
   band in each skill and an overall band; IFLadder.html(data, opts) draws the card. Director, 3 Dec 2026: "student
   progress should be shown from lowest to 9.0". */
(function () {
  var SK = [['listening', 'Listening', 'L', '#2E7D6B'], ['reading', 'Reading', 'R', '#3A6EA5'], ['writing', 'Writing', 'W', '#B5552B'], ['speaking', 'Speaking', 'S', '#7A4FA0']];
  var NAMES = { 9: 'Expert', 8: 'Very good', 7: 'Good', 6: 'Competent', 5: 'Modest', 4: 'Limited', 3: 'Extremely limited', 2: 'Intermittent', 1: 'Non-user', 0: 'Not yet tested' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function half(x) { return Math.round(x * 2) / 2; }
  function b(x) { return typeof x === 'number' ? (x % 1 ? x.toFixed(1) : x + '.0') : '–'; }
  function css() {
    if (document.getElementById('ifl-css')) return;
    var s = document.createElement('style'); s.id = 'ifl-css';
    s.textContent = '.ifl{border-radius:22px;overflow:hidden;background:#fff;box-shadow:0 10px 30px rgba(11,37,69,.12);border:1px solid rgba(11,37,69,.08);margin:14px 0;font-family:inherit;color:#0B2545}' +
      '.ifl-top{background:linear-gradient(135deg,#0B2545,#13315C);color:#fff;padding:22px 22px 22px;display:flex;gap:22px;align-items:center}' +
      '.ifl-av{width:58px;height:58px;border-radius:16px;background:rgba(255,255,255,.12);display:grid;place-items:center;font-size:24px;font-weight:800;color:#E3C77E;flex:none}' +
      '.ifl-top small{display:block;letter-spacing:.14em;font-size:11px;color:#E3C77E;font-weight:700}' +
      '.ifl-top h3{margin:2px 0 0;font-size:22px;color:#fff;line-height:1.15;word-break:break-word}.ifl-top .em{font-size:13px;opacity:.8;word-break:break-all}' +
      '.ifl-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.ifl-chip{border-radius:99px;padding:5px 12px;font-size:13px;font-weight:700;background:rgba(255,255,255,.14);color:#fff}.ifl-chip.g{background:#E3C77E;color:#0B2545}' +
      '.ifl-body{padding:18px 20px 20px}.ifl-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}.ifl-h b{font-size:15px}.ifl-big{font-family:Fraunces,Georgia,serif;font-size:44px;font-weight:600;line-height:1}.ifl-big small{font-family:inherit;font-size:14px;color:#5b6b80;margin-left:6px;font-weight:600}' +
      '.ifl-track{position:relative;height:106px;margin:18px 6px 4px}' +
      '.ifl-rail{position:absolute;left:0;right:0;top:52px;height:14px;border-radius:99px;background:#E9EEF5;overflow:hidden}.ifl-fill{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:linear-gradient(90deg,#C94A3A,#E3A33B 45%,#2E9B6E)}' +
      '.ifl-tk{position:absolute;top:70px;transform:translateX(-50%);font-size:12px;color:#7a889a;font-weight:700}.ifl-tk i{display:block;width:1px;height:6px;background:#c3ccd8;margin:0 auto 3px}' +
      '.ifl-me{position:absolute;top:8px;transform:translateX(-50%);text-align:center}.ifl-me span{display:block;background:#0B2545;color:#fff;font-weight:800;border-radius:10px;padding:4px 9px;font-size:14px;white-space:nowrap}.ifl-me i{display:block;width:2px;height:20px;background:#0B2545;margin:0 auto}' +
      '.ifl-tg{position:absolute;top:44px;transform:translateX(-50%);text-align:center}.ifl-tg i{display:block;width:3px;height:30px;background:#E3C77E;margin:0 auto;border-radius:2px}.ifl-tg span{display:block;font-size:11px;font-weight:800;color:#8a6d1f;white-space:nowrap;margin-top:22px}' +
      '.ifl-dot{position:absolute;top:92px;transform:translateX(-50%);width:22px;height:22px;border-radius:50%;color:#fff;font-size:11px;font-weight:800;display:grid;place-items:center;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.2)}' +
      '.ifl-ends{display:flex;justify-content:space-between;font-size:12px;color:#7a889a;margin:0 0 10px}' +
      '.ifl-skills{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:6px}.ifl-sk{border-radius:14px;background:#F5F7FB;padding:10px 8px;text-align:center}.ifl-sk span{display:block;font-size:12px;color:#5b6b80;font-weight:700}.ifl-sk b{font-family:Fraunces,Georgia,serif;font-size:24px}' +
      '.ifl-sk .bar{height:5px;border-radius:99px;background:#E2E8F0;margin-top:6px;overflow:hidden}.ifl-sk .bar i{display:block;height:100%}' +
      '.ifl-tip{margin:14px 0 0;padding:12px 14px;border-radius:14px;background:#FBF6E8;font-size:14px;line-height:1.45}' +
      '.ifl-rows{margin-top:14px;border-top:1px solid #EEF1F6}.ifl-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #EEF1F6}.ifl-row .k{flex:1;min-width:0}.ifl-row .k small{display:block;color:#7a889a;font-size:12px;font-weight:700}.ifl-row .k b{font-size:15px}' +
      '.ifl-row select,.ifl-row input{border:1px solid #d5dce6;border-radius:10px;padding:8px 10px;font:inherit;font-size:14px;background:#fff;max-width:170px}' +
      '.ifl-cta{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}' +
      '.ifl-top .ifai{margin:12px 28px 12px 18px}@media(max-width:620px){.ifl-top{flex-direction:column;align-items:flex-start;gap:16px}.ifl-top .ifai{margin:16px 0 10px 18px}}' +
      '@media(max-width:520px){.ifl-skills{grid-template-columns:repeat(2,1fr)}.ifl-big{font-size:38px}.ifl-tk{font-size:11px}}';
    document.head.appendChild(s);
  }

  /** Latest band per skill and an overall band from the student's attempts (IELTS Centre index rows). */
  function compute(attempts, profile) {
    attempts = (attempts || []).filter(function (a) { return typeof a.band === 'number'; }).slice().sort(function (x, y) { return String(x.at).localeCompare(String(y.at)); });
    var last = function (f) { var l = attempts.filter(f); return l.length ? l[l.length - 1] : null; };
    var sk = {};
    // assessed results only (4 Dec 2026): complete skill tests, not practice. Writing = the 60-minute paper (Task 1 + 2 × Task 2).
    ['listening', 'reading'].forEach(function (k) { var a = last(function (a) { return a.skill === k && a.mock; }); sk[k] = a ? a.band : null; });
    var wm = last(function (a) { return (!a.skill || a.skill === 'writing') && a.mock; });
    if (wm) { var pr = attempts.filter(function (a) { return a.mock === wm.mock; }), t1 = pr.filter(function (a) { return a.part === 1; })[0], t2 = pr.filter(function (a) { return a.part === 2; })[0]; sk.writing = t1 && t2 ? half((t1.band + 2 * t2.band) / 3) : wm.band; } else sk.writing = null;
    var sp = last(function (a) { return a.skill === 'speaking' && a.part === 0; });
    sk.speaking = sp ? sp.band : null;
    var full = ((profile && profile.full) || []).filter(function (x) { return x.status !== 'in_progress'; }).slice().sort(function (x, y) { return String(x.at).localeCompare(String(y.at)); });
    var lf = full.length ? full[full.length - 1] : null;
    var have = SK.map(function (s) { return sk[s[0]]; }).filter(function (x) { return typeof x === 'number'; });
    // a skill profile only gives an overall estimate when all four skills have a test result; it is never called a mock result
    var est = have.length === 4 ? half(have.reduce(function (a, x) { return a + x; }, 0) / 4) : null;
    var overall = lf && typeof lf.overall === 'number' ? lf.overall : est;
    var g = (profile && profile.goal) || {};
    var wk = Date.now() - 7 * 864e5, week = attempts.filter(function (a) { return Date.parse(a.at) > wk; }).length;
    return { week: week, skills: sk, overall: overall, fromFull: !!(lf && typeof lf.overall === 'number'), skillsDone: have.length, target: typeof g.target === 'number' ? g.target : null, goal: g, full: full };
  }

  /** Small progress alerts that pop out of the app icon: band change since the last full exam, distance to target, work this week. */
  function alerts(d) {
    var a = [], f = d.full.filter(function (x) { return typeof x.overall === 'number'; });
    // only a change of a whole band between full mocks is shown: half a band up or down is normal variation
    if (f.length >= 2) { var ch = f[f.length - 1].overall - f[f.length - 2].overall; if (Math.abs(ch) >= 1) a.push((ch > 0 ? '▲ +' : '▼ −') + b(Math.abs(ch)) + ' band'); }
    if (d.overall != null && d.target != null) a.push(d.overall >= d.target ? '🎯 Target reached' : '🎯 ' + b(d.target - d.overall) + ' to go');
    else if (d.overall == null) a.push('🎓 Start a mock');
    if (d.week) a.push('✍️ ' + d.week + ' this week');
    return a;
  }
  function pos(x) { return Math.max(0, Math.min(100, x / 9 * 100)); }
  function html(d, opts) {
    css(); opts = opts || {};
    var name = opts.name || 'Student', email = opts.email || '', tgt = d.target, cur = d.overall;
    var weak = SK.filter(function (s) { return typeof d.skills[s[0]] === 'number'; }).sort(function (x, y) { return d.skills[x[0]] - d.skills[y[0]]; })[0];
    var tip;
    if (cur == null) tip = d.skillsDone ? 'Your skill profile so far: ' + d.skillsDone + ' of 4 skills tested. Take a test in the other skill' + (d.skillsDone === 3 ? '' : 's') + ', or a full mock exam, to get an overall estimate.' : 'Complete your first assessment to establish your starting point: a Listening or Reading test is a good diagnostic.';
    else if (tgt != null && cur >= tgt) tip = '🎉 You are at your target of <b>' + b(tgt) + '</b>. Keep it steady with a full mock exam every two weeks, or raise your target.';
    else tip = (tgt != null ? '<b>' + b(Math.max(0, tgt - cur)) + '</b> to go to reach <b>' + b(tgt) + '</b>. ' : '') + (weak ? 'Your lowest skill is <b>' + weak[1] + ' (' + b(d.skills[weak[0]]) + ')</b>: half a band there lifts your overall the fastest.' : '') + ' Half a band up or down between two tests is normal; look at the trend over several tests.';
    var ticks = ''; for (var i = 0; i <= 9; i++) ticks += '<span class="ifl-tk" style="left:' + pos(i) + '%"><i></i>' + i + '</span>';
    var dots = SK.map(function (s, k) { var v = d.skills[s[0]]; return typeof v === 'number' ? '<span class="ifl-dot" title="' + s[1] + ' ' + b(v) + '" style="left:calc(' + pos(v) + '% + ' + ((k - 1.5) * 6) + 'px);background:' + s[3] + '">' + s[2] + '</span>' : ''; }).join('');
    var rows = '';
    if (opts.edit) {
      var g = d.goal || {}, sel = function (id, list, v) { return '<select data-goal="' + id + '">' + list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v == null ? '' : v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
      var bands = [['', 'Choose']]; for (var x = 4; x <= 9; x += 0.5) bands.push([x, b(x)]);
      rows = '<div class="ifl-rows">' +
        '<div class="ifl-row"><div class="k"><small>Target IELTS band</small><b>' + (tgt != null ? b(tgt) : 'Not set') + '</b></div>' + sel('target', bands, tgt) + '</div>' +
        '<div class="ifl-row"><div class="k"><small>Exam date</small><b>' + (g.date ? esc(g.date) + (opts.daysTo != null ? ' · ' + opts.daysTo + ' days left' : '') : 'Not booked yet') + '</b></div><input type="date" data-goal="date" value="' + esc(g.date || '') + '"></div>' +
        '<div class="ifl-row"><div class="k"><small>Daily study time</small><b>' + esc(g.daily || 'Not set') + '</b></div>' + sel('daily', [['', 'Choose'], ['15 minutes', '15 minutes'], ['30 minutes', '30 minutes'], ['1 hour', '1 hour'], ['2+ hours', '2+ hours']], g.daily) + '</div>' +
        '<div class="ifl-row"><div class="k"><small>IELTS format</small><b>' + esc(g.format || 'Academic') + '</b></div>' + sel('format', [['Academic', 'Academic'], ['General Training', 'General Training']], g.format || 'Academic') + '</div></div>';
    }
    return '<div class="ifl">' +
      '<div class="ifl-top">' + (window.IFAppIcon ? IFAppIcon.html(opts.icon || 'ielts-centre', alerts(d), 124) : '<div class="ifl-av">' + esc((name.trim()[0] || 'S').toUpperCase()) + '</div>') + '<div style="min-width:0"><small>YOUR ACCOUNT</small><h3>' + esc(name) + '</h3>' + (email ? '<div class="em">' + esc(email) + '</div>' : '') +
      '<div class="ifl-chips">' + (tgt != null ? '<span class="ifl-chip g">🎯 Target ' + b(tgt) + '</span>' : '<a class="ifl-chip g" style="text-decoration:none" href="' + (opts.goalHref || '#/progress') + '">🎯 Set your target band and exam date</a>') + (opts.access ? '<span class="ifl-chip">' + esc(opts.access) + '</span>' : '') + (d.full.length ? '<span class="ifl-chip">' + d.full.length + ' full mock' + (d.full.length > 1 ? 's' : '') + '</span>' : '') + '</div></div></div>' +
      '<div class="ifl-body"><div class="ifl-h"><div><b>Your band journey</b><div style="font-size:13px;color:#5b6b80">' + (cur == null ? (d.skillsDone ? 'Skill profile · ' + d.skillsDone + ' of 4 skills tested' : 'Complete your first assessment to establish your starting point.') : (d.fromFull ? 'Latest full mock exam' : 'Skill profile from 4 separate skill tests (not a full mock)') + ' · ' + NAMES[Math.floor(cur)] + ' user') + '</div></div><div class="ifl-big">' + b(cur) + '<small>/ 9.0</small></div></div>' +
      '<div class="ifl-track"><div class="ifl-rail"><div class="ifl-fill" style="width:' + (cur == null ? 0 : pos(cur)) + '%"></div></div>' + ticks +
      (tgt != null ? '<div class="ifl-tg" style="left:' + pos(tgt) + '%"><i></i><span>🎯 ' + b(tgt) + '</span></div>' : '') +
      (cur != null ? '<div class="ifl-me" style="left:' + pos(cur) + '%"><span>You ' + b(cur) + '</span><i></i></div>' : '') + '</div>' +
      '<div class="ifl-ends"><span>Lowest</span><span>9.0 Expert</span></div>' +
      '<div class="ifl-skills">' + SK.map(function (s) { var v = d.skills[s[0]]; return '<div class="ifl-sk"><span>' + s[1] + ' · latest test</span><b>' + b(v) + '</b><div class="bar"><i style="width:' + (typeof v === 'number' ? pos(v) : 0) + '%;background:' + s[3] + '"></i></div></div>'; }).join('') + '</div>' +
      '<p class="ifl-tip">' + tip + '</p>' + rows + (opts.cta || '') + '</div></div>';
  }
  window.IFLadder = { compute: compute, html: html, half: half, band: b };
})();
