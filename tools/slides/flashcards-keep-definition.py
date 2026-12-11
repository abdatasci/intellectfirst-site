#!/usr/bin/env python3
"""Flashcard slides in rendered decks: keep the definition on the card and show the word under it on click
(the click used to replace the whole card with the word). Works on the rendered patches: lessons/<id>/<n>-<k>.webp.
    python3 fix.py <lessons_dir> <deck id> <slide n> [--preview out.png]"""
import sys, json, os
import numpy as np
from PIL import Image, ImageDraw

def navy_box(P):
    a = np.asarray(P).astype(int)
    m = (a[..., 2] > a[..., 0] + 15) & (a.sum(-1) < 260)          # dark navy fill
    ys, xs = np.where(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1, tuple(int(v) for v in np.median(a[m], axis=0))

def p_arr(P): return np.asarray(P.convert('RGB')).astype(int)

def word_rows(P):
    """Rows (from the navy card's top) and width that the word's letters take in an old patch."""
    x0, y0, x1, y1, navy = navy_box(P.convert('RGB'))
    pin = p_arr(P)[y0 + 16:y1 - 16, x0 + 16:x1 - 16]
    gy, gx = np.where(np.abs(pin - np.array(navy)).sum(-1) > 60)
    return 16 + gy.min(), 16 + gy.max() + 1, gx.max() - gx.min() + 9, (y1 - y0), (x1 - x0)

def new_patch(R, P, geom):
    """R = the card as it first appears (definition); P = the old click patch (navy card with the word)."""
    R = R.convert('RGB'); P = P.convert('RGB')
    w, h = P.size
    x0, y0, x1, y1, navy = navy_box(P)
    a = np.asarray(R).astype(int)
    ix0, ix1, iy0, iy1 = x0 + 14, x1 - 14, y0 + 10, y1 - 10        # inside the card, clear of its border
    inner = a[iy0:iy1, ix0:ix1]
    bg = np.median(inner, axis=1)                                   # the card's vertical gradient, one colour a row
    diff = np.abs(inner - bg[:, None, :]).sum(-1)
    ys, xs = np.where(diff > 40)
    if not len(ys): raise ValueError('no definition text found')
    ty0, ty1 = ys.min(), ys.max() + 1
    ch = iy1 - iy0
    band_h = int(round(ch * 0.40))
    band_top = ch - band_h - 6
    target = (band_top - (ty1 - ty0)) // 2                          # definition centred in the space above the band
    shift = target - ty0
    out = np.repeat(bg[:, None, :], ix1 - ix0, axis=1)
    for y in range(max(0, ty0 - 6), min(ch, ty1 + 6)):
        ny = y + shift
        if 0 <= ny < ch: out[ny] = bg[ny][None, :] + (inner[y] - bg[y][None, :])
    res = a.copy(); res[iy0:iy1, ix0:ix1] = np.clip(out, 0, 255)
    img = Image.fromarray(res.astype('uint8'))
    # the word: gold letters cut from the old patch (same rows and one scale for every card), on a navy band
    gy0, gy1, s = geom
    pin = p_arr(P)[y0 + gy0:y0 + gy1, x0 + 16:x1 - 16]
    gx = np.where((np.abs(pin - np.array(navy)).sum(-1) > 60).any(0))[0]
    word = P.crop((x0 + 16 + gx.min() - 4, y0 + gy0, x0 + 16 + gx.max() + 5, y0 + gy1))
    if s < 1: word = word.resize((max(1, round(word.width * s)), max(1, round(word.height * s))), Image.LANCZOS)
    bx0, bx1, by0, by1 = ix0 + 10, ix1 - 10, iy0 + band_top, iy0 + band_top + band_h
    d = ImageDraw.Draw(img, 'RGBA')
    d.rounded_rectangle((bx0, by0, bx1, by1), radius=18, fill=navy + (255,), outline=(201, 162, 39, 255), width=3)
    img.paste(word, ((bx0 + bx1 - word.width) // 2, (by0 + by1 - word.height) // 2))
    return img

def fix(lessons, deck, n, write=True):
    d = os.path.join(lessons, deck)
    steps = json.load(open(os.path.join(d, 'steps.json')))[str(n)]
    base = Image.open(os.path.join(d, f'{n}.webp')).convert('RGB')
    out = []
    Ps = [Image.open(os.path.join(d, f'{n}-{k}.webp')).convert('RGB') for k in range(1, len(steps) + 1)]
    rows = [word_rows(P) for P in Ps]
    gy0, gy1 = min(r[0] for r in rows) - 4, max(r[1] for r in rows) + 4
    ch, cw = rows[0][3] - 20, rows[0][4] - 28
    geom = (gy0, gy1, min(1.0, round(ch * 0.40) * 0.74 / (gy1 - gy0), (cw - 100) / max(r[2] for r in rows)))
    for k, (x, y) in enumerate(steps, 1):
        f = os.path.join(d, f'{n}-{k}.webp'); P = Ps[k - 1]
        img = new_patch(base.crop((x, y, x + P.width, y + P.height)), P, geom)
        out.append((x, y, img))
        if write: img.save(f, 'WEBP', quality=92, method=6)
    return base, out

if __name__ == '__main__':
    lessons, deck, n = sys.argv[1:4]
    prev = sys.argv[5] if len(sys.argv) > 5 else None
    base, out = fix(lessons, deck, n, write=not prev)
    if prev:
        for x, y, img in out: base.paste(img, (x, y))
        base.resize((1440, 810), Image.LANCZOS).save(prev)
