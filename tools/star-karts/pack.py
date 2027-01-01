"""python3 pack.py out: the PNG pictures of render.mjs become WebP in a/star-karts/art"""
import sys, os, glob, shutil
from PIL import Image
src, dst = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../a/star-karts/art'); os.makedirs(dst, exist_ok=True); n = 0
for f in glob.glob(src + '/*.png'):
    k = os.path.basename(f)[:-4]; im = Image.open(f)
    if k.startswith('place-'): im = im.convert('RGB').resize((640, 400), Image.LANCZOS)
    im.save(f'{dst}/{k}.webp', quality=80, method=6); n += os.path.getsize(f'{dst}/{k}.webp')
shutil.copy(src + '/atlas.json', dst); print(n // 1024, 'KB')
