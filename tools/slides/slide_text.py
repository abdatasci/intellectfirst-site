"""Slides as text plus pictures, so that a larger-text slide costs a few KB in the repository and not 200 KB (director, 29 Dec 2026).
   A page of the LibreOffice PDF is split into the drawing without words (a picture, stored once for all lessons that share it, by hash)
   and the words with their places; me/app.js draws the words over the picture with the same two fonts. Every state is compared with the
   full page; where the words can't be drawn alike, that region stays a picture.
     texts.json: {"v": 1, "s": {"5": {"a": hash, "t": [[font, size, colour, y, [x, width, word, ...]], ...]}, "5-1": {"b": [x, y, w, h], "a": hash or 0, "t": [...]}}}
     sizes and places in pixels of a 2880 x 1620 slide; "a": 0 = the same drawing as the slide's first state"""
import hashlib, io, os, re, subprocess, tempfile
import pikepdf, pymupdf
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

NAMES = ['Carlito-Regular', 'Carlito-Bold', 'Carlito-Italic', 'Carlito-BoldItalic', 'Caladea-Regular', 'Caladea-Bold', 'Caladea-Italic', 'Caladea-BoldItalic']
FD = '/usr/share/fonts/truetype/crosextra/'; W, H, K = 2880, 1620, 3.0; _f = {}; _cov = {}
def font(i, s):
    if (i, s) not in _f: _f[(i, s)] = ImageFont.truetype(FD + NAMES[i] + '.ttf', s)
    return _f[(i, s)]

def without_words(src, out):
    """The same PDF with the words of our two fonts invisible (other fonts, such as arrows and emoji, stay in the drawing)."""
    pdf = pikepdf.open(src); seen = set()
    def fonts(res): 
        F = res.get('/Font') if res is not None else None
        return {k for k, v in (F.items() if F is not None else []) if str(v.get('/BaseFont', '')).split('+')[-1].lstrip('/') in NAMES}
    def redo(obj, res):
        mine = fonts(res); new = []; hid = False
        for ops, op in pikepdf.parse_content_stream(obj):
            o = str(op)
            if o == 'BT': new.append((ops, op)); hid = False; new.append(([0], pikepdf.Operator('Tr'))); continue
            if o == 'Tr': continue
            if o == 'Tf':
                now = str(ops[0]) in mine; new.append((ops, op)); new.append(([3 if now else 0], pikepdf.Operator('Tr'))); continue
            new.append((ops, op))
        return pikepdf.unparse_content_stream(new)
    def forms(res):
        X = res.get('/XObject') if res is not None else None
        for k, v in (X.items() if X is not None else []):
            if v.get('/Subtype') == '/Form' and v.objgen not in seen:
                seen.add(v.objgen); r = v.get('/Resources', res); forms(r); v.write(redo(v, r))
    for p in pdf.pages:
        r = p.obj.get('/Resources'); 
        while r is None: r = p.obj.Parent.get('/Resources')
        forms(r); p.obj.Contents = pdf.make_stream(redo(p, r))
    pdf.save(out)

