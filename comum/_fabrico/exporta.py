# PRONEX · passa um modelo do Blender para o formato lido por comum/cristal3d.js
# partes: cabeçalho JSON + triângulos (9 posições int16, paleta, acaso, sombra, liso) em base64
import sys,os,json,struct,base64; AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.environ.get('FAB') or AQUI); sys.path.insert(0,AQUI)
from base import *; import base
from mathutils.bvhtree import BVHTree
NOMES=list(PAL.keys())
def cor_de(m):
    b=m.node_tree.nodes.get('Principled BSDF'); c=b.inputs['Base Color'].default_value; return [round(x,4) for x in c[:3]]
def exporta(partes,sai,esc=8000,ao=40):
    bpy.context.view_layer.update(); T=[]; pals=[]; H=[]
    for nome,q in partes.items():
        a=len(T)
        for o in q['o']:
            me=o.data; M=o.matrix_world; N=M.to_3x3().inverted().transposed(); rn=me.attributes.get('rnd'); liso=1 if o.get('liso') else 0
            me.calc_loop_triangles()
            for t in me.loop_triangles:
                m=me.materials[t.material_index]; k=m.name.split('.')[0]
                if k.startswith('c_'): pk=k[2:]+('*' if m.node_tree.nodes.get('Principled BSDF') is None else '')
                else: pk=json.dumps(cor_de(m))
                pk=k[2:] if k.startswith('c_') else ('L'+k[2:] if k.startswith('l_') else pk)
                if pk not in pals: pals.append(pk)
                v=[M@me.vertices[i].co for i in t.vertices]; n=(N@t.normal).normalized()
                if (v[1]-v[0]).cross(v[2]-v[0]).length<1e-7: continue
                if (v[1]-v[0]).cross(v[2]-v[0]).dot(n)<0: v=[v[0],v[2],v[1]]
                T.append([v,n,pals.index(pk),rn.data[t.polygon_index].value if rn else .5,liso])
        H.append(dict(n=nome,a=a,c=len(T)-a,e=[round(x,3) for x in q['eixo']],p=q['pai']))
    # sombra própria: raios à volta de cada face, com o modelo em repouso
    vs=[tuple(p) for t in T for p in t[0]]; bv=BVHTree.FromPolygons(vs,[(i*3,i*3+1,i*3+2) for i in range(len(T))]); R=random.Random(3); b=bytearray()
    dirs=[]; 
    while len(dirs)<ao:
        d=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))); dirs.append(d.normalized())
    for v,n,p,r,l in T:
        c=(v[0]+v[1]+v[2])/3+n*.012; h=0; w=0
        for d in dirs:
            k=d.dot(n)
            if k<0: d=-d; k=-k
            w+=k; hit=bv.ray_cast(c,d,.9)
            if hit[0] is not None: h+=k*(1-hit[3]/.9)
        for q in v: b+=struct.pack('<3h',*[max(-32767,min(32767,round(x*esc))) for x in q])
        b+=bytes((p,int(r*255),int((1-h/w)*255),l))
    def pal(k):
        if k[0]=='[': return dict(u=json.loads(k))
        if k[0]=='L': return dict(u=[round(x,4) for x in hexc(PAL[k[1:]][2])[:3]],g=1)
        return dict(r=[[round(x,4) for x in hexc(c)[:3]] for c in PAL[k]],q=1 if k in QUENTES else 0)
    d=dict(esc=esc,partes=H,pal=[pal(k) for k in pals],t=base64.b64encode(bytes(b)).decode())
    open(sai,'w').write(json.dumps(d,separators=(',',':'))); print(os.path.basename(sai),len(T),'triângulos',os.path.getsize(sai)//1024,'KB')
if __name__=='__main__':
    q=sys.argv[1]; sai=sys.argv[2]
    if q=='nex':
        import nex; limpa(); nex.nex(); exporta(nex.PARTES,sai)
    else:
        import pecas
        for k in q.split(','):
            limpa(); base._mat.clear(); cfg=pecas.TUDO[k]() or {}; r=bpy.data.objects.new('r',None); bpy.context.collection.objects.link(r)
            bpy.context.view_layer.update(); vs=[o.matrix_world@v.co for o in PECAS for v in o.data.vertices]
            c=[(min(v[i] for v in vs)+max(v[i] for v in vs))/2 for i in range(3)]; e=2/max(max(v[i] for v in vs)-min(v[i] for v in vs) for i in range(3))
            r.scale=(e,)*3; r.location=[-x*e for x in c]
            for o in PECAS: o.parent=r
            exporta({'p':dict(o=PECAS,eixo=(0,0,0),pai=None)},os.path.join(sai,k+'.json'),esc=16000)
            print(k,cfg)
