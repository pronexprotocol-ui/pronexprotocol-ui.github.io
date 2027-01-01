# Junta exercícios escritos em texto simples a pronex_study/disc/<disciplina>.json. Uso (9.7): python3 compila.py hca hca1.txt hca2.txt …
# Uma versão nova diz o número e de onde parte: V=98 BASE=68a121d python3 compila.py python 98-python.txt   (volta sempre a partir da versão publicada)
import os,json,sys,re,random,subprocess,hashlib
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'; R=os.path.abspath(AQUI+'../../..')+'/'; disc,fs=sys.argv[1],sys.argv[2:]; P=f'pronex_study/disc/{disc}.json'
J=json.loads(subprocess.run(['git','show',os.environ.get('BASE','01a18cf')+':'+P],cwd=R,capture_output=True,text=True).stdout)
VER=os.environ.get('V','97'); PRE={'hca':'h','portugues':'p','teologia':'t','filosofia':'f','psicologia':'s','python':'y','modelacao3d':'b','desenho':'d','ingles':'i'}[disc]+VER; FONTE={'hca':'programa'}.get(disc)
mods={m['id']:m for m in J['modulos']}; conc={}
def anda():
    for a in J['mapa']['anos']:
        for t in a['temas']: yield a,t
    ex=J['mapa'].get('extra'); 
    for e in (ex if isinstance(ex,list) else [ex] if ex else []):
        for t in e['temas']: yield e,t
for a,t in anda():
    for c in t['conceitos']: conc[c['id']]=c
try: extra=json.load(open(AQUI+disc+'_mapa.json',encoding='utf8')) if VER=='97' else {}
except FileNotFoundError: extra={}
for t in extra.get('temas',[]):   # temas novos ou refeitos: {ano,id,titulo,sub,conceitos:[id…]}
    pass
NOVOS={c['id']:c for c in extra.get('conceitos',[])}
for c in NOVOS.values(): conc[c['id']]={'id':c['id'],'nome':c['nome'],'icone':c.get('icone','arte'),'ficha':{'texto':c['texto'],'exemplo':c['exemplo'],'pag':None},'itens':[]}
if extra.get('temas'):
    A={a['ano']:a for a in J['mapa']['anos']}
    for a in A.values(): a['temas']=[]
    for t in extra['temas']: A[t['ano']]['temas'].append({'id':t['id'],'titulo':t['titulo'],'sub':t['sub'],'conceitos':[conc[c] for c in t['conceitos']]})
# conceitos novos de uma versão (9.9): 99-<disciplina>-mapa.json = [{tema, depois, id, nome, icone, texto, exemplo, mais, refs}]
if os.path.exists(AQUI+VER+'-'+disc+'-mapa.json'):
    for c in json.load(open(AQUI+VER+'-'+disc+'-mapa.json',encoding='utf8')):
        t_=next(t for a,t in anda() if t['id']==c['tema']); L=t_['conceitos']; k=next(i for i,x in enumerate(L) if x['id']==c['depois'])+1; conc[c['id']]={'id':c['id'],'nome':c['nome'],'icone':c['icone'],'ficha':{'texto':c['texto'],'exemplo':c['exemplo'],'pag':None,'mais':[{'t':a,'p':b} for a,b in c.get('mais',[])],'refs':c.get('refs',[])},'itens':[]}; L.insert(k,conc[c['id']])
ZONAS=json.load(open(AQUI+'zonas.json',encoding='utf8')) if os.path.exists(AQUI+'zonas.json') else {}; zona=None; USA={}
def figura(x):
    f=x+('.svg' if x.startswith(('esq-','des-')) else '.webp')
    if not os.path.exists(R+'comum/obras/'+f): erros.append('falta a imagem '+f)
    return f
