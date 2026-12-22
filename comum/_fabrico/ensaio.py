import sys,time,os; AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQUI)
from base import *; import pecas
ks=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='tudo' else list(pecas.TUDO)
px=int(sys.argv[2]) if len(sys.argv)>2 else 360; am=int(sys.argv[3]) if len(sys.argv)>3 else 40
import os
for k in ks:
    t=time.time(); limpa(); cena(px,am); cfg=pecas.TUDO[k]() or {}; foto(k,px=px,**cfg); print('OK',k,round(time.time()-t,1),flush=True)
