# O Nex em 2D: traço de tinta, poucas cores sólidas. Cada parte é um grupo com nome, para se animar.
import math, random, sys
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
from shapely import affinity
T='#0A0F2C'
rnd=random.Random(5)
def cr(P,n=10,fecha=True):
    """Catmull-Rom fechada"""
    Q=[]; m=len(P)
    for i in range(m if fecha else m-1):
        g=lambda k:P[k%m] if fecha else P[max(0,min(m-1,k))]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for j in range(n):
            t=j/n; Q.append(tuple(.5*((2*b[k])+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3) for k in (0,1)))
    return Q
def tosco(f,amp=2.2,passo=17,sem=1):
    """beira de pincel: o contorno treme um pouco, com ruído suave"""
    r=random.Random(sem); out=[]
    for g in (f.geoms if hasattr(f,'geoms') else [f]):
        for ring in (g.exterior,*g.interiors):
            L=ring.length; n=max(12,int(L/passo)); P=[]; v=[r.uniform(-1,1) for _ in range(n)]
            for i in range(n):
                a=ring.interpolate(i/n*L); b=ring.interpolate((i/n*L+1)%L); dx,dy=b.x-a.x,b.y-a.y; k=math.hypot(dx,dy) or 1
                e=(v[i]*.6+v[i-1]*.4)*amp; P.append((a.x-dy/k*e,a.y+dx/k*e))
            d='M%.1f %.1f'%P[0]
            for i in range(n):
                p0,p1=P[i],P[(i+1)%n]; mx,my=(p0[0]+p1[0])/2,(p0[1]+p1[1])/2; d+=('L' if i==0 else 'Q%.1f %.1f '%p0)+'%.1f %.1f'%(mx,my)
            d+='Q%.1f %.1fZ'%(P[0][0],P[0][1]) if 0 else 'Z'; out.append(d)
    return ''.join(out)
def p(f,cor,sem=1,amp=2.2,passo=17,extra=''): return f'<path d="{tosco(f,amp,passo,sem)}" fill="{cor}" fill-rule="evenodd"{extra}/>'
def reto(f,cor):
    f=f.buffer(3,8).buffer(-3).buffer(-2).buffer(2,8); return '<path d="M'+'L'.join('%.1f %.1f'%q for q in f.exterior.coords[:-1])+f'Z" fill="{cor}"/>'
C=450
def esp(P): return P+[(2*C-x,y) for x,y in reversed(P)]
# cabeça e cabelo (tinta)
cabeca=Polygon(cr([(C,170),(560,182),(650,236),(690,330),(676,440),(622,540),(536,598),(C,612),(364,598),(278,540),(224,440),(210,330),(250,236),(340,182)]))
def tufo(b1,pt,b2,curva=0): 
    m1=((b1[0]+pt[0])/2+curva,(b1[1]+pt[1])/2+14); m2=((b2[0]+pt[0])/2+curva*.4,(b2[1]+pt[1])/2-6); return Polygon(cr([b1,m1,pt,m2,b2],8,False)).buffer(0)
E1=[tufo((262,224),(134,196),(226,330),-10),tufo((226,296),(84,330),(232,420),-14),tufo((232,392),(112,478),(262,516),-10),tufo((258,486),(206,612),(352,592),-2)]
D1=[affinity.scale(x,-1,1,origin=(C,0)) for x in [tufo((262,224),(150,182),(226,330),-10),tufo((226,296),(76,346),(232,420),-14),tufo((232,392),(124,494),(262,516),-10),tufo((258,486),(196,600),(352,592),-2)]]
cabelo=unary_union([cabeca,*E1,*D1]).buffer(8,8).buffer(-16,8).buffer(8,8)
# cara: abertura clara, com a franja em bicos por cima
cara=Polygon(cr([(C,330),(560,322),(618,372),(622,450),(580,530),(510,572),(C,582),(390,572),(320,530),(278,450),(282,372),(340,322)]))
franja=unary_union([Polygon([(256,290),(372,290),(296,372)]),Polygon([(330,290),(470,290),(392,376)]),Polygon([(430,290),(560,290),(474,392)]),Polygon([(530,290),(660,290),(600,376)])]).buffer(5).buffer(-5)
cara=cara.difference(franja).buffer(-4).buffer(4)
# corpo: ombros com armadura e capa
capa=Polygon(cr([(C,560),(600,590),(740,640),(840,760),(870,930),(C,960),(30,930),(60,760),(160,640),(300,590)]))
def placa(P,s):
    f=Polygon(cr(P,12)); return f if s<0 else affinity.scale(f,-1,1,origin=(C,0))
OMB=[[(96,742),(116,668),(178,614),(258,602),(330,634),(356,700),(300,724),(200,728)],[(70,812),(92,744),(180,716),(300,712),(352,722),(344,790),(230,806),(140,812)],[(40,900),(66,816),(170,796),(320,790),(338,800),(326,880),(200,900)]]
gola=Polygon([(322,596),(C,650),(578,596),(612,640),(C,730),(288,640)]).buffer(12).buffer(-6)
peito=Polygon([(C,684),(498,732),(C,800),(402,732)]).buffer(-5).buffer(9)
# coroa: cristais em duas cores lisas
def cristal(x,base,topo,larg,incl=0):
    y0=base; y1=topo; xm=x+incl; a=[(x-larg/2,y0-30),(xm,y1),(x+incl*.12,y0+16),(x-larg/2+4,y0)]; b=[(xm,y1),(x+larg/2,y0-30),(x+larg/2-4,y0),(x+incl*.12,y0+16)]; A,B=Polygon(a).buffer(0),Polygon(b).buffer(0); return A.union(B).buffer(0),B
