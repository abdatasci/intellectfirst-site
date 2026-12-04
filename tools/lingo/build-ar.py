#!/usr/bin/env python3
"""IF Lingo · Arabic: join the course sources into app/courses (no conversion: Modern Standard and Egyptian are written
separately, because their words and grammar differ).

    python3 tools/lingo/build-ar.py

tools/lingo/ar/<level>-*.js → app/courses/lingo-ar-<level>.js (Modern Standard, ar-SA)
tools/lingo/ar-eg/<level>-*.js → app/courses/lingo-ar-eg-<level>.js (Egyptian, ar-EG)
"""
import os, glob

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for src, name in (('ar', 'ar'), ('ar-eg', 'ar-eg')):
    d = os.path.join(ROOT, 'tools/lingo', src)
    for lv in sorted({os.path.basename(p).split('-')[0] for p in glob.glob(os.path.join(d, '*.js'))}):
        parts = sorted(glob.glob(os.path.join(d, f'{lv}-[0-9]*.js'))) + [p for p in [os.path.join(d, f'{lv}-words.js'), os.path.join(d, f'{lv}-extra.js')] if os.path.exists(p)]
        out = f'/* Built by tools/lingo/build-ar.py from tools/lingo/{src}/ — edit the source there. */\n' + '\n'.join(open(p).read() for p in parts)
        open(os.path.join(ROOT, f'app/courses/lingo-{name}-{lv}.js'), 'w').write(out)
        print(src, lv, len(out))
