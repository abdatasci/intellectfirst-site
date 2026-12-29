// Longer young learners lessons (23 Dec 2026): opens decks with a "mix" running order in the real /me/ viewer from dist/, as a
// teacher, and clicks through every slide. The school API is faked; book slides from the private store are a grey picture.
// Run: node scripts/build.mjs && node tests/qa/longer-lessons.mjs [--shots=/tmp/qa]   (PLAYWRIGHT, CHROME as in student-flows.mjs)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const ROOT = path.resolve('dist'), SHOTS = (process.argv.find(a => a.startsWith('--shots=')) || '').slice(8); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const decks = ['index', 'index-more'].flatMap(f => JSON.parse(fs.readFileSync(`lessons/${f}.json`)).decks).filter(d => d.mix && d.min);   // the young learners lessons; other courses with their own running order: play-review.mjs
// 1. files: every new slide and click patch of every deck exists, the running order is complete
for (const d of decks) {
  const x = `lessons/${d.id}/x/`, st = JSON.parse(fs.readFileSync(x + 'steps.json')), own = d.mix.filter(e => typeof e === 'string').map(e => +e.slice(1));
  assert.equal(d.mix.length, d.slides, d.id); assert.equal(new Set(d.mix).size, d.mix.length, d.id); assert.equal(d.min, 65, d.id);
  for (const n of own) { assert.ok(fs.existsSync(`${x}${n}.webp`), d.id + n); (st[n] || []).forEach((_, k) => assert.ok(fs.existsSync(`${x}${n}-${k + 1}.webp`), `${d.id} ${n}-${k + 1}`)); }
}
console.log('files ok:', decks.length, 'decks');
// 2. the viewer
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); const b = fs.readFileSync(f); r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, ok)); const BASE = `http://localhost:${srv.address().port}`;
const grey = fs.readFileSync('lessons/yl-movers-1/2.webp'), asked = [];
const br = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' }); let fail = 0;
for (const id of (process.env.DECKS || 'movers-31,starters-12,yl-flyers-4').split(',')) {
  const d = decks.find(x => x.id === id), pg = await (await br.newContext({ viewport: { width: 1280, height: 860 } })).newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  await pg.route(/\/(api|\.netlify)\//, r => { const p = new URL(r.request().url()).pathname, j = (b, s = 200) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(b) });
    if (p.startsWith('/api/school/media/lessons/')) { asked.push(p); return p.endsWith('.webp') ? r.fulfill({ status: 200, contentType: 'image/webp', body: grey }) : j({}, 404); }
    if (p === '/api/school/me') return j({ user: { id: 'qa-t', email: 'qa-t@example.invalid' }, profile: { role: 'admin', name: 'QA Teacher', study: [], placementPending: false }, classes: [], teachers: [], books: [] });
    return j({}, 404); });
  try {
    await pg.goto(`${BASE}/me/#/present/${id}`); await pg.waitForFunction(n => (document.querySelector('#pk') || {}).textContent === '1 / ' + n, d.slides, { timeout: 15000 });
    const seen = new Set(), st = JSON.parse(fs.readFileSync(`lessons/${id}/x/steps.json`)); let clicks = 0;
    while (clicks < 200) {
      const now = await pg.textContent('#pk'); const n = +now.split(' / ')[0]; if (!seen.has(n)) { seen.add(n); if (SHOTS) { await pg.waitForTimeout(350); await (await pg.$('#pc')).screenshot({ path: `${SHOTS}/${id}-${n}.jpg`, type: 'jpeg', quality: 60 }); } }
      if (n === d.slides) break; await pg.keyboard.press('ArrowRight'); clicks++; await pg.waitForTimeout(280);
    }
    assert.equal(seen.size, d.slides); const own = d.mix.filter(e => typeof e === 'string').reduce((a, e) => a + (st[e.slice(1)] || []).length, 0);
    assert.ok(clicks >= own + d.slides - 1, `clicks ${clicks}`); assert.ok(!(await pg.content()).includes('Could not load')); assert.deepEqual(errs, []);
    console.log('PASS', id, d.slides, 'slides', clicks, 'clicks');
  } catch (e) { fail++; console.log('FAIL', id, e.message, errs, (await pg.textContent('body')).slice(0, 200)); }
}
await br.close(); srv.close(); process.exit(fail ? 1 : 0);
