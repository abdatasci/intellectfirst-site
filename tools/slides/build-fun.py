#!/usr/bin/env python3
"""IF Classroom slides for Fun for Starters and Fun for Movers (Cambridge, 4th edition), built like the Family and Friends
decks (director, 12 Dec 2026: "Fun for Starters, Movers and Flyers should appear in Young Learners"). One deck per unit (Starter, Units 1–15) and one per Fluency Time + Review: a navy title slide
with the unit number, a lesson plan with points for teams, books-closed warm-up, "open your book at pp." guides for each lesson pair, the unit's language as speech bubbles, phonics cards with pictures,
a word game and "Who won today?". Units, pages and language come from the book's Scope and sequence (ff-units.json).

    python3 tools/slides/build-ff.py ff1          (all decks)
    python3 tools/slides/build-ff.py ff2 3 4      (only these units)

Each lesson pair gets a guide slide (which pages, what to do) and the Class Book spread itself, with its source on the slide.
The repo is public, so the slides are stored only encrypted (.bin, key BOOKS_KEY): IF Classroom gives the key to staff and
class students (/api/school/materials → keys.bk). Class Book PDFs: the director's Yandex Disk (FF_PDF overrides).

Writes lessons/<ff1|ff2>-<unit>/ (N.webp, N-k.webp, steps.json; 1920 x 1080) and updates lessons/index.json (book b-ff1 / b-ff2).
"""
import json, os, sys, re, html, hashlib, subprocess, random, base64, io, tempfile
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ifrender import render

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CID = sys.argv[1]
ONLY = set(sys.argv[2:])
KIDS = '/mnt/user-data/uploads/Yandex.Disk.localized/1_Language Project/3.1.Kids and Teens/'
PDF = os.environ.get('FF_PDF') or {'ownit2': KIDS + '4.PET/Own It 2 – IF lessons/OwnIt2_Student_Book.pdf', 'starters': KIDS + '2.1-starters/Fun for Starters SB 4e.pdf', 'movers': KIDS + '2.2 movers/FUN for movers 4th ed/Fun for Movers SB 4e.pdf','ff1': KIDS + '2.1-starters/friends&family 1/Family_and_Friends_1_2nd_CB.pdf',
                                   'ff2': KIDS + '2.2 movers/friends&family 2/Family_and_Friends_2_2nd_CB.pdf',
                                   'ff3': KIDS + '2.2 movers/friends&family 3/Family_and_Friends_3_2nd_CB_2014.pdf'}[CID]
# the decks carry the Class Book pages, so every slide is stored encrypted (AES-GCM, key BOOKS_KEY: Netlify + ~/.if-books-key, never in the repo)
# without the key (STORE=<dir>), the slides go to the private media store instead (served only to staff and class students)
STORE = os.environ.get('STORE')
KEY = None if STORE else base64.b64decode(os.environ.get('BOOKS_KEY') or open(os.path.expanduser('~/.if-books-key')).read().strip())
B = {'units': json.load(open(os.path.join(ROOT, 'tools/slides/fun-units.json')))[CID]}
BOOK = {'starters': 'Fun for Starters', 'movers': 'Fun for Movers', 'ownit2': 'Own It! 2'}[CID]
OFF = {'starters': 0, 'movers': 1, 'ownit2': 0}[CID]
OI = CID == 'ownit2'   # PDF page = printed page + OFF
LEVEL = {'starters': 'Starters', 'movers': 'Movers', 'ownit2': 'PET'}[CID]
e = html.escape
CSS = open(os.path.join(ROOT, 'tools/slides/ifkids.css')).read() + """
.sp{position:absolute;left:0;right:0;top:118px;bottom:40px;display:flex;justify-content:center;gap:10px}
.sp img{height:100%;border-radius:6px;box-shadow:0 16px 30px -18px rgba(19,41,75,.7);background:#fff}
.lt{display:flex;flex-wrap:wrap;gap:18px}
.lc{background:#fff;border-radius:16px;padding:14px 18px;display:flex;flex-direction:column;align-items:center;width:250px;box-shadow:0 14px 28px -18px rgba(19,41,75,.6)}
.lc .L{font-family:'Lora',serif;font-weight:700;font-size:64px;color:#E8584A;line-height:1}
.lc .im{width:120px;height:110px;display:flex;align-items:center;justify-content:center}
.lc .im .pic.emo{font-size:90px}
.lc .w{font-family:'Lora',serif;font-weight:700;font-size:30px}
.tt .card .tp{display:grid;grid-template-columns:1fr 1fr;gap:20px;width:100%;height:100%;place-items:center}
.tt .card .tp span{width:150px;height:150px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.tt .card .tp span>*{max-width:150px;max-height:150px;font-size:110px}
.tt .card .tp span svg,.tt .card .tp span img{width:150px;height:150px}
"""

