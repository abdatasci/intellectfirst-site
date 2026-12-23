#!/usr/bin/env python3
"""Longer young learners lessons, 60-70 minutes (director, 23 Dec 2026: "the movers and other young learners lessons are too short").

    python3 tools/slides/build-longer.py movers            (all units)
    python3 tools/slides/build-longer.py yl-movers 1 2     (only these units)

Adds IF's own slides (no book text) to decks that already exist: Fun for Starters, Fun for Movers and IF Young Learners.
Content: tools/slides/longer/<course>.txt. Each deck keeps its slides where they are (the book pages stay in the private
store). The new slides go to lessons/<deck>/x/ (N.webp, N-k.webp, steps.json) and the deck gets
  mix: [1, "x1", 4, ...]   the running order: a number = a slide of the deck as built, "xN" = a new slide
  xv:  version of the new slides
in lessons/index-more.json or lessons/index.json (me/app.js mountDeck). d.slides counts the running order.

Content format: "@unit", then one line per field, parts split by "|":
  C chat questions · W emoji word=meaning · A actions (Starters) · G title|pattern|sentences with [right/wrong]
  T story title|sentences · Q T or F:statement(=correction) · D A: line|B: line · O a,b,c,*odd=why (emoji first)
  S emoji caption (4 story pictures) · B box questions · P project title|3 steps|say it like this
"""
import json, os, sys, re, html, random, subprocess, hashlib
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ifrender import render
import ifrender
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CID = sys.argv[1]; ONLY = set(sys.argv[2:]); YL = CID.startswith('yl-'); KID = 'starters' in CID
BOOK = {'starters': 'Fun for Starters', 'movers': 'Fun for Movers', 'yl-starters': 'IF Young Learners: Starters',
        'yl-movers': 'IF Young Learners: Movers', 'yl-flyers': 'IF Young Learners: Flyers'}[CID]
