# PRONEX · cena de abertura do site: as cinco partes da app (Início, Estudar, Trabalhos, Comunidade, Perfil) juntas na mesma base de cristal.
# uso: v/bin/python cena_juntos.py largura altura amostras
import sys,time,os; AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQUI)
from base import *; import base, pecas
W=int(sys.argv[1]); H=int(sys.argv[2]); AM=int(sys.argv[3])
limpa(); cena(W,AM); s=bpy.context.scene; s.render.resolution_x=W; s.render.resolution_y=H
def poe(nome,loc,esc=1,yaw=None,pitch=None,roll=0):
    a=len(PECAS); cfg=pecas.TUDO[nome]() or {}; r=bpy.data.objects.new('g_'+nome,None); bpy.context.collection.objects.link(r)
    for o in PECAS[a:]: o.parent=r
    r.rotation_euler=(math.radians(cfg.get('pitch',0) if pitch is None else pitch),math.radians(roll),math.radians(cfg.get('yaw',-24) if yaw is None else yaw)); r.scale=(esc,)*3; r.location=loc
# a base: três degraus de cristal, com a luz da marca na aresta
torno('noite',[(3.05,-.62),(3.75,-.30),(3.62,0)],14,torce=1,loc=(0,.2,-1.0),emis=.35)
torno('azul',[(3.20,-.02),(3.30,.12),(3.05,.26)],14,torce=1,loc=(0,.2,-1.0),emis=.32)
torno('noite',[(2.96,.24),(2.9,.32)],14,loc=(0,.2,-1.0),emis=.4)
poe('inicio',(0,.75,.66),1.42,yaw=-14,pitch=0)
poe('estudar',(-2.05,-1.15,-.42),.86,yaw=-22,pitch=6)
poe('trabalhos',(2.0,-1.05,.00),.80,yaw=-30,pitch=0)
poe('comunidade',(2.55,.35,2.55),.74)
poe('perfil',(-2.65,.35,2.25),.70,yaw=-12,pitch=4,roll=-6)
RND.seed(11)
for x,y,z,r,c in ((-1.25,-.2,3.35,.16,'ciano'),(1.05,.2,3.45,.12,'violeta'),(-3.55,-.3,.85,.15,'violeta'),(3.55,-.4,1.15,.17,'ciano'),(.25,-2.1,-.55,.17,'dourado'),(-.35,-2.35,-.62,.10,'ciano'),(.65,-2.45,-.62,.09,'rosa'),(3.75,-.2,2.0,.08,'rosa'),(-3.4,0,3.5,.10,'dourado')):
    gema(c,r,1,.05,loc=(x,y,z),esc=(1,.8,1.25),emis=.5)
bpy.context.view_layer.update()
vs=[o.matrix_world@v.co for o in PECAS for v in o.data.vertices]
cam=bpy.data.cameras.new('c'); cam.lens=85; co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); s.camera=co
dirv=Vector((0,-1,.36)).normalized(); q=(-dirv).to_track_quat('-Z','Y'); inv=q.to_matrix().inverted(); t=math.tan(cam.angle/2); th=t*H/W; c=Vector((0,0,1)); dist=24
for _ in range(8):
    l=[inv@(v-(c+dirv*dist)) for v in vs]; xs=[a.x/-a.z for a in l]; ys=[a.y/-a.z for a in l]
    m=max((max(xs)-min(xs))/2/t,(max(ys)-min(ys))/2/th); c+=q.to_matrix()@Vector(((max(xs)+min(xs))/2*dist,(max(ys)+min(ys))/2*dist,0)); dist*=m/.96
co.location=c+dirv*dist; co.rotation_euler=q.to_euler()
# a cena é maior do que uma peça: as luzes afastam-se na mesma medida
for o in bpy.data.objects:
    if o.type=='LIGHT': o.location=o.location*2.6+Vector((0,0,.8)); o.data.energy*=5.4; o.data.size*=2.2
s.render.filepath=os.path.join(SAI,'_juntos_%d.png'%W); t0=time.time(); bpy.ops.render.render(write_still=True); print('OK juntos',round(time.time()-t0,1))
