#!/usr/bin/env python3
"""No transcript on these pages: the IF texts stay in the lessons (IF App, IF Classroom), as course content is not public.

Builds the public listening pages of IF Academy's own exam courses (KET and PET), as in Linguahouse:
each listening has its own page with the audio, a link and a QR code.

    python3 tools/build-listen.py listen/audio listen/audio      (KET/PET MP3s, English File MP3s)

Input: tools/<pet|ket>/exam-booster.json (the IF texts) and one MP3 per listening (pet-01.mp3 …), made from the
site's ElevenLabs voices (/api/voice, the same clips the IF App plays): each line in the speaker's voice (women: Alice,
men: Daniel), 0.7 s between lines.
Writes: listen/audio/<id>.mp3 · listen/qr/<id>.svg · listen/<id>/index.html · listen/index.html (all, printable)
· listen/index.json (for IF Classroom's "🎧 Audio" button).
"""
import json, os, re, sys, shutil, html
import qrcode, qrcode.image.svg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1]
SRC_EF = sys.argv[2] if len(sys.argv) > 2 else None   # MP3s of the English File "IF script" listenings (ef-b1-4b.mp3 …)
EFBOOK = {'b-teens-a2': 'English for Teens A2–B1', 'b-teens-b1': 'English for Teens 13–15 (B1–B2)', 'b-teens-b2': 'English for Teens 16–18 (B2–C1)', 'b-yl-starters': 'IF Young Learners: Starters', 'b-yl-movers': 'IF Young Learners: Movers', 'b-yl-flyers': 'IF Young Learners: Flyers', 'b-ef-a0': 'English File Beginner (A0)', 'b-ef-a1': 'English File Elementary (A1)', 'b-ef-a2': 'English File Pre-intermediate (A2)',
          'b-ef-b1': 'English File Intermediate (B1)', 'b-ef-b1p': 'English File Intermediate Plus (B1+)', 'b-ef-b2': 'English File Upper-intermediate (B2)',
          'b-ef-c1': 'English File Advanced (C1)', 'b-ef-c1p': 'English File Advanced Plus (C1+)', 'b-gold-b2': 'Gold Experience (B2)',
          'b-ge-a1': 'IF General English A1', 'b-ge-a2': 'IF General English A2', 'b-ge-b1': 'IF General English B1', 'b-ge-b2': 'IF General English B2', 'b-ge-c1': 'IF General English C1', 'b-ge-c2': 'IF General English C2', 'b-speak-a2b1': 'IF Speak A2–B1', 'b-conv-b2': 'IF Conversation B2'}
BASE = 'https://intellectfirst.com/listen/'
BOOK = {'pet': ('PET', 'B1 Preliminary', 'Unit'), 'ket': ('KET', 'A2 Key', 'Unit')}
OUT = os.path.join(ROOT, 'listen')
os.makedirs(os.path.join(OUT, 'audio'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'qr'), exist_ok=True)
e = html.escape

