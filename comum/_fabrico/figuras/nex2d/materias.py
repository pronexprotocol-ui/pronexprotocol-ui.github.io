# As matérias em 2D: um só elemento por matéria, tinta e cores sólidas (o mesmo traço do Nex)
from nex import *
def g(*L): return ''.join(L)
def lin(P,e,suave=True,n=12): return LineString(cr(P,n,False) if suave else P).buffer(e/2,12)
def rod(f,ang,o=(300,300)): return affinity.rotate(f,ang,origin=o)
def cx(x,y,w,h,r=14): return box(x+r,y+r,x+w-r,y+h-r).buffer(r,12)
def tinta(f,cor,e=13,sem=1): return p(f.buffer(e,12),T,sem,1.8)+p(f,cor,sem+7,1.4)
M={}
def m(cor):
    def d(f): M[f.__name__]=(cor,f); return f
    return d
@m('#5B7CFF')
def mat():
    pi=unary_union([lin([(118,236),(150,196),(210,190),(400,190),(486,184)],52),lin([(232,200),(228,330),(186,470)],54),lin([(372,200),(366,390),(384,452),(430,462),(468,430)],54)])
    s=tinta(pi,'#FFFFFF',13,3)
    s+=p(unary_union([lin([(470,300),(560,300)],24,False),lin([(515,255),(515,345)],24,False)]),'#FFCC33',12,1.2)+p(lin([(36,330),(124,330)],24,False),'#FFCC33',14,1.2)+p(unary_union([lin([(270,30),(338,98)],24,False),lin([(338,30),(270,98)],24,False)]),'#FFCC33',16,1.2)
    return s
@m('#B7A8FF')
def filosofia():
    f=unary_union([cx(150,500,300,44,10),cx(176,462,248,46,8),cx(196,168,208,300,4),cx(172,132,256,46,8),cx(150,60,300,40,8)]); vol=[Point(178,128).buffer(48,24),Point(422,128).buffer(48,24)]
    s=p(unary_union([f,*vol,cx(178,92,244,46,4)]).buffer(13,12),T,1,1.8)+p(cx(150,500,300,44,10),'#FFFFFF',2,1.4)+p(cx(176,462,248,40,8),'#DCE4FF',3,1.4)+p(cx(196,172,208,290,4),'#FFFFFF',4,1.4)
    for i in range(4): s+=p(lin([(228+i*48,196),(228+i*48,440)],13,False),'#B9C4F2',5+i,1)
    s+=p(cx(178,92,244,70,4),'#FFFFFF',9,1.2)+p(cx(150,60,300,36,8),'#FFFFFF',10,1.4)
    for v,k in zip(vol,(1,-1)):
        s+=p(v,'#FFFFFF',12+k,1.2); x=v.centroid.x; s+=p(lin([(x+k*2,128),(x+k*12,118),(x+k*18,132),(x+k*2,148),(x-k*20,134),(x-k*16,106),(x+k*10,96)],11),T,15+k,.8)
    return s
@m('#FF9452')
def portugues():
    pena=Polygon(cr([(130,476),(150,360),(214,232),(318,122),(446,56),(520,48),(522,120),(486,236),(404,350),(290,430),(182,470)],14))
    cortes=unary_union([Polygon([(520,250),(396,262),(500,176)]),Polygon([(420,372),(318,360),(438,300)]),Polygon([(170,280),(262,262),(206,210)])]).buffer(3)
    s=tinta(pena.difference(cortes).buffer(-3).buffer(3),'#FFFFFF',13,3)+p(lin([(78,548),(150,440),(270,306),(440,130)],15),T,6,1)
    return s+p(lin([(116,556),(210,540),(300,560),(392,540),(470,552)],18),T,9,1.4)
@m('#FF7D8B')
def ingles():
    c=cx(168,120,264,430,10); topo=Polygon(cr([(168,130),(190,72),(300,44),(410,72),(432,130)],10,False)); s=p(unary_union([c,topo,cx(146,524,308,44,8)]).buffer(13,12),T,2,1.8)+p(topo,'#E8344A',3,1.3)+p(c,'#E8344A',4,1.4)+p(cx(146,528,308,40,8),'#B81F36',5,1.2)+p(cx(196,130,208,40,6),'#FFFFFF',6,1)
    s+=p(unary_union([cx(214,143,34,14,4),cx(258,143,46,14,4),cx(314,143,70,14,4)]),T,7,.6)
    for i in range(5):
        for j,(x,w) in enumerate(((200,42),(252,96),(358,42))): s+=p(cx(x,196+i*62,w,50,4),'#CFE9FF' if (i+j)%4 else '#FFFFFF',20+i*3+j,.9)
    return s
@m('#FF8CC6')
def desenho():
    k=lambda f:rod(f,38,(300,280)); corpo=box(246,70,354,390)
    s=p(unary_union([k(x) for x in (cx(246,6,108,80,24),corpo,Polygon([(246,386),(354,386),(300,506)]))]).buffer(13,12),T,1,1.8)
    s+=p(k(cx(246,6,108,80,24)),'#FF5F7E',2,1.2)+p(k(box(246,60,354,96)),'#DCE4FF',3,1)+p(k(box(246,96,354,390)),'#FFCC33',4,1.4)+p(k(box(322,96,354,390)),'#F2A51F',5,1.2)+p(k(Polygon([(246,388),(354,388),(300,506)])),'#FFE2BD',6,1.1)+p(k(Polygon([(280,462),(320,462),(300,506)])),T,7,.8)
    return s+p(lin([(118,462),(96,520),(160,560),(230,500),(300,548),(370,510),(440,552),(520,520)],20),T,9,1.4)
