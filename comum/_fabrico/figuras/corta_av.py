# do desenho inteiro ao busto: a cabeça ocupa o quadrado e os ombros saem por baixo
import sys,glob,os; from PIL import Image; import re
from av2d import A
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../avatares'); T=[]
for n,(f,c) in A.items():
    p=f'av2d/{n}.png'
    if not os.path.exists(p): continue
    im=Image.open(p).convert('RGBA'); b=im.getchannel('A').getbbox(); w,h=b[2]-b[0],b[3]-b[1]; lado=int(max(h*.74,w*.9)*(1.12 if n=='coruja' else 1)); cx=(b[0]+b[2])//2; y0=b[1]-int(lado*.05); o=Image.new('RGBA',(lado,lado),c); o.alpha_composite(im.crop((cx-lado//2,y0,cx-lado//2+lado,y0+lado))); o=o.convert('RGB').resize((320,320),Image.LANCZOS); T.append(o)
    if 'grava' in sys.argv: o.save(f'{D}/{n}.webp',quality=88,method=6)
F=Image.new('RGB',(320*5,640)); [F.paste(o,(i%5*320,i//5*320)) for i,o in enumerate(T)]; F.save('/tmp/a.jpg',quality=90)
