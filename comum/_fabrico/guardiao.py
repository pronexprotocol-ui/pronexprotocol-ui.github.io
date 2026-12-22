# PRONEX · Nex, a mascote: o guardião de cristal. Uso: guardiao.py exporta <leve|alto> <saida.json> | foto <px> <amostras> <nome:matrizes.json,…>
# Armadura talhada em placas com debrum de ouro, coroa como a do logótipo, manto de lascas. Cada parte tem o seu eixo (as mesmas partes em comum/nex3d.js).
import sys,os; AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQUI)
import escultor as E
from escultor import *
sn,cs=math.sin,math.cos
def interp(T,z):
    if z<=T[0][0]: return T[0][1:]
    for a,b in zip(T,T[1:]):
        if z<=b[0]:
            u=(z-a[0])/(b[0]-a[0]); u=u*u*(3-2*u)*.5+u*.5; return tuple(p+(q-p)*u for p,q in zip(a[1:],b[1:]))
    return T[-1][1:]
#        z    meia largura, frente, costas, centro y
TR=[(1.18,.300,.205,.215,.015),(1.30,.305,.205,.200,.015),(1.44,.262,.180,.178,.012),(1.56,.285,.196,.185,.010),(1.72,.368,.240,.212,.008),(1.88,.434,.268,.226,.006),(2.00,.452,.256,.226,.010),(2.10,.410,.210,.200,.018),(2.18,.305,.165,.170,.020),(2.26,.180,.140,.146,.018),(2.50,.136,.128,.132,.012)]
def T(w,z,off=0,peito=1):
    """pele do tronco: w = ângulo (0 = frente, + = lado direito de quem olha), z = altura"""
    hx,f,c,y=interp(TR,z); s,k=sn(w),cs(w); h=f if k>0 else c; e=lambda q:math.copysign(abs(q)**.86,q)
    b=0
    if peito and k>0: b=.050*math.exp(-((abs(w)-.55)/.42)**2-((z-1.93)/.13)**2)+.020*math.exp(-(w/.10)**2)*(1 if z>1.5 else 0)
    return V(((hx+off)*e(s),y-(h+off+b)*e(k),z))
