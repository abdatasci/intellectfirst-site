#!/usr/bin/env python3
"""English File decks, part 2 rebuilt page by page (director, 14 Dec 2026).

"Show the page screenshots one after the other so they are readable, each with its answer slide next to it, and every
question with an answer or a line." The lesson's book part (Student's Book pages, Grammar Bank and Vocabulary Bank pages,
in the order the lesson uses them) becomes: one slide per half page, large, then the answer slide(s) for the exercises on
it, each answer revealed on its own click. IF's own slides stay as they are.

    python3 tools/slides/ef-answer-deck.py lesson.json deck.pptx sb.pdf out.pptx [audio.json]

lesson.json (the director's Yandex Disk, never in this public repo: it holds the book's answer keys):
  replace       slide numbers of the old book part to take out; insert_after: where the new part goes
  text_fixes    [old, new] text replacements for IF's own slides (international names and places)
  slides        {"page": "sb"|"gb"|"vb", "p": printed page, "crop": [x0, y0, x1, y1] (fractions), "part", "tasks": [..], "audio"}
                {"answers": eyebrow, "title", "audio", "cards": [{"h", "items": [[prompt, answer]], "cols", "open", "lines"}]}
  audio         {"6.6": store file} for the play buttons; writes audio.json for the new slide numbers when asked.
PDF page = printed page + 1 (English File Intermediate 5th edition).
"""
import json, sys, os, io, copy, subprocess, tempfile
from lxml import etree
from pptx import Presentation
from pptx.util import Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from PIL import Image

