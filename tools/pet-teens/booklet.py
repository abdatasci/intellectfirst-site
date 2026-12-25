"""Course booklets (director, 19 and 25 Dec 2026), two separate PDFs per course. Run after build.py:
    python3 tools/pet-teens/booklet.py      -> private-materials/<course>-booklet.pdf       (students: worksheets only)
                                            -> private-materials/<course>-booklet-key.pdf   (teachers only: every answer key)
private-materials/ is git-ignored: this repository is public. The PDFs are uploaded to the private store with
/me/materials-up.html and handed out by /api/school/material/<file> (netlify/lib/materials.mjs).
Needs worksheet.pdf / key.pdf for every lesson (private-materials/<deck>/ or lessons/<deck>/), Playwright, pypdf, reportlab."""
import html, importlib.util, io, json, os, re, base64, sys
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '../..'))
FONTS = os.environ.get('IF_FONTS', '/tmp/pt/node_modules/@fontsource')
e = html.escape
def _load(f):
    sp = importlib.util.spec_from_file_location(f[:-3], os.path.join(HERE, f)); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
UNITS = [_load(f) for f in sorted((f for f in os.listdir(HERE) if re.match(r'unit\d+\.py$', f)), key=lambda f: int(re.findall(r'\d+', f)[0]))]
# Course settings: tools/pet-teens uses the defaults; another course folder links to this script and sets these in course.py.
_C = _load('course.py') if os.path.exists(os.path.join(HERE, 'course.py')) else None
_g = lambda k, v: getattr(_C, k, v) if _C else v
PREFIX = _g('PREFIX', 'pet-teens'); BOOK = _g('BOOK', 'b-pet-teens')
B_TITLE = _g('BOOKLET_TITLE', 'IF PET Teens B1+')
B_BLURB = _g('BOOKLET_BLURB', 'Worksheets for all 12 units and 36 lessons: real articles, BBC podcasts and TED-Ed videos, PET Reading, Listening, Speaking and Writing practice.')
B_LEVEL = _g('BOOKLET_LEVEL', 'B1 Preliminary · ages 12–14')
PRIVATE = os.path.join(ROOT, 'private-materials'); os.makedirs(PRIVATE, exist_ok=True)
OUT, OUT_KEY = (os.path.join(PRIVATE, f'{PREFIX}-booklet{x}.pdf') for x in ('', '-key'))
def src(deck, name):
    p = os.path.join(PRIVATE, deck, name)
    return p if os.path.exists(p) else os.path.join(ROOT, 'lessons', deck, name)
decks = {d['id']: d for d in json.load(open(os.path.join(ROOT, 'lessons/index.json')))['decks'] if d['book'] == BOOK}

lessons = []   # (unit module, deck)
for U in UNITS:
    for k in (1, 2, 3):
        d = decks.get(f'{PREFIX}-{U.UNIT["n"]}-{k}')
        if d and os.path.exists(src(d['id'], 'worksheet.pdf')): lessons.append((U, d))
if len(lessons) != 36: print('warning:', len(lessons), 'lessons found')
pages = lambda p: len(PdfReader(p).pages)
ws = [src(d['id'], 'worksheet.pdf') for _, d in lessons]
ks = [src(d['id'], 'key.pdf') for _, d in lessons]

def b64(path, mime): return f'data:{mime};base64,' + base64.b64encode(open(path, 'rb').read()).decode()
FONTCSS = ''.join(f"@font-face{{font-family:'{fam}';font-style:{st};font-weight:{w};src:url({b64(f'{FONTS}/{fam.lower()}/files/{fam.lower()}-latin-{w}-{st}.woff2', 'font/woff2')}) format('woff2')}}"
                  for fam, wts in (('Lora', (400, 700)), ('Lato', (400, 700, 900))) for w in wts for st in ('normal', 'italic'))
