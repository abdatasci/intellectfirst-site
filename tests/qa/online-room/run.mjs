// The online lesson room (me/room-ui.js, me/ifcall.js v3) on the demo page: real browser-to-browser calls, made-up people.
//   python3 -m http.server 8770 &            (in dist/ after node scripts/build.mjs, or in the repo root)
//   PLAYWRIGHT=/path/pw.mjs OLD=/path/old-ifcall.js TURN=/path/node_modules/node-turn node tests/qa/online-room/run.mjs [part …]
// Parts: layout student teacher keyboard blocked pair old nocam share relay. Without names every part runs, four at a time.
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const BASE = process.env.BASE || 'http://localhost:8770', URLD = BASE + '/demo/online-class/?';
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); }, wait = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--auto-select-desktop-capture-source=Entire screen'] });
const ctx = (w, h, o = {}) => b.newContext({ viewport: { width: w, height: h }, locale: 'en-GB', permissions: ['camera', 'microphone', 'clipboard-read', 'clipboard-write'], ...o });
let open = async function (c, q, init) { const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e.message))); if (init) await p.addInitScript(init); await p.goto(URLD + q); await p.waitForSelector('.rm-join'); return p; }
const join = async p => { await p.waitForTimeout(400); await p.click('.rm-join'); await p.waitForSelector('#jaas .ifc-tile', { timeout: 20000 }); };
const until = async (p, f, a, ms = 20000) => { try { await p.waitForFunction(f, a, { timeout: ms }); return true; } catch { return false; } };
const people = n => [n => document.querySelectorAll('#jaas .ifc-tile').length === n && [...document.querySelectorAll('#jaas .ifc-tile video')].every(v => v.videoWidth > 0 && v.currentTime > 0), n];
const parts = {
  async layout() {
    const all = [[1920, 1080], [1440, 900], [1280, 720], [1024, 768], [820, 1180], [390, 844], [360, 640], [844, 390]].flatMap(s => ['student', 'teacher'].map(v => [...s, v]));
    await Promise.all([0, 1, 2].map(async () => { while (all.length) { const [w, h, view] = all.shift();
      const c = await ctx(w, h, { isMobile: w < 900, hasTouch: w < 900, reducedMotion: 'reduce' }), p = await open(c, 'view=' + view); await join(p); await until(p, ...people(4));
      for (const v of ['lesson', 'speaker', 'grid']) {
        await p.evaluate(v => document.querySelector(`[data-v=${v}]`).click(), v); await p.waitForTimeout(450);
        const r = await p.evaluate(v => {
          const R = e => { const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; }, vis = e => e && getComputedStyle(e).visibility !== 'hidden' && !e.hidden && e.offsetWidth > 0;
          const body = R(document.querySelector('.rm-body')), T = [...document.querySelectorAll('#jaas .ifc-tile')].map(R), S = document.querySelector('.rmain'), P = document.querySelector('.rm-panel');
          const over = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2, bad = [];
          T.forEach((a, i) => { if (a.l < -1 || a.t < body.t - 1 || a.r > innerWidth + 1 || a.b > body.b + 1) bad.push('tile outside'); if (a.w < 60 || a.h < 44) bad.push('tile too small ' + Math.round(a.w) + 'x' + Math.round(a.h)); T.slice(i + 1).forEach(q => { if (over(a, q)) bad.push('tiles overlap'); }); if (vis(S) && over(a, R(document.querySelector('.pcw')))) bad.push('tile over the slide'); if (vis(P) && innerWidth >= 900 && over(a, R(P))) bad.push('panel over a tile'); });
          const foot = [...document.querySelectorAll('.rm-ctl>button')].filter(vis).map(R); foot.forEach(q => { if (q.l < 0 || q.r > innerWidth + 1 || q.b > innerHeight + 1) bad.push('button outside'); if (q.h < 40 || q.w < 40) bad.push('small button ' + Math.round(q.w) + 'x' + Math.round(q.h)); });
          if (v === 'lesson') { const s = R(document.querySelector('.pcw')); if (Math.abs(s.w / s.h - 16 / 9) > .03) bad.push('slide shape'); if (innerHeight > 460 && s.w < Math.min(innerWidth * .52, 900)) bad.push('slide small ' + Math.round(s.w)); }
          if (document.documentElement.scrollWidth > innerWidth) bad.push('sideways scroll'); return [...new Set(bad)];
        }, v);
        ok(!r.length, `${w}x${h} ${view} ${v}: ${r.join(', ')}`);
      }
      ok(!p.errs.length, `${w}x${h} ${view} errors ${p.errs}`); await c.close();
    } }));
  },
  async student() {
    const c = await ctx(1440, 900), p = await open(c, 'view=student'); ok(await p.locator('#jaas').count() === 0, 'no call before the person joins');
    await p.click('.rm-pvb [data-m]'); await join(p); ok(await until(p, ...people(4)), 'four people with moving pictures');
    ok(/off. Turn it on/.test(await p.getAttribute('#rvmic', 'aria-label')), 'microphone chosen off stays off after joining');
    ok(await p.locator('.ifc-tile.lead[data-role=teacher]').count() === 1, 'the teacher is the big person');
    ok(await until(p, () => document.querySelector('.ifc-tile[data-id="bot-Emma"].talk')), 'speaking ring on the person who speaks');
    await p.click('[data-v=speaker]'); await p.evaluate(() => IFDemo.talk('Daniel')); ok(await until(p, () => document.querySelector('.ifc-tile.lead')?.dataset.id === 'bot-Daniel'), 'speaker view follows the speaker'); await p.click('[data-v=lesson]');
    await p.click('#rvhand'); ok(await until(p, () => IFDemo.bots.Emma.call.getPeople().some(x => x.name === 'Maya' && x.hand)), 'the teacher receives the raised hand');
    await p.evaluate(() => { const e = IFDemo.bots.Emma.call; e.executeCommand('lowerHand', e.getPeople().find(x => x.name === 'Maya').id); }); ok(await until(p, () => document.querySelector('#rvhand').getAttribute('aria-pressed') === 'false'), 'the teacher can lower the hand');
    await p.click('#rvcam'); ok(await until(p, () => IFDemo.bots.Emma.call.getPeople().some(x => x.name === 'Maya' && !x.cam)), 'camera off is shown to the others'); ok(await p.locator('.ifc-tile.me.camoff').count() === 1, 'own tile shows the letter');
    await p.click('#rvcam'); ok(await until(p, () => IFDemo.bots.Emma.call.getPeople().some(x => x.name === 'Maya' && x.cam)), 'camera on again');
    await p.fill('#rci', 'Hello from Maya'); await p.press('#rci', 'Enter'); ok(await p.locator('.rcm.me').last().innerText().then(t => /Hello from Maya/.test(t)), 'chat message');
    await p.evaluate(() => IFDemo.go(3, 2)); ok(await until(p, () => document.querySelector('#pk').textContent === '3 / 6'), 'slides follow the teacher');
    await p.click('#rm-moreb'); await p.click('text=Audio only'); ok(await until(p, () => /Audio only/.test(document.querySelector('.rm-conn').textContent)), 'audio only is shown');
    const f = () => p.evaluate(() => document.querySelector('.ifc-tile[data-id="bot-Emma"] video').getVideoPlaybackQuality().totalVideoFrames); await p.waitForTimeout(1500); let a = await f(); await p.waitForTimeout(1500); let z = await f(); ok(z - a < 3, 'the others stop sending video in audio only: ' + (z - a) + ' frames');
    await p.click('#rm-moreb'); await p.click('text=Show the videos again'); await p.waitForTimeout(2500); a = await f(); await p.waitForTimeout(1200); z = await f(); ok(z > a, 'video returns');
    await p.evaluate(() => IFDemo.setLive('disconnected')); ok(await until(p, () => /Reconnecting/.test(document.querySelector('.rm-conn').textContent) && !document.querySelector('.rm-note').hidden), 'reconnecting is said clearly');
    await p.evaluate(() => IFDemo.setLive('connected')); ok(await until(p, () => /Connected/.test(document.querySelector('.rm-conn').textContent) && document.querySelector('.rm-note').hidden), 'and cleared when it returns');
    await p.click('#rm-moreb'); await p.click('text=Reconnect the call'); await p.waitForTimeout(1500); ok(await until(p, ...people(4)), 'everyone is back after "Reconnect the call"');
    await p.click('#rvend'); ok(await until(p, () => /You left the lesson/.test(document.querySelector('#rvideo').textContent)), 'leaving shows a clear end'); await p.click('#rvrejoin'); ok(await until(p, ...people(4)), 'join again');
    ok(!p.errs.length, 'student errors ' + p.errs); await c.close();
  },
  async teacher() {
    const c = await ctx(1440, 900), p = await open(c, 'view=teacher'); await join(p); ok(await until(p, ...people(4)), 'teacher sees four people');
    await p.click('#pn'); ok(await until(p, () => /2 \/ 6|3 \/ 6/.test(document.querySelector('#pk').textContent)), 'next slide');
    await p.click('[data-t=pen]'); const r = await p.locator('#pdr').boundingBox(); await p.mouse.move(r.x + 200, r.y + 200); await p.mouse.down(); await p.mouse.move(r.x + 400, r.y + 260, { steps: 6 }); await p.mouse.up();
    ok(await p.evaluate(() => { const g = document.querySelector('#pdr'), d = g.getContext('2d').getImageData(0, 0, g.width, g.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return true; return false; }), 'the pen draws'); await p.click('[data-t=pen]');
    await p.click('[data-t=board]'); ok(await p.locator('.pstage.boarding').count() === 1, 'whiteboard opens'); await p.click('[data-t=board]');
    await p.evaluate(() => IFDemo.hand('Daniel', true)); ok(await until(p, () => document.querySelector('#rm-hands').textContent === '1' && !document.querySelector('#rm-hands').hidden), 'raised hand is counted');
    await p.click('#rm-ppl'); ok(/Daniel/.test(await p.locator('.rm-people li').first().innerText()), 'the raised hand is first in the list'); await p.click('.rm-hd[data-lower]'); ok(await until(p, () => document.querySelector('#rm-hands').hidden), 'teacher lowers the hand');
    const heard = p.evaluate(() => new Promise(res => { IFDemo.channel('spy', 'stu-x', '').subscribe('mic', m => res(m.data)); setTimeout(() => res(null), 4000); })); await p.locator('.rm-lock').first().click(); const m = await heard; ok(m && m.locks.length === 1, 'mute one student sends the same lock message as before'); await p.click('.rm-pf button'); ok(await p.locator('.rm-lock[aria-pressed=true]').count() === 3, 'mute everyone');
    await p.click('#rm-moreb'); await p.click('text=Guest link'); ok(await until(p, () => !document.querySelector('#modal').hidden), 'guest link window opens'); await p.keyboard.press('Escape'); await p.evaluate(() => { document.querySelector('#modalX').click(); });
    p.once('dialog', d => d.accept()); await p.click('#rvend'); ok(await until(p, () => /Lesson ended/.test(document.querySelector('#rvideo').textContent)), 'ending the lesson'); ok(!p.errs.length, 'teacher errors ' + p.errs); await c.close();
  },
  async keyboard() {
    const c = await ctx(1280, 800), p = await open(c, 'view=student'); await p.waitForTimeout(600);
    ok(await p.evaluate(() => document.activeElement.className === 'rm-join'), 'the join button has the focus'); for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); ok(await p.evaluate(() => !!document.activeElement.closest('.rm-check')), 'Tab stays in the camera check'); }
    await p.focus('.rm-join'); await p.keyboard.press('Enter'); await until(p, ...people(4)); const seen = []; for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); seen.push(await p.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), s = getComputedStyle(e); return { id: e.id || e.className, name: e.getAttribute('aria-label') || e.title || e.textContent.trim(), ring: s.outlineStyle !== 'none' && r.width > 0, body: e === document.body }; })); }
    for (const id of ['rvmic', 'rvcam', 'rvhand', 'rvchat', 'rm-ppl', 'rm-moreb', 'rvend', 'rci']) ok(seen.some(x => x.id === id), 'Tab reaches ' + id); const un = seen.filter(x => !x.body && (!x.name)); ok(!un.length, 'every control has a name ' + JSON.stringify(un)); const nr = seen.filter(x => !x.body && !x.ring && x.id !== 'rmain'); ok(!nr.length, 'every control shows the focus ' + JSON.stringify(nr.slice(0, 4)));
    await p.focus('#rm-moreb'); await p.keyboard.press('Enter'); ok(await p.evaluate(() => !!document.activeElement.closest('#rm-more')), 'More takes the focus'); await p.keyboard.press('Escape'); ok(await p.evaluate(() => document.activeElement.id === 'rm-moreb'), 'Escape gives it back');
    await p.focus('#rm-ppl'); await p.keyboard.press('Enter'); await p.keyboard.press('Escape'); ok(await p.evaluate(() => document.activeElement.id === 'rm-ppl' && document.querySelector('.rm-people').hidden), 'Escape closes the people list');
    await p.click('#rvchat'); const tree = await p.locator('#room').ariaSnapshot(); for (const t of ['toolbar "Call buttons"', 'region "People in the lesson"', 'group "Emma, teacher, microphone on, camera on"', 'log "Messages"', 'button "Microphone is on. Turn it off"']) ok(tree.includes(t), 'screen reader tree has ' + t); await c.close();
  },
  async blocked() {
    const c = await ctx(1280, 800), p = await open(c, 'view=student', () => { Object.defineProperty(window, 'IFDemo', { configurable: true, set(v) { v.deny = true; Object.defineProperty(window, 'IFDemo', { value: v, writable: true }); } }); });
    ok(await until(p, () => /blocking your camera/.test(document.querySelector('.rm-cs').textContent)), 'blocked camera is explained'); ok(await p.locator('.rm-again').count() === 1, 'try again is offered'); await join(p); ok(await until(p, () => [...document.querySelectorAll('#jaas .ifc-tile:not(.me) video')].filter(v => v.videoWidth > 0).length === 3), 'joining without camera and microphone still shows everyone');
    ok(await p.locator('.ifc-tile.me.camoff').count() === 1, 'own camera is shown as off'); await c.close();
  },
  /* two people, two tabs, Chromium's own test camera and microphone: a real call in both directions */
  async pair() {
    const c = await ctx(1280, 800), t = await open(c, 'view=teacher&solo=1&cam=1'), s = await open(c, 'view=student&solo=1&cam=1'); await join(t); await join(s);
    for (const [n, p] of [['teacher', t], ['student', s]]) { await p.bringToFront(); ok(await until(p, ...people(2)), n + ' sees the other person'); const f = await stats(p); await p.waitForTimeout(2000); const g = await stats(p); ok(g.v > f.v && g.a > f.a, `${n}: picture and sound keep arriving (video ${g.v - f.v}, audio ${g.a - f.a} packets in 2 s)`); }
    await t.bringToFront(); for (let i = 0; i < 3; i++) { await t.click('#pn'); await t.waitForTimeout(500); } await s.bringToFront(); ok(await until(s, () => document.querySelector('#pk')?.textContent === '3 / 6'), 'the student’s slide follows the teacher in the other tab');
    await s.reload(); await s.waitForSelector('.rm-join'); await join(s); ok(await until(s, ...people(2)), 'a student who reloads is back in the call'); await t.bringToFront(); ok(await until(t, ...people(2)), 'and the teacher sees one of them, not two');
    ok(!t.errs.length && !s.errs.length, 'pair errors ' + t.errs + s.errs); await c.close();
  },
  /* one side still has the old ifcall.js in its cache */
  async old() {
    if (!process.env.OLD) return console.log('old: skipped (OLD not set)'); const src = readFileSync(process.env.OLD, 'utf8');
    for (const who of ['teacher', 'student']) { const c = await ctx(1280, 800), t = await open(c, 'view=teacher&solo=1&cam=1'), s = await open(c, 'view=student&solo=1&cam=1'), o = who === 'teacher' ? t : s; await o.route('**/me/ifcall.js*', r => r.fulfill({ contentType: 'text/javascript', body: src + ';(function(){var C=window.IFCall;window.IFCall=function(o){C.call(this,o);this.getPeople=function(){return []};this.tiles=function(){return [].slice.call(o.parentNode.querySelectorAll(".ifc-tile"))}}})();' }));
      await join(t); await join(s); for (const [n, p] of [['teacher', t], ['student', s]]) { await p.bringToFront(); ok(await until(p, ...people(2)), `old ${who} page: ${n} sees the other person`); } await c.close(); }
  },
  /* a student without a camera, joining first and joining second */
  async nocam() {
    for (const first of [true, false]) { const c = await ctx(1280, 800); const t = await open(c, 'view=teacher&solo=1&cam=1'), s = await open(c, 'view=student&solo=1&cam=1', () => { const g = MediaDevices.prototype.getUserMedia; MediaDevices.prototype.getUserMedia = function (q) { return q.video ? Promise.reject(Object.assign(new Error(), { name: 'NotFoundError' })) : g.call(this, q); }; });
      ok(await until(s, () => /No camera found/.test(document.querySelector('.rm-cs').textContent)), 'no camera is explained'); if (first) { await join(s); await join(t); } else { await join(t); await join(s); }
      await s.bringToFront(); ok(await until(s, () => [...document.querySelectorAll('.ifc-tile:not(.me) video')].some((v) => v.videoWidth > 0)), `no camera, ${first ? 'first' : 'second'}: still sees the teacher`); await c.close(); }
  },
  async share() {
    const c = await ctx(1280, 800, { reducedMotion: 'reduce' }), t = await open(c, 'view=teacher&solo=1&cam=1', () => { MediaDevices.prototype.getDisplayMedia = async () => { const v = document.createElement('canvas'); v.width = 1280; v.height = 720; const g = v.getContext('2d'); setInterval(() => { g.fillStyle = `hsl(${Date.now() / 20 % 360} 60% 50%)`; g.fillRect(0, 0, 1280, 720); }, 100); return v.captureStream(10); }; }), s = await open(c, 'view=student&solo=1&cam=1'); await join(t); await join(s); await s.bringToFront(); await until(s, ...people(2)); const slide = await s.locator('.pcw').boundingBox();
    await t.bringToFront(); await t.click('#rvscr'); await s.bringToFront(); ok(await until(s, () => document.querySelector('.ifc-tile.scr')), 'student gets the shared screen'); await s.waitForTimeout(600); const q = await s.locator('.ifc-tile.scr').boundingBox(); ok(q.width >= slide.width - 4, 'the shared screen takes the lesson’s place'); await s.screenshot({ path: '/tmp/share.png' });
    await t.bringToFront(); await t.click('#rvscr'); await s.bringToFront(); ok(await until(s, () => !document.querySelector('.ifc-tile.scr')), 'and gives it back'); await c.close();
  },
  /* everything forced through a TURN relay, then the relay goes down and comes back */
  async relay() {
    if (!process.env.TURN) return console.log('relay: skipped (TURN not set)'); const mk = () => spawn(process.execPath, ['-e', `new (require(${JSON.stringify(process.env.TURN)}))({ listeningPort: 3479, listeningIps: ['127.0.0.1'], relayIps: ['127.0.0.1'], minPort: 50100, maxPort: 50300, authMech: 'long-term', credentials: { u: 'p' }, debugLevel: 'OFF' }).start()`]); let sv = mk(); await wait(800);
    const c = await ctx(1280, 800), init = () => { const P = window.RTCPeerConnection; window.RTCPeerConnection = function (o) { return new P({ iceServers: [{ urls: 'turn:127.0.0.1:3479?transport=udp', username: 'u', credential: 'p' }], iceTransportPolicy: 'relay' }); }; window.RTCPeerConnection.prototype = P.prototype; };
    const t = await open(c, 'view=teacher&solo=1&cam=1', init), s = await open(c, 'view=student&solo=1&cam=1', init); await join(t); await join(s); ok(await until(s, ...people(2)), 'a call that can only use the relay connects'); ok(await until(s, () => /relay/.test(document.querySelector('.rm-conn').title), null, 9000), 'the page knows the relay is used');
    sv.kill(); ok(await until(s, () => /Reconnecting/.test(document.querySelector('.rm-conn').textContent), null, 30000), 'a lost connection is noticed'); await wait(26000); sv = mk(); ok(await until(s, () => /Connected/.test(document.querySelector('.rm-conn').textContent) && document.querySelectorAll('#jaas .ifc-tile').length === 2 && document.querySelector('.ifc-tile:not(.me) video').videoWidth > 0, null, 45000), 'the call comes back by itself after a long loss'); sv.kill(); await c.close();
  }
};
async function stats(p) { return p.evaluate(async () => { const c = window.__pcs || [], r = { v: 0, a: 0 }; for (const x of c) (await x.getStats()).forEach(s => { if (s.type === 'inbound-rtp') r[s.kind === 'video' ? 'v' : 'a'] += s.packetsReceived; }); return r; }); }
const spy = () => { const P = window.RTCPeerConnection; window.__pcs = []; window.RTCPeerConnection = new Proxy(P, { construct(T, a) { const x = new T(...a); window.__pcs.push(x); return x; } }); };
const open0 = open; open = async (c, q, init) => { if (/cam=1/.test(q) && !init) return open0(c, q, spy); return open0(c, q, init); };
const names = process.argv.slice(2).filter(x => parts[x]), run = names.length ? names : Object.keys(parts);
await Promise.all([0, 1, 2, 3].map(async () => { while (run.length) { const n = run.shift(); try { await parts[n](); } catch (e) { fail++; console.log('FAIL', n, String(e.stack || e).slice(0, 500)); } console.log('done', n); } }));
await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
