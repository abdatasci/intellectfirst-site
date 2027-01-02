#!/usr/bin/env python3
"""IF Classroom slides for IF's own General English courses, built like the English File decks (director, 3 Dec 2026):
a 90-minute lesson in three parts (Before you start · Practice · Wrap-up) with part dividers, a header with minutes and
mode chips, and click animations (answers, words and lines appear on click). Light IF style: ivory, navy and gold,
Source Serif 4 / Source Sans 3.

    python3 tools/slides/build-ge.py ge-b1            (all decks of General English B1)
    python3 tools/slides/build-ge.py ge-b1 1a 3c      (only these decks)

Reads the course the way the IF App does (app/courses/*.js via ge-data.cjs). Each unit makes three decks:
A words, B grammar, C reading + listening + unit review. Reading and listening carry a QR code to their audio page
(intellectfirst.com/listen/<deck>-<slide>/); the lines go to tools/listen/ef-scripts.json.
Writes lessons/<deck>/ (N.webp, N-k.webp click patches, steps.json; 1920 x 1080) and updates lessons/index.json.
"""
import json, os, sys, re, html, hashlib, subprocess, io, random, base64, shutil, tempfile
import qrcode, qrcode.image.svg
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ifrender import render

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CID = sys.argv[1]
PATCH = '--listening' in sys.argv   # only change the slides of the real listening (30 Dec 2026); every other slide stays as it is
ONLY = set(a for a in sys.argv[2:] if not a.startswith('--'))
C = json.loads(subprocess.run(['node', '-e', "process.stdout.write(JSON.stringify(require('./tools/slides/ge-data.cjs')(process.argv[1])))", CID], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
LEVEL = C['level']
COURSE = 'General English ' + LEVEL
e = html.escape
SHIELD = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(ROOT, 'brand/if-shield-3d-180.webp'), 'rb').read()).decode()
CSS = open(os.path.join(ROOT, 'tools/slides/ifslide_css.txt')).read() + """
.hd{display:flex;align-items:flex-start;gap:24px}
.hd .t{flex:1;min-width:0}
.hd .chips{display:flex;gap:8px;align-items:center;padding-top:4px}
.hd .chips span{font-size:14px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:6px 12px;border-radius:999px;border:1.5px solid #0B1930;color:#0B1930;background:#fff}
.hd .chips span.g{background:#C8A55B;border-color:#C8A55B;color:#0B1930}
.hd .chips img{width:46px;height:46px;margin-left:6px}
.instr{font-size:22px;color:#4A5568;margin-top:8px}
.rule2{height:3px;width:120px;background:#C8A55B;margin-top:16px}
.s.part{padding:0;background:#F7F6F2}
.s.part:before,.s.part:after{display:none}
.part .num{position:absolute;left:110px;top:210px;font-family:'Source Serif 4',serif;font-weight:600;font-size:300px;line-height:1;color:#0B1930}
.part .txt{position:absolute;left:400px;top:270px;right:120px}
.part .txt .eb{font-size:17px}
.part .txt h1{font-size:76px;margin-top:10px}
.part .txt p{font-size:26px;color:#4A5568;margin-top:14px}
.part .dots{display:flex;gap:10px;margin-top:30px}
.part .dots span{font-size:17px;font-weight:700;padding:9px 18px;border-radius:999px;background:#0B1930;color:#fff}
.part .bar{position:absolute;left:0;right:0;bottom:0;height:14px;background:linear-gradient(90deg,#0B1930 0 70%,#C8A55B 70%)}
.cube{position:absolute;width:120px;height:120px;transform-style:preserve-3d;transform:rotateX(-24deg) rotateY(38deg)}
.cube i{position:absolute;inset:0;border:1px solid rgba(255,255,255,.25)}
.cube i:nth-child(1){transform:translateZ(60px);background:#C8A55B}
.cube i:nth-child(2){transform:rotateY(90deg) translateZ(60px);background:#9A7B3C}
.cube i:nth-child(3){transform:rotateX(90deg) translateZ(60px);background:#E3CC93}
.cube.n i:nth-child(1){background:#203650}.cube.n i:nth-child(2){background:#0B1930}.cube.n i:nth-child(3){background:#3B5378}
.scene{position:absolute;perspective:900px}
.meta{margin-top:30px;display:grid;grid-template-columns:auto 1fr;gap:10px 16px;font-size:20px;color:#33415C}
.meta b{font-size:13px;letter-spacing:.16em;text-transform:uppercase;background:#C8A55B;color:#0B1930;padding:4px 10px;border-radius:999px;align-self:center;justify-self:start}
.wgrid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.wg{background:#fff;border:1px solid #E3E0D8;border-top:4px solid #0B1930;padding:18px 22px;min-height:200px}
.wg .w{font-family:'Source Serif 4',serif;font-size:38px;font-weight:600}
.wg .p{font-style:italic;color:#9A7B3C;font-size:18px}
.wg .d{font-size:23px;margin-top:10px}
.wg .x{font-family:'Source Serif 4',serif;font-style:italic;font-size:21px;color:#33415C;margin-top:8px;padding-left:14px;border-left:3px solid #C8A55B}
.wg .x b{font-style:normal}
.qcard{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.qc{background:#fff;border:1px solid #E3E0D8;border-radius:14px;padding:16px 20px;box-shadow:0 10px 24px -20px rgba(11,25,48,.6);font-size:24px}
.qc .q{font-weight:700;color:#0B1930}
.qc .o{font-size:20px;color:#4A5568;margin-top:6px}
.qc .o i{font-style:normal;font-weight:700;color:#9A7B3C;margin-right:6px}
.qc .n{display:inline-flex;width:34px;height:34px;border-radius:50%;background:#C8A55B;color:#0B1930;font-weight:700;align-items:center;justify-content:center;margin-right:10px;font-size:17px}
.ok{display:inline-block;margin-left:8px;color:#1F5C3A;font-weight:700;background:#E8F1EA;padding:0 8px;border-radius:4px}
.gapk{display:inline-block;min-width:150px;border-bottom:2px solid #0B1930;margin:0 4px;text-align:center;line-height:1.15}
.gapk .ans{background:transparent;padding:0}
.ticks li{list-style:none;padding:18px 0;border-bottom:1px solid #E3E0D8;font-size:32px;display:flex;gap:18px;align-items:center}
.ticks li .bx{width:36px;height:36px;border:2px solid #0B1930;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;flex:none}
.ticks li .bx i{font-style:normal;color:#1F5C3A;font-weight:800;font-size:26px}
"""

