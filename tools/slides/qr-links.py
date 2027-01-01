#!/usr/bin/env python3
"""Clickable links for the QR codes on the lesson slides (director, 24 Dec 2026: "add a playable link under the QR so the
teacher presenting can click to play instead of scanning").

The slides are pictures, so a "Scan or click" label on them cannot be clicked. This script reads every QR code on the public
slides (lessons/<deck>/<n>.webp) and writes lessons/qr-links.json: {deck: {slide: [[url, kind, qr box, button box]]}}, boxes as
[x, y, w, h] on a 1600 x 900 slide. me/app.js (qrLinks in mountDeck) draws a button under each code from it.

    pip install zxing-cpp opencv-python-headless
    python3 tools/slides/qr-links.py            # every deck of lessons/index.json
    python3 tools/slides/qr-links.py teens-b1   # only decks whose id starts with this; the rest of the file is kept

Run it again after a deck with QR codes is rebuilt."""
import json, os, re, sys, glob
from multiprocessing import Pool
import cv2, zxingcpp

LESSONS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lessons')
OUT = os.path.join(LESSONS, 'qr-links.json')
cv2.setNumThreads(1)


def kind(url):
    if 'expemo.linguahouse.com' in url: return 'cards'
    if '/a/block-quest/' in url: return 'game'
    if 'youtube.com/' in url or 'youtu.be/' in url: return 'video'
    if 'intellectfirst.com/listen/' in url or 'bbc.co.uk/learningenglish' in url or 'voanews.com/' in url: return 'audio'
    if 'linguahouse.com/r/' in url: return 'play'   # the coursebook's own code: a recording or a video
    return 'read'


# deck prefix -> (gap under the code, height, least width) of the button: it covers the slide's own caption, never the code
LAYOUT = [
    ('teens-b1-', 'cards', (40, 66, 250)),
    ('teens-b1-', None, (80, 46, 216)),
    ('teens-b2-', None, (24, 50, 196)),
    ('teensbook-', None, (64, 46, 220)),
    ('tourism-', None, (64, 46, 220)),
    ('ifge-', None, (22, 54, 290)),
    ('pet-teens-', None, (22, 54, 290)),
    ('ge-', 'video', (14, 62, 0)),
    ('ge-a', 'audio', (14, 62, 0)),
    ('', 'game', (6, 34, 200)),
]


# codes the printed coursebook itself points to the wrong place: no button, the slide and its code stay as they are
# (director, 24 Dec 2026). Teens B2-C1 4.2 slide 46 opens a Canadian (Alberta) help page about bullying, not a recording.
NO_BUTTON = {'https://www.linguahouse.com/r/xWn'}


def where(path):
    """lessons/<deck>/7.webp = slide '7'; lessons/<deck>/x/2.webp = added slide 'x2' (me/app.js reads both names)"""
    d, f = os.path.split(path); x = os.path.basename(d) == 'x'
    return os.path.basename(os.path.dirname(d) if x else d), ('x' if x else '') + f[:-5]


def scan(path):
    im = cv2.imread(path, 0)
    if im is None: return path, []
    f, out = 1600 / im.shape[1], []
    deck = where(path)[0]
    for r in zxingcpp.read_barcodes(im, formats=zxingcpp.BarcodeFormat.QRCode):
        if not r.text.startswith('https://') or r.text in NO_BUTTON: continue
        p = r.position; c = [p.top_left, p.top_right, p.bottom_left, p.bottom_right]
        x0, x1 = min(q.x for q in c) * f, max(q.x for q in c) * f
        y0, y1 = min(q.y for q in c) * f, max(q.y for q in c) * f
        k = kind(r.text)
        own = re.match(r'https://intellectfirst\.com/listen/([^/]+)', r.text)   # no button for a listening that was never recorded
        if own and not os.path.exists(os.path.join(LESSONS, '..', 'listen', 'audio', own[1] + '.mp3')): print('no recording:', deck, os.path.basename(path), r.text); continue
        gap, h, w = next((v for pre, kk, v in LAYOUT if deck.startswith(pre) and kk in (None, k)), (10, 46, 0))
        w = max(w, x1 - x0)
        out.append([r.text, k, [round(v) for v in (x0, y0, x1 - x0, y1 - y0)], [round(v) for v in ((x0 + x1 - w) / 2, y1 + gap, w, h)]])
    return path, out


if __name__ == '__main__':
    pre = sys.argv[1] if len(sys.argv) > 1 else ''
    decks = [d['id'] for d in json.load(open(os.path.join(LESSONS, 'index.json')))['decks'] if d['id'].startswith(pre)]
    res = json.load(open(OUT)) if pre and os.path.exists(OUT) else {}
    for d in decks: res.pop(d, None)
    files = [p for d in decks for p in glob.glob(os.path.join(LESSONS, d, '*.webp')) + glob.glob(os.path.join(LESSONS, d, 'x', '*.webp')) if re.search(r'/\d+\.webp$', p)]
    with Pool() as pool:
        for path, found in pool.imap_unordered(scan, files, 32):
            if found: res.setdefault(where(path)[0], {})[where(path)[1]] = found
    res = {d: {n: res[d][n] for n in sorted(res[d], key=lambda n: (n[0] == "x", int(n.lstrip("x"))))} for d in sorted(res)}
    with open(OUT, 'w') as fh:
        fh.write('{\n' + ',\n'.join(json.dumps(d) + ':' + json.dumps(v, separators=(',', ':')) for d, v in res.items()) + '\n}\n')
    print(len(files), 'slides read;', sum(len(v) for v in res.values()), 'with a QR code in', len(res), 'lessons')
