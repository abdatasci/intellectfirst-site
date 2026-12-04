#!/usr/bin/env python3
"""English File decks: add the Student's Book pages of each lesson and encrypt the deck (director, 4 Dec 2026).

The lesson's pages (one slide per double-page spread, source on the slide) go right after the "Book open" divider
(Part 2, the part that works with the book); if a deck has no such divider, after the title slide. The repo is public, so the
whole deck is then stored only encrypted (.bin, AES-GCM, key BOOKS_KEY: Netlify + ~/.if-books-key, never in the repo);
IF Classroom gives the key to staff and class students (/api/school/materials → keys.bk).

    python3 tools/slides/ef-book-pages.py [ef-a1 ef-b2-8b …]     (books or decks; default: all English File decks)

Pages: tools/slides/ef-pages.json {deck: [first printed page, pages]} (PDF page = printed page + 1). Student's Books:
the director's Yandex Disk, staged to /mnt/user-data/uploads (EF_SB_DIR overrides). Re-running removes the pages it added
before (index field "bp") and adds them again.
"""
import json, os, re, sys, base64, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import pytesseract
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Y = os.environ.get('EF_SB_DIR') or '/mnt/user-data/uploads/Yandex.Disk.localized/1_Language Project/'
SB = {  # level: (PDF, title on the slide)
    'a0': ("b.5th_Enlish File/a.beginnerEF 5th_ed/EF5th Beginner Student's Book.pdf", 'English File Beginner, 5th edition'),
    'a1': ("b.5th_Enlish File/b.elementary_EF_5th_ed/English File 5th Elementary - Student's Book.pdf", 'English File Elementary, 5th edition'),
    'a2': ("b.5th_Enlish File/c.pre-int_EF_5th_ed/EF 5th Pre-int- Student's Book.pdf", 'English File Pre-intermediate, 5th edition'),
    'b1': ("b.5th_Enlish File/d.int_EF-5th_ed/English File 5th Intermediate - Student's Book.pdf", 'English File Intermediate, 5th edition'),
    'b1p': ("b.4th_English Files/4 Intermediate Plus/EnglishFile_4th_edition_Intermediate_Plus_Student_39_s_Book.pdf", 'English File Intermediate Plus, 4th edition'),
    'b2': ("b.4th_English Files/5 Upp-InterEnglish file 4th edition/pdf/English_File_4th_edition_Upper_Intermediate_Student's_Book.pdf", 'English File Upper-intermediate, 4th edition'),
    'c1': ("b.4th_English Files/6 English File Advanced 4th/English_File_4_Advanced_Student_39_s_Book_2020.pdf", 'English File Advanced, 4th edition'),
    'c1p': ("b.4th_English Files/7 Advanced-Plus/English File 4th edition Advanced Plus - Student's Book.pdf", 'English File Advanced Plus, 4th edition'),
}
PAGES = json.load(open(os.path.join(ROOT, 'tools/slides/ef-pages.json')))
KEY = base64.b64decode(os.environ.get('BOOKS_KEY') or open(os.path.expanduser('~/.if-books-key')).read().strip())
LORA = '/usr/share/fonts/truetype/google-fonts/Lora-Variable.ttf'
CARB = '/usr/share/fonts/truetype/crosextra/Carlito-Bold.ttf'
CAR = '/usr/share/fonts/truetype/crosextra/Carlito-Regular.ttf'
A = AESGCM(KEY)

def font(p, n, bold=False):
    f = ImageFont.truetype(p, n)
    if bold and p == LORA:
        try: f.set_variation_by_name('Bold')
        except Exception: pass
    return f

def bg(w, h):
    """the English File navy with soft circles, as on the decks"""
    im = Image.new('RGB', (w, h), '#0E1D3A'); d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / h; d.line([(0, y), (w, y)], fill=(int(11 + 12 * t), int(22 + 22 * t), int(49 + 43 * t)))
    o = Image.new('RGBA', (w, h), (0, 0, 0, 0)); od = ImageDraw.Draw(o)
    od.ellipse([w * .78, -h * .25, w * 1.2, h * .45], fill=(58, 98, 186, 70))
    od.ellipse([-w * .12, h * .62, w * .2, h * 1.3], fill=(150, 125, 60, 40))
    return Image.alpha_composite(im.convert('RGBA'), o.filter(ImageFilter.GaussianBlur(30))).convert('RGB')

def page_png(pdf, n, t):
    out = os.path.join(t, f'p{n}')
    subprocess.run(['pdftoppm', '-r', '120', '-f', str(n + 1), '-l', str(n + 1), '-png', '-singlefile', pdf, out], check=True)
    return Image.open(out + '.png').convert('RGB')

