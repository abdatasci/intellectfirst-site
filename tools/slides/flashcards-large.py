#!/usr/bin/env python3
"""Flashcard slides with large text (director, 29 Dec 2026): eight small cards on one slide become two slides of four large cards.
   Works on the editable decks (IF Teens B2 x.y.pptx) and makes three things for each lesson:
     <out>/pptx/<deck>.pptx        the whole editable deck with the two new slides, definition 36-40 pt, word 40 pt, a click for each word
     <out>/lessons/<deck>/x/       1.webp 2.webp, a patch for each click and steps.json, for the online lesson
     <out>/preview/<deck>.png      both slides with every word shown
   The slide pictures of the online lesson stay as they are; lessons/index.json gets "mix", so the change is undone by taking it out.
     python3 -I flashcards-large.py <folder with <deck>.pptx> <out> [deck ...]"""
import sys, os, re, copy, json, subprocess, shutil, tempfile
from concurrent.futures import ThreadPoolExecutor
from pptx import Presentation
from pptx.util import Pt, Emu, Inches
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from lxml import etree
from PIL import Image, ImageFont

W, H, M, G = 12192000, 6858000, Inches(.42), Inches(.2)
TOP, BOT = Inches(1.66), H - Inches(.2)
CW, CH = (W - 2 * M - G) // 2, (BOT - TOP - G) // 2
BAND = Inches(.74)
FONT = '/usr/share/fonts/truetype/crosextra/Carlito-Regular.ttf'
SERIF = '/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf'

def lines(text, pt, width, font=FONT):
    f = ImageFont.truetype(font, pt * 10); n, cur = 1, ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if f.getlength(t) / 10 > width / 12700: n += 1; cur = w
        else: cur = t
    return n

def size(cards):
    """One size for all eight cards: the largest of 40, 38, 36 and 34 pt at which every definition stays inside its card."""
    room = CH - BAND - Inches(.24)
    for pt in (40, 38, 36, 34):
        if all(lines(d, pt, CW - Inches(1.12)) * pt * 1.12 * 12700 <= room for d, _ in cards): return pt
    raise ValueError('a definition is too long for a large card')

def wsize(word):
    """40 pt; a long phrase gets the largest size that keeps it on one line (never under 24 pt)."""
    for pt in (40, 36, 32, 28, 26, 24):
        if lines(word, pt, CW - Inches(.5), SERIF) == 1: return pt
    raise ValueError(f'"{word}" is too long')

def put(sh, x, y, w, h): sh.left, sh.top, sh.width, sh.height = Emu(x), Emu(y), Emu(w), Emu(h)

def write(sh, text, pt, color=None, bold=None, align=None, anchor=None, font=None, inset=None):
    tf = sh.text_frame; r0 = tf.paragraphs[0].runs[-1]; p = tf.paragraphs[0]
    for r in p.runs[:-1]: r._r.getparent().remove(r._r)
    r0.text = text; r0.font.size = Pt(pt); tf.word_wrap = True
    if color: r0.font.color.rgb = RGBColor.from_string(color)
    if bold is not None: r0.font.bold = bold
    if font: r0.font.name = font
    if align is not None: p.alignment = align
    if anchor is not None: tf.vertical_anchor = anchor
    if inset: tf.margin_left, tf.margin_top, tf.margin_right, tf.margin_bottom = [Emu(int(v)) for v in inset]

NS = 'http://schemas.openxmlformats.org/presentationml/2006/main'
def timing(ids):
    n = [2]
    def i(): n[0] += 1; return n[0]
    def click(s):
        return (f'<p:par><p:cTn id="{i()}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="{i()}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                f'<p:par><p:cTn id="{i()}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="clickEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                f'<p:set><p:cBhvr><p:cTn id="{i()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{s}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
                f'<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{i()}" dur="300"/><p:tgtEl><p:spTgt spid="{s}"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>')
    return etree.fromstring(f'<p:timing xmlns:p="{NS}"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
        + ''.join(click(s) for s in ids) + '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>'
        + ''.join(f'<p:bldP spid="{s}" grpId="0" animBg="1"/>' for s in ids) + '</p:bldLst></p:timing>')

