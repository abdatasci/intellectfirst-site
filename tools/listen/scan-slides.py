import json, os, sys, subprocess
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
R='/home/claude/intellectfirst-site/lessons/'
def one(a):
    did,n=a
    try:
        im=Image.open(f'{R}{did}/{n}.webp').convert('L'); w,h=im.size
        c=im.crop((0,int(h*0.04),int(w*0.62),int(h*0.13)))
        p=f'/tmp/scr/t_{did}_{n}.png'; c.save(p)
        t=subprocess.run(['tesseract',p,'-','--psm','6'],capture_output=True,text=True).stdout
        os.remove(p); return did,n,' '.join(t.split())
    except Exception as e: return did,n,'ERR '+str(e)
if __name__=='__main__':
    books=sys.argv[1].split(',')
    d=json.load(open(R+'index.json'))['decks']
    jobs=[(x['id'],n) for x in d if x['book'] in books and x.get('plain') for n in range(1,x['slides']+1)]
    out=open('/tmp/scr/heads.tsv','a')
    with ProcessPoolExecutor(2) as ex:
        for did,n,t in ex.map(one,jobs,chunksize=20):
            out.write(f'{did}\t{n}\t{t}\n'); out.flush()