def spread(w, h, pages, imgs, book, unit, title, foot):
    im = bg(w, h); d = ImageDraw.Draw(im); s = w / 1440
    d.rounded_rectangle([int(36 * s), int(30 * s), int(43 * s), int(78 * s)], 3, fill='#3E6CD6')
    pp = f'pp. {pages[0]}–{pages[-1]}' if len(pages) > 1 else f'p. {pages[0]}'
    d.text((int(60 * s), int(26 * s)), f'STUDENT’S BOOK · {unit} · {pp.upper()}', font=font(CARB, int(15 * s)), fill='#D9B24A')
    d.text((int(60 * s), int(46 * s)), title, font=font(LORA, int(30 * s), True), fill='white')
    top, bot = int(100 * s), h - int(70 * s); H = bot - top; gap = int(10 * s)
    sc = [H / i.height for i in imgs]; ws = [int(i.width * k) for i, k in zip(imgs, sc)]
    tw = sum(ws) + gap * (len(imgs) - 1)
    if tw > w - int(80 * s):
        f = (w - int(80 * s)) / tw; ws = [int(x * f) for x in ws]; H = int(H * f); tw = sum(ws) + gap * (len(imgs) - 1)
    x = (w - tw) // 2
    for i, ww in zip(imgs, ws):
        r = i.resize((ww, H), Image.LANCZOS)
        sh = Image.new('RGBA', (ww + 30, H + 30), (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle([15, 15, ww + 15, H + 15], fill=(0, 0, 0, 120))
        im.paste(sh.filter(ImageFilter.GaussianBlur(10)), (x - 15 + 4, top - 15 + 8), sh.filter(ImageFilter.GaussianBlur(10)))
        im.paste(r, (x, top)); x += ww + gap
    src = f'Source: {book} (Oxford University Press), Student’s Book {pp}. For IF Academy teachers and students only.'
    f = font(CAR, int(13 * s)); tw = d.textlength(src, font=f)
    d.text(((w - tw) / 2, top + H + int(12 * s)), src, font=f, fill='#C3CDE0')
    d.text((int(36 * s), h - int(30 * s)), foot, font=font(CAR, int(12 * s)), fill='#8C9AB8')
    return im

def read_slide(dd, n):
    p = os.path.join(dd, f'{n}.webp')
    if os.path.exists(p): return Image.open(p)
    b = open(os.path.join(dd, f'{n}.bin'), 'rb').read()
    import io; return Image.open(io.BytesIO(A.decrypt(b[:12], b[12:], None)))

def part2(dd, n):
    """the slide number of the Part 2 divider ("Book open"), by OCR of the divider title"""
    for i in range(2, min(n, 34) + 1):
        im = read_slide(dd, i).convert('L'); w, h = im.size
        t = pytesseract.image_to_string(im.crop((int(w * .22), int(h * .3), int(w * .75), int(h * .5))), config='--psm 6')
        if re.search(r'\bbooks?\s+open', t, re.I): return i
    for i in range(2, min(n, 40) + 1):   # Advanced decks: no divider, the Part 2 slides carry "PART 2 · OPEN THE BOOK" on top
        im = read_slide(dd, i).convert('L'); w, h = im.size
        t = pytesseract.image_to_string(im.crop((0, 0, w, int(h * .16))), config='--psm 6')
        if re.search(r'open\s+the\s+book', t, re.I): return i - 1
    return None

def files_of(dd):
    out = {}
    for f in os.listdir(dd):
        m = re.match(r'^(\d+)(-\d+)?\.(webp|bin)$', f)
        if m: out.setdefault(int(m.group(1)), []).append(f)
    return out

def renumber(dd, frm, by):
    """shift slides >= frm by `by` (negative: remove) in names and steps.json"""
    fs = files_of(dd); order = sorted(fs, reverse=by > 0)
    for n in order:
        if n < frm: continue
        for f in fs[n]:
            m = re.match(r'^(\d+)(-\d+)?\.(\w+)$', f)
            os.rename(os.path.join(dd, f), os.path.join(dd, f'{n + by}{m.group(2) or ""}.{m.group(3)}'))
    sp = os.path.join(dd, 'steps.json')
    if os.path.exists(sp):
        st = json.load(open(sp)); st = {str(int(k) + by if int(k) >= frm else int(k)): v for k, v in st.items()}
        json.dump(st, open(sp, 'w'), separators=(',', ':'))

def encrypt(dd):
    for f in os.listdir(dd):
        if f.endswith('.webp'):
            src = os.path.join(dd, f); iv = os.urandom(12)
            open(src[:-5] + '.bin', 'wb').write(iv + A.encrypt(iv, open(src, 'rb').read(), None)); os.remove(src)

def main():
    idxp = os.path.join(ROOT, 'lessons/index.json'); IDX = json.load(open(idxp))
    want = sys.argv[1:] or ['ef-']
    decks = [d for d in IDX['decks'] if d['id'] in PAGES and any(d['id'] == x or d['id'].startswith(x + '-') or (x == 'ef-' and d['id'].startswith('ef-')) for x in want)]
    with tempfile.TemporaryDirectory() as t:
        for d in decks:
            lv = d['book'][5:]; pdf, book = SB[lv]; pdf = Y + pdf
            dd = os.path.join(ROOT, 'lessons', d['id'])
            if d.get('bp'):   # pages added before: take them out
                at, k = d['bp']
                for f in [f for n, fs in files_of(dd).items() if at <= n < at + k for f in fs]: os.remove(os.path.join(dd, f))
                renumber(dd, at + k, -k); d['slides'] -= k
            first, L = PAGES[d['id']]; pages = list(range(first, first + L))
            p2 = part2(dd, d['slides']); at = (p2 + 1) if p2 else 2
            imgs = {n: page_png(pdf, n, t) for n in pages}
            sp = [pages[i:i + 2] for i in range(0, L, 2)]
            renumber(dd, at, len(sp))
            foot = f'IF Academy · {book} · {d["unit"]} {d["title"]}'
            for j, pr in enumerate(sp):
                spread(d['w'], d['h'], pr, [imgs[n] for n in pr], book, d['unit'], d['title'], foot).save(os.path.join(dd, f'{at + j}.webp'), quality=82, method=5)
            encrypt(dd)
            d.update({'slides': d['slides'] + len(sp), 'plain': False, 'k': 'bk', 'bp': [at, len(sp)], 'v': os.urandom(4).hex()})
            print(d['id'], 'pp.', pages[0], '-', pages[-1], 'at slide', at, '(part 2)' if p2 else '(after title)', flush=True)
            json.dump(IDX, open(idxp, 'w'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    main()
