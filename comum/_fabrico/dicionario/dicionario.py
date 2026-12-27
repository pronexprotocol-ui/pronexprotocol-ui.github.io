# PRONEX · dicionário inglês–português da app (pronex/disc/dic/). Fontes: Princeton WordNet 3.0 (definições), OpenWN-PT 1.4 (equivalentes em português, CC BY-SA) e wordfreq (que palavras são mais usadas).
# Correr:  FONTES=pasta python3 dicionario.py ../../../pronex_study/disc/dic      (FONTES tem «nd» com o WordNet do nltk, «wordnet» com os .exc e «omw-1.4/por»; pip install nltk wordfreq)
import nltk, json, re, os, sys
FONTES=os.environ.get('FONTES','.')
nltk.data.path.insert(0,os.path.join(FONTES,'nd'))
from nltk.corpus import wordnet as wn
from wordfreq import top_n_list, zipf_frequency as z
SAI=sys.argv[1]; os.makedirs(SAI,exist_ok=True)
MAU=re.compile(r'\b(slur|offensive|obscene|vulgar|disparag|ethnic|sexual|genital|penis|vagina|prostitut|copulat|intercourse|masturbat|excrement|feces|narcotic|nigger|heroin|cocaine|suicide|rape|semen|coitus|orgasm|erotic|breasts?|buttocks)\b',re.I)
FORA=set('fuck shit cunt bitch ass asshole whore slut dick cock pussy bastard nigger fag faggot tit tits boob boobs porn sex sexy rape raped piss crap damn arse wank twat bollocks jerk homo queer dyke spic kike chink negro retard anal cum'.split())
POS={'n':'n','v':'v','a':'a','s':'a','r':'r'}
PT={}
for l in open(os.path.join(FONTES,'omw-1.4/por/wn-data-por.tab'),encoding='utf8'):
    if l.startswith('#'): continue
    a=l.rstrip('\n').split('\t')
    if a[1].endswith('lemma'): PT.setdefault(a[0],[]).append(a[2])
# o OpenWN-PT está em português do Brasil: passa-se para português europeu
MAPA=dict(x.split('=') for x in '''ônibus=autocarro;trem=comboio;bonde=elétrico;caminhão=camião;caminhonete=carrinha;carona=boleia;pedágio=portagem;banheiro=casa de banho;celular=telemóvel;geladeira=frigorífico;esporte=desporto;esportes=desportos;esportivo=desportivo;esportista=desportista;time=equipa;equipe=equipa;usuário=utilizador;bebê=bebé;nenê=bebé;purê=puré;comitê=comité;canapê=canapé;caratê=karaté;judô=judo;metrô=metro;crochê=croché;sorvete=gelado;suco=sumo;fato=facto;contato=contacto;contatar=contactar;controle=controlo;registro=registo;registrar=registar;planejar=planear;planejamento=planeamento;umidade=humidade;úmido=húmido;anistia=amnistia;indenização=indemnização;indenizar=indemnizar;sutil=subtil;sutileza=subtileza;aterrissagem=aterragem;aterrissar=aterrar;decolar=descolar;decolagem=descolagem;aeromoça=hospedeira;gol=golo;goleiro=guarda-redes;torcedor=adepto;grampeador=agrafador;açougue=talho;açougueiro=homem do talho;xícara=chávena;mamadeira=biberão;sanduíche=sandes;abacaxi=ananás;maquiagem=maquilhagem;mouse=rato;deletar=eliminar;bilhão=mil milhões;trilhão=bilião;hormônio=hormona;maconha=canábis;polonês=polaco;canadense=canadiano;israelense=israelita;câncer=cancro;aids=sida;estrada de ferro=caminho de ferro;ferrovia=caminho de ferro;gerenciar=gerir;gerenciamento=gestão;parabenizar=felicitar;compartilhar=partilhar;encanador=canalizador;varal=estendal;fantasia=fantasia;pebolim=matraquilhos;garçom=empregado de mesa;garçonete=empregada de mesa;tênis=ténis;pinguela=ponte;dezesseis=dezasseis;dezessete=dezassete;dezenove=dezanove;quatorze=catorze;loira=loura;loiro=louro;ouro=ouro;cotidiano=quotidiano;concreto=concreto;seção=secção;recepção=receção;respectivo=respetivo;aspecto=aspeto;perspectiva=perspetiva;espectador=espetador;detectar=detetar;detector=detetor;concepção=conceção;percepção=perceção;decepção=deceção;ruptura=rutura;infecção=infeção;infeccioso=infecioso;excepcional=excecional;caráter=carácter;súdito=súbdito;estoque=stock;estresse=stress;filé=bife;isopor=esferovite;durex=fita-cola;zíper=fecho;calçadão=passeio;pedestre=peão;faixa de pedestres=passadeira;aluguel=aluguer;faxina=limpeza;faxineira=empregada de limpeza;cafona=piroso;enxergar=ver;assoalho=soalho;maiô=fato de banho;terno=fato;paletó=casaco;sobretudo=sobretudo;cardápio=ementa;vitrine=montra;eletrônica=eletrónica;xampu=champô;chofer=motorista;aquarela=aguarela;caqui=dióspiro;cadarço=atacador;caneca=caneca;policial=polícia;delegacia=esquadra;prefeito=presidente da câmara;prefeitura=câmara municipal;vereador=vereador;caçula=mais novo;trânsito=trânsito;moleque=rapaz;torcida=claque;ônus=ónus'''.split(';'))
MAU_PT=set('puta merda cu foder bunda caralho buceta boceta veado viado bicha piranha cagar mijar peidar trepar pica pau rola transar tesão teta tetas crioulo negão cocô bosta estuprar estupro sexo pênis pénis vagina ânus'.split())
def eu(x,p='n'):
    if not (x=='terno' and p!='n'): x=MAPA.get(x.lower(),x)
    x=re.sub(r'ô(?=[mn][aeiouáéíóú])','ó',x); x=re.sub(r'ê(?=[mn][aeiouáéíóú])','é',x); x=re.sub('Ô(?=[mn][aeiou])','Ó',x); return x