n=0; mod=con=None; grupo=None; item=None; img=dados=None; tot=[]; erros=[]
def fecha():
    global item
    if not item: return
    it=item; item=None
    if it['tipo']=='mc':
        ops=it.pop('_o')
        if it.get('z'):   # 9.9: as opções são zonas da figura, pela ordem de %zona; o nome vem de zonas.json
            Z=ZONAS[it['img']['f']]; D={o[1]:o for o in ops}
            if set(D)!=set(it['z']) or sum(o[0] for o in ops)!=1: erros.append(it['id']+' zonas '+' '.join(sorted(set(D)^set(it['z'])))+' '+it['enunciado'][:50]); return
            it['opcoes']=[Z[k]['n'] for k in it['z']]; it['certa']=next(i for i,k in enumerate(it['z']) if D[k][0]); it['porque']=[('Certo: ' if D[k][0] else '')+(D[k][2] if D[k][0] else D[k][2][:1].upper()+D[k][2][1:]) for k in it['z']]; USA.setdefault(it['img']['f'],set()).update(it['z'])
            if not it.get('explicacao'): erros.append(it['id']+' sem explicação')
            return
        rnd=random.Random(int(hashlib.md5((it['id']+it['enunciado']).encode()).hexdigest()[:8],16)); rnd.shuffle(ops)
        it['opcoes']=[o[1] for o in ops]; it['certa']=[o[0] for o in ops].index(True); it['porque']=[('Certo: ' if o[0] else '')+(o[2] if o[0] else o[2][:1].upper()+o[2][1:]) for o in ops]
        if len(ops)!=4 or sum(o[0] for o in ops)!=1: erros.append(it['id']+' opções '+it['enunciado'][:50])
        L=[len(o) for o in it['opcoes']]; k=it['certa']; m=max(l for i,l in enumerate(L) if i!=k)
        if L[k]>m: longas.append((it['id'],L[k]-m,it['opcoes'][k]))
    if not it.get('explicacao') and not it.get('_t'): erros.append(it['id']+' sem explicação')
    it.pop('_t',None)
longas=[]; depois=None
def novo(tipo,niv,en):
    global n,item,img,dados,zona,depois
    fecha()
    if grupo is not None: i=grupo['id']+'abcdefgh'[len(grupo['perguntas'])]
    else: n+=1; i=f'{PRE}-{n:03d}'
    it={'id':i,'tipo':tipo,'nivel':int(niv),'pag':None}
    if FONTE: it['fonte']=FONTE
    if FON: it['fonte']=FON
    it['enunciado']=en
    if grupo is None:
        if img: it['img']=img
        if dados: it['dados']=dados
        if zona: it['z']=zona
        if depois: it['depois']=depois
        if int(VER)>=99: it['ad']='9.9' if VER=='99' else VER[0]+'.'+VER[1:]   # não conta para dizer que um tópico já feito deixou de estar feito
        zona=depois=None; img=dados=None; mod['itens'].append(it)
        for c in con: conc[c]['itens'].append(i)
        tot.append(it)
    else: grupo['perguntas'].append(it)
    item=it; return it
FON=None
def medida(f):
    from PIL import Image
    try:
        if f.endswith('.svg'): m=re.search(r'viewBox="0 0 (\d+) (\d+)"',open(R+'comum/obras/'+f,encoding='utf8').read()); return {'w':int(m[1]),'h':int(m[2])}
        w,h=Image.open(R+'comum/obras/'+f).size; return {'w':w,'h':h}
    except FileNotFoundError: return {'w':1,'h':1}
