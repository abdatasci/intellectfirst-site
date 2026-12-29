"""New places for the parts of a slide, so that its text can be large: rows use the whole height, a slide that is too full becomes two,
   homework tasks become cards, scans of a page are shown in larger parts. No word is changed or left out."""
import copy, io, re, subprocess, math
from pptx.util import Emu, Pt
from pptx.dml.color import RGBColor
from pptx.oxml.ns import qn
from PIL import Image
IN = 914400; TOP, END = int(1.27 * IN), int(7.22 * IN)
L = None      # larger-text.py (set by it): runs, base, height, room, clicks, prune, resize, leaves

def clone(prs, sl, at):
    new = prs.slides.add_slide(sl.slide_layout)
    from pptx.opc.packuri import PackURI      # a number that no other slide has, also after slides were taken out
    new.part.partname = PackURI(f'/ppt/slides/slide{max(int(re.search(r"(\d+)\.xml", str(p.partname)).group(1)) for p in prs.part.package.iter_parts() if str(p.partname).startswith("/ppt/slides/slide")) + 1}.xml')
    for s in list(new.shapes): s._element.getparent().remove(s._element)
    rel = {r.rId: new.part.relate_to(r.target_part, r.reltype) for r in sl.part.rels.values() if 'image' in r.reltype}
    rel.update({r.rId: new.part.relate_to(r.target_ref, r.reltype, is_external=True) for r in sl.part.rels.values() if r.is_external})
    for el in sl.shapes._spTree:
        if el.tag in (qn('p:nvGrpSpPr'), qn('p:grpSpPr')): continue
        n = copy.deepcopy(el)
        for b in n.iter():
            for a in ('r:embed', 'r:id', 'r:link'):
                if b.get(qn(a)) in rel: b.set(qn(a), rel[b.get(qn(a))])
        new.shapes._spTree.append(n)
    bg = sl._element.cSld.find(qn('p:bg'))
    if bg is not None:
        bg = copy.deepcopy(bg); new._element.cSld.insert(0, bg)
        for b in bg.iter(qn('a:blip')):
            if b.get(qn('r:embed')) in rel: b.set(qn('r:embed'), rel[b.get(qn('r:embed'))])
    tm = sl._element.find(qn('p:timing'))
    if tm is not None: new._element.append(copy.deepcopy(tm))
    if sl.has_notes_slide and new.notes_slide.notes_text_frame is not None: new.notes_slide.notes_text_frame.text = sl.notes_slide.notes_text_frame.text
    ids = prs.slides._sldIdLst; x = ids[-1]; ids.remove(x); ids.insert(at + 1, x); return new
def drop(s): s._element.getparent().remove(s._element)
def cid(s): return s._element.xpath('.//p:cNvPr')[0].get('id')
def title(sl): return next((s for s in sl.shapes if s.has_text_frame and s.top is not None and .4 * IN < s.top < .7 * IN and s.width > 5 * IN), None)
def part(sl, a):
    t = title(sl); r = L.runs(t.text_frame.paragraphs[0])
    if r: r[-1].text = r[-1].text.rstrip() + f' ({a})'

def plain(sl): return any(s.name == 'Text 1' for s in sl.shapes)       # the course's own page design; the other one is made of groups
def qr(sl): return [s for s in sl.shapes if (s.left or 0) > 10.85 * IN and (s.top or 0) > 1.25 * IN and (s.left or 0) + (s.width or 0) < 12.95 * IN and (s.top or 0) + (s.height or 0) < 3.7 * IN and (s.width or 0) < 2 * IN] if any(s.shape_type == 13 and 10.9 * IN < s.left < 11.4 * IN and 1.25 * IN < s.top < 1.7 * IN for s in sl.shapes) else []
def body(sl):
    q = {cid(s) for s in qr(sl)}
    return [s for s in sl.shapes if s.top is not None and s.top >= TOP - 9000 and cid(s) not in q]
def isline(s): return s._element.tag == qn('p:cxnSp') or s.shape_type == 9 or 'Arrow' in s.name or 'Line' in s.name or bool(s._element.xpath('.//a:prstGeom[contains(@prst,"onnector") or @prst="line"]')) or bool(s._element.xpath('./p:spPr/a:ln/a:tailEnd')) and not s.text_frame.text
def chip(s): return s.has_text_frame and not re.match(r'(IN|ANS)_\d+[cf]$', s.name) and s.height < .56 * IN and s.width < (4.6 if s.height < .4 * IN else 3.7) * IN and L.base(s) <= 16.5 and s.width > .5 * IN
def slanted(s): return all(r.font.italic for p in s.text_frame.paragraphs for r in L.runs(p) if r.text.strip())
def barred(s):
    """A paragraph in a grey box with a coloured bar, or on a card: no instruction."""
    for x in s._element.getparent().iter(qn('a:xfrm')):
        o, e = x.find(qn('a:off')), x.find(qn('a:ext'))
        if o is None or x.getparent() is s._element.spPr: continue
        X, Y, W_, H_ = int(o.get('x')), int(o.get('y')), int(e.get('cx')), int(e.get('cy'))
        if W_ < .1 * IN and abs(Y - s.top) < 9000 or H_ < 6 * IN and W_ < 12.5 * IN and X <= s.left and Y <= s.top + 9000 and X + W_ >= s.left + s.width - 9000 and Y + H_ >= s.top + s.height - 9000: return True
    return False
def instr(s): return s.has_text_frame and s.top < 1.45 * IN and s.width > 5 * IN and L.base(s) <= 18 and bool(s.text_frame.text.strip()) and (slanted(s) or not barred(s))

def bands(P):
    o = []
    for s in sorted([s for s in P if not isline(s)], key=lambda s: (s.top, -s.height)):
        if o and s.top < o[-1][1] - .03 * IN: o[-1][1] = max(o[-1][1], s.top + s.height); o[-1][2].append(s)
        else: o.append([s.top, s.top + s.height, [s]])
    return o

def need(b, S):
    """Height of a row when its text has S points; None when a word is too long."""
    t, e, P = b; h = e - t; big = 0
    for s in P:
        if not s.has_text_frame or not s.text_frame.text.strip(): continue
        z = L.base(s)
        if s.width < .5 * IN or chip(s): big = max(big, s.height); continue
        k = (min(S, 18) if instr(s) else S) / z if z else 1; k = max(k, 1.0) if not instr(s) else max(k, 1.0)
        w, _ = L.room(s, s.width, s.height); x = L.height(s, k, w)
        if x is None: return None
        if s.text_frame.text.strip()[:1] in '☐□' and x > S * 1.5: return None      # a word with a box to tick stays on one line
        b0 = s.text_frame._txBody.find(qn('a:bodyPr')); ins = sum(int(b0.get(a) if b0.get(a) is not None else 45720) for a in ('tIns', 'bIns'))
        big = max(big, x * 12700 + ins + .05 * IN + (h - s.height))
    return big or h

def fit(sl, y0=None):
    B = bands(body(sl)); 
    if not B: return None
    free = END - max(TOP, y0 or B[0][0]); g = int(.1 * IN); S = 26.0
    while S >= 11:
        N = [need(b, S) for b in B]
        if None not in N and sum(N) + g * (len(B) - 1) <= free: return S, B, N, free
        S -= .5
    return 0, B, None, free

