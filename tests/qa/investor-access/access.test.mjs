// Investor accounts: made by the director only, open the read-only summary only. Everything runs in memory with made-up
// accounts and figures (prefix "fx"); nothing leaves this machine.
// Run: node --import ./tests/qa/investor-access/register.mjs tests/qa/investor-access/access.test.mjs
import { readFile, readdir } from 'node:fs/promises';
const KEY = process.env.IFADMIN_SYNC_KEY = 'fx-made-up-key-for-local-tests-only-0000';
const B = globalThis.__B = {};
// partner names and the partner expense category are read from the code, not written here
const invSrc = await readFile(new URL('../../../netlify/lib/investor.mjs', import.meta.url), 'utf8');
const PARTNERS = [...invSrc.matchAll(/who: '([^']+)', share: (\d+)/g)].map(m => [m[1], +m[2]]), PARTNER_CAT = invSrc.match(/PARTNER = \/([^/]+)\//)[1];
const put = (n, k, v) => (B[n] = B[n] || new Map()).set(k, JSON.stringify(v)), read = (n, k) => { const v = B[n]?.get(k); return v === undefined ? null : JSON.parse(v); };
const dump = () => JSON.stringify(Object.entries(B).map(([n, m]) => [n, [...m].sort()]).sort());

const ACC = {
  director: { role: 'admin', teacherId: 't-abdoulie', name: 'FX Director' }, manager: { role: 'admin', teacherId: 't-fx-manager', name: 'FX Manager' },
  teacher: { role: 'teacher', teacherId: 't-fx-teacher', name: 'FX Teacher' }, student: { role: 'student', studentId: 'fx-s1', name: 'FX Student', track: 'if' }, guest: { role: 'guest', track: 'outside', name: 'FX Guest', trialUntil: '2020-01-01' }
};
const dir = {};
for (const [k, p] of Object.entries(ACC)) { put('ielts', `u/fx-${k}/profile`, p); dir['fx-' + k] = { ...p, email: `fx-${k}@example.invalid` }; }
put('ielts', 'directory', dir);
put('school', 'teachers', [{ id: 't-abdoulie', name: 'FX Director', uid: 'fx-director' }, { id: 't-fx-manager', name: 'FX Manager', uid: 'fx-manager' }, { id: 't-fx-teacher', name: 'FX Teacher', uid: 'fx-teacher' }]);
put('school', 'classes', [{ id: 'c-fxg', label: 'FX SecretGroup', teacherId: 't-fx-teacher' }]);
put('ifadmin', 'c/groups', { fxg: { n: 'FX SecretGroup' } });
put('ifadmin', 'c/students', { 'fx-s1': { n: 'FX SecretLearner', st: 'active', g: 'fxg', gs: ['fxg'] } });
const month = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 7);
put('ifadmin', 'c/payments', { [month]: { rows: { 'fx-s1': { due: 1000, paid: 1000 } } } });
put('ifadmin', 'c/expenses', { [month]: { items: { a: { cat: 'Rent', amt: 100 }, b: { cat: 'Investor repayment', amt: 40 }, c: { cat: PARTNER_CAT, amt: 7 } } } });

const FN = {}; for (const f of (await readdir(new URL('../../../netlify/functions/', import.meta.url))).filter(f => f.endsWith('-api.mjs'))) FN[f.slice(0, -8)] = (await import('../../../netlify/functions/' + f)).default;
const { login } = await import('./stub-ident.mjs');
/** as: a fixture name, null (signed out), {user} (a password sign-in) or {cookie} (a QR sign-in) */
async function call(as, api, path, method = 'GET', body, headers = {}) {
  globalThis.__USER = typeof as === 'string' ? { id: 'fx-' + as, email: `fx-${as}@example.invalid` } : as?.user || null;
  const r = await FN[api](new Request(`https://fx.invalid/api/${api}/${path}`, { method, headers: { 'content-type': 'application/json', ...(as?.cookie ? { cookie: as.cookie } : {}), ...headers }, body: method === 'GET' ? undefined : JSON.stringify(body || {}) }), {});
  const t = await r.clone().text(); let j = null; try { j = JSON.parse(t); } catch {}
  return { s: r.status, j, t, h: r.headers };
}
const school = (as, path, method, body) => call(as, 'school', path, method, body);
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const quiet = console.error; console.error = () => {};

