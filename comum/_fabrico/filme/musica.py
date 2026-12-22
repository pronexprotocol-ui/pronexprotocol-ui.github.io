# PRONEX · música e sons dos vídeos, feitos de raiz (numpy). Uso: musica.py <boas|materia> saida.wav [voz.json]
# A música é composta aqui, nota a nota: não há amostras nem temas de outras pessoas. A voz, quando existir, entra por cima e a música baixa.
import sys,json,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt
from scipy.io import wavfile
SR=44100; R=np.random.default_rng(5)
hz=lambda m:440*2**((m-69)/12)
def env(n,a,d,s=0,r=.02):
    t=np.arange(n)/SR; e=np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d) if not s else np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(n/SR-t)/r)); return e*np.minimum(1,(n/SR-t)/.01)
def filtro(x,f,tipo='low',o=2): return sosfilt(butter(o,np.clip(np.array(f)/(SR/2),1e-4,.99),tipo,output='sos'),x)
def sino(m,d=1.6,br=1):
    n=int(d*SR); t=np.arange(n)/SR; f=hz(m); return sum(a*np.sin(2*np.pi*f*k*t+p)*np.exp(-t/(d*.24/(1+i*.8))) for i,(k,a,p) in enumerate(((1,1,0),(2.0,.22*br,.3),(2.76,.30*br,1),(5.40,.13*br,2),(8.9,.05*br,.5))))*np.minimum(1,t/.003)
def almofada(m,d):
    n=int(d*SR); t=np.arange(n)/SR; f=hz(m); x=np.zeros(n)
    for de in (-.10,.0,.11):
        ff=f*2**(de/12); ph=R.random()*6
        for k in range(1,9): x+=np.sin(2*np.pi*ff*k*t+ph*k)*(1/k**1.35)*(1+.25*np.sin(2*np.pi*.21*t+k))
    return filtro(x,1500)*env(n,min(.7,d*.3),1,1,min(.9,d*.4))*.22
def corda(m,d=1.2,br=.5):
    f=hz(m); N=int(SR/f); b=R.uniform(-1,1,N); b=filtro(np.tile(b,3),2600)[N:2*N]; n=int(d*SR); o=np.empty(n); k=n//N+1; y=b; L=[]
    for i in range(k): L.append(y); y=.5*(y+np.roll(y,1))*(.994-.01*(1-br))
    return np.concatenate(L)[:n]*env(n,.002,d*.45)*1.3
def lead(m,d=.35):
    n=int(d*SR); t=np.arange(n)/SR; f=hz(m); x=sum(np.sin(2*np.pi*f*k*t)/k for k in (1,3,5,7))+.5*np.sin(2*np.pi*f*1.005*t); return filtro(x,2800)*env(n,.004,d*.35)*.7
def baixo(m,d):
    n=int(d*SR); t=np.arange(n)/SR; f=hz(m); return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))*env(n,.008,d*.7)
def bombo(v=1):
    n=int(.34*SR); t=np.arange(n)/SR; return v*(np.sin(2*np.pi*(46*t+ 5.2*(1-np.exp(-t*34))))*np.exp(-t*11)+.18*R.normal(size=n)*np.exp(-t*190))
def prato(v=1,d=.05): n=int(.16*SR); t=np.arange(n)/SR; return v*filtro(R.normal(size=n),7000,'high')*np.exp(-t/d)*.4
def palma(v=1): n=int(.26*SR); t=np.arange(n)/SR; return v*filtro(R.normal(size=n),[900,3800],'band')*(np.exp(-t*24)+.5*np.exp(-((t-.012)%.012)*400)*(t<.036))*.8
def sopro(d,f0,f1,v=1,pico=.55):
    n=int(d*SR); x=R.normal(size=n); o=np.zeros(n); B=1024; 
    for i in range(0,n,B):
        u=min(1,(i+B/2)/n); f=f0*(f1/f0)**u; s=filtro(x[max(0,i-B):i+B],[f*.7,min(f*1.45,20000)],'band'); s=s[-min(2*B,len(s)):]; k=len(o[i:i+B]); o[i:i+B]=s[-(len(x[max(0,i-B):i+B])-(i-max(0,i-B))):][:k]
    t=np.arange(n)/n; return v*o*np.where(t<pico,(t/pico)**1.6,((1-t)/(1-pico))**1.3)
