# Avatares em 2D, no mesmo traço do Nex: uma figura por cor. python3 avatares.py -> av/<nome>.svg
import math,os
from nex import *
A={}
def m(cor): 
    def d(f): A[f.__name__]=(cor,f); return f
    return d
X=300
def esp2(P): return P+[(2*X-x,y) for x,y in reversed(P)]
def pol(P,n=10): return Polygon(cr(P,n,True)).buffer(0)
def lin(P,r,n=8): return LineString(cr(P,n,False) if n and len(P)>2 else P).buffer(r,10)
def esp3(f): return affinity.scale(f,-1,1,origin=(X,0))
def par(f): return [f,esp3(f)]
def tinta(f,cor,sem=1,e=11,amp=1.6): return p(f.buffer(e,12),T,sem,amp)+p(f,cor,sem+100,amp)
def olhos(y=300,dx=74,rx=22,ry=28,branco=None,br=(42,50)):
    s=''
    for k in (-1,1):
        if branco: s+=p(affinity.scale(Point(X+k*dx,y).buffer(1,32),*br),branco,20+k,1)
        s+=f'<ellipse cx="{X+k*(dx-5)}" cy="{y+3}" rx="{rx}" ry="{ry}" fill="{T}"/><circle cx="{X+k*(dx-5)+8}" cy="{y-8}" r="7" fill="#fff"/>'
    return s
def sorri(y=392,l=34,h=12): return p(lin([(X-l,y-h),(X,y+h*.6),(X+l,y-h)],6),T,40,.8)
def ombros(cor,cor2=None):
    f=pol([(X,470),(400,484),(500,530),(560,640),(X,680),(40,640),(100,530),(200,484)]); return tinta(f,cor,50)+(p(f.intersection(box(X-46,440,X+46,700)),cor2,52,1) if cor2 else '')
def sobr(y=238,dx=74,l=36,inc=6,e=8): return ''.join(p(LineString([(X+k*dx-l,y+k*inc),(X+k*dx+l,y-k*inc)]).buffer(e,8),T,60+k,.8) for k in (-1,1))
@m('#FFCC33')
def grifo():
    cab=pol([(X,96),(400,110),(470,190),(478,300),(430,410),(X,468),(170,410),(122,300),(130,190),(200,110)]); pen=unary_union([cab]+[f for a,b,c in (((150,150),(70,60),(250,120)),((122,240),(36,196),(160,340)),((130,330),(48,350),(210,430))) for f in par(Polygon(cr([a,((a[0]+b[0])/2-6,(a[1]+b[1])/2+12),b,((c[0]+b[0])/2,(c[1]+b[1])/2-4),c],8,False)).buffer(0))]).buffer(6).buffer(-6)
    s=ombros('#F4F7FF')+tinta(pen,'#FFFFFF',1); s+=p(pol([(X,250),(420,230),(440,330),(380,430),(X,458),(220,430),(160,330),(180,230)]),'#E3E9FF',3)
    s+=olhos(286,84,24,30)+sobr(232,86,40,9)
    b=pol([(X,300),(356,336),(350,392),(X,452),(250,392),(244,336)]); return s+tinta(b,'#FF9A3D',7,9)+p(lin([(256,380),(X,398),(344,380)],5),T,9,.8)
@m('#35D6A4')
def raposa():
    or_=par(Polygon([(150,250),(112,70),(278,150)]).buffer(-8).buffer(16)); cab=pol([(X,150),(420,170),(520,300),(470,390),(X,500),(130,390),(80,300),(180,170)]); f=unary_union([cab,*or_])
    s=ombros('#FF8A3D')+tinta(f,'#FF8A3D',1)
    for o in par(Polygon([(166,220),(140,116),(240,164)]).buffer(-6).buffer(10)): s+=p(o,T,3,1)
    for o in par(pol([(94,306),(190,310),(270,390),(X-8,484),(200,452),(132,390)])): s+=p(o.intersection(cab),'#FFFFFF',4,1.4)
    return s+olhos(300,82,22,28)+p(pol([(X,406),(330,412),(322,438),(X,450),(278,438),(270,412)]),T,6,1)
