# PRONEX · passa os renders do Blender (PNG 600 px) para comum/pecas/: nome-g.webp (600 px) e nome.webp (300 px).
# Uso: python exportar.py <pasta com os PNG>
import sys,glob,os
from PIL import Image
o=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','pecas'); os.makedirs(o,exist_ok=True); t=0
for f in sorted(glob.glob(os.path.join(sys.argv[1],'*.png'))):
    n=os.path.basename(f)[:-4]; im=Image.open(f).convert('RGBA')
    if im.width<600: continue
    im.save(f'{o}/{n}-g.webp',quality=82,method=6,alpha_quality=90); im.resize((300,300),Image.LANCZOS).save(f'{o}/{n}.webp',quality=84,method=6,alpha_quality=90)
    a,b=os.path.getsize(f'{o}/{n}.webp'),os.path.getsize(f'{o}/{n}-g.webp'); t+=a; print(n,a//1024,b//1024)
print('pequenas:',t//1024,'KB')
