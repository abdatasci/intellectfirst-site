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
from PIL import ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import slide_text as T, slide_layout as Y, matching_arrows as M, play_review as P
Y.L = sys.modules[__name__]; fixed = set()

IN = 914400; FD = '/usr/share/fonts/truetype/crosextra/'
FONTS = {('s', 0): 'Caladea-Regular', ('s', 1): 'Caladea-Bold', ('c', 0): 'Carlito-Regular', ('c', 1): 'Carlito-Bold'}; _f = {}
def font(serif, bold):
    k = ('s' if serif else 'c', 1 if bold else 0)
    if k not in _f: _f[k] = ImageFont.truetype(f'{FD}{FONTS[k]}.ttf', 200)
    return _f[k]
def width1(sh, z): return sum(font((r.font.name or '') == 'Cambria', r.font.bold).getlength(r.text) for p in sh.text_frame.paragraphs for r in runs(p)) * z / 200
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

def grow(sl, W, H, done=False):
    L = []
    for s, w, h in leaves(sl.shapes):
        y = s.top / H if s.top is not None else 0; L.append([s, w, h, y, base(s)])
    before = weigh(L); fam = {}
    for x in L:
        s, w, h, y, z = x
        if s._element in fixed or done and not Y.chip(s): continue
        if s.shape_type != 6 and '_' not in s.name and h < .75 * IN and s.name.startswith('TextBox') and z < 19 and w > 2 * IN and s.height == h: Y.inner(s)
        top = s.shape_type != 6 and y < .16 and w > 5 * IN and z < 20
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
        if y < .17 or y > .93 or y < .26 and w > 5 * IN and all(r.font.italic for p in s.text_frame.paragraphs for r in runs(p)): continue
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
    """want = [(index in the deck, key)] → texts.json (words and drawings of each state) and steps, one state for each click"""
    prs = Presentation(f); tmp = tempfile.mkdtemp(); C = {at: clicks(prs.slides[at]) for at, _ in want}; mx = max(len(c) for c in C.values()); jobs = []
    for k in range(mx + 1):
        use = [(at, key) for at, key in want if len(C[at]) >= k]; p = Presentation(f); I = p.slides._sldIdLst
        for at, _ in use:
            sl = p.slides[at]; c = C[at]; hide = {i for a, b in c for i in a if i not in {j for x, y in c[:next(n for n, q in enumerate(c) if i in q[0])] for j in y}}
            for a, b in c[:k]: hide -= set(a); hide |= set(b)
            for e in [x for x in sl._element.iter(qn('p:cNvPr')) if x.get('id') in hide]: q = e.getparent().getparent(); q.getparent().remove(q)
            sl._element.attrib.pop('show', None)
        keep = {at for at, _ in use}
        for i in reversed(range(len(I))):
            if i not in keep: p.part.drop_rel(I[i].rId); I.remove(I[i])
        p.save(f'{tmp}/s{k}.pptx'); jobs.append((k, sorted(use)))
    def one(j):
        k, use = j; subprocess.run(['soffice', f'-env:UserInstallation=file://{tmp}/lo{k}', '--headless', '--convert-to', 'pdf', '--outdir', tmp, f'{tmp}/s{k}.pptx'], check=True, capture_output=True)
        P = T.pages(f'{tmp}/s{k}.pdf', tmp, f'p{k}'); assert len(P) == len(use), (k, len(P), len(use)); return {(key, k): P[i] for i, (at, key) in enumerate(use)}
    from concurrent.futures import ThreadPoolExecutor
    pic = {}; JOBS = int(os.environ.get('JOBS', '3'))
    with ThreadPoolExecutor(JOBS) as ex: [pic.update(r) for r in ex.map(one, jobs)]
    os.makedirs(out, exist_ok=True); S, st, log = {}, {}, []; pool = T.Pool(os.path.join(out, '../../x-art'))
    keep = os.environ.get('KEEP')      # small copies of every finished page, to compare with what the browser draws (check-words.mjs)
    for at, key in want:
        if keep:
            os.makedirs(keep, exist_ok=True); from PIL import Image
            for k in range(len(C[at]) + 1): Image.open(pic[(key, k)][0]).convert('RGB').resize((1440, 810), Image.LANCZOS).save(f'{keep}/{key}-{k}.png')
        L = T.pack([pic[(key, k)] for k in range(len(C[at]) + 1)], pool, key, S, log)
        if L: st[str(key)] = L
    json.dump({'v': 1, 's': S}, open(f'{out}/texts.json', 'w'), ensure_ascii=False, separators=(',', ':')); shutil.rmtree(tmp); print('kept as pictures:', log); return st

