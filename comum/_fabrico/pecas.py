from base import *
TUDO={}
def peca(f): TUDO[f.__name__]=f; return f
def arred(w,h,r,n=3):
    out=[]
    for cx,cz,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): a=math.radians(a0+90*i/n); out.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    return out
def circ(r,n,a0=0,ry=None): return [(r*math.cos(math.radians(a0)+2*math.pi*i/n),(ry or r)*math.sin(math.radians(a0)+2*math.pi*i/n)) for i in range(n)]
def anel(p,R,r,h,n=20,loc=(0,0,0),rot=(0,0,0),bis=.03,**k):
    bm=bmesh.new(); an=[[bm.verts.new((q*math.cos(2*math.pi*i/n),y,q*math.sin(2*math.pi*i/n))) for i in range(n)] for q,y in ((R,-h/2),(R,h/2),(r,h/2),(r,-h/2))]
    for a in range(4):
        A,B=an[a],an[(a+1)%4]
        for i in range(n): j=(i+1)%n; bm.faces.new((A[i],A[j],B[j],B[i]))
    return fim(bm,p,loc,rot,bis=bis,poke=None,**k)
def livro_aberto(capa='azul',folha='gelo',z=0,y=0,w=1.24,d=1.55):
    for s in (-1,1):
        q=[(0,-.06),(w+.08,.10),(w+.12,.19),(0,.04)]; q=[(s*a,b) for a,b in q]; chapa(capa,q if s==1 else q[::-1],d+.2,loc=(0,y,z),bis=.02,poke=.01)
        q=[(0,.05),(.12,.24),(.45,.40),(.85,.44),(w,.36),(w,.20)]; q=[(s*a,b) for a,b in q]; chapa(folha,q[::-1] if s==1 else q,d,loc=(0,y-.02,z),bis=.02,poke=.0)
def janela(p='azul',w=2.5,h=1.8,loc=(0,0,0),tela='noite',rot=(0,0,0),pt=True):
    x,y,z=loc
    chapa(p,arred(w,h,.18,2),.34,loc=loc,rot=rot,bis=.06,poke=.04)
    chapa(tela,arred(w-.26,h-.58,.10,2),.10,loc=(x,y-.18,z-.13),rot=rot,bis=.03,poke=.012)
    if pt:
        for i,c in enumerate(('vermelho','amarelo','verde')): gema(c,.075,1,loc=(x-w/2+.26+.22*i,y-.20,z+h/2-.22),emis=.55)
# ------------------------------------------------------------ os cinco separadores
@peca
def inicio():
    chapa('azul',arred(2.7,1.8,.16,2),.16,loc=(0,.42,.62),rot=(-14,0,0),bis=.04,poke=.03)
    chapa('noite',arred(2.46,1.56,.10,2),.05,loc=(0,.31,.60),rot=(-14,0,0),bis=.02,poke=.01)
    chapa('ciano',[(-1.02,.42),(.15,.42),(.15,-.42),(-1.02,-.42)],.10,loc=(0,.24,.72),rot=(-14,0,0),bis=.04,poke=.05,emis=.6)
    for z,w in ((.98,.62),(.76,.62),(.54,.40)): caixa('gelo',(w,.07,.11),loc=(.72-(.62-w)/2,.24+(.62-z)*-.25,z),rot=(-14,0,0),bis=.02,poke=None,emis=.5)
    caixa('violeta',(.52,.09,.17),loc=(.67,.13,.26),rot=(-14,0,0),bis=.03,poke=None,emis=.6)
    chapa('gelo',arred(2.8,1.7,.16,2),.15,loc=(0,-.62,-.36),rot=(-90,0,0),bis=.04,poke=.02)
    for j in range(3):
        for i in range(8): caixa('violeta' if (i+j)%5 else 'ciano',(.24,.19,.07),loc=(-1.02+i*.292,-.22-j*.25,-.255),bis=.02,poke=None)
    caixa('azul',(.86,.38,.04),loc=(0,-1.14,-.27),bis=.015,poke=None)
    return dict(yaw=-26,pitch=10)
@peca
def estudar():
    livro_aberto('azul')
    chapa('violeta',[(0,.68),(1.22,0),(0,-.68),(-1.22,0)],.14,loc=(0,0,1.26),rot=(90,0,0),bis=.03,poke=.04)
    torno('violeta',[(.50,0),(.58,.36)],8,loc=(0,0,.84))
    tubo('amarelo',[(0,0,1.37),(.55,-.18,1.36),(.96,-.30,1.22),(.98,-.31,.86)],.04,5); prisma('amarelo',6,.15,.05,.32,loc=(.98,-.31,.72),poke=None)
    return dict(yaw=-28,pitch=16)
@peca
def trabalhos():
    caixa('azul',(2.2,.72,1.5),bis=.14,poke=.05)
    chapa('ciano',arred(2.28,.80,.18,2),.82,loc=(0,0,.38),bis=.05,poke=.03)
    tubo('violeta',[(-.48,0,.72),(-.46,0,1.02),(-.30,0,1.16),(.30,0,1.16),(.46,0,1.02),(.48,0,.72)],.09,6)
    chapa('amarelo',[(-.22,.18),(.22,.18),(.22,-.10),(0,-.28),(-.22,-.10)],.2,loc=(0,-.43,-.02),bis=.04,poke=.03)
    return dict(yaw=-26,pitch=6)
def balao(p,w,h,loc,lado,rot=(0,0,0),t=.52):
    chapa(p,arred(w,h,.34,2),t,loc=loc,rot=rot,bis=.12,poke=.05)
    q=[(-.26,.16),(.26,.16),(-lado*.34,-.40)]; chapa(p,q if lado<0 else q,t*.7,loc=(loc[0]-lado*(w/2-.56),loc[1],loc[2]-h/2),rot=rot,bis=.04,poke=.02)
@peca
def comunidade():
    balao('violeta',1.9,1.36,(.58,.42,.58),-1,(0,0,-6)); balao('azul',2.0,1.42,(-.42,-.30,-.22),1,(0,0,6))
    for x in (-.5,0,.5): gema('gelo',.15,1,loc=(-.42+x,-.62+.05*x,-.20),emis=.5)
    return dict(yaw=-16,pitch=6)
def busto(p,q,loc=(0,0,0),e=1):
    x,y,z=loc
    torno(p,[(.80*e,-.95*e),(.86*e,-.70*e),(.62*e,-.30*e),(.24*e,-.12*e)],9,loc=loc,torce=0); gema(q,.50*e,2,.03,loc=(x,y,z+.42*e))
@peca
def perfil():
    chapa('azul',arred(2.7,1.86,.20,2),.26,bis=.06,poke=.04)
    chapa('noite',arred(1.02,1.24,.12,2),.10,loc=(-.68,-.13,-.02),bis=.03,poke=.01)
    gema('ciano',.25,1,loc=(-.68,-.26,.20),emis=.45); chapa('ciano',[(-.36,-.24),(.36,-.24),(.30,.06),(.12,.18),(-.12,.18),(-.30,.06)],.22,loc=(-.68,-.24,-.34),bis=.05,poke=.03,emis=.45)
    for z,w,c in ((.44,1.0,'gelo'),(.16,.80,'gelo'),(-.08,.62,'gelo')): caixa(c,(w,.10,.13),loc=(-.02+w/2,-.17,z),bis=.03,poke=None,emis=.45)
    chapa('amarelo',estrela(.24,.11,5),.12,loc=(.16,-.18,-.46),bis=.02,poke=.01,emis=.5); chapa('amarelo',estrela(.24,.11,5),.12,loc=(.66,-.18,-.46),bis=.02,poke=.01,emis=.5)
    caixa('violeta',(.5,.40,.16),loc=(0,0,.98),bis=.04,poke=None)
    return dict(yaw=-24,pitch=6)
