/* What the question bank costs to load, and what happens without internet. Closed copy of the site, no live data.
     node scripts/build.mjs && PLAYWRIGHT=… CHROME=… node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/question-bank/load.test.mjs */
import fs from 'node:fs';
import { serve, browser } from '../games/server.mjs';
const DIST = new URL('../../../dist/', import.meta.url), read = f => fs.readFileSync(new URL(f, DIST)), S = await serve(), B = await browser(); let bad = 0;
const ok = (c, m, x) => { console.log((c ? '  ok   ' : '  FAIL ') + m + (c || x === undefined ? '' : ': ' + JSON.stringify(x))); if (!c) bad++; };
const sleep = ms => new Promise(r => setTimeout(r, ms)), until = async (f, ms = 15000) => { for (const t = Date.now(); ;) { const v = await f().catch(() => 0); if (v || Date.now() - t > ms) return v; await sleep(50); } };
const BANK = /\/live\/bank\/\w+\.json/;
async function open(path, o = {}) {
  const c = await B.newContext({ viewport: o.phone === false ? { width: 1280, height: 900 } : { width: 390, height: 844 } }); c.setDefaultTimeout(9000); if (o.who) await c.addCookies([{ name: 'fx', value: o.who, url: S.url }]);
  const p = await c.newPage(); p.got = []; p.on('request', r => p.got.push(new URL(r.url()).pathname)); await p.goto(S.url + path); return p;
}
const banks = p => p.got.filter(u => BANK.test(u));

console.log('The start of the app');
const app = ['app/index.html', ...['business', 'general', 'ielts', 'kids', 'lingo'].map(d => `app/${d}/index.html`)], packs = fs.readdirSync(new URL('app/_v/', DIST));
ok(packs.length > 10, `the app starts from compressed packs (${packs.length} files)`);
ok(app.every(f => !/live\/bank|select\.js|quick\.js/.test(read(f))), 'the six app pages do not name the question bank');
const zlib = await import('node:zlib'), plain = b => { for (const f of [zlib.gunzipSync, zlib.brotliDecompressSync, zlib.inflateRawSync, zlib.inflateSync]) try { return f(b); } catch (e) {} return null; };
{ const words = ['b1-g-0157', 'starters-v-0070', 'ielts-r-0012'], open = packs.map(f => plain(read('app/_v/' + f))); ok(open.every(Boolean) && open.every(t => !words.some(w => t.includes(w))), 'no pack holds a question of the bank', packs.filter((f, i) => !open[i]).slice(0, 3)); }
ok(!/bank/.test(/const CORE = \[[^\]]*\]/.exec(String(read('sw.js')))[0]), 'the offline copy does not fetch it in advance');
for (const path of ['/app/', '/app/kids/', '/live/', '/play/', '/a/if-kart/']) { const p = await open(path); await sleep(1800); ok(!banks(p).length, `${path} opens without a question file`, banks(p)); await p.context().close(); }

console.log('A game');
{ const p = await open('/live/host/', { who: 'teacher', phone: false }); await p.waitForSelector('#src'); await p.click('#src [data-v="gen"]'); await p.click('#glv [data-v="Movers"]'); await until(async () => /at this level/.test(await p.innerText('#qcount')));
  const got = banks(p), files = [...new Set(got)]; ok(got.length === files.length && files.includes('/live/bank/movers.json') && files.length <= 2, 'the teacher’s screen loads one file for a chosen level, once', got);
  const big = Math.max(...['a0', 'a1', 'a2', 'b1', 'b2', 'c1', 'c2', 'starters', 'movers', 'flyers', 'ielts'].map(l => zlib.gzipSync(read(`live/bank/${l}.json`)).length)); ok(big < 32000, `the largest level is ${Math.round(big / 1000)} KB compressed`); await p.context().close(); }
{ const p = await open('/live/host/', { who: 'teacher', phone: false }); await p.waitForSelector('#src'); await p.click('#src [data-v="gen"]'); const wait = { b2: 1500, a1: 700, c1: 100 };
  await p.route('**/live/bank/*.json*', async r => { await sleep(wait[/bank\/(\w+)\.json/.exec(r.request().url())[1]] || 0); await r.continue().catch(() => 0); });
  for (const [first, then] of [['B2', 'A1'], ['A1', 'C1']]) { await p.reload(); await p.waitForSelector('#src'); await p.click('#src [data-v="gen"]'); await p.click(`#glv [data-v="${first}"]`); await p.click(`#glv [data-v="${then}"]`); await sleep(2200); await p.click('#mode [data-v="classic"]'); await p.click('#go'); await p.waitForSelector('#begin');
    const l = await p.evaluate(() => [...new Set(Object.values(localStorage).flatMap(v => { try { return (JSON.parse(v).qs || []).map(q => q.l); } catch (e) { return []; } }))]); ok(l.length === 1 && l[0] === then, `slow internet, the teacher changes ${first} to ${then} while it loads: the game has ${then} questions only`, l); }
  await p.context().close(); }
const play = async (p, n) => { let i = 0; for (; i < n; i++) { await p.waitForSelector('.opt'); await p.click('.opt'); await p.click('#nx'); } return i; }, start = async (p, l) => { await p.waitForSelector('#glv'); await p.click(`#glv [data-v="${l}"]`); await p.click('#pgo'); };
{ const p = await open('/live/?practice'); await start(p, 'Flyers'); await p.waitForSelector('.opt'); ok(banks(p).length === 1, 'Practise English loads one file', banks(p)); await p.context().setOffline(true); ok(await play(p, 9) === 9, 'the internet goes away in the middle: the questions go on'); await p.context().close(); }

console.log('Without internet');
{ const p = await open('/live/?practice'); await p.evaluate(() => navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready)); await until(() => p.evaluate(() => !!navigator.serviceWorker.controller));
  await p.reload(); await start(p, 'IELTS'); await p.waitForSelector('.opt'); await sleep(1200); await p.context().setOffline(true); await p.goto(S.url + '/live/?practice'); await start(p, 'IELTS');
  ok(await until(async () => await p.locator('.opt').count() > 1), 'a level used once can be practised again without internet'); await play(p, 5);
  const saved = await p.evaluate(async () => { const out = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) if (/live\/bank\/\w+\.json/.test(r.url)) out.push(new URL(r.url).pathname); return out; }); ok(saved.length === 1 && saved[0].endsWith('ielts.json'), 'only that level is kept on the phone', saved); await p.context().close(); }
{ const p = await open('/live/?practice'); await p.route('**/live/bank/*.json*', r => r.abort()); await start(p, 'B1'); ok(await until(async () => await p.locator('.opt').count() > 1), 'the question file cannot be loaded: the older lists are used'); await p.context().close(); }
{ const p = await open('/live/?practice'); await p.route('**/live/bank/*.json*', r => r.abort()); await p.route('**/live/banks.json*', r => r.abort()); await start(p, 'B1'); ok(await until(async () => /Check your internet/.test(await p.innerText('body'))) && await p.locator('#pgo').isEnabled(), 'nothing can be loaded: a message, and the button works again');
  await p.unroute('**/live/bank/*.json*'); await p.click('#pgo'); ok(await until(async () => await p.locator('.opt').count() > 1), 'and the next press starts the game'); await p.context().close(); }
await B.close(); S.close(); console.log(bad ? `\n${bad} FAILED` : '\nAll checks passed'); process.exit(bad ? 1 : 0);
