// Practice points and streak in My progress: what the panel shows, that it changes nothing, and that it has nothing to do with money. Made-up people only.
//   node scripts/build.mjs && PLAYWRIGHT=<playwright/index.mjs> CHROME=<chromium> OUT=/tmp/shots node tests/qa/progress/progress.test.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { open, close, PHONE, BASE } from '../vocab/harness.mjs';
const OUT = process.env.OUT || '/tmp/progress'; mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const day = n => new Date(Date.now() + 5 * 3600e3 - n * 864e5).toISOString().slice(0, 10), WIDE = { width: 1280, height: 900 }, SMALL = { width: 320, height: 700 };
const S = o => ({ goal: '', level: 'A2', xp: 0, streak: 0, last: '', today: { d: '', xp: 0 }, done: {}, words: {}, v: 1, ...o }), some = S({ xp: 95, streak: 2, last: day(0), today: { d: day(0), xp: 14 } });
const fits = p => p.evaluate(() => { const b = document.querySelector('.pp').getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.pp *:not(.pp-sr)')].every(x => x.getBoundingClientRect().right <= b.right + .5); });
const CASES = [   // name, page, what this device has, screen, expected text, days marked, options
  ['kids-phone', '/app/kids/', S({ xp: 1240, streak: 4, last: day(0), today: { d: day(0), xp: 22 } }), PHONE, /1,240[\s\S]*4 days in a row[\s\S]*You practised today/, 4, { study: ['yl:movers'] }],
  ['kids-wide', '/app/kids/', S({ xp: 1240, streak: 4, last: day(0), today: { d: day(0), xp: 36 } }), WIDE, /Today’s goal is done/, 4, { study: ['yl:movers'] }],
  ['ielts', '/app/ielts/', some, PHONE, /2 days in a row/, 2, { study: ['ielts'] }],
  ['yesterday', '/app/general/', S({ xp: 95, streak: 2, last: day(1), today: { d: day(1), xp: 14 } }), PHONE, /2 days in a row[\s\S]*One short lesson today/, 2],
  ['missed', '/app/general/', S({ xp: 640, streak: 9, last: day(3), today: { d: day(3), xp: 14 } }), PHONE, /Your streak[\s\S]*Start a new streak today. Your points are safe/, 4],
  ['new', '/app/general/', S({}), PHONE, /Finish one lesson/, 0],
  ['all-stars', '/app/general/', S({ xp: 25000, streak: 60, last: day(0), today: { d: day(0), xp: 40 } }), PHONE, /25,000[\s\S]*You have every star[\s\S]*60 days in a row/, 7],
  ['russian', '/app/general/', S({ xp: 95, streak: 1, last: day(0), today: { d: day(0), xp: 14 } }), SMALL, /Это не деньги/, 1, { lang: 'ru' }],
  ['kazakh', '/app/general/', some, SMALL, /Бұл ақша емес/, 2, { lang: 'kk' }],
  ['dark-phone', '/app/general/', some, PHONE, /2 days in a row/, 2, { dark: true }],
  ['damaged', '/app/general/', S({ xp: 'x', streak: -3, last: 'soon', today: { d: day(0), xp: '<b>9</b>' } }), PHONE, /Your streak/, 0]
];
for (const [name, path, st, size, want, on, opt = {}] of CASES) {
  const store = { 'ifx.v1': JSON.stringify(st), 'B1|ifp:p:IF English · B1': JSON.stringify({ coins: 320, total: 320 }) }; if (opt.lang) store['ifx.lang'] = store['if.lang'] = opt.lang;
  const o = await open({ size, study: opt.study || ['ge:A2'], store, dark: opt.dark }), p = o.p; await p.goto(BASE + path + '#/progress'); try { await p.waitForSelector('.pp'); } catch { ok(false, name + ': no panel: ' + (await p.innerText('body')).slice(0, 200)); await o.close(); continue; }
  await p.waitForTimeout(400); const t = await p.innerText('.pp'), now = await o.S();
  ok(/cannot be exchanged|нельзя ни на что обменять|айырбастауға болмайды/.test(t), name + ': says that points cannot be exchanged'); ok(want.test(t), name + ': ' + t.replace(/\n/g, ' | ')); ok(!/₸|tenge|discount|tuition|wallet|coupon|coin|скидк|тенге|монет|купон|жеңілдік|тиын/i.test(t), name + ': no money, coin or discount words'); ok(!/NaN|undefined|null|Invalid/.test(t), name + ': no broken numbers');
  ok(await fits(p), name + ': fits'); ok(!o.log.errors.length, name + ': no errors ' + o.log.errors);
  ok(await p.locator('.pp-week li').count() === 7 && await p.locator('.pp-week li.on').count() === on, `${name}: seven days, ${on} marked`);
  if (name !== 'damaged') ok(now.xp === st.xp && now.streak === st.streak && now.last === st.last && JSON.stringify(now.done) === '{}', name + ': opening the page changes no score');
  ok(JSON.parse(await p.evaluate(() => localStorage.getItem('B1|ifp:p:IF English · B1'))).coins === 320, name + ': game coins are left alone');
  ok(!o.log.api.some(a => /rewards|payment|invoice|receipt/i.test(a)), name + ': asks nothing about rewards or payments: ' + o.log.api.filter(a => /rewards|payment/.test(a)));
  ok(await p.locator('.pp a, .pp button').count() === 0, name + ': shows only, nothing to press'); await p.screenshot({ path: `${OUT}/${name}.png` }); await o.close();
}
/* the device asks for less motion: nothing on the page keeps moving, and without it the app still does */
for (const m of ['reduce', 'no-preference']) for (const [path, hash] of [['/app/general/', '#/progress'], ['/app/general/', '#/'], ['/app/kids/', '#/']]) {
  const o = await open({ size: PHONE, study: path.includes('kids') ? ['yl:movers'] : ['ge:A2'], store: { 'ifx.v1': JSON.stringify(some) } }), p = o.p; await p.emulateMedia({ reducedMotion: m }); await p.goto(BASE + path + hash); await p.waitForSelector('.top'); await p.waitForTimeout(700);
  const x = await p.evaluate(() => { const e = document.createElement('div'); e.style.cssText = 'animation:x 9s infinite;transition:left 9s;scroll-behavior:smooth'; document.body.appendChild(e); const c = getComputedStyle(e); return { run: document.getAnimations().filter(a => a.playState === 'running').length, n: c.animationIterationCount, t: parseFloat(c.transitionDuration), s: c.scrollBehavior }; });
  ok(m === 'reduce' ? x.run === 0 && x.n === '1' && x.t < .01 && x.s === 'auto' : x.n === 'infinite' && x.t === 9, `${path}${hash}, ${m}: ${JSON.stringify(x)}`); ok(!o.log.errors.length, `${path}${hash}, ${m}: no errors`); await o.close();
}
/* a lesson finished in the app moves the panel by exactly what the app already counted before */
{ const src = readFileSync('app/ifx.js', 'utf8'), a = src.indexOf('  function practicePanel()'), body = src.slice(a, src.indexOf('\n  }\n', a)); ok(a > 0 && !/setItem|save\(|fetch|S\.\w+\s*(=(?!=)|\+=|\+\+)/.test(body), 'the panel has no code that saves, sends or changes a score'); }
await close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