EIXO=lambda w,v:V((0,.02,0))
def guardiao():
    LV=E.LV; I=V((0,.02,1.8)); az=lambda z:V((0,.02,z))
    # ---------------------------------------------------------------- bacia, cinto e abas
    C=Parte('corpo',(0,.02,1.28)); n=10 if LV else 18
    loft(C,[[T(2*math.pi*(j+.5)/n,z,-.004,0) for j in range(n)] for z in (1.16,1.24,1.34,1.44,1.52)],cristal('noite'),[.2,.3,.5,.6,.7])
    casco(C,[(.20,-.17,1.22),(.20,.18,1.22),(.05,-.12,1.02),(.05,.12,1.02),(0,-.20,1.14),(0,.20,1.12)],cristal('noite'),.4,sim=True)
    f=lambda w,v:T(w,1.275+.115*v,.040+.010*sn(math.pi*v),0); placa(C,f,-math.pi,math.pi,0,1,28,2,.04,'ouro',lambda u,v:az(1.33),g=(.1,.6))
    for z,r in ((1.268,.013),(1.396,.013)): friso(C,[T(2*math.pi*i/(14 if LV else 30),z,.052,0) for i in range(14 if LV else 30)],r,cima=(0,0,1),fechado=True)
    for i in range(6 if LV else 12): # placas do cinto
        w=(.42+.36*(i%6))*(1 if i<6 else -1) if not LV else (.55+.65*(i%3))*(1 if i<3 else -1); p=T(w,1.332,.054,0); d=(p-az(1.332)).normalized(); casco(C,[p+d*.026]+[p+d.cross(V((0,0,1)))*a*.042+V((0,0,1))*b*.036 for a,b in ((1,1),(1,-1),(-1,1),(-1,-1))],cristal(('ciano','violeta')[i%2],True,.2),.6)
    p=T(0,1.33,.058,0); brilhante(C,'ciano',p+V((0,-.022,0)),(0,-1,.05),.074,1.18)
    # abas da armadura, em dois lances
    for s in (-1,1):
        for w0,lg,c1,c2,zb in ((.68,.27,'azul','ciano',.94),(1.42,.38,'fundo','azul',.90),(2.35,.42,'azul','fundo',.92)):
            for k,(z1,z0,o,cor) in enumerate(((1.12,zb,.085,c2),(1.29,1.08,.075,c1))):
                f=lambda u,v,z1=z1,z0=z0,o=o,w0=w0,lg=lg,k=k:T(s*(w0+u*lg*(1-.16*(1-v)*(1-k))),z0+(z1-z0)*v-(.045*(1-u*u)*(1-v)),o+.055*(1.29-(z0+(z1-z0)*v))/.35+.018*(1-abs(u)),0)
                placa(C,f,-1,1,0,1,4,3,.022,cor,lambda u,v:az(1.1),borda=.0105,lados='dlr',g=(1,.2))
                if not LV or k: q=f(0,.45); d=(q-az(q.z)).normalized(); (gemas(C,'gelo',q+d*.0+V((0,0,.055)),q+d*.022-V((0,0,.050)),.020) if k==0 else brilhante(C,'ouro',q+d*.004,d,.017,engaste=False))
    # pano da frente, com losangos
    Tg=Parte('tanga',(0,-.24,1.27),'corpo'); f=lambda u,v:V((u*(.092+.020*(1-v)),-.262-.030*(1-v)-.016*(1-abs(u)),.70+.57*v-.075*(1-abs(u))*(1-v)))
    placa(Tg,f,-1,1,0,1,4,6,.02,'violeta',lambda u,v:V((0,0,1)),borda=.0095,lados='dlr',g=(1,.1),treme=.3)
    for i,(v,r) in enumerate(((.74,.036),(.50,.030),(.29,.024))): q=f(0,v); casco(Tg,[q+V(a)*r for a in ((0,-.55,0),(1,0,0),(-1,0,0),(0,0,1.5),(0,0,-1.5))],cristal('gelo',True,.25),.8)
    # ---------------------------------------------------------------- tronco
    P=Parte('tronco',(0,.02,1.44),'corpo'); n=12 if LV else 22
    loft(P,[[T(2*math.pi*(j+.5)/n,z,-.006) for j in range(n)] for z in (1.40,1.50,1.62,1.76,1.90,2.02,2.12,2.20)],cristal('noite'),[.4,.5,.5,.6,.6,.5,.4,.3])
    # abdómen: três lamelas que se sobrepõem
    for i in range(3):
        z0=1.425+.072*i; f=lambda w,v,z0=z0,i=i:T(w,z0-.030*cs(w*.9)*(1-v)+.098*v,.030-.004*i+.012*(1-v)+.012*math.exp(-(w/.12)**2),0)
        placa(P,f,-1.18,1.18,0,1,12,2,.02,('fundo','azul','fundo')[i],lambda u,v:az(1.55),borda=.0085,lados='d',g=(.9,.2))
        for s in (-1,1): placa(P,lambda u,v,f=f,s=s:f(s*u,v)+V((s*.004,0,.012)),1.26,2.05,0,1,4,2,.02,'azul' if i%2 else 'ciano',lambda u,v:az(1.55),g=(.9,.2))
    # costas
    f=lambda w,v:T(w,1.56+.54*v,.034,0); placa(P,f,1.55,2*math.pi-1.55,0,1,14,5,.03,'fundo',lambda u,v:az(1.8),borda=.011,g=(.2,.8),treme=.4)
    # peitoral: base, dois peitos sobrepostos e quilha
    lo=lambda w:1.625-.150*max(0,cs(w*1.25))**2.2; hi=lambda w:2.115-.050*max(0,cs(w*1.6))-.055*max(0,abs(w)-.75)
    f=lambda w,v:T(w,lo(w)+(hi(w)-lo(w))*v,.040+.012*sn(math.pi*v)); placa(P,f,-1.50,1.50,0,1,20,8,.035,'azul',lambda u,v:az(1.85),borda=.0135,g=(.15,.95),treme=.45,semente=4)
    for s in (-1,1):
        g_=lambda u,v:T(s*(.20+.98*u-.10*u*v),1.745+.120*(u**1.3)+(.265-.110*u**2)*v,.064+.014*sn(math.pi*v)*sn(math.pi*min(1,u+.1))); placa(P,g_,0,1,0,1,7,5,.022,'ciano',lambda u,v:az(1.85),borda=.0095,g=(.2,1),treme=.45,semente=7)
        g2=lambda u,v:T(s*(.26+.92*u),1.690+.075*u-.075*(1-u)**2+.060*v+.040*u,.056); placa(P,g2,0,1,0,1,6,1,.02,'violeta',lambda u,v:az(1.85),borda=.007,lados='d',g=(.4,.9))
        for i in range(3): q=T(s*(.62+.26*i),2.012-.035*i,.088); d=(q-az(q.z)).normalized(); brilhante(P,'ouro',q,d,.012,engaste=False)
    # emblema: um escudo de cristal claro, com moldura de ouro e a pedra ao centro
    c=V((0,-.402,1.905)); up=V((0,.085,1)).normalized(); fr=V((0,-1,.085)).normalized(); ES=[(0,-.215),(.075,-.150),(.128,-.050),(.140,.065),(.128,.118),(.066,.112),(0,.142)]; ES=ES+[(-x,y) for x,y in reversed(ES[1:-1])]; pt=lambda k,h,dy=0:[c+V((x*k,0,0))+up*(y*k+dy)+fr*h for x,y in ES]
    loft(P,[pt(1.24,-.075),pt(1.25,-.004),pt(1.16,.022),pt(1.02,.012)],cristal('ouro'),[.1,.2,.7,.4],fundo=False); loft(P,[pt(1.03,.004),pt(.80,.044),pt(.52,.060)],cristal('gelo',True,.22),[.2,.7,1],ponta=c+fr*.066,fundo=False)
    brilhante(P,'ciano',c+up*.012+fr*.070,fr,.050,1.05)
    for s in (-1,1): gemas(P,'ciano',c+V((s*.045,0,0))+up*.045+fr*.050,c+V((s*.088,0,0))+up*.098+fr*.040,.016); gemas(P,'violeta',c+V((s*.030,0,0))-up*.060+fr*.050,c+V((s*.050,0,0))-up*.135+fr*.030,.014)
    # gola em lamelas
    for k,(z0,z1,o0,o1,cor) in enumerate(((2.10,2.235,.055,.030,'azul'),(2.19,2.345,.040,.062,'ciano'))):
        f=lambda w,v,z0=z0,z1=z1,o0=o0,o1=o1:T(w,z0+(z1-z0)*v-.030*max(0,cs(w))*(1.1-.25*v),o0+(o1-o0)*v,0); placa(P,f,-math.pi,math.pi,0,1,20,2,.018,cor,lambda u,v:az(2.2),g=(.2,.9)); m_=14 if LV else 28; friso(P,[f(-math.pi+2*math.pi*i/m_,1) for i in range(m_)],.0115,cima=(0,0,1),fechado=True)
    brilhante(P,'violeta',T(0,2.215,.075,0)+V((0,0,-.02)),(0,-1,.25),.034)
    loft(P,[anel((0,.005,z),(0,-.04,1),(0,-1,0),r,9 if LV else 14,1,0) for z,r in ((2.16,.160),(2.28,.138),(2.40,.126),(2.54,.136))],cristal('pele'),[.0,.2,.4,.3])
    # ---------------------------------------------------------------- manto: fiadas de lascas, em três lances
    M_=[Parte('capa1',(0,.27,2.08),'tronco'),Parte('capa2',(0,.42,1.52),'capa1'),Parte('capa3',(0,.52,.98),'capa2')]; F=6 if LV else 9
    yb=lambda z:.262+.085*((2.10-z)/1.6)**.8*3.0; lb=lambda z:.375+.375*((2.10-z)/1.75)**.9
    for k in range(F-1,-1,-1):
        z=2.10-1.42*k/(F-1)*.985; q=(9 if LV else 13)+(k%2); L_=(.46 if LV else .36)+.06*k/F
        for j in range(q):
            u=-1+2*j/(q-1); x=u*lb(z); y=yb(z)-.13*abs(u)**2.2-(.012 if j%2 else 0); a=V((x,y,z)); b=V((x*(1+.10*L_)+u*.02,yb(max(z-L_,.2))-.13*abs(u)**2.2,z-L_*(1.06-.10*abs(u))*(1+(.07 if j%2 else -.02)))); cor='violeta' if (j+k)%3 else ('rosa' if k>1 else 'fundo')
            pena(M_[min(2,int(k*3/F))],a,b,(.088 if LV else .072)*(1+.45*k/F),V((u*.5,1,.12)),cor,est=6 if k>=F-2 else 5,curva=-.02,esp=.022,haste='ouro' if (not LV and k==F-1) else ('gelo' if (j+k)%6==0 else None),larg=.66)
    for s in (-1,1): brilhante(M_[0],'violeta',(s*.300,-.075,2.190),(s*.35,-.8,.75),.058); friso(M_[0],[(s*.300,-.05,2.185),(s*.345,.08,2.195),(s*.335,.20,2.165),(s*.28,.262,2.125)],.030,cor='violeta',cima=(s,0,.5),ach=.5,n=6)
    friso(M_[0],curva([(-.300,-.10,2.165),(-.20,-.215,2.098),(0,-.275,2.062),(.20,-.215,2.098),(.300,-.10,2.165)],9 if LV else 25),.0125,cima=(0,-1,.4))
    # ---------------------------------------------------------------- braços
    for s,l in ((-1,'e'),(1,'d')):
        X=lambda x,y,z:V((s*x,y,z)); O=X(.535,.015,2.045); K=X(.710,.045,1.610); W=X(.800,-.075,1.215)
        # ombreira: três lamelas em cúpula, cristais e pedra
        Om=Parte('ombro_'+l,tuple(O),'tronco'); co=X(.545,.015,2.020)
        def cup(R,e0,e1):
            def f(w,v): e=e0+(e1-e0)*v; return co+V((s*R[0]*cs(e)*cs(w),R[1]*cs(e)*sn(w),R[2]*sn(e)))
            return f
        for R,e0,e1,lg,cor in (((.232,.215,.225),-.78,-.12,1.75,'fundo'),((.250,.232,.232),-.34,.42,1.85,'azul'),((.262,.246,.238),.16,1.45,2.15,'ciano')): placa(Om,cup(R,e0,e1),-lg,lg,0,1,11,4,.022,cor,lambda u,v:co,borda=.0125,lados='dlr' if e1<1 else 'd',g=(.95,.15),treme=.35)
        for a,b,r,cor in ((X(.65,.0,2.215),X(.99,.03,2.490),.084,'ciano'),(X(.705,-.055,2.175),X(1.00,-.10,2.320),.058,'gelo'),(X(.59,.045,2.24),X(.78,.12,2.50),.060,'violeta'),(X(.73,.075,2.15),X(.98,.15,2.28),.048,'azul'),(X(.60,-.075,2.235),X(.72,-.14,2.395),.040,'gelo')): gemas(Om,cor,a,b,r,ombro=.50,gira=.3)
        q=cup((.262,.246,.238),0,1)(-1.05,.62); brilhante(Om,'violeta',q,(q-co),.036)
        # braço: malha escura com escamas e placa
        A=Parte('braco_'+l,tuple(O),'tronco'); fr=V((0,-1,.05)); loft(A,[anel(O.lerp(K,t),K-O,fr,r,8 if LV else 12) for t,r in ((-.05,.085),(.10,.112),(.40,.108),(.75,.092),(1.02,.080))],cristal('noite'),[.2,.4,.6,.6,.5])
        if not LV:
            for i in range(7,-1,-1):
                t=.30+.085*i
                for j in range(9): w=2*math.pi*(j+(i%2)*.5)/9; z,f_,x=base3(K-O,fr); o=f_*cs(w)+x*sn(w); c0=O+(K-O)*t+o*(.106-.022*t); pena(A,c0,c0+z*.062+o*.004,.030,o,'fundo',est=3,esp=.012,curva=.05)
        placa(A,tubo(O,K,V((s*.75,-.65,.1)),lambda u,v:.124-.018*v+.012*math.exp(-(u/.25)**2)),-1.35,1.35,.40,.86,8,4,.02,'azul',lambda u,v:O+(K-O)*v,borda=.0105,g=(.1,.9),treme=.35)
        # antebraço: cotoveleira, manopla com quilha e punho largo
        N_=Parte('ante_'+l,tuple(K),'braco_'+l); d=(W-K); loft(N_,[anel(K+d*t,d,fr,r,8 if LV else 12) for t,r in ((-.10,.070),(.02,.088),(.30,.092),(.80,.070),(1.02,.062))],cristal('noite'),[.3,.5,.6,.6,.5])
        fo=X(1,.35,.15).normalized(); ce=K+fo*.050; casco(N_,[ce+fo*.070]+[ce+V(q) for q in ((0,-.085,.045),(0,-.075,-.055),(0,.075,.055),(0,.085,-.045),(s*.02,0,.095),(s*.02,0,-.095))]+[ce-fo*.03+V(q) for q in ((0,-.075,0),(0,.075,0),(0,0,.080),(0,0,-.080))],cristal('gelo'),.7); friso(N_,[ce-fo*.012+V((0,cs(w)*.094,sn(w)*.102)) for w in [2*math.pi*i/(8 if LV else 14) for i in range(8 if LV else 14)]],.011,cima=fo,fechado=True); gemas(N_,'ciano',ce+fo*.045,ce+fo*.150+V((0,.05,.055)),.030)
        R=lambda u,v:.124-.034*v+.030*max(0,1-v*3.2)*0+.016*math.exp(-(u/.22)**2); F_=tubo(K,W,X(1,-.25,0),R); placa(N_,F_,-2.35,2.35,.13,.86,12,6,.02,'ciano',lambda u,v:K+d*v,borda=.0115,g=(.1,.95),treme=.4,semente=3)
        placa(N_,tubo(K,W,X(1,-.25,0),lambda u,v:R(u,v)+.018),-.62,.62,.20,.70,4,3,.018,'azul',lambda u,v:K+d*v,borda=.008,g=(.2,1)); 
        for i in range(3): q=tubo(K,W,X(1,-.25,0),lambda u,v:R(u,v)+.020)(0,.30+.15*i); pena(N_,q,q+X(.090-.018*i,.030,.085),.026,X(.4,-1,0),'gelo',est=3,esp=.018)
        placa(N_,tubo(K,W,fr,lambda u,v:.082+.034*(v-.84)/.18),-math.pi,math.pi,.84,1.02,12,1,.014,'azul',lambda u,v:K+d*v,g=(.2,.8)); m_=8 if LV else 16; friso(N_,[tubo(K,W,fr,.116)(2*math.pi*i/m_,1.02) for i in range(m_)],.0115,cima=d,fechado=True)
        # mão: palma, dorso com placa e pedra, quatro dedos com falanges e polegar
        dz=d.normalized(); fre=V((0,-1,0)); fre=(fre-dz*fre.dot(dz)).normalized(); dor=X(1,0,0); dor=(dor-dz*dor.dot(dz)-fre*dor.dot(fre)).normalized(); H_=Parte('mao_'+l,tuple(W),'ante_'+l); p=lambda a,b,c:W+dz*a+fre*b+dor*c
        casco(H_,[p(*q) for q in ((.00,.046,.030),(.00,-.046,.030),(.00,.046,-.030),(.00,-.046,-.030),(.07,.078,.034),(.07,-.070,.032),(.07,.078,-.036),(.07,-.070,-.034),(.155,.074,.030),(.155,-.074,.026),(.155,.074,-.030),(.155,-.074,-.030),(.165,.02,.034),(.10,.0,-.046),(.09,.088,0))],cristal('noite'),.6)
        casco(H_,[p(*q) for q in ((.012,.040,.036),(.012,-.040,.036),(.055,.066,.040),(.055,-.062,.038),(.140,.072,.036),(.140,-.070,.032),(.150,0,.044),(.030,0,.060),(.105,.012,.066),(.105,-.02,.064))],cristal('ciano'),eixo=(p(0,0,0),p(.16,0,0))); brilhante(H_,'violeta',p(.080,0,.064),dor,.024)
        for i,(b,cp,r) in enumerate(((.060,.175,.0235),(.020,.200,.0245),(-.022,.186,.0235),(-.060,.150,.0205))):
            sp=(fre*b*1.0+dz).normalized(); a=p(.150,b,.002); m1=a+sp*cp*.52; D1=Parte('dedo%d_%s'%(i,l),tuple(a),'mao_'+l); D2=Parte('dedo%db_%s'%(i,l),tuple(m1),'dedo%d_%s'%(i,l))
            for D_,x0,x1,q,pf in ((D1,a,m1,r,0),(D2,m1,a+sp*cp,r*.90,1)):
                e=x1-x0; loft(D_,[anel(x0+e*t,e,dor,q*k,6 if LV else 8,1,0) for t,k in ((-.06,.80),(.10,1.02),(.55,.92),(.92,.98 if not pf else .72))],cristal('pele'),[.2,.4,.6,.7],ponta=x1+e.normalized()*q*(.25 if pf else .0)); u=dor
                casco(D_,[x0+e*.06+u*q*.86+fre*q*.72,x0+e*.06+u*q*.86-fre*q*.72,x0+e*.80+u*q*.80+fre*q*.62,x0+e*.80+u*q*.80-fre*q*.62,x0+e*.18+u*q*1.42,x0+e*.62+u*q*1.34,x0+e*(.96 if pf else .88)+u*q*.72],cristal('gelo'),eixo=(x0,x1))
            casco(H_,[a+V(q)*1 for q in (dor*.040,dor*.020+fre*.020,dor*.020-fre*.020,dor*.022+dz*.024,dor*.022-dz*.024)],cristal('ouro'),.3)
        sp=(dz*.62+fre*.80-dor*.10).normalized(); a=p(.040,.062,-.008); m1=a+sp*.088; D1=Parte('dedo4_'+l,tuple(a),'mao_'+l); D2=Parte('dedo4b_'+l,tuple(m1),'dedo4_'+l)
        for D_,x0,x1,q,pf in ((D1,a,m1,.029,0),(D2,m1,m1+(sp+dz*.35).normalized()*.080,.0255,1)): e=x1-x0; loft(D_,[anel(x0+e*t,e,dor,q*k,6 if LV else 8,1,0) for t,k in ((-.12,.80),(.12,1.02),(.55,.94),(.92,.98 if not pf else .70))],cristal('pele'),[.2,.4,.6,.7],ponta=x1+e.normalized()*q*(.25 if pf else 0)); casco(D_,[x0+e*.08+dor*q*.86+V((0,0,q*.7)),x0+e*.08+dor*q*.86-V((0,0,q*.7)),x0+e*.8+dor*q*.8+V((0,0,q*.55)),x0+e*.8+dor*q*.8-V((0,0,q*.55)),x0+e*.2+dor*q*1.40,x0+e*.62+dor*q*1.32],cristal('gelo'),eixo=(x0,x1))
    # ---------------------------------------------------------------- pernas
    for s,l in ((-1,'e'),(1,'d')):
        X=lambda x,y,z:V((s*x,y,z)); O=X(.165,.02,1.20); K=X(.205,-.015,.735); Z=X(.225,.035,.215); fr=X(.12,-1,0); m_=8 if LV else 12
        Cx=Parte('coxa_'+l,tuple(O),'corpo'); d=K-O; loft(Cx,[anel(O+d*t,d,fr,r,m_) for t,r in ((-.10,.130),(.08,.158),(.40,.148),(.80,.118),(1.04,.104))],cristal('noite'),[.2,.4,.6,.6,.5])
        if not LV:
            for i in range(8,-1,-1):
                t=.12+.095*i
                for j in range(11): w=2*math.pi*(j+(i%2)*.5)/11; z,f_,x=base3(d,fr); o=f_*cs(w)+x*sn(w); c0=O+d*t+o*(.150-.045*t); pena(Cx,c0,c0+z*.075+o*.004,.038,o,'fundo',est=3,esp=.012,curva=.05)
        placa(Cx,tubo(O,K,fr,lambda u,v:.168-.040*v+.014*math.exp(-(u/.20)**2)),-1.45,1.45,.34,.90,9,5,.022,'azul',lambda u,v:O+d*v,borda=.0115,g=(.1,.9),treme=.35)
        placa(Cx,tubo(O,K,fr,lambda u,v:.182-.040*v+.012*math.exp(-(u/.20)**2)),-.78,.78,.46,.78,5,2,.016,'ciano',lambda u,v:O+d*v,borda=.0085,g=(.2,1))
        # canela: joelheira com pedra e ponta, greva com quilha
        Cn=Parte('canela_'+l,tuple(K),'coxa_'+l); d=Z-K; loft(Cn,[anel(K+d*t,d,fr,r,m_) for t,r in ((-.10,.096),(.05,.108),(.30,.116),(.75,.086),(1.03,.076))],cristal('noite'),[.4,.5,.6,.6,.5])
        fz=fr.normalized(); ck=K+fz*.098; xk=fz.cross(V((0,0,1))).normalized(); kp=lambda a,b,c:ck+xk*a+V((0,0,b))+fz*c
        casco(Cn,[kp(*q) for q in ((.088,.028,-.03),(-.088,.028,-.03),(.082,-.050,-.03),(-.082,-.050,-.03),(.048,.100,-.02),(-.048,.100,-.02),(0,.128,-.01),(0,-.108,-.012),(.042,.030,.046),(-.042,.030,.046),(0,.062,.050),(0,-.030,.064))],cristal('gelo'),eixo=(kp(0,-.1,0),kp(0,.13,0))); friso(Cn,[kp(*q) for q in ((0,.140,-.018),(.056,.108,-.028),(.098,.030,-.038),(.090,-.056,-.038),(0,-.120,-.020),(-.090,-.056,-.038),(-.098,.030,-.038),(-.056,.108,-.028))],.0115,cima=fz,fechado=True); brilhante(Cn,'ciano',kp(0,.016,.056),fz+V((0,0,.1)),.028); gemas(Cn,'ciano',kp(0,.085,.020),kp(0,.205,.060),.026)
        placa(Cn,tubo(K,Z,fr,lambda u,v:.136-.030*v+.022*math.exp(-(u/.20)**2)+.014*max(0,.35-v)/.35),-2.2,2.2,.14,.93,12,7,.022,'ciano',lambda u,v:K+d*v,borda=.0120,g=(.95,.10),treme=.4,semente=9)
        placa(Cn,tubo(K,Z,fr,lambda u,v:.150-.030*v+.024*math.exp(-(u/.18)**2)),-.66,.66,.24,.80,4,4,.016,'gelo',lambda u,v:K+d*v,borda=.0085,g=(1,.2))
        for sl in (-1,1): q=tubo(K,Z,fr,.140)(sl*1.25,.30); d2=(q-K).normalized(); pena(Cn,q,q+V((0,.02,.15))+xk*sl*-.045,.034,fz,'gelo',est=4,esp=.02)
        # bota: sola, lamelas do peito do pé, biqueira e calcanhar
        Pe=Parte('pe_'+l,tuple(Z),'canela_'+l); u=X(.10,-1,0).normalized(); v_=V((0,0,1)).cross(u).normalized(); fp=lambda a,b,c:X(.225,.045,0)+u*a+v_*b+V((0,0,c))
        casco(Pe,[fp(*q) for q in ((-.105,.060,0),(-.105,-.060,0),(.05,.082,0),(.05,-.082,0),(.26,.098,0),(.26,-.092,0),(.40,.050,0),(.40,-.045,0),(-.105,.062,.050),(-.105,-.062,.050),(.26,.100,.045),(.26,-.094,.045),(.405,.046,.040),(.405,-.042,.040))],cristal('noite'),.6)
        casco(Pe,[fp(*q) for q in ((-.10,.058,.04),(-.10,-.058,.04),(.08,.080,.04),(.08,-.080,.04),(-.085,.050,.19),(-.085,-.050,.19),(.085,.062,.21),(.085,-.062,.21),(.16,.05,.15),(.16,-.05,.15))],cristal('fundo'),.5)
        ft=tubo(fp(.02,0,.045),fp(.40,0,.030),V((0,0,1)),1); alt=lambda t:.150-.070*t-.030*t*t; lar=lambda t:.090+.022*sn(math.pi*t)-.030*t**3
        fs_=lambda w,t:fp(.02+.38*t,lar(t)*sn(w)*1.02,.035+(alt(t))*max(-.1,cs(w)))
        for i,(t0,t1,cor) in enumerate(((.62,1.0,'ciano'),(.40,.70,'azul'),(.20,.48,'ciano'),(-.02,.28,'azul'))): placa(Pe,lambda w,v,t0=t0,t1=t1,i=i:fs_(w,t0+(t1-t0)*v)+V((0,0,.010*i))+u*0,-1.50,1.50,0,1,8,2 if i else 4,.018,cor,lambda u_,v__:fp(.2,0,.03),borda=.0095,lados='u' if i else 'lr',g=(.2,.95),treme=.2)
        casco(Pe,[fp(*q) for q in ((.34,.070,.030),(.34,-.066,.030),(.425,.040,.030),(.425,-.036,.030),(.44,.0,.040),(.34,.05,.090),(.34,-.046,.090),(.36,0,.108),(.425,0,.075))],cristal('gelo'),.8); m2=[fp(-.115*cs(w) if abs(w)<1.6 else .0,0,0) for w in (0,)]
        friso(Pe,[fp(*q) for q in ((-.108,.0,.052),(-.106,.062,.052),(.05,.086,.050),(.26,.103,.046),(.36,.078,.042),(.418,.042,.040),(.430,0,.042),(.418,-.038,.040),(.36,-.074,.042),(.26,-.097,.046),(.05,-.086,.050),(-.106,-.062,.052))],.0105,cima=(0,0,1),fechado=True)
        placa(Pe,tubo(Z+V((0,0,.055)),Z-V((0,0,.055)),fr,lambda u,v:.098+.012*v),-math.pi,math.pi,0,1,12,1,.016,'azul',lambda u,v:Z,g=(.9,.3)); friso(Pe,[tubo(Z+V((0,0,.055)),Z,fr,.100)(2*math.pi*i/m_,0) for i in range(m_)],.0110,cima=(0,0,1),fechado=True); brilhante(Pe,'violeta',fp(.115,0,.185),u*.6+V((0,0,.8)),.026)
    cabeca()
