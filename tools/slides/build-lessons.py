#!/usr/bin/env python3
"""IF Classroom slides for IF's own skills courses (IF Speak, IF Current Issues, IF Teens …), in the light IF style.

    python3 tools/slides/build-lessons.py tools/lessons/speak-a2b1.json [unit numbers…]

The course file holds IF Academy's own lessons (original texts, dialogues and tasks; the director's licensed
Linguahouse booklets were used only as a syllabus: topics, lesson flow and level). Each unit becomes one deck.
Blocks: warm, vocab, match, gaps, talk, listen, lang, game, find, role, write.
Listening dialogues get a QR code to their audio page (intellectfirst.com/listen/<deck>-<slide>/); the lines go to
tools/listen/ef-scripts.json for tools/listen/make-audio.py and tools/build-listen.py.
Writes lessons/<deck>/N.webp (1920 x 1080) and updates lessons/index.json.
"""
import json, os, sys, re, html, hashlib, io, random, base64
import qrcode, qrcode.image.svg
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
C = json.load(open(sys.argv[1]))
ONLY = set(sys.argv[2:])
e = html.escape
CSS = open(os.path.join(ROOT, 'tools/slides/ifslide_css.txt')).read()
SHIELD = 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(ROOT, 'brand/if-shield-3d-180.webp'), 'rb').read()).decode()
COURSE = C['course']

def page(inner, cls=''):
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body><div class="s {cls}">{inner}</div></body></html>'

def foot(unit, n):
    return f'<div class="ft"><img src="{SHIELD}"><b>IF Academy</b><span>· {e(COURSE)} · Unit {e(unit)}</span><span class="n">{n}</span></div>'

def head(eb, title, lead=''):
    return f'<div class="eb">{e(eb)}</div><h1>{title}</h1>' + (f'<p class="lead">{lead}</p>' if lead else '')

def qr_data(url):
    buf = io.BytesIO(); qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=1).save(buf)
    return 'data:image/svg+xml;base64,' + base64.b64encode(buf.getvalue()).decode()

def rnd(seed):
    return random.Random(int(hashlib.md5(seed.encode()).hexdigest()[:8], 16))

def gap(t, fill=None):
    a, _, b = t.partition('___')
    if not _: return e(t)
    return e(a) + (f'<span class="ans">{e(fill)}</span>' if fill else '<span class="gap"></span>') + e(b)

