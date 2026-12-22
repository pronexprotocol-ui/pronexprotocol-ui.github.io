# PRONEX · labios.py <voz.json> <saida.json> [segundos] — transforma uma voz gravada na boca do Nex, imagem a imagem (60 por segundo).
# voz.json = [{"f": "som/voz/01.wav", "t": 2.9}, …]: cada ficheiro e o segundo do vídeo em que começa. Serve qualquer voz, incluindo a do Kaizer.
# A abertura vem da força do som; a forma (a, e, o) vem das duas primeiras ressonâncias da voz, medidas por predição linear.
import sys,json,numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly,lfilter
from math import gcd
FPS=60; V=json.load(open(sys.argv[1])); D=float(sys.argv[3]) if len(sys.argv)>3 else 62.2; N=int(D*FPS)+2; A=np.zeros(N); F=['a']*N; SR=11025
def lpc(x,o):
    r=np.correlate(x,x,'full')[len(x)-1:len(x)+o]; r=r+np.array([r[0]*1e-3+1e-9]+[0]*o); a=np.array([1.0]); e=r[0]
    for i in range(1,o+1):
        k=-(a@r[i:0:-1][:len(a)])/e; a=np.concatenate([a,[0]]); a=a+k*a[::-1]; e*=1-k*k
    return a
for q in V:
    sr,x=wavfile.read(q['f']); x=x.astype(float)/(32768 if x.dtype==np.int16 else 2147483648 if x.dtype==np.int32 else 1); x=x.mean(1) if x.ndim>1 else x; g=gcd(sr,SR); y=resample_poly(x,SR//g,sr//g); y/=np.abs(y).max()+1e-9; p=lfilter([1,-.95],[1],y); w=int(.030*SR); ref=np.percentile([np.sqrt((y[i:i+w]**2).mean()) for i in range(0,len(y)-w,w//2)],92)
    for k in range(int(len(y)/SR*FPS)+1):
        c=int(k/FPS*SR); s=y[max(0,c-w//2):c+w//2]; z=p[max(0,c-w//2):c+w//2]; i=int(round(q['t']*FPS))+k
        if i>=N or len(s)<w//2: continue
        e=np.sqrt((s**2).mean())/ref; a=np.clip((e-.10)/.80,0,1)**.65; cz=(np.diff(np.sign(s))!=0).mean(); f='a'
        if cz>.42: a=min(a,.22); f='e'                     # s, ch, f: dentes quase juntos
        elif a>.12:
            rz=[r for r in np.roots(lpc(z*np.hamming(len(z)),12)) if r.imag>.01]; h=sorted((np.angle(r)*SR/(2*np.pi),-np.log(abs(r))*SR/np.pi) for r in rz); h=[a_ for a_,b in h if 180<a_<4200 and b<480]
            if len(h)>1:
                f1,f2=h[0],h[1]; f='o' if f2<1180 and f1<640 else 'e' if f2>1650 and f1<560 else 'a'; a*=.72 if f=='e' else .80 if f=='o' else 1.0
        A[i]=max(A[i],a); F[i]=f
# suaviza: abre depressa, fecha um pouco mais devagar; uma forma dura pelo menos quatro imagens
B=np.zeros(N); v=0
for i in range(N): v+=(A[i]-v)*(.55 if A[i]>v else .34); B[i]=v
i=0
while i<N:
    j=i
    while j<N and F[j]==F[i]: j+=1
    if j-i<4 and i>0: F[i:j]=[F[i-1]]*(j-i)
    i=j
json.dump(dict(fps=FPS,a=[round(float(x),3) for x in B],f=''.join(F)),open(sys.argv[2],'w'),separators=(',',':')); from collections import Counter; print('imagens com a boca aberta',int((B>.1).sum()),'formas',Counter(f for f,b in zip(F,B) if b>.1))
