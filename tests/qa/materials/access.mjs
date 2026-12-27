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
  tutor: { role: 'guest', track: 'tutor', paidUntil: later }, unlinked: { role: 'teacher', teacherId: 't-fx-free' }, borrowed: { role: 'teacher', teacherId: 't-fx' }, norecord: { role: 'teacher' }, smm: { role: 'teacher', teacherId: 't-fx-smm', staffPos: 'smm', smm: true }, reception: { role: 'teacher', teacherId: 't-fx-rec', staffPos: 'reception' },
  parent: { role: 'guest', track: 'parent', trialUntil: before }, investor: { role: 'investor' }, tutortrial: { role: 'guest', track: 'tutor', trialUntil: later }
};
for (const [k, p] of Object.entries(ACC)) put('ielts', `u/fx-${k}/profile`, { name: 'FX ' + k, ...p });
put('school', 'teachers', [{ id: 't-abdoulie', name: 'FX Director' }, { id: 't-fx-manager', name: 'FX Manager', uid: 'fx-manager' }, { id: 't-fx', name: 'FX Teacher', uid: 'fx-teacher' }, { id: 't-fx-free', name: 'FX Unlinked' }, { id: 't-fx-smm', name: 'FX Smm', uid: 'fx-smm' }, { id: 't-fx-rec', name: 'FX Reception', uid: 'fx-reception' }]);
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