def pancada(v=1): n=int(1.8*SR); t=np.arange(n)/SR; return v*(np.sin(2*np.pi*(34*t+3.4*(1-np.exp(-t*16))))*np.exp(-t*2.6)+.30*filtro(R.normal(size=n),900)*np.exp(-t*7))
def asa(v=1): n=int(.30*SR); t=np.arange(n)/SR; return v*filtro(R.normal(size=n),[110,620],'band')*np.sin(np.pi*np.minimum(1,t/.26))**2*2.4
def toque(v=1): n=int(.12*SR); t=np.arange(n)/SR; return v*(np.sin(2*np.pi*(620*t+3*(1-np.exp(-t*90))))*np.exp(-t*46)+.2*R.normal(size=n)*np.exp(-t*300))
class Mesa:
    def __init__(s,d): s.n=int(d*SR); s.p={k:np.zeros((s.n,2)) for k in ('musica','eco','ritmo','efeitos')}
    def poe(s,k,x,t,v=1,pan=0):
        i=int(t*SR)
        if i<0: x=x[-i:]; i=0
        if i>=s.n: return
        x=x[:s.n-i]; s.p[k][i:i+len(x),0]+=x*v*np.cos((pan+1)*np.pi/4)*1.2; s.p[k][i:i+len(x),1]+=x*v*np.sin((pan+1)*np.pi/4)*1.2
    def sala(s,x,d=2.2,mo=.28):
        n=int(d*SR); t=np.arange(n)/SR; o=x.copy()
        for c in (0,1): h=filtro(np.random.default_rng(9+c).normal(size=n),[250,6500],'band')*np.exp(-t*3.6/d*1.9); h/=np.sqrt((h**2).sum()); o[:,c]+=mo*fftconvolve(x[:,c],h)[:s.n]
        return o
    def fecha(s,sai,voz=None,vol=1):
        m=s.sala(s.p['musica'],2.4,.34)+s.sala(s.p['eco'],2.8,.55)+s.p['ritmo']; e=s.sala(s.p['efeitos'],1.8,.30)
        if voz:
            v=np.zeros((s.n,2)); 
            for a in voz:
                sr,x=wavfile.read(a['f']); x=x.astype(float)/(32768 if x.dtype==np.int16 else 1); x=x.mean(1) if x.ndim>1 else x; x=np.interp(np.arange(int(len(x)*SR/sr))*sr/SR,np.arange(len(x)),x); i=int(a['t']*SR); x=x[:s.n-i]; v[i:i+len(x)]+=x[:,None]
            g=filtro((np.abs(v).max(1)>.02).astype(float),3)[:,None]; m*=1-.62*np.clip(g,0,1); e*=1-.4*np.clip(g,0,1); x=m*.8+e*.8+v*1.15
        else: x=m+e
        x=x/np.percentile(np.abs(x),99.7)*.50*vol; x=np.tanh(x*1.15)/1.05; f=np.minimum(1,np.minimum(np.arange(s.n)/(.05*SR),(s.n-np.arange(s.n))/(.6*SR)))[:,None]; wavfile.write(sai,SR,(np.clip(x*f,-1,1)*32000).astype(np.int16))
        print(sai,round(s.n/SR,1),'s, pico',round(float(np.abs(x).max()),2),'rms',round(float(np.sqrt((x**2).mean())),3))