FA=[ # altura; perfil de meia cara, da frente (centro) para trás (centro)
 (-.375,[(0,-.300),(.036,-.298),(.066,-.276),(.094,-.220),(.118,-.13),(.130,-.03),(.13,.06),(.085,.13),(0,.15)]),
 (-.348,[(0,-.342),(.044,-.338),(.082,-.304),(.120,-.236),(.158,-.140),(.184,-.02),(.180,.08),(.12,.18),(0,.22)]),
 (-.300,[(0,-.352),(.052,-.345),(.106,-.306),(.160,-.236),(.214,-.135),(.246,-.01),(.240,.11),(.17,.23),(0,.28)]),
 (-.245,[(0,-.338),(.062,-.333),(.128,-.300),(.192,-.238),(.252,-.135),(.284,-.005),(.274,.12),(.19,.25),(0,.30)]),
 (-.185,[(0,-.352),(.068,-.344),(.148,-.309),(.224,-.244),(.284,-.135),(.310,0),(.300,.13),(.20,.27),(0,.32)]),
 (-.120,[(0,-.350),(.072,-.343),(.168,-.320),(.254,-.254),(.314,-.135),(.332,.01),(.322,.15),(.22,.30),(0,.35)]),
 (-.052,[(0,-.348),(.074,-.337),(.180,-.322),(.278,-.262),(.334,-.137),(.348,.015),(.335,.16),(.23,.32),(0,.365)]),
 (.030,[(0,-.338),(.070,-.318),(.176,-.294),(.278,-.246),(.334,-.130),(.350,.02),(.338,.16),(.23,.32),(0,.37)]),
 (.100,[(0,-.342),(.072,-.324),(.180,-.300),(.278,-.248),(.334,-.128),(.350,.02),(.338,.16),(.23,.32),(0,.37)]),
 (.172,[(0,-.356),(.078,-.354),(.186,-.334),(.280,-.266),(.332,-.130),(.348,.02),(.335,.16),(.23,.32),(0,.37)]),
 (.240,[(0,-.352),(.084,-.347),(.186,-.322),(.272,-.250),(.322,-.125),(.340,.02),(.328,.16),(.22,.31),(0,.36)]),
 (.330,[(0,-.318),(.084,-.312),(.172,-.284),(.248,-.215),(.292,-.105),(.306,.02),(.295,.14),(.20,.28),(0,.32)]),
 (.420,[(0,-.225),(.06,-.220),(.12,-.198),(.175,-.150),(.205,-.07),(.215,.02),(.205,.10),(.14,.19),(0,.22)])]