// a key link: for one account, two minutes, and the account's right is checked again when the link is used
async function keyLink(who, id, u) {
  const st = async p => (await call(null, p)).status, [, exp, sig, uid] = u.match(/\/(\d+)\.([a-f0-9]{32})\.([\w-]+)\.pdf$/);
  ok(+exp - Date.now() / 1000 <= 120 && uid === 'fx-' + who, `${who} ${id}: link lasts two minutes and names its account`);
  ok(await st(u.replace('.' + uid + '.pdf', '.pdf')) === 403, 'key link without its account refused');
  ok(await st(u.replace('.' + uid + '.pdf', '.fx-' + (who === 'director' ? 'teacher' : 'director') + '.pdf')) === 403, 'key link moved to another account refused');
  ok(await st(u.replace(id, id === 'ifge-b2-booklet-key' ? 'ifge-b2-1-1-key' : 'ifge-b2-booklet-key')) === 403, 'key link moved to another key refused');
  ok(await st(u.replace(id, id.replace(/-key$/, id.includes('booklet') ? '' : '-worksheet'))) === 403, 'key link does not open other files');
  const real = Date.now; Date.now = () => real() + 121e3; ok(await st(u) === 403, 'key link refused after two minutes'); Date.now = real;
  const prof = B.ielts.get(`u/fx-${who}/profile`), was = JSON.parse(prof);
  for (const now of [{ ...was, role: 'admin', teacherId: 't-fx-manager' }, { ...was, role: 'guest', track: 'tutor', paidUntil: later }, { ...was, disabled: true }]) { B.ielts.set(`u/fx-${who}/profile`, JSON.stringify(now)); ok(await st(u) === 403, 'key link stops when the account changes'); }
  B.ielts.set(`u/fx-${who}/profile`, prof); ok(await st(u) === 200, 'and works again for the teacher');
  if (who === 'teacher') { const t = B.school.get('teachers'); B.school.set('teachers', t.replace('"uid":"fx-teacher"', '"uid":null')); ok(await st(u) === 403 && (await call('teacher', 'material/' + id)).status === 403, 'unlinked teacher record: no key'); B.school.set('teachers', t); }
}
{ // forged links: a signature made without the server's secret, an expired time, a key name on a student-style link
  const { signedPath, checkSigned, storeName } = await import('../../../netlify/lib/materials.mjs'), { createHmac } = await import('node:crypto');
  const now = Math.floor(Date.now() / 1000), sg = (t, k = process.env.IFADMIN_SYNC_KEY) => createHmac('sha256', k).update(t).digest('hex').slice(0, 32), P = (id, e, s, u) => `mat/${id}/${e}.${s}${u ? '.' + u : ''}.pdf`, K = 'ifge-b2-booklet-key', W = 'ifge-b2-booklet';
  ok(!checkSigned(P(K, now + 60, sg(`material|${K}|${now + 60}|fx-teacher`, 'guess'.repeat(8)), 'fx-teacher')), 'wrong secret');
  ok(!checkSigned(P(K, now + 60, sg(`material|${K}|${now + 60}`))), 'old-style key link (before this change) refused');
  ok(!checkSigned(P(K, now - 1, sg(`material|${K}|${now - 1}|fx-teacher`), 'fx-teacher')) && !checkSigned(P(W, now - 1, sg(`material|${W}|${now - 1}`))), 'expired links');
  ok(checkSigned(P(W, now + 60, sg(`material|${W}|${now + 60}`)))?.id === W && signedPath(K) === null, 'a key link needs an account');
  ok((await call(null, P(K, now + 60, sg(`material|${K}|${now + 60}|fx-manager`), 'fx-manager'))).status === 403, 'even a correctly signed link does not open a key for a manager');
  // the store: the academy's real files only on the published site
  const c = (context, url) => ({ deploy: context ? { context } : undefined, url });
  for (const [x, want] of [[c('production', 'https://intellectfirst.com/'), 'materials'], [c('deploy-preview', 'https://deploy-preview-1--x.netlify.app/'), 'materials-preview'], [c('branch-deploy', 'https://staging--x.netlify.app/'), 'materials-preview'], [c('dev', 'http://localhost:8888/'), 'materials-preview'], [c('deploy-preview', 'https://intellectfirst.com/'), 'materials-preview'], [c('', 'https://www.intellectfirst.com/a'), 'materials'], [c('', 'https://intellectfirst.com.example.net/'), 'materials-preview'], [c('', 'nonsense'), 'materials-preview'], [undefined, 'materials-preview']]) ok(storeName(x) === want, `store for ${JSON.stringify(x)}`);
}
{ // a preview writes only to the test store, and a file there is not on the real site
  const N = globalThis.Netlify, as = (context, url) => { globalThis.Netlify = { ...(N || {}), env: { get: k => process.env[k] }, context: { deploy: { context }, url } }; };
  as('production', 'https://intellectfirst.com/'); ok((await (await call(null, 'material-store')).json()).store === 'materials', 'published site: real store'); ok(await upload('director', 'fx-real-booklet', pdf) === 200, 'upload on the published site');
  const before = JSON.stringify([...B.materials.keys()]);
  as('deploy-preview', 'https://deploy-preview-1--x.netlify.app/'); ok((await (await call(null, 'material-store')).json()).store === 'materials-preview', 'preview: test store');
  ok((await call('director', 'material/fx-real-booklet')).status === 404, 'preview cannot read a real file');
  ok(await upload('director', 'fx-test-booklet', pdf) === 200 && await upload('director', 'fx-real-booklet', pdf.subarray(0, 9000), 'v00009') === 200, 'upload on a preview');
  ok(JSON.stringify([...B.materials.keys()]) === before, 'preview upload leaves the real store unchanged');
  as('production', 'https://intellectfirst.com/'); ok((await call('director', 'material/fx-test-booklet')).status === 404 && Buffer.from(await (await call('director', 'material/fx-real-booklet')).arrayBuffer()).equals(pdf), 'the real site has the real file and no test file');
  // the Teacher plan on the published site is unchanged: a paid tutor opens keys there; everybody else follows the strict rule
  ok(await upload('director', 'fx-real-booklet-key', pdf) === 200, 'key on the published site');
  for (const [w, want] of [['tutor', 200], ['director', 200], ['teacher', 200], ['tutortrial', 403], ['manager', 403], ['smm', 403], ['reception', 403], ['unlinked', 403], ['borrowed', 403], ['norecord', 403], ['student', 403], ['lapsed', 403], ['left', 403], ['paid', 403], ['trial', 403], ['free', 403], ['claims', 403], ['parent', 403], ['investor', 403], [null, 401]]) for (const q of ['', '?check=1', '?link=1']) { const s = (await call(w, 'material/fx-real-booklet-key' + q)).status; ok(s === want, `published site, key${q}, ${w}: ${s}`); }
  const tl = new URL((await (await call('tutor', 'material/fx-real-booklet-key?link=1')).json()).url).pathname.replace('/api/school/', ''); ok((await call(null, tl)).status === 200, 'published site: tutor link works');
  { const p0 = B.ielts.get('u/fx-tutor/profile'); B.ielts.set('u/fx-tutor/profile', JSON.stringify({ ...JSON.parse(p0), paidUntil: before })); ok((await call(null, tl)).status === 403 && (await call('tutor', 'material/fx-real-booklet-key')).status === 403, 'plan ended: no key, and the old link stops'); B.ielts.set('u/fx-tutor/profile', p0); }
  ok((await (await call('tutor', 'me')).json()).keys === true && (await (await call('manager', 'me')).json()).keys === false, 'published site: key buttons for a paid tutor, not for a manager');
  as('deploy-preview', 'https://deploy-preview-1--x.netlify.app/'); ok((await (await call('tutor', 'me')).json()).keys === false, 'test version: strict rule for tutors');
  globalThis.Netlify = N; if (N === undefined) delete globalThis.Netlify;
}