def boas(sai,voz):
    C=[0,7.4,12.8,19.4,24.2,33.2,39.2,47.0,53.0]; FIM=62.2; M=Mesa(FIM); b=.6; T0=2.6; AC=[(50,(62,66,69,73)),(47,(59,62,66,69)),(43,(59,62,67,71)),(45,(61,64,69,71))] # Ré, Si m, Sol, Lá
    M.poe('musica',almofada(50,3.4)+0,0,.9); M.poe('musica',almofada(57,3.4),0,.6); M.poe('efeitos',sopro(2.6,180,5200,.55,.92),0); M.poe('efeitos',pancada(.9),2.55); [M.poe('eco',sino(m,2.6),2.55+i*.03,.16,(-1)**i*.5) for i,m in enumerate((74,78,81,86,90))]
    bar=0; t=T0
    while t<58.4-.01:
        r,ac=AC[bar%4]; fim=t>=58.4-2.4
        cal=t<7.4 or 33.2-.1<=t<39.2; d=min(2.4,58.4-t)
        for n in ac[:3]: M.poe('musica',almofada(n,d+.5),t,.55 if cal else .45,(n%3-1)*.5)
        ar=[ac[0]+12,ac[1]+12,ac[2]+12,ac[3]+12,ac[2]+12,ac[1]+12,ac[3]+12,ac[2]+12]
        for i in range(8):
            if t+i*b/2<58.3: M.poe('eco' if cal else 'musica',(sino if i%2==0 or cal else corda)(ar[i]+(0 if cal else 0),1.3),t+i*b/2,(.12 if cal else .13)*(1 if i%2==0 else .8),(-1)**i*.45)
        if not cal:
            for i in range(4):
                tt=t+i*b
                if tt>58.3: break
                M.poe('ritmo',bombo(),tt,.50); M.poe('ritmo',prato(),tt+b/2,.16,.2); M.poe('ritmo',prato(.6,.03),tt+b*.75,.10,-.2)
                if i%2==1: M.poe('ritmo',palma(),tt,.20)
                M.poe('ritmo',baixo(r-12+(12 if i==3 else 0),b*.9),tt,.42); M.poe('ritmo',baixo(r-12,b*.4),tt+b*.5,.26)
            if t>24: 
                me=[(0,ac[3]+12),(1.5,ac[2]+12),(2,ac[1]+12),(3,ac[2]+12)] if bar%2 else [(0,ac[2]+12),(1,ac[3]+12),(2.5,ac[3]+14 if ac[3]+14 in (75,85) else ac[3]+12)]
                for q,n in me: M.poe('eco',lead(n,.5),t+q*b,.10,.1)
        bar+=1; t+=2.4
    # viragens: sopro e bater de asas de cena para cena
    for c in C[1:]: M.poe('efeitos',sopro(1.1,400,3000,.40,.5),c-.62); [M.poe('efeitos',asa(),c-.60+i*.33,.34,-.4+i*.35) for i in range(3)]; M.poe('eco',sino(86,1.6),c+.45,.07,.3)
    [M.poe('efeitos',asa(),.35+i*.62,.20+.10*i,-.6+i*.3) for i in range(4)]
    for i,m in enumerate((74,78,81)): M.poe('eco',sino(m+12,1.8),C[1]+.95+i,.20,-.3+i*.3); M.poe('efeitos',toque(),C[1]+.95+i,.35)
    for j,m in enumerate((74,76,78,81,86)): M.poe('eco',sino(m+(12 if j<4 else 12),1.7),C[7]+1.45+j*.34,.18,-.5+j*.25)
    for c,a in ((2,1.0),(2,1.85),(2,2.70),(3,1.35),(3,2.45),(4,5.1)): M.poe('efeitos',sopro(.42,900,2600,.20,.35),C[c]+a-.05)
    for c,a in ((2,4.17),(3,.57),(4,1.27),(4,3.72),(5,1.87),(6,1.72),(6,4.47)): M.poe('efeitos',toque(),C[c]+a,.75); M.poe('eco',sino(88,.7),C[c]+a+.02,.07)
    M.poe('efeitos',lead(56,.4)*.6,C[4]+4.05,.30); M.poe('efeitos',lead(51,.6)*.6,C[4]+4.22,.30); [M.poe('eco',sino(m,1.4),C[4]+5.2+i*.09,.12) for i,m in enumerate((78,81,86))]
    M.poe('efeitos',sopro(1.0,300,6000,.5,.85),C[8]+.5); M.poe('efeitos',pancada(.8),C[8]+1.55); [M.poe('eco',sino(m,2.6),C[8]+1.55+i*.04,.14,(-1)**i*.6) for i,m in enumerate((74,81,86,90,93))]
    M.poe('efeitos',pancada(1.0),58.4); [M.poe('musica',almofada(n,3.7),58.4,.62) for n in (50,57,62,66,69)]; [M.poe('eco',sino(m,3.2),58.4+i*.07,.20,(-1)**i*.6) for i,m in enumerate((74,78,81,86,90,98))]
    [M.poe('eco',sino(m,1.6),59.2+i*.085,.12,-.5+i*.2) for i,m in enumerate((81,83,86,88,90,93))] # as seis letras da PRONEX
    M.fecha(sai,voz)
