#!/usr/bin/env python3
"""IF Classroom slides for IF's own Young Learners courses (Starters, Movers, Flyers), presented like the Fun for Flyers
decks (director, 4 Dec 2026): a navy title slide with a gold module number and a picture card, a "today's adventure" plan
with coloured activity icons and points for teams, then light slides with a serif title, a gold underline, a coloured
activity pill, white cards with pictures and click-to-reveal answers. One deck per module (its 3 lessons: words, look and
say, listen and play), for groups, online lessons and 1-to-1.

    python3 tools/slides/build-yl.py yl-starters            (all 12 modules)
    python3 tools/slides/build-yl.py yl-movers 1 2          (only these modules)

Reads the course the way the IF App does (app/courses/yl-*.js and the pictures in app/pics.js, via yl-data.cjs).
Writes lessons/<course>-<n>/ (N.webp, N-k.webp click patches, steps.json; 1920 x 1080) and updates lessons/index.json.
"""
import json, os, sys, re, html, hashlib, subprocess, random, base64
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ifrender import render

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CID = sys.argv[1]
ONLY = set(sys.argv[2:])
D = json.loads(subprocess.run(['node', '-e', "process.stdout.write(JSON.stringify(require('./tools/slides/yl-data.cjs')(process.argv[1])))", CID], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
C, PICS = D['course'], D['pics']
LEVEL = C.get('level', '')                      # Starters / Movers / Flyers
COURSE = f'IF Young Learners: {LEVEL}'
MINS = 60 if LEVEL == 'Starters' else 90
e = html.escape
SHIELD = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(ROOT, 'brand/if-shield-3d-180.webp'), 'rb').read()).decode()

CSS = open(os.path.join(ROOT, 'tools/slides/ifkids.css')).read()   # shared with build-ff.py (Fun for Flyers style)
CSS += open(os.path.join(ROOT, 'tools/slides/ifkids_light.css')).read()   # light look for the dark slides (director's brief, 12 Dec 2026)

SPK = {}
for _l in open(os.path.join(ROOT, 'tools/slides/yl-speak.txt'), encoding='utf-8'):
    if _l.startswith('yl'):
        _a = _l.rstrip('\n').split('|'); _i = _a.index('')
        SPK[(_a[0], int(_a[1]))] = (_a[2:_i], _a[_i + 1:])
OTHER = {}                                   # first word of each module, for the Movers odd-one-out
for _i, _u in enumerate(C['units']):
    _V = next((l for l in _u['lessons'] if l['type'] == 'vocab'), None)
    if _V and _V['words']: OTHER[_i + 1] = _V['words'][0]

COL = ['#E8584A', '#23A08F', '#D6A72A', '#7E5BD6', '#3E7BD8', '#F08A35', '#2FA35B']

def pic(name):
    return PICS.get(name) or PICS.get(str(name).lower()) or ''

def wpic(w):
    return pic(w.get('pic') or w['w'].lower())

def rnd(seed):
    return random.Random(int(hashlib.md5(seed.encode()).hexdigest()[:8], 16))

def page(inner, cls=''):
    orbs = '' if 'dk' in cls else '<div class="orb" style="top:300px"></div><div class="orb r" style="top:350px"></div>'
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s {cls}">{orbs}{inner}</div></body></html>'

def hd(title, tag, color, icon, ins=''):
    return (f'<div class="hd"><div class="t"><h1>{title}</h1><div class="ul"></div>' + (f'<p class="ins">{ins}</p>' if ins else '') +
            f'</div><div class="pill {color}"><b>{icon}</b>{e(tag)}</div></div>')

def foot_fn(mod):
    return lambda n: f'<div class="ft">IF Academy · {COURSE} · Module {mod}<span class="h">Group: teams · Online: answers in chat · 1-to-1: beat the teacher</span><span class="n">{n}</span></div>'

