# corre.sh <px> <amostras> [nomes]: cada objeto num processo para um erro não parar os outros
export PX=$1 AM=$2; shift 2
python3 - "$@" <<'P'
import os,sys,traceback
sys.path.insert(0,'.'); sys.argv=['x']+sys.argv[1:]
import objetos as O
from solido import *
px=int(os.environ['PX']); am=int(os.environ['AM'])
for n in (sys.argv[1:] or list(O.T)):
    try: limpa(); k=O.T[n]() or {}; estudio(px,am); revela(n,**k); print('feito',n,flush=True)
    except Exception as e: print('ERRO',n,repr(e),flush=True); traceback.print_exc(limit=-2)
P
