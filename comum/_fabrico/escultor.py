# PRONEX · ferramentas para esculpir personagens de cristal: materiais, penas, pedras, placas de armadura, frisos, madeixas,
# luz e câmara do estúdio, e a passagem para o formato lido por comum/cristal3d.js. A personagem está em guardiao.py.
import sys,os; AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.environ.get('FAB') or AQUI); sys.path.insert(0,AQUI)
from base import *; import base
from mathutils.bvhtree import BVHTree
V=Vector; R=random.Random(11)
LV=0   # 1 = versão leve, para a app (as mesmas formas com menos faces); muda-se com leve(1)
def leve(v):
    global LV
    LV=v
# ------------------------------------------------------------------ cores: raiz, meio, ponta, sombra, luz, lado
COR={
 'azul':('#0A2FC4','#1665F5','#3FB2FF','#071466','#A9E6FF','#6A34F0'),
 'fundo':('#081A86','#0E3FD0','#2C86FF','#050C4A','#7CC4FF','#5A25D8'),
 'ciano':('#0B78D8','#22B4F8','#86EDFF','#073A94','#E2FCFF','#6F5BFF'),
 'gelo':('#8FAEFF','#C6DBFF','#FFFFFF','#4458D0','#FFFFFF','#A487FF'),
 'violeta':('#1A2CB8','#5A35EA','#A98BFF','#150A66','#E6DBFF','#2FB6FF'),
 'noite':('#05082A','#0E1A66','#2B46C8','#03041A','#7E9BFF','#4A20B8'),
 'ouro':('#FFE28A','#FFB521','#E9780A','#7E3200','#FFF6CF','#FF7A1E'),
 'rosa':('#8A5CFF','#C08BFF','#F2C8FF','#3A1690','#FFFFFF','#FF7FCB'),
 'pele':('#C3CCFF','#DDE3FF','#F7F8FF','#8B90EA','#FFFFFF','#C9AEFF'),
 'cabelo':('#0A2AB4','#1470F6','#5FD0FF','#071060','#C4F1FF','#6A34F0'),
}
_m={}
def _no(nt):
    N=nt.nodes; L=nt.links
    def no(t,**k):
        n=N.new('ShaderNode'+t)
        for a,b in k.items():
            if a.startswith('i'): n.inputs[int(a[1:])].default_value=b
            else: setattr(n,a,b)
        return n
    def mix(f,a,b,modo='MIX'):
        x=no('Mix',data_type='RGBA',blend_type=modo)
        for s,i in ((f,0),(a,6),(b,7)):
            if hasattr(s,'links'): L.new(s,x.inputs[i])
            else: x.inputs[i].default_value=s
        return x.outputs[2]
    def faixa(s,a,b,c=0,d=1):
        x=no('MapRange',i1=a,i2=b,i3=c,i4=d); x.interpolation_type='SMOOTHSTEP'; L.new(s,x.inputs[0]); return x.outputs[0]
    return no,mix,faixa,L