e = html.escape
COL = ['#E8584A', '#23A08F', '#D6A72A', '#7E5BD6', '#3E7BD8', '#F08A35', '#2FA35B', '#D64C8B']
CSS = open(f'{ROOT}/tools/slides/ifkids.css').read() + open(f'{ROOT}/tools/slides/ifkids_light.css').read() + """
.em{font-family:'Noto Color Emoji';font-style:normal;font-weight:400;line-height:1}
.body{height:560px}
.plan{display:grid;grid-template-columns:repeat(5,1fr);gap:26px 22px;margin-top:34px}
.plan div{background:#fff;border-radius:18px;padding:34px 12px 18px;height:250px;text-align:center;border-top:8px solid var(--c);box-shadow:0 14px 28px -18px rgba(19,41,75,.6)}
.plan .em{font-size:76px}.plan b{display:block;font-family:Lora;font-size:27px;margin-top:18px}.plan span{font-size:22px;color:#5A6A85}
.tm{background:#13294B;color:#fff;border-radius:14px;padding:11px 18px;font-weight:700;font-size:17px;white-space:nowrap}
.chat{display:grid;grid-template-columns:1fr 1fr;gap:26px}
.chat .q{min-height:236px;font-size:38px;line-height:1.25}
.w8{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.w8>div{background:#fff;border-radius:18px;height:262px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;box-shadow:0 14px 28px -18px rgba(19,41,75,.6);position:relative}
.w8 .em{font-size:118px}.w8 .w{font-family:Lora;font-weight:700;font-size:33px;text-align:center;line-height:1.05}
.w8 .cv{position:absolute;inset:0;border-radius:18px;background:var(--c);color:#fff;display:flex;align-items:center;justify-content:center;font:700 90px Lora}
.rows{display:flex;flex-direction:column;gap:14px}
.row{display:flex;align-items:center;gap:20px;background:#fff;border:3px solid var(--c);border-radius:16px;padding:10px 22px;min-height:var(--h,80px);font-size:30px;font-weight:600}
.row .n{flex:none;width:46px;height:46px;border-radius:50%;background:var(--c);color:#fff;font-size:21px;display:flex;align-items:center;justify-content:center}
.row .em{font-size:46px}.row .r{margin-left:auto;background:#E6F6EC;color:#1E7A43;border-radius:12px;padding:6px 20px;font-family:Lora;font-weight:700;white-space:nowrap}
.row .r.f{background:#FDEBE8;color:#B23326}
.two{display:grid;grid-template-columns:1fr 1fr;gap:16px 24px}
.sp2{font-size:42px;letter-spacing:.18em;font-family:Lora;font-weight:700}
.act{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.act>div{background:var(--c);color:#fff;border-radius:20px;height:240px;padding:22px;display:flex;align-items:center;justify-content:center;text-align:center;font:700 38px/1.2 Lora;box-shadow:0 8px 0 rgba(19,41,75,.18)}
.gp{background:#13294B;color:#fff;border-radius:18px;padding:20px 32px;font:700 34px/1.3 Lora;margin-bottom:22px}
.opt{display:inline-block;border:2px dashed #9AA6BD;border-radius:10px;padding:0 14px;margin:0 4px;color:#3E5FA8}
.story{display:grid;grid-template-columns:1fr 330px;gap:34px}
.story .tx{background:#fff;border-radius:20px;padding:28px 36px;font-size:38px;line-height:1.45;min-height:500px;box-shadow:0 14px 28px -18px rgba(19,41,75,.6)}
.story .pp{display:flex;flex-direction:column;justify-content:space-around;align-items:center;background:#FFF7DB;border:3px solid #E2BE4E;border-radius:20px;padding:20px}
.story .pp .em{font-size:118px}
.dg{display:flex;flex-direction:column;gap:16px}
.dg div{max-width:1010px;background:#fff;border:3px solid #3E7BD8;border-radius:24px;padding:14px 28px;font-size:32px;font-weight:600;display:flex;gap:18px;align-items:center}
.dg div.b{align-self:flex-end;border-color:#F08A35;background:#FFF7EE}
.dg i{font-style:normal;flex:none;width:48px;height:48px;border-radius:50%;background:#3E7BD8;color:#fff;display:flex;align-items:center;justify-content:center;font-size:24px}.dg .b i{background:#F08A35}
.odd{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.odd>div{background:#fff;border:3px solid var(--c);border-radius:20px;padding:20px;height:262px}
.odd .o4{display:grid;grid-template-columns:repeat(4,1fr);text-align:center}
.odd .em{font-size:78px;display:block;margin-bottom:12px}.odd span{font-size:23px;font-weight:700;line-height:1.05;display:block}
.odd .why{margin-top:16px;background:#E6F6EC;color:#1E7A43;border-radius:12px;padding:8px 16px;font-size:24px;font-weight:700;text-align:center}
.st4{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.st4>div{background:#fff;border-radius:20px;border-top:10px solid var(--c);height:400px;padding:26px 18px;text-align:center;box-shadow:0 14px 28px -18px rgba(19,41,75,.6)}
.st4 .em{font-size:104px;display:block;margin:12px 0 26px;white-space:nowrap}.st4 p{font-size:29px;font-weight:600;line-height:1.25}
.say{margin-top:24px;background:#FFF7DB;border:3px solid #E2BE4E;border-radius:16px;padding:16px 26px;font-size:28px;font-weight:600}
.bx{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.bx>div{position:relative;background:#fff;border:4px solid var(--c);border-radius:20px;height:262px;padding:24px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:32px;font-weight:700;line-height:1.2}
.bx .cv{position:absolute;inset:-4px;border-radius:20px;background:var(--c);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 92px/1 Lora}.bx .cv small{font:700 22px Carlito;margin-top:12px}
.pj{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.pj>div{background:#fff;border-radius:20px;border-top:10px solid var(--c);min-height:390px;padding:30px 26px;font-size:36px;font-weight:600;line-height:1.3;box-shadow:0 14px 28px -18px rgba(19,41,75,.6)}
.pj b{display:flex;width:62px;height:62px;border-radius:50%;background:var(--c);color:#fff;align-items:center;justify-content:center;font:700 32px Lora;margin-bottom:22px}
.ft .n{display:none}
"""
# data-k = appears on click k (ifrender). data-o = disappears on click k: a cover.
ifrender.SHOW = "(k => { document.querySelectorAll('[data-k]').forEach(e => { e.style.visibility = (+e.dataset.k <= k) ? 'visible' : 'hidden'; }); document.querySelectorAll('[data-o]').forEach(e => { e.style.visibility = (+e.dataset.o <= k) ? 'hidden' : 'visible'; }); })"

def em(s): return f'<i class="em">{s}</i>'
def rnd(s): return random.Random(int(hashlib.md5(s.encode()).hexdigest()[:8], 16))
def split_em(s):
    a, _, b = s.strip().partition(' '); return a, b.strip()
