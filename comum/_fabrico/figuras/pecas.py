# As sequências 3D dos vídeos de apresentação: python3 pecas.py <qual> [passos...]   (N, PX, AM, SAI no ambiente; LINHAS=1 desenha só a malha; FOLGA=70 dá mais 70 px a cada lado, sem mudar a escala, para nada sair do quadro)
import sys, os
QUAL = sys.argv[1]; m = __import__('pecas_' + QUAL.split('-')[0]); globals().update({k: v for k, v in vars(m).items() if not k.startswith('__')})
N = int(os.environ.get('N', 48)); PX = int(os.environ.get('PX', 960)); AM = int(os.environ.get('AM', 24)); D = os.environ.get('SAI', '/home/claude/arte3') + '/' + QUAL + ('-linhas' if os.environ.get('LINHAS') else ''); os.makedirs(D, exist_ok=True)
import bpy, math, time
from mathutils import Vector
def camara(dist, alt, alvo=(0, 0, 0), foco=85):
    c = bpy.data.cameras.new('c'); c.lens = foco; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o; mira(o, dist, alt, alvo); return o
def mira(o, dist, alt, alvo=(0, 0, 0)): d = Vector((0, -1, alt)).normalized(); o.location = Vector(alvo) + d * dist; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
def linhas_so(c='#BFD4FF', esp=.0055):
    """troca cada peça pela sua malha de arestas, como se vê no programa antes de ter superfície"""
    mt = mat(c, luz=1.0)
    for o in list(bpy.data.objects):
        if o.type != 'MESH': continue
        for q in list(o.modifiers):
            if q.type in ('BEVEL', 'WEIGHTED_NORMAL', 'SUBSURF'): o.modifiers.remove(q)
        d = o.modifiers.new('d', 'DECIMATE'); d.decimate_type = 'DISSOLVE'; d.angle_limit = math.radians(3); w = o.modifiers.new('w', 'WIREFRAME'); w.thickness = esp / max(.2, abs(o.matrix_world.to_scale().x)); w.use_even_offset = False; w.use_replace = True
        o.data.materials.clear(); o.data.materials.append(mt)
so = [int(x) for x in sys.argv[2:]] or list(range(N)); T0 = time.time(); q = m.cenario(QUAL, camara, mira)
if os.environ.get('LINHAS'): bpy.context.view_layer.update(); linhas_so()
estudio(PX, AM); s = bpy.context.scene; s.render.resolution_y = int(PX * getattr(m, 'ALTO', .84)); s.render.film_transparent = True; FG = int(os.environ.get('FOLGA', 0)); s.camera.data.sensor_width *= (PX + 2 * FG) / PX; s.render.resolution_x += 2 * FG; s.render.resolution_y += 2 * FG; print('feito em', round(time.time() - T0, 1), 's', sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'), 'faces', flush=True)
for i in so:
    f = f'{D}/{i:03d}.png'
    if os.path.exists(f) and not os.environ.get('REFAZ'): continue
    t1 = time.time(); q(i / (N - 1), i, N); bpy.context.view_layer.update(); s.render.filepath = f; bpy.ops.render.render(write_still=True); print('quadro', i, round(time.time() - t1, 1), 's', flush=True)