// ---- 1. provisioning: the director only
const NEW = { name: 'FX Investor One', email: 'fx-investor-1@example.invalid', share: PARTNERS[2][0] };
for (const [who, want] of [[null, 401], ['manager', 403], ['teacher', 403], ['student', 403], ['guest', 403]]) {
  for (const [p, m] of [['', 'GET'], ['', 'POST'], ['/fx-x/password', 'POST'], ['/fx-x/qr', 'POST'], ['/fx-x/disable', 'POST']]) { const r = await school(who, 'admin/investors' + p, m, NEW); ok(r.s === want, `${who} ${m} admin/investors${p} → ${r.s}`); }
}
ok(globalThis.__ID.users.size === 0, 'refused requests made no sign-in');
for (const [b, e] of [[{ ...NEW, name: '' }, 'name'], [{ ...NEW, email: 'nope' }, 'email'], [{ ...NEW, share: 'FX Nobody' }, 'share'], [{ ...NEW, email: '7000000000@students.intellectfirst.com' }, 'email']]) { const r = await school('director', 'admin/investors', 'POST', b); ok(r.s === 400 && r.j.error === e, 'refused: ' + e); }
{ const r = await school('director', 'admin/investors', 'POST', { ...NEW, email: 'FX-Student@example.invalid' }); ok(r.s === 409 && read('ielts', 'u/fx-student/profile').role === 'student', 'an existing account is never turned into an investor'); }
const made = await school('director', 'admin/investors', 'POST', { ...NEW, role: 'admin', teacherId: 't-abdoulie' });
ok(made.s === 200 && made.j.password.length >= 20 && made.h.get('cache-control') === 'no-store', 'director makes an account');
const uid = made.j.investor.id, prof = () => read('ielts', `u/${uid}/profile`);
ok(prof().role === 'investor' && !prof().teacherId, 'extra fields in the request are ignored');
ok(!dump().includes(made.j.password), 'the password is not stored');
ok(!read('ielts', 'directory')[uid], 'not in the general account directory');
ok((await school('director', 'admin/investors', 'POST', NEW)).s === 409, 'same email twice refused');
{ const n = globalThis.__ID.users.size; globalThis.__FAIL = (s, k) => s === 'school' && k === 'investors'; const r = await school('director', 'admin/investors', 'POST', { name: 'FX Half', email: 'fx-half@example.invalid' }); globalThis.__FAIL = null; ok(r.s === 500 && globalThis.__ID.users.size === n && !dump().includes('fx-half@'), 'a failed save leaves no half-made account'); }
{ globalThis.__ID.down = true; const r = await school('director', 'admin/investors', 'POST', { name: 'FX Down', email: 'fx-down@example.invalid' }); globalThis.__ID.down = false; ok(r.s === 502, 'identity service down → 502'); }
const two = await school('director', 'admin/investors', 'POST', { name: 'FX Investor Two', email: 'fx-investor-2@example.invalid' });

// ---- 2. sign in and read, by password and by QR link
ok(!login(NEW.email, 'wrong') && !!login(NEW.email, made.j.password), 'only the issued password signs in');
const inv = { user: login(NEW.email, made.j.password) };
const FORBIDDEN = new RegExp('FX (Secret|Teacher|Manager|Director|Investor Two)|repayment|withdraw|"(groups|teachers|staffTotal|split|me|oneOff|netUnderlying|director|cat)"|' + PARTNERS.map(p => p[0]).join('|'), 'i');
const TOP = ['active', 'current', 'frozen', 'individual', 'months', 'outlook', 'payMonth', 'scope', 'share', 'today', 'updated'];
const sum = await school(inv, 'investor'), last = sum.j.months.at(-1);
ok(sum.s === 200 && /private/.test(sum.h.get('cache-control')), 'investor reads the summary');
ok(Object.keys(sum.j).sort().join() === TOP.join() && !FORBIDDEN.test(sum.t), 'summary has only the listed figures ' + Object.keys(sum.j).sort());
ok(last.income === 1000 && last.expenses === 147 && last.net === 853 && last.cats['Partner and investor payments'] === 47 && Object.values(last.cats).reduce((a, x) => a + x, 0) === last.expenses, 'totals are right; partner payments are one combined line');
ok(PARTNERS.map(p => p[1]).join() === '62,30,8' && sum.j.share === PARTNERS[2][1], 'agreed shares unchanged; own share shown');
{ const m = await school(inv, 'me'); ok(m.s === 200 && Object.keys(m.j).sort().join() === 'access,profile,user' && m.j.access === 'none' && !m.t.includes('FX Teacher'), 'me: own name and role only'); }
const qr = await school('director', `admin/investors/${uid}/qr`, 'POST'), code = qr.j.link.split('/').pop(), scan = await school(null, 'qr/' + code);
ok(scan.s === 302 && scan.h.get('location') === '/investor/' && /HttpOnly; Secure/.test(scan.h.get('set-cookie')) && !dump().includes(code), 'QR link opens /investor/; stored only as a hash');
const dev = { cookie: 'if_dev=' + code };
ok((await school(dev, 'investor')).s === 200, 'QR sign-in reads the summary');