def live(prs):
    """The slides that the online lesson shows: not hidden, and without the podcast that the director took out."""
    o = []
    for i, s in enumerate(prs.slides):
        if s._element.get('show') == '0': continue
        t = Y.title(s) or next((x for x in s.shapes if x.has_text_frame and .4 * IN < (x.top or 0) < .8 * IN and x.width > 5 * IN), None); t = t.text_frame.text if t is not None else ''
        if re.search(r'podcast (corner|script)|^Teen Talk', t, re.I): continue
        o.append(i)
    return o

def head(sl):
    """A long title ends before the labels on the right."""
    s = Y.title(sl); R = [x.left for x in sl.shapes if x.has_text_frame and x.top is not None and .25 * IN < x.top < .6 * IN and x.width < 3 * IN and x.left > 5 * IN and x.text_frame.text.strip()]
    if s is None or not R: return
    k = min(1, (min(min(R) - s.left, s.width) / 12700 - 18) / max(1, width1(s, base(s))))
    if k < 1:
        for p in s.text_frame.paragraphs:
            for r in runs(p): r.font.size = Pt(int(r.font.size.pt * k * 2) / 2)
def tabs(sl):
    """A label of one line in a low bar becomes smaller rather than breaking into two lines."""
    for s, w, h in leaves(sl.shapes):
        if (.2 * IN < h < .5 * IN or h < .8 * IN and len(s.text_frame.text.split()) < 4 and w < 3 * IN) and w > .8 * IN and len(s.text_frame.paragraphs) == 1:
            z = base(s); b = (room(s, w, h)[0] - 2) * .9
            while z > 9 and width1(s, z) > b: z -= .5
            if z < base(s):
                for r in runs(s.text_frame.paragraphs[0]): r.font.size = Pt(z)