def c(i): return f'style="--c:{COL[i % len(COL)]}"'

def load():
    U, cur = {}, None
    for l in open(f'{ROOT}/tools/slides/longer/{CID}.txt', encoding='utf-8'):
        l = l.rstrip('\n')
        if not l or l[0] == '#': continue
        if l[0] == '@': cur = U[l[1:].strip()] = {}; continue
        cur[l[0]] = [x.strip() for x in l[2:].split('|')]
    return U

def words(u, uid, YD):
    if 'W' in u:
        out = []
        for x in u['W']:
            a, b = split_em(x); w, _, m = b.partition('='); out.append((em(a), w.strip(), m.strip()))
        return out
    V = next(l for l in YD['course']['units'][int(uid) - 1]['lessons'] if l['type'] == 'vocab')['words']
    P = YD['pics']
    return [(P.get(w.get('pic') or w['w'].lower()) or P.get(w['w'].lower(), ''), w['w'], w.get('d', '')) for w in V][:8]

class Deck:
    def __init__(s, uid, title): s.uid, s.title, s.h = uid, title, []
    def add(s, title, tag, col, icon, mins, ins, body, key):
        s.h.append((key, f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s"><div class="hd"><div class="t"><h1>{e(title)}</h1><div class="ul"></div>'
            f'<p class="ins">{e(ins)}</p></div><div class="tm">⏱ {mins} min</div><div class="pill {col}"><b>{icon}</b>{e(tag)}</div></div><div class="body">{body}</div></div></body></html>'))

