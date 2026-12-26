/* Who sees and opens the new adventures from /app/#/games, with made-up people: a visitor, a free account, a trial account,
   a class student, a teacher and a visitor with a guest pass. The rules are the site's own (app/ifx.js, netlify/lib/access.mjs).
     PLAYWRIGHT=… CHROME=… node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/app.test.mjs [part of a name …]
     SHOTS=<folder> also saves pictures of the Games page. */
import { serve, browser } from './server.mjs';
/* card id: [adventure name on the card, its address, the page the card must still open] */
const ADV = {
  'mind-lab': ['Case files', '/a/mind-lab/cases/'], 'city-tycoon': ['Market Street', '/a/city-tycoon/street/'], 'money-map': ['The Lantern Road', '/a/money-map/road/'], 'block-quest': ['Builders’ Bay', '/a/block-quest/bay/'], 'gram-centre': ['Storm Castle', '/a/grammar-arena/storm-castle/'],
  chess: ['IF Chess Club', '/a/if-english/gameroom/chess-club/'], 'chess-lessons': ['The Garden of clues', '/a/if-english/gameroom/chess-club/'], alias: ['Summit Day', '/a/if-english/gameroom/summit/'], taboo: ['Front Page', '/a/if-english/gameroom/front-page/'], spyfall: ['The Secret Guest', '/a/if-english/gameroom/secret-guest/'], alibi: ['One Evening', '/a/if-english/gameroom/one-evening/'],
  arena: ['Twelve Districts', '/play/districts/'] };
const GATED = ['Mission Drive', 'Word Isles', 'IF Rally', 'Night at the Museum', 'Sunny Harbour', 'All Aboard', 'Snowed In', 'The Night Train', 'How to play'], ARCHIVED = ['KET Booster Arcade', 'PET Quest', 'Flyers Arcade', 'IF Kids English'];
const S = await serve(), B = await browser(), want = process.argv.slice(2); let bad = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) bad++; };
const WHO = { visitor: {}, free: { fx: 'free', limit: 3 }, trial: { fx: 'trial' }, pupil: { fx: 'pupil' }, teacher: { fx: 'staff' }, pass: { pass: 1 } };
async function person(name, phone) {
  const w = name + (phone ? ' phone' : ' computer'), o = WHO[name], c = await B.newContext(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 800 } }); c.setDefaultTimeout(20000); await c.route(u => u.origin !== S.url, r => r.abort());
  if (o.fx) await c.addCookies([{ name: 'fx', value: o.fx, url: S.url }]); if (o.pass) await c.addInitScript(() => localStorage.setItem('if.pass', JSON.stringify({ code: '', until: '2099-01-01' })));
  const p = await c.newPage(); p.on('pageerror', e => ok(0, w + ' script error: ' + e.message.slice(0, 160))); const press = l => phone ? l.tap() : l.click();
  try {
    const cards = async hash => { await p.goto(S.url + '/app/#/' + hash); await p.waitForSelector('#view a.card, .grid a.card'); await p.waitForTimeout(600); return p.evaluate(() => [...document.querySelectorAll('a.card')].map(a => ({ id: (a.getAttribute('href').match(/#\/play\/([^?]+)/) || [])[1], adv: (a.classList.contains('game-main') ? 'New adventure ' + (a.querySelector('.game-copy h3')?.innerText || '') : a.querySelector('.advn')?.innerText || '').replace(/\s+/g, ' ').trim(), lock: !!a.querySelector('.lockb:not(.free)'), seen: a.getBoundingClientRect().height > 0 }))); };
    const g = await cards('games'), text = await p.evaluate(() => document.body.innerText); if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/' + w.replace(' ', '-') + '.jpg', type: 'jpeg', quality: 80, fullPage: true });
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) < 2, w + ': the Games page fits the screen'); const all = [...g, ...await cards('grammar')], has = Object.keys(ADV).filter(k => all.some(x => x.id === k)), wrong = has.filter(k => { const x = all.find(x => x.id === k); return x.adv !== 'New adventure ' + ADV[k][0] || !x.seen; });
    ok(has.length === 12 && !wrong.length, `${w}: ${has.length} of 12 games are listed, each names its adventure ${wrong}`); ok(![...GATED, ...ARCHIVED].some(x => text.includes(x)), w + ': no gated adventure, film or archived game is shown');
    const locked = has.filter(k => all.find(x => x.id === k).lock); ok(name === 'visitor' ? locked.length === 12 : !locked.length, `${w}: ${locked.length} of them show the lock`);
    const open = async k => { await p.goto(S.url + '/app/#/play/' + k); await p.waitForSelector('#pw iframe, .join'); await p.waitForTimeout(250); return p.locator('#pw iframe').count(); };
    if (name === 'visitor') { let n = 0; for (const k of has) { if (await open(k)) ok(0, `${w}: ${k} opened without an account`); else if ((await p.locator('.join').innerText()).includes(ADV[k][0]) && await p.getByText('Create a free account').first().isVisible()) n++; } ok(n === 12, `${w}: ${n} of 12 offer a free account and name the adventure`); return await c.close(); }
    let done = 0; for (const k of has) {
      const can = await open(k); if (o.limit && done >= o.limit) { ok(!can && /games today/.test(await p.locator('.join').innerText()), `${w}: after ${o.limit} games the daily limit still holds`); break; }
      if (!can) { ok(0, `${w}: ${k} does not open`); continue; }
      const f = p.frameLocator('#pw iframe'), to = ADV[k][1], link = f.locator(k === 'gram-centre' ? '[data-m="castle"]' : 'a[href*="' + to.split('/').at(-2) + '/' + (k === 'chess-lessons' ? '#garden' : '') + '"]').first();
      try { await link.scrollIntoViewIfNeeded(); await press(link); const t = Date.now(); while (!p.frames().some(x => new URL(x.url()).pathname.replace('index.html', '') === to) && Date.now() - t < 15000) await p.waitForTimeout(100); const fr = p.frames().find(x => new URL(x.url()).pathname.replace('index.html', '') === to); await fr.waitForFunction(() => document.querySelector('#home')?.classList.contains('on') || document.querySelector('#panel')?.classList.contains('on') || document.querySelector('#hud,#top')?.offsetParent, null, { timeout: 30000 }); done++; if (k !== 'gram-centre') { await p.goto(S.url+'/app/#/play/'+k+'?mode=adventure'); await p.waitForSelector('#pw iframe'); await p.waitForFunction(path => { const f=document.querySelector('#pw iframe'); return f && new URL(f.src).pathname.replace('index.html','')===path; },to); ok(true,w+': '+k+' adventure opens with one tap and same allowance ID'); } } catch (e) { ok(0, `${w}: ${k}: the link inside the game does not reach ${ADV[k][0]}: ${e.message.split('\n')[0]}`); }
    }
    ok(done === (o.limit || 12), `${w}: ${done} adventures reached by pressing the link inside the game`);
  } catch (e) { ok(0, w + ' stopped: ' + e.message.split('\n')[0]); } await c.close();
}
const jobs = Object.keys(WHO).filter(n => !want.length || want.some(x => n.includes(x))).flatMap(n => [[n, 0], [n, 1]]); await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await person(...jobs.shift()); }));
ok(!S.calls.some(c => /voice/.test(c)), 'no voice line was asked for'); await B.close(); S.close(); console.log(bad ? bad + ' problem(s)' : 'all good'); process.exit(bad ? 1 : 0);
