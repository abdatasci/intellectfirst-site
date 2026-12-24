"""python3 tools/ielts3d/pack.py <render dir>: PNG renders → small WebP files and charts.js (figures + label positions)."""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '../../app/pilot/ielts-change'); R = sys.argv[1]; os.makedirs(D + '/img', exist_ok=True)
C = json.load(open(HERE + '/charts.json')); G = json.load(open(R + '/geo.json'))
for n in ['base', 'diff', 'medal'] + list(C):
    im = Image.open(f'{R}/{n}.png').convert('RGBA')
    if n == 'medal': im = im.crop(im.getbbox()); s = max(im.size); q = Image.new('RGBA', (s, s)); q.paste(im, ((s - im.width) // 2, (s - im.height) // 2)); im = q.resize((480, 480), Image.LANCZOS)
    im.save(f'{D}/img/{n}.webp', quality=84, method=6)
open(D + '/charts.js', 'w').write('/* Made by tools/ielts3d/pack.py from charts.json and the renders. Do not edit by hand. */\nwindow.PILOT_CHARTS = ' + json.dumps(C) + ';\nwindow.PILOT_GEO = ' + json.dumps(G) + ';\n')
