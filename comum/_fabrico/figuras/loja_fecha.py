# PRONEX · a padaria a fechar, sem saltos: em vez de desenhar cada instante inteiro, desenham-se as camadas verdadeiras (3D) e juntam-se a 60 por segundo.
#   python3 loja_fecha.py cidade|cidade-v   → SAI/<qual>/: aberta.png (luzes acesas), apagada.png, fechada.png, placa-NN.png (a placa a rodar), grade-NN.png (as réguas em 12 posições de uma régua), e zonas.json
#   A grade é um padrão que se repete: com 12 posições por régua, qualquer altura fica desenhada com a luz certa e o movimento é liso. Quem junta é loja_junta.py.
import sys, os, json, math, time
QUAL = sys.argv[1]; import bpy; from mathutils import Vector; from bpy_extras.object_utils import world_to_camera_view as W2C
import pecas_cidade as m, pecas_loja as LJ
from solido import *
PX = int(os.environ.get('PX', 1920)); AM = int(os.environ.get('AM', 16)); D = f"{os.environ.get('SAI', '/home/claude/arte3/camadas')}/{QUAL}"; os.makedirs(D, exist_ok=True); R = math.radians; N_PL, FASES, PASSO = 72, 12, .108
def mira(o, dist, alt, alvo=(0, 0, 0)): d = Vector((0, -1, alt)).normalized(); o.location = Vector(alvo) + d * dist; o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
def camara(dist, alt, alvo=(0, 0, 0), foco=85): c = bpy.data.cameras.new('c'); c.lens = foco; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o; mira(o, dist, alt, alvo); return o
q = m.cenario(QUAL, camara, mira); estudio(PX, AM); s = bpy.context.scene; r = s.render; r.resolution_y = int(PX * m.ALTO); r.film_transparent = True; r.use_persistent_data = True; q(0, 0, 24); P = LJ.PARTES; cam = s.camera; print('feito', flush=True)
def luz(a):
    for m_, e in ((P['lam'], 5), (P["dentro"], .92)): m_.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = a * e
    P['mont'].energy = 130 * a
def grade(z1, base=True):
    """z1: altura da régua de baixo; as outras sobem e enrolam na caixa"""
    for k, g in enumerate(P['grade']):
        z = z1 if k == 18 else z1 + .07 + (17 - k) * PASSO; v = z < 2.47 and (base or k != 18); g.location = (0, 0, min(z, 2.47))
        for o in g.children: o.hide_render = not v
def placa(a): P['placa'].rotation_euler = (0, 0, R(a))
def ponto(v, y=0): c = W2C(s, cam, P['raiz'].matrix_world @ Vector(v)); return [c.x, 1 - c.y]
def borda(pts, f=.012):
    r.use_border = True; r.use_crop_to_border = False; xs, ys = [p[0] for p in pts], [1 - p[1] for p in pts]; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = max(0, min(xs) - f), min(1, max(xs) + f), max(0, min(ys) - f), min(1, max(ys) + f); return [r.border_min_x, 1 - r.border_max_y, r.border_max_x, 1 - r.border_min_y]
def foto(n):
    f = f'{D}/{n}.png'
    if os.path.exists(f): return
    t = time.time(); bpy.context.view_layer.update(); r.filepath = f; bpy.ops.render.render(write_still=True); print(n, round(time.time() - t, 1), flush=True)
def curva(k):
    """a placa: arranca devagar, dá a volta e abana um pouco antes de parar"""
    k = max(0, min(1, k)); return 180 * (1 - math.exp(-5.2 * k) * math.cos(8.2 * k) * (1 - k) ** .6) if k < 1 else 180
bpy.context.view_layer.update(); F = -1.0; G4 = [ponto((x, F - .42, z)) for x, z in ((-2.21, .47), (.77, .47), (.77, 2.40), (-2.21, 2.40))]; P4 = [ponto((1.6 + a, F - .26 + b, z)) for a in (-.4, .4) for b in (-.4, .4) for z in (1.6, 2.04)]
zona = {'grade': G4, 'regua': PASSO, 'alto': [.52, 2.40], 'z0': .52}
luz(1); grade(2.6); placa(0); foto('aberta'); luz(0); placa(180); foto('apagada')
luz(1); zona['placa'] = borda(P4, .004)
for i in range(N_PL): placa(curva(i / (N_PL - 1))); foto(f'placa-{i:02d}')
luz(0); placa(180); zona['zg'] = borda(G4)
for f in range(FASES): grade(.52 - PASSO * f / FASES, base=False); foto(f'grade-{f:02d}')
grade(.52); foto('fechada'); json.dump(zona, open(f'{D}/zonas.json', 'w')); print('FEITO', flush=True)
