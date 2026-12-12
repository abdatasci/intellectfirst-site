#!/usr/bin/env python3
"""Answer slides in rendered decks ("...: answers", cards "1  question  → answer"): the questions show from the start and
each click adds only the answer (a click used to add the question and its answer together).
Works on the rendered images: the question-only cards are painted into lessons/<id>/<n>.webp; the click patches stay.
    python3 answers-keep-questions.py <lessons_dir> <deck id> [slide n ...] [--dry]   (no slide numbers = find them)"""
import sys, json, os
import numpy as np
from PIL import Image

def bands(a):
    """The answer lines: rows of green text that start at the arrow (x 110-170), each beside a navy number circle."""
    g = (a[..., 1] > a[..., 0] + 45) & (a[..., 1] > a[..., 2] + 5) & (a[..., 1] > 100)
    navy = (a[..., 2] > a[..., 0] + 15) & (a.sum(-1) < 200)
    rows = [y for y in range(a.shape[0]) if g[y, 100:].sum() > 3]
    out, cur = [], []
    for y in rows:
        if cur and y - cur[-1] > 3: out.append(cur); cur = []
        cur.append(y)
    if cur: out.append(cur)
    res = []
    for b in out:
        y0, y1 = b[0], b[-1] + 1
        if y1 - y0 < 12: continue
        xs = np.where(g[y0:y1].any(0))[0]
        if not (110 <= xs.min() <= 175): continue                       # the arrow, not green words in a text
        top = max(0, y0 - 90)
        if navy[top:y1, 20:115].sum() < 300: continue                   # the numbered circle of the card
        res.append((y0, y1))
    return res

def is_answer_card(P):
    a = np.asarray(P.convert('RGB')).astype(int)
    return a.shape[1] >= 1200 and len(bands(a)) > 0

def question_only(P):
    a = np.asarray(P.convert('RGB')).astype(int).copy()
    w = a.shape[1]
    for y0, y1 in bands(a):
        y0, y1 = max(0, y0 - 6), min(a.shape[0], y1 + 6)
        bg = np.median(a[y0:y1, w - 90:w - 40], axis=1)                # the card's colour, row by row
        a[y0:y1, 105:w - 30] = bg[:, None, :]
    return Image.fromarray(a.astype('uint8'))

def fix(d, n, dry=False):
    steps = json.load(open(os.path.join(d, 'steps.json'))).get(str(n)) or []
    base = Image.open(os.path.join(d, f'{n}.webp')).convert('RGB')
    done = 0
    Ps = [Image.open(os.path.join(d, f'{n}-{k}.webp')) for k in range(1, len(steps) + 1) if os.path.exists(os.path.join(d, f'{n}-{k}.webp'))]
    # only slides where every click adds one card "question → answer" (not cumulative patches or answers written into the text)
    if len(Ps) != len(steps) or not Ps or not all(P.height <= 420 and len(bands(np.asarray(P.convert('RGB')).astype(int))) == 1 for P in Ps): return 0
    for P, (x, y) in zip(Ps, steps):
        if not dry: base.paste(question_only(P), (x, y))
        done += 1
    if done and not dry: base.save(os.path.join(d, f'{n}.webp'), 'WEBP', quality=90, method=6)
    return done

if __name__ == '__main__':
    args = [x for x in sys.argv[1:] if not x.startswith('--')]; dry = '--dry' in sys.argv
    root, deck, nums = args[0], args[1], [int(x) for x in args[2:]]
    d = os.path.join(root, deck)
    if not nums: nums = [int(k) for k in json.load(open(os.path.join(d, 'steps.json')))]
    for n in nums:
        c = fix(d, n, dry)
        if c: print(deck, n, c)
