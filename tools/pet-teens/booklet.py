"""IF PET Teens B1+ student booklet (director, 19 Dec 2026): every lesson's worksheet in order, then all the answer keys
at the end, with a cover, contents and booklet page numbers. Run after build.py:
    python3 tools/pet-teens/booklet.py            -> lessons/pet-teens-booklet.pdf
Needs the worksheet.pdf / key.pdf files in lessons/pet-teens-<unit>-<n>/, Playwright, pypdf and reportlab."""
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
B_BLURB = _g('BOOKLET_BLURB', 'Worksheets for all 12 units and 36 lessons: real articles, BBC podcasts and TED-Ed videos, PET Reading, Listening, Speaking and Writing practice. Answer keys are at the back.')
B_LEVEL = _g('BOOKLET_LEVEL', 'B1 Preliminary · ages 12–14')
OUT = os.path.join(ROOT, f'lessons/{PREFIX}-booklet.pdf')
decks = {d['id']: d for d in json.load(open(os.path.join(ROOT, 'lessons/index.json')))['decks'] if d['book'] == BOOK}

lessons = []   # (unit module, deck)
for U in UNITS:
    for k in (1, 2, 3):
        d = decks.get(f'{PREFIX}-{U.UNIT["n"]}-{k}')
        if d and os.path.exists(os.path.join(ROOT, 'lessons', d['id'], 'worksheet.pdf')): lessons.append((U, d))
if len(lessons) != 36: print('warning:', len(lessons), 'lessons found')
pages = lambda p: len(PdfReader(p).pages)
ws = [os.path.join(ROOT, 'lessons', d['id'], 'worksheet.pdf') for _, d in lessons]
ks = [os.path.join(ROOT, 'lessons', d['id'], 'key.pdf') for _, d in lessons]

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
.toc .ak{{margin-top:4mm;padding-top:3mm;border-top:2px solid {GOLD};display:flex;font-weight:900}}.toc .ak span{{flex:1;border-bottom:1px dotted #C9CDD6;margin:0 2mm 1.4mm}}
.div{{background:{NAVY};color:#fff;display:flex;flex-direction:column;justify-content:center;padding:0 24mm}}.div .bar{{position:absolute;left:0;top:0;bottom:0;width:9mm;background:{GOLD}}}
.div h2{{font-family:Lora;font-size:40pt;margin:3mm 0 6mm}}.div p{{font-size:13pt;color:#DCE2EE;line-height:1.5;max-width:140mm}}.div .k{{letter-spacing:.22em;font-weight:900;font-size:10.5pt;color:{GOLD}}}
</style>"""

def front_html(start_ws, start_key):
    units = ''.join(f'<div><b>{e(U.UNIT["n"])}</b>{e(U.UNIT["title"])}</div>' for U in UNITS)
    cover = (f'<div class="pg cover"><div class="bar"></div><img src="{SHIELD}"><div class="k">INTELLECT FIRST ACADEMY · STUDENT’S BOOKLET</div>'
             f'<h1>{e(B_TITLE)}</h1><p>{e(B_BLURB)}</p>'
             f'<div class="name">Name<span></span></div><div class="units">{units}</div>'
             f'<div class="foot"><span>{e(B_LEVEL)}</span><span>IF Academy · Al-Farabi 19, Kostanay · intellectfirst.com</span></div></div>')
    toc = '<div class="pg toc"><h2>Contents</h2><div class="s">Each lesson’s worksheet, in the order you study them. Answers start on page ' + str(start_key) + '.</div>'
    i = 0; toc += '<div class="cols">'
    for U in UNITS:
        ls = [(u, d) for u, d in lessons if u is U]
        if not ls: continue
        toc += f'<div class="u"><div class="n">{e(U.UNIT["n"])}</div><div><div class="t">{e(U.UNIT["title"])}</div>'
        for _, d in ls:
            toc += f'<div class="l"><i>{e(d["unit"])}</i>{e(d["title"])}<span></span><b>{start_ws[i]}</b></div>'; i += 1
        toc += '</div></div>'
    toc += '</div>'
    toc += f'<div class="ak">Answer keys (all lessons)<span></span><b>{start_key}</b></div></div>'
    return cover + toc
def divider_html():
    return (f'<div class="pg div"><div class="bar"></div><div class="k">{e(B_TITLE.upper())}</div><h2>Answer keys</h2>'
            '<p>Do each worksheet first, then check your answers here. The keys are in the same order as the lessons. For writing tasks, compare your work with the model answer: yours can be different and still be very good.</p></div>')

def render(html_parts):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(); pg.set_content('<!doctype html><meta charset="utf-8">' + CSS + html_parts); pg.wait_for_timeout(300)
        data = pg.pdf(format='A4', print_background=True, margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'}); b.close()
    return PdfReader(io.BytesIO(data))

# page plan: cover (1), contents (n pages), worksheets, divider, keys
cover_pages = 1
toc_probe = render(front_html([0] * len(lessons), 0))
toc_pages = len(toc_probe.pages) - 1
p = cover_pages + toc_pages + 1
start_ws = []
for f in ws: start_ws.append(p); p += pages(f)
start_key = p + 1   # after the divider page
cover_html = front_html(start_ws, start_key)
cover_and_toc = render(cover_html)
div = render(divider_html())

w = PdfWriter()
for pgx in cover_and_toc.pages: w.add_page(pgx)
for f in ws:
    for pgx in PdfReader(f).pages: w.add_page(pgx)
for pgx in div.pages: w.add_page(pgx)
key_first = []
for f in ks:
    key_first.append(len(w.pages))
    for pgx in PdfReader(f).pages: w.add_page(pgx)
assert start_key == key_first[0] + 1, (start_key, key_first[0])

# stamps: booklet page numbers (bottom centre, not on cover/dividers) and, on each key's first page, a student-facing
# line in place of "For the teacher. Do not copy this page for students."
key_set = set(key_first)
key_name = {kf: f'{d["unit"]} {d["title"]}' for kf, (_, d) in zip(key_first, lessons)}
div_idx = key_first[0] - 1
for i, page in enumerate(w.pages):
    W, H = float(page.mediabox.width), float(page.mediabox.height)
    if i == 0 or i == div_idx: continue
    buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=(W, H))
    c.setFillColor(HexColor(NAVY)); c.setFont('Helvetica-Bold', 8.5); c.drawCentredString(W / 2, 19, str(i + 1))
    if i in key_set:
        c.setFillColor(HexColor('#FBF9F4')); c.rect(40, H - 97, 250, 44, stroke=0, fill=1)
        c.setFillColor(HexColor(NAVY)); c.setFont('Times-Bold', 19); c.drawString(43, H - 75, 'Answer key · ' + key_name[i])
        c.setFillColor(HexColor(GOLD)); c.setFont('Helvetica-Oblique', 9.5); c.drawString(43, H - 92, 'Check your answers after you finish the worksheet.')
    c.save(); buf.seek(0); page.merge_page(PdfReader(buf).pages[0])
for page in w.pages:
    page.compress_content_streams()
w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
w.add_metadata({'/Title': B_TITLE + ' · Student’s booklet', '/Author': 'IF Academy'})
with open(OUT, 'wb') as f: w.write(f)
print(OUT, len(w.pages), 'pages;', len(lessons), 'lessons; answer keys from page', start_key, '; contents', toc_pages, 'page(s)')
_l = _load('booklet-links.py'); print(_l.add_links(OUT), 'QR codes made clickable')
