# Limpa os recortes do Kaizer: tira o relâmpago e o pó, acaba as mangas cortadas, limpa o contorno e aviva o casaco.
import cv2,numpy as np,sys,glob,os
E,D=230,50; H=1280; W=E+1280+D
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def curva(p0,m0,p1,m1,n=200):
    t=np.linspace(0,1,n)[:,None]; p0,m0,p1,m1=map(lambda v:np.array(v,float),(p0,m0,p1,m1))
    return (2*t**3-3*t**2+1)*p0+(t**3-2*t**2+t)*m0+(-2*t**3+3*t**2)*p1+(t**3-t**2)*m1
_b=cv2.imread('tec.png'); _b=cv2.GaussianBlur(_b,(0,0),1.1); _t=np.concatenate([_b,_b[:,::-1]],1); _t=np.concatenate([_t,_t[::-1]],0); TEC=np.tile(_t,(H//_t.shape[0]+2,W//_t.shape[1]+2,1))[:H,:W].astype(np.float32); TEC=TEC.mean((0,1))+(cv2.GaussianBlur(TEC,(0,0),2.2)-TEC.mean((0,1)))*.7
def dobras(C,A,L,forca=1.):
    # pregas do casaco: traço escuro que afina nas pontas, com um fio de luz ao lado
    cam=C.astype(np.float32)
    for (x0,y0,cx,cy,x1,y1,w) in L:
        t=np.linspace(0,1,60)[:,None]; q=(1-t)**2*np.array([x0,y0])+2*t*(1-t)*np.array([cx,cy])+t**2*np.array([x1,y1]); d=np.gradient(q,axis=0); nrm=np.stack([-d[:,1],d[:,0]],1)/np.maximum(1e-3,np.linalg.norm(d,axis=1))[:,None]
        for off,esc,cor,op in ((0,1.,(9,5,8),.95),(1.,.42,(52,34,56),.5)):
            g=(np.sin(np.pi*t[:,0])**.7*w*esc)[:,None]; c=q+nrm*(w*.95*off); P=np.concatenate([c+nrm*g/2,(c-nrm*g/2)[::-1]])*4; m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(P*4).astype(np.int32)],255,cv2.LINE_AA,4); m=(m.astype(np.float32)/255*op*A)[...,None]; cam=cam*(1-m)+np.array(cor,np.float32)*m
    return np.clip(cam,0,255).astype(np.uint8)
