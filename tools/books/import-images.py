#!/usr/bin/env python3
"""Put course pictures (made from the IF prompt pack) into the site.

    python3 tools/books/import-images.py <folder with images>…

File names as in the prompt pack: <course>-<slot>.<png|jpg|webp>, e.g. ge-b1-u1.png, ge-b1-u1-read.png,
ge-b1-cover.png, yl-starters-u2-w5.png. Each becomes media/books/<course>/<slot>.webp (longest side 1600 px)
and media/books/index.json lists them, so the coursebook shows them at once; rebuild the slides
(tools/slides/build-ge.py <course>) to put them on the title and reading slides.
"""
import os, re, sys, json
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NAME = re.compile(r'^((?:ge|teens|yl|speak|conv)-[a-z0-9]+)-(cover|u\d+(?:-read|-w\d+)?)\.(png|jpe?g|webp)$', re.I)
out = os.path.join(ROOT, 'media/books'); idx_p = os.path.join(out, 'index.json')
idx = json.load(open(idx_p)) if os.path.exists(idx_p) else {}
n = 0
for src in sys.argv[1:]:
    for dp, _, fs in os.walk(src):
        for f in fs:
            m = NAME.match(f)
            if not m: continue
            c, slot = m.group(1).lower(), m.group(2).lower()
            im = Image.open(os.path.join(dp, f)).convert('RGB'); im.thumbnail((1600, 1600))
            os.makedirs(os.path.join(out, c), exist_ok=True)
            im.save(os.path.join(out, c, slot + '.webp'), 'WEBP', quality=82, method=6)
            idx.setdefault(c, []); 
            if slot not in idx[c]: idx[c].append(slot)
            n += 1
for c in idx: idx[c].sort()
json.dump(idx, open(idx_p, 'w'), separators=(',', ':'))
print(n, 'pictures imported;', sum(len(v) for v in idx.values()), 'in total')
