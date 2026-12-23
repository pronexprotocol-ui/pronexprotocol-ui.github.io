# PRONEX · junta todas as peças num só ficheiro do Blender, cada uma na sua coleção, em grelha, com a luz e a câmara usadas nas imagens.
# uso (Python com o módulo bpy 5.x):  python comum/_fabrico/gerar_blend.py PRONEX_pecas.blend
import sys,os; AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,AQUI)
from base import *; import base, pecas
limpa(); cena(600,90); S=bpy.context.scene; raiz=S.collection; C=7; P=4.2
luzes=bpy.data.collections.new('Luz e câmara'); raiz.children.link(luzes)
for o in list(bpy.data.objects):
    for c in list(o.users_collection): c.objects.unlink(o)
    luzes.objects.link(o)
for i,k in enumerate(pecas.TUDO):
    base.RND.seed(7); base.PECAS.clear(); cfg=pecas.TUDO[k]() or {}
    col=bpy.data.collections.new(k); raiz.children.link(col); r=bpy.data.objects.new(k,None); r.empty_display_size=.4; col.objects.link(r)
    for o in base.PECAS:
        for c in list(o.users_collection): c.objects.unlink(o)
        col.objects.link(o); o.parent=r; o.name=k+'_parte'
    r.rotation_euler=(math.radians(cfg.get('pitch',0)),0,math.radians(cfg.get('yaw',-24))); r.location=((i%C)*P,0,-(i//C)*P)
cam=bpy.data.cameras.new('Câmara'); cam.lens=85; co=bpy.data.objects.new('Câmara',cam); luzes.objects.link(co); S.camera=co
alvo=Vector(((C-1)*P/2,0,-((len(pecas.TUDO)-1)//C)*P/2)); d=Vector((0,-1,.12)).normalized(); co.location=alvo+d*82; co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
for o in luzes.objects:
    if o.type=='LIGHT': o.location=alvo+o.location*5; o.data.energy*=22; o.data.size*=5
S.render.resolution_x=1600; S.render.resolution_y=1600; S.cycles.samples=32
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(sys.argv[1]),compress=True); print('OK',len(pecas.TUDO),'peças')
if len(sys.argv)>2: S.render.filepath=os.path.abspath(sys.argv[2]); bpy.ops.render.render(write_still=True)
