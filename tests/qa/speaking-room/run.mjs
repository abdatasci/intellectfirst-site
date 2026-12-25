// Booked speaking sessions (/online/speak/): booking, the room pass and a real browser-to-browser call between a teacher and a
// student. The real netlify/functions/online-api.mjs runs in this process with in-memory data; the live connection (Ably) is a
// small stand-in that keeps to the rights written in the pass. Everyone is made up ("FX") and nothing leaves this machine.
//   npm install && node scripts/build.mjs
//   CHROME=/path/chromium node --import ./tests/qa/speaking-room/register.mjs tests/qa/speaking-room/run.mjs
import { createRequire } from 'node:module';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)('playwright');
const OUT = []; globalThis.fetch = async u => { OUT.push(String(u)); return new Response('{"ok":true,"result":{}}', { headers: { 'content-type': 'application/json' } }); };
process.env.ABLY_API_KEY = 'fx.key:secret'; for (const k of ['JAAS_APP_ID', 'JAAS_KID', 'JAAS_PRIVATE_KEY', 'TURN_SECRET']) delete process.env[k];

const B = globalThis.__B = {}, store = n => (B[n] = B[n] || new Map());
const put = (n, k, v) => store(n).set(k, JSON.stringify(v)), get = (n, k) => JSON.parse(store(n).get(k) ?? 'null');
const H = 3600e3, later = d => new Date(Date.now() + d).toISOString();
put('ielts', 'u/fx-teacher/profile', { role: 'teacher', teacherId: 't-aitach', name: 'FX Teacher' });
put('ielts', 'u/fx-staff/profile', { role: 'teacher', teacherId: 't-other', name: 'FX Other Teacher' });
for (const s of ['fx-student', 'fx-other']) put('ielts', `u/${s}/profile`, { role: 'student', name: s === 'fx-student' ? 'FX Student' : 'FX Stranger', paidUntil: later(20 * 24 * H), appLevel: 'B1', onlinePlan: { plan: 'speak4', kind: 'speak', credits: 120, teacher: 'fx-teacher' } });
const { default: online } = await import('../../../netlify/functions/online-api.mjs');
const BASE = 'https://fx.test', DIST = new URL('../../../dist/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? '✓ ' : '✗ ') + m); };
const call = (uid, req) => { globalThis.__USER = uid ? { id: uid, email: uid + '@example.invalid' } : null; return online(req); };
const api = async (uid, path, body) => { const r = await call(uid, new Request(BASE + '/api/online/' + path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) })); return { s: r.status, j: await r.json().catch(() => null) }; };
const move = (id, ms) => put('online', 'sessions', get('online', 'sessions').map(x => x.id === id ? { ...x, at: later(ms) } : x));
async function booked(at = 5 * H) {
  await api('fx-teacher', 'speak/slots', { add: [later(at)] });
  const mine = (await api('fx-student', 'speak')).j.slots, r = await api('fx-student', 'speak/book', { slot: mine[mine.length - 1].id, mins: 30, deck: 'ge-b1/u1' }); return r.j.session.id;
}