for f in fs:
    for ln,l in enumerate(open(AQUI+f,encoding='utf8'),1):
        l=l.rstrip('\n')
        if not l.strip() or l.startswith('//'): continue
        try:
            if l.startswith('@'): fecha(); grupo=None; img=dados=None; x=l[1:].split(); mod=mods[x[0]]; con=x[1:]; [conc[c] for c in con]
            elif l.startswith('--'): fecha(); grupo=None
            elif l.startswith('%fonte'): FON=l[6:].strip() or None
            elif l.startswith(('%zona','%depois')):
                x=[s.strip() for s in l.split(' ',1)[1].split('|')]; fecha(); f=figura(x[0])
                if l.startswith('%zona'): zona=x[1].split(); img={'f':f,'alt':x[2],'leg':x[3],**medida(f)}; [ZONAS[f][k] for k in zona]
                else: depois={'f':f,'alt':x[1],'leg':x[2],**medida(f)}
            elif l.startswith('%img'):
                x=[s.strip() for s in l[4:].split('|')]; g={'f':x[0]+('.svg' if x[0].startswith('esq-') else '.webp'),'alt':x[1]}
                if len(x)>2: g['leg']=x[2]
                g.update(medida(g['f']))
                if not os.path.exists(R+'comum/obras/'+g['f']): erros.append('falta a imagem '+g['f'])
                fecha(); 
                if grupo is not None and not grupo['perguntas']: grupo['img']=g
                else: img=g
            elif l.startswith('%dados'):
                x=[s.strip() for s in l[6:].split('|')]; g={'titulo':x[0],'graf':x[1],'un':x[2] if len(x)>2 else '','cols':[],'linhas':[]}; fecha()
                if grupo is not None and not grupo['perguntas']: grupo['dados']=g
                else: dados=g
                alvo=g
            elif l.startswith(':'):
                x=[s.strip() for s in l[1:].split(';')]
                if not alvo['cols']: alvo['cols']=x
                else: alvo['linhas'].append([x[0]]+[ (float(v.replace(',','.')) if re.fullmatch(r'-?\d+([.,]\d+)?',v) else v) for v in x[1:]])
            elif l.startswith('T '): fecha(); grupo=None; m=re.match(r'T (\d) (.*)',l); g=novo('texto',m[1],m[2]); g['_t']=1; g['excerto']=''; g['perguntas']=[]; grupo=g
            elif l.startswith('>'): grupo['excerto']+=('\n' if grupo['excerto'] else '')+l[1:].strip()
            elif l[0] in '?VFE' and re.match(r'[?VFE] \d ',l):
                k=l[0]; it=novo({'?':'mc','V':'vf','F':'vf','E':'escrita'}[k],l[2],l[4:].strip().replace('\\n','\n'))
                if k=='?': it['_o']=[]
                elif k in 'VF': it['certa']=k=='V'
                else: it['modelo']=''; it['criterios']=[]; it['minimo']=2; it['linhas']=4 if it['nivel']<3 else 6
            elif l[0] in '+-' and l[1]==' ' and item.get('z'): a,b=l[2:].split(' | ',1); item['_o'].append([l[0]=='+',a.strip(),b.strip()])
            elif l[0] in '+-' and l[1]==' ': a,b=l[2:].split(' | ',1); item['_o'].append([l[0]=='+',a.strip(),b.strip()])
            elif l.startswith('K '): it=novo('codigo',l[2],l[4:].strip().replace('\\n','\n')); it.update(inicio='',testes=[],dica='',solucao='')
            elif l.startswith('i|'): item['inicio']+=l[2:]+'\n'
            elif l.startswith('s|'): item['solucao']+=l[2:]+'\n'
            elif l.startswith('o|'): item['saida']=item.get('saida','')+l[2:]+'\n'
            elif l.startswith('t| '): a,b=l[3:].split(' || '); item['testes'].append({'codigo':a.replace('\\n','\n'),'msg':b.strip()})
            elif l.startswith('d '): item['dica']=l[2:].strip()
            elif l.startswith('= '): item['explicacao']=l[2:].strip()
            elif l.startswith('m '): item['modelo']=l[2:].strip()
            elif l.startswith('c '): a,b=l[2:].split(' | ',1); item['criterios'].append({'ideia':a.strip(),'chaves':[s.strip() for s in b.split(',')],'peso':1})
            else: erros.append(f'{f}:{ln} não percebo: {l[:60]}')
        except Exception as e: erros.append(f'{f}:{ln} {type(e).__name__} {e}: {l[:70]}')
