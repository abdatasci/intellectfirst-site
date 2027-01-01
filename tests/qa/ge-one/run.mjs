// One General English course per level: classes, lessons done, scores and old links of both series stay as they were.
// Real school-api.mjs and the real pages with made-up classes and people, storage in memory. Nothing leaves this machine.
//   node scripts/build.mjs
//   node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/ge-one/run.mjs [data|levels|pages|app|back|same|urls]
//   levels: all eight levels there and back, and the 216 earlier slide lessons that keep their own number (BASE_INDEX=<lessons/index.json of the live branch> compares them)
//   same (needs BASE_DIST): every app course shows the same progress as before · urls: every earlier lesson and app address still opens (PART=k/n)
//   adult needs ADULT=<private folder with the adult slides, <level>/<lesson>/…>: every one of these lessons opens and steps to its end
//   roll needs BASE_ROOT=<the site without this change, built>: the one switch off = library, IF App and server as before, also after weeks of use;
//        a page left open from before with the new server, and a new page with the server of before
//   back needs BASE_DIST=<dist of the branch without this change>: with the switch off, the pages must read the same
import http from 'node:http'; import { createRequire } from 'node:module';
import { existsSync, readFileSync, statSync, mkdirSync } from 'node:fs'; import { join, extname } from 'node:path';
process.env.IFADMIN_SYNC_KEY = 'fx'.repeat(20);
const WHAT = process.argv[2] || 'all', ROOT = new URL('../../../', import.meta.url).pathname, DIST = join(ROOT, 'dist/');
const J = p => JSON.parse(readFileSync(join(ROOT, p), 'utf8')), one = J('lessons/ge-one.json'), idx = J('lessons/index.json').decks, live = J('lessons/index-live.json').decks;
const B = globalThis.__B = {}, put = (n, k, v) => (B[n] = B[n] || new Map()).set(k, JSON.stringify(v)), get = (n, k) => JSON.parse(B[n].get(k));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };

// ---------- made-up classes of both series ----------
const ACC = { director: { role: 'admin', teacherId: 't-abdoulie' }, manager: { role: 'admin', teacherId: 't-man' }, teacher: { role: 'teacher', teacherId: 't-fx' },
  sold: { role: 'student', track: 'if', studentId: 's-old' }, snew: { role: 'student', track: 'if', studentId: 's-new' }, sboth: { role: 'student', track: 'if', studentId: 's-both' } };
const D = '2026-12-01', C = [
  { id: 'c-old', label: 'FX Old B1', deckBook: 'b-ifge-b1', deckBooks: ['b-ifge-b1'], lastDeck: 'ifge-b1-1-2', pos: { 'ifge-b1-1-2': 7 }, taught: { 'ifge-b1-1-1': D, 'ifge-b1-1-2': D, 'ifge-b1-2-2': 'earlier' } },
  { id: 'c-new', label: 'FX New B1', deckBook: 'b-ge-b1', deckBooks: ['b-ge-b1'], lastDeck: 'ge-b1-1a', pos: { 'ge-b1-1a': 3 }, taught: { 'ge-b1-1a': D } },
  { id: 'c-both', label: 'FX Both B1', deckBook: 'b-ge-b1', deckBooks: ['b-ge-b1', 'b-ifge-b1'], lastDeck: 'ge-b1-1b', taught: { 'ge-b1-1a': D, 'ge-b1-1b': D, 'ifge-b1-2-2': D } },
  { id: 'c-moved', label: 'FX Moved B1', deckBook: 'b-ge-b1', deckBooks: ['b-ge-b1'], lastDeck: 'ifge-b1-2-2', taught: { 'ifge-b1-1-1': D, 'ifge-b1-2-2': D } },
  { id: 'c-none', label: 'FX Group B1' },
  { id: 'c-plus', label: 'FX Plus', deckBook: 'b-ifge-b1p', deckBooks: ['b-ifge-b1p'], lastDeck: 'ifge-b1p-1-1', taught: { 'ifge-b1p-1-1': D } },
  { id: 'c-ef', label: 'FX File B1', deckBook: 'b-ef-b1', deckBooks: ['b-ef-b1'], lastDeck: 'ef-b1-1a', taught: { 'ef-b1-1a': D } },
  { id: 'c-teen', label: 'FX Teens', deckBook: 'b-teensbook-a2b1', deckBooks: ['b-teensbook-a2b1'], taught: {} }
].map(c => ({ teacherId: 't-fx', meet: 'm-' + c.id, schedule: '', ...c }));
const seed = () => { for (const [k, p] of Object.entries(ACC)) put('ielts', `u/fx-${k}/profile`, { name: 'FX ' + k, approved: true, ...p });
  put('school', 'teachers', [{ id: 't-abdoulie', name: 'FX Director' }, { id: 't-man', name: 'FX Manager' }, { id: 't-fx', name: 'FX Teacher', uid: 'fx-teacher' }]);
  put('school', 'classes', C); put('school', 'students', [['s-old', 'FX Old B1'], ['s-new', 'FX New B1'], ['s-both', 'FX Both B1']].map(([id, c]) => ({ id, first: id, last: 'FX', status: 'active', classes: [c] }))); };
seed();
const { default: handler } = await import('../../../netlify/functions/school-api.mjs');
const user = who => who ? { id: 'fx-' + who, email: `fx-${who}@example.invalid` } : null;
const call = (who, path, method = 'GET', body) => { globalThis.__USER = user(who); return handler(new Request('https://fx.invalid/api/school/' + path, { method, body: body && JSON.stringify(body) })); };
const cls = id => get('school', 'classes').find(c => c.id === id), deck = (id, d, book, who = 'teacher') => call(who, 'classroom/deck', 'POST', { class: id, deck: d, book });