@m('#FF8CC6')
def gato():
    or_=par(Polygon([(140,250),(132,82),(276,160)]).buffer(-8).buffer(16)); cab=pol([(X,150),(410,164),(480,260),(470,390),(390,462),(X,480),(210,462),(130,390),(120,260),(190,164)]); f=unary_union([cab,*or_])
    s=ombros('#2A3FD6')+tinta(f,'#2B2F55',1)
    for o in par(Polygon([(164,214),(158,126),(236,168)]).buffer(-6).buffer(10)): s+=p(o,'#FF8CC6',3,1)
    s+=olhos(300,80,17,32,'#FFD84D',(44,44)); s+=p(Polygon([(280,374),(320,374),(300,396)]).buffer(5),'#FF8CC6',6,.8)
    s+=''.join(p(o,'#FFFFFF',9+i,.6) for i,o in enumerate([LineString([(90,372),(196,384)]).buffer(4),LineString([(96,424),(198,410)]).buffer(4),LineString([(510,372),(404,384)]).buffer(4),LineString([(504,424),(402,410)]).buffer(4)]))
    return s+p(lin([(262,414),(282,424),(300,404),(318,424),(338,414)],5),'#FFFFFF',8,.6)
@m('#6DBBFF')
def robo():
    cab=box(136,150,464,450).buffer(-50).buffer(60); ant=unary_union([LineString([(X,150),(X,86)]).buffer(9),Point(X,74).buffer(28)]); ou=par(box(92,250,140,350).buffer(-10).buffer(14))
    s=ombros('#F4F7FF','#5B7CFF')+tinta(ant,'#FFCC33',5)+''.join(tinta(o,'#FFCC33',6) for o in ou)+tinta(cab,'#F4F7FF',1); s+=p(box(176,216,424,384).buffer(-34).buffer(44),T,3,1.2)
    for k in (-1,1): s+=p(Point(X+k*66,290).buffer(27),'#4FE0D0',10+k,.8)
    return s+p(lin([(262,346),(X,362),(338,346)],7),'#4FE0D0',12,.6)
@m('#C0B2FF')
def astronauta():
    cap=Point(X,290).buffer(214,32); vis=affinity.scale(Point(X,300).buffer(1,32),156,146); s=ombros('#F4F7FF','#FF7F66')+tinta(cap,'#FFFFFF',1)+p(vis.buffer(10),T,2,1.4)+p(vis,'#FFD9B0',3,1.2)
    cab=unary_union([vis.intersection(box(0,0,600,232)),*[vis.intersection(q) for q in par(Polygon([(100,100),(250,226),(178,320),(100,330)]))]]).buffer(-5).buffer(5); s+=p(cab,'#5A2E1F',4,1.6)
    s+=olhos(312,60,18,24)+sobr(262,60,26,3,6)+sorri(388,28,10); return s+p(lin([(150,190),(206,132),(262,112)],10),'#FFFFFF',9,.6)
@m('#A48BFF')
def coruja():
    cab=pol([(X,120),(396,132),(474,220),(492,340),(440,460),(X,520),(160,460),(108,340),(126,220),(204,132)]); tu=par(Polygon([(150,220),(96,70),(268,136)]).buffer(-8).buffer(14)); f=unary_union([cab,*tu]); s=tinta(f,'#8A5A3C',1)
    s+=p(pol([(X,400),(400,390),(440,470),(400,560),(X,600),(200,560),(160,470),(200,390)]).intersection(cab),'#F3D9B8',3,1.4)
    for k in (-1,1): s+=p(Point(X+k*84,276).buffer(86,24),'#F3D9B8',4+k,1.4)+p(Point(X+k*80,280).buffer(54,24),'#FFFFFF',6+k,1)+p(Point(X+k*74,284).buffer(33,24),T,8+k,.8)+f'<circle cx="{X+k*74+11}" cy="270" r="10" fill="#fff"/>'
    return s+tinta(Polygon([(262,330),(338,330),(300,402)]).buffer(-4).buffer(8),'#FFB13D',10,8)
