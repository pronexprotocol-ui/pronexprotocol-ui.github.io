# PRONEX · objetos 3D de cor sólida (Blender). Base: formas redondas, material liso, uma luz de estúdio igual para todos.
# Regras (Kaizer, 24-12-2026): cor sólida com luz e sombra, um objeto por imagem, sem cristal nem texturas.
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix, Euler
AQUI = os.path.dirname(os.path.abspath(__file__))
SAI = os.environ.get('SAI') or os.path.join(AQUI, 'out')
CORES = dict(azul='#3B5BFF', ceu='#8CCBFF', noite='#10163F', tinta='#0A0F2C', roxo='#8A6BFF', lilas='#C9BBFF', menta='#25CFA0', folha='#0FA47C',
             coral='#FF6F52', laranja='#FF9736', sol='#FFCC33', rosa='#FF78B9', branco='#F5F7FF', papel='#E3E9FF', cinza='#9FABDC', vermelho='#F2445C', terra='#C9703F', barro='#E2874F')
def cor(h):
    h = CORES.get(h, h).lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92) if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)
_m = {}
def mat(c, rug=.42, brilho=.25, metal=0, luz=0):
    k = (c, rug, brilho, metal, luz)
    if k in _m: return _m[k]
    m = bpy.data.materials.new(str(k)); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = cor(c); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = brilho; b.inputs['Coat Roughness'].default_value = .18
    if luz: b.inputs['Emission Color'].default_value = cor(c); b.inputs['Emission Strength'].default_value = luz
    _m[k] = m; return m
OBJ = []
def poe(bm_or_me, c, loc=(0, 0, 0), rot=(0, 0, 0), esc=1, liso=True, bis=0, seg=5, sub=0, ang=35, **k):
    if isinstance(bm_or_me, bmesh.types.BMesh):
        bmesh.ops.recalc_face_normals(bm_or_me, faces=bm_or_me.faces); me = bpy.data.meshes.new('m'); bm_or_me.to_mesh(me); bm_or_me.free()
    else: me = bm_or_me
    o = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(o); me.materials.clear(); me.materials.append(c if not isinstance(c, str) else mat(c, **k))
    o.location = loc; o.rotation_euler = Euler([math.radians(x) for x in rot]); o.scale = (esc,) * 3 if not hasattr(esc, '__len__') else esc
    if bis:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bis; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(ang); b.harden_normals = False; b.use_clamp_overlap = True
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    if liso:
        for p in me.polygons: p.use_smooth = True
        w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 60
    OBJ.append(o); return o
def caixa(c, s, loc=(0, 0, 0), rot=(0, 0, 0), bis=.08, topo=1, **k):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: t = topo if v.co.z > 0 else 1; v.co = Vector((v.co.x * s[0] * t, v.co.y * s[1] * t, v.co.z * s[2]))
    return poe(bm, c, loc, rot, bis=min(bis, min(s) * .49), **k)
def cil(c, r, h, loc=(0, 0, 0), rot=(0, 0, 0), r2=None, bis=.05, n=64, **k):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else max(r2, 1e-4), depth=h)
    return poe(bm, c, loc, rot, bis=bis, **k)
def bola(c, r, loc=(0, 0, 0), rot=(0, 0, 0), esc=1, **k):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=r); return poe(bm, c, loc, rot, esc, **k)
def toro(c, R, r, loc=(0, 0, 0), rot=(0, 0, 0), a0=0, a1=360, n=96, **k):
    if a1 - a0 >= 360: return tubo(c, [(R * math.cos(2 * math.pi * i / n), 0, R * math.sin(2 * math.pi * i / n)) for i in range(n)], r, loc, rot, fecha=True, **k)
    m = max(8, int(n * (a1 - a0) / 360)); return tubo(c, [(R * math.cos(math.radians(a0 + (a1 - a0) * i / m)), 0, R * math.sin(math.radians(a0 + (a1 - a0) * i / m))) for i in range(m + 1)], r, loc, rot, **k)
