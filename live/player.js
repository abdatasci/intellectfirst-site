/* IF Live — player (phone) */
(function () {
  'use strict';
  var L = window.LIVE, $ = L.$, esc = L.esc, view = $('#view');
  var qsp = new URLSearchParams(location.search);
  var S = { pin: (qsp.get('pin') || '').replace(/\D/g, ''), name: '', pid: null, uid: null, bus: null, st: null, answered: {}, team: -1, race: null };

  function show(h) { vWait.h = ''; view.innerHTML = h; document.body.classList.toggle('treasure', !!(S.st && S.st.mode === 'gold')); document.body.classList.toggle('heist', !!(S.st && S.st.mode === 'cash')); }
  function flash(ok) { var f = $('#flash'); f.className = 'flash ' + (ok ? 'ok' : 'no'); clearTimeout(flash.t); flash.t = setTimeout(function () { f.className = 'flash'; }, 380); }
  function meChip() { var m = $('#me'), M = L.mode(S.st && S.st.mode); m.hidden = !S.name; m.innerHTML = esc(S.name) + (S.st && S.st.you && S.st.you[S.pid] ? ' · <span class="score-chip">' + (M.power ? L.fmtN(S.st.you[S.pid][0]) + ' ' + M.cur : S.st.you[S.pid][0]) + '</span>' : ''); }
  function toast(text, kind) {
    var t = document.createElement('div'); t.className = 'toast ' + (kind || ''); t.textContent = text; document.body.appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, 3200); setTimeout(function () { t.remove(); }, 3800);
  }
  function myScore() { var y = S.st && S.st.you && S.st.you[S.pid]; return y ? y[0] : 0; }

  /* ---------- join ---------- */
  async function prefill() {
    try { var r = await fetch('/api/school/me', { credentials: 'same-origin' }); if (r.ok) { var d = await r.json(); var n = d.profile && d.profile.name; if (n) return String(n).split(/\s+/).slice(0, 2).join(' '); } } catch (e) {}
    return (L.ls.get('live.name') || '');
  }
  /* Teachers land here too (the bot's mini app and IF App open this page): show them the way to the host screen. */
  var STAFF = null;
  function teachBar() {
    var put = function () {
      var j = view.querySelector('.join'); if (!STAFF || !j || j.querySelector('.teachbar')) return;
      var a = document.createElement('a'); a.className = 'teachbar'; a.href = '/live/host/'; a.target = '_top';
      a.innerHTML = '<span class="ti">👩‍🏫</span><span><b>Teacher? Start a class game</b><small>Choose your group and its course: the coursebook or General English</small></span><span class="tg">→</span>';
      j.insertBefore(a, j.firstChild);
    };
    if (STAFF != null) return put();
    try { STAFF = sessionStorage.getItem('live.staff') === '1' ? true : null; } catch (e) {}
    if (STAFF) put();
    if (L.local) return;
    L.api('status').then(function (d) { STAFF = !!d.staff; try { sessionStorage.setItem('live.staff', STAFF ? '1' : '0'); } catch (e) {} put(); }).catch(function () {});
  }
  async function vJoin(err) {
    var name = S.name || await prefill();
    show('<form class="join" id="f" novalidate><h1>Join a game</h1><p>Type the PIN from the host\'s screen, or scan the QR code with your camera.</p>' +
      '<label for="pin">Game PIN</label><input class="field pin" id="pin" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000000" value="' + esc(S.pin) + '" aria-label="Game PIN">' +
      '<label for="nm">Your name</label><input class="field" id="nm" maxlength="24" autocomplete="given-name" placeholder="Your name" value="' + esc(name) + '" aria-label="Your name">' +
      '<button class="btn big" type="submit">Join</button><div class="err" id="err" role="alert">' + esc(err || '') + '</div>' +
      '<div class="nopin"><p>No PIN?</p><button type="button" class="btn ghost" id="solo">Practise on my own</button></div></form>');
    $('#solo').onclick = vPractice; teachBar();
    $(S.pin ? '#nm' : '#pin').focus();
    $('#f').onsubmit = function (e) { e.preventDefault(); join($('#pin').value.replace(/\D/g, ''), $('#nm').value.trim()); };
  }
  async function join(pin, name) {
    var err = $('#err');
    if (pin.length !== 6) { err.textContent = 'The PIN has 6 digits.'; return; }
    if (name.length < 2) { err.textContent = 'Please type your name.'; return; }
    err.textContent = 'Joining…';
    var saved = L.ls.get('live.p.' + pin);
    try {
      var r = L.local ? { pid: saved || 'p-' + Math.random().toString(36).slice(2, 10), token: null, account: null } : await L.api('join', { pin: pin, pid: saved });
      if (r.mode === 'mafia' || r.mode === 'mystery') { location.replace('/live/' + r.mode + '/?pin=' + pin); return; }   // Mafia Live and Mystery Live have their own phone screens
      S.pin = pin; S.name = name; S.pid = r.pid; S.uid = r.account && r.account.uid;
      L.ls.set('live.p.' + pin, r.pid); L.ls.set('live.name', name); L.ls.set('live.last', pin + '|' + Date.now());
      var first = r.token;
      S.bus = await L.connect({ pin: pin, clientId: r.pid, token: async function () { if (first) { var t = first; first = null; return t; } return (await L.api('join', { pin: pin, pid: S.pid })).token; } });
      S.bus.sub('h', onHost); S.bus.onState(onNet);
      hello();
      history.replaceState(null, '', '?pin=' + pin + (L.local ? '&bus=local' : ''));
      meChip(); vWait();
    } catch (e) {
      if (e.code === 'room') { L.ls.set('live.last', ''); var pi = $('#pin'); if (pi && pi.value === pin) { pi.value = ''; S.pin = ''; } }
      err.textContent = e.code === 'room' ? 'No game with this PIN is open. Check the number.' : e.code === 'not-configured' ? 'Live games are not switched on yet. Tell your teacher.' : 'Could not join. Check your internet and try again.';
    }
  }
  function hello() { S.bus.pub('p', 'join', { pid: S.pid, name: S.name, uid: S.uid || null }); }
  setInterval(function () { if (S.bus && S.pid && S.st && S.st.phase !== 'end') S.bus.pub('p', 'hb', { pid: S.pid }); }, 5000);   // "still here"

  setInterval(function () { if (S.bus && (!S.st || !S.st.roster || !S.st.roster[S.pid])) hello(); }, 4000);

  /* ---------- host messages ---------- */
  /* A race belongs to the phone and to the teacher's screen. The phone keeps a copy, so that loading the page again continues the race;
     the teacher's list (d.had) helps when the copy is missing, for example on another phone. The one with more answers is right. */
  function raceKey() { return 'live.r.' + S.pin; }
  function raceKeep() { var R = S.race; if (R) L.ls.set(raceKey(), { id: R.id, order: R.order, i: R.i, s: R.s, ok: R.ok, n: R.n, streak: R.streak, lock: R.lock }); }
  /* everybody gets the same questions in blocks of six; inside a block each phone has its own order, so neighbours see different questions */
  function raceOrder(seed, n, round) {
    var all = []; for (var i = 0; i < n; i++) all.push(i);
    return seed && window.IFBank ? IFBank.order(n, seed + '|' + round, S.pid, 6) : L.shuffle(all);
  }
  function raceStart(d) {
    var R = S.race, fresh = !R || R.id !== d.id, had = d.had && d.had[S.pid], kept = fresh ? L.ls.get(raceKey()) : null;
    if (fresh) {
      R = S.race = { id: d.id, qs: d.qs, salt: d.salt, seed: d.seed, order: raceOrder(d.seed, d.qs.length, 0), i: 0, s: 0, ok: 0, n: 0, streak: 0, lock: 0 };
      if (kept && kept.id === d.id && Array.isArray(kept.order) && kept.order.length === d.qs.length) ['order', 'i', 's', 'ok', 'n', 'streak', 'lock'].forEach(function (k) { R[k] = kept[k]; });
    }
    if (had && had[2] > R.n) { R.s = had[0]; R.ok = had[1]; R.n = had[2]; R.streak = had[3] || 0; if (R.seed) { R.order = raceOrder(R.seed, R.qs.length, Math.floor(R.n / R.qs.length)); R.i = R.n % R.qs.length; } raceKeep(); return true; }   // the same place in the same order: nothing is asked again
    return fresh;
  }
  function raceSend() { var R = S.race; R.sent = Date.now(); raceKeep(); S.bus.pub('p', 'race', { pid: S.pid, s: R.s, ok: R.ok, n: R.n }); }
  /* the teacher's screen shows another score than this phone: a message was lost, or one of them was away */
  function raceCheck() {
    var R = S.race, y = (S.st.you || {})[S.pid]; if (!R || !y || L.mode(S.st.mode).power || y[0] === Math.min(R.s, 100000) || Date.now() - (R.sent || 0) < 2500) return;
    if (R.n) raceSend(); else { R.sent = Date.now(); S.bus.pub('p', 'need', { pid: S.pid }); }
  }
  function onHost(name, d) {
    if (name === 'qs') { if (raceStart(d) && S.st && S.st.phase === 'race' && !S.busy) vPlay(); return; }   // nothing new for this phone (the questions were sent for a classmate): its question stays on the screen
    if (name === 'ev') return onEvent(d);
    if (name !== 'st') return;
    var prev = S.st; S.st = d; d.at = Date.now(); if (NET.down) onNet('connected');   // a message from the host: this phone is back
    if (d.roster && d.roster[S.pid]) S.team = d.roster[S.pid][1];
    meChip();
    if (d.phase === 'lobby') return vWait();
    if (d.phase === 'q') { if (!prev || prev.phase !== 'q' || prev.i !== d.i) return vQuestion(); if (d.got && S.answered[d.i] != null && d.got.indexOf(S.pid) < 0 && Date.now() - S.sent > 2500) ansSend(d.i); return; }
    if (d.phase === 'reveal' || d.phase === 'board') return vResult();
    if (d.phase === 'race') { if (!S.race) { S.bus.pub('p', 'need', { pid: S.pid }); return vWait('Get ready…'); } if (!prev || prev.phase !== 'race') vPlay(); else raceTop(); raceCheck(); return; }
    if (d.phase === 'match') return vMatch(prev);
    if (d.phase === 'end') { L.ls.set(raceKey(), null); S.busy = false; return vEnd(); }
  }
  function teamTag() { var t = S.team; return t >= 0 && S.st && S.st.teams && S.st.teams.length ? '<div class="teamtag" style="background:' + L.HEX[t] + '">' + esc(S.st.teams[t]) + '</div>' : ''; }
  /* the waiting room: who is here, who is ready. "I'm ready" only tells the host; the host starts when they like. */
  function vWait(msg) {
    var d = S.st || {}, me = d.roster && d.roster[S.pid], rd = d.ready || [], lobby = me && d.phase === 'lobby' && !msg;
    var ids = lobby ? Object.keys(d.roster).sort(function (a, b) { return (b === S.pid) - (a === S.pid); }) : [], more = ids.length - 24;
    if (lobby && d.ready && S.ready && rd.indexOf(S.pid) < 0 && Date.now() - (S.rsent || 0) > 2500) sendReady();   // the message was lost, or this phone came back
    var h = '<div class="wait">' + (lobby ? '<div class="ava">' + esc(S.name.slice(0, 1).toUpperCase()) + '</div>' : '<div class="pulse"></div>') + '<h2>' + (me ? 'You\'re in!' : 'Connecting…') + '</h2><p>' + esc(msg || (me ? (lobby ? d.title || '' : 'The game starts soon.') : 'Joining game ' + S.pin)) + '</p>' + teamTag() +
      (lobby && d.ready ? '<button class="btn big rdy' + (S.ready ? ' on' : '') + '" id="rdy" aria-pressed="' + !!S.ready + '">' + (S.ready ? '✓ Ready' : 'I\'m ready') + '</button><p class="cnt">' + rd.length + ' of ' + ids.length + ' ready. The host starts the game.</p>' : lobby ? '<p class="cnt">The host starts the game.</p>' : '') +
      (lobby ? '<ul class="here" aria-label="Players here">' + ids.slice(0, 24).map(function (k) { var on = rd.indexOf(k) >= 0; return '<li class="' + (on ? 'on' : '') + (k === S.pid ? ' me' : '') + '">' + esc(d.roster[k][0]) + (k === S.pid ? ' (you)' : '') + (on ? ' ✓<span class="sr"> ready</span>' : '') + '</li>'; }).join('') + (more > 0 ? '<li>+' + more + '</li>' : '') + '</ul>' : '') +
      '<p class="wfoot"><button class="linkbtn" id="snd">' + (L.sfx.off ? 'Sound is off' : 'Sound is on') + '</button>' + (lobby || !me ? '<button class="linkbtn" id="leave">Leave</button>' : '') + '</p></div>';
    if (vWait.h === h && view.querySelector('.wait')) return; var f = document.activeElement && document.activeElement.id; show(h); vWait.h = h; if (f && /^(rdy|snd|leave)$/.test(f) && $('#' + f)) $('#' + f).focus({ preventScroll: true });
    $('#snd').onclick = function () { L.sfx.off = !L.sfx.off; L.ls.set('live.mute', L.sfx.off || null); this.textContent = L.sfx.off ? 'Sound is off' : 'Sound is on'; if (!L.sfx.off) L.sfx('ok'); };
    if ($('#rdy')) $('#rdy').onclick = function () { S.ready = !S.ready; if (navigator.vibrate) navigator.vibrate(20); sendReady(); var k = d.ready.indexOf(S.pid); if (S.ready && k < 0) d.ready.push(S.pid); if (!S.ready && k >= 0) d.ready.splice(k, 1); vWait(); };
    if ($('#leave')) $('#leave').onclick = function () { L.ls.set('live.last', ''); if (S.pid) L.ls.set('live.p.' + S.pin, null); location.replace('/live/' + (L.local ? '?bus=local' : '')); };
  }
  function sendReady() { S.rsent = Date.now(); S.bus.pub('p', 'ready', { pid: S.pid, on: S.ready ? 1 : 0 }); }

  /* ---------- connection: say what is happening, and that the score is kept ---------- */
  var NET = { down: false, was: false };
  function net(t, ok) { var n = $('#net'); if (!n) return; n.hidden = !t; n.className = 'net' + (ok ? ' ok' : ''); if (n.textContent !== (t || '')) n.textContent = t || ''; }
  function onNet(state) {
    if (state === 'connected') { clearTimeout(NET.t); if (NET.down) { NET.down = false; net('You are back in the game.', true); hello(); NET.t = setTimeout(function () { net(''); }, 2500); } NET.was = true; return; }
    if (!NET.was || state === 'initialized' || state === 'closing' || state === 'closed') return;
    if (state === 'failed') { NET.down = true; return net('The connection was lost. Load the page again to come back. Your score is kept.'); }
    if (!NET.down) { NET.down = true; clearTimeout(NET.t); NET.t = setTimeout(function () { if (NET.down) net('No connection. Trying again… Your score is kept.'); }, 1500); }   // a short gap is not worth a message
  }
  addEventListener('offline', function () { if (S.bus && S.st && S.st.phase !== 'end') { NET.was = true; onNet('disconnected'); } });
  addEventListener('online', function () { if (S.bus && L.local) onNet('connected'); });
  setInterval(function () {   // the host's screen sends its state every 5 seconds
    if (!S.bus || !S.st || S.st.phase === 'end' || NET.down) return; var q = Date.now() - S.st.at > 16000, n = $('#net');
    if (q) { NET.quiet = true; net('Waiting for the host\'s screen…'); } else if (NET.quiet) { NET.quiet = false; if (n) net(''); }
  }, 2000);

  /* ---------- place and lead ---------- */
  function unit(v) { var M = L.mode(S.st.mode); return M.power ? L.fmtN(v) + ' ' + (M.cur || '') : v; }
  function gap() {   // [place, of, sentence]
    var d = S.st, y = (d.you || {})[S.pid], b = d.board || []; if (!y) return null; if (d.teams && d.teams.length && d.tboard && d.tboard.length) { var t = d.tboard.filter(function (x) { return x[2] === S.team; })[0], k = d.tboard.indexOf(t); if (t) return [k + 1, d.tboard.length, d.teams[S.team] + (k ? '' : ' leads')]; }
    var me = y[1], up = b[me - 2], dn = b[me]; if (me === 1) return [1, d.count, dn ? (y[0] > dn[1] ? 'You lead by ' + unit(y[0] - dn[1]) : 'Level with ' + dn[0]) : 'You lead'];
    return [me, d.count, up ? (up[1] > y[0] ? unit(up[1] - y[0]) + ' behind ' + up[0] : 'Level with ' + up[0]) : ''];
  }
  function top3() {
    var d = S.st, b = (d.board || []).slice(0, 3), y = (d.you || {})[S.pid]; if (!b.length || !y || d.count < 2) return '';
    var li = function (n, name, sc, me) { return '<li class="' + (me ? 'me' : '') + '"><i>' + n + '</i><b>' + esc(name) + (me ? ' (you)' : '') + '</b><span>' + esc(unit(sc)) + '</span></li>'; };
    return '<ol class="top3" aria-label="Top players">' + b.map(function (p, i) { return li(i + 1, p[0], p[1], p[6] === S.pid); }).join('') + (y[1] > 3 ? li(y[1], S.name, y[0], 1) : '') + '</ol>';
  }

  /* ---------- classic question ---------- */
  function vQuestion() {
    var d = S.st, q = d.q; if (S.answered[d.i] == null && d.got && d.got.indexOf(S.pid) >= 0) S.answered[d.i] = -1;   // answered before this page was loaded again
    var mine = S.answered[d.i];
    if (mine != null) return show('<div class="wait"><div class="pulse"></div><h2>Answer sent</h2><p>Wait for the others…</p></div>');
    var long = L.isLong(q.o);
    show('<div class="pq"><div class="meta"><span>Question ' + (d.i + 1) + ' / ' + d.n + '</span><span id="tl"></span></div>' +
      '<div class="prompt">' + L.qhtml(q.p, esc, q.o) + '</div>' +
      '<div class="opts' + (long ? ' long' : '') + L.ocls(q) + '">' + L.shuffle(q.o.map(function (_, k) { return k; })).map(function (k, pos) { return '<button class="opt o' + pos + '" data-k="' + k + '"><span class="sh">' + L.SHAPES[pos] + '</span>' + L.ohtml(q, k, esc) + '</button>'; }).join('') + '</div></div>');
    view.querySelectorAll('.opt').forEach(function (b) {
      b.onclick = function () {
        var k = +b.dataset.k; if (S.answered[d.i] != null) return;
        S.answered[d.i] = k; ansSend(d.i);
        if (navigator.vibrate) navigator.vibrate(30);
        view.querySelectorAll('.opt').forEach(function (x) { x.classList.add(x === b ? 'pick' : 'dim'); });
        setTimeout(function () { if (S.st.phase === 'q' && S.st.i === d.i) vQuestion(); }, 250);   // only if the teacher has not moved on in the meantime
      };
    });
    tick();
  }
  function ansSend(i) { S.sent = Date.now(); S.bus.pub('p', 'ans', { pid: S.pid, q: i, c: S.answered[i] }); }
  function tick() {
    var el = $('#tl'); if (!el || !S.st || S.st.phase !== 'q') return;
    var left = Math.max(0, Math.ceil((S.st.left - (Date.now() - S.st.at)) / 1000)); el.textContent = left + ' s';
    setTimeout(tick, 250);
  }
  function vResult() {
    var d = S.st, y = (d.you || {})[S.pid];
    if (!y) return vWait('You will play from the next question.');
    var ok = y[3], cls = ok === 1 ? 'good' : 'bad';
    var title = ok === 1 ? 'Correct!' : ok === 0 ? 'Not this time' : 'Time\'s up';
    var right = d.reveal && d.q ? d.q.o[d.reveal.a] : ''; if (right) right = (/^Find: (.+)$/.exec(d.q.p || '') || [])[1] || right;
    show('<div class="res ' + cls + '"><div class="big">' + title + '</div>' +
      (ok === 1 ? '<div class="gain">+' + y[2] + ' points</div>' : (ok === 0 && y && y[2] < 0 ? '<div class="gain" style="color:#ff8a8a">' + y[2] + ' points</div>' : '') + (right ? '<p>Answer: <b>' + esc(right) + '</b></p>' : '')) +
      (y[4] > 1 ? '<div class="streak">🔥 Streak ' + y[4] + '</div>' : '') +
      '<div class="rank">' + y[0] + ' points · ' + ordinal(y[1]) + ' place</div>' + teamTag() + (gap() && gap()[2] ? '<p class="gapl">' + esc(gap()[2]) + '</p>' : '') + top3() + '</div>');
    if (ok != null && d.phase === 'reveal' && !vResult.seen[d.i]) { vResult.seen[d.i] = 1; flash(ok === 1); }
  }
  vResult.seen = {};
  function ordinal(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

  /* ---------- race (self-paced) ---------- */
  function vPlay() {
    var m = S.st && S.st.mode;
    if (m === 'hack' && !S.pwSet) return vPassword();
    S.busy = false; vRace();
  }
  function vRace() {
    var R = S.race; if (!R) return;
    var power = L.mode(S.st && S.st.mode).power;
    if (R.i >= R.order.length) { R.order = raceOrder(R.seed, R.order.length, Math.round(R.n / R.order.length)); R.i = 0; }
    var q = R.qs[R.order[R.i]], long = L.isLong(q.o);
    show('<div class="pq"><div class="meta"><span id="rk"></span><span class="score-chip" id="rs">' + (power ? L.fmtN(myScore()) + ' ' + L.mode(S.st.mode).cur : R.s) + '</span></div><div class="gapl" id="gl"></div>' + (S.st.mode === 'fish' && S.st.fz ? '<div class="fzline">🌊 FRENZY — catches ×2</div>' : '') +
      '<div class="prompt">' + L.qhtml(q.p, esc, q.o) + '</div><div class="lock" id="lk"></div>' +
      '<div class="opts' + (long ? ' long' : '') + L.ocls(q) + '">' + L.shuffle(q.o.map(function (_, k) { return k; })).map(function (k, pos) { return '<button class="opt o' + pos + '" data-k="' + k + '"><span class="sh">' + L.SHAPES[pos] + '</span>' + L.ohtml(q, k, esc) + '</button>'; }).join('') + '</div></div>');
    raceTop();
    var done = false;   // one answer per question: a double tap must not count twice
    view.querySelectorAll('.opt').forEach(function (b) {
      b.onclick = function () {
        if (done || Date.now() < R.lock || S.st.phase !== 'race' || !b.isConnected) return;
        done = true; view.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; });
        var k = +b.dataset.k, ok = k === L.unhide(q.h, R.salt);
        R.n++;
        if (ok) { R.ok++; R.streak++; R.s += 100 + Math.min(R.streak - 1, 5) * 20; flash(true); L.sfx('ok'); }
        else {
          R.streak = 0; R.lock = Date.now() + 1500; flash(false); L.sfx('no');
          var fine = power ? (S.st.mode === 'tug' || S.st.mode === 'boss' ? 0 : S.st.mode === 'balloon' || S.st.mode === 'kart' ? Math.min(myScore(), 1) : Math.min(myScore(), Math.max(25, Math.round(myScore() * 0.1)))) : Math.min(R.s, 50);
          if (!power) R.s -= fine;
          b.classList.add('dim'); var right = view.querySelector('[data-k="' + L.unhide(q.h, R.salt) + '"]'); if (right) right.classList.add('pick');
          var lk = $('#lk'); if (lk) lk.textContent = fine ? 'Wrong! −' + L.fmtN(fine) + ' ' + (power ? L.mode(S.st.mode).cur : 'points') : 'Wait a moment…';
        }
        R.i++;
        if (power) { raceKeep(); S.bus.pub('p', 'res', { pid: S.pid, ok: ok, n: R.n }); if (ok) { S.busy = true; return setTimeout(reward, 350); } return setTimeout(vPlay, 1500); }
        raceSend();
        if (S.st.drive) return setTimeout(function () { if (S.st && S.st.phase === 'race') drive(ok); }, ok ? 250 : 1500);
        setTimeout(vRace, ok ? 180 : 1500);
      };
    });
  }
  /* Race with driving on: after every answer the student steers a car for a few seconds.
     Right answer → turbo (fast, coins worth 10). Wrong answer → engine trouble (slow, coins worth 5). Cones cost 20.
     Tap the left or right side of the screen (or the arrow keys) to change lane. */
  function drive(turbo) {
    var R = S.race; if (!R) return;
    var DUR = turbo ? 6500 : 4500, COIN = turbo ? 10 : 5, CONE = turbo ? 20 : 10, SPEED = turbo ? 1.25 : .6;
    show('<div class="drv"><div class="meta"><span>' + (turbo ? '🚀 TURBO! Coins +' + COIN : '🔧 Engine trouble… slow car') + '</span><span class="score-chip" id="rs">' + R.s + '</span></div><div class="dbar"><i id="dbar"></i></div><canvas id="dcv"></canvas><div class="dhint">◀ tap left · tap right ▶</div></div>');
    var cv = $('#dcv'), x = cv.getContext('2d'), W = 0, Hh = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
    var size = function () { var r = cv.getBoundingClientRect(); W = r.width; Hh = r.height; cv.width = W * dpr; cv.height = Hh * dpr; }; size();
    var lane = 1, lx = 1, items = [], t0 = performance.now(), last = t0, next = 0, dist = 0, pops = [], shake = 0, got = 0, over = false;
    var move = function (d) { lane = Math.max(0, Math.min(2, lane + d)); };
    cv.onpointerdown = function (e) { var r = cv.getBoundingClientRect(); move(e.clientX - r.left < r.width / 2 ? -1 : 1); e.preventDefault(); };
    var key = function (e) { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); }; addEventListener('keydown', key);
    /* depth t: 0 = horizon, 1 = at the car */
    var HZ = .2, pr = function (ln, t) { var y = Hh * (HZ + (1 - HZ) * t * t), half = W * (.06 + .52 * t * t); return [W / 2 + (ln - 1) * half * .62, y, .25 + .95 * t * t]; };
    var end = function () {
      if (over) return; over = true; removeEventListener('keydown', key);
      R.s = Math.max(0, R.s + got);
      if (S.bus && got) raceSend();
      if (S.st && S.st.phase === 'race') vRace();
    };
    (function frame(now) {
      if (over) return;
      if (!cv.isConnected || !S.st || S.st.phase !== 'race') { over = true; removeEventListener('keydown', key); R.s = Math.max(0, R.s + got); raceKeep(); return; }
      var dt = Math.min(.05, (now - last) / 1000), el = now - t0; last = now;
      if (el >= DUR) return end();
      requestAnimationFrame(frame);
      dist += dt * SPEED; lx += (lane - lx) * Math.min(1, dt * 14); shake = Math.max(0, shake - dt * 3);
      if (el > next && el < DUR - 900) { next = el + (turbo ? 420 : 800) * (.7 + Math.random() * .6); var ln = Math.floor(Math.random() * 3), cone = Math.random() < (turbo ? .34 : .42); items.push({ ln: ln, t: 0, k: cone ? 'cone' : 'coin' }); if (!cone && Math.random() < .3) items.push({ ln: (ln + 1 + Math.floor(Math.random() * 2)) % 3, t: -.08, k: 'coin' }); }
      items.forEach(function (it) {
        it.t += dt * SPEED * .9;
        if (!it.hit && it.t > .9 && it.t < 1.02 && it.ln === lane) {
          it.hit = true; var v = it.k === 'coin' ? COIN : -CONE; got += v; pops.push({ v: v, a: 1 });
          if (it.k === 'coin') L.sfx('coin'); else { L.sfx('no'); shake = 1; if (navigator.vibrate) navigator.vibrate(60); }
          var rs = $('#rs'); if (rs) rs.textContent = Math.max(0, R.s + got);
        }
      });
      items = items.filter(function (it) { return it.t < 1.15 && !(it.hit && it.k === 'coin'); });
      var bar = $('#dbar'); if (bar) bar.style.width = (100 - el / DUR * 100) + '%';
      // draw
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#050d26'); g.addColorStop(HZ, turbo ? '#3a2a7a' : '#1b3a7a'); g.addColorStop(HZ + .01, '#0b1a3d'); g.addColorStop(1, '#081229'); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
      var sx = shake ? (Math.random() - .5) * 10 * shake : 0; x.save(); x.translate(sx, 0);
      var a = pr(-.62, 0), b = pr(2.62, 0), c = pr(2.62, 1.1), d = pr(-.62, 1.1);
      x.fillStyle = '#232a3a'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(c[0], c[1]); x.lineTo(d[0], d[1]); x.closePath(); x.fill();
      x.strokeStyle = '#e8c36a'; x.lineWidth = 4; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(d[0], d[1]); x.moveTo(b[0], b[1]); x.lineTo(c[0], c[1]); x.stroke();
      for (var k = 0; k < 9; k++) { var tt = ((k / 9 + dist * .9) % 1); [.5, 1.5].forEach(function (ln) { var p0 = pr(ln, tt), p1 = pr(ln, Math.min(1.1, tt + .05)); x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 1 + 5 * tt * tt; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke(); }); }
      if (turbo) { x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 2; for (var q = 0; q < 14; q++) { var sxx = (q * 97 + now * .9) % W, sy = (q * 53) % (Hh * .8); x.beginPath(); x.moveTo(sxx, sy); x.lineTo(sxx + (sxx - W / 2) * .12, sy + 34); x.stroke(); } }
      items.slice().sort(function (p, q) { return p.t - q.t; }).forEach(function (it) {
        if (it.t <= 0) return; var p = pr(it.ln, it.t), sz = 46 * p[2];
        x.font = Math.round(sz) + 'px system-ui, "Apple Color Emoji", "Segoe UI Emoji"'; x.textAlign = 'center'; x.textBaseline = 'bottom'; x.globalAlpha = it.hit ? .35 : 1; x.fillText(it.k === 'coin' ? '🪙' : '🚧', p[0], p[1]); x.globalAlpha = 1;
      });
      // the car
      var cp = pr(lx, .96), cw = W * .2, ch = cw * .62, cxp = cp[0], cy = cp[1] - ch * .2;
      x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.ellipse(cxp, cy + ch * .52, cw * .6, ch * .16, 0, 0, 7); x.fill();
      x.fillStyle = '#14161c'; x.fillRect(cxp - cw * .56, cy + ch * .12, cw * .16, ch * .4); x.fillRect(cxp + cw * .4, cy + ch * .12, cw * .16, ch * .4);
      var bg = x.createLinearGradient(0, cy - ch * .1, 0, cy + ch * .5); bg.addColorStop(0, '#ff7a66'); bg.addColorStop(1, '#b8321f'); x.fillStyle = bg; x.beginPath(); x.roundRect(cxp - cw / 2, cy - ch * .05, cw, ch * .5, 8); x.fill();
      x.fillStyle = '#1b2740'; x.beginPath(); x.roundRect(cxp - cw * .34, cy - ch * .42, cw * .68, ch * .42, 8); x.fill();
      x.fillStyle = '#ffd9d2'; x.fillRect(cxp - cw * .44, cy + ch * .12, cw * .2, ch * .1); x.fillRect(cxp + cw * .24, cy + ch * .12, cw * .2, ch * .1);
      if (turbo) { [-.3, .3].forEach(function (o) { var fl = ch * (.5 + Math.random() * .5); var fg = x.createLinearGradient(0, cy + ch * .45, 0, cy + ch * .45 + fl); fg.addColorStop(0, 'rgba(255,230,140,.95)'); fg.addColorStop(1, 'rgba(255,90,30,0)'); x.fillStyle = fg; x.beginPath(); x.moveTo(cxp + cw * o - cw * .07, cy + ch * .45); x.lineTo(cxp + cw * o + cw * .07, cy + ch * .45); x.lineTo(cxp + cw * o, cy + ch * .45 + fl); x.closePath(); x.fill(); }); }
      x.restore();
      pops.forEach(function (p) { p.a -= dt * 1.4; x.globalAlpha = Math.max(0, p.a); x.fillStyle = p.v > 0 ? '#ffe08a' : '#ff8a7a'; x.font = '800 30px Lato, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText((p.v > 0 ? '+' : '') + p.v, W / 2, Hh * .5 - (1 - p.a) * 60); x.globalAlpha = 1; });
      pops = pops.filter(function (p) { return p.a > 0; });
    })(t0);
  }
  function raceTop() {
    var y = (S.st.you || {})[S.pid], rk = $('#rk');
    var g = gap(); if (rk) { rk.textContent = (g ? ordinal(g[0]) + ' of ' + g[1] + ' · ' : '') + clock(S.st.left - (Date.now() - S.st.at)) + ' left'; var gl = $('#gl'); if (gl) gl.textContent = g && ((S.st.board || [])[0] || [])[1] > 0 ? g[2] : ''; }
  }
  setInterval(function () { if (S.st && S.st.phase === 'race') raceTop(); }, 1000);

  /* ---------- power modes ---------- */
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function others() { return ((S.st && S.st.all) || []).filter(function (e) { return e[0] !== S.pid; }); }
  function cont(ms) { setTimeout(function () { if (S.st && S.st.phase === 'race') vPlay(); }, ms); }
  function reward() {
    var m = S.st.mode;
    // every right answer earns something at once (director, 12 Dec 2026: "correct answer but no coin" at 0 — Double and Hack give nothing then)
    if (m === 'gold' || m === 'hack') S.bus.pub('p', 'gain', { pid: S.pid, k: 'add', v: m === 'hack' ? 100 : 10 });
    if (m === 'gold') chests('gold'); else if (m === 'hack') chests('hack'); else if (m === 'fish') cast(); else if (m === 'cash') cashEarn();
    else if (m === 'tug' || m === 'boss' || m === 'balloon' || m === 'kart') quickHit(m);
    else if (m === 'mine') blocks();
    else vPlay();
  }
  function quickHit(m) {
    var streak = S.race ? S.race.streak : 0;
    var t = m === 'kart' ? ['🏎️', streak >= 3 ? 'Turbo! +2' : 'Vroom! +1', 'Your kart races ahead'] : m === 'tug' ? ['💪', 'Pull!', 'Your team pulls the rope'] : m === 'boss' ? ['⚔️', streak >= 6 ? 'Triple hit!' : streak >= 3 ? 'Double hit!' : 'Hit!', 'Mumbleclaw says ouch'] : ['🎈', streak >= 3 ? 'Up, up, up! +2 m' : 'Up you go! +1 m', 'Your balloon rises'];
    show('<div class="res good"><div class="fishbig">' + t[0] + '</div><div class="big">' + t[1] + '</div><p>' + t[2] + (streak >= 3 ? ' · 🔥 ' + streak + ' in a row' : '') + '</p></div>');
    L.sfx(m === 'boss' ? 'hack' : 'coin'); if (navigator.vibrate) navigator.vibrate(30);
    setTimeout(vPlay, 650);
  }
  /* Block Mine: pick one of three blocks; what is inside is only revealed when you dig */
  var ORES = [['🪨', 'stone', 5, 30], ['⬛', 'coal', 10, 24], ['🔩', 'iron', 25, 18], ['🟨', 'gold', 60, 10], ['💎', 'a diamond', 150, 5], ['🧨', 'TNT', -1, 9], ['🎁', 'a treasure chest', 0, 4]];
  function ore() {
    var lvl = 1 + Math.floor((S.race ? S.race.ok : 0) / 8), tot = ORES.reduce(function (a, o) { return a + o[3]; }, 0), r = Math.random() * tot;
    for (var i = 0; i < ORES.length; i++) { r -= ORES[i][3]; if (r <= 0) break; }
    var o = ORES[Math.min(i, ORES.length - 1)];
    return { ic: o[0], name: o[1], v: o[2] > 0 ? o[2] * lvl : o[2] };
  }
  function blocks() {
    var opts = [ore(), ore(), ore()], skins = ['🟫', '🟩', '⬜'];
    show('<div class="pw"><h2>⛏️ Mine a block!</h2><div class="chests">' + opts.map(function (o, i) { return '<button class="chest" data-i="' + i + '"><span class="ci">' + skins[i] + '</span><span class="cl"></span></button>'; }).join('') + '</div></div>');
    view.querySelectorAll('.chest').forEach(function (b) {
      b.onclick = function () {
        if (view.querySelector('.chest.open')) return;
        var o = opts[+b.dataset.i];
        view.querySelectorAll('.chest').forEach(function (x, i) { x.classList.add('open'); if (x !== b) x.classList.add('dim'); x.querySelector('.ci').textContent = opts[i].ic; x.querySelector('.cl').textContent = opts[i].v > 0 ? '+' + opts[i].v : opts[i].v < 0 ? 'Boom! −25%' : 'Double!'; });
        L.sfx(o.v < 0 ? 'bad' : 'coin'); if (navigator.vibrate) navigator.vibrate(o.v < 0 ? [60, 40, 60] : 40);
        setTimeout(function () {
          if (o.v > 0) S.bus.pub('p', 'gain', { pid: S.pid, k: 'add', v: o.v, ore: o.name });
          else if (o.v < 0) S.bus.pub('p', 'gain', { pid: S.pid, k: 'lose', v: .25 });
          else S.bus.pub('p', 'gain', { pid: S.pid, k: 'mul', v: 2 });
          cont(250);
        }, 1000);
      };
    });
  }
  /* Cash Climb: coins per answer with upgrades bought in the shop */
  var CASH = {
    per: { name: 'Bigger money bag', lv: [10, 25, 50, 100, 250, 500, 1000, 2500], cost: [0, 60, 250, 800, 2500, 7000, 20000, 60000] },
    streak: { name: 'Crew streak bonus', lv: [0, 5, 15, 40, 100, 300], cost: [0, 100, 500, 1500, 5000, 15000] },
    mult: { name: 'Getaway multiplier', lv: [1, 1.5, 2, 3, 5], cost: [0, 300, 1500, 5000, 15000] }
  };
  function cashState() { return S.cash || (S.cash = { per: 0, streak: 0, mult: 0, bal: 0 }); }
  function cashEarn() {
    var C = cashState(), streak = S.race ? S.race.streak : 0;
    var earn = Math.round((CASH.per.lv[C.per] + CASH.streak.lv[C.streak] * Math.min(streak, 10)) * CASH.mult.lv[C.mult]);
    C.bal = Math.max(C.bal, myScore()) + earn;
    S.bus.pub('p', 'gain', { pid: S.pid, k: 'add', v: earn }); L.sfx('coin');
    cashShop('💰 +' + L.fmtN(earn) + ' grabbed!');
  }
  function cashShop(msg) {
    var C = cashState(), bal = Math.max(C.bal, myScore());
    show('<div class="pw"><h2>' + (msg || '🧰 Crew shop') + '</h2><p style="color:rgba(255,255,255,.75)">You have <b style="color:var(--gold)">' + L.fmtN(bal) + ' coins</b></p><div class="cashshop">' +
      Object.keys(CASH).map(function (k) { var U = CASH[k], lv = C[k], nx = lv + 1 < U.lv.length ? lv + 1 : null; return '<button data-k="' + k + '"' + (nx == null || U.cost[nx] > bal ? ' disabled' : '') + '><div><b>' + U.name + '</b><br><small>Now: ' + (k === 'mult' ? '×' + U.lv[lv] : k === 'streak' ? '+' + U.lv[lv] + ' per streak' : U.lv[lv] + ' per answer') + (nx != null ? ' → ' + (k === 'mult' ? '×' + U.lv[nx] : U.lv[nx]) : '') + '</small></div><span>' + (nx == null ? 'MAX' : L.fmtN(U.cost[nx]) + ' 💰') + '</span></button>'; }).join('') +
      '</div><p style="margin-top:16px"><button class="btn" id="nx">Next question →</button></p></div>');
    view.querySelectorAll('.cashshop button').forEach(function (b) {
      b.onclick = function () { var k = b.dataset.k, U = CASH[k], nx = C[k] + 1, cost = U.cost[nx]; if (cost == null || cost > Math.max(C.bal, myScore())) return; C[k] = nx; C.bal = Math.max(C.bal, myScore()) - cost; S.bus.pub('p', 'spend', { pid: S.pid, v: cost, item: U.name }); L.sfx('win'); cashShop('Upgraded! ✨'); };
    });
    $('#nx').onclick = vPlay;
  }
  function outcome(m) {
    var r = Math.random(), cnt = S.race ? S.race.ok : 0, lvl = 1 + Math.floor(cnt / 6);
    if (m === 'hack') {
      if (r < .57) { var v = pick([100, 150, 200, 300, 400, 500]) * lvl; return { k: 'add', v: v, l: '+' + v + ' ₿', ic: '💾' }; }
      if (r < .65) return { k: 'mul', v: 2, l: 'Double!', ic: '⚡' };
      return { k: 'hack', l: 'HACK!', ic: '🕵️' };
    }
    if (r < .42) { var g = pick([10, 20, 25, 30, 40, 50, 75, 100]) * lvl; return { k: 'add', v: g, l: '+' + g + ' 🪙', ic: '🪙' }; }
    if (r < .52) return { k: 'mul', v: 2, l: 'Double!', ic: '✖️2' };
    if (r < .57) return { k: 'mul', v: 3, l: 'Triple!', ic: '✖️3' };
    if (r < .65) return { k: 'lose', v: .25, l: 'Lose 25%', ic: '💸' };
    if (r < .69) return { k: 'lose', v: .5, l: 'Lose 50%', ic: '🕳️' };
    if (r < .77) return { k: 'none', l: 'Nothing!', ic: '🕸️' };
    if (r < .9) { var pc = pick([.1, .25]); return { k: 'steal', v: pc, l: 'Take ' + pc * 100 + '%', ic: '🦝' }; }
    return { k: 'swap', l: 'Swap!', ic: '🔄' };
  }
  // Treasure Hunt: a wooden chest with gold bands (drawn here, not an emoji)
  var CHEST_SVG = '<svg class="tchest" viewBox="0 0 120 100" aria-hidden="true"><defs><linearGradient id="tw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5a2a"/><stop offset="1" stop-color="#4a2810"/></linearGradient><linearGradient id="tl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b06c34"/><stop offset="1" stop-color="#6a3a18"/></linearGradient><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#c98e24"/></linearGradient></defs><ellipse cx="60" cy="94" rx="50" ry="6" fill="rgba(0,0,0,.35)"/><path d="M10 44 Q60 2 110 44 Z" fill="url(#tl)"/><rect x="10" y="44" width="100" height="48" rx="5" fill="url(#tw)"/><rect x="10" y="56" width="100" height="7" fill="url(#tg)"/><rect x="24" y="22" width="9" height="70" fill="url(#tg)"/><rect x="87" y="22" width="9" height="70" fill="url(#tg)"/><rect x="50" y="50" width="20" height="22" rx="3" fill="url(#tg)"/><circle cx="60" cy="61" r="3.5" fill="#3a2010"/><rect x="58.5" y="61" width="3" height="7" fill="#3a2010"/></svg>';
  function chests(m) {
    var opts = [outcome(m), outcome(m), outcome(m)], icon = m === 'hack' ? '🗄️' : CHEST_SVG;
    show('<div class="pw"><h2>' + (m === 'hack' ? 'Pick a server' : 'Choose a chest!') + '</h2><div class="chests">' + opts.map(function (o, i) { return '<button class="chest" data-i="' + i + '"><span class="ci">' + icon + '</span><span class="cl"></span></button>'; }).join('') + '</div><p class="mini" style="color:rgba(255,255,255,.6)">' + L.fmtN(myScore()) + ' ' + L.mode(m).cur + ' now</p></div>');
    view.querySelectorAll('.chest').forEach(function (b) {
      b.onclick = function () {
        if (view.querySelector('.chest.open')) return;
        var o = opts[+b.dataset.i];
        view.querySelectorAll('.chest').forEach(function (x, i) { x.classList.add('open'); if (x !== b) x.classList.add('dim'); x.querySelector('.ci').textContent = opts[i].ic; x.querySelector('.cl').textContent = opts[i].l; });
        var bad = o.k === 'lose' || o.k === 'none'; L.sfx(bad ? 'bad' : o.k === 'hack' ? 'hack' : 'coin'); if (navigator.vibrate) navigator.vibrate(bad ? [60, 40, 60] : 40);
        setTimeout(function () { apply(m, o); }, 1100);
      };
    });
  }
  function apply(m, o) {
    var list = others();
    if ((o.k === 'steal' || o.k === 'swap' || o.k === 'hack') && !list.length) o = { k: 'add', v: 50, l: '+50' };
    if (o.k === 'mul' && myScore() <= (m === 'hack' ? 100 : 10)) o = { k: 'add', v: m === 'hack' ? 200 : 25 };   // doubling nothing is no prize
    if (o.k === 'add' || o.k === 'mul' || o.k === 'lose') { S.bus.pub('p', 'gain', { pid: S.pid, k: o.k, v: o.v }); return cont(250); }
    if (o.k === 'none') return cont(200);
    if (o.k === 'hack') return mystery(list, guess);   // hacking is blind: you only find out whose server it was afterwards
    targets(o.k === 'steal' ? 'Take ' + o.v * 100 + '% from…' : o.k === 'swap' ? 'Swap your total with…' : 'Hack who?', list, function (e) {
      S.bus.pub('p', o.k, { pid: S.pid, to: e[0], pct: o.v }); L.sfx('coin'); cont(300);
    });
  }
  function targets(title, list, done) {
    var cur = L.mode(S.st.mode).cur;
    list = list.slice().sort(function (a, b) { return b[2] - a[2]; }).slice(0, 12);
    show('<div class="pw"><h2>' + esc(title) + '</h2><div class="tlist">' + list.map(function (e, i) { return '<button class="tg" data-i="' + i + '"><b>' + esc(e[1]) + '</b><span>' + L.fmtN(e[2]) + ' ' + cur + '</span></button>'; }).join('') + '</div></div>');
    view.querySelectorAll('.tg').forEach(function (b) { b.onclick = function () { done(list[+b.dataset.i]); }; });
  }
  /** Anonymous servers: names and scores hidden, order shuffled every time. */
  function mystery(list, done) {
    var pick = L.shuffle(list).slice(0, Math.min(5, list.length)), ic = ['🖥️', '💾', '📡', '🗄️', '🛰️', '💽'];
    if (Math.random() < .2) pick.splice(Math.floor(Math.random() * (pick.length + 1)), 0, ['honeypot']);   // a trap server: it costs you
    show('<div class="pw"><h2>💻 Pick a server to hack</h2><p style="color:rgba(255,255,255,.75)">Every server belongs to another player — you\'ll only find out whose after the hack.</p><div class="chests">' +
      pick.map(function (e, i) { return '<button class="chest anon" data-i="' + i + '"><span style="font-size:42px">' + ic[i % ic.length] + '</span><b>Server ' + String.fromCharCode(65 + i) + '</b></button>'; }).join('') + '</div></div>');
    view.querySelectorAll('.anon').forEach(function (b) { b.onclick = function () {
      var e = pick[+b.dataset.i];
      if (e[0] === 'honeypot') { S.bus.pub('p', 'gain', { pid: S.pid, k: 'lose', v: .05 }); L.sfx('bad'); if (navigator.vibrate) navigator.vibrate([80, 50, 80]); show('<div class="res bad"><div class="big">🍯 Honeypot!</div><p>That server was a trap set by the network. You lost 5% of your ₿.</p></div>'); return cont(1800); }
      e = e.slice(); e.anon = 'Server ' + String.fromCharCode(65 + +b.dataset.i); done(e); }; });
  }
  /* Two tries: a wrong first guess crosses that password out and gives one more go (the target gets an anonymous alert). */
  function guess(e, tried) {
    var opts = (e[4] || L.PASSWORDS.slice(0, 3)).filter(function (o) { return o !== tried; });
    show('<div class="pw"><h2>Hack ' + esc(e.anon || e[1]) + '</h2><p style="color:rgba(255,255,255,.75)">' + (tried ? '❌ <s>' + esc(tried) + '</s> was wrong. <b>Last try</b> before the firewall locks:' : 'Guess their password (2 tries):') + '</p><div class="tlist">' + opts.map(function (o) { return '<button class="tg pwg" data-v="' + esc(o) + '"><b>🔑 ' + esc(o) + '</b></button>'; }).join('') + '</div></div>');
    view.querySelectorAll('.pwg').forEach(function (b) {
      b.onclick = function () {
        show('<div class="wait"><div class="pulse hackp"></div><h2>Hacking…</h2></div>'); L.sfx('hack');
        S.bus.pub('p', 'hack', { pid: S.pid, to: e[0], guess: b.dataset.v });
        var done = false;
        S.hackWait = function (ev) {
          if (ev.k === 'trace') { done = true; S.hackWait = null; L.sfx('bad'); show('<div class="res bad"><div class="big">🚨 Traced!</div><p>You hacked ' + esc(e[1]) + ' too many times. Their firewall traced you and took ' + L.fmtN(ev.v) + ' ₿ back. Pick new targets!</p></div>'); return cont(2200); }
          if (done || ev.b !== e[0]) return; done = true; S.hackWait = null;
          if (ev.ok) { L.sfx('win'); show('<div class="res good"><div class="big">Hacked!</div><div class="gain">+' + L.fmtN(ev.v) + ' ₿ from ' + esc(e[1]) + '</div></div>'); }
          else if (ev.why === 'shield') { L.sfx('bad'); show('<div class="res bad"><div class="big">🛡️ Firewall up</div><p>That server was just hacked and is protected for a few seconds. Try another one next time!</p></div>'); }
          else if (!tried) { L.sfx('bad'); return guess(e, b.dataset.v); }
          else { L.sfx('bad'); show('<div class="res bad"><div class="big">Access denied</div><p>That was ' + esc(e[1]) + '\'s server — the firewall locked you out. Keep mining!</p></div>'); }
          cont(1600);
        };
        setTimeout(function () { if (!done) { done = true; S.hackWait = null; vPlay(); } }, 6000);
      };
    });
  }
  function vPassword() {
    S.busy = true;
    var opts = L.shuffle(L.PASSWORDS).slice(0, 6);
    show('<div class="pw"><h2>💻 Choose your password</h2><p style="color:rgba(255,255,255,.75)">Others will try to guess it to hack you. If you are hacked, your firewall gives you a new password and a shield — and every 60 seconds the network changes everyone\'s password, so sharing passwords is useless!</p><div class="tlist two">' + opts.map(function (o) { return '<button class="tg pwp" data-v="' + o + '"><b>🔒 ' + o + '</b></button>'; }).join('') + '</div></div>');
    view.querySelectorAll('.pwp').forEach(function (b) { b.onclick = function () { S.pwSet = b.dataset.v; S.bus.pub('p', 'pw', { pid: S.pid, pw: S.pwSet }); L.sfx('ok'); vPlay(); }; });
  }
  var FISH = [['👢', 'an old boot', 0, 0, 8], ['🐟', 'a sardine', 1, 3, 30], ['🐠', 'a clownfish', 2, 6, 22], ['🐡', 'a pufferfish', 4, 9, 14], ['🦑', 'a squid', 6, 15, 10], ['🐙', 'an octopus', 10, 25, 7], ['🐬', 'a dolphin', 20, 40, 4], ['🦈', 'a shark', 30, 60, 3], ['🐋', 'a whale', 60, 120, 1.2], ['🧜', 'a golden mermaid', 100, 200, .3]];
  function cast() {
    var streak = S.race ? S.race.streak : 0, fz = S.st.fz && (S.st.fz - (Date.now() - S.st.at)) > 0;
    var w = FISH.map(function (f, i) { return f[4] * (i >= 4 ? 1 + Math.min(streak, 8) * .15 : 1); }), tot = w.reduce(function (a, b) { return a + b; }, 0), r = Math.random() * tot, i = 0;
    while (r > w[i]) { r -= w[i]; i++; }
    var f = FISH[Math.min(i, FISH.length - 1)], kg = f[2] + Math.round(Math.random() * (f[3] - f[2])); if (fz) kg *= 2;
    show('<div class="wait"><div class="cast">🎣</div><h2>Casting…</h2>' + (streak > 1 ? '<p>🔥 Streak ' + streak + ': better bait!</p>' : '') + '</div>'); L.sfx('splash');
    setTimeout(function () {
      L.sfx(kg ? (kg >= 30 ? 'win' : 'coin') : 'bad');
      show('<div class="res ' + (kg ? 'good' : 'bad') + '"><div class="fishbig">' + f[0] + '</div><div class="big">' + (kg ? 'You caught ' + f[1] + '!' : 'Just ' + f[1] + '…') + '</div><div class="gain">' + (kg ? '+' + kg + ' kg' + (fz ? ' (Frenzy ×2)' : '') : '0 kg') + '</div><p style="margin-top:16px"><button class="btn" id="nx">Cast again →</button></p></div>');
      S.bus.pub('p', 'gain', { pid: S.pid, k: 'add', v: kg, fish: f[1] });
      var t = setTimeout(vPlay, 2200); $('#nx').onclick = function () { clearTimeout(t); vPlay(); };
    }, 900);
  }
  /* Revenge: after being hacked, one tap strikes back at the hacker (no password needed, no time limit). */
  function revenge(e) {
    var who = (S.st && S.st.all || []).filter(function (x) { return x[0] === e.a; })[0], name = who ? who[1] : 'the hacker';
    // one button per hacker, kept until used (director, 12 Dec 2026: players must always be able to hack back)
    var box = document.getElementById('revbox'); if (!box) { box = document.createElement('div'); box.id = 'revbox'; box.style.cssText = 'position:fixed;left:0;right:0;bottom:12px;display:flex;flex-direction:column;align-items:center;gap:8px;z-index:50;pointer-events:none'; document.body.appendChild(box); }
    if (document.getElementById('rev-' + e.a)) return;
    var b = document.createElement('button'); b.id = 'rev-' + e.a; b.className = 'btn revbtn'; b.style.cssText = 'position:static;transform:none;pointer-events:auto'; b.textContent = '⚡ Strike back at ' + name; box.appendChild(b);
    b.onclick = function () { b.remove(); L.sfx('hack'); S.bus.pub('p', 'hack', { pid: S.pid, to: e.a, revenge: 1 }); };
  }
  function onEvent(e) {
    if (e && e.k === 'hack' && e.rev && e.a === S.pid) { if (e.ok) { L.sfx('win'); toast('⚡ Revenge! You took back ' + L.fmtN(e.v) + ' ₿', 'gold'); } else toast('You already struck back at that player.', 'bad'); return; }
    if (!e || !S.pid) return;
    if (e.a === S.pid && e.k === 'hack' && S.hackWait) return S.hackWait(e);
    if (e.k === 'trace' && e.b === S.pid && S.hackWait) return S.hackWait(e);
    if (e.k === 'hack' && e.b === S.pid && !e.ok && e.why !== 'shield' && e.why !== 'late' && !e.rev) { toast('⚠️ Someone just tried to break into your server — wrong password!', 'gold'); return; }   // anonymous
    if (e.b === S.pid && !e.quiet && e.t) { toast(e.k === 'hack' ? '🚨 ' + e.t : e.t, 'bad'); L.sfx('bad'); if (navigator.vibrate) navigator.vibrate([80, 50, 80]); return; }
    if (e.k === 'fz') { toast(e.t, 'gold'); L.sfx('win'); }
  }

  /* ---------- Team Match ---------- */
  function vMatch(prev) {
    var d = S.st, T = d.tm && d.tm[S.team];
    if (!T) return vWait('You will join a team in a moment.');
    var lt = T.last;
    if (lt && lt.seq !== S.seenLast) { S.seenLast = lt.seq; flash(lt.ok === 1); L.sfx(lt.ok ? 'ok' : 'bad'); }
    if (prev && prev.phase === 'match' && S.mSeq === T.seq && view.querySelector('.mt')) { var pe = $('#mprog'); if (pe) pe.innerHTML = dots(T.prog, d.goal); return; }
    S.mSeq = T.seq;
    var mine = (T.a || {})[S.pid] || [], col = L.HEX[S.team];
    show('<div class="pq mt"><div class="meta"><span class="teamtag" style="margin:0;padding:4px 12px;background:' + col + '">' + esc(d.teams[S.team]) + '</span><span id="mprog">' + dots(T.prog, d.goal) + '</span></div>' +
      (lt ? '<div class="mlast ' + (lt.ok ? 'ok' : 'no') + '">' + (lt.ok ? '✓ ' + esc(lt.by) + ' got it: “' + esc(lt.w) + '”' : '✗ Back to zero! The answer was “' + esc(lt.r) + '”') + '</div>' : '<div class="mlast">Only one teammate has the right answer. Talk!</div>') +
      '<div class="prompt">' + L.qhtml(T.p || '', esc) + '</div>' +
      (mine.length ? '<div class="opts long">' + mine.map(function (o, k) { return '<button class="opt o' + (k % 4) + '" data-v="' + esc(o) + '"><span class="sh">' + L.SHAPES[k % 4] + '</span>' + esc(o) + '</button>'; }).join('') + '</div>' : '<p style="color:rgba(255,255,255,.75)">Your teammates hold the answers this time. Help them choose!</p>') + '</div>');
    view.querySelectorAll('.opt').forEach(function (b) {
      b.onclick = function () {
        if (S.mSent === T.seq) return; S.mSent = T.seq;
        S.bus.pub('p', 'pick', { pid: S.pid, seq: T.seq, v: b.dataset.v });
        view.querySelectorAll('.opt').forEach(function (x) { x.classList.add(x === b ? 'pick' : 'dim'); });
      };
    });
  }
  function dots(n, g) { var h = ''; for (var i = 0; i < g; i++) h += '<i class="dot' + (i < n ? ' on' : '') + '"></i>'; return h; }

  function clock(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function vEnd() {
    var d = S.st, y = (d.you || {})[S.pid], tb = d.tboard || [];
    var team = S.team >= 0 && tb.length ? tb.filter(function (t) { return t[2] === S.team; })[0] : null;
    show('<div class="res good"><p>Game over</p><div class="big">' + (y ? ordinal(y[1]) + ' place' : 'Thanks for playing') + '</div>' +
      (y ? '<div class="gain">' + (L.mode(d.mode).power ? L.fmtN(y[0]) + ' ' + L.mode(d.mode).unit : y[0] + ' points') + '</div>' : '') +
      (team ? '<div class="rank">' + esc(d.teams[S.team]) + ' finished ' + ordinal(tb.indexOf(team) + 1) + (tb.indexOf(team) === 0 ? ' 🏆' : '') + '</div>' : '') +
      top3() + '<p style="margin-top:22px"><a class="btn ghost" href="/live/' + (L.local ? '?bus=local' : '') + '">Join another game</a></p></div>');
  }

  addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName)) return; var k = '1234'.indexOf(e.key), o = k >= 0 && e.key ? view.querySelectorAll('.pq .opt')[k] : null; if (o && !o.disabled) o.click(); });

  /* ---------- solo practice: General English, AI-written ---------- */
  var P = Object.assign({ level: 'B1', focus: 'mix', topic: '', count: 10 }, L.ls.get('live.practice') || {}), BANKS = null;
  function vPractice() {
    document.body.classList.add('light');
    show('<div class="join" style="max-width:560px;text-align:left"><h1 style="text-align:center;color:var(--navy)">Practise English</h1><p style="text-align:center;color:var(--muted)">Choose your level and a topic. AI writes new questions for you every time.</p><div id="pf"></div>' +
      '<button class="btn navy big" id="pgo" style="margin-top:20px">Start</button><div class="err" id="perr" style="color:var(--bad)"></div><p style="text-align:center;margin-top:16px"><button class="linkbtn" id="pback">Have a game PIN? Join a game</button></p></div>');
    var box = $('#pf'); box.innerHTML = L.genForm(P); L.genWire(box, P); teachBar();
    $('#pback').onclick = function () { document.body.classList.remove('light'); if (/[?&]practice/.test(location.search)) history.replaceState(null, '', location.pathname); vJoin(); };
    $('#pgo').onclick = startPractice;
  }
  async function startPractice() {
    L.ls.set('live.practice', P);
    var err = $('#perr'), go = $('#pgo'); go.disabled = true; err.style.color = 'var(--navy)'; err.textContent = '✨ Writing your questions…';
    var qs = null, note = '';
    var own = { source: 'gen', level: P.level, focus: P.focus, topic: P.topic }, only = L.bank && L.bank.ONLY.indexOf(P.level) >= 0;
    if (!only) try { qs = (await L.api('generate', { level: P.level, focus: P.focus, topic: P.topic, count: P.count })).qs; }
    catch (e) { note = e.status === 401 ? 'Sign in to your IF Academy account to get new AI questions every time. For now, here are questions from our course materials.' : e.code === 'quota' ? (e.free ? 'Free accounts get 6 AI rounds a day; full access gives unlimited practice (see My account). These questions come from our course materials.' : 'You have practised a lot today! These questions come from our course materials.') : 'AI is busy, so these questions come from our course materials.'; }
    var at = Date.now();
    if ((!qs || !qs.length) && L.bank && L.bank.wants(own) && await L.bank.load(own)) qs = L.bank.pick(own, +P.count || 10, 'practice', at + '|' + Math.random(), at);   // checked questions, unseen on this device first
    if (!qs || !qs.length) {
      try { if (!BANKS) BANKS = (await (await fetch('/live/banks.json')).json()).banks; qs = L.general(Object.assign({}, P, { count: P.count }), BANKS); } catch (e) { qs = []; }
    }
    if (!qs.length) { go.disabled = false; err.style.color = ''; err.textContent = 'Could not load questions. Check your internet.'; return; }
    S.solo = { at: at, qs: qs, i: 0, score: 0, ok: 0, streak: 0, best: 0, note: note };
    soloQ();
  }
  function soloQ() {
    var R = S.solo, q = R.qs[R.i], long = L.isLong(q.o);
    if (L.bank) L.bank.mark('practice', [q], R.at);
    document.body.classList.remove('light');
    show('<div class="pq"><div class="meta"><span>' + esc(L.genTitle(P)) + ' · ' + (R.i + 1) + ' / ' + R.qs.length + '</span><span class="score-chip">' + R.score + '</span></div>' +
      (R.note && R.i === 0 ? '<p style="font-size:14px;color:var(--gold)">' + esc(R.note) + '</p>' : '') +
      '<div class="prompt">' + L.qhtml(q.p, esc, q.o) + '</div>' +
      '<div class="opts' + (long ? ' long' : '') + L.ocls(q) + '">' + q.o.map(function (o, k) { return '<button class="opt o' + k + '" data-k="' + k + '"><span class="sh">' + L.SHAPES[k] + '</span>' + L.ohtml(q, k, esc) + '</button>'; }).join('') + '</div><div id="fb"></div></div>');
    view.querySelectorAll('.opt').forEach(function (b) {
      b.onclick = function () {
        if (R.done === R.i) return; R.done = R.i;
        var k = +b.dataset.k, ok = k === q.a;
        if (ok) { R.ok++; R.streak++; R.best = Math.max(R.best, R.streak); R.score += 100 + Math.min(R.streak - 1, 5) * 20; } else R.streak = 0;
        flash(ok);
        view.querySelectorAll('.opt').forEach(function (x) { var kk = +x.dataset.k; x.classList.add(kk === q.a ? 'pick' : 'dim'); });
        $('#fb').innerHTML = '<div style="text-align:center;padding:6px 4px"><b style="font-size:20px;color:' + (ok ? '#7fe0ae' : '#ff9d8a') + '">' + (ok ? 'Correct!' + (R.streak > 1 ? ' 🔥 ' + R.streak : '') : 'Answer: ' + esc(q.o[q.a])) + '</b>' + (q.x ? '<p style="margin-top:6px;color:rgba(255,255,255,.8)">' + esc(q.x) + '</p>' : '') + '<button class="btn" id="nx" style="margin-top:12px;width:100%">' + (R.i + 1 < R.qs.length ? 'Next →' : 'See my score') + '</button></div>';
        $('#nx').onclick = function () { R.i++; if (R.i < R.qs.length) soloQ(); else soloEnd(); };
      };
    });
  }
  function soloEnd() {
    var R = S.solo, pct = R.ok / R.qs.length;
    show('<div class="res good"><p>' + esc(L.genTitle(P)) + '</p><div class="big">' + R.ok + ' / ' + R.qs.length + '</div><div class="gain">' + R.score + ' points' + (R.best > 2 ? ' · best streak ' + R.best : '') + '</div>' +
      '<div class="rank">' + (pct >= .9 ? 'Excellent! Try the next level up.' : pct >= .7 ? 'Great work!' : pct >= .5 ? 'Good. Play again to beat your score.' : 'Keep practising. Try an easier level or a new topic.') + '</div>' +
      '<p style="margin-top:24px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn" id="again">New questions</button><button class="btn ghost" id="change">Change level or topic</button></p></div>');
    $('#again').onclick = function () { show('<div class="wait"><div class="pulse"></div><h2>Writing new questions…</h2></div>'); vPractice(); startPractice(); };
    $('#change').onclick = vPractice;
  }
  if (/[?&]practice\b/.test(location.search)) { vPractice(); return; }
  if (qsp.get('arena') && S.pin && qsp.get('name')) { show('<div class="wait"><div class="pulse"></div><h2>Joining the Arena game…</h2></div>'); vJoin().then(function () { join(S.pin, String(qsp.get('name')).slice(0, 24)); }); return; }   // invited from IF Arena

  // opened again without the PIN (closed the tab by accident): go back to the last game from the last 3 hours
  if (!S.pin) { var last = String(L.ls.get('live.last') || '').split('|'); if (last[0] && Date.now() - +last[1] < 3 * 3600e3) S.pin = last[0]; }
  if (S.pin && L.ls.get('live.p.' + S.pin) && L.ls.get('live.name')) { show('<div class="wait"><div class="pulse"></div><h2>Rejoining…</h2></div>'); vJoin().then(function () { join(S.pin, L.ls.get('live.name')); }); }
  else if (S.pin) vJoin();
  else vJoin();   // the PIN first; practice on one's own is the button below it, and /live/?practice opens it straight away
})();
