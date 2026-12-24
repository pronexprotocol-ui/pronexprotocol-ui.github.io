# PRONEX · passa as capas de PNG para comum/capas/: python capas_webp.py <pasta com os PNG de capas.mjs>
# c dá nome.webp (1280) e nome-p.webp (512); h, v, q e l ficam nome-h.webp, etc.
import sys,glob,os
from PIL import Image
o=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','capas'); t=0
for f in sorted(glob.glob(os.path.join(sys.argv[1],'*-?.png'))):
    n,k=os.path.basename(f)[:-4].rsplit('-',1); im=Image.open(f).convert('RGB')
    S=[(n+'.webp',im,82),(n+'-p.webp',im.resize((512,288),Image.LANCZOS),80)] if k=='c' else [(n+'-'+k+'.webp',im,80)]
    for a,i,q in S: i.save(os.path.join(o,a),quality=q,method=6); t+=os.path.getsize(os.path.join(o,a))
print(t//1024,'KB')
