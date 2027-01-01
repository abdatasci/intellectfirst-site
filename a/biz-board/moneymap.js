/* IF Money Map — an original personal-finance board game for business English (with IF's own jobs,
   deals, board and numbers). Each player starts with a job, a salary and monthly expenses. Buy assets that pay
   passive income; when your passive income is bigger than your expenses, you are financially free and win.
   Every card teaches a money word; each player's income statement and balance sheet are always on screen.
   2–6 players on one screen, people or computer. Director, 10 Dec 2026. */
(function () {
  'use strict';
  var B = BB, $ = B.$, esc = B.esc, money = B.money;
  var JOBS = [
    { n: 'Teacher', ic: '🧑‍🏫', sal: 3300, cash: 1200, ex: { Rent: 900, Food: 450, Transport: 250, 'Phone & internet': 100, Other: 350 }, debt: { 'Student loan': [9000, 90] } },
    { n: 'Nurse', ic: '🧑‍⚕️', sal: 3600, cash: 1000, ex: { Rent: 950, Food: 450, Transport: 300, 'Phone & internet': 100, Other: 400 }, debt: { 'Car loan': [6000, 150] } },
    { n: 'Engineer', ic: '👷', sal: 5200, cash: 1500, ex: { Rent: 1300, Food: 600, Transport: 350, 'Phone & internet': 120, Other: 700 }, debt: { 'Car loan': [12000, 300], 'Credit card': [3000, 120] } },
    { n: 'Programmer', ic: '👩‍💻', sal: 6000, cash: 2000, ex: { Rent: 1500, Food: 650, Transport: 300, 'Phone & internet': 150, Other: 900 }, debt: { 'Credit card': [5000, 200] } },
    { n: 'Shop manager', ic: '🧑‍💼', sal: 3900, cash: 900, ex: { Rent: 1000, Food: 500, Transport: 300, 'Phone & internet': 100, Other: 450 }, debt: { 'Car loan': [8000, 200] } },
    { n: 'Doctor', ic: '👨‍⚕️', sal: 9500, cash: 3000, ex: { Rent: 2400, Food: 900, Transport: 500, 'Phone & internet': 150, Other: 1500 }, debt: { 'Student loan': [40000, 400], 'Car loan': [20000, 450] } },
    { n: 'Taxi driver', ic: '🚕', sal: 2700, cash: 700, ex: { Rent: 750, Food: 400, Transport: 350, 'Phone & internet': 80, Other: 250 }, debt: { 'Car loan': [7000, 180] } },
    { n: 'Graphic designer', ic: '🎨', sal: 4200, cash: 1100, ex: { Rent: 1100, Food: 500, Transport: 250, 'Phone & internet': 120, Other: 550 }, debt: { 'Laptop loan': [2500, 100] } }
  ];
  // board: 24 squares round the edge
  var BOARD = ['payday', 'opp', 'spend', 'opp', 'market', 'opp', 'payday', 'opp', 'family', 'payday', 'spend', 'opp', 'charity', 'opp', 'market', 'course', 'opp', 'spend', 'layoff', 'opp', 'market', 'payday', 'spend', 'opp'];
  var KIND = {
    payday: { n: 'PAYDAY', ic: '💰', c: '#2f9a68', d: 'Collect your monthly cash flow' },
    opp: { n: 'Opportunity', ic: '🔑', c: '#1f6fb2', d: 'A small or big deal to buy' },
    spend: { n: 'Spend', ic: '🛒', c: '#D2485A', d: 'An unexpected expense' },
    market: { n: 'Market', ic: '📈', c: '#7b4fb6', d: 'A buyer, or share prices change' },
    family: { n: 'Family', ic: '👶', c: '#e07b28', d: 'Your family grows: more expenses' },
    charity: { n: 'Charity', ic: '🤝', c: '#C8A55B', d: 'Give 10% of your salary: roll 2 dice for 3 turns' },
    course: { n: 'Course', ic: '🎓', c: '#0B1930', d: 'Pay for a course: a higher salary for ever' },
    layoff: { n: 'Laid off', ic: '📦', c: '#555', d: 'Pay one month of expenses, miss 2 turns' }
  };
  var STOCKS = { IFT: 'IFTech', GRN: 'GreenPower', SLK: 'SilkRoad Retail' };
  var SMALL = [
    { k: 'stock', s: 'IFT', p: 10, t: 'IFTech, a young software company, sells <b>shares</b> at $10 each.', w: 'share — a small part of a company that you can buy' },
    { k: 'stock', s: 'IFT', p: 5, t: 'Bad news for IFTech: its <b>share price</b> falls to $5.', w: 'share price — how much one share costs today' },
    { k: 'stock', s: 'GRN', p: 20, t: 'GreenPower builds wind farms. Shares are $20. Good for the <b>long term</b>?', w: 'long term — over many years' },
    { k: 'stock', s: 'SLK', p: 15, t: 'SilkRoad Retail opens 10 new shops. Shares cost $15.', w: 'retail — selling things to customers in shops' },
    { k: 'asset', n: 'Vending machine', cost: 2500, down: 2500, cf: 180, t: 'Buy a <b>vending machine</b> at a busy station. It earns $180 a month.', w: 'vending machine — a machine that sells drinks or snacks' },
    { k: 'asset', n: 'Room to rent', cost: 1500, down: 1500, cf: 120, t: 'Furnish your spare room and <b>rent it out</b>: +$120 a month.', w: 'rent out — let someone use your property for money' },
    { k: 'asset', n: 'Online course', cost: 2000, down: 2000, cf: 160, t: 'Record an online English course and sell it. <b>Royalties</b>: +$160 a month.', w: 'royalties — money paid every time your work is sold' },
    { k: 'asset', n: 'Small studio flat', cost: 40000, down: 4000, cf: 220, mort: 36000, type: 'flat', t: 'A studio flat for $40,000: <b>down payment</b> $4,000, the rest is a <b>mortgage</b>. Rent pays +$220 a month.', w: 'down payment — the part of the price you pay now; mortgage — a bank loan to buy property' },
    { k: 'asset', n: 'Coffee cart', cost: 3500, down: 3500, cf: 250, t: 'Buy a coffee cart near a university. <b>Profit</b>: +$250 a month.', w: 'profit — money you keep after paying all costs' },
    { k: 'asset', n: 'Parking space', cost: 6000, down: 1000, cf: 60, mort: 5000, type: 'parking', t: 'A parking space in the city centre: $1,000 down, +$60 a month.', w: 'asset — something you own that has value or makes money' }
  ];
  var BIG = [
    { k: 'asset', n: '2-bedroom flat', cost: 70000, down: 7000, cf: 450, mort: 63000, type: 'flat2', t: 'A 2-bedroom flat near the park. $7,000 down, <b>cash flow</b> +$450 a month.', w: 'cash flow — the money that comes in minus the money that goes out' },
    { k: 'asset', n: 'Car wash', cost: 90000, down: 15000, cf: 1300, mort: 75000, type: 'biz', t: 'A busy car wash is for sale. $15,000 down, <b>net income</b> +$1,300 a month.', w: 'net income — income after costs' },
    { k: 'asset', n: 'Small hotel', cost: 180000, down: 25000, cf: 2200, mort: 155000, type: 'biz', t: 'A 12-room <b>guesthouse</b> by the lake. $25,000 down, +$2,200 a month.', w: 'guesthouse — a small, cheap hotel' },
    { k: 'asset', n: 'Duplex', cost: 110000, down: 10000, cf: 700, mort: 100000, type: 'duplex', t: 'A duplex (two homes in one building). Rent both: +$700 a month for $10,000 down.', w: 'tenant — a person who pays rent to live in your property' },
    { k: 'asset', n: 'Language school franchise', cost: 60000, down: 12000, cf: 1100, mort: 48000, type: 'biz', t: 'Open a language school <b>franchise</b>: $12,000 down, +$1,100 a month.', w: 'franchise — the right to use a famous brand for your business' },
    { k: 'asset', n: 'Office block share', cost: 50000, down: 20000, cf: 1500, mort: 30000, type: 'biz', t: 'Join <b>partners</b> to buy an office block: $20,000 down, +$1,500 a month.', w: 'partner — a person who owns a business with you' }
  ];
  var SPEND = [
    { v: 800, t: 'Your phone breaks. A new one costs $800.', w: 'expense — money you spend' },
    { v: 350, t: 'A friend’s wedding: present and new clothes, $350.', w: 'budget — a plan for how to spend money' },
    { v: 600, t: 'Your car needs new tyres and a <b>repair</b>: $600.', w: 'repair — fixing something that is broken' },
    { v: 1200, t: 'A summer holiday by the sea: $1,200. Worth it?', w: 'impulse buy — something you buy without planning' },
    { v: 250, t: 'A big dinner out with the family: $250.', w: 'bill — the paper that says how much you must pay' },
    { v: 1500, t: 'A new sofa for the living room: $1,500.', w: 'liability — something that takes money out of your pocket' },
    { v: 400, t: 'A gym membership for a year: $400.', w: 'membership — paying to belong to a club' },
    { v: 900, t: 'Concert tickets and a weekend in the city: $900.', w: 'splurge — spend a lot of money on something you enjoy' }
  ];
  var MARKET = [
    { k: 'price', s: 'IFT', p: 40, t: 'IFTech launches a hit app! Shares jump to <b>$40</b>. Everyone may sell.', w: 'launch — start selling a new product' },
    { k: 'price', s: 'IFT', p: 1, t: 'IFTech goes <b>bankrupt</b>. Its shares are now worth $1.', w: 'bankrupt — unable to pay debts' },
    { k: 'price', s: 'GRN', p: 35, t: 'GreenPower gets a government contract. Shares rise to $35.', w: 'rise — go up' },
    { k: 'price', s: 'SLK', p: 30, t: 'SilkRoad Retail has a record year. Shares rise to $30.', w: 'record year — the best year ever' },
    { k: 'price', s: 'SLK', p: 5, t: 'Online shopping hurts SilkRoad Retail. Shares fall to $5.', w: 'fall — go down' },
    { k: 'buyer', type: 'flat', p: 60000, t: 'A young couple wants a studio flat: they offer $60,000. Anyone with one may sell.', w: 'offer — the price someone says they will pay' },
    { k: 'buyer', type: 'flat2', p: 110000, t: 'A buyer offers $110,000 for a 2-bedroom flat. Anyone with one may sell.', w: 'capital gain — profit from selling something for more than you paid' },
    { k: 'buyer', type: 'duplex', p: 150000, t: 'An investor offers $150,000 for a duplex.', w: 'investor — a person who puts money into something to make a profit' },
    { k: 'buyer', type: 'biz', p: 0, mult: 1.6, t: 'A big company wants to buy small businesses: 1.6 × the price you paid.', w: 'takeover — when one company buys another' },
    { k: 'buyer', type: 'parking', p: 12000, t: 'The city needs parking: $12,000 for a parking space.', w: 'demand — how much people want something' }
  ];
  var N = BOARD.length;
  var G = null;
  var save = function () { try { localStorage.setItem('moneymap', JSON.stringify(G)); } catch (e) {} };
  var cur = function () { return G.players[G.turn]; };
  // the numbers of one player
  function fin(p) {
    var passive = p.assets.reduce(function (a, x) { return a + x.cf; }, 0);
    var debtPay = Object.keys(p.debt).reduce(function (a, k) { return a + p.debt[k][1]; }, 0);
    var exp = Object.keys(p.ex).reduce(function (a, k) { return a + p.ex[k]; }, 0) + debtPay;
    return { passive: passive, exp: exp, income: p.sal + passive, flow: p.sal + passive - exp };
  }
  function log(t) { G.log.unshift(t); G.log = G.log.slice(0, 40); }
  function borrow(p, need) {   // the bank lends in $1,000 steps; each $1,000 costs $100 a month
    var k = Math.ceil(need / 1000) * 1000; if (k <= 0) return 0;
    var d = p.debt['Bank loan'] || [0, 0]; d[0] += k; d[1] += k / 10; p.debt['Bank loan'] = d; p.cash += k;
    log('🏦 ' + esc(p.name) + ' took a <b>bank loan</b> of ' + money(k) + ' (+' + money(k / 10) + ' a month).'); return k;
  }
  function reserveGoal(p) { return Math.ceil(fin(p).exp*2/500)*500; }
  function reserveMove(p,amount) { if(amount>0&&p.cash>=amount){p.cash-=amount;p.reserve=(p.reserve||0)+amount;return true;} if(amount<0&&(p.reserve||0)>=-amount){p.reserve+=amount;p.cash-=amount;return true;} return false; }
  function payOut(p, v) { if (G.opt.reserve && p.cash<v && (p.reserve||0)>0 && p.ai)reserveMove(p,-Math.min(v-p.cash,p.reserve)); if (p.cash < v) borrow(p, v - p.cash); p.cash -= v; }

  /* ---------- drawing ---------- */
  function statement(p,active) {
    var f = fin(p), pct = Math.min(100, Math.round(f.passive / Math.max(1, f.exp) * 100));
    return '<div class="card" style="margin:0 0 8px;padding:12px"><h3 style="margin-top:0"><span class="dot" style="display:inline-block;background:' + p.color + '"></span> ' + esc(p.name) + ' · ' + p.job.ic + ' ' + esc(p.job.n) + '</h3>' +
      '<div class="mini">Freedom: passive income ' + money(f.passive) + ' of ' + money(f.exp) + ' expenses</div><div style="height:10px;background:#eee;border-radius:6px;overflow:hidden;margin:4px 0 8px"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#C8A55B,#2f9a68)"></div></div>' +
      '<table class="stat"><tr><td><b>Income</b></td><td></td></tr><tr><td>Salary</td><td>' + money(p.sal) + '</td></tr>' + p.assets.map(function (a) { return '<tr><td>' + esc(a.n) + (a.qty ? ' ×' + a.qty : '') + '</td><td class="up">+' + money(a.cf).slice(0) + '</td></tr>'; }).filter(function (_, i) { return p.assets[i].cf; }).join('') +
      '<tr><td><b>Expenses</b></td><td></td></tr>' + Object.keys(p.ex).map(function (k) { return '<tr><td>' + esc(k) + '</td><td>' + money(p.ex[k]) + '</td></tr>'; }).join('') + Object.keys(p.debt).map(function (k) { return '<tr><td>' + esc(k) + ' payment</td><td>' + money(p.debt[k][1]) + '</td></tr>'; }).join('') +
      '<tr class="tot"><td>Monthly cash flow</td><td class="' + (f.flow >= 0 ? 'up' : 'down') + '">' + money(f.flow) + '</td></tr><tr><td>Cash</td><td>' + money(p.cash) + '</td></tr></table>' +
      '<details class="mini"><summary>Balance sheet</summary><table class="stat"><tr><td><b>Assets</b></td><td></td></tr>' + p.assets.map(function (a) { return '<tr><td>' + esc(a.n) + (a.qty ? ' (' + a.qty + ' × ' + money(G.price[a.s]) + ')' : '') + '</td><td>' + money(a.qty ? a.qty * G.price[a.s] : a.cost) + '</td></tr>'; }).join('') +
      '<tr><td><b>Liabilities</b></td><td></td></tr>' + Object.keys(p.debt).map(function (k) { return '<tr><td>' + esc(k) + '</td><td>' + money(p.debt[k][0]) + '</td></tr>'; }).join('') + p.assets.filter(function (a) { return a.mort; }).map(function (a) { return '<tr><td>Mortgage: ' + esc(a.n) + '</td><td>' + money(a.mort) + '</td></tr>'; }).join('') + '</table></details>' +
      (p.ai || !active ? '' : '<div class="acts" style="justify-content:flex-start;margin-top:8px"><button class="btn ghost sm" id="loan">🏦 Borrow $1,000</button>' + (p.debt['Bank loan'] && p.cash >= 1000 ? '<button class="btn ghost sm" id="repay">Repay $1,000</button>' : '') + '</div>') + '</div>';
  }
  /* the street in the middle belongs to the player whose turn it is: every asset adds a building, and it becomes evening as freedom gets closer */
  function town(p) {
    var f = fin(p), pct = Math.min(1, Math.max(0, f.passive / Math.max(1, f.exp))), lots = [{ h: 20 + pct * 26, c: '#C8A55B', own: p.color, ic: '🏠', n: p.name + '’s home' }];
    p.assets.slice(0, 14).forEach(function (a) { lots.push({ h: a.qty ? 40 : 16 + Math.min(34, Math.max(0, a.cf) / 30), c: a.qty ? '#7a4fb5' : a.mort ? '#2f6fb0' : '#2f9a68', own: p.color, ic: a.qty ? '📈' : a.mort ? '🏘️' : '🏪', n: a.n }); });
    while (lots.length < 15) lots.push(lots.length % 4 === 2 ? null : {}); return BBCity(lots, { cols: 5, light: pct, still: matchMedia('(prefers-reduced-motion:reduce)').matches, label: p.name + '’s street: ' + p.assets.length + ' assets' });
  }
  function render(msg, acts) {
    var R = B.ringPos(N), p = cur(), h = '<div class="game"><div><div class="ring" style="grid-template-columns:repeat(' + R.g + ',1fr);grid-template-rows:repeat(' + R.g + ',1fr)">';
    BOARD.forEach(function (k, i) {
      var K = KIND[k], pos = R.pos[i];
      h += '<div class="sq" data-k="' + k + '" style="grid-row:' + pos[0] + ';grid-column:' + pos[1] + ';background:linear-gradient(' + K.c + '22,' + K.c + '22),#fff"><div class="band" style="background:' + K.c + '"></div><span class="ic">' + K.ic + '</span><span class="nm">' + K.n + '</span>' +
        '<div class="tokens">' + G.players.map(function (q) { return q.pos === i ? '<span class="tok" style="background:' + q.color + '"></span>' : ''; }).join('') + '</div></div>';
    });
    h += '<div class="center"><h2>IF Money Map</h2><div class="who"><span class="dot" style="display:inline-block;vertical-align:middle;background:' + p.color + '"></span> <b>' + esc(p.name) + '</b>' + (p.ai ? ' 🤖' : '') + ' · ' + p.job.ic + ' ' + esc(p.job.n) + (p.skip ? ' · ⏸ ' + p.skip : '') + (p.charity ? ' · 🤝 ' + p.charity : '') + '</div>' +
      '<div class="dice">' + G.dice.map(function (d) { return '<span class="die">' + B.FACE[d] + '</span>'; }).join('') + '</div><div class="msg">' + (msg || '') + '</div><div class="acts" id="acts">' + (acts || '') + '</div>' +
      '<p class="mini">Shares today: ' + Object.keys(STOCKS).map(function (s) { return s + ' ' + money(G.price[s]); }).join(' · ') + (G.end ? ' · ⏱ ' + Math.max(0, Math.ceil((G.end - Date.now()) / 60000)) + ' min left' : '') + '</p>' + town(p) + '</div></div></div>';
    h += '<div class="side">' + statement(p,!!acts) + (G.opt.reserve?'<div class="pl"><h4>Emergency reserve <span class="cash">'+money(p.reserve||0)+'</span></h4><div class="mini">Goal: '+money(reserveGoal(p))+' (two months of expenses)</div>'+(!p.ai&&acts?'<div class="acts"><button class="btn ghost sm" id="save500" '+(p.cash>=500?'':'disabled')+'>Save $500</button><button class="btn ghost sm" id="use500" '+(p.reserve>=500?'':'disabled')+'>Release $500</button></div>':'')+'</div>':'') + G.players.filter(function (q) { return q !== p; }).map(function (q) { var f = fin(q); return '<div class="pl"><h4><span class="dot" style="background:' + q.color + '"></span>' + esc(q.name) + (q.ai ? ' 🤖' : '') + '<span class="cash">' + money(q.cash) + '</span></h4><div class="mini">' + q.job.ic + ' ' + esc(q.job.n) + ' · passive ' + money(f.passive) + ' / expenses ' + money(f.exp) + '</div></div>'; }).join('') +
      '<div class="log">' + G.log.map(function (t) { return '<div>' + t + '</div>'; }).join('') + '</div><p><button class="btn ghost sm" id="quit">New game</button></p></div></div>';
    $('#view').innerHTML = h;
    $('#quit').onclick = function () { if (confirm('Stop this game and start a new one?')) { localStorage.removeItem('moneymap'); setup(); } };
    var se=$('#save500'), re=$('#use500');
    if(se)se.onclick=function(){if(reserveMove(p,500)){save();render(msg,acts);rebind();}};
    if(re)re.onclick=function(){if(reserveMove(p,-500)){save();render(msg,acts);rebind();}};
    var lo = $('#loan'); if (lo) lo.onclick = function () { borrow(p, 1000); save(); render(msg, acts); rebind(); };
    var rp = $('#repay'); if (rp) rp.onclick = function () { var d = p.debt['Bank loan']; p.cash -= 1000; d[0] -= 1000; d[1] -= 100; if (d[0] <= 0) delete p.debt['Bank loan']; log(esc(p.name) + ' repaid $1,000 of the bank loan.'); save(); render(msg, acts); rebind(); };
    document.querySelectorAll('.sq[data-k]').forEach(function (el) { el.onclick = function () { var K = KIND[el.dataset.k]; B.toast(K.ic + ' ' + K.n + ': ' + K.d); }; });
  }
  var rebind = function () {};

  /* ---------- turns ---------- */
  async function turn() {
    if (checkEnd()) return;
    var p = cur();
    if (p.skip) { p.skip--; log('⏸ ' + esc(p.name) + ' misses a turn (laid off).'); render(esc(p.name) + ' misses this turn.'); await B.wait(p.ai ? 900 : 1400); return next(); }
    if (p.ai) { if(G.opt.reserve&&p.cash>fin(p).exp+500&&(p.reserve||0)<reserveGoal(p))reserveMove(p,500); render('Thinking…'); await B.wait(700); return roll(); }
    render('Your turn! Watch your cash flow.', '<button class="btn gold big" id="roll">🎲 Roll' + (p.charity ? ' (2 dice)' : '') + '</button>');
    rebind = function () { var r = $('#roll'); if (r) r.onclick = roll; }; rebind();
  }
  async function roll() {
    var p = cur(); G.dice = B.dice(p.charity ? 2 : 1); if (p.charity) p.charity--;
    var n = G.dice.reduce(function (a, b) { return a + b; }, 0);
    for (var k = 0; k < n; k++) { p.pos = (p.pos + 1) % N; if (BOARD[p.pos] === 'payday' && k < n - 1) payday(p, true); render('Moving…'); await B.wait(140); }
    await land(p);
    save(); if (checkEnd()) return;
    if (p.ai) return setTimeout(next, 600);
    render('', '<button class="btn gold" id="next">End turn ✓</button>'); rebind = function () { var x = $('#next'); if (x) x.onclick = next; }; rebind();
  }
  function payday(p, passing) {
    var f = fin(p); p.cash += f.flow; if (p.cash < 0) { var neg = -p.cash; p.cash = 0; borrow(p, neg); p.cash -= neg; }
    log('💰 ' + esc(p.name) + (passing ? ' passed' : ' landed on') + ' PAYDAY: cash flow ' + money(f.flow) + '.');
    B.toast(p.name + ': PAYDAY ' + money(f.flow), f.flow >= 0 ? 'good' : 'bad');
  }
  var card = function (tag, c, extra) { return '<span class="cardtag">' + tag + '</span><p style="font-size:18px">' + c.t + '</p><p class="glossary"><b>Word:</b> ' + esc(c.w) + '</p>' + (extra || ''); };
  async function land(p) {
    var k = BOARD[p.pos];
    if (k === 'payday') return payday(p, false);
    if (k === 'spend') { var s = draw('spend', SPEND); if (!p.ai) await B.ask(card('🛒 Spend', s, '<p>Pay <b>' + money(s.v) + '</b>.' + (p.cash < s.v ? ' You need a bank loan.' : '') + '</p>'), [['Pay ' + money(s.v), 1]]); payOut(p, s.v); log('🛒 ' + esc(p.name) + ': ' + s.t); return; }
    if (k === 'family') {
      if ((p.kids || 0) >= 3) { log(esc(p.name) + '’s family is already big.'); return; }
      p.kids = (p.kids || 0) + 1; p.ex['Family'] = (p.ex['Family'] || 0) + 250;
      if (!p.ai) await B.ask('<span class="cardtag">👶 Family</span><p style="font-size:18px">Congratulations — a new baby! Your <b>monthly expenses</b> go up by $250.</p><p class="glossary"><b>Word:</b> monthly expenses — the money you must pay every month</p>', [['OK', 1]]);
      log('👶 ' + esc(p.name) + '’s family grows: +$250 a month.'); return;
    }
    if (k === 'charity') {
      var give = Math.round(p.sal / 10);
      var yes = p.ai ? p.cash - give > 2000 : await B.ask('<span class="cardtag">🤝 Charity</span><p style="font-size:18px">Give 10% of your salary (' + money(give) + ') to a children’s charity? You will roll 2 dice for your next 3 turns.</p><p class="glossary"><b>Word:</b> donate — give money to help others</p>', [['Donate ' + money(give), true], ['Not now', false]]);
      if (yes) { payOut(p, give); p.charity = 3; log('🤝 ' + esc(p.name) + ' donated ' + money(give) + '.'); } return;
    }
    if (k === 'course') {
      var price = 2000, raise = Math.round(p.sal * 0.08 / 50) * 50;
      var take = p.ai ? p.cash > 3500 : await B.ask('<span class="cardtag">🎓 Course</span><p style="font-size:18px">Take a professional course for ' + money(price) + '. Your salary goes up by <b>' + money(raise) + '</b> a month for ever.</p><p class="glossary"><b>Word:</b> qualification — a skill or exam that helps you get a better job</p>', [['Take the course', true], ['No, thanks', false]]);
      if (take) { payOut(p, price); p.sal += raise; log('🎓 ' + esc(p.name) + ' took a course: salary +' + money(raise) + '.'); } return;
    }
    if (k === 'layoff') {
      var f = fin(p); payOut(p, f.exp); p.skip = 2;
      if (!p.ai) await B.ask('<span class="cardtag">📦 Laid off</span><p style="font-size:18px">Your company is cutting jobs. Pay one month of expenses (' + money(f.exp) + ') and miss 2 turns.</p><p class="glossary"><b>Word:</b> laid off — lose your job because the company needs fewer workers</p>', [['OK', 1]]);
      log('📦 ' + esc(p.name) + ' was laid off: paid ' + money(f.exp) + ', misses 2 turns.'); return;
    }
    if (k === 'market') return market(p);
    if (k === 'opp') return opportunity(p);
  }
  function draw(name, list) { var d = G.decks[name]; if (!d || !d.length) d = G.decks[name] = B.shuffle(list.map(function (_, i) { return i; })); return list[d.pop()]; }
  async function opportunity(p) {
    var big = p.ai ? p.cash >= 9000 && Math.random() < .6 : await B.ask('<span class="cardtag">🔑 Opportunity</span><p style="font-size:18px">Small deal (up to about $5,000) or big deal ($7,000 or more)?</p><p class="mini">You have ' + money(p.cash) + '. You can borrow from the bank ($100 a month for every $1,000).</p>', [['Small deal', false], ['Big deal', true]]);
    var c = draw(big ? 'big' : 'small', big ? BIG : SMALL);
    if (c.k === 'stock') {
      G.price[c.s] = c.p; var max = Math.floor(p.cash / c.p);
      var qty;
      if (p.ai) qty = c.p <= 10 && max >= 100 ? Math.min(max, 300) - Math.min(max, 300) % 100 : 0;
      else qty = await B.ask(card('📈 Shares', c, '<p>' + esc(STOCKS[c.s]) + ' (' + c.s + ') now costs <b>' + money(c.p) + '</b>. How many shares? (You have ' + money(p.cash) + ')</p>'), [100, 200, 500, 1000].filter(function (q) { return q * c.p <= p.cash; }).map(function (q) { return ['Buy ' + q, q]; }).concat([['No, thanks', 0]]));
      if (qty) { p.cash -= qty * c.p; var h = p.assets.filter(function (a) { return a.s === c.s; })[0]; if (h) { h.cost += qty * c.p; h.qty += qty; } else p.assets.push({ n: STOCKS[c.s] + ' shares', s: c.s, qty: qty, cost: qty * c.p, cf: 0 }); log('📈 ' + esc(p.name) + ' bought ' + qty + ' ' + c.s + ' shares at ' + money(c.p) + '.'); await speak(p, STOCKS[c.s] + ' shares'); }
      else log('📈 ' + c.s + ' shares now cost ' + money(c.p) + '.');
      return;
    }
    var can = p.cash >= c.down, loan = Math.max(0, c.down - p.cash);
    var buy;
    if (p.ai) buy = can && p.cash - c.down >= 800 && c.cf > 0;
    else buy = await B.ask(card(big ? '🏢 Big deal' : '🔑 Small deal', c, '<table class="stat"><tr><td>Price</td><td>' + money(c.cost) + '</td></tr><tr><td>You pay now</td><td>' + money(c.down) + '</td></tr>' + (c.mort ? '<tr><td>Mortgage</td><td>' + money(c.mort) + '</td></tr>' : '') + '<tr><td>Cash flow</td><td class="up">+' + money(c.cf) + ' a month</td></tr><tr><td>Return on your money</td><td>' + Math.round(c.cf * 12 / c.down * 100) + '% a year</td></tr></table>' + (loan ? '<p class="mini">New bank loan: ' + money(Math.ceil(loan / 1000) * 1000) + '. Monthly loan repayment: ' + money(Math.ceil(loan / 1000) * 100) + '. <b>Net monthly cash flow after this new loan: '+money(c.cf-Math.ceil(loan/1000)*100)+'</b>.</p>' : '')), [['Buy it', true], ['No, thanks', false]]);
    if (!buy) { log(esc(p.name) + ' passed on: ' + esc(c.n) + '.'); return; }
    payOut(p, c.down); p.assets.push({ n: c.n, type: c.type || 'small', cost: c.cost, down: c.down, cf: c.cf, mort: c.mort || 0 });
    log('🔑 <b>' + esc(p.name) + '</b> bought ' + esc(c.n) + ': +' + money(c.cf) + ' a month.'); await speak(p, c.n);
  }
  async function speak(p, what) {
    if (!G.opt.speak || p.ai) return;
    var ok = await B.ask('<h2>🎤 Explain your decision</h2><p>Tell the class in English why you bought <b>' + esc(what) + '</b>. Use a money word! (“I bought it because the cash flow…”)</p><p>Does the class agree?</p>', [['Yes, +$100', true], ['No', false]]);
    if (ok) { p.cash += 100; log('🎤 ' + esc(p.name) + ' explained the decision: +$100.'); }
  }
  async function market(p) {
    var c = draw('market', MARKET);
    if (c.k === 'price') {
      G.price[c.s] = c.p;
      if (!p.ai) await B.ask(card('📈 Market', c), [['OK', 1]]); else { B.toast('📈 ' + c.t.replace(/<[^>]+>/g, '')); await B.wait(800); }
      log('📈 ' + c.t);
      for (var i = 0; i < G.players.length; i++) {
        var q = G.players[i], h = q.assets.filter(function (a) { return a.s === c.s; })[0]; if (!h) continue;
        var val = h.qty * c.p, sell = q.ai ? val > h.cost * 1.5 : c.p > 1 && await B.ask('<p><b>' + esc(q.name) + '</b>: sell your ' + h.qty + ' ' + c.s + ' shares for ' + money(val) + '? (You paid ' + money(h.cost) + ')</p>', [['Sell', true], ['Keep', false]]);
        if (sell) { q.cash += val; q.assets.splice(q.assets.indexOf(h), 1); log('💵 ' + esc(q.name) + ' sold ' + c.s + ' shares for ' + money(val) + ' (' + (val >= h.cost ? '<span class="up">capital gain ' + money(val - h.cost) + '</span>' : '<span class="down">loss ' + money(h.cost - val) + '</span>') + ').'); }
      }
      return;
    }
    if (!p.ai) await B.ask(card('🏷️ Buyer', c), [['OK', 1]]); else { B.toast('🏷️ ' + c.t.replace(/<[^>]+>/g, '')); await B.wait(800); }
    log('🏷️ ' + c.t);
    for (var j = 0; j < G.players.length; j++) {
      var o = G.players[j], list = o.assets.filter(function (a) { return a.type === c.type; });
      for (var m = 0; m < list.length; m++) {
        var a = list[m], offer = c.p || Math.round(a.cost * c.mult), gain = offer - (a.mort || 0);
        var s2 = o.ai ? offer > a.cost * 1.3 : await B.ask('<p><b>' + esc(o.name) + '</b>: sell your ' + esc(a.n) + ' for ' + money(offer) + '? After paying back the mortgage (' + money(a.mort || 0) + ') you get <b>' + money(gain) + '</b> cash, but you lose ' + money(a.cf) + ' a month.</p>', [['Sell', true], ['Keep', false]]);
        if (s2) { o.cash += gain; o.assets.splice(o.assets.indexOf(a), 1); log('💵 ' + esc(o.name) + ' sold ' + esc(a.n) + ' and got ' + money(gain) + '.'); }
      }
    }
  }
  function next() { G.turn = (G.turn + 1) % G.players.length; save(); turn(); }
  function checkEnd() {
    var free = G.players.filter(function (p) { var f = fin(p); return f.passive > f.exp && (!G.opt.reserve||(p.reserve||0)>=reserveGoal(p)); });
    var timeUp = G.end && Date.now() > G.end;
    if (!free.length && !timeUp) return false;
    var rk = G.players.slice().sort(function (a, b) { var fa = fin(a), fb = fin(b); return (G.opt.reserve?Math.min(fb.passive/Math.max(1,fb.exp),(b.reserve||0)/Math.max(1,reserveGoal(b))):fb.passive/fb.exp)-(G.opt.reserve?Math.min(fa.passive/Math.max(1,fa.exp),(a.reserve||0)/Math.max(1,reserveGoal(a))):fa.passive/fa.exp); });
    var win = free[0] || rk[0];
    localStorage.removeItem('moneymap');
    $('#view').innerHTML = '<div class="setup"><h1>🏆 ' + esc(win.name) + ' wins!</h1><p class="lead">' + (free.length ? esc(win.name) + '’s passive income is bigger than their expenses: <b>financial freedom</b>!'+(G.opt.reserve?' And they have an emergency reserve.':'')+'' : 'Time is up. The player closest to financial freedom wins.') + '</p><div class="card">' +
      rk.map(function (p, i) { var f = fin(p); return '<div class="prow"><span class="dot" style="background:' + p.color + '"></span><b style="flex:1">' + (i + 1) + '. ' + esc(p.name) + '</b>' + money(f.passive) + ' / ' + money(f.exp) + '</div>'; }).join('') + '</div>' +
      '<div class="card glossary"><h3>Money words from this game</h3>' + SMALL.concat(BIG, SPEND, MARKET).map(function (c) { return '<div>• ' + esc(c.w) + '</div>'; }).join('') + '</div><p><button class="btn gold big" id="again">Play again</button></p></div>';
    $('#again').onclick = setup;
    return true;
  }
  function setup() {
    var saved = null; try { saved = JSON.parse(localStorage.getItem('moneymap')); } catch (e) {}
    var mins = 40;
    B.setupForm({ game: 'money', card: 'money-map', home: setup, title: 'IF Money Map', lead: 'Get a job, pay your bills, buy assets — and escape the 9-to-5. Learn the English of money.',
      speakLabel: 'Speaking bonus: +$100 when you explain your decision to the class in English', speakDefault: true,
      extra: '<label class="chk"><input type="checkbox" id="reserve"> Resilient investor: financial freedom also needs two months of emergency savings</label><h3>Game length</h3><div class="seg" id="len">' + [[30, '30 min'], [40, '40 min'], [60, '60 min'], [0, 'No limit']].map(function (x) { return '<button data-v="' + x[0] + '"' + (x[0] === mins ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>',
      bind: function () { $('#len').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; mins = +b.dataset.v; this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; },
      resume: saved ? function () { G = saved; turn(); } : null,
      rules: '<ol><li>Everyone gets a random job with a salary, monthly expenses and some debts. Your <b>income statement</b> is on the right.</li><li>Roll and move. On 💰 PAYDAY you collect your <b>cash flow</b>: salary + passive income − expenses.</li><li>🔑 Opportunity: buy shares or <b>assets</b> (a room to rent, a coffee cart, a flat, a car wash…). Assets pay <b>passive income</b> every month.</li><li>🛒 Spend, 👶 Family and 📦 Laid off cost money. 📈 Market: share prices change, or buyers want your property.</li><li>Short of money? Borrow from the bank: $100 a month for each $1,000.</li><li>When your passive income is bigger than your expenses, you are <b>financially free</b> and win. When time is up, the player closest to freedom wins.</li></ol>'
    }, function (ps, opt) {
      opt.reserve=$('#reserve').checked; var jobs = B.shuffle(JOBS.slice());
      G = { players: ps.map(function (p, i) { var j = jobs[i % jobs.length], debt = {}; Object.keys(j.debt).forEach(function (k) { debt[k] = j.debt[k].slice(); });
          return { name: p.name, ai: p.ai, color: p.color, job: { n: j.n, ic: j.ic }, sal: j.sal, cash: j.cash, reserve:0, ex: Object.assign({}, j.ex), debt: debt, assets: [], pos: 0, skip: 0, charity: 0 }; }),
        turn: 0, dice: [1], log: [], opt: opt, decks: {}, price: { IFT: 10, GRN: 20, SLK: 15 }, end: mins ? Date.now() + mins * 60000 : 0 };
      log('The game begins. Good luck with your money!'); save(); turn();
    });
  }
  setup();
  window.__mm = { reserveGoal:reserveGoal, reserveMove:reserveMove, G: function () { return G; }, fin: fin };
})();
