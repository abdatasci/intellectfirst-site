#!/usr/bin/env python3
"""Put course pictures (made from the IF prompt pack) into the site.

    python3 tools/books/import-images.py <folder with images>…

File names as in the prompt pack: <course>-<slot>.<png|jpg|webp>, e.g. ge-b1-u1.png, ge-b1-u1-read.png,
ge-b1-cover.png, yl-starters-u2.png. Young learners' word cards are named by picture, pic-<name>.png
(e.g. pic-bus.png): they go to media/books/pics/ and app/pics-img.js, so the IF App and every coursebook
show them in place of the drawn/emoji picture (bump pics-img.js?v= in the pages after importing). Each becomes media/books/<course>/<slot>.webp (longest side 1600 px)
and media/books/index.json lists them, so the coursebook shows them at once; rebuild the slides
(tools/slides/build-ge.py <course>) to put them on the title and reading slides.
"""
import os, re, sys, json
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PIC = re.compile(r'^pic-([a-z0-9]+)\.(png|jpe?g|webp)$', re.I)
NAME = re.compile(r'^((?:ge|teens|yl|speak|conv)-[a-z0-9]+)-(cover|u\d+(?:-read|-w\d+)?)\.(png|jpe?g|webp)$', re.I)
out = os.path.join(ROOT, 'media/books'); idx_p = os.path.join(out, 'index.json')
idx = json.load(open(idx_p)) if os.path.exists(idx_p) else {}
n = 0
for src in sys.argv[1:]:
    for dp, _, fs in os.walk(src):
        for f in fs:
            m, pm = NAME.match(f), PIC.match(f)
            if pm: c, slot, size = 'pics', pm.group(1).lower(), 800
            elif m: c, slot, size = m.group(1).lower(), m.group(2).lower(), 1600
            else: continue
            im = Image.open(os.path.join(dp, f)).convert('RGB'); im.thumbnail((size, size))
            os.makedirs(os.path.join(out, c), exist_ok=True)
            im.save(os.path.join(out, c, slot + '.webp'), 'WEBP', quality=82, method=6)
            idx.setdefault(c, []); 
            if slot not in idx[c]: idx[c].append(slot)
            n += 1
for c in idx: idx[c].sort()
json.dump(idx, open(idx_p, 'w'), separators=(',', ':'))
open(os.path.join(ROOT, 'app/pics-img.js'), 'w').write('/* Uploaded cartoon word cards in media/books/pics (made by tools/books/import-images.py). */\nwindow.IFX_PIC_IMG = ' + json.dumps(idx.get('pics', [])) + ';\n')
print(n, 'pictures imported;', sum(len(v) for v in idx.values()), 'in total')
