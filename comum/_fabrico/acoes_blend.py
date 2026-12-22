# acoes_blend.py <acoes.json> <saida.blend> — o Nex montado para o Blender: uma armadura com um osso por peça e uma ação por animação.
# As ações vêm de acoes.mjs, que as tira de comum/nex3d.js. Assim a app, os clipes e o Blender mexem-se da mesma maneira.
import sys,json,math,time,unicodedata
import guardiao as g, escultor as E
from escultor import *
D=json.load(open(sys.argv[1])); SAI=sys.argv[2]; FPS=D['fps']; t0=time.time()
g.monta(0); [p.fecha() for p in Parte.T.values()]
cena=bpy.context.scene; EIX={p['n']:V(p['e']) for p in D['partes']}; PAI={p['n']:p['p'] for p in D['partes']}
nome=lambda n:n[:-2]+'.R' if n.endswith('_e') and n!='fx_e' else n[:-2]+'.L' if n.endswith('_d') and n!='boca_d' else n   # direita e esquerda do próprio Nex, para o Blender poder espelhar poses
# ---------------------------------------------------------------- armadura
ar=bpy.data.armatures.new('Nex_ossos'); A=bpy.data.objects.new('Nex',ar); ar.display_type='STICK'; A.show_in_front=True
col=bpy.data.collections.new('Nex · guardião'); cena.collection.children.link(col); col.objects.link(A)
bpy.context.view_layer.objects.active=A; A.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
FIM={'corpo':(0,0,.35),'tronco':(0,0,.55),'cabeca':(0,0,.60),'tanga':(0,-.05,-.30),'capa3':(0,.10,-.40),'coroa':(0,0,.30),'franja':(0,-.20,.05),'cabelo':(0,.30,.05),'escudo':(0,0,.25),'livro':(0,0,.20),'lapis':(0,0,.20)}
SEG={'braco':'ante','ante':'mao','coxa':'canela','canela':'pe','capa1':'capa2','capa2':'capa3','mao':'dedo2'}; SEG.update({f'dedo{i}':f'dedo{i}b' for i in range(5)})
B={}
rz=ar.edit_bones.new('raiz'); rz.head=(0,0,0); rz.tail=(0,-.45,0)
for p in D['partes']:
    n=p['n']; b=ar.edit_bones.new(nome(n)); B[n]=b.name; e=EIX[n]; b.head=e; lado=n[-2:] if n[-2:] in('_e','_d') and n not in('fx_e','boca_d') else ''; r=n[:-2] if lado else n; s=-1 if lado=='_e' else 1
    if SEG.get(r,'')+lado in EIX and r in SEG: f=EIX[SEG[r]+lado]
    elif r in FIM: f=e+V(FIM[r])
    elif r.startswith('dedo'): f=e+(e-EIX[r[:-1]+lado]).normalized()*.08
    elif r=='pe': f=e+V((0,-.32,-.10))
    elif r=='ombro': f=e+V((s*.22,0,.05))
    elif r in('olho','palp','palb','sobr'): f=e+V((0,-.14,0))
    else: f=e+V((0,-.12,0))
    if (f-e).length<.02: f=e+V((0,0,.1))
    b.tail=f
for p in D['partes']: ar.edit_bones[B[p['n']]].parent=ar.edit_bones[B[p['p']]] if p['p'] else ar.edit_bones['raiz']
bpy.ops.object.mode_set(mode='OBJECT')
GR={'Corpo':('THEME04',lambda r:r in('corpo','tronco','cabeca','tanga')),'Braços':('THEME03',lambda r:r in('ombro','braco','ante','mao')),'Dedos':('THEME10',lambda r:r.startswith('dedo')),'Pernas':('THEME09',lambda r:r in('coxa','canela','pe')),
 'Cara':('THEME06',lambda r:r in('olho','palp','palb','sobr','cora','lag','gota') or r.startswith('boca')),'Capa, cabelo e coroa':('THEME07',lambda r:r.startswith('capa') or r in('cabelo','franja','coroa')),'Símbolos e objetos':('THEME02',lambda r:r.startswith('fx_') or r in('escudo','livro','lapis'))}