CSS += open(os.path.join(ROOT, 'tools/slides/ifslide_dark.css')).read()   # English File look (director, 4 Dec 2026)
CSS += open(os.path.join(ROOT, 'tools/slides/ifslide_light.css')).read()  # light rotating look (director's brief, 12 Dec 2026)
TH = ['magazine', 'notebook', 'journal']; THEME = TH[0]       # one look per unit, in rotation

DN = ['Before you start', 'Practice', 'Wrap-up']

# Listening from real sources (director, 19 and 30 Dec 2026): a deck listed in tools/slides/ge-media.json gets a rights-cleared
# film or podcast in place of the IF script, with a QR code and link ("Scan or click"), its own questions
# and no script slide. lessons/ge-media.json tells the app where the video or podcast slides are (the green play button).
GEM = json.load(open(os.path.join(ROOT, 'tools/slides/ge-media.json'), encoding='utf-8'))
GEM.pop('_note', None)
APPMEDIA = {}
BUILT = set()
TOUCH = {}   # deck: the slides that belong to the real listening
EXTRA = {}   # deck: added slides (lessons/<deck>/x/), for lessons that keep their IF listening
def mlabel(m): return ('Film' if m['type'] == 'video' else 'Podcast') + ' · ' + m['series']
def listen_page(lid):   # a reading or script QR code only where its audio page exists (most were never recorded)
    return os.path.exists(os.path.join(ROOT, 'listen', lid, 'index.html'))
def mqr(url, verb, w=250):
    return (f'<div class="qr" style="bottom:120px;width:{w + 30}px;border:2px solid #C9A227;border-radius:18px"><img src="{qr_data(url)}" style="width:{w}px;height:{w}px">'
            f'<b style="color:#B8741A;text-transform:none;letter-spacing:0;font-size:22px;text-decoration:underline"><span style="display:inline-block;background:#E8892B;color:#fff;border-radius:4px;padding:0 7px;font-size:15px;text-decoration:none;margin-right:6px">▶</span>Scan or click</b>'
            f'<small style="font-size:18px">to {verb}</small></div>')

def pic(name):
    """a picture from media/books/<course>/<name>.webp (made from the prompt pack), as a data URI, or None"""
    f = os.path.join(ROOT, 'media/books', CID, name + '.webp')
    return 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() if os.path.exists(f) else None


def page(inner, cls=''):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s {cls} th-{THEME}">{inner}</div></body></html>'

def foot_fn(unit):
    return lambda n: f'<div class="ft"><b>IF Academy</b><span>· {COURSE} · Unit {e(unit)}</span><span class="lv">{e(LEVEL)} · IF Course</span><span class="fm"><span>Group</span><span>Solo 1-to-1</span><span>Online</span><span>Offline</span></span><span class="n">{n}</span></div>'

