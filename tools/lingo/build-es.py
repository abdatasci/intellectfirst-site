#!/usr/bin/env python3
"""IF Lingo · Spanish: build the Spain (es-ES) and Latin America (es-MX) course files from one source.

    python3 tools/lingo/build-es.py

Source: tools/lingo/es/<level>-*.js with {{Spain|Latin America}} markers (either side may be empty). Writes
app/courses/lingo-es-<level>.js and app/courses/lingo-es-la-<level>.js. In the Latin American build the pronunciation
guide (the 6th field of a word line) turns the Spanish "th" (z, ce, ci) into "s", as it is said there.
"""
import os, re, glob

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'tools/lingo/es')
MARK = re.compile(r'\{\{((?:[^{}|]|\{(?!\{)|\}(?!\}))*)\|((?:[^{}]|\{(?!\{)|\}(?!\}))*)\}\}')

def pick(s, side):
    prev = None
    while prev != s: prev, s = s, MARK.sub(lambda m: m.group(side), s)
    return s

def la_pron(s):
    def line(l):
        p = l.split('|')
        if len(p) >= 7 and p[5].strip():
            p[5] = p[5].replace('th', 's').replace('TH', 'S').replace('Th', 'S')
        return '|'.join(p)
    return '\n'.join(line(l) for l in s.split('\n'))

def main():
    levels = sorted({os.path.basename(p).split('-')[0] for p in glob.glob(os.path.join(SRC, '*.js'))})
    for lv in levels:
        parts = sorted(glob.glob(os.path.join(SRC, f'{lv}-[0-9]*.js'))) + [p for p in [os.path.join(SRC, f'{lv}-words.js'), os.path.join(SRC, f'{lv}-extra.js')] if os.path.exists(p)]
        src = '\n'.join(open(p).read() for p in parts)
        head = '/* Built by tools/lingo/build-es.py from tools/lingo/es/ — edit the source there. */\n'
        es = pick(src, 1)
        la = la_pron(pick(src, 2))
        la = re.sub(r"'es-(a1|a2|b1|b2)'", r"'es-la-\1'", la)
        for name, out in (('es', es), ('es-la', la)):
            assert '{{' not in out, (name, out[out.index('{{') - 80: out.index('{{') + 80])
            open(os.path.join(ROOT, f'app/courses/lingo-{name}-{lv}.js'), 'w').write(head + out)
        print(lv, len(src), 'chars →', f'lingo-es-{lv}.js, lingo-es-la-{lv}.js')

if __name__ == '__main__':
    main()
