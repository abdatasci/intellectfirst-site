// The clip in the real lesson room on bad days: PART=slow | expire | skew | copy (made-up people, this computer only). Variables as in play.mjs.
const { chromium } = await import(process.env.PLAYWRIGHT + '/index.mjs'); process.env.PORT = process.env.PORT || '8850'; const PART = process.env.PART;
const S = await import('./serve.mjs'), PORT = process.env.PORT, URL9 = who => `http://${who ? who + '.' : ''}localhost:${PORT}`;
let pass = 0, fail = 0; const ok = (c, m, x = '') => { c ? pass++ : fail++; console.log(PART, c ? 'ok  ' : 'FAIL', m, x); }, wait = ms => new Promise(r => setTimeout(r, ms)), done = async () => { await b.close(); console.log(PART, `${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const open = async (who, skew) => { const c = await b.newContext({ locale: 'en-GB', viewport: { width: 1280, height: 760 } }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  if (skew) await p.addInitScript(ms => { const D = Date, n = D.now.bind(D); class X extends D { constructor(...a) { a.length ? super(...a) : super(n() + ms); } static now() { return n() + ms; } } window.Date = X; }, skew);
  await p.goto(`${URL9(who)}/me/#/room/${S.CLASS}/ef-b1-7a`); await p.waitForSelector('.rm-join', { timeout: 20000 }); await wait(700); await p.click('.rm-join'); await wait(1500); return p; };
const st = p => p.evaluate(() => { const v = document.querySelector('#pst .paud:not([hidden]) video'); return v ? { t: v.currentTime, paused: v.paused, w: v.videoWidth, rs: v.readyState, stalls: v._st || 0, jumps: v._jp || 0 } : null; });
const count = p => p.evaluate(() => { const v = document.querySelector('#pst .paud video'); v._st = 0; v._jp = 0; v.addEventListener('waiting', () => v._st++); v.addEventListener('seeking', () => v._jp++); });
const seek = (p, t) => p.evaluate(x => { document.querySelector('#pst .paud video').currentTime = x; }, t), T = await open('emma');
const gap = async (p, q) => { const [x, y] = await Promise.all([st(p), st(q)]); return x && y ? +(y.t - x.t).toFixed(2) : null; };
if (PART === 'copy') {
  const M = await open('maya'); await T.click('[data-aud]'); await wait(2500); const src = await M.evaluate(() => document.querySelector('#pst .paud video').currentSrc); ok(!/[?&]s=/.test(src) && !/fx-|token|sig/.test(src), 'the address in the page carries no key', src.replace(/^.*\/api/, '/api'));
  const go = async (page, url) => { const r = await page.goto(url); return r.status(); }, fresh = async () => (await b.newContext()).newPage(), path = src.replace(/^https?:\/\/[^/]+/, '');
  ok(await go(await fresh(), URL9('') + path) === 401, 'copied to a browser that is not signed in: 401'); ok(await go(await fresh(), URL9('nora') + path) === 403, 'opened by a student of another class: 403');
  const own = await M.context().newPage(); ok(await go(own, src) === 403, 'pasted into the student\'s own address bar: 403');
  const tag = async who => { const p = await fresh(); await p.goto(URL9(who) + '/lessons/index.json'); return p.evaluate(u => new Promise(r => { const v = document.createElement('video'); v.onloadeddata = () => r('plays'); v.onerror = () => r('refused'); v.src = u; }), path); };
  ok(await tag('') === 'refused' && await tag('nora') === 'refused', 'put into a video player by a visitor or the other class: refused'); ok(await tag('maya') === 'plays', 'the same player for a student of the class: plays');
  const N = await fresh(); await N.goto(URL9('nora') + '/me/#/play/ef-b1-7a/9'); await wait(3000); const n = await N.evaluate(() => { const v = document.querySelector('video'); return { video: !!v, rs: v ? v.readyState : 0, text: document.querySelector('#view, main, body').innerText.slice(0, 200) }; }); ok(n.rs === 0, 'the phone page of the lesson gives the other class nothing to play', JSON.stringify(n).slice(0, 160));
  ok(!S.ctl.log.some(l => ['', 'nora'].includes(l.who) && l.status < 400), 'the server sent them no part of the clip', S.ctl.log.length + ' requests'); await done();
}
if (PART === 'expire') {
  const M = await open('maya'); await T.click('[data-aud]'); await wait(2500); S.ctl.out.add('maya'); await seek(T, 200); setTimeout(() => S.ctl.out.delete('maya'), 1200); await wait(6500);
  let g = await gap(T, M), y = await st(M); ok(y && !y.paused && Math.abs(g) < 1, 'the sign-in ran out for a second: the clip goes on by itself in step', JSON.stringify([g, y]));
  await wait(200); S.ctl.out.add('emma'); await seek(T, 60); await wait(7000); const no = T.locator('.paud-no'); const first = await no.isVisible().catch(() => false); ok(first, 'refused for longer: the teacher sees words and a button', first ? await no.textContent() : ''); S.ctl.out.delete('emma');
  if (first) { await T.click('.paud-no button'); await wait(4000); const x = await st(T); ok(x && !x.paused && x.t > 55 && x.t < 75, 'Try again goes on from the same place', JSON.stringify(x)); g = await gap(T, M); ok(Math.abs(g) < 1.5, 'and the student is in step', g); }
  for (const p of [T, M]) ok(!p.errs.length, 'no script errors', p.errs.join()); await done();
}
if (PART === 'skew') {
  const A = await open('maya', 20000), B = await open('daniel', -20000); await T.click('[data-aud]'); await wait(3500); let g = [await gap(T, A), await gap(T, B)]; ok(g.every(x => Math.abs(x) < 1), 'devices whose clocks are 20 s wrong play in step', g);
  await seek(T, 90); await wait(2500); g = [await gap(T, A), await gap(T, B)]; ok(g.every(x => Math.abs(x) < 1), 'after a jump too', g); await wait(6000); g = [await gap(T, A), await gap(T, B)]; ok(g.every(x => Math.abs(x) < 1), 'and after 6 more seconds', g); await done();
}
if (PART === 'slow') {
  S.ctl.slow.maya = 150000; S.ctl.slow.daniel = 45000; const [A, B] = [await open('maya'), await open('daniel')]; const t0 = Date.now(); await T.click('[data-aud]'); await A.waitForFunction(() => document.querySelector('#pst .paud video')?.currentTime > .3, null, { timeout: 20000 }).catch(() => {}); console.log('slow first picture at 1.2 Mbit/s after', ((Date.now() - t0) / 1000).toFixed(1) + ' s'); await wait(1500); await count(A); await count(B);
  const G = []; for (let i = 0; i < 12; i++) { await wait(1500); G.push([await gap(T, A), await gap(T, B)]); } const x = await st(A), y = await st(B);
  console.log('slow gaps', JSON.stringify(G)); ok(G.slice(3).every(q => Math.abs(q[0]) < 1.6), '1.2 Mbit/s stays in step', JSON.stringify(x)); ok(y.t > 5, '0.36 Mbit/s, far less than the clip needs: goes on with stops, not stuck', JSON.stringify(y));
  await seek(T, 150); let s1 = Date.now(); await A.waitForFunction(() => { const v = document.querySelector('#pst .paud video'); return v.currentTime > 150 && v.readyState > 2; }, null, { timeout: 25000 }).then(() => ok(true, 'after a jump the student on 1.2 Mbit/s has a picture in', ((Date.now() - s1) / 1000).toFixed(1) + ' s')).catch(() => ok(false, 'after a jump the slow student gets a picture'));
  await wait(6000); ok(Math.abs(await gap(T, A)) < 1.6, 'and is in step', await gap(T, A)); const w = []; for (let i = 0; i < 14; i++) { const z = await st(B); w.push([await gap(T, B), z.rs, +z.t.toFixed(1)]); await wait(1500); } console.log('slow 0.36 Mbit/s after the jump [gap, ready]', JSON.stringify(w)); ok(w.filter((q, i) => i && q[1] > 1 && q[2] > w[i - 1][2] + .5).length >= 4, 'on 0.36 Mbit/s the picture comes and moves after a jump too'); await T.evaluate(() => document.querySelector('#pst .paud video').pause()); await wait(1500); const [p, q] = [await st(A), await st(B)]; ok(p.paused && q.paused, 'pause reaches both'); await done();
}