def hd(eb, title, instr='', mins=None, mode=None):
    chips = (f'<span>{mins} min</span>' if mins else '') + (f'<span class="g">{e(mode)}</span>' if mode else '')
    return f'<div class="hd"><div class="t"><div class="eb">{e(eb)}</div><h1>{title}</h1>' + (f'<p class="instr">{instr}</p>' if instr else '') + f'<div class="rule2"></div></div><div class="chips">{chips}<img src="{SHIELD}"></div></div>'

def part(n, title, sub, tags):
    pips = ''.join(f'<i class="{"on" if k == n else ""}"></i>' for k in (1, 2, 3))
    return page(f'<div class="num">{n}</div><div class="txt"><div class="eb">Part {n} of 3</div><h1>{e(title)}</h1><p>{e(sub)}</p><div class="dots">' + ''.join(f'<span>{e(t)}</span>' for t in tags) + f'</div><div class="pips">{pips}</div></div>', 'part')

def title_slide(n, kind, unit_t, sub, focus, mins=90):
    cubes = ('<div class="scene" style="right:150px;top:110px"><div class="cube g"><i></i><i></i><i></i></div></div>'
             '<div class="scene" style="right:330px;top:200px;transform:scale(.42)"><div class="cube g"><i></i><i></i><i></i></div></div>'
             '<div class="scene" style="right:110px;top:300px;transform:scale(.62)"><div class="cube b"><i></i><i></i><i></i></div></div>'
             '<div class="scene" style="right:250px;top:470px;transform:scale(1.1)"><div class="cube t"><i></i><i></i><i></i></div></div>'
             '<div class="scene" style="right:90px;top:560px;transform:scale(.55)"><div class="cube g"><i></i><i></i><i></i></div></div>')
    return page(f'{cubes}<div class="sh"><img src="{SHIELD}"></div><div class="tx"><div class="eb">Unit {n} · {e(kind)}</div><h1>{e(unit_t)}</h1><div class="sub">{e(sub)}</div><div class="rl"></div>'
                f'<div class="wh">{mins}-minute lesson · {e(kind.lower())} · online or in class</div>'
                f'<div class="meta"><b>MODULE</b><span>{e(focus)}</span><b>LESSON</b><span>{e(COURSE)} · Unit {n}</span><b>SOURCE</b><span>IF Coursebook {e(LEVEL)} · IF App, Unit {n}</span></div></div>'
                f'<div class="bt">IF ACADEMY · INTELLECT FIRST · KOSTANAY</div>', 'tt')

def qr_data(url):
    buf = io.BytesIO(); qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=1).save(buf)
    return 'data:image/svg+xml;base64,' + base64.b64encode(buf.getvalue()).decode()

def mark(sentence, word):
    stem = re.escape(word.split(' / ')[0].split()[0][:max(3, len(word.split()[0]) - 1)])
    if ' ' in word and word.lower() in sentence.lower():
        i = sentence.lower().index(word.lower()); return e(sentence[:i]) + '<b>' + e(sentence[i:i + len(word)]) + '</b>' + e(sentence[i + len(word):])
    m = re.search(r'\b' + stem + r'\w*', sentence, re.I)
    if not m: return e(sentence)
    return e(sentence[:m.start()]) + '<b>' + e(m.group()) + '</b>' + e(sentence[m.end():])

def rnd(seed):
    return random.Random(int(hashlib.md5(seed.encode()).hexdigest()[:8], 16))

def gapk(q, fill, k):
    if '___' not in q: return e(q) + f' <span class="ok" data-k="{k}">{e(fill)}</span>'
    a, b = q.split('___', 1)
    return e(a) + f'<span class="gapk"><span class="ans" data-k="{k}">{e(fill)}</span></span>' + e(b)

