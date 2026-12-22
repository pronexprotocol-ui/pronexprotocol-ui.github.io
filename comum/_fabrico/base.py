# PRONEX · peças 3D de cristal (Blender). Base: malhas, material facetado, luz e câmara iguais para todas.
import bpy, bmesh, math, random, os
SAI=os.environ.get('SAI') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'out')   # onde ficam as imagens
from mathutils import Vector, Matrix, Euler
def hexc(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((x/12.92) if x<=0.04045 else ((x+0.055)/1.055)**2.4) for x in c)+(1,)
# sombra, base, luz, brilho, cor lateral (a violeta do logótipo)
PAL={
 'prata':('#3C4A86','#8494CF','#C3CEF2','#F4F7FF','#7B6BE0'),
 'platina':('#0C5A66','#3AAEB8','#93E6E6','#E6FFFF','#5A7BFF'),
 'azul':('#06137A','#1450DC','#22A6F7','#A6F2FF','#8A3FFC'),
 'violeta':('#250C80','#5B34EA','#9B7CFF','#E3D8FF','#22C8FF'),
 'ciano':('#054A86','#0C94D6','#35D9FF','#D4FAFF','#6F4FF2'),
 'laranja':('#8E1500','#F0480C','#FF8A2E','#FFD79A','#E8246E'),
 'amarelo':('#A34E00','#FFA400','#FFD02E','#FFF1A8','#FF6A1F'),
 'rosa':('#6B0E52','#DB3A95','#FF82C6','#FFD8EE','#7B2CFF'),
 'verde':('#04483C','#0DA67B','#38E4B2','#CBFFEB','#1F7BFF'),
 'vermelho':('#6A0718','#D92338','#FF6673','#FFD0D2','#8A2BE2'),
 'dourado':('#7A3A00','#E08C0A','#FFC63A','#FFF0B0','#D2480E'),
 'bronze':('#4C1F0C','#A8562A','#DE9562','#FFDcc0','#7A2C5C'),
 'gelo':('#5264C8','#9FB2F5','#D3DEFF','#F6F9FF','#9B7CFF'),
 'noite':('#04061F','#0C1450','#1E2F9C','#5A78F0','#5A25C8'),
 'pele':('#7A3C2A','#D9906A','#F7C4A0','#FFE9D6','#B0508A'),
}
QUENTES={'amarelo','laranja','dourado','bronze','pele','vermelho','rosa','verde'}
_mat={}
def mat(p,emis=.30,rug=.16):
    if p in QUENTES: emis=max(emis,.30)+.30
    k=(p,emis,rug)
    if k in _mat: return _mat[k]
    m=bpy.data.materials.new('c_'+p); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links
    for n in list(N): N.remove(n)
    out=N.new('ShaderNodeOutputMaterial'); b=N.new('ShaderNodeBsdfPrincipled')
    geo=N.new('ShaderNodeNewGeometry'); at=N.new('ShaderNodeAttribute'); at.attribute_name='rnd'
    d=N.new('ShaderNodeVectorMath'); d.operation='DOT_PRODUCT'; d.inputs[1].default_value=Vector((-.42,-.40,.81)).normalized()
    L.new(geo.outputs['Normal'],d.inputs[0])
    mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; mr.inputs[2].default_value=1; L.new(d.outputs['Value'],mr.inputs[0])
    ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.30; L.new(at.outputs['Fac'],ad.inputs[0]); L.new(mr.outputs[0],ad.inputs[2])
    sb=N.new('ShaderNodeMath'); sb.operation='SUBTRACT'; sb.inputs[1].default_value=.15; L.new(ad.outputs[0],sb.inputs[0])
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; c=[hexc(x) for x in PAL[p]]
    e[0].position=.14; e[0].color=c[0]; e[1].position=1.0; e[1].color=c[3]
    x=e.new(.50); x.color=c[1]; x=e.new(.82); x.color=c[2]
    L.new(sb.outputs[0],r.inputs[0])
    # faces viradas à direita ganham a cor lateral
    s=N.new('ShaderNodeVectorMath'); s.operation='DOT_PRODUCT'; s.inputs[1].default_value=Vector((.93,-.28,-.22)).normalized(); L.new(geo.outputs['Normal'],s.inputs[0])
    sr=N.new('ShaderNodeMapRange'); sr.inputs[1].default_value=.55; sr.inputs[2].default_value=1; sr.inputs[4].default_value=.72; L.new(s.outputs['Value'],sr.inputs[0])
    mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(sr.outputs[0],mx.inputs[0]); L.new(r.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=c[4]
    col=mx.outputs[2]
    L.new(col,b.inputs['Base Color']); L.new(col,b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emis
    b.inputs['Roughness'].default_value=rug; b.inputs['Coat Weight'].default_value=.6; b.inputs['Coat Roughness'].default_value=.05; b.inputs['IOR'].default_value=1.55
    L.new(b.outputs[0],out.inputs[0]); _mat[k]=m; return m
def luz(p,forca=3.0):
    k=('luz',p,forca)
    if k in _mat: return _mat[k]
    m=bpy.data.materials.new('l_'+p); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; c=hexc(PAL[p][2]); b.inputs['Base Color'].default_value=c; b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=forca; _mat[k]=m; return m
RND=random.Random(7)
PECAS=[]
from mathutils.geometry import delaunay_2d_cdt, normal as _nrm
def estilhaca(bm,off,area):
    bm.normal_update()
    for f in [f for f in bm.faces if f.calc_area()>area]:
        A=f.calc_area(); n=f.normal.copy(); c=f.calc_center_median(); u=n.orthogonal().normalized(); w=n.cross(u)
        vs=list(f.verts); P=[Vector(((v.co-c).dot(u),(v.co-c).dot(w))) for v in vs]; k=max(1,min(9,int(A/.16)))
        x0,x1=min(p.x for p in P),max(p.x for p in P); y0,y1=min(p.y for p in P),max(p.y for p in P); I=[]; dm=math.sqrt(A/(k+1))*.62
        def dentro(q):
            r=False
            for i in range(len(P)):
                a,b=P[i],P[i-1]
                if (a.y>q.y)!=(b.y>q.y) and q.x<(b.x-a.x)*(q.y-a.y)/(b.y-a.y)+a.x: r=not r
            return r
        def dist(q):
            m=9
            for i in range(len(P)):
                a,b=P[i-1],P[i]; d=b-a; t=max(0,min(1,(q-a).dot(d)/max(d.length_squared,1e-9))); m=min(m,(q-(a+d*t)).length)
            return m
        for _ in range(160):
            if len(I)>=k: break
            q=Vector((RND.uniform(x0,x1),RND.uniform(y0,y1)))
            if dentro(q) and dist(q)>dm*.42 and all((q-i).length>dm for i in I): I.append(q)
        if not I: continue
        try: co,_,fs,ov,_,_=delaunay_2d_cdt(P+I,[],[list(range(len(P)))],1,1e-5)
        except Exception: continue
        if len(co)!=len(P)+len(I): continue
        novos=vs+[bm.verts.new(c+u*q.x+w*q.y+n*off*RND.uniform(.35,1.25)) for q in I]; mt=f.material_index; bm.faces.remove(f)
        for t in fs:
            try: bm.faces.new([novos[i] for i in t])
            except ValueError: pass
def fim(bm,p,loc=(0,0,0),rot=(0,0,0),esc=1,bis=0,seg=1,poke=.0,area=.05,material=None,emis=.30,rug=.16):
    """transforma o bmesh em objeto facetado: bisel, faces partidas a partir do centro e uma cor ao acaso por face"""
    if bis: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.is_manifold and e.calc_face_angle(0)>.35],offset=bis,segments=seg,profile=.5,affect='EDGES',clamp_overlap=True)
    if poke is not None: estilhaca(bm,poke,area)
    bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free()
    a=me.attributes.new('rnd','FLOAT','FACE')
    for i in range(len(me.polygons)): a.data[i].value=RND.random(); me.polygons[i].use_smooth=False
    o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o); me.materials.append(material or mat(p,emis,rug))
    o.location=loc; o.rotation_euler=Euler([math.radians(x) for x in rot]); o.scale=(esc,)*3 if not hasattr(esc,'__len__') else esc
    PECAS.append(o); return o
