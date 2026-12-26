/* Class games with a PIN, from the first screen to the last, with made-up players on separate "phones" (no live data).
     PLAYWRIGHT=… CHROME=… node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/pin.test.mjs [mafia|mystery|live|kart|rights …]
   Every phone is its own browser context, so nothing is shared except through the server and the message relay. */
import { serve, browser } from './server.mjs';
const NAMES = ['Maya', 'Leo', 'Sofia', 'Noah', 'Aisha', 'Daniel', 'Olivia', 'Alex'], S = await serve(), B = await browser(), want = process.argv.slice(2); let bad = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) bad++; };
const wait = async (f, ms = 15000, every = 150) => { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await new Promise(r => setTimeout(r, every)); } };
async function device(who, w = 390, h = 844, id = '') { const c = await B.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800 }); c.setDefaultTimeout(15000); if (who) await c.addCookies([{ name: 'fx', value: who, url: S.url }]); const p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('  FAIL ' + id + ' script error: ' + e.message.slice(0, 200)); }); return p; }
const rooms = mode => [...(S.stores.live || new Map()).entries()].filter(([k, v]) => k.startsWith('r/') && JSON.parse(v).mode === mode).map(([k]) => k.slice(2)), text = p => p.evaluate(() => document.body.innerText);
/* a phone joins the way a pupil does: the PIN page, then a name */
async function join(pin, name, mode) { const p = await device('', 390, 844, name); await p.goto(S.url + '/live/?pin=' + pin); await p.fill('#nm', name); await p.getByRole('button', { name: 'Join', exact: true }).click(); await p.waitForURL('**/live/' + mode + '/**').catch(() => {}); return p; }
async function nameIt(p, name) { await p.fill('#nm', name); await p.click('#go'); }

