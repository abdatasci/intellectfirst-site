#!/usr/bin/env python3
"""Makes the MP3 of each IF listening script in tools/listen/ef-scripts.json whose id starts with the given prefixes,
from the site's own voices (/api/voice: each line once, then kept; the site's daily character limit applies), and
writes them to listen/audio/<id>.mp3. Then run:  python3 tools/build-listen.py listen/audio listen/audio

    python3 tools/listen/make-audio.py ef-a2- ef-b2- …
"""
import json, os, sys, subprocess, urllib.parse, time, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = json.load(open(os.path.join(ROOT, 'tools/listen/ef-scripts.json')))
OUT = os.path.join(ROOT, 'listen/audio'); os.makedirs(OUT, exist_ok=True)
W = os.path.join(tempfile.gettempdir(), 'iflisten'); os.makedirs(W, exist_ok=True)
def silence(name, secs):
    p = os.path.join(W, name)
    if not os.path.exists(p): subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(secs), '-c:a', 'libmp3lame', '-b:a', '64k', p], check=True)
    return p
gap, lead = silence('gap.mp3', 0.7), silence('lead.mp3', 1.2)
for x in D:
    if not any(x['deck'].startswith(p) for p in sys.argv[1:]): continue
    lid = x['deck'] + ('' if sum(1 for y in D if y['deck'] == x['deck']) == 1 and not x.get('kind') else '-%d' % x['slide'])
    if os.path.exists(os.path.join(OUT, lid + '.mp3')): continue
    d = os.path.join(W, lid); os.makedirs(d, exist_ok=True); files = []
    for i, (s, t) in enumerate(x['lines']):
        f = os.path.join(d, '%02d.mp3' % i); files.append(f)
        if os.path.exists(f) and os.path.getsize(f) > 1000: continue
        url = 'https://intellectfirst.com/api/voice?v=' + x['voices'][s] + '&t=' + urllib.parse.quote(t)
        for a in range(4):
            r = subprocess.run(['curl', '-s', '--max-time', '60', '-o', f, '-w', '%{http_code}', '-H', 'Referer: https://intellectfirst.com/me/', url], capture_output=True, text=True)
            if r.stdout == '200' and os.path.getsize(f) > 1000: break
            time.sleep(3)
        else:
            print('STOP at', lid, 'line', i, 'http', r.stdout, (open(f, 'rb').read()[:80] if os.path.exists(f) else b''), flush=True); sys.exit(2)
    lst = os.path.join(W, 'l.txt')
    open(lst, 'w').write("file '%s'\n" % lead + ''.join("file '%s'\nfile '%s'\n" % (f, gap) for f in files) + "file '%s'\n" % lead)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '64k', os.path.join(OUT, lid + '.mp3')], check=True)
    print(lid, flush=True)
