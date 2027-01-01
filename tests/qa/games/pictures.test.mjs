/* Big picture cards for the young learners: IF Live with the question bank (Starters, Movers, Flyers) and saved progress in the games.
   Closed copy of the site, no live data.
     node scripts/build.mjs && PLAYWRIGHT=… CHROME=… node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/pictures.test.mjs [Starters|Movers|Flyers|teens|saves|apart …] [folder for pictures] */
import { serve, browser } from './server.mjs';
const S = await serve(), B = await browser(), all = ['Starters', 'Movers', 'Flyers', 'teens', 'saves', 'apart'], want = process.argv.slice(2).filter(a => all.includes(a)), PICS = process.argv.slice(2).find(a => a.includes('/')); let bad = 0;
const ok = (c, m, x) => { console.log((c ? '  ok   ' : '  FAIL ') + m + (c || x === undefined ? '' : ': ' + JSON.stringify(x))); if (!c) bad++; };
const shot = (p, n) => PICS && p.screenshot({ path: `${PICS}/${n}.png` });
async function page(w, h, cookie, touch) {
  const c = await B.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch }); c.setDefaultTimeout(12000); if (cookie) await c.addCookies([{ name: 'fx', value: cookie, url: S.url }]);
  await c.route(u => u.origin !== S.url, r => r.abort()); const p = await c.newPage(); p.on('pageerror', e => ok(false, 'script error', e.message.slice(0, 200))); return p;
}
const game = h => h.evaluate(() => JSON.parse(localStorage.getItem('live.host')));
async function lesson(level) {
  const kid = level !== 'teens', lv = kid ? level : 'B1', h = await page(1280, 800, 'teacher');
  await h.goto(S.url + '/live/host/'); await h.waitForSelector('#src');
  // this game takes the picture questions first; in a real game they are mixed with the others
  const n = await h.evaluate(async ([lv, kid]) => { await LIVE.bank.load({ level: lv }); const P = LIVE.bank.pick({ level: lv, source: 'gen', mode: 'timed', focus: 'vocab' }, 400, 'none', 'x'); const real = LIVE.bank.pick, pic = x => /^📖/.test(x.p); LIVE.bank.pick = (c, n, ...r) => { const L = real(c, 400, ...r); return L.filter(pic).slice(0, n - 2).concat(L.filter(x => !pic(x))).slice(0, n); }; return P.filter(pic).length; }, [lv, kid]);
  if (kid) ok(n >= 5, `${level}: ${n} word questions of the bank can be shown with pictures`); else ok(n === 0, 'B1: no picture sign on any question');
  await h.click('#src [data-v="gen"]'); await h.click(`#glv [data-v="${lv}"]`); await h.click('#gfo [data-v="vocab"]'); await h.click('#cnt [data-v="10"]').catch(() => 0); await h.click('#mode [data-v="classic"]'); if (await h.locator('#drv [data-v="0"]').count()) await h.click('#drv [data-v="0"]');
  await h.waitForTimeout(300); await h.click('#go'); await h.waitForSelector('#begin'); const pin = (await game(h)).pin;
  const P = await Promise.all([[740, 360], [390, 800], [1024, 768]].map(async ([w, hh], i) => { const p = await page(w, hh, '', 1); await p.goto(S.url + '/live/?pin=' + pin); await p.fill('#nm', ['Maya', 'Leo', 'Sofia'][i]); await p.locator('#nm').press('Enter'); return p; }));
  await h.waitForFunction(() => JSON.parse(localStorage.getItem('live.host')).order.length === 3); await h.click('#begin'); let pics = 0, right = 0, text = null;
  for (let k = 0, i = 0; k < 90 && i < 10; k++) {
    await h.waitForTimeout(250); const q = await P[0].evaluate(() => document.querySelector('.pq .opt:not([disabled])') && document.querySelector('.pq .prompt').innerText);
    if (q) {
      i++; await Promise.all(P.map(p => p.waitForSelector('.pq .opt'))); await P[0].waitForTimeout(250);
      const see = p => p.evaluate(() => ({ h: [...document.querySelectorAll('.opic img')].map(e => Math.round(e.getBoundingClientRect().height)), ok: [...document.querySelectorAll('.opic img')].every(e => e.naturalWidth > 200), names: [...document.querySelectorAll('.opic b')].filter(e => e.innerText.trim()).length, over: document.documentElement.scrollHeight - innerHeight, side: document.documentElement.scrollWidth - innerWidth }));
      const V = await Promise.all([...P, h].map(see));
      if (V[0].h.length) { pics++; const n = V[0].h.length; if (pics === 1) { ok(V.every(v => v.h.length === n && v.ok && v.names === n), `${level}: ${n} labelled pictures on the three devices and the teacher's screen`, V); ok(Math.min(...V[0].h) >= 100, `${level}: pictures ${V[0].h[0]} px high on a sideways phone, ${V[1].h[0]} upright, ${V[2].h[0]} tablet`, V); ok(V.every(v => v.over <= 9 && v.side <= 1), `${level}: no more to scroll than a text question (9 px)`, V); for (const [p, s] of [[P[0], 'side'], [P[1], 'up'], [P[2], 'tablet'], [h, 'teacher']]) await shot(p, `${level}-${s}`); } }
      else if (!text) { text = V.map(v => [v.over, v.side]); }
      const g = await game(h), a = await h.evaluate(() => { const g = JSON.parse(localStorage.getItem('live.host')); const L = g.qs || g.questions; return L && L[g.qi ?? g.i ?? 0]; }); const t = a && a.o[a.a];
      for (const p of P) { const j = await p.evaluate(t => [...document.querySelectorAll('.pq .opt')].findIndex(b => b.innerText.replace(/\s+/g, ' ').trim().endsWith(t)), t); if (j >= 0) { right++; await p.locator('.pq .opt').nth(j).tap(); } else await p.locator('.pq .opt').first().tap(); }
    }
    for (const id of ['skip', 'toboard', 'nextq']) { const x = h.locator('#' + id); if (await x.count()) await x.click({ timeout: 800 }).catch(() => 0); }
  }
  console.log('  text questions, height and width too much:', JSON.stringify(text)); const sc = await h.evaluate(() => { const g = JSON.parse(localStorage.getItem('live.host')); return Object.values(g.players || {}).map(p => p.score); });
  if (kid) { ok(pics >= 5, `${level}: ${pics} picture questions played`); ok(right === 30 && sc.length === 3 && sc.every(s => s > 0), `${level}: right pictures give points on every device`, { right, sc }); } else ok(pics === 0, 'B1: teens and adults still have words, no pictures');
}
async function saves() {
  // progress saved by the version that is on the site now is still there, and a new game adds to it
  const old = { ifbq: JSON.stringify({ mode: 'mine', level: 'Movers', 'mine:Movers': { n: 9, t: 88 }, 'obby:B1': { n: 7, t: 120 } }), 'kq-save': JSON.stringify({ seen: 1, done: { rainbow: { story: 1, kart: 2, mine: 1 }, toys: { story: 1 } }, lastLand: 2 }) };
  const p = await page(740, 360, '', 1); await p.addInitScript(o => { if (!localStorage.ifbq) for (const k in o) localStorage.setItem(k, o[k]); }, old);
  await p.goto(S.url + '/a/block-quest/'); await p.waitForSelector('#levels button'); ok(/★/.test(await p.innerText('#levels [data-lv="Movers"]')) && /★/.test(await p.innerText('#levels [data-lv="B1"]')), 'Block Quest: stars of Movers and B1 are still there');
  await p.click('#levels [data-lv="Flyers"]'); await p.click('#play'); await p.waitForFunction(() => IFBQ.state() && IFBQ.state().p); const s = await p.evaluate(() => JSON.parse(localStorage.ifbq)); ok(s['mine:Movers'].n === 9 && s['obby:B1'].t === 120 && s.level === 'Flyers', 'Block Quest: going up to Flyers keeps the results of the other levels', s);
  await p.goto(S.url + '/a/kids-quest/'); await p.waitForFunction(() => window.KQ_GAME && KQ_GAME.scene.isActive('map'), null, { timeout: 30000 }); const k = await p.evaluate(() => JSON.parse(localStorage['kq-save'])); ok(k.done.rainbow.kart === 2 && k.done.rainbow.mine === 1 && k.done.toys.story === 1, 'Kids Quest: feathers of the lands are still there', k);
}
/* two pictures that could both be right (a glass and a glass of milk, a cloud and a rain cloud) are never offered together */
async function apart() {
  const p = await page(740, 360, '', 1); await p.goto(S.url + '/a/kids-quest/'); await p.waitForFunction(() => window.IFPic && window.KQ_LANDS);
  const r = await p.evaluate(async () => {
    const B = (await (await fetch('/live/banks.json')).json()).banks, bad = [], n = {}, W = x => IFPic.word(x), C = (a, b) => a !== b && W(a) && W(b) && IFPic.clash(W(a), W(b));
    for (const l of ['Starters', 'Movers', 'Flyers']) for (let k = 0; k < 40; k++) IFPic.pick(B, l, 10).forEach(q => { if (!/^(find|listen|clue|name)$/.test(q.t)) return; n[l] = (n[l] || 0) + 1; q.cards.forEach(c => { if (C(q.w, c.w)) bad.push(l + ': ' + q.w + ' / ' + c.w); }); });
    KQ_LANDS.forEach(l => l.mine.concat(l.kart).forEach(q => { if (q.type === 'listen') q.opts.forEach(o => { if (C(q.say, o)) bad.push(l.id + ': ' + q.say + ' / ' + o); }); }));
    return { bad: [...new Set(bad)], n, know: C('glass', 'milk') && C('cloud', 'rain') && C('thirsty', 'cup') && !C('cat', 'dog') };
  });
  ok(r.know && !r.bad.length, `no lookalike pictures in one question (${JSON.stringify(r.n)})`, r.bad.slice(0, 10));
  await p.goto(S.url + '/a/mind-lab/?kids=1'); await p.waitForFunction(() => window.IFS || window.IFStudy || document.querySelector('#view').children.length); ok(await p.evaluate(() => !!window.IFPic && IFPic.clash('glass', 'juice')), 'Mind Lab Kids knows the lookalikes');
  // IF Live: every picture question of the young learners really has big pictures, and the right one
  await p.goto(S.url + '/live/'); await p.waitForFunction(() => window.LIVE && LIVE.sign);
  const f = await p.evaluate(async () => {
    const B = (await (await fetch('/live/banks.json')).json()).banks.filter(b => /^y-(starters|movers|flyers)$/.test(b.id)), e = s => s, n = { find: 0, pic: 0 }, bad = [];
    B.forEach(b => b.units.forEach(u => u.q.forEach(q => { const Q = { p: q[0], o: q[1] };
      if (/^Find: /.test(Q.p)) { n.find++; const P = LIVE.pics(Q); if (!P || new Set(P.map(x => x.src)).size !== P.length) bad.push(Q.p); }
      else if (/What is it\?$/.test(Q.p)) { n.pic++; if (!/^(hot|cold|bored)$/.test(Q.o[q[2]]) && !/qbig/.test(LIVE.qhtml(Q.p, e, Q.o))) bad.push(b.id + ' ' + Q.p + ' ' + Q.o[q[2]]); } })));
    const nurse = LIVE.pics({ p: 'Find: nurse', o: ['🧑‍⚕️', '💊', '🚀', '🐰'] }); return { n, bad: [...new Set(bad)], nurse: !!nurse && /nurse/.test(nurse[0].src) };
  });
  ok(f.nurse && !f.bad.length, `IF Live: ${f.n.find} "find the picture" and ${f.n.pic} "what is it?" questions all show big pictures (hot, cold and bored have no drawing yet and keep their big sign)`, f); await p.context().close();
}
for (const w of want.length ? want : all) { console.log(w); try { await (w === 'apart' ? apart() : w === 'saves' ? saves() : lesson(w)); } catch (e) { ok(false, 'stopped: ' + e.message.split('\n').slice(0, 4).join(' ')); } }
const paid = S.calls.filter(c => /voice/.test(c) && !/peek|tmp=1|game%20starts|Good%20luck|Time%20is%20up|[Ww]ell%20done/.test(c)); ok(!paid.length, 'no recording asked for except the narrator\'s own fixed lines', paid.slice(0, 3)); await B.close(); S.close(); console.log(bad ? bad + ' problem(s)' : 'all good'); process.exit(bad ? 1 : 0);