// ---- booking and the room pass
ok((await api('fx-staff', 'speak/slots', { add: [later(5 * H)] })).s === 403, 'a teacher who does not teach online cannot open times');
ok((await api('fx-student', 'speak/slots', { add: [later(5 * H)] })).s === 403, 'a student cannot open times');
const S1 = await booked();
ok(!!S1 && get('ielts', 'u/fx-student/profile').onlinePlan.credits === 90, 'a time is opened, booked, and 30 minutes come off the plan');
ok((await api('fx-student', 'speak/room/' + S1)).s === 425, 'the room is closed 5 hours before');
move(S1, 11 * 60e3); ok((await api('fx-student', 'speak/room/' + S1)).s === 425, 'still closed 11 minutes before');
move(S1, 5 * 60e3);
const rt = await api('fx-teacher', 'speak/room/' + S1), rs = await api('fx-student', 'speak/room/' + S1), cap = r => JSON.parse(r.j.token.capability), ch = 'live:speak:' + S1;
ok(rt.s === 200 && rs.s === 200 && rt.j.teacher && !rs.j.teacher && rt.j.channel === ch && !('video' in rs.j), 'both may enter 5 minutes before, with no 8x8 call');
ok(cap(rt)[ch].includes('publish') && !cap(rs)[ch].includes('publish') && cap(rs)[ch].includes('subscribe'), 'only the teacher may move the slides');
ok([rt, rs].every(r => Object.keys(cap(r)).every(k => k.startsWith(ch))), 'the pass opens this one session only');
ok(/^teach-/.test(rt.j.token.clientId) && /^stu-/.test(rs.j.token.clientId) && rs.j.rtc.iceServers.length > 0, 'the pass says who the teacher is, and the call settings come with it');
ok((await api('fx-other', 'speak/room/' + S1)).s === 403 && (await api('fx-staff', 'speak/room/' + S1)).s === 403 && (await api(null, 'speak/room/' + S1)).s === 401, 'another student, another teacher and a visitor are refused');
move(S1, -61 * 60e3); ok((await api('fx-student', 'speak/room/' + S1)).s === 425, 'closed an hour after the start'); move(S1, 5 * 60e3);
const S0 = await booked(9 * H); await api('fx-student', 'speak/cancel/' + S0, {}); move(S0, 60e3);
ok((await api('fx-student', 'speak/room/' + S0)).s === 409, 'a cancelled session has no room');
const key = process.env.ABLY_API_KEY; delete process.env.ABLY_API_KEY; ok((await api('fx-student', 'speak/room/' + S1)).s === 503, 'no live connection key: a clear refusal'); process.env.ABLY_API_KEY = key;

const before = JSON.stringify([...Object.entries(B)].map(([k, m]) => [k, [...m]])), tr = await api('fx-teacher', 'speak/room/test');
ok(tr.s === 200 && tr.j.test && tr.j.channel === 'live:speak:test-fx-teacher' && JSON.stringify([...Object.entries(B)].map(([k, m]) => [k, [...m]])) === before, 'a teacher can open a test room of their own, and nothing is saved');
ok((await api('fx-student', 'speak/room/test')).s === 403 && !(await api('fx-student', 'speak')).j.tryRoom, 'students have no test room');

// ---- the call, in two separate browsers' worth of storage
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const pages = new Set(), asked = [];
const ABLY = `window.Ably={Realtime:function(o){var st='connecting',subs=[],me=this,tok,on=[];this.connection={get state(){return st},on:function(f){on.push(f)}};
  o.authCallback({},function(e,t){if(e||!t){st='failed';return}tok=t;st='connected'});
  window.__hub=function(m){if(m.token===undefined&&st==='connected')subs.forEach(function(s){if(s.c===m.c&&s.n===m.n&&!(m.src===window.__src))s.f({name:m.n,data:m.d,clientId:m.id})})};
  function can(c,r){return (JSON.parse(tok.capability)[c]||[]).indexOf(r)>=0}
  this.channels={get:function(c){return{publish:function(n,d){if(st!=='connected')return Promise.reject(new Error('offline'));if(!can(c,'publish')){window.__denied=(window.__denied||0)+1;return Promise.reject(new Error('not permitted'))}return window.__send({c:c,n:n,d:JSON.parse(JSON.stringify(d||{})),id:tok.clientId,src:window.__src})},
    subscribe:function(n,f){if(!can(c,'subscribe'))return Promise.reject(new Error('no'));subs.push({c:c,n:n,f:f});return Promise.resolve()},unsubscribe:function(n,f){subs=subs.filter(function(s){return s.f!==f})}}}};
  this.close=function(){st='closed'}}};window.__src=Math.random().toString(36);`;