def special(sl):
    """Slides whose cards have their own inner order (grammar at a glance, words sorted into groups): no new rows."""
    B = body(sl); names = {s.name for s in B}
    return {'IN_00', 'ANS_00e', 'ANS_00f'} <= names or len([s for s in B if s.has_text_frame and not s.text_frame.text.strip() and s.height > 1.8 * IN and s.width < 7.5 * IN and s.width > 2 * IN]) >= 2 and not any(s.has_text_frame and s.width < .5 * IN and s.text_frame.text.strip().isdigit() for s in B)
def glance(sl):
    """Grammar at a glance: the three cards keep their form, head, pattern and example each in one common size."""
    C = [s for s in body(sl) if re.match(r'ANS_\d+[def]$', s.name)]
    if not C or 'IN_00' not in {s.name for s in body(sl)}: return False
    for k, hi in (('d', 22.0), ('e', 24.0), ('f', 24.0)):
        X = [s for s in C if s.name.endswith(k)]; S = hi
        if not X: continue
        while S > L.base(X[0]) and not all(L.fits(s, S / L.base(s), s.width, s.height) for s in X): S -= .5
        for s in X: L.resize(s, S / L.base(s))
    for s in body(sl):
        if s.name == 'IN_00' and L.fits(s, 26 / L.base(s), s.width, s.height): L.resize(s, 26 / L.base(s))
    return True
def lead(sl, push=None):
    """The instruction above a picture: up to 17 points; what stands under it moves down (push: down to this place), or it uses the gap."""
    I = [s for s in body(sl) if instr(s)]
    if not I or L.base(I[0]) >= 16.5: return
    s = I[0]; e = s.top + s.height; R = [x for x in body(sl) if x.top >= e - .05 * IN]; nxt = min([x.top for x in R] or [END]); z = 17.0; me = cid(s)
    while z > L.base(s):
        h = (L.height(s, z / L.base(s), L.room(s, s.width, 1)[0]) or 9999) * 12700 + .03 * IN
        if h <= nxt - s.top - .04 * IN or push is not None and h < 1.05 * IN: break
        z -= .5
    if z <= L.base(s): return
    d = max(0, int(s.top + h + .05 * IN - nxt)); L.resize(s, z / L.base(s)); s.height = int(max(h, s.height)) if d == 0 else int(h); L.fixed.add(s._element)
    if d and push is not None:
        for x in R:
            if x.top < push: x.top += d
    return d
def flow(sl, y0=None):
    """Gives each row the height that the largest common text size needs; arrows move with the rows."""
    r = fit(sl, y0)
    if not r or not r[0]: return r and r[0]
    S, B, N, free = r; g = .1 * IN; same = {}
    for i, b in enumerate(B):      # rows of cards that were equally high stay equally high
        if b[1] - b[0] > .6 * IN and not all(chip(s) or instr(s) for s in b[2]): same.setdefault(round((b[1] - b[0]) / 9144 / 5), []).append(i)
    Q = list(N)
    for v in same.values():
        for i in v: Q[i] = max(N[j] for j in v)
    if sum(Q) + g * (len(B) - 1) <= free: N = Q
    spare = free - sum(N) - g * (len(B) - 1); rows = [i for i, b in enumerate(B) if not all(chip(s) or instr(s) for s in b[2])]
    more = min((.75 if len(rows) <= 3 and all(b[1] - b[0] > .6 * IN for i, b in enumerate(B) if i in rows) else .42 if all(b[1] - b[0] > .75 * IN for i, b in enumerate(B) if i in rows) else .22) * IN, spare * .6 / max(1, len(rows))); g += min(.08 * IN, spare * .3 / max(1, len(B) - 1)); y = max(TOP, y0 or B[0][0]); M = []
    for i, b in enumerate(B): h = N[i] + (more if i in rows else 0); M.append((b[0], b[1], y, y + h)); y += h + g
    def f(v):
        p = None
        for a, b, c, d in M:
            if v < a: return c if p is None else p[3] + (v - p[1]) * (c - p[3]) / max(1, a - p[1])
            if v <= b: return c + (v - a) * (d - c) / max(1, b - a)
            p = (a, b, c, d)
        return M[-1][3] + v - M[-1][1]
    for b in B:      # the common size
        for s in b[2]:
            if s.has_text_frame and s.text_frame.text.strip() and s.width >= .5 * IN and not chip(s): L.resize(s, max(1, (min(S, 18) if instr(s) else S) / L.base(s)))
    for s in [x for x in body(sl) if isline(x)]: a, b = f(s.top), f(s.top + s.height); s.top, s.height = int(a), int(b - a)
    for (a, b, c, d), (_, _, P) in zip(M, B):
        for s in P:
            if s.height >= .8 * (b - a) and not (chip(s) and d - c > 1.15 * (b - a)) and not (s.width < .5 * IN and s.has_text_frame and s.text_frame.text.strip()): t, e = s.top - a, b - s.top - s.height; s.top = int(c + t); s.height = int(d - c - t - e)
            elif s.has_text_frame and s.text_frame.text.strip() and s.width > .5 * IN and not chip(s): t = s.top - a; s.top = int(c + t); s.height = int(s.height + (d - c) - (b - a))
            elif s.top - a < .2 * (b - a) and b - a > .9 * IN: s.top = int(c + s.top - a)
            else: m = (s.top + s.height / 2 - a) / (b - a); s.top = int(c + m * (d - c) - s.height / 2)
    return S

new_top = {}
def cid0(sl): return sl.slide_id
def halves(prs, sl, at):
    """A slide with too many rows becomes two; the instruction and the word bank stand on both."""
    B = bands(body(sl)); C = L.clicks(sl)
    if C is None: return None
    if len({s.text_frame.text.strip() for s in body(sl) if s.has_text_frame and s.width < .5 * IN} & set('abcdefghij')) > 2: return None      # a matching task: both columns stay whole on one slide
    head = []; 
    while B and all(chip(s) or instr(s) for s in B[0][2]): head.append(B.pop(0))
    if len(B) < 4: return None
    N = [need(b, 20) or b[1] - b[0] for b in B]; tot = sum(N); k = min(range(2, len(B) - 1), key=lambda i: abs(sum(N[:i]) - tot / 2))
    while k > 2 and len([s for s in B[k - 1][2] if s.has_text_frame]) == 1 and len([s for s in B[k][2]]) > 2: k -= 1      # a heading stays with its rows
    A, Z = [{cid(s) for b in X for s in b[2]} for X in (B[:k], B[k:])]; W = {cid(s) for b in head for s in b[2]}; ln = [s for s in body(sl) if isline(s)]
    if ln: return None
    new = clone(prs, sl, at); gone = set()
    for a, b in C or []:
        if set(a) & A or (set(b) & A and not set(a) & Z): gone |= {i for i in b if i in W}
    for s2, off, mine in ((sl, Z, A), (new, A | gone, Z)):
        for i, (a, b) in reversed(list(enumerate(C or []))):
            if not (set(a + b) & mine) and set(a + b) & (A | Z): delclick(s2, i)
        for s in list(s2.shapes):
            if cid(s) in off: drop(s)
        L.prune(s2)
    part(sl, 1); part(new, 2)
    if not head: new_top[cid0(new)] = B[0][0]
    return new
def delclick(sl, i):
    m = [x for x in sl._element.iter(qn('p:cTn')) if x.get('nodeType') == 'mainSeq'][0].find(qn('p:childTnLst')); q = m.findall(qn('p:par'))[i]; m.remove(q)

