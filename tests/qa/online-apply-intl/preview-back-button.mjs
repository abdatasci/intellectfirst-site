// Real-click check of the apply form's ← Back on a Deploy Preview (22 Dec 2026). Never submits: POST /api/online/apply is blocked.
//   BASE=https://deploy-preview-192--intellect-first-academy.netlify.app PW=/path/to/playwright/index.mjs CHROME=/usr/bin/google-chrome node tests/qa/online-apply-intl/preview-back-button.mjs
const { chromium } = await import(process.env.PW || 'playwright');
const BASE = process.env.BASE || 'https://deploy-preview-192--intellect-first-academy.netlify.app';
const br = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: process.env.HTTPS_PROXY ? ['--proxy-server=' + process.env.HTTPS_PROXY] : [] });
let pass = 0, failN = 0; const ok = (c, m) => { c ? pass++ : failN++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
for (const w of (process.env.W ? process.env.W.split(',').map(Number) : [375, 390, 430])) {
  const ctx = await br.newContext({ viewport: { width: w, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, ignoreHTTPSErrors: true });
  await ctx.addInitScript(() => localStorage.setItem('if.lang', 'en'));
  await ctx.route('**/api/online/apply', r => { console.log('BLOCKED a submit'); r.abort(); });   // never submit
  await ctx.route(/app\.netlify\.com/, r => r.abort()); await ctx.route(/mc\.yandex|fonts\.g/, r => r.abort());
  const p = await ctx.newPage();
  await p.goto(BASE + '/online/apply/?new=1', { waitUntil: 'load' });
  const ver = await p.evaluate(() => (document.querySelector('script[src*="if-nav.js"]') || {}).src || '');
  console.log(`[${w}px] page served with ${ver.split('?')[1]}`);
  await p.waitForSelector('.opt[data-v="other"]'); await p.waitForSelector('.ifnav', { timeout: 15000 });
  await p.evaluate(() => document.querySelectorAll('[data-netlify-deploy-id]').forEach(e => e.remove()));   // dismiss the Netlify preview drawer, as Dot did
  await p.click('.opt[data-v="other"]'); await p.fill('#cn', 'The Gambia'); await p.selectOption('#tz', '0'); await p.click('#kn');
  await p.click('.opt[data-v="B1"]'); await p.click('.chip[data-v="speak"]'); await p.click('#kn');
  await p.click('.opt[data-v="speak4"]'); await p.click('.opt[data-v="any"]');
  await p.waitForSelector('#d1 .chip'); await p.click('#d1 .chip[data-v="mon"]'); await p.click('#d2 .chip[data-v="day"]'); await p.click('#kn');
  await p.fill('#nm', 'QA Fixture'); await p.fill('#ct', '@qa_fixture'); await p.click('#kn');
  await p.waitForSelector('dl.sum'); await p.waitForTimeout(1200);
  const step = await p.textContent('.step-n');
  const r = await p.evaluate(() => { const g = s => { const b = document.querySelector(s).getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
    const kb = g('#kb'), e = document.elementFromPoint(kb.x + kb.w / 2, kb.y + kb.h / 2); return { kb, pill: g('.ifnav'), hit: e ? (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + e.className) : null, pillBottom: document.querySelector('.ifnav').style.bottom }; });
  console.log(`[${w}px] ${step.trim()}: #kb ${JSON.stringify(r.kb)} pill ${JSON.stringify(r.pill)} elementFromPoint(#kb centre) = ${r.hit}, pill bottom ${r.pillBottom}`);
  ok(r.hit === '#kb', `[${w}px] hit test at ← Back centre lands on the form button`);
  // a real pointer tap at the centre of ← Back: must go back to step 7
  await p.mouse.click(r.kb.x + r.kb.w / 2, r.kb.y + r.kb.h / 2); await p.waitForTimeout(500);
  const after = (await p.$('.step-n')) ? await p.textContent('.step-n') : 'left the form: ' + p.url(); ok(/7 \/ 8/.test(after), `[${w}px] real click on ← Back: "${step.trim()}" → "${after.trim()}"`);
  
  await ctx.close();
}
await br.close(); console.log(`${pass} passed, ${failN} failed`);
