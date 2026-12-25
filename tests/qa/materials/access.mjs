// Booklets, worksheets and answer keys: who may download what, on the real server code with made-up accounts and an
// in-memory store, and in the real pages (desktop, phone). Nothing leaves this machine.
//   node scripts/build.mjs && npm install
//   NODE_PATH=<folder with playwright> CHROME=<chromium> node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/materials/access.mjs
import http from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, statSync, mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join, extname } from 'node:path';
import { tmpdir } from 'node:os';
process.env.IFADMIN_SYNC_KEY = 'fx'.repeat(20);
const B = globalThis.__B = {}, put = (n, k, v) => (B[n] = B[n] || new Map()).set(k, JSON.stringify(v));
const later = new Date(Date.now() + 30 * 864e5).toISOString(), before = new Date(Date.now() - 864e5).toISOString();
const ACC = {
  director: { role: 'admin', teacherId: 't-abdoulie' }, manager: { role: 'admin', teacherId: 't-fx-manager' }, teacher: { role: 'teacher', teacherId: 't-fx' },
  student: { role: 'student', track: 'if', studentId: 'fx-s1' },
  lapsed: { role: 'student', track: 'if', studentId: 'fx-s1', freeUntil: before },        // still in a class
  left: { role: 'student', track: 'if', studentId: 'fx-s2', limited: 'left' },
  paid: { role: 'guest', track: 'outside', paidUntil: later }, trial: { role: 'guest', track: 'outside', trialUntil: later },
  free: { role: 'guest', track: 'outside', trialUntil: before }, claims: { role: 'guest', track: 'if', trialUntil: before },   // says "IF student", not approved
  tutor: { role: 'guest', track: 'tutor', paidUntil: later }, tutortrial: { role: 'guest', track: 'tutor', trialUntil: later }
};
for (const [k, p] of Object.entries(ACC)) put('ielts', `u/fx-${k}/profile`, { name: 'FX ' + k, ...p });
put('school', 'teachers', [{ id: 't-abdoulie', name: 'FX Director' }, { id: 't-fx-manager', name: 'FX Manager' }, { id: 't-fx', name: 'FX Teacher' }]);
put('school', 'classes', [{ id: 'c-fx', label: 'FX B2', group: 'fx-b2', teacherId: 't-fx', deckBook: 'b-ifge-b2', deckBooks: ['b-ifge-b2'] }]);
put('school', 'students', [{ id: 'fx-s1', first: 'FX', last: 'One', status: 'active', classes: ['FX B2'], group: 'fx-b2' }, { id: 'fx-s2', first: 'FX', last: 'Two', status: 'withdrawn', classes: ['FX B2'], group: 'fx-b2' }]);

const { default: handler } = await import('../../../netlify/functions/school-api.mjs');
const user = who => who ? { id: 'fx-' + who, email: `fx-${who}@example.invalid` } : null;
async function call(who, path, method = 'GET', body) { globalThis.__USER = user(who); return handler(new Request('https://fx.invalid/api/school/' + path, { method, body })); }
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };

// a made-up PDF bigger than one 4 MB piece, sent the way /me/materials-up.html sends it
const CS = 4 * 1024 * 1024, pdf = Buffer.alloc(CS + 5000, 'x'); pdf.write('%PDF-1.7');
async function upload(who, id, buf, v = 'v00001') {
  const n = Math.ceil(buf.length / CS); let r;
  for (let i = 0; i < n; i++) { r = await call(who, `material-admin/${id}?v=${v}&part=${i}`, 'PUT', buf.subarray(i * CS, (i + 1) * CS)); if (r.status !== 200) return r.status; }
  return (await call(who, `material-admin/${id}?v=${v}&parts=${n}&size=${buf.length}`, 'PUT')).status;
}
for (const w of [null, 'student', 'teacher', 'manager', 'paid', 'tutor']) { const s = await upload(w, 'ifge-b2-booklet', pdf); ok(s === (w ? 403 : 401), `upload by ${w}: ${s}`); }
const names = ['ifge-b2-booklet', 'ifge-b2-booklet-key', 'ifge-b2-1-1-worksheet', 'ifge-b2-1-1-key'];
for (const id of names) ok(await upload('director', id, pdf) === 200, 'director upload ' + id);
ok(await upload('director', 'ifge-b2-booklet', Buffer.from('<html>'), 'v00002') === 400, 'not a PDF: refused');
ok((await call('director', 'material-admin/ifge-b2-booklet?v=v00003&parts=2&size=' + pdf.length, 'PUT')).status === 400, 'incomplete upload: refused');

const students = ['director', 'manager', 'teacher', 'student', 'lapsed', 'paid', 'tutor'], teachers = ['director', 'manager', 'teacher', 'tutor'];
for (const who of [null, ...Object.keys(ACC)]) for (const id of names) {
  const may = (/key$/.test(id) ? teachers : students).includes(who), want = who ? (may ? 200 : 403) : 401;
  for (const q of ['', '?check=1', '?link=1']) {
    const r = await call(who, 'material/' + id + q); ok(r.status === want, `${who} ${id}${q} → ${r.status} (want ${want})`);
    if (!q && may) { const b = Buffer.from(await r.arrayBuffer()); ok(b.equals(pdf) && /private, no-store/.test(r.headers.get('cache-control')), `${who} ${id}: whole file, not cached`); }
    if (q === '?link=1' && may) {
      const u = new URL((await r.json()).url).pathname.replace('/api/school/', '');
      ok((await call(null, u)).status === 200, 'signed link works'); ok((await call(null, u.replace(/\/\d+\./, '/9999999999.'))).status === 403, 'changed expiry refused');
      if (!/key$/.test(id)) ok((await call(null, u.replace(id, id.replace(/(booklet|worksheet)$/, m => m === 'booklet' ? 'booklet-key' : 'key')))).status === 403, 'student link cannot be turned into a key link');
    }
  }
}
for (const p of ['media/ifge-b2-booklet-key~v00001~0', 'media/ifge-b2-booklet-key.pdf']) ok((await call('student', p)).status !== 200, 'not readable through ' + p);
ok((await call('teacher', 'material/../x-key')).status === 404 && (await call('teacher', 'material/ifge-a1-booklet')).status === 404, 'unknown names 404');

