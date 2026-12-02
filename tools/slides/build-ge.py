#!/usr/bin/env python3
"""IF Classroom slides for IF's own General English courses, in the light IF style (director, 2 Dec 2026):
ivory pages, navy and gold accents, Source Serif 4 headings and Source Sans 3 text, business-school look.

    python3 tools/slides/build-ge.py ge-b1            (all 24 decks of General English B1)
    python3 tools/slides/build-ge.py ge-b1 1a 3c      (only these decks)

Reads the course the way the IF App does (app/courses/*.js via ge-data.cjs), so slides and app always match.
Each unit makes three decks: A words, B grammar, C reading + listening + unit review. The reading and the listening
carry a QR code to their audio page (intellectfirst.com/listen/<deck>-<slide>/), and the lines to record go to
tools/listen/ef-scripts.json (then tools/listen/make-audio.py and tools/build-listen.py).
Writes lessons/<deck>/N.webp (1920 x 1080) and updates lessons/index.json (slides, size, version).
Needs: playwright (chromium), qrcode, Pillow, and the Source Serif 4 / Source Sans 3 fonts installed.
"""
import json, os, sys, re, html, hashlib, subprocess, io, random, base64
import qrcode, qrcode.image.svg
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CID = sys.argv[1]
ONLY = set(sys.argv[2:])
C = json.loads(subprocess.run(['node', '-e', "process.stdout.write(JSON.stringify(require('./tools/slides/ge-data.cjs')(process.argv[1])))", CID], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
LEVEL = C['level']
COURSE = 'General English ' + LEVEL
e = html.escape
SHIELD = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(ROOT, 'brand/if-shield-3d-180.webp'), 'rb').read()).decode()

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1440px;height:810px;overflow:hidden}
body{background:#F7F6F2;color:#0B1930;font-family:'Source Sans 3',sans-serif;font-size:30px;line-height:1.38;-webkit-font-smoothing:antialiased}
.s{position:relative;width:1440px;height:810px;padding:64px 96px 0 96px}
.s:before{content:'';position:absolute;left:0;top:0;right:0;height:10px;background:#0B1930}
.s:after{content:'';position:absolute;left:0;top:10px;right:0;height:2px;background:#C8A55B}
.eb{font-size:15px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#9A7B3C}
h1{font-family:'Source Serif 4',serif;font-weight:600;font-size:54px;line-height:1.08;letter-spacing:-.01em;margin-top:8px;color:#0B1930}
h1 em{font-style:italic;font-weight:400}
.lead{font-size:30px;color:#4A5568;margin-top:14px;max-width:1100px}
.ft{position:absolute;left:96px;right:96px;bottom:28px;display:flex;align-items:center;gap:12px;font-size:15px;color:#6B7385;letter-spacing:.02em}
.ft img{width:26px;height:26px}
.ft b{color:#0B1930;font-weight:600}
.ft .n{margin-left:auto;font-family:'Source Serif 4',serif;font-size:18px;color:#0B1930}
.body{margin-top:34px}
.card{background:#fff;border:1px solid #E3E0D8;padding:26px 30px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:26px}
.word{border-top:4px solid #0B1930;padding:28px 32px 24px;height:520px;display:flex;flex-direction:column}
.word .w{font-family:'Source Serif 4',serif;font-size:56px;font-weight:600;line-height:1.05}
.word .p{font-style:italic;color:#9A7B3C;font-size:21px;margin-top:6px}
.word .d{font-size:30px;margin-top:22px;line-height:1.35}
.word .x{font-family:'Source Serif 4',serif;font-style:italic;font-size:27px;color:#33415C;margin-top:22px;padding-left:18px;border-left:3px solid #C8A55B}
.word .x b{font-style:normal;font-weight:600;color:#0B1930}
.word .ru{margin-top:auto;font-size:19px;color:#8A90A0}
ol.q{list-style:none;counter-reset:q}
ol.q>li{counter-increment:q;position:relative;padding-left:60px;margin:0 0 22px;font-size:33px}
ol.q>li:before{content:counter(q);position:absolute;left:0;top:3px;width:38px;height:38px;border:1.5px solid #0B1930;border-radius:50%;font-size:17px;font-weight:700;display:flex;align-items:center;justify-content:center}
ol.q.sm>li{margin-bottom:16px;font-size:29px}
ol.q.xs>li{margin-bottom:12px;font-size:25px}
.gap{display:inline-block;min-width:140px;border-bottom:2px solid #0B1930;margin:0 4px}
.ans{color:#1F5C3A;font-weight:700;background:#E8F1EA;padding:0 8px}
.opts{display:block;font-size:.86em;color:#4A5568;margin-top:3px}
.opts span{margin-right:26px;white-space:nowrap}
.opts i{font-style:normal;font-weight:700;color:#9A7B3C;margin-right:6px}
.chip{display:inline-block;border:1.5px solid #203650;padding:3px 14px;margin:0 8px 8px 0;font-size:.9em;background:#fff}
.chips{margin-top:4px}
.bank{display:flex;flex-wrap:wrap;gap:0;margin-bottom:20px}
.bank .chip{font-weight:600}
.cols{display:grid;grid-template-columns:1.25fr 1fr;gap:40px}
.ml li{margin-bottom:14px}
.big{font-family:'Source Serif 4',serif;font-size:50px;line-height:1.2;font-weight:400;max-width:1150px}
.big b{font-weight:600}
.goal{display:flex;gap:22px;align-items:baseline;padding:24px 0;border-bottom:1px solid #E3E0D8;font-size:36px}
.goal i{font-style:normal;font-family:'Source Serif 4',serif;color:#9A7B3C;font-size:26px;width:40px}
.rule{font-size:30px}
.rule p{margin:0 0 16px}
.rule table{border-collapse:collapse;width:100%;margin:10px 0 18px;background:#fff;border:1px solid #E3E0D8}
.rule td{padding:14px 20px;border-bottom:1px solid #E3E0D8;vertical-align:top}
.rule td:first-child{width:32%;color:#4A5568;font-size:.9em;background:#FBFAF7}
.rule b{color:#0B1930;font-weight:700;background:#F1E8D2;padding:0 3px}
.read{font-family:'Source Serif 4',serif;font-size:28px;line-height:1.55;column-gap:56px}
.read p{margin:0 0 16px}
.qr{position:absolute;right:96px;bottom:86px;width:206px;background:#fff;border:1px solid #E3E0D8;padding:14px;text-align:center}
.qr img{width:176px;height:176px;display:block}
.qr b{display:block;font-size:15px;letter-spacing:.14em;text-transform:uppercase;color:#9A7B3C;margin-top:6px}
.qr small{display:block;font-size:13px;color:#6B7385}
.tip{margin-top:26px;font-size:26px;color:#4A5568}
.tip b{color:#0B1930}
.title{padding:0;display:grid;grid-template-columns:520px 1fr}
.title .l{background:#0B1930;color:#fff;padding:70px 60px;display:flex;flex-direction:column;position:relative}
.title .l:after{content:'';position:absolute;right:0;top:0;bottom:0;width:6px;background:#C8A55B}
.title .l img{width:92px;height:92px}
.title .l .nm{font-family:'Source Serif 4',serif;font-size:30px;margin-top:22px}
.title .l .sm{font-size:15px;letter-spacing:.22em;text-transform:uppercase;color:#C8A55B;margin-top:6px}
.title .l .bt{margin-top:auto;font-size:18px;color:#C9D1DE;line-height:1.5}
.title .r{padding:150px 90px 0 80px}
.title .r h1{font-size:84px;margin-top:18px}
.title .r .sub{font-family:'Source Serif 4',serif;font-style:italic;font-size:34px;color:#33415C;margin-top:18px}
.title .r .rl{width:90px;height:3px;background:#C8A55B;margin-top:40px}
.title .r .wh{margin-top:24px;font-size:22px;color:#4A5568}
.title.s:before,.title.s:after{display:none}
.script{font-size:22px}
.lines li{margin-bottom:8px}
.done li{list-style:none;padding:20px 0;border-bottom:1px solid #E3E0D8;font-size:34px;display:flex;gap:18px}
.done li i{font-style:normal;color:#1F5C3A;font-weight:700}
.hw{margin-top:34px;background:#0B1930;color:#fff;padding:24px 30px;font-size:28px}
.hw b{color:#C8A55B;font-weight:600}
"""

def page(inner, cls=''):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s {cls}">{inner}</div></body></html>'

def foot(unit, n):
    return f'<div class="ft"><img src="{SHIELD}"><b>IF Academy</b><span>· {COURSE} · Unit {e(unit)}</span><span class="n">{n}</span></div>'

def head(eb, title, lead=''):
    return f'<div class="eb">{e(eb)}</div><h1>{title}</h1>' + (f'<p class="lead">{lead}</p>' if lead else '')

def qr_data(url):
    buf = io.BytesIO(); qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=1).save(buf)
    return 'data:image/svg+xml;base64,' + base64.b64encode(buf.getvalue()).decode()

def mark(sentence, word):
    """the word in bold inside its example (also its -s/-ed/-ing forms)"""
    stem = re.escape(word.split(' / ')[0].split()[0][:max(3, len(word.split()[0]) - 1)])
    m = re.search(r'\b' + stem + r'\w*', sentence, re.I)
    if not m: return e(sentence)
    if ' ' in word and word.lower() in sentence.lower():
        i = sentence.lower().index(word.lower()); return e(sentence[:i]) + '<b>' + e(sentence[i:i + len(word)]) + '</b>' + e(sentence[i + len(word):])
    return e(sentence[:m.start()]) + '<b>' + e(m.group()) + '</b>' + e(sentence[m.end():])

def rnd(seed):
    return random.Random(int(hashlib.md5(seed.encode()).hexdigest()[:8], 16))

def gapq(q, fill=None):
    if '___' not in q: return e(q) + (f' <span class="ans">{e(fill)}</span>' if fill else '')
    a, b = q.split('___', 1)
    return e(a) + (f'<span class="ans">{e(fill)}</span>' if fill else '<span class="gap"></span>') + e(b)

def ex_item(x, seed, answer=False):
    t = x.get('t')
    if t == 'gap':
        return gapq(x['q'], x['a'][0] if answer else None)
    if t == 'mc':
        if answer:
            o = x['o'][x['a']]
            return gapq(x['q'], o) if '___' in x['q'] else e(x['q']) + f' <span class="ans">{e(o)}</span>'
        return gapq(x['q']) + '<span class="opts">' + ''.join(f'<span><i>{"abc"[i]}</i>{e(o)}</span>' for i, o in enumerate(x['o'])) + '</span>'
    if t == 'tf':
        return e(x['q']) + (f' <span class="ans">{"True" if x["a"] else "False"}</span>' if answer else ' <span class="opts"><span><i>T</i>True</span><span><i>F</i>False</span></span>')
    if t == 'order':
        if answer: return f'<span class="ans">{e(x["a"])}</span>'
        ws = re.sub(r'[.?!]$', '', x['a']).split(); r = rnd(seed); sh = ws[:]
        for _ in range(5):
            r.shuffle(sh)
            if sh != ws: break
        return 'Put in order: <span class="chips">' + ''.join(f'<span class="chip">{e(w)}</span>' for w in sh) + '</span>'
    if t == 'match':
        if answer: return ' · '.join(f'<b>{e(a)}</b> = {e(b)}' for a, b in x['p'])
        ps = x['p']; r = rnd(seed); rs = [b for _, b in ps]; r.shuffle(rs)
        return 'Match: ' + ' · '.join(f'<b>{e(a)}</b>' for a, _ in ps) + '<span class="opts">' + ''.join(f'<span><i>{"abcdef"[i]}</i>{e(b)}</span>' for i, b in enumerate(rs)) + '</span>'
    return e(x.get('q', ''))

def ex_list(exs, seed, answer=False):
    n = len(exs); long = sum(len(json.dumps(x)) for x in exs)
    cls = 'q xs' if long > 1100 or n > 6 else 'q sm' if long > 650 else 'q'
    return f'<ol class="{cls}">' + ''.join(f'<li>{ex_item(x, seed + str(i), answer)}</li>' for i, x in enumerate(exs)) + '</ol>'

def split_ex(exs, size=5):
    out, cur, ln = [], [], 0
    for x in exs:
        l = len(json.dumps(x))
        if cur and (len(cur) >= size or ln + l > 950): out.append(cur); cur, ln = [], 0
        cur.append(x); ln += l
    if cur: out.append(cur)
    if len(out) > 1 and len(out[-1]) == 1 and len(out[-2]) < 6: last = out.pop(); out[-1] += last   # no slide with a single question
    return out

def paras(text):
    return [p.replace('\n', ' ').strip() for p in re.split(r'\n\s*\n', text) if p.strip()]

def sentences(text):
    out = []
    for p in paras(text):
        out += [s.strip() for s in re.findall(r'[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$', p) if s.strip()]
    return out

SCRIPTS = []   # audio lines for tools/listen/ef-scripts.json

def decks_for(ui, u):
    n = ui + 1; L = {l['type']: l for l in u['lessons']}
    V, G, R, LI, K = L.get('vocab'), L.get('grammar'), L.get('reading'), L.get('listen'), L.get('check')
    words = V['words'] if V else []
    out = {}
    tsub = lambda kind, sub: f'<div class="l"><img src="{SHIELD}"><div class="nm">IF Academy</div><div class="sm">Kostanay</div><div class="bt">{COURSE}<br>Unit {n} · {kind}</div></div><div class="r"><div class="eb">Unit {n} · {kind}</div><h1>{e(u["title"])}</h1><div class="sub">{e(sub)}</div><div class="rl"></div><div class="wh">IF Classroom · original IF material</div></div>'
    hw = lambda what: f'<div class="hw"><b>Homework</b> &nbsp;IF App → {COURSE} → Unit {n} → {e(what)}</div>'

    # A: words
    if V:
        k = f'{n}A'; S = []
        S.append(page(tsub('Lesson A · Words', V['title']), 'title'))
        S.append(page(head('Warm-up · pairs', f'Talk about <em>{e(u.get("topic", u["title"]).lower())}</em>') + f'<div class="body"><p class="big">What do you already know about <b>{e(u.get("topic", u["title"]).lower())}</b>? Tell your partner three things.</p></div>'))
        S.append(page(head('Today', 'By the end of the lesson you can…') + '<div class="body">' + ''.join(f'<div class="goal"><i>0{i + 1}</i>{g}</div>' for i, g in enumerate([f'use <b>{len(words)} new words</b> about {e(u.get("topic", u["title"]).lower())}', 'complete sentences with them', 'talk about your own life with them'])) + '</div>'))
        for i in range(0, len(words), 2):
            pair = words[i:i + 2]
            S.append(page(head(f'New words · {i + 1}–{i + len(pair)} of {len(words)}', 'New words') + '<div class="body grid2">' + ''.join(
                f'<div class="card word"><div class="w">{e(w["w"])}</div><div class="p">{e(w["p"])}</div><div class="d">{e(w["d"])}</div><div class="x">“{mark(w["e"], w["w"])}”</div><div class="ru">{e(w.get("ru", ""))}</div></div>' for w in pair) + '</div>'))
        m = words[:6]; r = rnd(k); lets = list(range(len(m))); r.shuffle(lets)
        S.append(page(head('Practice 1', 'Match the words and meanings') + '<div class="body cols"><ol class="q sm">' + ''.join(f'<li>{e(w["d"])}</li>' for w in m) + '</ol><div>' + ''.join(f'<div class="chip" style="display:block;margin-bottom:14px;font-size:30px;padding:6px 18px"><b style="color:#9A7B3C;margin-right:10px">{"abcdef"[j]}</b>{e(m[lets[j]]["w"])}</div>' for j in range(len(m))) + '</div></div>'))
        S.append(page(head('Practice 1 · answers', 'Answers') + '<div class="body"><ol class="q sm">' + ''.join(f'<li><span class="ans">{"abcdef"[lets.index(i)]} · {e(w["w"])}</span> — {e(w["d"])}</li>' for i, w in enumerate(m)) + '</ol></div>'))
        c = words[-6:]
        def blank(w):
            s = mark(w['e'], w['w']); return re.sub(r'<b>.*?</b>', '<span class="gap"></span>', s, count=1)
        def filled(w):
            return mark(w['e'], w['w']).replace('<b>', '<span class="ans">').replace('</b>', '</span>')
        bank = sorted(w['w'] for w in c)
        S.append(page(head('Practice 2', 'Complete the sentences') + '<div class="body"><div class="bank">' + ''.join(f'<span class="chip">{e(b)}</span>' for b in bank) + '</div><ol class="q sm">' + ''.join(f'<li>{blank(w)}</li>' for w in c) + '</ol></div>'))
        S.append(page(head('Practice 2 · answers', 'Answers') + '<div class="body"><ol class="q sm">' + ''.join(f'<li>{filled(w)}</li>' for w in c) + '</ol></div>'))
        pick = [w['w'] for w in rnd(k + 's').sample(words, min(4, len(words)))]
        S.append(page(head('Speaking · pairs', 'Your turn') + '<div class="body"><p class="lead" style="margin-top:0">Make true sentences about you with these words. Your partner asks one more question.</p><div class="bank" style="margin-top:26px">' + ''.join(f'<span class="chip" style="font-size:30px;padding:8px 22px">{e(w)}</span>' for w in pick) + f'</div><p class="tip"><b>Example</b> &nbsp;“{e(words[0]["e"])}”</p></div>'))
        S.append(page(head('Game · two teams', 'Word race') + '<div class="body"><div class="goal"><i>01</i>The teacher reads a meaning.</div><div class="goal"><i>02</i>The first team to say the word wins a point.</div><div class="goal"><i>03</i>Bonus point: use it in a sentence.</div><p class="tip">' + ' · '.join(e(w['w']) for w in words) + '</p></div>'))
        S.append(page(head('Wrap-up', 'Well done') + f'<div class="body"><ul class="done"><li><i>✓</i>I know {len(words)} new words about {e(u.get("topic", u["title"]).lower())}</li><li><i>✓</i>I can use them in sentences</li></ul>' + hw(V['title']) + '</div>'))
        out[k] = (V['title'], S)

    # B: grammar
    if G:
        k = f'{n}B'; S = []
        S.append(page(tsub('Lesson B · Grammar', G['title']), 'title'))
        S.append(page(head('Grammar', e(G['title'])) + f'<div class="body rule">{G["rule"]}</div>'))
        for j, part in enumerate(split_ex(G['ex'])):
            S.append(page(head(f'Practice {j + 1}', 'Your turn') + '<div class="body">' + ex_list(part, k + str(j)) + '</div>'))
            S.append(page(head(f'Practice {j + 1} · answers', 'Answers') + '<div class="body">' + ex_list(part, k + str(j), True) + '</div>'))
        S.append(page(head('Speaking · pairs', 'Use it') + f'<div class="body"><p class="big">Ask your partner three questions with <b>{e(G["title"].split(":")[0].lower())}</b>. Answer with full sentences.</p></div>'))
        S.append(page(head('Wrap-up', 'Well done') + f'<div class="body"><ul class="done"><li><i>✓</i>I can use {e(G["title"].split(":")[0].lower())}</li><li><i>✓</i>I can ask and answer questions with it</li></ul>' + hw(G['title']) + '</div>'))
        out[k] = (G['title'], S)

    # C: reading, listening and unit review
    if R or LI or K:
        k = f'{n}C'; S = []; deck = f'{CID}-{n}c'
        S.append(page(tsub('Lesson C · Read, listen & review', R['title'] if R else u['title']), 'title'))
        if R:
            pw = ([w['w'] for w in words if w['w'].split()[0][:5].lower() in R['text'].lower()] + [w['w'] for w in words])[:3]; pw = list(dict.fromkeys(pw))
            S.append(page(head('Before you read', 'Predict') + f'<div class="body"><p class="lead" style="margin-top:0">The text is called <b>“{e(R["title"])}”</b>. What do you think it is about? Use these words.</p><div class="bank" style="margin-top:24px">' + ''.join(f'<span class="chip" style="font-size:30px;padding:8px 22px">{e(w)}</span>' for w in pw) + '</div></div>'))
            ps, pages, cur = paras(R['text']), [], []
            for p in ps:
                if cur and sum(len(x) for x in cur) + len(p) > 640: pages.append(cur); cur = []
                cur.append(p)
            if cur: pages.append(cur)
            first = len(S) + 1; lid = f'{deck}-{first}'; url = f'https://intellectfirst.com/listen/{lid}/'
            SCRIPTS.append({'deck': deck, 'slide': first, 'kind': 'reading', 'situation': f'Read along: “{R["title"]}”', 'listen_for': '', 'speakers': {'L': 'Reader'}, 'voices': {'L': 'af'}, 'lines': [['L', s] for s in sentences(R['text'])]})
            for j, pg in enumerate(pages):
                q = f'<div class="qr"><img src="{qr_data(url)}"><b>Listen</b><small>scan to play</small></div>' if j == 0 else ''
                S.append(page(head(f'Reading · {j + 1} of {len(pages)}', e(R['title'])) + f'<div class="body read" style="max-width:{960 if q else 1250}px">' + ''.join(f'<p>{e(p)}</p>' for p in pg) + '</div>' + q))
            for j, part in enumerate(split_ex(R['ex'])):
                S.append(page(head('Reading', 'Check your understanding') + '<div class="body">' + ex_list(part, k + 'r' + str(j)) + '</div>'))
                S.append(page(head('Reading · answers', 'Answers') + '<div class="body">' + ex_list(part, k + 'r' + str(j), True) + '</div>'))
        if LI:
            first = len(S) + 1; lid = f'{deck}-{first}'; url = f'https://intellectfirst.com/listen/{lid}/'
            sp = {}; lines = []
            for ln in LI['script']:
                key = sp.setdefault(ln['s'], 'ABCDEFG'[len(sp)])
                lines.append([key, ln['t']])
            voices = {}
            for ln in LI['script']: voices[sp[ln['s']]] = 'af' if ln['g'] == 'f' else 'am'
            SCRIPTS.append({'deck': deck, 'slide': first, 'kind': 'listening', 'situation': LI.get('intro', ''), 'listen_for': ' '.join(x['q'] for x in LI['ex'][:2] if x.get('q')), 'speakers': {v: k2 for k2, v in sp.items()}, 'voices': voices, 'lines': lines})
            S.append(page(head('Listening', e(LI['title'])) + f'<div class="body" style="max-width:900px"><p class="big" style="font-size:40px">{e(LI.get("intro", ""))}</p><p class="tip">Listen once for the main idea, then answer the questions. <b>Speakers:</b> {e(", ".join(sp))}</p></div><div class="qr" style="bottom:140px;width:260px"><img src="{qr_data(url)}" style="width:230px;height:230px"><b>Listen</b><small>{e(url.replace("https://", ""))}</small></div>'))
            for j, part in enumerate(split_ex(LI['ex'])):
                S.append(page(head('Listening', 'Listen and answer') + '<div class="body">' + ex_list(part, k + 'l' + str(j)) + '</div>'))
                S.append(page(head('Listening · answers', 'Answers') + '<div class="body">' + ex_list(part, k + 'l' + str(j), True) + '</div>'))
        S.append(page(head('Speaking · pairs or groups', "Let's talk") + '<div class="body"><ol class="q">' + ''.join(f'<li>{q}</li>' for q in ([f'What did you think of “{e(R["title"])}”?'] if R else []) + ['Has anything like this happened to you or someone you know?', 'Use three words from this unit to talk about yourself.', f'Ask your partner a question with today’s grammar ({e(G["title"].split(":")[0].lower())}).' if G else 'Ask your partner one more question.']) + '</ol></div>'))
        if K:
            for j, part in enumerate(split_ex(K['ex'])):
                S.append(page(head('Unit review', 'Unit review') + '<div class="body">' + ex_list(part, k + 'k' + str(j)) + '</div>'))
                S.append(page(head('Unit review · answers', 'Answers') + '<div class="body">' + ex_list(part, k + 'k' + str(j), True) + '</div>'))
        S.append(page(head('Can do', f'Unit {n} complete') + f'<div class="body"><ul class="done"><li><i>✓</i>I know the words of the unit</li>' + (f'<li><i>✓</i>I can use {e(G["title"].split(":")[0].lower())}</li>' if G else '') + (f'<li><i>✓</i>I can read and talk about “{e(R["title"])}”</li>' if R else '') + (f'<li><i>✓</i>I can follow “{e(LI["title"])}”</li>' if LI else '') + '</ul>' + hw('Reading, Listening and Unit check') + '</div>'))
        out[k] = ((R or LI or K)['title'], S)
    return out

def main():
    idxp = os.path.join(ROOT, 'lessons/index.json'); IDX = json.load(open(idxp))
    byid = {d['id']: d for d in IDX['decks']}
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 810}, device_scale_factor=4 / 3)
        for ui, u in enumerate(C['units']):
            for k, (title, slides) in decks_for(ui, u).items():
                did = f'{CID}-{k.lower()}'
                if ONLY and k.lower() not in ONLY: continue
                d = os.path.join(ROOT, 'lessons', did); os.makedirs(d, exist_ok=True)
                for f in os.listdir(d):
                    if re.match(r'\d+(-\d+)?\.(webp|bin)$|steps\.json$', f): os.remove(os.path.join(d, f))
                h = hashlib.md5()
                for i, s in enumerate(slides, 1):
                    s = s.replace('class="ft"', 'class="ft"', 1)
                    s = s.replace('</div></body>', foot(k, i) + '</div></body>') if 'class="s title' not in s else s
                    pg.set_content(s); pg.evaluate('document.fonts.ready')
                    low = pg.evaluate("Math.max(...[...document.querySelectorAll('.body, .body *')].map(x => x.getBoundingClientRect().bottom), 0)")
                    if low > 728:   # too much on the slide: shrink the text until it clears the footer
                        for z in (0.92, 0.85, 0.78, 0.72):
                            pg.evaluate(f"document.querySelector('.body').style.zoom = {z}")
                            low = pg.evaluate("Math.max(...[...document.querySelectorAll('.body, .body *')].map(x => x.getBoundingClientRect().bottom), 0)")
                            if low <= 728: break
                        print('  fit', did, i, round(low), flush=True)
                    png = pg.screenshot(type='png')
                    im = Image.open(io.BytesIO(png)).convert('RGB'); bio = io.BytesIO(); im.save(bio, 'WEBP', quality=88, method=6)
                    open(os.path.join(d, f'{i}.webp'), 'wb').write(bio.getvalue()); h.update(bio.getvalue())
                    if os.environ.get('HTML'): open(os.path.join('/tmp', f'{did}-{i}.html'), 'w').write(s)
                ut = f'{k}'
                full = f'{u["title"]} — {title}'
                rec = byid.get(did)
                if not rec:
                    rec = {'id': did, 'book': 'b-' + CID, 'unit': ut, 'title': full}; IDX['decks'].append(rec); byid[did] = rec
                rec.update({'unit': ut, 'title': full, 'slides': len(slides), 'w': 1920, 'h': 1080, 'v': h.hexdigest()[:8], 'steps': 0, 'plain': True})
                print(did, len(slides), 'slides', flush=True)
        b.close()
    json.dump(IDX, open(idxp, 'w'), ensure_ascii=False, separators=(',', ':'))
    # the audio lines for the readings and listenings (recorded by tools/listen/make-audio.py)
    sp = os.path.join(ROOT, 'tools/listen/ef-scripts.json'); EF = json.load(open(sp))
    decks = {x['deck'] for x in SCRIPTS}
    EF = [x for x in EF if x['deck'] not in decks] + SCRIPTS
    json.dump(EF, open(sp, 'w'), ensure_ascii=False, indent=1)
    print(len(SCRIPTS), 'audio scripts')

main()
