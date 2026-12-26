// The real app from dist/ in Chrome, with every /api/* call answered here (made-up accounts; nothing reaches the internet).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const ROOT = path.resolve(process.env.DIST || 'dist'), EF = id => JSON.parse(fs.readFileSync(`netlify/lib/ef/${id}.json`, 'utf8')).units;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, ok)); export const BASE = `http://localhost:${srv.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
export const close = async () => { await browser.close(); srv.close(); };
export const PHONE = { width: 390, height: 844 };
// opts: size, study, level, progress (what the server already has), store (what this device already has), guest, dark
export async function open(opts = {}) {
  const x = await browser.newContext({ viewport: opts.size || PHONE, deviceScaleFactor: 2, hasTouch: true, isMobile: true, colorScheme: opts.dark ? 'dark' : 'light', reducedMotion: 'reduce', serviceWorkers: 'block' }), p = await x.newPage(), log = { puts: [], voice: [], errors: [], api: [] };
  p.setDefaultTimeout(6000); p.on('pageerror', e => log.errors.push(String(e)));
  let progress = opts.progress || null;
  const profile = { role: 'student', name: 'QA Learner', studentId: 's-qa-1', track: 'if', level: opts.level || 'A2', study: opts.study || ['ge:A2'], placementPending: false };
  await p.route('**/*', route => {
    const q = route.request(), u = new URL(q.url()), json = (b, s = 200) => route.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(b) });
    if (u.origin !== BASE) return route.abort();
    if (!/^\/(api|\.netlify)\//.test(u.pathname)) return route.continue(); log.api.push(q.method() + ' ' + u.pathname);
    if (u.pathname.startsWith('/api/voice')) { log.voice.push(u.searchParams.get('t') || u.searchParams.get('text') || q.postData() || u.search); return json({}, 404); }
    const ef = u.pathname.match(/^\/api\/ef\/([\w-]+)(?:\/(.+))?$/); if (ef) { const U = EF(ef[1]); return json(ef[2] ? { unit: U[decodeURIComponent(ef[2])] } : { open: Object.keys(U), mode: 'all', classes: [] }); }
    if (opts.guest) return json({ error: 'signin' }, 401);
    if (u.pathname === '/api/school/me') return json({ access: opts.access || 'member', user: { id: 'qa-1', email: 'qa-1@example.invalid' }, profile, student: { id: 's-qa-1', status: 'active', classes: [] }, classes: [], teachers: [], books: [] });
    if (u.pathname === '/api/school/app/progress') { if (q.method() === 'PUT') { progress = q.postDataJSON(); log.puts.push(progress); return json({ ok: true }); } return json({ progress }); }
    return json({}, 404);
  });
  await p.addInitScript(store => {
    for (const k in store || {}) if (localStorage.getItem(k) == null) localStorage.setItem(k, store[k]);
    let V; Object.defineProperty(window, 'IFVocab', { configurable: true, get: () => V, set: v => { V = v; for (const f of ['task', 'make']) { const old = v[f]; v[f] = function () { const T = old.apply(this, arguments); if (T) window.__T = T; return T; }; } } });
    window.__said = []; const S = window.speechSynthesis; if (S) S.speak = u => window.__said.push(u.text);
  }, opts.store);
  return { x, p, log, S: () => p.evaluate(() => JSON.parse(localStorage.getItem('ifx.v1') || '{}')), close: () => x.close() };
}

// ---------- one step of a lesson ----------
export const kind = p => p.evaluate(() => document.querySelector('#vknow') ? 'new' : document.querySelector('.done-box') ? 'done' : document.querySelector('.v-question') ? 'ask' : '');
export const ready = p => p.waitForFunction(() => document.querySelector('#vknow, .done-box, .v-question'));
// answers the question on the screen, right or wrong, the way a student does; returns what was on the screen before and after
export async function answer(p, right = true) {
  const T = await p.evaluate(() => ({ form: __T.form, kind: __T.kind, a: __T.a, answer: __T.answer, tiles: __T.tiles, accept: __T.accept, w: { w: __T.w.w, d: __T.w.d, ru: __T.w.ru || '' }, o: __T.o || [] }));
  const before = await p.evaluate(() => { const box = document.querySelector('.player').cloneNode(true); return { q: document.querySelector('.v-question').innerText, all: document.querySelector('.player').innerText, labels: [...box.querySelectorAll('[aria-label],[placeholder],[title],[alt]')].filter(x => !x.classList.contains('opt')).map(x => ['aria-label', 'placeholder', 'title', 'alt'].map(a => x.getAttribute(a) || '').join(' ')).join(' | ') }; });
  if (await p.locator('#vplay').count()) { await p.click('#vplay'); await p.waitForTimeout(40); }
  if (T.kind === 'mc' || T.kind === 'pics') await p.locator('.player .opt').nth(right ? T.a : (T.a + 1) % T.o.length).click();
  else if (T.kind === 'build') { if (!right) await p.click('#vdk'); else { const left = T.tiles.slice(); for (const t of T.answer) { const i = left.indexOf(t); left[i] = null; await p.click(`[data-b="${i}"]`); } await p.click('#vck'); } }
  else if (right) { await p.fill('#gi', T.accept[0]); await p.press('#gi', 'Enter'); } else await p.click('#vdk');
  await p.waitForSelector('#v-response'); return { ...T, before, after: await p.innerText('#v-response') };
}
export const next = async p => { await p.click('#vnext'); await ready(p); };
// sideways scrolling and small buttons
export const layout = p => p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, out: [...document.querySelectorAll('.player *')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(x => x.className || x.tagName).slice(0, 5), small: [...document.querySelectorAll('.player button, .player a, .player input')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.height < 43.5) && !/x|chip/.test(x.className); }).map(x => (x.id || x.className) + ' ' + Math.round(x.getBoundingClientRect().height)).slice(0, 6) }));