def clone(prs, src, at):
    new = prs.slides.add_slide(src.slide_layout)
    for e in list(new.shapes._spTree)[2:]: new.shapes._spTree.remove(e)
    m = {}
    for r in src.part.rels.values():
        if r.reltype.endswith(('/slideLayout', '/notesSlide')): continue
        m[r.rId] = new.part.rels.get_or_add_ext_rel(r.reltype, r.target_ref) if r.is_external else new.part.relate_to(r.target_part, r.reltype)
    old = src._element; cs, cn = old.find(f'{{{NS}}}cSld'), new._element.find(f'{{{NS}}}cSld'); c2 = cn; bg = cs.find(f'{{{NS}}}bg'); t2 = new.shapes._spTree   # filled in place: python-pptx keeps a hold on the shape tree
    if bg is not None:
        for e in cn.findall(f'{{{NS}}}bg'): cn.remove(e)
        cn.insert(0, copy.deepcopy(bg))
    for e in list(cs.find(f'{{{NS}}}spTree'))[2:]: t2.append(copy.deepcopy(e))
    for t in ('transition',):
        e = old.find(f'{{{NS}}}{t}')
        if e is not None: new._element.append(copy.deepcopy(e))
    R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
    for e in c2.iter():
        for k, v in list(e.attrib.items()):
            if k.startswith(R) and v in m: e.set(k, m[v])
    ids = prs.slides._sldIdLst; x = ids[-1]; ids.remove(x); ids.insert(at, x)
    return prs.slides[at]