def homework(sl):
    """'Task A: … Task B: …' in one small line over an empty box for notes → one large card for each task."""
    I = [s for s in body(sl) if instr(s) and re.search(r'Task [A-Z]\s*:', s.text_frame.text)]; card = [s for s in body(sl) if s.name == 'IN_00a']
    if not I or not card: return False
    s0, c0 = I[0], card[0]; q = [x.strip() for x in re.split(r'(?=Task [A-Z]\s*:)', s0.text_frame.text) if x.strip()]
    own = {cid(s0), cid(c0)}
    if any(s.has_text_frame and len(s.text_frame.text) > 60 for s in body(sl) if cid(s) not in own): return False
    for s in body(sl):
        if cid(s) not in own: drop(s)
    y, g = 1.45 * IN, .16 * IN; n = len(q); w = 11.6 * IN; el = [copy.deepcopy(s0._element) for _ in q]; ce = [copy.deepcopy(c0._element) for _ in q]; tree = s0._element.getparent(); drop(s0); drop(c0)
    from pptx.shapes.autoshape import Shape
    T = []
    for i, x in enumerate(q):
        tree.append(ce[i]); tree.append(el[i]); c, t = Shape(ce[i], sl.shapes), Shape(el[i], sl.shapes)
        for j, e in enumerate((ce[i], el[i])): e.xpath('.//p:cNvPr')[0].set('id', str(900 + 2 * i + j))
        P = t.text_frame.paragraphs; R = L.runs(P[0])
        for p in P[1:]: p._p.getparent().remove(p._p)
        for r in R[1:]: r._r.getparent().remove(r._r)
        m = re.match(r'(Task [A-Z]\s*:)\s*(.*)', x, re.S); r2 = copy.deepcopy(R[0]._r)
        if m: R[0]._r.addnext(r2); R[0].text = m.group(1) + ' '; R[0].font.bold = True; P[0].runs[1].text = m.group(2)
        else: R[0].text = x
        for r in P[0].runs: r.font.italic = False; r.font.size = Pt(12)
        t.left, t.width, t.name = int(.8 * IN), int(w), f'Task {i}'; T.append((c, t))
    S = 24.0
    while S > 12:
        H = [(L.height(t, S / 12, w / 12700 - 15) or 9999) * 12700 + .35 * IN for _, t in T]
        if sum(H) + g * (n - 1) <= END - y: break
        S -= .5
    ex = min(.35 * IN, (END - y - sum(H) - g * (n - 1)) / n)
    L.prune(sl)
    for (c, t), h in zip(T, H): c.left, c.width = int(.55 * IN), int(12.23 * IN); c.top = t.top = int(y); c.height = t.height = int(h + ex); y += h + ex + g; L.resize(t, S / 12); t.text_frame._txBody.find(qn('a:bodyPr')).set('anchor', 'ctr')
    return True

def wordy(im):
    f = '/tmp/_ocr_%d.png' % id(im); im.convert('L').resize((min(1600, im.width), int(im.height * min(1600, im.width) / im.width))).save(f); t = subprocess.run(['tesseract', f, '-', '-l', 'eng', '--psm', '6'], capture_output=True, text=True, env={'OMP_THREAD_LIMIT': '1', 'PATH': '/usr/bin:/bin'}).stdout
    import os; os.remove(f); return len(re.findall(r'[A-Za-z]{3,}', t))