SHIELD = b64(os.path.join(ROOT, 'brand/if-shield-3d-180.webp'), 'image/webp')
NAVY, GOLD = '#1A2744', '#B8902E'
CSS = f"""<style>{FONTCSS}@page{{size:A4;margin:0}}*{{box-sizing:border-box}}body{{margin:0;font-family:Lato;color:{NAVY}}}
.pg{{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always;background:#FBF9F4}}
.cover{{background:{NAVY};color:#fff;padding:26mm 22mm}}.cover .bar{{position:absolute;left:0;top:0;bottom:0;width:9mm;background:{GOLD}}}
.cover img{{width:34mm}}.cover .k{{letter-spacing:.22em;font-weight:900;font-size:10.5pt;color:{GOLD};margin-top:14mm}}
.cover h1{{font-family:Lora;font-size:46pt;line-height:1.02;margin:5mm 0 6mm}}.cover p{{font-size:14pt;color:#DCE2EE;max-width:140mm;line-height:1.45}}
.cover .units{{position:absolute;left:22mm;right:22mm;bottom:40mm;display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm 6mm;font-size:10.5pt;color:#DCE2EE}}
.cover .units b{{color:{GOLD};margin-right:2mm}}.cover .foot{{position:absolute;left:22mm;right:22mm;bottom:16mm;display:flex;justify-content:space-between;font-size:10pt;color:#AEB8CC;border-top:1px solid #3A4A6E;padding-top:4mm}}
.cover .name{{margin-top:14mm;font-size:12pt;color:#DCE2EE}}.cover .name span{{display:inline-block;width:95mm;border-bottom:1px solid #8090B0;margin-left:3mm}}
.toc{{padding:18mm 18mm 14mm}}.toc h2{{font-family:Lora;font-size:26pt;margin:0 0 2mm}}.toc .s{{color:#5B6678;font-size:10.5pt;margin-bottom:6mm}}
.toc .cols{{columns:2;column-gap:9mm}}.toc .u{{display:grid;grid-template-columns:9mm 1fr;gap:0 2mm;margin-bottom:4mm;break-inside:avoid}}.toc .n{{font-family:Lora;font-weight:700;font-size:16pt;color:{GOLD}}}
.toc .t{{font-weight:900;font-size:11pt;letter-spacing:.03em;text-transform:uppercase;margin:1.2mm 0 1mm}}
.toc .l{{display:flex;font-size:10pt;line-height:1.55}}.toc .l i{{color:#8A93A3;font-style:normal;width:9mm}}.toc .l span{{flex:1;border-bottom:1px dotted #C9CDD6;margin:0 2mm 1.4mm}}.toc .l b{{font-weight:700;width:9mm;text-align:right}}
</style>"""

NAME = '<div class="name">Name<span></span></div>'
def front_html(starts, teacher=False):
    units = ''.join(f'<div><b>{e(U.UNIT["n"])}</b>{e(U.UNIT["title"])}</div>' for U in UNITS)
    cover = (f'<div class="pg cover"><div class="bar"></div><img src="{SHIELD}"><div class="k">INTELLECT FIRST ACADEMY · {"TEACHER’S ANSWER KEYS" if teacher else "STUDENT’S BOOKLET"}</div>'
             f'<h1>{e(B_TITLE)}</h1><p>{e("Answer keys for every worksheet in the student’s booklet, in the same order. For teachers only: please do not copy or share with students." if teacher else B_BLURB)}</p>'
             f'{"" if teacher else NAME}<div class="units">{units}</div>'
             f'<div class="foot"><span>{e(B_LEVEL)}</span><span>IF Academy · Al-Farabi 19, Kostanay · intellectfirst.com</span></div></div>')
    toc = '<div class="pg toc"><h2>Contents</h2><div class="s">' + ('The answer key for each lesson, in the order of the student’s booklet.' if teacher else 'Each lesson’s worksheet, in the order you study them.') + '</div>'
    i = 0; toc += '<div class="cols">'
    for U in UNITS:
        ls = [(u, d) for u, d in lessons if u is U]
        if not ls: continue
        toc += f'<div class="u"><div class="n">{e(U.UNIT["n"])}</div><div><div class="t">{e(U.UNIT["title"])}</div>'
        for _, d in ls:
            toc += f'<div class="l"><i>{e(d["unit"])}</i>{e(d["title"])}<span></span><b>{starts[i]}</b></div>'; i += 1
        toc += '</div></div>'
    toc += '</div>'
    toc += '</div>'
    return cover + toc
def render(html_parts):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('IF_CHROMIUM') or None); pg = b.new_page(); pg.set_content('<!doctype html><meta charset="utf-8">' + CSS + html_parts); pg.wait_for_timeout(300)
        data = pg.pdf(format='A4', print_background=True, margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'}); b.close()
    return PdfReader(io.BytesIO(data))

def booklet(files, out, teacher=False):
    """cover, contents, then the lesson PDFs, with booklet page numbers (bottom centre, not on the cover)"""
    p = len(render(front_html([0] * len(lessons), teacher)).pages) + 1
    starts = []
    for f in files: starts.append(p); p += pages(f)
    w = PdfWriter()
    for pgx in render(front_html(starts, teacher)).pages: w.add_page(pgx)
    for f in files:
        for pgx in PdfReader(f).pages: w.add_page(pgx)
    for i, page in enumerate(w.pages):
        if i == 0: continue
        W, H = float(page.mediabox.width), float(page.mediabox.height)
        buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=(W, H))
        c.setFillColor(HexColor(NAVY)); c.setFont('Helvetica-Bold', 8.5); c.drawCentredString(W / 2, 19, str(i + 1))
        c.save(); buf.seek(0); page.merge_page(PdfReader(buf).pages[0])
    for page in w.pages: page.compress_content_streams()
    w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
    w.add_metadata({'/Title': B_TITLE + (' · Teacher’s answer keys' if teacher else ' · Student’s booklet'), '/Author': 'IF Academy'})
    with open(out, 'wb') as f: w.write(f)
    print(out, len(w.pages), 'pages;', len(lessons), 'lessons')


booklet(ws, OUT)
booklet(ks, OUT_KEY, teacher=True)
HERE = os.path.dirname(os.path.realpath(__file__)); _l = _load('booklet-links.py'); print(_l.add_links(OUT), 'QR codes made clickable')
for f in (OUT, OUT_KEY):
    if os.path.getsize(f) > 19e6: print('warning:', f, 'is over 19 MB, the most the site can send')