def estrela(R,r,n,a0=90): return [((R if i%2==0 else r)*math.cos(math.radians(a0)+math.pi*i/n),(R if i%2==0 else r)*math.sin(math.radians(a0)+math.pi*i/n)) for i in range(2*n)]
# ------------------------------------------------------------ disciplinas
@peca
def matematica():
    letra('violeta','π',2.9,.62,loc=(0,0,.17),bis=.05,poke=.02,area=.10)
    for x,h,c in ((-1.02,.5,'ciano'),(-.62,.8,'azul')): caixa(c,(.34,.34,h),loc=(x-.14,-.52,-1.06+h/2),bis=.03)
    prisma('amarelo',4,.46,0,.66,loc=(1.02,-.52,-.73),gira=20,poke=.0); chapa('azul',arred(2.8,1.6,.26,2),.18,loc=(0,-.22,-1.15),rot=(-90,0,0),bis=.05,poke=.03)
    return dict(yaw=-22,pitch=6)
@peca
def filosofia():
    caixa('gelo',(1.7,1.7,.22),loc=(0,0,-1.32),bis=.04); caixa('violeta',(1.42,1.42,.18),loc=(0,0,-1.12),bis=.04)
    torno('gelo',[(.66,0),(.70,.08),(.62,.17)],16,loc=(0,0,-1.03))
    n=24; bm=bmesh.new(); an=[]
    for z,r in ((-.86,.55),(-.2,.535),(.45,.50),(.92,.47)): an.append([bm.verts.new(((r if j%2 else r*.86)*math.cos(2*math.pi*j/n),(r if j%2 else r*.86)*math.sin(2*math.pi*j/n),z)) for j in range(n)])
    for a,b in zip(an,an[1:]):
        for j in range(n): bm.faces.new((a[j],a[(j+1)%n],b[(j+1)%n],b[j]))
    bm.faces.new(list(reversed(an[0]))); bm.faces.new(an[-1]); fim(bm,'gelo',poke=None)
    torno('violeta',[(.48,0),(.56,.09),(.50,.14)],16,loc=(0,0,.92))
    caixa('gelo',(1.30,1.10,.30),loc=(0,0,1.18),bis=.03)
    for s in (-1,1):
        prisma('gelo',14,.36,.36,1.18,loc=(s*.72,0,1.00),rot=(90,0,0),bis=.03)
        for y in (-1,1): anel('violeta',.26,.17,.08,14,loc=(s*.72,y*.60,1.00),bis=.015); gema('dourado',.10,1,loc=(s*.72,y*.61,1.00),emis=.5)
    caixa('violeta',(1.66,1.26,.12),loc=(0,0,1.40),bis=.03); caixa('gelo',(1.80,1.40,.20),loc=(0,0,1.56),bis=.04)
    return dict(yaw=-24)
@peca
def portugues():
    livro_aberto('laranja',z=-.7)
    n=9; E=[]; D=[]
    for i in range(n+1):
        t=i/n; x=.18+1.05*t+.10*math.sin(3*t); z=.10+1.95*t; w=.36*math.sin(math.pi*min(1,t*1.02))**.7*(1-.25*t)+.02; dx,dz=1.05+.3*math.cos(3*t),1.95; l=math.hypot(dx,dz); nx,nz=-dz/l,dx/l
        E.append((x+nx*w*1.05,z+nz*w*1.05)); D.append((x-nx*w*.8,z-nz*w*.8))
    chapa('amarelo',D+E[::-1],.12,loc=(-.2,-.25,-.55),bis=.03,poke=.05,area=.03); tubo('laranja',[(-.26,-.26,-.72),(.0,-.26,-.36),(.42,-.27,.46),(.90,-.27,1.30)],.05,5,raios=[.015,.05,.05,.02])
    return dict(yaw=-24,pitch=14)
@peca
def ingles():
    caixa('vermelho',(1.24,1.24,.20),loc=(0,0,-1.42),bis=.03); caixa('vermelho',(1.02,1.02,2.3),loc=(0,0,-.18),bis=.04,poke=None)
    for a in (0,90):
        for sg in (-1,1):
            for i in (-1,0,1):
                for j in range(5):
                    x,y=.27*i,-.525; l=(x,y*1,-1.02+.40*j)
                    if a: l=(-y,x,l[2])
                    if sg>0: l=(-l[0],-l[1],l[2])
                    caixa('ciano',(.215,.05,.33) if not a else (.05,.215,.33),loc=l,bis=.012,poke=None,emis=.65)
    caixa('vermelho',(1.20,1.20,.30),loc=(0,0,1.10),bis=.04); caixa('gelo',(.94,1.26,.17),loc=(0,0,1.10),bis=.02,poke=None,emis=.5); caixa('gelo',(1.26,.94,.17),loc=(0,0,1.10),bis=.02,poke=None,emis=.5)
    caixa('vermelho',(1.06,1.06,.26),loc=(0,0,1.36),bis=.05,topo=.62); torno('amarelo',[(.10,0),(.14,.08),(0,.20)],6,loc=(0,0,1.49))
    return dict(yaw=-32)
@peca
def desenho():
    def lapis(p,loc,rot,e=1):
        G=[]
        G.append(prisma(p,6,.27,.27,1.9,loc=(0,0,.10))); G.append(prisma('gelo',6,.275,.275,.22,loc=(0,0,1.16))); G.append(torno('rosa',[(.27,1.27),(.27,1.45),(.20,1.60)],6))
        G.append(prisma('pele',6,.09,.27,.46,loc=(0,0,-1.08),poke=None)); G.append(prisma('noite',6,.0,.09,.20,loc=(0,0,-1.41),poke=None)) if False else G.append(torno('noite',[(0,-1.52),(.10,-1.30)],6))
        M=Matrix.Translation(loc)@Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()
        for o in G: o.matrix_basis=M@o.matrix_basis
    lapis('rosa',(.42,-.35,.12),(0,34,0))
    caixa('violeta',(1.15,1.15,1.15),loc=(-.72,.35,-.55),rot=(0,0,18),bis=.05,poke=.06); gema('amarelo',.42,2,loc=(.62,-.10,-.80)); 
    return dict(yaw=-14,pitch=8)
@peca
def teologia():
    chapa('ciano',arred(1.80,2.36,.12,2),.16,loc=(0,-.34,0),bis=.05,poke=.03); chapa('ciano',arred(1.80,2.36,.12,2),.16,loc=(0,.34,0),bis=.05,poke=.03)
    caixa('gelo',(1.62,.56,2.16),loc=(.03,0,0),bis=.02,poke=None); caixa('ciano',(.16,.80,2.36),loc=(-.86,0,0),bis=.05)
    chapa('amarelo',[(-.10,.70),(.10,.70),(.10,.32),(.42,.32),(.42,.12),(.10,.12),(.10,-.62),(-.10,-.62),(-.10,.12),(-.42,.12),(-.42,.32),(-.10,.32)],.14,loc=(.04,-.46,.02),bis=.03,poke=.01,emis=.45)
    chapa('laranja',[(-.13,.3),(.13,.3),(.13,-.42),(0,-.26),(-.13,-.42)],.05,loc=(.40,.02,-1.26),bis=.01,poke=.01)
    return dict(yaw=-32,pitch=4)