const students = ['director', 'manager', 'teacher', 'student', 'lapsed', 'paid', 'tutor', 'unlinked', 'borrowed', 'norecord', 'smm', 'reception'], teachers = ['director', 'teacher'];   // director, 27 Dec 2026: no manager or other staff; a paid tutor only on the published site
for (const who of [null, ...Object.keys(ACC)]) for (const id of names) {
  const may = (/key$/.test(id) ? teachers : students).includes(who), want = who ? (may ? 200 : 403) : 401;
  for (const q of ['', '?check=1', '?link=1']) {
    const r = await call(who, 'material/' + id + q); ok(r.status === want, `${who} ${id}${q} → ${r.status} (want ${want})`);
    if (!q && may) { const b = Buffer.from(await r.arrayBuffer()); ok(b.equals(pdf) && /private, no-store/.test(r.headers.get('cache-control')), `${who} ${id}: whole file, not cached`); }
    if (q === '?link=1' && may) {
      const u = new URL((await r.json()).url).pathname.replace('/api/school/', '');
      ok((await call(null, u)).status === 200, 'signed link works'); ok((await call(null, u.replace(/\/\d+\./, '/9999999999.'))).status === 403, 'changed expiry refused');
      if (/key$/.test(id)) await keyLink(who, id, u);
      else ok((await call(null, u.replace(id, id.replace(/(booklet|worksheet)$/, m => m === 'booklet' ? 'booklet-key' : 'key')))).status === 403, 'student link cannot be turned into a key link');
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
for (const [w, path] of [['student', '/me/#/classroom/b-ifge-b2'], ['teacher', '/me/#/classroom/b-ifge-b2'], ['teacher', '/me/#/materials/b-ifge-b2'], ['tutor', '/me/#/materials/b-ifge-b2'], ['manager', '/me/#/materials/b-ifge-b2'], ['manager', '/me/#/classroom/b-ifge-b2']]) {
  const p = await open(w, path), all = await p.evaluate(() => [...document.querySelectorAll('[data-mat]')].map(e => e.dataset.mat)), keys = all.filter(x => /key$/.test(x));
  ok(all.includes('ifge-b2-booklet') && all.includes('ifge-b2-1-1-worksheet') && (keys.length > 0) === (w === 'teacher'), `${path} ${w}: ${all.length} files, ${keys.length} keys`);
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