def chunks(xs, n):
    k = -(-len(xs) // n) or 1; size = -(-len(xs) // k)   # even pieces: 10 → 5 + 5, not 9 + 1
    return [xs[i:i + size] for i in range(0, len(xs), size)]

SCRIPTS = []

def unit_slides(u, deck):
    n = u['n']; S = []
    S.append(page(f'<div class="l"><img src="{SHIELD}"><div class="nm">IF Academy</div><div class="sm">Kostanay</div><div class="bt">{e(COURSE)}<br>Unit {e(n)}</div></div>'
                  f'<div class="r"><div class="eb">{e(COURSE)} · Unit {e(n)}</div><h1>{e(u["title"])}</h1><div class="sub">{e(u.get("sub", ""))}</div><div class="rl"></div><div class="wh">IF Classroom · original IF material</div></div>', 'title'))
    if u.get('can'):
        S.append(page(head('Today', 'By the end of the lesson you can…') + '<div class="body">' + ''.join(f'<div class="goal"><i>0{i + 1}</i>{e(g)}</div>' for i, g in enumerate(u['can'])) + '</div>'))
    for bi, b in enumerate(u['blocks']):
        t = b['t']; seed = f'{deck}-{bi}'
        if t == 'warm':
            S.append(page(head(b.get('eb', 'Warm-up · pairs'), e(b.get('title', 'Warm-up'))) + '<div class="body"><ol class="q">' + ''.join(f'<li>{e(q)}</li>' for q in b['q']) + '</ol></div>'))
        elif t == 'vocab':
            ws = b['words']
            for i, pair in enumerate(chunks(ws, 2)):
                S.append(page(head(f'{b.get("eb", "Vocabulary")} · {i * 2 + 1}–{i * 2 + len(pair)} of {len(ws)}', e(b.get('title', 'New words'))) + '<div class="body grid2">' + ''.join(
                    f'<div class="card word"><div class="w">{e(w["w"])}</div><div class="p">{e(w.get("p", ""))}</div><div class="d">{e(w["d"])}</div>' + (f'<div class="x">“{e(w["e"])}”</div>' if w.get('e') else '') + '</div>' for w in pair) + '</div>'))
        elif t == 'match':
          for gi, ps in enumerate(chunks(b['pairs'], 6)):
            r = rnd(seed + str(gi)); order = list(range(len(ps))); r.shuffle(order)
            S.append(page(head(b.get('eb', 'Language'), e(b.get('title', 'Match'))) + (f'<p class="lead">{e(b["lead"])}</p>' if b.get('lead') else '') + '<div class="body cols"><ol class="q sm">' + ''.join(f'<li>{e(a)}</li>' for a, _ in ps) + '</ol><div>' +
                          ''.join(f'<div class="chip" style="display:block;margin-bottom:12px;font-size:27px;padding:6px 18px"><b style="color:#9A7B3C;margin-right:10px">{"abcdefghij"[j]}</b>{e(ps[k][1])}</div>' for j, k in enumerate(order)) + '</div></div>'))
            S.append(page(head(b.get('eb', 'Language') + ' · answers', 'Answers') + '<div class="body"><ol class="q sm">' + ''.join(f'<li>{e(a)} <span class="ans">{"abcdefghij"[order.index(i)]} · {e(bb)}</span></li>' for i, (a, bb) in enumerate(ps)) + '</ol></div>'))
        elif t == 'gaps':
            its = b['items']
            for part in chunks(its, 7):
                bank = b.get('bank') or sorted({a for _, a in its})
                S.append(page(head(b.get('eb', 'Practice'), e(b.get('title', 'Complete the sentences'))) + '<div class="body">' + ('<div class="bank">' + ''.join(f'<span class="chip">{e(x)}</span>' for x in bank) + '</div>' if b.get('showbank', True) else '') + '<ol class="q sm">' + ''.join(f'<li>{gap(q)}</li>' for q, _ in part) + '</ol></div>'))
                S.append(page(head(b.get('eb', 'Practice') + ' · answers', 'Answers') + '<div class="body"><ol class="q sm">' + ''.join(f'<li>{gap(q, a)}</li>' for q, a in part) + '</ol></div>'))
        elif t == 'talk':
            S.append(page(head(b.get('eb', 'Speaking · pairs'), e(b.get('title', 'Talking point'))) + (f'<p class="lead">{e(b["lead"])}</p>' if b.get('lead') else '') + '<div class="body tcards">' + ''.join(f'<div class="tcard"><i>{i + 1}</i>{e(q)}</div>' for i, q in enumerate(b['q'])) + '</div>'))
        elif t == 'listen':
            first = len(S) + 1; lid = f'{deck}-{first}'; url = f'https://intellectfirst.com/listen/{lid}/'
            sp = {}
            for s_, g, _ in b['script']: sp.setdefault(s_, ('ABCDEFG'[len(sp)], 'af' if g == 'f' else 'am'))
            SCRIPTS.append({'deck': deck, 'slide': first, 'kind': 'listening', 'situation': b.get('intro', ''), 'listen_for': ' '.join(q for q, _ in b.get('ex', [])[:2]),
                            'speakers': {k: s_ for s_, (k, v) in sp.items()}, 'voices': {k: v for s_, (k, v) in sp.items()}, 'lines': [[sp[s_][0], tx] for s_, g, tx in b['script']]})
            S.append(page(head('Listening', e(b['title'])) + f'<div class="body" style="max-width:930px"><p class="big" style="font-size:40px">{e(b.get("intro", ""))}</p><p class="tip">Listen once for the main idea, then answer the questions. <b>Speakers:</b> {e(", ".join(sp))}</p></div>'
                          f'<div class="qr" style="bottom:140px;width:260px"><img src="{qr_data(url)}" style="width:230px;height:230px"><b>Listen</b><small>{e(url.replace("https://", ""))}</small></div>'))
            if b.get('ex'):
                S.append(page(head('Listening', 'Listen and answer') + '<div class="body"><ol class="q sm">' + ''.join(f'<li>{e(q)}</li>' for q, _ in b['ex']) + '</ol></div>'))
                S.append(page(head('Listening · answers', 'Answers') + '<div class="body"><ol class="q sm">' + ''.join(f'<li>{e(q)} <span class="ans">{e(a)}</span></li>' for q, a in b['ex']) + '</ol></div>'))
            if b.get('show_script', True):
                lines = b['script']
                for j, part in enumerate(chunks(lines, 9)):
                    S.append(page(head('Listening · script' + (f' {j + 1}' if len(lines) > 9 else ''), e(b['title'])) + '<div class="body dlg">' + ''.join(f'<p><b>{e(s_)}</b>{e(tx)}</p>' for s_, g, tx in part) + '</div>'))
        elif t == 'lang':
            S.append(page(head(b.get('eb', 'Language point'), e(b['title'])) + f'<div class="body rule">{b["html"]}</div>'))
        elif t == 'game':
            S.append(page(head(b.get('eb', 'Game'), e(b['title'])) + '<div class="body">' + ''.join(f'<div class="goal"><i>0{i + 1}</i>{e(s_)}</div>' for i, s_ in enumerate(b['steps'])) + (f'<p class="tip">{e(b["note"])}</p>' if b.get('note') else '') + '</div>'))
        elif t == 'find':
            S.append(page(head('Speaking · whole class', 'Find someone who…') + '<div class="body"><table class="tbl"><tr><th>Find someone who…</th><th>Name</th></tr>' + ''.join(f'<tr><td>{e(x)}</td><td>__________</td></tr>' for x in b['items']) + '</table><p class="tip">Ask a follow-up question: <b>When? Why? How was it?</b></p></div>'))
        elif t == 'role':
            S.append(page(head('Speaking · roleplay', e(b.get('title', 'Roleplay'))) + '<div class="body role">' + ''.join(f'<div class="card"><h3>{e(x["title"])}</h3><p>{e(x["text"])}</p></div>' for x in (b['a'], b['b'])) + '</div>'))
        elif t == 'part':   # the three parts of a full lesson: Before the book, Book open, Wrap-up (director's standard, Nov 2026)
            S.append(page(head(f'Part {b["n"]} of 3', e(b['title'])) + f'<div class="body"><p class="big" style="font-size:44px">{e(b.get("sub", ""))}</p>' + (f'<p class="tip">{e(b["time"])}</p>' if b.get('time') else '') + '</div>'))
        elif t == 'book':   # open the IF coursebook: pages and what to do there
            S.append(page(head(f'Book open · pages {b["pages"]}', e(b['title'])) + '<div class="body">' + ''.join(f'<div class="goal"><i>0{i + 1}</i>{e(s_)}</div>' for i, s_ in enumerate(b['tasks'])) + (f'<p class="tip">{e(b["note"])}</p>' if b.get('note') else '') + '</div>'))
        elif t == 'key':    # answers to a coursebook task
            for part in chunks(b['items'], 8):
                S.append(page(head(b.get('eb', 'Book open · answers'), e(b['title'])) + '<div class="body"><ol class="q sm">' + ''.join(f'<li>{e(q)} <span class="ans">{e(a_)}</span></li>' for q, a_ in part) + '</ol>' + (f'<p class="tip">{e(b["note"])}</p>' if b.get('note') else '') + '</div>'))
        elif t == 'read':   # an original IF text, then questions and their answers
            S.append(page(head(b.get('eb', 'Reading'), e(b['title'])) + '<div class="body read">' + ''.join(f'<p>{e(x)}</p>' for x in b['text']) + '</div>'))
            S.append(page(head(b.get('eb', 'Reading'), e(b.get('qtitle', 'Read and answer'))) + '<div class="body"><ol class="q sm">' + ''.join(f'<li>{e(q)}</li>' for q, _ in b['q']) + '</ol></div>'))
            S.append(page(head(b.get('eb', 'Reading') + ' · answers', 'Answers') + '<div class="body"><ol class="q sm">' + ''.join(f'<li>{e(q)} <span class="ans">{e(a_)}</span></li>' for q, a_ in b['q']) + '</ol></div>'))
        elif t == 'debate':  # four statements; no model answers for opinions
            S.append(page(head('Debate · whole class', e(b.get('title', 'Agree or disagree?'))) + '<p class="lead">Stand on the AGREE side or the DISAGREE side. Give one reason, then answer one question from the other side.</p><div class="body tcards">' + ''.join(f'<div class="tcard"><i>{i + 1}</i>{e(q)}</div>' for i, q in enumerate(b['s'])) + '</div>'))
        elif t == 'project':
            S.append(page(head('Project · teams of 3', e(b['title'])) + f'<div class="body"><p class="big" style="font-size:34px">{e(b["task"])}</p>' + ''.join(f'<div class="goal"><i>0{i + 1}</i>{e(s_)}</div>' for i, s_ in enumerate(b['steps'])) + '</div>'))
            S.append(page(head('Project · how to pitch', 'Five moves, two minutes') + '<div class="body">' + ''.join(f'<div class="goal"><i>0{i + 1}</i>{x}</div>' for i, x in enumerate(['<b>Hook:</b> start with a question or a surprising fact.', '<b>Problem:</b> say what is missing or boring now.', '<b>Idea:</b> give your idea in one clear sentence.', '<b>Show it:</b> a picture, an example or a short demo.', '<b>Ask:</b> tell the class what you want them to do or vote for.'])) + '</div>'))
        elif t == 'write':
            S.append(page(head(b.get('eb', 'Writing'), e(b['title'])) + f'<div class="body"><p class="big" style="font-size:38px">{e(b["task"])}</p>' + (f'<p class="tip"><b>Use:</b> {e(", ".join(b["use"]))}</p>' if b.get('use') else '') + '</div>'))
    S.append(page(head('Wrap-up', 'Well done') + '<div class="body"><ul class="done">' + ''.join(f'<li><i>✓</i>{e(g)}</li>' for g in u.get('can', [])) + '</ul>' + (f'<div class="hw"><b>Homework</b> &nbsp;{e(u["hw"])}</div>' if u.get('hw') else '') + '</div>'))
    return S

def main():
    idxp = os.path.join(ROOT, 'lessons/index.json'); IDX = json.load(open(idxp)); byid = {d['id']: d for d in IDX['decks']}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('IF_CHROME') or None); pg = b.new_page(viewport={'width': 1440, 'height': 810}, device_scale_factor=4 / 3)
        for u in C['units']:
            deck = f'{C["id"]}-{str(u["n"]).replace(".", "-")}'
            slides = unit_slides(u, deck)
            if ONLY and str(u['n']) not in ONLY: continue
            d = os.path.join(ROOT, 'lessons', deck); os.makedirs(d, exist_ok=True)
            for f in os.listdir(d):
                if re.match(r'\d+(-\d+)?\.(webp|bin)$|steps\.json$', f): os.remove(os.path.join(d, f))
            h = hashlib.md5()
            for i, s in enumerate(slides, 1):
                if 'class="s title' not in s: s = s.replace('</div></body>', foot(u['n'], i) + '</div></body>')
                pg.set_content(s); pg.evaluate('document.fonts.ready')
                low = pg.evaluate("Math.max(...[...document.querySelectorAll('.body, .body *')].map(x => x.getBoundingClientRect().bottom), 0)")
                if low > 728:
                    for z in (0.92, 0.85, 0.78, 0.72, 0.66):
                        pg.evaluate(f"document.querySelector('.body').style.zoom = {z}")
                        low = pg.evaluate("Math.max(...[...document.querySelectorAll('.body, .body *')].map(x => x.getBoundingClientRect().bottom), 0)")
                        if low <= 728: break
                    if low > 728: print('  STILL TOO LONG', deck, i, round(low), flush=True)
                im = Image.open(io.BytesIO(pg.screenshot(type='png'))).convert('RGB'); bio = io.BytesIO(); im.save(bio, 'WEBP', quality=88, method=6)
                open(os.path.join(d, f'{i}.webp'), 'wb').write(bio.getvalue()); h.update(bio.getvalue())
            rec = byid.get(deck)
            if not rec: rec = {'id': deck}; IDX['decks'].append(rec); byid[deck] = rec
            rec.update({'book': C['book'], 'unit': str(u['n']), 'title': u['title'], 'slides': len(slides), 'w': 1920, 'h': 1080, 'v': h.hexdigest()[:8], 'steps': 0, 'plain': True})
            print(deck, len(slides), 'slides', flush=True)
        b.close()
    json.dump(IDX, open(idxp, 'w'), ensure_ascii=False, separators=(',', ':'))
    sp = os.path.join(ROOT, 'tools/listen/ef-scripts.json'); EF = json.load(open(sp)); decks = {x['deck'] for x in SCRIPTS}
    json.dump([x for x in EF if x['deck'] not in decks] + SCRIPTS, open(sp, 'w'), ensure_ascii=False, indent=1)
    print(len(SCRIPTS), 'audio scripts')

main()