@peca
def modelacao3d():
    V=[(x,y,z) for x in (-1,1) for y in (-1,1) for z in (-1,1)]
    caixa('verde',(1.10,1.10,1.10),bis=.06,poke=.10,emis=.4)
    for i,a in enumerate(V):
        for b in V[i+1:]:
            if sum(abs(p-q) for p,q in zip(a,b))==2: tubo('gelo',[a,b],.045,5)
    for v in V: gema('ciano',.15,1,loc=v,emis=.55)
    return dict(yaw=-30,pitch=8)
@peca
def python():
    janela('azul',2.7,1.95)
    tubo('ciano',[(-.42,-.36,.24),(-.86,-.36,-.10),(-.42,-.36,-.44)],.10,5,emis=.7); tubo('ciano',[(.42,-.36,.24),(.86,-.36,-.10),(.42,-.36,-.44)],.10,5,emis=.7); tubo('amarelo',[(.17,-.36,.36),(-.17,-.36,-.56)],.10,5,emis=.7)
    return dict(yaw=-22,pitch=6)
@peca
def psicologia():
    q=[(-.10,1.42),(.42,1.34),(.86,1.02),(1.06,.56),(1.04,.20),(1.34,-.22),(1.08,-.36),(1.10,-.62),(.98,-.80),(.58,-.86),(.46,-1.40),(-.62,-1.40),(-.60,-.80),(-.98,-.30),(-1.12,.34),(-.92,.92),(-.54,1.30)]
    chapa('violeta',q,.62,bis=.12,poke=.06)
    gema('rosa',.66,2,.03,loc=(-.02,-.34,.52),esc=(1.10,.50,.74),emis=.34)
    gema('vermelho',.25,1,.03,loc=(-.52,-.36,.06),esc=(1.05,.80,.80),emis=.34)
    tubo('rosa',[(-.20,-.34,.12),(-.24,-.34,-.22),(-.18,-.32,-.58)],.10,6,raios=[.13,.10,.08],emis=.40)
    def prega(P,r=.052):   # segue a superfície do cérebro
        q=[]
        for x,z in P: u=(x+.02)/.726; w=(z-.52)/.488; q.append((x,-.34-.33*math.sqrt(max(.02,1-u*u-w*w))-.012,z))
        tubo('rosa',q,r,5,emis=.95)
    prega([(-.60,.62),(-.46,.74),(-.32,.66),(-.22,.80),(-.08,.90)]); prega([(-.58,.38),(-.40,.48),(-.26,.38),(-.10,.52),(.04,.66),(.20,.80)])
    prega([(-.30,.20),(-.14,.28),(.02,.24),(.16,.38),(.32,.36),(.52,.46)]); prega([(.20,.56),(.34,.64),(.48,.60),(.56,.66)])
    return dict(yaw=-18,pitch=2)
@peca
def hca():
    torno('laranja',[(.34,-1.36),(.40,-1.28),(.22,-1.14),(.52,-.72),(.80,-.16),(.80,.18),(.58,.52),(.26,.72),(.23,1.02),(.42,1.16),(.40,1.24)],14,poke=None)
    torno('noite',[(.815,-.12),(.83,.02),(.815,.16)],14,poke=None); torno('amarelo',[(.60,-.62),(.655,-.52)],14,poke=None); torno('amarelo',[(.625,.48),(.56,.56)],14,poke=None)
    for s in (-1,1): tubo('noite',[(s*.24,0,.98),(s*.58,0,1.02),(s*.84,0,.74),(s*.86,0,.42),(s*.70,0,.24)],.07,6)
    for i in range(14): a=2*math.pi*(i+.5)/14; caixa('amarelo',(.10,.05,.13),loc=(.815*math.cos(a),.815*math.sin(a),.02),rot=(0,0,math.degrees(a)+90),bis=.01,poke=None,emis=.45)
    return dict(yaw=-14,pitch=6)
# ------------------------------------------------------------ progresso
@peca
def ofensiva():
    p=[(.02,-1.05),(.44,-.98),(.76,-.70),(.90,-.28),(.84,.12),(.66,.44),(.58,.10),(.44,.02),(.42,.44),(.26,.86),(-.02,1.20),(-.22,1.44),(-.20,1.02),(-.36,.66),(-.62,.36),(-.82,-.02),(-.88,-.42),(-.72,-.78),(-.40,-1.0)]
    chapa('laranja',p,.66,bis=.17,poke=.08)
    q=[(.02,-.92),(.34,-.80),(.50,-.50),(.44,-.20),(.26,-.30),(.18,.06),(-.04,.36),(-.10,.06),(-.34,-.20),(-.46,-.52),(-.32,-.80)]
    chapa('amarelo',q,.44,loc=(0,-.24,-.02),bis=.10,poke=.06,emis=.6)
    return dict(yaw=-20)
@peca
def trofeu():
    torno('dourado',[(.20,-.52),(.30,-.36),(.66,.02),(.84,.52),(.88,1.02),(.94,1.10)],12,torce=1); torno('violeta',[(.78,1.09),(.10,1.02)],12,poke=None)
    for s in (-1,1): tubo('dourado',[(s*.86,0,.90),(s*1.22,0,.86),(s*1.30,0,.54),(s*1.10,0,.20),(s*.72,0,.12)],.075,6)
    torno('dourado',[(.32,-.84),(.13,-.72),(.13,-.60),(.24,-.50)],10); caixa('noite',(1.12,1.12,.44),loc=(0,0,-1.06),bis=.05,topo=.86); chapa('ciano',estrela(.40,.18,5),.20,loc=(0,-.92,.56),rot=(-14,0,0),bis=.04,poke=.03,emis=.5)
    caixa('dourado',(.52,.06,.18),loc=(0,-.53,-1.06),bis=.02,poke=None)
    return dict(yaw=-18,pitch=6)
@peca
def moeda():
    prisma('dourado',20,1.0,1.0,.26,rot=(90,0,0),bis=.06,poke=None); anel('amarelo',.98,.80,.36,20,bis=.02); gema('ciano',.44,1,loc=(0,-.10,0),esc=(1,.55,1.2),emis=.5)
    return dict(yaw=-30,pitch=6)
@peca
def bau():
    caixa('azul',(2.1,1.3,.95),loc=(0,0,-.45),bis=.05,poke=.04)
    bm=bmesh.new(); n=7; A=[]; 
    for x in (-1.05,1.05): A.append([bm.verts.new((x,.65-.65*1+.65*math.cos(math.pi*i/n)*1,.62*math.sin(math.pi*i/n))) for i in range(n+1)])
    for i in range(n): bm.faces.new((A[0][i],A[0][i+1],A[1][i+1],A[1][i]))
    bm.faces.new(A[0][::-1]); bm.faces.new(A[1]); bm.faces.new((A[0][0],A[1][0],A[1][n],A[0][n])); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bmesh.ops.translate(bm,verts=bm.verts,vec=(0,-.65,0))
    fim(bm,'azul',loc=(0,.65,.16),rot=(-58,0,0),poke=.03)
    for x in (-.78,.78): caixa('dourado',(.20,1.36,1.0),loc=(x,0,-.45),bis=.03,poke=None)
    caixa('dourado',(2.16,1.36,.14),loc=(0,0,.0),bis=.03,poke=None); chapa('dourado',[(-.22,.2),(.22,.2),(.22,-.12),(0,-.3),(-.22,-.12)],.16,loc=(0,-.70,-.12),bis=.03,poke=.02); 
    for i,(x,y,z,c) in enumerate(((-.55,-.12,.14,'amarelo'),(-.1,.02,.24,'amarelo'),(.42,-.10,.16,'ciano'),(.12,-.34,.12,'violeta'),(-.36,.28,.22,'ciano'),(.66,.24,.14,'amarelo'),(.28,.28,.26,'rosa'))): gema(c,.24,1,.06,loc=(x,y,z),emis=.6)
    return dict(yaw=-26,pitch=14)