L, DECK, PDF, OUT = sys.argv[1:5]
AUD_OUT = sys.argv[5] if len(sys.argv) > 5 else None
C = json.load(open(L))
NS = {'p': 'http://schemas.openxmlformats.org/presentationml/2006/main', 'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
P = '{%s}' % NS['p']; A = '{%s}' % NS['a']; R = '{%s}' % NS['r']
NAVY, GOLD, GOLD2, GREY, INK = '1A2744', 'C9A227', 'B8902E', '4B5563', '14213D'
HEADS = [('4E75AD', '254A7F'), ('3F9BA9', '23707C'), ('8A63B8', '5B3F86'), ('D9824B', 'A9562A'), ('4F9A6B', '2E6B47')]
BOOK = {'sb': "STUDENT'S BOOK", 'gb': 'GRAMMAR BANK', 'vb': 'VOCABULARY BANK'}
PART = {'top': 'Top of the page', 'bottom': 'Bottom of the page', 'all': 'The whole page'}

prs = Presentation(DECK)
slides = list(prs.slides)
lst = prs.slides._sldIdLst
ids = list(lst)


def pt(v):
    return Emu(int(v * 12700))


def find_template():
    for s in slides:
        for sh in s.shapes:
            if sh.has_text_frame and 'BOOK ANSWERS' in sh.text_frame.text:
                return s
    raise SystemExit('no "Book answers" slide to copy the design from')


TPL = find_template()
KEEP_ANS = {'IF light background', 'TextBox 5', 'TextBox 7', 'TextBox 8', 'Picture 9', 'Rounded Rectangle 10', 'Rectangle 11', 'TextBox 12',
            'TextBox 13', 'Rounded Rectangle 14', 'Rounded Rectangle 15', 'Rounded Rectangle 16', 'Rounded Rectangle 17',
            'Rounded Rectangle 18', 'Rounded Rectangle 19', 'Rectangle 20'}
KEEP_PAGE = {'IF light background', 'Picture 9', 'TextBox 12', 'TextBox 13', 'Rounded Rectangle 14', 'Rounded Rectangle 15',
             'Rounded Rectangle 16', 'Rounded Rectangle 17', 'Rounded Rectangle 18'}


def clone(keep):
    s = prs.slides.add_slide(TPL.slide_layout)
    for ph in list(s.placeholders):
        ph._element.getparent().remove(ph._element)
    tree = s.shapes._spTree
    rmap = {}
    for rel in TPL.part.rels.values():
        if rel.reltype.endswith('/image'):
            rmap[rel.rId] = s.part.relate_to(rel._target, rel.reltype)
    for el in TPL.shapes._spTree:
        if el.tag in (P + 'nvGrpSpPr', P + 'grpSpPr'):
            continue
        cnv = el.find('.//p:cNvPr', NS)
        if cnv is None or cnv.get('name') not in keep:
            continue
        e = copy.deepcopy(el)
        for b in e.iter(A + 'blip'):
            old = b.get(R + 'embed')
            if old in rmap:
                b.set(R + 'embed', rmap[old])
        tree.append(e)
    return s


def set_text(shape, text):
    tf = shape.text_frame
    r0 = tf.paragraphs[0].runs[0]
    r0.text = text
    for r in tf.paragraphs[0].runs[1:]:
        r._r.getparent().remove(r._r)
    for p in tf.paragraphs[1:]:
        p._p.getparent().remove(p._p)


def by_name(s, name):
    for sh in s.shapes:
        if sh.name == name:
            return sh


def box(s, x, y, w, h, text='', size=12, color=INK, bold=False, font='Calibri', align='l', anchor='t', italic=False):
    tb = s.shapes.add_textbox(pt(x), pt(y), pt(w), pt(h))
    tf = tb.text_frame; tf.word_wrap = True
    tf.margin_left = tf.margin_right = pt(2); tf.margin_top = tf.margin_bottom = pt(1)
    tf.vertical_anchor = {'t': MSO_ANCHOR.TOP, 'm': MSO_ANCHOR.MIDDLE, 'b': MSO_ANCHOR.BOTTOM}[anchor]
    lines = text if isinstance(text, list) else [text]
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = {'l': PP_ALIGN.LEFT, 'c': PP_ALIGN.CENTER, 'r': PP_ALIGN.RIGHT}[align]
        r = p.add_run(); r.text = line
        f = r.font; f.size = Pt(size); f.bold = bold; f.italic = italic; f.name = font; f.color.rgb = RGBColor.from_string(color)
    return tb


def rect(s, x, y, w, h, fill=None, grad=None, radius=None, line=None, shadow=False, bevel=False):
    shp = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if radius is not None else MSO_SHAPE.RECTANGLE, pt(x), pt(y), pt(w), pt(h))
    if radius is not None:
        shp.adjustments[0] = radius
    spPr = shp._element.spPr
    for t in ('solidFill', 'gradFill', 'noFill', 'ln', 'effectLst'):
        for e in spPr.findall(A + t):
            spPr.remove(e)
    geo = spPr.find(A + 'prstGeom')
    xml = ''
    if grad:
        xml += ('<a:gradFill xmlns:a="%s" rotWithShape="1"><a:gsLst><a:gs pos="0"><a:srgbClr val="%s"/></a:gs><a:gs pos="100000"><a:srgbClr val="%s"/>'
                '</a:gs></a:gsLst><a:lin ang="5400000" scaled="0"/></a:gradFill>') % (NS['a'], grad[0], grad[1])
    elif fill:
        xml += '<a:solidFill xmlns:a="%s"><a:srgbClr val="%s"/></a:solidFill>' % (NS['a'], fill)
    else:
        xml += '<a:noFill xmlns:a="%s"/>' % NS['a']
    xml += ('<a:ln xmlns:a="%s" w="9525"><a:solidFill><a:srgbClr val="%s"/></a:solidFill></a:ln>' % (NS['a'], line)) if line else '<a:ln xmlns:a="%s"><a:noFill/></a:ln>' % NS['a']
    if shadow:
        xml += ('<a:effectLst xmlns:a="%s"><a:outerShdw blurRad="76200" dist="25400" dir="5400000" algn="ctr" rotWithShape="0"><a:srgbClr val="0B1530">'
                '<a:alpha val="22000"/></a:srgbClr></a:outerShdw></a:effectLst>') % NS['a']
    after = geo
    for frag in etree.fromstring('<x xmlns:a="%s">%s</x>' % (NS['a'], xml.replace(' xmlns:a="%s"' % NS['a'], ''))):
        after.addnext(frag); after = frag
    if bevel:
        after.addnext(etree.fromstring('<a:scene3d xmlns:a="%s"><a:camera prst="orthographicFront"/><a:lightRig rig="threePt" dir="t"/></a:scene3d>' % NS['a']))
        spPr.append(etree.fromstring('<a:sp3d xmlns:a="%s" prstMaterial="plastic"><a:bevelT w="31750" h="31750" prst="circle"/></a:sp3d>' % NS['a']))
    shp.text_frame.text = ''
    return shp


