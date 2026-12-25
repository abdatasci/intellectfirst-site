// Builds the slides of the demo online lesson (demo/online-class/lesson/) from slides.html, in the format the lesson room reads:
// <n>.webp, one <n>-<k>.webp patch per click, steps.json. Run: PLAYWRIGHT=/path/to/pw.mjs node tools/online-demo/build-slides.mjs
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, '../../demo/online-class/lesson');
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await p.goto('file://' + join(here, 'slides.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
const steps = {}, n = await p.locator('.s').count();
await p.addStyleTag({ content: '[data-step]{visibility:hidden}[data-step].on{visibility:visible}' });
for (let i = 1; i <= n; i++) {
  const s = p.locator('#s' + i); await s.screenshot({ path: `${out}/${i}.png` });
  const el = s.locator('[data-step]'), k = await el.count(); if (k) steps[i] = [];
  for (let j = 0; j < k; j++) {
    await el.nth(j).evaluate(e => e.classList.add('on'));
    const r = await el.nth(j).evaluate(e => { const a = e.getBoundingClientRect(), q = e.closest('.s').getBoundingClientRect(), m = 44; const x = Math.max(0, Math.floor(a.left - q.left - m)), y = Math.max(0, Math.floor(a.top - q.top - m)); return { x, y, w: Math.min(1440, Math.ceil(a.right - q.left + m)) - x, h: Math.min(810, Math.ceil(a.bottom - q.top + m + 18)) - y, top: q.top + scrollY }; });
    await p.screenshot({ path: `${out}/${i}-${j + 1}.png`, clip: { x: r.x, y: r.y + r.top, width: r.w, height: r.h }, fullPage: true });
    steps[i].push([r.x * 2, r.y * 2]);
  }
}
await b.close();
execFileSync('python3', ['-c', `import sys,glob,os
from PIL import Image
for f in glob.glob(sys.argv[1]+'/*.png'):
    Image.open(f).convert('RGB').save(f[:-3]+'webp',quality=86,method=4); os.remove(f)`, out]);
writeFileSync(out + '/steps.json', JSON.stringify(steps)); console.log(n, 'slides', JSON.stringify(steps));
