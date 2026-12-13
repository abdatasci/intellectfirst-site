#!/usr/bin/env python3
"""A PowerPoint copy of an IF Classroom deck for the director's Mac: each slide is the site's picture, and each click
patch is a picture that appears on click (the same clicks as on the site).

    python3 tools/pet-teens/to-pptx.py lessons/pet-teens-1-1 out.pptx
"""
import sys, os, io, json
from PIL import Image
from pptx import Presentation
from pptx.util import Emu
from lxml import etree

src, dst = sys.argv[1], sys.argv[2]
steps = json.load(open(os.path.join(src, 'steps.json')))
n = len([f for f in os.listdir(src) if f.split('.')[0].isdigit() and f.endswith('.webp')])
W0, H0 = Image.open(os.path.join(src, '1.webp')).size
prs = Presentation(); prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
sx = prs.slide_width / W0
NS = 'http://schemas.openxmlformats.org/presentationml/2006/main'

def png(path):
    b = io.BytesIO(); Image.open(path).convert('RGB').save(b, 'PNG'); b.seek(0); return b

def timing(ids):
    # one "on click" appear effect per patch, in order
    pars = ''
    for k, sid in enumerate(ids):
        pars += (f'<p:par><p:cTn id="{3 + k * 4}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>'
                 f'<p:par><p:cTn id="{4 + k * 4}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                 f'<p:par><p:cTn id="{5 + k * 4}" presetID="1" presetClass="entr" presetSubtype="0" fill="hold" nodeType="clickEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                 f'<p:set><p:cBhvr><p:cTn id="{6 + k * 4}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{sid}"/></p:tgtEl>'
                 f'<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
                 f'</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>')
    return etree.fromstring(f'<p:timing xmlns:p="{NS}"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
                            f'<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>{pars}</p:childTnLst></p:cTn>'
                            f'<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
                            f'<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
                            f'</p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>')

for i in range(1, n + 1):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    s.shapes.add_picture(png(os.path.join(src, f'{i}.webp')), 0, 0, prs.slide_width, prs.slide_height)
    ids = []
    for k, (x, y) in enumerate(steps.get(str(i), []), 1):
        p = os.path.join(src, f'{i}-{k}.webp'); w, h = Image.open(p).size
        pic = s.shapes.add_picture(png(p), Emu(int(x * sx)), Emu(int(y * sx)), Emu(int(w * sx)), Emu(int(h * sx)))
        ids.append(pic.shape_id)
    if ids: s._element.append(timing(ids))
prs.save(dst)
print(dst, n, 'slides', sum(len(v) for v in steps.values()), 'clicks')