bc=ar.collections.new('Raiz'); bc.assign(ar.bones['raiz']); ar.bones['raiz'].color.palette='THEME01'
for k,(cor,q) in GR.items():
    bc=ar.collections.new(k)
    for n,b in B.items():
        r=n[:-2] if '.' in b else n
        if q(r): bc.assign(ar.bones[b]); ar.bones[b].color.palette=cor
sem=[b.name for b in ar.bones if not b.collections]; print('ossos',len(ar.bones),'sem grupo',sem)
# ---------------------------------------------------------------- cada peça presa ao seu osso
for n,P in Parte.T.items():
    o=P.o; [c.objects.unlink(o) for c in list(o.users_collection)]; col.objects.link(o); b=ar.bones[B[n]]; o.parent=A; o.parent_type='BONE'; o.parent_bone=b.name; o.matrix_parent_inverse=(b.matrix_local@Matrix.Translation((0,b.length,0))).inverted(); o.name='Nex_'+B[n]; o.hide_select=True
for pb in A.pose.bones: pb.rotation_mode='QUATERNION'
# ---------------------------------------------------------------- ações
M4=lambda m:Matrix([[m[c*4+l] for c in range(4)] for l in range(4)])
R3={n:ar.bones[b].matrix_local.to_3x3().to_4x4() for n,b in B.items()}; Rr=ar.bones['raiz'].matrix_local.copy(); ID=(0,0,0,1,0,0,0,1,1,1); NADA=.0001
def pontos(vals,tol):
    """fica só com os pontos que fazem falta: entre eles a linha reta não se afasta mais do que tol"""
    n=len(vals); fica={0,n-1}; pilha=[(0,n-1)]
    while pilha:
        a,b=pilha.pop()
        if b-a<2: continue
        va,vb=vals[a],vals[b]; m=0; k=-1
        for i in range(a+1,b):
            d=abs(vals[i]-(va+(vb-va)*(i-a)/(b-a)))
            if d>m: m=d; k=i
        if m>tol: fica.add(k); pilha+=[(a,k),(k,b)]
    return sorted(fica)
def canais(lista,R):
    """matrizes -> 10 canais (3 de posição, 4 de rotação, 3 de escala)"""
    Ri=R.inverted(); C=[]; ant=None; pior=0
    for m in lista:
        if m==0 or abs(M4(m).determinant())<1e-5:
            q=(ant[:7] if ant else ID[:7])+(NADA,)*3; C.append(q); continue
        L=Ri@M4(m)@R; t,q,s=L.decompose(); pior=max(pior,max(abs(x) for r in (Matrix.LocRotScale(t,q,s)-L) for x in r))
        if ant and sum(a*b for a,b in zip(ant[3:7],q))<0: q=-q
        x=(*t,*q,*s); C.append(x); ant=x
    return C,pior
