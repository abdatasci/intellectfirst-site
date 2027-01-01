#!/usr/bin/env python3
"""Editable PowerPoint versions of the IF PET Teens decks (real text boxes, the same slides and clicks as the site).

    python3 tools/pet-teens/to-pptx-edit.py <out folder> [unit numbers]
    python3 tools/<course>/to-pptx-edit.py --site [unit numbers]   -> lessons/<deck>/slides.pptx (Teaching materials)

Fonts: Cambria (headings) and Calibri (text), the IF brand pair, so the files look right on any Mac or PC.
Answers appear on click, as on the site: in the gap exercises the answer appears at the end of the line.
"""
import os, sys, io, re, importlib.util
from PIL import Image
from pptx import Presentation
from pptx.util import Emu, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from lxml import etree

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
def _load(f):
    sp = importlib.util.spec_from_file_location(f[:-3], os.path.join(HERE, f)); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
UNITS = [_load(f) for f in sorted((f for f in os.listdir(HERE) if re.match(r'unit\d+\.py$', f)), key=lambda f: int(re.findall(r'\d+', f)[0]))]
U = UNITS[0]
OUT = sys.argv[1]
SITE = OUT == '--site'
# Course settings: tools/pet-teens uses the defaults; another course folder links to this script and sets them in course.py.
_C = _load('course.py') if os.path.exists(os.path.join(HERE, 'course.py')) else None
P2_CHIP = getattr(_C, 'P2_CHIP', 'PET Part 2'); P3_CHIP = getattr(_C, 'P3_CHIP', 'PET Part 3')
P3_LANG = getattr(_C, 'P3_LANG', 'Part 3: useful language')
P3_END = getattr(_C, 'P3_END', ['I agree with you. / I see what you mean, but…', 'I think we both like… best, don’t we?'])
if getattr(_C, 'PREFIX', '').startswith('ifge-'):      # cleared films and podcasts, as in build.py
    sys.path.insert(0, os.path.join(ROOT, 'tools/ifge-media')); import apply as _cleared; _cleared.apply(UNITS, _C.PREFIX)
PX = 12192000 / 1440            # one site pixel in EMU
def X(v): return Emu(int(v * PX))
def PTS(px): return Pt(px * 0.6667)
NAVY, GOLD, INK, GREY, PAPER, CARD, LINE, GREEN, RED, SAND = '1A2744', 'B8902E', '1A2744', '4B5563', 'FBF9F4', 'FFFFFF', 'E8E4DA', '2E7D55', 'B4473C', 'F3E7C6'
HF, BF = 'Cambria', 'Calibri'
L = 'ABCDEFGH'

def jpg_of(path, size=None):   # photos as JPEG: a PNG copy made each deck about 3 MB
    im = Image.open(path).convert('RGB')
    if size: im.thumbnail(size)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=85); b.seek(0); return b

def png_of(path, size=None):
    im = Image.open(path).convert('RGBA')
    if size: im.thumbnail(size)
    b = io.BytesIO(); im.save(b, 'PNG'); b.seek(0); return b

# the line drawings of the site title slides, as pictures
from playwright.sync_api import sync_playwright
spec2 = importlib.util.spec_from_file_location('bld', os.path.join(HERE, 'build.py'))
ART = {}
with sync_playwright() as p:
    src = open(os.path.join(HERE, 'build.py')).read()
    art_src = src[src.index('ART = {'):src.index('}\n', src.index('ART = {')) + 2]
    ns = {}; exec(art_src, ns)
    br = p.chromium.launch(executable_path=os.environ.get('IF_CHROMIUM') or None); pg = br.new_page(viewport={'width': 400, 'height': 400})
    for k, svg in ns['ART'].items():
        pg.set_content(f'<html><body style="margin:0;background:transparent">{svg.replace("<svg ", "<svg width=400 height=400 ")}</body></html>')
        ART[k] = io.BytesIO(pg.screenshot(omit_background=True, clip={'x': 0, 'y': 0, 'width': 400, 'height': 400}))
    br.close()
SHIELD = os.path.join(ROOT, 'brand/if-shield-3d-180.webp')

def rgb(h): return RGBColor.from_string(h)

def box(s, x, y, w, h, fill=CARD, line=LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.06, lw=1.2):
    sh = s.shapes.add_shape(shape, X(x), X(y), X(w), X(h))
    if fill: sh.fill.solid(); sh.fill.fore_color.rgb = rgb(fill)
    else: sh.fill.background()
    if line: sh.line.color.rgb = rgb(line); sh.line.width = Pt(lw)
    else: sh.line.fill.background()
    if shape == MSO_SHAPE.ROUNDED_RECTANGLE:
        try: sh.adjustments[0] = radius
        except Exception: pass
    sh.shadow.inherit = False
    if shape != MSO_SHAPE.ROUNDED_RECTANGLE or fill != CARD: pass
    return sh

