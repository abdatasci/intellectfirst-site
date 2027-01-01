/* IF City Tycoon — an original property-trading board game for business English (like Monopoly, with IF's own
   28-square board, businesses, prices and "Business News" cards). 2–6 players on one screen, people or computer.
   Buy businesses, charge rent, own a whole colour to double it, open branches, and plan your cash. Nobody goes out: the bank helps (29 Dec 2026).
   Every Business News card teaches one business word. Director, 10 Dec 2026. */
(function () {
  'use strict';
  var B = BB, $ = B.$, esc = B.esc, money = B.money;
  var GRP = { A: '#8d5a3b', B: '#5fb3e8', C: '#d14f9a', D: '#e07b28', E: '#d2485a', F: '#2f6fb2', T: '#555', U: '#9aa5b1' };
  var SQ = [
    { k: 'start', n: 'START', d: 'Collect $200 every time you pass' },
    { k: 'biz', n: 'Lemonade Stand', g: 'A', p: 60, ic: '🍋' },
    { k: 'news', n: 'Business News', ic: '📰' },
    { k: 'biz', n: 'Phone Repair', g: 'A', p: 70, ic: '📱' },
    { k: 'tax', n: 'Tax Office', v: 100, ic: '🧾' },
    { k: 'biz', n: 'Bus Company', g: 'T', p: 150, ic: '🚌' },
    { k: 'biz', n: 'Bakery', g: 'B', p: 100, ic: '🥐' },
    { k: 'audit', n: 'AUDIT', d: 'Just visiting' },
    { k: 'biz', n: 'Flower Shop', g: 'B', p: 100, ic: '💐' },
    { k: 'biz', n: 'Bookshop', g: 'B', p: 120, ic: '📚' },
    { k: 'news', n: 'Business News', ic: '📰' },
    { k: 'biz', n: 'Internet Provider', g: 'U', p: 150, ic: '📶' },
    { k: 'biz', n: 'Café', g: 'C', p: 140, ic: '☕' },
    { k: 'biz', n: 'Gym', g: 'C', p: 160, ic: '🏋️' },
    { k: 'break', n: 'COFFEE BREAK', d: 'Relax — nothing happens' },
    { k: 'biz', n: 'Cinema', g: 'D', p: 180, ic: '🎬' },
    { k: 'news', n: 'Business News', ic: '📰' },
    { k: 'biz', n: 'Hotel', g: 'D', p: 200, ic: '🏨' },
    { k: 'biz', n: 'Language School', g: 'D', p: 220, ic: '🎓' },
    { k: 'biz', n: 'Train Line', g: 'T', p: 150, ic: '🚆' },
    { k: 'biz', n: 'Restaurant', g: 'E', p: 240, ic: '🍽️' },
    { k: 'goaudit', n: 'GO TO AUDIT', d: 'The tax inspectors want to see you' },
    { k: 'biz', n: 'Tech Start-up', g: 'E', p: 260, ic: '💻' },
    { k: 'biz', n: 'Energy Company', g: 'U', p: 150, ic: '⚡' },
    { k: 'news', n: 'Business News', ic: '📰' },
    { k: 'biz', n: 'Shopping Mall', g: 'F', p: 300, ic: '🛍️' },
    { k: 'tax', n: 'Luxury Tax', v: 150, ic: '💎' },
    { k: 'biz', n: 'Bank Tower', g: 'F', p: 350, ic: '🏦' }
  ];
  var N = SQ.length, AUDIT = 7, START_CASH = 1500, PASS = 200;
  var NEWS = [
    { t: 'Your company wins a big <b>contract</b> with a hotel chain.', w: 'contract — a written legal agreement', f: ['cash', 150] },
    { t: 'The stock market falls. Pay $100 to cover your <b>losses</b>.', w: 'loss — money you lose in business', f: ['cash', -100] },
    { t: 'Your app goes viral! Every player pays you $20 for a <b>subscription</b>.', w: 'subscription — money paid regularly to use a service', f: ['each', 20] },
    { t: 'You get a <b>tax refund</b>. Collect $80.', w: 'tax refund — tax money the government pays back', f: ['cash', 80] },
    { t: 'You hire a <b>consultant</b> to improve your business. Pay $60.', w: 'consultant — an expert who gives professional advice', f: ['cash', -60] },
    { t: 'A magazine writes about your shop. Great <b>publicity</b>! Collect $100.', w: 'publicity — attention from newspapers, TV and the internet', f: ['cash', 100] },
    { t: 'You open a new office. Move forward 3 squares to look for <b>premises</b>.', w: 'premises — the building a business uses', f: ['move', 3] },
    { t: 'A <b>customer complaint</b>: pay $40 compensation.', w: 'complaint — when a customer says they are unhappy', f: ['cash', -40] },
    { t: 'Your shares pay a <b>dividend</b>. Collect $60.', w: 'dividend — part of a company’s profit paid to shareholders', f: ['cash', 60] },
    { t: 'You throw an office party. Pay every player $15 — good for <b>networking</b>!', w: 'networking — meeting people who can help your career', f: ['each', -15] },
    { t: 'An <b>auditor</b> finds a problem in your accounts. Go to the Audit office.', w: 'auditor — a person who checks a company’s financial records', f: ['audit'] },
    { t: 'You sign a <b>deal</b> at the Language School. Go there now (collect $200 if you pass START).', w: 'deal — an agreement in business', f: ['goto', 18] },
    { t: 'Your branches need repairs. Pay $25 for each <b>branch</b> you own.', w: 'branch — one shop or office of a bigger business', f: ['perbranch', 25] },
    { t: 'You win "Entrepreneur of the Year". Advance to START and collect $200.', w: 'entrepreneur — a person who starts a business', f: ['goto', 0] },
    { t: 'A <b>supplier</b> delivers late. Go back 3 squares.', w: 'supplier — a company that sells goods to another business', f: ['move', -3] },
    { t: 'Your business gets a government <b>grant</b>. Collect $120.', w: 'grant — money given for a special purpose, not paid back', f: ['cash', 120] },
    { t: 'You pay your staff a <b>bonus</b> for a great year. Pay $70.', w: 'bonus — extra money paid for good work', f: ['cash', -70] },
    { t: 'You <b>invest</b> in a solar farm. Collect $50 from the bank every… this time only!', w: 'invest — put money into something to make a profit', f: ['cash', 50] }
  ];
  var G = null;
  var save = function () { try { localStorage.setItem('tycoon', JSON.stringify(G)); } catch (e) {} };
  var cur = function () { return G.players[G.turn]; };
  var alive = function () { return G.players.filter(function (p) { return !p.out; }); };
  var groupOf = function (g) { return SQ.map(function (s, i) { return s.g === g ? i : -1; }).filter(function (i) { return i >= 0; }); };
  var ownsAll = function (pi, g) { return groupOf(g).every(function (i) { return G.own[i] === pi; }); };
  function rentOf(i, roll) {
    var s = SQ[i], o = G.own[i]; if (o == null) return 0;
    if (s.g === 'T') { var n = groupOf('T').filter(function (j) { return G.own[j] === o; }).length; return 25 * Math.pow(2, n - 1) * (n === 2 ? 2 : 1); }
    if (s.g === 'U') { var u = groupOf('U').filter(function (j) { return G.own[j] === o; }).length; return roll * (u === 2 ? 10 : 4); }
    var base = Math.round(s.p / 10), lv = G.lv[i] || 0;
    if (lv) return base * [1, 4, 9, 16][lv];
    return ownsAll(o, s.g) ? base * 2 : base;
  }
  var upCost = function (i) { return Math.round(SQ[i].p / 2); };
  var worth = function (pi) { var p = G.players[pi], w = p.cash - (p.debt || 0); Object.keys(G.own).forEach(function (i) { if (G.own[i] === pi) w += SQ[i].p + (G.lv[i] || 0) * upCost(i); }); return w; };
  function log(t) { G.log.unshift(t); G.log = G.log.slice(0, 40); }

  /* ---------- drawing ---------- */
  /* the town in the middle: one plot for each business; the light moves towards evening as the plots are bought */
  function town() {
    var ids = SQ.map(function (s, i) { return s.p ? i : -1; }).filter(function (i) { return i >= 0; }), sold = ids.filter(function (i) { return G.own[i] != null; }).length;
    var lots = ids.map(function (i) { var s = SQ[i], w = G.own[i]; return { h: 12 + s.p / 9, c: GRP[s.g], own: w != null ? G.players[w].color : null, lv: G.lv[i], ic: s.ic, n: s.n + (w != null ? ' · ' + G.players[w].name : ' · for sale, ' + money(s.p)) }; });
    lots.splice(9, 0, null); while (lots.length % 6) lots.push(null);
    return BBCity(lots, { cols: 6, light: sold / ids.length, still: matchMedia('(prefers-reduced-motion:reduce)').matches, label: 'The town: ' + sold + ' of ' + ids.length + ' businesses have an owner' });
  }
  function render(msg, acts) {
    var R = B.ringPos(N), p = cur();
    var h = '<div class="game"><div><div class="ring" style="grid-template-columns:repeat(' + R.g + ',1fr);grid-template-rows:repeat(' + R.g + ',1fr)">';
    SQ.forEach(function (s, i) {
      var pos = R.pos[i], corner = ['start', 'audit', 'break', 'goaudit'].indexOf(s.k) >= 0, o = G.own[i];
      h += '<div class="sq' + (corner ? ' corner' : '') + '" data-i="' + i + '" style="grid-row:' + pos[0] + ';grid-column:' + pos[1] + '">' +
        (s.g ? '<div class="band" style="background:' + GRP[s.g] + '"></div>' : '') +
        (s.ic ? '<span class="ic">' + s.ic + '</span>' : '') + '<span class="nm">' + esc(s.n) + '</span>' +
        (s.p ? '<span class="pr">' + money(s.p) + '</span>' : s.v ? '<span class="pr">pay ' + money(s.v) + '</span>' : '') +
        (o != null ? '<i class="own" style="background:' + G.players[o].color + '"></i>' : '') + (G.lv[i] ? '<span class="lv">' + '🏢'.repeat(G.lv[i]) + '</span>' : '') +
        '<div class="tokens">' + G.players.map(function (q) { return !q.out && q.pos === i ? '<span class="tok" style="background:' + q.color + '"></span>' : ''; }).join('') + '</div></div>';
    });
    h += '<div class="center"><h2>IF City Tycoon</h2><div class="who"><span class="dot" style="display:inline-block;vertical-align:middle;background:' + p.color + '"></span> <b>' + esc(p.name) + '</b>' + (p.ai ? ' 🤖' : '') + '</div>' +
      '<div class="dice"><span class="die" id="d1">' + B.FACE[G.dice[0]] + '</span><span class="die" id="d2">' + B.FACE[G.dice[1]] + '</span></div>' +
      '<div class="msg">' + (msg || '') + '</div><div class="acts" id="acts">' + (acts || '') + '</div>' +
      (G.end > 1 ? '<p class="mini">⏱ ' + Math.max(0, Math.ceil((G.end - Date.now()) / 60000)) + ' min left</p>' : '') + town() + '</div></div></div>';
    h += '<div class="side">' + G.players.map(function (q, pi) {
      var props = Object.keys(G.own).filter(function (i) { return G.own[i] === pi; }).map(Number).sort(function (a, b) { return a - b; });
      return '<div class="pl' + (pi === G.turn ? ' on' : '') + (q.out ? ' out' : '') + '"><h4><span class="dot" style="background:' + q.color + '"></span>' + esc(q.name) + (q.ai ? ' 🤖' : '') + (q.audit ? ' 🧾' : '') + '<span class="cash">' + (q.out ? 'out' : money(q.cash)) + '</span></h4>' +
        '<div class="props">' + props.map(function (i) { return '<i title="' + esc(SQ[i].n) + '" style="background:' + GRP[SQ[i].g] + '"></i>'; }).join('') + '</div>' + (q.out ? '' : '<div class="mini">Net worth ' + money(worth(pi)) + (q.debt ? ' · bank loan ' + money(q.debt) : '') + '</div>') + '</div>';
    }).join('') + '<div class="log">' + G.log.map(function (t) { return '<div>' + t + '</div>'; }).join('') + '</div><p><button class="btn ghost sm" id="fin">Finish and see the results</button> <button class="btn ghost sm" id="quit">New game</button></p></div></div>';
    $('#view').innerHTML = h;
    $('#fin').onclick = function () { if (confirm('Finish the game now and see who is the richest?')) G.end = 1, B.toast('The game finishes after this turn.'); };
    $('#quit').onclick = function () { if (confirm('Stop this game and start a new one?')) { localStorage.removeItem('tycoon'); setup(); } };
    document.querySelectorAll('.sq[data-i]').forEach(function (el) { el.onclick = function () { info(+el.dataset.i); }; });
  }
  function info(i) {
    var s = SQ[i], o = G.own[i];
    if (!s.p) return B.toast(s.n + (s.d ? ' — ' + s.d : ''));
    var base = Math.round(s.p / 10);
    B.modal('<span class="cardtag" style="background:' + GRP[s.g] + ';color:#fff">' + (s.g === 'T' ? 'Transport' : s.g === 'U' ? 'Utility' : 'Business') + '</span><h2>' + s.ic + ' ' + esc(s.n) + '</h2><p>Price: <b>' + money(s.p) + '</b> · Owner: <b>' + (o == null ? 'the bank' : esc(G.players[o].name)) + '</b></p>' +
      (s.g === 'T' ? '<p>Rent: $25 with one transport company, $100 with both.</p>' : s.g === 'U' ? '<p>Rent: 4 × the dice with one utility, 10 × the dice with both.</p>' :
        '<p>Rent: ' + money(base) + ' · whole colour ' + money(base * 2) + '<br>With branches: 1 → ' + money(base * 4) + ', 2 → ' + money(base * 9) + ', 3 → ' + money(base * 16) + '<br>A branch costs ' + money(upCost(i)) + '.</p>') +
      '<div class="row"><button class="btn" onclick="BB.close()">OK</button></div>');
  }

  /* ---------- money ---------- */
  function pay(pi, amt, to) {   // to: player index or null (the bank). Sells to the bank if needed; after that the bank lends the rest, so nobody goes out.
    var p = G.players[pi];
    p.cash -= amt; if (to != null) G.players[to].cash += amt;
    if (p.cash < 0) raise(pi);
    if (p.cash < 0) { var need = -p.cash; p.debt = (p.debt || 0) + need; p.cash = 0; log('🏦 The bank lends <b>' + esc(p.name) + '</b> ' + money(need) + '. Half of the money at START pays it back.'); B.toast('The bank lends ' + p.name + ' ' + money(need) + '.'); }
  }
  function raise(pi) {   // sell branches, then businesses, to the bank for half price until the cash is back above 0
    var p = G.players[pi], mine = Object.keys(G.own).filter(function (i) { return G.own[i] === pi; }).map(Number).sort(function (a, b) { return SQ[a].p - SQ[b].p; });
    mine.forEach(function (i) { while (p.cash < 0 && G.lv[i]) { G.lv[i]--; p.cash += Math.round(upCost(i) / 2); log(esc(p.name) + ' sold a branch of ' + esc(SQ[i].n) + '.'); } });
    mine.forEach(function (i) { if (p.cash < 0 && G.own[i] === pi) { delete G.own[i]; delete G.lv[i]; p.cash += Math.round(SQ[i].p / 2); log(esc(p.name) + ' sold ' + esc(SQ[i].n) + ' to the bank.'); } });
  }

  /* ---------- turns ---------- */
  async function turn() {
    if (checkEnd()) return;
    var p = cur();
    if (p.ai) { render('Thinking…'); await B.wait(700); await aiBuild(); return roll(); }
    var acts = '<button class="btn gold big" id="roll">🎲 Roll the dice</button>' + (buildable().length ? ' <button class="btn ghost" id="build">🏢 Open a branch</button>' : '');
    render(p.audit ? 'You are in the Audit office. Roll a double to leave, or pay $50.' : 'Your turn!', acts + (p.audit ? ' <button class="btn ghost" id="payaudit">Pay $50</button>' : ''));
    $('#roll').onclick = roll;
    var bd = $('#build'); if (bd) bd.onclick = buildMenu;
    var pa = $('#payaudit'); if (pa) pa.onclick = function () { pay(G.turn, 50, null); p.audit = 0; log(esc(p.name) + ' paid $50 to leave the Audit office.'); save(); turn(); };
  }
  async function roll() {
    var p = cur(), d = B.dice(2); G.dice = d; var dbl = d[0] === d[1];
    render('Rolling…'); ['#d1', '#d2'].forEach(function (s) { var el = $(s); if (el) el.classList.add('roll'); });
    await B.wait(550);
    if (p.audit) {
      if (dbl) { p.audit = 0; log(esc(p.name) + ' rolled a double and leaves the Audit office.'); }
      else { p.audit++; if (p.audit > 3) { pay(G.turn, 50, null); p.audit = 0; log(esc(p.name) + ' paid $50 after three tries.'); } else { log(esc(p.name) + ' stays in the Audit office.'); return endTurn(false); } }
    }
    await move(d[0] + d[1]);
    await land(d[0] + d[1]);
    endTurn(dbl && !p.audit && !p.out);
  }
  async function move(n) {
    var p = cur(), step = n > 0 ? 1 : -1;
    for (var k = 0; k < Math.abs(n); k++) {
      p.pos = (p.pos + step + N) % N;
      if (p.pos === 0 && step > 0) { p.cash += PASS; log(esc(p.name) + ' passed START: +' + money(PASS) + '.'); if (p.debt) { var back = Math.min(p.debt, PASS / 2); p.debt -= back; p.cash -= back; log(esc(p.name) + ' paid back ' + money(back) + ' to the bank.'); } }
      render('Moving…'); await B.wait(140);
    }
  }
  async function land(roll) {
    var p = cur(), s = SQ[p.pos], pi = G.turn;
    if (s.k === 'goaudit') { p.pos = AUDIT; p.audit = 1; log('🧾 ' + esc(p.name) + ' goes to the Audit office.'); return; }
    if (s.k === 'tax') { pay(pi, s.v, null); log(esc(p.name) + ' paid ' + money(s.v) + ' at the ' + esc(s.n) + '.'); return B.toast(p.name + ' pays ' + money(s.v) + ' tax'); }
    if (s.k === 'news') return news();
    if (s.k !== 'biz') return;
    var o = G.own[p.pos];
    if (o == null) {
      if (p.cash < s.p) { log(esc(p.name) + ' cannot afford ' + esc(s.n) + '.'); if(G.opt.auction)return auction(p.pos); return; }
      var buy = p.ai ? p.cash - s.p >= 120 : await B.ask('<span class="cardtag">For sale</span><h2>' + s.ic + ' ' + esc(s.n) + '</h2><p>Buy it for <b>' + money(s.p) + '</b>? You have ' + money(p.cash) + '. Rent from visitors: ' + money(Math.round(s.p / 10)) + (s.g === 'T' || s.g === 'U' ? ' or more' : '') + '.</p><p>Cash after buying: <b>' + money(p.cash-s.p) + '</b>. Compare it with rent and tax you may need to pay next.</p>', [['Buy for ' + money(s.p), true], ['No, thanks', false]]);
      if (buy) {
        p.cash -= s.p; G.own[p.pos] = pi; log('🏷️ <b>' + esc(p.name) + '</b> bought ' + esc(s.n) + ' for ' + money(s.p) + '.');
        if (G.opt.speak && !p.ai) {
          var ok = await B.ask('<h2>🎤 Pitch bonus</h2><p>Tell the class in English why <b>' + esc(s.n) + '</b> is a good investment. (“I bought it because…”)</p><p>Does the class agree?</p>', [['Yes, +$20', true], ['No', false]]);
          if (ok) { p.cash += 20; log('🎤 ' + esc(p.name) + ' gave a good pitch: +$20.'); }
        }
      } else if (G.opt.auction) await auction(p.pos);
      return;
    }
    if (o === pi || G.players[o].out) return;
    if (G.players[o].audit) { log(esc(G.players[o].name) + ' is being audited — no rent this time.'); return; }
    var r = rentOf(p.pos, roll); pay(pi, r, o);
    log('💸 ' + esc(p.name) + ' paid ' + money(r) + ' rent to ' + esc(G.players[o].name) + ' (' + esc(s.n) + ').');
    B.toast(p.name + ' pays ' + money(r) + ' rent to ' + G.players[o].name);
    if (!p.ai) await B.wait(300);
  }
  /* One sealed offer from each eligible player. Same menu and cash cap for computer and human. */
  function bidOptions(price,cash) { return [.5,.75,1,1.25].map(function(m){return Math.round(price*m/5)*5;}).filter(function(v,i,L){return v>0&&v<=cash&&L.indexOf(v)===i;}); }
  async function auction(i) {
    if(G.own[i]!=null)return;
    var s=SQ[i], offers=[], n=G.players.length;
    for(var k=0;k<n;k++){
      var qi=(G.turn+k)%n,q=G.players[qi]; if(q.out||q.audit)continue;
      var opts=bidOptions(s.p,q.cash); if(!opts.length)continue;
      var bid=0;
      if(q.ai){
        var near=Object.keys(G.own).some(function(j){return G.own[j]===qi&&SQ[j].g===s.g;}), pct=near?1.25:.75;
        bid=opts.filter(function(v){return v<=s.p*pct&&q.cash-v>=120;}).pop()||0;
      } else {
        bid=await B.ask('<span class="cardtag">Sealed auction</span><h2>'+esc(q.name)+': bid for '+esc(s.n)+'</h2><p>Listed price '+money(s.p)+'. You have '+money(q.cash)+'. Every eligible player makes one offer without seeing earlier bids. Highest bid wins; a tie goes to the first bidder.</p>',opts.map(function(v){return [money(v)+' · leaves '+money(q.cash-v),v];}).concat([['Pass',0]]));
      }
      if(bid>0&&opts.indexOf(bid)>=0)offers.push({i:qi,bid:bid});
    }
    offers.sort(function(a,b){return b.bid-a.bid;});
    if(!offers.length){log('No offers for '+esc(s.n)+'. It stays with the bank.');return;}
    var winner=offers[0],q=G.players[winner.i];
    if(G.own[i]!=null||winner.bid>q.cash)return;
    q.cash-=winner.bid;G.own[i]=winner.i;
    log('Auction: <b>'+esc(q.name)+'</b> buys '+esc(s.n)+' for '+money(winner.bid)+'.');
    if(G.players.some(function(p){return !p.ai&&!p.out;}))await B.ask('<h2>Auction result</h2><p>'+esc(q.name)+' won '+esc(s.n)+' for '+money(winner.bid)+'.</p>',[['Continue',1]]);
  }
  async function news() {
    var p = cur(), pi = G.turn, c = NEWS[G.deck.pop()]; if (!G.deck.length) G.deck = B.shuffle(NEWS.map(function (_, i) { return i; }));
    if (!p.ai) await B.ask('<span class="cardtag">📰 Business News</span><p style="font-size:19px">' + c.t + '</p><p class="glossary"><b>Word:</b> ' + esc(c.w) + '</p>', [['OK', 1]]);
    else { B.toast('📰 ' + c.t.replace(/<[^>]+>/g, '')); await B.wait(900); }
    log('📰 ' + esc(p.name) + ': ' + c.t);
    var f = c.f;
    if (f[0] === 'cash') { if (f[1] >= 0) p.cash += f[1]; else pay(pi, -f[1], null); }
    else if (f[0] === 'each') alive().forEach(function (q) { var qi = G.players.indexOf(q); if (qi === pi) return; if (f[1] > 0) pay(qi, f[1], pi); else pay(pi, -f[1], qi); });
    else if (f[0] === 'audit') { p.pos = AUDIT; p.audit = 1; }
    else if (f[0] === 'perbranch') { var n = Object.keys(G.lv).reduce(function (a, i) { return a + (G.own[i] === pi ? G.lv[i] : 0); }, 0); if (n) pay(pi, n * f[1], null); }
    else if (f[0] === 'move') { await move(f[1]); await land(G.dice[0] + G.dice[1]); }
    else if (f[0] === 'goto') { var steps = (f[1] - p.pos + N) % N; await move(steps); if (f[1] !== 0) await land(G.dice[0] + G.dice[1]); }
  }
  function buildable() {
    var pi = G.turn, p = cur();
    return Object.keys(G.own).map(Number).filter(function (i) { var s = SQ[i]; return G.own[i] === pi && s.g !== 'T' && s.g !== 'U' && ownsAll(pi, s.g) && (G.lv[i] || 0) < 3 && p.cash >= upCost(i); });
  }
  function buildMenu(back) {
    if (typeof back !== 'function') back=turn;
    var list = buildable();
    var m = B.modal('<h2>🏢 Open a branch</h2><p>You own every business in these colours. A branch makes the rent much higher.</p>' + list.map(function (i) { return '<p><button class="btn ghost" data-b="' + i + '" style="width:100%;text-align:left">' + SQ[i].ic + ' ' + esc(SQ[i].n) + ' — ' + money(upCost(i)) + ' (branches: ' + (G.lv[i] || 0) + '/3)</button></p>'; }).join('') + '<div class="row"><button class="btn" id="bx">Done</button></div>');
    m.onclick = function (e) { var b = e.target.closest('[data-b]'); if (b) { var i = +b.dataset.b; cur().cash -= upCost(i); G.lv[i] = (G.lv[i] || 0) + 1; log('🏢 ' + esc(cur().name) + ' opened a branch of ' + esc(SQ[i].n) + '.'); save(); B.close(); back(); } if (e.target.id === 'bx') { B.close(); back(); } };
  }
  async function aiBuild() { var l; while ((l = buildable()).length && cur().cash - upCost(l[0]) >= 250) { var i = l[0]; cur().cash -= upCost(i); G.lv[i] = (G.lv[i] || 0) + 1; log('🏢 ' + esc(cur().name) + ' opened a branch of ' + esc(SQ[i].n) + '.'); } }
  function endTurn(again) {
    save(); if (checkEnd()) return;
    var p = cur();
    if (again) { if (!p.ai) { render('You rolled a double — roll again!', '<button class="btn gold big" id="roll">🎲 Roll again</button>'); $('#roll').onclick = roll; return; } return setTimeout(roll, 600); }
    if (!p.ai) { render('', '<button class="btn gold" id="next">End turn ✓</button>' + (buildable().length ? ' <button class="btn ghost" id="build">🏢 Open a branch</button>' : '')); $('#next').onclick = next; var bd = $('#build'); if (bd) bd.onclick = function () { buildMenu(function(){endTurn(false);}); }; return; }
    setTimeout(next, 500);
  }
  function next() { do { G.turn = (G.turn + 1) % G.players.length; } while (cur().out); save(); turn(); }
  function checkEnd() {
    var a = alive();
    if (a.length > 1 && !(G.end && Date.now() > G.end)) return false;
    var rk = a.map(function (p) { return { p: p, w: worth(G.players.indexOf(p)) }; }).sort(function (x, y) { return y.w - x.w; });
    localStorage.removeItem('tycoon');
    $('#view').innerHTML = '<div class="setup"><h1>🏆 ' + esc(rk[0].p.name) + ' wins!</h1><p class="lead">' + 'The richest player wins. Everybody played to the end.' + '</p><div class="card">' +
      rk.map(function (x, i) { return '<div class="prow"><span class="dot" style="background:' + x.p.color + '"></span><b style="flex:1">' + (i + 1) + '. ' + esc(x.p.name) + '</b>' + money(x.w) + '</div>'; }).join('') + '</div>' +
      '<div class="card glossary"><h3>Business words from this game</h3>' + NEWS.map(function (c) { return '<div>• ' + esc(c.w) + '</div>'; }).join('') + '</div><p><button class="btn gold big" id="again">Play again</button></p></div>';
    $('#again').onclick = setup;
    return true;
  }

  function setup() {
    var saved = null; try { saved = JSON.parse(localStorage.getItem('tycoon')); } catch (e) {}
    var mins = 30;
    B.setupForm({ game: 'city', card: 'city-tycoon', home: setup, title: 'IF City Tycoon', lead: 'Buy businesses, charge rent and grow your empire — in English.',
      speakLabel: 'Pitch bonus: +$20 when you tell the class why your new business is a good investment', speakDefault: true,
      extra: '<label class="chk"><input type="checkbox" id="auction" checked> Sealed auctions: bid on a business when the landing player passes</label><h3>Game length</h3><div class="seg" id="len">' + [[20, '20 min'], [30, '30 min'], [45, '45 min'], [0, 'Until we stop']].map(function (x) { return '<button data-v="' + x[0] + '"' + (x[0] === mins ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>',
      bind: function () { $('#len').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; mins = +b.dataset.v; this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; },
      resume: saved ? function () { G = saved; turn(); } : null,
      rules: '<ol><li>Roll the dice and move. Land on a business nobody owns? You can buy it.</li><li>Land on someone else’s business: pay them rent. Own every business of one colour and the rent doubles.</li><li>Own a whole colour? Open branches (up to 3) to make the rent much higher.</li><li>Pass START: collect $200. 📰 Business News cards bring surprises — and a new business word.</li><li>GO TO AUDIT sends you to the Audit office: roll a double or pay $50 to leave. No rent is collected while you are there.</li><li>Run out of money and your businesses are sold to the bank. Still not enough? The bank lends you the rest, and you pay it back at START. Nobody goes out. The richest player at the end wins.</li></ol>'
    }, function (ps, opt) {
      opt.mins = mins; opt.auction=$('#auction').checked;
      G = { players: ps.map(function (p) { return { name: p.name, ai: p.ai, color: p.color, cash: START_CASH, pos: 0, audit: 0, out: false }; }), own: {}, lv: {}, turn: 0, dice: [1, 1], log: [], opt: opt,
        deck: B.shuffle(NEWS.map(function (_, i) { return i; })), end: mins ? Date.now() + mins * 60000 : 0 };
      log('The game begins. Everyone has ' + money(START_CASH) + '.'); save(); turn();
    });
  }
  setup();
  window.__ty = { bidOptions:bidOptions, pay:pay, G: function () { return G; } };
})();
