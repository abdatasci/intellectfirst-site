// Homework upload, end to end with made-up accounts ("FX"): the real school-api.mjs and Telegram bot code, a local blobs
// server with the real client (so simultaneous saves are tested too), and the website in a browser. Telegram and every other
// outside address are stopped here; nothing is sent or saved anywhere.
//   npm install && node scripts/build.mjs
//   node --import ./tests/qa/homework-upload/register.mjs tests/qa/homework-upload/run.mjs      (SHOTS=/tmp/hw saves pictures)
import { createRequire } from 'node:module';
import { mkdtempSync, mkdirSync } from 'node:fs'; import { readFile } from 'node:fs/promises'; import { tmpdir } from 'node:os'; import { AsyncLocalStorage } from 'node:async_hooks'; import { join, extname } from 'node:path';
import { BlobsServer } from '@netlify/blobs/server'; import { getStore } from '@netlify/blobs';
const srv = new BlobsServer({ directory: mkdtempSync(join(tmpdir(), 'hw-')), token: 'fx' }), { port } = await srv.start();
const edge = `http://localhost:${port}`;
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: edge, uncachedEdgeURL: edge, token: 'fx', siteID: 'fx' })).toString('base64');
process.env.TELEGRAM_BOT_TOKEN = '1:fx';
const TG = [], real = globalThis.fetch; const ETAG = {}; let line = Promise.resolve();
const one = f => { const r = line.then(f); line = r.catch(() => {}); return r; };
globalThis.fetch = async (u, o) => {
  const s = String(u.url || u);
  // The local server differs from the real service in two ways, evened out here: its conditional write is not atomic (so one
  // request at a time; reads and writes of different callers still mix), and its reads leave out the ETag.
  if (s.startsWith(edge)) return one(async () => {
    const k = s.split('?')[0], r = await real(u, o), m = ((o && o.method) || 'GET').toUpperCase();
    if (m === 'PUT' && r.ok) ETAG[k] = r.headers.get('etag');
    if (m !== 'GET' || !r.ok || !ETAG[k]) return r;
    const h = new Headers(r.headers); h.set('etag', ETAG[k]); return new Response(r.body, { status: r.status, headers: h });
  });
  if (s.includes('/file/bot')) return new Response(new Uint8Array([255, 216, 255, 1]));
  const m = s.match(/api\.telegram\.org\/bot[^/]+\/(\w+)/); let b = {}; try { b = JSON.parse(o.body); } catch {}
  if (m) TG.push([m[1], b]);
  return Response.json({ ok: true, result: m && m[1] === 'getFile' ? { file_path: 'x.jpg', file_size: 4 } : { message_id: TG.length } });
};
// who is signed in, kept per request so that simultaneous uploads come from different students
const signedIn = new AsyncLocalStorage(); Object.defineProperty(globalThis, '__USER', { get: () => signedIn.getStore() || null });
const schoolAs = (who, req) => signedIn.run(who ? { id: who, email: who + '@example.invalid' } : null, () => school(req));
let pass = 0, bad = 0; const ok = (c, m) => { c ? pass++ : bad++; console.log((c ? '✓ ' : '✗ ') + m); };

