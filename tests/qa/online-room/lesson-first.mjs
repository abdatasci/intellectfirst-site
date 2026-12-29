// The lesson first: how big the slide is, that nothing lies on it, small cameras, focus, zoom of one's own. Demo page, made-up people.
//   python3 -m http.server 8770 &   ·   PLAYWRIGHT=/path/index.mjs node tests/qa/online-room/lesson-first.mjs [size rail focus zoom match people same …]
//   "same" also needs BASEDIR = a folder with room-ui.js, room.css, app.js, portal.css of the version to compare with (Speaker and Grid must not move)
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const BASE = (process.env.BASE || 'http://localhost:8770') + '/demo/online-class/?', SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); };
const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const until = async (p, f, a, ms = 12000) => { try { await p.waitForFunction(f, a, { timeout: ms }); return true; } catch { return false; } };
async function room(w, h, view, q = '', old) {
  const m = w < 900 || h < 460, c = await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, reducedMotion: 'reduce', locale: 'en-GB', permissions: ['camera', 'microphone'] }), p = await c.newPage(), n = +(/people=(\d+)/.exec(q) || [0, 4])[1];
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); if (old) for (const f of ['room-ui.js', 'room.css', 'app.js', 'portal.css']) await p.route('**/me/' + f + '*', r => r.fulfill({ path: old + '/' + f }));
  await p.goto(BASE + 'view=' + view + '&lesson=teens-b2-5-1&slide=6' + q); await p.waitForSelector('.rm-join'); await p.waitForTimeout(300); await p.click('.rm-join');
  ok(await until(p, n => document.querySelectorAll('#jaas .ifc-tile').length === n && /^6 /.test(document.querySelector('#pk')?.textContent || ''), n, 25000) && await until(p, () => { const c = document.querySelector('#pc'); return c && c.getContext('2d').getImageData(c.width * .03 | 0, c.height * .09 | 0, c.width * .2 | 0, c.height * .1 | 0).data.some((v, i) => i % 4 === 0 && v < 60); }), `${w}x${h} ${view} opens with ${n} people on slide 6`); await p.waitForTimeout(350); return p;
}
const close = async (p, m) => { ok(!p.errs.length, m + ' script errors ' + p.errs); await p.context().close(); };
/* everything that can be measured on the page */
const look = p => p.evaluate(() => {
  const vis = e => e && !e.hidden && getComputedStyle(e).visibility !== 'hidden' && e.offsetWidth > 0 && e.offsetHeight > 0, R = e => { const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; };
  const over = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 2, s = R(document.querySelector('.pcw')), bad = [], T = [...document.querySelectorAll('#jaas .ifc-tile')].filter(vis);
  const on = [...document.querySelectorAll('.pstage .ptools,.pstage .pzm,.pstage .pnav,.pstage .pcount')].filter(vis); on.forEach((e, i) => { const q = R(e), n = e.className; if (over(q, s)) bad.push(n + ' lies on the slide'); if (q.l < 0 || q.r > innerWidth + 1) bad.push(n + ' outside'); on.slice(i + 1).forEach(x => { if (over(q, R(x))) bad.push(n + ' over ' + x.className); }); });
  T.forEach(e => { if (over(R(e), s)) bad.push('a camera lies on the slide'); on.forEach(x => { if (over(R(e), R(x))) bad.push('a camera over ' + x.className); }); });
  const call = {}; ['rvmic', 'rvcam', 'rvscr', 'rvchat', 'rm-ppl', 'rm-moreb', 'rvend'].forEach(id => { const e = document.getElementById(id); if (!vis(e)) { bad.push(id + ' missing'); return; } const q = R(e), top = document.elementFromPoint((q.l + q.r) / 2, (q.t + q.b) / 2); if (q.l < 0 || q.t < 0 || q.r > innerWidth + 1 || q.b > innerHeight + 1) bad.push(id + ' outside'); else if (!top || !e.contains(top)) bad.push(id + ' covered'); });
  if (document.documentElement.scrollWidth > innerWidth) bad.push('sideways scroll'); if (s.t < 0 || s.b > innerHeight + 1 || s.l < 0 || s.r > innerWidth + 1) bad.push('slide cut off');
  return { w: Math.round(s.w), h: Math.round(s.h), share: s.w / innerWidth, text: Math.round(36 * s.w / 960 * 10) / 10, bad: [...new Set(bad)], tiles: T.map(R), lead: R(document.querySelector('.ifc-tile.lead')) };
});
const parts = {
  async size() {
    const all = [[1366, 768, .77], [1280, 720, .76], [1366, 641, .74], [1536, 730, .75], [1440, 900, .78], [1920, 1080, .78], [1024, 768, .7], [820, 1180, .95], [390, 844, .96], [360, 640, .96], [844, 390, .68], [667, 375, .6]].flatMap(s => ['teacher', 'student'].map(v => [...s, v]));
    await Promise.all([0, 1, 2].map(async () => { while (all.length) { const [w, h, min, v] = all.shift(), p = await room(w, h, v), r = await look(p), n = `${w}x${h} ${v}`; ok(r.share >= min, `${n}: slide is ${Math.round(r.share * 100)}% of the width`); ok(!r.bad.length, `${n}: ${r.bad.join(', ')}`);
      if (w >= 1024) { ok(r.text >= 24, `${n}: 36-point text shows at ${r.text}px`); ok(r.lead.w / w < .24 || w < 1100, `${n}: big camera ${Math.round(r.lead.w)}px`); }
      if (SHOTS) await p.screenshot({ path: `${SHOTS}/${w}x${h}-${v}.png` }); console.log(n, r.w + 'x' + r.h, Math.round(r.share * 100) + '%', r.text + 'px'); await close(p, n); } }));
  },
  async rail() {
    const p = await room(1366, 768, 'student', '&people=4'), a = await look(p), g = await p.locator('.rm-grip').boundingBox(); await p.mouse.move(g.x + g.width / 2, g.y + 200); await p.mouse.down(); await p.mouse.move(g.x - 120, g.y + 200, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(250);
    const c = await look(p); ok(c.lead.w > a.lead.w + 80 && c.w < a.w, 'pulling the edge makes the cameras wider'); ok(!c.bad.length, 'after pulling: ' + c.bad); await p.focus('.rm-grip'); const k = await p.textContent('#pk'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200); ok((await look(p)).lead.w < c.lead.w, 'arrow keys move the edge'); ok(await p.textContent('#pk') === k, 'and leave the slide alone');
    await p.keyboard.press('Home'); await p.waitForTimeout(200); ok(Math.abs((await look(p)).lead.w - a.lead.w) < 2, 'Home puts the edge back');
    await p.click('#rm-rail'); await p.waitForTimeout(250); const s = await look(p); ok(s.lead.w < a.lead.w && !s.bad.length, 'small cameras ' + s.bad); ok(await p.locator('.ifc-tile.lead[data-role=teacher]').isVisible(), 'the teacher can still be seen'); ok(await p.getAttribute('#rm-rail', 'aria-pressed') === 'true', 'the button says so');
    await p.reload(); await p.waitForSelector('.rm-join'); await p.waitForTimeout(300); await p.click('.rm-join'); ok(await until(p, () => document.querySelectorAll('#jaas .ifc-tile').length === 4 && document.querySelector('.ifc-tile.lead[data-role=teacher]') && document.querySelector('.pcw'), null, 25000), 'the same call after a reload'); await p.waitForTimeout(400); ok(Math.abs((await look(p)).lead.w - s.lead.w) < 2, 'the choice is remembered'); await p.click('#rm-rail'); await p.waitForTimeout(250);
    for (const v of ['speaker', 'grid']) { await p.click(`[data-v=${v}]`); await p.waitForTimeout(200); ok(!(await p.locator('.rm-grip').isVisible()) && !(await p.locator('.rm-fit').isVisible()), v + ' has none of the new buttons'); } await p.click('[data-v=lesson]'); await close(p, 'rail');
  },
  async focus() {
    const p = await room(1366, 768, 'teacher'), a = await look(p); await p.click('#rm-focus'); await p.waitForTimeout(500); const f = await look(p); ok(f.w > a.w && !f.bad.length, `focus: ${a.w} to ${f.w} ${f.bad}`); if (SHOTS) await p.screenshot({ path: SHOTS + '/focus.png' });
    await p.click('#rvmic'); ok(await until(p, () => document.querySelector('.ifc-tile.me.micoff')), 'the microphone works in focus'); await p.click('#rm-moreb'); const q = await p.locator('#rm-more').boundingBox(); ok(q && q.y >= 0 && q.y + q.height <= 769 && q.x + q.width <= 1367, 'More opens on the screen ' + JSON.stringify(q)); await p.keyboard.press('Escape');
    await p.click('#rvchat').catch(() => {}); await p.waitForTimeout(250); const o = await p.locator('.rm-panel').isVisible(); await p.click('#rvchat'); await p.waitForTimeout(250); ok(o !== await p.locator('.rm-panel').isVisible(), 'chat opens and closes in focus'); if (await p.locator('.rm-panel').isVisible()) await p.click('#rvchat');
    await p.click('[data-t=board]'); ok(await p.locator('.pstage.boarding').count() === 1, 'whiteboard in focus'); await p.click('[data-t=board]'); await p.click('#rm-focus'); await p.waitForTimeout(500); ok(Math.abs((await look(p)).w - a.w) < 3, 'and back'); await close(p, 'focus');
  },
  async zoom() {
    await Promise.all([[1366, 768], [390, 844], [844, 390]].map(async ([w, h]) => {
      const p = await room(w, h, 'student'), n = `${w}x${h}`, a = await look(p); for (let i = 0; i < 3; i++) await p.click('.pzm [data-z="+"]'); await p.waitForTimeout(300); ok(await p.textContent('.pzm b') === '200%', n + ' 200%'); const z = await look(p); ok(z.w >= a.w - 1 && z.h >= a.h - 1 && !z.bad.length, `${n} enlarged ${a.w}x${a.h} to a window of ${z.w}x${z.h} ${z.bad}`); if (w < 640) ok(z.h > a.h * 1.4, n + ': an upright phone gives the enlarged slide more height'); if (SHOTS) await p.screenshot({ path: `${SHOTS}/zoom-${n}.png` });
      await p.evaluate(() => IFDemo.go(6, 3)); await p.waitForTimeout(500); ok(await p.textContent('.pzm b') === '200%', n + ': a click of the teacher leaves the student’s size'); await p.click('.pzm [data-z="0"]'); await p.waitForTimeout(300); const e = await look(p); ok(Math.abs(e.w - a.w) < 2 && Math.abs(e.h - a.h) < 2, n + ' back to the whole slide'); await close(p, 'zoom ' + n);
    }));
  },
  /* matching: arrows come one per click, everything else on the slide stays where it is, also when enlarged */
  async match() {
    const p = await room(1366, 768, 'student'), px = () => p.evaluate(() => { const c = document.querySelector('#pc'), g = c.getContext('2d', { willReadFrequently: true }), k = c.width / 1400, o = {}; for (const [n, x, y, w, h] of [['left', 60, 185, 470, 400], ['right', 690, 185, 640, 400], ['gap', 545, 185, 115, 400]]) { const d = g.getImageData(x * k, y * k, w * k, h * k).data; let s = 0, v = 0; for (let i = 0; i < d.length; i += 16) { if (d[i] < 90) s++; v = (v * 31 + d[i]) % 1e9; } o[n] = s; o[n + 'v'] = v; } return o; });
    await p.evaluate(() => IFDemo.go(9, 0)); ok(await until(p, () => /^9 /.test(document.querySelector('#pk').textContent)), 'matching slide'); await p.waitForTimeout(700); let a = await px(); const s0 = a; if (SHOTS) await p.screenshot({ path: SHOTS + '/match-0.png' });
    await p.click('.pzm [data-z="+"]'); const at = () => p.evaluate(() => { const r = document.querySelector('.pzi').getBoundingClientRect(); return [r.x, r.y, r.width].map(Math.round).join(); }), z = await at();
    for (let i = 1; i <= 7; i++) { await p.evaluate(i => IFDemo.go(9, i), i); await p.waitForTimeout(350); const q = await px(); ok(q.gapv !== a.gapv, 'click ' + i + ' draws an arrow'); ok(Math.abs(q.left - s0.left) < s0.left * .02 && Math.abs(q.right - s0.right) < s0.right * .02, `click ${i}: words and meanings stay (${s0.left}/${q.left}, ${s0.right}/${q.right})`); ok(await at() === z, 'click ' + i + ' does not move the enlarged slide'); a = q; }
    if (SHOTS) { await p.click('.pzm [data-z="0"]'); await p.waitForTimeout(200); await p.screenshot({ path: SHOTS + '/match-7.png' }); } await close(p, 'match');
  },
  /* one to one, a pair and big groups */
  async people() {
    const all = [2, 3, 7, 13].flatMap(n => [[1366, 768, 'teacher'], [1280, 720, 'student'], [390, 844, 'student'], [844, 390, 'teacher']].map(x => [n, ...x]));
    await Promise.all([0, 1, 2].map(async () => { while (all.length) { const [n, w, h, v] = all.shift(), p = await room(w, h, v, '&people=' + n), r = await look(p), m = `${n} people ${w}x${h} ${v}`; ok(!r.bad.length, m + ': ' + r.bad); ok(r.share > (w === 844 ? .6 : .75), m + ' slide ' + Math.round(r.share * 100) + '%'); if (SHOTS) await p.screenshot({ path: `${SHOTS}/p${n}-${w}-${v}.png` });
      if (n > 7) { await p.click('#rm-ppl'); ok(await p.locator('.rm-people li').count() === n, m + ': the list names everyone'); } await close(p, m); } }));
  },
  /* more people than places: whoever speaks is shown */
  async crowd() {
    const p = await room(1366, 641, 'student', '&people=13'); await p.setViewportSize({ width: 1366, height: 480 }); await p.waitForTimeout(400); const seen = () => p.evaluate(() => [...document.querySelectorAll('#jaas .ifc-tile')].filter(e => getComputedStyle(e).visibility !== 'hidden').map(e => e.dataset.id));
    const a = await seen(), out = await p.evaluate(a => [...document.querySelectorAll('#jaas .ifc-tile')].map(e => e.dataset.id).filter(x => !a.includes(x)), a); if (out.length) { await p.evaluate(n => IFDemo.talk(n), out[out.length - 1].replace('bot-', '')); ok(await until(p, id => getComputedStyle(document.querySelector(`#jaas .ifc-tile[data-id="${id}"]`)).visibility !== 'hidden', out[out.length - 1]), 'the hidden person who speaks appears'); } console.log('crowd: shown', a.length, 'hidden', out.length); await close(p, 'crowd');
  },
  /* the sound and film window of a slide leaves every button free, also with small cameras */
  async media() {
    const all = [[1366, 768], [1366, 641], [390, 844], [844, 390]].flatMap(s => ['teacher', 'student'].map(v => [...s, v]));
    await Promise.all([0, 1].map(async () => { while (all.length) { const [w, h, v] = all.shift(), p = await room(w, h, v); await p.click('#rm-rail'); for (const film of [0, 1]) { const bad = await p.evaluate(film => { document.querySelectorAll('.paud').forEach(e => e.remove()); const e = document.createElement('div'); e.className = 'paud' + (film ? ' pvid' : ''); e.innerHTML = '<span>Track 1.02</span>' + (film ? '<video controls></video>' : '<audio controls></audio>') + '<button>▦</button><button>×</button>'; document.querySelector('#pst').appendChild(e); const R = x => x.getBoundingClientRect(), q = R(e), o = []; if (q.width < 200 || q.height < 40) o.push('too small ' + q.width); if (q.left < 0 || q.right > innerWidth + 1 || q.top < 0) o.push('outside'); for (const x of document.querySelectorAll('.pstage .ptools,.pstage .pzm,.pstage .pnav')) { const r = R(x); if (x.offsetWidth && Math.min(q.right, r.right) - Math.max(q.left, r.left) > 2 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 2) o.push('over ' + x.className); } return o; }, film); ok(!bad.length, `${w}x${h} ${v} ${film ? 'film' : 'sound'}: ${bad}`); if (SHOTS) await p.screenshot({ path: `${SHOTS}/media-${film}-${w}x${h}-${v}.png` }); } await close(p, 'media'); } }));
  },
  /* Speaker and Grid stand exactly where they stood */
  async same() {
    if (!process.env.BASEDIR) return console.log('same: skipped (BASEDIR not set)');
    await Promise.all([[1366, 768, 'teacher'], [1280, 720, 'student'], [390, 844, 'student'], [844, 390, 'teacher']].map(async ([w, h, v]) => { const get = async old => { const p = await room(w, h, v, '', old), o = []; for (const x of ['speaker', 'grid']) { await p.evaluate(x => document.querySelector(`[data-v=${x}]`).click(), x); await p.waitForTimeout(450); o.push(await p.evaluate(() => [...document.querySelectorAll('.ifc-tile,.rm-panel,.rmain,.rm-ctl>button')].filter(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => { const q = e.getBoundingClientRect(); return [q.x, q.y, q.width, q.height].map(Math.round).join(); }).sort().join(' '))); } await p.context().close(); return o; };
      const [a, z] = [await get(process.env.BASEDIR), await get()]; ['speaker', 'grid'].forEach((x, i) => ok(a[i] === z[i], `${w}x${h} ${v} ${x} moved:\n  ${a[i]}\n  ${z[i]}`)); }));
  }
};
const names = process.argv.slice(2).filter(x => parts[x]), run = names.length ? names : Object.keys(parts);
for (const n of run) { try { await parts[n](); } catch (e) { fail++; console.log('FAIL', n, String(e.stack || e).slice(0, 500)); } console.log('done', n); }
await b.close(); console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