def caixa(p,s,loc=(0,0,0),rot=(0,0,0),bis=.06,poke=.02,topo=1.0,**k):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:
        t=topo if v.co.z>0 else 1
        v.co=Vector((v.co.x*s[0]*t,v.co.y*s[1]*t,v.co.z*s[2]))
    return fim(bm,p,loc,rot,bis=bis,poke=poke,**k)
def prisma(p,n,r1,r2,h,loc=(0,0,0),rot=(0,0,0),bis=.0,poke=.0,gira=0,**k):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r1,radius2=max(r2,1e-4),depth=h)
    if r2<=1e-4: bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-3)
    bmesh.ops.rotate(bm,verts=bm.verts,cent=(0,0,0),matrix=Matrix.Rotation(math.radians(gira),3,'Z'))
    return fim(bm,p,loc,rot,bis=bis,poke=poke,**k)
def torno(p,perfil,n=10,loc=(0,0,0),rot=(0,0,0),torce=0,**k):
    """perfil = [(raio,z)...] de baixo para cima; torce desencontra os anéis para dar facetas em losango"""
    bm=bmesh.new(); an=[]
    for i,(r,z) in enumerate(perfil):
        if r<1e-4: an.append([bm.verts.new((0,0,z))]); continue
        an.append([bm.verts.new((r*math.cos(2*math.pi*(j+torce*(i%2)*.5)/n),r*math.sin(2*math.pi*(j+torce*(i%2)*.5)/n),z)) for j in range(n)])
    for a,b in zip(an,an[1:]):
        for j in range(n):
            q=(j+1)%n
            if len(a)==1: bm.faces.new((a[0],b[q],b[j]))
            elif len(b)==1: bm.faces.new((a[j],a[q],b[0]))
            elif torce: 
                i=an.index(a)
                if i%2==0: bm.faces.new((a[j],a[q],b[j])); bm.faces.new((a[q],b[q],b[j]))
                else: bm.faces.new((a[j],a[q],b[q])); bm.faces.new((a[j],b[q],b[j]))
            else: bm.faces.new((a[j],a[q],b[q],b[j]))
    if len(an[0])>1: bm.faces.new(list(reversed(an[0])))
    if len(an[-1])>1: bm.faces.new(an[-1])
    return fim(bm,p,loc,rot,poke=k.pop('poke',None),**k)
