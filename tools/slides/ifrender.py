"""Shared renderer for IF Classroom slide decks built from HTML (light IF style, click animations like the English File decks).

render(slides, outdir, label) — slides: list of full HTML pages (1440 x 810 CSS px). Any element with data-k="n" is
hidden at first and appears on click n (several elements can share a number). Writes outdir/N.webp (1920 x 1080),
outdir/N-k.webp (the changed area for click k) and outdir/steps.json ({"N": [[x, y], …]}), the format IF Classroom
already plays for the English File decks (each patch fades in over the slide). Returns (slide count, step count, hash).
"""
import io, os, re, json, hashlib
from PIL import Image, ImageChops

FIT = 728          # lowest point (CSS px) the content may reach before the footer
SHOW = "(k => { document.querySelectorAll('[data-k]').forEach(e => { e.style.visibility = (+e.dataset.k <= k) ? 'visible' : 'hidden'; }); })"

def _low(pg):
    return pg.evaluate("Math.max(...[...document.querySelectorAll('.body, .body *')].map(x => x.getBoundingClientRect().bottom), 0)")

def _shot(pg):
    return Image.open(io.BytesIO(pg.screenshot(type='png'))).convert('RGB')

def _webp(im):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=88, method=6); return b.getvalue()

def render(pg, slides, outdir, label='', foot=None):
    os.makedirs(outdir, exist_ok=True)
    for f in os.listdir(outdir):
        if re.match(r'\d+(-\d+)?\.(webp|bin)$|steps\.json$', f): os.remove(os.path.join(outdir, f))
    h, steps, total = hashlib.md5(), {}, 0
    for i, html in enumerate(slides, 1):
        if foot and 'class="s title' not in html and 'class="s part' not in html: html = html.replace('</div></body>', foot(i) + '</div></body>')
        pg.set_content(html); pg.evaluate('document.fonts.ready')
        n = pg.evaluate("Math.max(0, ...[...document.querySelectorAll('[data-k]')].map(e => +e.dataset.k))")
        pg.evaluate(SHOW + '(99)')                      # fit with everything shown
        low = _low(pg)
        if low > FIT:
            for z in (0.92, 0.85, 0.78, 0.72, 0.66, 0.6):
                pg.evaluate(f"document.querySelector('.body').style.zoom = {z}")
                low = _low(pg)
                if low <= FIT: break
            if low > FIT: print('  STILL TOO LONG', label, i, round(low), flush=True)
        pg.evaluate(SHOW + '(0)')
        prev = _shot(pg); data = _webp(prev)
        open(os.path.join(outdir, f'{i}.webp'), 'wb').write(data); h.update(data)
        pos = []
        for k in range(1, n + 1):
            pg.evaluate(SHOW + f'({k})')
            cur = _shot(pg); box = ImageChops.difference(prev, cur).getbbox()
            if not box: box = (0, 0, 2, 2)
            x0, y0, x1, y1 = max(0, box[0] - 2), max(0, box[1] - 2), min(cur.width, box[2] + 2), min(cur.height, box[3] + 2)
            data = _webp(cur.crop((x0, y0, x1, y1)))
            open(os.path.join(outdir, f'{i}-{k}.webp'), 'wb').write(data); h.update(data)
            pos.append([x0, y0]); prev = cur
        if pos: steps[str(i)] = pos; total += len(pos)
    if steps: json.dump(steps, open(os.path.join(outdir, 'steps.json'), 'w'), separators=(',', ':'))
    return len(slides), total, h.hexdigest()[:8]
