// Buttons under the QR codes on the slides (24 Dec 2026): opens decks in the real /me/ viewer from dist/ as a teacher, checks that
// every code has a button in place, that nothing covers it and that a click opens the right thing without turning the slide.
// Run: node scripts/build.mjs && node tests/qa/qr-links.mjs [--shots=/tmp/qa]   (PLAYWRIGHT, CHROME as in student-flows.mjs)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const ROOT = path.resolve('dist'), SHOTS = (process.argv.find(a => a.startsWith('--shots=')) || '').slice(8); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const Q = JSON.parse(fs.readFileSync('lessons/qr-links.json')), decks = Object.fromEntries(JSON.parse(fs.readFileSync('lessons/index.json')).decks.map(d => [d.id, d]));
/* where a slide stands today: lessons with a running order ("mix") have new slides ("x11") among the old numbers; 0 = taken out */
const place = (id, k) => { const d = decks[id], m = d && d.mix; return m ? m.indexOf(/^x/.test(k) ? k : +k) + 1 : +k; };
let n = 0, out = 0;
for (const [id, S] of Object.entries(Q)) for (const [k, L] of Object.entries(S)) for (const [u, , c, b] of L) {
  n++; assert.ok(decks[id], id); const at = place(id, k); assert.ok(at >= 0 && at <= decks[id].slides, id + ' ' + k); if (!at) { assert.ok(!/^x/.test(k), id + ' ' + k + ' is in no running order'); out++; } assert.ok(b[1] >= c[1] + c[3] && b[0] >= 0 && b[0] + b[2] <= 1600 && b[1] + b[3] <= 900, id + ' ' + k + ' box');
  const own = /intellectfirst\.com\/listen\/([^/]+)/.exec(u); if (own) assert.ok(fs.existsSync(`listen/audio/${own[1]}.mp3`), u);
}
assert.ok(!JSON.stringify(Q).includes('linguahouse.com/r/xWn'), 'the misdirected Alberta code (Teens B2-C1 4.2 slide 46) has no button');
console.log('data ok:', n, 'codes,', out, 'on old slides that are no longer shown');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); const b = fs.readFileSync(f); r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, ok)); const BASE = `http://localhost:${srv.address().port}`;
const pick = {}; for (const [id, S] of Object.entries(Q)) for (const [k, L] of Object.entries(S)) { if (!place(id, k)) continue; const key = id.replace(/-\d.*/, '') + L[0][1] + L[0][2][3]; (pick[key] ||= [id, k]); }
const jobs = process.env.DECKS ? process.env.DECKS.split(',').map(x => x.split(':')) : Object.values(pick);
const br = await chromium.launch({ executablePath: process.env.CHROME || undefined }); let fail = 0;
async function one([id, k]) {
  const phone = process.env.PHONE, ctx = await br.newContext(phone ? { viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 860 } }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await ctx.route(/^https?:\/\/(?!localhost)/, r => r.fulfill({ status: 200, contentType: 'text/html', body: 'x' }));
  await pg.route(/\/(api|\.netlify)\//, r => r.fulfill({ status: r.request().url().includes('/api/school/me') ? 200 : 404, contentType: 'application/json', body: r.request().url().includes('/api/school/me') ? JSON.stringify({ user: { id: 'qa-t', email: 'qa-t@example.invalid' }, profile: { role: 'admin', name: 'QA Teacher', study: [], placementPending: false }, classes: [], teachers: [], books: [] }) : '{}' }));
  try {
    const d = decks[id], [u, kind] = Q[id][k][0], here = place(id, k), at = `${here} / ${d.slides}`;
    await pg.addInitScript(([i]) => { try { localStorage.setItem('ifc:fc:' + i, '1'); } catch {} }, [id]);
    await pg.goto(`${BASE}/me/#/present/${id}`); await pg.waitForFunction(x => (document.querySelector('#pk') || {}).textContent === '1 / ' + x, d.slides, { timeout: 20000 });
    assert.equal(await pg.locator('.qrl a').count(), Q[id][d.mix ? d.mix[0] : 1] ? 1 : 0);
    await pg.evaluate(x => document.querySelector(`#pgd [data-go="${x}"]`).click(), here); await pg.waitForFunction(x => document.querySelector('#pk').textContent === x && document.querySelector('.qrl a'), at); await pg.waitForTimeout(700);
    const g = await pg.evaluate(() => { const a = document.querySelector('.qrl'), c = document.querySelector('#pc').getBoundingClientRect(), s = a.getBoundingClientRect(), b = document.querySelector('.qrb').getBoundingClientRect(), hit = [.1, .5, .9].map(f => !!document.elementFromPoint(b.x + b.width * f, b.y + b.height / 2)?.closest('.qrl a')); return { off: Math.max(Math.abs(c.x - s.x), Math.abs(c.y - s.y), Math.abs(c.width - s.width), Math.abs(c.height - s.height)), hit }; });
    assert.ok(g.off < 1.5, 'layer off by ' + g.off); assert.deepEqual(g.hit, [true, true, true], 'covered ' + g.hit);
    if (SHOTS) await (await pg.$('.pcw')).screenshot({ path: `${SHOTS}/${id}-${k}.png` });
    const pop = ctx.waitForEvent('page', { timeout: 4000 }).catch(() => null); await pg.locator('.qrb').first().click(); await pg.waitForTimeout(500);
    const inn = await pg.evaluate(() => { const o = document.querySelector('.ifov'); return o && ((o.querySelector('audio,iframe') || {}).src || 'panel'); });
    let how = 'here: ' + inn;
    if (inn && /\/listen\/audio\//.test(inn)) { await pg.waitForFunction(() => { const a = document.querySelector('.ifov audio'); return a && a.currentTime > .2; }, null, { timeout: 8000 }); how += ' PLAYING'; }
    if (!inn) { const p = await pop; assert.ok(p, 'nothing opened'); await p.waitForLoadState().catch(() => {}); how = 'new tab: ' + p.url(); if (kind === 'play' || kind === 'cards') assert.equal(p.url(), u); }
    assert.equal(await pg.textContent('#pk'), at, 'slide moved'); assert.deepEqual(errs, []);
    console.log('PASS', id, k, kind, how);
  } catch (e) { fail++; console.log('FAIL', id, k, e.message.slice(0, 300), errs); }
  await ctx.close();
}
const todo = jobs.slice(); await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await one(todo.shift()); }));
await br.close(); srv.close(); process.exit(fail ? 1 : 0);