@m('#FF9A52')
def rita():
    cab=pol([(X,120),(420,136),(486,240),(490,380),(520,520),(470,600),(130,600),(80,520),(110,380),(114,240),(180,136)]); cara=pol([(X,210),(396,214),(428,300),(400,410),(X,470),(200,410),(172,300),(204,214)])
    s=p(cab.buffer(6),T,1,2.4)+p(pol([(X,470),(390,500),(470,560),(500,680),(100,680),(130,560),(210,500)]),'#FFFFFF',2,1.6)+p(box(262,440,338,540).buffer(6),'#E9B48C',11,1)+p(cara,'#F6C9A2',3,1.4)
    fr=pol([(150,300),(190,180),(300,150),(420,176),(452,300),(400,250),(330,226),(250,262),(190,250)]); s+=p(fr,T,4,2)
    s+=olhos(330,64,20,26)+sobr(280,64,26,2,6)+sorri(414,30,11); fone=lin([(108,330),(120,180),(210,96),(X,78),(390,96),(480,180),(492,330)],17)
    s+=p(fone.buffer(8),T,5,1.4)+p(fone,'#5B7CFF',6,1.2)
    for o in par(box(80,276,134,392).buffer(-14).buffer(20)): s+=tinta(o,'#5B7CFF',7,9)
    return s
@m('#FF7F66')
def tomas():
    cara=pol([(X,180),(404,190),(436,300),(408,420),(X,484),(192,420),(164,300),(196,190)]); s=ombros('#FFCC33')+p(box(256,440,344,520).buffer(8),'#7A4A2E',11,1)+''.join(tinta(o,'#8D5636',5,9) for o in par(Point(160,330).buffer(30)))+tinta(cara,'#8D5636',3)
    ca=pol([(140,240),(158,140),(230,78),(X,66),(370,78),(442,140),(460,240),(X,216)]); pa=pol([(120,250),(X,208),(480,250),(540,300),(430,280),(X,254),(170,280),(60,300)]); s+=tinta(ca,'#2A3FD6',6)+tinta(pa,'#1E2FAE',7)+p(Point(X,66).buffer(14),'#FFFFFF',8,.6)+tinta(Polygon([(X,112),(326,146),(X,180),(274,146)]).buffer(2),'#FFCC33',9,6)
    return s+olhos(340,68,20,26)+sobr(296,68,28,5,7)+sorri(420,34,12)
@m('#5B7CFF')
def dragao():
    cab=pol([(X,130),(396,150),(456,240),(446,340),(476,420),(400,490),(X,508),(200,490),(124,420),(154,340),(144,240),(204,150)]); ch=par(Polygon(cr([(176,196),(150,140),(150,40),(196,92),(250,150)],8,False)).buffer(5)); cr2=unary_union([Polygon([(X-34+i*34-24,150),(X-34+i*34,66-abs(i-1)*-18),(X-34+i*34+24,150)]).buffer(6) for i in range(3)])
    s=ombros('#35C98F')+''.join(tinta(o,'#FFE9B0',4) for o in ch)+tinta(cr2,'#FF7F66',5)+tinta(cab,'#4FE0A0',1)+p(pol([(X,372),(410,384),(440,430),(384,476),(X,492),(216,476),(160,430),(190,384)]),'#A8F2D0',3,1.4)
    for k in (-1,1): s+=p(affinity.scale(Point(X+k*40,410).buffer(1),9,13),T,8+k,.5)
    return s+olhos(280,78,22,30,'#FFFFFF',(42,50))+sobr(214,78,38,8)+p(lin([(230,446),(X,462),(370,446)],6),T,12,.6)
if __name__=='__main__':
    import cairosvg; os.makedirs('av',exist_ok=True); L=[]
    for n,(c,f) in A.items():
        g=f(); doc=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="{c}"/>{g}</svg>'; open(f'av/{n}.svg','w').write(doc); cairosvg.svg2png(bytestring=doc.encode(),write_to=f'av/{n}.png',output_width=300); print(n,len(doc))
    d=open('nex.svg').read(); d=re.sub(r'<svg[^>]*>','<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 -60 780 780"><rect x="0" y="-60" width="900" height="900" fill="#5B7CFF"/>',d) if 0 else d
