# o comando a dar uma volta completa: 108 imagens (uma por cada 3,33 graus) para a peça que se arrasta na página de modelação 3D
from cena import *
N = int(os.environ.get('N', 108)); os.makedirs('gira', exist_ok=True)
for i in ([int(x) for x in sys.argv[1:]] or range(N)):
    limpa(); g = comando(0); g.rotation_euler = (R(-10), 0, R(-i * 360 / N - 24)); estudio(720, 36); 
    cam = bpy.data.cameras.new('c'); cam.lens = 85; co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); bpy.context.scene.camera = co; dv = Vector((0, -1, .3)).normalized(); co.location = dv * 10.9 + Vector((0, 0, -.28)); co.rotation_euler = (-dv).to_track_quat('-Z', 'Y').to_euler()
    s = bpy.context.scene; s.render.filepath = f'{AQUI}/gira/{i:03d}.png'; bpy.ops.render.render(write_still=True); print('volta', i, flush=True)
