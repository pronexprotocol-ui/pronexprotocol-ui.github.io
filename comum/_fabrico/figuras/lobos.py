# PRONEX · os lobos do cérebro em cor, por cima da figura 3D de Psicologia (comum/materias/psicologia-g.webp ou psicologia.webp). Cada zona é um polígono que segue os sulcos; a cor muda, a luz fica a mesma.
# python3 comum/_fabrico/figuras/lobos.py   → comum/objetos/cerebro/{tudo,frontal,parietal,temporal,occipital,cerebelo,tronco}.webp
import os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..')); f=[p for p in ('comum/materias/psicologia-g.webp','comum/materias/psicologia.webp') if os.path.exists(f'{R}/{p}')][0]
I=Image.open(f'{R}/{f}').convert('RGBA'); K=I.width/700
Z={ # polígonos num quadro de 700
 'frontal':[(486,20),(482,70),(486,108),(474,150),(462,190),(436,226),(402,262),(396,300),(420,318),(452,318),(476,322),(494,348),(520,372),(506,452),(470,520),(560,540),(720,480),(720,20)],
 'temporal':[(300,352),(326,342),(352,372),(384,392),(430,414),(468,402),(500,362),(520,374),(506,452),(470,522),(380,540),(276,512),(180,480),(196,420),(232,420),(290,420),(312,400)],
 'occipital':[(0,90),(120,120),(130,180),(150,240),(196,300),(196,340),(196,420),(180,452),(150,452),(60,415),(0,420)],
 'cerebelo':[(0,418),(60,414),(110,430),(150,452),(190,456),(196,476),(236,498),(284,512),(262,545),(232,568),(200,600),(0,600)],
 'tronco':[(236,560),(262,545),(284,512),(360,506),(340,560),(320,700),(190,700),(190,602),(232,570)]}
COR={'frontal':(91,124,255),'parietal':(255,204,51),'temporal':(53,214,164),'occipital':(255,127,102),'cerebelo':(178,130,255),'tronco':(255,140,198)}
A=np.asarray(I).astype('f4')/255; L=A[...,:3]@np.array([.3,.59,.11],'f4'); al=A[...,3]
def masc(n):
    m=Image.new('L',(I.width*2,I.height*2),0); ImageDraw.Draw(m).polygon([(x*K*2,y*K*2) for x,y in Z[n]],fill=255); return np.asarray(m.resize(I.size,Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.6*K))).astype('f4')/255
M={n:masc(n) for n in Z}; ocupa=np.zeros_like(L)
for n in ['tronco','cerebelo','temporal','occipital','frontal']: M[n]=M[n]*(1-ocupa); ocupa=np.clip(ocupa+M[n],0,1)
M['parietal']=1-ocupa
ref=np.median(L[al>.9])
def tinge(cor,forca=1):
    c=np.array(cor,'f4')/255; k=(L/ref)[...,None]; x=np.where(k<1,c*(k**1.15),c+(1-c)*np.clip((k-1)*1.25,0,1)); return x
def grava(rgb,n):
    o=np.dstack([np.clip(rgb,0,1),al]); Image.fromarray((o*255+.5).astype('u1'),'RGBA').save(f'{R}/comum/objetos/cerebro/{n}.webp',quality=84,method=6)
t=sum(tinge(COR[n])*M[n][...,None] for n in COR); grava(t,'tudo')
base=tinge((214,220,244))
for n in COR: grava(base*(1-M[n][...,None])+tinge(COR[n])*M[n][...,None],n)
