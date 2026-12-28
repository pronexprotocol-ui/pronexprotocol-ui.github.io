# Esquemas desenhados para História da Cultura e das Artes (SVG de cor sólida, sem texto além de letras e números)
import math,os
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','obras',''); T='#0A0F2C'; F='#F4F6FF'; P='#D6DEFF'; P2='#B4C2FF'; AZ='#5B7CFF'; CO='#FF7F66'; SO='#FFCC33'; ME='#35D6A4'; RO='#A48BFF'; CE='#6DBBFF'; W='#FFFFFF'
FO='font-family="Bricolage Grotesque,Inter,Segoe UI,system-ui,sans-serif" font-weight="800"'
def sv(n,w,h,b): open(S+n+'.svg','w',encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><rect width="{w}" height="{h}" rx="28" fill="{F}"/><g stroke-linejoin="round" stroke-linecap="round">{b}</g></svg>')
def r(x,y,w,h,f=P,s=T,k=4,rx=0): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" stroke="{s}" stroke-width="{k}"/>'
def p(d,f='none',s=T,k=4,e=''): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{k}" {e}/>'
def c(x,y,q,f=P,s=T,k=4): return f'<circle cx="{x}" cy="{y}" r="{q}" fill="{f}" stroke="{s}" stroke-width="{k}"/>'
def el(x,y,a,b,f=P,s=T,k=4,e=''): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" stroke="{s}" stroke-width="{k}" {e}/>'
def n(x,y,t,cor=CO): return f'<circle cx="{x}" cy="{y}" r="21" fill="{cor}"/><text x="{x}" y="{y+9}" text-anchor="middle" font-size="26" fill="{T}" {FO}>{t}</text>'
def seta(x1,y1,x2,y2): return p(f'M{x1} {y1}L{x2} {y2}',s=CO,k=5)
def let(x,y,t): return f'<text x="{x}" y="{y}" text-anchor="middle" font-size="40" fill="{T}" {FO}>{t}</text>'
# ---------- as três ordens ----------
def fuste(x,y1,y2,a,b,can=5):
    o=p(f'M{x-a} {y1}L{x+a} {y1}L{x+b} {y2}L{x-b} {y2}Z',W)
    for i in range(1,can): t=i/can; o+=p(f'M{x-a+2*a*t:.1f} {y1}L{x-b+2*b*t:.1f} {y2}',s=P2,k=4)
    return o
def base(x,y): return r(x-58,y,116,16,P,rx=8)+r(x-50,y-14,100,14,W,rx=7)+r(x-66,y+16,132,18,P)
def dorica(x): return r(x-74,60,148,26)+p(f'M{x-66} 88L{x+66} 88Q{x+62} 122 {x+40} 128L{x-40} 128Q{x-62} 122 {x-66} 88Z',W)+fuste(x,128,488,40,56)
def espiral(x,y,d):
    q=[]; 
    for i in range(0,66):
        a=i/65*math.pi*4.6; rr=34*(1-i/65)+3; q.append((x+d*rr*math.sin(a)*1.0,y-rr*math.cos(a)))
    return c(x,y,34,W)+p('M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in q))
def jonica(x): return r(x-66,60,132,20)+r(x-60,80,120,24,W)+fuste(x,118,440,34,42,6)+espiral(x-58,118,-1)+espiral(x+58,118,1)+p(f'M{x-30} 104Q{x} 124 {x+30} 104',s=T)+base(x,454)
def folha(x,y,h,w,f): return p(f'M{x} {y}C{x-w} {y-h*.3} {x-w*.9} {y-h*.8} {x-w*.35} {y-h}Q{x} {y-h*1.12} {x+w*.35} {y-h}C{x+w*.9} {y-h*.8} {x+w} {y-h*.3} {x} {y}Z',f,k=3.5)+p(f'M{x} {y-4}L{x} {y-h*.86}',k=3)
def corintia(x):
    o=r(x-70,56,140,20)+p(f'M{x-36} 172L{x+36} 172L{x+62} 78L{x-62} 78Z',W)
    for d in (-1,1): o+=p(f'M{x+d*20} 120C{x+d*30} 92 {x+d*62} 82 {x+d*62} 98C{x+d*62} 110 {x+d*46} 108 {x+d*50} 98',s=T)
    for dx,f in ((-44,ME),(0,ME),(44,ME)): o+=folha(x+dx*.75,140,42,20,f)
    for dx in (-32,-11,11,32): o+=folha(x+dx,174,42,15,'#8FEBCB')
    return o+fuste(x,174,440,33,40,6)+base(x,454)
sv('esq-ordens',900,570,dorica(160)+jonica(450)+corintia(740)+r(60,488,780,18,P2)+let(160,552,'A')+let(450,552,'B')+let(740,552,'C'))
# ---------- partes do templo dórico ----------
b=''
for i,(y,w0) in enumerate(((470,620),(490,660),(510,700))): b+=r(450-w0/2,y,w0,20,P)
for x in (200,325,450,575,700): b+=r(x-34,230,68,12)+p(f'M{x-32} 243L{x+32} 243Q{x+28} 260 {x+18} 263L{x-18} 263Q{x-28} 260 {x-32} 243Z',W)+fuste(x,263,470,18,25,4)
b+=r(150,198,600,32,W)+r(150,156,600,42,P)
for i in range(13):
    x=156+i*48.6; b+=r(round(x),156,20,42,AZ,k=3)
    b+=p(f'M{x+7:.0f} 160V194M{x+13:.0f} 160V194',s=W,k=2)
b+=r(136,140,628,16,W)+p('M136 140L450 44L764 140Z',W)+p('M196 130L450 60L704 130Z',P)
b+=n(450,104,1)+seta(790,177,752,177)+n(812,177,2)+seta(790,214,752,214)+n(812,218,3)+seta(110,246,164,246)+n(88,246,4)+seta(110,370,176,370)+n(88,370,5)+seta(110,500,128,500)+n(66,500,6) if False else ''
b+=n(450,106,1)+seta(792,176,750,176)+n(814,176,2)+seta(792,226,750,218)+n(814,230,3)+seta(112,250,164,246)+n(90,252,4)+seta(112,370,178,370)+n(90,370,5)
sv('esq-templo',900,560,b)
# ---------- escultura: rígida e em contrapposto ----------
def corpo(x,con):
    o=''
    if not con:
        o+=r(x-58,150,22,150,P,rx=11)+r(x+36,150,22,150,P,rx=11)+p(f'M{x-46} 140H{x+46}L{x+30} 285H{x-30}Z',W)+r(x-30,280,26,190,W,rx=12)+r(x+4,280,26,190,W,rx=12)+el(x-20,474,24,10,W)+el(x+20,480,24,10,W)+r(x-12,112,24,32,W)+el(x,84,32,38,W)
        o+=p(f'M{x} 60V500',s=CO,k=4,e='stroke-dasharray="10 12"')+p(f'M{x-62} 146H{x+62}M{x-46} 286H{x+46}',s=CO,k=6)
    else:
        o+=p(f'M{x-50} 158C{x-78} 200 {x-74} 250 {x-52} 300L{x-34} 292C{x-54} 250 {x-52} 205 {x-34} 168Z',P)+p(f'M{x+46} 138C{x+92} 170 {x+96} 214 {x+60} 232L{x+50} 214C{x+72} 202 {x+66} 178 {x+34} 162Z',P)
        o+=p(f'M{x-50} 158L{x+48} 134C{x+40} 190 {x+46} 230 {x+40} 268L{x-34} 292C{x-26} 240 {x-46} 210 {x-50} 158Z',W)
        o+=p(f'M{x-34} 286L{x-4} 278C{x-2} 340 {x-8} 400 {x-14} 470L{x-38} 470C{x-44} 400 {x-40} 340 {x-34} 286Z',W)+p(f'M{x+2} 276L{x+40} 264C{x+52} 320 {x+62} 350 {x+50} 390C{x+48} 420 {x+62} 440 {x+72} 462L{x+52} 474C{x+34} 440 {x+24} 410 {x+26} 380C{x+20} 340 {x+8} 310 {x+2} 276Z',W)
        o+=el(x-28,476,26,10,W)+el(x+72,474,22,10,W,e=f'transform="rotate(24 {x+72} 474)"')+p(f'M{x-14} 116L{x+12} 110L{x+14} 146L{x-10} 152Z',W)+el(x+4,82,31,37,W,e=f'transform="rotate(10 {x+4} 82)"')
        o+=p(f'M{x+4} 58C{x+2} 170 {x+20} 210 {x-2} 290S{x-24} 420 {x-26} 500',s=CO,k=4,e='stroke-dasharray="10 12"')+p(f'M{x-66} 164L{x+64} 130M{x-48} 286L{x+52} 262',s=CO,k=6) if False else p(f'M{x+4} 58C{x+2} 170 {x+20} 210 {x-2} 290S{x-24} 420 {x-26} 500',s=CO,k=4,e='stroke-dasharray="10 12"')+p(f'M{x-66} 162L{x+64} 130M{x-52} 296L{x+56} 258',s=CO,k=6)
    return o
sv('esq-pose',820,570,corpo(230,0)+corpo(590,1)+r(90,496,280,20,P2)+r(450,496,280,20,P2)+let(230,556,'A')+let(590,556,'B'))
# ---------- arcos ----------
def arco(x,t):
    y=300; R=78
    if t=='v': d=f'M{x-R} 460V{y}A{R} {R} 0 0 1 {x+R} {y}V460'
    if t=='q': Q=R*2; d=f'M{x-R} 460V{y}A{Q} {Q} 0 0 1 {x} {y-R*1.73:.0f}A{Q} {Q} 0 0 1 {x+R} {y}V460'
    if t=='f': d=f'M{x-R+22} 460V{y+20}A{R+8} {R+8} 0 1 1 {x+R-22} {y+20}V460'
    return r(x-122,120,244,340,P)+p(d+'Z',W,k=6)+(p(f'M{x-14} {y-R-34}H{x+14}L{x+9} {y-R-1}H{x-9}Z',SO) if t=='v' else '')
sv('esq-arcos',900,560,arco(160,'v')+arco(450,'q')+arco(740,'f')+r(20,460,860,18,P2)+let(160,532,'A')+let(450,532,'B')+let(740,532,'C'))
# ---------- abóbadas ----------
def abob(x,t):
    X,Y=x-110,300; o=''
    if t=='b': o+=p(f'M{X} 250A110 110 0 0 1 {X+220} 250Z',P)+p(f'M{X+30} 250A80 80 0 0 1 {X+190} 250Z',W)
    if t=='a': o+=p(f'M{X} 250A110 110 0 0 1 {X+220} 250Z',P)+p(f'M{X+30} 250A80 80 0 0 1 {X+190} 250Z',W)
    if t=='n': o+=p(f'M{X} 250A200 200 0 0 1 {x} 84A200 200 0 0 1 {X+220} 250Z',P)+p(f'M{X+30} 250A150 150 0 0 1 {x} 122A150 150 0 0 1 {X+190} 250Z',W)
    o+=r(X,Y,220,190,W)
    if t=='b':
        for i in range(1,8): o+=p(f'M{X+i*27.5:.0f} {Y}V{Y+190}',s=P2,k=5)
    if t=='a': o+=p(f'M{X} {Y}L{X+110} {Y+95}L{X} {Y+190}Z',P,k=3)+p(f'M{X+220} {Y}L{X+110} {Y+95}L{X+220} {Y+190}Z',P,k=3)+p(f'M{X} {Y}L{X+220} {Y+190}M{X+220} {Y}L{X} {Y+190}',k=4,e='stroke-dasharray="8 10"')
    if t=='n': o+=p(f'M{X} {Y}L{X+220} {Y+190}M{X+220} {Y}L{X} {Y+190}',s=T,k=18)+p(f'M{X} {Y}L{X+220} {Y+190}M{X+220} {Y}L{X} {Y+190}',s=CO,k=10)+c(x,Y+95,17,SO)
    for a,bb in ((0,0),(220,0),(0,190),(220,190)): o+=r(X+a-14,Y+bb-14,28,28,T)
    return o
sv('esq-abobadas',900,590,abob(160,'b')+abob(450,'a')+abob(740,'n')+let(160,570,'A')+let(450,570,'B')+let(740,570,'C'))
# ---------- planta de igreja de peregrinação ----------
b=''
def cap(cx,cy,a,q=30): x=cx+math.cos(a)*q*.2; y=cy+math.sin(a)*q*.2; return c(cx,cy,q,W,k=9)
cx,cy=640,260; 
for a in (-72,-36,0,36,72): z=math.radians(a); b+=c(cx+math.cos(z)*158,cy+math.sin(z)*158,30,W,k=9)
b+=p(f'M90 150H430V60H570V120H{cx}A140 140 0 0 1 {cx} 400H570V460H430V370H90Z',P,k=10)
b+=p(f'M90 206H456V206M584 206H{cx}A54 54 0 0 1 {cx} 314H584M456 314H90',s=T,k=6,e='stroke-dasharray="2 24"')
b+=n(270,260,1)+n(500,100,2)+n(626,260,3)+n(736,260,4,SO)+n(798,260,5)+n(270,178,6,SO) if False else n(270,260,1)+n(500,102,2)+n(632,260,3)+n(738,260,4)+n(806,260,5)
sv('esq-planta',900,520,b)
# ---------- corte de catedral gótica ----------
def lado(d):
    X=lambda v:450+d*v; o=''
    o+=p(f'M{X(110)} 470V330A130 130 0 0 1 {X(230)} 250V470Z',W)+r(min(X(230),X(262)),236,32,234,P)+p(f'M{X(262)} 250L{X(330)} 250L{X(330)} 470L{X(262)} 470Z',W) if False else ''
    o+=p(f'M{X(120)} 300L{X(262)} 330V470H{X(120)}Z',W)+p(f'M{X(132)} 470V400Q{X(140)} 350 {X(190)} 330Q{X(240)} 350 {X(250)} 400V470',P)
    o+=r(min(X(262),X(312)),190,50,280,P)+p(f'M{X(262)} 190L{X(287)} 120L{X(312)} 190Z',SO)
    o+=p(f'M{X(120)} 176Q{X(200)} 178 {X(262)} 250V286Q{X(196)} 214 {X(120)} 212Z',CO)
    o+=r(min(X(90),X(120)),120,30,350,P)
    return o
b=lado(1)+lado(-1)+p('M360 470V200A200 200 0 0 1 450 70A200 200 0 0 1 540 200V470Z',W)+p('M360 210Q380 130 450 92Q520 130 540 210',s=CO,k=8)+p('M330 120L450 18L570 120Z',P)
b+=r(428,230,44,120,CE,rx=22)+r(436,238,28,104,AZ,k=0,rx=14)
b+=r(100,470,700,20,P2)+n(700,190,1) if False else r(428,236,44,110,CE,rx=22)+r(100,470,700,20,P2)
b+=n(640,186,1)+seta(812,330,764,330)+n(834,330,2)+seta(800,130,752,146)+n(822,126,3)+n(450,152,4)+n(450,292,5)
sv('esq-gotico',900,520,b)
# ---------- corte do Panteão ----------
b=p('M210 440V250H250A200 200 0 0 1 418 58H482A200 200 0 0 1 650 250H690V440Z',P,k=6)+p('M280 440V250A170 170 0 0 1 420 83L424 58H476L480 83A170 170 0 0 1 620 250V440Z',W,k=6)
for i,(y,a) in enumerate(((215,30),(170,26),(130,22))):
    for s in (-1,1):
        for k in (.35,.8): pass
b+=c(450,270,170,'none',CO,5)+p('M450 58V24M424 58L404 26M476 58L496 26',s=SO,k=8)+r(130,440,640,20,P2)+r(140,250,70,190,W)+p('M130 250L175 210L210 250Z',P)+n(450,110,1)+n(450,270,2)+n(330,150,3) if False else c(450,270,170,'none',CO,5)+p('M450 50V16M424 52L402 24M476 52L498 24',s=SO,k=8)+r(130,440,640,20,P2)+n(450,96,1)+n(560,136,2)
sv('esq-panteao',900,490,b)
# ---------- teatro grego ----------
b=''
for q in (300,260,220,180,140): b+=p(f'M{450-q} {330}A{q} {q} 0 0 1 {450+q} 330',P if q!=140 else W,k=4) if False else ''
b+=p('M130 330A320 320 0 0 1 770 330L650 360A200 200 0 0 0 250 360Z',P,k=5)
for q in (290,260,230): b+=p(f'M{450-q} 342A{q} {q} 0 0 1 {450+q} 342',s=P2,k=4)
for a in (30,60,90,120,150): z=math.radians(a); b+=p(f'M{450+math.cos(z)*204:.0f} {346-math.sin(z)*204:.0f}L{450+math.cos(z)*318:.0f} {332-math.sin(z)*318:.0f}',k=4)
b+=c(450,330,104,SO,k=5)+r(290,470,320,62,W,k=5)+p('M330 470V532M370 470V532M410 470V532M450 470V532M490 470V532M530 470V532M570 470V532',s=P2)
b+=n(450,70,1)+n(450,330,2)+n(450,502,3)
sv('esq-teatro',900,570,b)
# ---------- cidade romana ----------
b=r(150,50,600,440,P,k=10)
for i in range(6):
    for j in range(4):
        x=170+i*98; y=68+j*106; 
        if (i in(2,3)) and j==1: continue
        b+=r(x,y,82,88,W,k=3)
b+=r(366,174,180,88,SO,k=4)+p('M452 40V500',s=CO,k=14)+p('M140 272H760',s=AZ,k=14)+n(452,522,1)+n(790,272,2)+n(410,218,3)
sv('esq-cidade',900,560,b)
# ---------- perspetiva ----------
b=r(60,50,780,420,W,k=5)+p('M60 470L450 230M840 470L450 230M60 50L450 230M840 50L450 230M190 470L450 230M320 470L450 230M580 470L450 230M710 470L450 230',s=AZ,k=4)
for y,a in ((270,65),(310,130),(360,212),(415,300)): b+=p(f'M{450-a} {y}H{450+a}',s=AZ,k=4)
b+=p('M60 230H840',s=CO,k=5,e='stroke-dasharray="14 12"')
for d in (-1,1):
    for x,h in ((330,168),(230,118),(160,82)): b+=r(450+d*x-(14 if d<0 else 14),230-h*.72,28*h/168+6,h*1.35,P,k=4)
b+=c(450,230,13,CO)+n(450,186,1)+n(729,194,2)
sv('esq-perspetiva',900,520,b)
# ---------- plantas longitudinal e centrada ----------
b=p('M70 200H270V130H350V200H390A60 60 0 0 1 390 320H350V390H270V320H70Z',P,k=9)
b+=c(670,260,150,P,k=9)+r(630,80,80,70,P,k=9)+r(630,370,80,70,P,k=9)+r(490,220,70,80,P,k=9)+r(780,220,70,80,P,k=9)+c(670,260,132,P,s=P)+c(670,260,76,W,k=5)
sv('esq-plantas',900,540,b+let(240,500,'A')+let(670,510,'B'))
# ---------- mosteiro ----------
b=r(120,60,560,120,P,k=8)+p('M680 60A60 60 0 0 1 680 180',P,k=8)+r(260,180,280,250,W,k=8)+r(310,228,180,154,ME,k=5)+p('M400 228V382M310 305H490',s=W,k=6)+r(540,180,120,250,W,k=8)+r(260,430,280,80,W,k=8)+r(140,180,120,250,W,k=8)
b+=n(390,120,1)+n(400,205,2)+n(600,305,3)+n(400,470,4)
sv('esq-mosteiro',900,560,b)
# ---------- portal ----------
b=r(150,40,600,460,P,k=5)
for q,f in ((210,W),(180,P2),(150,W),(120,P)): b+=p(f'M{450-q} 500V260A{q} {q} 0 0 1 {450+q} 260V500Z',f,k=4)
b+=p('M338 256A112 112 0 0 1 562 256Z',W)+r(332,256,236,30,SO)+r(340,286,220,214,T)+p('M450 286V500',s=P,k=12)
b+=el(450,206,26,38,W)+c(400,224,14,W)+c(500,224,14,W)
b+=n(450,196,1)+n(290,160,2)+seta(610,271,568,271)+n(700,271,3) if False else n(450,200,1)+n(272,162,2)+n(394,271,3)+n(255,400,4)
sv('esq-portal',900,540,b)
# ---------- fachadas ----------
b=r(70,190,300,270,W,k=5)+p('M70 190L220 100L370 190Z',P,k=5)+r(60,180,320,16,P)
for x in (90,170,254,334): b+=r(x-8,200,24,260,P)
b+=p('M190 460V330A30 30 0 0 1 250 330V460Z',T)+c(220,250,24,CE)
b+=p('M510 200Q570 230 600 200Q670 150 740 200Q770 230 830 200V460Q770 490 740 460Q670 410 600 460Q570 490 510 460Z',W,k=5)
for x,y in ((524,214),(590,206),(736,206),(796,214)): b+=p(f'M{x} {y}q12 20 0 42t0 42t0 42t0 42t0 42h22q12 -20 0 -42t0 -42t0 -42t0 -42t0 -42Z',P,k=4)
b+=p('M520 190Q560 100 640 120Q620 150 640 160M820 190Q780 100 700 120Q720 150 700 160',s=T,k=9)+el(670,112,30,40,SO)+p('M636 438V346Q670 300 704 346V438Q670 410 636 438Z',T)+el(670,262,34,24,CE)
sv('esq-fachadas',900,560,b+r(40,460,360,16,P2)+let(220,536,'A')+let(670,536,'B'))
# ---------- símbolos manuelinos ----------
b=c(160,230,104,W,k=9)+el(160,230,44,104,'none',k=7)+el(160,230,104,40,'none',k=7)+p('M70 296L250 164',s=CO,k=20)+p('M160 126V96M160 334V378',k=9)
b+=p('M392 110H508L484 178H484V196H552V196L620 172V288L552 264H484V332L508 400H392L416 332V264H348L280 288V172L348 196H416V178Z',CO,k=7)+p('M430 214V214M434 128H466L458 214H532L602 196V264L532 246H458V330L466 382H434L442 330V246H368L298 264V196L368 214H442Z',W,k=0)
b=b.replace('M392 110H508L484 178H484V196H552V196L620 172V288L552 264H484V332L508 400H392L416 332V264H348L280 288V172L348 196H416V178Z','M396 100H504L478 200L580 174V286L478 260L504 360H396L422 260L320 286V174L422 200Z').replace('M430 214V214M434 128H466L458 214H532L602 196V264L532 246H458V330L466 382H434L442 330V246H368L298 264V196L368 214H442Z','M440 122H460V220H558V240H460V338H440V240H342V220H440Z')
b+=p('M690 120C780 160 640 200 730 240S690 330 760 350',s=T,k=46)+p('M690 120C780 160 640 200 730 240S690 330 760 350',s='#E8C48A',k=36)+p('M690 120C780 160 640 200 730 240S690 330 760 350',s=T,k=36,e='stroke-dasharray="3 17" stroke-linecap="butt"')
b+=c(728,240,34,'#E8C48A')+p('M708 214Q740 230 750 262M700 236Q730 246 734 272',k=4)
sv('esq-simbolos',900,470,b+let(160,448,'A')+let(450,448,'B')+let(728,448,'C'))
# ---------- gaiola pombalina ----------
b=''
for i in range(4):
    for j in range(3):
        x=230+i*110; y=60+j*130; b+=r(x,y,110,130,W,k=0)+p(f'M{x} {y}L{x+110} {y+130}M{x+110} {y}L{x} {y+130}',s=T,k=20)+p(f'M{x} {y}L{x+110} {y+130}M{x+110} {y}L{x} {y+130}',s='#E8C48A',k=12)
for i in range(5): b+=r(220+i*110,50,20,410,'#E8C48A')
for j in range(4): b+=r(220,50+j*130,460,20,'#E8C48A')
sv('esq-gaiola',900,520,b+r(150,460,600,20,P2))
# ---------- cinco pontos ----------
b=p('M200 210H700V330H200Z',W,k=6)+r(230,246,440,46,CE,k=5)
for i in range(1,8): b+=p(f'M{230+i*55} 246V292')
for x in (220,320,450,580,680): b+=r(x-7,330,14,140,P)
b+=r(360,352,180,118,P,k=5)+p('M300 210V150Q370 110 430 150V210M520 210V170H620V210',W,k=5)+c(480,196,16,ME)+c(505,192,20,ME)+c(645,196,16,ME)
b+=r(110,470,680,18,P2)+n(270,400,1)+n(450,269,2)+n(560,128,3)+seta(560,150,520,184) if False else r(110,470,680,18,P2)+n(270,400,1)+n(450,269,2)+n(580,140,3)+seta(568,158,512,182)
sv('esq-moderna',900,520,b)
# ---------- círculo cromático ----------
b=''; cs=['#E63946','#F77F29','#FFCC33','#43B96D','#3A6FE8','#8B4FD0']
for i,k in enumerate(cs):
    a=math.radians(-90+i*60-30); z=math.radians(-90+i*60+30); b+=p(f'M450 260L{450+200*math.cos(a):.1f} {260+200*math.sin(a):.1f}A200 200 0 0 1 {450+200*math.cos(z):.1f} {260+200*math.sin(z):.1f}Z',k,k=4)
sv('esq-cores',900,520,b+c(450,260,56,F))
# ---------- escalas de plano ----------
def gente(x,y,k):
    return p(f'M{x-46*k} {y+250*k}V{y+120*k}Q{x-46*k} {y+74*k} {x} {y+74*k}Q{x+46*k} {y+74*k} {x+46*k} {y+120*k}V{y+250*k}Z',RO,k=4)+r(x-30*k,y+240*k,26*k,170*k,T,k=0,rx=8)+r(x+4*k,y+240*k,26*k,170*k,T,k=0,rx=8)+el(x,y+36*k,34*k,40*k,'#E8B48A',k=4)+p(f'M{x-34*k} {y+30*k}Q{x-34*k} {y-12*k} {x} {y-12*k}Q{x+34*k} {y-12*k} {x+34*k} {y+30*k}Q{x} {y+8*k} {x-34*k} {y+30*k}Z',T,k=2)
def quadro(i,x,g,extra=''): return f'<clipPath id="q{i}"><rect x="{x}" y="70" width="260" height="195" rx="14"/></clipPath><g clip-path="url(#q{i})"><rect x="{x}" y="70" width="260" height="195" fill="{CE}"/>{extra}{g}</g><rect x="{x}" y="70" width="260" height="195" rx="14" fill="none" stroke="{T}" stroke-width="7"/>'
b=quadro(1,30,el(160,176,76,92,'#E8B48A',k=5)+p('M84 170Q78 70 160 70T236 170Q220 118 160 116T84 170Z',T)+c(130,176,8,T)+c(190,176,8,T)+p('M116 154Q130 146 144 154M176 154Q190 146 204 154M160 184L152 206H166M134 228Q160 240 186 228',k=5))+quadro(2,320,gente(450,100,1.05))+quadro(3,610,gente(740,196,.15),r(610,220,260,60,ME,k=4)+r(630,110,60,112,W)+r(700,140,50,82,P) +r(770,96,70,126,W))
b=b.replace(gente(740,196,.15),gente(756,176,.16))
sv('esq-planos',900,360,b+let(160,326,'A')+let(450,326,'B')+let(740,326,'C'))
# ---------- colunas: clássica e salomónica ----------
b=r(210,60,140,26)+r(222,86,116,20,W)+fuste(280,106,430,38,46,6)+base(280,444)+r(550,60,140,26)+r(562,86,116,20,W)
d='M582 106'; e=''
for i in range(4): y=106+i*81; e+=p(f'M{582 if i%2==0 else 582} {y}Q{540} {y+40} {582} {y+81}L{662} {y+81}Q{704} {y+40} {662} {y}Z',W,k=4)+p(f'M560 {y+58}Q620 {y+50} 684 {y+18}',s=P2,k=6)
sv('esq-colunas',900,570,b+e+base(622,444)+let(280,540,'A')+let(622,540,'B'))
print(len([f for f in os.listdir(S) if f.endswith('.svg')]),'esquemas')
