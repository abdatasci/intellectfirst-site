/* Block Quest: the first view of a game. Nobody moves; the camera must not stand inside a tree, a hill or a word block, and the player is in sight.
   Then the player walks and turns about, and the page is opened on slow, broken and blocked connections.
     node scripts/build.mjs && PLAYWRIGHT=… CHROME=… node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/mine-start.test.mjs [starts|walk|net …] [number of starts] */
import { serve, browser } from './server.mjs';
const S = await serve(), B = await browser(), arg = process.argv.slice(2), want = arg.filter(a => /[a-z]/.test(a)), N = +(arg.find(a => /^\d+$/.test(a)) || 25); let bad = 0;
const ok = (c, m, x) => { console.log((c ? '  ok   ' : '  FAIL ') + m + (c || x === undefined ? '' : ': ' + JSON.stringify(x))); if (!c) bad++; }, part = p => !want.length || want.includes(p);
/** Runs in the page: 63 sight rays (how many end within 2.2 m, and within 0.6 m), and whether anything stands between the camera and the player. */
const LOOK = () => { window.__look = () => {
  const { scene, camera } = IFBQ.view(), g = IFBQ.state(), O = [], r = new THREE.Raycaster(); scene.updateMatrixWorld(true); let near = 0;
  scene.traverse(o => { if (!o.isMesh || !o.geometry || (o.material && o.material.transparent)) return; for (let q = o; q; q = q.parent) if (q === g.player || !q.visible) return; O.push(o); });
  for (let a = -4; a <= 4; a++) for (let c = -3; c <= 3; c++) { r.setFromCamera(new THREE.Vector2(a / 4.5, c / 3.5), camera); r.near = .1; r.far = 2.2; if (r.intersectObjects(O, false).length) near++; }
  const d = new THREE.Vector3(g.p.x, g.p.y + 1.4, g.p.z).sub(camera.position), L = d.length(); r.set(camera.position, d.normalize()); r.near = 0; r.far = Math.max(.01, L - .5); const hidden = r.intersectObjects(O, false).length > 0;
  let tight = 0; for (let a = -4; a <= 4; a++) for (let c = -3; c <= 3; c++) { r.setFromCamera(new THREE.Vector2(a / 4.5, c / 3.5), camera); r.near = .1; r.far = .6; if (r.intersectObjects(O, false).length) tight++; }
  return { near: Math.round(near / .63), tight: Math.round(tight / .63), hidden, far: +L.toFixed(1) }; };
  window.__frames = n => new Promise(ok => { const f = () => n-- > 0 ? requestAnimationFrame(f) : ok(); f(); }); };