def cristal(p,vidro=False,brilho=.07):
    k=(p,vidro,brilho)
    if k in _m: return _m[k]
    m=bpy.data.materials.new(p+('_v' if vidro else '')); m.use_nodes=True; nt=m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    no,mix,faixa,L=_no(nt); c=[hexc(x) for x in COR[p]]
    geo=no('NewGeometry'); at=no('Attribute',attribute_name='rnd'); g=no('Attribute',attribute_name='g')
    r=no('ValToRGB'); e=r.color_ramp.elements; e[0].color=c[0]; e[1].color=c[2]; x=e.new(.5); x.color=c[1]; L.new(g.outputs['Fac'],r.inputs[0]); cor=r.outputs[0]
    d=no('VectorMath',operation='DOT_PRODUCT',i1=V((-.42,-.45,.79)).normalized()); L.new(geo.outputs['Normal'],d.inputs[0])
    a=no('Math',operation='MULTIPLY_ADD',i1=.55); L.new(at.outputs['Fac'],a.inputs[0]); L.new(d.outputs['Value'],a.inputs[2]); s=a.outputs[0]
    cor=mix(faixa(s,-.45,.62,.95,0),cor,c[3]); cor=mix(faixa(s,.92,1.50,0,.55),cor,c[4])
    l=no('VectorMath',operation='DOT_PRODUCT',i1=V((.93,-.25,-.25)).normalized()); L.new(geo.outputs['Normal'],l.inputs[0]); cor=mix(faixa(l.outputs['Value'],.45,1,0,.65),cor,c[5])
    # arestas: a luz agarra-se onde o cristal foi talhado
    bv=no('Bevel',samples=4,i0=.012); q=no('VectorMath',operation='DOT_PRODUCT'); L.new(bv.outputs[0],q.inputs[0]); L.new(geo.outputs['Normal'],q.inputs[1]); ar=faixa(q.outputs['Value'],.995,.90,0,.62); cor=mix(ar,cor,c[4])
    lw=no('LayerWeight',i0=.32); cor=mix(faixa(lw.outputs['Facing'],.55,1,0,.42),cor,c[4])
    b=no('BsdfPrincipled'); L.new(cor,b.inputs['Base Color']); L.new(cor,b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=brilho+(.12 if p=='ouro' else .15 if p=='pele' else 0)
    b.inputs['Roughness'].default_value=.17; b.inputs['Coat Weight'].default_value=.7; b.inputs['Coat Roughness'].default_value=.06; b.inputs['IOR'].default_value=1.5
    if p=='ouro': b.inputs['Metallic'].default_value=.45; b.inputs['Roughness'].default_value=.24
    if vidro: b.inputs['Transmission Weight'].default_value=.55; b.inputs['Roughness'].default_value=.04; b.inputs['Emission Strength'].default_value=brilho+.14
    L.new(bv.outputs[0],b.inputs['Normal'])
    o=no('OutputMaterial'); L.new(b.outputs[0],o.inputs[0]); _m[k]=m; return m
def simples(nome,cor,emis=0,rug=.05,coat=1.0):
    if nome in _m: return _m[nome]
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; c=hexc(cor); b.inputs['Base Color'].default_value=c; b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emis; b.inputs['Roughness'].default_value=rug; b.inputs['Coat Weight'].default_value=coat; _m[nome]=m; return m
OLHAR={}
OPCIONAIS=set()   # peças escondidas em descanso (outras bocas, lágrimas, símbolos, objetos)
def iris(nome,c,olhar,cima):
    """olho de ave: pupila, íris com raios, anel escuro à volta"""
    m=bpy.data.materials.new(nome); m.use_nodes=True; nt=m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    no,mix,faixa,L=_no(nt); tc=no('TexCoord'); z=V(olhar).normalized(); x=V(cima).cross(z).normalized(); y=z.cross(x)
    sb=no('VectorMath',operation='SUBTRACT',i1=V(c)); L.new(tc.outputs['Object'],sb.inputs[0]); nm=no('VectorMath',operation='NORMALIZE'); L.new(sb.outputs[0],nm.inputs[0])
    D=[]
    for w in (x,y,z): q=no('VectorMath',operation='DOT_PRODUCT',i1=w); L.new(nm.outputs[0],q.inputs[0]); D.append(q.outputs['Value'])
    an=no('Math',operation='ARCTAN2'); L.new(D[1],an.inputs[0]); L.new(D[0],an.inputs[1]); ra=no('Math',operation='ARCCOSINE'); L.new(D[2],ra.inputs[0]); ra=ra.outputs[0]
    cb=no('CombineXYZ'); mu=no('Math',operation='MULTIPLY',i1=5.5); L.new(an.outputs[0],mu.inputs[0]); L.new(mu.outputs[0],cb.inputs[0]); m2=no('Math',operation='MULTIPLY',i1=1.5); L.new(ra,m2.inputs[0]); L.new(m2.outputs[0],cb.inputs[1])
    ns=no('TexNoise'); ns.inputs['Scale'].default_value=2.3; ns.inputs['Detail'].default_value=5; L.new(cb.outputs[0],ns.inputs['Vector'])
    r=no('ValToRGB'); e=r.color_ramp.elements; e[0].position=.20; e[0].color=hexc('#B8F7FF'); e[1].position=.52; e[1].color=hexc('#0B35C8')
    for p_,k in ((.30,'#38CCFF'),(.42,'#0F86FF')): t=e.new(p_); t.color=hexc(k)
    L.new(ra,r.inputs[0]); cor=mix(faixa(ns.outputs[0],.42,.66,0,.55),r.outputs[0],hexc('#0A3FD8')); cor=mix(faixa(D[1],.05,.42,0,.62),cor,hexc('#07197A'))
    cor=mix(faixa(ra,.205,.235,1,0),cor,hexc('#03041C')); cor=mix(faixa(ra,.475,.520,0,1),cor,hexc('#050A3C'))
    branco=mix(faixa(D[1],.12,.60,0,.70),hexc('#F3F6FF'),hexc('#7F8CE0')); cor=mix(faixa(ra,.545,.580,0,1),cor,branco)
    b=no('BsdfPrincipled'); L.new(cor,b.inputs['Base Color']); L.new(cor,b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.62; b.inputs['Roughness'].default_value=.10; b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.0; o=no('OutputMaterial'); L.new(b.outputs[0],o.inputs[0]); return m
# ------------------------------------------------------------------ malhas: cada parte junta tudo num só objeto
class Parte:
    T={}
    def __init__(s,nome,eixo=(0,0,0),pai=None): s.v=[]; s.g=[]; s.f=[]; s.m=[]; s.r=[]; s.l=[]; s.mats=[]; s.nome=nome; s.eixo=eixo; s.pai=pai; Parte.T[nome]=s
    def mete(s,vs,fs,m,g=.5,r=None,liso=False):
        a=len(s.v); s.v+=[tuple(x) for x in vs]; s.g+=list(g) if hasattr(g,'__len__') else [g]*len(vs)
        if m not in s.mats: s.mats.append(m)
        i=s.mats.index(m)
        for f in fs: s.f.append(tuple(a+k for k in f)); s.m.append(i); s.r.append(R.random() if r is None else r); s.l.append(liso)
    def fecha(s):
        me=bpy.data.meshes.new(s.nome); me.from_pydata(s.v,[],s.f); me.update(); o=bpy.data.objects.new(s.nome,me); bpy.context.collection.objects.link(o)
        for m in s.mats: me.materials.append(m)
        me.polygons.foreach_set('material_index',s.m); me.polygons.foreach_set('use_smooth',s.l)
        a=me.attributes.new('rnd','FLOAT','FACE'); a.data.foreach_set('value',s.r); a=me.attributes.new('g','FLOAT','POINT'); a.data.foreach_set('value',s.g); PECAS.append(o); s.o=o; return o
def casco(P,pts,m,g=None,sim=False,M=None,eixo=None):
    """casca convexa; g vem da posição ao longo de 'eixo' (a,b) quando é dado"""
    q=[V(a) for a in pts]
    if sim: q+=[V((-a.x,a.y,a.z)) for a in q if abs(a.x)>1e-4]
    if M is not None: q=[M@a for a in q]
    bm=bmesh.new(); [bm.verts.new(a) for a in q]
    r=bmesh.ops.convex_hull(bm,input=bm.verts); lixo=[x for x in set(r['geom_interior'])|set(r['geom_unused']) if isinstance(x,bmesh.types.BMVert)]
    if lixo: bmesh.ops.delete(bm,geom=lixo,context='VERTS')
    bmesh.ops.dissolve_limit(bm,angle_limit=.05,verts=bm.verts,edges=bm.edges); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.verts.index_update()
    vs=[v.co.copy() for v in bm.verts]; fs=[[v.index for v in f.verts] for f in bm.faces]; bm.free()
    if eixo: a,b=V(eixo[0]),V(eixo[1]); d=b-a; gs=[max(0,min(1,(v-a).dot(d)/d.length_squared)) for v in vs]
    else: gs=.5 if g is None else g
    P.mete(vs,fs,m,gs)
def base3(d,n):
    z=V(d).normalized(); n=V(n); n=(n-z*n.dot(z)).normalized(); return z,n,z.cross(n)
def pena(P,a,b,w,n,p,curva=.10,esp=.03,est=6,haste=None,corte=True,g0=0,g1=1,larg=.60):
    """pena talhada: haste ao meio, barbas de cada lado com cortes, ponta em bico. curva>0 levanta a ponta para fora."""
    if LV: est=4 if est>=7 else 3 if est>=4 else 2; haste=haste if est>=4 else None; corte=False
    a,b=V(a),V(b); L=(b-a).length; z,n,x=base3(b-a,n); T=[i/est for i in range(est+1)]; vs=[]; gs=[]; fs=[]
    ctr=lambda t:a+z*L*t+n*(curva*L*(t*t-.25*t))
    def lar(t): return w*(math.sin(math.pi*min(1,(t/larg)*.5))**.75 if t<larg else math.cos(math.pi*.5*((t-larg)/(1-larg))**1.35)) if t>0 else w*.22
    for i,t in enumerate(T[:-1]):
        c=ctr(t); l=max(lar(t),w*.16); k=(R.uniform(.80,1) if corte and 1<i<est else 1); q=(R.uniform(.80,1) if corte and 1<i<est else 1); e=esp*(1-.55*t)
        vs+=[c+n*e,c+x*l*k-z*L*.045*(k<.9)-n*e*.35,c-x*l*q-z*L*.045*(q<.9)-n*e*.35,c-n*e*.75]; gs+=[g0+(g1-g0)*t]*4
    vs.append(ctr(1)); gs.append(g1); tip=len(vs)-1
    for i in range(est-1):
        o=i*4; k=o+4; fs+=[(o,k,o+1),(k,k+1,o+1),(o,o+2,k),(k,o+2,k+2),(o+3,o+1,k+3),(k+3,o+1,k+1),(o+3,k+3,o+2),(k+3,k+2,o+2)]
    o=(est-1)*4; fs+=[(o,tip,o+1),(o,o+2,tip),(o+3,o+1,tip),(o+3,tip,o+2),(0,1,3,2)]
    if LV: fs=[f for f in fs if not any(k!=tip and k%4==3 for k in f)]
    P.mete(vs,fs,cristal(p),gs)
    if haste:
        hs=[]; hf=[]; N=est
        for t in T[:-1]:
            c=ctr(t*.95)+n*esp*(1-.55*t); q=w*.055*(1-.6*t); hs+=[c+x*q,c+n*q*1.7,c-x*q]
        hs.append(ctr(.97)+n*esp*.45)
        for i in range(N-1):
            o=i*3; hf+=[(o,o+1,o+4,o+3),(o+1,o+2,o+5,o+4)]
        o=(N-1)*3; hf+=[(o,o+1,len(hs)-1),(o+1,o+2,len(hs)-1)]; P.mete(hs,hf,cristal(haste),.9)
def loft(P,aneis,m,gs,ponta=None,fundo=True):
    n=len(aneis[0]); vs=[q for a in aneis for q in a]; g=[x for x in gs for _ in range(n)]; fs=[]
    for i in range(len(aneis)-1):
        for j in range(n):
            k=(j+1)%n; a,b,c,d=i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j; fs+=[(a,b,c),(a,c,d)] if (i+j)%2 else [(a,b,d),(b,c,d)]
    if ponta is not None:
        vs.append(V(ponta)); g.append(1); o=(len(aneis)-1)*n; fs+=[(o+j,o+(j+1)%n,len(vs)-1) for j in range(n)]
    if fundo: fs.append(tuple(reversed(range(n))))
    P.mete(vs,fs,m,g)
def anel(c,z,x,r,n=8,ach=1,gira=.5):
    z,x,y=base3(z,x); c=V(c); return [c+x*r*math.cos(2*math.pi*(j+gira)/n)*ach+y*r*math.sin(2*math.pi*(j+gira)/n) for j in range(n)]
def gemas(P,p,a,b,r,n=6,vidro=True,ombro=.72,cinta=.22,gira=0,torto=.18):
    """cristal de quartzo: base, corpo e ponta fora do centro"""
    a,b=V(a),V(b); d=b-a; z,x,y=base3(d,(.3,1,.2)); L=d.length; n=5 if LV and r<.1 else n; e=lambda t,q,s=0:[a+z*(L*t+(s*q*math.cos(2*math.pi*(j+gira)/n)))+(x*math.cos(2*math.pi*(j+gira)/n)+y*math.sin(2*math.pi*(j+gira)/n))*q for j in range(n)]
    loft(P,[e(-.02,r*.62),e(cinta,r),e(ombro,r*.86,torto*2)],cristal(p,vidro),[0,.35,.75],ponta=b+x*r*torto)
def brilhante(P,p,c,n,r,alt=1.0,engaste=True):
    """pedra lapidada: mesa, coroa e cintura, com engaste de ouro"""
    c=V(c); z,x,y=base3(n,(0,0,1) if abs(V(n).normalized().z)<.9 else (0,1,0)); a=lambda h,q,g=0,m=8:[c+z*h+(x*math.cos(2*math.pi*(j+g)/m)*alt+y*math.sin(2*math.pi*(j+g)/m))*q for j in range(m)]
    loft(P,[a(-r*.2,r*.8),a(r*.10,r),a(r*.34,r*.80,.5),a(r*.50,r*.50)],cristal(p,True,.34),[0,.3,.7,1]); k=len(P.v); P.mete(a(r*.50,r*.50),[tuple(range(8))],cristal(p,True,.34),1)
    if engaste and LV: loft(P,[a(-r*.28,r*1.02),a(r*.10,r*1.26),a(r*.02,r*.96)],cristal('ouro'),[0,.4,.6],fundo=False)
    elif engaste:
        A=[a(-r*.28,r*1.02),a(r*.10,r*1.26),a(r*.20,r*1.12),a(r*.02,r*.96)]; loft(P,A,cristal('ouro'),[0,.4,.2,.6],fundo=False)
        for j in range(4): q=2*math.pi*(j+.5)/4; w=c+(x*math.cos(q)*alt+y*math.sin(q))*r*.98+z*r*.22; casco(P,[w+z*r*.18,w-z*r*.12,w+x*r*.14,w-x*r*.14,w+y*r*.14,w-y*r*.14],cristal('ouro'))
def funde(elips,faces,voxel=.045,suave=6):
    """volumes juntos numa só pele; devolve (vértices, faces, bvh fino)"""
    bm=bmesh.new()
    for c,r,rot in elips:
        t=bmesh.new(); bmesh.ops.create_icosphere(t,subdivisions=3,radius=1); t.transform(Matrix.Translation(V(c))@Euler([math.radians(q) for q in rot]).to_matrix().to_4x4()@Matrix.Diagonal((*r,1))); me=bpy.data.meshes.new('x'); t.to_mesh(me); t.free(); bm.from_mesh(me); bpy.data.meshes.remove(me)
    me=bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(o)
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=voxel; q=o.modifiers.new('s','SMOOTH'); q.iterations=suave; q.factor=.5
    dg=bpy.context.evaluated_depsgraph_get(); fi=o.evaluated_get(dg).data; bv=BVHTree.FromPolygons([v.co.copy() for v in fi.vertices],[tuple(p.vertices) for p in fi.polygons]); n=len(fi.polygons)*2
    d=o.modifiers.new('d','DECIMATE'); d.ratio=min(1,faces*(.42 if LV else 1)/n); d.use_symmetry=True; d.symmetry_axis='X'; dg=bpy.context.evaluated_depsgraph_get(); me=o.evaluated_get(dg).data
    vs=[v.co.copy() for v in me.vertices]; fs=[tuple(p.vertices) for p in me.polygons]; ar=[p.area for p in me.polygons]; ce=[p.center.copy() for p in me.polygons]; bpy.data.objects.remove(o); return vs,fs,bv
def elo(a,b,ra,rb,n=7): a,b=V(a),V(b); return [(a.lerp(b,i/(n-1)),((ra+(rb-ra)*i/(n-1)),)*3,(0,0,0)) for i in range(n)]
def nrm(f,u,v,c):
    """normal de uma superfície f(u,v), virada para fora do ponto c"""
    e=1e-3; n=(f(u+e,v)-f(u-e,v)).cross(f(u,v+e)-f(u,v-e)).normalized(); return n if n.dot(f(u,v)-V(c))>=0 else -n
def friso(P,pts,r,cima=(0,0,1),cor='ouro',fechado=False,n=4,ach=1,gs=None):
    """debrum: um fio facetado que segue os pontos"""
    p=[V(q) for q in pts]; N=len(p); A=[]; G=[]
    for i in range(N+(1 if fechado else 0)):
        k=i%N; a=p[(k-1)%N] if fechado or k else p[0]; b=p[(k+1)%N] if fechado or k<N-1 else p[-1]; d=(b-a); up=V(cima) if not callable(cima) else V(cima(p[k])); up=up if abs(up.normalized().dot(d.normalized()))<.97 else V((.2,1,.1)); A.append(anel(p[k],d,up,r,3 if LV and n==4 else n,ach,.5)); G.append((.15+.5*(i%2)) if gs is None else gs[i%len(gs)])
    loft(P,A,cristal(cor),G,fundo=not fechado)
def placa(P,f,u0,u1,v0,v1,nu,nv,esp,cor,c,borda=0,lados='udlr',g=(0,1),corb='ouro',vidro=False,treme=.0,semente=1):
    """placa de armadura: um pedaço da superfície f(u,v) com espessura e debrum de ouro nos lados pedidos (u,d,l,r)"""
    if LV: nu=max(2,round(nu*.62)); nv=max(1,round(nv*.6))
    q=random.Random(semente); c_=c if callable(c) else (lambda u,v:c); vs=[]; gs=[]; W=nu+1; S=lambda i,j:(u0+(u1-u0)*i/nu,v0+(v1-v0)*j/nv)
    for j in range(nv+1):
        for i in range(W):
            u,v=S(i,j)
            if treme and 0<i<nu and 0<j<nv: u+=q.uniform(-1,1)*treme*(u1-u0)/nu; v+=q.uniform(-1,1)*treme*(v1-v0)/nv
            vs.append(f(u,v)); gs.append(g[0]+(g[1]-g[0])*j/nv)
    n0=len(vs); bd=[(i,0) for i in range(W)]+[(nu,j) for j in range(1,nv+1)]+[(i,nv) for i in range(nu-1,-1,-1)]+[(0,j) for j in range(nv-1,0,-1)]; fs=[]
    fora=nrm(f,*S(nu/2,nv/2),c_(*S(nu/2,nv/2))); a,b,d=vs[0],vs[1],vs[W]; inv=(b-a).cross(d-a).dot(fora)<0; t=(lambda x:tuple(reversed(x))) if inv else (lambda x:x)
    for j in range(nv):
        for i in range(nu): a,b,k,d=j*W+i,j*W+i+1,(j+1)*W+i+1,(j+1)*W+i; fs+=[t((a,b,k)),t((a,k,d))] if (i+j)%2 else [t((a,b,d)),t((b,k,d))]
    for i,j in bd: u,v=S(i,j); vs.append(vs[j*W+i]-nrm(f,min(max(u,min(u0,u1)+1e-3),max(u0,u1)-1e-3),min(max(v,min(v0,v1)+1e-3),max(v0,v1)-1e-3),c_(u,v))*esp); gs.append(gs[j*W+i]*.6)
    K=len(bd)
    for x in range(K): i,j=bd[x]; k,l=bd[(x+1)%K]; fs.append(t((j*W+i,n0+x,n0+(x+1)%K,l*W+k)))
    P.mete(vs,fs,cristal(cor,vidro),gs)
    if borda:
        m=lambda a,b:[f(*S(a[0]+(b[0]-a[0])*i/12,a[1]+(b[1]-a[1])*i/12)) for i in range(0,13,3 if LV else 1)] if not LV else [f(*S(a[0]+(b[0]-a[0])*i/4,a[1]+(b[1]-a[1])*i/4)) for i in range(5)]
        cb=lambda p:(p-V(c_(*S(nu/2,nv/2)))).normalized()
        if lados=='udlr': friso(P,m((0,0),(nu,0))+m((nu,0),(nu,nv))[1:]+m((nu,nv),(0,nv))[1:]+m((0,nv),(0,0))[1:-1],borda,cima=cb,cor=corb,fechado=True)
        else:
            for l,(a,b) in dict(d=((0,0),(nu,0)),u=((0,nv),(nu,nv)),l=((0,0),(0,nv)),r=((nu,0),(nu,nv))).items():
                if l in lados: friso(P,m(a,b),borda,cima=cb,cor=corb)
def tubo(a,b,frente,raio):
    """superfície à volta de um membro: u = ângulo (0 = frente), v = 0 em a, 1 em b"""
    a,b=V(a),V(b); z,f_,x=base3(b-a,frente); return lambda u,v:a+(b-a)*v+(f_*math.cos(u)+x*math.sin(u))*(raio(u,v) if callable(raio) else raio)
def madeixa(P,pts,w,fora,cor='cabelo',n=6,est=7,ach=.46,g0=0,g1=1,bico=.32):
    """madeixa de cabelo talhada: larga ao pé da raiz, em bico no fim, com aresta ao meio"""
    est=4 if LV else est; n=5 if LV else n; c=curva(pts,est+1); A=[]; G=[]
    for i in range(est):
        t=i/est; r=w*((.62+.38*t/bico) if t<bico else math.cos(math.pi/2*(t-bico)/(1-bico))**.8); d=c[i+1]-c[max(i-1,0)]; o=V(fora(c[i]) if callable(fora) else fora); A.append(anel(c[i],d,o,r,n,ach,0)); G.append(g0+(g1-g0)*t)
    loft(P,A,cristal(cor),G,ponta=c[-1])
def curva(P,n):
    """linha suave que passa pelos pontos (Catmull-Rom)"""
    P=[V(p) for p in P]; Q=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; o=[]
    for i in range(n):
        u=i/(n-1)*(len(P)-1); k=min(int(u),len(P)-2); t=u-k; a,b,c,d=Q[k:k+4]; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o
def garra(P,c,d,cima,comp,r,cai=1.0,p='unha'):
    """unha curva, com a barriga mais larga em cima"""
    c=V(c); z,u,x=base3(d,cima); A=[]; G=[]
    ng=3 if LV else 6
    for i in range(ng):
        t=i/ng; w=t*cai; q=c+z*comp*math.sin(w)/max(cai,1e-3)-u*comp*(1-math.cos(w))/max(cai,1e-3); dz=z*math.cos(w)-u*math.sin(w); A.append(anel(q,dz,u,r*(1-t)**.75*(1.12 if i==1 else 1),4 if LV else 6,1.15,0)); G.append(t)
    w=cai; loft(P,A,cristal(p),G,ponta=c+z*comp*math.sin(w)/cai-u*comp*(1-math.cos(w))/cai)
def dedo(P,c,d,cima,comp,r,dobra=.35,sobe=.35,unha=.20):
    """dedo de ave: três falanges com placa em cima e almofada em baixo"""
    c=V(c); z,u,x=base3(d,cima); ang=sobe; q=c
    for i,(l,k) in enumerate(((.40,1),(.34,.88),(.26,.78))):
        dz=(z*math.cos(ang)+u*math.sin(ang)).normalized(); un=(u*math.cos(ang)-z*math.sin(ang)).normalized(); e=q+dz*comp*l; rr=r*k
        if LV: loft(P,[anel(q-dz*rr*.2,dz,un,rr*.86,5,1,0),anel(q+dz*comp*l*.2,dz,un,rr*1.08,5,1,0),anel(e+dz*rr*.1,dz,un,rr*.80,5,1,0)],cristal('ouro'),[.2,.35,.7]); q=e; ang-=dobra*(1 if i else .8); continue
        loft(P,[anel(q-dz*rr*.25,dz,un,rr*.80,7,1,0),anel(q+dz*comp*l*.18,dz,un,rr*1.10,7,1,0),anel(q+dz*comp*l*.55,dz,un,rr*.86,7,1,0),anel(e-dz*comp*l*.08,dz,un,rr*.98,7,1,0),anel(e+dz*rr*.2,dz,un,rr*.6,7,1,0)],cristal('ouro'),[.2,.35,.55,.6,.75])
        s=q+un*rr*.80; casco(P,[s+dz*comp*l*.05+x*rr*.55,s+dz*comp*l*.05-x*rr*.55,s+dz*comp*l*.80+x*rr*.42,s+dz*comp*l*.80-x*rr*.42,s+un*rr*.42+dz*comp*l*.30,s+un*rr*.36+dz*comp*l*.62,s+dz*comp*l*.98+un*rr*.10],cristal('ouro'),.08)
        q=e; ang-=dobra*(1 if i else .8)
    garra(P,q-dz*r*.15,dz,un,unha,r*.62,cai=1.0)
def perna(P,a,b,ra,rb,frente,placas=8):
    a,b=V(a),V(b); d=b-a; z,f,x=base3(d,frente); L=d.length
    loft(P,[anel(a+d*t,d,f,r,9,1,0) for t,r in ((-.04,ra*.9),(.08,ra*1.06),(.32,ra*.86),(.62,(ra+rb)*.46),(.86,rb*1.0),(.97,rb*1.16),(1.05,rb*.8))],cristal('ouro'),[.2,.25,.45,.55,.5,.4,.6])
    for i in range(placas):
        t=.05+.90*i/placas; h=.90/placas*1.35; r=(ra+(rb-ra)*t)*(.98 if .2<t<.8 else 1.08); c=a+d*t+f*r*.62; e=a+d*(t+h)+f*r*.62
        casco(P,[c+x*r*.66,c-x*r*.66,e+x*r*.70,e-x*r*.70,c+f*r*.40,e+f*r*.56,e+x*r*.42+f*r*.42,e-x*r*.42+f*r*.42,c+x*r*.4+f*r*.28,c-x*r*.4+f*r*.28,e+z*L*.02+f*r*.36],cristal('ouro'),eixo=(c+f*r*.5,e+f*r*.5))
def manga(P,a,b,ra,rb,voltas,q,cores,comp,w,n0=(0,-1,0)):
    if LV: voltas=4; q=8; w*=1.4; comp*=1.2
    """penas à volta de um membro, em escama, da mais baixa para a mais alta"""
    a,b=V(a),V(b); d=b-a; z,x,y=base3(d,n0)
    for i in range(voltas-1,-1,-1):
        t=i/voltas; c=a+d*t; r=ra+(rb-ra)*t
        for j in range(q):
            w_=2*math.pi*(j+(i%2)*.5)/q; o=x*math.cos(w_)+y*math.sin(w_); l=comp*R.uniform(.9,1.1); pena(P,c+o*r*.92,c+o*(r+.05)+z*l,w,o,cores[min(len(cores)-1,int(t*len(cores)))],curva=.05,esp=.028,est=4)
def chao():
    """base de rocha e cristais, só para a fotografia"""
    P=Parte('chao'); vs,fs,_=funde([((0,.2,-.20),(1.75,1.35,.22),(0,0,0)),((-.9,.0,-.17),(.7,.7,.20),(0,0,0)),((.9,.1,-.17),(.8,.8,.20),(0,0,0)),((0,-.4,-.17),(.9,.6,.19),(0,0,0))],420,voxel=.07,suave=2); P.mete(vs,fs,cristal('noite',brilho=.05),[max(0,min(.6,.35+v.z*1.4)) for v in vs])
    q=random.Random(5)
    for i in range(34):
        w=q.uniform(0,6.28); r=q.uniform(1.02,1.55); c=V((math.cos(w)*r*1.10,.2+math.sin(w)*r*.82,-.12))
        if c.y<-.35 and abs(c.x)<.95 or (abs(c.x-.47)<.3 and c.y<.3): continue
        l=q.uniform(.16,.55)*(1.35 if c.y>.3 else .75); gemas(P,q.choice(('azul','violeta','ciano','fundo')),c,c+V((math.cos(w)*.35,math.sin(w)*.25,1))*l,l*.20)
def luzes(px,am,py=None):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=am; s.cycles.use_denoising=True; s.cycles.max_bounces=7; s.cycles.transmission_bounces=5; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
    s.render.resolution_x=px; s.render.resolution_y=py or px; s.render.film_transparent=True; s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.use_persistent_data=True
    w=s.world or bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=hexc('#3C48B0'); bg.inputs[1].default_value=.26
    def area(loc,cor,f,t,alvo=(0,0,1.8)):
        l=bpy.data.lights.new('l','AREA'); l.energy=f; l.color=hexc(cor)[:3]; l.size=t; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(V(alvo)-V(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
    area((-4.4,-6.4,7.4),'#F6F8FF',600,1.9); area((6.4,-1.6,3.4),'#8E5CFF',560,2.4); area((-6.2,1.6,3.0),'#38D0FF',480,2.4); area((1.0,6.2,6.6),'#BFD8FF',620,3.2); area((2.4,-7,.8),'#4E7BFF',60,3.0)
def foto2(nome,yaw,de,para,lente,px,py=None):
    r=bpy.data.objects.get('raiz') or bpy.data.objects.new('raiz',None)
    if r.name not in bpy.context.collection.objects: bpy.context.collection.objects.link(r)
    for o in PECAS: o.parent=r
    r.rotation_euler=(0,0,math.radians(yaw)); s=bpy.context.scene; cam=bpy.data.cameras.new('c'); cam.lens=lente; co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); s.camera=co; co.location=de; co.rotation_euler=(V(para)-V(de)).to_track_quat('-Z','Y').to_euler(); s.render.resolution_x=px; s.render.resolution_y=py or px; s.render.filepath=os.path.join(os.environ.get('SAI','estudos'),nome+'.png'); bpy.ops.render.render(write_still=True)
def matrizes(cam):
    """posição de cada parte (vem de PXNEX.pose, calculada em poses.mjs)"""
    import json; q=json.load(open(cam))
    for k,m in q['partes'].items():
        o=Parte.T[k].o
        if m is None: o.hide_render=True
        else: o.matrix_basis=Matrix([[m[c*4+l] for c in range(4)] for l in range(4)])
    return q
def exporta(sai,ao=40,esc=7000):
    import json,struct,base64
    from mathutils import bvhtree
    PAL=[k for k in COR]; EX={'brilho':3,'boca':3,'dente':3,'lingua':3}; pals=[dict(r=[[round(x,4) for x in hexc(c)[:3]] for c in COR[k]]) for k in PAL]; T=[]; H=[]; ix={}
    for P in Parte.T.values():
        a=len(T); viz={}; N=[]; Vv=[V(v) for v in P.v]
        for f in P.f:
            n=V((0,0,0)); c=Vv[f[0]]
            for i in range(1,len(f)-1): n+=(Vv[f[i]]-c).cross(Vv[f[i+1]]-c)
            N.append(n.normalized())
        for i,f in enumerate(P.f):
            for j in range(len(f)): viz.setdefault(tuple(sorted((f[j],f[(j+1)%len(f)]))),[]).append(i)
        for i,f in enumerate(P.f):
            m=P.mats[P.m[i]].name.split('.')[0]; vd=m.endswith('_v'); m=m[:-2] if vd else m
            if m.startswith('iris'): fl=2; p=0
            elif m in EX:
                if m=='brilho': continue
                c=[round(x,4) for x in P.mats[P.m[i]].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:3]]; k='u'+m
                if k not in ix: ix[k]=len(pals); pals.append(dict(r=[c]*6))
                p=ix[k]; fl=3
            else: p=PAL.index(m); fl=1 if vd else 0
            def viva(u,w):
                e=viz.get(tuple(sorted((u,w))))
                if e is None: return 0
                if len(e)<2: return 1
                return 1 if N[e[0]].dot(N[e[1]])<.965 else 0
            for q in range(1,len(f)-1):
                t=(f[0],f[q],f[q+1]); a_,b_,c_=(Vv[k] for k in t)
                if (b_-a_).cross(c_-a_).length<1e-7: continue
                es=(viva(t[1],t[2]) if True else 0)|((viva(t[2],t[0]) if q==len(f)-2 else 0)<<1)|((viva(t[0],t[1]) if q==1 else 0)<<2)
                T.append(((a_,b_,c_),N[i],p,P.r[i],fl,es,[P.g[k] for k in t]))
        h=dict(n=P.nome,a=a,c=len(T)-a,e=[round(x,3) for x in P.eixo],p=P.pai)
        if P.nome in OLHAR: h['o']=[[round(x,4) for x in v] for v in OLHAR[P.nome]]
        H.append(h)
    # peças que só aparecem em certos gestos não fazem sombra nas outras; as pálpebras nascem dentro da cabeça e não podem ficar escuras
    so=lambda n:n in OPCIONAIS or n[:4] in('palp','palb'); de=[h['n'] for h in H for _ in range(h['c'])]; vs=[tuple(p) for t,n in zip(T,de) if not so(n) for p in t[0]]; bv=bvhtree.BVHTree.FromPolygons(vs,[(i*3,i*3+1,i*3+2) for i in range(len(vs)//3)]); q=random.Random(3); dirs=[V((q.gauss(0,1),q.gauss(0,1),q.gauss(0,1))).normalized() for _ in range(ao)]; b=bytearray()
    for (v,n,p,r,fl,es,g),nome in zip(T,de):
        c=(v[0]+v[1]+v[2])/3+n*.016; h=0; w=1e-6
        for d in (() if nome[:4] in('palp','palb') or nome[:3]=='fx_' else dirs):
            k=d.dot(n)
            if k<0: d=-d; k=-k
            w+=k; x=bv.ray_cast(c,d,.7)
            if x[0] is not None: h+=k*(1-x[3]/.7)
        for x in v: b+=struct.pack('<3h',*[max(-32767,min(32767,round(y*esc))) for y in x])
        b+=bytes((p,int(r*255),int((1-h/w)*255),fl|es<<4)); b+=bytes(max(0,min(255,int(x*255))) for x in g)
    open(sai,'w').write(json.dumps(dict(v=2,esc=esc,partes=H,pal=pals,t=base64.b64encode(bytes(b)).decode()),separators=(',',':'))); print(os.path.basename(sai),len(T),'triângulos',os.path.getsize(sai)//1024,'KB',{h['n']:h['c'] for h in H})