@peca
def xp():
    chapa('ciano',[(-.22,1.36),(-.74,-.20),(-.10,-.20),(-.42,-1.36),(.80,.34),(.20,.34),(.66,1.36)],.52,bis=.10,poke=.05,emis=.42); return dict(yaw=-20)
def escudo(p,q,n,gm):
    e=[(0,1.30),(.92,.92),(1.02,.10),(.66,-.80),(0,-1.36),(-.66,-.80),(-1.02,.10),(-.92,.92)]
    chapa(p,e,.42,bis=.16,poke=.06); chapa('noite',[(x*.72,z*.72) for x,z in e],.22,loc=(0,-.26,0),bis=.04,poke=.02)
    k={1:[(0,0)],2:[(0,.30),(0,-.34)],3:[(0,.42),(-.30,-.16),(.30,-.16)],4:[(0,.52),(-.34,.06),(.34,.06),(0,-.42)],5:[(0,0)]}[n]; r={1:.42,2:.30,3:.27,4:.25,5:.60}[n]
    for x,z in k: gema(gm,r,1,loc=(x,-.44,z),esc=(1,.62,1.25),emis=.5)
    for s in (-1,1): chapa(q,[(s*x,z) for x,z in ((.80,.96),(1.34,1.16),(1.14,.72),(1.44,.56),(1.10,.28),(1.26,.0),(.92,.06))],.16,loc=(0,.10,0),bis=.04,poke=.03) if n>=3 else None
    if n>=4: chapa(q,[(-.50,1.16),(-.62,1.74),(-.26,1.42),(0,1.86),(.26,1.42),(.62,1.74),(.50,1.16)],.24,loc=(0,-.02,.04),bis=.05,poke=.03)
@peca
def liga_bronze(): escudo('bronze','bronze',1,'laranja'); return dict(yaw=-18,pitch=2)
@peca
def liga_prata(): escudo('prata','prata',2,'gelo'); return dict(yaw=-18,pitch=2)
@peca
def liga_ouro(): escudo('dourado','dourado',3,'amarelo'); return dict(yaw=-18,pitch=2)
@peca
def liga_safira(): escudo('azul','azul',4,'ciano'); return dict(yaw=-18,pitch=2)
@peca
def liga_diamante(): escudo('ciano','gelo',5,'gelo'); return dict(yaw=-18,pitch=2)
@peca
def alvo():
    for r,c,y in ((1.2,'vermelho',0),(.90,'gelo',-.08),(.60,'vermelho',-.16),(.30,'gelo',-.24)): prisma(c,20,r,r,.22,rot=(90,0,0),loc=(0,y,0),bis=.03,poke=None)
    d=Vector((.86,-.62,.62)).normalized(); b=Vector((0,-.30,0))
    tubo('azul',[tuple(b),tuple(b+d*1.95)],.065,6); u=d.cross(Vector((0,0,1))).normalized(); w=d.cross(u)
    for v in (u,-u,w,-w):
        bm=bmesh.new(); vs=[bm.verts.new(q) for q in (b+d*1.42,b+d*1.70+v*.40,b+d*2.24+v*.40,b+d*1.98)]; bm.faces.new(vs); bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=.05); fim(bm,'ciano',poke=None,emis=.5)
    return dict(yaw=-10,pitch=4)
@peca
def cartoes():
    for i,(c,r) in enumerate((('rosa',20),('violeta',6),('azul',-10))): chapa(c,arred(1.5,2.1,.18,2),.14,loc=(.44-.42*i,.40-.40*i,-.02*i),rot=(0,r,0),bis=.04,poke=.04)
    tubo('gelo',[(-.40+.36*math.cos(math.radians(a)),-.56,.36+.36*math.sin(math.radians(a))) for a in (180,140,100,60,20,-20,-60)]+[(-.40,-.56,-.14),(-.40,-.56,-.40)],.10,6,emis=.5); gema('gelo',.14,1,loc=(-.40,-.56,-.70),emis=.5); return dict(yaw=-18,pitch=4)
@peca
def calendario():
    chapa('gelo',arred(2.2,2.0,.18,2),.44,loc=(0,0,-.12),bis=.05,poke=.02); chapa('azul',arred(2.26,.62,.18,2),.54,loc=(0,0,.72),bis=.05,poke=.03)
    for x in (-.6,.6): tubo('violeta',[(x,-.12,1.24),(x,-.12,.80)],.09,6)
    for j in range(3):
        for i in range(4):
            c='amarelo' if (i,j)==(2,1) else 'violeta' if (i+j)%2 else 'ciano'; caixa(c,(.34,.12 if c!='amarelo' else .26,.30),loc=(-.72+.48*i,-.25,.12-.42*j),bis=.03,poke=None,emis=.45)
    return dict(yaw=-24,pitch=6)
@peca
def ficha():
    chapa('gelo',arred(1.8,2.4,.14,2),.16,bis=.04,poke=.02); caixa('violeta',(.80,.24,.26),loc=(0,-.06,1.16),bis=.05)
    for j in range(4):
        z=.66-.48*j; c='verde' if j<3 else 'laranja'; caixa(c,(.26,.10,.26),loc=(-.58,-.13,z),bis=.04,poke=None,emis=.5); caixa('azul',(.86-.16*(j%2),.07,.12),loc=(.16-.08*(j%2),-.11,z),bis=.02,poke=None)
    G=[prisma('amarelo',6,.13,.13,1.3,loc=(0,0,.2)),torno('rosa',[(.13,.85),(.10,1.02)],6),torno('pele',[(.02,-.72),(.13,-.45)],6),torno('noite',[(0,-.80),(.035,-.70)],6)]; M=Matrix.Translation((.66,-.52,-.42))@Euler((0,math.radians(32),0)).to_matrix().to_4x4()
    for o in G: o.matrix_basis=M@o.matrix_basis
    return dict(yaw=-22,pitch=6)
# ------------------------------------------------------------ trabalhos e estados
@peca
def design():
    chapa('rosa',[(0,-1.40),(.62,-.20),(.44,.52),(-.44,.52),(-.62,-.20)],.36,bis=.10,poke=.06); chapa('violeta',[(-.50,.50),(.50,.50),(.50,1.24),(-.50,1.24)],.46,bis=.08,poke=.05)
    tubo('noite',[(0,-.21,-1.12),(0,-.24,-.12)],.035,5); gema('noite',.14,1,loc=(0,-.22,-.06)); 
    tubo('ciano',[(-1.25,0,-1.36),(1.25,0,-1.36)],.04,5)
    for x in (-1.25,1.25): caixa('ciano',(.24,.24,.24),loc=(x,0,-1.36),bis=.03,poke=None,emis=.5)
    return dict(yaw=-24,pitch=4)
@peca
def video():
    caixa('noite',(2.4,.46,1.40),loc=(0,0,-.42),bis=.07,poke=.03)
    chapa('ciano',[(-.24,.34),(.36,0),(-.24,-.34)],.20,loc=(0,-.28,-.42),bis=.05,poke=.03,emis=.6)
    for k,(rz,z) in enumerate(((0,.42),(-17,.80))):
        G=[caixa('gelo' if i%2 else 'laranja',(.40,.44,.30),loc=(-1.0+.40*i+(.0),0,0),bis=.02,poke=None) for i in range(6)]
        M=Matrix.Translation((-0 if k==0 else -.02,0,z))@Matrix.Translation((-1.2,0,0))@Euler((0,math.radians(rz),0)).to_matrix().to_4x4()@Matrix.Translation((1.2,0,0))
        for o in G: o.matrix_basis=M@o.matrix_basis
    return dict(yaw=-24,pitch=6)
