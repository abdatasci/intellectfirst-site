/* The saved recordings through the director's own upload page, /me/media-up.html?b=games, on made-up storage:
     VOICES=<folder with a/if-world/voice/ …> PLAYWRIGHT=… CHROME=… node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/games/upload.test.mjs */
import { serve, browser } from './server.mjs'; import { readFileSync } from 'node:fs'; import { join } from 'node:path';
const S = await serve(), B = await browser(); let bad = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) bad++; }, PAGES = ['a/if-world', 'a/kids-quest/town', 'a/word-tiles/isles', 'a/mind-lab/museum', 'a/if-kart/rally'];
const list = p => fetch(S.url + '/' + p + '/voice/index.json').then(r => r.status), go = async who => { const c = await B.newContext(); if (who) await c.addCookies([{ name: 'fx', value: who, url: S.url }]); const p = await c.newPage(); await p.goto(S.url + '/me/media-up.html?b=games'); await p.setInputFiles('#dir', process.env.VOICES); await p.waitForFunction(() => /done|error/.test(window.__up.state), null, { timeout: 90000 }); const r = await p.evaluate(() => window.__up); await c.close(); return r; };
ok((await Promise.all(PAGES.map(list))).every(s => s === 404), 'before the upload every game is told there are no recordings');
for (const who of ['', 'student', 'teacher']) { const r = await go(who); ok(r.state === 'error' && !r.sent, (who || 'a visitor') + ' cannot upload: ' + r.errors[0]); }
const r = await go('director'); ok(r.state === 'done' && r.sent === 34 && !r.missing.length, `the director’s sign-in sends ${r.sent} packs, ${r.missing.length} missing ${r.errors}`);
ok((await Promise.all(PAGES.map(list))).every(s => s === 200), 'after it all five games find their recordings');
const again = await go('director'); ok(again.state === 'done' && again.sent === 0, 'a second time nothing is sent twice');
let lines = 0, same = 0; for (const p of PAGES) { const { lines: L } = await (await fetch(S.url + '/' + p + '/voice/index.json')).json(); lines += Object.keys(L).length; for (const f of new Set(Object.values(L).map(l => l[0]))) if (Buffer.from(await (await fetch(S.url + '/' + p + '/voice/' + f)).arrayBuffer()).equals(readFileSync(join(process.env.VOICES, p, 'voice', f)))) same++; }
ok(lines === 670 && same === 34, `${lines} lines in ${same} packs come back exactly as they were recorded`);
ok((await fetch(S.url + '/a/if-world/voice/aaaaaaaaaa.mp3')).status === 404, 'nothing outside the list can be read'); ok(!S.calls.some(c => c.startsWith('/api/voice')), 'no voice was made and no credit used');
await B.close(); S.close(); console.log(bad ? bad + ' problem(s)' : 'all good'); process.exit(bad ? 1 : 0);
