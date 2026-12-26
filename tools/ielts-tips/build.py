"""IF IELTS EDGE tips page: a/ielts/tips/tips.json -> a/ielts/tips/index.html
Run from the repo root: python3 tools/ielts-tips/build.py
The PDF button appears when a/ielts/tips/IF-IELTS-EDGE-Tip-Bank.pdf exists."""
import json, os
from html import escape
D = 'a/ielts/tips/'
PDF = 'IF-IELTS-EDGE-Tip-Bank.pdf'
data = json.load(open(D + 'tips.json', encoding='utf8'))
tips = data['tips']
e = lambda x: escape(x).replace('\n', '<br>')
SK = ['listening', 'reading', 'writing', 'speaking']

def card(t):
    src = ', '.join(f'<a href="{escape(s["url"])}" target="_blank" rel="noopener">{e(s["name"])}</a>' for s in t['sources'])
    cls = f'<p>In class: {e(t["inClass"])}</p>' if t.get('inClass') else ''
    return f'''<article class="tip" id="{t['id']}" data-skill="{t['skill']}" tabindex="-1">
<header><p class="kicker"><a class="tid" href="#{t['id']}" aria-label="Link to tip {t['id']}">{t['id']}</a> · {e(t['topic'])}</p><h3>{e(t['title'])}</h3></header>
<div class="grid"><section class="move"><h4>The move</h4><p>{e(t['move'])}</p><h4>Why it works</h4><p>{e(t['why'])}</p></section>
<div class="side"><section class="trap"><h4><span aria-hidden="true">⚠ </span>Common trap</h4><p>{e(t['trap'])}</p></section>
<section class="try"><h4>Try it · {t['seconds']} sec</h4><p>{e(t['task'])}</p><details><summary>Check your answer</summary><p>{e(t['answer'])}</p></details></section></div></div>
<footer><p>Official sources: {src}</p>{cls}</footer></article>'''

secs = ''
for k in SK:
    l = [t for t in tips if t['skill'] == k]
    secs += f'<section aria-labelledby="h-{k}" class="skillsec" data-skill="{k}"><h2 class="skill" id="h-{k}">{k.title()} · {len(l)} tips</h2>\n' + '\n'.join(map(card, l)) + '\n</section>\n'
btns = ''.join(f'<button type="button" data-f="{k}" aria-pressed="{"true" if k == "all" else "false"}">{k.title()}</button>' for k in ['all'] + SK)
pdf = f'<p><a class="pdf" href="{PDF}" download>Download the tip bank (PDF, {os.path.getsize(D + PDF) / 1048576:.1f} MB)</a></p>' if os.path.exists(D + PDF) else ''
page = open('tools/ielts-tips/page.html', encoding='utf8').read()
for a, b in (('{{N}}', str(len(tips))), ('{{CHECKED}}', data['checked']), ('{{PDF}}', pdf), ('{{BUTTONS}}', btns), ('{{SECTIONS}}', secs)):
    page = page.replace(a, b)
open(D + 'index.html', 'w', encoding='utf8').write(page)
print(len(tips), 'tips; PDF button:', bool(pdf))