def words(page):
    """[font, size, colour, x, y, width, word] in slide pixels, in drawing order"""
    o = []; seq = {}; last = [False]; cover = [(d['seqno'], d['rect']) for d in page.get_drawings() if d.get('fill') is not None and (d.get('fill_opacity') or 0) > .97 and 'f' in d['type']]
    for t in page.get_texttrace():
        for q in t['chars']: seq.setdefault((round(q[2][0], 1), round(q[2][1], 1)), []).append((t['seqno'], chr(q[0])))
    def under(q):      # a later filled shape lies over this letter
        L = seq.get((round(q['origin'][0], 1), round(q['origin'][1], 1))) or []      # letters of two sentences can start at the same place: the letter must be the same too
        M = [m for m in L if m[1] == q['c']] or [m for m in L if m[1] in 'ﬀﬁﬂﬃﬄ'] or L; n = M[0][0] if M else None
        if q['bbox'][2] - q['bbox'][0] < .01: return last[0]      # second letter of a joined sign (tt, fl): goes with the first
        if len({m[0] for m in M}) > 1: L[:] = [m for m in L if m != M[0]]
        x, y = (q['bbox'][0] + q['bbox'][2]) / 2, q['origin'][1] - .25 * (q['bbox'][3] - q['bbox'][1]) * .8
        last[0] = n is not None and any(m > n and r.x0 <= x <= r.x1 and r.y0 <= y <= r.y1 for m, r in cover); return last[0]
    for b in page.get_text('rawdict', flags=pymupdf.TEXT_PRESERVE_LIGATURES | pymupdf.TEXT_PRESERVE_WHITESPACE)['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                n = s['font'].split('+')[-1]
                if n not in NAMES: continue
                if abs(l['dir'][1]) > .001: raise ValueError('turned text')
                i = NAMES.index(n); z = s['size'] * K; c = '%06x' % s['color']; cur = []
                def flush():
                    if not cur: return
                    t = ''.join(q['c'] for q in cur); x = cur[0]['origin'][0] * K; w = cur[-1]['bbox'][2] * K - x; y = cur[0]['origin'][1] * K; nat = font(i, 200).getlength(t) * z / 200
                    if len(t) > 1 and abs(w - nat) > max(.03 * nat, 2):          # spaced letters
                        for q in cur: o.append([i, z, c, q['origin'][0] * K, y, (q['bbox'][2] - q['origin'][0]) * K, q['c']])
                    else: o.append([i, z, c, x, y, w, t])
                    cur.clear()
                for q in s['chars']:
                    if q['c'].isspace() or q['c'] == '\u00a0' or under(q): flush()
                    else: cur.append(q)
                flush()
    return o

def box(w): i, z, c, x, y, l, t = w; return [int(x - .06 * z), int(y - .82 * z), int(x + l + .08 * z) + 1, int(y + .28 * z) + 1]
def paint(im, L, off=(0, 0)):
    """What the browser will draw, near enough to compare."""
    d = ImageDraw.Draw(im)
    for i, z, c, x, y, l, t in L: d.text((x - off[0], y - off[1]), t, font=font(i, round(z)), fill='#' + c, anchor='ls')
    return im
def differ(a, b): return ImageStat.Stat(ImageChops.difference(a, b).convert('L')).mean[0]
def seen(L, full, art):
    """Words that can be seen (not under another shape); None when a word is half covered or see-through."""
    o = []
    for w in L:
        b = box(w); b = [max(0, b[0]), max(0, b[1]), min(W, b[2]), min(H, b[3])]
        if b[2] <= b[0] or b[3] <= b[1]: continue
        f, a = full.crop(b), art.crop(b); m = differ(f, a)
        if m < 1.2: continue
        near = [q for q in L if hit(box(q), b)]; p = paint(a.copy(), near, b); F, A, P = (ImageStat.Stat(q).mean for q in (f, a, p)); want = [y - x for x, y in zip(A, P)]; have = [y - x for x, y in zip(A, F)]
        e = max(abs(x - y) for x, y in zip(want, have)); top = max(map(abs, want))      # as much ink of the same colour as the browser will put there
        if e > max(5, .3 * top): return None, w
        o.append(w)
    return o, None

class Pool:
    def __init__(s, folder): s.dir = folder; os.makedirs(folder, exist_ok=True); s.used = set()
    def put(s, im, q=80, full=False):
        k = hashlib.sha256(im.tobytes() + repr(im.size).encode()).hexdigest()[:16]; f = f'{s.dir}/{k}.webp'; s.used.add(k)
        if not os.path.exists(f):
            if not full: im = im.resize((max(1, round(im.width * .75)), max(1, round(im.height * .75))), Image.LANCZOS)      # drawings without words: 2160 px wide is enough
            im.save(f, 'WEBP', quality=q, method=6)
        return k

def lines(L, off=(0, 0)):
    g = []
    for i, z, c, x, y, l, t in L:
        k = [i, round(z, 1), c, round(y - off[1])]; it = [round(x - off[0]), round(l), t]
        if g and g[-1][:4] == k: g[-1][4] += it
        else: g.append(k + [it])
    return g

def pages(pdf, tmp, name):
    """[(full picture, drawing, words)] for each page"""
    np = f'{tmp}/{name}-n.pdf'; without_words(pdf, np); o = []
    for f, t in ((pdf, 'f'), (np, 'n')): subprocess.run(['pdftoppm', '-r', '216', '-png', f, f'{tmp}/{name}{t}'], check=True, capture_output=True)
    A, B = (sorted(x for x in os.listdir(tmp) if re.fullmatch(re.escape(name + t) + r'-\d+\.png', x)) for t in 'fn'); d = pymupdf.open(pdf)
    for a, b, p in zip(A, B, d): o.append((f'{tmp}/{a}', f'{tmp}/{b}', words(p)))
    return o

def pack(states, pool, key, S, log):
    """states = [(full, drawing, words)] for no click, one click ...; fills S and returns the places of the click pictures"""
    op = lambda x: Image.open(x).convert('RGB').resize((W, H), Image.LANCZOS) if Image.open(x).size != (W, H) else Image.open(x).convert('RGB')
    f0, n0, w0 = op(states[0][0]), op(states[0][1]), states[0][2]; v, bad = seen(w0, f0, n0)
    if v is None: log.append(f'{key}: picture ({bad[-1]})'); S[str(key)] = {'a': pool.put(f0, 88, True), 't': []}; base = f0
    else: S[str(key)] = {'a': pool.put(n0), 't': lines(v)}; base = n0
    prev, st = f0, []
    for k, (f, n, L) in enumerate(states[1:], 1):
        f, n = op(f), op(n); bx = ImageChops.difference(prev, f).convert('L').point(lambda q: 255 if q > 6 else 0).getbbox() or (0, 0, 8, 8)
        v, bad = seen(L, f, n)
        bx = [max(0, bx[0] - 6), max(0, bx[1] - 6), min(W, bx[2] + 6), min(H, bx[3] + 6)]; e = {'b': [bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1]]}
        if v is None:
            q = seen([w for w in L if hit(box(w), bx)], f, n)
            if q[0] is None: log.append(f'{key}-{k}: picture ({q[1][-1]})'); e.update(a=pool.put(f.crop(bx), 88, True), t=[])
            else: v = q[0]
        if v is not None:
            same = max(q[1] for q in ImageChops.difference(n.crop(bx), base.crop(bx)).getextrema()) <= 3
            e.update(a=0 if same else pool.put(n.crop(bx)), t=lines([w for w in v if hit(box(w), bx)], bx))
        S[f'{key}-{k}'] = e; st.append([bx[0], bx[1]]); prev = f
    return st
def hit(a, b): return a[0] < b[2] and a[2] > b[0] and a[1] < b[3] and a[3] > b[1]
