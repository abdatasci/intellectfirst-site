#!/usr/bin/env python3
"""IF Classroom decks → one PDF per lesson, for the director's own copy (director, 4 Dec 2026: "every update on slides,
my local folder should have the latest updates too"). Each page is a slide as it looks after the last click.

    python3 tools/slides/export-pdf.py OUT_DIR [--manifest M.json] [book or deck prefixes …]

Writes OUT_DIR/<Book title>/<unit> – <title>.pdf and OUT_DIR/manifest.json {deck: version}. With --manifest (the one
already in the director's folder), decks whose version has not changed are skipped. Encrypted decks are read with
~/.if-books-key (k "bk") or the IF content key in ~/.if-content-key (no k), if present.
"""
import json, os, re, sys, io, base64
from PIL import Image
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
args = [a for a in sys.argv[1:]]
OUT = args.pop(0)
MAN = {}
if '--manifest' in args:
    i = args.index('--manifest'); mp = args[i + 1]; del args[i:i + 2]
    if os.path.exists(mp): MAN = json.load(open(mp))
WANT = args
KEYS = {}
for k, f in (('bk', '~/.if-books-key'), ('', '~/.if-content-key'), ('eslb', '~/.if-eslb-key')):
    p = os.path.expanduser(f)
    if os.path.exists(p): KEYS[k] = AESGCM(base64.b64decode(open(p).read().strip()))
IDX = json.load(open(os.path.join(ROOT, 'lessons/index.json')))
BOOKS = {}
try: BOOKS = {b['id']: b['title'] for b in json.load(open(os.environ['BOOKS_JSON']))}   # GET /api/ifadmin/school/books
except Exception: pass
for k, v in {'b-ef-a0': 'English File Beginner (A0)', 'b-ef-b1p': 'English File Intermediate Plus (B1+)', 'b-ef-c1p': 'English File Advanced Plus (C1+)'}.items(): BOOKS.setdefault(k, v)

def safe(s): return re.sub(r'[\\/:*?"<>|]+', '-', s).strip()[:90]

def img(dd, name, d):
    p = os.path.join(dd, name + '.webp')
    if os.path.exists(p): return Image.open(p).convert('RGB')
    a = KEYS.get(d.get('k', ''))
    if not a: raise KeyError('no key for ' + d['id'])
    b = open(os.path.join(dd, name + '.bin'), 'rb').read()
    return Image.open(io.BytesIO(a.decrypt(b[:12], b[12:], None))).convert('RGB')

def main():
    out_man = dict(MAN); n = 0; skipped = []
    for d in IDX['decks']:
        if WANT and not any(d['id'].startswith(w) or d['book'] == w or d['book'] == 'b-' + w for w in WANT): continue
        if MAN.get(d['id']) == d['v']: continue
        dd = os.path.join(ROOT, 'lessons', d['id'])
        try:
            st = json.load(open(os.path.join(dd, 'steps.json'))) if os.path.exists(os.path.join(dd, 'steps.json')) else {}
            pages = []
            for i in range(1, d['slides'] + 1):
                im = img(dd, str(i), d)
                for k, (x, y) in enumerate(st.get(str(i), []), 1): im.paste(img(dd, f'{i}-{k}', d), (x, y))
                if im.width > 1280: im = im.resize((1280, round(im.height * 1280 / im.width)), Image.LANCZOS)
                pages.append(im)
        except KeyError as e:
            skipped.append(d['id']); continue
        book = safe(BOOKS.get(d['book'], d['book']))
        os.makedirs(os.path.join(OUT, book), exist_ok=True)
        fn = os.path.join(OUT, book, safe(f"{d['unit']} – {d['title']}") + '.pdf')
        pages[0].save(fn, save_all=True, append_images=pages[1:], resolution=96, quality=72)
        out_man[d['id']] = d['v']; n += 1
        print(fn[len(OUT) + 1:], flush=True)
    json.dump(out_man, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=0)
    print('exported', n, 'skipped (no key)', len(skipped))

if __name__ == '__main__':
    main()