def ex_card(x, seed, k, i):
    """one exercise as a card; its answer appears on click k"""
    t = x.get('t'); n = f'<span class="n">{i}</span>'
    if t == 'gap': return f'<div class="qc"><div class="q">{n}{gapk(x["q"], x["a"][0], k)}</div></div>'
    if t == 'mc':
        o = x['o'][x['a']]
        q = gapk(x['q'], o, k) if '___' in x['q'] else e(x['q']) + f' <span class="ok" data-k="{k}">{e(o)}</span>'
        return f'<div class="qc"><div class="q">{n}{q}</div><div class="o">' + ' '.join(f'<i>{"abc"[j]}</i>{e(v)} &nbsp;' for j, v in enumerate(x['o'])) + '</div></div>'
    if t == 'tf': return f'<div class="qc"><div class="q">{n}{e(x["q"])} <span class="ok" data-k="{k}">{"True" if x["a"] else "False"}</span></div><div class="o"><i>T</i>True &nbsp; <i>F</i>False</div></div>'
    if t == 'order':
        ws = re.sub(r'[.?!]$', '', x['a']).split(); r = rnd(seed); sh = ws[:]
        for _ in range(5):
            r.shuffle(sh)
            if sh != ws: break
        return f'<div class="qc" style="grid-column:1/-1"><div class="q">{n}Put in order:</div><div class="o">' + ''.join(f'<span class="chip">{e(w)}</span>' for w in sh) + f'</div><div class="ok" data-k="{k}" style="margin:8px 0 0">{e(x["a"])}</div></div>'
    if t == 'match':
        ps = x['p']; r = rnd(seed); rs = [b for _, b in ps]; r.shuffle(rs)
        return f'<div class="qc" style="grid-column:1/-1"><div class="q">{n}Match: ' + ' · '.join(e(a) for a, _ in ps) + '</div><div class="o">' + ' '.join(f'<i>{"abcdef"[j]}</i>{e(b)} &nbsp;' for j, b in enumerate(rs)) + f'</div><div class="ok" data-k="{k}" style="margin:8px 0 0">' + ' · '.join(f'{e(a)} = {e(b)}' for a, b in ps) + '</div></div>'
    return f'<div class="qc"><div class="q">{n}{e(x.get("q", ""))}</div></div>'

def ex_slides(eb, title, exs, seed, mins, mode, instr='Do it alone, then check with a partner. Click to reveal each answer.'):
    out = []
    for j in range(0, len(exs), 6):
        part_ = exs[j:j + 6]
        out.append(page(hd(eb, title, instr, mins, mode) + '<div class="body qcard">' + ''.join(ex_card(x, f'{seed}{j + i}', i + 1, j + i + 1) for i, x in enumerate(part_)) + '</div>'))
    return out

def paras(text):
    return [p.replace('\n', ' ').strip() for p in re.split(r'\n\s*\n', text) if p.strip()]

def sentences(text):
    out = []
    for p in paras(text): out += [s.strip() for s in re.findall(r'[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$', p) if s.strip()]
    return out

SCRIPTS = []

def cards(qs, cols=2):
    return f'<div class="body tcards" style="grid-template-columns:repeat({cols},1fr)">' + ''.join(f'<div class="tcard" data-k="{i + 1}"><i>{i + 1}</i>{e(q)}</div>' for i, q in enumerate(qs)) + '</div>'

def goals(items, hw):
    return page(hd('Today', 'Goals check: did you do it?', 'Click to tick each goal. Tell your partner one thing you can say now that you could not say before.', 3, 'Class') +
                '<div class="body"><ul class="ticks">' + ''.join(f'<li><span class="bx"><i data-k="{i + 1}">✓</i></span>{g}</li>' for i, g in enumerate(items)) + '</ul>' + f'<div class="hw" data-k="{len(items) + 1}"><b>Homework</b> &nbsp;{e(hw)}</div></div>')