def deck(n, u):
    V = next((l for l in u['lessons'] if l['type'] == 'vocab'), None)
    G = next((l for l in u['lessons'] if l['type'] == 'grammar'), None)
    L = next((l for l in u['lessons'] if l['type'] == 'listen'), None)
    words = V['words'] if V else []
    topic = u.get('topic', u['title'])
    S = []
    # 1 title
    hero = wpic(words[0]) if words else ''
    S.append(page(f'<div class="num">{n}</div><div class="kick">IF Young Learners · {e(LEVEL)} · Module {n}</div><h1>{e(u["title"])}</h1>'
                  f'<div class="sub">{e(topic)} · words, look and say, listen and play</div><div class="go">⭐ Speak, play and win points for your team!</div>'
                  f'<div class="card">{hero}</div><div class="addr">IF ACADEMY · Al-Farabi 19, Kostanay · intellectfirst.com</div>', 'dk tt'))
    # 2 plan
    acts = [('💬', 'Chat'), ('🖼️', 'Picture talk'), ('🧱', 'Word wall'), ('🔗', 'Match'), ('🗣️', 'Look and say'), ('🎧', 'Listen'), ('🏆', 'Word game')]
    S.append(page(hd(f'Today’s {MINS}-minute adventure', 'Lesson plan', 'red', '🗺️') +
                  '<div class="icons">' + ''.join(f'<div><i style="background:{COL[i % len(COL)]}">{a}</i><span>{b}</span></div>' for i, (a, b) in enumerate(acts)) + '</div>'
                  '<div class="modes"><div class="mode"><i style="background:#23A08F">👥</i><div><b>Classroom groups</b><p>2–3 teams, score on the board. Cards → teams take turns.</p></div></div>'
                  '<div class="mode"><i style="background:#3E7BD8">💻</i><div><b>Online</b><p>Share the screen. Answers in chat or on mic; breakout rooms for pair talk.</p></div></div>'
                  '<div class="mode"><i style="background:#7E5BD6">🧑‍🤝‍🧑</i><div><b>1-to-1</b><p>Teacher vs student! Take turns; the student must win the points.</p></div></div></div>'
                  '<p class="pts"><b>Points:</b> &nbsp;+1 right answer &nbsp; +2 full sentence &nbsp; +3 great idea &nbsp; −1 Russian or shouting</p>', 'dk'))
    # 3 chat (books closed)
    art = lambda w: ('an ' if w[:1].lower() in 'aeiou' else 'a ') + w if not w.endswith('s') else w
    qs = [f'Look around. Can you see {art(words[i]["w"])}?' for i in range(min(2, len(words)))] + ['Which words do you know? Say them!', f'What’s your favourite thing about {topic.lower()}?']
    S.append(page(hd(f'{e(topic)} chat!', 'Books closed', 'red', '💬', 'Ask your partner. Answer in full sentences. Click for the next question.') +
                  '<div class="body qgrid">' + ''.join(f'<div class="q" data-k="{i + 1}"><span class="n" style="background:{COL[i]}">{i + 1}</span>{e(q)}</div>' for i, q in enumerate(qs)) + '</div>'))
    # 4 picture talk
    if words:
        w = words[min(1, len(words) - 1)]
        qq = SPK.get((CID, n), (['What can you see?', 'What is it like?', 'Where can you see it?', 'Do you like it? Why?'], []))[0]
        asks = list(zip(['👁️', '🔎', '📍', '❤️'], ['#E8584A', '#23A08F', '#F2B92B', '#7E5BD6'], qq))  # questions about this picture (director, 5 Dec 2026)
        S.append(page(hd('Picture talk: what can you see?', 'Speaking', 'teal', '🖼️') +
                      f'<div class="body pt"><div class="big">{wpic(w)}</div><div class="asks">' + ''.join(f'<div class="ask" data-k="{i + 1}"><i style="background:{c}">{a}</i>{e(t)}</div>' for i, (a, c, t) in enumerate(asks)) + '</div></div>'))
    # 5 word wall (click: word appears)
    for j in range(0, len(words), 8):
        grp = words[j:j + 8]
        S.append(page(hd('Today’s words', 'Word wall', 'gold', '🧱', 'Look at the picture. What’s the word? Click to check, then say it, act it, spell it.') +
                      '<div class="body wall">' + ''.join(f'<div class="wc"><div class="im">{wpic(w)}</div><div class="w" data-k="{i + 1}">{e(w["w"])}</div><div class="ru" data-k="{i + 1}">{e(w.get("ru", ""))}</div></div>' for i, w in enumerate(grp)) + '</div>', 'dk'))
    # 6 match + answers
    m = words[:6]
    if len(m) >= 3:
        r = rnd(f'{CID}{n}m'); order = list(range(len(m))); r.shuffle(order)
        S.append(page(hd('Match the words and meanings', 'Vocabulary', 'purple', '🔗', f'<i>Match 1–{len(m)} with a–{"abcdef"[len(m) - 1]}. Teams take turns.</i>') +
                      '<div class="body mt"><div class="ml">' + ''.join(f'<div class="mi"><span class="n">{i + 1}</span><span class="im">{wpic(w)}</span><b>{e(w["w"])}</b></div>' for i, w in enumerate(m)) + '</div>'
                      '<div class="mr">' + ''.join(f'<div class="mi"><span class="n">{"abcdef"[jj]}</span>{e(m[ii]["d"])}</div>' for jj, ii in enumerate(order)) + '</div></div>'))
        S.append(page(hd('Answers: match the words', 'Answers', 'green', '✅', '<i>Click to reveal each pair.</i>') +
                      '<div class="body ans">' + ''.join(f'<div class="ar" data-k="{i + 1}"><span class="mi" style="border:none;height:auto;padding:0"><span class="n">{i + 1}</span><span class="im">{wpic(w)}</span><b>{e(w["w"])}</b></span><span class="ar2">→</span><span class="mi" style="border:none;height:auto;padding:0"><span class="n" style="background:#7E5BD6">{"abcdef"[order.index(i)]}</span>{e(w["d"])}</span></div>' for i, w in enumerate(m)) + '</div>'))
    # 7 look and say
    if G:
        rows = [(re.sub('<.*?>', '', a).strip(), re.sub('<.*?>', '', b).strip()) for a, b in re.findall(r'<tr><td>(.*?)</td><td>(.*?)</td></tr>', G.get('rule', ''), re.S)]
        if rows:
            S.append(page(hd(e(G['title']), 'Look and say', 'blue', '🗣️', 'Listen to the teacher, then say it together. Click for the answer.') +
                          '<div class="body bub">' + ''.join(f'<div class="bb"><span class="l">{e(a)}</span><span class="r" data-k="{i + 1}">{e(b)}</span></div>' for i, (a, b) in enumerate(rows[:5])) + '</div>'))
        S += ex_slides(G.get('ex', []), 'Practice: look and choose', 'Practice', 'orange', '✏️', f'{CID}{n}g')
    # 8 listen
    if L:
        sc = L.get('script', []); sp = {}
        for ln in sc: sp.setdefault(ln['s'], COL[len(sp) % len(COL)])
        S.append(page(hd(e(L['title']), 'Listen', 'red', '🎧', e(L.get('intro', '')) + ' The teacher reads (or plays) the dialogue. Click for each line.') +
                      '<div class="body dlg">' + ''.join(f'<div class="dl" data-k="{i + 1}"><b style="background:{sp[ln["s"]]}">{e(ln["s"])}</b><span>{e(ln["t"])}</span></div>' for i, ln in enumerate(sc[:9])) + '</div>'))
        S += ex_slides(L.get('ex', []), 'Listen and choose', 'Listening', 'teal', '🎧', f'{CID}{n}l')
    # 9 guess from 3 clues
    gw = rnd(f'{CID}{n}c').sample(words, min(6, len(words))) if words else []
    if gw:
        def blank(w):
            s = w.get('e', ''); m_ = re.search(re.escape(w['w'].split()[0][:4]) + r'\w*', s, re.I)
            return e(s[:m_.start()]) + '____' + e(s[m_.end():]) if m_ else e(s)
        S.append(page(hd('Guess the word from 3 clues!', 'Word game', 'yellow', '🔍') +
                      '<div class="body clue">' + ''.join(
                          f'<div class="cl"><div class="n" style="background:{COL[i % len(COL)]}">{i + 1}</div>'
                          f'<div class="c" data-k="1">① {e(w["d"])}</div><div class="c" data-k="2">② “{blank(w)}”</div><div class="c" data-k="3">③ It starts with <b>{e(w["w"][0].upper())}</b> · {len(w["w"].replace(" ", ""))} letters</div>'
                          f'<div class="box">= ?<div class="a" data-k="4"><span class="im">{wpic(w)}</span>{e(w["w"])}</div></div></div>' for i, w in enumerate(gw)) + '</div>'
                      '<div class="bar">Click = next clue for ALL cards. Guess after clue 1 = 3 points · clue 2 = 2 · clue 3 = 1!</div>'))
    # 9b exam-style speaking for the level (Cambridge YLE, director 5 Dec 2026)
    p4 = SPK.get((CID, n), ([], []))[1]
    if len(words) >= 5 and p4:
        if LEVEL == 'Starters':
            cards = words[1:5]; ttl, ins = 'Starters Speaking: what’s this?', 'Part 3: point and say “It’s a …”. Click to check. Part 4: answer the questions.'
            left = ''.join(f'<div class="wc"><div class="im">{wpic(w)}</div><div class="w" data-k="{i + 1}">{e(w["w"])}</div></div>' for i, w in enumerate(cards))
            lt = 'Part 3 · What’s this?'
        elif LEVEL == 'Movers':
            r = rnd(f'{CID}{n}o'); odd = OTHER.get((n + 5) % 12 + 1) or words[5]
            cards = words[:3] + [odd]; r.shuffle(cards)
            ttl, ins = 'Movers Speaking: odd one out', 'Part 3: which one is different? Say why. Click to check. Part 4: answer the questions.'
            left = ''.join(f'<div class="wc"><div class="im">{wpic(w)}</div><div class="w">{e(w["w"])}</div></div>' for w in cards)
            left += f'<div class="ok" data-k="1" style="grid-column:1/-1;font-size:24px;font-weight:700;color:#1E8E5A">✓ {e(odd["w"])} – the others are {e(topic.lower())}.</div>'
            lt = 'Part 3 · Which one is different?'
        else:
            cards = words[2:6]; ttl, ins = 'Flyers Speaking: questions about you', 'Look at the pictures and say one sentence about each. Then answer the questions (Part 4).'
            left = ''.join(f'<div class="wc"><div class="im">{wpic(w)}</div><div class="w">{e(w["w"])}</div></div>' for w in cards)
            lt = 'Look and say'
        S.append(page(hd(ttl, f'{LEVEL} speaking', 'teal', '🗣️', ins) +
                      '<div class="body" style="display:grid;grid-template-columns:600px 1fr;gap:40px;align-items:start">'
                      f'<div><div style="font-weight:700;color:#5B6A85;margin-bottom:10px">{lt}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">{left}</div></div>'
                      '<div><div style="font-weight:700;color:#5B6A85;margin-bottom:10px">Part 4 · Questions about you</div><div class="asks">' +
                      ''.join(f'<div class="ask"><i style="background:{COL[i]};color:#fff">{i + 1}</i>{e(q)}</div>' for i, q in enumerate(p4)) + '</div></div></div>'))
    # 10 winners + homework
    S.append(page(hd('Who won today?', 'Points', 'gold', '🏆', 'Count the points. The winners choose the first game next time!') +
                  '<div class="win"><div class="team"><b>Team A</b><div class="sc">' + '<i></i>' * 6 + '</div></div><div class="team"><b>Team B</b><div class="sc">' + '<i></i>' * 6 + '</div></div></div>'
                  f'<div class="hw"><b>Homework:</b> IF App → {e(COURSE)} → Module {n}: words, look and say, listen and play. Say the words to someone at home!</div>', 'dk'))
    return S

