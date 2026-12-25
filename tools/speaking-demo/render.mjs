// node tools/speaking-demo/render.mjs <svg-dir> <out-dir>   SVG drawings -> WebP pictures for the demo
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [src, out] = process.argv.slice(2);
const b = await chromium.launch(), page = await b.newPage();
for (const f of readdirSync(src).filter((x) => x.endsWith('.svg'))) {
  const svg = readFileSync(`${src}/${f}`, 'utf8'), [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/).map(Number);
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`);
  await page.evaluate(() => document.fonts.ready);
  const png = (await page.screenshot({ type: 'png' })).toString('base64');
  const webp = await page.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .9).split(',')[1]; }, png);
  writeFileSync(`${out}/${f.replace('.svg', '.webp')}`, Buffer.from(webp, 'base64')); console.log(f, w, h, Math.round(webp.length * .75 / 1024) + ' KB');
}
await b.close();