def pill(s, x, y, w, h, text, fill, color='FFFFFF', size=10, bold=True):
    r = rect(s, x, y, w, h, fill=fill, radius=0.5)
    tf = r.text_frame; tf.margin_left = tf.margin_right = pt(4); tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    run = p.add_run(); run.text = text; f = run.font; f.size = Pt(size); f.bold = bold; f.name = 'Calibri'; f.color.rgb = RGBColor.from_string(color)
    return r


def clicks(s, spids):
    """one click per shape: fade in."""
    if not spids:
        return
    n = [2]
    def nid():
        n[0] += 1; return n[0]
    pars = ''
    for sid in spids:
        a, b, c = nid(), nid(), nid(); d, e = nid(), nid()
        pars += ('<p:par><p:cTn id="%d" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="%d" fill="hold">'
                 '<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="%d" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" nodeType="clickEffect">'
                 '<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="%d" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
                 '<p:tgtEl><p:spTgt spid="%s"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
                 '<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="%d" dur="300"/><p:tgtEl><p:spTgt spid="%s"/></p:tgtEl></p:cBhvr></p:animEffect>'
                 '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>') % (a, b, c, d, sid, e, sid)
    xml = ('<p:timing xmlns:p="%s"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek">'
           '<p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>%s</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond>'
           '</p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>') % (NS['p'], pars)
    old = s._element.find(P + 'timing')
    if old is not None:
        s._element.remove(old)
    t = etree.fromstring(xml)
    ext = s._element.find(P + 'extLst')
    if ext is not None:
        ext.addprevious(t)
    else:
        s._element.append(t)