@m('#35D0B2')
def teologia():
    s=p(cx(142,54,330,500,26).buffer(13,12),T,1,1.8)+p(cx(142,54,330,500,26),'#2F49E6',2,1.6)+p(cx(162,480,310,56,18),'#FFFFFF',3,1.2)+p(unary_union([lin([(196,498),(464,498)],7,False),lin([(196,518),(464,518)],7,False)]),'#B9C4F2',4,.7)+p(cx(142,54,46,500,20),'#1E2FAE',5,1.4)
    return s+p(unary_union([cx(306,128,42,276,8),cx(240,196,174,42,8)]),'#FFCC33',6,1.4)
@m('#4FE0A0')
def modelacao3d():
    import math
    c=lambda a,r=232:(300+r*math.cos(math.radians(a)),304+r*math.sin(math.radians(a))); v=[c(-90+60*i) for i in range(6)]; o=(300,304)
    s=p(Polygon(v).buffer(16,12),T,1,1.8)+p(Polygon([v[5],v[0],v[1],o]),'#FFFFFF',2,1.2)+p(Polygon([v[1],v[2],v[3],o]),'#2F49E6',3,1.2)+p(Polygon([v[3],v[4],v[5],o]),'#7FA0FF',4,1.2)
    s+=p(unary_union([lin([o,v[i]],14,False) for i in (1,3,5)]),T,5,1)
    for i,q in enumerate(v+[o]): s+=p(Point(q).buffer(25,24),T,6+i,1)+p(Point(q).buffer(14,24),'#FFCC33',16+i,.7)
    return s
@m('#5CB8FF')
def python():
    corpo=[(176,540),(330,548),(440,520),(462,446),(394,400),(262,396),(168,362),(154,276),(222,226),(340,218),(420,176)]
    f=lin(corpo,96,True,16); cab=Polygon(cr([(376,190),(372,110),(430,58),(506,72),(536,136),(500,206),(430,226)],14)); ponta=Polygon(cr([(200,494),(120,506),(60,556),(130,580),(210,588)],10)).buffer(0)
    t=unary_union([f,cab,ponta]).buffer(4).buffer(-4); s=p(lin([(524,150),(566,166),(592,150)],13),'#F2445C',30,.8)+p(lin([(562,166),(590,184)],13),'#F2445C',31,.8)+tinta(t,'#FFCC33',13,3)
    for i,(x,y) in enumerate(((250,546),(352,544),(436,488),(330,398),(226,390),(160,312),(262,220))): s+=p(Point(x,y).buffer(21,16),'#2F49E6',12+i,1.2)
    return s+p(Point(462,118).buffer(26,20),'#FFFFFF',25,.8)+p(Point(470,120).buffer(14,16),T,26,.5)
@m('#C79BFF')
def psicologia():
    cab=Polygon(cr([(196,560),(204,470),(130,392),(108,262),(160,128),(290,56),(430,84),(504,196),(500,284),(548,372),(508,396),(512,460),(476,492),(404,488),(398,560)],14))
    base=box(0,0,600,560); s=tinta(cab.intersection(base),'#FFFFFF',13,3)
    cer=unary_union([Point(x,y).buffer(r,24) for x,y,r in ((214,232,56),(258,166,56),(338,148,58),(402,190,54),(412,258,46),(346,292,50),(262,296,54),(310,224,70))]); s+=p(cer.buffer(11,12),T,6,1.6)+p(cer,'#FF8CC6',7,1.5)
    for i,P in enumerate(([(318,100),(300,150),(330,190),(306,236)],[(212,216),(250,230),(262,268)],[(372,160),(366,204),(410,222)],[(312,290),(330,262),(370,270)],[(236,160),(262,182)])): s+=p(lin(P,13),T,20+i,.8)
    return s
@m('#FFB84D')
def hca():
    e=[(258,60),(252,112),(238,148),(162,206),(138,300),(166,410),(236,498),(248,528)]; corpo=Polygon([*cr(e,10,False),(248,528),(352,528),*[(600-x,y) for x,y in reversed(cr(e,10,False))]]).buffer(0)
    asa=unary_union([lin([(248,96),(168,92),(140,150),(172,214)],30),lin([(352,96),(432,92),(460,150),(428,214)],30)]); pe=cx(212,520,176,36,10); boca=cx(226,40,148,36,12)
    s=p(unary_union([corpo,asa,pe,boca]).buffer(13,12),T,1,1.8)+p(asa,'#C9502E',2,1.3)+p(corpo,'#E8693F',3,1.6)+p(pe,'#C9502E',4,1.2)+p(boca,'#C9502E',5,1.2)
    s+=p(corpo.intersection(box(0,250,600,366)),'#FFE9CF',6,1.2); g2=[]
    for i in range(5): x=150+i*62; g2.append(lin([(x,338),(x,280),(x+46,280),(x+46,318),(x+24,318),(x+24,304)],10,False))
    return s+p(unary_union(g2).intersection(corpo.buffer(-8)),T,8,.6)+p(corpo.intersection(box(0,386,600,402)),'#FFE9CF',9,.8)+p(corpo.intersection(box(0,216,600,232)),'#FFE9CF',10,.8)
def doc(n,fundo=False,vb='0 0 600 600'):
    c,f=M[n]; return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">'+(f'<rect width="600" height="600" fill="{c}"/>' if fundo else '')+(f'<g transform="translate(18 6) scale(.93)">{f()}</g>' if n=='python' else f())+'</svg>'
if __name__=='__main__':
    import os,cairosvg; os.makedirs('mat',exist_ok=True)
    for n in M: open(f'mat/{n}.svg','w').write(doc(n)); cairosvg.svg2png(bytestring=doc(n,True).encode(),write_to=f'mat/{n}.png',output_width=420)
