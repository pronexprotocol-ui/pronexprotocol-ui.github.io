# corre2.sh <px> <am> <lote,...> [nomes]
export PX=$1 AM=$2 LT=$3; shift 3
python3 - "$@" <<'P'
import os,sys,traceback,time
sys.path.insert(0,'.'); sys.argv=['x']+sys.argv[1:]
import importlib, detalhe as D
for l in os.environ['LT'].split(','): importlib.import_module(l)
from solido import *
px=int(os.environ['PX']); am=int(os.environ['AM'])
for n in (sys.argv[1:] or list(D.T)):
    try: t=time.time(); limpa(); k=D.T[n]() or {}; estudio(px,am); revela(n,**k); print('feito',n,round(time.time()-t,1),flush=True)
    except Exception as e: print('ERRO',n,repr(e),flush=True); traceback.print_exc(limit=-3)
P
