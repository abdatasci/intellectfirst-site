// The lesson room in a real browser: one teacher and three students with a real call between them, made-up people only.
// Maya has a phone and taps, Daniel has a tablet and drags, Sofia uses only the keyboard.
//   LESSONS=… [SHOTS=folder] [ONLY=lesson-id] node --import ./tests/qa/lesson-canvas/register.mjs tests/qa/lesson-canvas/screen.mjs [tasks|room|sizes|media|web|board]
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const { api, ids, dirOf, CLASS, server } = await import('./serve.mjs'), PORT = server.address().port, { solve } = await import('./solve.mjs'); const parts = process.argv.slice(2), run = n => !parts.length || parts.includes(n);
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log('FAIL', m)); }, MARKED = ['match', 'gap', 'order', 'sort', 'choice'], E = s => String(s).replace(/["\\]/g, '\\$&');
const b = await chromium.launch({ args: ['--allow-loopback-in-peer-connection', '--autoplay-policy=no-user-gesture-required'] }), errs = [];
const enter = async p => { await p.waitForSelector('.rm-join'); await p.waitForTimeout(400); await p.click('.rm-join'); await p.waitForSelector('.ifc-tile'); };
const open = async (n, w, h, m, id) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +process.env.SCALE || 1, isMobile: !!m, hasTouch: !!m, reducedMotion: 'reduce', permissions: ['camera', 'microphone'] }), p = await c.newPage(); p.setDefaultTimeout(4000); p.on('pageerror', e => /https:\/\//.test(e.stack) ? console.log('(a provider’s own page: ' + e.message + ')') : errs.push(n + ': ' + e.message)); await p.goto(`http://${n}.localhost:${PORT}/me/#/room/${CLASS}/${id}`); await enter(p); return p; };
const until = async (p, f, a, ms = 4000) => { try { await p.waitForFunction(f, a, { timeout: ms }); return true; } catch { return false; } };
const title = (p, t) => until(p, t => (document.querySelector('.cv-head h2') || {}).textContent === t, t), shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: join(process.env.SHOTS, n + '.png') }); };
const start = async (t, id) => { if (await t.locator('#rcv').textContent({ timeout: 9000 }) === 'Interactive') await t.click('#rcv'); await t.waitForSelector('.cv-head h2'); };
const load = id => [JSON.parse(readFileSync(join(dirOf(id), 'lesson.json'))), JSON.parse(readFileSync(join(dirOf(id), 'key.json')))];

