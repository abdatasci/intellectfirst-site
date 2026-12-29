#!/usr/bin/env python3
"""Larger text on the slides of a deck without changing a word (director, 29 Dec 2026: 20-24 px on a laptop, no tiny text).
   Text grows inside its own card, rows of cards use the empty space under them, the 8-point ONLINE / 1-TO-1 / GROUP line goes to the
   speaker's notes, and eight word cards become two slides of four. Makes the editable deck, the lesson pictures with one patch for each
   click (<out>/lessons/<deck>/x/N.webp ...) and a report of the text size before and after.
     python3 -I larger-text.py <deck.pptx> <out> <deck id> [--skip=title,title]"""
import sys, os, re, copy, json, subprocess, shutil, tempfile
from pptx import Presentation
from pptx.util import Pt, Emu
from pptx.oxml.ns import qn
from PIL import Image, ImageFont, ImageChops

IN = 914400; FD = '/usr/share/fonts/truetype/crosextra/'
FONTS = {('s', 0): 'Caladea-Regular', ('s', 1): 'Caladea-Bold', ('c', 0): 'Carlito-Regular', ('c', 1): 'Carlito-Bold'}; _f = {}
def font(serif, bold):
    k = ('s' if serif else 'c', 1 if bold else 0)
    if k not in _f: _f[k] = ImageFont.truetype(f'{FD}{FONTS[k]}.ttf', 200)
    return _f[k]
def runs(p): return [r for r in p.runs if r.text]
def base(sh): return max([r.font.size.pt for p in sh.text_frame.paragraphs for r in runs(p) if r.font.size] or [0])
def small(sh): return min([r.font.size.pt for p in sh.text_frame.paragraphs for r in runs(p) if r.font.size and r.text.strip()] or [0])

def leaves(shapes, sx=1.0, sy=1.0):
    """Every shape with text and its real size in EMU, also inside groups."""
    for s in shapes:
        if s.shape_type == 6:
            x = s._element.grpSpPr.find(qn('a:xfrm')); e, c = (x.find(qn('a:ext')), x.find(qn('a:chExt'))) if x is not None else (None, None)
            kx = int(e.get('cx')) / max(1, int(c.get('cx'))) if c is not None else 1; ky = int(e.get('cy')) / max(1, int(c.get('cy'))) if c is not None else 1
            yield from leaves(s.shapes, sx * kx, sy * ky)
        elif s.has_text_frame and s.text_frame.text.strip(): yield s, s.width * sx, s.height * sy

def height(sh, k, w):
    """Height in points of the text at k times its size in a box w points wide; None when a word does not fit."""
    tot = 0
    for p in sh.text_frame.paragraphs:
        rs = runs(p); mx = max([(r.font.size.pt if r.font.size else 18) for r in rs] or [base(sh) or 12]) * k; line = 0; n = 1; ls = p.line_spacing if isinstance(p.line_spacing, float) else 1
        ml = int(p._p.get_or_add_pPr().get('marL') or 0) / 12700; W = (w - ml) * .965
        words = []
        for r in rs:
            z = (r.font.size.pt if r.font.size else 18) * k; f = font((r.font.name or '') == 'Cambria', r.font.bold)
            for t in re.findall(r'\s+|[^\s]+', r.text): words.append((t, f.getlength(t) * z / 200))
        glued = []
        for t, l in words:
            if glued and not t.isspace() and not glued[-1][0].isspace(): glued[-1] = (glued[-1][0] + t, glued[-1][1] + l)
            else: glued.append((t, l))
        for t, l in glued:
            if t.isspace(): line += l; continue
            if l > W: return None
            if line + l > W and line: n += 1; line = l
            else: line += l
        sp = sum((q.pt if q is not None and hasattr(q, 'pt') else 0) for q in (p.space_before, p.space_after)); tot += n * mx * 1.22 * ls + sp
    return tot

