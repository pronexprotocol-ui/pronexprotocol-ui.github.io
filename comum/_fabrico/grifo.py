# PRONEX · Nex, a mascote: um grifo de cristal. Uso: grifo.py foto <px> <amostras> <planos> | exporta <leve|alto> <saida.json>
# Feito para mexer: cada parte tem o seu eixo (as mesmas partes em comum/nex3d.js).
# o grifo, com detalhe: plumagem em camadas com haste, olhos com íris, bico talhado, escamas, garras curvas e joias.
import sys,os; AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.environ.get('FAB') or AQUI); sys.path.insert(0,AQUI)
from base import *; import base
from mathutils.bvhtree import BVHTree
V=Vector; R=random.Random(11)
LV=0   # 1 = versão leve, para a app (as mesmas formas com menos faces)
# ------------------------------------------------------------------ cores: raiz, meio, ponta, sombra, luz, lado
COR={
 'azul':('#0A2FC4','#1665F5','#3FB2FF','#071466','#A9E6FF','#6A34F0'),
 'fundo':('#081A86','#0E3FD0','#2C86FF','#050C4A','#7CC4FF','#5A25D8'),
 'ciano':('#0B78D8','#22B4F8','#86EDFF','#073A94','#E2FCFF','#6F5BFF'),
 'gelo':('#8FAEFF','#C6DBFF','#FFFFFF','#4458D0','#FFFFFF','#A487FF'),
 'violeta':('#1A2CB8','#5A35EA','#A98BFF','#150A66','#E6DBFF','#2FB6FF'),
 'noite':('#05082A','#0E1A66','#2B46C8','#03041A','#7E9BFF','#4A20B8'),
 'ouro':('#FFE28A','#FFB521','#E9780A','#7E3200','#FFF6CF','#FF7A1E'),
 'bico':('#FFE79C','#FFB31C','#C24E06','#A03E00','#FFF8D8','#FF7A1E'),
 'unha':('#2A2F78','#121A56','#4C64D8','#05061E','#A9BCFF','#5A2AD0'),
 'rosa':('#8A5CFF','#C08BFF','#F2C8FF','#3A1690','#FFFFFF','#FF7FCB'),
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
    b=no('BsdfPrincipled'); L.new(cor,b.inputs['Base Color']); L.new(cor,b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=brilho+(.12 if p in('ouro','bico') else 0)
    b.inputs['Roughness'].default_value=.17; b.inputs['Coat Weight'].default_value=.7; b.inputs['Coat Roughness'].default_value=.06; b.inputs['IOR'].default_value=1.5
    if p=='ouro': b.inputs['Metallic'].default_value=.45; b.inputs['Roughness'].default_value=.24
    if vidro: b.inputs['Transmission Weight'].default_value=.55; b.inputs['Roughness'].default_value=.04; b.inputs['Emission Strength'].default_value=brilho+.14
    L.new(bv.outputs[0],b.inputs['Normal'])
    o=no('OutputMaterial'); L.new(b.outputs[0],o.inputs[0]); _m[k]=m; return m
def simples(nome,cor,emis=0,rug=.05,coat=1.0):
    if nome in _m: return _m[nome]
    m=bpy.data.materials.new(nome); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; c=hexc(cor); b.inputs['Base Color'].default_value=c; b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emis; b.inputs['Roughness'].default_value=rug; b.inputs['Coat Weight'].default_value=coat; _m[nome]=m; return m
OLHAR={}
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
    r=no('ValToRGB'); e=r.color_ramp.elements; e[0].position=.27; e[0].color=hexc('#FFF3A6'); e[1].position=.86; e[1].color=hexc('#B33C00')
    for p_,k in ((.42,'#FFC62A'),(.64,'#FF8E0C')): t=e.new(p_); t.color=hexc(k)
    L.new(ra,r.inputs[0]); cor=mix(faixa(ns.outputs[0],.42,.66,0,.62),r.outputs[0],hexc('#C44A00')); cor=mix(faixa(D[1],.10,.62,0,.55),cor,hexc('#7A2600'))
    cor=mix(faixa(ra,.235,.285,1,0),cor,hexc('#04051A')); cor=mix(faixa(ra,.80,.92,0,1),cor,hexc('#04051A'))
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
# ------------------------------------------------------------------ o grifo
def grifo():
    # 1. leão: garupa, coxas, patas de trás e cauda, com músculo e poucas penas
    C=Parte('corpo',(0,.3,.6))
    E=[((0,.60,.62),(.40,.42,.46),(0,0,0)),((0,.18,1.02),(.45,.44,.50),(0,0,0)),((0,-.10,1.30),(.50,.40,.46),(0,0,0)),((.44,-.04,1.34),(.20,.26,.30),(0,0,0)),((-.44,-.04,1.34),(.20,.26,.30),(0,0,0))]+elo((0,.02,1.62),(0,-.10,2.26),.41,.33)
    vs,fs,bv=funde(E,700); C.mete(vs,fs,cristal('fundo'),[max(0,min(1,.25+.35*v.z/1.6)) for v in vs])
    for s in (-1,1):
        L=Parte('perna_e' if s<0 else 'perna_d',(s*.4,.4,.6),'corpo'); X=lambda x,y,z:(s*x,y,z)
        vs,fs,_=funde([(X(.42,.46,.56),(.21,.36,.38),(10,0,0)),(X(.48,.16,.50),(.17,.20,.24),(0,0,0)),(X(.47,.56,.24),(.13,.20,.17),(0,0,0))]+elo(X(.48,.10,.40),X(.47,.02,.16),.125,.105,5)+[(X(.47,-.10,.12),(.155,.24,.105),(0,0,0))]+[(X(.47+k*.092,-.33+abs(k)*.022,.085),(.052,.095,.078),(0,0,0)) for k in (-1.5,-.5,.5,1.5)],520,voxel=.030,suave=3)
        L.mete(vs,fs,cristal('azul'),[max(0,min(1,.95-v.z*1.15)) for v in vs])
        for k in (-1.5,-.5,.5,1.5): garra(L,X(.47+k*.092,-.395+abs(k)*.022,.085),(0,-1,.05),(0,0,1),.12,.030,cai=1.1)
        for i in range(9): # tufos de pelo na coxa e no calcanhar
            t=i/8; pena(L,X(.60-.05*t,.30+.42*t,.92-.40*t),X(.66-.06*t,.46+.42*t,.62-.36*t),.075,(s,-.1,.2),'azul' if i%2 else 'fundo',est=4,curva=.08)
        for i in range(4): pena(L,X(.47+(i-1.5)*.06,.66,.34),X(.48+(i-1.5)*.10,.88,.12),.05,(0,1,.4),'ciano',est=3)
    K=Parte('cauda',(0,.9,.4),'corpo'); T=curva([(0,.86,.44),(.34,1.12,.24),(.86,1.06,.17),(1.32,.80,.34),(1.52,.60,.80)],22)
    loft(K,[anel(p,(T[min(i+1,21)]-T[max(i-1,0)]),(0,0,1),.115-.052*i/21+(.010 if i%3==0 else 0),8) for i,p in enumerate(T)],cristal('azul'),[.15+.6*i/21 for i in range(22)])
    f=T[-1]; dz=(T[-1]-T[-3]).normalized(); loft(K,[anel(f-dz*.02,dz,(0,0,1),.082,8),anel(f+dz*.02,dz,(0,0,1),.104,8),anel(f+dz*.07,dz,(0,0,1),.082,8)],cristal('ouro'),[.2,0,.5])
    for i in range(15):
        w=2.399*i; k=i/14; o=V((math.cos(w),-.55*abs(math.sin(w)) if i%3 else .5*math.sin(w),math.sin(w)*.35)); a=f+dz*.05; b=a+dz*(.86-.42*k)+o*(.10+.36*k); pena(K,a+o*.03,b,.10-.02*k,o+V((0,-.6,0)),('ciano','violeta','gelo')[i%3],est=5,curva=-.10,esp=.035)
    # 2. águia: plumagem do pescoço e do peito, presa à pele e em escama
    J=Parte('plumas',(0,.0,1.4),'corpo'); eixo=[(0,.02,.74),(0,.03,1.10),(0,.02,1.50),(0,-.02,1.90),(0,-.08,2.34)]; F=13 if LV else 20; P_=curva(eixo,F); gr=1.42 if LV else 1
    for i in range(F):
        c=P_[i]; tg=(P_[min(i+1,F-1)]-P_[max(i-1,0)]).normalized(); t=i/(F-1); q=int((26-8*t)/(1.36 if LV else 1))
        for j in range(q):
            an=2*math.pi*(j+(i%2)*.5)/q; o=V((math.sin(an),-math.cos(an),0)); o=(o-tg*o.dot(tg)).normalized(); h=bv.ray_cast(c+o*1.6,-o)
            if h[0] is None or h[1].z>.62: continue
            fr=-o.y; p,n=h[0],h[1]
            if t<.10 and fr<.2: continue
            fl=(-tg+V((0,0,-.25))); fl=(fl-n*fl.dot(n)).normalized(); l=(.30+.10*math.sin(t*3.1))*R.uniform(.88,1.12)*(1.12 if t>.55 else 1); l*=1.18 if LV else 1; w=(.076+.022*math.sin(t*3.1))*gr
            if fr>.30: cor='gelo' if t>.60 or (t<.22 and fr>.7) else ('ciano' if t>.36 else 'azul')
            elif fr>-.25: cor='ciano' if t>.72 else 'azul'
            else: cor='violeta' if (i+j)%5==0 else 'fundo'
            if cor=='gelo' and R.random()<.12: cor='ciano'
            pena(J,p-n*.012,p+fl*l+n*(.045+.03*(t>.5)),w,n,cor,est=5,curva=.10,esp=.030,haste='gelo' if cor in('azul','ciano') and fr>.2 and i%2==0 else None)
    # 3. patas da frente: braço com penas, antebraço de ouro com escamas, mão e quatro dedos
    for s_,l in ((-1,'e'),(1,'d')):
        X=lambda x,y,z:V((s_*x,y,z)); A=Parte('braco_'+l,(s_*.52,-.05,1.42),'corpo'); manga(A,X(.52,-.05,1.44),X(.585,-.19,.90),.215,.150,6,11,('azul','ciano','gelo'),.30,.078)
        N_=Parte('ante_'+l,(s_*.585,-.19,.96),'braco_'+l); perna(N_,X(.585,-.18,.96),X(.55,-.35,.20),.135,.098,(0,-1,.1),placas=5 if LV else 8)
        M_=Parte('mao_'+l,(s_*.55,-.355,.18),'ante_'+l); f=X(.55,-.37,.115); casco(M_,[f+V(q) for q in ((.10,.05,.07),(-.10,.05,.07),(.12,-.08,.02),(-.12,-.08,.02),(0,-.12,.06),(0,.10,.04),(.09,.08,-.05),(-.09,.08,-.05),(.10,-.09,-.05),(-.10,-.09,-.05),(0,-.02,.115))],cristal('ouro'),.4)
        brilhante(M_,'ciano',f+V((0,-.005,-.058)),(0,0,-1),.050,engaste=False)
        for i,(w,cp) in enumerate(((-.62,.36),(0,.42),(.62,.36))): d=V((math.sin(w)+s_*.06,-math.cos(w),0)); dedo(Parte('dedo%d_%s'%(i,l),tuple(f+d*.09),'mao_'+l),f+d*.08,d,(0,0,1),cp,.066,dobra=.30,sobe=.22,unha=.19)
        dedo(Parte('dedo3_'+l,tuple(f+V((0,.07,0))),'mao_'+l),f+V((0,.06,0)),(s_*.1,1,0),(0,0,1),.22,.058,dobra=.3,sobe=.2,unha=.15)
    # 4. asas
    for s in (-1,1):
        W=Parte('asa_e' if s<0 else 'asa_d',(s*.3,.34,1.52),'corpo'); W2=Parte('asap_e' if s<0 else 'asap_d',(s*.94,.62,2.24),'asa_e' if s<0 else 'asa_d'); de=lambda t:W if t<.50 else W2; X=lambda x,y,z:V((s*x,y,z)); O,Kn,Q=X(.30,.36,1.52),X(.94,.62,2.24),X(1.24,.66,2.94); nn=V((s*.25,-1,.10))
        br=curva([O,O.lerp(Kn,.5)+X(.02,0,-.03),Kn,Kn.lerp(Q,.5)+X(.04,0,.0),Q],14); an=[anel(p,(br[min(i+1,13)]-br[max(i-1,0)]),(0,1,0),.185-.125*(i/13)**.8+(.03 if i in(6,7) else 0),8) for i,p in enumerate(br)]; loft(W,an[:8:2 if LV else 1],cristal('azul'),[.2+.3*i/8 for i in range(len(an[:8:2 if LV else 1]))],ponta=br[7]+(br[7]-br[6])*.4); loft(W2,an[6::2 if LV else 1],cristal('azul'),[.4+.3*i/8 for i in range(len(an[6::2 if LV else 1]))],ponta=Q+X(.05,0,.10))
        def sitio(t):
            u=min(1,(.20+.80*t))*13; k=min(int(u),12); return br[k].lerp(br[k+1],u-k)
        def camada(N,cor,y,a0,a1,L0,L1,w,esp,haste,est,cv=.10,t0=0):
            if LV: N=round(N*.80)
            for j in range(N):
                t=t0+(1-t0)*j/(N-1); a=sitio(t); g=math.radians(a0+t*(a1-a0)); d=V((s*math.cos(g),.10-y*.5,math.sin(g))); l=(L0+(L1-L0)*t**.85)*R.uniform(.96,1.04); c=cor[j%len(cor)]
                pena(de(t),a+V((0,-y,0)),a+V((0,-y*.45,0))+d*l,w*(1.18 if LV else 1)*(1 if t<.85 else .92),nn+V((0,0,.12*R.uniform(-1,1))),c,est=est,curva=cv,esp=esp,haste=haste)
        camada(13,('violeta',),-.06,-80,68,.86,1.36,.128,.034,'gelo',8,-.06); camada(13,('azul',),.02,-76,63,.66,1.02,.118,.034,'ciano',7,-.04,.02)
        camada(13,('ciano',),.09,-72,58,.46,.70,.102,.034,'gelo',6,.02,.02); camada(14,('azul','ciano'),.145,-68,54,.30,.44,.082,.032,None,5,.06,.02); camada(16,('gelo','ciano'),.185,-64,50,.19,.27,.064,.030,None,4,.10,.02)
        for i in range(12): # ombro da asa: escamas pequenas a subir pelo braço
            t=i/11
            for k in ((0,) if LV else (-1,0,1)): p=sitio(t)+V((0,-.13+.05*t,0))+X(-.04,0,.05)*k*1.3; pena(de(t),p,p+X(-.10,-.02,-.13)*(1-.3*t),.050,nn,'azul' if (i+k)%2 else 'fundo',est=3,esp=.03)
        for k in range(3): gemas(W2,'ciano',Q+X(-.02+.05*k,-.03,.02-.05*k),Q+X(.02+.12*k,-.06,.34-.09*k),.048-.006*k)
    # 5. cabeça
    H=Matrix.Translation((0,-.18,2.44))@Matrix.Rotation(math.radians(4),4,'X')@Matrix.Scale(1.36,4); h=lambda x,y,z:H@V((x,y,z)); hn=lambda *v:(H.to_3x3()@V(v)).normalized()
    D=Parte('cabeca',tuple(h(0,.05,-.15)),'corpo')
    vs,fs,_=funde([((0,.02,.08),(.35,.36,.34),(0,0,0)),((0,-.15,.17),(.29,.23,.19),(0,0,0)),((.17,-.14,-.08),(.19,.21,.17),(0,0,0)),((-.17,-.14,-.08),(.19,.21,.17),(0,0,0)),((0,-.30,.03),(.17,.13,.16),(0,0,0)),((0,.10,-.16),(.27,.26,.18),(0,0,0))],900,voxel=.03,suave=4)
    D.mete([H@v for v in vs],fs,cristal('azul'),[max(0,min(1,.5+v.z)) for v in vs])
    ey={s:V((s*.232,-.268,.052)) for s in (-1,1)}; er=.122
    me=[(V(vs[a]),V(vs[b]),V(vs[c])) for f in fs for a,b,c in ((f[0],f[1],f[2]),)+(((f[0],f[2],f[3]),) if len(f)==4 else ())]; ar=[(b-a).cross(c-a).length for a,b,c in me]; pts=[]
    for _ in range(9000):
        a,b,c=R.choices(me,ar)[0]; u,v=R.random(),R.random(); u,v=(u,v) if u+v<1 else (1-u,1-v); p=a+(b-a)*u+(c-a)*v; n=(b-a).cross(c-a).normalized()
        if p.x<0: p.x=-p.x; n.x=-n.x
        if (p-ey[1]).length<er*1.30 or (p.y<-.30 and abs(p.x)<.165 and p.z<.22) or p.z<-.30 or p.x<.012: continue
        if all((p-q[0]).length>(.080 if LV else .052) for q in pts): pts.append((p,n))
    for p,n in pts:
        for s in (-1,1):
            q=V((p.x*s,p.y,p.z)); m=V((n.x*s,n.y,n.z)); fl=q-V((0,-.46,.06)); fl=fl.normalized()+V((0,.45,.10 if p.z>.1 else -.55)); fl=(fl-m*fl.dot(m)).normalized(); l=.135+.07*max(0,min(1,(p.y+.3)/.5))
            tras=(p-ey[1]); faixa_=p.x>.20 and abs(p.z-(.05+.32*(p.y+.27)))<.062 and p.y>-.2
            cor='noite' if faixa_ else 'gelo' if p.z<.0 and p.y<.10 else 'ciano' if (p.z<.04 or (p.x<.07 and p.z>.2)) else 'azul'
            pena(D,H@(q-m*.008),H@(q+fl*l*(1.25 if LV else 1)+m*.024),(.050+.012*(p.y>0))*(1.45 if LV else 1),H.to_3x3()@m,cor,est=4,curva=.10,esp=.022)
    # olhos, pálpebras e sobrancelhas
    for s in (-1,1):
        G=Parte('olho_e' if s<0 else 'olho_d',tuple(H@ey[s]),'cabeca'); c=H@ey[s]; r=er*1.36; ol=hn(s*.20+.10,-.97,.03); up=hn(0,0,1)
        t=bmesh.new(); bmesh.ops.create_icosphere(t,subdivisions=3 if LV else 5,radius=r); t.verts.index_update(); G.mete([v.co+c for v in t.verts],[[v.index for v in f.verts] for f in t.faces],iris('iris%d'%s,c,ol,up),liso=True); t.free(); OLHAR[G.nome]=(tuple(ol),tuple(up))
        z,y,x=base3(ol,up)
        for a,b,q in ((-.34*s*(1),.36,.034),(.26*s,-.26,.015)):   # brilhos
            k=(z+x*a*-1+y*b).normalized(); w=c+k*r*1.005; _,yy,xx=base3(k,up); G.mete([w-k*r*.003+(xx*math.cos(i*math.pi/6)+yy*math.sin(i*math.pi/6))*q for i in range(12)],[tuple(range(12))],simples('brilho','#FFFFFF',1.6))
        U=Parte('palp_e' if s<0 else 'palp_d',tuple(c),'cabeca'); U2=Parte('palb_e' if s<0 else 'palb_d',tuple(c),'cabeca'); Sb=Parte('sobr_e' if s<0 else 'sobr_d',tuple(h(s*.07,-.43,.17)),'cabeca')
        def capa(U,R0,pl,cor,g,n=14 if LV else 22,m_=4 if LV else 7):       # calota à volta do olho, cortada por um plano inclinado
            pl=pl.normalized(); z_,a_,b_=base3(pl,z); an=[]
            for i in range(m_): w=math.pi/2*(1-i/m_); an.append([c+(a_*math.cos(2*math.pi*j/n)*math.sin(w)+b_*math.sin(2*math.pi*j/n)*math.sin(w)+z_*math.cos(w))*R0 for j in range(n)])
            loft(U,an,cristal(cor),[g+.4*i/m_ for i in range(m_)],ponta=c+z_*R0,fundo=False)
            b=an[0]; loft(U,[[c+(q-c)*1.0 for q in b],[c+(q-c)*1.055+pl*.004 for q in b],[c+(q-c)*1.055-pl*.018 for q in b],[c+(q-c)*.99-pl*.020 for q in b]],cristal('noite'),[.2,.5,.3,.2],fundo=False)
        dn=hn(-s,0,0); capa(U,r*1.065,y*1.0-dn*(-.30)-z*.62,'azul',.3)
        capa(U2,r*1.055,-y*1.0-z*.62-dn*.10,'azul',.5)
        S=lambda x,y,z:h(s*x,y,z)
        for (a,b,w,cor,nm,k) in ((S(.052,-.455,.160),S(.480,-.10,.400),.108,'gelo',(s*.35,-.75,.62),.09),(S(.070,-.44,.185),S(.40,-.04,.46),.095,'ciano',(s*.25,-.6,.8),.07),(S(.09,-.40,.225),S(.31,.0,.47),.080,'azul',(s*.2,-.5,.9),.07),(S(.066,-.46,.128),S(.44,-.13,.295),.052,'noite',(s*.45,-.85,.25),.05)): pena(Sb,a,b,w,hn(*nm),cor,est=7,curva=k,esp=.050,haste='ciano' if cor=='gelo' else None,larg=.55)
        # penas compridas da face, a abrir para trás
        for i in range(6): t=i/5; pena(D,S(.33,-.06+.05*t,.02-.20*t),S(.45-.05*t,.36-.10*t,-.02-.40*t),.075,hn(s,-.35,.05),('ciano','gelo')[i%2],est=5,curva=.12,esp=.03,haste='gelo' if i%2==0 else None)
        # orelhas: folha curva, forro violeta, pelos e ponta escura
        Oh=Parte('orelha_e' if s<0 else 'orelha_d',tuple(S(.28,.14,.30)),'cabeca'); a,b=S(.29,.12,.24),S(.80,.16,.80); z,n,x=base3(b-a,hn(s*.30,-1,.10)); L=(b-a).length
        A1=[]; A2=[]
        for i in range(8):
            t=i/8; w=(.205*math.sin(math.pi*(.20+.80*t)**.8)+.012)*1.36*(.80+.2*(1-t)); c0=a+z*L*t+n*(-.06*math.sin(math.pi*t)); A1.append([c0+x*w,c0+x*w*.55-n*.085*(1-t*.6),c0-n*.115*(1-t*.6),c0-x*w*.55-n*.085*(1-t*.6),c0-x*w,c0-x*w*.80+n*.012,c0-x*w*.40-n*.035,c0-n*.050,c0+x*w*.40-n*.035,c0+x*w*.80+n*.012])
        loft(Oh,A1,cristal('azul'),[i/8 for i in range(8)],ponta=b)
        for i in range(5): t=(i+.5)/5; k=(i-2)*.05*1.36; pena(Oh,a+z*L*.10+x*k-n*.02,a+z*L*(.78-.12*abs(i-2))+x*k*1.2-n*.012,.050,n,'rosa',est=5,esp=.02,curva=.02)
        for i in range(5): k=(i-2)*.06; pena(Oh,a+x*k*1.2+n*.03,a+z*L*(.36-.05*abs(i-2))+x*k*2.0+n*.075,.036,n,'gelo',est=4,curva=.14,esp=.02)
        for i in range(3): pena(Oh,b-z*L*(.16+.03*i)+x*(i-1)*.02,b+z*(.10-.02*abs(i-1))+x*(i-1)*.04,.026,n,'noite',est=3)
    # bico
    Bk=Parte('bico',tuple(h(0,-.36,-.05)),'cabeca'); ST=[(-.315,.205,-.115,.158),(-.40,.205,-.105,.146),(-.485,.188,-.098,.124),(-.565,.150,-.096,.100),(-.635,.090,-.102,.077),(-.685,.012,-.122,.055),(-.708,-.074,-.160,.037),(-.710,-.158,-.206,.022)]; an=[]
    for y,t,b,w in ST:
        q=t-b; me=[(0,t),(w*.34,t-.05*q),(w*.72,t-.24*q),(w*.98,t-.52*q),(w,t-.78*q),(w*.86,b)]; an.append([h(x,y,z) for x,z in me]+[h(0,y+.012,b+.035)]+[h(-x,y,z) for x,z in reversed(me[1:])])
    loft(Bk,an,cristal('bico'),[0,.05,.14,.28,.44,.62,.80,.92],ponta=h(0,-.694,-.262))
    for s in (-1,1):
        casco(Bk,[h(s*x,y,z) for x,y,z in ((.082,-.452,.118),(.100,-.475,.088),(.098,-.505,.082),(.080,-.520,.100),(.068,-.490,.128),(.105,-.480,.105))],simples('narina','#1A0B2E',0,.3,.3))
        loft(Bk,[[h(s*x,y,z) for x,y,z in ((w*1.02,yy,b+.022+e),(w*1.07,yy,b+.008+e),(w*1.0,yy,b-.012+e),(w*.90,yy,b+e))] for (yy,_,b,w),e in zip(ST[:6],(.058,.030,.010,0,0,0))],cristal('bico'),[.5]*6,fundo=False)
    Bb=Parte('bico_b',tuple(h(0,-.34,-.14)),'cabeca'); an=[]
    for y,t,b,w in ((-.30,-.108,-.215,.135),(-.40,-.108,-.212,.118),(-.50,-.112,-.196,.088),(-.575,-.122,-.178,.054)): an.append([h(x,y,z) for x,z in ((w,t),(w*.86,(t+b)/2),(w*.42,b),(-w*.42,b),(-w*.86,(t+b)/2),(-w,t),(0,t-.022))])
    loft(Bb,an,cristal('bico'),[.35,.45,.6,.75],ponta=h(0,-.625,-.145)); casco(Bb,[h(x,y,z) for x,y,z in ((.06,-.34,-.118),(-.06,-.34,-.118),(.045,-.52,-.120),(-.045,-.52,-.120),(0,-.57,-.122),(0,-.42,-.090))],simples('lingua','#D8407C',.12,.35,.4))
    # crista: três cristais grandes, como na coroa, com lascas na base; diadema de ouro e pedras
    Cr=Parte('crista',tuple(h(0,-.10,.40)),'cabeca')
    gemas(Cr,'ciano',h(0,-.12,.36),h(0,.02,1.06),.150,gira=.5,ombro=.52,cinta=.20)
    for s in (-1,1):
        gemas(Cr,'gelo',h(s*.145,-.09,.36),h(s*.29,.05,.90),.115,gira=.3,ombro=.52); gemas(Cr,'violeta',h(s*.215,.0,.33),h(s*.40,.16,.70),.080,ombro=.55)
        gemas(Cr,'violeta',h(s*.080,-.20,.40),h(s*.118,-.18,.66),.050,cinta=.45,ombro=.55); gemas(Cr,'azul',h(s*.07,.06,.38),h(s*.12,.24,.82),.090)
    for i in range(0,18,3 if LV else 1): w=-1.45+2.9*i/17; a=h(.27*math.sin(w),-.02-.20*math.cos(w),.345+.05*math.cos(w)); gemas(Cr,('ciano','gelo','azul')[i%3],a,a+hn(math.sin(w)*.7,-.35*math.cos(w),1)*R.uniform(.10,.20),R.uniform(.022,.034))
    N=9 if LV else 17; ln=[]
    for i in range(N): w=-1.30+2.60*i/(N-1); ln.append((h(.315*math.sin(w),-.045-.315*math.cos(w)*.92,.330+.030*math.cos(w)-.075*max(0,math.cos(w)-.90)*10*.5),hn(math.sin(w),-math.cos(w),.35)))
    loft(Cr,[[p+n*.030+hn(0,.2,1)*.040,p+n*.042,p+n*.030-hn(0,.2,1)*.040,p-n*.03-hn(0,.2,1)*.03,p-n*.03+hn(0,.2,1)*.03] for p,n in ln],cristal('ouro'),[.15+.5*(i%2) for i in range(N)])
    p,n=ln[N//2]; brilhante(Cr,'violeta',p+n*.045-hn(0,.2,1)*.02,n,.092,1.28)
    for i in ((N//2-1,N//2+1) if LV else (N//2-3,N//2+3)): p,n=ln[i]; brilhante(Cr,'ciano',p+n*.040,n,.046)
    # 6. colar: arco de ouro com três pedras, pousado nas penas do peito
    Co=Parte('colar',(0,-.3,1.7),'corpo'); ln=[]; N=15 if LV else 23
    for i in range(N):
        w=-1.75+3.5*i/(N-1); z0=1.80-.30*max(0,math.cos(w))**1.5; o=V((math.sin(w),-math.cos(w),0)); q=bv.ray_cast(V((0,0,z0))+o*1.6,-o); ln.append((q[0]+o*.150,o))
    loft(Co,[[p+n*.030+V((0,0,.032)),p+n*.052,p+n*.030-V((0,0,.032)),p-n*.02-V((0,0,.03)),p-n*.02+V((0,0,.03))] for p,n in ln],cristal('ouro'),[.1+.55*(i%2) for i in range(N)])
    for i,r,c in ((N//2,.135,'ciano'),(N//2-(3 if LV else 4),.072,'violeta'),(N//2+(3 if LV else 4),.072,'violeta'),(N//2-(5 if LV else 7),.050,'gelo'),(N//2+(5 if LV else 7),.050,'gelo')): p,n=ln[i]; brilhante(Co,c,p+n*.055-V((0,0,.06 if i==N//2 else .02)),n+V((0,0,.12)),r,1.22 if i==N//2 else 1)
    p,n=ln[N//2]; gemas(Co,'ciano',p+n*.05-V((0,0,.21)),p+n*.06-V((0,0,.40)),.042)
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
    PAL=[k for k in COR]; EX={'brilho':3,'narina':3,'lingua':3}; pals=[dict(r=[[round(x,4) for x in hexc(c)[:3]] for c in COR[k]]) for k in PAL]; T=[]; H=[]; ix={}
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
    vs=[tuple(p) for t in T for p in t[0]]; bv=bvhtree.BVHTree.FromPolygons(vs,[(i*3,i*3+1,i*3+2) for i in range(len(T))]); q=random.Random(3); dirs=[V((q.gauss(0,1),q.gauss(0,1),q.gauss(0,1))).normalized() for _ in range(ao)]; b=bytearray()
    for v,n,p,r,fl,es,g in T:
        c=(v[0]+v[1]+v[2])/3+n*.016; h=w=0
        for d in dirs:
            k=d.dot(n)
            if k<0: d=-d; k=-k
            w+=k; x=bv.ray_cast(c,d,.7)
            if x[0] is not None: h+=k*(1-x[3]/.7)
        for x in v: b+=struct.pack('<3h',*[max(-32767,min(32767,round(y*esc))) for y in x])
        b+=bytes((p,int(r*255),int((1-h/w)*255),fl|es<<4)); b+=bytes(max(0,min(255,int(x*255))) for x in g)
    open(sai,'w').write(json.dumps(dict(v=2,esc=esc,partes=H,pal=pals,t=base64.b64encode(bytes(b)).decode()),separators=(',',':'))); print(os.path.basename(sai),len(T),'triângulos',os.path.getsize(sai)//1024,'KB',{h['n']:h['c'] for h in H})
def monta(leve=0,base_=0):
    global LV
    LV=leve; limpa(); _m.clear(); Parte.T.clear(); R.seed(11); grifo()
    if base_: chao()
if __name__=='__main__':
    import time; q=sys.argv[1]
    if q=='exporta': monta(1 if sys.argv[2]=='leve' else 0); exporta(sys.argv[3])
    else:
        # foto <px> <amostras> <nome:matrizes.json:de:para:lente,...>
        monta(0,'chao' in sys.argv[5:]); [p.fecha() for p in Parte.T.values()]; luzes(int(sys.argv[2]),int(sys.argv[3]))
        for x in sys.argv[4].split(','):
            t=time.time(); n,mt=x.split(':')[:2]
            for p in Parte.T.values(): p.o.hide_render=False; p.o.matrix_basis=Matrix()
            q=matrizes(mt) if mt else {}; foto2(n,0,q.get('de',(0,-13.6,3.3)),q.get('para',(0,0,1.92)),q.get('lente',92),int(sys.argv[2])); print(n,round(time.time()-t,1),'s')
