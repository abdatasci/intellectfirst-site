import sys, subprocess, numpy as np, re
sys.path.insert(0,'/tmp/scr')
from full import compose
from PIL import Image, ImageOps
def ocr(img, psm='7'):
    import os,tempfile; fd,pth=tempfile.mkstemp(suffix='.png'); os.close(fd); img.save(pth)
    r=' '.join(subprocess.run(['tesseract',pth,'-','--psm',psm],capture_output=True,text=True).stdout.split()); os.remove(pth); return r
def lines(did,n):
    im=compose(did,n).convert('L'); w,h=im.size; a=np.array(im)
    m=a>235
    rows=m.sum(1)
    bands=[];y=int(h*0.2)
    while y<int(h*0.92):
        if rows[y]>0.3*w:
            y0=y
            while y<h and rows[y]>0.3*w: y+=1
            if y-y0>12: bands.append((y0,y))
        y+=1
    out=[]
    for y0,y1 in bands:
        mid=y0+4; xs=np.where(m[mid])[0]
        # biggest run
        runs=np.split(xs,np.where(np.diff(xs)>3)[0]+1); r=max(runs,key=len); x0,x1=r[0],r[-1]
        side='L' if x0>0.08*w else 'R'
        crop=im.crop((x0+4,y0+2,x1-4,y1-2)); crop=crop.resize((crop.size[0]*3,crop.size[1]*3),Image.LANCZOS)
        t=ocr(crop)
        # chip: left of bubble (L) or right (R)
        cx=(10,x0-8) if side=='L' else (x1+8,w-10)
        chip=im.crop((cx[0],y0,cx[1],y1)); chip=ImageOps.invert(chip).resize((chip.size[0]*4,chip.size[1]*4),Image.LANCZOS)
        name=re.sub(r'[^A-Za-z ]','',ocr(chip)).strip()
        out.append((side,name,t))
    return out
if __name__=='__main__':
    for x in lines(sys.argv[1],int(sys.argv[2])): print(x)
