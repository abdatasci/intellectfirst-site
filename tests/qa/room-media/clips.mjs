// All coursebook clips of English File Intermediate: chosen as a folder on the upload page, stored, and played in every lesson room.
// Local only, made-up people, stand-in clips with the real file names.
//   DIR=<folder with "Video 3" and "Video-1"> CLASH=<folder with one name twice, different content> (other variables: see play.mjs)
import { createHash } from 'node:crypto'; import { readFile, readdir, writeFile } from 'node:fs/promises';
const { chromium } = await import(process.env.PLAYWRIGHT + '/index.mjs'); process.env.PORT = process.env.PORT || '8852'; process.env.NOCLIP = '1';
const S = await import('./serve.mjs'), PORT = process.env.PORT, SHOTS = process.env.SHOTS, DIR = process.env.DIR;
let pass = 0, fail = 0; const ok = (c, m, x = '') => { c ? pass++ : fail++; console.log(c ? 'ok  ' : 'FAIL', m, x); }, wait = ms => new Promise(r => setTimeout(r, ms));
const sha = b => createHash('sha256').update(b).digest('hex'), b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const maps = {}; for (const d of S.B1) maps[d] = JSON.parse(await readFile(new URL(`../../../lessons/${d}/audio.json`, import.meta.url), 'utf8'))['*'] || [];
const names = Object.values(maps).flat().map(a => a.f.split('/').pop()), disk = {}; for (const sub of await readdir(DIR)) for (const f of await readdir(DIR + '/' + sub)) (disk[f] = disk[f] || []).push(DIR + '/' + sub + '/' + f);
ok(names.length === new Set(names).size && names.every(n => disk[n]) && Object.keys(disk).every(n => names.includes(n)), 'every file name of the folder is linked once', names.length);
const upload = async (who, dir) => { const c = await b.newContext(), p = await c.newPage(), puts = []; p.on('request', r => { if (r.method() === 'PUT') puts.push(new URL(r.url()).pathname + new URL(r.url()).search); }); await p.goto(`http://${who}.localhost:${PORT}/me/media-up.html?b=ef-b1`); await p.setInputFiles('#dir', dir); await p.waitForFunction(() => /done|error/.test(window.__up.state), null, { timeout: 240000 }); const u = await p.evaluate(() => window.__up), log = await p.textContent('#log'); if (SHOTS) await p.screenshot({ path: `${SHOTS}/up-${who}.png` }); await c.close(); return { u, log, puts: puts.filter(x => /\.mp4/.test(x)) }; };
if (process.env.CLASH) { const r = await upload('director', process.env.CLASH); ok(r.u.video.clash.length === 1 && !r.puts.length, 'one name with two different contents is reported and not sent', r.u.video.clash.join()); }
const t = await upload('emma', DIR); ok(t.u.state === 'error', 'a teacher cannot upload', t.u.errors.join());
const one = await upload('director', DIR); ok(one.u.state === 'done' && one.u.video.sent.length === names.length && !one.u.video.bad.length, 'the director sends every clip once', JSON.stringify({ sent: one.u.video.sent.length, copies: one.u.video.copies }));
ok(new Set(one.puts).size === one.puts.length, 'no piece is sent twice', one.puts.length);
const two = await upload('director', DIR); ok(two.u.video.sent.length === 0 && two.u.video.there.length === names.length && !two.puts.length, 'a second try sends nothing', two.u.video.there.length);
const get = async (who, key) => { let out = [], at = 0, size = 1; while (at < size) { const r = await S.media(who, key, `bytes=${at}-`); if (r.status !== 206) return r.status; size = +r.headers.get('content-range').split('/')[1]; const x = Buffer.from(await r.arrayBuffer()); out.push(x); at += x.length; } return sha(Buffer.concat(out)); };
let same = 0; for (const n of names) if (await get('maya', 'ef/b1/' + n) === sha(await readFile(disk[n][0]))) same++; ok(same === names.length, 'a student of the class gets every file back unchanged', same);
let shut = 0; for (const n of names) if (await get('outsider', 'ef/b1/' + n) === 403 && await get(null, 'ef/b1/' + n) === 401) shut++; ok(shut === names.length, 'outsiders and visitors get none', shut);
if (process.env.PLAY) {
  const open = async (who, d, o) => { const c = await b.newContext({ locale: 'en-GB', ...o }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(`http://${who}.localhost:${PORT}/me/#/room/${S.CLASS}/${d}`); await p.waitForSelector('.rm-join', { timeout: 20000 }); await wait(500); await p.click('.rm-join'); await p.waitForSelector('#pst .ptools', { timeout: 15000, state: 'attached' }); await wait(800); return p; };
  const st = p => p.evaluate(() => { const v = document.querySelector('#pst .paud:not([hidden]) video'); return v ? { f: v.src.split('/').pop().split('?')[0], t: v.currentTime, w: v.videoWidth } : null; });
  const until = async (p, f) => { for (let i = 0; i < 25; i++) { const x = await st(p); if (x && x.f === f && x.w && x.t > 0.2) return true; await wait(200); } return false; };
  for (const d of S.B1.filter((x, i) => i % 2 === +process.env.PLAY)) {
    if (process.env.ONLY && d !== process.env.ONLY) continue; const L = maps[d], T = await open('emma', d, { viewport: { width: 1366, height: 800 } }); if (!L.length) { ok(!await T.locator('[data-vids]').count(), d + ': no clip, no Videos button'); await T.context().close(); continue; }
    const M = await open('maya', d, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); let good = 0, bad = [];
    for (const a of L) { const f = a.f.split('/').pop(), B = T.locator('[data-vids]'), btn = await B.count() ? B : T.locator('[data-aud]'); await T.evaluate(() => document.querySelector('.paud:not([hidden]) [data-x]')?.click()); await btn.click(); const row = T.locator('.paud-pick button', { hasText: a.l }); if (await row.count()) { if (SHOTS && d === 'ef-b1-2b' && a === L[0]) await T.screenshot({ path: SHOTS + '/list.png' }); await row.first().click(); } else if (L.length > 1 && !(await st(T))) { await T.locator('[data-aud]').click(); }
      (await until(T, f) && await until(M, f)) ? good++ : bad.push(f); }
    ok(good === L.length, `${d}: every clip plays for teacher and student`, good + '/' + L.length + ' ' + bad.join()); await T.keyboard.press('Escape'); await T.evaluate(() => { document.activeElement?.blur(); document.querySelector('#pn').click(); });
    await wait(200); for (let i = 0; i < 60 && await st(T); i++) { await T.evaluate(() => document.querySelector('#pn').click()); await wait(150); } await wait(700); ok(!await st(T) && !await st(M), d + ': turning the page closes the clip'); ok(!T.errs.length && !M.errs.length, d + ': no script errors', T.errs.concat(M.errs).join(' | ').slice(0, 200)); await T.context().close(); await M.context().close();
  }
}
await b.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