def tubo(c, pts, r, loc=(0, 0, 0), rot=(0, 0, 0), fecha=False, raios=None, suave=False, reto=False, **k):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 10; cu.use_fill_caps = True; cu.resolution_u = 24
    if suave:
        s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
        for b, p in zip(s.bezier_points, pts): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
        if raios:
            for b, q in zip(s.bezier_points, raios): b.radius = q
    else:
        s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
        for b, p in zip(s.points, pts): b.co = (*p, 1)
        if raios:
            for b, q in zip(s.points, raios): b.radius = q
    s.use_cyclic_u = fecha; s.use_smooth = True
    t = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(t); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t)
    o = poe(me, c, loc, rot, **k)
    if not fecha and not reto:
        for p, q in ((pts[0], raios[0] if raios else 1), (pts[-1], raios[-1] if raios else 1)):
            e = bola(c, r * q, tuple(p)); e.parent = o
    return o
def arred(w, h, r, n=10):
    r = min(r, w / 2 - 1e-3, h / 2 - 1e-3); P = []
    for cx, cz, a in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        P += [(cx + r * math.cos(math.radians(a + 90 * i / n)), cz + r * math.sin(math.radians(a + 90 * i / n))) for i in range(n + 1)]
    return P
def redondo(pts, r, n=8):
    """arredonda os cantos de um polígono (x,z)"""
    S = []; m = len(pts)
    for i in range(m):
        a, b, c = Vector(pts[i - 1]), Vector(pts[i]), Vector(pts[(i + 1) % m]); u, v = (a - b), (c - b); q = min(r, u.length * .49, v.length * .49)
        if q < 1e-3: S.append(tuple(b)); continue
        p0, p1 = b + u.normalized() * q, b + v.normalized() * q
        for j in range(n + 1): t = j / n; S.append(tuple(p0 * (1 - t) ** 2 + b * 2 * t * (1 - t) + p1 * t * t))
    return S
def forma(p):
    """aceita um contorno [(x,z)...] ou uma forma do shapely"""
    from shapely.geometry import Polygon
    return p if hasattr(p, 'buffer') else Polygon(p).buffer(0)
def chapa(c, pts, h, loc=(0, 0, 0), rot=(0, 0, 0), bis=.06, furos=(), **k):
    """contorno (x,z) com espessura h em y; furos = outros contornos por dentro. O bisel é redondo e nunca sai do contorno (shapely)"""
    f = forma(pts)
    for q in furos: f = f.difference(forma(q))
    b = min(bis, h * .49); g = f.buffer(-b - .045, 24).buffer(.045, 24); from shapely.geometry.polygon import orient; g = [orient(x, 1) for x in (g.geoms if hasattr(g, 'geoms') else [g]) if x.area > 1e-4]
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = h / 2 - b; cu.bevel_depth = b; cu.bevel_resolution = 6
    for x in g:
        for r in (x.exterior, *x.interiors):
            P = list(r.simplify(.0015).coords)[:-1]; s = cu.splines.new('POLY'); s.points.add(len(P) - 1); s.use_cyclic_u = True
            for q, p in zip(s.points, P): q.co = (p[0], p[1], 0, 1)
    t = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(t); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t)
    me.transform(Matrix.Rotation(math.radians(90), 4, 'X')); return poe(me, c, loc, rot, **k)
def torno(c, perfil, loc=(0, 0, 0), rot=(0, 0, 0), n=96, suave=6, **k):
    """perfil (raio,z) de baixo para cima; suave = pontos entre cada dois (curva de Catmull-Rom)"""
    P = perfil
    if suave:
        Q = []; g = lambda i: Vector(P[max(0, min(len(P) - 1, i))])
        for i in range(len(P) - 1):
            a, b, d, e = g(i - 1), g(i), g(i + 1), g(i + 2)
            if (d - b).length < .03: Q.append(tuple(b)); continue
            for j in range(suave): t = j / suave; Q.append(tuple(.5 * ((2 * b) + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3)))
        P = Q + [P[-1]]
    bm = bmesh.new(); an = []
    for r, z in P: an.append([bm.verts.new((0, 0, z))] if r < 1e-3 else [bm.verts.new((r * math.cos(2 * math.pi * j / n), r * math.sin(2 * math.pi * j / n), z)) for j in range(n)])
    for a, b in zip(an, an[1:]):
        for j in range(n):
            q = (j + 1) % n
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1: bm.faces.new((a[0], b[q], b[j]))
            elif len(b) == 1: bm.faces.new((a[j], a[q], b[0]))
            else: bm.faces.new((a[j], a[q], b[q], b[j]))
    if len(an[0]) > 1: bm.faces.new(list(reversed(an[0])))
    if len(an[-1]) > 1: bm.faces.new(an[-1])
    return poe(bm, c, loc, rot, **k)
