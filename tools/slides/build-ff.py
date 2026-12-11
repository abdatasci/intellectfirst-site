#!/usr/bin/env python3
"""IF Classroom slides for Family and Friends (Oxford, 2nd edition), presented like the Fun for Flyers decks
(director, 4 Dec 2026). One deck per unit (Starter, Units 1–15) and one per Fluency Time + Review: a navy title slide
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
PDF = os.environ.get('FF_PDF') or {'ff1': KIDS + '2.1-starters/friends&family 1/Family_and_Friends_1_2nd_CB.pdf',
                                   'ff2': KIDS + '2.2 movers/friends&family 2/Family_and_Friends_2_2nd_CB.pdf',
                                   'ff3': KIDS + '2.2 movers/friends&family 3/Family_and_Friends_3_2nd_CB_2014.pdf'}[CID]
# the decks carry the Class Book pages, so every slide is stored encrypted (AES-GCM, key BOOKS_KEY: Netlify + ~/.if-books-key, never in the repo)
# without the key (STORE=<dir>), the slides go to the private media store instead (served only to staff and class students)
STORE = os.environ.get('STORE')
KEY = None if STORE else base64.b64decode(os.environ.get('BOOKS_KEY') or open(os.path.expanduser('~/.if-books-key')).read().strip())
B = json.load(open(os.path.join(ROOT, 'tools/slides/ff-units.json')))[CID]
BOOK = B['title']
LEVEL = {'ff1': 'Starters', 'ff2': 'Movers', 'ff3': 'Movers'}.get(CID, '')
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
    """Class Book page n (as printed) → data URI (PDF page = printed page + 1)"""
    if n not in PAGES:
        with tempfile.TemporaryDirectory() as t:
            subprocess.run(['pdftoppm', '-r', '110', '-f', str(n + 1), '-l', str(n + 1), '-jpeg', '-jpegopt', 'quality=85', PDF, os.path.join(t, 'p')], check=True)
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
    uid, title, p0, np_, words, gram, _ = u
    unit = 'Starter' if uid == 'S' else ('Fluency Time & Review' if uid.startswith('F') else f'Unit {uid}')
    pages = list(range(p0, p0 + np_)); pp = f'{pages[0]}–{pages[-1]}'
    S = []
    num = '★' if uid == 'S' else (uid[1:] if uid.startswith('F') else uid)
    S.append(page(f'<div class="num">{num}</div><div class="kick">{e(BOOK)} · {e(unit)} · Book pp. {pp}</div><h1>{e(title)}</h1>'
                  f'<div class="sub">{e(words)}</div><div class="go">⭐ Speak, play and win points for your team!</div>'
                  f'<div class="card"><div class="tp">{"".join('<span>' + P[w] + '</span>' for w in tpics(u, P))}</div></div><div class="addr">IF ACADEMY · Al-Farabi 19, Kostanay · {e(BOOK)} (Oxford)</div>', 'dk tt'))
    acts = [('💬', 'Books closed'), ('📖', 'Class Book'), ('🗣️', 'Say it'), ('🔤', 'Phonics'), ('🎵', 'Sing & act'), ('🏆', 'Word game')]
    S.append(page(hd('Today’s adventure', 'Lesson plan', 'red', '🗺️') +
                  '<div class="icons">' + ''.join(f'<div><i style="background:{COL[i % len(COL)]}">{a}</i><span>{b}</span></div>' for i, (a, b) in enumerate(acts)) + '</div>'
                  '<div class="modes"><div class="mode"><i style="background:#23A08F">👥</i><div><b>Classroom groups</b><p>2–3 teams, score on the board. Teams take turns.</p></div></div>'
                  '<div class="mode"><i style="background:#3E7BD8">💻</i><div><b>Online</b><p>Share the screen. Answers in chat or on mic.</p></div></div>'
                  '<div class="mode"><i style="background:#7E5BD6">🧑‍🤝‍🧑</i><div><b>1-to-1</b><p>Teacher vs student! The student must win the points.</p></div></div></div>'
                  '<p class="pts"><b>Points:</b> &nbsp;+1 right answer &nbsp; +2 full sentence &nbsp; +3 great idea &nbsp; −1 Russian or shouting</p>', 'dk'))
    qs = [f'Look at the title: “{title}”. What is the lesson about?', f'Which {words.split("·")[0].strip().lower()} words do you know? Say three!', 'Look around the classroom. What can you see?', 'What did we learn last time? Show me!']
    S.append(page(hd('Books closed!', 'Warm-up', 'red', '💬', 'Teams answer. Click for the next question.') +
                  '<div class="body qgrid">' + ''.join(f'<div class="q" data-k="{i + 1}"><span class="n" style="background:{COL[i]}">{i + 1}</span>{e(q)}</div>' for i, q in enumerate(qs)) + '</div>'))
    labels = (['Fluency Time', 'Review', 'Extensive reading'] if uid.startswith('F') and np_ == 6 else
              ['Lessons 1–2 · Words, story & grammar', 'Lessons 3–4 · Song & phonics', 'Lessons 5–6 · Skills'] if np_ == 6 else
              ['Fluency Time · Review'] * 2 if uid.startswith('F') else ['Lessons 1–2', 'Lessons 3–4'])
    tags = [('Class Book', 'teal', '📖'), ('Class Book', 'purple', '📖'), ('Class Book', 'blue', '📖')]
    STEPS = {0: [('🎧', 'Listen, point and repeat the new words.'), ('📖', 'Listen and read the story. Act it out!'), ('💬', 'Let’s learn: say the grammar, then write.')],
             1: [('🎵', 'Listen, point and repeat. Learn the song.'), ('🎤', 'Sing and do the actions.'), ('🔤', 'Phonics: listen, chant, find the sounds.')],
             2: [('📖', 'Skills Time: read and answer.'), ('🎧', 'Listen and tick the right picture.'), ('✍️', 'Speak with a partner, then write.')]}
    if uid.startswith('F'):
        STEPS = {0: [('🗣️', 'Fluency Time: listen and act the dialogue.'), ('🎭', 'Role-play with your partner.'), ('🛠️', 'Make the project.')],
                 1: [('🔁', 'Review: words and grammar.'), ('✅', 'Do the exercises. Check with your partner.'), ('⭐', 'What can you do now? Say it!')],
                 2: [('📖', 'Extensive reading: read and listen.'), ('💬', 'Answer the questions with your partner.'), ('⭐', 'Tell the class one new thing.')]}
    for i in range(0, np_, 2):
        a, b = pages[i], pages[i + 1] if i + 1 < np_ else None
        st = STEPS.get(i // 2, STEPS[0])
        S.append(page(hd(e(labels[i // 2]), f'Book pp. {a}' + (f'–{b}' if b else ''), tags[i // 2][1], '📖', 'Open your Class Book. Click for each step.') +
                      f'<div class="body"><div class="go" style="font-size:44px;margin:0 0 30px">📖 Open your book at page {a}' + (f' and {b}' if b else '') + '!</div>' +
                      '<div class="qgrid" style="grid-template-columns:1fr">' + ''.join(f'<div class="q" data-k="{k + 1}"><span class="n" style="background:{COL[(k + i) % len(COL)]}">{ic}</span>{e(t)}</div>' for k, (ic, t) in enumerate(st)) + '</div></div>'))
        src = f'{BOOK}, 2nd edition · Oxford University Press · Class Book p{"p" if b else ""}. {a}' + (f'–{b}' if b else '')
        S.append(page(f'<div class="hd" style="height:60px"><div class="t"><h1 style="font-size:32px">{e(labels[i // 2])}</h1><div class="ul"></div></div><div class="pill {tags[i // 2][1]}"><b>📖</b>Book pp. {a}{"–" + str(b) if b else ""}</div></div>'
                      f'<div class="sp" style="bottom:70px"><img src="{page_img(a)}">' + (f'<img src="{page_img(b)}">' if b else '') + '</div>'
                      f'<div style="position:absolute;left:0;right:0;bottom:44px;text-align:center;font-size:15px;color:#5A6A85">Source: {e(src)}. For IF Academy teachers and students only.</div>'))
    lines = [x.strip() for x in gram.split('/') if x.strip()]
    if lines:
        prs = [(lines[k], lines[k + 1] if k + 1 < len(lines) else '') for k in range(0, len(lines), 2)]
        S.append(page(hd('Say it!', 'Grammar', 'blue', '🗣️', 'Listen, repeat, then ask your partner. Click for the answer.') +
                      '<div class="body bub">' + ''.join(f'<div class="bb"><span class="l">{e(q)}</span>' + (f'<span class="r" data-k="{i + 1}">{e(a)}</span>' if a else '') + '</div>' for i, (q, a) in enumerate(prs)) + '</div>'))
    ph = phon(u)
    if ph:
        S.append(page(hd('Phonics: say the sound!', 'Phonics', 'orange', '🔤', 'Say the sound, then the word. Click to see each word.') +
                      '<div class="body lt">' + ''.join(f'<div class="lc"><div class="L">{e(l)}</div><div class="im" data-k="{i + 1}">{P.get(w.split()[0].lower(), "")}</div><div class="w" data-k="{i + 1}">{e(w)}</div></div>' for i, (l, w) in enumerate(ph)) + '</div>'))
    S.append(page(hd('Quick quiz: who remembers?', 'Word game', 'yellow', '🔍', 'Books closed. Teams take turns. Click for each question.') +
                  '<div class="body qgrid">' + ''.join(f'<div class="q" data-k="{i + 1}" style="border-color:#F2B92B"><span class="n" style="background:{COL[(i + 2) % len(COL)]}">{i + 1}</span>{e(q)}</div>' for i, q in enumerate(
                      [f'Say four words from “{title}”.', 'Spell one word. The other team writes it.', f'Make a sentence: {lines[0] if lines else "use a new word"}', 'Act a word. The other team guesses.', 'What was the story about? Say two things.', 'Sing one line of the song!'])) + '</div>'))
    S.append(page(hd('Who won today?', 'Points', 'gold', '🏆', 'Count the points. The winners choose the first game next time!') +
                  '<div class="win"><div class="team"><b>Team A</b><div class="sc">' + '<i></i>' * 6 + '</div></div><div class="team"><b>Team B</b><div class="sc">' + '<i></i>' * 6 + '</div></div></div>'
                  f'<div class="hw"><b>Homework:</b> {e(BOOK)} Workbook · {e(unit)}. Practise in the IF App: IF Young Learners: {e(LEVEL)}.</div>', 'dk'))
    return S

def foot_fn(uid, pp):
    return lambda n: f'<div class="ft">IF Academy · {BOOK} · {"Starter" if uid == "S" else ("Fluency Time & Review" if uid.startswith("F") else "Unit " + uid)} · Book pp. {pp}<span class="h">Group: teams · Online: answers in chat · 1-to-1: beat the teacher</span><span class="n">{n}</span></div>'

def main():
    names = sorted({w.split()[0].lower() for u in B['units'] for _, w in phon(u)} | {t for u in B['units'] for t in toks(u)} | {t[:-1] for u in B['units'] for t in toks(u) if t.endswith('s')} | {'ball', 'kite', 'teddy', 'star'})
    P = wanted_pics(names)
    idxp = os.path.join(ROOT, 'lessons/index.json'); IDX = json.load(open(idxp)); byid = {d['id']: d for d in IDX['decks']}
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 810}, device_scale_factor=4 / 3)
        for u in B['units']:
            uid = u[0]
            if ONLY and uid not in ONLY: continue
            did = f'{CID}-{uid.lower()}'
            pp = f'{u[2]}–{u[2] + u[3] - 1}'
            ns, nst, v = render(pg, deck(u, P), os.path.join(STORE or os.path.join(ROOT, 'lessons'), did), did, foot_fn(uid, pp))
            if not STORE: encrypt_dir(os.path.join(ROOT, 'lessons', did))
            rec = byid.get(did)
            if not rec: rec = {'id': did, 'book': 'b-' + CID}; IDX['decks'].append(rec); byid[did] = rec
            unit = 'Starter' if uid == 'S' else (u[1].split('·')[0].strip() if uid.startswith('F') else f'Unit {uid}')
            rec.update({'unit': unit, 'title': u[1], 'slides': ns, 'w': 1920, 'h': 1080, 'v': v, 'steps': nst})
            if STORE: rec.update({'store': True}); rec.pop('k', None); rec.pop('plain', None)
            else: rec.update({'plain': False, 'k': 'bk'})
            print(did, ns, 'slides', nst, 'clicks', flush=True)
        b.close()
    if not os.environ.get('NOIDX'): json.dump(IDX, open(idxp, 'w'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    main()