def wanted_pics(names):
    js = ("const fs=require('fs'),vm=require('vm');const el=()=>({appendChild(){},setAttribute(){},style:{}});"
          "const c={window:{},document:{createElement:el,getElementById:()=>null,head:el(),documentElement:el()}};vm.createContext(c);"
          "for(const f of ['app/pics-img.js','app/pics.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);"
          "const C=fs.readdirSync('app/courses').filter(f=>/^yl-/.test(f));c.IFX_PIC=c.window.IFX_PIC;c.window.IFX={course(){}};c.IFX=c.window.IFX;"
          "for(const f of C){try{vm.runInContext(fs.readFileSync('app/courses/'+f,'utf8'),c)}catch(e){}}"
          "const o={};for(const n of JSON.parse(process.argv[1])){const h=c.window.IFX_PIC(n,'pic');if(h)o[n]=h}process.stdout.write(JSON.stringify(o))")
    return json.loads(subprocess.run(['node', '-e', js, json.dumps(names)], cwd=ROOT, capture_output=True, text=True, check=True).stdout)

def phon(u):
    """'Aa apple · Bb bird' / 'sh shoes · sheep · fish' / 'a cat · man · fan' → [(label, word), …]"""
    out = []
    for part in [p.strip() for p in u[6].split('·') if p.strip()]:
        m = re.match(r'^([A-Za-z]{1,2}(?:-e)?|[A-Z][a-z]|[a-z]/[a-z]-e)\s+(.+)$', part)
        if m and len(out) < 8: out.append((m.group(1), m.group(2).strip())); last = m.group(1)
        elif out: out.append((out[-1][0], part))
    return out[:8]

def toks(u):
    return [w.lower() for w in re.findall(r"[A-Za-z]+(?:-[a-z]+)?", ' '.join([u[6], u[5], u[4], u[1]])) if len(w) > 2]

def tpics(u, P):
    out = []
    for w in [x[1].split()[0].lower() for x in phon(u)] + toks(u) + ['ball', 'kite', 'teddy', 'star']:
        w = w[:-1] if w not in P and w.endswith('s') and w[:-1] in P else w
        if w in P and w not in out: out.append(w)
    return out[:4]

PAGES = {}
def page_img(n):
    """Student's Book page n (as printed) → data URI"""
    if n not in PAGES:
        with tempfile.TemporaryDirectory() as t:
            subprocess.run(['pdftoppm', '-r', '110', '-f', str(n + OFF), '-l', str(n + OFF), '-jpeg', '-jpegopt', 'quality=85', PDF, os.path.join(t, 'p')], check=True)
            f = [x for x in os.listdir(t) if x.endswith('.jpg')][0]
            PAGES[n] = 'data:image/jpeg;base64,' + base64.b64encode(open(os.path.join(t, f), 'rb').read()).decode()
    return PAGES[n]

def encrypt_dir(d):
    """every N.webp / N-k.webp → .bin (12-byte IV + AES-GCM ciphertext), as the IF Classroom viewer expects"""
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    a = AESGCM(KEY)
    for f in os.listdir(d):
        if f.endswith('.bin'): os.remove(os.path.join(d, f))
    for f in os.listdir(d):
        if f.endswith('.webp'):
            iv = os.urandom(12); src = os.path.join(d, f)
            open(src[:-5] + '.bin', 'wb').write(iv + a.encrypt(iv, open(src, 'rb').read(), None))
            os.remove(src)

COL = ['#E8584A', '#23A08F', '#D6A72A', '#7E5BD6', '#3E7BD8', '#F08A35', '#2FA35B']

def page(inner, cls=''):
    orbs = '' if 'dk' in cls else '<div class="orb" style="top:300px"></div><div class="orb r" style="top:350px"></div>'
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s {cls}">{orbs}{inner}</div></body></html>'

def hd(title, tag, color, icon, ins=''):
    return (f'<div class="hd"><div class="t"><h1>{title}</h1><div class="ul"></div>' + (f'<p class="ins">{ins}</p>' if ins else '') +
            f'</div><div class="pill {color}"><b>{icon}</b>{e(tag)}</div></div>')