FONTE = None
def letra(c, t, tam=1, h=.2, loc=(0, 0, 0), rot=(0, 0, 0), bis=.04, **k):
    global FONTE
    if FONTE is None:
        f = os.path.join(AQUI, 'letra.ttf'); FONTE = bpy.data.fonts.load(f) if os.path.exists(f) else False
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.size = tam; b = min(bis, h * .45); cu.extrude = h / 2 - b; cu.bevel_depth = b; cu.bevel_resolution = 5; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.resolution_u = 16
    if FONTE: cu.font = FONTE
    o = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(o); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    me.transform(Matrix.Rotation(math.radians(90), 4, 'X'))
    xs = [v.co.z for v in me.vertices]; me.transform(Matrix.Translation((0, 0, -(max(xs) + min(xs)) / 2))); return poe(me, c, loc, rot, **k)
def grupo(objs, loc=(0, 0, 0), rot=(0, 0, 0), esc=1):
    p = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(p)
    pilha = list(objs)
    while pilha:
        o = pilha.pop()
        if isinstance(o, (list, tuple)): pilha += o
        else: o.parent = p
    p.location = loc; p.rotation_euler = Euler([math.radians(x) for x in rot]); p.scale = (esc,) * 3; bpy.context.view_layer.update()
    return p
def limpa():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for b in (bpy.data.meshes, bpy.data.curves, bpy.data.lights, bpy.data.cameras):
        for m in list(b): b.remove(m)
    OBJ.clear()
def estudio(px=700, am=48, chao=None):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = am; s.cycles.use_denoising = True; s.cycles.max_bounces = 4; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .03
    s.render.resolution_x = s.render.resolution_y = px; s.render.resolution_percentage = 100; s.render.film_transparent = True; s.render.use_persistent_data = True
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = 0; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    w = s.world or bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.80, .86, 1, 1); bg.inputs[1].default_value = .5
    def area(loc, c, f, t, alvo=(0, 0, 0)):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = f; l.color = cor(c)[:3]; l.size = t; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
    area((-4.2, -5, 6.5), '#FFFFFF', 600, 3.2); area((5.5, -3, 1.5), '#DCE4FF', 90, 4); area((2, 5, 4.5), '#FFFFFF', 300, 3)
def enquadra(yaw=-24, alt=.34, zoom=1.0, foco=85, objs=None, cent=None, raio=None):
    p = bpy.data.objects.new('raiz', None); bpy.context.collection.objects.link(p)
    tops = {o for o in bpy.data.objects if o.parent is None and o is not p and o.type in ('MESH', 'EMPTY')}
    for o in tops: o.parent = p
    p.rotation_euler = (0, 0, math.radians(yaw)); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    vs = [o.matrix_world @ v.co for o in (objs or OBJ) for v in o.evaluated_get(dg).data.vertices][::3]
    cam = bpy.data.cameras.new('c'); cam.lens = foco; co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); bpy.context.scene.camera = co
    d = Vector((0, -1, alt)).normalized(); q = (-d).to_track_quat('-Z', 'Y'); inv = q.to_matrix().inverted()
    c = (Vector([min(v[i] for v in vs) for i in range(3)]) + Vector([max(v[i] for v in vs) for i in range(3)])) / 2; t = math.tan(cam.angle / 2); dist = 9
    for _ in range(7):
        l = [inv @ (v - (c + d * dist)) for v in vs]; xs = [a.x / -a.z for a in l]; ys = [a.y / -a.z for a in l]
        m = max((max(xs) - min(xs)) / 2, (max(ys) - min(ys)) / 2); c += q.to_matrix() @ Vector(((max(xs) + min(xs)) / 2 * dist, (max(ys) + min(ys)) / 2 * dist, 0)); dist *= m / (t * .92 / zoom)
    co.location = c + d * dist; co.rotation_euler = q.to_euler(); return p, co
def revela(nome, **k):
    enquadra(**k); s = bpy.context.scene; s.render.filepath = os.path.join(SAI, nome + '.png'); bpy.ops.render.render(write_still=True)