def build(uid, title, u, YD):
    D = Deck(uid, title); W = words(u, uid, YD); R = rnd(CID + uid)
    word = [x[1] for x in W]
    # running order: (slide, minutes, plan group)
    if YL: order = [(1, 0), ('plan', 1), (3, 4), (4, 3), (5, 4), (6, 3), (7, 1), ('mem', 3), (8, 3), (9, 3), (10, 3), ('story', 4), ('tf', 3), (11, 3), (12, 3), (14, 5), ('pics', 4), ('box', 4), ('proj', 6), (13, 3), (15, 2)]
    elif KID: order = [(1, 0), ('plan', 1), ('chat', 3), ('words', 4), ('act', 4), ('spell', 3), ('mem', 3), (5, 2), (6, 14), ('lang', 4), ('story', 3), ('tf', 3), ('role', 4), ('odd', 3), ('box', 4), ('proj', 5), (7, 3), (8, 2)]
    else: order = [(1, 0), ('plan', 1), ('chat', 3), ('words', 4), ('match', 3), ('spell', 2), ('mem', 3), (5, 1), (6, 14), ('lang', 4), ('story', 4), ('tf', 3), ('role', 3), ('odd', 3), ('pics', 3), ('box', 4), ('proj', 6), (7, 2), (8, 2)]
    M = dict(order); total = sum(M.values()); assert total == 65, total
    g = ([('💬', 'Chat and look', 7), ('🔤', 'Words', 11), ('🗣️', 'Look and say', 9), ('📖', 'Story', 7), ('🎧', 'Listen', 6), ('⭐', 'Exam speaking', 9), ('🎁', 'Mystery boxes', 4), ('🎨', 'Project', 6), ('🧩', 'Clue game', 3), ('🏆', 'Points', 2)] if YL else
         [('💬', 'Chat', M['chat']), ('🔤', 'Words', M['words'] + M['spell'] + M.get('act', 0) + M.get('match', 0)), ('👀', 'Memory game', M['mem']), ('📖', 'Your book', M[5] + M[6]), ('🧠', 'Language', M['lang']),
          ('📚', 'Story', M['story'] + M['tf']), ('🎭', 'Speaking', M['role'] + M['odd'] + M.get('pics', 0)), ('🎁', 'Mystery boxes', M['box']), ('🎨', 'Project', M['proj']), ('🏆', 'Quiz and points', M[7] + M[8])])
    D.add(f'Today’s {total}-minute adventure', 'Lesson plan', 'red', '🗺️', 1, 'Points: +1 right answer · +2 full sentence · +3 great idea',
          '<div class="plan">' + ''.join(f'<div {c(i)}>{em(a)}<b>{e(b)}</b><span>{m} min</span></div>' for i, (a, b, m) in enumerate(g)) + '</div>', 'plan')
    if 'chat' in M:
        D.add('Let’s chat!', 'Books closed', 'red', '💬', M['chat'], 'Ask your partner. Answer in a full sentence. Click for the next question.',
              '<div class="chat">' + ''.join(f'<div class="q"{f' data-k="{i}"' if i else ''} style="border-color:{COL[i]}"><span class="n" style="background:{COL[i]}">{i+1}</span>{e(q)}</div>' for i, q in enumerate(u['C'])) + '</div>', 'chat')
    if 'words' in M:
        D.add('Today’s words', 'Word wall', 'gold', '🔤', M['words'], 'Look and guess. Click to check. Say it, then use it in a sentence!',
              '<div class="w8">' + ''.join(f'<div>{p}<div class="w" data-k="{i+1}">{e(w)}</div></div>' for i, (p, w, _) in enumerate(W)) + '</div>', 'words')
    if 'match' in M:
        L = W[:6]; o = list(range(6)); R.shuffle(o)
        if o == list(range(6)): o = o[1:] + o[:1]
        lets = 'abcdef'; to = {j: lets[i] for i, j in enumerate(o)}
        D.add('Match the words and meanings', 'Vocabulary', 'purple', '🔗', M['match'], 'Match 1–6 with a–f. Click to check each answer.',
              '<div style="display:grid;grid-template-columns:1fr 1.45fr;gap:34px"><div class="rows">' + ''.join(f'<div class="row" {c(1)}><span class="n">{i+1}</span>{p}{e(w)}<span class="r" data-k="{i+1}">{to[i]}</span></div>' for i, (p, w, _) in enumerate(L)) +
              '</div><div class="rows">' + ''.join(f'<div class="row" {c(3)} ><span class="n">{lets[i]}</span><span style="font-size:27px">{e(L[j][2])}</span></div>' for i, j in enumerate(o)) + '</div></div>', 'match')
    if 'act' in M:
        D.add('Listen and do!', 'Move', 'orange', '🤸', M['act'], 'Stand up! Click, listen to the teacher and do it. Then a student is the teacher.',
              '<div class="act">' + ''.join(f'<div {c(i)} data-k="{i+1}">{e(a)}</div>' for i, a in enumerate(u['A'])) + '</div>', 'act')
    if 'spell' in M:
        def gap(w):
            r = rnd(w); return ' '.join(''.join(ch if (not ch.isalpha() or i == 0 or i % 2 == 0) else '_' for i, ch in enumerate(t)) for t in w.split())
        L = sorted(W, key=lambda x: len(x[1]))[:6]
        D.add('Missing letters', 'Spelling', 'blue', '✏️', M['spell'], 'Write the word on your board or in your notebook. Click to check.',
              '<div class="two" style="gap:30px 26px;--h:140px">' + ''.join(f'<div class="row" {c(i)}  ><span class="n">{i+1}</span>{p}<span class="sp2">{e(gap(w))}</span><span class="r" data-k="{i+1}">{e(w)}</span></div>' for i, (p, w, _) in enumerate(L)) + '</div>', 'spell')
    o = list(range(len(W))); R.shuffle(o)
    D.add('What’s missing?', 'Memory game', 'teal', '👀', M['mem'], 'Look for 20 seconds. Close your eyes! The teacher clicks and one picture hides. What’s missing?',
          '<div class="w8">' + ''.join(f'<div>{p if "class=" in p and "em" in p[:14] else "<div style=width:150px;height:140px;display:flex;align-items:center;justify-content:center;font-size:118px>" + p + "</div>"}<div class="w">{e(w)}</div>' + (f'<div class="cv" {c(i)} data-k="{o.index(i)+1}">?</div>' if o.index(i) < 6 else '') + '</div>' for i, (p, w, _) in enumerate(W)) + '</div>', 'mem')
    if 'lang' in M:
        def opts(s, k):
            m = re.search(r'\[(.+?)/(.+?)\]', s); a, b = m.group(1), m.group(2); x, y = (a, b) if rnd(s).random() < .5 else (b, a)
            return e(s[:m.start()]) + f'<span class="opt">{e(x)} / {e(y)}</span>' + e(s[m.end():]), a
        rows = [opts(s, i) for i, s in enumerate(u['G'][2:])]
        D.add(u['G'][0], 'Language lab', 'purple', '🧠', M['lang'], 'Say the pattern together. Then choose the right word. Click to check.',
              f'<div class="gp">{e(u["G"][1])}</div><div class="rows">' + ''.join(f'<div class="row" {c(i)}><span class="n">{i+1}</span><span>{q}</span><span class="r" data-k="{i+1}">{e(a)}</span></div>' for i, (q, a) in enumerate(rows)) + '</div>', 'lang')
    pics = [split_em(x)[0] for x in u.get('S', [])][:3] or [split_em(x)[0] for x in u['T'][1:4]]
    tx = u['T'][1:] if 'S' in u else [split_em(x)[1] for x in u['T'][1:4]] + u['T'][4:]
    D.add(u['T'][0], 'Story time', 'teal', '📚', M['story'], 'Listen to the teacher. Then read one sentence each.',
          f'<div class="story"><div class="tx"{' style="font-size:46px"' if KID else ''}>{e(" ".join(tx))}</div><div class="pp">' + ''.join(em(p) for p in pics) + '</div></div>', 'story')
    tf = []
    for x in u['Q']:
        a, _, s = x.partition(':'); s, _, fix = s.partition('='); tf.append((a.strip(), s.strip(), fix.strip()))
    D.add('Yes or no?' if KID else 'True or false?', 'Story check', 'green', '✅', M['tf'], 'Don’t look back! Stand up for YES, sit down for NO. Click to check.' if KID else 'Don’t look back! Thumbs up for true, thumbs down for false. Correct the false ones.',
          '<div class="rows">' + ''.join(f'<div class="row" {c(i)}><span class="n">{i+1}</span>{e(s)}<span class="r{"" if a == "T" else " f"}" data-k="{i+1}">{("Yes" if KID else "True") if a == "T" else ("No" if KID else "False") + (": " + e(fix) if fix else "")}</span></div>' for i, (a, s, fix) in enumerate(tf)) + '</div>', 'tf')
    if 'role' in M:
        D.add('Act it out!', 'Role-play', 'blue', '🎭', M['role'], 'Read with a partner and swap roles. Then change the words and make it yours!',
              '<div class="dg">' + ''.join(f'<div class="{"b" if x[0] == "B" else ""}" {'data-k="%d"' % i if i else ''}><i>{x[0]}</i>{e(x[2:].strip())}</div>' for i, x in enumerate(u['D'])) + '</div>', 'role')
    if 'odd' in M:
        H = ''
        for i, x in enumerate(u['O']):
            it, _, why = x.partition('='); it = [y.strip() for y in it.split(',')]
            assert len(it) == 4 and sum(y[0] == '*' for y in it) == 1, x
            H += f'<div {c(i)}><div class="o4">' + ''.join('<div>' + em(split_em(y.lstrip('*'))[0]) + f'<span>{e(split_em(y.lstrip("*"))[1])}</span></div>' for y in it) + f'</div><div class="why" data-k="{i+1}">{e(why.strip())}</div></div>'
        D.add('Which one is different?', 'Exam speaking', 'teal', '🔎', M['odd'], 'Say which one is different and say why. Click to check. Other good reasons win points too!', f'<div class="odd">{H}</div>', 'odd')
    if 'pics' in M:
        D.add('Tell the story', 'Exam speaking', 'orange', '🖼️', M['pics'], 'Look at the pictures. Say two sentences for each one. What happens next?',
              '<div class="st4">' + ''.join(f'<div {c(i)}>{em(split_em(x)[0])}<p data-k="{i+1}">{e(split_em(x)[1])}</p></div>' for i, x in enumerate(u['S'])) + '</div><div class="say">💡 First, …   Then, …   After that, …   In the end, …</div>', 'pics')
    D.add('Mystery boxes', 'Speaking game', 'yellow', '🎁', M['box'], 'Teams take turns. Click to open the next box. Answer in a full sentence to win the points!',
          '<div class="bx">' + ''.join(f'<div {c(i)}>{e(q)}<div class="cv" data-o="{i+1}">{i+1}<small>{"★" * (1 + i // 2)}</small></div></div>' for i, q in enumerate(u['B'])) + '</div>', 'box')
    D.add('Project: ' + u['P'][0], 'Draw and tell', 'purple', '🎨', M['proj'], 'Work alone or in pairs. Then show it to the class.',
          '<div class="pj">' + ''.join(f'<div {c(i)}><b>{i+1}</b>{e(x)}</div>' for i, x in enumerate(u['P'][1:4])) + f'</div><div class="say">💬 {e(u["P"][4])}</div>', 'proj')
    keys = [k for k, _ in D.h]
    return D.h, [k if isinstance(k, int) else f'x{keys.index(k)+1}' for k, _ in order], total