def pt(s):
    L=[]
    for x in PT.get('%08d-%s'%(s.offset(),'a' if s.pos()=='s' else s.pos()),[]):
        x=eu(x.replace('_',' '),s.pos())
        if not x or x[0].isupper() or len(x)>24 or len(x.split())>3 or x.lower() in MAU_PT or any(w in MAU_PT for w in x.lower().split()): continue
        if x not in L: L.append(x)
    L=[x for x in L if max(z(w,'pt') for w in x.split())>=2.2]
    L=[x for x in L if not (x.endswith('s') and x[:-1] in L)]
    L.sort(key=lambda x:-min(z(w,'pt') for w in x.split())); C=[x for x in L if len(x.split())<3]; return (C or L)[:3]
D={}
for w in top_n_list('en',26000):
    if not re.fullmatch(r"[a-z]{2,}",w) and w not in ('a','i') or w in FORA: continue
    S=[]
    for s in wn.synsets(w):
        lem=[l for l in s.lemmas() if l.name().lower()==w]
        if not lem or lem[0].name()[0].isupper(): continue     # só a própria palavra (as formas flexionadas resolvem-se na app) e nada de nomes próprios
        if MAU.search(s.definition()): continue
        S.append((lem[0].count(),s,lem[0]))
    if not S: continue
    tot=sum(c for c,_,_ in S) or 1; ordem={id(s):i for i,(_,s,_) in enumerate(S)}
    esc=sorted(S,key=lambda x:(-x[0],ordem[id(x[1])]))
    por=[]; vist={}
    for c,s,l in esc:
        p=POS[s.pos()]
        if len(por)>=4: break
        if vist.get(p,0)>=(3 if len(esc)<8 else 2): continue
        if c==0 and len(por)>=2 and tot>3: continue
        d=re.sub(r'\s*\([^)]*\)','',s.definition()).split(';')[0].strip()
        if len(d)<4: d=s.definition()
        if len(d)>130: d=d[:130].rsplit(' ',1)[0]+'…'
        ex=next((e for e in s.examples() if re.search(r'\b'+re.escape(w[:max(3,len(w)-1)]),e.lower()) and 12<len(e)<90 and not MAU.search(e)),'')
        por.append([p,d,ex,pt(s)]); vist[p]=vist.get(p,0)+1
    if por: D[w]=por
    if len(D)>=11000: break
LIG=[l.split('|') for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ligacao.txt'),encoding='utf8').read().strip().split('\n')]
for w,p,d,ex,t in LIG: D[w]=[[p,d,ex,t.split(', ')]]+[x for x in D.get(w,[]) if x[0] in 'nv'][:1]
ir={}
for f,p in (('verb.exc','v'),('noun.exc','n'),('adj.exc','a')):
    for l in open(os.path.join(FONTES,'wordnet',f)):
        a,*b=l.split()
        if b and b[0] in D and re.fullmatch('[a-z]+',a) and a not in D and z(a,'en')>2.6: ir[a]=b[0]
com=sum(1 for v in D.values() if any(x[3] for x in v)); print(len(D),'palavras,',com,'com português,',len(ir),'formas irregulares')
G={}
for w,v in D.items(): G.setdefault(w[0],{})[w]=v
T=0
for k,v in G.items():
    j=json.dumps(dict(sorted(v.items())),ensure_ascii=False,separators=(',',':')); T+=len(j.encode()); open(f'{SAI}/{k}.json','w').write(j)
rev={}
for w,v in D.items():
    for i,x in enumerate(v):
        for j,q in enumerate(x[3]):
            c=i*1.6+j*.4-z(w,'en')*.45; R=rev.setdefault(q,{}); R[w]=min(R.get(w,99),c)
rev={k:[w for w,_ in sorted(v.items(),key=lambda x:x[1])[:6]] for k,v in rev.items()}
rev={k:v for k,v in rev.items() if max(z(w,'pt') for w in k.split())>=2.6}
j=json.dumps(rev,ensure_ascii=False,separators=(',',':')); open(f'{SAI}/_pt.json','w').write(j); j2=json.dumps(ir,separators=(',',':')); open(f'{SAI}/_formas.json','w').write(j2)
print('total',T//1024,'KB; pt',len(rev),len(j.encode())//1024,'KB; formas',len(j2)//1024,'KB')
for w in ['run','light','book','although','environment','actually','school','get','fair','bank','happy','their','pretend','beautiful']: print(w,json.dumps(D.get(w),ensure_ascii=False)[:420])