// ---- 3. isolation: every route named in the source, with every method, for both kinds of sign-in
const src = await Promise.all(Object.keys(FN).map(async n => [n, await readFile(new URL(`../../../netlify/functions/${n}-api.mjs`, import.meta.url), 'utf8')]));
const OPEN = new Set(['GET me', 'GET investor']);
const before = dump(); let swept = 0;
const school_ = src.find(x => x[0] === 'school')[1], authAt = school_.indexOf('if (isInvestor(profile)) {');
const routes = s => [...new Set([...s.matchAll(/path === '([^']+)'/g)].map(m => m[1]).concat([...s.matchAll(/path\.startsWith\('([^']+)'\)/g)].map(m => m[1] + 'fx-1')))];
for (const as of [inv, dev]) for (const p of [...routes(school_.slice(authAt)), 'admin/students', 'admin/staff/t-fx-teacher', 'admin/student/fx-s1', 'admin/teachers/t-fx-teacher', `admin/investors/${two.j.investor.id}/qr`, 'photo/fx-student'])
  for (const m of ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']) { if (OPEN.has(`${m} ${p}`) || (m === 'POST' && p === 'lockkeys')) continue;   // POST lockkeys is answered before sign-in, for anyone: it only checks keys the sender already has
    const r = await school(as, p, m, { uid, code: 'x', role: 'admin', track: 'if' }); swept++; ok(r.s === 403, `investor ${m} school/${p} → ${r.s}`); }
const OTHER = { ifadmin: ['app', 'all', 'stamp', 'me', 'doc/students/fx-s1', 'ai'], assistant: ['chat', 'notes', 'telegram', 'telegram/link', 'bot/students', 'bot/invite', 'whatsapp'], ielts: ['me', 'goal', 'full', 'activate', 'attempts', 'score', 'admin/students'],
  course: ['ielts', 'ielts/videos'], ef: ['class/c-fxg', 'ef-b1', 'ef-b1/1A'], live: ['create', 'classes', 'rooms'], online: ['me', 'apply', 'admin', 'admin/list', 'teach'], pass: ['new', 'list', 'end'], tests: ['list', 'generate', 'recent', 'me'], kart: ['start', 'finish', 'starters'], arena: ['me', 'join', 'token'], placement: ['progress', 'resume', 'score', 'save', 'grade'] };
for (const as of [inv, dev]) for (const [api, ps] of Object.entries(OTHER)) for (const p of ps) for (const m of api === 'placement' ? ['POST'] : ['GET', 'POST']) {
  const r = await call(as, api, p, m, { code: 'x', state: { started: 1 } }); swept++; ok(r.s >= 400 && !/FX (Secret|Student|Teacher)/.test(r.t), `investor ${m} ${api}/${p} → ${r.s}`);
}
ok(dump() === before, 'nothing was written by any of the refused requests');
// each function reaches the wall itself (not only an unknown route)
for (const [api, p, m] of [['assistant', 'chat', 'POST'], ['ielts', 'me', 'GET'], ['ielts', 'activate', 'POST'], ['course', 'ielts', 'GET'], ['ef', 'class/c-fxg', 'GET'], ['pass', 'list', 'GET'], ['placement', 'progress', 'POST'], ['online', 'me', 'GET'], ['arena', 'me', 'GET'], ['kart', 'starters', 'GET'], ['live', 'create', 'POST'], ['tests', 'recent', 'GET']])
  { const r = await call(inv, api, p, m, { code: 'x', state: { started: 1 } }); ok(r.s === 403 && r.j?.error === 'investor', `${api}/${p}: investor wall → ${r.s} ${r.j?.error}`); }

