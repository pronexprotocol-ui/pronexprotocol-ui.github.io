# PRONEX · as figuras do cérebro em que se toca (9.9). O cérebro é o do BodyParts3D (Universidade de Tóquio, CC BY 4.0): anatomia verdadeira, com as cores e a luz de estúdio da PRONEX.
#   BP3D=pasta-com-os-stl python3 anatomia.py lobos areas dentro cima      PX (tamanho) · AM (amostras) · SAI (pasta)
# De cada figura saem a imagem e, com a mesma câmara, um mapa de cores chapadas de onde se tiram os contornos das zonas (zonas.py).
import os, sys, json, math, time, re
import numpy as np
os.environ.setdefault('SAI', '/home/claude/anat')
from solido import *
BP = os.environ.get('BP3D', '/home/claude/bp/r/assets/BodyParts3D_data/stl') + '/'
PX, AM = int(os.environ.get('PX', 1200)), int(os.environ.get('AM', 48))
C0 = np.array([0, -88, 1562.]); ESC = 1 / 40   # milímetros → unidades; à frente é −y, a esquerda da pessoa é +x
def malha(i, corte=None):
    raw = np.fromfile(BP + i + '.stl', dtype=np.uint8); n = int(np.frombuffer(raw[80:84].tobytes(), '<u4')[0])
    v = np.frombuffer(raw[84:84 + 50 * n].tobytes(), dtype=np.dtype([('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]))['v'].reshape(-1, 3)
    q, inv = np.unique(np.round(v, 3), axis=0, return_inverse=True); f = inv.reshape(-1, 3); f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    me = bpy.data.meshes.new(i); me.from_pydata(((q - C0) * ESC).tolist(), [], f.tolist()); me.validate(); return me
def peca(i, c, zona=None, corte=(), alisa=4, **k):
    """i: malhas; corte: planos (ponto, normal) que tiram o que está do lado da normal, com a face do corte lisa; zona: nome no mapa"""
    S = []
    for j in i.split():
        bm = bmesh.new(); bm.from_mesh(malha(j))
        for _ in range(alisa): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        for f in bm.faces: f.smooth = True
        for co, no in corte:
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True); r = bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
            for f in r['faces']: f.smooth = False
            for e in bm.edges:
                if len(e.link_faces) == 2 and e.link_faces[0].smooth != e.link_faces[1].smooth: e.smooth = False
        o = poe(bm, c, liso=False, **k); o['zona'] = zona or ''; S.append(o)
    return S
def mancha(m, base, tinta, centro, raios, emissao=False):
    """material que muda de cor dentro de um ovo de centro e raios dados, em milímetros: a fronteira fica redonda e lisa"""
    n = m.node_tree; k = n.nodes.new; g = k('ShaderNodeNewGeometry'); a = k('ShaderNodeVectorMath'); a.operation = 'SUBTRACT'; a.inputs[1].default_value = tuple((np.array(centro) - C0) * ESC); b = k('ShaderNodeVectorMath'); b.operation = 'DIVIDE'; b.inputs[1].default_value = tuple(r * ESC for r in raios)
    l = k('ShaderNodeVectorMath'); l.operation = 'LENGTH'; c = k('ShaderNodeMath'); c.operation = 'LESS_THAN'; c.inputs[1].default_value = 1; x = k('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs['A'].default_value = base; x.inputs['B'].default_value = tinta
    n.links.new(g.outputs['Position'], a.inputs[0]); n.links.new(a.outputs[0], b.inputs[0]); n.links.new(b.outputs[0], l.inputs[0]); n.links.new(l.outputs['Value'], c.inputs[0]); n.links.new(c.outputs[0], x.inputs['Factor']); return x.outputs['Result']
def pinta(o, tinta, zona, centro, raios):
    m = o.data.materials[0].copy(); base = tuple(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value); m.node_tree.links.new(mancha(m, base, cor(tinta), centro, raios), m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); o.data.materials.clear(); o.data.materials.append(m); o['mancha'] = json.dumps([zona, centro, raios])
E_ = dict(sfg='FMA72654', mfg='FMA72656', ifg='FMA72702', pre='FMA72662', pos='FMA72666', smg='FMA72668', ang='FMA72670', spl='BP49', mtg='FMA72686', itg='FMA72688', fus='FMA72690', stga='FMA72801', stgp='FMA72805', occ='FMA72976', cin='FMA72718', pha='FMA72706', hip='FMA72714', ami='FMA72833', tal='FMA258716', cau='FMA72827', put='FMA72829', fx='FMA72925', ins='FMA72978')
D_ = dict(sfg='FMA72653', mfg='FMA72655', ifg='FMA72701', pre='FMA72661', pos='FMA72665', smg='FMA72667', ang='FMA72669', spl='BP50', mtg='FMA72685', itg='FMA72687', fus='FMA72689', stga='FMA72800', stgp='FMA72804', occ='FMA72975', cin='FMA72717', pha='FMA72705', hip='FMA72713', ami='FMA72832', tal='FMA258714', cau='FMA72826', put='FMA72828', fx='FMA72924', ins='FMA72977')
TRONCO = 'FMA67943 FMA62004 FMA62394'; CEREB = 'FMA67944'; CC = 'FMA86464'; ORB = 'BP51'
def camara(vista, prop=.8, folga=1.06):
    s = bpy.context.scene; cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; o = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(o); s.camera = o
    d = Vector(vista).normalized()
    if abs(d.z) > .98: o.rotation_euler = (0, 0, math.pi)   # de cima, com a frente da cabeça para cima
    else: o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    # a figura inteira, com margem: nada fica cortado
    m = o.rotation_euler.to_matrix(); bpy.context.view_layer.update(); V = np.concatenate([np.array([x.co[:] for x in q.data.vertices][::7]) for q in bpy.data.objects if q.type == 'MESH']) @ np.array(m); a, b = V.min(0), V.max(0)
    cam.ortho_scale = max(b[0] - a[0], (b[1] - a[1]) / prop) * folga * max(1, prop); o.location = m @ Vector(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0)) + d * 14
    s.render.resolution_y = int(PX * prop); return o
def luzes(o):
    """a luz de estúdio de sempre, rodada para vir de cima e da esquerda de quem olha"""
    m = o.matrix_world.to_3x3() if False else o.rotation_euler.to_matrix()
    for l in [x for x in bpy.data.objects if x.type == 'LIGHT']: bpy.data.objects.remove(l)
    def area(p, c, f, t): l = bpy.data.lights.new('l', 'AREA'); l.energy = f; l.color = cor(c)[:3]; l.size = t; q = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(q); q.location = m @ Vector(p); q.rotation_euler = (-q.location).to_track_quat('-Z', 'Y').to_euler(); q.visible_camera = False
    area((-4.4, 5.6, 5.0), '#FFFFFF', 430, 3.4); area((5.5, -1, 4), '#DCE4FF', 110, 4); area((1.5, 6, -1.5), '#FFFFFF', 160, 3)
CHAPA = {}
def revela(nome):
    s = bpy.context.scene; s.render.filepath = f"{os.environ['SAI']}/{nome}.png"; bpy.ops.render.render(write_still=True)
    M = [o for o in bpy.data.objects if o.type == 'MESH']; zs = sorted({o['zona'] for o in M if o.get('zona')} | {json.loads(o['mancha'])[0] for o in M if o.get('mancha')}); cores = {z: (40 + 200 * ((k + 1) % 3) // 2, 30 + 24 * k, 255 - 26 * k) for k, z in enumerate(zs)}
    lin = lambda q: tuple((c / 255 / 12.92) if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4 for c in q) + (1,)
    for o in M:
        q = lin(cores.get(o.get('zona'), (0, 0, 0))); m = bpy.data.materials.new('ch'); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); e = n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = q; u = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(e.outputs[0], u.inputs[0])
        if o.get('mancha'): z, ce, ra = json.loads(o['mancha']); n.links.new(mancha(m, q, lin(cores[z]), ce, ra), e.inputs[0])
        o.data.materials.clear(); o.data.materials.append(m)
    s.cycles.samples = 1; s.cycles.use_denoising = False; s.cycles.filter_width = .01; s.render.filepath = f"{os.environ['SAI']}/{nome}-mapa.png"; bpy.ops.render.render(write_still=True); json.dump(cores, open(f"{os.environ['SAI']}/{nome}-mapa.json", 'w'))

CORTA_TRONCO = [((0, 0, (1482 - C0[2]) * ESC), (0, 0, -1))]   # o bolbo acaba num corte limpo
def cortex(L, cores, menos=()):
    for k, (c, z) in cores.items():
        if k not in menos: peca(L[k], c, z)
def f_lobos():
    """de lado, do lado esquerdo: cada lobo com a sua cor"""
    F, P, T, O = '#7FA6FF', '#FFC94A', '#5FD6B0', '#FF8F78'
    for L, z in ((E_, 1),): cortex(L, {**{k: (F, 'lf') for k in ('sfg', 'mfg', 'ifg', 'pre')}, **{k: (P, 'lp') for k in ('pos', 'smg', 'ang', 'spl')}, **{k: (T, 'lt') for k in ('stga', 'stgp', 'mtg', 'itg', 'fus', 'pha')}, 'occ': (O, 'lo'), 'ins': ('#C9BBFF', None)})
    peca(ORB, F, 'lf'); peca(CEREB, '#B79BFF', 'cb'); peca(TRONCO, '#FFB6A6', 'tr', CORTA_TRONCO); return (1, 0, .02), .8
def f_areas():
    """de lado, com as áreas de que se fala marcadas; as cores alternam só para se verem os limites"""
    B, A1, A2 = '#D9DEFA', '#FF8F78', '#FFC94A'
    cortex(E_, {'sfg': (B, 'pf'), 'mfg': (B, 'pf'), 'pre': (A1, 'mo'), 'pos': (A2, 'so'), 'smg': (B, None), 'ang': (B, None), 'spl': (B, None), 'stga': (B, None), 'mtg': (B, None), 'itg': (B, None), 'fus': (B, None), 'pha': (B, None), 'occ': (A1, 'vi'), 'ins': (B, None)})
    pinta(peca(E_['ifg'], B, 'pf')[0], A2, 'br', (45, -118, 1577), (40, 19, 20)); pinta(peca(E_['stgp'], B)[0], A1, 'we', (55, -50, 1562), (40, 25, 30)); peca(ORB, B, 'pf'); peca(CEREB, B, None); peca(TRONCO, B, None, CORTA_TRONCO); return (1, 0, .02), .8
def f_dentro():
    """sem o hemisfério esquerdo: a face interna do direito ao fundo e, à frente, as estruturas profundas"""
    B = '#DDE2FB'
    cortex(D_, {k: (B, None) for k in ('sfg', 'mfg', 'ifg', 'pre', 'pos', 'smg', 'ang', 'spl', 'cin', 'occ', 'fus', 'pha', 'stga', 'stgp', 'mtg', 'itg', 'ins')}); peca(ORB, B, None, [((0, 0, 0), (1, 0, 0))])
    peca('FMA61822 FMA78449', '#C3CBF3', None, [((-.05, 0, 0), (1, 0, 0))]); peca(CC, '#FFC94A', 'cc', [((0, 0, 0), (1, 0, 0))]); peca(D_['tal'], '#7FA6FF', 'ta'); peca(E_['tal'], '#7FA6FF', 'ta'); peca(E_['hip'], '#35C99A', 'hi', alisa=1); peca(E_['ami'], '#FF7F66', 'am', alisa=1)
    peca(CEREB, '#B79BFF', 'cb', [((0, 0, 0), (1, 0, 0))]); peca(TRONCO, '#FFB6A6', 'tr', CORTA_TRONCO); return (1, 0, .02), .8
def f_cima():
    """de cima, com a frente da cabeça para cima: a esquerda da pessoa fica à esquerda"""
    B, A1, A2 = '#D9DEFA', '#FF8F78', '#FFC94A'
    for L, z in ((E_, 'e'), (D_, 'd')): cortex(L, {'sfg': (A2, 'f' + z), 'mfg': (A2, 'f' + z), 'ifg': (A2, 'f' + z), 'pre': (A1, 'm' + z), 'pos': (B, None), 'smg': (B, None), 'ang': (B, None), 'spl': (B, None), 'occ': (A1, 'o' + z), 'cin': (B, None), 'mtg': (B, None), 'stgp': (B, None), 'stga': (B, None)})
    return (0, 0, 1), 1.0
if __name__ == '__main__':
    for n in sys.argv[1:] or ('lobos', 'areas', 'dentro', 'cima'):
        t = time.time(); limpa(); v, prop = globals()['f_' + n](); estudio(PX, AM); luzes(camara(v, prop)); revela('cer-' + n); print('feito', n, round(time.time() - t), flush=True)
