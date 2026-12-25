import os,glob,sys
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../objetos'); T=0; n=0
for f in sorted(glob.glob('gde/*.png')):
    k=os.path.basename(f)[:-4]
    if os.path.getsize(f)<2000: continue
    im=Image.open(f).convert('RGBA'); n+=1
    for suf,px,q in (('',256,84),('-g',640,86)): p=f'{D}/{k}{suf}.webp'; im.resize((px,px),Image.LANCZOS).save(p,quality=q,method=6,alpha_quality=90); T+=os.path.getsize(p)
print(n,'objetos',T//1024,'KB')