if (/all|data/.test(WHAT)) {
  // 1. the map: every earlier lesson once, to a lesson that exists, of its own level; 36 lessons a level
  const old = idx.filter(d => /^b-ifge-/.test(d.book)), all = new Set([...idx, ...live].map(d => d.id));
  ok(old.length === 192 && Object.keys(one.lessons).length === 192, 'all 192 earlier lessons are in the map');
  for (const d of old) { const m = one.lessons[d.id]; ok(m && all.has(m[0]) && m[0].startsWith(one.books[d.book].slice(2) + '-') && /^[LKR]$/.test(m[1]) && m[2], 'map: ' + d.id); }
  for (const b of Object.keys(one.names)) ok([...idx, ...live].filter(d => d.book === b).length === 36, '36 lessons: ' + b);
  ok(!Object.keys(one.books).concat(Object.values(one.books), Object.keys(one.names)).some(b => /teen|b-ef-/.test(b)), 'no Teen or English File book in the map');
  const { LAB, isLab } = await import('../../../netlify/lib/ge-one.mjs'); ok(JSON.stringify(LAB) === JSON.stringify(one.books), 'server and page use the same books');
  ok(old.every(d => isLab([one.books[d.book]], d.id) && !isLab([d.book], d.id) && !isLab([], d.id)) && !idx.filter(d => !/^b-ifge-/.test(d.book)).some(d => isLab(Object.values(LAB), d.id)), 'only an earlier lesson in a class on the course is an extra');

  for (const k of Object.keys(one.lessons)) ok(existsSync(join(ROOT, 'lessons', k)), 'the lesson itself is kept: ' + k);
  const use = Object.values(one.lessons).reduce((o, m) => (o[m[1]] = (o[m[1]] || 0) + 1, o), {}); ok(use.L === 111 && use.K === 20 && use.R === 61, 'uses: ' + JSON.stringify(use));

  // 2. a class that still uses the earlier book: as before
  let r = await (await deck('c-old', 'ifge-b1-1-3', 'b-ifge-b1')).json(), c = cls('c-old');
  ok(r.ok && c.lastDeck === 'ifge-b1-1-3' && c.taught['ifge-b1-1-3'] && c.deckBook === 'b-ifge-b1' && Object.keys(c.taught).length === 4 && !Object.keys(c.taught).some(k => /^ge-/.test(k)), 'earlier book: the lesson is ticked, nothing in the course is');
  await call('teacher', 'classroom/pos', 'POST', { class: 'c-old', deck: 'ifge-b1-2-1', n: 5 }); ok(cls('c-old').lastDeck === 'ifge-b1-2-1' && cls('c-old').pos['ifge-b1-2-1'] === 5, 'earlier book: the place is kept');

  // 3. a class on the course that uses an extra: its own ✓, the place in the course stays, no lesson of the course is ticked
  r = await (await deck('c-new', 'ifge-b1-9-1', 'b-ifge-b1')).json(); c = cls('c-new');
  ok(r.ok && !r.other && c.taught['ifge-b1-9-1'] && c.lastDeck === 'ge-b1-1a' && c.deckBook === 'b-ge-b1' && c.deckBooks.join() === 'b-ge-b1' && Object.keys(c.taught).filter(k => /^ge-/.test(k)).join() === 'ge-b1-1a', 'extra: own tick only');
  await call('teacher', 'classroom/pos', 'POST', { class: 'c-new', deck: 'ifge-b1-9-1', n: 4 }); ok(cls('c-new').lastDeck === 'ge-b1-1a' && cls('c-new').pos['ifge-b1-9-1'] === 4 && cls('c-new').pos['ge-b1-1a'] === 3, 'extra: its slide is kept, the class’s last lesson too');
  const first = cls('c-new').taught['ifge-b1-9-1']; await deck('c-new', 'ifge-b1-9-1', 'b-ifge-b1'); ok(cls('c-new').taught['ifge-b1-9-1'] === first && Object.keys(cls('c-new').taught).length === 2, 'twice is still one tick');
  await call('teacher', 'classroom/deck', 'POST', { class: 'c-new', deck: 'ifge-b1-9-1', undo: true }); ok(!cls('c-new').taught['ifge-b1-9-1'] && cls('c-new').taught['ge-b1-1a'] === D, 'undo takes off the extra only');
  r = await (await deck('c-new', 'ifge-b2-1-1', 'b-ifge-b2')).json(); ok(r.other && !cls('c-new').taught['ifge-b2-1-1'], 'an earlier lesson of another level is still only a look');
  r = await (await deck('c-ef', 'ifge-b1-1-1', 'b-ifge-b1')).json(); ok(r.other && Object.keys(cls('c-ef').taught).join() === 'ef-b1-1a', 'an English File class gets nothing');
  await deck('c-both', 'ifge-b1-1-1', 'b-ifge-b1'); ok(cls('c-both').lastDeck === 'ifge-b1-1-1' && !cls('c-both').taught['ge-b1-6b'], 'both books in one class: as before');
  await deck('c-new', 'ge-b1-1b', 'b-ge-b1'); ok(cls('c-new').lastDeck === 'ge-b1-1b' && cls('c-new').taught['ge-b1-1b'], 'a lesson of the course still moves the class on');

  // 4. moving a class to the course and back keeps every tick; its private parts open only through the director, as before
  let before = JSON.stringify(cls('c-old').taught); ok((await call('teacher', 'classroom/book', 'POST', { class: 'c-old', books: ['b-ge-b1', 'b-ifge-b1'] })).status === 200 && JSON.stringify(cls('c-old').taught) === before && !cls('c-old').own, 'move: ticks kept, nothing private opens');
  await call('teacher', 'classroom/book', 'POST', { class: 'c-old', books: ['b-ifge-b1'] }); ok(JSON.stringify(cls('c-old').taught) === before && cls('c-old').deckBook === 'b-ifge-b1', 'and back again');

  // 4b. a whole move with lessons in between, for a class of every level: there, teach, back, teach
  for (const [from, to] of Object.entries(one.books)) {
    const lv = from.slice(7), olds = old.filter(d => d.book === from).map(d => d.id), news = [...idx, ...live].filter(d => d.book === to).map(d => d.id), id = 'c-mv-' + lv;
    const start = { id, label: 'FX Move ' + lv, teacherId: 't-fx', meet: 'm-' + id, schedule: 'Mon 10:00', deckBook: from, deckBooks: [from], lastDeck: olds[4], pos: { [olds[4]]: 9 }, taught: Object.fromEntries(olds.slice(0, 5).map((d, i) => [d, i ? '2026-11-1' + i : 'earlier'])) };
    put('school', 'classes', [...get('school', 'classes').filter(c => c.id !== id), start]); const others = () => JSON.stringify([get('school', 'classes').filter(c => c.id !== id), get('school', 'students'), get('school', 'teachers'), ...Object.keys(ACC).map(a => get('ielts', `u/fx-${a}/profile`))]), rest = others();
    const book = b => call('director', 'classroom/book', 'POST', { class: id, books: [b] });
    ok((await book(to)).status === 200, 'move: ' + lv); let c = cls(id); ok(c.deckBook === to && JSON.stringify(c.taught) === JSON.stringify(start.taught) && c.pos[olds[4]] === 9 && c.schedule === 'Mon 10:00' && c.teacherId === 't-fx', 'moved, ticks and place kept: ' + lv);
    await deck(id, news[0], to, 'director'); await deck(id, olds[7], from, 'director'); c = cls(id); ok(c.taught[news[0]] && c.taught[olds[7]] && c.lastDeck === news[0] && Object.keys(c.taught).length === 7, 'one lesson and one activity after the move: ' + lv);
    ok((await book(from)).status === 200, 'back: ' + lv); c = cls(id); ok(c.deckBook === from && c.deckBooks.join() === from && olds.slice(0, 5).every(d => c.taught[d] === start.taught[d]) && c.taught[olds[7]] && c.taught[news[0]] && c.pos[olds[4]] === 9, 'moved back, nothing lost: ' + lv);
    await deck(id, olds[5], from, 'director'); c = cls(id); ok(c.taught[olds[5]] && c.lastDeck === olds[5] && Object.keys(c.taught).length === 8, 'and it goes on in the earlier book: ' + lv);
    ok(others() === rest, 'no other class, learner, teacher or account changed: ' + lv);
  }

  // 5. a learner's scores in both app courses
  const done = { 'ge-b1/u1/v': { score: 90, at: 1 }, 'ifge-b1/u1/1.1v': { score: 70, at: 2 }, 'ifge-c1x/u1/1.1w': { score: 60, at: 3 } };
  await call('snew', 'app/progress', 'PUT', { done }); let g = (await (await call('snew', 'app/progress')).json()).progress.done; ok(JSON.stringify(g) === JSON.stringify(done), 'scores of both app courses are saved: ' + JSON.stringify(g));
  await call('snew', 'app/progress', 'PUT', { done: { 'ge-b1/u1/v': { score: 95, at: 5 } } }); g = (await (await call('snew', 'app/progress')).json()).progress.done; ok(g['ge-b1/u1/v'].score === 95 && g['ifge-b1/u1/1.1v'].score === 70 && Object.keys(g).length === 3, 'a new score in one course leaves the other alone');
  seed();
}