@peca
def foto():
    caixa('amarelo',(2.4,.82,1.44),loc=(0,0,-.10),bis=.14,poke=.05); caixa('laranja',(.86,.66,.36),loc=(0,0,.74),bis=.08,topo=.8); caixa('noite',(2.42,.84,.42),loc=(0,0,-.10),bis=.03,poke=None)
    torno('noite',[(.66,0),(.66,.40),(.54,.46)],14,loc=(0,-.36,-.10),rot=(90,0,0),poke=None); torno('ciano',[(.46,0),(.34,.14),(0,.22)],10,loc=(0,-.78,-.10),rot=(90,0,0),emis=.55); caixa('vermelho',(.32,.28,.16),loc=(-.80,0,.70),bis=.04,poke=None); gema('gelo',.12,1,loc=(.86,-.44,.40),emis=.7)
    return dict(yaw=-24,pitch=6)
@peca
def som():
    torno('verde',[(.30,-.30),(.52,-.10),(.52,.55),(.42,.92),(.0,1.10)],10,loc=(0,0,.30),torce=0,poke=None); torno('gelo',[(.55,0),(.55,.12)],10,loc=(0,0,.26),poke=None)
    tubo('violeta',[(-.80,0,.62),(-.80,0,.16),(-.56,0,-.26),(0,0,-.44),(.56,0,-.26),(.80,0,.16),(.80,0,.62)],.075,6); tubo('violeta',[(0,0,-.40),(0,0,-1.0)],.09,6); torno('violeta',[(.62,0),(.58,.14),(.12,.24)],10,loc=(0,0,-1.18),poke=None)
    return dict(yaw=-20,pitch=6)
@peca
def texto():
    chapa('gelo',arred(1.9,2.4,.12,2),.14,rot=(0,-8,0),bis=.03,poke=.02)
    for j,w in enumerate((1.2,1.3,.9,1.25,.7)): caixa('azul' if j else 'laranja',(w,.07,.13),loc=(-.14-(1.3-w)/2-.045*j+.12,-.10,.78-.36*j),rot=(0,-8,0),bis=.02,poke=None,emis=.4)
    G=[prisma('laranja',6,.17,.17,1.5,loc=(0,0,.3)),prisma('amarelo',6,.175,.175,.16,loc=(0,0,-.42),poke=None),torno('noite',[(.0,-.98),(.16,-.50)],6)]; M=Matrix.Translation((.62,-.50,-.18))@Euler((0,math.radians(34),0)).to_matrix().to_4x4()
    for o in G: o.matrix_basis=M@o.matrix_basis
    return dict(yaw=-20,pitch=6)
@peca
def quimica():
    torno('gelo',[(.90,-1.10),(1.0,-.92),(.30,.30),(.26,.92),(.36,1.0),(.34,1.08)],10,poke=None,rug=.05,emis=.15); torno('verde',[(.925,-1.02),(.99,-.86),(.62,-.22)],10,poke=None,emis=.6,esc=1.015); 
    for x,z,r in ((-.1,1.30,.16),(.22,1.56,.11),(-.22,1.74,.08)): gema('verde',r,1,loc=(x,0,z),emis=.6)
    return dict(yaw=-18,pitch=6)
@peca
def outra():
    for x,z,c,k in ((-.62,.62,'azul',0),(.62,.62,'violeta',1),(-.62,-.62,'ciano',2)): caixa(c,(1.0,.7,1.0),loc=(x,0,z),bis=.12,poke=.05)
    chapa('amarelo',estrela(.66,.30,4),.40,loc=(.62,0,-.62),bis=.08,poke=.04,emis=.45); return dict(yaw=-26,pitch=8)
@peca
def lupa():
    anel('azul',1.0,.76,.34,18,loc=(-.25,0,.35),bis=.05); prisma('ciano',18,.80,.80,.08,rot=(90,0,0),loc=(-.25,0,.35),poke=None,emis=.5,rug=.05)
    tubo('violeta',[(.44,0,-.34),(.62,0,-.52)],.12,6); tubo('violeta',[(.60,0,-.50),(1.24,0,-1.14)],.20,7); return dict(yaw=-20,pitch=4)
@peca
def sino():
    torno('amarelo',[(1.02,-.80),(.96,-.66),(.70,-.30),(.62,.30),(.40,.72),(.0,.90)],12,torce=1); torno('dourado',[(1.04,-.92),(1.08,-.80)],12,poke=None); gema('laranja',.24,1,loc=(0,-.05,-1.04)); anel('dourado',.22,.12,.12,10,loc=(0,0,1.02),bis=.02); gema('vermelho',.30,1,loc=(.72,-.60,.62),emis=.6)
    return dict(yaw=-14,pitch=2)
@peca
def cadeado():
    caixa('azul',(1.8,.84,1.46),loc=(0,0,-.42),bis=.16,poke=.06); tubo('gelo',[(-.56,0,.24),(-.56,0,.80),(-.38,0,1.14),(0,0,1.28),(.38,0,1.14),(.56,0,.80),(.56,0,.24)],.14,7); gema('ciano',.24,1,loc=(0,-.44,-.30),emis=.6); caixa('ciano',(.16,.14,.40),loc=(0,-.44,-.62),bis=.03,poke=None,emis=.6)
    return dict(yaw=-24,pitch=6)
@peca
def foguetao():
    G=[torno('gelo',[(.40,-.90),(.56,-.40),(.56,.20),(.36,.80)],10,torce=0,poke=None),torno('vermelho',[(.36,.80),(.20,1.12),(0,1.40)],10,poke=None),torno('noite',[(.34,-1.08),(.40,-.90)],10,poke=None),torno('laranja',[(0,-1.86),(.24,-1.34),(.30,-1.08)],7,emis=.8,poke=None),torno('amarelo',[(0,-1.56),(.14,-1.30),(.18,-1.06)],6,loc=(0,-.16,0),emis=.9,poke=None),gema('ciano',.25,1,loc=(0,-.50,.24),emis=.6)]
    G.append(anel('violeta',.32,.23,.14,12,loc=(0,-.53,.24),bis=.02))
    for k in range(4): 
        a=math.pi/2*k+math.pi/4; o=chapa('violeta',[(.40,-.20),(.98,-.86),(.90,-1.16),(.40,-.84)],.14,rot=(0,0,math.degrees(a)),bis=.03,poke=.02); G.append(o)
    M=Euler((0,math.radians(24),0)).to_matrix().to_4x4()
    for o in G: o.matrix_basis=M@o.matrix_basis
    return dict(yaw=-10,pitch=6)
@peca
def feito():
    prisma('verde',18,1.15,1.15,.40,rot=(90,0,0),bis=.09,poke=.04); chapa('gelo',[(-.62,.02),(-.40,.26),(-.12,-.04),(.46,.56),(.68,.32),(-.12,-.52)],.26,loc=(0,-.28,0),bis=.05,poke=None,emis=.5); return dict(yaw=-22,pitch=4)
@peca
def aviao():
    N,E,D,C,Q=(1.5,-.25,.62),(-1.25,-1.15,.18),(-1.0,1.0,1.02),(-.80,-.02,.30),(-.86,-.10,-.62)
    def f(p,V,h=.05):
        bm=bmesh.new(); bm.faces.new([bm.verts.new(a) for a in V]); bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=h); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); fim(bm,p,poke=.02,emis=.45)
    f('gelo',(N,E,C)); f('ciano',(N,C,D)); f('azul',(N,C,Q)); 
    for i,(x,y,z) in enumerate(((-1.5,-.5,-.55),(-1.95,-.6,-.75),(-2.3,-.7,-.90))): gema('violeta',.11-.02*i,1,loc=(x,y,z),emis=.5)
    return dict(yaw=-14,pitch=24)