NEED = {'movers': 'CWGTQDOSBP', 'starters': 'CWAGTQDOBP'}.get(CID, 'TQBPS')
def check(uid, u):
    for k in NEED: assert k in u, (uid, 'missing', k)
    for k, n in dict(C=4, W=8, A=6, Q=5, D=6, O=4, S=4, B=6, P=5).items():
        if k in NEED: assert len(u[k]) == n, (uid, k, len(u[k]))
    if 'G' in NEED: assert len(u['G']) == 7 and all(re.search(r'\[.+?/.+?\]', s) for s in u['G'][2:]), (uid, 'G')

def main():
    U = load(); [check(k, v) for k, v in U.items()]
    YD = json.loads(subprocess.run(['node', '-e', "process.stdout.write(JSON.stringify(require('./tools/slides/yl-data.cjs')(process.argv[1])))", CID], cwd=ROOT, capture_output=True, text=True, check=True).stdout) if YL else None
    idxp = f'{ROOT}/lessons/' + ('index.json' if YL else 'index-more.json')
    recs = {d['id']: d for d in json.load(open(idxp))['decks']}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None); pg = b.new_page(viewport={'width': 1440, 'height': 810}, device_scale_factor=4 / 3)
        for uid, u in U.items():
            if ONLY and uid not in ONLY: continue
            did = f'{CID}-{uid}' if YL else f'{CID}-{int(uid):02d}'; d = recs[did]
            H, mix, total = build(uid, d['title'], u, YD)
            foot = lambda n: f'<div class="ft">IF Academy · {e(BOOK)} · {"" if YL else f"Unit {uid} · "}{e(d["title"])}<span class="h">Group: teams · Online: answers in chat · 1-to-1: beat the teacher</span></div>'
            if os.environ.get('CHECK'):   # only look for text that leaves its card
                for k, h in H:
                    pg.set_content(h)
                    bad = pg.evaluate('''() => { const o = [], sel = '.plan div,.chat .q,.w8>div,.row,.act>div,.gp,.tx,.pp,.dg div,.odd>div,.st4>div,.bx>div,.pj>div,.say';
                      document.querySelectorAll(sel).forEach(c => { const a = c.getBoundingClientRect(); [...c.querySelectorAll('*')].forEach(x => { if (x.closest('.cv')) return; const b = x.getBoundingClientRect(); if (b.right > a.right + 1 || b.bottom > a.bottom + 1 || b.left < a.left - 1 || b.top < a.top - 1) o.push(x.textContent.slice(0, 50)); }); if (!c.closest('.bx') && (c.scrollHeight > c.clientHeight + 2 || c.scrollWidth > c.clientWidth + 2)) o.push('SCROLL ' + c.textContent.slice(0, 60)); });
                      document.querySelectorAll('.odd .o4 span').forEach(x => { if (x.scrollWidth > x.clientWidth + 1) o.push('WIDE ' + x.textContent); });
                      const t = document.querySelector('.hd').getBoundingClientRect(); if (t.bottom > 160) o.push('TITLE'); return [...new Set(o)]; }''')
                    if bad: print(did, k, bad, flush=True)
                continue
            ns, nst, v = render(pg, [h for _, h in H], f'{ROOT}/lessons/{did}/x', did, foot)
            json.dump({'id': did, 'mix': mix, 'xv': v, 'slides': len(mix), 'steps0': nst, 'min': total}, open(f'{ROOT}/lessons/{did}/x/deck.json', 'w'))
            print(did, len(mix), 'slides', total, 'min', flush=True)
        b.close()

def index():
    """python3 build-longer.py <course> index : write mix/xv/slides of every built deck into the lesson index"""
    idxp = f'{ROOT}/lessons/' + ('index.json' if YL else 'index-more.json'); I = json.load(open(idxp)); n = 0
    for d in I['decks']:
        f = f'{ROOT}/lessons/{d["id"]}/x/deck.json'
        if d['book'] == 'b-' + CID and os.path.exists(f):
            m = json.load(open(f)); d.update({k: m[k] for k in ('mix', 'xv', 'slides', 'min')}); n += 1
    json.dump(I, open(idxp, 'w'), ensure_ascii=False, separators=(',', ':')); print('indexed', n)

if __name__ == '__main__': index() if sys.argv[2:] == ['index'] else main()