def chapa(p,pts,h,loc=(0,0,0),rot=(0,0,0),bis=.08,poke=.03,**k):
    """polígono (x,z) com espessura h em y, chanfro largo como nas letras do logótipo"""
    bm=bmesh.new(); a=[bm.verts.new((x,-h/2,z)) for x,z in pts]; b=[bm.verts.new((x,h/2,z)) for x,z in pts]; n=len(pts)
    bm.faces.new(a); bm.faces.new(list(reversed(b)))
    for i in range(n): j=(i+1)%n; bm.faces.new((a[j],a[i],b[i],b[j]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return fim(bm,p,loc,rot,bis=bis,poke=poke,**k)
def gema(p,r,sub=1,jit=.0,loc=(0,0,0),rot=(0,0,0),esc=1,f=None,**k):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r)
    for v in bm.verts:
        if jit: v.co*=1+RND.uniform(-jit,jit)
        if f: v.co=Vector(f(v.co))
    return fim(bm,p,loc,rot,esc=esc,poke=None,**k)
def tubo(p,pts,r,n=6,loc=(0,0,0),rot=(0,0,0),fecha=False,raios=None,**k):
    bm=bmesh.new(); P=[Vector(x) for x in pts]; an=[]
    for i,c in enumerate(P):
        a=P[i-1] if (i or fecha) else c; b=P[(i+1)%len(P)] if (i<len(P)-1 or fecha) else c
        t=(b-a).normalized(); u=t.cross(Vector((0,1,0))); 
        if u.length<1e-3: u=t.cross(Vector((1,0,0)))
        u.normalize(); w=t.cross(u).normalized(); rr=raios[i] if raios else r
        an.append([bm.verts.new(c+u*rr*math.cos(2*math.pi*j/n)+w*rr*math.sin(2*math.pi*j/n)) for j in range(n)])
    par=list(zip(an,an[1:]))+([(an[-1],an[0])] if fecha else [])
    for a,b in par:
        for j in range(n): q=(j+1)%n; bm.faces.new((a[j],a[q],b[q],b[j]))
    if not fecha: bm.faces.new(list(reversed(an[0]))); bm.faces.new(an[-1])
    return fim(bm,p,loc,rot,poke=None,**k)
def letra(p,t,tam=1,h=.18,loc=(0,0,0),rot=(0,0,0),bis=.035,poke=.0,**k):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=tam; c.extrude=h/2; c.align_x='CENTER'; c.align_y='CENTER'; c.resolution_u=2
    try: c.font=FONTE
    except NameError: pass
    o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=o.evaluated_get(dg).to_mesh(); bm=bmesh.new(); bm.from_mesh(me); bpy.data.objects.remove(o)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.dissolve_limit(bm,angle_limit=.02,verts=bm.verts,edges=bm.edges)
    bmesh.ops.rotate(bm,verts=bm.verts,cent=(0,0,0),matrix=Matrix.Rotation(math.radians(90),3,'X'))
    return fim(bm,p,loc,rot,bis=bis,poke=poke,**k)
def limpa():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o,do_unlink=True)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
    PECAS.clear(); RND.seed(7)