def ex_slides(exs, title, tag, color, icon, seed):
    out = []
    for j in range(0, len(exs), 4):
        cards = []
        for i, x in enumerate(exs[j:j + 4]):
            k = i + 1; t = x.get('t')
            if t == 'picmc':
                cards.append(f'<div class="ex" style="grid-column:1/-1;min-height:0"><div><div class="q2">{j + i + 1}. {e(x["q"])}</div><div class="po">' +
                             ''.join(f'<div data-ok="{1 if a == x["a"] else 0}"><i>{"abc"[a]}</i>{pic(o)}</div>' for a, o in enumerate(x['o'])) +
                             f'</div><span class="ok" data-k="{k}">{"abc"[x["a"]]} · {e(str(x["o"][x["a"]]))}</span></div></div>')
            elif t == 'mc':
                im = f'<div class="im">{pic(x["pic"])}</div>' if x.get('pic') and pic(x['pic']) else ''
                cards.append(f'<div class="ex">{im}<div><div class="q2">{j + i + 1}. {e(x["q"])}</div><div class="o">' + ''.join(f'<span><i>{"abc"[a]}</i>{e(o)}</span>' for a, o in enumerate(x['o'])) + f'</div><span class="ok" data-k="{k}">{e(x["o"][x["a"]])}</span></div></div>')
            elif t == 'gap':
                a = x['a'][0] if isinstance(x.get('a'), list) else x.get('a', '')
                cards.append(f'<div class="ex"><div><div class="q2">{j + i + 1}. {e(x["q"]).replace("___", "_____")}</div><span class="ok" data-k="{k}">{e(str(a))}</span></div></div>')
            elif t == 'order':
                ws = re.sub(r'[.?!]$', '', x['a']).split(); r = rnd(seed + str(j + i)); sh = ws[:]
                for _ in range(5):
                    r.shuffle(sh)
                    if sh != ws: break
                cards.append(f'<div class="ex" style="grid-column:1/-1;min-height:0"><div><div class="q2">{j + i + 1}. Put the words in order:</div><div class="o">' + ' '.join(f'<span style="display:inline-block;border:2px solid #E3E8F2;border-radius:8px;padding:2px 12px;margin:4px 6px 0 0">{e(w)}</span>' for w in sh) + f'</div><span class="ok" data-k="{k}">{e(x["a"])}</span></div></div>')
            else:
                cards.append(f'<div class="ex"><div class="q2">{j + i + 1}. {e(x.get("q", ""))}</div></div>')
        out.append(page(hd(title, tag, color, icon, 'Teams answer in turn. Click to check. One point for each right answer.') + '<div class="body exg">' + ''.join(cards) + '</div>'))
    return out

def main():
    idxp = os.path.join(ROOT, 'lessons/index.json'); IDX = json.load(open(idxp)); byid = {d['id']: d for d in IDX['decks']}
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1440, 'height': 810}, device_scale_factor=4 / 3)
        for ui, u in enumerate(C['units']):
            n = ui + 1
            if ONLY and str(n) not in ONLY: continue
            did = f'{CID}-{n}'
            ns, nst, v = render(pg, deck(n, u), os.path.join(ROOT, 'lessons', did), did, foot_fn(n))
            rec = byid.get(did)
            if not rec: rec = {'id': did, 'book': 'b-' + CID}; IDX['decks'].append(rec); byid[did] = rec
            rec.update({'unit': f'Module {n}', 'title': f'Module {n}: {u["title"]}', 'slides': ns, 'w': 1920, 'h': 1080, 'v': v, 'steps': nst, 'plain': True})
            print(did, ns, 'slides', nst, 'clicks', flush=True)
        b.close()
    if not os.environ.get('NOIDX'): json.dump(IDX, open(idxp, 'w'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    main()
