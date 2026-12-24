// New-student journey for the international launch, end to end in a real browser against an isolated test build:
// the site from dist/ (node scripts/build.mjs) and the REAL netlify/functions/online-api.mjs and school-api.mjs running in
// this process with in-memory data (tests/qa/staff-dashboards stubs). Every account and record is made up ("FX"), and every
// request to the outside world (Telegram, Resend, Kaspi, AI…) is stopped and only counted: nothing is sent or saved anywhere.
//   npm install && node scripts/build.mjs
//   node --import ./tests/qa/staff-dashboards/register.mjs tests/qa/launch/journey.mjs
import { createRequire } from 'node:module';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');

// ---- nothing leaves this machine
const OUT = [];
const realFetch = globalThis.fetch;
globalThis.fetch = async (u, o) => { OUT.push(String(u).slice(0, 60)); return new Response('{"ok":true,"result":{}}', { status: 200, headers: { 'content-type': 'application/json' } }); };
void realFetch;

const B = globalThis.__B = {};
const store = n => (B[n] = B[n] || new Map());
const put = (n, k, v) => store(n).set(k, JSON.stringify(v));
const get = (n, k) => { const v = store(n).get(k); return v == null ? null : JSON.parse(v); };
put('ielts', 'u/fx-admin/profile', { role: 'admin', teacherId: 't-abdoulie', name: 'FX Director' });
put('online', 'settings', { kaspi: '+7 700 000 00 00 (FX)', ru: 'FX bank 0000', kaspiLink: 'https://pay.kaspi.kz/pay/fx' });

const { default: online } = await import('../../../netlify/functions/online-api.mjs');
const { default: school } = await import('../../../netlify/functions/school-api.mjs');
const DIST = new URL('../../../dist/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const BASE = 'http://fx.test';

let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? '✓ ' : '✗ ') + m); };
const as = uid => { globalThis.__USER = uid ? { id: uid, email: uid + '@example.invalid' } : null; };
async function api(fn, uid, path, method = 'GET', body) {
  as(uid); const r = await fn(new Request(BASE + path, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }));
  let j = null; try { j = await r.clone().json(); } catch {} return { s: r.status, j };
}

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
async function context(viewport, uidRef, tz) {
  const ctx = await browser.newContext({ viewport, isMobile: viewport.width < 600, hasTouch: viewport.width < 600, timezoneId: tz || 'Asia/Qostanay' });
  await ctx.addInitScript(() => { try { localStorage.setItem('if.lang', 'en'); } catch (e) {}
    const call = (p, b) => fetch('/__fx/' + p, { method: 'POST', body: JSON.stringify(b || {}) }).then(r => r.json());
    const stub = { getUser: () => fetch('/__fx/user', { method: 'POST', body: '{}' }).then(r => r.json()), signup: em => call('signup', { em }), login: em => call('login', { em }),
      logout: () => call('logout'), refreshSession: async () => null, handleAuthCallback: async () => null, requestPasswordRecovery: async () => ({}), recoverPassword: async () => null, updateUser: async () => null };
    Object.defineProperty(window, 'NFIdentity', { get: () => stub, set: () => {}, configurable: false }); });
  await ctx.route('**/*', async route => {
    const req = route.request(), u = new URL(req.url());
    if (u.origin !== BASE) return route.abort();
    if (u.pathname.startsWith('/.netlify/')) return route.fulfill({ status: 401, body: '{}' });
    if (u.pathname.startsWith('/__fx/')) {   // the made-up sign-in service (stands in for Netlify Identity)
      const b = req.postData() ? JSON.parse(req.postData()) : {};
      if (u.pathname === '/__fx/signup' || u.pathname === '/__fx/login') { uidRef.uid = uidRef.want; uidRef.email = b.em; }
      if (u.pathname === '/__fx/logout') uidRef.uid = null;
      const user = uidRef.uid ? { id: uidRef.uid, email: uidRef.email || uidRef.uid + '@example.invalid', confirmedAt: '2026-12-24T00:00:00Z', user_metadata: {}, app_metadata: {} } : null;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(user) });
    }
    const fn = u.pathname.startsWith('/api/online/') ? online : u.pathname.startsWith('/api/school/') ? school : null;
    if (fn) {
      as(uidRef.uid);
      const r = await fn(new Request(req.url(), { method: req.method(), headers: { 'content-type': 'application/json' }, body: ['GET', 'HEAD'].includes(req.method()) ? undefined : req.postData() }));
      return route.fulfill({ status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/json' }, body: Buffer.from(await r.arrayBuffer()) });
    }
    if (u.pathname.startsWith('/api/')) return route.fulfill({ status: 404, body: '{}' });
    let f = join(DIST, decodeURIComponent(u.pathname)); try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); return route.fulfill({ status: 200, contentType: TYPES[extname(f)] || 'application/octet-stream', body: await readFile(f) }); }
    catch { return route.fulfill({ status: 404, body: 'not found' }); }
  });
  return ctx;
}

