#!/usr/bin/env python3
"""The end of a lesson (director, 29 Dec 2026): no "Alias & Charades" word grid, no "Memory: find the pairs" cards and no "Memory: key";
one short optional slide "Play & review" with one or two ACTIVE IF Games instead, each with a QR code and a button that opens the game.

    python3 tools/slides/play_review.py <in.pptx> <out.pptx> --deck teens-b2-5-1            the games written for this lesson (play-review/*.json)
    python3 tools/slides/play_review.py <in.pptx> <out.pptx> --plan plan.json --deck ge-b2-1a --title "Breaking news"
    python3 tools/slides/play_review.py --check <file.pptx or folder> ...                    fails when a slide of the old kind is back
    python3 tools/slides/play_review.py --picture out.png --deck teens-b2-5-1 --title "…"    only the slide, 1920 x 1080

A plan is {"<deck>": {"games": [{"id": "word-tiles", "mission": "words with **bold** parts"}, …]}}. The games, their checked addresses and
what they are good for: play-review/games.json. Needs python-pptx, segno (QR codes) and, for --picture, LibreOffice."""
import glob, io, json, os, re, subprocess, sys, tempfile
import segno
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE as SH
from pptx.enum.text import MSO_ANCHOR as V, PP_ALIGN as AL
from pptx.oxml.ns import qn
from pptx.util import Pt
IN = 914400; HERE = os.path.dirname(os.path.abspath(__file__)); DIR = os.path.join(HERE, 'play-review')
GAMES = {g['id']: g for g in json.load(open(f'{DIR}/games.json'))['games']}
NAVY, GOLD, GREEN, INK, GREY = '14213D', 'C9A227', '1F7A5C', '14213D', '475569'
FILLER = re.compile(r'^\s*(alias\s*(&|and)\s*charades|memory:\s*(find the pairs|key|card)|quick fire:\s*card)', re.I)
BOARD = re.compile(r'^\s*quick fire:(?!\s*(card|key))\s*(.+)', re.I); KEY = re.compile(r'^\s*quick fire:\s*key\s*(\(\d\))?', re.I)

def plans():
    o = {}
    for f in glob.glob(f'{DIR}/*.json'):
        if os.path.basename(f) != 'games.json': o.update(json.load(open(f)))
    return o
def texts(sl): return [s for s in sl.shapes if s.has_text_frame and s.text_frame.text.strip()]
def heading(sl): return next((s for s in texts(sl) if s.top is not None and .4 * IN < s.top < .8 * IN and s.width > 4 * IN), None)
def kind(sl):
    """'out' = a slide of the old kind, 'key' = the questions of "Quick fire" with their answers (they stay, as normal practice)."""
    T = [s.text_frame.text for s in texts(sl)[:4]]
    if any(FILLER.match(t) for t in T): return 'out'
    if any(KEY.match(t) for t in T): return 'key'
    if any(BOARD.match(t) for t in T): return 'out'
def say(s, t):
    r = [r for p in s.text_frame.paragraphs for r in p.runs]; r[0].text = t; [setattr(x, 'text', '') for x in r[1:]]