def redo(sl, part, cards, pt, note):
    """part 0 = cards 1-4, part 1 = cards 5-8."""
    sh = {s.name: s for s in sl.shapes}; words = []
    for s in list(sl.shapes):
        t = s.text_frame.text if s.has_text_frame else ''
        if s.name.startswith(('FLF_', 'FLB_')):
            k = int(s.name[4:])
            if k // 4 != part: s._element.getparent().remove(s._element); continue
            x, y = M + (k % 2) * (CW + G), TOP + (k % 4 // 2) * (CH + G)
            if s.name.startswith('FLF_'):
                put(s, x, y, CW, CH); write(s, cards[k][0], pt, '0B1930', align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.MIDDLE, inset=(Inches(.95), Inches(.05), Inches(.15), BAND + Inches(.12)))
                s.text_frame.paragraphs[0].line_spacing = .92; s.adjustments[0] = .06
                b = sl.shapes.add_shape(9, Emu(x + Inches(.2)), Emu(y + (CH - BAND) // 2 - Inches(.29)), Inches(.56), Inches(.56)); b.name = f'NUM_{k:02d}'; b.shadow.inherit = False
                b.fill.solid(); b.fill.fore_color.rgb = RGBColor.from_string('14284B'); b.line.fill.background(); tf = b.text_frame; tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0; tf.text = str(k + 1)
                r = tf.paragraphs[0].runs[0]; tf.paragraphs[0].alignment = PP_ALIGN.CENTER; tf.vertical_anchor = MSO_ANCHOR.MIDDLE; r.font.size = Pt(24); r.font.bold = True; r.font.name = 'Calibri'; r.font.color.rgb = RGBColor(255, 255, 255)
            else:
                put(s, x + Inches(.14), y + CH - BAND - Inches(.1), CW - Inches(.28), BAND); write(s, cards[k][1], wsize(cards[k][1]), align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, inset=(Inches(.1), 0, Inches(.1), 0)); s.adjustments[0] = .2; words.append(s)
        elif t.startswith('Guess the word'): put(s, M, Inches(.42), Inches(8), Inches(.72)); write(s, f'Guess the word: {part * 4 + 1}–{part * 4 + 4}', 34)
        elif t.startswith('Teams say'): put(s, M, Inches(1.13), Inches(9), Inches(.46)); write(s, 'Say the word first. Then look at the answer.', 22)
        elif t == 'BOOKS CLOSED': put(s, M, Inches(.13), Inches(4), Inches(.34)); write(s, t, 16)
        elif t.startswith('ONLINE'): s._element.getparent().remove(s._element)
        elif 'Answers' in t: s._element.getparent().remove(s._element)
        elif t == 'Books closed': put(s, Inches(9.25), Inches(.42), Inches(2.35), Inches(.52)); write(s, t, 18)
        elif not s.has_text_frame or not t:
            if s.shape_type == 1 and s.height < Inches(.1): s._element.getparent().remove(s._element)
    tree = sl.shapes._spTree
    for w in sorted(words, key=lambda q: q.name): tree.remove(w._element); tree.append(w._element)
    el = sl._element
    for t in el.findall(f'{{{NS}}}timing'): el.remove(t)
    tm = timing([s.shape_id for s in sorted(words, key=lambda q: q.name)]); ext = el.find(f'{{{NS}}}extLst')
    if ext is not None: ext.addprevious(tm)
    else: el.append(tm)
    nf = sl.notes_slide.notes_text_frame; nf.text = (nf.text.strip() + '\n' if nf.text.strip() else '') + note

def deck(src, out, d):
    prs = Presentation(os.path.join(src, d + '.pptx'))
    at = next(i for i, s in enumerate(prs.slides) if any(x.name == 'FLF_07' for x in s.shapes) and any(x.has_text_frame and x.text_frame.text.startswith('Guess the word: flash') for x in s.shapes))
    s = prs.slides[at]; sh = {x.name: x for x in s.shapes}
    cards = [(re.sub(r'^\d+\s+', '', sh[f'FLF_{k:02d}'].text_frame.text).strip(), sh[f'FLB_{k:02d}'].text_frame.text.strip()) for k in range(8)]
    note = next(x.text_frame.text for x in s.shapes if x.has_text_frame and x.text_frame.text.startswith('ONLINE')); note = re.sub(r'\s{3,}', '\n', note).replace('flip the card', 'show the word').replace('then flip', 'then show the word')
    pt = size(cards); s2 = clone(prs, s, at + 1); redo(s, 0, cards, pt, note); redo(s2, 1, cards, pt, note)
    os.makedirs(f'{out}/pptx', exist_ok=True); f = f'{out}/pptx/{d}.pptx'; prs.save(f)
    # the pictures: each slide once without the words and once with all of them
    prs = Presentation(f); ids = prs.slides._sldIdLst
    for i in reversed(range(len(ids))):
        if i not in (at, at + 1): prs.part.drop_rel(ids[i].rId); ids.remove(ids[i])
    tmp = tempfile.mkdtemp(prefix=d); prs.save(f'{tmp}/full.pptx')
    for q in prs.slides:
        for x in list(q.shapes):
            if x.name.startswith('FLB_'): x._element.getparent().remove(x._element)
    prs.save(f'{tmp}/base.pptx'); pic = {}
    for n in ('base', 'full'):
        subprocess.run(['soffice', f'-env:UserInstallation=file://{tmp}/lo', '--headless', '--convert-to', 'pdf', '--outdir', tmp, f'{tmp}/{n}.pptx'], check=True, capture_output=True)
        subprocess.run(['pdftoppm', '-r', '216', '-png', f'{tmp}/{n}.pdf', f'{tmp}/{n}'], check=True, capture_output=True)
        pic[n] = [Image.open(f'{tmp}/{n}-{i}.png').convert('RGB').resize((2880, 1620), Image.LANCZOS) for i in (1, 2)]
    x = f'{out}/lessons/{d}/x'; os.makedirs(x, exist_ok=True); steps = {}; U = 2880 / W
    for p in (0, 1):
        pic['base'][p].save(f'{x}/{p + 1}.webp', 'WEBP', quality=92, method=6); steps[str(p + 1)] = []
        for k in range(4):
            a, b = int((M + (k % 2) * (CW + G)) * U), int((TOP + (k // 2) * (CH + G)) * U); bx = (a + 8, int(b + (CH - BAND - Inches(.24)) * U), int(a + CW * U) - 8, int(b + CH * U) - 4)
            pic['full'][p].crop(bx).save(f'{x}/{p + 1}-{k + 1}.webp', 'WEBP', quality=92, method=6); steps[str(p + 1)].append([bx[0], bx[1]])
    json.dump(steps, open(f'{x}/steps.json', 'w'))
    os.makedirs(f'{out}/preview', exist_ok=True); im = Image.new('RGB', (2880, 810)); [im.paste(pic['full'][p].resize((1440, 810)), (1440 * p, 0)) for p in (0, 1)]; im.save(f'{out}/preview/{d}.png'); shutil.rmtree(tmp)
    return d, at + 1, pt, min(wsize(w) for _, w in cards)

if __name__ == '__main__':
    src, out = sys.argv[1:3]; ds = sys.argv[3:] or sorted(f[:-5] for f in os.listdir(src) if f.endswith('.pptx'))
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda d: deck(src, out, d), ds): print(*r, flush=True)