const S = getStore({ name: 'school', consistency: 'strong' }), U = getStore({ name: 'ielts', consistency: 'strong' }), F = getStore({ name: 'hwfiles', consistency: 'strong' });
const day = n => new Date(Date.now() + 5 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
const kids = Array.from({ length: 6 }, (_, i) => ({ id: 'fx-s' + (i + 1), first: 'FX', last: 'Student ' + (i + 1), status: 'active', classes: [i === 5 ? 'FX B2' : 'FX B1'], uid: 'u' + (i + 1) }));
const ACC = { dir: { role: 'admin', teacherId: 't-abdoulie', name: 'FX Director' }, tch: { role: 'teacher', teacherId: 't-1', name: 'FX Teacher' }, oth: { role: 'teacher', teacherId: 't-2', name: 'FX Other' }, smm: { role: 'teacher', smm: true, name: 'FX SMM' } };
for (const k of kids) ACC[k.uid] = { role: 'student', studentId: k.id, name: 'FX ' + k.last };
for (const [u, p] of Object.entries(ACC)) await U.setJSON(`u/${u}/profile`, p);
await S.setJSON('teachers', [{ id: 't-1', name: 'FX Teacher' }, { id: 't-2', name: 'FX Other' }, { id: 't-abdoulie', name: 'FX Director' }]);
await S.setJSON('students', kids);
await S.setJSON('classes', [{ id: 'c-1', label: 'FX B1', teacherId: 't-1', schedule: 'Mon, Wed 15:30–17:00' }, { id: 'c-2', label: 'FX B2', teacherId: 't-2' }]);
const { default: school } = await import('../../../netlify/functions/school-api.mjs');
const { loadHomework, addHomework } = await import('../../../netlify/lib/homework.mjs');
const { doc } = await import('../../../netlify/lib/bot-core.mjs');
const seen = await doc('students'); ok(seen.length === 6 && seen[0].id === 'fx-s1', 'the made-up students are loaded');
const HW = (id, c, x = {}) => addHomework({ id, classId: c, classLabel: c === 'c-1' ? 'FX B1' : 'FX B2', kind: 'hw', text: 'Workbook p. 24, exercises 1–3', due: day(2), time: '', by: 'FX Teacher', ...x });
await HW('h1', 'c-1'); await HW('h2', 'c-2'); await HW('h3', 'c-1', { text: 'Write a paragraph about your weekend' }); await HW('ht', 'c-1', { kind: 'test', text: 'Unit 3 test' });

async function call(who, path, method = 'GET', body, headers = {}) {
  const r = await schoolAs(who, new Request('http://fx.test/api/school/' + path, { method, headers, body }));
  let j = null; try { j = await r.clone().json(); } catch {} return { s: r.status, j, r };
}
const up = (who, id, name, bytes = new Uint8Array([1, 2, 3])) => call(who, `me/homework/${id}/file`, 'POST', bytes, { 'x-file-name': encodeURIComponent(name) });
const check = (who, id, sid, s) => call(who, `teach/homework/${id}/check`, 'POST', JSON.stringify({ sid, s }), { 'content-type': 'application/json' });
const item = async id => (await loadHomework()).find(h => h.id === id);

// ---- the student uploads
let r = await up('u1', 'h1', 'страница 1.jpg');
ok(r.s === 200 && r.j.item.my.s === 'done' && r.j.item.my.auto && r.j.item.myFiles.length === 1, 'an upload marks the homework done at once');
const fid = r.j.item.myFiles[0].id, link = `homework-file/h1/fx-s1/${fid}`;
ok(!('files' in r.j.item) && !('checks' in r.j.item), 'the student gets only their own files and mark');
for (const [n, b, want] of [['x.html', undefined, 'type'], ['x.svg', undefined, 'type'], ['a.pdf', new Uint8Array(0), 'empty'], ['a.pdf', new Uint8Array(4 * 1024 * 1024 + 1), 'too-big']]) { r = await up('u1', 'h1', n, b); ok(r.j.error === want, `${n} refused: ${want}`); }
ok((await up('u1', 'h2', 'a.jpg')).s === 404, "another class's homework is refused");
ok((await up('u1', 'ht', 'a.jpg')).s === 404, 'a test date takes no files');
ok((await up('tch', 'h1', 'a.jpg')).s === 403 && (await up(null, 'h1', 'a.jpg')).s === 401, 'staff and signed-out visitors cannot upload');
await U.setJSON('u/dir/profile', ACC.dir);
// ---- who can open the file
for (const [w, want] of [['u1', 200], ['tch', 200], ['dir', 200], ['u2', 403], ['oth', 403], ['smm', 403], [null, 401]]) ok((await call(w, link)).s === want, `file opened by ${w || 'signed-out'}: ${want}`);
r = (await call('tch', link)).r; ok(r.headers.get('content-type') === 'image/jpeg' && r.headers.get('x-content-type-options') === 'nosniff' && new Uint8Array(await r.arrayBuffer()).length === 3, 'the teacher gets the same file back');
ok((await call('tch', 'teach/homework/c-1')).j.homework.find(h => h.id === 'h1').files['fx-s1'].length === 1, 'the teacher sees the file in the class list');
ok(!JSON.stringify((await call('oth', 'teach/homework/c-1')).j).includes(fid), "another class's teacher does not");
ok(!JSON.stringify((await call('u2', 'me')).j).includes(fid), "a classmate's account does not");
// ---- the teacher's mark wins
await check('tch', 'h1', 'fx-s1', 'part'); r = await up('u1', 'h1', 'b.pdf');
ok(r.j.item.my.s === 'part' && r.j.item.myFiles.length === 2, "a later upload keeps the teacher's mark");
ok((await call('u1', `me/homework/h1/file/${fid}`, 'DELETE')).s === 409, 'files stay once the teacher has marked the work');
// ---- take a file back
await call('u2', 'me/homework/h1/done', 'POST', '{}'); ok((await item('h1')).checks['fx-s2'].s === 'claimed', '“done on paper” still waits for the teacher');
r = await up('u2', 'h1', 'c.docx'); const f2 = r.j.item.myFiles[0].id; ok(r.j.item.my.s === 'done', 'uploading after that marks it done');
r = await call('u2', `me/homework/h1/file/${f2}`, 'DELETE'); ok(r.j.item.my.s === 'claimed' && !r.j.item.myFiles.length && !(await F.get(`h1/fx-s2/${f2}`)), 'removing the only file removes the automatic mark and the file');
// ---- everybody at once
await Promise.all([1, 2, 3, 4, 5].flatMap(i => [1, 2].map(n => up('u' + i, 'h3', `p${n}.jpg`))).concat(HW('h9', 'c-2')));
const h3 = await item('h3'); ok(Object.values(h3.files).length === 5 && Object.values(h3.files).every(f => f.length === 2) && await item('h9'), 'ten uploads and a new homework at the same moment: nothing lost');
const { activityOf } = await import('../../../netlify/lib/activity-score.mjs'); const a = await activityOf(kids[2], day(2).slice(0, 7)); ok(a.hw.done === 1 && a.hw.of === 1, 'handed-in homework counts in the activity score');
// ---- limits and deletion
for (let i = 0; i < 9; i++) r = await up('u3', 'h3', 'x.jpg'); ok(r.j.error === 'too-many' && (await item('h3')).files['fx-s3'].length === 10, 'ten files at most');
await call('tch', 'teach/homework/h3', 'DELETE'); ok(!(await F.list({ prefix: 'h3/' })).blobs.length && !(await item('h3')), 'deleting the homework deletes its files');

// ---- the Telegram bot
const { default: bot } = await import('../../../netlify/functions/telegram-background.mjs'), { tgSecret } = await import('../../../netlify/lib/bot-core.mjs');
await S.setJSON('bot/links', { u4: { chatId: 44, lang: 'en', at: '2026-01-01' } }); await S.set('bot/chat/44', 'u4'); await S.set('bot/skb/44', '2026-11-22');
let un = 1; const from = { id: 44, language_code: 'en' }, chat = { id: 44, type: 'private' }, secret = await tgSecret();
const push = u => bot(new Request('http://fx.test/x', { method: 'POST', headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': secret }, body: JSON.stringify({ update_id: un++, ...u }) }));
const msg = m => push({ message: { message_id: un, from, chat, ...m } }), tap = data => push({ callback_query: { id: 'q' + un, from, data, message: { message_id: 1, chat } } });
const said = async f => { const n = TG.length; await f(); return JSON.stringify(TG.slice(n)); };
let t = await said(() => msg({ text: '📝 Homework & tests' })); ok(t.includes('hs:o:h1') && !t.includes('hs:o:ht'), 'bot: the homework list has a Hand in button');
t = await said(() => tap('hs:o:h1')); ok(t.includes('Send photos'), 'bot: the button opens the hand-in');
t = await said(() => msg({ photo: [{ file_id: 'p1', file_size: 4 }] })); ok(t.includes('marked as done'), 'bot: a photo marks the homework done');
t = await said(() => Promise.all([1, 2, 3].map(() => msg({ media_group_id: 'g1', photo: [{ file_id: 'p', file_size: 4 }] })))); ok(t.split('marked as done').length === 2 && t.includes('4 files'), 'bot: an album of three pages is kept and answered once');
ok((await item('h1')).checks['fx-s4'].auto && (await item('h1')).files['fx-s4'].length === 4, 'bot: the files are on the homework');
t = await said(() => tap('hs:o:h2')); ok(t.includes('no longer open'), "bot: another class's homework is refused");
t = await said(() => msg({ text: '📎 Send receipt' })); const n0 = (await item('h1')).files['fx-s4'].length;
await msg({ photo: [{ file_id: 'r1', file_size: 4 }] }); ok((await item('h1')).files['fx-s4'].length === n0 && ((await S.get('receipts/list', { type: 'json' })) || []).length === 1, 'bot: after “Send receipt” a photo is a payment receipt again');
t = await said(() => msg({ text: '📝 Homework & tests' })); ok(t.includes('handed in'), 'bot: the list says handed in');
{ const { tellClass } = await import('../../../netlify/lib/hwsend.mjs'); t = await said(async () => tellClass((await S.get('classes', { type: 'json' }))[0], await item('h1'))); ok(t.includes('hs:o:h1'), 'bot: new homework arrives with a Hand in button'); }

// ---- the website
const { chromium } = createRequire(import.meta.url)('playwright'), DIST = new URL('../../../dist/', import.meta.url).pathname, SH = process.env.SHOTS; if (SH) mkdirSync(SH, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
await HW('h5', 'c-1', { text: 'Student’s Book p. 31: read the text and answer questions 1–6' });
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function open(who, hash, viewport) {
  const cx = await br.newContext({ viewport, isMobile: viewport.width < 600, serviceWorkers: 'block' }), p = await cx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await cx.route('**/*', async rt => {
    const q = rt.request(), u = new URL(q.url()); if (u.host !== 'fx.test') return rt.abort();
    if (u.pathname.startsWith('/api/school/')) { const b = q.postDataBuffer(), x = await schoolAs(who, new Request(q.url(), { method: q.method(), headers: q.headers(), body: b && b.length ? b : undefined })); return rt.fulfill({ status: x.status, headers: Object.fromEntries(x.headers), body: Buffer.from(await x.arrayBuffer()) }); }
    if (/^\/(api|\.netlify)\//.test(u.pathname)) return rt.fulfill({ status: 401, body: '{}' });
    try { const f = u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname; return rt.fulfill({ body: await readFile(join(DIST, f)), contentType: MIME[extname(f)] || 'application/octet-stream' }); } catch { return rt.fulfill({ status: 404, body: '' }); }
  });
  await p.goto('http://fx.test/me/' + hash); return p;
}
const phone = { width: 390, height: 844 };
{ const p = await open('u5', '#/', phone), row = p.locator('[data-hwmine="h5"]'); await row.waitFor({ timeout: 15000 });
  if (SH) await row.locator('xpath=ancestor::*[contains(@class,"box")]').first().screenshot({ path: SH + '/student-before.png' });
  const big = Buffer.from(await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 4000; c.height = 3000; const x = c.getContext('2d'); x.fillStyle = '#eee'; x.fillRect(0, 0, 4000, 3000); x.fillStyle = '#123'; x.font = '200px sans-serif'; x.fillText('My homework', 400, 900); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  await row.locator('input[type=file]').setInputFiles([{ name: 'page 1.png', mimeType: 'image/png', buffer: big }, { name: 'answers.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') }]);
  await row.getByText('Done: handed in').waitFor({ timeout: 15000 }); const f = (await item('h5')).files['fx-s5'];
  ok(f.length === 2 && f[0].name === 'page 1.jpg' && f[0].size < 1e6, 'website: a photo and a PDF go up, the photo made smaller, and the row says done');
  if (SH) await row.locator('xpath=ancestor::*[contains(@class,"box")]').first().screenshot({ path: SH + '/student-after.png' });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'website: the student page fits the phone'); ok(!p.errs.length, 'website: no page errors (student) ' + p.errs); }
for (const [n, v] of [['desktop', { width: 1280, height: 900 }], ['phone', phone]]) { const p = await open('tch', '#/class/c-1', v), row = p.locator('[data-hwrow="h5"]'); await row.waitFor({ timeout: 15000 });
  await row.locator('.hwckb').click(); ok((await row.locator('.hwckb').innerText()).includes('1 handed in') && await row.locator('.hwfile a').count() === 2 && await row.locator('.hwcko.done.on').count() === 1, `website: the teacher sees the files and the done mark (${n})`);
  if (SH) await row.screenshot({ path: `${SH}/teacher-${n}.png` });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && !p.errs.length, `website: the teacher page fits, no errors (${n}) ` + p.errs); }
await br.close(); await srv.stop();
console.log(`${pass} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