// ---- 4. an investor account cannot become anything else
for (const who of ['director', 'manager']) {
  for (const b of [{ action: 'approve', track: 'if' }, { action: 'staff', position: 'manager' }, { action: 'subscriber' }, { action: 'paid', months: 1 }, { action: 'stop' }, { action: 'decline' }]) ok((await school(who, 'admin/access', 'POST', { uid, ...b })).s === 403, `${who} admin/access ${b.action} on an investor`);
  for (const b of [{ role: 'admin' }, { role: 'student' }, { duty: 'smm' }, { studentId: 'fx-s1' }, { teacherId: 't-fx-teacher' }]) ok((await school(who, 'admin/link', 'POST', { uid, ...b })).s === 403, `${who} admin/link on an investor`);
  ok((await school(who, 'admin/link', 'POST', { uid: 'fx-student', role: 'investor' })).s === 403, who + ' cannot make an investor through admin/link');
}
for (const a of ['staff', 'link', 'private', 'study', 'fulluntil', 'alumni']) ok((await call(null, 'ifadmin', `accounts/${uid}/${a}`, 'POST', { position: 'manager', studentId: 'fx-s1', study: ['ge:B1'], until: '2099-01-01' }, { 'x-if-sync-key': KEY })).s === 403, 'sync key accounts/…/' + a + ' on an investor');
ok(prof().role === 'investor' && read('ielts', 'u/fx-student/profile').role === 'student', 'roles unchanged');

// ---- 5. nobody else becomes the director, or signs in as the director or an investor
for (const [p, m, b] of [['admin/link', 'POST', { uid: 'fx-manager', teacherId: 't-abdoulie' }], ['admin/link', 'POST', { uid: 'fx-director', role: 'guest' }], ['admin/access', 'POST', { uid: 'fx-guest', action: 'staff', position: 'manager', teacherId: 't-abdoulie' }], ['admin/teachers', 'PUT', { item: { id: 't-abdoulie', phone: '70000000000' } }], ['admin/teachers', 'PUT', { item: { id: 't-fx-teacher', uid: 'fx-director' } }], ['admin/teachers/t-abdoulie', 'DELETE'], ['admin/staff/t-abdoulie', 'PUT', { teacher: { phone: '70000000000' } }]])
  ok((await school('manager', p, m, b)).s === 403, `manager ${m} ${p} ${JSON.stringify(b || '')}`);
ok(read('ielts', 'u/fx-manager/profile').teacherId === 't-fx-manager' && read('school', 'teachers')[0].uid === 'fx-director', 'the director\'s record is untouched');
process.env.TELEGRAM_BOT_TOKEN = 'fx'; put('school', 'bot/info', { username: 'fx_bot' });
ok((await call('manager', 'assistant', 'bot/invite', 'POST', { teacherId: 't-abdoulie' })).s === 403, 'manager cannot make a bot link for the director\'s account');
{ // a student record pointed at an investor account gives no password, QR link or bot link for it
  const L = await import('../../../netlify/lib/students.mjs'), st = await L.loadStudents(); const s = st.find(x => x.id === 'fx-s1'); s.uid = uid; await L.saveStudents(st);
  const pw = globalThis.__ID.users.get(uid).password;
  const linked = (await L.loadStudents()).find(x => x.id === 'fx-s1').uid === uid; ok(linked, 'fixture: record points at the investor');
  ok((await school('manager', 'admin/logins/qr', 'POST', { sids: ['fx-s1'] })).s === 400, 'no QR link');
  const r = await school('manager', 'admin/logins/reset', 'POST', { sids: ['fx-s1'] }); ok(r.j.errors.length === 1 && globalThis.__ID.users.get(uid).password === pw, 'no password reset');
  ok((await call('manager', 'assistant', 'bot/invite', 'POST', { studentId: 'fx-s1' })).s === 400, 'no bot link');
  s.uid = 'fx-student'; await L.saveStudents(st);
}
delete process.env.TELEGRAM_BOT_TOKEN;
ok(!(await school('manager', 'admin/all')).t.includes('FX Investor'), 'manager\'s account list has no investors');

