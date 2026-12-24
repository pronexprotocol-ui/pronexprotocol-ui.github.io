# A cena do início: um cubo que roda, se abre e fica um site. Uma imagem por passo; no site, é o arrastar que a faz andar.
import sys; sys.argv=['x']+sys.argv[1:]
from solido import *
N=int(os.environ.get('N',64)); PX=int(os.environ.get('PX',900)); AM=int(os.environ.get('AM',28)); so=[int(x) for x in sys.argv[1:]] or range(N)
S=lambda a,b,x: (lambda t: t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
def mola(a,b,x):
    t=max(0,min(1,(x-a)/(b-a))); return 0 if t==0 else 1 if t==1 else 2**(-9*t)*math.sin((t*7.2-.75)*2.0944)+1
L=lambda a,b,t: a+(b-a)*t
def mistura(h1,h2,t):
    a,b=cor(h1),cor(h2); return tuple(L(x,y,t) for x,y in zip(a,b))
def monta(t):
    limpa()
    r=S(0,.42,t); ab=S(.34,.60,t)     # roda; depois achata e alarga
    w,h,d=L(1.9,3.5,ab),L(1.9,2.6,ab),L(1.9,.34,ab)
    c=S(.36,.56,t); m=bpy.data.materials.new('c'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=mistura('menta','noite',c); b.inputs['Roughness'].default_value=.42; b.inputs['Coat Weight'].default_value=.25; b.inputs['Coat Roughness'].default_value=.18
    corpo=chapa(m,arred(w,h,L(.2,.28,ab)),d,bis=min(.12,d*.4))
    f=-d/2
    def pop(o,a,b): k=mola(a,b,t); o.scale=(max(.001,k),)*3; o.hide_render=k<.01; return o
    # as arestas e os pontos do cubo, que se recolhem quando ele se abre
    if ab<.98:
        k=1-S(.30,.44,t); g=.95
        v=[(x,y,z) for x in (-w/2,w/2) for y in (-d/2,d/2) for z in (-h/2,h/2)]
        if k>.02:
            for p in v:
                bola('branco',.13*k,p)
                for q in v:
                    if p<q and sum(abs(i-j)>.01 for i,j in zip(p,q))==1: tubo('noite',[p,q],.05*k,reto=True)
    P=[]
    a=chapa('branco',arred(3.2,1.86,.16),.08,loc=(0,f-.02,-.2),bis=.025); P.append(pop(a,.56,.70))
    for i,q in enumerate(('coral','sol','menta')): P.append(pop(bola(q,.09,(-1.44+i*.29,f-.03,1.02)),.58+i*.025,.72+i*.025))
    P.append(pop(caixa('azul',(3.0,.1,.24),(0,f-.1,.56),bis=.08),.64,.78)); 
    P.append(pop(chapa('sol',arred(1.36,1.12,.18),.2,loc=(-.78,f-.14,-.28),bis=.07),.68,.84))
    P.append(pop(bola('coral',.3,(-.78,f-.3,-.28)),.76,.92))
    P.append(pop(caixa('noite',(1.3,.12,.24),(.74,f-.1,.12),bis=.07),.72,.86)); P.append(pop(caixa('cinza',(1.3,.09,.13),(.74,f-.09,-.18),bis=.05),.75,.88)); P.append(pop(caixa('cinza',(.95,.09,.13),(.565,f-.09,-.4),bis=.05),.77,.90)); P.append(pop(chapa('coral',arred(.86,.32,.16),.16,loc=(.52,f-.12,-.78),bis=.06),.80,.96))
    yaw=L(-32,-32+180,r) if r<1 else 148; 
    # meia volta: a frente do site é a face que chega à frente
    ang=L(148,-20+180*1.0,S(.40,.95,t)); ang=yaw if t<.42 else L(148,160,S(.42,1,t))
    p=bpy.data.objects.new('raiz',None); bpy.context.collection.objects.link(p)
    for o in [o for o in bpy.data.objects if o.parent is None and o is not p and o.type in('MESH','EMPTY')]: o.parent=p
    p.rotation_euler=(math.radians(L(0,4,ab)),0,math.radians(ang-180)); p.location=(0,0,.10*math.sin(t*math.pi))
    cam=bpy.data.cameras.new('c'); cam.lens=85; co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); bpy.context.scene.camera=co
    alt=L(.5,.16,ab); dv=Vector((0,-1,alt)).normalized(); co.location=dv*L(10.7,8.7,ab); co.rotation_euler=(-dv).to_track_quat('-Z','Y').to_euler()
os.makedirs('cubo',exist_ok=True)
for i in so:
    monta(i/(N-1)); estudio(PX,AM); s=bpy.context.scene; s.render.resolution_y=int(PX*.84); s.render.filepath=f'{AQUI}/cubo/{i:03d}.png'; bpy.ops.render.render(write_still=True); print('quadro',i,flush=True)