PROG={'pad':((-3,(0,3,7,10)),(-7,(-4,0,3,8)),(0,(-5,0,3,7)),(-5,(-5,-2,2,5))),'pluck':((0,(0,4,7,11)),(-5,(-1,2,7,11)),(-3,(0,4,9,12)),(-7,(0,5,9,12))),'guit':((-3,(0,4,9,12)),(-7,(0,5,9,12)),(0,(0,4,7,12)),(-5,(-1,2,7,11))),'synth':((0,(0,3,7,12)),(-2,(-2,2,5,10)),(-4,(-4,0,3,8)),(-2,(-2,2,5,10)))}
def materia(id,tom,est,sai,voz):
    D=14.4; M=Mesa(D); I0,ID=3.3,2.45; F0=I0+ID*3; b=ID/4; T=62+tom; P=PROG[est]; ins={'pad':sino,'pluck':sino,'guit':corda,'synth':lead}[est]
    for i,m in enumerate(P[0][1]): M.poe('musica',almofada(T-12+m,3.8),0,.55,(i-1.5)*.4)
    M.poe('efeitos',sopro(.9,300,3800,.45,.8),-.35); M.poe('efeitos',pancada(.7),.42); M.poe('efeitos',sopro(1.6,250,6200,.42,.93),I0-1.55)
    for i,m in enumerate(P[0][1]+(P[0][1][1]+12,)): M.poe('eco',sino(T+m+12,2.0),.45+i*.09,.14,(-1)**i*.5)
    for k in range(4):
        t=I0+k*ID; r,ac=P[k] if k<3 else P[2 if est=='pad' else 0]; fim=k==3; d=ID if not fim else D-F0
        for i,m in enumerate(ac): M.poe('musica',almofada(T-12+m,d+.4),t,.46,(i-1.5)*.4)
        M.poe('efeitos',sopro(.5,700,3600,.34,.5),t-.26); M.poe('efeitos',pancada(.45 if not fim else .9),t)
        n=16 if est=='synth' else 8
        for i in range(n if not fim else n//2+2):
            q=[0,2,1,3,2,3,1,2][i%8] if est!='synth' else [0,1,2,3,2,1,2,3][i%8]; o=12 if est!='guit' else 0; M.poe('musica',ins(T+ac[q]+o,1.1 if est!='synth' else .28),t+i*ID/n,{'pad':.13,'pluck':.15,'guit':.26,'synth':.12}[est]*(1 if i%2==0 else .75),(-1)**i*.45)
        if est!='pad':
            for i in range(4 if not fim else 3): tt=t+i*b; M.poe('ritmo',bombo(),tt,.46); M.poe('ritmo',prato(),tt+b/2,.15,.2); (i%2==1) and M.poe('ritmo',palma(),tt,.17); M.poe('ritmo',baixo(T-24+r,b*.9),tt,.40)
        else:
            for i in (0,2): M.poe('ritmo',bombo(),t+i*b,.34); M.poe('ritmo',baixo(T-24+r,b*1.8),t+i*b,.38)
            for i in range(8): M.poe('ritmo',prato(.6,.03),t+i*b/2,.08)
        M.poe('eco',sino(T+24+ac[-1],1.8),t+.12,.12)
    for i,m in enumerate((0,4 if est in('pluck','guit') else 3,7,12,16 if est in('pluck','guit') else 15)): M.poe('eco',sino(T+12+m,2.6),F0+.10+i*.09,.17,(-1)**i*.5)
    [M.poe('efeitos',asa(),F0+.05+i*.30,.26) for i in range(3)]; M.fecha(sai,voz)
if __name__=='__main__':
    q,sai=sys.argv[1:3]; voz=json.load(open(sys.argv[3])) if len(sys.argv)>3 else None
    if q=='boas': boas(sai,voz)
    else: J=json.load(open('materias.json'))[q]; R=np.random.default_rng(sum(map(ord,q))); materia(q,J['tom'],J['est'],sai,voz)
