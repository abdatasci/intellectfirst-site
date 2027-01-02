#!/usr/bin/env python3
"""Clickable links for the QR codes in the student booklets (director, 24 Dec 2026): reads every code in a booklet PDF, makes
the code a link and prints a small "Click to listen / watch / read" under it. booklet.py runs it after each build; a page that
already has the link is left alone, so it is safe to run twice.

    pip install pymupdf zxing-cpp numpy
    python3 tools/pet-teens/booklet-links.py lessons/pet-teens-booklet.pdf [more.pdf ...]"""
import os, sys
import numpy as np, pymupdf, zxingcpp

NAVY, YELLOW = (.10, .153, .267), (.95, .81, .42)


def label(url):
    if '/app/' in url: return 'Click to open'
    if 'youtube.com/' in url or 'youtu.be/' in url: return 'Click to watch'
    if 'bbc.co.uk/learningenglish' in url or 'voanews.com/a/' in url or '/listen/' in url: return 'Click to listen'
    return 'Click to read'


def add_links(path):
    doc, n = pymupdf.open(path), 0
    for page in doc:
        have = {l.get('uri') for l in page.get_links()}
        for DPI in (110, 200, 150):      # some codes are only read at a finer size
            px = page.get_pixmap(dpi=DPI, colorspace='gray')
            im = np.frombuffer(px.samples, np.uint8).reshape(px.h, px.stride)[:, :px.w].copy()
            for r in zxingcpp.read_barcodes(im, formats=zxingcpp.BarcodeFormat.QRCode):
                if not r.text.startswith('https://') or r.text in have: continue
                q, k = r.position, 72 / DPI
                x0, y0, x1, y1 = q.top_left.x * k, q.top_left.y * k, q.bottom_right.x * k, q.bottom_right.y * k
                text, size = label(r.text), 6.6
                tw = pymupdf.get_text_length(text, 'hebo', size) + 8
                i, j = min(px.w - 1, int((x0 + x1) / 2 / k)), min(px.h - 1, int((y1 + 10) / k))
                dark = im[j, i] < 110                              # the navy card at the top of a worksheet, or a light box
                app = '/app/' in r.text
                base = y1 + (12.6 if dark else 9 if app else 20)      # under the white frame / inside the app box / under the light box
                x, col = (x0 + x1 - tw) / 2, YELLOW if dark else NAVY
                page.draw_polyline([(x, base - 5.2), (x + 4.8, base - 2.6), (x, base)], color=None, fill=col, closePath=True)
                page.insert_text((x + 8, base), text, fontname='hebo', fontsize=size, color=col)
                page.draw_line((x + 8, base + 1.4), (x + tw, base + 1.4), color=col, width=.5)
                page.insert_link({'kind': pymupdf.LINK_URI, 'from': pymupdf.Rect(min(x0, x) - 3, y0 - 3, max(x1, x + tw) + 3, base + 3), 'uri': r.text})
                n += 1; have.add(r.text)
    if n:
        doc.save(path + '.tmp', garbage=1, deflate=True, use_objstms=1); doc.close(); os.replace(path + '.tmp', path)
    return n


if __name__ == '__main__':
    for p in sys.argv[1:]: print(p, add_links(p), 'links added')