def room(sh, w, h):
    b = sh.text_frame._txBody.find(qn('a:bodyPr')); g = lambda a, d: int(b.get(a) if b.get(a) is not None else d) / 12700
    return w / 12700 - g('lIns', 91440) - g('rIns', 91440), h / 12700 - g('tIns', 45720) - g('bIns', 45720)

def fits(sh, k, w, h):
    W, H = room(sh, w, h); t = height(sh, k, W); return t is not None and t <= H

def cap(sh, w, h, y):
    z = base(sh); hi = h / IN
    if z >= 26 or z == 0: return z
    if hi < .32: return z                       # small labels in a corner
    if hi < .55 and w / IN < 3.7: return 18     # the row of sentence starters, word bank
    return 28 if z >= 12 else 24

def stretch(sl, H):
    """Rows of cards named XX_00a/b/c use the empty space below them."""
    g = {}
    for s in sl.shapes:
        m = re.match(r'(IN|ANS|OUT)_(\d+)([a-z])$', s.name)
        if m: g.setdefault(m.group(1), []).append((m.group(3), s))
    for pre, L in g.items():
        if pre == 'OUT': continue
        mine = {id(x[1]._element) for x in L}; tops = sorted({x[1].top for x in L if x[0] == 'a'}); hs = {x[1].height for x in L if x[0] == 'a'}
        if not tops or max(hs) > 1.05 * min(hs): continue      # cards of different heights keep their place
        top, bot = tops[0], tops[-1] + max(hs); below = [s.top for s in sl.shapes if id(s._element) not in mine and s.top is not None and s.top >= bot - 9000 and (s.width or 0) < 13 * IN and s.top < H]
        side = [s for s in sl.shapes if id(s._element) not in mine and s.top is not None and s.top < bot and s.top + s.height > top + 9000 and s.width < 12 * IN]
        lim = min(below + [int(7.25 * IN)]) - int(.14 * IN); f = min(1.75, (lim - top) / (bot - top))
        if side and any(s.top + s.height > bot for s in side): f = min(f, 1.0)
        if f < 1.05: continue
        ha = max(hs); rows = {t: [(k, s) for k, s in L if t - 9000 <= s.top < t + ha] for t in tops}      # before anything moves
        for t in tops:
            a = [s for k, s in rows[t] if k == 'a'][0]; oh = a.height; nt = int(top + (t - top) * f); add = int(oh * (f - 1)) if len(tops) == 1 else int(oh * f) - oh
            row = rows[t]
            for k, s in row:
                dy = s.top - t; full = s.height > .9 * oh
                if k == 'a' or full: s.top, s.height = nt + dy, s.height + add
                elif s.height < .6 * IN: s.top = nt + (dy if dy < .25 * IN else dy + add // 2)
                else: s.top, s.height = nt + dy, s.height + add

def notes(sl):
    for s in list(sl.shapes):
        if s.has_text_frame and s.text_frame.text.startswith('ONLINE  ') and s.top > 6.7 * IN:
            t = re.sub(r'\s{3,}', '\n', s.text_frame.text); n = sl.notes_slide.notes_text_frame
            if n is not None: n.text = (n.text + '\n\n' if n.text.strip() else '') + t
            s._element.getparent().remove(s._element); return True
    return False

def grow(sl, W, H):
    L = []
    for s, w, h in leaves(sl.shapes):
        y = s.top / H if s.top is not None else 0; L.append([s, w, h, y, base(s)])
    before = weigh(L); fam = {}
    for x in L:
        s, w, h, y, z = x; top = s.shape_type != 6 and y < .16 and w > 5 * IN and z < 20
        if top and h < .5 * IN and y > .1 and s.text_frame.text.strip() and z >= 12:   # the instruction under the title: as large as one line allows, two lines when there is room
            k = 1.0
            while z * (k + .04) <= 18 and fits_line(s, k + .04, w): k += .04
            resize(s, k); s.height = max(s.height, int(z * k * 1.3 * 12700)); continue
        c = cap(s, w, h, y)
        if y < .1 or z == 0 or c <= z: continue
        k = 1.0
        while z * (k + .03) <= c and fits(s, k + .03, w, h): k += .03
        kk = (round(z, 1), round(w / IN, 1) if h / IN > .55 else 0, re.sub(r'\d+', '', s.name) if '_' in s.name else round(h / IN, 1)); fam.setdefault(kk, []).append((s, k))
    lim = {}
    for v in fam.values():
        for s, q in v: j = (round(s.height / 9144), round(base(s), 1), id(s._element.getparent())); lim[j] = min(lim.get(j, 9), q)
    for v in fam.values():
        k = min(min(q, lim[(round(s.height / 9144), round(base(s), 1), id(s._element.getparent()))]) for s, q in v)
        if k >= 1.05: [resize(s, k) for s, _ in v]
    return before, weigh([[s, w, h, (s.top or 0) / H, base(s)] for s, w, h in leaves(sl.shapes)])
def fits_line(s, k, w): t = height(s, k, w / 12700 - 14); return t is not None and t <= base(s) * k * 1.25
def resize(s, k):
    if k <= 1: return
    for p in s.text_frame.paragraphs:
        for r in runs(p):
            if r.font.size: r.font.size = Pt(int(r.font.size.pt * k * 2) / 2)
    b = s.text_frame._txBody.find(qn('a:bodyPr'))
    for t in ('a:normAutofit', 'a:spAutoFit'):
        for e in b.findall(qn(t)): b.remove(e)
def weigh(L):
    """The size most of the task's words have, and the smallest that carries more than 25 letters."""
    c = {}
    for s, w, h, y, z in L:
        if y < .17 or y > .93: continue
        for p in s.text_frame.paragraphs:
            for r in runs(p):
                if r.font.size and r.text.strip(): c[r.font.size.pt] = c.get(r.font.size.pt, 0) + len(r.text.strip())
    b = {k: v for k, v in c.items() if v >= 25} or c
    return (max(b, key=b.get), min(b), sum(c.values())) if b else (0, 0, 0)

def clicks(sl):
    """What each click shows and hides: [(ids to show, ids to hide)], or None when single paragraphs move."""
    e = sl._element; ms = [x for x in e.iter(qn('p:cTn')) if x.get('nodeType') == 'mainSeq']
    if not ms: return []
    if any(True for _ in e.iter(qn('p:txEl'))): return None
    out = []
    for par in ms[0].find(qn('p:childTnLst')).findall(qn('p:par')):
        a, b = [], []
        for c in par.iter(qn('p:cTn')):
            if c.get('presetClass') in ('entr', 'exit'): [(a if c.get('presetClass') == 'entr' else b).append(t.get('spid')) for t in c.iter(qn('p:spTgt')) if t.get('spid') not in (a if c.get('presetClass') == 'entr' else b)]
        out.append((a, b))
    return out

def split_cards(prs, sl, at):
    """Eight word cards in two rows (groups) on two slides, 2 x 2 each."""
    G = sorted([s for s in sl.shapes if s.shape_type == 6 and 1.7 * IN < s.top < 5.9 * IN], key=lambda s: (s.top, s.left))
    if len(G) != 8 or len({s.width for s in G}) != 1: return None
    new = prs.slides.add_slide(sl.slide_layout)
    for s in list(new.shapes): s._element.getparent().remove(s._element)
    rel = {}
    for r in sl.part.rels.values():
        if 'image' in r.reltype: rel[r.rId] = new.part.relate_to(r.target_part, r.reltype)
    for el in sl.shapes._spTree:
        if el.tag in (qn('p:nvGrpSpPr'), qn('p:grpSpPr')): continue
        n = copy.deepcopy(el)
        for b in n.iter(qn('a:blip')): b.set(qn('r:embed'), rel.get(b.get(qn('r:embed')), b.get(qn('r:embed'))))
        new.shapes._spTree.append(n)
    bg = sl._element.cSld.find(qn('p:bg'))
    if bg is not None: new._element.cSld.insert(0, copy.deepcopy(bg))
    tm = sl._element.find(qn('p:timing'))
    if tm is not None: new._element.append(copy.deepcopy(tm))
    ids = prs.slides._sldIdLst; x = ids[-1]; ids.remove(x); ids.insert(at + 1, x); left, top = G[0].left, G[0].top; right = G[3].left + G[3].width; bot = G[4].top + G[4].height; g = int(.16 * IN)
    for part, s2 in enumerate((sl, new)):
        q = sorted([s for s in s2.shapes if s.shape_type == 6 and 1.7 * IN < s.top < 5.9 * IN], key=lambda s: (s.top, s.left)); w, h = (right - left - g) // 2, (bot - top - g) // 2; keep = q[part * 4:part * 4 + 4]
        for s in q:
            if s not in keep: s._element.getparent().remove(s._element)
        for i, s in enumerate(keep): s.left, s.top, s.width, s.height = left + (i % 2) * (w + g), top + (i // 2) * (h + g), w, h
        t = [s for s in s2.shapes if s.has_text_frame and s.text_frame.text.strip() == 'Words in action'][0]; runs(t.text_frame.paragraphs[0])[0].text = f'Words in action: {"5–8" if part else "1–4"}'; prune(s2)
    return new

def prune(sl):
    """Take animation out for shapes that are no longer on the slide."""
    have = {x.get('id') for x in sl._element.iter(qn('p:cNvPr'))}; e = sl._element.find(qn('p:timing'))
    if e is None: return
    for c in list(e.iter(qn('p:cTn'))):
        if c.get('presetClass') and any(t.get('spid') not in have for t in c.iter(qn('p:spTgt'))): q = c.getparent(); q.getparent().remove(q)
    for ms in [x for x in e.iter(qn('p:cTn')) if x.get('nodeType') == 'mainSeq']:
        L = ms.find(qn('p:childTnLst'))
        for p in list(L):
            if not any(c.get('presetClass') for c in p.iter(qn('p:cTn'))): L.remove(p)
        if not len(L): e.getparent().remove(e); return
    for b in list(e.iter(qn('p:bldP'))):
        if b.get('spid') not in have: b.getparent().remove(b)

def pictures(f, want, out, start):
    """want = [(index in the deck, key)] → N.webp, N-k.webp and steps, one state for each click"""
    prs = Presentation(f); ids = prs.slides._sldIdLst; st = {}; tmp = tempfile.mkdtemp(); mx = 0
    C = {at: clicks(prs.slides[at]) for at, _ in want}; mx = max(len(c) for c in C.values()); jobs = []
    for k in range(mx + 1):
        use = [(at, key) for at, key in want if len(C[at]) >= k]; p = Presentation(f); I = p.slides._sldIdLst
        for at, _ in use:
            sl = p.slides[at]; c = C[at]; hide = {i for a, b in c for i in a if i not in {j for x, y in c[:next(n for n, q in enumerate(c) if i in q[0])] for j in y}}
            for a, b in c[:k]: hide -= set(a); hide |= set(b)
            for e in [x for x in sl._element.iter(qn('p:cNvPr')) if x.get('id') in hide]: q = e.getparent().getparent(); q.getparent().remove(q)
        keep = {at for at, _ in use}
        for i in reversed(range(len(I))):
            if i not in keep: p.part.drop_rel(I[i].rId); I.remove(I[i])
            elif I[i] is not None: p.slides[i if False else list(I).index(I[i])]._element.attrib.pop('show', None)
        p.save(f'{tmp}/s{k}.pptx'); jobs.append((k, sorted(use)))
    def one(j):
        k, use = j; subprocess.run(['soffice', f'-env:UserInstallation=file://{tmp}/lo{k}', '--headless', '--convert-to', 'pdf', '--outdir', tmp, f'{tmp}/s{k}.pptx'], check=True, capture_output=True); subprocess.run(['pdftoppm', '-r', '216', '-png', f'{tmp}/s{k}.pdf', f'{tmp}/p{k}'], check=True, capture_output=True)
        P = sorted(x for x in os.listdir(tmp) if x.startswith(f'p{k}-')); assert len(P) == len(use), (k, len(P), len(use)); return {(key, k): f'{tmp}/{P[i]}' for i, (at, key) in enumerate(use)}
    from concurrent.futures import ThreadPoolExecutor
    pic = {}
    with ThreadPoolExecutor(3) as ex: [pic.update(r) for r in ex.map(one, jobs)]
    os.makedirs(out, exist_ok=True); op = lambda x: Image.open(x).convert('RGB').resize((2880, 1620), Image.LANCZOS)
    for at, key in want:
        a = op(pic[(key, 0)]); a.save(f'{out}/{key}.webp', 'WEBP', quality=88, method=6); L = []
        for k in range(1, len(C[at]) + 1):
            b = op(pic[(key, k)]); bx = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 6 else 0).getbbox() or (0, 0, 8, 8); bx = (max(0, bx[0] - 6), max(0, bx[1] - 6), min(2880, bx[2] + 6), min(1620, bx[3] + 6)); b.crop(bx).save(f'{out}/{key}-{k}.webp', 'WEBP', quality=88, method=6); L.append([bx[0], bx[1]]); a = b
        if L: st[str(key)] = L
    shutil.rmtree(tmp); return st

def live(prs):
    """The slides that the online lesson shows: not hidden, and without the podcast that the director took out."""
    o = []
    for i, s in enumerate(prs.slides):
        if s._element.get('show') == '0': continue
        t = ' '.join(x.text_frame.text for x, _, _ in leaves(s.shapes))
        if re.search(r'podcast (corner|script)|Teen Talk', t, re.I): continue
        o.append(i)
    return o

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; src, out, d = a[:3]; first = int(next((x[8:] for x in sys.argv if x.startswith('--first=')), '3'))
    prs = Presentation(src); W, H = prs.slide_width, prs.slide_height; order, rep, want = [], [], []; k = first; n = 0; i = 0; L = live(prs); el = [prs.slides[j]._element for j in L]; orig = {id(e): m + 1 for m, e in enumerate(el)}
    at = lambda e: next(j for j, s in enumerate(prs.slides) if s._element is e)
    for m, e in enumerate(el, 1):
        j = at(e); sl = prs.slides[j]; t = next((s.text_frame.text for s in sl.shapes if s.has_text_frame and s.top is not None and .4 * IN < s.top < .7 * IN and s.width > 5 * IN), '')
        if t.startswith('Guess the word: ') or m == 1 or clicks(sl) is None: order.append(m); continue
        two = split_cards(prs, sl, j) if t == 'Words in action' else None; hit = []
        for s2 in [sl] + ([two] if two is not None else []):
            notes(s2); stretch(s2, H); b, c = grow(s2, W, H); hit.append((s2, b, c))
        if two is None and hit[0][2][0] < hit[0][1][0] * 1.08 and hit[0][2][1] < hit[0][1][1] * 1.08: order.append(m); rep.append((m, t, *hit[0][1], *hit[0][2][:2], 'same')); continue
        for s2, b, c in hit: order.append(f'x{k}'); want.append((s2._element, k)); rep.append((m, t, *b, *c[:2], f'x{k}')); k += 1
    os.makedirs(f'{out}/pptx', exist_ok=True); f = f'{out}/pptx/{d}.pptx'; prs.save(f); json.dump({'order': order, 'report': rep}, open(f'{out}/{d}.json', 'w'), ensure_ascii=False, indent=0)
    st = pictures(f, [(at(e), k) for e, k in want], f'{out}/lessons/{d}/x', first); json.dump(st, open(f'{out}/{d}-steps.json', 'w'))
    print(d, len(L), 'slides,', len(want), 'new'); [print(*r, sep=' | ') for r in rep]
