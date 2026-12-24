// Checks that the prices shown on the public pages agree with if-prices.js and with the server defaults.
// Run: node scripts/check-prices.mjs   (exit code 1 on any mismatch). It reads files only; it changes nothing.
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
globalThis.window = undefined;
await import('../if-prices.js');
const P = globalThis.IF_PRICES, bad = [];
const want = (ok, msg) => { if (!ok) bad.push(msg); };

// 1. server defaults: online plans and app membership
const api = read('netlify/functions/online-api.mjs');
for (const [id, p] of Object.entries(P.data.online)) {
  const m = api.match(new RegExp(`\\{ id: '${id}',[^}]*?kzt: (\\d+)[^}]*?\\}`));
  want(m, `online-api.mjs: plan ${id} not found`);
  if (!m) continue;
  want(+m[1] === p.kzt, `online.${id}: if-prices.js ${p.kzt} ≠ online-api.mjs ${m[1]}`);
  const n = m[0].match(/(?:sessions|lessons): (\d+)/);
  const mine = p.sessions ?? p.lessons ?? 0;
  want((n ? +n[1] : 0) === mine, `online.${id}: sessions/lessons ${mine} ≠ online-api.mjs ${n ? n[1] : 0}`);
}
const school = read('netlify/functions/school-api.mjs');
const mm = school.match(/plans: \{ 1: (\d+)/), ms = school.match(/studentPlan: (\d+)/);
want(mm && +mm[1] === P.data.app.month.kzt, `app.month: if-prices.js ${P.data.app.month.kzt} ≠ school-api.mjs ${mm && mm[1]}`);
want(ms && +ms[1] === P.data.app.student.kzt, `app.student: if-prices.js ${P.data.app.student.kzt} ≠ school-api.mjs ${ms && ms[1]}`);

// 2. the numbers written in the pages (fallback text inside data-price) and every {{token}}
for (const f of ['index.html', 'landing/home.html', 'online/index.html']) {
  const s = read(f);
  for (const m of s.matchAll(/data-price="([a-z0-9.]+)">([^<]*)</g))
    want(P.price(m[1], 'en') === m[2], `${f}: data-price="${m[1]}" shows "${m[2]}", list says "${P.price(m[1], 'en')}"`);
  for (const m of s.matchAll(/\{\{([a-z0-9.]+)\}\}/g)) want(P.price(m[1], 'en'), `${f}: unknown price token ${m[0]}`);
}
// 3. starting prices for lessons in class on the homepage must be ones the full price list (/learn) shows
const full = read('index.html');
for (const m of read('landing/home.html').matchAll(/data-kzt="(\d+)">([^<]*)</g)) {
  want(m[2] === P.fmt(+m[1], 'en'), `landing/home.html: data-kzt="${m[1]}" shows "${m[2]}"`);
  want(full.includes(m[2]), `landing/home.html: ${m[2]} is not in the price list on /learn (index.html)`);
}
if (bad.length) { console.error('Price check FAILED:\n- ' + bad.join('\n- ')); process.exit(1); }
console.log('Price check passed: page prices, if-prices.js and server defaults agree.');