def ask_first(sl):
    """The questions stand on the slide from the start; a click brings only the answer under its question."""
    import copy
    from PIL import ImageFont
    T = sl._element.find(qn('p:timing')); new = max(int(x.get('id')) for x in sl._element.iter(qn('p:cNvPr'))) + 1
    def lines(p, w):
        r = p.runs[0]; b = ' Bold' if r.font.bold else ''
        try: F = ImageFont.truetype(subprocess.run(['fc-match', '-f', '%{file}', 'Carlito:bold' if b else 'Carlito'], capture_output=True, text=True).stdout, 100); n, x = 1, 0
        except OSError: return 1
        for a in p.text.split():
            q = F.getlength(a + ' ') * r.font.size.pt / 100
            if x + q > w and x: n += 1; x = 0
            x += q
        return n
    for c in [s for s in sl.shapes if re.fullmatch(r'ANS_\d+c', s.name) and s.has_text_frame and len(s.text_frame.paragraphs) == 2]:
        P = c.text_frame.paragraphs; assert '➜' in P[1].text and '➜' not in P[0].text; w = c.width / 12700 * .985; z = P[0].runs[0].font.size.pt; a, b = lines(P[0], w), lines(P[1], w); h = int(z * 1.22 * 12700); y = c.top + (c.height - (a + b) * h) // 2
        q = copy.deepcopy(c._element); c._element.addprevious(q); q.find('.//' + qn('p:cNvPr')).set('id', str(new)); q.find('.//' + qn('p:cNvPr')).set('name', c.name[:-1] + 'q'); new += 1
        for e, i, top, n in ((q, 1, y, a), (c._element, 0, y + a * h, b)):
            x = e.findall('.//' + qn('a:p')); x[i].getparent().remove(x[i]); o = e.spPr.find(qn('a:xfrm')); o.find(qn('a:off')).set('y', str(top)); o.find(qn('a:ext')).set('cy', str(n * h)); e.find('.//' + qn('a:bodyPr')).set('anchor', 't')
        still = {str(s.shape_id) for s in sl.shapes if s.name in (c.name[:-1] + 'a', c.name[:-1] + 'b')}
        for t in list(T.iter(qn('p:cTn'))):      # the row and its number don't wait for a click any more
            if t.get('presetClass') == 'entr':
                ids = {k.get('spid') for k in t.iter(qn('p:spTgt'))}
                if ids and ids <= still: g = t.getparent(); g.getparent().remove(g)
                elif str(c.shape_id) in ids: t.set('nodeType', 'clickEffect')
        for k in list(T.iter(qn('p:bldP'))):
            if k.get('spid') in still: k.getparent().remove(k)

def swap(prs):
    """Takes the old slides out and turns the answers of "Quick fire" into a grammar check. -> (numbers of the visible slides taken out, slides changed, hidden slides taken out)."""
    S = list(prs.slides); topic = next((BOARD.match(s.text_frame.text).group(2).strip() for sl in S for s in texts(sl)[:4] if BOARD.match(s.text_frame.text)), None)
    ids = prs.slides._sldIdLst; out, changed, hidden, n, away = [], [], 0, 0, set()
    for sl in S:
        hid = sl._element.get('show') == '0'; n += not hid; k = kind(sl)
        if k == 'out': away.add(sl.part.partname); hidden += hid; out += [] if hid else [n]
        elif k == 'key':
            h = heading(sl); m = KEY.match(h.text_frame.text); say(h, f'Grammar check: {topic or "say it correctly"} {m.group(1) or ""}'.strip()); changed.append(sl)
            for s in list(texts(sl)):
                t = s.text_frame.text.strip()
                if re.fullmatch(r'✓\s*Answers', t): s._element.getparent().remove(s._element)
                elif t.startswith('Click to reveal'): say(s, 'Say the full correct sentence first. Then click to check, one answer at a time.')
            ask_first(sl)
            if sl.has_notes_slide and sl.notes_slide.notes_text_frame is not None: sl.notes_slide.notes_text_frame.text = 'Students answer in full sentences, in pairs or one-to-one, before each click. Ask why the other two choices are wrong.'
    for sl in S:      # links to a slide that goes away
        if sl.part.partname in away: continue
        for r in list(sl.part.rels.values()):
            if not r.is_external and r.reltype.endswith('/slide') and r.target_part.partname in away:
                for e in list(sl._element.iter(qn('a:hlinkClick'))):
                    if e.get(qn('r:id')) == r.rId: e.getparent().remove(e)
                sl.part.drop_rel(r.rId)
    for i in reversed(range(len(S))):
        if S[i].part.partname in away: r = ids[i].rId; ids.remove(ids[i]); prs.part.drop_rel(r)
    return out, changed, hidden

def rgb(h): return RGBColor.from_string(h)
def box(sl, k, x, y, w, h, fill, line=None, r=None):
    s = sl.shapes.add_shape(k, *[int(v * IN) for v in (x, y, w, h)]); s.shadow.inherit = False
    if fill: s.fill.solid(); s.fill.fore_color.rgb = rgb(fill)
    else: s.fill.background()
    if line: s.line.color.rgb = rgb(line); s.line.width = Pt(1.5)
    else: s.line.fill.background()
    if r is not None: s.adjustments[0] = r
    return s
