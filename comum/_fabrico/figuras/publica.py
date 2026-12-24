# passa os objetos para comum/objetos: nome.webp (256) e nome-g.webp (640)
import cv2,os,sys,glob
from PIL import Image
A=os.path.dirname(os.path.abspath(__file__)); S=os.environ.get('SAI') or A+'/out'; D=os.path.abspath(A+'/../../objetos'); os.makedirs(D,exist_ok=True); T=0
for f in sorted(glob.glob(S+'/*.png')):
    n=os.path.basename(f)[:-4]
    if sys.argv[1:] and n not in sys.argv[1:]: continue
    if n in ('cubo','telemovel','pasta','janela'): continue
    im=Image.open(f).convert('RGBA')
    if im.width<640: print('pequeno',n); 
    for suf,px,q in (('',256,84),('-g',640,86)): p=f'{D}/{n}{suf}.webp'; im.resize((px,px),Image.LANCZOS).save(p,quality=q,method=6,alpha_quality=90); T+=os.path.getsize(p)
print('total KB',T//1024)