if (/all|levels/.test(WHAT)) {
  // 6. the 216 earlier slide lessons of General English: the lesson of the course has the same number, so nothing is mapped, moved or ticked twice
  const std = idx.filter(d => /^b-ge-/.test(d.book)), LV = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];
  ok(std.length === 216 && LV.every(l => std.filter(d => d.book === 'b-ge-' + l).length === 36), 'standard track: 6 levels of 36');
  for (const d of std) ok(new RegExp(`^${d.book.slice(2)}-([1-9]|1[0-2])[abc]$`).test(d.id) && !one.lessons[d.id] && existsSync(join(ROOT, 'lessons', d.id)) && !live.some(x => x.id === d.id), 'standard lesson keeps its number and its slides: ' + d.id);
  if (process.env.BASE_INDEX) { const was = JSON.parse(readFileSync(process.env.BASE_INDEX, 'utf8')).decks; ok(was.length > 1000, 'the live list was read');
    const cleared = new Set(Object.keys(J('tools/ifge-media/lessons.json')).map(k => 'ifge-' + k));   // 87 lessons with a new film or podcast (1 Jan 2027): a title may be new, never the number of slides
    const bare = (l, id) => { const { v, steps, ...d } = { ...l.find(x => x.id === id) }; if (cleared.has(id)) delete d.title; if (d.mix && /^ge-b1-[1-8]c$/.test(id)) { const own = d.mix.filter(x => typeof x === 'number'), add = d.mix.length - own.length; if (own.every((x, i) => x === i + 1) && own.length + add === d.slides) { d.slides = own.length; delete d.mix; delete d.xv; } } return JSON.stringify(d); }, same = id => bare(was, id) === bare(idx, id);   // 264 decks have a new last game slide: another version tag, the same number of slides; the C lessons of B1 1-8 got a film as added slides (1 Jan 2027), their own slides stay in order
 for (const d of was.filter(x => /^b-(ge|ifge)-/.test(x.book))) ok(same(d.id), 'title and slides as on the live site: ' + d.id); }
  await call('director', 'classroom/book', 'POST', { class: 'c-ef', books: ['b-ef-b1'] });   // the first save writes the site's own staff list into the empty store
  // 7. every level: a class on the earlier slides (none at A0 and B1+) gets the course from the director, goes on, goes back, goes on
  const START = { a0: null, b1p: 'b-ifge-b1p' };
  for (const lv of ['a0', 'a1', 'a2', 'b1', 'b1p', 'b2', 'c1', 'c2']) {
    const to = 'b-ge-' + lv, from = lv in START ? START[lv] : to, news = [...idx, ...live].filter(d => d.book === to).map(d => d.id), olds = from ? idx.filter(d => d.book === from).map(d => d.id) : [], id = 'c-lv-' + lv; ok(news.length === 36, 'course ' + lv);
    const start = { id, label: 'FX Level ' + lv, teacherId: 't-fx', meet: 'm-' + id, schedule: 'Tue 18:00', bookId: 'wb-' + lv, ...(from ? { deckBook: from, deckBooks: [from], lastDeck: olds[4], pos: { [olds[4]]: 6 } } : {}), taught: Object.fromEntries(olds.slice(0, 5).map((d, i) => [d, i ? '2026-11-1' + i : 'earlier'])) };
    put('school', 'classes', [...get('school', 'classes').filter(c => c.id !== id), start]);
    const rest = () => JSON.stringify([get('school', 'classes').filter(c => c.id !== id), get('school', 'students'), get('school', 'teachers'), ...Object.keys(ACC).map(a => get('ielts', `u/fx-${a}/profile`))]), r0 = rest(), book = (b, w = 'director') => call(w, 'classroom/book', 'POST', { class: id, books: b ? [b] : [] });
    const kept = c => olds.slice(0, 5).every(d => c.taught[d] === start.taught[d]) && (!from || c.pos[olds[4]] === 6) && c.schedule === start.schedule && c.bookId === start.bookId && c.meet === start.meet && c.teacherId === 't-fx';
    for (const w of ['sold', null]) ok((await book(to, w)).status >= 400 && JSON.stringify(cls(id)) === JSON.stringify(start), `a student or a visitor cannot move a class: ${lv}`);
    ok((await book(to)).status === 200, 'open the course: ' + lv); let c = cls(id); ok(c.deckBook === to && kept(c) && Object.keys(c.taught).length === Object.keys(start.taught).length, 'nothing is ticked, lost or moved by opening it: ' + lv);
    const done = c => news.filter(d => c.taught[d]).length, before = done(c); ok(before === (from === to ? 5 : 0), `the course counts ${before} of 36: ` + lv);
    const next = news[from === to ? 5 : 0]; await deck(id, next, to); await deck(id, next, to); c = cls(id); ok(done(c) === before + 1 && c.lastDeck === next && kept(c), 'one lesson, opened twice, is one tick: ' + lv);
    const keep = JSON.stringify(c.taught); ok((await book(from)).status === 200, 'back: ' + lv); c = cls(id); ok((c.deckBook || null) === from && JSON.stringify(c.taught) === keep && kept(c), 'back again, every tick is kept: ' + lv);
    if (from) { await deck(id, olds[8], from); c = cls(id); ok(c.taught[olds[8]] && c.lastDeck === olds[8] && kept(c) && c.taught[next], 'and it goes on there: ' + lv); }
    const k2 = JSON.stringify(cls(id).taught); await book(to); ok(JSON.stringify(cls(id).taught) === k2, 'there a second time: ' + lv); ok(rest() === r0, 'no other class, learner, teacher or account changed: ' + lv);
  }
  seed();
}