def text(sl, x, y, w, h, t, z, col=INK, bold=False, font='Calibri', al=AL.LEFT, an=V.TOP, it=False, shape=None):
    s = shape or sl.shapes.add_textbox(*[int(v * IN) for v in (x, y, w, h)]); f = s.text_frame; f.word_wrap = True; f.vertical_anchor = an
    f.margin_left = f.margin_right = f.margin_top = f.margin_bottom = 0; p = f.paragraphs[0]; p.alignment = al
    for i, a in enumerate(re.split(r'\*\*', t)):
        if a: r = p.add_run(); r.text = a; r.font.size = Pt(z); r.font.name = font; r.font.bold = bold or i % 2 == 1; r.font.italic = it; r.font.color.rgb = rgb(col)
    return s
def qr(url):
    b = io.BytesIO(); segno.make(url, error='m', micro=False).save(b, kind='png', scale=12, border=3, dark='#14213D'); b.seek(0); return b

def add(prs, title, G, course='IF Academy'):
    """The slide, as the last one of the lesson. Everything is on a page of 13.33 x 7.5 inches."""
    assert 1 <= len(G) <= 2, 'one or two games'; k = prs.slide_width / (13.333 * IN); assert abs(k - 1) < .01, 'a page of 13.33 x 7.5 inches is needed'
    from pptx.opc.packuri import PackURI
    lay = min(prs.slide_layouts, key=lambda l: len(l.placeholders)); sl = prs.slides.add_slide(lay); [s._element.getparent().remove(s._element) for s in list(sl.shapes)]
    top = max(int(re.search(r'(\d+)\.xml', str(p.partname)).group(1)) for p in prs.part.package.iter_parts() if str(p.partname).startswith('/ppt/slides/slide') and p is not sl.part) if len(prs.slides) > 1 else 0; sl.part.partname = PackURI(f'/ppt/slides/slide{top + 1}.xml')
    sl.background.fill.solid(); sl.background.fill.fore_color.rgb = rgb('FBF8F0')
    box(sl, SH.OVAL, 10.9, -1.7, 4.2, 4.2, 'F3EAD2'); box(sl, SH.OVAL, -1.4, 6, 3, 3, 'F3EAD2')
    text(sl, .55, .24, 8, .25, 'OPTIONAL  ·  PLAY & REVIEW', 12, 'A67C00', True); h = text(sl, .55, .5, 11.4, .6, f'Play & review: {title}', 30, INK, True, 'Cambria'); h.name = 'Play title'
    one = len(G) == 1; text(sl, .55, 1.12, 11.4, .4, 'Only if there is time, or at home. ' + ('Scan' if one else 'Choose one game: scan') + ' the code or click the button.', 18, GREY, it=True)
    sl.shapes.add_picture(f'{DIR}/art/if-logo.png', int(12.28 * IN), int(.14 * IN), int(.58 * IN), int(.74 * IN)); box(sl, SH.RECTANGLE, .55, 1.6, 1.4, .05, GOLD)
    w, H = (12.23, 3.4) if one else (6.0, 5.1)
    for i, g in enumerate(G):
        a = GAMES[g['id']]; x = .55 + i * 6.23; c = NAVY if a['kind'] == 'board' else GREEN
        box(sl, SH.ROUNDED_RECTANGLE, x, 1.85, w, H, 'FFFFFF', c, .025); b = box(sl, SH.ROUND_2_SAME_RECTANGLE, x, 1.85, w, .62, c); b.adjustments[0] = .2
        text(sl, x + .25, 1.85, 3.4, .62, a['name'], 26, 'FFFFFF', True, 'Cambria', an=V.MIDDLE); text(sl, x + w - 2.6, 1.85, 2.35, .62, 'Board game' if a['kind'] == 'board' else 'Talking game', 16, 'F6E7B4', True, al=AL.RIGHT, an=V.MIDDLE)
        p = sl.shapes.add_picture(f'{DIR}/art/{g["id"]}.png', int((x + .25) * IN), int(2.65 * IN), int(2.35 * IN), int(2.35 * IN)); p._element.nvPicPr.cNvPr.set('descr', a['name'])
        qx = x + 3.6; q = sl.shapes.add_picture(qr(a['url']), int(qx * IN), int(2.6 * IN), int(1.85 * IN), int(1.85 * IN)); q.name = f'QR {i + 1}'; q._element.nvPicPr.cNvPr.set('descr', 'QR code: ' + a['url']); q.click_action.hyperlink.address = a['url']
        u = box(sl, SH.ROUNDED_RECTANGLE, qx - .3, 4.5, 2.45, .5, GOLD, r=.5); u.name = f'Play {i + 1}'; text(sl, 0, 0, 0, 0, 'Play now', 18, INK, True, al=AL.CENTER, an=V.MIDDLE, shape=u); u.click_action.hyperlink.address = a['url']
        mx, my, mw = (x + 6.4, 2.75, 5.5) if one else (x + .25, 5.12, 5.5)
        text(sl, mx, my, mw, .32, a['facts'], 15, GREY, True); m = text(sl, mx, my + .38, mw, 1.3, g['mission'], 23 if len(g['mission']) < 90 else 21, INK); m.name = f'Mission {i + 1}'
    text(sl, .55, 7.12, 9, .22, f'{course}  ·  {title}', 9, '8A8F9C')
    sl.notes_slide.notes_text_frame.text = ('OPTIONAL. Use it when the speaking tasks are finished and there is time, or give it as something to do at home. It is not needed to complete the lesson.\n' +
        '\n'.join(f'{GAMES[g["id"]]["name"]}: {GAMES[g["id"]]["minutes"][0]}–{GAMES[g["id"]]["minutes"][1]} minutes for a full game; stop earlier if you like. One-to-one: {GAMES[g["id"]]["one_to_one"]}. Online group: {GAMES[g["id"]]["online_group"]}. {GAMES[g["id"]]["url"]}' for g in G) +
        '\nThe task on the card brings back the language of the lesson: listen for it, praise it, and correct one or two mistakes at the end.')
    return sl