def text(s, x, y, w, h, runs, size=22, color=INK, font=BF, bold=False, italic=False, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, shape=None, lsp=None):
    """runs: a string, or a list of paragraphs, each a list of (text, {overrides}) or a string"""
    tb = shape or s.shapes.add_textbox(X(x), X(y), X(w), X(h))
    tf = tb.text_frame; tf.word_wrap = True; tf.vertical_anchor = anchor
    for m in ('margin_left', 'margin_right', 'margin_top', 'margin_bottom'): setattr(tf, m, X(4))
    paras = [runs] if isinstance(runs, str) else runs
    for i, para in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph(); p.alignment = align
        if lsp: p.line_spacing = lsp
        for r_ in ([(para, {})] if isinstance(para, str) else [(r, {}) if isinstance(r, str) else r for r in para]):
            t, o = r_; r = p.add_run(); r.text = t; f = r.font
            f.size = PTS(o.get('size', size)); f.name = o.get('font', font); f.bold = o.get('bold', bold); f.italic = o.get('italic', italic)
            f.color.rgb = rgb(o.get('color', color))
    return tb

def num(s, x, y, n, d=26):
    c = box(s, x, y, d, d, fill=NAVY, line=None, shape=MSO_SHAPE.OVAL)
    text(s, 0, 0, 0, 0, str(n), size=12, color='FFFFFF', bold=True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=c)
    return c

NS = 'http://schemas.openxmlformats.org/presentationml/2006/main'
def clicks(s, groups):
    """groups: list of lists of shapes; each group appears on one click"""
    groups = [g for g in groups if g]
    if not groups: return
    pars, cid = '', 3
    for g in groups:
        inner = ''
        for j, sh in enumerate(g):
            inner += (f'<p:par><p:cTn id="{cid + 2 + j * 2}" presetID="1" presetClass="entr" presetSubtype="0" fill="hold" nodeType="{"clickEffect" if j == 0 else "withEffect"}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                      f'<p:set><p:cBhvr><p:cTn id="{cid + 3 + j * 2}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{sh.shape_id}"/></p:tgtEl>'
                      f'<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set></p:childTnLst></p:cTn></p:par>')
        pars += (f'<p:par><p:cTn id="{cid}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>'
                 f'<p:par><p:cTn id="{cid + 1}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>{inner}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>')
        cid += 2 + 2 * len(g)
    s._element.append(etree.fromstring(
        f'<p:timing xmlns:p="{NS}"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
        f'<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>{pars}</p:childTnLst></p:cTn>'
        f'<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
        f'<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>'))

def base(prs, les, n, part, title, ins, chips):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    box(s, 0, 0, 1440, 810, fill=PAPER, line=None, shape=MSO_SHAPE.RECTANGLE)
    box(s, 0, 0, 12, 810, fill='5A6F9C', line=None, shape=MSO_SHAPE.RECTANGLE); box(s, 12, 0, 3, 810, fill=GOLD, line=None, shape=MSO_SHAPE.RECTANGLE)
    box(s, 15, 0, 1425, 150, fill='F2F1EE', line=None, shape=MSO_SHAPE.RECTANGLE)
    text(s, 54, 34, 700, 22, part.upper(), size=12.5, color=GOLD, bold=True)
    text(s, 54, 56, 860, 56, title, size=40, color=NAVY, font=HF, bold=True)
    box(s, 58, 114, 62, 5, fill=GOLD, line=None, shape=MSO_SHAPE.RECTANGLE)
    text(s, 54, 124, 1150, 26, ins, size=16, color=GREY, italic=True)
    xr = 1290
    for t, c in reversed(chips):
        w = len(t) * 8.2 + 34; xr -= w + 10
        b = box(s, xr, 36, w, 34, fill={'': GOLD, 'gr': GREEN, 'mu': 'E8E6E0'}[c], line=None, radius=0.2)
        text(s, 0, 0, 0, 0, t, size=13, bold=True, color=NAVY if c == 'mu' else 'FFFFFF', align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=b)
    s.shapes.add_picture(png_of(SHIELD), X(1320), X(14), X(68), X(88))
    text(s, 54, 784, 900, 18, f'IF Academy · {U.COURSE} · {les["n"]} {les["title"]}', size=11, color='6B7280')
    text(s, 1300, 784, 80, 18, str(n), size=11, color='6B7280', align=PP_ALIGN.RIGHT)
    return s