ERR={}; TUDO=[]; pior=0; mexe=set()
for a in D['acoes']:
    cs={}
    for n,b in B.items():
        c,e=canais(a['P'][n],R3[n]); e>1e-3 and ERR.setdefault(n,(a['k'],round(e,3))); pior=max(pior,e); cs[b]=c
        for i in range(10):
            if any(abs(x[i]-ID[i])>1e-5 for x in c): mexe.add((b,i//3 if i<3 else 1 if i<7 else 2))
    c,e=canais(a['T'],Rr); pior=max(pior,e); cs['raiz']=c; mexe|={('raiz',0),('raiz',1)}; TUDO.append((a,cs))
print(ERR); print('erro maior ao separar posição, rotação e escala',round(pior,5),'| canais que mexem',len(mexe))
TIPO=((0,3,'location',.0006),(3,7,'rotation_quaternion',.0009),(7,10,'scale',.003)); total=0
sa=lambda t:unicodedata.normalize('NFD',t).encode('ascii','ignore').decode()
for a,cs in TUDO:
    ac=bpy.data.actions.new(f"{sa(a['cat'])}_{a['k']}"); ac.use_fake_user=True; sl=ac.slots.new(id_type='OBJECT',name='Nex'); cb=ac.layers.new('Movimento').strips.new(type='KEYFRAME').channelbag(sl,ensure=True)
    ac.use_frame_range=True; ac.frame_start=1; ac.frame_end=a['n'] if a['l'] else a['n']+1; ac.use_cyclic=bool(a['l'])
    for b,c in cs.items():
        esc=[x[7]==NADA for x in c]; troca={i for i in range(len(c)-1) if esc[i]!=esc[i+1]}
        for t,(i0,i1,cam,tol) in enumerate(TIPO):
            if (b,t) not in mexe: continue
            for i in range(i0,i1):
                v=[x[i] for x in c]; q=sorted(set(pontos(v,tol))|troca|{k+1 for k in troca}); q=q if len(q)>2 or abs(v[q[0]]-v[-1])>tol*.2 else q[:1]
                f=cb.fcurves.new(f'pose.bones["{b}"].{cam}',index=i-i0,group_name=b); k=f.keyframe_points; k.add(len(q)); xy=[z for j in q for z in (j+1,v[j])]; k.foreach_set('co',xy)
                for kp,j in zip(k,q): kp.interpolation='CONSTANT' if j in troca else 'LINEAR'
                f.update(); total+=len(q)
print('ações',len(TUDO),'pontos',total,round(time.time()-t0),'s')
# ---------------------------------------------------------------- estúdio: câmara, luz e saída com fundo transparente
antes=set(bpy.data.objects); luzes(1080,64); lz=bpy.data.collections.new('Luz e câmara'); cena.collection.children.link(lz)
cam=bpy.data.cameras.new('Câmara'); cam.lens=92.4; co=bpy.data.objects.new('Câmara',cam); cena.collection.objects.link(co); co.location=(0,-12.6,3.5); co.rotation_euler=(V((0,0,1.98))-co.location).to_track_quat('-Z','Y').to_euler()
ca2=bpy.data.cameras.new('Câmara da cara'); ca2.lens=188; c2=bpy.data.objects.new('Câmara da cara',ca2); cena.collection.objects.link(c2); c2.location=(0,-12.6,3.5); c2.rotation_euler=(V((.03,0,2.95))-c2.location).to_track_quat('-Z','Y').to_euler(); cena.camera=co
nl=1
for o in set(bpy.data.objects)-antes:
    if o.name.startswith('l') and o.type=='LIGHT': o.name=f'Luz {nl}'; nl+=1
    [c.objects.unlink(o) for c in list(o.users_collection)]; lz.objects.link(o)
cena.render.fps=FPS; cena.render.filepath='//render/nex_'; A.rotation_euler=(0,0,math.radians(-14)); A.location=(0,0,0)
ini=bpy.data.actions['Cumprimentar_ola']; A.animation_data_create(); A.animation_data.action=ini; A.animation_data.action_slot=ini.slots[0]; cena.frame_start=1; cena.frame_end=int(ini.frame_end); cena.frame_set(1)
tx=bpy.data.texts.new('LEIA-ME'); tx.write('''O NEX, GUARDIÃO DA PRONEX

Escolher uma animação
1. Clica no Nex (a armadura chama-se "Nex").
2. Abre o editor Dope Sheet e muda o modo para Action Editor.
3. No menu com o nome da ação escolhe outra: Alegria_festeja, Ensinar_explica, Cara_pisca...
4. Muda o fim da linha do tempo para a duração da ação (está no painel lateral do Action Editor, tecla N, separador Action).

Juntar várias
No editor Nonlinear Animation: Add > Action. As ações que dizem Cyclic Animation repetem-se sem se notar.

Fazer poses tuas
Seleciona a armadura, entra em Pose Mode e roda os ossos. Cada osso tem uma cor por grupo (corpo, braços, dedos, pernas, cara, capa, símbolos).
.L e .R são a esquerda e a direita do Nex, por isso podes copiar uma pose e colá-la espelhada.
As bocas, as lágrimas, os símbolos, o escudo, o livro e o lápis estão escondidos com escala 0. Põe a escala a 1 para aparecerem.

Render
Já está em 1080 x 1080, 30 imagens por segundo e fundo transparente. Há duas câmaras: corpo inteiro e cara.
Cycles com a placa gráfica: Edit > Preferences > System > Cycles Render Devices.
''')
for w in bpy.data.worlds: w.name='Luz ambiente'
bpy.ops.outliner.orphans_purge(do_recursive=True) if hasattr(bpy.ops.outliner,'orphans_purge') else None
bpy.ops.wm.save_as_mainfile(filepath=SAI,compress=True); import os; print('gravado',round(os.path.getsize(SAI)/1e6,1),'MB',round(time.time()-t0),'s')