CR=[(292,214,96,74,-50),(608,214,96,74,50),(362,192,40,88,-22),(538,192,40,88,22),(C,182,-34,112,0)]
fita=LineString(cr([(252,232),(340,196),(C,184),(560,196),(648,232)],10,False)).buffer(19,16)
gema=Polygon([(C,156),(478,186),(C,216),(422,186)]).buffer(-3).buffer(3)
def olho(s,cor='#FFFFFF'):
    x=C+s*88; f=Polygon(cr([(x-58,446),(x-42,392),(x,374),(x+42,392),(x+58,446),(x+42,504),(x,524),(x-42,504)])); 
    lid=Polygon([(x-80,330),(x+80,330),(x+80,398-s*7),(x-80,398+s*7)]); return f.difference(lid).buffer(-2).buffer(2)
def svg(cores,fundo=None,w=900,h=820,vb='0 -60 900 820',cls='nex2d'):
    c=dict(tinta=T,cara='#CFE4FF',capa='#2A3FD6',capa2='#1E2FAE',arma='#F4F7FF',arma2='#B9C9F5',c1='#FFFFFF',c2='#9FD4FF',peito='#FFCC33'); c.update(cores)
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" class="{cls}" aria-hidden="true">'
    if fundo: s+=f'<rect x="0" y="-60" width="900" height="1060" fill="{fundo}"/>'
    s+=f'<g class="n-corpo">{p(capa,c["capa"],3,2.6)}{p(gola,c["tinta"],8)}{p(peito,c["peito"],9)}'
    for k in (-1,1):
        for i in (2,1,0): f=placa(OMB[i],k); s+=p(f.buffer(9),c['tinta'],80+i)+p(f,(c['arma'],c['arma2'],c['arma'])[i],90+i+k)
    s+='</g><g class="n-cabeca">'
    s+=f'<g class="n-coroa">'
    for i,(x,b,t,l,q) in enumerate(CR):
        A,B=cristal(x,b,t,l,q); s+=f'<g class="n-cr" style="--i:{i}">{reto(A,c["c1"])}{reto(B,c["c2"])}</g>'
    s+='</g>'
    s+=p(cabelo,c['tinta'],2,2.6,14)+p(fita,c['c1'],5,1.4)+p(gema,c['peito'],6,1)+p(cara,c['cara'],4,1.6)
    # expressões: cada olhar, sobrancelha e boca é um grupo que se liga por variável (--e1, --b1…); ver .nx em comum/estilo.css
    s+='<g class="n-olhos n-e0">'
    for k in (-1,1):
        o=olho(k); s+=p(o,'#FFFFFF',50+k,1,15)
    s+='<g class="n-pup">'
    for k in (-1,1): s+=f'<ellipse cx="{C+k*82}" cy="456" rx="31" ry="39" fill="{c["tinta"]}"/><circle cx="{C+k*82+11}" cy="441" r="10" fill="#fff"/>'
    s+='</g></g><g class="n-e1">'
    for k in (-1,1): x=C+k*86; s+=p(LineString(cr([(x-46,466),(x-26,434),(x,424),(x+26,434),(x+46,466)],8,False)).buffer(11,8),c['tinta'],64+k,.9)
    s+='</g><g class="n-e2">'
    for k in (-1,1): x=C+k*86; s+=p(LineString(cr([(x-46,448),(x-24,470),(x,477),(x+24,470),(x+46,448)],8,False)).buffer(10,8),c['tinta'],66+k,.9)
    s+='</g>'
    for k in (-1,1):
        x=C+k*88; s+=f'<g class="n-s{"d" if k>0 else "e"}">'+p(LineString([(x-54,398+k*7),(x+54,398-k*7)]).buffer(10,8),c['tinta'],60+k,1)+'</g>'
    s+='<g class="n-b0">'+p(LineString(cr([(414,545),(450,558),(494,540)],8,False)).buffer(6,8),c['tinta'],70,1)+'</g>'
    boca=Polygon(cr([(398,522),(C,530),(502,522),(490,562),(C,584),(410,562)],8)); ling=Point(C,590).buffer(34,16).intersection(boca.buffer(-6))
    s+='<g class="n-b1">'+p(boca,c['tinta'],71,1)+p(ling,'#FF7F8E',72,.8)+'</g>'
    s+='<g class="n-b2">'+p(LineString(cr([(410,562),(C,542),(490,562)],8,False)).buffer(6,8),c['tinta'],73,1)+'</g>'
    s+='<g class="n-b3">'+p(Point(C,552).buffer(17,16),c['tinta'],74,1)+'</g></g>'
    # a mão que acena ou aponta
    def mao(D,cor):
        h=unary_union([Point(0,0).buffer(46,24)]+[LineString([(math.cos(g)*20,-math.sin(g)*20),(math.cos(g)*l,-math.sin(g)*l)]).buffer(r,12) for g,l,r in D]); return h
    for cl,D in (('n-m1',[(math.radians(a),l,16) for a,l in ((50,86),(74,98),(98,98),(122,88))]+[(math.radians(172),74,16)]),('n-m2',[(math.radians(90),112,17),(math.radians(168),64,17)])):
        h=affinity.translate(mao(D,0),770,500); pu=Polygon([(716,560),(826,560),(850,660),(700,660)]).buffer(-8).buffer(14); br=Polygon([(712,640),(840,640),(900,900),(660,900)])
        s+=f'<g class="n-mao {cl}">'+p(br,c['tinta'],84)+p(h.buffer(10),c['tinta'],81,1.4)+p(h,c['cara'],82,1.2)+p(pu.buffer(9),c['tinta'],85)+p(pu,c['arma'],83,1.6)+'</g>'
    return s+'</svg>'
if __name__=='__main__':
    open('nex.svg','w').write(svg({}))