// the published site has none of these files
const DIST = new URL('../../../dist/', import.meta.url).pathname;
for (const p of ['lessons/ifge-b2-booklet.pdf', 'lessons/pet-teens-booklet.pdf', 'lessons/ifge-b2-1-1/key.pdf', 'lessons/ifge-b2-1-1/worksheet.pdf', 'private-materials']) ok(!existsSync(DIST + p), 'still public: ' + p);

// the real pages
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
let who = null;
const srv = http.createServer(async (q, s) => {
  const u = new URL(q.url, 'http://localhost');
  if (u.pathname.startsWith('/api/school/')) {
    const ch = []; for await (const c of q) ch.push(c);
    globalThis.__USER = user(who);
    const r = await handler(new Request('http://localhost' + q.url, { method: q.method, headers: { 'content-type': q.headers['content-type'] || '' }, body: ch.length ? Buffer.concat(ch) : undefined }));
    s.writeHead(r.status, Object.fromEntries(r.headers)); return s.end(Buffer.from(await r.arrayBuffer()));
  }
  if (u.pathname.startsWith('/api/') || u.pathname.startsWith('/.netlify/')) { s.writeHead(401, { 'content-type': 'application/json' }); return s.end('{}'); }
  let f = join(DIST, decodeURIComponent(u.pathname)); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); s.end(readFileSync(f));
}).listen(0);
const BASE = 'http://localhost:' + srv.address().port, OUT = process.env.OUT || '/tmp/materials-shots'; mkdirSync(OUT, { recursive: true });
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function open(w, path, phone) {
  who = w;
  const ctx = await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 850 } });
  await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
  await ctx.addInitScript(u => { window.__FXUSER = u; }, user(w));
  const page = await ctx.newPage(); page.errs = []; page.on('pageerror', e => page.errs.push(e.message));
  await page.goto(BASE + path, { waitUntil: 'load' }); await page.waitForTimeout(1800); return page;
}
const mats = p => p.evaluate(() => [...document.querySelectorAll('[data-mat]')].filter(e => e.offsetParent).map(e => e.dataset.mat));
for (const phone of [false, true]) for (const w of ['student', 'teacher']) {
  const tag = `${w} ${phone ? 'phone' : 'desktop'}`, p = await open(w, '/app/#/course/ifge-b2', phone), m = await mats(p);
  ok(m.includes('ifge-b2-booklet') && m.includes('ifge-b2-booklet-key') === (w === 'teacher'), `app course page, ${tag}: ${m}`);
  if (m.length) { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.click(`[data-mat="${m[m.length - 1]}"]`)]);
    ok(d && statSync(await d.path()).size === pdf.length, `app download, ${tag}`); }
  await p.screenshot({ path: `${OUT}/app-${w}-${phone ? 'phone' : 'desktop'}.png` });
  ok(!p.errs.length, `app errors ${tag}: ${p.errs}`); await p.context().close();
}
{ const p = await open(null, '/app/#/course/ifge-b2'), b = await p.$('[data-mat="ifge-b2-booklet"]'); if (b) { await b.click(); await p.waitForTimeout(700); }
  ok(b && /sign in/i.test(await p.textContent('#toast')), 'signed out: asked to sign in'); await p.context().close(); }
for (const [w, path] of [['student', '/me/#/classroom/b-ifge-b2'], ['teacher', '/me/#/classroom/b-ifge-b2'], ['teacher', '/me/#/materials/b-ifge-b2'], ['tutor', '/me/#/materials/b-ifge-b2']]) {
  const p = await open(w, path), all = await p.evaluate(() => [...document.querySelectorAll('[data-mat]')].map(e => e.dataset.mat)), keys = all.filter(x => /key$/.test(x));
  ok(all.includes('ifge-b2-booklet') && all.includes('ifge-b2-1-1-worksheet') && (keys.length > 0) === (w !== 'student'), `${path} ${w}: ${all.length} files, ${keys.length} keys`);
  await p.screenshot({ path: `${OUT}/me-${w}-${path.split('/')[3]}.png` }); ok(!p.errs.length, `me errors ${w}: ${p.errs}`); await p.context().close();
}
{ // the upload page, as the director
  const dir = join(mkdtempSync(join(tmpdir(), 'fx-')), 'private-materials'); mkdirSync(dir + '/ifge-a1-1-1', { recursive: true });
  writeFileSync(dir + '/ifge-a1-booklet.pdf', pdf); writeFileSync(dir + '/ifge-a1-1-1/key.pdf', pdf.subarray(0, 9000));
  const p = await open('director', '/me/materials-up.html'); await p.setInputFiles('#dir', dir); await p.waitForFunction(() => /Done\./.test(document.getElementById('log').textContent), null, { timeout: 20000 });
  ok(/2 of 2 sent/.test(await p.textContent('#log')), 'upload page: ' + await p.textContent('#log'));
  ok((await call('student', 'material/ifge-a1-booklet')).status === 200 && (await call('student', 'material/ifge-a1-1-1-key')).status === 403, 'uploaded files follow the rules'); await p.context().close();
}
await browser.close(); srv.close();
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
