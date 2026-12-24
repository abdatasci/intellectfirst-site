// Staff home (/me/#/) for the teacher, the manager and the director, with made-up records only (fixtures.mjs):
// screenshots at 1440, 1280, 390 and 360 px, and checks of the layout and the real workflows on the fixtures.
//   node scripts/build.mjs && (cd dist && python3 -m http.server 8765) &
//   BASE=http://localhost:8765 OUT=/tmp/home PLAYWRIGHT=/tmp/pw.mjs node tests/qa/staff-dashboards/home.mjs [--shots-only]
import { mkdirSync } from 'node:fs';
import { wire } from './fixtures.mjs';
const { chromium } = process.env.PLAYWRIGHT ? await import(process.env.PLAYWRIGHT) : (await import('node:module')).createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://localhost:8765', OUT = process.env.OUT || '/tmp/staff-home', SHOTS_ONLY = process.argv.includes('--shots-only');
mkdirSync(OUT, { recursive: true });
const SIZES = { 1440: { width: 1440, height: 900 }, 1280: { width: 1280, height: 800 }, 390: { width: 390, height: 844 }, 360: { width: 360, height: 760 } };
const ROLES = ['teacher', 'manager', 'director'];

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const browser = await chromium.launch();
const report = [];

async function open(role, w, scale = 1) {
  const phone = w < 600, ctx = await browser.newContext({ viewport: SIZES[w], deviceScaleFactor: scale, isMobile: phone, hasTouch: phone });
  const { st, calls } = await wire(ctx, BASE, role);
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await page.goto(BASE + '/me/#/', { waitUntil: 'load' });
  await page.waitForTimeout(1800);
  return { ctx, page, st, calls, errors };
}

for (const role of ROLES) for (const w of Object.keys(SIZES)) {
  const { ctx, page, calls, errors } = await open(role, +w, 2);
  await page.screenshot({ path: `${OUT}/${role}-${w}.png`, fullPage: true });
  await page.screenshot({ path: `${OUT}/${role}-${w}-fold.png` });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  report.push({ role, w, overflow, height, errors, calls: [...calls].sort() });
  if (!SHOTS_ONLY) {
    ok(overflow <= 0, `${role} ${w}: no sideways scroll (${overflow}px)`);
    ok(!errors.length, `${role} ${w}: no script errors ${errors.join(' | ')}`);
    ok(await page.locator('.sx-home').count() === 1, `${role} ${w}: staff shell is shown`);
    // what must be in the first screen: the greeting, the primary action area and the KPI cards
    const fold = await page.evaluate(() => { const vis = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.top < innerHeight && r.height > 0; }; return { top: vis('.sx-top h1'), focus: vis('.sx-focus'), kpis: vis('.sx-kpis') }; });
    ok(fold.top && fold.focus, `${role} ${w}: greeting and today's priority above the fold ${JSON.stringify(fold)}`);
    if (+w >= 1280) ok(fold.kpis, `${role} ${w}: KPI cards above the fold`);
    // every element that keeps its handler or data is still there, once
    for (const id of ['ph', 'todaybox', 'hrs', 'editp', 'pwbox', 'tgband']) ok(await page.locator('#' + id).count() === 1, `${role} ${w}: #${id} kept once`);
    if (role !== 'teacher') ok(await page.locator('#todo').count() === 1, `${role} ${w}: #todo kept`);
    // touch targets on phones: the sidebar/menu controls and the main actions are 44 px or more
    if (+w < 600) {
      const small = await page.evaluate(() => [...document.querySelectorAll('.sx-home a.sx-btn, .sx-home button.sx-btn, .sx-menu-btn, .sx-side a, .sx-range button, .sx-search input')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 44).map(e => e.className + ':' + e.textContent.trim().slice(0, 20)));
      ok(!small.length, `${role} ${w}: 44px touch targets ${small.join(', ')}`);
    }
  }
  await ctx.close();
}