CSS = """:root{--navy:#0b1f3a;--gold:#b08a3e;--gold-soft:#e9dcc0;--milk:#faf7f0;--serif:Cambria,"Cormorant Garamond",Georgia,"Times New Roman",serif;--sans:Calibri,"Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif}
*{box-sizing:border-box}body{margin:0;background:var(--milk);color:var(--navy);font-family:var(--sans);font-size:17px;line-height:1.5}
header{display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:3px solid var(--gold);background:#fff}
header img{width:40px;height:40px}header b{font-family:var(--serif);font-size:20px;display:block;line-height:1.1}header small{color:var(--gold);letter-spacing:.14em;text-transform:uppercase;font-size:11px;font-weight:700}
main{max-width:720px;margin:0 auto;padding:26px 20px 60px}
.eyebrow{color:var(--gold);letter-spacing:.16em;text-transform:uppercase;font-size:12px;font-weight:700}
h1{font-family:var(--serif);font-size:32px;line-height:1.15;margin:6px 0 10px}
.sit{font-size:18px;color:#33415c;margin:0 0 18px}
.card{background:#fff;border-radius:18px;padding:18px 20px;box-shadow:0 10px 30px -18px rgba(11,31,58,.35);margin:16px 0}
.player{display:flex;flex-direction:column;gap:12px}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
button{font:inherit;border:0;border-radius:999px;padding:10px 16px;background:#eef1f6;color:var(--navy);font-weight:700;cursor:pointer}
button.on{background:var(--navy);color:#fff}
.play{width:64px;height:64px;padding:0;border-radius:50%;background:var(--navy);color:#fff;font-size:26px;display:grid;place-items:center}
.bar{flex:1;height:8px;border-radius:6px;background:#e6e9f0;position:relative;cursor:pointer;min-width:140px}.bar i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:var(--gold);width:0}
.time{font-variant-numeric:tabular-nums;color:#56637a;font-size:15px;min-width:92px;text-align:right}
ul{margin:6px 0 0;padding-left:22px}li{margin:4px 0}
details summary{cursor:pointer;font-weight:700}
.tr p{margin:8px 0}.tr b{color:var(--gold)}
.qrbox{display:flex;gap:16px;align-items:center}.qrbox img{width:120px;height:120px;background:#fff;border-radius:10px;padding:6px}
a{color:var(--navy)}footer{text-align:center;color:#7a859a;font-size:13px;margin-top:30px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.item{background:#fff;border-radius:16px;padding:14px;text-align:center;box-shadow:0 8px 24px -18px rgba(11,31,58,.4);break-inside:avoid}
.item img{width:150px;height:150px}.item b{display:block;font-family:var(--serif);font-size:16px;margin-top:6px}.item small{color:#56637a}
h2{font-family:var(--serif);margin:28px 0 10px}
@media print{header{border:0}.noprint{display:none}body{background:#fff}.item{box-shadow:none;border:1px solid #ddd}}"""

HEAD = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{t}</title><meta name="robots" content="noindex"><link rel="icon" href="/brand/favicon-64.png"><style>' + CSS + '</style></head><body><header><img src="/brand/if-shield-256.webp" alt=""><div><b>IF Academy</b><small>Listening</small></div></header>'

PLAYER_JS = """<script>(function(){var a=document.getElementById('au'),p=document.getElementById('pl'),b=document.getElementById('bar'),t=document.getElementById('tm');
function f(s){s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function u(){b.firstChild.style.width=(a.duration?a.currentTime/a.duration*100:0)+'%';t.textContent=f(a.currentTime)+' / '+f(a.duration);p.textContent=a.paused?'▶':'❚❚';p.setAttribute('aria-label',a.paused?'Play':'Pause')}
p.onclick=function(){a.paused?a.play():a.pause()};a.ontimeupdate=u;a.onloadedmetadata=u;a.onplay=u;a.onpause=u;a.onended=u;
b.onclick=function(e){var r=b.getBoundingClientRect();if(a.duration)a.currentTime=(e.clientX-r.left)/r.width*a.duration};
document.getElementById('back').onclick=function(){a.currentTime=Math.max(0,a.currentTime-5)};
document.querySelectorAll('[data-r]').forEach(function(x){x.onclick=function(){a.playbackRate=+x.dataset.r;document.querySelectorAll('[data-r]').forEach(function(y){y.classList.toggle('on',y===x)})}});u()})();</script>"""