def larger(prs, sl, at, t, nxt, W, H):
    """[slides] that take the place of this one; the first is sl itself. Tells also whether the next slide went into it."""
    out, used = [sl], False
    if Y.plain(sl):
        r = Y.letters(prs, sl, nxt)
        if r is not None: used = r
        if Y.homework(sl): return [sl], used, True
        q = Y.covered(prs, sl, at) or Y.stacked(prs, sl, at)
        if q: return q, used, True
        if Y.notetable(sl) or Y.beside(sl): return out, used, True
        q = Y.scan(prs, sl, at)
        if q: out = q
        elif not any(s.shape_type == 13 and s.width * s.height > 4 * IN * IN for s in Y.body(sl)) and clicks(sl) is not None:
            if Y.special(sl): done = Y.glance(sl); Y.lead(sl); return out, used, done
            Y.ticks(sl); f = Y.fit(sl)
            if f is None or f[0] < 17:
                two = Y.paras(prs, sl, at)
                if two is not None: return [sl, two], used, all([(Y.flow(x) or 0) >= 12 for x in (sl, two)])
            if f and f[0] < 18:
                two = Y.halves(prs, sl, at)
                if two is not None: out = [sl, two]
            return out, used, all([(Y.flow(x, Y.new_top.get(x.slide_id)) or 0) >= 12 for x in out])
        else: Y.lead(sl)
    elif t == 'Words in action':
        two = Y.wall(prs, sl, at, 4, 2); out += [two] if two is not None else []; [Y.wordcards(x) for x in out]
    elif t.startswith('Question wall'): two = Y.wall(prs, sl, at, 6, 3); out += [two] if two is not None else []; [Y.notecards(x) for x in out]
    elif t.startswith('Find someone'): Y.someone(sl)
    elif t.startswith('Model answer'): Y.model(sl)
    elif t.startswith('Part 3'): Y.stairs(sl)
    elif t.startswith('Part 2'): Y.ovals(sl)
    return out, used, False

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; src, out, d = a[:3]; DRY = '--dry' in sys.argv
    prs = Presentation(src); W, H = prs.slide_width, prs.slide_height; order, rep, want, gone = [], [], [], []; k = 1; L = live(prs); el = [prs.slides[j]._element for j in L]; skip = False
    if os.path.exists(os.path.join(os.path.dirname(src), 'live-questions.json')):      # the picture talk: the questions that stand online now
        Q = json.load(open(os.path.join(os.path.dirname(src), 'live-questions.json'))).get(d)
        for sl in prs.slides:
            if Q and any(s.has_text_frame and s.text_frame.text.startswith('Picture talk') for s in sl.shapes):
                c = [s for s in sl.shapes if re.match(r'IN_0\dc$', s.name)]; assert len(c) == 4, 'picture talk'
                for s, x in zip(c, Q): r = runs(s.text_frame.paragraphs[0]); r[0].text = x; [setattr(z, 'text', '') for z in r[1:]]
                for s in sl.shapes:
                    if s.has_text_frame and s.text_frame.text == 'BOOKS CLOSED' and s.top < .3 * IN: runs(s.text_frame.paragraphs[0])[0].text = 'PART 1  ·  BEFORE THE BOOK'
    at = lambda e: next(j for j, s in enumerate(prs.slides) if s._element is e)
    keep = {id(e) for e in el}; gone = [s._element for s in prs.slides if id(s._element) not in keep and s._element.get('show') != '0']      # the podcast that the director took out of the lessons
    for sl in prs.slides:      # a paragraph has one set of properties, at its start (some had a second one between the words)
        for p in sl._element.iter(qn('a:p')):
            q = p.findall(qn('a:pPr'))
            for x in q[1:]: p.remove(x)
            if len(q) > 1: p.replace(q[0], q[-1]) if p[0] is q[0] else p.insert(0, q[-1])
    for m, e in enumerate(el, 1):
        if skip: skip = False; continue
        j = at(e); sl = prs.slides[j]; tt = Y.title(sl); t = tt.text_frame.text if tt is not None else ''; b0 = weigh([[s, w, h, (s.top or 0) / H, base(s)] for s, w, h in leaves(sl.shapes)])
        if t.startswith('Guess the word: '): order.append(f'x{k}'); want.append((e, k)); k += 1; continue
        if m == 1 or clicks(sl) is None: order.append(m); rep.append((m, t, *b0, *b0[:2], 'same')); continue
        notes(sl); nx = prs.slides[at(el[m])] if m < len(el) else None; O, skip, done = larger(prs, sl, j, t, nx, W, H)
        for s2 in O:
            head(s2)
            for x in s2.shapes:      # words sorted into columns: as large as their narrow row allows
                if re.match(r'ANS_\d+$', x.name) and x.height < .3 * IN and 0 < base(x) < 12: Y.inner(x); x.height = int(.3 * IN); resize(x, 15 / base(x)); fixed.add(x._element)
            if not done and Y.plain(s2): stretch(s2, H)
            _, c = grow(s2, W, H, done); order.append(f'x{k}'); want.append((s2._element, k)); Y.plain(s2) or tabs(s2); rep.append((m, t, *b0, *c[:2], f'x{k}')); k += 1
        if skip: gone.append(el[m])
    for e2 in gone: at2 = at(e2); prs.part.drop_rel(prs.slides._sldIdLst[at2].rId); prs.slides._sldIdLst.remove(prs.slides._sldIdLst[at2])
    base_of = lambda m: m if m <= 5 else m - 1      # the number of the picture online: "Guess the word" was one slide there
    E = [s._element for s in prs.slides if s._element.get('show') != '0']; assert len(E) == len(order); name = {id(e): o for e, o in zip(E, order)}; new = []      # matching answers: both columns stay, one arrow for each click
    def add(e):
        if id(e) not in name: name[id(e)] = None; new.append(e)
    pairs = M.arrows(prs, d, E, add)
    G = P.plans().get(d); topic = next((x.text_frame.text.split(':', 1)[1].strip() for sl in prs.slides for x in sl.shapes if x.has_text_frame and x.text_frame.text.startswith('Alias & Charades:')), None)      # no card fillers at the end, one optional "Play & review" slide (play_review.py)
    P.swap(prs); E[:] = [e for e in E if any(e is sl._element for sl in prs.slides)]
    if G: e = P.add(prs, G.get('title') or topic, G['games'], G.get('course', 'IF Academy'))._element; E.append(e); add(e)
    want = [(e, n) for e, n in want if any(e is x for x in E)]
    for e in new: name[id(e)] = f'x{k}'; want.append((e, k)); k += 1
    order = [name[id(e)] for e in E]; assert [s._element for s in prs.slides if s._element.get('show') != '0'] == E
    order = [base_of(o) if isinstance(o, int) else o for o in order]; os.makedirs(f'{out}/pptx', exist_ok=True); f = f'{out}/pptx/{d}.pptx'; prs.save(f); json.dump({'order': order, 'report': rep}, open(f'{out}/{d}.json', 'w'), ensure_ascii=False, indent=0)
    json.dump(pairs, open(f'{out}/{d}-pairs.json', 'w'), ensure_ascii=False, indent=1)
    print(d, len(L), 'slides became', len(order)); [print(*r, sep=' | ') for r in rep]
    if DRY: sys.exit()
    st = pictures(f, [(at(e), k) for e, k in want], f'{out}/lessons/{d}/x', 1); json.dump(st, open(f'{out}/lessons/{d}/x/steps.json', 'w'), separators=(',', ':'))
