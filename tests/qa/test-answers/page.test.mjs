// The Test Centre page in a browser, with the real tests function behind it. Run after a build.
// PLAYWRIGHT=… CHROME=… node --import ./tests/qa/test-answers/register.mjs tests/qa/test-answers/page.test.mjs [folder for screenshots]
import { createServer } from 'node:http'; import { readFileSync } from 'node:fs';
import { CODE, read, uid, call } from './fixture.mjs';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
console.error = () => {};
let pass = 0, fail = 0; const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL', m, x || ''); } };
const root = new URL('../../../dist', import.meta.url).pathname, TYPE = { js: 'text/javascript', css: 'text/css', html: 'text/html', webp: 'image/webp', png: 'image/png' };
let as = null;
const srv = createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname.startsWith('/api/tests/')) { let b = ''; for await (const c of q) b += c; const x = await call(as, u.pathname.slice(11), q.method === 'POST' ? JSON.parse(b) : undefined); r.writeHead(x.s, { 'content-type': 'application/json' }); return r.end(x.t); }
  if (u.pathname === '/api/school/me') { const p = as && read('ielts', `u/fx-${as}/profile`); r.writeHead(p ? 200 : 401, { 'content-type': 'application/json' }); return r.end(JSON.stringify(p ? { profile: p } : {})); }
  try { const f = root + (u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname), t = readFileSync(f); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); r.end(t); } catch { r.writeHead(404); r.end('{}'); }
}).listen(0); await new Promise(z => srv.once('listening', z));
const base = `http://127.0.0.1:${srv.address().port}`, br = await chromium.launch({ executablePath: process.env.CHROME || undefined }), shots = process.argv[2];
async function take(who, answers) {
  as = who; const cx = await br.newContext({ viewport: { width: 390, height: 844 } }), p = await cx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(`${base}/tests/#/t/${CODE}`); await p.waitForSelector('#sub');
  ok(await p.locator('#clock').isVisible(), `${who}: the clock runs as before`);
  if (await p.locator('#nm').count()) await p.fill('#nm', 'FX Visitor');
  for (const [s, i, k] of answers) await p.check(`input[data-s="${s}"][data-q="${i}"][value="${k}"]`);
  await p.fill('#wr', 'some made up words for the writing task here'); await p.click('#sub'); if (await p.locator('.score').count() === 0 && await p.locator('#sub').isEnabled()) await p.click('#sub');
  await p.waitForSelector('.score'); if (shots) await p.screenshot({ path: `${shots}/${who || 'visitor'}.png`, fullPage: true });
  return { p, errs, text: await p.innerText('#view'), right: await p.locator('label.right').count(), wrong: await p.locator('label.wrong').count(), cx };
}
{ const r = await take(null, [[0, 0, 0], [0, 1, 3]]); ok(/8 \/ 15/.test(r.text), 'visitor: sees the score', r.text); ok(/Your writing/i.test(r.text), 'visitor: sees the marking of their writing'); ok(!r.right && !r.wrong && !/FXWHY|FXADVICE|beta2/.test(r.text), 'visitor: no answers', r.text);
  ok(await r.p.locator('#noKey').isVisible(), 'visitor: is told why'); ok(!r.errs.length, 'visitor: no page errors', r.errs); await r.cx.close(); }
{ const r = await take('student', [[0, 0, 0], [0, 1, 3]]); ok(r.right === 2 && r.wrong === 1, 'student: marks on the two answered questions', [r.right, r.wrong]); ok((r.text.match(/Not answered\./g) || []).length === 3, 'student: three questions say "Not answered"', r.text);
  ok(/FXADVICE/.test(r.text) && /FXWHY2/.test(r.text) && !/FXWHY3/.test(r.text) && !await r.p.locator('#noKey').count(), 'student: advice and own explanations'); ok(!r.errs.length, 'student: no page errors', r.errs);
  const rid = read('tests', 'u/fx-student').taken[0].rid, t = as = 'teacher', p = await r.cx.newPage(); await p.goto(`${base}/tests/#/key/${CODE}`); await p.waitForSelector('label.right'); ok(await p.locator('label.right').count() === 5, 'teacher: the whole key'); await p.close();
  const p2 = await r.cx.newPage(); await p2.goto(`${base}/tests/#/r/${CODE}/${rid}`); await p2.waitForSelector('label.right'); ok(await p2.locator('label.right').count() === 5, 'teacher: a student result with the whole key');
  const p3 = await r.cx.newPage(); await p3.goto(`${base}/tests/#/results/${CODE}`); await p3.waitForSelector('table.res'); ok(/FX Student/.test(await p3.innerText('table.res')) && /FX Visitor/.test(await p3.innerText('table.res')), 'teacher: the results table'); await r.cx.close(); }
{ const r = await take('teacher', []); ok(r.right === 5, 'teacher: trying the test shows the whole key', r.right); await r.cx.close(); }
await br.close(); srv.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