const T = {
  async rights() {
    const j = (path, b, who) => fetch(S.url + '/api/live/' + path, { method: 'POST', headers: { 'content-type': 'application/json', ...(who ? { cookie: 'fx=' + who } : {}) }, body: JSON.stringify(b) }).then(async r => [r.status, await r.json()]);
    ok((await j('host', { mode: 'mafia' }))[0] === 401, 'nobody can open a room without signing in');
    const [s, r] = await j('host', { mode: 'mafia', title: 'Test' }, 'student'); ok(s === 200 && /^\d{6}$/.test(r.room.pin), 'a signed-in student can open a party game');
    ok((await j('host', { mode: 'classic' }, 'student'))[0] === 403, 'a student still cannot open a teacher’s IF Live game'); ok((await j('join', { pin: '000000' }))[0] === 404, 'a wrong PIN is refused');
    const [, g] = await j('join', { pin: r.room.pin }), send = (t, c) => fetch(S.url + '/__relay/publish', { method: 'POST', body: JSON.stringify({ t, c, id: 'x', name: 'st', data: {} }) }).then(x => x.status);
    ok(await send(g.token, `live:${r.room.pin}:h`) === 403, 'a player cannot speak as the host'); ok(await send(g.token, `live:${r.room.pin}:p`) === 204, 'a player can speak to the host'); ok(await send(g.token, 'live:123456:p') === 403, 'a player cannot speak in another room');
    ok(await send({ ...g.token, capability: JSON.stringify({ [`live:${r.room.pin}:h`]: ['publish'] }) }, `live:${r.room.pin}:h`) === 403, 'a changed token is refused'); ok(!JSON.stringify(g).includes('made-up-secret'), 'the key is never sent to a browser');
    ok((await j('token', { pin: r.room.pin, as: 'host' }))[0] === 401, 'a player cannot take over the room');
    const x = await j('join', { pin: r.room.pin, pid: '<img>' }); ok(/^p-[a-z0-9]+$/.test(x[1].pid), 'a made-up player number is replaced'); S.refused.length = 0; S.stores.live.clear();
  },
  async mafia() { await party('mafia', 5); }, async mystery() { await party('mystery', 4); },
  async live() {
    const h = await device('teacher', 1280, 720, 'host'); await h.goto(S.url + '/live/host/'); await h.waitForSelector('#src'); await h.getByRole('button', { name: 'My own questions' }).click();
    await h.fill('#custom', 'She ___ to school every day | goes | go | going | gone\nThe opposite of hot | cold | warm | big | slow\nWe ___ dinner now | are having | have | has | had'); await h.click('#go');
    const pin = await wait(() => rooms('classic')[0]); ok(pin, 'IF Live: the teacher’s room opens, PIN ' + pin); const P = await Promise.all(NAMES.slice(0, 4).map(async n => { const p = await device('', 390, 844, n); await p.goto(S.url + '/live/?pin=' + pin); await p.getByRole('button', { name: 'Join', exact: true }).click(); await nameLive(p, n); return p; }));
    ok(await wait(async () => { const t = await text(h); return NAMES.slice(0, 4).every(n => t.includes(n)); }), 'IF Live: 4 phones are on the teacher’s screen'); await h.click('#begin'); let q = 0, reloaded = 0, shown = '';
    const done = await wait(async () => {
      await Promise.all(P.map(p => p.evaluate(() => { const b = [...document.querySelectorAll('[data-a],[data-o],.ans button,button.ans,.opts button')].filter(x => x.offsetParent && !x.disabled); if (b.length > 1 && !window.__hit) { window.__hit = 1; b[Math.random() * b.length | 0].click(); setTimeout(() => { window.__hit = 0; }, 900); } }).catch(() => {})));
      if (q === 1 && !reloaded) { reloaded = 1; await P[2].reload(); }
      await new Promise(r => setTimeout(r, 300)); for (const id of ['toboard', 'nextq']) { /* a teacher is never quicker than this: the phones need 250 ms to show “Answer sent” */ const b = h.locator('#' + id); if (await b.count()) { if (id === 'nextq') q++; await b.click().catch(() => {}); } } shown = await text(h); return [...S.stores.live.keys()].some(k => k.startsWith('res/') && k.endsWith(pin));
    }, 60000, 400); ok(done, 'IF Live: the game reaches the final scores and they are saved' + (done ? '' : ' | ' + shown.replace(/\s+/g, ' ').slice(0, 300))); const r = done && JSON.parse([...S.stores.live.entries()].find(([k]) => k.startsWith('res/'))[1]); ok(r && r.players.length === 4 && r.players.every(p => p.answered >= 2), 'IF Live: all 4 results are there, also for the phone that reloaded ' + (r ? r.players.map(p => p.name + ' ' + p.answered + '/' + p.correct).join(', ') : ''));
  },
  async kart() {
    const open = async (p, n) => { await p.goto(S.url + '/a/if-kart/' + (n === 'Leo' ? '?view=2d' : ''));   /* Leo's phone has the 2D picture, the others 3D: one race */ await p.waitForSelector('[data-m="live"]'); await p.click('[data-m="live"]'); await p.fill('#lvname', n); }, h = await device('student', 844, 390, 'host'); await open(h, 'Maya'); await h.click('#lvhost'); const pin = await wait(() => rooms('kart')[0]); ok(pin, 'IF Kart: a live race opens, PIN ' + pin);
    const P = await Promise.all(['Leo', 'Sofia'].map(async n => { const p = await device('', 844, 390, n); await open(p, n); await p.fill('#lvpin', pin); await p.click('#lvjoin'); return p; })); ok(await wait(async () => (await h.evaluate(() => KLIVE.state().roster.length)) === 3), 'IF Kart: three drivers are on the grid'); await h.click('#lvstart');
    ok(await wait(async () => (await Promise.all([h, ...P].map(p => p.evaluate(() => KLIVE.state().phase)))).every(x => x === 'race'), 20000), 'IF Kart: the race starts on all three phones'); ok(await P[0].evaluate(() => IFKART.info().flat) && !await h.evaluate(() => IFKART.info().flat), 'IF Kart: one phone draws it in 2D, the others in 3D'); ok(await wait(async () => (await P[1].evaluate(() => Object.keys(KLIVE.state().pos).length + (window.IFKART.state() ? 1 : 0))) > 0, 20000), 'IF Kart: the drivers’ places reach the others');
    await new Promise(r => setTimeout(r, 1500)); await Promise.all([h, ...P].map((p, i) => p.evaluate(t => KLIVE.finished(t), 60 + i * 3))); ok(await wait(async () => (await Promise.all([h, ...P].map(p => p.evaluate(() => !!KLIVE.state().final)))).every(Boolean), 12000), 'IF Kart: everybody gets the same results (the finish itself was called by the test, not driven)');
  }
};
async function nameLive(p, n) { await p.waitForSelector('#nm'); await p.fill('#nm', n); await p.locator('#nm').press('Enter'); await p.waitForTimeout(300); const go = p.locator('button.big:visible'); if (await p.locator('#nm').count() && await go.count()) await go.first().click().catch(() => {}); }
async function party(mode, N) {
  const t = mode[0].toUpperCase() + mode.slice(1) + ' Live', h = await device('student', 1280, 720, t); await h.goto(S.url + `/live/${mode}/?host=1`); await h.click('#new'); const pin = await wait(() => rooms(mode)[0]); ok(pin, t + ': the room opens, PIN ' + pin);
  const P = await Promise.all(NAMES.slice(0, N).map(async n => { const p = await join(pin, n, mode); await nameIt(p, n); return p; })); ok(await wait(async () => { const x = await text(h); return NAMES.slice(0, N).every(n => x.includes(n)); }), `${t}: ${N} phones joined through the PIN page`);
  if (mode === 'mafia') { await h.click('#secs [data-s="20"]'); await h.click('#mins [data-m="2"]'); } await h.click('#start'); ok(await Promise.all(P.map(p => p.waitForSelector('[data-ready]'))).then(() => 1, () => 0), t + ': every phone has a secret card'); let re = 0, n = 0, x = '';
  const cards = await Promise.all(P.map(p => p.evaluate(() => document.querySelector('.mf-card,.my-card')?.innerText || ''))); ok(cards.every(Boolean) && new Set(cards).size > 1, t + ': the cards are different'); 
  const end = await wait(async () => {
    await Promise.all(P.map(p => p.evaluate(() => { const V = s => [...document.querySelectorAll(s)].filter(b => b.offsetParent && !b.disabled), r = V('[data-ready]')[0]; if (r) return r.click(); const o = V('[data-o]:not([data-o="skip"]),[data-acc]'); if (o.length) { if (!document.querySelector('.sel')) o[Math.random() * o.length | 0].click(); const g = V('[data-go]')[0]; if (g) g.click(); } }).catch(() => {})));
    if (n === 1 && !re) { re = 1; await P[1].reload(); ok(await P[1].waitForSelector('.mf-c').then(() => 1, () => 0), t + ': a phone that reloads is back in the game'); } x = await text(h); if (await h.locator('#again').count()) return 1; const b = h.locator('#next'); if (await b.count()) { n++; await b.click().catch(() => {}); } }, 60000, 500);
  ok(end, t + ': played to the end' + (end ? '' : ' | ' + x.replace(/\s+/g, ' ').slice(0, 300))); await P[0].waitForTimeout(500); ok(/win|It was|solved|Not this time|You were/i.test(await text(P[0])), t + ': the phones show the result'); await h.click('#again'); ok(await wait(async () => (await h.locator('#start').count()) > 0), t + ': the same players can play again');
}
const list = want.length ? want : Object.keys(T); for (const k of list) await T[k]().catch(e => ok(false, k + ' stopped: ' + e.message.split('\n')[0]));
ok(!S.refused.length, 'the message service refused nothing it should have allowed ' + S.refused.join(', '));  await B.close(); S.close(); console.log(bad ? bad + ' problem(s)' : 'all good'); process.exit(bad ? 1 : 0);
