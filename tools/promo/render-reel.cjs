/* Render an HTML reel (window.seek(t), window.DURATION) to an MP4: node tools/promo/render-reel.cjs <html> <out.mp4> [fps] [audio] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const [html, out, fpsArg, audio] = process.argv.slice(2), fps = +(fpsArg || 30);
  const dir = fs.mkdtempSync(path.join(path.dirname(out), 'frames-'));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve(html)); await p.waitForFunction('window.READY === true', null, { timeout: 30000 }); await p.waitForTimeout(500);
  const dur = await p.evaluate('window.DURATION'), n = Math.round(dur * fps);
  for (let i = 0; i < n; i++) { await p.evaluate(t => window.seek(t), i / fps); await p.screenshot({ path: path.join(dir, String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 90 }); }
  await b.close();
  const args = ['-y', '-framerate', String(fps), '-i', path.join(dir, '%05d.jpg')];
  if (audio) args.push('-i', audio, '-shortest', '-c:a', 'aac', '-b:a', '160k');
  args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', out);
  execFileSync('ffmpeg', args, { stdio: 'ignore' });
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(out, n, 'frames');
})();