def fit(text, w, h, big=17, small=10.5):
    """largest font size (pt) at which text fits a w x h box (Calibri, about 0.5 em per character)."""
    size = big
    longest = max((len(wd) for wd in text.split()), default=1)
    size = min(size, max(small, w / (0.56 * longest)))   # never break a word
    while size > small:
        per = max(1, int(w / (size * 0.5)))
        lines = sum(max(1, -(-len(part) // per)) for part in text.split('\n'))
        if lines * size * 1.22 <= h:
            return size
        size -= 0.5
    return small


PAGES = {}


def page_image(p):
    if p not in PAGES:
        d = tempfile.mkdtemp()
        # a scanned book (one picture per page): take the picture itself. Some scans carry a wrong resolution
        # (1200 ppi on EF Pre-intermediate p.9), and rendering those makes a blurred page.
        q = p + C.get('pdf_offset', 1)  # PDF page = printed page + offset (Beginner: -1)
        subprocess.run(['pdfimages', '-f', str(q), '-l', str(q), '-j', PDF, os.path.join(d, 'im')], check=True)
        ims = [Image.open(os.path.join(d, f)) for f in sorted(os.listdir(d))]
        if len(ims) == 1 and ims[0].size[0] >= 1200:
            PAGES[p] = ims[0].convert('RGB')
        else:
            subprocess.run(['pdftoppm', '-r', '200', '-f', str(q), '-l', str(q), '-png', PDF, os.path.join(d, 'pg')], check=True)
            PAGES[p] = Image.open(os.path.join(d, [f for f in os.listdir(d) if f.startswith('pg')][0])).convert('RGB')
    return PAGES[p]


AUDIO = {}  # new slide number -> hotspots


def codes(spec):
    a = spec.get('audio')
    return [c for c in (a if isinstance(a, list) else [a] if a else []) if c in C.get('audio', {})]


def audio_spot(num, code, x, y, w, h):
    f = C.get('audio', {}).get(code)
    if f:
        AUDIO.setdefault(num, []).append({'t': code, 'f': f, 'r': [round(x * 1.5), round(y * 1.5), round(w * 1.5), round(h * 1.5)]})


def image_slide(spec):
    """A full-slide designed picture (e.g. a Grammar Bank infographic, director 22 Dec 2026): {"image": "file.png"}
    The file path is relative to the lesson JSON; the picture covers the whole 960 x 540 slide."""
    s = clone(set())
    s.shapes.add_picture(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), spec['image']), 0, 0, pt(960), pt(540))
    return s


def page_slide(spec):
    s = clone(KEEP_PAGE)
    im = page_image(spec['p'])
    W, H = im.size
    x0, y0, x1, y1 = spec['crop']
    crop = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
    cw, ch = crop.size
    maxw, maxh = 712, 474
    sc = min(maxw / cw, maxh / ch)
    w, h = cw * sc, ch * sc
    if crop.width > 2200:
        crop = crop.resize((2200, int(2200 * ch / cw)), Image.LANCZOS)
    buf = io.BytesIO(); crop.save(buf, 'JPEG', quality=90)
    x, y = 22 + (maxw - w) / 2, 14 + (maxh - h) / 2
    rect(s, x - 3, y - 3, w + 6, h + 6, fill='FFFFFF', shadow=True)
    s.shapes.add_picture(buf, pt(x), pt(y), pt(w), pt(h))
    rx = 752
    rect(s, rx, 22, 4, 70, fill=GOLD)
    box(s, rx + 12, 20, 140, 16, BOOK[spec['page']], size=10, color=GOLD2, bold=True)
    box(s, rx + 12, 36, 150, 44, 'p.%d' % spec['p'], size=34, color=NAVY, font='Cambria')
    box(s, rx + 12, 78, 160, 18, PART.get(spec.get('part', 'all'), ''), size=12, color=GREY)
    ty = 112 + 24 * max(0, len(codes(spec)) - 1)  # room for several audio chips
    for i, t in enumerate(spec.get('tasks', [])):
        hh = 20 + 15 * (len(t) > 26) + 15 * (len(t) > 52)
        rect(s, rx, ty, 186, hh + 10, grad=('FFFFFF', 'E3EBF6'), radius=0.12, shadow=True)
        rect(s, rx, ty, 4, hh + 10, fill=HEADS[i % len(HEADS)][1])
        box(s, rx + 10, ty + 4, 172, hh, t, size=11.5, color=INK, bold=False, anchor='m')
        ty += hh + 16
    return s


def task_slide(spec, num):
    """The book's tasks typed out (director, 21 Dec 2026: page pictures only for reading texts and the pictures a task
    is based on). {"task": eyebrow, "title", "ref": "p.17", "lead", "audio", "cards": [{"h", "intro", "lines": [..], "cols"}]}
    Everything is visible at once; the answer slide comes next."""
    s = clone(KEEP_ANS)
    set_text(by_name(s, 'TextBox 5'), spec['task'].upper())
    set_text(by_name(s, 'TextBox 7'), spec['title'])
    set_text(by_name(s, 'TextBox 8'), spec.get('lead', 'Work with a partner. Then check the answers on the next slide.'))
    set_text(by_name(s, 'Rounded Rectangle 10'), spec.get('ref', 'BOOK'))
    for k, code in enumerate(codes(spec)):
        pill(s, 748 - 70 * k, 92, 64, 20, '▶  ' + code, 'E9C45A', color=INK, size=10.5)
        audio_spot(num, code, 748 - 70 * k, 92, 64, 20)
    cards = spec['cards']
    X0, Y0, W, H, G = 40, 132, 880, 354, 14
    weights = [max(1.0, (len(c.get('intro', '')) + sum(len(l) for l in c.get('lines', []))) / 160.0) for c in cards]
    tot = sum(weights); x = X0
    for k, c in enumerate(cards):
        cw = (W - G * (len(cards) - 1)) * weights[k] / tot if len(cards) > 1 else W
        cw = max(cw, 250) if len(cards) > 1 else cw
        if k == len(cards) - 1:
            cw = X0 + W - x
        head = HEADS[k % len(HEADS)]
        rect(s, x, Y0, cw, H, grad=('FFFFFF', 'E3EBF6'), radius=0.03, shadow=True, bevel=True)
        rect(s, x, Y0, cw, 26, grad=head, radius=0.25, bevel=True)
        box(s, x + 10, Y0 + 2, cw - 20, 22, c['h'], size=fit(c['h'], cw - 20, 22, 13, 10), color='FFFFFF', bold=True, anchor='m')
        top = Y0 + 34
        if c.get('intro'):
            ih = min(110, max(24, 20 * (1 + len(c['intro']) // max(1, int((cw - 24) / 7.5)))))
            box(s, x + 12, top, cw - 24, ih, c['intro'], size=fit(c['intro'], cw - 24, ih, 15, 10), color=NAVY, bold=True)
            top += ih + 6
        lines = c.get('lines', [])
        if lines:
            cols = c.get('cols', 1); rows = -(-len(lines) // cols)
            colw = (cw - 20 - 12 * (cols - 1)) / cols
            rh = min(88, (Y0 + H - 8 - top) / rows)
            sz = min(fit(l, colw - 16, rh - 6, 20, 9) for l in lines)
            for i, l in enumerate(lines):
                ci, ri = i // rows, i % rows
                ix, iy = x + 10 + ci * (colw + 12), top + ri * rh
                if ri % 2 == 0:
                    rect(s, ix, iy + 1, colw, rh - 2, fill='F3F6FB', radius=0.18)
                box(s, ix + 8, iy + 1, colw - 16, rh - 2, l, size=sz, color=INK, anchor='m')
        x += cw + G
    t = s._element.find(P + 'timing')   # nothing to reveal: no clicks on this slide
    if t is not None:
        s._element.remove(t)
    return s


def answer_slide(spec, num):
    s = clone(KEEP_ANS)
    set_text(by_name(s, 'TextBox 5'), spec['answers'].upper())
    set_text(by_name(s, 'TextBox 7'), spec['title'])
    set_text(by_name(s, 'TextBox 8'), spec.get('lead', 'Check with a partner first. Then click: one answer at a time.'))
    if spec.get('chip'):
        set_text(by_name(s, 'Rounded Rectangle 10'), spec['chip'])
    for k, code in enumerate(codes(spec)):
        pill(s, 748 - 70 * k, 92, 64, 20, '▶  ' + code, 'E9C45A', color=INK, size=10.5)
        audio_spot(num, code, 748 - 70 * k, 92, 64, 20)
    cards = spec['cards']
    X0, Y0, W, H, G = 40, 132, 880, 354, 14
    weights = []
    for c in cards:
        txt = sum(len(''.join(it)) for it in c['items'])
        weights.append(max(1.0, txt / 120.0) * (1.6 if c.get('cols', 1) > 1 else 1))
    tot = sum(weights)
    reveal = []
    x = X0
    for k, c in enumerate(cards):
        cw = (W - G * (len(cards) - 1)) * weights[k] / tot if len(cards) > 1 else W
        cw = max(cw, 250) if len(cards) > 1 else cw
        if k == len(cards) - 1:
            cw = X0 + W - x
        head = HEADS[k % len(HEADS)] if len(cards) > 1 else HEADS[0]
        rect(s, x, Y0, cw, H, grad=('FFFFFF', 'E3EBF6'), radius=0.03, shadow=True, bevel=True)
        rect(s, x, Y0, cw, 26, grad=head, radius=0.25, bevel=True)
        box(s, x + 10, Y0 + 2, cw - 20, 22, c['h'], size=fit(c['h'], cw - 20, 22, 13, 10), color='FFFFFF', bold=True, anchor='m')
        top = Y0 + 34
        if c.get('open'):
            nl = c.get('lines', 2)
            box(s, x + 12, top, 120, 14, 'Your answer', size=9.5, color=GREY, italic=True)
            for i in range(nl):
                ly = top + 30 + i * 24
                ln = rect(s, x + 12, ly, cw - 24, 1.2, fill='9AA9C2')
            top = top + 30 + nl * 24
        cols = c.get('cols', 1)
        items = c['items']
        rows = -(-len(items) // cols)
        colw = (cw - 20 - 12 * (cols - 1)) / cols
        rh = min(80, (Y0 + H - 8 - top) / rows)
        side = (colw >= 330 or max(len(p) for p, _ in items) <= 12) and not c.get('open')
        # one font size per card for prompts and one for answers, so the rows look even
        if items and len(items[0]) == 3:   # a rule table: name | form | example, all visible
            ws = c.get('w3', [0.24, 0.34, 0.42])
            rh = min(48, (Y0 + H - 8 - top) / len(items))
            sz = min(min(fit(it[j], colw * ws[j] - 12, rh - 6, 16, 9) for it in items) for j in range(3))
            for ri, it in enumerate(items):
                iy = top + ri * rh
                rect(s, x + 10, iy + 1, colw, rh - 2, fill='F3F6FB' if ri % 2 == 0 else 'FFFFFF', radius=0.18)
                cx = x + 16
                for j, (txt, col, b, it_) in enumerate(zip(it, (NAVY, '8A5A00', GREY), (True, True, False), (False, False, True))):
                    box(s, cx, iy + 2, colw * ws[j] - 10, rh - 4, txt, size=sz, color=col, bold=b, italic=it_, anchor='m')
                    cx += colw * ws[j]
            x += cw + G
            continue
        PR = c.get('pr') or (0.22 if max(len(p) for p, _ in items) <= 9 else 0.42 if sum(len(p) for p, _ in items) < sum(len(a) for _, a in items) * 1.3 else 0.5)
        PS, AS = [], []
        for prompt, ans in items:
            if side:
                pw = colw * PR
                PS.append(fit(prompt, pw - 8, rh - 6, 17, 9.5)); AS.append(fit(ans, colw - pw - 26, rh - 8, 19, 9))
            else:
                ph_ = (rh - 4) * 0.45
                PS.append(fit(prompt, colw - 12, ph_, 15, 9)); AS.append(fit(ans, colw - 26, rh - ph_ - 6, 19, 9))
        PSZ, ASZ = min(PS), min(AS)
        PSZ = min(PSZ, ASZ + 2)
        for i, (prompt, ans) in enumerate(items):
            ci, ri = (i // rows, i % rows)
            ix, iy = x + 10 + ci * (colw + 12), top + ri * rh
            if ri % 2 == 0:
                rect(s, ix, iy + 1, colw, rh - 2, fill='F3F6FB', radius=0.18)
            if side:
                pw = colw * PR
                ps = PSZ
                box(s, ix + 6, iy + 2, pw - 8, rh - 4, prompt, size=ps, color=GREY, anchor='m')
                aw = colw - pw - 4
                ash = rect(s, ix + pw, iy + 4, aw - 4, rh - 8, fill='DFF3E8', radius=0.3, line='8BC9A6')
            else:
                ph_ = (rh - 4) * 0.45
                ps = PSZ
                box(s, ix + 6, iy + 1, colw - 12, ph_, prompt, size=ps, color=GREY, anchor='m')
                aw = colw - 4
                ash = rect(s, ix + 2, iy + ph_ + 2, aw - 2, rh - ph_ - 6, fill='DFF3E8', radius=0.3, line='8BC9A6')
            if c.get('static'):
                fill_el = ash._element.spPr.find(A + 'solidFill')
                fill_el.find(A + 'srgbClr').set('val', 'E8EEF8')
                ash._element.spPr.find(A + 'ln').find('.//' + A + 'srgbClr').set('val', 'B7C6DE')
            tf = ash.text_frame; tf.word_wrap = True; tf.vertical_anchor = MSO_ANCHOR.MIDDLE
            tf.margin_left = tf.margin_right = pt(8); tf.margin_top = tf.margin_bottom = 0
            asz = ASZ
            r = tf.paragraphs[0].add_run(); r.text = ans
            f = r.font; f.size = Pt(asz); f.bold = True; f.name = 'Calibri'; f.color.rgb = RGBColor.from_string(NAVY if c.get('static') else '1F6E4A')
            if not c.get('static'):
                reveal.append(ash.shape_id)
        x += cw + G
    clicks(s, reveal)
    return s


# 1. text fixes on IF's own slides
def runs_of(shapes):
    for sh in shapes:
        if sh.shape_type == 6:
            yield from runs_of(sh.shapes)
        elif sh.has_text_frame:
            for p in sh.text_frame.paragraphs:
                yield p
fixed = 0
for sn, s in enumerate(slides, 1):
    for p in runs_of(s.shapes):
        full = ''.join(r.text for r in p.runs)
        new = full
        for fx in C.get('text_fixes', []):   # [old, new] everywhere, or [old, new, slide] on one slide only
            if len(fx) < 3 or fx[2] == sn:
                new = new.replace(fx[0], fx[1])
        if new != full and p.runs:
            p.runs[0].text = new
            for r in p.runs[1:]:
                r.text = ''
            fixed += 1
    if s.has_notes_slide:
        for p in s.notes_slide.notes_text_frame.paragraphs:
            full = ''.join(r.text for r in p.runs); new = full
            for fx in C.get('text_fixes', []):
                if len(fx) < 3 or fx[2] == sn:
                    new = new.replace(fx[0], fx[1])
            if new != full and p.runs:
                p.runs[0].text = new
                for r in p.runs[1:]:
                    r.text = ''

# 2. new slides (appended, then moved)
n_old = len(ids)
moved = {spec['old'] for spec in C['slides'] if 'old' in spec}
drop = set(C['replace']) | set(C.get('drop', []))
keep_before = [ids[i - 1] for i in range(1, C['insert_after'] + 1) if i not in drop and i not in moved]
keep_after = [ids[i - 1] for i in range(C['insert_after'] + 1, n_old + 1) if i not in drop and i not in moved]
# "move": [[old slide, after old slide], …] puts one of the lesson's own slides somewhere in the part before the book,
# e.g. a question wall into the warm-up (director, 22 Dec 2026)
for src, after in C.get('move', []):
    el = ids[src - 1]
    keep_before = [e for e in keep_before if e is not el]; keep_after = [e for e in keep_after if e is not el]
    keep_before.insert(keep_before.index(ids[after - 1]) + 1, el)
new_ids = []
num = len(keep_before)
for spec in C['slides']:
    num += 1
    if 'old' in spec:
        new_ids.append(ids[spec['old'] - 1]); continue
    s = image_slide(spec) if 'image' in spec else page_slide(spec) if 'page' in spec else task_slide(spec, num) if 'task' in spec else answer_slide(spec, num)
    new_ids.append(lst[-1])
for e in list(lst):
    lst.remove(e)
for e in keep_before + new_ids + keep_after:
    lst.append(e)
# drop the old book-part slides from the package
for i in sorted(drop - moved):
    rid = ids[i - 1].get(R + 'id')
    prs.part.drop_rel(rid)

# audio buttons on page slides go on the rail: a chip under the page number
order = list(prs.slides)
for k, s in enumerate(order, 1):
    pass
for k, spec in enumerate(C['slides']):
    if 'page' in spec:
        s = order[len(keep_before) + k]
        sn = len(keep_before) + k + 1
        for j, code in enumerate(codes(spec)):   # several tracks (Beginner pages): one chip each, down the rail
            pill(s, 862, 80 + 24 * j, 64, 20, '▶  ' + code, 'E9C45A', color=INK, size=10.5)
            audio_spot(sn, code, 862, 80 + 24 * j, 64, 20)

# 3. slide numbers in the footer
for k, s in enumerate(order, 1):
    for sh in s.shapes:
        if sh.has_text_frame and sh.text_frame.text.strip().isdigit() and sh.left > pt(860) and sh.top > pt(490):
            set_text(sh, str(k))
prs.save(OUT)
print('slides', len(order), 'new', len(new_ids), 'text fixes', fixed)
if AUD_OUT:
    json.dump({str(k): v for k, v in sorted(AUDIO.items())}, open(AUD_OUT, 'w'), ensure_ascii=False)
    print('audio', {k: [a['t'] for a in v] for k, v in AUDIO.items()})