def links(sl):
    """[[address, 'game', code box, button box]] on a slide of 1600 x 900, for lessons/qr-links.json (the button in the online room)."""
    N = {s.name: s for s in sl.shapes}; f = 1600 / (13.333 * IN); z = lambda s: [round(v * f) for v in (s.left, s.top, s.width, s.height)]
    return [[N[f'QR {i}'].click_action.hyperlink.address, 'game', z(N[f'QR {i}']), z(N[f'Play {i}'])] for i in (1, 2) if f'QR {i}' in N]
def check(files):
    bad = 0
    for f in files:
        for i, sl in enumerate(Presentation(f).slides, 1):
            k = kind(sl); T = [s.text_frame.text for s in texts(sl)[:4]]
            if k: bad += 1; print(f'{f}: slide {i} is of the old kind: {next(t for t in T if FILLER.match(t) or KEY.match(t) or BOARD.match(t))[:60]}')
            for s in sl.shapes:
                a = s.name.startswith('Play ') and s.name[5:].isdigit() and s.click_action.hyperlink.address
                if a and a not in {g['url'] for g in GAMES.values()}: bad += 1; print(f'{f}: slide {i} opens an address that is not in games.json: {a}')
    print(len(files), 'files checked,', bad, 'faults'); return bad

if __name__ == '__main__':
    a = sys.argv[1:]; o = {}; pos = []
    while a:
        x = a.pop(0)
        if x == '--check': sys.exit(1 if check([g for f in a for g in ([f] if f.endswith('.pptx') else sorted(glob.glob(f'{f}/**/*.pptx', recursive=True)))]) else 0)
        if x.startswith('--'): o[x[2:]] = a.pop(0)
        else: pos.append(x)
    P = json.load(open(o['plan'])) if 'plan' in o else plans(); G = P[o['deck']]['games']; T = o.get('title') or P[o['deck']].get('title')
    if 'picture' in o:
        prs = Presentation(); prs.slide_width, prs.slide_height = int(13.333 * IN), int(7.5 * IN); add(prs, T, G); d = tempfile.mkdtemp(); prs.save(f'{d}/a.pptx')
        subprocess.run(['soffice', f'-env:UserInstallation=file://{d}/lo', '--headless', '--convert-to', 'pdf', '--outdir', d, f'{d}/a.pptx'], capture_output=True, check=True); subprocess.run(['pdftoppm', '-png', '-singlefile', '-scale-to-x', '1920', '-scale-to-y', '1080', f'{d}/a.pdf', o['picture'][:-4]], check=True)
        if pos: prs.save(pos[0])
    else:
        prs = Presentation(pos[0]); r = swap(prs); add(prs, T, G, o.get('course', 'IF Academy')); prs.save(pos[1]); print('taken out:', r[0], '+', r[2], 'hidden; grammar checks:', len(r[1]))
