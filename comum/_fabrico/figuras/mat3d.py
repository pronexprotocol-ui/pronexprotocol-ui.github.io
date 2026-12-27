# PRONEX · a figura de cada matéria em 3D de cor sólida, com luz de estúdio e sem traço a tinta (pedido do Kaizer, 27-12-2026: «quero-o exatamente como o 3D do vídeo»).
#   python3 mat3d.py [nomes]     → SAI/<nome>.png     python3 mat3d.py publica → comum/materias/
# As peças são as de mat2d.py; muda só a luz. Psicologia é o cérebro do vídeo de Estudar (pecas_cerebro.py), inteiro.
import sys, os, time
PX, AM, D = int(os.environ.get('PX', 900)), int(os.environ.get('AM', 40)), os.environ.get('SAI', '/home/claude/arte3/mat3d')
os.environ['SAI'] = D
if 'publica' in sys.argv:
    from PIL import Image; import glob; from solido import AQUI
    for f in sorted(glob.glob(D + '/*.png')):
        im = Image.open(f).convert('RGBA'); b = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox(); im = im.crop(b); l = int(max(im.size) * 1.03); q = Image.new('RGBA', (l, l)); q.paste(im, ((l - im.width) // 2, (l - im.height) // 2)); n = os.path.basename(f)[:-4]; q.resize((560, 560), Image.LANCZOS).save(f'{AQUI}/../../materias/{n}.webp', quality=88, method=6, alpha_quality=92); print(n)
    sys.exit()
import mat2d as M2; from solido import *; import solido; solido.SAI = D; os.makedirs(D, exist_ok=True)
def cerebro():
    import pecas_cerebro as C, bpy; from mathutils import Vector
    def mira(o, dist, alt, alvo=(0, 0, 0)): d = Vector((0, -1, alt)).normalized(); o.location = Vector(alvo) + d * dist; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    def camara(dist, alt, alvo=(0, 0, 0), foco=85): c = bpy.data.cameras.new('c'); c.lens = foco; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o; mira(o, dist, alt, alvo); return o
    q = C.cenario('cerebro', camara, mira); q(0, 26, 180); estudio(PX, AM); r = bpy.context.scene.render; r.resolution_y = int(PX * C.ALTO); r.filepath = D + '/psicologia.png'; bpy.ops.render.render(write_still=True)
for n in [a for a in sys.argv[1:] if a in M2.M] or list(M2.M):
    t = time.time()
    if n == 'psicologia': cerebro()
    else: limpa(); k = M2.M[n](); estudio(PX, AM); revela(n, **{a: v for a, v in k.items() if a in ('yaw', 'alt', 'zoom')})
    print('feito', n, round(time.time() - t, 1), flush=True)
