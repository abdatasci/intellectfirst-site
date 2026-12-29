// The end of a lesson (director, 29 Dec 2026): no "Alias & Charades", no "Memory: find the pairs", no "Memory: key"; one optional
// "Play & review" slide whose codes and buttons open an active IF Game. node tests/qa/play-review.mjs
// With PLAYWRIGHT=<path of playwright/index.mjs> and BASE=http://localhost:8770 (the repository served as files) it also opens the last slide of
// every such lesson as teacher and as student and clicks the buttons. SHOTS=<folder> keeps the pictures (to read the codes from them).
import fs from 'node:fs'; import assert from 'node:assert/strict';
const J = f => JSON.parse(fs.readFileSync(f)), decks = J('lessons/index.json').decks, links = J('lessons/qr-links.json'), games = J('tools/slides/play-review/games.json').games;
const active = new Map(games.map(g => [g.url, g])), data = fs.readFileSync('app/data.js', 'utf8'), OLD = /^\s*(alias\s*(&|and)\s*charades|memory:\s*(find the pairs|key|card)|quick fire:)/i;
for (const g of games) { const u = new URL(g.url), id = g.app_route.split('/').pop(), l = data.split('\n').find(x => x.includes(`id: '${id}'`));
  assert(l && /s: 'games'/.test(l), id + ' is not an active game'); assert(l.includes(`href: '${u.pathname + u.search + u.hash}'`), id + ': other address in app/data.js');
  assert(fs.existsSync('.' + (u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname)), g.url); }
const L = []; let words = 0;
for (const d of decks) {
  if (d.xt) { const T = J(`lessons/${d.id}/x/texts.json`).s; for (const k in T) { words++; const a = JSON.stringify(T[k].t); for (const m of a.match(/"[^"]{4,}"/g) || []) assert(!OLD.test(m.slice(1, -1)), `${d.id} ${k}: ${m}`); } }
  const k = d.mix && d.mix[d.mix.length - 1], q = k && (links[d.id] || {})[k]; if (!q || !q.every(x => active.has(x[0]))) continue;
  assert(q.length === 1 || q.length === 2); assert.equal(d.mix.length, d.slides, d.id); L.push([d, q]); }
console.log(L.length, 'lessons end with Play & review;', words, 'slide states without the old slides'); for (const p of ['teens-b2-', 'teens-a2-', 'pet-teens-', 'ket-']) console.log(' ', p, L.filter(x => x[0].id.startsWith(p)).length);
for (const [p, n] of [['teens-b2-', 30], ['teens-a2-', 12], ['pet-teens-', 36], ['ket-', 16]]) assert.equal(L.filter(x => x[0].id.startsWith(p)).length, n, p);
if (process.env.PLAYWRIGHT) {
  const { chromium } = await import(process.env.PLAYWRIGHT), B = process.env.BASE || 'http://localhost:8770', S = process.env.SHOTS, b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] }); let clicks = 0, bad = 0;
  const only = process.env.ONLY && new RegExp(process.env.ONLY), Q = L.filter(x => !only || only.test(x[0].id)).flatMap(x => ['teacher', 'student'].map(v => [...x, v]));
  await Promise.all([1, 2, 3].map(async () => { for (let j; (j = Q.shift());) { const [d, q, v] = j, c = await b.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' }), p = await c.newPage(); p.on('pageerror', e => { bad++; console.log(d.id, e.message); });
    await c.route(/^https:\/\/intellectfirst\.com\//, r => r.fulfill({ body: 'game' }));
    await p.goto(`${B}/demo/online-class/?view=${v}&lesson=${d.id}&slide=${d.slides}&people=2`); await p.click('.rm-join'); await p.waitForSelector('.qrl a', { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(600);
    const n = (await p.textContent('#pk')).trim(), h = await p.$$eval('.qrl a', a => a.map(x => x.getAttribute('href'))); if (JSON.stringify(h) !== JSON.stringify(q.map(x => x[0]))) { bad++; console.log(d.id, v, n, 'buttons', h); }
    if (S) await p.screenshot({ path: `${S}/${d.id}-${v}.png` });
    for (const a of await p.$$('.qrl a .qrb')) { const [w] = await Promise.all([c.waitForEvent('page', { timeout: 8000 }).catch(() => null), a.click({ timeout: 8000 }).catch(() => null)]); if (!w) { bad++; console.log(d.id, v, 'the button opened nothing'); continue; } await w.waitForURL(/intellectfirst/).catch(() => {}); if (!active.has(w.url())) { bad++; console.log(d.id, v, w.url()); } clicks++; await w.close(); }
    await c.close(); } })); await b.close(); console.log(clicks, 'buttons clicked,', bad, 'faults'); assert.equal(bad, 0);
}
