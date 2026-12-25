import cv2,numpy as np,os
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../kz'); os.makedirs(D,exist_ok=True); T=0
N=dict(ola='00',ri='05',surpresa='06',pensa='07',anima='10',calmo='12',confiante='13',plano='14',sono='03',triste='19',duvida='04',forca='02',adora='15',nao='18')
Y0=84
for n,k in N.items():
    im=Image.open(f'pose/{k}.png').crop((0,Y0,1560,1280))
    for suf,w,q in (('',520,82),('-g',1200,83)):
        p=f'{D}/{n}{suf}.webp'; im.resize((w,round(1196*w/1560)),Image.LANCZOS).save(p,quality=q,method=6,alpha_quality=88); T+=os.path.getsize(p)
# a cara, para os sítios pequenos: o busto dentro de um círculo de cor
from PIL import ImageDraw
for n,k,cor in (('cara','00','#FFCC33'),('cara-pensa','07','#A48BFF'),('cara-ri','05','#35D6A4')):
    S=880; b=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(b); d.ellipse((0,0,S-1,S-1),fill=cor); im=Image.open(f'pose/{k}.png'); cx={'00':915,'07':880,'05':935}[k]; top={'00':64,'07':68,'05':40}[k]; c=im.crop((cx-S//2,top,cx+S//2,top+S)); b.alpha_composite(c); m=Image.new('L',(S,S),0); ImageDraw.Draw(m).ellipse((1,1,S-2,S-2),fill=255); b.putalpha(Image.fromarray(np.minimum(np.array(m),np.array(b)[...,3]))); b=b.resize((224,224),Image.LANCZOS); p=f'{D}/{n}.webp'; b.save(p,quality=86,method=6,alpha_quality=90); T+=os.path.getsize(p)
print(T//1024,'KB'); 
