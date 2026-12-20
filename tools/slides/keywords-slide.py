#!/usr/bin/env python3
"""Redraw a textbook deck's first key-words slide in the PET / IF General English "Key words" style (director, 20 Dec 2026).

    python3 tools/slides/keywords-slide.py deck.pptx out_dir [slide number]

Reads the old "VOCABULARY · GUESS, REVEAL, SAY" slide of an IF Classroom deck (meaning -> guess the word) and draws the new one:
the words on the left, each meaning appears on a click. The "Also in the Vocabulary Bank" panel is left out.
Writes out_dir/N.webp, out_dir/N-k.webp and out_dir/steps.json ({"N": [[x, y], ...]}), 2880 x 1620 like the other decks,
plus out_dir/words.json (what was read, for checking).
"""
import os, sys, re, json, importlib.util
from pptx import Presentation
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sp = importlib.util.spec_from_file_location('ifb', os.path.join(ROOT, 'tools/ifge-a1/build.py'))
B = importlib.util.module_from_spec(sp); sp.loader.exec_module(B)
e = B.e


def texts(shapes):
    for sh in shapes:
        if sh.shape_type == 6: yield from texts(sh.shapes)
        elif sh.has_text_frame and sh.text_frame.text.strip(): yield sh.name, sh.text_frame.text.strip()


def read(pptx, want=None):
    p = Presentation(pptx)
    for n, s in enumerate(p.slides, 1):
        t = list(texts(s.shapes))
        if not t or (want and n != want): continue
        if not want and not t[0][1].upper().startswith('VOCABULARY · GUESS, REVEAL'): continue
        title = re.sub(r'(?<!Question)\s+(words|Vocab Bank|Vocabulary)$', '', t[1][1]).strip()   # old titles such as "Crime words", "Word building Vocab Bank"
        foot = next((x for _, x in t if x.startswith('IF Academy')), '')
        items, i = [], 0
        while i < len(t):
            name, x = t[i]
            if name.startswith('Oval') and re.fullmatch(r'\d+', x) and i + 1 < len(t):
                mean = t[i + 1][1]; j = i + 2
                while j < len(t) and t[j][1] == '?': j += 1
                if j < len(t):
                    word = t[j][1]; ph = ''
                    m = re.match(r'(.*?)\s*(/[^/]+/)\s*$', word)
                    if m: word, ph = m.group(1), m.group(2)
                    items.append([word, ph, mean]); i = j + 1; continue
            if x.upper().startswith('ALSO IN THE'): break
            i += 1
        return n, title, foot, items
    return None


def page(title, foot, n, items):
    body = '<div class="wt">' + ''.join(
        f'<div class="card w">{e(w)}<small>{e(ph)}</small></div><div class="card m"><span{B.k(i + 1)}>{e(m)}</span></div>'
        for i, (w, ph, m) in enumerate(items)) + '</div>'
    head = B.shead('VOCABULARY', title, 'Say each word. Guess the meaning, then click.', [('6 min', ''), ('✓ Meanings on click', 'gr')])
    ft = f'<div class="ft"><span>{e(foot)}</span><span>{n}</span></div>'
    return B.spage(head + f'<div class="body" style="margin-top:12px">{body}</div>', '', ft)


def main(pptx, out, want=None):
    r = read(pptx, want)
    if not r or not r[3]: print('no key-words slide in', pptx); return 1
    n, title, foot, items = r
    os.makedirs(out, exist_ok=True)
    tmp = os.path.join(out, '_r')
    with sync_playwright() as p:
        br = p.chromium.launch(); pg = br.new_page(viewport={'width': 1440, 'height': 810}, device_scale_factor=2)
        B.render(pg, [page(title, foot, n, items)], tmp); br.close()
    st = json.load(open(os.path.join(tmp, 'steps.json')))
    for f in os.listdir(tmp):
        m = re.match(r'1(-\d+)?\.webp$', f)
        if m: os.replace(os.path.join(tmp, f), os.path.join(out, f'{n}{m.group(1) or ""}.webp'))
    json.dump({str(n): st.get('1', [])}, open(os.path.join(out, 'steps.json'), 'w'), separators=(',', ':'))
    json.dump({'slide': n, 'title': title, 'items': items}, open(os.path.join(out, 'words.json'), 'w'), ensure_ascii=False, indent=1)
    for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)
    print(os.path.basename(pptx), 'slide', n, len(items), 'words', title)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else None))
