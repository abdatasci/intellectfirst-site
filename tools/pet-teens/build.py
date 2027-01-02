#!/usr/bin/env python3
"""IF PET Teens B1+: IF Classroom slides, printable A4 worksheets and the IF App course from one data file.

    python3 tools/pet-teens/build.py            (needs: playwright, qrcode, pypdf; fonts from npm @fontsource/lora and @fontsource/lato)

Writes for each lesson:  lessons/pet-teens-<unit>-<n>/N.webp, N-k.webp, steps.json (2880 x 1620, clicks as in the other decks)
                         private-materials/pet-teens-<unit>-<n>/worksheet.pdf and key.pdf (the teacher's answer key)
and updates lessons/index.json, lessons/ifge-media.json (the video / podcast / article played in the classroom)
and app/courses/pet-teens.js (the IF App course).
Look: the same system as IF General English C1 · Video (off-white, navy band, gold, Lora + Lato, the IF shield).
"""
import os, sys, io, re, json, base64, html, hashlib, random, importlib.util
import qrcode, qrcode.image.svg
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
from pypdf import PdfWriter, PdfReader

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.environ.get('IF_FONTS', '/tmp/pt/node_modules/@fontsource')
e = html.escape
def _load(f):
    sp = importlib.util.spec_from_file_location(f[:-3], os.path.join(HERE, f)); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
UNITS = [_load(f) for f in sorted((f for f in os.listdir(HERE) if re.match(r'unit\d+\.py$', f)), key=lambda f: int(re.findall(r'\d+', f)[0]))]
U = UNITS[0]
COURSE_NAME = U.COURSE
# Course settings. tools/pet-teens has none (the defaults below); another course folder (e.g. tools/ifge-b2) links to this
# script and has its own course.py with the same names.
CFG = dict(PREFIX='pet-teens', BOOK='b-pet-teens', LEVEL_LINE='B1+ · PET · ages 12–14', WS_TAG='PET TEENS B1+',
           P2_CHIP='PET Part 2', P3_CHIP='PET Part 3', P3_LANG='Part 3: useful language', SPEAK_TITLE='Speaking: PET Parts 1–4',
           P2_APP='Part 2', P3_APP='Part 3', APP_FILE='pet-teens.js', WRITE_LINES=14,
           APP={'id': 'pet-teens', 'track': 'exam', 'level': 'B1', 'icon': '🌙', 'video': True, 'title': 'IF PET Teens B1+',
                'sub': 'Real articles, BBC podcasts and TED-Ed videos for 12–14s',
                'blurb': 'IF Academy’s own PET course for teenagers: each unit has a real science article, a BBC 6 Minute English podcast and a TED-Ed video, with the PET reading, listening, speaking and writing tasks around them.'},
           APP_HEAD=('/* IF PET Teens B1+ (13 Dec 2026): the app side of the class course in IF Online Classroom (decks pet-teens-<unit>-<lesson>).\n'
                     '   Built by tools/pet-teens/build.py — do not edit by hand. Videos and podcasts play from YouTube; the readings are IF\n'
                     '   adaptations of CC BY 4.0 articles (credited). All questions are IF Academy\'s own. */\n'))
if os.path.exists(os.path.join(HERE, 'course.py')): CFG.update({k: v for k, v in vars(_load('course.py')).items() if k.isupper()})

# cleared films and podcasts of the earlier adult lessons (ifge-*): see tools/ifge-media/apply.py
if CFG['PREFIX'].startswith('ifge-') and os.path.exists(os.path.join(ROOT, 'tools/ifge-media/apply.py')):
    sys.path.insert(0, os.path.join(ROOT, 'tools/ifge-media')); import apply as _cleared; _cleared.apply(UNITS, CFG['PREFIX'])
TF = lambda b: 'T (true)' in b['instr']          # a true / false task, not Myth or fact?

def b64(path, mime):
    return f'data:{mime};base64,' + base64.b64encode(open(path, 'rb').read()).decode()

SHIELD = b64(os.path.join(ROOT, 'brand/if-shield-3d-180.webp'), 'image/webp')
FONTCSS = ''.join(f"@font-face{{font-family:'{fam}';font-style:{st};font-weight:{w};src:url({b64(f'{FONTS}/{fam.lower()}/files/{fam.lower()}-latin-{w}-{st}.woff2', 'font/woff2')}) format('woff2')}}"
                  for fam, ws in (('Lora', (400, 600, 700)), ('Lato', (400, 700, 900))) for w in ws for st in ('normal', 'italic'))

def qr(url):
    buf = io.BytesIO(); qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=1).save(buf)
    return 'data:image/svg+xml;base64,' + base64.b64encode(buf.getvalue()).decode()

L = 'ABCDEFGH'
NAVY, GOLD = '#1A2744', '#B8902E'

# small line drawings (IF's own), one per lesson type, for the title slide and the worksheet
ART = {
 'moon': '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="78" fill="none" stroke="#B8902E" stroke-width="3"/><path d="M128 52a52 52 0 1 0 22 70a42 42 0 1 1-22-70z" fill="#F3E7C6" stroke="#1A2744" stroke-width="4" stroke-linejoin="round"/><g fill="#B8902E"><path d="M150 48l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M60 54l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M160 100l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/></g><text x="112" y="114" font-family="Lora" font-weight="700" font-size="22" fill="#1A2744">z z</text></svg>',
 'podcast': '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="78" fill="none" stroke="#B8902E" stroke-width="3"/><path d="M58 112v-14a42 42 0 0 1 84 0v14" fill="none" stroke="#1A2744" stroke-width="6" stroke-linecap="round"/><rect x="48" y="106" width="24" height="40" rx="10" fill="#F3E7C6" stroke="#1A2744" stroke-width="5"/><rect x="128" y="106" width="24" height="40" rx="10" fill="#F3E7C6" stroke="#1A2744" stroke-width="5"/><path d="M84 70h32M90 82h20" stroke="#B8902E" stroke-width="5" stroke-linecap="round"/></svg>',
 'clock': '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="78" fill="none" stroke="#B8902E" stroke-width="3"/><circle cx="100" cy="100" r="46" fill="#F3E7C6" stroke="#1A2744" stroke-width="5"/><path d="M100 70v30l20 14" fill="none" stroke="#1A2744" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 46l-14-10M134 46l14-10" stroke="#B8902E" stroke-width="6" stroke-linecap="round"/><path d="M100 54v6M100 140v6M54 100h6M140 100h6" stroke="#1A2744" stroke-width="4" stroke-linecap="round"/></svg>',
 'article': '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="78" fill="none" stroke="#B8902E" stroke-width="3"/><path d="M100 70c-14-10-34-12-50-8v70c16-4 36-2 50 8c14-10 34-12 50-8V62c-16-4-36-2-50 8z" fill="#F3E7C6" stroke="#1A2744" stroke-width="5" stroke-linejoin="round"/><path d="M100 70v70" stroke="#1A2744" stroke-width="4"/><path d="M62 82h24M62 96h24M62 110h20M114 82h24M114 96h24M114 110h20" stroke="#B8902E" stroke-width="4" stroke-linecap="round"/></svg>',
 'video': '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="78" fill="none" stroke="#B8902E" stroke-width="3"/><rect x="48" y="62" width="104" height="72" rx="12" fill="#F3E7C6" stroke="#1A2744" stroke-width="5"/><path d="M90 82v32l28-16z" fill="#B8902E" stroke="#1A2744" stroke-width="4" stroke-linejoin="round"/><path d="M78 146h44" stroke="#1A2744" stroke-width="5" stroke-linecap="round"/></svg>',
}

# ============================== slides ==============================
SCSS = FONTCSS + """
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1440px;height:810px;overflow:hidden;background:#FBF9F4;font-family:Lato,sans-serif;color:#1A2744}
.s{position:relative;width:1440px;height:810px;background:linear-gradient(90deg,#41588A 0,#8193B8 12px,#B8902E 12px,#B8902E 15px,transparent 15px),#FBF9F4;padding:28px 64px 0 58px}
.top{position:relative;padding:10px 0 14px;margin:0 -64px 0 -58px;padding-left:58px;padding-right:64px;background:linear-gradient(180deg,rgba(49,69,111,.07),rgba(49,69,111,0))}
.eb{font:900 12.5px Lato;letter-spacing:.06em;color:#B8902E;text-transform:uppercase}
.eb i{font-style:normal;color:#C8B27A;margin:0 6px}
h1{font:700 40px/1.12 Lora,serif;color:#1A2744;margin-top:22px;max-width:860px}
h1:after{content:'';display:block;width:62px;height:5px;background:#B8902E;border-radius:3px;margin-top:14px}
.ins{font:italic 400 16px Lato;color:#4B5563;margin-top:12px;max-width:1040px}
.chips{position:absolute;right:150px;top:36px;display:flex;gap:10px}
.chips span{font:700 13px Lato;padding:9px 16px;border-radius:8px;background:#B8902E;color:#fff}
.chips span.gr{background:#2E7D55}.chips span.mu{background:#E8E6E0;color:#1A2744}
.shield{position:absolute;right:52px;top:14px;width:68px}
.body{margin-top:18px}
.ft{position:absolute;left:58px;right:64px;bottom:16px;display:flex;justify-content:space-between;font:400 11px Lato;color:#6B7280}
.card{background:#fff;border:1.5px solid #E8E4DA;border-radius:10px;box-shadow:0 10px 24px -20px rgba(26,39,68,.5)}
.n{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#1A2744;color:#fff;font:900 12px Lato;flex:none}
.row{display:flex;align-items:center;gap:16px;padding:13px 20px;margin-bottom:9px;font-size:24px}
.qrow{font-size:28px;padding:22px 24px}
.st{position:absolute;left:58px;right:64px;bottom:58px;display:flex;align-items:center;gap:14px}
.st b{font:900 14px Lato;color:#B8902E;margin-right:10px}
.st span{flex:1;text-align:center;background:#F3E7C6;border-radius:8px;padding:11px 8px;font:700 15px Lato}
.ans{color:#1F6B45;background:rgba(46,125,85,.13);border-radius:6px;padding:1px 8px;font-weight:700}
.gap{display:inline-block;min-width:110px;border-bottom:2.5px solid #B8902E;margin:0 4px;transform:translateY(-4px)}
.bank{display:flex;flex-wrap:wrap;gap:9px;margin-bottom:14px}
.bank span{background:#F3E7C6;border-radius:8px;padding:9px 16px;font:700 19px Lato}
.bank span.h{background:#B8902E;color:#fff;font-size:12px;letter-spacing:.05em;display:flex;align-items:center}
.wt{display:grid;grid-template-columns:330px 1fr;gap:0 14px}
.wt .w{font:700 25px Lora;padding:12px 18px;display:flex;align-items:center;gap:12px}
.wt .w small{font:italic 400 13px Lato;color:#6B7280}
.wt .m{padding:12px 18px;font-size:22px;display:flex;align-items:center;color:#1A2744}
.mcq{padding:13px 18px;margin-bottom:10px}
.mcq .q{font:700 23px Lato;display:flex;gap:12px;align-items:center}
.opts{display:flex;flex-wrap:wrap;gap:8px 10px;margin:10px 0 0 38px}
.opts span{border:1.5px solid #D5D0C3;border-radius:8px;padding:7px 16px;font-size:20px;background:#FDFCF9}
.opts span b{color:#B8902E;margin-right:6px}
.opts span.ok{border-color:#2E7D55;background:rgba(46,125,85,.14);color:#1F6B45;font-weight:700}
.okbox{position:absolute;inset:-2px;border:3px solid #2E7D55;border-radius:9px;background:rgba(46,125,85,.10)}
.tag{display:inline-block;font:900 15px Lato;color:#fff;background:#2E7D55;border-radius:6px;padding:4px 10px;margin-left:10px}
.tag.no{background:#B4473C}
.why{font:italic 17px Lato;color:#4B5563;margin-left:8px}
.txt{font:400 25px/1.5 Lato;color:#1A2744}
.txt p{display:flex;gap:16px;margin-bottom:13px}
.txt p b{font:700 22px Lora;color:#B8902E;flex:none;width:22px}
.gl{font-size:16.5px;color:#4B5563;margin-top:6px}
.gl b{color:#1A2744}
.cred{font:italic 13.5px Lato;color:#6B7280;margin-top:8px}
.cols{display:grid;gap:16px}
.rc{padding:18px 20px}
.rc h3{font:700 27px Lora;color:#1A2744;margin-bottom:10px}
.rc .ws{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:12px}
.rc .ws span{background:#F3E7C6;border-radius:6px;padding:6px 13px;font:700 20px Lato}
.rc .ex{font:italic 20px/1.4 Lato;color:#4B5563;border-top:1px solid #EEE9DD;padding-top:10px}
.rc p.l{font-size:21px;margin:0 0 6px}
.media{display:grid;grid-template-columns:1fr 360px;gap:26px;margin-top:6px}
.mbox{padding:34px 38px;min-height:470px;display:flex;flex-direction:column;gap:12px}
.mbox .kind{font:900 13px Lato;letter-spacing:.08em;color:#B8902E;text-transform:uppercase}
.mbox h2{font:700 42px/1.15 Lora;color:#1A2744}
.mbox .src{font:400 21px Lato;color:#4B5563}
.mbox .play{margin-top:auto;align-self:flex-start;background:#1A2744;color:#fff;border-radius:10px;padding:14px 22px;font:700 18px Lato}
.mbox .play i{font-style:normal;color:#E6C46A;margin-right:10px}
.qrc{padding:20px;text-align:center;border:2px solid #D9C48C}
.qrc img{width:300px;height:300px}
.qrc p{font:700 17px Lato;color:#B8902E;margin-top:10px}
.qrc u{font:400 15px Lato;color:#1A2744;word-break:break-all}
.p3{position:relative;height:540px}
.p3 .c{position:absolute;left:460px;top:200px;width:400px;height:130px;border-radius:65px;background:#1A2744;color:#fff;font:700 25px/1.3 Lora;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 30px}
.p3 .o{position:absolute;width:340px;padding:18px 18px;font:700 22px Lato;text-align:center}
.p3 svg{position:absolute;left:0;top:0}
.mail{padding:24px 30px;font-size:23px;line-height:1.45}
.mail .hd{font:400 17px Lato;color:#6B7280;border-bottom:1px solid #EEE9DD;padding-bottom:8px;margin-bottom:10px}
.mail p{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:6px}
.mail p i{font:900 17px Lato;font-style:normal;color:#fff;background:#B8902E;border-radius:6px;padding:6px 12px;white-space:nowrap;position:relative}
.model{font:400 22px/1.5 Lato;padding:24px 30px}.model div{margin-bottom:8px}
.title{background:#FBF9F4;padding:0}
.title .lft{position:absolute;left:70px;top:58px;width:800px}
.title .rt{position:absolute;right:0;top:0;bottom:0;width:470px;background:linear-gradient(160deg,#2C3F68,#5D739F 55%,#8A9BBD);border-left:6px solid #B8902E;overflow:hidden}
.title .rt .ring{position:absolute;border-radius:50%;border:2px solid rgba(230,196,106,.55)}
.title .rt .disc{position:absolute;border-radius:50%;background:rgba(255,255,255,.12)}
.title .brand{display:flex;align-items:center;gap:18px;border-top:3px solid #1A2744;padding-top:26px}
.title .brand img{width:78px}
.title .brand b{display:block;font:900 15px Lato;letter-spacing:.03em}
.title .brand small{display:block;font:900 13px Lato;color:#B8902E;margin-top:5px;letter-spacing:.03em}
.title .num{display:inline-block;margin-top:34px;background:#1A2744;color:#fff;border-radius:10px;padding:10px 26px;font:700 26px Lora}
.title h1{font-size:66px;margin-top:40px;max-width:780px}
.title h1:after{display:none}
.title .tags{font:400 19px/1.5 Lato;color:#4B5563;margin-top:26px;max-width:760px}
.title .pill{display:inline-block;margin-top:30px;background:#B8902E;color:#fff;border-radius:10px;padding:14px 32px;font:700 18px Lato}
.title .rt .u{position:absolute;left:0;right:0;top:250px;text-align:center;color:#E6C46A;font:900 22px Lato;letter-spacing:.06em}
.title .rt .big{position:absolute;left:0;right:0;top:290px;text-align:center;color:#fff;font:700 120px Lora}
.title .rt .art{position:absolute;left:150px;top:470px;width:170px;height:170px;background:rgba(251,249,244,.95);border-radius:50%;padding:10px}
.title .rt .k{position:absolute;left:0;right:0;bottom:40px;text-align:center;color:#E6C46A;font:700 15px Lato}
.title .bar{position:absolute;left:70px;width:800px;bottom:60px;border-top:3px solid #1A2744}
.goal{display:flex;align-items:center;gap:18px;padding:22px 24px;margin-bottom:12px;font-size:24px}
.hw{padding:18px 22px;font-size:22px;margin-top:6px}
.hw b{font:900 13px Lato;color:#B8902E;letter-spacing:.06em;display:block;margin-bottom:8px}
.hw li{margin:0 0 6px 22px}
"""

def spage(inner, cls='', foot=''):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{SCSS}</style></head><body><div class="s {cls}">{inner}{foot}</div></body></html>'

def shead(part, title, ins, chips):
    ch = ''.join(f'<span class="{c}">{e(t)}</span>' for t, c in chips)
    return f'<div class="top"><div class="eb">{e(part)}</div><h1>{e(title)}</h1><p class="ins">{e(ins)}</p><div class="chips">{ch}</div></div><img class="shield" src="{SHIELD}">'

def k(n): return f' data-k="{n}"'

def slides_for(les, exn):
    S, M = [], {'video': [], 'podcast': [], 'article': []}
    md = les['media']
    foot = lambda i: f'<div class="ft"><span>IF Academy · {e(U.COURSE)} · {e(les["n"])} {e(les["title"])}</span><span>{i}</span></div>'
    def add(inner, cls=''):
        S.append((inner, cls))
    # title
    rings = '<div class="ring" style="width:520px;height:520px;left:150px;top:-160px"></div><div class="disc" style="width:340px;height:340px;left:40px;top:330px"></div>'
    add(f'<div class="lft"><div class="brand"><img src="{SHIELD}"><div><b>INTELLECT FIRST ACADEMY</b><small>{e(U.COURSE.upper())}</small></div></div>'
        f'<div class="num">{e(les["n"])}</div><h1>{e(les["title"])}</h1><div class="tags">{e(les["tags"])}</div><div class="pill">{e(les["kind"])} · {e(les["time"])}</div></div>'
        f'<div class="bar"></div><div class="rt">{rings}<div class="u">UNIT {e(U.UNIT["n"])} · {e(U.UNIT["title"].upper())}</div><div class="big">{e(les["n"])}</div><div class="art">{ART[les.get("art", md["type"])]}</div><div class="k">IF Academy · Kostanay</div></div>', 'title')
    add(shead(les['blocks'][0]['part'] + ' ', 'Today’s lesson goals', 'Read the goals. Tick them at the end of the lesson.', [('2 min', ''), ('Unit ' + U.UNIT['n'] + ' · ' + U.UNIT['title'], 'mu')]) +
        '<div class="body">' + ''.join(f'<div class="card goal"><span class="n">{i + 1}</span>{e(g)}</div>' for i, g in enumerate(les['goals'])) + '</div>')
    # time chips: a course can set shorter times per block type (CFG MINS) or per block ('min'), e.g. KET lessons of 70–80 minutes
    def _mins(pd):
        if not pd: return
        n0, bb = pd; m = bb.get('min') or CFG.get('MINS', {}).get(bb['t'])
        if not m: return
        for i in range(n0, len(S)):
            S[i] = (re.sub(r'<span class="">[^<]*min[^<]*</span>', f'<span class="">{e(m)}</span>', S[i][0], count=1), S[i][1])
    pend = None
    for bi, b in enumerate(les['blocks']):
        _mins(pend); pend = (len(S), b)
        t, ex = b['t'], exn[bi]
        part = f'Part {["Before", "Read", "Listen", "Watch", "Language", "Practise", "Speak", "Write"].index(b["part"].split()[0]) + 1 if False else ""}'
        eb = b['part']
        ws = ('Worksheet ex. ' + str(ex), '')
        if t == 'talk':
            st_ = '' if len(b['qs']) <= 4 else ' style="font-size:23px;padding:13px 22px;margin-bottom:8px"'
            body = ''.join(f'<div class="card row qrow"{st_}{k(i + 1) if i else ""}><span class="n">{i + 1}</span>{e(q)}</div>' for i, q in enumerate(b['qs']))
            st = '<div class="st"><b>Sentence starters:</b>' + ''.join(f'<span>{e(x)}</span>' for x in b.get('starters', [])) + '</div>' if b.get('starters') else ''
            add(shead(eb, b['title'], b['instr'] + ' One question at a time: click for the next.', [('5 min', ''), ws]) + f'<div class="body">{body}</div>{st}')
        elif t == 'words':
            items = b['items']
            body = '<div class="wt">' + ''.join(f'<div class="card w">{e(w[0])}<small>{e(w[1])}</small></div><div class="card m"><span{k(i + 1)}>{e(w[2])}</span></div>' for i, w in enumerate(items)) + '</div>'
            add(shead(eb, b['title'], 'Say each word. Guess the meaning, then click.', [('6 min', ''), ('✓ Meanings on click', 'gr'), ws]) + f'<div class="body" style="margin-top:12px">{body}</div>')
            M['words'] = [[w[0], w[2]] for w in items]
        elif t == 'gaps':
            fix = b.get('fix')
            bank = ('<div class="bank"><span class="h">WORDS</span>' + ''.join(f'<span>{e(w)}</span>' for w in b['bank']) + '</div>') if b.get('bank') else ''
            rows = []
            for i, (s, a) in enumerate(b['items']):
                a = a.split('|')[0]
                if fix:
                    rows.append(f'<div class="card row" style="font-size:21px;flex-wrap:wrap;padding:10px 18px"><span class="n">{i + 1}</span><span style="text-decoration:line-through;text-decoration-color:#B4473C;color:#6B7280">{e(s)}</span><span{k(i + 1)} class="ans">{e(a)}</span></div>')
                else:
                    pre, _, post = s.partition('___')
                    rows.append(f'<div class="card row" style="font-size:23px;padding:10px 18px"><span class="n">{i + 1}</span><span>{e(pre)}<span style="position:relative"><span class="gap" style="min-width:{len(a) * 12 + 36}px"></span><span{k(i + 1)} class="ans" style="position:absolute;left:10px;bottom:9px;white-space:nowrap">{e(a)}</span></span>{e(post)}</span></div>')
            add(shead(eb, b['title'], b['instr'] + ' Say the whole sentence before the click.', [('8 min', ''), ('✓ Answers on click', 'gr'), ws]) + f'<div class="body" style="margin-top:10px">{bank}{"".join(rows)}</div>')
        elif t == 'tf':
            rows = ''.join(f'<div class="card row" style="font-size:24px"><span class="n">{i + 1}</span><span style="flex:1">{e(s)}</span><span{k(i + 1)}><span class="tag{"" if a else " no"}">{("TRUE" if a else "FALSE") if TF(b) else "FACT" if a else "MYTH"}</span><span class="why">{e(w)}</span></span></div>' for i, (s, a, w) in enumerate(b['items']))
            add(shead(eb, b['title'], b['instr'], [('4 min', ''), ('✓ Answers on click', 'gr'), ws]) + f'<div class="body">{rows}</div>')
        elif t == 'media':
            kind = {'article': '📰 The real article', 'podcast': '🎧 The real podcast', 'video': '🎬 The real film' if 'ok' in md else '🎬 The real video'}[md['type']]
            play = {'article': 'Open the article', 'podcast': 'Play the podcast here', 'video': 'Play the film here' if md.get('ok') else 'Watch the film on YouTube' if 'ok' in md else 'Play the video here'}[md['type']]
            part_ = ' · Play ' + ' and '.join(f'{a // 60}:{a % 60:02d}–{z // 60}:{z % 60:02d}' for a, z in md['cl']) if md.get('cl') else ''
            add(shead(eb, b['title'], b['instr'], [('Scan or click', ''), ws]) +
                f'<div class="body media"><div class="card mbox"><div class="kind">{kind}</div><h2>{e(md["title"])}</h2><div class="src">{e(md["src"] + part_)}</div>'
                f'<div class="play"><i>▶</i>{play}: the button at the bottom of the slide</div></div>'
                f'<div class="card qrc"><img src="{qr(md["url"])}"><p>Scan or click to {"read" if md["type"] == "article" else "watch" if md["type"] == "video" else "listen"}</p><u>{e(md["short"])}</u></div></div>')
            M['video' if md['type'] in ('video', 'podcast') else 'article'].append(len(S))
        elif t == 'text':
            ps = b['paras']
            for ci, chunk in enumerate((ps[:3], ps[3:])):
                last = ci == 1
                body = '<div class="txt">' + ''.join(f'<p><b>{L[ps.index(p)]}</b><span>{e(p[1])}</span></p>' for p in chunk) + '</div>'
                if last:
                    body += '<div class="gl"><b>Glossary:</b> ' + ' · '.join(f'<b>{e(w)}</b> {e(m)}' for w, m in b['gloss']) + '</div><div class="cred">' + e(b['credit']) + '</div>'
                add(shead(eb, b['title'], 'Read the article. Paragraphs ' + ('A–C' if not last else 'D–E') + '.', [('Worksheet p. 2', '')]) + f'<div class="body" style="margin-top:10px">{body}</div>')
                M['article'].append(len(S))
        elif t == 'heads':
            rows = ''.join(f'<div class="card row" style="font-size:25px;padding:13px 20px"><span class="n">{i + 1}</span><span style="flex:1">{e(h)}</span><span{k(i + 1)} class="tag" style="font-size:17px;padding:5px 14px;{"background:#6B7280" if a == "–" else ""}">{"not needed" if a == "–" else "Paragraph " + a}</span></div>' for i, (h, a) in enumerate(b['items']))
            add(shead(eb, b['title'], b['instr'], [('5 min', ''), ('✓ Answers on click', 'gr'), ws]) + f'<div class="body">{rows}</div>')
        elif t == 'mc':
            items = b['items']; per = 3 if len(items) > 3 else len(items)
            for c0 in range(0, len(items), per):
                rows = ''
                for j, (q, o, a) in enumerate(items[c0:c0 + per]):
                    i = c0 + j
                    ops = ''.join(f'<span style="position:relative"><b>{L[x]}</b>{e(op)}{f"<i class=okbox{k(j + 1)}></i>" if x == a else ""}</span>' for x, op in enumerate(o))
                    rows += f'<div class="card mcq"><div class="q"><span class="n">{i + 1}</span>{e(q)}</div><div class="opts">{ops}</div></div>'
                more = f' ({c0 // per + 1}/{-(-len(items) // per)})' if len(items) > per else ''
                add(shead(eb, b['title'] + more, b['instr'], [('8 min', ''), ('✓ Answers on click', 'gr'), ws]) + f'<div class="body">{rows}</div>')
        elif t == 'cloze':
            txt = e(b['text'])
            for i, (o, a) in enumerate(b['items']):
                txt = txt.replace(f'({i + 1}) ___', f'<b style="color:#B8902E">({i + 1})</b> <span style="position:relative"><span class="gap" style="min-width:{len(o[a]) * 12 + 40}px"></span><span{k(i + 1)} class="ans" style="position:absolute;left:4px;bottom:2px;white-space:nowrap">{e(o[a])}</span></span>', 1)
            grid = ''.join(f'<div class="card" style="padding:10px 16px;font-size:20px"><b style="color:#B8902E">{i + 1}</b>&nbsp; ' + ' &nbsp;'.join(f'<b>{L[x]}</b> {e(op)}' for x, op in enumerate(o)) + '</div>' for i, (o, a) in enumerate(b['items']))
            add(shead(eb, b['title'], b['instr'], [('8 min', ''), ('✓ Answers on click', 'gr'), ws]) +
                f'<div class="body"><div class="card" style="padding:22px 28px;font:400 23px/2.1 Lato">{txt}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px">{grid}</div></div>')
        elif t == 'rule':
            cols = b['cols']
            body = f'<div class="cols" style="grid-template-columns:repeat({len(cols)},1fr)">'
            for h, ws_, ex_ in cols:
                if all(len(w) < 16 for w in ws_):
                    inner = '<div class="ws">' + ''.join(f'<span>{e(w)}</span>' for w in ws_) + '</div>'
                else:
                    inner = ''.join(f'<p class="l">{e(w)}</p>' for w in ws_)
                body += f'<div class="card rc"><h3>{e(h)}</h3>{inner}<div class="ex">{e(ex_)}</div></div>'
            add(shead(eb, b['title'], b['instr'], [('8 min', ''), ws]) + f'<div class="body">{body}</div></div>')
        elif t == 'pairs':
            rows = ''.join(f'<div class="card" style="padding:16px 20px;margin-bottom:12px"><div style="display:flex;gap:14px;align-items:center;font:700 24px Lato"><span class="n">{i + 1}</span><span style="flex:1">{e(a)}</span><span style="color:#B8902E">vs</span><span style="flex:1">{e(bb)}</span></div><div{k(i + 1)} style="margin:12px 0 0 40px;font:italic 21px Lato;color:#1F6B45">{e(w)}</div></div>' for i, (a, bb, w) in enumerate(b['items']))
            add(shead(eb, b['title'], b['instr'], [('6 min', ''), ('✓ Answers on click', 'gr'), ws]) + f'<div class="body">{rows}</div>')
        elif t == 'order':
            items, show = b['items'], b['show']
            rows = ''.join(f'<div class="card row" style="font-size:27px;padding:20px 22px;margin-bottom:14px"><span style="width:48px;height:44px;border:2.5px solid #1A2744;border-radius:8px;display:flex;align-items:center;justify-content:center;font:700 22px Lora;flex:none"><span{k(n + 1)} style="color:#1F6B45">{items.index(items[j]) + 1}</span></span>{e(items[j])}</div>' for n, j in enumerate(show))
            add(shead(eb, b['title'], b['instr'], [('4 min', ''), ('✓ Answers on click', 'gr'), ws]) + f'<div class="body">{rows}</div>')
        elif t == 'numbers':
            rows = ''.join(f'<div class="card row" style="font-size:23px;padding:11px 20px"><span style="font:700 27px Lora;color:#B8902E;width:140px">{e(nm)}</span><span{k(i + 1)}>{e(a)}</span></div>' for i, (nm, a) in enumerate(b['items']))
            add(shead(eb, b['title'], b['instr'], [('6 min', ''), ('✓ Answers on click', 'gr'), ws]) + f'<div class="body">{rows}</div>')
        elif t == 'p3':
            pos = [(60, 20), (930, 20), (40, 230), (950, 230), (60, 440), (930, 440)]
            lines = ''.join(f'<line x1="{x + 165}" y1="{y + 30}" x2="660" y2="265" stroke="#D9C48C" stroke-width="3"/>' for x, y in pos)
            ops = ''.join(f'<div class="card o" style="left:{x}px;top:{y}px">{e(o)}</div>' for (x, y), o in zip(pos, b['items']))
            add(shead(eb, b['title'], b['instr'], [('3 min + 1 min', ''), ws]) + f'<div class="body"><div class="p3"><svg width="1320" height="540">{lines}</svg><div class="c">{e(b["centre"])}</div>{ops}</div></div>')
            add(shead(eb, CFG['P3_LANG'], 'Talk for two or three minutes. Agree, disagree and decide together.', [(CFG['P3_CHIP'], ''), ws]) +
                '<div class="body">' + ''.join(f'<div class="card row qrow"><span class="n">{i + 1}</span>{e(x)}</div>' for i, x in enumerate(b['starters'] + [*CFG.get('P3_END', ['I agree with you. / I see what you mean, but…', 'I think we both like… best, don’t we?'])])) + '</div>')
        elif t == 'p2':
            # PET Speaking Part 2: one slide per photo (Student A, then Student B). Photos: Unsplash License, credited on the slide.
            for j, ph in enumerate(b['photos']):
                img = b64(os.path.join(HERE, 'photos', ph['img']), 'image/jpeg')
                tips = ''.join(f'<div class="card row" style="font-size:21px;padding:9px 16px;margin-bottom:7px"><span class="n">{i + 1}</span>{e(x)}</div>' for i, x in enumerate(b['prompts']))
                lang = '<div style="margin-top:10px;font-size:17px;line-height:1.9"><b style="font:900 12px Lato;letter-spacing:.08em;color:#B8902E">USEFUL LANGUAGE</b><br>' + ' · '.join(e(x) for x in b['lang']) + '</div>'
                fu = f'<div class="card"{k(1)} style="padding:12px 16px;font:italic 21px/1.35 Lora;margin-top:12px;border-left:5px solid #B8902E">Then ask: {e(ph["follow"])}</div>'
                me, other = ('Student A', 'Student B') if j == 0 else ('Student B', 'Student A')
                add(shead(eb, f'{b["title"]}: photo {"AB"[j]}', f'{me}: talk about the photo for one minute. {other}: listen, then answer the question.', [('1 min each', ''), (CFG['P2_CHIP'], ''), ws]) +
                    f'<div class="body" style="display:grid;grid-template-columns:780px 1fr;gap:24px;margin-top:4px"><div><div style="height:540px;background:#EFEAE0;border-radius:10px;overflow:hidden;display:flex;align-items:center;justify-content:center">'
                    f'<img src="{img}" style="max-width:100%;max-height:100%;object-fit:contain"></div><div style="font:12px Lato;color:#6B7280;margin-top:5px">Photo: {e(ph["credit"])} / Unsplash</div></div>'
                    f'<div><div style="font:900 13px Lato;letter-spacing:.08em;color:#B8902E;margin-bottom:8px">TALK ABOUT</div>{tips}{lang}{fu}</div></div>')
        elif t == 'review':
            # end-of-lesson vocabulary game: teams answer the clue, answers on click
            cells = ''.join(f'<div class="card row" style="font-size:19px;padding:9px 14px;margin:0"><span class="n">{i + 1}</span><span style="flex:1">{e(c)}</span><b{k(i + 1)} style="font:700 21px Lora;color:#B8902E;margin-left:10px">{e(a)}</b></div>' for i, (c, a) in enumerate(b['items']))
            add(shead(eb, b['title'], b['instr'], [('8 min', ''), ('✓ Answers on click', 'gr'), ws]) + f'<div class="body" style="display:grid;grid-template-columns:1fr 1fr;gap:9px 16px;margin-top:8px">{cells}</div>')
        elif t == 'write':
            em = ''.join(f'<p><span>{e(x)}</span>' + (f'<i{k(j + 1)}>{e(n)}</i>' if n else '') + '</p>' for j, (x, n) in enumerate([z for z in b['email']]))
            # number the clicks only for lines with notes
            cnt = 0; em = ''
            for x, n in b['email']:
                if n: cnt += 1
                em += f'<p><span>{e(x)}</span>' + (f'<i{k(cnt)}>{e(n)}</i>' if n else '') + '</p>'
            add(shead(eb, b['title'], b['instr'], [('20 min', ''), ws]) + f'<div class="body"><div class="card mail"><div class="hd">From: {e(b["from"])} · Subject: {e(b["subject"])}</div>{em}</div></div>')
            paras = [(x, len(para) <= 60, j == len(ss) - 1) for para in b['model'].split('\n') for ss in [re.split(r'(?<=[.!?])\s+', para) if len(para) > 60 else [para]] for j, x in enumerate(ss)]
            add(shead(eb, 'A model email', 'Read the model after you write. What did the writer do for each note? Click for each part.', [('Teacher', 'mu'), ws]) +
                '<div class="body"><div class="card model">' + ''.join((f'<div style="font:700 26px Lora;margin-bottom:12px">{e(p[1:])}</div>' if p.startswith('§') else f'<div{k(i) if i else ""}>{e(p)}</div>' if ln else f'<span{k(i)}>{e(p)} </span>') + ('<div style="height:8px"></div>' if not ln and end else '') for i, (p, ln, end) in enumerate(paras)) + '</div></div>')
        elif t == 'open':
            txt = e(b['text'])
            for i, a in enumerate(b['items']):
                a = a.split('|')[0]
                txt = txt.replace(f'({i + 1}) ___', f'<b style="color:#B8902E">({i + 1})</b> <span style="position:relative"><span class="gap" style="min-width:{len(a) * 12 + 50}px"></span><span{k(i + 1)} class="ans" style="position:absolute;left:10px;bottom:9px;white-space:nowrap">{e(a)}</span></span>', 1)
            add(shead(eb, b['title'], b['instr'], [('8 min', ''), ('✓ Answers on click', 'gr'), ws]) +
                f'<div class="body"><div class="card" style="padding:24px 30px;font:400 23px/2.15 Lato">{txt}</div><p class="ins" style="margin-top:14px">Write ONE word in each gap. Then compare with a partner.</p></div>')
        elif t == 'gapped':
            txt = e(b['text'])
            for i, a in enumerate(b['ans']):
                txt = txt.replace(f'({i + 1}) ___', f'<b style="color:#B8902E">({i + 1})</b> <span style="display:inline-block;min-width:60px;border-bottom:2.5px solid #B8902E;text-align:center"><span{k(i + 1)} class="ans">{a}</span></span>', 1)
            sents = ''.join(f'<div class="card" style="padding:9px 14px;margin-bottom:8px;font-size:19px;display:flex;gap:10px"><b style="color:#B8902E">{L[j]}</b><span>{e(x)}</span></div>' for j, x in enumerate(b['opts']))
            add(shead(eb, b['title'], b['instr'], [('10 min', ''), ('✓ Answers on click', 'gr'), ws]) +
                f'<div class="body" style="display:grid;grid-template-columns:1fr 500px;gap:18px"><div class="card" style="padding:20px 24px;font:400 21px/1.8 Lato">{txt}</div><div>{sents}</div></div>')
        elif t == 'write2':
            pr = ''.join(f'<p style="margin-bottom:10px;{"font:700 26px Lora" if j == 1 else ""}">{e(x)}</p>' for j, x in enumerate(b['prompt']))
            tips = ''.join(f'<div class="card row" style="font-size:19px;padding:10px 16px;margin-bottom:8px"><span class="n">{j + 1}</span>{e(x)}</div>' for j, x in enumerate(b['tips']))
            add(shead(eb, b['title'], b['instr'], [('20 min', ''), ws]) +
                f'<div class="body" style="display:grid;grid-template-columns:1fr 1fr;gap:20px"><div class="card mail" style="font-size:22px"><div class="hd">{e(b.get("source", "Task"))}</div>{pr}</div><div>{tips}</div></div>')
            paras = [(x, len(para) <= 60, j == len(ss) - 1) for para in b['model'].split('\n') for ss in [re.split(r'(?<=[.!?])\s+', para) if len(para) > 60 else [para]] for j, x in enumerate(ss)]
            paras[0] = ('§' + paras[0][0], True, True)
            add(shead(eb, 'A model answer', 'Read the model after you write. What makes it a good answer? Click for each part.', [('Teacher', 'mu'), ws]) +
                '<div class="body"><div class="card model">' + ''.join((f'<div style="font:700 26px Lora;margin-bottom:12px">{e(p[1:])}</div>' if p.startswith('§') else f'<div{k(i) if i else ""}>{e(p)}</div>' if ln else f'<span{k(i)}>{e(p)} </span>') + ('<div style="height:8px"></div>' if not ln and end else '') for i, (p, ln, end) in enumerate(paras)) + '</div></div>')
        elif t == 'roles':
            # B2/C1 speaking without pictures (director, 20 Dec 2026): two role or task cards (role-play, hot seat, case study,
            # negotiation…), the shared situation on top, useful language under, the follow-up question on click.
            cards = ''.join(f'<div class="card" style="padding:18px 22px;border-top:5px solid {"#1A2744" if j == 0 else "#B8902E"}"><div style="font:900 13px Lato;letter-spacing:.08em;color:#B8902E;text-transform:uppercase;margin-bottom:8px">{e(c["who"])}</div>'
                            f'<div style="font:400 21px/1.45 Lato">{e(c["text"])}</div></div>' for j, c in enumerate(b['cards']))
            lang = '<div style="margin-top:14px;font-size:18px;line-height:1.8"><b style="font:900 12px Lato;letter-spacing:.08em;color:#B8902E">USEFUL LANGUAGE</b><br>' + ' · '.join(e(x) for x in b['lang']) + '</div>'
            fu = f'<div class="card"{k(1)} style="padding:12px 18px;font:italic 21px/1.35 Lora;margin-top:12px;border-left:5px solid #B8902E">Then, together: {e(b["follow"])}</div>'
            add(shead(eb, b['title'], b['instr'], [(b.get('time', '8 min'), ''), (b.get('kind', 'Role-play'), ''), ws]) +
                f'<div class="body" style="margin-top:8px"><div class="card" style="padding:12px 20px;font:italic 20px/1.4 Lora;background:#F3E7C6;border:0;margin-bottom:12px">{e(b["setting"])}</div>'
                f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px">{cards}</div>{lang}{fu}</div>')
        elif t == 'present':
            # B2/C1 presentations instead of most essays (director, 20 Dec 2026): the brief and a plan, then language and the
            # listeners' feedback task, then a model opening for the teacher.
            br = ''.join(f'<p style="margin-bottom:10px;{"font:700 25px/1.3 Lora" if j == 0 else ""}">{e(x)}</p>' for j, x in enumerate(b['brief']))
            plan = ''.join(f'<div class="card row" style="font-size:19px;padding:10px 16px;margin-bottom:8px"><span class="n">{j + 1}</span>{e(x)}</div>' for j, x in enumerate(b['plan']))
            add(shead(eb, b['title'], b['instr'], [(b.get('time', '25 min'), ''), (b['fmt'], ''), ws]) +
                f'<div class="body" style="display:grid;grid-template-columns:1fr 1fr;gap:20px"><div class="card mail" style="font-size:21px"><div class="hd">{e(b.get("source", "Your task"))}</div>{br}</div>'
                f'<div><div style="font:900 13px Lato;letter-spacing:.08em;color:#B8902E;margin-bottom:8px">PLAN YOUR TALK</div>{plan}</div></div>')
            fb = b.get('feedback') or CFG.get('PRES_FEEDBACK')
            lang = ''.join(f'<div class="card row" style="font-size:20px;padding:10px 16px;margin-bottom:8px"><span class="n">{j + 1}</span>{e(x)}</div>' for j, x in enumerate(b['lang']))
            fbs = ''.join(f'<div class="card row" style="font-size:19px;padding:10px 16px;margin-bottom:8px;background:#FBF6E9"><span class="n" style="background:#B8902E">{j + 1}</span>{e(x)}</div>' for j, x in enumerate(fb))
            add(shead(eb, 'Presentation language and feedback', 'Speakers: use at least four of these phrases. Listeners: take notes, then give feedback and ask one question.', [(b['fmt'], ''), ws]) +
                f'<div class="body" style="display:grid;grid-template-columns:1fr 1fr;gap:20px"><div><div style="font:900 13px Lato;letter-spacing:.08em;color:#B8902E;margin-bottom:8px">FOR THE SPEAKER</div>{lang}</div>'
                f'<div><div style="font:900 13px Lato;letter-spacing:.08em;color:#B8902E;margin-bottom:8px">FOR THE LISTENERS</div>{fbs}</div></div>')
            paras = [(x, len(para) <= 60, j == len(ss) - 1) for para in b['model'].split('\n') for ss in [re.split(r'(?<=[.!?])\s+', para) if len(para) > 60 else [para]] for j, x in enumerate(ss)]
            add(shead(eb, 'A model opening', 'Listen to the first minute of a strong talk. How does the speaker get attention and show the plan? Click for each part.', [('Teacher', 'mu'), ws]) +
                '<div class="body"><div class="card model">' + ''.join((f'<div{k(i) if i else ""}>{e(p)}</div>' if ln else f'<span{k(i) if i else ""}>{e(p)} </span>') + ('<div style="height:8px"></div>' if not ln and end else '') for i, (p, ln, end) in enumerate(paras)) + '</div></div>')
    _mins(pend)
    # wrap-up
    add(shead('Wrap-up', 'What can you do now?', 'Look back at the goals. Tick what you can do. Then note your homework.', [('3 min', '')]) +
        '<div class="body">' + ''.join(f'<div class="card goal" style="font-size:23px;padding:15px 22px;margin-bottom:9px"><span style="width:26px;height:26px;border:2.5px solid #1A2744;border-radius:6px;flex:none"></span>{e(g)}</div>' for g in les['goals']) +
        '<div class="card hw"><b>HOMEWORK</b><ul>' + ''.join(f'<li>{e(h)}</li>' for h in les['homework']) + '</ul></div></div>')
    return [spage(inner, cls, '' if cls == 'title' else foot(i + 1)) for i, (inner, cls) in enumerate(S)], M

SHOW = "(k => { document.querySelectorAll('[data-k]').forEach(e => { e.style.visibility = (+e.dataset.k <= k) ? 'visible' : 'hidden'; }); })"

def render(pg, pages, outdir):
    os.makedirs(outdir, exist_ok=True)
    for f in os.listdir(outdir):
        if re.match(r'\d+(-\d+)?\.webp$|steps\.json$', f): os.remove(os.path.join(outdir, f))
    h, steps, total = hashlib.md5(), {}, 0
    def shot(): return Image.open(io.BytesIO(pg.screenshot(type='png'))).convert('RGB')
    def save(im, name):
        b = io.BytesIO(); im.save(b, 'WEBP', quality=86, method=4); d = b.getvalue(); open(os.path.join(outdir, name), 'wb').write(d); h.update(d)
    for i, p in enumerate(pages, 1):
        pg.set_content(p); pg.evaluate('document.fonts.ready')
        n = pg.evaluate("Math.max(0, ...[...document.querySelectorAll('[data-k]')].map(e => +e.dataset.k))")
        pg.evaluate(SHOW + '(99)')
        low = pg.evaluate("Math.max(...[...document.querySelectorAll('.body, .body *')].map(x => x.getBoundingClientRect().bottom), 0)")
        for z in (0.95, 0.9, 0.85, 0.8, 0.75):
            if low <= 772: break
            pg.evaluate(f"document.querySelector('.body').style.zoom = {z}")
            low = pg.evaluate("Math.max(...[...document.querySelectorAll('.body, .body *')].map(x => x.getBoundingClientRect().bottom), 0)")
        if low > 772: print('  TOO LONG', outdir, i, round(low), flush=True)
        pg.evaluate(SHOW + '(0)'); prev = shot(); save(prev, f'{i}.webp'); pos = []
        for kk in range(1, n + 1):
            pg.evaluate(SHOW + f'({kk})'); cur = shot(); box = ImageChops.difference(prev, cur).getbbox() or (0, 0, 2, 2)
            x0, y0, x1, y1 = max(0, box[0] - 2), max(0, box[1] - 2), min(cur.width, box[2] + 2), min(cur.height, box[3] + 2)
            save(cur.crop((x0, y0, x1, y1)), f'{i}-{kk}.webp'); pos.append([x0, y0]); prev = cur
        if pos: steps[str(i)] = pos; total += len(pos)
    json.dump(steps, open(os.path.join(outdir, 'steps.json'), 'w'), separators=(',', ':'))
    return len(pages), total, h.hexdigest()[:8]

# ============================== worksheets ==============================
WCSS = FONTCSS + """
@page{size:A4;margin:20mm 15mm 18mm 15mm}
*{box-sizing:border-box;margin:0;padding:0}
body{font:400 10.4pt/1.45 Lato,sans-serif;color:#1A2744;background:#FBF9F4;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.hero{display:grid;grid-template-columns:1fr 46mm;gap:7mm;margin-bottom:5mm}
.hero .eb{font:900 7.5pt Lato;letter-spacing:.12em;color:#B8902E;text-transform:uppercase}
.hero h1{font:700 27pt/1.08 Lora;color:#1A2744;margin:2.5mm 0 3mm}
.hero .lead{font:italic 11.5pt/1.45 Lora;color:#2B3A5C}
.meta{display:grid;grid-template-columns:repeat(4,1fr);border-top:1.5px solid #1A2744;border-bottom:1px solid #D9D3C4;margin:-1mm 0 2mm}
.meta div{padding:2mm 2.5mm;border-right:1px solid #E5E0D3;font-size:8.6pt}
.meta div:last-child{border-right:0}
.meta b{display:block;font:900 6.3pt Lato;letter-spacing:.12em;color:#B8902E;text-transform:uppercase;margin-bottom:.5mm}
.goals{margin-top:4.5mm;font-size:9.6pt}.goals b{display:block;font:900 6.8pt Lato;letter-spacing:.12em;color:#B8902E;text-transform:uppercase;margin-bottom:1.5mm}.goals div{display:flex;gap:2.5mm;align-items:center;padding:1.1mm 0;border-bottom:1px solid #E8E3D7}.goals span{display:inline-flex;width:4.6mm;height:4.6mm;border-radius:50%;background:#1A2744;color:#fff;font:900 6.5pt Lato;align-items:center;justify-content:center;flex:none}
.qbox{background:#1E2D52;color:#fff;border-radius:2mm;padding:4mm;text-align:center}
.qbox img.q{width:30mm;height:30mm;background:#fff;padding:1.5mm;border-radius:1mm}
.qbox .k{font:900 6.5pt Lato;letter-spacing:.12em;color:#E6C46A;margin-top:2mm}
.qbox .t{font:italic 700 10pt/1.25 Lora;margin-top:1.5mm}
.qbox .s{font:7pt Lato;color:#C9D1E3;margin-top:1.5mm}
.qbox .u{font:700 6.8pt Lato;color:#E6C46A;word-break:break-all;margin-top:1.5mm}
.art{width:24mm;height:24mm;margin:0 auto 2mm}
.sec{margin-top:6.5mm}
.sh{break-after:avoid;break-inside:avoid}.in{break-after:avoid}
tr,li,.mail,.rules,.p3,.cloze,.tip,.bank{break-inside:avoid}
.text p{break-inside:avoid}
.sh{display:flex;align-items:baseline;gap:3mm;border-bottom:1px solid #D9D3C4;padding-bottom:1.5mm}
.sh .no{font:700 17pt Lora;color:#B8902E;width:7mm}
.sh h2{font:700 14pt Lora;color:#1A2744;flex:1}
.sh .lb{font:900 6.5pt Lato;letter-spacing:.14em;color:#6B7280;text-transform:uppercase}
.in{font:italic 9.6pt Lato;color:#4B5563;margin:1.8mm 0 2.5mm}
ol.q{list-style:none}
ol.q li{display:flex;gap:3mm;align-items:baseline;padding:1.9mm 0;border-bottom:1px solid #E8E3D7}
ol.q li .i{font:900 7.5pt Lato;color:#1A2744;width:4mm;flex:none}
ol.q li .ln{flex:1;border-bottom:1px solid #9AA6BD;height:5mm;margin-left:2mm;min-width:30mm}
.wl{display:block;border-bottom:1px solid #9AA6BD;height:7mm}
table{width:100%;border-collapse:collapse}
td,th{padding:1.6mm 1.8mm;border-bottom:1px solid #E8E3D7;vertical-align:middle;text-align:left}
th{font:900 6.5pt Lato;letter-spacing:.12em;color:#6B7280;text-transform:uppercase}
.bx{display:inline-block;width:6.5mm;height:6.5mm;border:1.3px solid #1A2744;border-radius:1mm;vertical-align:middle;background:#fff}
.w{font:700 11pt Lora}
.lt{font:900 8.5pt Lato;color:#B8902E;width:5mm}
.bank{display:flex;flex-wrap:wrap;gap:1.5mm;margin-bottom:2mm}
.bank span{background:#F3E7C6;border-radius:1mm;padding:.8mm 2.6mm;font:700 9pt Lato}
.text{background:#fff;border:1px solid #E5E0D3;border-radius:1.5mm;padding:4mm 5mm}
.text h3{font:700 14pt Lora;margin-bottom:2mm}
.text p{display:flex;gap:3mm;margin-bottom:2.2mm;font-size:10.4pt;line-height:1.55}
.text p b{font:700 12pt Lora;color:#B8902E;width:4mm;flex:none}
.gl{font-size:8.8pt;color:#4B5563;margin-top:2mm}
.cred{font:italic 7.4pt Lato;color:#6B7280;margin-top:1.5mm}
.mc li{display:block!important}
.mc .o{display:flex;flex-wrap:wrap;gap:1.2mm 5mm;margin:1.3mm 0 0 7mm;font-size:9.8pt}
.mc .o span b{display:inline-block;width:4.4mm;height:4.4mm;border:1px solid #1A2744;border-radius:50%;font:900 6.5pt/4.2mm Lato;text-align:center;margin-right:1.5mm}
.cloze{background:#fff;border:1px solid #E5E0D3;border-radius:1.5mm;padding:3.5mm 4.5mm;font-size:10.4pt;line-height:1.95}
.cloze b{color:#B8902E}
.rules{display:grid;gap:3mm}
.rules div{background:#fff;border:1px solid #E5E0D3;border-top:2.5px solid #1A2744;border-radius:1.5mm;padding:2.5mm 3mm;font-size:9.4pt}
.rules h4{font:700 10.5pt Lora;margin-bottom:1.5mm}
.rules i{display:block;color:#4B5563;margin-top:1.5mm;font-size:8.8pt}
.p3{position:relative;height:62mm}
.p3 .c{position:absolute;left:58mm;top:24mm;width:64mm;height:15mm;border-radius:8mm;background:#1E2D52;color:#fff;font:700 9pt/1.2 Lora;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 4mm}
.p3 .o{position:absolute;width:52mm;background:#fff;border:1px solid #D9C48C;border-radius:1.5mm;padding:2mm;font:700 9pt Lato;text-align:center}
.mail{background:#fff;border:1px solid #E5E0D3;border-radius:1.5mm;padding:3.5mm 4.5mm}
.mail .hd{font-size:8.5pt;color:#6B7280;border-bottom:1px solid #E8E3D7;padding-bottom:1.5mm;margin-bottom:2mm}
.mail p{display:flex;justify-content:space-between;gap:5mm;margin-bottom:1.3mm}
.mail p i{font:900 7.5pt Lato;font-style:normal;color:#fff;background:#B8902E;border-radius:1mm;padding:1mm 2.5mm;white-space:nowrap;align-self:center}
.chk{columns:2;font-size:9.2pt;margin-top:2mm}
.chk div{break-inside:avoid;margin-bottom:1mm}
.tip{background:#F3E7C6;border-radius:1.5mm;padding:2.5mm 3.5mm;font-size:9.2pt;margin-top:3mm}
.tip.mq{display:flex;gap:4mm;align-items:center;break-inside:avoid}
.tip.mq img.q{width:24mm;height:24mm;flex:none;background:#fff;padding:1.2mm;border-radius:1mm}
.tip.mq .u{font:700 7.5pt Lato;color:#8A6A1F;word-break:break-all;margin-top:1.2mm}
.pb{break-before:page}
.key h2{font:700 18pt Lora;margin-bottom:1mm}
.key .sub{font:italic 9.5pt Lato;color:#B4473C;margin-bottom:4mm}
.key .it{break-inside:avoid;margin-bottom:3.2mm;font-size:9.6pt}
.key .it b{font:700 10.5pt Lora;color:#B8902E}
.model{white-space:pre-line;background:#fff;border:1px solid #E5E0D3;border-radius:1.5mm;padding:3mm 4mm;font-size:9.6pt;margin-top:1.5mm}
"""

def sec(no, title, label, ins, body):
    return f'<div class="sec"><div class="sh"><span class="no">{no}</span><h2>{e(title)}</h2><span class="lb">{e(label)}</span></div><p class="in">{e(ins)}</p>{body}</div>'

def app_box(les):
    """Director, 19 Dec 2026: students who study with the worksheet or the booklet scan a code that opens this lesson in IF App
    (its key words first, then the grammar, listening and games of the unit) for more practice."""
    url = f'https://intellectfirst.com/app/#/lesson/{CFG["APP"]["id"]}/u{U.UNIT["n"]}/{les["n"]}v'
    return (f'<div style="display:flex;gap:5mm;align-items:center;margin-top:4mm;padding:3.5mm 4mm;border:1.5px solid #D9C48C;border-radius:3mm;background:#FBF6E9">'
            f'<img src="{qr(url)}" style="width:26mm;height:26mm"><div><div style="font:700 11pt Lora;color:#1A2744">Practise more in IF App</div>'
            f'<div style="font-size:9pt;color:#374151;margin-top:1mm">Scan the code to open this lesson in IF App: the key words with audio, flashcards and games, then the grammar practice and the rest of Unit {e(U.UNIT["n"])}. '
            f'Sign in with your IF account; the app remembers your progress.</div><div style="font-size:8pt;color:#B8902E;margin-top:1mm">intellectfirst.com/app · {e(CFG["APP"]["title"])}</div></div></div>')

def worksheet(les, exn):
    md = les['media']; out = []; key = []
    r = random.Random(les['id'])
    hero = (f'<div class="hero"><div><div class="eb">{e(U.UNIT["title"])} · {e(les["kind"])}</div><h1>{e(les["title"])}</h1><p class="lead">{e(les["lead"])}</p><div class="goals"><b>In this lesson you will</b>' + ''.join(f'<div><span>{i + 1}</span>{e(g)}</div>' for i, g in enumerate(les['goals'])) + '</div>'
            '</div>'
            f'<div class="qbox"><div class="art">{ART[les.get("art", md["type"])]}</div><img class="q" src="{qr(md["url"])}"><div class="k">{"READ THE ORIGINAL" if md["type"] == "article" else "WATCH THE VIDEO" if md["type"] == "video" else "LISTEN TO THE PODCAST"}</div>'
            f'<div class="t">{e(md["title"])}</div><div class="s">{e(md["src"])}</div><div class="u">{e(md["short"])}</div></div></div>'
            f'<div class="meta"><div><b>Level</b>{e(CFG['LEVEL_LINE'])}</div><div><b>Time</b>{e(les["time"])}</div><div><b>Language</b>{e(les["lang"])}</div><div><b>Skills</b>{e(les["skills"])}</div></div>')
    out.append(hero)
    for bi, b in enumerate(les['blocks']):
        t, no = b['t'], exn[bi]
        if t == 'talk':
            survey = 'survey' in b['title'].lower()
            body = '<ol class="q">' + ''.join(f'<li><span class="i">{i + 1}</span><span>{e(q)}</span></li>' + (f'<li><span class="i"></span><span style="color:#6B7280;font-size:8.6pt">My partner:</span><span class="ln"></span></li>' if survey else '') for i, q in enumerate(b['qs'])) + '</ol>'
            if b.get('starters'): body += '<div class="tip"><b>Useful language:</b> ' + ' · '.join(e(x) for x in b['starters']) + '</div>'
            out.append(sec(no, b['title'], b['ex'], b['instr'], body))
        elif t == 'words':
            items = b['items']; order = list(range(len(items))); r.shuffle(order)
            rows = ''.join(f'<tr><td class="w">{e(w[0])}</td><td style="width:9mm"><span class="bx"></span></td><td class="lt">{L[j]}</td><td>{e(items[order[j]][2])}</td></tr>' for j, w in enumerate(items))
            out.append(sec(no, b['title'], b['ex'], b['instr'] + ' Write the letter in the box.', f'<table>{rows}</table>'))
            key.append((no, b['title'], ' · '.join(f'{w[0]} – {L[order.index(i)]}' for i, w in enumerate(items))))
        elif t == 'gaps':
            fix = b.get('fix')
            bank = ('<div class="bank">' + ''.join(f'<span>{e(w)}</span>' for w in b['bank']) + '</div>') if b.get('bank') else ''
            if fix:
                rows = ''.join(f'<li style="display:block"><div style="display:flex;gap:3mm"><span class="i">{i + 1}</span><span>{e(s)}</span></div><span class="wl" style="margin-left:7mm"></span></li>' for i, (s, a) in enumerate(b['items']))
            else:
                rows = ''.join(f'<li><span class="i">{i + 1}</span><span>' + e(s).replace('___', '<span style="display:inline-block;width:32mm;border-bottom:1px solid #1A2744"></span>') + '</span></li>' for i, (s, a) in enumerate(b['items']))
            out.append(sec(no, b['title'], b['ex'], b['instr'], bank + f'<ol class="q">{rows}</ol>'))
            key.append((no, b['title'], ' · '.join(f'{i + 1} {a.replace("|", " / ")}' for i, (s, a) in enumerate(b['items']))))
        elif t == 'tf':
            rows = ''.join(f'<tr><td style="width:6mm"><b>{i + 1}</b></td><td>{e(s)}</td><td style="width:16mm;text-align:center"><span class="bx"></span></td><td style="width:16mm;text-align:center"><span class="bx"></span></td></tr>' for i, (s, a, w) in enumerate(b['items']))
            out.append(sec(no, b['title'], b['ex'], b['instr'], f'<table><tr><th></th><th>Statement</th><th style="text-align:center">Before</th><th style="text-align:center">After</th></tr>{rows}</table>'))
            key.append((no, b['title'], ' · '.join(f'{i + 1} {("T" if a else "F") if TF(b) else "F" if a else "M"}' + (f' ({w})' if w else '') for i, (s, a, w) in enumerate(b['items']))))
        elif t == 'media':
            act = {'article': 'Scan the code on page 1 to read the original article at home. It is free and written for young people.',
                   'podcast': 'Scan the code on page 1. The podcast is about six minutes long. Listen once for the main idea.',
                   'video': 'Scan the code on page 1. The video is about four minutes long. Watch once without writing.'}[md['type']]
            act = b.get('note') or CFG.get('MEDIA_NOTES', {}).get(md['type']) or act
            # the code is on this page too, beside the task, not only on page 1 (director, 20 Dec 2026)
            act = act.replace('Scan the code on page 1.', 'Scan the code.').replace('Scan the code on page 1 ', 'Scan the code ')
            out.append(sec(no, b['title'], b['ex'], b['instr'], f'<div class="tip mq"><img class="q" src="{qr(md["url"])}"><div>{e(act)} <b>{e(md["src"])}</b><div class="u">{e(md["short"])}</div></div></div>'))
        elif t == 'text':
            body = f'<div class="text"><h3>{e(b["title"])}</h3>' + ''.join(f'<p><b>{p[0]}</b><span>{e(p[1])}</span></p>' for p in b['paras']) + \
                   '<div class="gl"><b>Glossary:</b> ' + ' · '.join(f'<b>{e(w)}</b> {e(m)}' for w, m in b['gloss']) + f'</div><div class="cred">{e(b["credit"])}</div></div>'
            out.append(f'<div class="sec"><div class="sh"><span class="no">{no}</span><h2>Read the article</h2><span class="lb">{e(b["ex"])}</span></div><p class="in">Read the whole text before you do the next exercises.</p>{body}</div>')
        elif t == 'heads':
            rows = ''.join(f'<tr><td style="width:6mm"><b>{i + 1}</b></td><td>{e(h)}</td><td style="width:14mm"><span class="bx"></span></td></tr>' for i, (h, a) in enumerate(b['items']))
            out.append(sec(no, b['title'], b['ex'], b['instr'] + ' Write A–E in the box, or – for the extra heading.', f'<table>{rows}</table>'))
            key.append((no, b['title'], ' · '.join(f'{i + 1} {a}' for i, (h, a) in enumerate(b['items']))))
        elif t == 'mc':
            rows = ''.join(f'<li><div style="display:flex;gap:3mm"><span class="i">{i + 1}</span><b style="font-weight:700">{e(q)}</b></div><div class="o">' + ''.join(f'<span><b>{L[x]}</b>{e(op)}</span>' for x, op in enumerate(o)) + '</div></li>' for i, (q, o, a) in enumerate(b['items']))
            out.append(sec(no, b['title'], b['ex'], b['instr'] + ' Circle the letter.', f'<ol class="q mc">{rows}</ol>'))
            key.append((no, b['title'], ' · '.join(f'{i + 1} {L[a]} ({o[a]})' for i, (q, o, a) in enumerate(b['items']))))
        elif t == 'cloze':
            txt = e(b['text']).replace('___', '<span style="display:inline-block;width:20mm;border-bottom:1px solid #1A2744"></span>')
            txt = re.sub(r'\((\d)\)', r'<b>(\1)</b>', txt)
            rows = ''.join(f'<tr><td style="width:6mm"><b>{i + 1}</b></td>' + ''.join(f'<td><b style="color:#B8902E">{L[x]}</b> {e(op)}</td>' for x, op in enumerate(o)) + '</tr>' for i, (o, a) in enumerate(b['items']))
            out.append(sec(no, b['title'], b['ex'], b['instr'], f'<div class="cloze">{txt}</div><table style="margin-top:2mm">{rows}</table>'))
            key.append((no, b['title'], ' · '.join(f'{i + 1} {L[a]} {o[a]}' for i, (o, a) in enumerate(b['items']))))
        elif t == 'rule':
            body = f'<div class="rules" style="grid-template-columns:repeat({len(b["cols"])},1fr)">' + ''.join(f'<div><h4>{e(h)}</h4>{"<br>".join(e(w) for w in ws_) if any(len(w) > 15 for w in ws_) else ", ".join(e(w) for w in ws_)}<i>{e(ex_)}</i></div>' for h, ws_, ex_ in b['cols']) + '</div>'
            out.append(sec(no, b['title'], b['ex'], b['instr'], body))
        elif t == 'pairs':
            rows = ''.join(f'<li style="display:block"><div style="display:flex;gap:3mm"><span class="i">{i + 1}</span><span><b>a</b> {e(a)} &nbsp; <b>b</b> {e(bb)}</span></div><span class="wl" style="margin-left:7mm"></span></li>' for i, (a, bb, w) in enumerate(b['items']))
            out.append(sec(no, b['title'], b['ex'], b['instr'] + ' Write the difference.', f'<ol class="q">{rows}</ol>'))
            key.append((no, b['title'], ' · '.join(f'{i + 1} {w}' for i, (a, bb, w) in enumerate(b['items']))))
        elif t == 'order':
            rows = ''.join(f'<tr><td style="width:12mm"><span class="bx"></span></td><td>{e(b["items"][j])}</td></tr>' for j in b['show'])
            out.append(sec(no, b['title'], b['ex'], b['instr'], f'<table>{rows}</table>'))
            key.append((no, b['title'], ' → '.join(f'{x}' for x in b['items'])))
        elif t == 'numbers':
            rows = ''.join(f'<tr><td style="width:22mm;font:700 13pt Lora;color:#B8902E">{e(nm)}</td><td><span class="wl"></span></td></tr>' for nm, a in b['items'])
            out.append(sec(no, b['title'], b['ex'], b['instr'], f'<table>{rows}</table>'))
            key.append((no, b['title'], ' · '.join(f'{nm}: {a}' for nm, a in b['items'])))
        elif t == 'p3':
            pos = [(0, 0), (128, 0), (0, 24), (128, 24), (0, 48), (128, 48)]
            ops = ''.join(f'<div class="o" style="left:{x}mm;top:{y}mm">{e(o)}</div>' for (x, y), o in zip(pos, b['items']))
            body = f'<div class="p3"><div class="c">{e(b["centre"])}</div>{ops}</div><div class="tip"><b>Talk for 2–3 minutes, then decide together.</b> ' + ' · '.join(e(x) for x in b['starters']) + '</div>'
            out.append(sec(no, b['title'], b['ex'], b['instr'], body))
        elif t == 'write':
            em = ''.join(f'<p><span>{e(x)}</span>' + (f'<i>{e(n)}</i>' if n else '') + '</p>' for x, n in b['email'])
            chk = b.get('chk') or ['I answered all four notes.', 'I started and finished like an email (Hi…, Write soon / Best wishes).', 'I gave advice with should / If I were you / Why don’t you…?',
                   'I used linking words: because, so, but, also.', 'I wrote about 100 words.', 'I checked verbs after should and had better.']
            body = (f'<div class="mail"><div class="hd">From: {e(b["from"])} &nbsp;·&nbsp; Subject: {e(b["subject"])}</div>{em}</div>'
                    '<div class="chk">' + ''.join(f'<div><span class="bx" style="width:4mm;height:4mm;margin-right:2mm"></span>{e(c)}</div>' for c in chk) + '</div>' +
                    ''.join('<span class="wl"></span>' for _ in range(CFG['WRITE_LINES'] - 1)))
            out.append(f'<div class="sec pb"><div class="sh"><span class="no">{no}</span><h2>{e(b["title"])}</h2><span class="lb">{e(b["ex"])}</span></div><p class="in">{e(b["instr"])}</p>{body}</div>')
            key.append((no, b['title'] + ' (model answer)', None, b['model']))
        elif t == 'p2':
            imgs = ''.join(f'<div style="flex:1"><div style="height:58mm;background:#EFEAE0;border-radius:1.5mm;display:flex;align-items:center;justify-content:center;overflow:hidden">'
                           f'<img src="{b64(os.path.join(HERE, "photos", ph["img"]), "image/jpeg")}" style="max-width:100%;max-height:100%"></div>'
                           f'<div style="font:900 7pt Lato;letter-spacing:.1em;color:#B8902E;margin-top:1mm">PHOTO {"AB"[j]} · {"STUDENT A" if j == 0 else "STUDENT B"}</div><div style="font:6.5pt Lato;color:#6B7280">Photo: {e(ph["credit"])} / Unsplash</div></div>' for j, ph in enumerate(b['photos']))
            body = (f'<div style="display:flex;gap:4mm;break-inside:avoid">{imgs}</div><div class="tip"><b>Talk about:</b> ' + ' · '.join(e(x) for x in b['prompts']) +
                    '<br><b>Useful language:</b> ' + ' · '.join(e(x) for x in b['lang']) + '</div><p class="in" style="margin-top:2.5mm">Notes for my photo:</p>' + ''.join('<span class="wl"></span>' for _ in range(3)))
            out.append(sec(no, b['title'], b['ex'], b['instr'], body))
        elif t == 'review':
            rows = ''.join(f'<tr><td style="width:6mm"><b>{i + 1}</b></td><td>{e(c)}</td><td style="width:48mm"><span class="wl"></span></td></tr>' for i, (c, a) in enumerate(b['items']))
            out.append(sec(no, b['title'], b['ex'], b['instr'] + ' After the game, write the answers.', f'<table>{rows}</table>'))
            key.append((no, b['title'], ' · '.join(f'{i + 1} {a}' for i, (c, a) in enumerate(b['items']))))
        elif t == 'open':
            txt = e(b['text']).replace('___', '<span style="display:inline-block;width:22mm;border-bottom:1px solid #1A2744"></span>')
            txt = re.sub(r'\((\d)\)', r'<b>(\1)</b>', txt)
            out.append(sec(no, b['title'], b['ex'], b['instr'], f'<div class="cloze">{txt}</div>'))
            key.append((no, b['title'], ' · '.join(f'{i + 1} {a.replace("|", " / ")}' for i, a in enumerate(b['items']))))
        elif t == 'gapped':
            txt = e(b['text']).replace('___', '<span style="display:inline-block;width:12mm;border-bottom:1px solid #1A2744"></span>')
            txt = re.sub(r'\((\d)\)', r'<b>(\1)</b>', txt)
            opts = ''.join(f'<tr><td class="lt">{L[j]}</td><td>{e(x)}</td></tr>' for j, x in enumerate(b['opts']))
            out.append(sec(no, b['title'], b['ex'], b['instr'], f'<div class="cloze" style="line-height:1.75">{txt}</div><table style="margin-top:2mm">{opts}</table>'))
            key.append((no, b['title'], ' · '.join(f'{i + 1} {a}' for i, a in enumerate(b['ans']))))
        elif t == 'write2':
            pr = ''.join(f'<p style="margin-bottom:1.5mm">{e(x)}</p>' for x in b['prompt'])
            body = (f'<div class="mail"><div class="hd">{e(b.get("source", "Task"))}</div>{pr}</div>'
                    '<div class="chk">' + ''.join(f'<div><span class="bx" style="width:4mm;height:4mm;margin-right:2mm"></span>{e(c)}</div>' for c in b['tips']) + '</div>' +
                    ''.join('<span class="wl"></span>' for _ in range(CFG['WRITE_LINES'])))
            out.append(f'<div class="sec pb"><div class="sh"><span class="no">{no}</span><h2>{e(b["title"])}</h2><span class="lb">{e(b["ex"])}</span></div><p class="in">{e(b["instr"])}</p>{body}</div>')
            key.append((no, b['title'] + ' (model answer)', None, b['model']))
        elif t == 'roles':
            cards = ''.join(f'<div style="flex:1;background:#fff;border:1px solid #E5E0D3;border-top:2.5px solid {"#1A2744" if j == 0 else "#B8902E"};border-radius:1.5mm;padding:3mm 3.5mm">'
                            f'<div style="font:900 7pt Lato;letter-spacing:.1em;color:#B8902E;text-transform:uppercase;margin-bottom:1.2mm">{e(c["who"])}</div><div style="font-size:9.8pt">{e(c["text"])}</div></div>' for j, c in enumerate(b['cards']))
            body = (f'<div class="tip" style="margin:0 0 2.5mm;font-style:italic">{e(b["setting"])}</div><div style="display:flex;gap:4mm;break-inside:avoid">{cards}</div>'
                    '<div class="tip"><b>Useful language:</b> ' + ' · '.join(e(x) for x in b['lang']) + f'<br><b>Then, together:</b> {e(b["follow"])}</div>'
                    '<p class="in" style="margin-top:2.5mm">My notes before I speak:</p>' + ''.join('<span class="wl"></span>' for _ in range(3)))
            out.append(sec(no, b['title'], b['ex'], b['instr'], body))
        elif t == 'present':
            br = ''.join(f'<p style="margin-bottom:1.5mm;{"font:700 11pt Lora" if j == 0 else ""}">{e(x)}</p>' for j, x in enumerate(b['brief']))
            plan = ''.join(f'<tr><td style="width:6mm;vertical-align:top"><b>{j + 1}</b></td><td style="width:62mm;vertical-align:top;font-size:9.4pt">{e(x)}</td><td><span class="wl"></span><span class="wl"></span></td></tr>' for j, x in enumerate(b['plan']))
            fb = b.get('feedback') or CFG.get('PRES_FEEDBACK')
            peer = ('<table style="margin-top:2mm"><tr><th>Speaker</th><th>★ What worked</th><th>★ What worked</th><th>✎ One wish</th></tr>' +
                    ''.join('<tr>' + ''.join('<td style="height:11mm;border:1px solid #E5E0D3"></td>' for _ in range(4)) + '</tr>' for _ in range(3)) + '</table>')
            body = (f'<div class="mail"><div class="hd">{e(b.get("source", "Your task"))} · {e(b["fmt"])}</div>{br}</div>'
                    f'<p class="in" style="margin-top:3mm">Plan your talk. Write notes, not full sentences.</p><table>{plan}</table>'
                    '<div class="tip"><b>Presentation language:</b> ' + ' · '.join(e(x) for x in b['lang']) + '</div>'
                    '<div style="break-inside:avoid"><p class="in" style="margin-top:3mm"><b>Listening to classmates.</b> ' + ' '.join(e(x) for x in fb) + '</p>' + peer + '</div>')
            out.append(f'<div class="sec pb"><div class="sh"><span class="no">{no}</span><h2>{e(b["title"])}</h2><span class="lb">{e(b["ex"])}</span></div><p class="in">{e(b["instr"])}</p>{body}</div>')
            key.append((no, b['title'] + ' (model opening)', None, b['model']))
    # my words
    words = [w for b in les['blocks'] if b['t'] == 'words' for w in b['items']]
    out.append('<div class="sec pb"><div class="sh"><span class="no">★</span><h2>My word list</h2><span class="lb">Keep this page</span></div><p class="in">The key words of the lesson. Write a translation or your own example next to each one.</p><table>' +
               ''.join(f'<tr><td class="w" style="width:42mm">{e(w[0])}</td><td style="font-size:9pt;color:#4B5563">{e(w[2])}</td><td style="width:62mm"><span class="wl"></span></td></tr>' for w in words) + '</table>' +
               '<div class="tip"><b>Homework:</b> ' + ' '.join(e(h) for h in les['homework']) + '</div>' + app_box(les) + '</div>')
    # teacher key
    kk = '<div class="pb key"><h2>Teacher’s answer key</h2><p class="sub">For the teacher. Do not copy this page for students.</p>'
    for item in key:
        no, title, txt = item[0], item[1], item[2]
        kk += f'<div class="it"><b>{no}</b> &nbsp;<b style="color:#1A2744">{e(title)}</b><br>' + (e(txt) if txt else f'<div class="model">{e(item[3])}</div>') + '</div>'
    kk += f'<div class="it"><b>Media</b><br>{e(md["title"])} · {e(md["src"])} · {e(md["url"])}' + (f' · BBC page: {e(md["page"])}' if md.get('page') and not md.get('ok') else '') + '</div></div>'
    out.append(kk)
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{WCSS}</style></head><body>{"".join(out)}</body></html>'

TPLF = '<style>' + ''.join(f"@font-face{{font-family:'Lato';font-weight:{w};src:url({b64(f'{FONTS}/lato/files/lato-latin-{w}-normal.woff2', 'font/woff2')}) format('woff2')}}" for w in (400, 900)) + '</style>'

def ws_header(les):
    return TPLF + (f'<div style="width:100%;margin:0 15mm;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1A2744;padding-bottom:2mm;font-family:Lato,sans-serif;-webkit-print-color-adjust:exact">'
            f'<span style="display:flex;align-items:center;gap:2mm;font-size:7pt;font-weight:900;letter-spacing:.12em;color:#1A2744"><img src="{SHIELD}" style="height:6.5mm">INTELLECT FIRST ACADEMY</span>'
            f'<span style="font-size:6.8pt;font-weight:900;letter-spacing:.1em;color:#B8902E">{e(CFG['WS_TAG'])} · UNIT {e(U.UNIT["n"])} · LESSON {e(les["n"].split(".")[1])}</span></div>')

def ws_footer(les):
    return TPLF + (f'<div style="width:100%;margin:0 15mm;display:flex;justify-content:space-between;border-top:1px solid #D9D3C4;padding-top:1.5mm;font-family:Lato,sans-serif;font-size:6.8pt;color:#6B7280">'
            f'<span><b style="color:#1A2744">IF ACADEMY</b> · Al-Farabi 19, Kostanay · intellectfirst.com</span><span>Student worksheet · {e(les["title"])} · <span class="pageNumber"></span></span></div>')

# ============================== IF App course ==============================
def app_course():
    def words(les): return [{'w': w[0], 'p': w[1], 'd': w[2], 'e': w[4], 'ru': w[3]} for b in les['blocks'] if b['t'] == 'words' for w in b['items']]
    def mcx(items): return [{'t': 'mc', 'q': q, 'o': o, 'a': a} for q, o, a in items]
    def tfx(items): return [{'t': 'tf', 'q': s, 'a': a, 'why': w} for s, a, w in items]
    units = []
    for M in UNITS:
        lessons = []; talk = []; allw = []
        for les in M.LESSONS:
            n, B, md = les['n'], les['blocks'], les['media']
            ws = words(les); allw += ws
            if ws: lessons.append({'id': n + 'v', 'type': 'vocab', 'title': f'{n} Key words', 'words': ws})
            tf = [x for b in B if b['t'] == 'tf' for x in tfx(b['items'])]
            mc = [x for b in B if b['t'] == 'mc' for x in mcx(b['items'])]
            if md['type'] == 'article':
                txt = [b for b in B if b['t'] == 'text'][0]
                lessons.append({'id': n + 'r', 'type': 'reading', 'title': f'{n} Reading: {txt["title"]}', 'text': '\n\n'.join(p[1] for p in txt['paras']) + '\n\n' + txt['credit'], 'ex': tf + mc + les.get('app_ex', [])})
            elif 'ok' in md:      # ok 0: cleared tasks, but the film opens on the publisher's own page
                pod = md['type'] == 'podcast'     # the id stays the one the lesson always had ('l' or 'w'), so a tick made before the change stays
                lessons.append({'id': n + md['aid'], 'type': md['type'], 'title': f'{n} {"Podcast" if pod else "Film"}: {md["title"]}', **({'page': md['page'], 'mp3': md['mp3'], 'series': md['series']} if pod else {'yt': md['yt']}), **({'ok': 1} if md['ok'] else {}), **({'cl': md['cl']} if md.get('cl') else {}), **({'more': md['more']} if md.get('more') else {}),
                                'src': md['src'], 'intro': md['src'] + '. ' + ('Listen once for the main idea, then again for the questions.' if pod else 'Watch once for the main idea, then again for detail. Turn the subtitles on the second time if you need them.'),
                                'ex': tf + mc + les.get('app_ex', [])})
            elif md['type'] == 'podcast' and not md.get('yt'):
                # a BBC episode with no YouTube copy: it plays on the BBC page (or from its MP3 when we have the link)
                lessons.append({'id': n + 'l', 'type': 'podcast', 'title': f'{n} Podcast: {md["title"]}', 'page': md['page'], **({'mp3': md['mp3']} if md.get('mp3') else {}),
                                'series': md.get('series', '6 Minute English'), 'intro': md['src'] + '. Listen once for the main idea, then again for the questions.',
                                'ex': tf + mc + les.get('app_ex', [])})
            else:
                lessons.append({'id': n + ('l' if md['type'] == 'podcast' else 'w'), 'type': 'video', 'title': f'{n} {"Podcast" if md["type"] == "podcast" else "Video"}: {md["title"]}', 'yt': md['yt'], **({'ok': 1} if md.get('bbc') else {}),
                                **({'src': 'BBC Learning English on YouTube · the BBC page has the transcript'} if md['type'] == 'podcast' else {}),
                                'intro': md['src'] + '. ' + ('Listen once for the main idea, then again for the questions.' if md['type'] == 'podcast' else 'Watch once for the main idea, then again for detail. Turn the subtitles on the second time if you need them.'),
                                'ex': tf + mc + les.get('app_ex', [])})
            for i, b in enumerate(B):
                if b['t'] == 'rule':
                    nxt = next((x for x in B[i + 1:] if x['t'] == 'gaps'), None)
                    rule = ''.join(f'<p><b>{e(h)}:</b> {e(", ".join(w_))} — <i>{e(x_)}</i></p>' for h, w_, x_ in b['cols'])
                    if nxt and nxt.get('fix'): ex = [{'t': 'mc', 'q': 'Choose the correct sentence.', 'o': ([a, s_] if j % 2 == 0 else [s_, a]), 'a': (0 if j % 2 == 0 else 1)} for j, (s_, a) in enumerate(nxt['items'])]
                    elif nxt: ex = [{'t': 'gap', 'q': s_, 'a': a.split('|')} for s_, a in nxt['items']]
                    else: ex = []
                    lessons.append({'id': n + 'g', 'type': 'grammar', 'title': f'{n} Grammar: {b["title"]}', 'rule': rule, 'ex': ex})
                if b['t'] == 'cloze':
                    lessons.append({'id': n + 'p', 'type': 'grammar', 'title': f'{n} Exam practice: {b["title"]}', 'rule': '<p>' + e(b['text']).replace('___', '______') + '</p><p>Choose the word that fits each gap.</p>',
                                    'ex': [{'t': 'mc', 'q': f'Gap {j + 1}', 'o': o, 'a': a} for j, (o, a) in enumerate(b['items'])]})
                if b['t'] == 'open':
                    lessons.append({'id': n + 'o', 'type': 'grammar', 'title': f'{n} Exam practice: {b["title"]}', 'rule': '<p>' + e(b['text']).replace('___', '______') + '</p><p>Write one word in each gap.</p>',
                                    'ex': [{'t': 'gap', 'q': f'Gap {j + 1}: ___', 'a': a.split('|')} for j, a in enumerate(b['items'])]})
                if b['t'] == 'gapped':
                    lessons.append({'id': n + 'q', 'type': 'grammar', 'title': f'{n} Exam practice: {b["title"]}', 'rule': '<p>' + e(b['text']).replace('___', '______') + '</p>' + ''.join(f'<p><b>{L[j]}</b> {e(x)}</p>' for j, x in enumerate(b['opts'])),
                                    'ex': [{'t': 'mc', 'q': f'Which sentence fits gap {j + 1}?', 'o': [f'{L[x]} {b["opts"][x]}' for x in range(len(b['opts']))], 'a': L.index(a)} for j, a in enumerate(b['ans'])]})
                if b['t'] == 'talk' and b['part'] == 'Speak': talk += b['qs'][:2]
                if b['t'] == 'p3': talk.append(CFG['P3_APP'] + ' · ' + b['centre'] + ' Talk about: ' + ', '.join(b['items']) + '.')
                if b['t'] == 'roles': talk += [b.get('kind', 'Role-play') + ' · ' + b['setting'] + ' ' + c['who'] + ': ' + c['text'] for c in b['cards'][:1]]
                if b['t'] == 'present': talk.append(b['fmt'] + ' · ' + ' '.join(b['brief'][:2]) + ' Plan: ' + '; '.join(b['plan']) + '.')
                if b['t'] == 'p2': talk += [CFG['P2_APP'] + ' · Imagine a photo of ' + ph['app'] + '. Describe it for one minute: who, where, what is happening, how they feel.' for ph in b['photos']]
        lessons.append({'id': 's', 'type': 'speaking', 'title': CFG['SPEAK_TITLE'], 'ex': []})
        r = random.Random('check-' + M.UNIT['n']); pool = [w['w'] for w in allw]; chk = []
        for w in allw[::2]:
            o = [w['w']] + r.sample([p for p in pool if p != w['w']], 2); r.shuffle(o)
            chk.append({'t': 'mc', 'q': f'Which word or phrase means: “{w["d"]}”?', 'o': o, 'a': o.index(w['w'])})
        lessons.append({'id': 'c', 'type': 'check', 'title': 'Unit check', 'ex': chk})
        nn = M.UNIT['n']
        units.append({'id': 'u' + nn, 'title': M.UNIT['title'], 'topic': f'Lessons {nn}.1–{nn}.3', 'talk': talk, 'lessons': lessons})
    course = dict(CFG['APP'], units=units)
    head = CFG['APP_HEAD']
    open(os.path.join(ROOT, 'app/courses', CFG['APP_FILE']), 'w').write(head + 'IFX.course(' + json.dumps(course, ensure_ascii=False, indent=0) + ');\n')

# ============================== main ==============================
def main():
    global U
    idx_p = os.path.join(ROOT, 'lessons/index.json'); idx = json.load(open(idx_p))
    media_p = os.path.join(ROOT, 'lessons/ifge-media.json'); media = json.load(open(media_p))
    done = []
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=os.environ.get('IF_CHROMIUM') or None)
        sp = br.new_page(viewport={'width': 1440, 'height': 810}, device_scale_factor=2)
        wp = br.new_page()
        only = set(sys.argv[1:])
        for UM in UNITS:
          if only and UM.UNIT['n'] not in only and not any(o.startswith(UM.UNIT['n'] + '-') for o in only): continue   # "3" = unit 3, "3-2" = one lesson
          U = UM
          for les in UM.LESSONS:
            if only and UM.UNIT['n'] not in only and les['id'] not in only: continue
            if os.environ.get('IF_CLEARED_ONLY') and not les['media'].get('ok'): continue
            deck = CFG['PREFIX'] + '-' + les['id']; out = os.path.join(ROOT, 'lessons', deck)
            exn = {}; n = 0
            for bi, b in enumerate(les['blocks']):
                if b['t'] == 'media' and False: continue
                n += 1; exn[bi] = n
            pages, M = slides_for(les, exn)
            cnt, steps, hv = render(sp, pages, out)
            wp.set_content(worksheet(les, exn)); wp.evaluate('document.fonts.ready')
            raw = wp.pdf(format='A4', print_background=True, display_header_footer=True, header_template=ws_header(les), footer_template=ws_footer(les),
                         margin={'top': '20mm', 'bottom': '17mm', 'left': '15mm', 'right': '15mm'})
            # the student worksheet ends before the teacher's answer key; the key is its own file (key.pdf). Both go to
            # private-materials/ (git-ignored), then to the private store with /me/materials-up.html
            priv = os.path.join(ROOT, 'private-materials', deck); os.makedirs(priv, exist_ok=True)
            pages_ = PdfReader(io.BytesIO(raw)).pages
            kp = next(i for i, pg_ in enumerate(pages_) if 'Teacher’s answer key' in (pg_.extract_text() or ''))
            for name, rng, ttl in (('worksheet.pdf', range(0, kp), 'worksheet'), ('key.pdf', range(kp, len(pages_)), 'teacher’s answer key')):
                w = PdfWriter(); [w.add_page(pages_[i]) for i in rng]; w.add_metadata({'/Title': f'{U.COURSE} {les["n"]} {les["title"]} · {ttl}', '/Author': 'IF Academy'})
                w.write(os.path.join(priv, name))
            npages = len(PdfReader(os.path.join(priv, 'worksheet.pdf')).pages)
            v = hashlib.md5((hv + str(os.path.getsize(os.path.join(priv, 'worksheet.pdf')))).encode()).hexdigest()[:8]
            entry = {'id': deck, 'book': CFG['BOOK'], 'unit': les['n'], 'title': les['title'], 'slides': cnt, 'w': 2880, 'h': 1620, 'v': v, 'steps': steps, 'plain': True, 'ws': True, 'wk': True}
            decks = idx['decks'] if isinstance(idx, dict) else idx
            for i, d in enumerate(decks):
                if d['id'] == deck: decks[i] = entry; break
            else: decks.append(entry)
            md = les['media']; m = {}
            if 'ok' in md: m[md['type']] = {**({'yt': md['yt'], 'src': md['src']} if md['type'] == 'video' else {'page': md['page'], 'mp3': md['mp3'], 'series': md['series'], 'src': md['src']}), 'slides': M['video'], 'title': md['title'], **({'ok': 1} if md['ok'] else {}), **({'cl': md['cl']} if md.get('cl') else {}), **({'more': md['more']} if md.get('more') else {})}
            elif md['type'] == 'podcast' and not md.get('yt'):
                m['podcast'] = {'page': md['page'], **({'mp3': md['mp3']} if md.get('mp3') else {}), 'slides': M['video'], 'title': md['title'], 'series': md.get('series', '6 Minute English')}
            elif md['type'] in ('video', 'podcast'):
                m['video'] = {'yt': md['yt'], 'slides': M['video'], 'title': md['title'], 'src': 'BBC Learning English · YouTube' if md['type'] == 'podcast' else 'TED-Ed · YouTube', **({'ok': 1} if md.get('bbc') else {})}
            else:
                m['article'] = {'url': md['url'], 'slides': M['article'], 'title': md['title']}
            if M.get('words'): m['words'] = M['words']
            media[deck] = m; done.append(deck)
            print(deck, cnt, 'slides', steps, 'clicks', npages, 'student pages', len(PdfReader(os.path.join(priv, 'key.pdf')).pages), 'key pages', flush=True)
        br.close()
    # several courses may be built at the same time: read both files again and put only this run's lessons into them
    import fcntl; lock = open('/tmp/if-build.lock', 'w'); fcntl.flock(lock, fcntl.LOCK_EX)
    new = {d['id']: d for d in (idx['decks'] if isinstance(idx, dict) else idx) if d['id'] in done}
    idx = json.load(open(idx_p)); decks = idx['decks'] if isinstance(idx, dict) else idx
    decks[:] = [new.pop(d['id'], d) for d in decks] + list(new.values())
    now = json.load(open(media_p)); now.update({k: media[k] for k in done}); media = now
    json.dump(idx, open(idx_p, 'w'), ensure_ascii=False, separators=(',', ':'))
    open(media_p, 'w').write(json.dumps(media, ensure_ascii=False, indent=0) + '\n')
    app_course()

if __name__ == '__main__':
    main()