/* one tile to its place, in three ways */
const ways = {
  async tap(p, from, to) { await p.locator(from).first().tap(); await p.locator(to).first().tap(); },
  async drag(p, from, to) { const f = p.locator(from).first(), t = p.locator(to).first(); await f.scrollIntoViewIfNeeded(); let A = await f.boundingBox(), B = await t.boundingBox(); const box = await p.locator('.cv-body').boundingBox(); await p.mouse.move(A.x + A.width / 2, A.y + A.height / 2); await p.mouse.down(); await p.mouse.move(A.x + A.width / 2 + 9, A.y + A.height / 2 + 3);
    for (let i = 0; i < 160; i++) { B = await t.boundingBox(); if (B.y > box.y + 6 && B.y + 22 < box.y + box.height - 24) break; await p.mouse.move(box.x + box.width / 2 + (i % 2), B.y <= box.y + 6 ? box.y + 12 : box.y + box.height - 12); }
    await p.mouse.move(B.x + Math.min(30, B.width / 2), B.y + 20, { steps: 3 }); B = await t.boundingBox(); await p.mouse.move(B.x + Math.min(32, B.width / 2), B.y + 21); await p.mouse.up(); },   // like a hand: look again before letting go
  async click(p, from, to) { await p.locator(from).first().click(); await p.locator(to).first().click(); },
  async finger(p, from, to) { const c = p.cdp = p.cdp || await p.context().newCDPSession(p), f = p.locator(from).first(), z = p.locator(to).first(); await f.scrollIntoViewIfNeeded(); let A = await f.boundingBox(); const box = await p.locator('.cv-body').boundingBox(), T = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), x = A.x + Math.min(40, A.width / 2), y = A.y + A.height / 2;
    await T('touchStart', x, y); await T('touchMove', x + 9, y); await T('touchMove', x + 18, y); let B = await z.boundingBox(); for (let i = 0; i < 160; i++) { B = await z.boundingBox(); if (B.y > box.y + 6 && B.y + 22 < box.y + box.height - 24) break; await T('touchMove', box.x + box.width / 2 + (i % 2), B.y <= box.y + 6 ? box.y + 12 : box.y + box.height - 12); }
    await T('touchMove', B.x + Math.min(30, B.width / 2), B.y + 20); B = await z.boundingBox(); await T('touchMove', B.x + Math.min(32, B.width / 2), B.y + 21); await T('touchEnd'); await p.waitForTimeout(380); },
  async key(p, from, to) { await p.locator(from).first().focus(); await p.keyboard.press('Enter'); await p.locator(to).first().focus(); await p.keyboard.press('Enter'); }
};
/** Long tasks come in small sets: opens the set that holds this place. */
async function setOf(p, how, slot) { const b = p.locator(`[data-pg][data-has~="${slot}"]:not([aria-current])`); if (!await b.count()) return; how === 'tap' ? await b.tap() : how === 'key' ? (await b.focus(), await p.keyboard.press('Enter')) : await b.click(); await p.waitForSelector(`[data-pg][data-has~="${slot}"][aria-current]`); }
async function answer(p, how, st, k, seen) {
  const a = solve(seen, st, k), press = async s => how === 'tap' ? p.locator(s).first().tap() : how === 'key' ? (await p.locator(s).first().focus(), await p.keyboard.press('Enter')) : p.locator(s).first().click();
  if (st.type === 'match') for (const l in a) { await setOf(p, how, l); await ways[how](p, `[data-tok="${a[l]}"]`, `[data-zone="${l}"]`); }
  if (st.type === 'sort') for (let n = 0; n < seen.items.length; n++) { const i = await p.locator('.cv-tray [data-tok]').first().getAttribute('data-tok'); await ways[how](p, `[data-tok="${i}"]`, how === 'drag' || how === 'finger' ? `[data-col="${a[i]}"]` : `[data-zone="${a[i]}"]`); await p.waitForSelector(`.cv-col [data-tok="${i}"]`); }
  if (st.type === 'gap') for (const g in a) { await setOf(p, how, g); st.bank ? await ways[how](p, `[data-tok="${E(a[g])}"]`, `[data-zone="${g}"]`) : await p.locator(`[data-gap="${g}"]`).pressSequentially(a[g].toUpperCase()); }
  if (st.type === 'order') for (const i in a) { await setOf(p, how, i); for (const n of a[i]) how === 'drag' || how === 'finger' ? await ways[how](p, `[data-add="${i}"][data-i="${n}"]`, `[data-line="${i}"]`).then(async () => { /* dropped at the start or the end: put in order with the arrow keys below */ }) : await press(`[data-add="${i}"][data-i="${n}"]`); }
  if (st.type === 'order' && (how === 'drag' || how === 'finger')) for (const i in a) { await setOf(p, how, i); const tiles = seen.items.find(x => x.id === i).tiles; for (let to = 0; to < a[i].length; to++) for (let s = 0; s < 9; s++) { const now = await p.locator(`[data-placed="${i}"]`).allTextContents(), at = now.indexOf(tiles[a[i][to]], to); if (at <= to) break; await p.locator(`[data-placed="${i}"]`).nth(at).focus(); await p.keyboard.press('ArrowLeft'); } }
  if (st.type === 'choice') for (const i in a) { await setOf(p, how, i); how === 'key' ? (await p.locator(`[data-ch="${i}"]`).first().focus(), await p.keyboard.press('Space'), await (async () => { for (let n = 0; n < a[i]; n++) await p.keyboard.press('ArrowDown'); })()) : await p.locator(`label:has([data-ch="${i}"][value="${a[i]}"])`).click(); }
}

const W = +process.env.W || 390, H = +process.env.H || 844;
const p = {}; let nT = 0;
for (const id of ids.filter((x, i) => (!process.env.ONLY || x === process.env.ONLY) && (!process.env.PART || i % 2 == process.env.PART))) { const [L, K] = load(id), S = L.steps.filter(x => x.type === 'sort' && x.media); if (!S.length) continue;
  await api('emma', { op: 'open', lesson: id, fresh: true }); if (L.steps.some(x => x.ext)) await api('emma', { op: 'plan', long: true });
  const [t, m] = await Promise.all([open('emma', 1440, 900, 0, id), open('maya', W, H, 1, id)]); await start(t, id);
  for (const st of S) { nT++; await t.click('[data-b=list]'); await t.click(`[data-go="${st.id}"]`);
    try { ok(await until(m, t => document.querySelector('.cv-head h2') && document.querySelector('.cv-head h2').textContent === t, st.title), id + ' ' + st.id + ' opens'); await m.screenshot({ path: '/tmp/sf.png' });
      const seen = (await api('maya')).j.step; await answer(m, 'tap', st, K.steps[st.id] || {}, seen); const left = await m.locator('.cv-tray [data-tok]').allTextContents(); if (left.length) { await m.screenshot({ path: '/tmp/sfx.png' }); await m.waitForTimeout(2500); console.log('tasks left', left, 'later', await m.locator('.cv-tray [data-tok]').allTextContents(), 'in columns', await m.locator('.cv-col [data-tok]').count(), 'of', seen.items.length); } ok(left.length === 0, id + ' ' + st.id + ' all cards placed'); } catch (e) { ok(false, id + ' ' + st.id + ': ' + e.message.split('\n')[0]); await m.screenshot({ path: `/tmp/sf-${id}-${st.id}.png` }); console.log((e.message.match(/<[^>]*> (from <[^>]*> subtree )?intercepts[^\n]*/) || [''])[0].slice(0, 160));; } }
  await m.context().close(); await t.context().close(); }
console.log(nT, 'tasks', W + 'x' + H, 'passed', pass, 'failed', fail); process.exit(0);