def decks_for(ui, u):
    global THEME; THEME = TH[ui % 3]
    n = ui + 1; L = {l['type']: l for l in u['lessons']}
    V, G, R, LI, K = L.get('vocab'), L.get('grammar'), L.get('reading'), L.get('listen'), L.get('check')
    words = V['words'] if V else []; topic = u.get('topic', u['title']).lower(); out = {}
    hw = lambda what: f'IF App → {COURSE} → Unit {n} → {what}'

    if V:   # A: words
        k = f'{n}A'; S = [title_slide(n, 'Lesson A · Words', u['title'], V['title'], f'Vocabulary and speaking: {V["title"].lower()}')]
        S.append(part(1, DN[0], 'Warm up and meet the new words.', ['Warm-up', 'Key words']))
        S.append(page(hd('Warm-up', f'Talk about <em>{e(topic)}</em>', 'Ask and answer in pairs. Click for the next question.', 5, 'Pairs') + cards([f'What do you already know about {topic}?', f'What is the best and worst thing about {topic}?', f'Tell your partner a short story about {topic}.', 'Which English words on this topic do you already know?'])))
        for j in range(0, len(words), 4):
            grp = words[j:j + 4]
            S.append(page(hd(f'Key words · {j + 1}–{j + len(grp)} of {len(words)}', 'Guess, reveal, say it', 'Guess the meaning from the word. Click to reveal the meaning and an example. Say it aloud.', 8, 'Vocabulary') + '<div class="body wgrid">' +
                          ''.join(f'<div class="wg"><div class="w">{e(w["w"])}</div><div class="p">{e(w["p"])}</div><div data-k="{i + 1}"><div class="d">{e(w["d"])}</div><div class="x">“{mark(w["e"], w["w"])}”</div></div></div>' for i, w in enumerate(grp)) + '</div>'))
        S.append(part(2, DN[1], 'Use the words in sentences, then about you.', ['Match', 'Complete', 'Speak']))
        m = words[:6]; r = rnd(k); order = list(range(len(m))); r.shuffle(order)
        S.append(page(hd('Vocabulary · match', 'Match the words and meanings', 'Match alone. Click to show each answer.', 6, 'Alone') + '<div class="body cols"><ol class="q sm">' +
                      ''.join(f'<li>{e(w["d"])} <span class="ok" data-k="{i + 1}">{"abcdef"[order.index(i)]} · {e(w["w"])}</span></li>' for i, w in enumerate(m)) + '</ol><div>' +
                      ''.join(f'<div class="chip" style="display:block;margin-bottom:12px;font-size:27px;padding:6px 18px"><b style="color:#9A7B3C;margin-right:10px">{"abcdef"[jj]}</b>{e(m[ii]["w"])}</div>' for jj, ii in enumerate(order)) + '</div></div>'))
        c = words[-6:]
        S.append(page(hd('Vocabulary · practice', 'Complete the sentences', 'Use the word bank. Click: each answer moves into its gap.', 8, 'Pairs') + '<div class="body"><div class="bank">' + ''.join(f'<span class="chip">{e(b)}</span>' for b in sorted(w['w'] for w in c)) + '</div><ol class="q sm">' +
                      ''.join('<li>' + re.sub(r'<b>(.*?)</b>', lambda mm, i=i: f'<span class="gapk"><span class="ans" data-k="{i + 1}">{mm.group(1)}</span></span>', mark(w['e'], w['w']), count=1) + '</li>' for i, w in enumerate(c)) + '</ol></div>'))
        pick = [w['w'] for w in rnd(k + 's').sample(words, min(6, len(words)))]
        S.append(page(hd('Speaking · about you', 'How about you?', 'Make a true sentence with each word. Your partner asks one follow-up question.', 10, 'Pairs') + cards([f'Use “{w}” to talk about your life.' for w in pick])))
        S.append(part(3, DN[2], 'Speak, play and check your goals.', ['Question wall', 'Play & review', 'Goals']))
        S.append(page(hd('Speaking · question wall', f'Question wall: {e(V["title"])}', 'Pick a number. Answer for 30 seconds. The class asks one more question.', 12, 'Class') + cards(['Which word from today is most useful for you? Why?', 'Describe a person you know using two new words.', f'What would you change about {topic} in Kostanay?', 'Tell a story that uses three of the words.', f'Agree or disagree: {topic} is more important now than ten years ago.', 'Teach your partner the hardest word from today.'], 3)))
        # Director, 29 Dec 2026: no "Word race", Alias, Charades or Memory slides. The page keeps its number; tools/slides/play-review.md says how its picture is made.
        S.append(page(hd('Optional', 'Play & review', 'Only if there is time, or at home.', 0, 'Optional') + '<div class="body"></div>'))
        S.append(goals([f'I know {len(words)} new words about {e(topic)}', 'I can use them in sentences', 'I can talk about my own life with them'], hw(V['title'])))
        out[k] = (V['title'], S)

    if G:   # B: grammar
        k = f'{n}B'; gname = G['title'].split(':')[0]
        S = [title_slide(n, 'Lesson B · Grammar', u['title'], G['title'], f'Grammar and speaking: {gname.lower()}')]
        S.append(part(1, DN[0], 'Notice the grammar before the rule.', ['Notice', 'Rule']))
        rows = re.findall(r'<tr>(.*?)</tr>', G['rule'], re.S)
        intro = re.sub(r'<table>.*?</table>', '', G['rule'], flags=re.S)
        table = '<table>' + ''.join(f'<tr data-k="{i + 1}">{r_}</tr>' for i, r_ in enumerate(rows)) + '</table>' if rows else ''
        S.append(page(hd('Grammar · notice', e(G['title']), 'Look at the examples. What do you notice? Click to see each use.', 8, 'Pairs') + f'<div class="body rule">{table}{intro}</div>'))
        S.append(part(2, DN[1], 'Practise, check and use it.', ['Practice', 'Answers', 'Speak']))
        S += ex_slides('Grammar · practice', 'Choose or complete', G['ex'], k, 12, 'Alone')
        S.append(page(hd('Speaking · use it', 'Use it', f'Ask and answer with {e(gname.lower())}. Give full sentences and one detail.', 12, 'Pairs') + cards([f'Ask your partner three questions with {gname.lower()}.', 'Tell your partner about last week using today\'s grammar.', 'Write two true sentences and one false one. Your partner guesses.', 'Correct your partner kindly if they make a mistake.'])))
        S.append(part(3, DN[2], 'Speak more and check your goals.', ['Speaking', 'Goals']))
        S.append(page(hd('Speaking · find someone who', 'Find someone who…', 'Walk around. Ask with today\'s grammar. Write a name and one detail.', 10, 'Class') + cards([f'Find someone who … ({gname.lower()}) — make your own question', 'has a surprising answer', 'agrees with you about something', 'can explain the rule in Russian or Kazakh', 'used the grammar correctly three times', 'asked you the best question'], 3)))
        S.append(goals([f'I can use {e(gname.lower())}', 'I can ask and answer questions with it', 'I can notice it in texts and dialogues'], hw(G['title'])))
        out[k] = (G['title'], S)

    if R or LI or K:   # C: read, listen, review
        k = f'{n}C'; deck = f'{CID}-{n}c'
        S = [title_slide(n, 'Lesson C · Read, listen & review', u['title'], R['title'] if R else u['title'], 'Reading, listening and speaking; unit review')]
        S.append(part(1, DN[0], 'Predict, then read.', ['Predict', 'Read']))
        if R:
            pw = list(dict.fromkeys([w['w'] for w in words if w['w'].split()[0][:5].lower() in R['text'].lower()] + [w['w'] for w in words]))[:3]
            rp = pic(f'u{n}-read')
            S.append(page(hd('Reading · predict', 'Before you read', f'The text is called <b>“{e(R["title"])}”</b>. What is it about? Use the words.', 4, 'Pairs') + (f'<div style="position:absolute;right:96px;bottom:90px;width:620px;height:400px;border-radius:16px;background:url({rp}) center/cover;box-shadow:0 20px 40px -24px rgba(11,25,48,.6)"></div>' if rp else '') + '<div class="body"><div class="bank" style="max-width:600px">' + ''.join(f'<span class="chip" style="font-size:30px;padding:8px 22px" data-k="{i + 1}">{e(w)}</span>' for i, w in enumerate(pw)) + '</div></div>'))
            pages, cur = [], []
            for p in paras(R['text']):
                if cur and sum(len(x) for x in cur) + len(p) > 640: pages.append(cur); cur = []
                cur.append(p)
            if cur: pages.append(cur)
            first = len(S) + 1; lid = f'{deck}-{first}'; url = f'https://intellectfirst.com/listen/{lid}/'
            if listen_page(lid) or deck not in GEM: SCRIPTS.append({'deck': deck, 'slide': first, 'kind': 'reading', 'situation': f'Read along: “{R["title"]}”', 'listen_for': '', 'speakers': {'L': 'Reader'}, 'voices': {'L': 'af'}, 'lines': [['L', s] for s in sentences(R['text'])]})
            for j, pg_ in enumerate(pages):
                q = f'<div class="qr"><img src="{qr_data(url)}"><b>Listen</b><small>scan to play</small></div>' if j == 0 and (listen_page(lid) or deck not in GEM) else ''
                S.append(page(hd(f'Reading · {j + 1} of {len(pages)}', e(R['title']), 'Read and listen. Underline three new words.', 8 if j == 0 else None, 'Alone') + f'<div class="body read" style="max-width:{960 if q else 1250}px">' + ''.join(f'<p>{e(p)}</p>' for p in pg_) + '</div>' + q))
        MX = GEM.get(deck); BUILT.add(deck); MD = MX if MX and not MX.get('extra') else None; dv = len(S) + 1
        S.append(part(2, DN[1], 'Check the text, then ' + ('watch.' if MD and MD['type'] == 'video' else 'listen.'), ['Reading check', 'Video' if MD and MD['type'] == 'video' else 'Podcast', 'Second time'] if MD else ['Reading check', 'Listening', 'Script']))
        if R: S += ex_slides('Reading · check', 'Read and choose', R['ex'], k + 'r', 8, 'Alone')
        def real(MD, S, first):   # the slides of a film or podcast: QR code and link, first time, second time
            vid = MD['type'] == 'video'
            S.append(page(hd('Listening · ' + mlabel(MD), e(MD['title']), ('Watch' if vid else 'Listen') + ' once for the main idea. Scan or click to ' + ('watch.' if vid else 'listen.'), 3, 'Listening') +
                          f'<div class="body" style="max-width:900px"><p class="big" style="font-size:38px">{e(MD["intro"])}</p><p class="tip"><b>Source:</b> {e(MD["src"])}</p></div>' + mqr(MD['url'], 'watch' if vid else 'listen')))
            S += ex_slides('Listening · first time', 'The main idea', MD['gist'], k + 'g', 4, 'Pairs', ('Watch' if vid else 'Listen') + ' once. Choose the best summary, then compare with a partner.')
            S += ex_slides('Listening · second time', ('Watch' if vid else 'Listen') + ' and choose', MD['ex'], k + 'l', 10, 'Alone', ('Watch' if vid else 'Listen') + ' again and answer. Click to reveal each answer.')
            ent = {'title': MD['title'], 'slides': list(range(first, first + len(S)))}
            if vid: ent.update({'yt': MD['yt'], 'src': MD['series'] + ' · YouTube'})
            else: ent.update({'page': MD['url'], **({'mp3': MD['mp3']} if MD.get('ok') else {}), 'src': MD['series'], 'pageT': 'The page of this episode'})
            for f in ('ok', 'cl', 'more'):
                if MD.get(f): ent[f] = MD[f]
            return S, {('video' if vid else 'podcast'): ent}
        if MD:
            new, APPMEDIA[deck] = real(MD, [], len(S) + 1); TOUCH[deck] = [dv] + list(range(len(S) + 1, len(S) + 1 + len(new))); S += new
        elif LI:
            first = len(S) + 1; lid = f'{deck}-{first}'; url = f'https://intellectfirst.com/listen/{lid}/'
            sp = {}; lines = []
            for ln in LI['script']: lines.append([sp.setdefault(ln['s'], 'ABCDEFG'[len(sp)]), ln['t']])
            voices = {sp[ln['s']]: ('af' if ln['g'] == 'f' else 'am') for ln in LI['script']}
            SCRIPTS.append({'deck': deck, 'slide': first, 'kind': 'listening', 'situation': LI.get('intro', ''), 'listen_for': ' '.join(x['q'] for x in LI['ex'][:2] if x.get('q')), 'speakers': {v: k2 for k2, v in sp.items()}, 'voices': voices, 'lines': lines})
            S.append(page(hd('Listening · IF script', e(LI['title']), 'Listen once for the main idea. Scan the code or press 🎧.', 3, 'Listening') + f'<div class="body" style="max-width:900px"><p class="big" style="font-size:40px">{e(LI.get("intro", ""))}</p><p class="tip"><b>Speakers:</b> {e(", ".join(sp))}</p></div>'
                          f'<div class="qr" style="bottom:140px;width:260px"><img src="{qr_data(url)}" style="width:230px;height:230px"><b>Listen</b><small>{e(url.replace("https://", ""))}</small></div>'))
            S += ex_slides('Listening · task', 'Listen and choose', LI['ex'], k + 'l', 8, 'Alone', 'Listen again and answer. Click to reveal each answer.')
            sc = LI['script']
            for j in range(0, len(sc), 9):
                S.append(page(hd('Listening · script', 'Check with the script', 'Click to reveal each line. Underline the words from this unit.', 5, 'Pairs') + '<div class="body dlg">' + ''.join(f'<p data-k="{i + 1}"><b>{e(ln["s"])}</b>{e(ln["t"])}</p>' for i, ln in enumerate(sc[j:j + 9])) + '</div>'))
        if MX and not MD:   # the IF listening stays; the real one follows it as added slides x1, x2 …
            new, APPMEDIA[deck] = real(MX, [], len(S) + 1); EXTRA[deck] = (len(S), new)
        S.append(part(3, DN[2], 'Talk, debate and review the unit.', ['Discussion', 'Debate', 'Unit review']))
        S.append(page(hd('Speaking · discussion', "Let's talk", 'Choose two questions. Ask your partner one follow-up question each time.', 10, 'Pairs') + cards(([f'What did you think of “{R["title"]}”?'] if R else []) + ['Has anything like this happened to you or someone you know?', 'Use three words from this unit to talk about yourself.', f'Ask your partner a question with today’s grammar ({G["title"].split(":")[0].lower()}).' if G else 'Ask your partner one more question.'])))
        S.append(page(hd('Debate · team against team', f'Debate: {e(u["title"])}', '5 minutes to prepare, then one minute per speaker. The class votes.', 12, 'Teams') +
                      cards([f'Team A: {topic} has changed our lives for the better.', f'Team B: {topic} has made life harder.', 'Use: The main advantage is… / The problem is that…', 'Concede: That’s a fair point, but…', 'Vote: which team used more words from the unit?', 'Winner chooses the next topic.'])))
        if K: S += ex_slides('Unit review · quiz', f'Unit {n} review', K['ex'], k + 'k', 10, 'Teams', 'Teams answer. Click to reveal. One point per correct answer.')
        S.append(goals([f'I know the words of Unit {n}', *([f'I can use {e(G["title"].split(":")[0].lower())}'] if G else []), *([f'I can read and talk about “{e(R["title"])}”'] if R else []), *([f'I can follow “{e(MD["title"] if MD else LI["title"])}”'] if (MD or LI) else [])], hw('Reading, Listening and Unit check')))
        if deck in TOUCH: TOUCH[deck].append(len(S))
        out[k] = ((R or LI or K)['title'], S)
    return out