async function open(uid, w = 1280, h = 800, init, lang = 'en', storageState) {
  const c = await browser.newContext({ storageState, viewport: { width: w, height: h }, isMobile: w < 600, hasTouch: w < 600, permissions: ['camera', 'microphone'], locale: 'en-GB', timezoneId: 'Asia/Qostanay' });
  await c.addInitScript(l => { try { localStorage.setItem('if.lang', l); } catch (e) {} }, lang); if (init) await c.addInitScript(init);
  await c.route('**/*', async route => { const q = route.request(), u = new URL(q.url());
    if (u.origin !== BASE) { asked.push(u.host); return route.abort(); }
    if (u.pathname === '/live/vendor/ably.min.js') return route.fulfill({ contentType: 'text/javascript', body: ABLY });
    if (u.pathname.startsWith('/api/')) { const r = await call(uid, new Request(q.url(), { method: q.method(), headers: { 'content-type': 'application/json' }, body: q.method() === 'GET' ? undefined : q.postData() })); return route.fulfill({ status: r.status, contentType: 'application/json', body: await r.text() }); }
    let f = join(DIST, u.pathname); try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); return route.fulfill({ contentType: TYPES[extname(f)] || 'application/octet-stream', body: await readFile(f) }); } catch { return route.fulfill({ status: 404, body: '' }); } });
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); pages.add(p); p.on('close', () => pages.delete(p));
  await p.exposeFunction('__send', m => { for (const x of pages) x.evaluate(m => window.__hub && window.__hub(m), m).catch(() => {}); });
  await p.goto(BASE + '/online/speak/'); await p.waitForSelector('[data-join]'); return p;
}
const until = async (p, f, a, ms = 15000) => { try { await p.waitForFunction(f, a, { timeout: ms }); return true; } catch { return false; } };
const both = p => until(p, () => { const v = [...document.querySelectorAll('.ifc-tile video')]; return v.length === 2 && v.every(x => x.videoWidth > 0 && x.currentTime > 0); });
const slide = p => p.textContent('#pg'), joinBtn = async p => { await p.click(`[data-join="${S1}"]`); await p.waitForSelector('.room #vst', { state: 'attached' }); }, SHOT = process.env.SHOTS;