@peca
def nuvem():
    for x,z,r in ((-.78,-.12,.52),(-.22,.24,.72),(.52,.08,.62),(1.0,-.20,.42)): gema('ciano' if r<.6 else 'gelo',r,2,.03,loc=(x,0,z),esc=(1,.8,1))
    caixa('gelo',(1.9,.9,.42),loc=(.08,0,-.38),bis=.16,poke=.04); tubo('laranja',[(-.95,-.75,-.86),(1.05,-.75,.92)],.09,6,emis=.5); return dict(yaw=-14,pitch=4)
@peca
def caixa_vazia():
    caixa('azul',(1.9,1.4,.14),loc=(0,0,-.66),bis=.03)
    for a,b,c in (((0,-.70,-.14),(1.9,.12,1.0),0),((0,.70,-.14),(1.9,.12,1.0),0),((-.92,0,-.14),(.12,1.4,1.0),0),((.92,0,-.14),(.12,1.4,1.0),0)): caixa('azul',b,loc=a,bis=.03,poke=.03)
    for l,s,r in (((0,-.98,.22),(1.9,.62,.10),(28,0,0)),((0,.98,.50),(1.9,.62,.10),(28,0,0)),((-1.18,0,.50),(.56,1.4,.10),(0,28,0)),((1.18,0,.50),(.56,1.4,.10),(0,-28,0))): caixa('ciano',s,loc=l,rot=r,bis=.02,poke=.02)
    for x,y,z,r,c in ((-.3,0,.95,.20,'amarelo'),(.34,.1,1.22,.15,'violeta'),(.05,-.1,1.52,.10,'ciano')): gema(c,r,1,loc=(x,y,z),emis=.6)
    return dict(yaw=-30,pitch=12)
# ------------------------------------------------------------ site: formatos e provas
@peca
def cartao_digital():
    chapa('noite',arred(1.24,2.44,.20,3),.22,bis=.04,poke=.01); chapa('azul',arred(1.10,2.26,.15,3),.05,loc=(0,-.12,0),bis=.01,poke=.04,emis=.45)
    gema('gelo',.26,1,loc=(0,-.18,.66),emis=.5)
    for j,w in enumerate((.72,.50)): caixa('gelo',(w,.05,.10),loc=(0,-.16,.24-.2*j),bis=.02,poke=None,emis=.5)
    for j,c in enumerate(('ciano','violeta','verde')): caixa(c,(.84,.10,.22),loc=(0,-.17,-.26-.31*j),bis=.05,poke=None,emis=.5)
    return dict(yaw=-28,pitch=6)
@peca
def pagina_unica():
    chapa('azul',arred(1.9,2.6,.16,2),.26,bis=.05,poke=.03); chapa('ciano',arred(1.62,.84,.08,1),.10,loc=(0,-.16,.66),bis=.03,poke=.06,emis=.5)
    for j,w in enumerate((1.3,1.5,1.0)): caixa('gelo',(w,.07,.12),loc=(-.76+w/2,-.16,.02-.22*j),bis=.02,poke=None,emis=.45)
    caixa('violeta',(.74,.11,.24),loc=(-.40,-.17,-.86),bis=.05,poke=None,emis=.55); gema('amarelo',.18,1,loc=(.58,-.20,-.86),emis=.6); return dict(yaw=-26,pitch=6)
@peca
def renovar():
    janela('violeta',2.4,1.7,loc=(0,.2,0)); 
    for a0 in (0,180):
        P=[(.0+ .56*math.cos(math.radians(a0+t)),-.30,-.12+.56*math.sin(math.radians(a0+t))) for t in range(20,150,18)]; tubo('ciano',P,.09,6,emis=.6)
        t=math.radians(a0+152); c=Vector((.56*math.cos(t),0,-.12+.56*math.sin(t))); d=Vector((-math.sin(t),0,math.cos(t))); u=Vector((math.cos(t),0,math.sin(t))); chapa('ciano',[tuple((c+u*.24)[i] for i in (0,2)),tuple((c-u*.24)[i] for i in (0,2)),tuple((c+d*.34)[i] for i in (0,2))],.18,loc=(0,-.30,0),bis=.02,poke=None,emis=.6)
    return dict(yaw=-22,pitch=6)
@peca
def site_pro():
    janela('azul',2.6,1.9,loc=(-.18,.42,.24)); chapa('violeta',arred(.86,.92,.08,1),.08,loc=(-.86,.16,.14),bis=.03,poke=.05,emis=.5)
    for j,w in enumerate((1.1,.9,.6)): caixa('gelo',(w,.06,.11),loc=(-.24+w/2,.18,.46-.24*j),bis=.02,poke=None,emis=.45)
    chapa('noite',arred(.86,1.64,.14,3),.18,loc=(1.10,-.34,-.40),bis=.04,poke=.01); chapa('ciano',arred(.74,1.50,.10,3),.05,loc=(1.10,-.45,-.40),bis=.01,poke=.05,emis=.5); caixa('amarelo',(.44,.08,.17),loc=(1.10,-.50,-.82),bis=.04,poke=None,emis=.6)
    return dict(yaw=-20,pitch=8)
@peca
def marca_site():
    janela('azul',2.3,1.7,loc=(-.30,.42,.30)); chapa('amarelo',estrela(.44,.20,5),.16,loc=(-.30,.14,.16),bis=.03,poke=.02,emis=.5)
    for i,c in enumerate(('rosa','laranja','amarelo','verde','ciano')): 
        o=chapa(c,arred(.42,1.5,.08,1),.08,bis=.02,poke=.03); o.matrix_basis=Matrix.Translation((.62,-.30-.05*i,-1.10))@Euler((0,math.radians(-34+22*i),0)).to_matrix().to_4x4()@Matrix.Translation((0,0,.70))
    return dict(yaw=-16,pitch=6)
# ---------- 6.0: peças para as capas e os anúncios das matérias ----------
@peca
def urna():
    caixa('azul',(1.5,1.0,1.15),(0,0,-.35),bis=.07); caixa('violeta',(1.66,1.16,.16),(0,0,.30),bis=.05); caixa('noite',(.74,.14,.05),(0,0,.40),bis=.01,poke=None)
    caixa('gelo',(.62,.05,.78),(0,0,.76),rot=(0,-8,0),bis=.02,poke=.01); chapa('verde',[(-.17,.02),(-.10,.09),(-.03,.01),(.13,.19),(.20,.12),(-.03,-.13)],.05,loc=(-.06,-.05,.84),rot=(0,-8,0),bis=.01,poke=None)
    chapa('dourado',circ(.26,6,90),.10,loc=(0,-.54,-.36),bis=.03)
    return dict(yaw=-24,pitch=4)
@peca
def barras():
    for i,(h,c) in enumerate(((.62,'ciano'),(1.02,'azul'),(.80,'violeta'),(1.55,'dourado'))): caixa(c,(.36,.40,h),(-.78+i*.52,0,-.9+h/2),bis=.045)
    caixa('noite',(2.35,.62,.12),(0,0,-.97),bis=.03); tubo('gelo',[(-.80,-.28,-.02),(-.26,-.28,.38),(.26,-.28,.20),(.78,-.28,.92)],.045,6)
    for x,z in ((-.80,-.02),(-.26,.38),(.26,.20),(.78,.92)): gema('gelo',.10,1,loc=(x,-.28,z))
    return dict(yaw=-26,pitch=6)