def scan(prs, sl, at):
    """A cut-out of the course book as a picture: as large as the slide allows; when that is still small, shown in parts, cut at an empty line."""
    q = qr(sl); P = [s for s in body(sl) if s.shape_type == 13 and s.width * s.height > 6 * IN * IN]
    if len(P) != 1: return None
    c = L.clicks(sl)
    if c is None or c and any(i not in {cid(s) for s in sl.shapes if s.shape_type == 13 or not (s.has_text_frame and s.text_frame.text.strip())} for a, b in c for i in a + b): return None
    if c: sl._element.remove(sl._element.find(qn('p:timing')))      # the click only showed the picture
    moved = lead(sl, END); P = [s for s in body(sl) if s.shape_type == 13 and s.width * s.height > 6 * IN * IN]; p = P[0]; pid = cid(p); fr = [s for s in sl.shapes if s.top is not None and s.top > 1.21 * IN and cid(s) != pid and not (s.has_text_frame and s.text_frame.text.strip()) and s.left <= p.left and s.top <= p.top and s.left + s.width >= p.left + p.width and s.top + s.height >= p.top + p.height]
    frid = {cid(s) for s in fr}; rest = [s for s in body(sl) if cid(s) != pid and cid(s) not in frid]; y0 = max([TOP] + [s.top + s.height + .1 * IN for s in rest if s.top + s.height <= p.top + .2 * IN]); y1 = min([END] + [s.top - .1 * IN for s in rest if s.top >= p.top + p.height - .2 * IN])
    if any(s.shape_type == 13 and s.width * s.height > IN * IN for s in rest): return None      # two cut-outs under each other stay together
    if any(not (s.top + s.height <= p.top + .2 * IN or s.top >= p.top + p.height - .2 * IN) for s in rest): return None
    W, H = (10.2 if q else 12.23) * IN - .16 * IN, y1 - y0 - .14 * IN; f1 = f0 = min(W / p.width, H / p.height); cr = [p.crop_left, p.crop_top, p.crop_right, p.crop_bottom]; im = Image.open(io.BytesIO(p.image.blob)).convert('RGB')
    im = im.crop((int(im.width * cr[0]), int(im.height * cr[1]), int(im.width * (1 - cr[2])), int(im.height * (1 - cr[3])))); n = 1; f = f1
    def put(s2, pic, frame, a, b, f):
        w, h = p0[0] * f, p0[1] * f * (b - a); pic.crop_left, pic.crop_right = cr[0], cr[2]; pic.crop_top = cr[1] + (1 - cr[1] - cr[3]) * a; pic.crop_bottom = cr[3] + (1 - cr[1] - cr[3]) * (1 - b)
        pic.width, pic.height = int(w), int(h); pic.left, pic.top = int(.55 * IN + .08 * IN + (W - w) / 2), int(y0 + .07 * IN)
        for s in frame: s.left, s.top, s.width, s.height = pic.left - int(.08 * IN), pic.top - int(.07 * IN), pic.width + int(.16 * IN), pic.height + int(.14 * IN)
    for s in fr: s.name = 'Frame'      # keeps its size later on
    p0 = (p.width, p.height); page = im.height > 1.3 * im.width and im.width > 1200
    if im.getpixel((2, 2))[0] > 235 and im.getpixel((im.width - 3, im.height - 3))[0] > 235:      # without its empty margins
        q_ = im.convert('L').point(lambda v: 255 if v < 215 else 0).getbbox(); m = 14; q_ = (max(0, q_[0] - m), max(0, q_[1] - m), min(im.width, q_[2] + m), min(im.height, q_[3] + m)); w0, h0 = im.size
        cr = [cr[0] + (1 - cr[0] - cr[2]) * q_[0] / w0, cr[1] + (1 - cr[1] - cr[3]) * q_[1] / h0, cr[2] + (1 - cr[0] - cr[2]) * (1 - q_[2] / w0), cr[3] + (1 - cr[1] - cr[3]) * (1 - q_[3] / h0)]; p0 = (p.width * (q_[2] - q_[0]) / w0, p.height * (q_[3] - q_[1]) / h0); im = im.crop(q_); f1 = min(W / p0[0], H / p0[1])
    words = wordy(im) if page or f0 < 1.45 else 0; f1 = min(f1, 2)
    if words > 35:
        f = W / p0[0] * (.98 if page else 1); f = f if page else min(f, 1.75); n = math.ceil(p0[1] * f / H - .04)
        if n > 3 and p0[1] * f / H < 3.4: n = 3
        if n > (6 if page else 4) or f < f1 * 1.2: n, f = 1, f1
    if n == 1:
        if f1 < 1.06 and not moved: return None
        put(sl, p, fr, 0, 1, f1); return [sl]
    if page:
        r = pages(prs, sl, at, im, W * .98, H, .63 * IN + W * .01, y0 + .07 * IN, p, fr, cr)
        if r: return r
        put(sl, p, fr, 0, 1, f1); return [sl]
    g = im.convert('L').resize((400, im.height)); px = g.load(); ink = [max(px[x, y] for x in range(400)) - min(px[x, y] for x in range(400)) for y in range(im.height)]; cut = [0.0]; full = H / (p0[1] * f)
    for i in range(n - 1):
        fair = (1 - cut[-1]) / (n - i); want = int(im.height * min(cut[-1] + min(full, fair * 1.45), 1)); lo = int(im.height * (cut[-1] + min(full, fair) * .6)); runs = []; y = want
        while y > lo:
            if ink[min(y, im.height - 1)] < 26:
                e = y
                while y > lo and ink[y] < 26: y -= 1
                runs.append((e - y, (e + y) // 2)); 
            y -= 1
        if not runs: return [put(sl, p, fr, 0, 1, f1), [sl]][1] if f1 >= 1.06 or moved else None
        big = max(r[0] for r in runs); mid = im.height * (cut[-1] + min(full, fair)); best = min([r for r in runs if r[0] >= .8 * big], key=lambda r: abs(r[1] - mid)); cut.append(best[1] / im.height)
        if 1 - cut[-1] <= full: break
    cut.append(1.0)
    if cut[-1] - cut[-2] > full * 1.02: return [put(sl, p, fr, 0, 1, f1), [sl]][1] if f1 >= 1.06 or moved else None
    out = [sl] + [None] * (len(cut) - 2); pi, fi = cid(p), [cid(s) for s in fr]
    for i in range(len(cut) - 2): out[i + 1] = clone(prs, sl, at + i)
    for i, s2 in enumerate(out): put(s2, next(s for s in s2.shapes if cid(s) == pi), [s for s in s2.shapes if cid(s) in fi], cut[i], cut[i + 1], f); part(s2, i + 1)
    return out

def pages(prs, sl, at, im, W, H, x0, y0, p, fr, cr):
    """A booklet page as large as the slide is wide, read in the right order: a page with two columns shows its text side by side, column one first.
    The page's own top line (publisher and lesson name) is left out, its last lines with the page number and the licence stay small on the first slide."""
    import numpy as np
    A = np.asarray(im.convert('L')) < 200; ih, iw = A.shape; row = A.sum(1)
    rules = [y for y in range(ih) if row[y] > .6 * iw]; a = max([y for y in rules if y < .1 * ih] + [-1]) + 1; z = min([y for y in rules if y > .85 * ih] + [ih]); foot = (z - 2, ih) if z < ih else None
    while a < ih and row[a]: a += 1
    mid = [x for x in range(int(.42 * iw), int(.58 * iw))]; gw = max(8, int(.009 * iw)); C = []
    for x in mid[:-gw]:      # the longest empty strip in the middle is the gap between two columns
        b = A[a:z, x:x + gw].any(1); e = np.flatnonzero(np.concatenate(([True], b, [True]))); d = np.diff(e); q = int(d.argmax())
        C.append((int(d[q]), a + int(e[q]), x + gw // 2))
    best = next(c for c in C if c[0] >= .8 * max(c[0] for c in C))      # the first one: numbers of the second column stand just before its text
    two = best[0] > .4 * (z - a); ya = best[1] if two else a
    if two:      # a gap that ends before the last lines: these come after both columns
        yb = min(z, best[1] + best[0]); r = A[ya:yb]; half = min(r[:, :best[2]].sum(), r[:, best[2]:].sum()); two = half > .15 * r.sum()
        if two:      # the title and its last short line stand above both columns
            while ya < yb and row[ya]: ya += 1      # not from the middle of a line
            G = []; y = ya; gx = best[2]
            while y < yb:
                if not row[y]: y += 1; continue
                f = y
                while y < yb and row[y]: y += 1
                e = np.flatnonzero(A[f:y, gx:].any(0))
                if len(e) and y - f > 5: G.append((f, y, int(e[0]) + gx))
            t = [g[2] // 3 for g in G]; T = max(set(t), key=lambda v: sum(abs(v - o) < 2 for o in t)) * 3 if t else gx      # where the text of column two begins; just before it stands nothing, also on a line with a number
            ya = max([ya] + [f_ for a_, f_, x_ in G if A[a_:f_, max(gx, T - 9):T - 2].any() and f_ < ya + .4 * (yb - ya)])
            e = np.flatnonzero(A[ya:yb, best[2]:].any(1)); ya += max(0, int(e[0]) - 3)
            while ya > a and row[ya]: ya -= 1
        while two and yb < z and yb > ya and row[yb - 1]: yb -= 1
    if not two: yb, ya = z, a
    def blocks(x1, x2, y1, y2):      # lines of text [from, to]
        e = A[y1:y2, x1:x2].any(1); o = []; y = 0
        while y < len(e):
            if e[y]:
                f = y
                while y < len(e) and e[y]: y += 1
                if o and f + y1 - o[-1][1] < 4: o[-1][1] = y + y1
                else: o.append([f + y1, y + y1])
            y += 1
        return o
    def cutup(B, caps):
        """Lines into pieces that fit; a piece ends at a paragraph when one ends in its last third, and never after a heading."""
        o = []; i = 0
        gaps = sorted(B[n + 1][0] - B[n][1] for n in range(len(B) - 1)); wide = gaps[len(gaps) // 2] * 1.5 if gaps else 0
        while i < len(B):
            c = caps(len(o)); n = i
            while n + 1 < len(B) and B[n + 1][1] - B[i][0] <= c: n += 1
            if B[n][1] - B[i][0] > c and n == i and o == []: o.append(None); continue      # not even one line fits beside the title
            if n + 1 < len(B):
                m = [q for q in range(i, n + 1) if B[q + 1][0] - B[q][1] > wide and B[q][1] - B[i][0] > .62 * c and not (q > 0 and q > i and B[q][0] - B[q - 1][1] > wide)]
                if m: n = m[-1]
                elif n > i and B[n][0] - B[n - 1][1] > wide: n -= 1
            o.append((B[i][0], B[n][1])); i = n + 1
        return o
    m = 5; gx = best[2]; top = blocks(0, iw, a, ya) if two else []; t1 = top[0][0] if top else 0; th = top[-1][1] - t1 + 30 if top else 0
    L1 = blocks(0, gx, ya, yb) if two else blocks(0, iw, a, z); L2 = blocks(gx, iw, ya, yb) if two else []; R = blocks(0, iw, yb, z) if two else []
    if L2 and L1: g = sorted(b[0] - c[1] for c, b in zip(L1, L1[1:])); sh = L1[-1][1] + (g[len(g) // 2] if g else 12) - L2[0][0]; V = L1 + [[b + sh, c + sh] for b, c in L2]      # both columns as one long column
    else: V, sh = L1 or L2, 0
    lft = lambda B, x1, x2: max(set(v := [int(np.flatnonzero(A[a_:b_, x1:x2].any(0))[0]) // 3 for a_, b_ in B]), key=v.count) * 3
    dx = max(0, lft(L1, 0, gx) - lft(L2, gx, iw)) if L1 and L2 else 0; CW = max(gx, iw - gx + dx); ew = max(iw, 2 * CW) if two else iw      # both columns start at the same place in a slot
    def split(q):
        """A piece of the long column → its parts on the page."""
        if not two: return [(0, iw, *q, 0)]
        e = L1[-1][1] if L1 else 0; o = []
        if q[0] < e: o.append((0, gx, q[0], min(q[1], e), 0))
        if q[1] > e: b = max(q[0], L2[0][0] + sh); o.append((gx, iw, b - sh, q[1] - sh, b - q[0], dx))
        return o
    def plan(f):
        k = W * f / ew; full = H / k; fh = .36 * IN / k if foot else 0; S = [[(0, iw, t1, t1 + th - 30, 0, 0)] if top else []]; nc = 2 if two else 1
        for n, q in enumerate(cutup(V, lambda n: full - 2 * m - (th + fh if n < nc else 0))):
            while n // nc >= len(S): S.append([])
            if q:
                for x1, x2, y1, y2, dy, *mv in split(q): S[n // nc].append((x1, x2, y1, y2, (0 if n % nc == 0 else CW) + sum(mv), (th if n < nc else 0) + dy))
        if R:      # the last lines or picture under both columns: on the last slide when there is room
            low = max(q[5] + q[3] - q[2] for q in S[-1]) + 24
            if low + R[-1][1] - R[0][0] + (fh if len(S) == 1 else 0) > full - 2 * m: S.append([]); low = 0
            S[-1].append((0, iw, R[0][0], R[-1][1], 0, low))
        return len(S), -f, S
    n, f, S = min((plan(f) for f in (1, .97, .94, .91, .88)), key=lambda q: q[:2]); k = W * -f / ew; x0 += W * (1 + f) / 2; fh = .36 * IN / k if foot else 0
    if n > 7: return None
    pi, fi = cid(p), [cid(s) for s in fr]; w0, h0 = 1 - cr[0] - cr[2], 1 - cr[1] - cr[3]; out = [sl] + [clone(prs, sl, at + i) for i in range(len(S) - 1)]
    for n, (s2, Q) in enumerate(zip(out, S)):
        pic = next(s for s in s2.shapes if cid(s) == pi); F = [s for s in s2.shapes if cid(s) in fi]; low = max(q[5] + q[3] - q[2] for q in Q) + 2 * m; Q = list(Q)
        def show(x1, x2, y1, y2, x, y, z, last):
            nonlocal pic
            t = pic
            if not last: e = copy.deepcopy(pic._element); pic._element.addnext(e); t = next(s for s in s2.shapes if s._element is e); e.xpath('.//p:cNvPr')[0].set('id', str(max(int(v) for v in s2.shapes._spTree.xpath('.//p:cNvPr/@id')) + 1))
            t.crop_left, t.crop_right, t.crop_top, t.crop_bottom = cr[0] + w0 * x1 / iw, cr[2] + w0 * (1 - x2 / iw), cr[1] + h0 * y1 / ih, cr[3] + h0 * (1 - y2 / ih)
            t.left, t.top, t.width, t.height = int(x), int(y), int((x2 - x1) * z), int((y2 - y1) * z)
        if n == 0 and foot: show(0, iw, foot[0], foot[1], x0, y0 + low * k, .34 * IN / (foot[1] - foot[0]), False); low += fh
        for i, q in enumerate(Q): show(q[0], q[1], max(0, q[2] - m), min(ih, q[3] + m), x0 + q[4] * k, y0 + q[5] * k, k, i == len(Q) - 1)
        for s in F: s.fill.solid(); s.fill.fore_color.rgb = RGBColor(255, 255, 255); s.left, s.top, s.width, s.height = int(x0 - W * (1 + f) / 2 - .08 * IN), int(y0 - .07 * IN), int(W + .16 * IN), int(low * k + .14 * IN)
        if len(out) > 1: part(s2, n + 1)
    return out
def pics(sl): return [s for s in body(sl) if s.shape_type == 13 and s.width * s.height > 2.5 * IN * IN]
def words(s): return s.has_text_frame and bool(s.text_frame.text.strip())
def frame(sl, p): return [s for s in body(sl) if s.shape_type != 13 and not words(s) and s.left <= p.left + 9000 and s.top <= p.top + 9000 and s.left + s.width >= p.left + p.width - 9000 and s.top + s.height >= p.top + p.height - 9000 and s.width < p.width + .4 * IN]
def beside(sl):
    """A small picture under rows of text: large on the right, the rows on the left; both stay on one slide."""
    P = pics(sl); c = L.clicks(sl)
    if len(P) != 1 or c is None: return False
    p = P[0]; F = frame(sl, p); own = {cid(p)} | {cid(s) for s in F}; R = [s for s in body(sl) if cid(s) not in own and s.top < 6.9 * IN]
    if not R or any(s.top + s.height > p.top + .1 * IN for s in R): return False
    top = [s for s in R if instr(s) or chip(s)]; tid = {cid(s) for s in top}; rows = [s for s in R if cid(s) not in tid and not (s.has_text_frame and s.width < .5 * IN)]; num = [s for s in R if s.has_text_frame and s.width < .5 * IN]
    if not rows or len(rows) > 12 or max(s.width for s in rows) < 8 * IN: return False
    if len(top) < 4: top = [s for s in top if instr(s)]; tid = {cid(s) for s in top}; rows = [s for s in R if cid(s) not in tid and not (s.has_text_frame and s.width < .5 * IN)]
    lead(sl, None); y = max([TOP] + [s.top + s.height + .12 * IN for s in top]); W = (10.2 if qr(sl) else 12.23) * IN; w = min((END - y) * p.width / p.height, .56 * W); k = w / p.width
    if k < 1.2: return False
    keep = [(s, s.left, s.top, s.width, s.height) for s in rows + num]; lw = W - w - .25 * IN
    for s in rows: s.width = int(s.width - (W - lw))
    par = p._element.getparent(); els = [s._element for s in [*F, p]]; at_ = [list(par).index(e) for e in els]; [par.remove(e) for e in els]
    f = fit(sl); ok = f and f[0] >= 16
    if ok: flow(sl)
    for e, i in sorted(zip(els, at_), key=lambda q: q[1]): par.insert(i, e)
    if not ok:
        for s, *v in keep: s.left, s.top, s.width, s.height = v
        return False
    y = max([y] + [s.top + s.height + .12 * IN for s in body(sl) if cid(s) in tid]); w1 = w; k = min(k, (END - y) / p.height); w = p.width * k      # the rows above may have moved down
    h = p.height * k; x0, y0, w0, h0 = p.left, p.top, p.width, p.height; nx, ny = .55 * IN + W - (w + w1) / 2, y + max(0, (END - y - h) * .3)
    for s in F: s.left, s.top, s.width, s.height = int(nx + (s.left - x0) * k), int(ny + (s.top - y0) * k), int(s.width * k), int(s.height * k)
    p.left, p.top, p.width, p.height = int(nx), int(ny), int(w), int(h); return True
def stacked(prs, sl, at):
    """Several small lines above a picture: all at 17 points; when they take too much room, the long one gets its own slide."""
    P = pics(sl)
    if len(P) != 1 or L.clicks(sl): return None
    p = P[0]; F = frame(sl, p); own = {cid(p)} | {cid(s) for s in F}; R = sorted([s for s in body(sl) if cid(s) not in own and s.top < 6.9 * IN], key=lambda s: s.top)
    if len(R) < 2 or any(not words(s) or s.top > p.top or L.base(s) > 14 or s.width < 8 * IN for s in R): return None
    def put(s2, ids, z, y):
        for s in [s for s in s2.shapes if cid(s) in ids]:
            L.resize(s, z / L.base(s)); h = L.height(s, 1, L.room(s, s.width, 1)[0]) * 12700 + .05 * IN; s.top, s.height = int(y), int(h); y += h + .06 * IN; L.fixed.add(s._element)
        return y
    ids = [cid(s) for s in R]; out = [sl]; low = ids; s3 = sl
    if len(R[0].text_frame.text) > 260:
        s3 = clone(prs, sl, at); out = [sl, s3]; low = ids[1:]
        for s in list(s3.shapes):
            if cid(s) == ids[0]: drop(s)
        for s in list(sl.shapes):
            if cid(s) in set(low) | own: drop(s)
        put(sl, ids[:1], 24, R[0].top); part(sl, 1); part(s3, 2)
    y = put(s3, low, 17, TOP + .05 * IN); q = [s for s in s3.shapes if cid(s) in own]; p2 = next(s for s in q if s.shape_type == 13); d = y + .1 * IN - min(s.top for s in q); k = min(1, (END - y - .15 * IN) / (p2.height + .14 * IN))
    x0, y0 = p2.left, p2.top
    for s in q: s.top, s.left, s.width, s.height = int(y0 + d + (s.top - y0) * k), int(x0 + (s.left - x0) * k), int(s.width * k), int(s.height * k)
    return out
def covered(prs, sl, at):
    """One picture lies on another one and hides words: each gets its own slide, the one that was on top first."""
    P = pics(sl)
    if len(P) != 2 or L.clicks(sl): return None
    a, b = P
    if not (b.left > a.left and b.top > a.top and b.left + b.width < a.left + a.width and b.top < a.top + .8 * a.height): return None
    new = clone(prs, sl, at); ia, ib = cid(a), cid(b); fa = {cid(s) for s in frame(sl, a)}; fb = {cid(s) for s in frame(sl, b)} - fa
    for s in list(sl.shapes):
        if cid(s) in fa | {ia}: drop(s)
    for s in list(new.shapes):
        if cid(s) in fb | {ib}: drop(s)
    lead(sl, END); y = max([TOP] + [s.top + s.height + .1 * IN for s in body(sl) if instr(s)]); k = (END - y) / b.height; b.width, b.height = int(b.width * k), int(b.height * k); b.top = int(y); b.left = int(6.665 * IN - b.width / 2); t0 = [q.text for q in L.runs(title(new).text_frame.paragraphs[0])]; o = [sl] + (scan(prs, new, at + 1) or [new])
    for i, s2 in enumerate(o):
        for q, t in zip(L.runs(title(s2).text_frame.paragraphs[0]), t0): q.text = t
        part(s2, i + 1)
    return o
def notetable(sl):
    """The tall table for notes: its head with the questions large on the left, the rows for the four speakers on the right."""
    P = pics(sl)
    if len(P) != 1: return False
    p = P[0]; im = Image.open(io.BytesIO(p.image.blob)).convert('RGB'); w, h = im.size
    if not (1.4 < h / w < 1.6 and 800 < w < 900): return False
    blue = lambda x, y: im.getpixel((x, y))[2] > 180 and im.getpixel((x, y))[0] < 110
    x = int(w * .1); b = [y for y in range(h // 2) if blue(x, y)]
    if len(b) < 200: return False
    e = b[-1] + 1; mid = next(v for v in range(int(w * .3), int(w * .5)) if not blue(v, b[0] + 60)); lead(sl, END); y0 = max([TOP] + [s.top + s.height + .12 * IN for s in body(sl) if instr(s)])
    for s in frame(sl, p): drop(s)
    W = 10.2 * IN if qr(sl) else 12.23 * IN; bot = h * .965; H = END - y0; wr = min(H / (bot - e) * w * .94, .45 * W); wl = W - wr - .25 * IN
    def piece(x1, y1, x2, y2, l, t, wd, last=False):
        q = p
        if not last: el_ = copy.deepcopy(p._element); p._element.addprevious(el_); q = next(s for s in sl.shapes if s._element is el_); el_.xpath('.//p:cNvPr')[0].set('id', str(max(int(v) for v in sl.shapes._spTree.xpath('.//p:cNvPr/@id')) + 1))
        q.crop_left, q.crop_top, q.crop_right, q.crop_bottom = x1 / w, y1 / h, 1 - x2 / w, 1 - y2 / h; q.left, q.top, q.width, q.height = int(l), int(t), int(wd), int(wd * (y2 - y1) / (x2 - x1)); return q.top + q.height
    c = (b[0] + e) // 2; sw = wr * (mid - w * .04) / (w * .94); z = piece(w * .04, c - 34, mid, c + 34, .55 * IN + W - wr + wr * .01, y0, sw); f = (END - z) / (END - y0); wt = wr * f
    piece(mid + 4, b[0], w * .955, e - 2, .55 * IN, y0, wl); piece(w * .03, e, w * .97, bot, .55 * IN + W - wr, z, wt, True); return True
def ticks(sl):
    """Words with a box to tick: fewer in a row when a word would need two lines."""
    B = [s for s in body(sl) if s.has_text_frame and s.text_frame.text.strip()]; T = [s for s in B if s.text_frame.text.strip()[:1] in '☐□' and s.width < 3.2 * IN]; q = bool(qr(sl))
    if len(T) < 4 or any(s not in T and s.top > T[0].top and s.top < 6.9 * IN for s in B) or any(s.shape_type == 13 for s in body(sl)): return
    m = max(L.width1(s, 20) for s in T) * 12700 + .3 * IN; W = (10.2 if q else 12.23) * IN; g = .2 * IN; n = next(k for k in (4, 3, 2, 1) if (W - g * (k - 1)) / k >= m or k == 1)
    if n > 2 and len(T) % n == 1: n -= 1
    w = (W - g * (n - 1)) / n; y = T[0].top; h = min(.8 * IN, (6.8 * IN - y) / -(-len(T) // n) - g)
    for i, s in enumerate(T): s.left, s.top, s.width, s.height = int(.55 * IN + i % n * (w + g)), int(y + i // n * (h + g)), int(w), int(h)
def paras(prs, sl, at):
    """One card with a long numbered text: the first half of the sentences here, the others on a second slide."""
    X = [s for s in body(sl) if s.has_text_frame and len([p for p in s.text_frame.paragraphs if p.text.strip()]) > 7 and s.top + s.height < 6.95 * IN]
    if len(X) != 1 or L.clicks(sl): return None
    x = cid(X[0]); P = [p for p in X[0].text_frame.paragraphs]; k = [i for i, p in enumerate(P) if re.match(r'\d+[.)]', p.text.strip())]; h = [i for i, p in enumerate(P) if re.fullmatch(r'(Person|Student|Speaker|Role) [A-H1-8]:?', p.text.strip())]
    if len(h) >= 4: k = h      # role cards: two on each slide
    elif len(k) < 6 or k[-1] - k[0] != len(k) - 1: return None
    mid = k[len(k) // 2]; new = clone(prs, sl, at)
    for a, s2 in enumerate((sl, new)):
        s = next(s for s in s2.shapes if cid(s) == x)
        for i, p in enumerate(list(s.text_frame.paragraphs)):
            if (i < mid) == bool(a): p._p.getparent().remove(p._p)
        part(s2, a + 1)
    return new
def groups(sl): return [s for s in sl.shapes if s.shape_type == 6]
def inner(s, z0=True):
    """No empty edge inside a low text box: two lines fit at 18 points."""
    b = s.text_frame._txBody.find(qn('a:bodyPr')); [b.set(a, '0') for a in ('tIns', 'bIns')]
def wall(prs, sl, at, n, cols, y0=1.95, y1=5.86, name=None):
    """2n equal cards in a grid → two slides with n larger cards each."""
    G = sorted([s for s in groups(sl) if 1.7 * IN < s.top < 5.9 * IN], key=lambda s: (round(s.top / IN, 1), s.left))
    if len(G) != 2 * n or max(s.width for s in G) > 1.05 * min(s.width for s in G): return None
    new = clone(prs, sl, at); ids = [cid(s) for s in G]; g = .16 * IN; rows = n // cols; w = (12.26 * IN - g * (cols - 1)) / cols; h = ((y1 - y0) * IN - g * (rows - 1)) / rows
    for part_, s2 in enumerate((sl, new)):
        q = {cid(s): s for s in groups(s2)}
        for i, x in enumerate(ids):
            if i // n != part_: drop(q[x]); continue
            j = i % n; s = q[x]; s.left, s.top, s.width, s.height = int(.55 * IN + (j % cols) * (w + g)), int(y0 * IN + (j // cols) * (h + g)), int(w), int(h)
        t = title(s2); r = L.runs(t.text_frame.paragraphs[0]); r[-1].text += f': {part_ * n + 1}–{part_ * n + n}'; L.prune(s2)
    return new
def kxy(g):
    x = g._element.grpSpPr.find(qn('a:xfrm')); e, c = x.find(qn('a:ext')), x.find(qn('a:chExt')); return int(e.get('cx')) / int(c.get('cx')), int(e.get('cy')) / int(c.get('cy'))
def wordcards(sl):
    """Meaning and example of each word card share the room under the word."""
    G = [s for s in groups(sl) if 1.7 * IN < s.top < 5.9 * IN]; C = []
    for g in G:
        T = [s for s in g.shapes if s.has_text_frame and s.text_frame.text.strip()]
        if len(T) != 3: return
        kx, ky = kxy(g)
        for t in T[1:]: inner(t); [t.text_frame._txBody.find(qn('a:bodyPr')).set(a, '0') for a in ('lIns', 'rIns')]; t.left, t.width = int(min(q.left for q in g.shapes) + .09 * IN), int(2.74 * IN)
        bot = max(s.top + s.height for s in g.shapes) - .1 * IN; C.append((T, kx, ky, T[0].top + T[0].height + .05 * IN, bot))
    S = 24.0
    while S > 14:
        N = [[L.height(t, S / L.base(t), t.width * kx / 12700) for t in T[1:]] for T, kx, ky, a, b in C]
        if all(None not in n and sum(n) * 12700 <= (b - a) * ky * .97 for n, (T, kx, ky, a, b) in zip(N, C)): break
        S -= .5
    for n, (T, kx, ky, a, b) in zip(N, C):
        f = (b - a) / sum(n); y = a
        for t, h in zip(T[1:], n):
            for p in t.text_frame.paragraphs:
                for r in L.runs(p): r.font.size = Pt(S)
            t.top, t.height = int(y), int(h * f); y += h * f; t.text_frame._txBody.find(qn('a:bodyPr')).set('anchor', 'ctr'); L.fixed.add(t._element)
def notecards(sl):
    """Question wall: number in the corner, the question over the whole note, all questions in one size."""
    C = []
    for g in [s for s in groups(sl) if 1.7 * IN < s.top < 5.9 * IN]:
        T = [s for s in g.shapes if s.has_text_frame and s.text_frame.text.strip()]
        if len(T) != 2: return
        card = [s for s in g.shapes if s.width > 2.5 * IN and not (s.has_text_frame and s.text_frame.text.strip())][-1]; kx, ky = kxy(g); t = T[1]; inner(t); t.left, t.width = int(card.left + .1 * IN), int(card.width - .15 * IN)
        t.top = int(T[0].top + .27 * IN); t.height = int(card.top + card.height - .04 * IN - t.top); t.text_frame._txBody.find(qn('a:bodyPr')).set('anchor', 'ctr'); C.append((t, kx, ky)); L.fixed.add(t._element)
    S = 24.0
    while S > 13 and not all((L.height(t, S / L.base(t), t.width * kx / 12700 - 14.4) or 999) * 12700 <= t.height * ky for t, kx, ky in C): S -= .5
    for t, _, _ in C:
        for p in t.text_frame.paragraphs:
            for r in L.runs(p): r.font.size = Pt(S)
def someone(sl):
    """Find someone who: the nine squares take the whole width, the three questions stand in a row under them."""
    G = sorted([s for s in groups(sl) if 1.7 * IN < s.top < 5.9 * IN], key=lambda s: (round(s.top / IN, 1), s.left)); ask = [g for g in G if g.width > 3.2 * IN]; q = [g for g in G if g not in ask]
    if len(q) != 9 or len(ask) != 1: return
    q.sort(key=lambda s: (round(s.top / IN, 1), s.left)); A = ask[0]; w, h, g = 3.98 * IN, 1.0 * IN, .145 * IN
    for i, s in enumerate(q):
        s.left, s.top, s.width, s.height = int(.55 * IN + (i % 3) * (w + g)), int(1.88 * IN + (i // 3) * (h + .07 * IN)), int(w), int(h); T = [t for t in s.shapes if t.has_text_frame and t.text_frame.text.strip()]; top = min(t.top for t in s.shapes)
        if len(T) == 2:
            box_ = [x for x in s.shapes if not x.text_frame.text.strip() and x.height == T[1].height]; inner(T[0]); T[0].top, T[0].height = int(top + .1 * IN), int(.86 * IN)
            for x in box_ + [T[1]]: x.top, x.height = int(top + .97 * IN), int(.21 * IN)
    P = list(A.shapes); T = [t for t in P if t.has_text_frame and t.text_frame.text.strip()]; pill = [t for t in P if t.has_text_frame and not t.text_frame.text.strip() and t.height == T[1].height]
    x0, y0 = A.left, 5.08 * IN; e = A._element.grpSpPr.find(qn('a:xfrm'))
    for a, (vx, vy) in (('a:off', (.55 * IN, y0)), ('a:chOff', (.55 * IN, y0))): e.find(qn(a)).set('x', str(int(vx))); e.find(qn(a)).set('y', str(int(vy)))
    for a in ('a:ext', 'a:chExt'): e.find(qn(a)).set('cx', str(int(12.26 * IN))); e.find(qn(a)).set('cy', str(int(.86 * IN)))
    P[0].left, P[0].top, P[0].width, P[0].height = [int(v * IN) for v in (.58, 5.13, 12.23, .81)]; P[1].left, P[1].top, P[1].width, P[1].height = [int(v * IN) for v in (.55, 5.08, 12.23, .8)]; P[2].left, P[2].top, P[2].height = int(.55 * IN), int(y0), int(.8 * IN)
    T[0].left, T[0].top, T[0].width, T[0].height = [int(v * IN) for v in (.72, 5.08, 1.75, .8)]; T[0].text_frame._txBody.find(qn('a:bodyPr')).set('anchor', 'ctr'); L.fixed.add(T[0]._element); n = len(T) - 1; pw = 10.1 / n
    for i, (t, b) in enumerate(zip(T[1:], pill)):
        for s in (t, b): s.left, s.top, s.width, s.height = int((2.5 + i * pw) * IN), int(5.18 * IN), int((pw - .12) * IN), int(.6 * IN)
        inner(t)
def model(sl):
    """Model answer: higher rows, so that two lines fit at 20 points."""
    G = sorted([s for s in groups(sl) if 1.7 * IN < s.top < 5.9 * IN], key=lambda s: s.top)
    if len(G) != 5: return
    y = 1.93 * IN
    for i, g in enumerate(G):
        T = [t for t in g.shapes if t.has_text_frame and t.text_frame.text.strip()]; h = (.7 if not i else .76) * IN; g.top, g.height = int(y), int(h); y += h + .055 * IN; P = list(g.shapes)
        if not i:
            t = max(T, key=lambda t: len(t.text_frame.text)); z = 24.0; inner(t); t.top, t.height = P[1].top, P[1].height
            while z > 14 and (L.height(t, z / L.base(t), t.width / 12700 - 14.4) or 99) * 12700 > .6 * IN: z -= .5
            for p in t.text_frame.paragraphs:
                for q in L.runs(p): q.font.size = Pt(z)
            L.fixed.add(t._element)
        if i: [L.fixed.add(t._element) for t in T[:-1]]; t = T[-1]; t.top, t.height = P[1].top, P[1].height; d = int(.3 * IN); t.left -= d; t.width += d + int(.1 * IN); inner(t)
def stairs(sl):
    """Part 3: the three steps get lower steps and higher cards."""
    G = sorted([s for s in groups(sl) if 1.7 * IN < s.top < 5.9 * IN], key=lambda s: s.left)
    if len(G) != 3: return
    for i, g in enumerate(G):
        P = list(g.shapes); body_ = [s for s in P if s.height > 1.2 * IN and s.width > 3.8 * IN and not s.text_frame.text.strip()][:2]; T = [s for s in P if s.has_text_frame and len(s.text_frame.text) > 24]
        if len(body_) != 2 or not T: return
        top = body_[1].top; d = int((1.95 + (2 - i) * .22) * IN) - top; bot = body_[1].top + body_[1].height; hd = [s for s in P if s not in body_ and s.top < top + .6 * IN]
        for s in body_: s.top += d; s.height -= d
        for s in hd: s.top += d
        y = top + d + .7 * IN; h = (bot - .1 * IN - y) / len(T)
        for j, t in enumerate(T):
            fr = [s for s in P if s not in hd and s not in body_ and s is not t and s.top < t.top + t.height / 2 < s.top + s.height]; m = t.top + t.height / 2
            for s in fr: k = .07 * IN if s.width < .2 * IN else 0; s.top, s.height = int(y + j * h + k), int(h - .08 * IN - 2 * k)
            t.top, t.height = int(y + j * h), int(h - .08 * IN); inner(t)
        e = g._element.grpSpPr.find(qn('a:xfrm'))
        for a in ('a:off', 'a:chOff'): e.find(qn(a)).set('y', str(int(e.find(qn(a)).get('y')) + d))
        for a in ('a:ext', 'a:chExt'): e.find(qn(a)).set('cy', str(int(e.find(qn(a)).get('cy')) - d))
def ovals(sl):
    """Part 2: larger ovals in the map of notes."""
    for g in groups(sl):
        O = [s for s in g.shapes if s.name.startswith('Oval') and s.width > 1.8 * IN]
        if len(O) != 4: continue
        x0, y0 = g.left, g.top; T = [t for t in g.shapes if t.has_text_frame and t.text_frame.text.strip()]
        for o in O:
            t = min(T, key=lambda t: abs(t.left + t.width / 2 - o.left - o.width / 2) + abs(t.top + t.height / 2 - o.top - o.height / 2)); r = o.left > x0 + 2.4 * IN; b = o.top > y0 + 1.8 * IN
            o.width, o.height = int(2.62 * IN), int(1.28 * IN); o.left = int(x0 + (2.98 if r else .13) * IN); o.top = int(y0 + (2.5 if b else .12) * IN)
            t.left, t.top, t.width, t.height = o.left + int(.2 * IN), o.top + int(.1 * IN), o.width - int(.4 * IN), o.height - int(.2 * IN); inner(t)

LET = re.compile(r'(?:^|\s)([a-j])\.\s+')
def letters(prs, sl, nxt):
    """All endings a.–h. squeezed into the last row → a second column beside the numbered rows; returns True when the next slide was used up."""
    if L.clicks(sl): return None
    R = []      # rows: [card, number, text]
    for b in bands([s for s in body(sl)]):
        P = b[2]; t = [s for s in P if s.has_text_frame and s.width > 5 * IN and s.text_frame.text.strip()]; n = [s for s in P if s.has_text_frame and s.width < .5 * IN]; c = [s for s in P if s not in t and s not in n]
        if len(t) == 1 and len(n) == 1 and len(c) == 1: R.append([c[0], n[0], t[0]])
        elif R: return None
    if len(R) < 3: return None
    last = R[-1][2].text_frame.text; p = LET.split(last); own = p[0].strip()
    if len(p) < 7 or not own or any(LET.search(r[2].text_frame.text) for r in R[:-1]): return None
    I = [(p[i], re.sub(r'\s+', ' ', p[i + 1]).strip()) for i in range(1, len(p), 2)]; used = False
    if nxt is not None and title(nxt) is not None and title(nxt).text_frame.text == title(sl).text_frame.text:
        T = [s for s in body(nxt) if s.has_text_frame and s.text_frame.text.strip() and not s.text_frame.text.startswith('ONLINE  ')]; t2 = ' '.join(s.text_frame.text for s in T); q = LET.split(t2)
        if len(T) == 1 and not q[0].strip() and q[1] == chr(ord(I[-1][0]) + 1): I += [(q[i], re.sub(r'\s+', ' ', q[i + 1]).strip()) for i in range(1, len(q), 2)]; used = True
    if len(I) < len(R) - 1 or len(I) > len(R) + 2: return None
    from pptx.shapes.autoshape import Shape
    def say(s, x):
        P = s.text_frame.paragraphs; q = L.runs(P[0])
        for z in P[1:]: z._p.getparent().remove(z._p)
        for z in q[1:]: z._r.getparent().remove(z._r)
        q[0].text = x
    say(R[-1][2], own); z0 = 18 if max(len(x) for _, x in I) < 110 else 15; one = max(L.base(r[2]) for r in R); n = 950; y = R[0][0].top; full = R[0][0].left + R[0][0].width; lw = max(3.3 * IN, min(5.2 * IN, max(L.width1(r[2], 20) for r in R) * 12700 + .75 * IN)); h = .5 * IN; col = []
    for i in range(max(len(R), len(I))):
        if i < len(R):
            for s in R[i]: s.top = int(y + i * (h + .08 * IN)); s.height = int(h) if s.width > .5 * IN else s.height
            R[i][1].top += int((h - R[i][1].height) / 2); R[i][0].width = int(lw); R[i][2].width = int(lw - .6 * IN)
            for q in L.runs(R[i][2].text_frame.paragraphs[0]): q.font.size = Pt(z0)
        if i < len(I):
            src = R[min(i, len(R) - 1)]; new = []
            for s in src: e = copy.deepcopy(s._element); src[0]._element.getparent().append(e); n += 1; e.xpath('.//p:cNvPr')[0].set('id', str(n)); new.append(Shape(e, sl.shapes))
            dx = lw + .25 * IN
            for s in new: s.left = int(s.left + dx); s.top = int(y + i * (h + .08 * IN)) + (int((h - s.height) / 2) if s.width < .5 * IN else 0)
            new[0].width = int(full - new[0].left); new[2].width = int(full - new[2].left - .05 * IN); say(new[1], I[i][0]); say(new[2], I[i][1])
            for q in L.runs(new[2].text_frame.paragraphs[0]): q.font.size = Pt(z0)
    return used