const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const fromAdult = new Set(); let useServer = null, who = null, off = false, dist = DIST, writes = [];
const srv = http.createServer(async (q, s) => {
  const u = new URL(q.url, 'http://localhost');
  if (u.pathname.startsWith('/api/school/')) { const ch = []; for await (const c of q) ch.push(c); if (q.method !== 'GET') writes.push(q.method + ' ' + u.pathname); globalThis.__USER = user(who);
    const r = await (useServer || handler)(new Request('http://localhost' + q.url, { method: q.method, headers: { 'content-type': q.headers['content-type'] || '' }, body: ch.length ? Buffer.concat(ch) : undefined })); s.writeHead(r.status, Object.fromEntries(r.headers)); return s.end(Buffer.from(await r.arrayBuffer())); }
  if (u.pathname.startsWith('/api/') || u.pathname.startsWith('/.netlify/')) { s.writeHead(401, { 'content-type': 'application/json' }); return s.end('{}'); }
  if (off && u.pathname === '/lessons/ge-switch.json') { s.writeHead(200, { 'content-type': 'application/json' }); return s.end('{"on":false}'); }
  if (off && u.pathname === '/lessons/ge-one.json') { s.writeHead(200, { 'content-type': 'application/json' }); return s.end(JSON.stringify({ ...one, on: false })); }
  let f = join(dist, decodeURIComponent(u.pathname)); const own = process.env.ADULT && /^\/lessons\/((ifge-[\w-]+)\/[\w.-]+)$/.exec(u.pathname); if (own && existsSync(join(process.env.ADULT, own[2].split('-')[1], own[1]))) { f = join(process.env.ADULT, own[2].split('-')[1], own[1]); fromAdult.add(own[2]); }
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); if (!existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); s.end(readFileSync(f));
}).listen(0);
const BASE = 'http://localhost:' + srv.address().port, OUT = process.env.OUT || '/tmp/ge-one-shots'; mkdirSync(OUT, { recursive: true });
let browser; const start = async () => browser = browser || await createRequire(import.meta.url)('playwright').chromium.launch();
async function open(w, path, o = {}) { await start(); who = w; const ctx = await browser.newContext(o.phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 900 } });
  await ctx.route(u => !u.href.startsWith(BASE), r => r.abort()); await ctx.addInitScript(([u, ls]) => { window.__FXUSER = u; for (const k in ls) if (localStorage.getItem(k) == null) localStorage.setItem(k, ls[k]); }, [user(w), o.ls || {}]);
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(BASE + path, { waitUntil: 'load' }); await p.waitForTimeout(o.wait || 1500); return p; }
const lib = p => p.evaluate(() => { const g = document.querySelector('#libg'), k = document.querySelector('#libk'); g.value = [...g.options].find(o => /IF Coursebook/.test(o.textContent)).value; g.onchange(); return [...k.options].map(o => [o.value, o.textContent]); });
const pin = (p, name) => p.evaluate(n => { const el = [...document.querySelectorAll('.pin')].find(x => x.querySelector('summary b').textContent === n); if (!el) return null; el.open = true; const m = el.cloneNode(true); m.querySelectorAll('.gelab').forEach(x => x.remove()); return { sum: el.querySelector('summary').getAttribute('aria-label'), book: el.querySelector('.ifc-bk').textContent, next: (el.querySelector('.pin-b .row a.btn') || {}).textContent, done: m.querySelectorAll('.pin-b .deck.done').length, decks: m.querySelectorAll('.pin-b .deck').length, lab: el.querySelectorAll('.gelab .deck').length, labdone: el.querySelectorAll('.gelab .deck.done').length, met: (m.textContent.match(/Topic met before/g) || []).length, pick: [...el.querySelectorAll('[data-bookfor] option')].map(o => o.value) }; }, name);