@peca
def balanca():
    torno('violeta',[(.52,-1.0),(.56,-.90),(.30,-.80),(.10,-.72)],8); prisma('prata',8,.085,.065,1.75,loc=(0,0,.10)); gema('dourado',.15,1,loc=(0,0,1.02))
    tubo('dourado',[(-.95,0,.70),(-.45,0,.90),(0,0,.86),(.45,0,.78),(.95,0,.46)],.055,6)
    for x,z,c in ((-.95,.70,'azul'),(.95,.46,'ciano')):
        for a in (-.32,.32): tubo('prata',[(x,0,z),(x+a,0,z-.78)],.016,4)
        torno(c,[(.02,z-1.02),(.26,z-.97),(.42,z-.80),(.45,z-.76)],9,loc=(x,0,0))
    gema('rosa',.17,1,loc=(-.95,0,-.10+.10)); caixa('gelo',(.24,.24,.24),(.95,0,-.22),rot=(0,0,20),bis=.03)
    return dict(yaw=-20,pitch=5)
@peca
def caravela():
    chapa('laranja',[(-1.0,.10),(-.72,-.42),(.62,-.42),(1.02,.02),(1.12,.30),(.72,.20),(-.62,.12),(-.98,.34)],.62,loc=(0,0,-.35),bis=.09)
    for x,h in ((-.30,1.55),(.42,1.25)): prisma('bronze',6,.045,.035,h,loc=(x,0,-.20+h/2))
    chapa('gelo',[(-.62,0),(.30,-.02),(.18,.86),(-.40,.98)],.07,loc=(-.28,-.06,.22),bis=.02); chapa('gelo',[(-.30,0),(.46,-.02),(.32,.62),(-.18,.74)],.07,loc=(.46,-.06,.20),bis=.02)
    chapa('vermelho',[(-.17,-.29),(.17,-.29),(.05,-.05),(.29,-.17),(.29,.17),(.05,.05),(.17,.29),(-.17,.29),(-.05,.05),(-.29,.17),(-.29,-.17),(-.05,-.05)],.05,loc=(-.34,-.12,.68),bis=.008,poke=None)
    for w,h in ((.30,.035),(.035,.30)): caixa('gelo',(w,.03,h),(-.34,-.155,.68),bis=0,poke=None)
    chapa('dourado',[(0,0),(.34,.07),(0,.17)],.04,loc=(-.30,0,1.32),bis=.01,poke=None)
    torno('ciano',[(1.02,-.98),(1.28,-.84),(1.16,-.70),(.7,-.66)],11,torce=1)
    return dict(yaw=-22,pitch=4)
@peca
def candeia():
    torno('dourado',[(.42,-.95),(.46,-.86),(.16,-.76),(.12,-.44),(.34,-.30),(.60,-.10),(.62,.06),(.34,.16),(.10,.18)],9)
    chapa('dourado',[(.40,-.16),(.98,.10),(1.08,.24),(.88,.22),(.42,.06)],.26,bis=.05); tubo('dourado',[(-.52,0,.04),(-.86,0,.20),(-.92,0,-.06),(-.62,0,-.22)],.055,6)
    gema('laranja',.20,1,.04,loc=(1.04,0,.52),esc=(.85,.7,1.6),emis=1.0); gema('amarelo',.11,1,.04,loc=(1.04,-.06,.46),esc=(.85,.7,1.6),emis=1.6)
    return dict(yaw=-20,pitch=6)
@peca
def comando():
    chapa('violeta',[(-1.02,-.62),(-.72,-.66),(-.44,-.24),(.44,-.24),(.72,-.66),(1.02,-.62),(1.10,-.12),(.92,.36),(.56,.50),(-.56,.50),(-.92,.36),(-1.10,-.12)],.42,bis=.10)
    for s in ((.34,.10),(.10,.34)): caixa('gelo',(s[0],.10,s[1]),(-.62,-.25,.14),bis=.02,poke=None)
    for x,z,c in ((.62,.28,'amarelo'),(.76,.14,'vermelho'),(.62,0,'verde'),(.48,.14,'ciano')): prisma(c,8,.075,.06,.10,loc=(x,-.26,z),rot=(90,0,0))
    for x in (-.26,.26): prisma('noite',9,.17,.13,.14,loc=(x,-.26,-.06),rot=(90,0,0)); prisma('azul',9,.11,.13,.10,loc=(x,-.36,-.06),rot=(90,0,0))
    return dict(yaw=-24,pitch=16)
@peca
def robo():
    caixa('azul',(1.30,.95,.95),(0,0,.42),bis=.16); caixa('noite',(1.04,.10,.60),(0,-.47,.42),bis=.05,poke=None)
    for x in (-.25,.25): gema('ciano',.12,1,loc=(x,-.54,.46),esc=(1,.5,1.25),emis=1.2)
    tubo('ciano',[(-.16,-.54,.24),(0,-.55,.19),(.16,-.54,.24)],.026,5,emis=1.0); prisma('prata',6,.03,.03,.34,loc=(0,0,1.06)); gema('dourado',.11,1,loc=(0,0,1.28),emis=.8)
    for s in (-1,1): prisma('violeta',8,.17,.14,.16,loc=(s*.72,0,.42),rot=(0,90,0)); tubo('prata',[(s*.42,0,-.36),(s*.78,-.10,-.52),(s*.82,-.34,-.40)],.07,6); gema('violeta',.13,1,loc=(s*.82,-.38,-.38))
    caixa('violeta',(.86,.66,.66),(0,0,-.46),bis=.12); gema('dourado',.15,1,loc=(0,-.36,-.44),esc=(1,.6,1),emis=.7)
    return dict(yaw=-24,pitch=4)
@peca
def neuronio():
    gema('rosa',.50,2,.06); gema('dourado',.20,1,loc=(0,-.40,.05),emis=.9)
    R=random.Random(4)
    for a in (20,75,130,185,235):
        x,z=math.cos(math.radians(a)),math.sin(math.radians(a)); y=R.uniform(-.25,.25); A=(x*.40,0,z*.40); B=(x*.78,y,z*.72); C=(x*1.12,y*1.6,z*1.02+.10); tubo('rosa',[A,B,C],.08,6,raios=[.14,.07,.04]); gema('violeta',.085,1,loc=C,emis=.6)
        tubo('rosa',[B,(x*.92-z*.26,y+.1,z*.86+x*.26)],.04,5,raios=[.05,.025])
    tubo('violeta',[(.30,0,-.34),(.62,.05,-.72),(1.02,0,-.92),(1.42,.05,-1.0)],.09,7,raios=[.15,.10,.09,.05])
    for p in ((.70,.05,-.77),(1.02,0,-.92)): gema('ciano',.17,1,loc=p,esc=(1.25,.95,.95),emis=.5)
    return dict(yaw=-14,pitch=4)
@peca
def templo():
    for i,(w,z) in enumerate(((2.5,-.98),(2.3,-.84),(2.1,-.70))): caixa('prata',(w,1.35-i*.12,.14),(0,0,z),bis=.02,poke=.01)
    for x in (-.84,-.28,.28,.84):
        for y in (-.42,.42): torno('gelo',[(.15,-.62),(.12,-.50),(.105,.44),(.16,.54)],8,loc=(x,y,0))
    caixa('prata',(2.15,1.2,.20),(0,0,.64),bis=.03); chapa('dourado',[(-1.16,.74),(1.16,.74),(0,1.26)],1.22,bis=.05); chapa('azul',[(-.70,.82),(.70,.82),(0,1.12)],.05,loc=(0,-.63,0),bis=.01,poke=None)
    return dict(yaw=-24,pitch=5)