if (!SHOTS_ONLY) {
  // ---- privacy: nobody sees what their role must not see
  for (const role of ROLES) {
    const { ctx, page, calls } = await open(role, 1440);
    const text = await page.evaluate(() => document.body.innerText);
    const c = [...calls];
    if (role !== 'director') {
      ok(!c.some(x => /\b(bi|investor|pay\/month|admin\/finance)/.test(x)), `${role}: no director reporting calls (${c.join(', ')})`);
      ok(!/Income|Revenue|Collected|Profit|Net |Expenses this month/i.test(text), `${role}: no finance figures on the page`);
      ok(await page.locator('.sx-side a[href="/bi/"], .sx-side a[href="/investor/"]').count() === 0, `${role}: no BI or investor links`);
    }
    if (role === 'manager') {
      ok(await page.locator('a[href="#/admin/expense"]').count() >= 1, 'manager: add-only expense link');
      ok(await page.locator('a[href="#/admin/expenses"], a[href="#/admin/salaries"], a[href="#/admin/cash"]').count() === 0, 'manager: no expense list, salaries or cash flow links');
    }
    if (role === 'teacher') ok(!c.some(x => /admin\//.test(x)), `teacher: no admin calls (${c.join(', ')})`);
    if (role === 'director') {
      ok(c.includes('GET bi'), 'director: reads the existing BI figures');
      ok(await page.locator('.sx-chart svg[role="img"][aria-label]').count() >= 2, 'director: charts have text labels');
      ok(await page.locator('.sx-chart details table').count() >= 2, 'director: every chart has a table');
      // date filter changes the trend
      const before = await page.locator('#sx-trend').getAttribute('aria-label');
      await page.click('.sx-range button[data-days="7"]'); await page.waitForTimeout(150);
      const after = await page.locator('#sx-trend').getAttribute('aria-label');
      ok(before !== after && /7 days/.test(after), `director: date filter changes the trend (${after})`);
      ok(await page.locator('.sx-range button[data-days="7"]').getAttribute('aria-pressed') === 'true', 'director: filter state is announced');
    }
    ok(!/fx\.(teacher|manager|director)@example\.invalid/.test(await page.locator('.sx-top').innerText()), `${role}: email not in the top bar`);
    await ctx.close();
  }

  // ---- teacher workflow: next lesson → check in → take the register (the existing handlers and endpoints)
  {
    const { ctx, page, st } = await open('teacher', 1440);
    ok(/FX B1 Teens/.test(await page.locator('.sx-next').innerText()), 'teacher: next lesson is the open one');
    await page.click('.sx-next [data-sx="checkin"]');
    await page.waitForTimeout(600);
    ok(st.posts.some(p => p.path === 'teach/checkin' && /c-fx-b1/.test(p.body.key)), 'teacher: check-in goes through teach/checkin');
    ok(/register/i.test(await page.locator('.sx-next [data-sx]').first().innerText()), 'teacher: after check-in the next action is the register');
    await page.click('.sx-next [data-sx="register"]'); await page.waitForTimeout(300);
    ok(await page.locator('#todaybox .reg:not([hidden]) .regrow').count() > 0, 'teacher: register opens in Today');
    await page.click('#todaybox .reg:not([hidden]) .allp'); await page.click('#todaybox .reg:not([hidden]) .savereg'); await page.waitForTimeout(600);
    ok(st.posts.some(p => p.path === 'teach/register' && Object.keys(p.body.marks).length > 0), 'teacher: register saved through teach/register');
    ok(await page.locator('#hq-register-count').innerText() === '2', 'teacher: registers KPI updates');
    // search finds a class and opens it
    await page.fill('#sx-q', 'a2'); await page.waitForTimeout(100);
    ok(await page.locator('#sx-q-list [role="option"]').count() >= 1, 'teacher: search lists matches');
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.waitForTimeout(400);
    ok(/#\/class\/c-fx-a2/.test(page.url()), `teacher: search opens the class (${page.url()})`);
    await ctx.close();
  }
  // ---- manager: today at school, follow-up "Done", add-only expense, the shift timer is untouched
  {
    const { ctx, page, st } = await open('manager', 1440);
    ok(await page.locator('.sx-school li').count() === 5, 'manager: today at school lists every lesson');
    ok(await page.locator('#hrs [data-hrs="out"]').count() === 1, 'manager: admin shift timer still shows Finish work');
    await page.click('#todo [data-done="fx1"]'); await page.waitForTimeout(400);
    ok(st.posts.some(p => p.path === 'admin/tasks/done'), 'manager: follow-up Done uses admin/tasks/done');
    await page.click('.sx-home a[href="#/admin/expense"] >> nth=0'); await page.waitForTimeout(600);
    ok(await page.locator('#hq-exp').count() === 1, 'manager: expense form opens from home');
    await ctx.close();
  }
  // ---- keyboard: skip to content, visible focus, the sidebar on a phone
  {
    const { ctx, page } = await open('teacher', 390);
    const btn = page.locator('.sx-menu-btn');
    ok(await btn.getAttribute('aria-expanded') === 'false', 'phone: menu starts closed');
    await btn.click();
    ok(await btn.getAttribute('aria-expanded') === 'true' && await page.locator('.sx-side nav a').first().isVisible(), 'phone: menu opens');
    await page.keyboard.press('Escape');
    ok(await btn.getAttribute('aria-expanded') === 'false', 'phone: Escape closes the menu');
    await ctx.close();
    const d = await open('director', 1440);
    let f; for (let i = 0; i < 4; i++) {   // the header's logo and Sign out come first, then the skip link, before the sidebar
      await d.page.keyboard.press('Tab');
      f = await d.page.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return { cls: String(e.className), side: !!e.closest('.sx-side'), outline: s.outlineStyle + ' ' + s.outlineWidth, shadow: s.boxShadow }; });
      if (/sx-skip/.test(f.cls) || f.side) break;
    }
    ok(/sx-skip/.test(f.cls), `keyboard: "Skip to today" comes before the sidebar (${f.cls})`);
    await d.page.keyboard.press('Enter'); await d.page.waitForTimeout(100);
    ok(await d.page.evaluate(() => document.activeElement.id) === 'sx-today', 'keyboard: skip link moves focus to Today');
    ok(f.outline !== 'none 0px' || f.shadow !== 'none', 'keyboard: focus is visible');
    await d.ctx.close();
  }
}
await browser.close();
console.log(JSON.stringify(report.map(r => ({ role: r.role, w: r.w, overflow: r.overflow, height: r.height, errors: r.errors.length })), null, 0));
if (!SHOTS_ONLY) { console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }
