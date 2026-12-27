#!/usr/bin/env python3
"""Large-text classroom slides (director's readability standard, 25 Dec 2026).

    python3 tools/slides/build-large.py tools/slides/large/ge-b1-1a.json

Every slide holds 2 or 3 questions at most. Questions are 40 pt, other body text 36 pt, instructions 28 to 30 pt, headings 46 pt, navy on ivory. Sizes are
in points of a 13.33 x 7.5 in PowerPoint slide: 1 pt = 1.5 CSS px on the 1440 x 810 page. The build stops if a slide
breaks a rule (text size, contrast, number of questions, overflow, a question used twice).
Writes N.webp, N-k.webp click patches and steps.json (the format IF Classroom plays, see ifrender.py), plus deck.json
with the text of each slide for the preview page and the repeated-question check.
"""
import base64, html, json, os, re, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ifrender

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SPEC = json.load(open(sys.argv[1], encoding='utf-8'))
HERE = os.path.dirname(os.path.abspath(sys.argv[1]))
OUT = os.path.join(ROOT, SPEC['out'])
e = html.escape
LIMITS = {'cover': 0, 'q': 3, 'qa': 2, 'word': 2, 'pair': 4, 'race': 3, 'list': 3, 'goals': 3, 'study': 3, 'chips': 6, 'duo': 2}

def uri(path, kind):
    return f'data:image/{kind};base64,' + base64.b64encode(open(path, 'rb').read()).decode()
SHIELD = uri(os.path.join(ROOT, 'brand/if-shield-3d-180.webp'), 'webp')
pic = lambda n: uri(os.path.join(HERE, n + '.webp'), 'webp')

CSS = """
*{box-sizing:border-box;margin:0}
body{width:1440px;height:810px;background:#FBFAF6;color:#0B1930;font:400 54px/1.2 Lato,'Source Sans 3',sans-serif;overflow:hidden}
.s{position:relative;width:1440px;height:810px;padding:48px 72px 0;border-left:16px solid #0B1930}
.hd{display:flex;gap:32px;align-items:flex-start}
h1{flex:1;font:700 69px/1.08 Lora,'Source Serif 4',serif;letter-spacing:-.01em}
.chip{flex:none;font-size:42px;font-weight:700;line-height:1;padding:14px 24px 16px;border-radius:14px;background:#F3D78C;margin-top:6px}
.do{font-size:45px;color:#2C3E58;margin-top:12px}
.body{margin-top:36px;display:grid;gap:24px}
.row{display:grid;grid-template-columns:auto 1fr;gap:28px;align-items:start}
.q{gap:44px;font-size:60px}.q .t{text-wrap:balance}
.n{width:72px;height:72px;border-radius:50%;background:#0B1930;color:#fff;font-weight:700;font-size:45px;line-height:70px;text-align:center;margin-top:-4px}
.card{background:#fff;border:2px solid #CDD5DF;border-radius:20px;padding:26px 32px}
.ans{color:#14532D;font-weight:700}
.half{grid-template-columns:1fr 540px;align-items:start;gap:44px}
.half>div{display:grid;gap:24px}
img.p{display:block;width:100%;border-radius:20px}
.word{padding:20px 32px 22px}
.word b.w{font:700 63px/1.1 Lora,serif;display:block}
.word .r{min-height:126px;margin-top:8px;font-size:45px;line-height:1.25}
.word .x{color:#5A3D00}
.pair{display:grid;grid-template-columns:500px 1fr;gap:32px;align-items:baseline;border-bottom:2px solid #CDD5DF;padding-bottom:16px}
.pair:last-child{border:0}
.chips{grid-template-columns:1fr 1fr;gap:26px}.chips div{background:#fff;border:3px solid #0B1930;border-radius:18px;padding:22px 30px;font-weight:700}
.duo{grid-template-columns:1fr 1fr;gap:44px}.duo img{height:400px;object-fit:cover}.duo b{display:block;text-align:center;margin-top:16px}
.bx{width:64px;height:64px;border:4px solid #0B1930;border-radius:12px;font-weight:900;color:#14532D;line-height:52px;text-align:center}
.st{grid-template-columns:260px 1fr;align-items:baseline}.st b{color:#5A3D00}
.ft{position:absolute;left:72px;right:72px;bottom:16px;display:flex;justify-content:space-between;font-size:27px;color:#43546B}
.cover{padding:0;border:0;display:grid;grid-template-columns:1fr 640px}.cover .t{padding:110px 40px 0 80px}.cover .t img{width:110px}.cover h1{font-size:108px;margin:34px 0 26px}.cover .eb{font-size:45px;color:#2C3E58}.cover .pc{height:810px;background-size:cover;background-position:44% 50%}
"""

def star(t):
    return re.sub(r'\*(.+?)\*', r'<b>\1</b>', e(t))

def body(s):
    k, I = s['k'], s.get('items', [])
    row = lambda i, t, key: f'<div class="row" {key}><span class="n">{i + 1}</span><div class="t">{t}</div></div>'
    key = lambda i, first=1: f'data-k="{i + first}"' if i + first else ''
    if k == 'q':        # the first question is on the slide, the others come on a click
        rows = ''.join(row(i, e(q), key(i, 0)) for i, q in enumerate(I))
        return f'<div class="body half"><div>{rows}</div><img class="p" src="{pic(s["pic"])}"></div>' if s.get('pic') else f'<div class="body q">{rows}</div>'
    if k == 'list':
        return '<div class="body" style="gap:22px">' + ''.join(f'<div class="card" {key(i) if s.get("hide") else ""}>{e(t)}</div>' for i, t in enumerate(I)) + '</div>'
    if k in ('qa', 'race'):
        return '<div class="body">' + ''.join(row(i, f'{e(q)}<div class="ans" data-k="{i + 1}">{e(a)}</div>', '') for i, (q, a) in enumerate(I)) + '</div>'
    if k == 'word':
        return '<div class="body">' + ''.join(f'<div class="card word"><b class="w">{e(w)}</b><div class="r" data-k="{i + 1}">{e(d)}<div class="x">{star(x)}</div></div></div>' for i, (w, d, x) in enumerate(I)) + '</div>'
    if k == 'pair':
        return '<div class="body" style="gap:20px">' + ''.join(f'<div class="pair"><span>{e(a)}…</span><span class="ans" data-k="{i + 1}">{e(b)}</span></div>' for i, (a, b) in enumerate(I)) + '</div>'
    if k == 'chips': return '<div class="body chips">' + ''.join(f'<div>{e(t)}</div>' for t in I) + '</div>'
    if k == 'duo': return '<div class="body duo">' + ''.join(f'<div><img class="p" src="{pic(p)}"><b>{e(t)}</b></div>' for p, t in s['pics']) + '</div>'
    if k == 'goals': return '<div class="body" style="gap:34px">' + ''.join(f'<div class="row"><span class="bx"><i data-k="{i + 1}" style="font-style:normal">✓</i></span><div>{e(t)}</div></div>' for i, t in enumerate(I)) + '</div>'
    if k == 'study': return '<div class="body" style="gap:30px">' + ''.join(f'<div class="card row st"><b>{e(a)}</b><div>{e(b)}</div></div>' for a, b in I) + '</div>'
    raise SystemExit('unknown slide kind ' + k)

def slide(s, n):
    if s['k'] == 'cover':
        inner = f'<div class="t"><img src="{SHIELD}"><h1>{e(s["h"])}</h1><div class="eb">{e(s["eb"])}</div><div class="eb">{e(s["p"])}</div></div><div class="pc" style="background-image:url({pic(s["pic"])})"></div>'
        return f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><div class="s cover">{inner}</div>'
    chip = 'Extra, fast group' if s.get('extra') else s.get('chip')
    return (f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><div class="s"><div class="hd"><h1>{e(s["h"])}</h1>' + (f'<span class="chip">{e(chip)}</span>' if chip else '') + '</div>'
            + (f'<p class="do">{e(s["do"])}</p>' if s.get('do') else '') + body(s) + f'<div class="ft"><span>{e(SPEC["label"])}</span><span>{n}</span></div></div>')

# what a reader sees: size in points and contrast with the nearest painted background, for every piece of text
MEASURE = r"""()=>{const L=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const out=[],w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){const t=n.textContent.trim(),p=n.parentElement;if(!t||p.tagName=='STYLE')continue;let b=p;while(b&&/rgba\(0, 0, 0, 0\)/.test(getComputedStyle(b).backgroundColor))b=b.parentElement;
const c=getComputedStyle(p),x=L(c.color),y=L(b?getComputedStyle(b).backgroundColor:'rgb(255,255,255)'),r=document.createRange();r.selectNodeContents(n);const q=r.getBoundingClientRect();
out.push({t,pt:parseFloat(c.fontSize)/1.5,cr:(Math.max(x,y)+.05)/(Math.min(x,y)+.05),foot:!!p.closest('.ft'),h1:p.tagName=='H1',right:q.right,bottom:q.bottom})}return out}"""

def questions(s):
    return [i if isinstance(i, str) else i[0] for i in s.get('items', [])] if s['k'] in ('q', 'qa', 'race') else []

def check(pg, slides):
    bad, sizes, ratios = [], [], []
    for n, (s, h) in enumerate(zip(SPEC['slides'], slides), 1):
        if len(s.get('items', [])) > LIMITS[s['k']]: bad.append(f'{n}: more than {LIMITS[s["k"]]} items')
        pg.set_content(h); pg.evaluate('document.fonts.ready')
        for m in pg.evaluate(MEASURE):
            if m['foot']: continue
            sizes.append(m['pt']); ratios.append(m['cr'])
            if m['h1'] and s['k'] != 'cover' and not 40 <= m['pt'] <= 48: bad.append(f'{n}: heading {m["pt"]} pt')
            if m['pt'] < 28: bad.append(f'{n}: {m["pt"]} pt: {m["t"]}')
            if m['cr'] < 7: bad.append(f'{n}: contrast {m["cr"]:.1f}: {m["t"]}')
            if m['right'] > 1392 or (m['bottom'] > 752 and s['k'] != 'cover'): bad.append(f'{n}: runs out of the slide ({m["right"]:.0f}, {m["bottom"]:.0f}): {m["t"]}')
    seen = {}
    for n, s in enumerate(SPEC['slides'], 1):
        for q in questions(s):
            k = re.sub(r'\W+', ' ', q.lower()).strip()
            if k in seen: bad.append(f'{n}: same question as slide {seen[k]}: {q}')
            seen[k] = n
    if bad: raise SystemExit('Not built:\n' + '\n'.join(bad))
    print(f'{len(slides)} slides, {len(seen)} different questions, smallest text {min(sizes):g} pt, lowest contrast {min(ratios):.1f}:1')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None)
    pg = b.new_page(viewport={'width': 1440, 'height': 810}, device_scale_factor=4 / 3)
    S = [slide(s, n) for n, s in enumerate(SPEC['slides'], 1)]
    check(pg, S)
    ifrender.FIT = 760      # checked above: nothing may shrink to fit
    n, steps, v = ifrender.render(pg, S, OUT, SPEC['id'])
    b.close()
def lines(s):
    """[click that shows it, text] for each line, so a phone can show the slide as large text under the picture"""
    k, out = s['k'], [[0, s['h']]] + ([[0, s['do']]] if s.get('do') else [])
    for i, x in enumerate(s.get('items', [])):
        if k == 'q': out.append([i, x])
        elif k in ('qa', 'race', 'pair'): out += [[0, x[0]], [i + 1, x[1]]]
        elif k == 'word': out += [[0, x[0]], [i + 1, x[1]], [i + 1, x[2].replace('*', '')]]
        elif k == 'study': out.append([0, x[0] + ': ' + x[1]])
        else: out.append([i + 1 if s.get('hide') else 0, x])
    return out + [[0, t] for _, t in s.get('pics', [])]
def words(s):
    return ' '.join(x for x in [s['h'], s.get('do', ''), *[' '.join(i) if isinstance(i, list) else i for i in s.get('items', [])], *[t for _, t in s.get('pics', [])]] if x).replace('*', '')
json.dump({'id': SPEC['id'], 'v': v, 'n': n, 'steps': json.load(open(os.path.join(OUT, 'steps.json'))), 'text': [words(s) for s in SPEC['slides']], 'lines': [lines(s) for s in SPEC['slides']]}, open(os.path.join(OUT, 'deck.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
os.remove(os.path.join(OUT, 'steps.json'))
print(n, 'slides', steps, 'clicks', v)
