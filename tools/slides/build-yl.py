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

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1440px;height:810px;overflow:hidden}
body{font-family:'Carlito','Lato',sans-serif;color:#13294B;-webkit-font-smoothing:antialiased}
.s{position:relative;width:1440px;height:810px;padding:46px 64px 0;overflow:hidden;
  background:radial-gradient(ellipse 900px 160px at 50% 112%, #DCE5F2 0 60%, rgba(220,229,242,0) 61%), linear-gradient(180deg,#FFFFFF 0%,#F3F6FB 70%,#E9EFF8 100%)}
.s.dk{background:radial-gradient(circle at 85% 0%, rgba(70,110,200,.28) 0 260px, rgba(70,110,200,0) 340px), linear-gradient(160deg,#0E1F45 0%,#16306A 60%,#1C3B7E 100%);color:#fff}
.orb{position:absolute;right:-14px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFE58A,#E0A800 60%,#9C6F00)}
.orb.r{width:14px;height:14px;right:6px;background:radial-gradient(circle at 35% 30%,#FF8A80,#D32F2F 60%,#8E1B1B)}
.hd{display:flex;align-items:flex-start;gap:20px}
.hd .t{flex:1;min-width:0}
h1{font-family:'Lora',serif;font-weight:700;font-size:44px;line-height:1.12;color:#13294B}
.dk h1{color:#fff}
.ul{width:68px;height:5px;border-radius:3px;background:#C9A227;margin-top:12px}
.ins{font-size:22px;color:#33415C;margin-top:14px}
.ins i{font-style:italic}
.dk .ins{color:#D6DEEE}
.pill{display:flex;align-items:center;gap:10px;padding:11px 26px;border-radius:14px;color:#fff;font-weight:700;font-size:16px;letter-spacing:.08em;text-transform:uppercase;box-shadow:0 5px 0 rgba(0,0,0,.18);white-space:nowrap}
.pill b{font-size:22px;letter-spacing:0}
.red{background:#E8584A}.teal{background:#23A08F}.gold{background:#D6A72A}.purple{background:#7E5BD6}.green{background:#2FA35B}.yellow{background:#F2B92B}.blue{background:#3E7BD8}.orange{background:#F08A35}
.ft{position:absolute;left:24px;right:28px;bottom:14px;display:flex;align-items:center;gap:10px;font-size:13px;color:#7A869C}
.ft:before{content:'';width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#7ED6B0,#1E8C6E 60%,#0E5A45)}
.ft .h{margin-left:auto;font-style:italic}
.ft .n{margin-left:24px}
.dk .ft{color:#8FA0C4}
.body{margin-top:26px}
.pic{display:block;width:100%;height:100%}
.pic.emo{display:flex;align-items:center;justify-content:center;font-style:normal;line-height:1}
/* title */
.tt .num{position:absolute;left:44px;top:42px;width:98px;height:98px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F3CD5A,#C9A227 65%,#A27F14);display:flex;align-items:center;justify-content:center;font-family:'Lora',serif;font-weight:700;font-size:50px;color:#fff;box-shadow:0 8px 20px -8px rgba(0,0,0,.6)}
.tt .kick{position:absolute;left:164px;top:76px;font-size:17px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#E2BE4E}
.tt h1{position:absolute;left:52px;top:170px;width:700px;font-size:66px}
.tt .sub{position:absolute;left:54px;top:330px;width:680px;font-size:25px;color:#D6DEEE}
.tt .go{position:absolute;left:52px;top:410px;display:flex;align-items:center;gap:12px;background:#FFF7DB;border:3px solid #E2BE4E;border-radius:999px;padding:12px 30px;color:#13294B;font-weight:700;font-size:19px}
.tt .card{position:absolute;right:70px;top:120px;width:500px;height:390px;background:#fff;border-radius:12px;box-shadow:0 22px 44px -20px rgba(0,0,0,.6);padding:34px;display:flex;align-items:center;justify-content:center}
.tt .card .pic.emo{font-size:230px}
.tt .addr{position:absolute;left:52px;bottom:40px;font-size:14px;letter-spacing:.06em;color:#AFBCD8}
/* plan */
.icons{display:flex;justify-content:space-between;margin:30px 20px 0}
.icons div{display:flex;flex-direction:column;align-items:center;gap:12px;width:140px}
.icons i{font-style:normal;width:96px;height:96px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:44px;box-shadow:0 6px 0 rgba(0,0,0,.22)}
.icons span{font-size:18px;font-weight:700;color:#D6DEEE;text-align:center}
.modes{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:46px}
.mode{background:#fff;color:#13294B;border-radius:12px;padding:20px 22px;display:flex;gap:16px;box-shadow:0 12px 26px -16px rgba(0,0,0,.6)}
.mode i{font-style:normal;flex:none;width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:28px;color:#fff}
.mode b{font-family:'Lora',serif;font-size:22px}
.mode p{font-size:17px;color:#4A5568;margin-top:4px}
.pts{margin-top:28px;font-size:19px;color:#D6DEEE}
.pts b{color:#E2BE4E}
/* cards */
.qgrid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.q{background:#fff;border:3px solid #23A08F;border-radius:14px;padding:18px 24px;font-size:28px;font-weight:600;display:flex;align-items:center;gap:16px;box-shadow:0 8px 0 rgba(19,41,75,.06)}
.q .n{flex:none;width:44px;height:44px;border-radius:50%;color:#fff;font-size:20px;display:flex;align-items:center;justify-content:center}
.pt{display:grid;grid-template-columns:600px 1fr;gap:40px;align-items:center}
.pt .big{width:600px;height:520px;background:#fff;border-radius:12px;box-shadow:0 18px 40px -22px rgba(19,41,75,.6);padding:34px;display:flex;align-items:center;justify-content:center}
.pt .big .pic.emo{font-size:300px}
.asks{display:flex;flex-direction:column;gap:22px}
.ask{display:flex;align-items:center;gap:20px;font-size:27px;font-weight:600}
.ask i{font-style:normal;flex:none;width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:30px;box-shadow:0 5px 0 rgba(0,0,0,.18)}
.wall{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.wc{background:#fff;border-radius:14px;padding:16px;display:flex;flex-direction:column;align-items:center;box-shadow:0 14px 28px -18px rgba(0,0,0,.7)}
.wc .im{width:170px;height:150px;display:flex;align-items:center;justify-content:center}
.wc .im .pic.emo{font-size:120px}
.wc .w{font-family:'Lora',serif;font-weight:700;font-size:30px;color:#13294B;margin-top:8px;min-height:40px}
.wc .ru{font-size:17px;color:#7A869C}
.mt{display:grid;grid-template-columns:1fr 1.45fr;gap:28px 60px}
.ml,.mr{display:flex;flex-direction:column;gap:12px}
.mi{display:flex;align-items:center;gap:14px;background:#fff;border:3px solid #23A08F;border-radius:12px;padding:8px 16px;height:66px;font-size:25px}
.mr .mi{border-color:#7E5BD6;font-size:22px}
.mi .n{flex:none;width:40px;height:40px;border-radius:50%;background:#23A08F;color:#fff;font-size:18px;font-weight:700;display:flex;align-items:center;justify-content:center}
.mr .mi .n{background:#7E5BD6}
.mi .im{width:44px;height:44px;flex:none;display:flex;align-items:center;justify-content:center}
.mi .im .pic.emo{font-size:36px}
.mi b{font-family:'Lora',serif}
.ans{display:flex;flex-direction:column;gap:12px}
.ar{display:flex;align-items:center;gap:22px;background:#fff;border:3px solid #2FA35B;border-radius:12px;padding:8px 18px;font-size:24px}
.ar .ar2{color:#C9A227;font-size:30px;font-weight:700}
.bub{display:flex;flex-direction:column;gap:18px}
.bb{display:flex;gap:22px;align-items:center}
.bb .l,.bb .r{background:#fff;border:3px solid #3E7BD8;border-radius:22px;padding:14px 28px;font-size:30px;font-weight:600;position:relative}
.bb .r{border-color:#F08A35;background:#FFF7EE}
.exg{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.ex{background:#fff;border:3px solid #F08A35;border-radius:14px;padding:14px 20px;display:flex;gap:16px;align-items:center;min-height:150px}
.ex .im{width:104px;height:104px;flex:none;display:flex;align-items:center;justify-content:center}
.ex .im .pic.emo{font-size:80px}
.ex .q2{font-size:25px;font-weight:700}
.ex .o{font-size:21px;color:#4A5568;margin-top:6px}
.ex .o span{margin-right:18px;white-space:nowrap}
.ex .o i{font-style:normal;font-weight:700;color:#C9A227;margin-right:5px}
.ex .ok{display:inline-block;margin-top:8px;background:#E6F6EC;color:#1E7A43;font-weight:700;border-radius:8px;padding:2px 12px;font-size:22px}
.po{display:flex;gap:14px;margin-top:8px}
.po div{width:86px;height:86px;border:2px solid #E3E8F2;border-radius:12px;display:flex;align-items:center;justify-content:center;position:relative}
.po div .pic.emo{font-size:60px}
.po div i{position:absolute;left:4px;top:2px;font-style:normal;font-weight:700;color:#C9A227;font-size:16px}
.po div.okp{border:4px solid #2FA35B}
.dlg{display:flex;flex-direction:column;gap:12px}
.dl{display:flex;gap:16px;align-items:flex-start;font-size:25px}
.dl b{flex:none;min-width:120px;padding:6px 14px;border-radius:999px;color:#fff;font-size:18px;text-align:center}
.dl span{background:#fff;border-radius:14px;padding:8px 18px;border:2px solid #E3E8F2}
.clue{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.cl{background:#fff;border-radius:14px;padding:14px 16px 16px;box-shadow:0 14px 28px -18px rgba(19,41,75,.6);min-height:236px;position:relative}
.cl .n{width:36px;height:36px;border-radius:50%;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;font-size:17px}
.cl .c{font-size:19px;color:#33415C;margin-top:8px;line-height:1.3}
.cl .c b{color:#13294B}
.cl .box{margin-top:10px;border:2px dashed #9AA6BD;border-radius:10px;height:62px;display:flex;align-items:center;justify-content:center;font-family:'Lora',serif;font-weight:700;font-size:28px;color:#13294B;position:relative}
.cl .box .a{position:absolute;inset:0;background:#E6F6EC;border-radius:8px;display:flex;align-items:center;justify-content:center;gap:10px}
.cl .box .a .im{width:46px;height:46px;display:flex;align-items:center;justify-content:center}
.cl .box .a .im .pic.emo{font-size:38px}
.bar{position:absolute;left:64px;right:64px;bottom:58px;background:#13294B;color:#fff;border-radius:12px;padding:14px 22px;font-size:19px}
.win{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:20px}
.team{background:#fff;color:#13294B;border-radius:16px;padding:26px;text-align:center;box-shadow:0 14px 28px -16px rgba(0,0,0,.6)}
.team b{font-family:'Lora',serif;font-size:34px}
.team .sc{display:flex;justify-content:center;gap:10px;margin-top:16px}
.team .sc i{width:46px;height:46px;border:3px solid #E2BE4E;border-radius:50%}
.hw{margin-top:30px;background:#FFF7DB;color:#13294B;border:3px solid #E2BE4E;border-radius:14px;padding:18px 26px;font-size:24px}
.hw b{color:#A27F14}
.tt .ft{display:none}
"""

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
        asks = [('👁️', '#E8584A', 'What can you see?'), ('🏃', '#23A08F', 'What is it doing? Where is it?'), ('🎨', '#F2B92B', 'What colour is it? Is it big or small?'), ('❤️', '#7E5BD6', 'Do you like it? Why?')]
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
