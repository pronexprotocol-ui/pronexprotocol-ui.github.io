# Confere os exercícios de Python: corre cada solução com os seus testes, confirma que o ponto de partida não passa e mostra a saída dos programas das perguntas de escolha.
import json,sys,io,contextlib,re,os,tempfile
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..'); J=json.load(open(R+'/pronex_study/disc/python.json',encoding='utf8')); os.chdir(tempfile.mkdtemp()); mal=0
def corre(src,entradas=()):
    g={'__name__':'__main__'}; f=io.StringIO(); e=iter(entradas); g['input']=lambda *a:next(e)
    with contextlib.redirect_stdout(f): exec(compile(src,'x','exec'),g)
    return f.getvalue(),g
for m in J['modulos']:
    for i in m['itens']:
        if not i['id'].startswith(sys.argv[1] if len(sys.argv)>1 else 'y98'): continue
        if i['tipo']=='codigo':
            def passa(src):
                try: o,g=corre(src)
                except Exception as x: return repr(x)
                if 'saida' in i and o.strip()!=i['saida'].strip(): return 'saída '+repr(o)
                for t in i['testes']:
                    try:
                        with contextlib.redirect_stdout(io.StringIO()): exec(t['codigo'],g)
                    except Exception as x: return t['msg']+' '+repr(x)
                return ''
            r=passa(i['solucao'])
            if r: mal+=1; print('✗',i['id'],r)
            if not passa(i['inicio']): mal+=1; print('✗',i['id'],'o ponto de partida já passa')
        elif i['tipo']=='mc' and '\n' in i['enunciado']:
            src=i['enunciado'].split('\n',1)[1]
            try: o,_=corre(src,['3','4'])
            except BaseException as x: o='ERRO '+type(x).__name__
            print(i['id'],'|',i['opcoes'][i['certa']],'|',o.strip().replace('\n',' ⏎ ')[:110])
print('mal:',mal)