const DICE = () => { let s = 1; window.__dice = v => { s = v; }; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; };
const START = async ([i, lv, mode]) => { __dice(i * 7919 + 11); IFBQ.still = true; const old = IFBQ.state(); IFBQ.begin(mode, lv); while (!IFBQ.state() || IFBQ.state() === old) await __frames(1); };
async function open(ctx = {}) { const c = await B.newContext({ viewport: { width: 844, height: 390 }, ...ctx }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.addInitScript(DICE); await p.addInitScript(LOOK); await c.route(u => !u.href.startsWith(S.url), r => r.abort()); return p; }
const url = S.url + '/a/block-quest/', wrong = x => x.near > 35 || x.hidden;

if (part('starts')) await Promise.all([['Starters', 'mine'], ['Movers', 'mine'], ['Flyers', 'mine'], ['B1', 'mine'], ['Movers', 'obby'], ['Movers', 'tower']].map(async ([lv, mode]) => {
  const p = await open(), out = []; await p.goto(url); await p.waitForFunction(() => window.IFBQ);
  for (let i = 1; i <= (mode === 'mine' ? N : 5); i++) { await p.evaluate(START, [i, lv, mode]); out.push([i, await p.evaluate(async () => { const a = __look(); await __frames(30); return [a, __look()]; })]); }
  const f = out.filter(x => x[1].some(wrong)); ok(!f.length && !p.errs.length, `${lv}, ${mode}: ${out.length} starts without moving, the world and the player are in sight`, [...f.slice(0, 3), ...p.errs]); await p.context().close();
}));
if (part('walk')) {
  const p = await open(); await p.goto(url); await p.waitForFunction(() => window.IFBQ); let n = 0; const f = [];
  for (let i = 1; i <= 6; i++) { await p.evaluate(START, [i * 5, 'B1', 'mine']);
    for (let k = 0; k < 14; k++) { const key = 'wdwawswd'[(k + i) % 8]; await p.keyboard.down(key); if (k % 3 === 0) await p.keyboard.press('Space'); await p.mouse.move(300, 200); await p.mouse.down(); await p.mouse.move(300 + (k % 2 ? 160 : -90), 200 + (k % 3 - 1) * 40); await p.mouse.up(); await p.evaluate(() => __frames(14)); await p.keyboard.up(key); const x = await p.evaluate(() => __look()); n++; if (x.tight > 35 || x.far < 1.5) f.push([i, k, x]); } }
  ok(!f.length && !p.errs.length, `walking, jumping and turning: the camera was never inside something in ${n} looks`, [...f.slice(0, 4), ...p.errs]); await p.context().close();
}
if (part('net')) {
  // slow 4G: 1.6 Mbit/s, 150 ms; the page is timed until the untouched world is on the screen
  const p = await open(), c = await p.context().newCDPSession(p); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 7.5e5 / 8 }); const t = Date.now();
  await p.goto(url, { timeout: 90000 }); await p.waitForFunction(() => window.IFBQ, null, { timeout: 90000 }); const menu = Date.now() - t;
  await p.click('[data-lv="Movers"]'); await p.click('#play'); const said = await p.innerText('#play'); await p.waitForFunction(() => IFBQ.state(), null, { timeout: 60000 }); await p.evaluate(() => __frames(6)); const x = await p.evaluate(() => __look());
  ok(/Getting the words ready/.test(said) && !wrong(x) && !p.errs.length, `slow 4G without compression: menu after ${Math.round(menu / 1000)} s, the button says that words are loading, the world is in sight without moving`, [said, x, p.errs]); await p.context().close();
  const q = await open(); let cut = true; await q.context().route(/live\/banks\.json/, r => cut ? r.abort() : r.continue()); await q.goto(url); await q.click('[data-lv="Movers"]'); await q.click('#play'); await q.waitForFunction(() => /Try again/.test(document.querySelector('#play').textContent)); ok(await q.evaluate(() => !IFBQ.state()), 'the word list cannot be loaded: the button says so, no empty game starts');
  cut = false; await q.click('#play'); await q.waitForFunction(() => IFBQ.state()); ok(await q.evaluate(() => IFBQ.state().total) === 10, 'back online: the same button starts the game with ten words'); await q.context().close();
  const v = await open(); await v.context().route(/\/api\/voice/, () => {}); await v.goto(url); await v.click('[data-lv="Movers"]'); const t2 = Date.now(); await v.click('#play'); await v.waitForFunction(() => IFBQ.state(), null, { timeout: 15000 }); ok(await v.evaluate(() => IFBQ.state().total) === 10, `the voice service does not answer: the game still starts, after ${((Date.now() - t2) / 1000).toFixed(1)} s`); await v.context().close();
  const g = await open(); await g.context().route(/fonts\.g/, () => {}); const t3 = Date.now(); await g.goto(url, { waitUntil: 'commit' }); await g.waitForFunction(() => window.IFBQ && document.querySelector('#play').offsetHeight > 0, null, { timeout: 15000 }); ok(Date.now() - t3 < 10000, `the font service does not answer: the menu is there after ${((Date.now() - t3) / 1000).toFixed(1)} s`); await g.context().close();
}
await B.close(); S.close(); console.log(bad ? bad + ' problem(s)' : 'all good'); process.exit(bad ? 1 : 0);