fecha()
for it in tot:
    it.pop('_t',None)
    if it['tipo']=='escrita' and len(it['criterios'])<2: erros.append(it['id']+' poucos critérios')
if erros: print('\n'.join(erros[:40]))
if USA: J['zonas']={f:{k:{q:ZONAS[f][k][q] for q in 'ocdl' if q in ZONAS[f][k]} for k in ZONAS[f] if k in ks} for f,ks in sorted(USA.items())}
if os.path.exists(AQUI+VER+'-explica-'+disc+'.txt'):   # explicações novas para perguntas já publicadas: id | texto ({} é a explicação que lá estava)
    TD={}
    for m in J['modulos']:
        for e in m['itens']: TD[e['id']]=e; TD.update({p['id']:p for p in e.get('perguntas') or []})
    for l in open(AQUI+VER+'-explica-'+disc+'.txt',encoding='utf8'):
        if not l.strip() or l.startswith('//'): continue
        k,x=[q.strip() for q in l.split(' | ',1)]
        if k not in TD: sys.exit('explicação para uma pergunta que não existe: '+k)
        TD[k]['explicacao']=x.replace('{}',(TD[k].get('explicacao') or '').strip().rstrip('.'))
if os.path.exists(AQUI+VER+'-refaz.json'):   # perguntas já publicadas que mudam de texto, com o mesmo id (o progresso guarda-se pelo id): {disciplina: {id: {campo: valor}}}
    TD={}
    for m in J['modulos']:
        for e in m['itens']: TD[e['id']]=e; TD.update({p['id']:p for p in e.get('perguntas') or []})
    for k,x in json.load(open(AQUI+VER+'-refaz.json',encoding='utf8')).get(disc,{}).items():
        if k not in TD: sys.exit('refazer uma pergunta que não existe: '+k)
        if 'opcoes' in x and not (len(x['opcoes'])==len(x['porque'])==len(set(x['opcoes'])) and x['porque'][x.get('certa',TD[k]['certa'])].startswith('Certo')): sys.exit('opções e porquês não batem certo: '+k)
        TD[k].update(x)
j=json.dumps(J,ensure_ascii=False,separators=(',',':'))
if os.path.exists(AQUI+VER+'-corrige.json'):   # emendas a textos já publicados: [[antes, depois], …] por disciplina
    for a,b in json.load(open(AQUI+VER+'-corrige.json',encoding='utf8')).get(disc,[]):
        if a not in j: print('emenda sem efeito (a explicação já foi reescrita?):',a[:70],file=sys.stderr); continue
        j=j.replace(a,b)
open(R+P,'w',encoding='utf8').write(j)
al=[e for m in J['modulos'] for e in m['itens']]; 
def fl(L):
    for e in L:
        if e['tipo']=='texto': yield from e['perguntas']
        else: yield e
mc=[e for e in fl(al) if e['tipo']=='mc' and not e.get('z')]; lg=sum(1 for e in mc if len(e['opcoes'][e['certa']])>max(len(o) for i,o in enumerate(e['opcoes']) if i!=e['certa'])); vf=[e for e in fl(al) if e['tipo']=='vf']
import collections
nv=collections.Counter(e['nivel'] for e in al)
print(f"{disc}: +{len(tot)} exercícios (+{sum(1 for _ in fl(tot))} perguntas); total {len(al)}; níveis {dict(nv)} difíceis {nv[3]/len(al):.0%}; certa mais comprida {lg}/{len(mc)}={lg/len(mc):.0%}; V {sum(e['certa'] for e in vf)}/{len(vf)}; {len(j)//1024} KB")
nc=[e for e in fl(tot) if e['tipo']=='mc' and not e.get('z')]; print('novas: certa mais comprida em',len(longas),'de',len(nc)); 
if os.environ.get('LONGAS'): [print(' ',*x) for x in sorted(longas,key=lambda x:-x[1])[:60]]