const CASES = [
  { c: 'kz', label: 'Kazakhstan', plan: 'speak4', pay: 'kaspi', cur: 'kzt' },
  { c: 'ru', label: 'Russia', plan: 'speak4', pay: 'ru', cur: 'rub' },
  { c: 'other', label: 'Other: The Gambia', plan: 'speak4', pay: 'agree', cur: 'kzt', tz: 'Africa/Banjul' }
];
const SIZES = [['phone', { width: 390, height: 844 }], ['desktop', { width: 1280, height: 860 }]];
let n = 0;
for (const K of CASES) for (const [sz, vp] of SIZES) {
  const tag = `[${K.c} · ${sz}]`, uid = `fx-st-${K.c}-${sz}`, who = { uid: null, want: uid };
  const ctx = await context(vp, who, K.tz), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + '/online/apply/?new=1'); await p.waitForSelector(`.opt[data-v="${K.c}"]`);
  await p.click(`.opt[data-v="${K.c}"]`);
  if (K.c === 'other') { await p.fill('#cn', 'The Gambia'); await p.selectOption('#tz', '0'); await p.click('#kn'); }
  await p.click('.opt[data-v="B1"]'); await p.click('.chip[data-v="speak"]'); await p.click('#kn');
  await p.click(`.opt[data-v="${K.plan}"]`);
  await p.waitForSelector('.opt[data-v="any"]'); await p.click('.opt[data-v="any"]');
  await p.waitForSelector('#d1 .chip'); await p.click('#d1 .chip[data-v="mon"]'); await p.click('#d2 .chip[data-v="day"]'); await p.click('#kn');
  await p.fill('#nm', 'FX Student ' + (++n)); await p.fill('#ct', '@fx_student'); await p.click('#kn');
  await p.waitForSelector('dl.sum');
  const btn = (await p.textContent('#kn')).trim();
  ok(K.c === 'other' ? /Send enquiry/.test(btn) : /payment/.test(btn), `${tag} review button: "${btn}"`);
  // signed out: sending takes you to create an account and comes back
  await Promise.all([p.waitForURL(/\/me\/#\/register\?next=/), p.click('#kn')]);
  ok(/next=%2Fonline%2Fapply%2F/.test(p.url()), `${tag} signed out → account page, then back to the form (${new URL(p.url()).hash.slice(0, 40)})`);
  // create the account on the real registration form (made-up details; the sign-in service is the stand-in above)
  await p.waitForSelector('#fn');
  await p.check('input[name=trk][value=outside]').catch(async () => p.click('input[name=trk][value=outside] + span'));
  await p.fill('#fn', 'FX'); await p.fill('#ln', 'Student ' + n); await p.fill('#ph', K.c === 'other' ? '+220 770 1234' : K.c === 'ru' ? '+7 912 000 00 00' : '+7 701 000 00 00');
  await p.fill('#em', uid + '@example.invalid'); await p.fill('#pw', 'fx-password-1');
  const mode = await p.$('#mdpick input[value=online]'); if (mode) await p.check('#mdpick input[value=online]').catch(() => p.click('#mdpick input[value=online] + *'));
  await p.click('#f button[type=submit]');
  const back = await p.waitForURL(/\/online\/apply\//, { timeout: 12000 }).then(() => true, () => false);
  if (!back) console.log('   register page shows:', (await p.textContent('main, #view').catch(() => '')).replace(/\s+/g, ' ').slice(0, 300));
  ok(back, `${tag} account created on the registration form → back to the form by itself`);
  if (!back) { who.uid = uid; await p.goto(BASE + '/online/apply/'); }
  await p.waitForSelector('dl.sum', { timeout: 8000 }).catch(() => {});
  const kept = await p.$('dl.sum') && /B1/.test(await p.textContent('dl.sum'));
  ok(!!kept, `${tag} after sign-up the answers are kept (review step, level B1)`);
  if (!kept) { console.log('   page shows:', (await p.textContent('main')).replace(/\s+/g, ' ').slice(0, 300)); await p.screenshot({ path: `${process.env.OUT || '/tmp'}/journey-${K.c}-${sz}-lost.png`, fullPage: true }); await ctx.close(); continue; }
  await p.click('#kn'); await p.waitForSelector('.drop, .card b', { timeout: 8000 }); await p.waitForTimeout(400);
  const apps = get('online', 'apps') || [], a = apps.filter(x => x.uid === uid).at(-1);
  ok(a && a.pay === K.pay && a.cur === K.cur && a.country === K.label && (K.c !== 'other' || a.tz), `${tag} application saved: pay ${a?.pay}, ${a?.amount} ${a?.cur}, ${a?.country}${a?.tz ? ', ' + a.tz : ''}`);
  const body = await p.textContent('main');
  if (K.c === 'other') ok(!/Kaspi|Upload the receipt/.test(body) && /enquiry is with us/.test(body), `${tag} enquiry page: no Kaspi, no receipt upload`);
  else ok(!!(await p.$('#dz')) && (K.c === 'kz' ? /Kaspi/.test(body) : /bank transfer/i.test(body)), `${tag} payment page: ${K.c === 'kz' ? 'Kaspi' : 'bank transfer'} + receipt upload`);
  ok(errs.length === 0, `${tag} no page errors ${errs.join(' | ').slice(0, 120)}`);
  if (sz === 'phone') await p.screenshot({ path: `${process.env.OUT || '/tmp'}/journey-${K.c}-status.png`, fullPage: true });
  // the school confirms (international: after agreeing how they pay) → the plan opens
  if (K.c !== 'kz') {
    const r = await api(online, 'fx-admin', '/api/online/admin/app/' + a.id, 'POST', { action: 'paid' });
    const prof = get('ielts', `u/${uid}/profile`);
    ok(r.s === 200 && prof.paidUntil && prof.onlinePlan?.plan === K.plan, `${tag} school confirms → plan open until ${prof.paidUntil?.slice(0, 10)} (${r.s})`);
  } else {
    const r = await api(online, uid, '/api/online/receipt', 'POST', { file: 'data:image/png;base64,iVBORw0KGgo=' });
    const prof = get('ielts', `u/${uid}/profile`);
    ok(r.s === 200 && prof.paidUntil, `${tag} receipt upload → plan opens at once (${r.s})`);
  }
  await ctx.close();
}

// placement test → first course: a signed-in new student's saved result sets their level and first app course
{
  const { default: placement } = await import('../../../netlify/functions/placement-api.mjs');
  const uid = 'fx-st-other-desktop', before = get('ielts', `u/${uid}/profile`) || {};
  console.log(`  new student after sign-up: level "${before.level || ''}", placement pending: ${!!before.placementPending}`);
  const sv = await api(placement, uid, '/api/placement/save', 'POST', { result: { overall: 3.4, skills: { grammar: 3.5, vocabulary: 3.2, reading: 3.6, listening: 3.1 }, course: 'B1', minutes: 35 }, contact: { name: 'FX Student', age: 'adult' } });
  ok(sv.s === 200 && sv.j?.id, `placement result saved to the student's account (${sv.s})`);
  const as1 = await api(school, uid, '/api/school/placement/assign', 'POST', { id: sv.j?.id });
  const after = get('ielts', `u/${uid}/profile`) || {};
  ok(as1.s === 200 && after.level === 'B1' && (after.study || []).includes('ge:B1'), `placement → level ${after.level}, first app course ${(after.study || []).join(', ')} (${as1.s} ${JSON.stringify(as1.j).slice(0, 80)})`);
}

// what the school's income list records for each confirmed application (only rubles are meant to be added by hand)
const fin = get('school', 'finance') || [];
for (const K of CASES) {
  const ids = (get('online', 'apps') || []).filter(a => a.uid.startsWith(`fx-st-${K.c}-`)).map(a => 'online:' + a.id);
  const rows = fin.filter(f => ids.includes(f.source));
  console.log(`  income list, ${K.c}: ${rows.length ? rows.map(f => f.amount + ' ₸').join(', ') : 'nothing (recorded by hand)'}`);
  if (K.c === 'other') ok(rows.length === 0, 'international: no automatic ₸ income at the Kazakhstan price (the real amount is agreed and recorded by hand)');
}

// first lesson and saved progress: the paid international student opens the app; progress is kept by the server
{
  const uid = 'fx-st-other-phone', who = { uid }, ctx = await context({ width: 390, height: 844 }, who, 'Africa/Banjul'), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const gate = await api(school, uid, '/api/school/app/gate');
  ok(gate.s === 200, `paid student: app access check answers (${gate.s}) ${JSON.stringify(gate.j).slice(0, 90)}`);
  const save = await api(school, uid, '/api/school/app/progress', 'PUT', { done: { 'ef-b1/u1/1': { score: 80, at: Date.now() } }, xp: 40, level: 'B1' });
  const back = await api(school, uid, '/api/school/app/progress');
  ok(save.s === 200 && back.j?.progress?.done?.['ef-b1/u1/1']?.score === 80, `lesson progress saved and read back from the server (${save.s}/${back.s})`);
  await p.goto(BASE + '/me/'); await p.waitForTimeout(2500);
  const txt = await p.textContent('body');
  ok(/FX Student/.test(txt), 'paid student signs in to My IF Academy (made-up account)');
  ok(errs.length === 0, 'no page errors on My IF Academy ' + errs.join(' | ').slice(0, 120));
  await p.screenshot({ path: `${process.env.OUT || '/tmp'}/journey-other-me.png`, fullPage: true });
  await ctx.close();
}

// password reset: what a student abroad gets when no Telegram chat is linked
{
  delete process.env.RESEND_API_KEY; OUT.length = 0;
  const r = await api(school, null, '/api/school/recover', 'POST', { who: 'fx-st-other-phone@example.invalid' });
  ok(r.s === 200 && OUT.length === 0, `reset without RESEND_API_KEY: says ok (${r.s}) but sends nothing (${OUT.length} outside calls) → the student gets no email`);
  process.env.RESEND_API_KEY = 'fx-not-a-key'; process.env.IFADMIN_SYNC_KEY = 'fx'.repeat(20);   // made-up values, only for signing the link
  put('ielts', 'directory', { 'fx-st-other-phone': { email: 'fx-st-other-phone@example.invalid', role: 'guest' } });
  OUT.length = 0; await api(school, null, '/api/school/recover', 'POST', { who: 'fx-st-other-phone@example.invalid' });
  ok(OUT.some(u => u.includes('api.resend.com')), 'reset with a mail key set: one email request is prepared (stopped here, nothing sent)');
  delete process.env.RESEND_API_KEY; delete process.env.IFADMIN_SYNC_KEY;
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed · outside calls stopped: ${OUT.length}`);
process.exit(fail ? 1 : 0);