const T = await open('fx-teacher'); await joinBtn(T);
ok(await until(T, () => /Waiting for the student/.test(document.querySelector('#vst').textContent), null, 8000), 'the teacher alone sees "Waiting for the student"');
await T.click('#nx'); await T.click('#nx');
const P = await open('fx-student'); await joinBtn(P);
ok(await both(T) && await both(P), 'teacher and student see each other with moving pictures');
ok(await until(P, () => { const v = document.querySelector('.ifc-tile:not(.me) video'); return v && v.srcObject && v.srcObject.getAudioTracks().some(t => t.readyState === 'live') && !v.muted; }), 'the sound arrives too');
ok(await until(P, () => document.querySelector('#vst').hidden), 'the waiting message goes away');
ok(await until(P, () => /^3 \//.test(document.querySelector('#pg').textContent)), 'a student who joins later lands on the teacher\'s slide');
await T.click('#nx'); ok(await until(P, () => /^4 \//.test(document.querySelector('#pg').textContent)), 'the student\'s slide follows the teacher');
await P.click('#pv'); await P.waitForTimeout(400); ok(/^4 \//.test(await slide(T)) && !(await P.evaluate(() => window.__denied)), 'a student looking back does not move the teacher\'s slide');
await P.click('#mic'); ok(await P.getAttribute('#mic', 'aria-pressed') === 'false' && await until(T, () => document.querySelector('.ifc-tile:not(.me)').classList.contains('micoff')), 'microphone off shows on both sides');
await P.click('#cam'); ok(await until(T, () => document.querySelector('.ifc-tile:not(.me)').classList.contains('camoff')), 'camera off shows on both sides'); await P.click('#cam'); await P.click('#mic');
if (SHOT) { await T.waitForTimeout(500); await T.screenshot({ path: SHOT + '/teacher.png' }); await P.screenshot({ path: SHOT + '/student.png' }); }
await P.click('#rec'); await P.waitForTimeout(300); ok(await both(P) && await both(T), 'Reconnect brings the call back');
await P.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await P.waitForTimeout(400); await P.context().close(); ok(await until(T, () => /Waiting for the student/.test(document.querySelector('#vst').textContent)), 'the student closes the page: the teacher is told');

const M = await open('fx-student', 390, 844, undefined, 'ru'); await joinBtn(M);
ok(await both(M) && await both(T), 'the student comes back on a phone (a browser of phone size)');
ok(await until(M, () => /^4 \//.test(document.querySelector('#pg').textContent)), 'and is on the right slide again');
ok(await M.evaluate(() => /Микрофон/.test(document.querySelector('#mic').textContent)), 'the buttons are in Russian for a Russian page');
ok(await M.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.room button')].filter(b => b.offsetWidth && !b.hidden).every(b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; })), 'on a phone every button is on the screen');
ok(await M.evaluate(() => document.querySelector('.slide').getBoundingClientRect().height > 200), 'and the slide has room');
if (SHOT) await M.screenshot({ path: SHOT + '/phone.png' });
await M.click('#lv'); ok(await until(M, () => !document.querySelector('.room')), 'Leave closes the room');

const N = await open('fx-student', 1024, 768, () => { navigator.mediaDevices.getUserMedia = async () => { throw Object.assign(new Error('no'), { name: 'NotAllowedError' }); }; }); await joinBtn(N);
ok(await until(N, () => { const v = document.querySelector('.ifc-tile:not(.me) video'); return v && v.videoWidth > 0; }), 'a student who refuses the camera and microphone still sees the teacher');
ok(await until(N, () => /microphone is not available/i.test(document.body.textContent), null, 3000), 'and is told the microphone is off');
await N.click('#lv'); await N.context().close();
await T.click('#fb'); await T.fill('#f1', 'Clear answers'); await T.fill('#f2', 'Past tense'); await T.fill('#f3', 'rebook'); await T.click('#fs');
ok(await until(T, () => !document.querySelector('.room')) && get('online', 'sessions').find(x => x.id === S1).status === 'done' && get('online', 'sessions').find(x => x.id === S1).feedback.good === 'Clear answers', 'Finish & feedback saves the feedback and closes the room');

// ---- the student's phone dies in the middle: no goodbye, then the same student comes back
move(S1, 60e3); put('online', 'sessions', get('online', 'sessions').map(x => x.id === S1 ? { ...x, status: 'booked' } : x));
await T.reload(); await T.waitForSelector('[data-join]'); await joinBtn(T); const D1 = await open('fx-student'); await joinBtn(D1); await both(T);
const kept = await D1.context().storageState(); await D1.evaluate(() => { window.__send = () => Promise.resolve(); }); await D1.context().close();
ok(await until(T, () => /again/.test(document.querySelector('#vst').textContent), null, 15000), 'a lost student: the teacher sees "Connecting again"');
const D2 = await open('fx-student', 1280, 800, undefined, 'en', kept); await joinBtn(D2);
ok(await both(D2) && await both(T), 'the same student comes back on the same phone and takes the old picture\'s place');
const D3 = await D2.context().newPage(); pages.add(D3); D3.errs = []; await D3.exposeFunction('__send', m => { for (const x of pages) x.evaluate(m => window.__hub && window.__hub(m), m).catch(() => {}); });
await D3.goto(BASE + '/online/speak/'); await D3.waitForSelector('[data-join]'); await joinBtn(D3);
ok(await until(D2, () => !document.querySelector('.room')) && await both(D3) && await both(T), 'a second tab takes over the call and the first one closes'); pages.delete(D3);
await D2.context().close();

// ---- the test room: one teacher, two devices
const X = await open('fx-teacher'), Y = await open('fx-teacher', 390, 844); for (const q of [X, Y]) { await q.click('[data-join="test"]'); await q.waitForSelector('.room #vst', { state: 'attached' }); }
ok(await both(X) && await both(Y) && !(await X.$('#fb')), 'the test room connects a computer and a phone, with no feedback form'); await X.click('#nx');
ok(await until(Y, () => /^2 \//.test(document.querySelector('#pg').textContent)), 'and the slides follow there too');

// ---- the live connection cannot start
const F = await open('fx-student'); await F.context().route('**/live/vendor/ably.min.js', r => r.abort()); await joinBtn(F);
ok(await until(F, () => /Video could not start/.test(document.querySelector('#rv').textContent)) && await F.isVisible('#lv'), 'no connection: a clear message, and Leave still works');
ok(![T, P, M, N, D1, D2, X, Y, F].some(p => p.errs.length), 'no page errors ' + [T, P, M, N, D1, D2, X, Y, F].flatMap(p => p.errs).join('; '));
ok(!asked.some(h => /8x8|jitsi/.test(h)), 'nothing asks 8x8 for a call');
await browser.close(); console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