def limpa(n):
    im=cv2.imread(f'rec/{n}.png',cv2.IMREAD_UNCHANGED); rgb=im[...,:3]; a=im[...,3].astype(np.float32)/255
    a=ss(.32,.86,a)
    # só o corpo (a maior mancha); vapores, faíscas e corações soltos saem
    k,l,st,_=cv2.connectedComponentsWithStats((a>.5).astype(np.uint8),connectivity=4); g=1+np.argmax(st[1:,4]); corpo=(l==g).astype(np.uint8); corpo=cv2.morphologyEx(corpo,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    k,l,st,_=cv2.connectedComponentsWithStats(corpo,connectivity=4); corpo=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
    # cristais roxos do fundo que ficaram entre o cabelo e a mão
    hs=cv2.cvtColor(rgb,cv2.COLOR_BGR2HSV); q=((hs[...,0]>124)&(hs[...,0]<164)&(hs[...,1]>95)&(hs[...,2]>62)).astype(np.uint8); q[:, 570 if n not in('14','06') else 520:]=0; q[:430]=0; q[640:]=0; q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); q=cv2.dilate(q,np.ones((7,7),np.uint8)); corpo=corpo*(1-q); a*=1-cv2.GaussianBlur(q.astype(np.float32),(0,0),1.4)   # cristais
    a*=cv2.GaussianBlur(cv2.dilate(corpo,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1.2)
    # tela maior, com folga para acabar as mangas
    C=np.zeros((H,W,3),np.uint8); A=np.zeros((H,W),np.float32); C[:,E:E+1280]=rgb; A[:,E:E+1280]=a; C[:,:E]=rgb[:,3:4]; C[:,E+1280:]=rgb[:,-4:-3]
    casaco=TEC*np.array([.95,.9,.95],np.float32)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); X=xx-E
    hsv=cv2.cvtColor(C,cv2.COLOR_BGR2HSV); lum=cv2.cvtColor(C,cv2.COLOR_BGR2GRAY).astype(np.float32)
    # --- ombro direito: onde o relâmpago comeu o contorno
    dx={'06':0,'16':0,'17':0}.get(n,0)
    faixa=[(y,np.where(A[y]>.5)[0].max()) for y in range(700,1040,4) if (A[y]>.5).any()]
    Y=np.array([f[0] for f in faixa]); Xr=np.array([f[1] for f in faixa],float); Xr=np.maximum.accumulate(np.minimum(Xr,E+1262)) 
    y0={'16':0,'17':0,'orig':985}.get(n,1030)
    pol=None
    if y0:
        i=np.argmin(abs(Y-y0)); x0=Xr[i]; j=np.argmin(abs(Y-(y0-70))); m=(x0-Xr[j])/max(1,(Y[i]-Y[j])); m=float(np.clip(m,.12,.75)); alt=H-y0
        xf=min(E+1280+D-12,x0+alt*(.10+.38*m)); c=curva((x0,y0),(m*alt*1.0,alt),(xf,H+4),(.04*alt,alt)); xb=np.interp(np.arange(y0,H),c[:,1],c[:,0])
        reg=np.zeros((H,W),np.uint8); pts=np.concatenate([[[E+1280*.90,1280*.74]],[[x0,y0-4]],c,[[E+1280*.60,H+4]]]).astype(np.int32); cv2.fillPoly(reg,[pts],1)
        fora=np.zeros((H,W),np.float32); 
        for q,y in enumerate(range(y0,H)): fora[y]=np.clip(xb[q]-np.arange(W)+.5,0,1)
        dir_=(X>1280*.62)&(yy>=y0); A=np.where(dir_,np.minimum(np.where(reg>0,1.0,A),fora),A)
        # dentro da zona: tudo o que é luz ou estrela volta a ser casaco
        zona=cv2.GaussianBlur(cv2.erode(reg,np.ones((9,9),np.uint8)).astype(np.float32),(0,0),14); lim=cv2.GaussianBlur(C,(0,0),18).astype(np.float32)
        escuro=np.minimum(C.astype(np.float32),casaco+18); L=(C.astype(np.float32)-escuro).max(2); quente=ss(6,26,L); t=np.maximum(quente,.55)*ss(.12,.75,zona); t=np.maximum(t,(reg>0)*(a.shape[0]>0)*ss(0,1,np.clip((xx-(E+1280*.86))/60,0,1))*(yy>y0+10))
        C=(C*(1-t[...,None])+casaco*t[...,None]).astype(np.uint8); pol=c; k=x0-E; C=dobras(C,A,[(x0-130,y0+84,x0-80,y0+132,x0-6,y0+140,10),(x0-60,y0+34,x0-26,y0+58,x0+2,y0+58,6)])
    # --- manga esquerda: continua o que a fotografia cortou
    col=A[:,E+3]>.5; ys=np.where(col)[0]; esq=None
    if len(ys)>6:
        yt=ys.min(); 
        # declive do contorno de cima junto à margem
        topo=lambda x:np.where(A[:,E+x]>.5)[0].min() if (A[:,E+x]>.5).any() else yt
        m=(topo(4)-topo(64))/60.; m=float(np.clip(m,.25,1.6)); alt=H-yt; larg=min(E-14,alt/m*.62+30)
        c=curva((E+4,yt),(-larg*1.05,larg*m*1.0),(E+4-larg,H+4),(-larg*.10,alt*1.15)); poly=np.concatenate([c,[[E+1280*.34,H+4]],[[E+1280*.10,yt+alt*.45]],[[E+6,yt]]]).astype(np.int32)
        mk=np.zeros((H*2,W*2),np.uint8); cv2.fillPoly(mk,[poly*2],255); mk=cv2.resize(mk,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255; mk*=((xx<E+6)|(yy>yt+alt*.35)); 
        base=C.astype(np.float32); f=np.maximum(0,mk-A)[...,None]; base=np.where(xx[...,None]<E+4,casaco+0*base,base*(1-f)+casaco*f)
        # junta suave entre a manga desenhada e a da imagem
        s=ss(0,70,X)[...,None]; base=np.where((X[...,None]>=0)&(X[...,None]<70)&(yy[...,None]>yt+26),base*s+casaco*(1-s),base); C=np.clip(base,0,255).astype(np.uint8); A=np.maximum(A,mk); esq=c; p=lambda k:c[int(k*(len(c)-1))]; C=dobras(C,A,[(p(.34)[0]+8,p(.34)[1]+6,p(.34)[0]+70,p(.34)[1]+50,E+30,p(.34)[1]+34,9),(p(.58)[0]+8,p(.58)[1]+4,p(.58)[0]+90,p(.58)[1]+66,E+60,p(.58)[1]+40,10),(p(.8)[0]+8,p(.8)[1],p(.8)[0]+80,p(.8)[1]+46,E+10,p(.8)[1]+24,8)])
    # azul que sobrou do fundo, em baixo
    fundo=(yy>H*.80)&(hsv[...,0]>95)&(hsv[...,0]<122)&(hsv[...,1]>70)&(X<1280*.33); fm=cv2.GaussianBlur(fundo.astype(np.float32),(0,0),9); C=(C*(1-fm[...,None])+casaco*fm[...,None]).astype(np.uint8)
    cr=((hsv[...,0]>122)&(hsv[...,0]<165)&(hsv[...,1]>90)&(lum>42)&(yy>H*.80)&(X<1280*.24)&(X>0)).astype(np.uint8); cr=cv2.GaussianBlur(cv2.dilate(cr,np.ones((17,17),np.uint8)).astype(np.float32),(0,0),4)[...,None]; C=(C*(1-cr)+casaco*cr).astype(np.uint8)
    # --- traço e luz de contorno nas partes acabadas à mão, como no resto da imagem
    def traco(c,lado):
        cam=C.astype(np.float32).copy(); lay=np.zeros((H,W),np.float32); esc=2
        for w,cor,op,des in ((7,(10,6,8),1,0),(3,(92,58,196),.85,6.5),(1.6,(120,150,250),.8,5.5)):
            m=np.zeros((H*esc,W*esc),np.uint8); q=c.copy(); q[:,0]-=lado*des; cv2.polylines(m,[np.round(q*esc).astype(np.int32)],False,255,int(w*esc),cv2.LINE_AA); m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255*op
            fade=ss(0,60,yy-c[0,1]) if lado>0 else ss(-10,60,(c[0,0]-xx)); m*=fade; cam=cam*(1-m[...,None])+np.array(cor,np.float32)*m[...,None]
        return np.clip(cam,0,255).astype(np.uint8)
    if pol is not None: C=traco(pol,1)
    if esq is not None: C=traco(esq,-1)
    # --- cor: grão fora, sombras do casaco um pouco abertas para se verem as costuras
    C=cv2.bilateralFilter(C,7,26,5); f=C.astype(np.float32)/255; y=f.max(2,keepdims=True); lift=(1-ss(0,.42,y))*.075; f=f*(1+.10*(1-y))+lift*np.array([1.18,.86,.96],np.float32); C=np.clip(f*255,0,255).astype(np.uint8)
    # cor da margem estendida para fora, para não ficar um fio claro à volta
    m=(A>.55).astype(np.uint8); fundo=cv2.inpaint(cv2.resize(C,(W//2,H//2),interpolation=cv2.INTER_AREA),cv2.resize(1-m,(W//2,H//2),interpolation=cv2.INTER_NEAREST)*(cv2.dilate(cv2.resize(m,(W//2,H//2),interpolation=cv2.INTER_NEAREST),np.ones((13,13),np.uint8))),3,cv2.INPAINT_TELEA); fundo=cv2.resize(fundo,(W,H)); C=np.where((A<.55)[...,None],fundo,C)
    C[A<=.004]=0; out=np.dstack([C,(np.clip(A,0,1)*255).astype(np.uint8)]); cv2.imwrite(f'pose/{n}.png',out,[cv2.IMWRITE_PNG_COMPRESSION,2])
os.makedirs('pose',exist_ok=True)
for n in (sys.argv[1:] or ['%02d'%i for i in range(21)]+['orig']): limpa(n); print(n,end=' ',flush=True)