index, items = {}, []
for bid in ['ket', 'pet']:
    eb = json.load(open(os.path.join(ROOT, 'tools', bid, 'exam-booster.json')))
    name, full, unitw = BOOK[bid]
    for k, v in eb.items():
        n = int(k[1:]); lid = '%s-%02d' % (bid, n); L = v['listen']
        mp3 = os.path.join(SRC, lid + '.mp3')
        if not os.path.exists(mp3):
            print('missing', lid); continue
        if os.path.abspath(mp3) != os.path.abspath(os.path.join(OUT, 'audio', lid + '.mp3')): shutil.copy(mp3, os.path.join(OUT, 'audio', lid + '.mp3'))
        url = BASE + lid + '/'
        img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=2)
        img.save(os.path.join(OUT, 'qr', lid + '.svg'))
        title = L['title']; unit_t = v['title']
        page = HEAD.replace('{t}', e(f'{name} · {unitw} {n} · {title}')) + '<main>' + \
            f'<div class="eyebrow">{name} · {e(full)} · {unitw} {n}: {e(unit_t)}</div><h1>{e(title)}</h1><p class="sit">{e(L.get("situation", ""))}</p>' + \
            '<div class="card player"><audio id="au" preload="metadata" src="/listen/audio/' + lid + '.mp3"></audio>' + \
            '<div class="row"><button class="play" id="pl" aria-label="Play">▶</button><div class="bar" id="bar"><i></i></div><span class="time" id="tm">0:00</span></div>' + \
            '<div class="row"><button id="back">⟲ 5 s</button><span style="color:#56637a;font-size:15px">Speed</span><button data-r="0.75">0.75×</button><button data-r="1" class="on">1×</button><button data-r="1.15">1.15×</button></div></div>' + \
            ('<div class="card"><b>Listen for</b><ul>' + ''.join(f'<li>{e(q)}</li>' for q in L.get('listen_for', [])) + '</ul></div>' if L.get('listen_for') else '') + \
            '' + \
            f'<div class="card qrbox noprint"><img src="/listen/qr/{lid}.svg" alt="QR code for this page"><div><b>Share this listening</b><br><a href="{url}">{url.replace("https://", "")}</a></div></div>' + \
            '<footer>IF Academy · Kostanay · original IF listening, voices by ElevenLabs</footer></main>' + PLAYER_JS + '</body></html>'
        os.makedirs(os.path.join(OUT, lid), exist_ok=True)
        open(os.path.join(OUT, lid, 'index.html'), 'w').write(page)
        index[lid] = {'book': 'b-' + bid, 'deck': lid, 'unit': n, 'title': title, 'url': url}
        items.append((bid, n, lid, title, unit_t))