def patch(pg, slides, did, rec, foot):
    """--listening: put only the slides of the real listening into a deck that is already there; the number of slides stays."""
    D = os.path.join(ROOT, 'lessons', did)
    if did in TOUCH:
        old = len([f for f in os.listdir(D) if re.match(r'\d+\.webp$', f)])
        assert old == len(slides), (did, old, len(slides))
        st = json.load(open(os.path.join(D, 'steps.json')))
        with tempfile.TemporaryDirectory() as T:
            blank = '<html><body><div class="s"></div></body></html>'
            render(pg, [x if i in TOUCH[did] else blank for i, x in enumerate(slides, 1)], T, did, lambda n: foot(n) if n in TOUCH[did] else '')
            nst = json.load(open(os.path.join(T, 'steps.json')))
            for i in TOUCH[did]:
                for f in os.listdir(D):
                    if re.match(rf'{i}(-\d+)?\.webp$', f): os.remove(os.path.join(D, f))
                for f in os.listdir(T):
                    if re.match(rf'{i}(-\d+)?\.webp$', f): shutil.copyfile(os.path.join(T, f), os.path.join(D, f))
                st.pop(str(i), None)
                if str(i) in nst: st[str(i)] = nst[str(i)]
        json.dump(dict(sorted(st.items(), key=lambda x: int(x[0]))), open(os.path.join(D, 'steps.json'), 'w'), separators=(',', ':'))
        h = hashlib.md5()
        for f in sorted(os.listdir(D)):
            if f.endswith('.webp'): h.update(open(os.path.join(D, f), 'rb').read())
        rec.update({'v': h.hexdigest()[:8], 'steps': sum(map(len, st.values()))})
    if did in EXTRA:
        at, new = EXTRA[did]; base = len([f for f in os.listdir(D) if re.match(r'\d+\.webp$', f)])
        assert base == len(slides), (did, base, len(slides))
        n, nst, v = render(pg, new, os.path.join(D, 'x'), did, lambda i: foot('+' + str(i)))
        old = sum(map(len, json.load(open(os.path.join(D, 'steps.json'))).values()))
        rec.update({'mix': list(range(1, at + 1)) + [f'x{i + 1}' for i in range(n)] + list(range(at + 1, base + 1)), 'xv': v, 'slides': base + n, 'steps': old + nst})
    print(did, rec['slides'], 'slides', rec['steps'], 'clicks', TOUCH.get(did) or 'added after ' + str(EXTRA[did][0]) if did in TOUCH or did in EXTRA else '', flush=True)

