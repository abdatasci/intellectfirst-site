// Fixture-only previews of the three staff dashboards (teacher, manager, director) on desktop and phone.
// The site is served from dist/ (node scripts/build.mjs) and every /api/ call is answered here with made-up records:
// no live account, no live data, no network. Each page carries a "Fictional test data" banner.
//   BASE=http://localhost:8765 OUT=/tmp/shots node tests/qa/staff-dashboards/previews.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');   // the machine's own Playwright
import { mkdirSync } from 'node:fs';
const BASE = process.env.BASE || 'http://localhost:8765', OUT = process.env.OUT || '/tmp/staff-shots';
mkdirSync(OUT, { recursive: true });

import { answer, banner } from './fixtures.mjs';   // the made-up school, shared with home.mjs

const SIZES = { desktop: { viewport: { width: 1440, height: 900 } }, phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } };
const PAGES = { teacher: ['/me/#/'], manager: ['/me/#/admin/overview', '/me/#/admin/expense'], director: ['/bi/'] };
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const report = [];
for (const role of Object.keys(PAGES)) for (const [sz, opt] of Object.entries(SIZES)) {
  const ctx = await browser.newContext({ ...opt, deviceScaleFactor: 2 });
  const page = await ctx.newPage(), errors = [], calls = new Set();
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 160)));
  await ctx.route(u => !u.href.startsWith(BASE), r => /chart\.umd/.test(r.request().url()) && process.env.CHARTJS
    ? r.fulfill({ path: process.env.CHARTJS, contentType: 'text/javascript' }) : r.abort());   // CHARTJS = a local copy of Chart.js 4.4.1
  await ctx.route(BASE + '/.netlify/**', r => r.fulfill({ status: 401, body: '{}' }));
  await ctx.route(BASE + '/api/**', r => { const p = new URL(r.request().url()).pathname.replace(/^\/api\/(school\/)?/, ''); calls.add(p);
    const a = answer(role, p), [s, body] = Array.isArray(a) ? a : [200, a]; return r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(body) }); });
  await ctx.addInitScript(banner);
  await ctx.addInitScript(`window.NFIdentity = window.NFIdentity || undefined;`);
  for (const p of PAGES[role]) {
    await page.goto(BASE + p, { waitUntil: 'load' }); await page.waitForTimeout(2500);
    if (p.endsWith('/expense')) {   // fill the add-only form with made-up values and send it (answered above, nothing saved)
      await page.selectOption('#hx-c', 'Office supplies'); await page.fill('#hx-a', '4500'); await page.fill('#hx-n', 'FX printer paper, 2 packs');
      await page.click('#hq-exp button[type=submit]'); await page.waitForSelector('#hx-msg .acc.ok', { timeout: 5000 });
    }
    const file = `${OUT}/${role}${p.endsWith('/expense') ? '-expense' : ''}-${sz}.png`; await page.screenshot({ path: file, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    report.push({ role, size: sz, file, overflowPx: overflow, errors, calls: [...calls] });
  }
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 1));