# ------------------------------------------------------------ aulas e ajudas do Nex (7.0)
@peca
def aula():   # a explicação: um livro aberto de onde saem ideias
    livro_aberto('violeta',z=-.62)
    for x,z,c,r in ((0,1.34,'amarelo',.38),(-.78,.86,'ciano',.25),(.80,.94,'rosa',.23)):
        tubo('gelo',[(0,-.04,-.46),(x*.42,-.06,.10+z*.18),(x,-.10,z-r*.6)],.05,5,raios=[.10,.06,.045],emis=.6); gema(c,r,1,loc=(x,-.10,z),emis=.65)
    return dict(yaw=-24,pitch=14)
@peca
def pista():   # uma ajuda: a chave que abre, sem abrir por ti
    anel('amarelo',.72,.40,.34,12,loc=(-.62,0,.62),rot=(0,0,0),bis=.07); gema('ciano',.24,1,loc=(-.62,0,.62),emis=.7)
    tubo('amarelo',[(-.16,0,.16),(1.02,0,-1.02)],.15,6)
    M=Matrix.Translation((.44,0,-.44))@Euler((0,math.radians(45),0)).to_matrix().to_4x4()
    for x,h in ((.30,.46),(.62,.34)):
        o=caixa('dourado',(.18,.26,h),bis=.04,poke=None); o.matrix_basis=M@Matrix.Translation((x,0,-h/2-.08))
    return dict(yaw=-20,pitch=4)
@peca
def degraus():   # um exemplo resolvido: sobe-se um passo de cada vez
    for i,c in enumerate(('azul','violeta','ciano','gelo')): h=.46+.46*i; caixa(c,(.62,1.45,h),loc=(-.98+.65*i,0,-1.06+h/2),bis=.05,poke=.04)
    tubo('prata',[(.97,0,.78),(.97,0,1.62)],.05,6); chapa('amarelo',[(0,0),(.66,-.20),(0,-.42)],.10,loc=(1.0,0,1.60),bis=.02,poke=.02,emis=.5)
    gema('rosa',.20,1,loc=(-.33,-.30,.10),emis=.6)
    return dict(yaw=-30,pitch=24)
@peca
def cuidado():   # o erro mais comum: aviso antes de tropeçar
    chapa('laranja',[(-1.28,-1.0),(-1.10,-1.16),(1.10,-1.16),(1.28,-1.0),(.16,1.14),(-.16,1.14)],.50,bis=.12,poke=.05)
    chapa('noite',[(-.15,.52),(.15,.52),(.09,-.28),(-.09,-.28)],.14,loc=(0,-.28,0),bis=.03,poke=None); gema('noite',.15,1,loc=(0,-.30,-.58))
    return dict(yaw=-20,pitch=4)
@peca
def ideia():   # a versão simples: acende a luz
    torno('amarelo',[(.30,-.42),(.44,-.20),(.86,.34),(.94,.78),(.72,1.22),(.34,1.46),(0,1.52)],10,torce=1,emis=.5)
    for i,z in enumerate((-.56,-.76,-.96)): torno('prata',[(.34-.03*i,0),(.40-.03*i,.08),(.34-.03*i,.16)],10,loc=(0,0,z),poke=None)
    gema('noite',.20,1,loc=(0,0,-1.06),esc=(1,1,.6))
    for a in (28,90,152): x,z=math.cos(math.radians(a)),math.sin(math.radians(a)); tubo('ciano',[(1.22*x,0,.72+1.10*z),(1.52*x,0,.72+1.40*z)],.06,5,emis=.8)
    return dict(yaw=-18,pitch=4)
@peca
def pergunta():   # a pergunta que abre cada aula
    balao('ciano',2.3,1.80,(0,0,.18),1); tubo('gelo',[(.40*math.cos(math.radians(a)),-.36,.50+.40*math.sin(math.radians(a))) for a in (190,150,110,70,30,-10,-50)]+[(0,-.36,-.02),(0,-.36,-.20)],.13,6,emis=.5); gema('gelo',.17,1,loc=(0,-.38,-.52),emis=.5)
    return dict(yaw=-18,pitch=4)
@peca
def marcador():   # aula lida: a fita que marca a página
    chapa('violeta',[(-.66,1.36),(.66,1.36),(.66,-1.36),(0,-.78),(-.66,-1.36)],.36,bis=.10,poke=.05)
    chapa('verde',[(-.40,.42),(-.24,.58),(-.06,.40),(.32,.80),(.48,.64),(-.06,.10)],.18,loc=(0,-.26,-.10),bis=.04,poke=.01,emis=.6)
    return dict(yaw=-22,pitch=4)
@peca
def ampulheta():   # rever: o tempo que passa desde a última vez
    for z in (-1.30,1.14): torno('azul',[(.86,0),(.92,.08),(.86,.16)],10,loc=(0,0,z),poke=None)
    torno('gelo',[(.66,-1.12),(.70,-.86),(.12,-.02),(.70,.86),(.66,1.12)],10,poke=None,rug=.05,emis=.18)
    torno('amarelo',[(.69,-1.13),(.74,-.86),(.46,-.47)],10,poke=None,emis=.6); torno('amarelo',[(.17,.02),(.51,.52)],10,poke=None,emis=.6)
    for a in (45,135,225,315): x,y=.80*math.cos(math.radians(a)),.80*math.sin(math.radians(a)); tubo('violeta',[(x,y,-1.16),(x,y,1.16)],.06,6)
    return dict(yaw=-18,pitch=6)
@peca
def mapa():   # o índice da matéria: onde estás e o que vem a seguir
    for i,(x,c,s) in enumerate(((-.86,'gelo',1),(0,'prata',-1),(.86,'gelo',1))): caixa(c,(.90,.10,1.80),loc=(x,0,0),rot=(0,0,18*s),bis=.03,poke=.02)
    tubo('laranja',[(-1.05,-.22,-.50),(-.62,-.26,-.10),(-.10,-.22,-.34),(.32,-.24,.16),(.78,-.26,.10)],.045,5,emis=.6)
    gema('violeta',.13,1,loc=(-1.05,-.24,-.50),emis=.6); torno('vermelho',[(0,-.52),(.24,.04),(.27,.20),(.17,.38),(0,.44)],8,loc=(.80,-.30,.60),emis=.5,poke=None); gema('gelo',.10,1,loc=(.80,-.56,.78),emis=.7)
    return dict(yaw=-10,pitch=10)
@peca
def calculadora():   # as contas: visor, teclas e o igual a amarelo
    chapa('azul',arred(1.80,2.60,.26,3),.44,bis=.08,poke=.05); chapa('noite',arred(1.42,.62,.12,2),.10,loc=(0,-.23,.80),bis=.03,poke=.012)
    for i,h in enumerate((.10,.10,.10)): caixa('ciano',(.16,.05,.26),loc=(.12+.22*i,-.30,.80),bis=.03,poke=None,emis=1.0)
    for l in range(4):
        for c in range(4):
            if c==3 and l==3: continue
            p='violeta' if c==3 else 'gelo'
            if c==3 and l==2: caixa('amarelo',(.28,.16,.62),loc=(-.54+.36*c,-.27,.28-.36*2.5),bis=.05,poke=None,emis=.5); continue
            caixa(p,(.28,.16,.26),loc=(-.54+.36*c,-.27,.28-.36*l),bis=.05,poke=None)
    return dict(yaw=-24,pitch=4)