def cabeca():
    LV=E.LV; H=Matrix.Translation((0,-.012,2.862))@Matrix.Scale(1.14,4); h=lambda x,y,z:H@V((x,y,z)); hn=lambda *v:V(v).normalized(); O=h(0,.03,.0)
    D=Parte('cabeca',tuple(h(0,.05,-.36)),'tronco'); an=[]
    q0=random.Random(8)
    for z,p in FA:
        J=[(0,0,0)]+[(q0.uniform(-.006,.006),q0.uniform(-.004,.004),q0.uniform(-.013,.013)) for _ in p[1:-1]]+[(0,0,0)]; an.append([h(x+a*(x>.05),y+b,z+c) for (x,y),(a,b,c) in zip(p,J)]+[h(-x-a*(x>.05),y+b,z+c) for (x,y),(a,b,c) in reversed(list(zip(p,J))[1:-1])])
    loft(D,an,cristal('pele'),[.10,.35,.45,.45,.50,.55,.62,.55,.55,.70,.80,.85,.9],ponta=h(0,0,.45)); D.r=[.5+(r-.5)*.30 for r in D.r]   # pele quase lisa: as facetas leem-se pela luz
    # nariz: dorso, asas e ponta
    casco(D,[h(*q) for q in ((0,-.345,.070),(.012,-.340,.066),(-.012,-.340,.066),(.017,-.358,.0),(-.017,-.358,.0),(0,-.368,-.005),(0,-.402,-.060),(.015,-.394,-.058),(-.015,-.394,-.058),(.036,-.350,-.076),(-.036,-.350,-.076),(.027,-.374,-.070),(-.027,-.374,-.070),(0,-.384,-.084),(0,-.340,-.092))],cristal('pele'),eixo=(h(0,0,-.12),h(0,0,.10)))
    for s in (-1,1): casco(D,[h(s*x,y,z) for x,y,z in ((.010,-.379,-.0815),(.020,-.368,-.0785),(.024,-.354,-.0800),(.011,-.357,-.0850),(.016,-.367,-.0760))],cristal('noite'),.3)
    # queixo e maçãs do rosto: facetas mais claras
    casco(D,[h(*q) for q in ((.030,-.340,-.338),(-.030,-.340,-.338),(.022,-.342,-.300),(-.022,-.342,-.300),(0,-.360,-.318))],cristal('pele'),.95)
    # orelhas em ponta, com concha
    for s in (-1,1):
        S=lambda x,y,z:h(s*x,y,z); fora=[(.330,-.040,-.105),(.352,-.062,-.030),(.372,-.060,.050),(.400,-.010,.120),(.500,.120,.255),(.432,.090,.085),(.405,.070,-.010),(.372,.030,-.095),(.340,-.005,-.130)]; c0=sum((V(q) for q in fora),V((0,0,0)))/9
        den=[tuple(V(q).lerp(c0,.26)+V((.012,-.016,0))) for q in fora]; loft(D,[[S(*(V(q)+V((-.030,.030,0)))) for q in fora],[S(*q) for q in fora],[S(*q) for q in den]],cristal('pele'),[.2,.7,.9]); loft(D,[[S(*q) for q in den]],cristal('rosa'),[.3],ponta=S(*(c0+V((-.030,.020,0)))),fundo=False)
        brilhante(D,'ciano',S(.352,-.048,-.128),hn(s*.8,-.8,0),.020)
    # olhos
    er=.150
    for s,l in ((-1,'e'),(1,'d')):
        c=h(s*.158,-.178,.045); r=er*1.14; ol=hn(s*.13,-1,.02); up=hn(0,0,1); G=Parte('olho_'+l,tuple(c),'cabeca')
        t=bmesh.new(); bmesh.ops.create_icosphere(t,subdivisions=3 if LV else 5,radius=r); t.verts.index_update(); G.mete([v.co+c for v in t.verts],[[v.index for v in f.verts] for f in t.faces],iris('iris%d'%s,c,ol,up),liso=True); t.free(); OLHAR[G.nome]=(tuple(ol),tuple(up)); z,y,x=base3(ol,up)
        for a,b,q in ((-.17,.20,.030),(.14,-.13,.013)):
            k=(z+x*a*-1+y*b).normalized(); w=c+k*r*1.004; _,yy,xx=base3(k,up); G.mete([w-k*r*.003+(xx*cs(i*math.pi/6)+yy*sn(i*math.pi/6))*q for i in range(12)],[tuple(range(12))],simples('brilho','#FFFFFF',1.6))
        U=Parte('palp_'+l,tuple(c),'cabeca'); U2=Parte('palb_'+l,tuple(c),'cabeca'); dn=hn(-s,0,0)
        def capa(U,R0,pl,cor,g,lin,esp,n=14 if LV else 26,m_=4 if LV else 7):
            pl=pl.normalized(); z_,a_,b_=base3(pl,z); an=[]
            for i in range(m_): w=math.pi/2*(1-i/m_); an.append([c+(a_*cs(2*math.pi*j/n)*sn(w)+b_*sn(2*math.pi*j/n)*sn(w)+z_*cs(w))*R0 for j in range(n)])
            loft(U,an,cristal(cor),[g+.4*i/m_ for i in range(m_)],ponta=c+z_*R0,fundo=False); b=an[0]
            if lin: loft(U,[[c+(q-c)*1.0 for q in b],[c+(q-c)*(1+esp)+pl*.005 for q in b],[c+(q-c)*(1+esp*1.15)-pl*esp*.16 for q in b],[c+(q-c)*.99-pl*esp*.14 for q in b]],cristal(lin),[.2,.5,.3,.2],fundo=False)
        capa(U,r*1.050,y-z*.40+dn*.10,'pele',.5,'noite',.060); capa(U2,r*1.040,-y-z*.60-dn*.06,'pele',.45,'violeta',.016)
        pena(U,c+(z*.62-dn*.74+y*.32).normalized()*r*1.03,c+(z*.30-dn*.98+y*.52).normalized()*r*1.22,.020,z-dn*.6,'noite',est=3,esp=.012)
        # sobrancelha talhada
        Sb=Parte('sobr_'+l,tuple(h(s*.15,-.34,.20)),'cabeca'); pts=curva([h(s*.050,-.376,.168),h(s*.125,-.380,.200),h(s*.215,-.352,.216),h(s*.305,-.272,.182)],5 if LV else 9); N=len(pts); loft(Sb,[anel(p,pts[min(i+1,N-1)]-pts[max(i-1,0)],(0,0,1),(.027,.031)[i==1]*(1-.62*i/(N-1)),5,.95,0) for i,p in enumerate(pts)],cristal('fundo'),[.1+.6*i/N for i in range(N)],ponta=pts[-1]+(pts[-1]-pts[-2])*.6)
    # boca: fechada, meio sorriso; aberta, com dentes e língua (nex3d.js troca uma pela outra)
    Bo=Parte('boca',tuple(h(0,-.35,-.19)),'cabeca'); pts=curva([h(-.090,-.338,-.176),h(-.046,-.351,-.194),h(.008,-.357,-.198),h(.064,-.348,-.186),h(.112,-.326,-.154)],7 if LV else 13); N=len(pts)
    loft(Bo,[anel(p,pts[min(i+1,N-1)]-pts[max(i-1,0)],(0,0,1),.0095*(.45+.9*sn(math.pi*(i+.5)/N)),5,1,0) for i,p in enumerate(pts)],cristal('noite'),[.3]*N); casco(Bo,[h(*q) for q in ((-.032,-.342,-.224),(.050,-.340,-.219),(.009,-.354,-.232),(.009,-.345,-.245),(.009,-.340,-.214))],cristal('pele'),1); gemas(Bo,'noite',h(.108,-.332,-.161),h(.117,-.322,-.137),.0060,vidro=False)
    Ba=Parte('boca_a',tuple(h(0,-.35,-.160)),'cabeca'); yy=lambda x:-.362+.36*x*x*6.5*.38; top=[(-.108,-.150),(-.060,-.166),(0,-.171),(.060,-.166),(.108,-.150)]; bot=[(.092,-.196),(.058,-.238),(0,-.256),(-.058,-.238),(-.092,-.196)]; ct=V((0,0,-.198))
    an=lambda k,dy:[h(x*k,yy(x)+dy,ct.z+(z-ct.z)*k) for x,z in top+bot]; loft(Ba,[an(1.10,.030),an(1.11,-.008),an(1.0,-.010)],cristal('fundo'),[.3,.5,.2],fundo=False); Ba.mete(an(1.0,-.009),[tuple(range(10))],simples('boca','#3A0B3E',.05,.4,.3),.5)
    casco(Ba,[h(x*k,yy(x)-.004,z) for x,z,k in [(a,b,.95) for a,b in top]+[(a,b-.030+.012*abs(a)/.1,.93) for a,b in top]]+[h(x*.9,yy(x)-.016,z-.012) for x,z in top[1:-1]],simples('dente','#F4F7FF',.25,.1,1)); casco(Ba,[h(x,yy(x)-.005,z) for x,z in ((-.050,-.236),(.050,-.236),(0,-.250),(-.034,-.214),(.034,-.214),(0,-.208))]+[h(0,yy(0)-.018,-.228)],simples('lingua','#E0568F',.12,.3,.5))
    # outras bocas: neutra, em «o», de dentes cerrados e com a língua de fora
    tb=lambda P_,pts,r,cor='noite',g=.3:loft(P_,[anel(p,pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)],(0,0,1),r*(.5+.8*sn(math.pi*(i+.5)/len(pts))),5,1,0) for i,p in enumerate(pts)],cristal(cor),[g]*len(pts)); k_=6 if LV else 12
    Bn=Parte('boca_n',tuple(h(0,-.35,-.19)),'cabeca'); tb(Bn,curva([h(-.070,-.346,-.192),h(-.025,-.356,-.194),h(.025,-.356,-.193),h(.070,-.346,-.190)],k_),.0095); casco(Bn,[h(*q) for q in ((-.035,-.344,-.224),(.035,-.344,-.224),(0,-.355,-.232),(0,-.346,-.245),(0,-.341,-.214))],cristal('pele'),1)
    Oo=Parte('boca_o',tuple(h(0,-.35,-.200)),'cabeca'); el=lambda k,dy,n_=(8 if LV else 14):[h(.050*k*cs(2*math.pi*i/n_),-.357+dy+.4*(.050*k*cs(2*math.pi*i/n_))**2*6,-.200+.058*k*sn(2*math.pi*i/n_)) for i in range(n_)]
    loft(Oo,[el(1.16,.028),el(1.18,-.008),el(1.0,-.010)],cristal('fundo'),[.3,.5,.2],fundo=False); Oo.mete(el(1.0,-.009),[tuple(range(len(el(1,0))))],simples('boca','#3A0B3E',.05,.4,.3),.5); casco(Oo,[h(x,-.368,z) for x,z in ((-.030,-.236),(.030,-.236),(0,-.250),(-.022,-.220),(.022,-.220),(0,-.214))]+[h(0,-.376,-.230)],simples('lingua','#E0568F',.12,.3,.5))
    Bd=Parte('boca_d',tuple(h(0,-.35,-.190)),'cabeca'); rt=[(-.100,-.160),(-.050,-.168),(0,-.170),(.050,-.168),(.100,-.160),(.108,-.190),(.092,-.216),(.046,-.226),(0,-.228),(-.046,-.226),(-.092,-.216),(-.108,-.190)]; rr=lambda k,dy:[h(x*k,yy(x)+dy,-.194+(z+.194)*k) for x,z in rt]
    loft(Bd,[rr(1.12,.028),rr(1.13,-.008),rr(1.0,-.012)],cristal('fundo'),[.3,.5,.2],fundo=False); Bd.mete(rr(1.0,-.011),[tuple(range(12))],simples('dente','#F4F7FF',.25,.1,1),.8); tb(Bd,[h(x,yy(x)-.013,-.194) for x in (-.100,-.05,0,.05,.100)],.0042)
    for x in (-.066,-.033,0,.033,.066): tb(Bd,[h(x,yy(x)-.013,-.171),h(x,yy(x)-.013,-.194),h(x,yy(x)-.013,-.221)],.0036)
    Bl=Parte('boca_l',tuple(h(0,-.35,-.19)),'cabeca'); tb(Bl,pts,.0095); loft(Bl,[[h(x0+w*q,-.352-d_-(.010 if abs(q)<.5 else 0),z) for q in (-1,-.4,.4,1)]+[h(x0+w*q,-.345-d_*.5,z) for q in (1,-1)] for z,d_,w,x0 in ((-.198,.006,.034,.030),(-.222,.026,.036,.032),(-.246,.032,.032,.034),(-.262,.026,.020,.035))],simples('lingua','#E0568F',.12,.3,.5),[.5]*4)
    # sinais: corar, lágrimas, gota de suor e símbolos de cristal ao lado da cabeça
    for s,l in ((-1,'e'),(1,'d')):
        Co=Parte('cora_'+l,tuple(h(s*.225,-.26,-.08)),'cabeca')
        cc=h(s*.228,-.300,-.088); nn_=V((s*.52,-.85,-.02)).normalized(); z_,x_,y_=base3(nn_,(0,0,1)); [casco(Co,[cc+y_*(k*.040+a*.018-b*.010)*s+x_*b*.030+z_*c_ for a,b,c_ in ((1,.2,0),(-1,-.2,0),(0,1,0),(0,-1,0),(0,0,.016),(0,0,-.02))],cristal('rosa',True,.45),.75) for k in (-1,0,1)]
        La=Parte('lag_'+l,tuple(h(s*.165,-.34,-.055)),'cabeca'); c=h(s*.168,-.352,-.075); loft(La,[anel(c+V((0,0,z)),(0,0,1),(0,-1,0),r,6,1,0) for z,r in ((-.040,.014),(-.022,.028),(.002,.024),(.030,.010))],cristal('ciano',True,.35),[.3,.5,.8,1],ponta=c+V((0,0,.062)))
    Go=Parte('gota',tuple(h(.30,-.25,.26)),'cabeca'); c=h(.385,-.255,.235); loft(Go,[anel(c+V((0,0,z)),(0,0,1),(0,-1,0),r,6,1,0) for z,r in ((-.060,.022),(-.034,.044),(.004,.038),(.046,.016))],cristal('ciano',True,.35),[.3,.5,.8,1],ponta=c+V((0,0,.095)))
    fx=V((.92,-.12,3.34)); grosso=lambda P_,pts,r,cor,g=.6:friso(P_,pts,r,cima=(0,-1,0),cor=cor,n=6,ach=1,gs=[g]*len(pts)); q8=5 if LV else 9
    Q_=Parte('fx_q',tuple(fx),'corpo'); grosso(Q_,[fx+V((.115*cs(a)-.005,0,.115+.115*sn(a))) for a in [math.radians(170-250*i/(q8-1)) for i in range(q8)]]+[fx+V((.0,0,-.045)),fx+V((0,0,-.105))],.040,'ouro'); brilhante(Q_,'ouro',fx+V((0,-.0,-.215)),(0,-1,0),.046,engaste=False)
    Ex=Parte('fx_e',tuple(fx),'corpo'); loft(Ex,[anel(fx+V((0,0,z)),(0,0,1),(0,-1,0),r,6,1,0) for z,r in ((-.105,.026),(.12,.062),(.215,.058),(.245,.030))],cristal('ouro'),[.5,.3,.1,0]); brilhante(Ex,'ouro',fx+V((0,0,-.215)),(0,-1,0),.050,engaste=False)
    Id=Parte('fx_i',tuple(fx),'corpo'); est=[fx+V(((.20 if i%4==0 else .135 if i%2==0 else .050)*sn(math.pi*i/8*1),0,(.20 if i%4==0 else .135 if i%2==0 else .050)*cs(math.pi*i/8))) for i in range(16)]; m__=len(Id.v); Id.mete(est+[fx+V((0,-.060,0)),fx+V((0,.060,0))],[(i,(i+1)%16,16) for i in range(16)]+[((i+1)%16,i,17) for i in range(16)],cristal('ouro',True,.55),[.2]*16+[0,0])
    Cc=Parte('fx_c',tuple(fx),'corpo'); co_=[(0,-.19),(.10,-.09),(.165,.02),(.150,.105),(.085,.140),(.025,.115),(0,.070)]; co_=co_+[(-x,z) for x,z in reversed(co_[1:-1])]; cr=lambda k,y:[fx+V((x*k,y,z*k)) for x,z in co_]; loft(Cc,[cr(.72,.050),cr(1,.0),cr(.74,-.055)],cristal('rosa',True,.45),[.1,.5,.9],ponta=fx+V((0,-.070,0)))
    Zz=Parte('fx_z',tuple(fx),'corpo'); z4=[(-.10,.12),(.10,.12),(-.10,-.12),(.10,-.12)]
    for a,b in zip(z4,z4[1:]): grosso(Zz,[fx+V((a[0],0,a[1])),fx+V((b[0],0,b[1]))],.034,'gelo',.9)
    No=Parte('fx_n',tuple(fx),'corpo'); grosso(No,[fx+V((-.10,0,-.12)),fx+V((-.10,0,.14)),fx+V((.12,0,.19)),fx+V((.12,0,-.07))],.026,'ciano',.8); [casco(No,[fx+V((x+a*.062,c_*.045,z+b*.046)) for a,b,c_ in ((1,.3,0),(-1,-.3,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1),(.7,.8,0),(-.7,-.8,0))],cristal('ciano'),.6) for x,z in ((-.145,-.135),(.075,-.085))]
    # objetos: escudo no antebraço, livro aberto e lápis
    esc_=Parte('escudo',(-.905,-.02,1.40),'ante_e'); ce=V((-.905,-.02,1.40)); fe=V((-1,-.10,.02)).normalized(); xe=V((0,0,1)).cross(fe).normalized(); ES=[(0,-.47),(.17,-.33),(.29,-.10),(.315,.16),(.285,.27),(.15,.255),(0,.33)]; ES=ES+[(-x,y) for x,y in reversed(ES[1:-1])]; pe_=lambda k,h_:[ce+xe*x*k+V((0,0,y*k))+fe*h_ for x,y in ES]
    loft(esc_,[pe_(1.0,-.030),pe_(1.02,.020),pe_(.93,.045),pe_(.88,.030)],cristal('ouro'),[.1,.2,.7,.4]); loft(esc_,[pe_(.89,.028),pe_(.62,.075),pe_(.30,.110)],cristal('ciano',True,.20),[.05,.55,1],ponta=ce+fe*.125,fundo=False); brilhante(esc_,'gelo',ce+fe*.115+V((0,0,.03)),fe,.075)
    Li=Parte('livro',(0,-.62,1.70),'tronco'); bz=V((0,-.62,1.66)); ub=V((0,.42,.91)).normalized(); nb=V((0,.91,-.42)).normalized()   # as páginas olham para ele
    for s in (-1,1):
        pg=lambda u,v,o=0:bz+V((s*u*.255,0,0))+ub*(v*.36-.18)-nb*0+nb*(.050*sn(math.pi*min(1,u*1.15))-.035+.055*u*0+o)
        placa(Li,lambda u,v:pg(u,v),0.02,1,0,1,5,1,.030,'gelo',lambda u,v:bz-nb*3,g=(.4,.9)); placa(Li,lambda u,v:pg(u*1.06,v*1.08-.04,-.040),0,1,0,1,4,1,.016,'violeta',lambda u,v:bz+nb*3,borda=.008,lados='udr',g=(.2,.8))
    La_=Parte('lapis',(.80,-.075,1.215),'mao_d'); w0=V((.80,-.075,1.215)); dzz=(V((.80,-.075,1.215))-V((.710,.045,1.610))).normalized(); q0_=w0+dzz*.150+V((-.075,-.095,0)); dp=(dzz*.95+V((-.06,-.36,.05))).normalized(); loft(La_,[anel(q0_+dp*t,dp,(1,0,0),r,6,1,0) for t,r in ((-.24,.028),(-.20,.036),(.20,.036),(.215,.036))],cristal('ouro'),[.1,.2,.5,.6]); loft(La_,[anel(q0_+dp*t,dp,(1,0,0),r,6,1,0) for t,r in ((.212,.035),(.265,.016))],cristal('pele'),[.4,.8],ponta=q0_+dp*.305); loft(La_,[anel(q0_+dp*t,dp,(1,0,0),r,6,1,0) for t,r in ((-.31,.030),(-.24,.036))],cristal('rosa'),[.5,.7])
    # ---------------------------------------------------------------- cabelo
    fo=lambda p:(p-O); Cb=Parte('cabelo',tuple(h(0,.10,.10)),'cabeca'); t=bmesh.new(); bmesh.ops.create_icosphere(t,subdivisions=2 if LV else 3,radius=1); Cb.mete([h(v.co.x*.372,.045+v.co.y*.375,.125+v.co.z*.350) for v in t.verts],[[v.index for v in f.verts] for f in t.faces],cristal('cabelo'),[.15+.3*(v.co.z+1)/2 for v in t.verts]); t.free()
    crn=lambda w,z:V((.372*sn(w)*math.sqrt(max(.05,1-((z-.125)/.35)**2)),.045-.375*cs(w)*math.sqrt(max(.05,1-((z-.125)/.35)**2)),z)); q_=random.Random(21)
    for z,n,L_,sobe,w0 in ((-.215,8,.20,-.17,1.95),(-.085,11,.25,-.10,1.80),(.050,12,.28,-.03,1.72),(.180,13,.27,.055,1.62),(.290,13,.21,.120,1.50)): # nuca, costas e lados, de baixo para cima
        n=round(n*.72) if LV else n
        for i in range(n):
            w=w0+(2*math.pi-2*w0)*(i+q_.uniform(-.3,.3)*(0<i<n-1))/(n-1); a=crn(w,max(-.22,min(.33,z+q_.uniform(-.045,.045)))); o=V((a.x,a.y-.045,0)).normalized(); k=q_.uniform(.78,1.22); m=a+o*L_*.42*k+V((0,0,sobe*.10+.02)); b=a+o*L_*k*.92+V((q_.uniform(-.04,.04),0,sobe*1.25*k+q_.uniform(-.03,.03))); madeixa(Cb,[h(*a),h(*m),h(*b)],.100 if LV else .092,lambda p:(p-O)+V((0,0,.12)),cor='violeta' if (i%5==2 and z<.1) else 'cabelo',est=6,ach=.58)
    for i in range(7 if LV else 11): w=2*math.pi*i/(7 if LV else 11)+.3; k=q_.uniform(.8,1.15); madeixa(Cb,[h(.05*sn(w),.03-.05*cs(w),.462),h(.17*k*sn(w),.03-.17*k*cs(w),.500),h(.30*k*sn(w+.35),.03-.30*k*cs(w+.35),.425)],.085,lambda p:(p-O)+V((0,0,.4)),cor='violeta' if i%4==1 else 'cabelo',est=5)   # remoinho no alto, dentro da coroa
    Fj=Parte('franja',tuple(h(.08,-.28,.36)),'cabeca')
    for s in (-1,1): madeixa(Fj,[h(s*.318,-.120,.300),h(s*.392,-.150,.110),h(s*.378,-.168,-.060),h(s*.318,-.205,-.205)],.050,fo,est=7); madeixa(Fj,[h(s*.330,-.060,.28),h(s*.415,-.070,.10),h(s*.425,-.075,-.05),h(s*.400,-.105,-.140)],.044,fo,cor='violeta',est=6)
    for a,m,b,w,cor in (((-.22,-.24,.37),(-.37,-.17,.25),(-.445,-.055,-.01),.080,'cabelo'),((.27,-.21,.37),(.395,-.13,.24),(.455,-.030,-.02),.078,'cabelo'),((-.12,-.30,.38),(-.30,-.30,.28),(-.405,-.185,.075),.086,'cabelo'),((.20,-.28,.375),(.335,-.27,.27),(.415,-.165,.070),.082,'cabelo'),((-.03,-.325,.385),(-.215,-.385,.300),(-.348,-.300,.165),.090,'cabelo'),((.13,-.32,.38),(.245,-.385,.290),(.338,-.312,.170),.082,'cabelo'),((.05,-.330,.39),(-.105,-.435,.300),(-.238,-.420,.215),.092,'cabelo'),((.10,-.330,.385),(.120,-.430,.285),(.200,-.420,.235),.062,'violeta'),((.085,-.330,.39),(.010,-.450,.290),(-.080,-.446,.225),.070,'cabelo')): madeixa(Fj,[h(*a),h(*m),h(*b)],w,lambda p:(p-O),cor=cor,est=8)
    # ---------------------------------------------------------------- coroa: aro de ouro com pedras e pontas de cristal, como a do logótipo
    Cr=Parte('coroa',tuple(h(0,.03,.36)),'cabeca'); inc=.10; R0,R1=.398,.408; aro=lambda w,z,o=0:h((R0+o)*sn(w),.030-(R1+o)*cs(w),.345+z+inc*.42*cs(w)*1.0+.02*0); n=18 if LV else 40
    placa(Cr,lambda w,v:aro(w,-.034+.092*v,.004*sn(math.pi*v)),-math.pi,math.pi,0,1,n,2,.026,'ouro',lambda u,v:h(0,.03,.36),g=(.1,.7))
    for z,r in ((-.036,.0125),(.060,.0125)): friso(Cr,[aro(2*math.pi*i/n,z,.006) for i in range(n)],r,cima=(0,0,1),fechado=True)
    PT=[(0,.46,.110,'ciano'),(.50,.335,.088,'gelo'),(-.50,.335,.088,'gelo'),(.98,.300,.080,'ciano'),(-.98,.300,.080,'ciano'),(1.50,.255,.074,'gelo'),(-1.50,.255,.074,'gelo'),(2.08,.235,.070,'azul'),(-2.08,.235,.070,'azul'),(2.68,.225,.068,'gelo'),(-2.68,.225,.068,'gelo')]
    for w,al,r,cor in PT:
        a=aro(w,.035,-.004); o=hn(sn(w),-cs(w),0); b=a+V((0,0,al*1.14))+o*(.075 if w else .03)*al*2; gemas(Cr,cor,a,b,r,n=6,ombro=.40,cinta=.16,gira=0,torto=.0)
        casco(Cr,[a+o*.040+V((0,0,.055)),a+o*.030-V((0,0,.02))]+[a+o*.018+o.cross(V((0,0,1)))*t*r*.98+V((0,0,q)) for t in (-1,1) for q in (.012,.045)],cristal('ouro'),.4)
    for i in range(len(PT)): # lascas entre as pontas
        w=[-2.38,-1.80,-1.24,-.74,-.25,.25,.74,1.24,1.80,2.38,math.pi][i]; a=aro(w,.040); o=hn(sn(w),-cs(w),0); gemas(Cr,'violeta',a,a+V((0,0,.135))+o*.02,.030,ombro=.5,torto=0)
    for w,r,cor in ((0,.050,'violeta'),(.50,.030,'ciano'),(-.50,.030,'ciano'),(.98,.026,'violeta'),(-.98,.026,'violeta'),(1.50,.022,'ciano'),(-1.50,.022,'ciano')): o=hn(sn(w),-cs(w),.05); brilhante(Cr,cor,aro(w,.012,.012),o,r,1.15 if not w else 1)