def deck(u, P):
    uid, title, p0, np_, words, gram, part = u
    unit = (part or f'Unit {uid}') if OI else f'Unit {uid}'
    pages = list(range(p0, p0 + np_)); pp = f'{pages[0]}–{pages[-1]}'
    W = [w.strip() for w in words.split('·') if w.strip()]
    S = []
    card = '' if OI else '<div class="card"><div class="tp">' + ''.join('<span>' + P[w] + '</span>' for w in tpics(u, P)) + '</div></div>'
    S.append(page(f'<div class="num">{"★" if uid == "s" else uid.upper()}</div><div class="kick">{e(BOOK)} · {e(unit)} · Book pp. {pp}</div><h1>{e(title)}</h1>'
                  f'<div class="sub">{e(" · ".join(W) + ((" · " + gram.replace(" / ", " · ")) if OI else ""))}</div><div class="go">⭐ Speak, play and win points for your team!</div>'
                  f'{card}<div class="addr">IF ACADEMY · Al-Farabi 19, Kostanay · {e(BOOK)} (Cambridge University Press)</div>', 'dk tt'))
    acts = [('💬', 'Books closed'), ('🔤', 'New words'), ('📖', 'Student’s Book'), ('🎧', 'Listen'), ('🗣️', 'Ask & answer'), ('🏆', 'Word game')]
    S.append(page(hd('Today’s adventure', 'Lesson plan', 'red', '🗺️') +
                  '<div class="icons">' + ''.join(f'<div><i style="background:{COL[i % len(COL)]}">{a}</i><span>{b}</span></div>' for i, (a, b) in enumerate(acts)) + '</div>'
                  '<div class="modes"><div class="mode"><i style="background:#23A08F">👥</i><div><b>Classroom groups</b><p>2–3 teams, score on the board. Teams take turns.</p></div></div>'
                  '<div class="mode"><i style="background:#3E7BD8">💻</i><div><b>Online</b><p>Share the screen. Answers in chat or on mic.</p></div></div>'
                  '<div class="mode"><i style="background:#7E5BD6">🧑‍🤝‍🧑</i><div><b>1-to-1</b><p>Teacher vs student! The student must win the points.</p></div></div></div>'
                  '<p class="pts"><b>Points:</b> &nbsp;+1 right answer &nbsp; +2 full sentence &nbsp; +3 great idea &nbsp; −1 Russian or shouting</p>', 'dk'))
    qs = [f'Look at the title: “{title}”. What is the lesson about?', 'What words do you know about this? Say three!', 'Look around the classroom. What can you see?', 'What did we learn last time? Show me!']
    S.append(page(hd('Books closed!', 'Warm-up', 'red', '💬', 'Teams answer. Click for the next question.') +
                  '<div class="body qgrid">' + ''.join(f'<div class="q" data-k="{i + 1}"><span class="n" style="background:{COL[i]}">{i + 1}</span>{e(q)}</div>' for i, q in enumerate(qs)) + '</div>'))
    if OI:
        G = [x.strip() for x in gram.split(' / ') if x.strip()]
        S.append(page(hd('Today’s language', 'Language', 'orange', '🔤', 'Click to see each point. Give an example for each one!') +
                      '<div class="body qgrid">' + ''.join(f'<div class="q" data-k="{i + 1}"><span class="n" style="background:{COL[i % len(COL)]}">{"📚" if i < len(W) else "✍️"}</span>{e(("Vocabulary: " if i < len(W) else "Grammar: ") + x)}</div>' for i, x in enumerate(W + G)) + '</div>'))
    elif W:
        S.append(page(hd('New words', 'Words', 'orange', '🔤', 'Look and guess. Click to see each word. Say it, then spell it!') +
                      '<div class="body lt">' + ''.join(f'<div class="lc"><div class="im">{P.get(w.split()[0].lower(), P.get(w.split()[-1].lower(), '<div class="pic emo">❔</div>'))}</div><div class="w" data-k="{i + 1}">{e(w)}</div></div>' for i, w in enumerate(W[:8])) + '</div>'))
    st = ([('📖', 'Read the instructions together. Look at the pictures.'), ('🎧', 'Listen or watch where you see the audio or video icon.'), ('🗣️', 'Work with a partner, then check as a class.')] if OI else
          [('🎧', 'Listen and look at the pictures.'), ('✏️', 'Read and do the activities: draw lines, colour, write.'), ('🗣️', 'Ask and answer with your partner.')])
    for i in range(0, np_, 2):
        a, b = pages[i], pages[i + 1] if i + 1 < np_ else None
        S.append(page(hd('Student’s Book', f'Book pp. {a}' + (f'–{b}' if b else ''), ['teal', 'purple', 'blue'][(i // 2) % 3], '📖', 'Open your Student’s Book. Click for each step.') +
                      f'<div class="body"><div class="go" style="font-size:44px;margin:0 0 30px">📖 Open your book at page {a}' + (f' and {b}' if b else '') + '!</div>' +
                      '<div class="qgrid" style="grid-template-columns:1fr">' + ''.join(f'<div class="q" data-k="{k + 1}"><span class="n" style="background:{COL[(k + i) % len(COL)]}">{ic}</span>{e(t)}</div>' for k, (ic, t) in enumerate(st)) + '</div></div>'))
        src = f'{BOOK}, {"1st" if OI else "4th"} edition · Cambridge University Press · Student’s Book p{"p" if b else ""}. {a}' + (f'–{b}' if b else '')
        S.append(page(f'<div class="hd" style="height:60px"><div class="t"><h1 style="font-size:32px">{e(title)}</h1><div class="ul"></div></div><div class="pill {['teal', 'purple', 'blue'][(i // 2) % 3]}"><b>📖</b>Book pp. {a}{"–" + str(b) if b else ""}</div></div>'
                      f'<div class="sp" style="bottom:70px"><img src="{page_img(a)}">' + (f'<img src="{page_img(b)}">' if b else '') + '</div>'
                      f'<div style="position:absolute;left:0;right:0;bottom:44px;text-align:center;font-size:15px;color:#5A6A85">Source: {e(src)}. For IF Academy teachers and students only.</div>'))
    S.append(page(hd('Quick quiz: who remembers?', 'Word game', 'yellow', '🔍', 'Books closed. Teams take turns. Click for each question.') +
                  '<div class="body qgrid">' + ''.join(f'<div class="q" data-k="{i + 1}" style="border-color:#F2B92B"><span class="n" style="background:{COL[(i + 2) % len(COL)]}">{i + 1}</span>{e(q)}</div>' for i, q in enumerate(
                      [f'Say four words from “{title}”.', 'Spell one word. The other team writes it.', 'Make a sentence with a new word.', 'Act a word. The other team guesses.', 'Ask the other team a question about the pictures.', 'What can you remember from the book? Say two things.'])) + '</div>'))
    S.append(page(hd('Who won today?', 'Points', 'gold', '🏆', 'Count the points. The winners choose the first game next time!') +
                  '<div class="win"><div class="team"><b>Team A</b><div class="sc">' + '<i></i>' * 6 + '</div></div><div class="team"><b>Team B</b><div class="sc">' + '<i></i>' * 6 + '</div></div></div>'
                  + (f'<div class="hw"><b>Homework:</b> {e(BOOK)} Workbook · {e(unit)}. Learn the new words and the grammar.</div>' if OI else f'<div class="hw"><b>Homework:</b> Practise in the IF App: IF Young Learners: {e(LEVEL)}. Learn the new words.</div>'), 'dk'))
    return S

def foot_fn(uid, pp):
    return lambda n: f'<div class="ft">IF Academy · {BOOK} · {"Starter unit" if uid == "s" else "Unit " + uid.upper()} · Book pp. {pp}<span class="h">Group: teams · Online: answers in chat · 1-to-1: beat the teacher</span><span class="n">{n}</span></div>'

def main():
    names = sorted({x.lower() for u in B['units'] for w in u[4].split('·') if w.strip() for x in (w.split()[0], w.split()[-1])} | {t for u in B['units'] for t in toks(u)} | {t[:-1] for u in B['units'] for t in toks(u) if t.endswith('s')} | {'ball', 'kite', 'teddy', 'star'})
    P = wanted_pics(names)
    idxp = os.path.join(ROOT, 'lessons/index.json'); IDX = json.load(open(idxp)); byid = {d['id']: d for d in IDX['decks']}
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 810}, device_scale_factor=4 / 3)
        for u in B['units']:
            uid = u[0]
            if ONLY and uid not in ONLY: continue
            did = f'{CID}-{uid}' if OI else f'{CID}-{int(uid):02d}'
            pp = f'{u[2]}–{u[2] + u[3] - 1}'
            ns, nst, v = render(pg, deck(u, P), os.path.join(STORE or os.path.join(ROOT, 'lessons'), did), did, foot_fn(uid, pp))
            if not STORE: encrypt_dir(os.path.join(ROOT, 'lessons', did))
            rec = byid.get(did)
            if not rec: rec = {'id': did, 'book': 'b-' + CID}; IDX['decks'].append(rec); byid[did] = rec
            unit = ('Starter unit' if uid == 's' else f'Unit {uid.upper()}') if OI else f'Unit {uid}'
            rec.update({'unit': unit, 'title': u[1], 'slides': ns, 'w': 1920, 'h': 1080, 'v': v, 'steps': nst})
            if STORE: rec.update({'store': True}); rec.pop('k', None); rec.pop('plain', None)
            else: rec.update({'plain': False, 'k': 'bk'})
            print(did, ns, 'slides', nst, 'clicks', flush=True)
        b.close()
    if not os.environ.get('NOIDX'): json.dump(IDX, open(idxp, 'w'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    main()