# English File decks: IF's own listening scripts ("LISTENING · IF SCRIPT" slides), read from the slides into
# tools/listen/ef-scripts.json (speakers, voices, lines). Only the ones with an MP3 in SRC_EF are published.
if SRC_EF:
    import re as _re
    LIDX = {x['id']: x for x in json.load(open(os.path.join(ROOT, 'lessons', 'index.json')))['decks']}
    EF = json.load(open(os.path.join(ROOT, 'tools', 'listen', 'ef-scripts.json')))
    for x in EF:
        many = sum(1 for y in EF if y['deck'] == x['deck']) > 1 or bool(x.get('kind'))   # IF-built decks always name the slide (their QR codes do)
        lid = x['deck'] + ('-%d' % x['slide'] if many else '')
        mp3 = os.path.join(SRC_EF, lid + '.mp3')
        if not os.path.exists(mp3): continue
        dk = LIDX.get(x['deck']); bookt = EFBOOK.get(dk['book'], '') if dk else ''
        if os.path.abspath(mp3) != os.path.abspath(os.path.join(OUT, 'audio', lid + '.mp3')): shutil.copy(mp3, os.path.join(OUT, 'audio', lid + '.mp3'))
        url = BASE + lid + '/'
        qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=2).save(os.path.join(OUT, 'qr', lid + '.svg'))
        qs = [q.strip(' :;|•-') + '?' for q in _re.split(r'\?', x.get('listen_for', '')) if q.strip(' :;|•-')]
        kind = 'Reading' if x.get('kind') == 'reading' else 'Listening'
        title = kind + ' · ' + (dk['unit'] + ' ' + dk['title'] if dk else x['deck'])
        page = HEAD.replace('{t}', e(f'{bookt} · {title}')) + '<main>' + \
            f'<div class="eyebrow">{e(bookt)} · {e(dk["unit"] if dk else "")}: {e(dk["title"] if dk else "")}</div><h1>{kind}</h1><p class="sit">{e(x["situation"])}</p>' + \
            '<div class="card player"><audio id="au" preload="metadata" src="/listen/audio/' + lid + '.mp3"></audio>' + \
            '<div class="row"><button class="play" id="pl" aria-label="Play">▶</button><div class="bar" id="bar"><i></i></div><span class="time" id="tm">0:00</span></div>' + \
            '<div class="row"><button id="back">⟲ 5 s</button><span style="color:#56637a;font-size:15px">Speed</span><button data-r="0.75">0.75×</button><button data-r="1" class="on">1×</button><button data-r="1.15">1.15×</button></div></div>' + \
            ('<div class="card"><b>Listen for</b><ul>' + ''.join(f'<li>{e(q)}</li>' for q in qs) + '</ul></div>' if qs else '') + \
            f'<div class="card qrbox noprint"><img src="/listen/qr/{lid}.svg" alt="QR code for this page"><div><b>Share this listening</b><br><a href="{url}">{url.replace("https://", "")}</a></div></div>' + \
            '<footer>IF Academy · Kostanay · original IF listening, voices by ElevenLabs</footer></main>' + PLAYER_JS + '</body></html>'
        os.makedirs(os.path.join(OUT, lid), exist_ok=True)
        open(os.path.join(OUT, lid, 'index.html'), 'w').write(page)
        index[lid] = {'book': dk['book'] if dk else '', 'deck': x['deck'], 'slide': x['slide'], 'unit': dk['unit'] if dk else '', 'title': (dk['title'] if dk else '') + ' · ' + kind.lower(), 'url': url}
        items.append(('ef:' + (dk['book'] if dk else ''), dk['unit'] if dk else '', lid, (dk['title'] if dk else '') + (' · reading' if kind == 'Reading' else ''), ''))

# all listenings, printable (QR sheet for worksheets and the classroom wall)
body = HEAD.replace('{t}', 'IF Academy · listening') + '<main style="max-width:1000px"><div class="eyebrow">IF Academy · original courses</div><h1>Listening</h1>' + \
    '<p class="sit">Scan a code or open the link: each listening plays on any phone, no sign-in needed. <button class="noprint" onclick="print()">🖨 Print the QR codes</button></p>'
for bid in ['ket', 'pet']:
    name, full, unitw = BOOK[bid]
    body += f'<h2>{name} · {e(full)}</h2><div class="grid">'
    for b2, n, lid, title, unit_t in items:
        if b2 != bid: continue
        body += f'<a class="item" href="/listen/{lid}/" style="text-decoration:none;color:inherit"><img src="/listen/qr/{lid}.svg" alt=""><b>{unitw} {n} · {e(title)}</b><small>intellectfirst.com/listen/{lid}</small></a>'
    body += '</div>'
for bk in sorted({i[0] for i in items if i[0].startswith('ef:')}):
    body += f'<h2>{e(EFBOOK.get(bk[3:], bk[3:]))}</h2><div class="grid">'
    for b2, n, lid, title, _ in sorted([i for i in items if i[0] == bk], key=lambda i: (int(_re.match(r'\d+', str(i[1])).group()) if _re.match(r'\d+', str(i[1])) else 0, str(i[1]))):
        body += f'<a class="item" href="/listen/{lid}/" style="text-decoration:none;color:inherit"><img src="/listen/qr/{lid}.svg" alt=""><b>{e(str(n))} · {e(title)}</b><small>intellectfirst.com/listen/{lid}</small></a>'
    body += '</div>'
body += '</main></body></html>'
open(os.path.join(OUT, 'index.html'), 'w').write(body)
json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(index), 'listenings')