OPCIONAIS.update(['boca_a','boca_n','boca_o','boca_d','boca_l','gota','escudo','livro','lapis','cora_e','cora_d','lag_e','lag_d']+['fx_'+k for k in 'qeiczn'])
def monta(lv=0,base_=0):
    limpa(); E._m.clear(); OLHAR.clear(); Parte.T.clear(); R.seed(11); leve(lv); guardiao()
    if base_: chao()
if __name__=='__main__':
    import time
    if sys.argv[1]=='exporta': monta(1 if sys.argv[2]=='leve' else 0); exporta(sys.argv[3])
    else:
        monta(0,'chao' in sys.argv[5:]); [p.fecha() for p in Parte.T.values()]; luzes(int(sys.argv[2]),int(sys.argv[3])); print('faces',sum(len(p.f) for p in Parte.T.values()))
        for x in sys.argv[4].split(','):
            t=time.time(); n,mt=x.split(':')[:2]
            for p in Parte.T.values(): p.o.hide_render=False; p.o.matrix_basis=Matrix()
            q=matrizes(mt) if mt else {}
            if not mt: [setattr(Parte.T[k].o,'hide_render',True) for k in OPCIONAIS]
            VI=dict(c=((0,-12.6,3.5),(0,0,2.95),230),t=((0,-12.6,3.0),(0,0,1.80),190),p=((0,-12.6,2.6),(0,0,.62),190),k=((0,12.6,3.5),(0,0,1.94),82.4)); v=VI.get(n[0]) if not mt else None
            foto2(n,float(os.environ.get('YAW','-14')) if not mt else 0,v[0] if v else q.get('de',(0,-12.6,3.5)),v[1] if v else q.get('para',(0,0,1.94)),v[2] if v else q.get('lente',82.4),int(sys.argv[2])); print(n,round(time.time()-t,1),'s')