def main():
    idxp = os.path.join(ROOT, 'lessons/index.json'); IDX = json.load(open(idxp)); byid = {d['id']: d for d in IDX['decks']}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None); pg = b.new_page(viewport={'width': 1440, 'height': 810}, device_scale_factor=4 / 3)
        for ui, u in enumerate(C['units']):
            for k, (title, slides) in decks_for(ui, u).items():
                did = f'{CID}-{k.lower()}'
                if ONLY and k.lower() not in ONLY: continue
                if PATCH: patch(pg, slides, did, byid[did], foot_fn(k)); continue
                ns, nst, v = render(pg, slides, os.path.join(ROOT, 'lessons', did), did, foot_fn(k))
                rec = byid.get(did)
                if not rec: rec = {'id': did, 'book': 'b-' + CID}; IDX['decks'].append(rec); byid[did] = rec
                rec.update({'unit': k, 'title': f'{u["title"]} — {title}', 'slides': ns, 'w': 1920, 'h': 1080, 'v': v, 'steps': nst, 'plain': True})
                print(did, ns, 'slides', nst, 'clicks', flush=True)
        b.close()
    json.dump(IDX, open(idxp, 'w'), ensure_ascii=False, separators=(',', ':'))
    ap = os.path.join(ROOT, 'lessons/ge-media.json'); AM = json.load(open(ap, encoding='utf-8')) if os.path.exists(ap) else {}
    for dk in BUILT:
        if not PATCH or dk in APPMEDIA: AM.pop(dk, None)
    AM.update(APPMEDIA); json.dump(dict(sorted(AM.items())), open(ap, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    if PATCH: return
    sp = os.path.join(ROOT, 'tools/listen/ef-scripts.json'); EF = json.load(open(sp)); decks = {x['deck'] for x in SCRIPTS} | BUILT
    out, done = [], set()   # keep the file's order: a rebuilt deck's scripts go where its old ones were
    for x in EF:
        if x['deck'] not in decks: out.append(x)
        elif x['deck'] not in done: done.add(x['deck']); out += [y for y in SCRIPTS if y['deck'] == x['deck']]
    out += [y for y in SCRIPTS if y['deck'] not in done]
    open(sp, 'w').write(json.dumps(out, ensure_ascii=False, indent=1))
    print(len(SCRIPTS), 'audio scripts')

main()