def model_slide(s, lines, G, titled):
    box(s, 54, 166, 1320, 600); y = 184
    for i, ln_ in enumerate(lines):
        if i == 0 and titled:
            text(s, 80, y, 1270, 44, ln_, size=28, font=HF, bold=True); y += 54; continue
        h = 36 if len(ln_) < 105 else 36 * (len(ln_) // 105 + 1) + 6
        tb = text(s, 80, y, 1270, h, ln_, size=21, lsp=1.2); y += h + 8
        if i: G.append([tb])
    clicks(s, G)

def deck(les, exn):
    prs = Presentation(); prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
    md = les['media']; cnt = [0]
    def new(part, title, ins, chips):
        cnt[0] += 1; return base(prs, les, cnt[0], part, title, ins, chips)
    # title
    cnt[0] += 1
    s = prs.slides.add_slide(prs.slide_layouts[6])
    box(s, 0, 0, 1440, 810, fill=PAPER, line=None, shape=MSO_SHAPE.RECTANGLE)
    box(s, 964, 0, 476, 810, fill='3F5482', line=None, shape=MSO_SHAPE.RECTANGLE); box(s, 964, 0, 6, 810, fill=GOLD, line=None, shape=MSO_SHAPE.RECTANGLE)
    box(s, 1120, -160, 520, 520, fill=None, line='C9A75A', shape=MSO_SHAPE.OVAL, lw=1.5)
    box(s, 1010, 330, 340, 340, fill='56699A', line=None, shape=MSO_SHAPE.OVAL)
    box(s, 70, 58, 800, 3, fill=NAVY, line=None, shape=MSO_SHAPE.RECTANGLE)
    s.shapes.add_picture(png_of(SHIELD), X(70), X(84), X(78), X(100))
    text(s, 166, 106, 600, 24, 'INTELLECT FIRST ACADEMY', size=15, bold=True)
    text(s, 166, 130, 600, 22, U.COURSE.upper(), size=13, bold=True, color=GOLD)
    b = box(s, 70, 210, 110, 52, fill=NAVY, line=None, radius=0.15); text(s, 0, 0, 0, 0, les['n'], size=26, font=HF, bold=True, color='FFFFFF', align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=b)
    text(s, 66, 290, 860, 90, les['title'], size=66, font=HF, bold=True)
    text(s, 70, 400, 780, 90, les['tags'], size=19, color=GREY)
    b = box(s, 70, 520, 360, 52, fill=GOLD, line=None, radius=0.15); text(s, 0, 0, 0, 0, f'{les["kind"]} · {les["time"]}', size=18, bold=True, color='FFFFFF', align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=b)
    box(s, 70, 750, 800, 3, fill=NAVY, line=None, shape=MSO_SHAPE.RECTANGLE)
    text(s, 970, 240, 470, 30, f'UNIT {U.UNIT["n"]} · {U.UNIT["title"].upper()}', size=22, bold=True, color='E6C46A', align=PP_ALIGN.CENTER)
    text(s, 970, 280, 470, 140, les['n'], size=120, font=HF, bold=True, color='FFFFFF', align=PP_ALIGN.CENTER)
    box(s, 1115, 470, 170, 170, fill='FBF9F4', line=None, shape=MSO_SHAPE.OVAL)
    art = ART[les.get('art', md['type'])]; art.seek(0); s.shapes.add_picture(art, X(1125), X(480), X(150), X(150))
    text(s, 970, 750, 470, 24, 'IF Academy · Kostanay', size=15, bold=True, color='E6C46A', align=PP_ALIGN.CENTER)
    # goals
    s = new(les['blocks'][0]['part'], 'Today’s lesson goals', 'Read the goals. Tick them at the end of the lesson.', [('2 min', ''), ('Unit ' + U.UNIT['n'] + ' · ' + U.UNIT['title'], 'mu')])
    for i, g in enumerate(les['goals']):
        box(s, 54, 170 + i * 84, 1320, 72); num(s, 76, 193 + i * 84, i + 1); text(s, 118, 170 + i * 84, 1240, 72, g, size=26, anchor=MSO_ANCHOR.MIDDLE)
    for bi, b in enumerate(les['blocks']):
        t, eb, ws = b['t'], b['part'], ('Worksheet ex. ' + str(exn[bi]), '')
        if t == 'talk':
            s = new(eb, b['title'], b['instr'] + ' One question at a time: click for the next.', [('5 min', ''), ws]); G = []
            st, hh = (92, 80) if len(b['qs']) <= 4 else (82, 72)
            for i, q in enumerate(b['qs']):
                y = 170 + i * st; g = [box(s, 54, y, 1320, hh), num(s, 78, y + hh / 2 - 13, i + 1), text(s, 122, y, 1230, hh, q, size=27 if hh == 80 else 25, anchor=MSO_ANCHOR.MIDDLE)]
                if i: G.append(g)
            if b.get('starters'):
                text(s, 54, 712, 200, 40, 'Sentence starters:', size=15, bold=True, color=GOLD, anchor=MSO_ANCHOR.MIDDLE)
                for j, st in enumerate(b['starters']):
                    bb = box(s, 230 + j * 290, 712, 275, 40, fill=SAND, line=None, radius=0.15); text(s, 0, 0, 0, 0, st, size=15, bold=True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=bb)
            clicks(s, G)
        elif t == 'words':
            s = new(eb, b['title'], 'Say each word. Guess the meaning, then click.', [('6 min', ''), ('✓ Meanings on click', 'gr'), ws]); G = []
            for i, w in enumerate(b['items']):
                y = 166 + i * 70
                box(s, 54, y, 340, 60); text(s, 70, y, 320, 60, [[(w[0], {'font': HF, 'bold': True, 'size': 25}), ('  ' + w[1], {'italic': True, 'size': 14, 'color': '6B7280'})]], anchor=MSO_ANCHOR.MIDDLE)
                box(s, 408, y, 966, 60); G.append([text(s, 426, y, 940, 60, w[2], size=22, anchor=MSO_ANCHOR.MIDDLE)])
            clicks(s, G)
        elif t == 'gaps':
            fix = b.get('fix'); items = b['items']
            s = new(eb, b['title'], b['instr'] + ' Say the whole sentence before the click.', [('8 min', ''), ('✓ Answers on click', 'gr'), ws]); G = []
            y0 = 166
            if b.get('bank'):
                xb = 54
                for wd in ['WORDS'] + b['bank']:
                    w_ = len(wd) * 9.5 + 30; bb = box(s, xb, y0, w_, 36, fill=GOLD if wd == 'WORDS' else SAND, line=None, radius=0.18)
                    text(s, 0, 0, 0, 0, wd, size=12 if wd == 'WORDS' else 17, bold=True, color='FFFFFF' if wd == 'WORDS' else NAVY, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=bb); xb += w_ + 8
                y0 += 50
            rh = min(66, (760 - y0) // len(items))
            for i, (q, a) in enumerate(items):
                y = y0 + i * rh
                box(s, 54, y, 1320, rh - 8); num(s, 74, y + (rh - 8) / 2 - 13, i + 1)
                if fix:
                    text(s, 116, y, 620, rh - 8, [[(q, {'color': '8A8F99'})]], size=20, anchor=MSO_ANCHOR.MIDDLE)
                    G.append([text(s, 740, y, 625, rh - 8, a.split('|')[0], size=20, bold=True, color=GREEN, anchor=MSO_ANCHOR.MIDDLE)])
                else:
                    text(s, 116, y, 1000, rh - 8, q.replace('___', '________'), size=22, anchor=MSO_ANCHOR.MIDDLE)
                    G.append([text(s, 1110, y, 255, rh - 8, a.split('|')[0], size=21, bold=True, color=GREEN, align=PP_ALIGN.RIGHT, anchor=MSO_ANCHOR.MIDDLE)])
            clicks(s, G)
        elif t == 'tf':
            s = new(eb, b['title'], b['instr'], [('4 min', ''), ('✓ Answers on click', 'gr'), ws]); G = []
            for i, (q, a, w) in enumerate(b['items']):
                y = 170 + i * 86
                box(s, 54, y, 1320, 74); num(s, 76, y + 24, i + 1); text(s, 118, y, 760, 74, q, size=23, anchor=MSO_ANCHOR.MIDDLE)
                tg = box(s, 890, y + 20, 90, 34, fill=GREEN if a else RED, line=None, radius=0.2); text(s, 0, 0, 0, 0, ('TRUE' if a else 'FALSE') if 'T (true)' in b['instr'] else 'FACT' if a else 'MYTH', size=15, bold=True, color='FFFFFF', align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=tg)
                G.append([tg, text(s, 990, y, 375, 74, w, size=16, italic=True, color=GREY, anchor=MSO_ANCHOR.MIDDLE)])
            clicks(s, G)
        elif t == 'media':
            kind = {'article': 'THE REAL ARTICLE', 'podcast': 'THE REAL PODCAST', 'video': 'THE REAL FILM' if md.get('ok') else 'THE REAL VIDEO'}[md['type']]
            s = new(eb, b['title'], b['instr'], [('Scan or click', ''), ws])
            box(s, 54, 172, 920, 470); text(s, 90, 200, 860, 26, kind, size=14, bold=True, color=GOLD)
            tl = len(md['title']); text(s, 90, 236, 860, 200 if tl > 60 else 120, md['title'], size=42 if tl <= 45 else 34 if tl <= 60 else 30, font=HF, bold=True)
            text(s, 90, 450 if tl > 60 else 370, 860, 30, md['src'] + (' · Play ' + ' and '.join(f'{a // 60}:{a % 60:02d}–{z // 60}:{z % 60:02d}' for a, z in md['cl']) if md.get('cl') else ''), size=21, color=GREY)
            pb = box(s, 90, 560, 520, 56, fill=NAVY, line=None, radius=0.15)
            text(s, 0, 0, 0, 0, '▶  ' + {'article': 'Open the article', 'podcast': 'Play the podcast', 'video': 'Play the film' if md.get('ok') else 'Play the video'}[md['type']], size=20, bold=True, color='FFFFFF', align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=pb)
            pb.click_action.hyperlink.address = md['url']
            box(s, 1000, 172, 374, 470, line='D9C48C', lw=2)
            import qrcode
            q = qrcode.make(md['url'], box_size=10, border=1); qb = io.BytesIO(); q.save(qb, 'PNG'); qb.seek(0)
            s.shapes.add_picture(qb, X(1037), X(200), X(300), X(300))
            text(s, 1010, 520, 354, 26, 'Scan or click to ' + ('read' if md['type'] == 'article' else 'watch' if md['type'] == 'video' else 'listen'), size=17, bold=True, color=GOLD, align=PP_ALIGN.CENTER)
            text(s, 1010, 550, 354, 50, md['short'], size=15, align=PP_ALIGN.CENTER)
        elif t == 'text':
            ps = b['paras']
            for ci, chunk in enumerate((ps[:3], ps[3:])):
                s = new(eb, b['title'], 'Read the article. Paragraphs ' + ('A–C.' if ci == 0 else 'D–E.'), [('Worksheet p. 2', '')])
                paras = [[(p[0] + '   ', {'font': HF, 'bold': True, 'color': GOLD, 'size': 24}), p[1]] for p in chunk]
                nch = sum(len(p[1]) for p in chunk); fs = 22.5 if nch < 1000 else 21 if nch < 1150 else 19.5
                text(s, 54, 166, 1320, 520 if ci == 0 else 380, paras, size=fs, lsp=1.15)
                if ci == 1:
                    text(s, 54, 575, 1320, 60, [[('Glossary: ', {'bold': True})] + [r for w, m in b['gloss'] for r in ((w + ' ', {'bold': True}), m + ' · ')]], size=16.5, color=GREY)
                    text(s, 54, 640, 1320, 40, b['credit'], size=13.5, italic=True, color='6B7280')
        elif t == 'heads':
            s = new(eb, b['title'], b['instr'], [('5 min', ''), ('✓ Answers on click', 'gr'), ws]); G = []
            for i, (h, a) in enumerate(b['items']):
                y = 168 + i * 82
                box(s, 54, y, 1320, 70); num(s, 76, y + 22, i + 1); text(s, 118, y, 900, 70, h, size=25, anchor=MSO_ANCHOR.MIDDLE)
                tg = box(s, 1180, y + 17, 175, 36, fill='6B7280' if a == '–' else GREEN, line=None, radius=0.2)
                text(s, 0, 0, 0, 0, 'not needed' if a == '–' else 'Paragraph ' + a, size=17, bold=True, color='FFFFFF', align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=tg); G.append([tg])
            clicks(s, G)
        elif t == 'mc':
            items = b['items']; per = 3 if len(items) > 3 else len(items)
            for c0 in range(0, len(items), per):
                more = f' ({c0 // per + 1}/{-(-len(items) // per)})' if len(items) > per else ''
                s = new(eb, b['title'] + more, b['instr'], [('8 min', ''), ('✓ Answers on click', 'gr'), ws]); G = []
                for j, (q, o, a) in enumerate(items[c0:c0 + per]):
                    cols = 2 if any(len(x) > 26 for x in o) or len(o) == 3 and any(len(x) > 20 for x in o) else len(o)
                    ch = 70 + -(-len(o) // cols) * 56
                    y = 168 + j * 196; box(s, 54, y, 1320, ch); num(s, 76, y + 18, c0 + j + 1)
                    text(s, 118, y + 8, 1240, 46, q, size=23, bold=True, anchor=MSO_ANCHOR.MIDDLE)
                    ow = (1236 - (cols - 1) * 12) / cols
                    for x_, op in enumerate(o):
                        ox, oy = 118 + (x_ % cols) * (ow + 12), y + 62 + (x_ // cols) * 56
                        box(s, ox, oy, ow, 48, fill='FDFCF9', line='D5D0C3', radius=0.15)
                        text(s, ox + 8, oy, ow - 12, 48, [[(L[x_] + '  ', {'bold': True, 'color': GOLD}), op]], size=19, anchor=MSO_ANCHOR.MIDDLE)
                        if x_ == a: G.append([box(s, ox - 2, oy - 2, ow + 4, 52, fill=None, line=GREEN, radius=0.15, lw=3)])
                clicks(s, G)
        elif t == 'cloze':
            s = new(eb, b['title'], b['instr'], [('8 min', ''), ('✓ Answers on click', 'gr'), ws]); G = []
            t_ = b['text']
            for i in range(len(b['items'])): t_ = t_.replace(f'({i + 1}) ___', f'({i + 1}) ________')
            box(s, 54, 166, 1320, 250); text(s, 76, 178, 1280, 230, t_, size=22, lsp=1.35)
            for i, (o, a) in enumerate(b['items']):
                ox, oy = 54 + (i % 2) * 666, 432 + (i // 2) * 100
                box(s, ox, oy, 654, 88)
                text(s, ox + 14, oy + 4, 630, 40, [[(f'{i + 1}   ', {'bold': True, 'color': GOLD})] + [r for x_, op in enumerate(o) for r in ((L[x_] + ' ', {'bold': True}), op + '    ')]], size=19)
                G.append([text(s, ox + 14, oy + 44, 630, 38, f'✓  {L[a]}  {o[a]}', size=19, bold=True, color=GREEN)])
            clicks(s, G)
        elif t == 'rule':
            s = new(eb, b['title'], b['instr'], [('8 min', ''), ws])
            cols = b['cols']; cw = (1320 - (len(cols) - 1) * 16) / len(cols)
            for j, (h, ws_, ex_) in enumerate(cols):
                x = 54 + j * (cw + 16); box(s, x, 170, cw, 420)
                box(s, x, 170, cw, 6, fill=NAVY, line=None, shape=MSO_SHAPE.RECTANGLE)
                text(s, x + 16, 186, cw - 32, 70, h, size=26, font=HF, bold=True)
                text(s, x + 16, 262, cw - 32, 220, ws_ if any(len(w) > 15 for w in ws_) else [', '.join(ws_)], size=21, color=INK)
                text(s, x + 16, 490, cw - 32, 96, ex_, size=19, italic=True, color=GREY)
        elif t == 'pairs':
            s = new(eb, b['title'], b['instr'], [('6 min', ''), ('✓ Answers on click', 'gr'), ws]); G = []
            for i, (a, bb, w) in enumerate(b['items']):
                y = 170 + i * 160; box(s, 54, y, 1320, 146); num(s, 76, y + 22, i + 1)
                text(s, 118, y + 10, 590, 50, a, size=24, bold=True); text(s, 712, y + 10, 50, 50, 'vs', size=22, bold=True, color=GOLD); text(s, 760, y + 10, 600, 50, bb, size=24, bold=True)
                G.append([text(s, 118, y + 74, 1240, 60, w, size=21, italic=True, color=GREEN)])
            clicks(s, G)
        elif t == 'order':
            s = new(eb, b['title'], b['instr'], [('4 min', ''), ('✓ Answers on click', 'gr'), ws]); G = []
            st = 100 if len(b['show']) <= 5 else 94
            for n_, j in enumerate(b['show']):
                y = 170 + n_ * st; box(s, 54, y, 1320, 86)
                box(s, 76, y + 19, 48, 48, fill='FFFFFF', line=NAVY, radius=0.15, lw=2.5)
                G.append([text(s, 76, y + 19, 48, 48, str(j + 1), size=24, font=HF, bold=True, color=GREEN, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)])
                text(s, 144, y, 1200, 86, b['items'][j], size=27, anchor=MSO_ANCHOR.MIDDLE)
            clicks(s, G)
        elif t == 'numbers':
            s = new(eb, b['title'], b['instr'], [('6 min', ''), ('✓ Answers on click', 'gr'), ws]); G = []
            for i, (nm, a) in enumerate(b['items']):
                y = 168 + i * 78; box(s, 54, y, 1320, 66)
                text(s, 76, y, 150, 66, nm, size=27, font=HF, bold=True, color=GOLD, anchor=MSO_ANCHOR.MIDDLE)
                G.append([text(s, 236, y, 1120, 66, a, size=23, anchor=MSO_ANCHOR.MIDDLE)])
            clicks(s, G)
        elif t == 'p3':
            s = new(eb, b['title'], b['instr'], [('3 min + 1 min', ''), ws])
            pos = [(60, 175), (1030, 175), (40, 385), (1050, 385), (60, 595), (1030, 595)]
            for (x, y) in pos:
                ln = s.shapes.add_connector(1, X(x + 170), X(y + 35), X(720), X(445)); ln.line.color.rgb = rgb('D9C48C'); ln.line.width = Pt(2)
            c = box(s, 515, 380, 410, 130, fill=NAVY, line=None, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.5)
            text(s, 0, 0, 0, 0, b['centre'], size=25, font=HF, bold=True, color='FFFFFF', align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=c)
            for (x, y), o in zip(pos, b['items']):
                bb = box(s, x, y, 340, 72); text(s, 0, 0, 0, 0, o, size=21, bold=True, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=bb)
            s = new(eb, P3_LANG, 'Talk for two or three minutes. Agree, disagree and decide together.', [(P3_CHIP, ''), ws])
            for i, x in enumerate(b['starters'] + list(P3_END)):
                y = 168 + i * 92; box(s, 54, y, 1320, 80); num(s, 78, y + 27, i + 1); text(s, 122, y, 1230, 80, x, size=27, anchor=MSO_ANCHOR.MIDDLE)
        elif t == 'write':
            s = new(eb, b['title'], b['instr'], [('20 min', ''), ws]); G = []
            box(s, 54, 168, 1320, 410); text(s, 80, 180, 1270, 30, f'From: {b["from"]} · Subject: {b["subject"]}', size=17, color='6B7280')
            for j, (x, n_) in enumerate(b['email']):
                y = 222 + j * 48; text(s, 80, y, 1040, 44, x, size=23, anchor=MSO_ANCHOR.MIDDLE)
                if n_:
                    tg = box(s, 1180, y + 6, 175, 34, fill=GOLD, line=None, radius=0.2); text(s, 0, 0, 0, 0, n_, size=16, bold=True, color='FFFFFF', align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, shape=tg); G.append([tg])
            clicks(s, G)
            s = new(eb, 'A model email', 'Read the model after you write. What did the writer do for each note? Click for each part.', [('Teacher', 'mu'), ws]); G = []
            model_slide(s, b['model'].split('\n'), G, False)
        elif t == 'open':
            s = new(eb, b['title'], b['instr'], [('8 min', ''), ('✓ Answers on click', 'gr'), ws]); G = []
            t_ = b['text']
            for i in range(len(b['items'])): t_ = t_.replace(f'({i + 1}) ___', f'({i + 1}) ________')
            box(s, 54, 166, 1320, 420); text(s, 80, 180, 1270, 400, t_, size=22, lsp=1.4)
            for i, a in enumerate(b['items']):
                ox, oy = 54 + (i % 3) * 444, 604 + (i // 3) * 74
                box(s, ox, oy, 432, 62, fill=SAND, line=None, radius=0.15); text(s, ox + 16, oy, 60, 62, str(i + 1), size=22, font=HF, bold=True, color=GOLD, anchor=MSO_ANCHOR.MIDDLE)
                G.append([text(s, ox + 64, oy, 360, 62, ' / '.join(a.split('|')), size=22, bold=True, color=GREEN, anchor=MSO_ANCHOR.MIDDLE)])
            clicks(s, G)
        elif t == 'gapped':
            s = new(eb, b['title'], b['instr'], [('10 min', ''), ('✓ Answers on click', 'gr'), ws]); G = []
            t_ = b['text']
            for i in range(len(b['ans'])): t_ = t_.replace(f'({i + 1}) ___', f'({i + 1}) ______')
            box(s, 54, 166, 820, 520); text(s, 76, 178, 780, 500, t_, size=20, lsp=1.3)
            for j, x in enumerate(b['opts']):
                y = 166 + j * 66; box(s, 890, y, 484, 58); text(s, 904, y, 462, 58, [[(L[j] + '  ', {'bold': True, 'color': GOLD}), x]], size=16, anchor=MSO_ANCHOR.MIDDLE)
            for i, a in enumerate(b['ans']):
                ox = 54 + i * 166; box(s, ox, 700, 154, 56, fill=SAND, line=None, radius=0.15)
                text(s, ox + 14, 700, 50, 56, str(i + 1), size=22, font=HF, bold=True, color=GOLD, anchor=MSO_ANCHOR.MIDDLE)
                G.append([text(s, ox + 60, 700, 80, 56, a, size=24, bold=True, color=GREEN, anchor=MSO_ANCHOR.MIDDLE)])
            clicks(s, G)
        elif t == 'p2':
            for k, ph in enumerate(b['photos']):
                ab = 'AB'[k]
                s = new(eb, ('PET Speaking Part 2' if _C is None else b['title']) + ': photo ' + ab, f'Student {ab}: talk about the photo for one minute. Student {"BA"[k]}: listen, then answer the question.', [('1 min each', ''), (P2_CHIP, ''), ws]); G = []
                im = Image.open(os.path.join(HERE, 'photos', ph['img'])); r = min(860 / im.width, 560 / im.height); w_, h_ = im.width * r, im.height * r
                box(s, 54, 168, 880, 580, fill='F2F1EE', line=None)
                s.shapes.add_picture(jpg_of(os.path.join(HERE, 'photos', ph['img']), (1600, 1600)), X(54 + (880 - w_) / 2), X(168 + (580 - h_) / 2), X(w_), X(h_))
                text(s, 54, 752, 880, 22, f'Photo: {ph["credit"]} / Unsplash', size=11, color='6B7280')
                text(s, 956, 168, 420, 24, 'TALK ABOUT', size=13, bold=True, color=GOLD)
                for i, q in enumerate(b['prompts']):
                    y = 198 + i * 56; box(s, 956, y, 418, 48); num(s, 970, y + 11, i + 1); text(s, 1006, y, 362, 48, q, size=18, anchor=MSO_ANCHOR.MIDDLE)
                text(s, 956, 486, 420, 24, 'USEFUL LANGUAGE', size=13, bold=True, color=GOLD)
                text(s, 956, 512, 418, 120, ' · '.join(b['lang']), size=16, color=GREY)
                fb = box(s, 956, 640, 418, 108, fill=SAND, line=None, radius=0.1)
                text(s, 0, 0, 0, 0, [[('Then: ', {'bold': True, 'color': GOLD}), ph['follow']]], size=19, anchor=MSO_ANCHOR.MIDDLE, shape=fb); G.append([fb])
                clicks(s, G)
        elif t == 'review':
            s = new(eb, b['title'], b['instr'], [('8 min', ''), ('✓ Answers on click', 'gr'), ws]); G = []
            for i, (c, a) in enumerate(b['items']):
                x, y = 54 + (i % 2) * 666, 168 + (i // 2) * 116
                box(s, x, y, 654, 104); num(s, x + 18, y + 14, i + 1)
                text(s, x + 56, y + 4, 588, 60, c, size=18, anchor=MSO_ANCHOR.MIDDLE)
                G.append([text(s, x + 56, y + 62, 588, 38, '✓  ' + a, size=20, bold=True, color=GREEN, anchor=MSO_ANCHOR.MIDDLE)])
            clicks(s, G)
        elif t == 'write2':
            s = new(eb, b['title'], b['instr'], [('20 min', ''), ws])
            box(s, 54, 168, 650, 560); text(s, 80, 182, 600, 30, b.get('source', 'Task'), size=16, color='6B7280')
            text(s, 80, 222, 600, 480, [[(x, {'font': HF, 'bold': True, 'size': 27})] if j == 1 else x for j, x in enumerate(b['prompt'])], size=22, lsp=1.25)
            for j, x in enumerate(b['tips']):
                y = 168 + j * 78; box(s, 724, y, 650, 66); num(s, 744, y + 20, j + 1); text(s, 786, y, 580, 66, x, size=19, anchor=MSO_ANCHOR.MIDDLE)
            s = new(eb, 'A model answer', 'Read the model after you write. What makes it a good answer? Click for each part.', [('Teacher', 'mu'), ws]); G = []
            model_slide(s, b['model'].split('\n'), G, True)
        elif t == 'roles':
            s = new(eb, b['title'], b['instr'], [(b.get('time', '8 min'), ''), (b.get('kind', 'Role-play'), ''), ws]); G = []
            sb = box(s, 54, 166, 1320, 64, fill=SAND, line=None, radius=0.1)
            text(s, 0, 0, 0, 0, b['setting'], size=18, italic=True, anchor=MSO_ANCHOR.MIDDLE, shape=sb)
            for j, c in enumerate(b['cards']):
                x = 54 + j * 670; box(s, x, 244, 650, 330)
                text(s, x + 22, 256, 606, 26, c['who'].upper(), size=13, bold=True, color=GOLD)
                text(s, x + 22, 288, 606, 280, c['text'], size=19, lsp=1.2)
            text(s, 54, 586, 1320, 24, 'USEFUL LANGUAGE', size=13, bold=True, color=GOLD)
            text(s, 54, 610, 1320, 60, ' · '.join(b['lang']), size=16, color=GREY)
            fb = box(s, 54, 680, 1320, 76, fill=SAND, line=None, radius=0.1)
            text(s, 0, 0, 0, 0, [[('Then, together: ', {'bold': True, 'color': GOLD}), b['follow']]], size=19, anchor=MSO_ANCHOR.MIDDLE, shape=fb); G.append([fb])
            clicks(s, G)
        elif t == 'present':
            s = new(eb, b['title'], b['instr'], [(b.get('time', '25 min'), ''), (b['fmt'], ''), ws])
            box(s, 54, 168, 650, 580); text(s, 80, 182, 600, 30, b.get('source', 'Your task'), size=16, color='6B7280')
            text(s, 80, 222, 600, 500, [[(x, {'font': HF, 'bold': True, 'size': 25})] if j == 0 else x for j, x in enumerate(b['brief'])], size=20, lsp=1.25)
            text(s, 724, 168, 650, 24, 'PLAN YOUR TALK', size=13, bold=True, color=GOLD)
            for j, x in enumerate(b['plan']):
                y = 198 + j * 92; box(s, 724, y, 650, 82); num(s, 744, y + 28, j + 1); text(s, 786, y, 580, 82, x, size=18, anchor=MSO_ANCHOR.MIDDLE)
            s = new(eb, 'Presentation language and feedback', 'Speakers: use at least four of these phrases. Listeners: take notes, then give feedback and ask one question.', [(b['fmt'], ''), ws])
            fbl = b.get('feedback') or getattr(_C, 'PRES_FEEDBACK', [])
            for col, (hd, items) in enumerate((('FOR THE SPEAKER', b['lang']), ('FOR THE LISTENERS', fbl))):
                x = 54 + col * 670; text(s, x, 168, 650, 24, hd, size=13, bold=True, color=GOLD)
                for j, it in enumerate(items):
                    y = 198 + j * 92; box(s, x, y, 650, 82, fill='FFFFFF' if col == 0 else 'FBF6E9'); num(s, x + 18, y + 28, j + 1); text(s, x + 60, y, 580, 82, it, size=18, anchor=MSO_ANCHOR.MIDDLE)
            s = new(eb, 'A model opening', 'Listen to the first minute of a strong talk. How does the speaker get attention and show the plan? Click for each part.', [('Teacher', 'mu'), ws]); G = []
            model_slide(s, b['model'].split('\n'), G, False)
    s = new('Wrap-up', 'What can you do now?', 'Look back at the goals. Tick what you can do. Then note your homework.', [('3 min', '')])
    for i, g in enumerate(les['goals']):
        y = 166 + i * 58; box(s, 54, y, 1320, 50); box(s, 76, y + 11, 28, 28, fill='FFFFFF', line=NAVY, radius=0.15, lw=2.5); text(s, 120, y, 1240, 50, g, size=21, anchor=MSO_ANCHOR.MIDDLE)
    hy = 166 + len(les['goals']) * 58 + 8
    box(s, 54, hy, 1320, 770 - hy)
    text(s, 76, hy + 10, 1280, 760 - hy - 20, [[('HOMEWORK', {'bold': True, 'size': 14, 'color': GOLD})]] + ['•  ' + h for h in les['homework']], size=22)
    return prs

if __name__ == '__main__':
    only = set(sys.argv[2:])
    for UM in UNITS:
        if only and UM.UNIT['n'] not in only: continue
        U = UM; od = os.path.join(OUT, f'Unit {U.UNIT["n"]}')
        if not SITE: os.makedirs(od, exist_ok=True)
        for les in U.LESSONS:
            if os.environ.get('IF_CLEARED_ONLY') and not les['media'].get('ok'): continue
            exn = {bi: bi + 1 for bi in range(len(les['blocks']))}
            prs = deck(les, exn)
            # --site: the copy teachers on the Teacher plan download in IF Classroom → Teaching materials (lessons/<deck>/slides.pptx)
            f = os.path.join(ROOT, 'lessons', f'{getattr(_C, "PREFIX", "pet-teens")}-{les["id"]}', 'slides.pptx') if SITE else os.path.join(od, f'{les["n"]} {les["title"]} – slides.pptx')
            prs.save(f)
            print(f, len(prs.slides), 'slides')