def cena(px=640,am=64):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=am; s.cycles.use_denoising=True; s.cycles.max_bounces=5
    s.render.resolution_x=s.render.resolution_y=px; s.render.resolution_percentage=100; s.render.film_transparent=True
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=s.world or bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=hexc('#5A62B8'); bg.inputs[1].default_value=.40
    def area(loc,cor,f,t):
        l=bpy.data.lights.new('l','AREA'); l.energy=f; l.color=hexc(cor)[:3]; l.size=t; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
    area((-3.2,-4.2,5.2),'#FFFFFF',235,2.4); area((4.6,-1.4,1.2),'#9A66FF',150,2.2); area((-4.6,-.6,-1.2),'#7FDDFF',85,2.2); area((.5,4.2,4.2),'#D6E6FF',105,2.8)
def foto(nome,yaw=-24,pitch=0,zoom=1.0,px=640):
    """junta as peças, roda-as em conjunto, enquadra e renderiza"""
    p=bpy.data.objects.new('raiz',None); bpy.context.collection.objects.link(p)
    for o in PECAS: o.parent=p
    p.rotation_euler=(math.radians(pitch),0,math.radians(yaw)); bpy.context.view_layer.update()
    vs=[o.matrix_world@v.co for o in PECAS for v in o.data.vertices]
    cam=bpy.data.cameras.new('c'); cam.lens=85; co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); bpy.context.scene.camera=co
    dirv=Vector((0,-1,.34)).normalized(); q=(-dirv).to_track_quat('-Z','Y'); inv=q.to_matrix().inverted()
    c=(Vector([min(v[i] for v in vs) for i in range(3)])+Vector([max(v[i] for v in vs) for i in range(3)]))/2; t=math.tan(cam.angle/2)
    dist=8
    for _ in range(6):
        l=[inv@(v-(c+dirv*dist)) for v in vs]; xs=[a.x/-a.z for a in l]; ys=[a.y/-a.z for a in l]
        m=max((max(xs)-min(xs))/2,(max(ys)-min(ys))/2); mid=q.to_matrix()@Vector(((max(xs)+min(xs))/2*dist,(max(ys)+min(ys))/2*dist,0)); c+=mid; dist*=m/(t*.93/zoom)
    co.location=c+dirv*dist; co.rotation_euler=q.to_euler(); bpy.context.scene.render.filepath=os.path.join(SAI,nome+'.png'); bpy.context.scene.render.resolution_x=bpy.context.scene.render.resolution_y=px
    bpy.ops.render.render(write_still=True)