if (/all|pages/.test(WHAT)) {
  seed(); const was = JSON.stringify(get('school', 'classes'));
  for (const phone of [false, true]) { const t = phone ? 'phone' : 'desktop', p = await open('director', '/me/#/classroom/library', { phone }); const L = (await lib(p)).filter(x => !/teens/.test(x[0]));
    ok(L.length === 8 && L.every(x => /^b-ge-/.test(x[0]) && / · 36$/.test(x[1])) && L.map(x => x[1].match(/English (\S+)/)[1]).join() === 'A0,A1,A2,B1,B1+,B2,C1,C2', `library, ${t}: ` + JSON.stringify(L));
    await p.selectOption('#libk', 'b-ge-b1'); await p.waitForTimeout(200); const v = await p.evaluate(() => ({ k: document.querySelectorAll('#gelab [data-lab="K"]').length, l: document.querySelectorAll('#gelab [data-lab="L"]').length, btn: (document.querySelector('#geold') || {}).textContent, old: document.querySelectorAll('#gewas .deck').length, h: document.querySelector('.libhead h2').textContent, wide: document.documentElement.scrollWidth - innerWidth }));
    ok(v.k === 4 && v.l === 20 && v.old === 0 && v.btn === 'Show the earlier book and 6 repeated lessons' && v.h === 'IF General English B1' && v.wide <= 0, `B1, ${t}: ` + JSON.stringify(v)); await p.screenshot({ path: `${OUT}/b1-${t}.png`, fullPage: true });
    { // no repeated lesson on any normal page; asked for, all are there; a search finds them, last and marked
      const R = Object.keys(one.lessons).filter(k => one.lessons[k][1] === 'R'), seen = [], shown = [];
      for (const x of L) { await p.selectOption('#libk', x[0]); await p.waitForTimeout(120); const h = await p.evaluate(() => [...document.querySelectorAll('#libd a.deck')].map(a => a.getAttribute('href').split('/').pop())); seen.push(...h.filter(d => R.includes(d))); shown.push(...h.filter(d => /^ifge-/.test(d))); }
      ok(!seen.length && shown.length === 131 && new Set(shown).size === 131 && R.length === 61, `normal pages, ${t}: 131 activities, no repeats: ` + shown.length + ' ' + seen);
      await p.selectOption('#libk', 'b-ge-b1'); await p.waitForTimeout(120); await p.click('#geold'); await p.waitForTimeout(200); const w = await p.evaluate(() => ({ n: document.querySelectorAll('#gewas .deck').length, r: [...document.querySelectorAll('#gewas .deck')].filter(e => /Repeats/.test(e.textContent)).length, wide: document.documentElement.scrollWidth - innerWidth })); ok(w.n === 30 && w.r === 6 && w.wide <= 0, `asked for, ${t}: ` + JSON.stringify(w));
      const rep = idx.find(d => d.id === R.find(k => /^ifge-b1-/.test(k))); await p.fill('#libq', rep.title); await p.waitForTimeout(500); const q = await p.evaluate(() => [...document.querySelectorAll('#libd a.deck')].map(a => [a.getAttribute('href').split('/').pop(), /repeats/.test(a.textContent)])); ok(q.some(x => x[0] === rep.id && x[1]) && q.findIndex(x => x[1]) >= q.filter(x => !x[1]).length, `search, ${t}: ` + JSON.stringify(q.slice(0, 5))); await p.fill('#libq', ''); await p.waitForTimeout(400); }
    for (const b of ['b-ge-a0', 'b-ge-b1p']) { await p.selectOption('#libk', b); await p.waitForTimeout(150); const n = await p.evaluate(() => ({ d: document.querySelectorAll('#libd > .decks > .deck').length, a: document.querySelectorAll('#libd > .decks > a.deck').length, lab: document.querySelectorAll('#gelab .deck').length })); ok(n.d === 36 && n.a === 0 && n.lab === (b === 'b-ge-a0' ? 0 : 50), b + ': ' + JSON.stringify(n)); }
    ok(!p.errs.length, 'errors: ' + p.errs); await p.context().close(); }
  { // old addresses
    let p = await open('teacher', '/me/#/classroom/b-ifge-b1'); let v = await p.evaluate(() => ({ h: document.querySelector('.libhead h2').textContent, open: !document.querySelector('#geold') && document.querySelectorAll('#gewas .deck').length === 30, ws: document.querySelectorAll('#gewas [data-mat$="-worksheet"]').length, keys: document.querySelectorAll('#gewas [data-mat$="-key"]').length })); ok(v.h === 'IF General English B1' && v.open && v.ws === 30 && v.keys === 31, 'old book address, teacher: ' + JSON.stringify(v)); await p.context().close();
    p = await open('sold', '/me/#/classroom/b-ifge-b1'); v = await p.evaluate(() => ({ h: document.querySelector('.libhead h2').textContent, n: document.querySelectorAll('#libd > .decks > a.deck').length, ws: document.querySelectorAll('[data-mat$="-worksheet"]').length, keys: document.querySelectorAll('[data-mat$="-key"]').length, lab: !!document.querySelector('#gelab') })); ok(/Video lessons$/.test(v.h) && v.n === 30 && v.ws === 30 && !v.keys && !v.lab, 'old book address, student of that book: ' + JSON.stringify(v)); await p.context().close();
    for (const [w, d] of [['teacher', 'ifge-b1-2-2'], ['sold', 'ifge-b1-2-2'], ['snew', 'ge-b1-1a']]) { p = await open(w, '/me/#/present/' + d); const x = await p.evaluate(() => document.querySelector('.ptitle') ? document.querySelector('.ptitle').textContent : document.body.innerText.slice(0, 200)); ok(new RegExp(idx.find(e => e.id === d).title.slice(0, 8).replace(/[?]/g, '.')).test(x), `old lesson address ${w} ${d}: ${x}`); await p.context().close(); }
  }
  { // class cards
    const p = await open('teacher', '/me/#/classroom'), P = {}; for (const c of C) P[c.id] = await pin(p, c.label);
    ok(/3 of 30/.test(P['c-old'].sum) && P['c-old'].done === 3 && P['c-old'].lab === 0 && /Continue: 1\.2/.test(P['c-old'].next) && /Earlier video lessons/.test(P['c-old'].book) && P['c-old'].pick.includes('b-ifge-b1'), 'class on the earlier book: ' + JSON.stringify(P['c-old']).slice(0, 300));
    ok(/1 of 36/.test(P['c-new'].sum) && P['c-new'].decks === 36 && P['c-new'].lab === 24 && !P['c-new'].labdone && !P['c-new'].pick.some(b => /^b-ifge/.test(b)), 'class on the course: ' + JSON.stringify(P['c-new']).slice(0, 300));
    ok(/2 of 36/.test(P['c-both'].sum) && P['c-both'].lab === 0, 'class with both books: ' + JSON.stringify(P['c-both']).slice(0, 200));
    ok(/0 of 36/.test(P['c-moved'].sum) && P['c-moved'].done === 0 && P['c-moved'].met === 1 && P['c-moved'].labdone === 2 && P['c-moved'].lab === 25, 'class that moved: nothing is ticked for it, the topic is marked: ' + JSON.stringify(P['c-moved']).slice(0, 300));
    ok(/0 of 30/.test(P['c-none'].sum) && /Earlier video lessons/.test(P['c-none'].book), 'a group without a chosen book keeps what it shows today: ' + JSON.stringify(P['c-none']).slice(0, 200));
    ok(/1 of 36/.test(P['c-plus'].sum) && /1 of \d+/.test(P['c-ef'].sum) && !P['c-ef'].lab && P['c-teen'] && !P['c-teen'].lab, 'B1+, English File and Teens'); await p.screenshot({ path: `${OUT}/classes.png`, fullPage: true }); ok(!p.errs.length, 'errors: ' + p.errs); await p.context().close(); }
  for (const w of ['sold', 'snew', 'sboth']) { const p = await open(w, '/me/#/classroom'), t = await p.evaluate(() => [document.querySelectorAll('.gelab,#gelab').length, document.body.innerText.includes('Topic met before'), (document.querySelector('.pin summary') || { getAttribute: () => '' }).getAttribute('aria-label')]); ok(!t[0] && !t[1] && { sold: /3 of 30/, snew: /1 of 36/, sboth: /2 of 36/ }[w].test(t[2]), `student ${w}: ${t}`); await p.context().close(); }
  ok(JSON.stringify(get('school', 'classes')) === was, 'looking changes nothing in any class');
}
if (/all|app/.test(WHAT)) {
  seed(); { // the app: scores of both courses
    const S = JSON.stringify({ done: { 'ge-b1.u1.v': { score: 90, at: 1 }, 'ifge-b1.u1.1.1v': { score: 70, at: 2 } } }), S2 = S.replaceAll('.u1.', '/u1/'), key = /key3 = function[^{]*\{ return ([^;]+)/.exec(readFileSync(join(ROOT, 'app/ifx.js'), 'utf8')); console.log('score key:', key && key[1]);
    for (const path of ['/app/general/#/courses', '/app/#/courses', '/app/general/']) { const p = await open('teacher', path, { ls: { 'ifx.v1': key && /'\/'/.test(key[1]) ? S2 : S }, wait: 2500 }); const v = await p.evaluate(() => ({ labs: [...document.querySelectorAll('[data-lab]')].map(e => e.dataset.lab + ':' + e.querySelector('summary').textContent), cards: [...document.querySelectorAll('a[href^="#/course/ifge-"]')].filter(e => !e.closest('details.focus-disclosure[data-lab], .catalogue-course-group > details')).map(e => e.getAttribute('href')) })); if (/courses/.test(path)) { ok(v.labs.length >= 5 && v.labs.some(x => /ifge-b1:.*· 1 \/ 1\d\d done/.test(x)) && v.cards.join() === '#/course/ifge-b1p', path + ': ' + JSON.stringify(v)); await p.screenshot({ path: `${OUT}/app${path.replace(/\W+/g, '-')}.png`, fullPage: true }); } ok(!p.errs.length, 'app errors: ' + p.errs); await p.context().close(); }
    for (const h of ['#/course/ifge-b1', '#/lesson/ifge-b1/u1/1.1v', '#/lesson/ge-b1/u1/v']) { const p = await open('teacher', '/app/general/' + h, { wait: 2500 }), t = await p.evaluate(() => document.body.innerText.slice(0, 600)); ok(/Days and nights|routine|Key words|Jobs and working life/i.test(t), 'old app address ' + h + ': ' + t.slice(0, 120).replace(/\n/g, ' ')); await p.context().close(); } }
}

if (/back/.test(WHAT)) { // the switch off = the site without this change
  const base = process.env.BASE_DIST, text = async (w, path) => { const p = await open(w, path); if (/library/.test(path)) { const L = await lib(p); await p.selectOption('#libk', 'b-ifge-b1'); await p.waitForTimeout(200); var s = JSON.stringify(L) + await p.evaluate(() => document.querySelector('#seglib').innerHTML); } else s = await p.evaluate(() => document.querySelector('.pins').innerHTML); const e = p.errs.join(); await p.context().close(); return s + e; };
  for (const [w, path] of [['director', '/me/#/classroom/library'], ['teacher', '/me/#/classroom'], ['sold', '/me/#/classroom'], ['snew', '/me/#/classroom'], ['sboth', '/me/#/classroom/b-ifge-b1']]) { seed(); off = true; dist = DIST; const a = await text(w, path); dist = base.replace(/\/?$/, '/'); const b = await text(w, path); ok(a === b && a.length > 500, `switch off, ${w} ${path}: ${a.length} / ${b.length}`); }
}
if (process.env.ADULT && /adult/.test(WHAT)) { // the adult editions in the real lesson page, from the private folder
  const { readdirSync } = await import('node:fs'); let ids = readdirSync(process.env.ADULT).flatMap(l => readdirSync(join(process.env.ADULT, l))), [a, n] = (process.env.PART || '0/1').split('/').map(Number); ids = ids.filter((x, i) => i % n === a); seed();
  for (const id of ids) { const p = await open('teacher', '/me/#/present/' + id, { wait: 900 }), miss = []; p.on('response', r => { if (r.status() >= 400 && /\/lessons\//.test(r.url())) miss.push(r.url()); }); const count = () => p.evaluate(() => (document.body.innerText.match(/(\d+)\s*\/\s*(\d+)/) || []).slice(1).map(Number)); let c = await count(), first = c[0], last = (idx.find(d => d.id === id) || {}).slides;
    if (id === ids[0]) await p.screenshot({ path: `${OUT}/adult-first.png` });
    for (let i = 0; i < 160 && c[0] !== last; i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(235); c = await count(); } await p.waitForTimeout(150);
    ok(first === 1 && c[0] === last && c[1] === last && !miss.length && !p.errs.length && fromAdult.has(id), `adult ${id}: ${first} to ${c} of ${last} ${miss.slice(0, 2)} ${p.errs}`); if (id === ids[0]) await p.screenshot({ path: `${OUT}/adult-last.png` }); await p.context().close(); }
}
if (/same/.test(WHAT)) { // every app course shows the same page and progress as on the site without this change; only the added links to the earlier lessons are left out
  const J1 = {}, ids = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'].map(l => 'ge-' + l).concat(['a1', 'a2', 'b1', 'b1p', 'b2', 'c1', 'c1x'].map(l => 'ifge-' + l)); let n = 0;
  dist = DIST; { const p = await open('teacher', '/app/general/', { wait: 2000 }); for (const id of ids) { await p.evaluate(h => { location.hash = h; }, '#/course/' + id); await p.waitForTimeout(500); const L = await p.evaluate(() => { document.querySelectorAll('details').forEach(d => { d.open = true; }); return [...new Set([...document.querySelectorAll('a[href^="#/lesson/"]')].map(a => a.getAttribute('href').slice(9)))]; }); L.forEach((k, i) => { if ((i * 7 + id.length) % 5 < 2) J1[k] = { score: 60 + i % 40, at: 1700000000000 + n++ }; }); } await p.context().close(); }
  ok(n > 100, 'made-up scores: ' + n); const ls = { 'ifx.v1': JSON.stringify({ done: J1 }) }, see = [];
  for (const d of [DIST, process.env.BASE_DIST.replace(/\/?$/, '/')]) { dist = d; const p = await open('teacher', '/app/general/', { ls, wait: 2000 }), o = {}; for (const id of ids) { await p.evaluate(h => { location.hash = h; }, '#/course/' + id); await p.waitForTimeout(500); o[id] = await p.evaluate(() => { const m = document.querySelector('#main,main') || document.body; m.querySelectorAll('details.focus-disclosure').forEach(e => { if (/ifge-/.test(e.innerHTML)) e.remove(); }); return [m.innerText, [...m.querySelectorAll('a[href^="#/"]')].map(a => a.getAttribute('href')).join()].join('|'); }); } o.errs = p.errs.join(); see.push(o); await p.context().close(); }
  for (const id of ids) { const pc = (see[0][id].match(/\d+ ?%|\d+ ?\/ ?\d+|\d+ of \d+/g) || []).slice(0, 2).join(' '); ok(see[0][id] === see[1][id] && see[0][id].length > 300 && pc, `${id}: same page, ${pc}`); console.log(' ', id, pc); } ok(!see[0].errs, see[0].errs);
}
if (/urls/.test(WHAT)) { // every earlier lesson address, for a teacher: the slides open under the lesson's own title
  const [k, m] = (process.env.PART || '1/1').split('/').map(Number), all = idx.filter(d => /^b-(ge|ifge)-/.test(d.book)), mine = all.filter((_, i) => i % m === k - 1), p = await open('teacher', '/me/#/classroom', { wait: 2000 }); ok(all.length === 408, 'addresses: ' + all.length); const w0 = writes.length;
  for (const d of mine) { await p.evaluate(h => { location.hash = h; }, '#/present/' + d.id); const good = await p.waitForFunction(([t, n]) => { const e = document.querySelector('.ptitle'); return e && e.textContent.includes(t) && document.querySelector('.pvbar,.stage,#stage,.pv') && new RegExp('/\\s*' + n + '\\b').test(document.body.innerText); }, [d.title.slice(0, 14), d.slides], { timeout: 6000 }).then(() => true, () => false); ok(good, 'address: ' + d.id + ' ' + (good ? '' : await p.evaluate(() => (document.querySelector('.ptitle') || document.body).innerText.slice(0, 120)))); }
  ok(!p.errs.length, 'errors: ' + p.errs); ok(writes.slice(w0).every(x => !/classroom\/book/.test(x)), 'nothing moved'); await p.context().close(); console.log('addresses opened:', mine.length);
}
if (/roll/.test(WHAT)) { // the one switch, and pages and servers of different versions together
  const { pathToFileURL } = await import('node:url'), R = process.env.BASE_ROOT.replace(/\/?$/, '/'), was = (await import(pathToFileURL(R + 'netlify/functions/school-api.mjs').href)).default, ONE = (await import('../../../lessons/ge-one.json')).default;
  const copy = () => Object.fromEntries(Object.entries(B).map(([n, m]) => [n, [...m]])), back = x => { for (const n in B) { const m = B[n]; m.clear(); for (const [k, v] of x[n] || []) m.set(k, v); } }, books = Object.keys(one.books).concat(Object.keys(one.names), 'b-ef-b1');
  const lessons = [...idx, ...live].filter(d => books.includes(d.book)), cl = C.map(c => c.id), people = [...Object.keys(ACC), null]; let seedN = 7; const still = () => JSON.stringify(copy()).replace(/\\"at\\":\\"[^"]+"/g, ''); const rnd = n => (seedN = (seedN * 1103515245 + 12345) % 2147483648) % n, one1 = a => a[rnd(a.length)];
  const step = () => { const d = one1(lessons), c = one1(cl), w = rnd(4) ? one1(['teacher', 'director']) : one1(people), t = rnd(10);
    return t < 5 ? [w, 'classroom/deck', 'POST', { class: c, deck: d.id, book: d.book }] : t < 6 ? [w, 'classroom/deck', 'POST', { class: c, deck: d.id, undo: true }] : t < 8 ? [w, 'classroom/pos', 'POST', { class: c, deck: d.id, n: 1 + rnd(20) }] : t < 9 ? [w, 'classroom/book', 'POST', { class: c, books: [one1(books)] }] : [w, 'classroom', 'GET']; };
  const go = async (h, [w, path, m, body]) => { globalThis.__USER = user(w); const r = await h(new Request('https://fx.invalid/api/school/' + path, { method: m, body: body && JSON.stringify(body) })); return r.status + (await r.text()); };
  seed(); for (let i = 0; i < 600; i++) await go(handler, step()); ok(cl.some(c => Object.keys(cls(c).taught || {}).some(k => /^ifge/.test(k))), 'weeks of use with the switch on');
  ONE.on = false; let same = 0; for (let i = 0; i < 1500; i++) { const x = step(), a = copy(), r1 = await go(handler, x), s1 = still(); back(a); const r2 = await go(was, x), s2 = still(); if (r1 === r2 && s1 === s2) same++; else ok(false, 'switch off, other answer than before: ' + JSON.stringify(x) + r1.slice(0, 120) + ' | ' + r2.slice(0, 120)); } ok(same === 1500, `switch off, server: ${same} of 1500 steps give the same answer and store the same as before the change`);
  // the same switch in the pages, with the records of those weeks
  const see = async (w, path) => { const p = await open(w, path, { wait: 2500 }); const t = await p.evaluate(() => { const m = document.querySelector('#view,main') || document.body; m.querySelectorAll('details').forEach(d => { d.open = true; }); return m.innerText; }); const e = p.errs.join(); await p.context().close(); return t + e; };
  for (const [w, path] of [['teacher', '/app/general/#/courses'], ['sold', '/app/general/#/courses'], ['snew', '/app/#/courses'], ['teacher', '/app/general/#/'], ['teacher', '/me/#/classroom'], ['sold', '/me/#/classroom'], ['snew', '/me/#/classroom']]) { const x = copy(); off = true; dist = DIST; useServer = handler; const a = await see(w, path); back(x); off = false; dist = R + 'dist/'; useServer = was; const b = await see(w, path); back(x); ok(a === b && a.length > 60, `switch off, ${w} ${path}: the same page as before (${a.length} / ${b.length})`); }
  // on again: nothing was lost
  ONE.on = true; const t0 = JSON.stringify(get('school', 'classes')); await go(handler, ['teacher', 'classroom', 'GET']); ok(JSON.stringify(get('school', 'classes')) === t0, 'on again: the records stay');
  // versions side by side
  for (const [name, d, h] of [['an open page from before, new server', R + 'dist/', handler], ['a new page, server of before', DIST, was]]) { seed(); dist = d; useServer = h; off = false;
    const p = await open('teacher', '/me/#/classroom', { wait: 2000 }), r = await p.evaluate(async () => { const f = (x, b) => fetch('/api/school/' + x, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.status); return [await f('classroom/deck', { class: 'c-new', deck: 'ge-b1-1b', book: 'b-ge-b1' }), await f('classroom/deck', { class: 'c-new', deck: 'ifge-b1-9-1', book: 'b-ifge-b1' }), await f('classroom/pos', { class: 'c-old', deck: 'ifge-b1-1-3', n: 3 }), await f('classroom/book', { class: 'c-old', books: ['b-ge-b1', 'b-ifge-b1'] })].join(); });
    ok(r === '200,200,200,200' && !p.errs.length && cls('c-new').lastDeck === 'ge-b1-1b' && cls('c-new').taught['ge-b1-1a'] === D && cls('c-new').taught['ge-b1-1b'] && cls('c-old').taught['ifge-b1-1-1'] === D && cls('c-old').deckBook === 'b-ge-b1', name + ': lessons, places and book saved, nothing lost: ' + r + p.errs); await p.context().close();
    for (const w of ['snew', 'sold', 'director']) { const q = await open(w, '/me/#/classroom', { wait: 1500 }), n = await q.evaluate(() => document.querySelectorAll('a.deck').length); ok(n >= 30 && !q.errs.length, `${name}: ${w} sees ${n} lessons ${q.errs}`); await q.context().close(); } }
  // a learner whose group has no chosen course
  put('school', 'students', [...get('school', 'students'), { id: 's-none', first: 's-none', last: 'FX', status: 'active', classes: ['FX Group B1'] }]); put('ielts', 'u/fx-snone/profile', { name: 'FX snone', approved: true, role: 'student', track: 'if', studentId: 's-none' }); const nx = [];
  for (const [d, h] of [[R + 'dist/', was], [DIST, handler]]) { dist = d; useServer = h; nx.push([await see('snone', '/me/#/classroom')]); } ok(nx[0][0] === nx[1][0] && nx[0][0].length > 100, 'a learner whose group has no course: the same page as before'); console.log(nx[1][0].replace(/\n+/g, ' / ').slice(0, 300));
  useServer = null; dist = DIST; off = false; seed();
}
if (browser) await browser.close(); srv.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