// ---- 6. new password, new QR link, switch off and on; other people's accounts are out of reach
{ const r = await school('director', `admin/investors/${uid}/password`, 'POST'); ok(r.s === 200 && !login(NEW.email, made.j.password) && !!login(NEW.email, r.j.password), 'new password replaces the old one'); }
{ const r = await school('director', `admin/investors/${uid}/qr`, 'POST'); ok(r.s === 200 && (await school(dev, 'investor')).s === 401, 'a new QR link switches the old one off'); dev.cookie = 'if_dev=' + r.j.link.split('/').pop(); }
for (const t of ['fx-manager', 'fx-student', 'fx-director', 'fx-none']) for (const a of ['password', 'qr', 'disable', 'enable']) ok((await school('director', `admin/investors/${t}/${a}`, 'POST')).s === 404, `${a} works on investor accounts only`);
await school('director', `admin/investors/${uid}/disable`, 'POST');
ok((await school(inv, 'investor')).s === 403 && (await school(inv, 'me')).s === 403 && (await school(dev, 'investor')).s === 401, 'switched off: nothing opens');
ok((await call(inv, 'ielts', 'activate', 'POST', { code: 'x' })).s === 403, 'switched off: still cannot activate as someone else');
ok((await school('director', `admin/investors/${uid}/qr`, 'POST')).s === 409, 'no QR link while switched off');
await school('director', `admin/investors/${uid}/enable`, 'POST'); ok((await school(inv, 'investor')).s === 200, 'switched on again');

// ---- 7. the older QR account made with the sync key keeps working
ok((await call(null, 'ifadmin', 'investor/qr', 'POST', {}, { 'x-if-sync-key': 'x'.repeat(KEY.length) })).s === 401 && (await call('manager', 'ifadmin', 'investor/qr', 'POST', {})).s === 404 && (await call(null, 'ifadmin', 'investor/qr', 'POST', {})).s === 401, 'sync-key route still needs the key');
{ const r = await call(null, 'ifadmin', 'investor/qr', 'POST', { key: 'fx-old', name: 'FX Old Investor' }, { 'x-if-sync-key': KEY }); const c = { cookie: 'if_dev=' + r.j.link.split('/').pop() };
  ok(r.s === 200 && r.j.uid === 'inv-fx-old' && (await school(c, 'investor')).s === 200, 'sync-key QR account signs in and reads');
  const l = await school('director', 'admin/investors'); ok(l.j.investors.length === 3 && l.j.investors.some(x => x.id === 'inv-fx-old' && x.via === 'qr') && !/password|"pw"/.test(JSON.stringify(l.j.investors.map(({ via, ...x }) => x))), 'director sees all three accounts, no secrets'); }

// ---- 8. existing accounts are as before
{ const d = await school('director', 'investor'); ok(d.s === 200 && d.j.director === true && d.j.split.length === 3 && d.j.groups.length === 1 && 'oneOff' in d.j.months.at(-1), 'director keeps the full dashboard'); }
for (const w of ['manager', 'teacher', 'student', 'guest']) ok((await school(w, 'investor')).s === 403, w + ': no investor summary');
ok((await school(null, 'investor')).s === 401, 'signed out → 401');
for (const w of Object.keys(ACC)) { const r = await school(w, 'me'); ok(r.s === 200 && r.j.profile.role === ACC[w].role && Array.isArray(r.j.teachers), w + ' me unchanged'); ok((await call(w, 'ielts', 'me')).s === 200, w + ' IELTS unchanged'); }
{ const r = await call('guest', 'ielts', 'activate', 'POST', { code: 'fx-wrong' }); ok(r.s === 403 && r.j.error === 'code', 'IELTS activation still checks the code for others'); }
ok((await school('manager', 'admin/link', 'POST', { uid: 'fx-guest', role: 'student' })).j?.profile?.role === 'student', 'manager still changes ordinary roles');
ok((await school('manager', 'admin/teachers', 'PUT', { item: { id: 't-fx-teacher', name: 'FX Teacher B', uid: 'fx-teacher' } })).s === 200, 'manager still edits a teacher record');
ok((await school('director', 'admin/link', 'POST', { uid: 'fx-teacher', duty: 'smm' })).s === 200, 'director still sets duties');

console.error = quiet;
console.log(`${pass} passed, ${fail} failed (${swept} refused investor requests)`); process.exit(fail ? 1 : 0);
