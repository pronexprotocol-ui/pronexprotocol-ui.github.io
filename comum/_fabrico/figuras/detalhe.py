# PRONEX · peças pequenas que dão pormenor aos objetos: parafusos, costuras, serrilhas, molas, tecido, papel em camadas, texto.
from solido import *
import random, solido
def chapa(c, pts, h, loc=(0, 0, 0), rot=(0, 0, 0), bis=.06, furos=(), **k):
    """como a de solido.py, mas o arredondamento dos cantos acompanha o tamanho: as peças pequenas (folhas, ponteiros, estrelas) não desaparecem"""
    from shapely.geometry.polygon import orient
    f = forma(pts)
    for q in furos: f = f.difference(forma(q))
    b = min(bis, h * .49); e = min(.045, .022 * math.sqrt(max(f.area, 1e-5))); g = f.buffer(-b - e, 16)
    while g.is_empty and b > .002: b *= .6; e *= .6; g = f.buffer(-b - e, 16)
    g = g.buffer(e, 16); g = [orient(x, 1) for x in (g.geoms if hasattr(g, 'geoms') else [g]) if x.area > 1e-6]
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = h / 2 - b; cu.bevel_depth = b; cu.bevel_resolution = 6 if b > .02 else 3
    for x in g:
        for r in (x.exterior, *x.interiors):
            P = list(r.simplify(.0012).coords)[:-1]; s = cu.splines.new('POLY'); s.points.add(len(P) - 1); s.use_cyclic_u = True
            for q, p in zip(s.points, P): q.co = (p[0], p[1], 0, 1)
    t = bpy.data.objects.new('t', cu); bpy.context.collection.objects.link(t); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t)
    me.transform(Matrix.Rotation(math.radians(90), 4, 'X')); return poe(me, c, loc, rot, **k)
solido.chapa = chapa
R = math.radians
def P3(a, r, z=0): return (r * math.cos(R(a)), r * math.sin(R(a)), z)
def circ(r, n=64, cx=0, cz=0, a0=0, a1=360): return [(cx + r * math.cos(R(a0 + (a1 - a0) * i / n)), cz + r * math.sin(R(a0 + (a1 - a0) * i / n))) for i in range(n + (a1 - a0 < 360))]
def disco(c, r, h, loc=(0, 0, 0), bis=.03, n=64, **k): return cil(c, r, h, loc, rot=(90, 0, 0), bis=bis, n=n, **k)   # de frente para nós
def anel(c, r1, r2, h, loc=(0, 0, 0), bis=.03, **k): return chapa(c, circ(r1, 72), h, loc=loc, bis=bis, furos=[circ(r2, 72)], **k)
def roda(c, r, h, n=48, f=.06, loc=(0, 0, 0), rot=(0, 0, 0), bis=.02, furo=0, **k):
    """disco com o bordo serrilhado (anéis de lente, moedas, botões de rodar)"""
    P = []
    for i in range(n):
        for d, q in ((-.3, 1), (.3, 1), (.42, 1 - f), (.58, 1 - f)): a = 2 * math.pi * (i + d) / n; P.append((r * q * math.cos(a), r * q * math.sin(a)))
    return chapa(c, P, h, loc=loc, rot=rot, bis=bis, furos=[circ(furo, 64)] if furo else (), **k)
def paraf(loc, r=.06, c='cinza', rot=0, frente=True):
    a = [disco(c, r, r * .7, loc, bis=r * .25, n=24), caixa('noite', (r * 1.3, r * .3, r * .28), (loc[0], loc[1] - r * .3, loc[2]), rot=(0, rot, 0), bis=.004)]; return a
def costura(pts, c='sol', passo=.17, r=.022, loc=(0, 0, 0), fecha=False):
    """pontos de linha ao longo de um caminho 3D"""
    P = [Vector(p) for p in pts] + ([Vector(pts[0])] if fecha else []); D = [0]
    for a, b in zip(P, P[1:]): D.append(D[-1] + (b - a).length)
    def em(d):
        for i in range(len(D) - 1):
            if d <= D[i + 1] + 1e-6: return P[i].lerp(P[i + 1], 0 if D[i + 1] == D[i] else (d - D[i]) / (D[i + 1] - D[i]))
        return P[-1]
    n = max(1, round(D[-1] / passo)); g = D[-1] / n; O = []
    for i in range(n): a, b = em(i * g + g * .2), em(i * g + g * .8); O.append(tubo(c, [tuple(a), tuple(b)], r, loc))
    return O
def em3(P, y): return [(x, y, z) for x, z in P]
def superf(c, f, nu=40, nv=24, esp=.06, loc=(0, 0, 0), rot=(0, 0, 0), fecha=False, **k):
    """superfície f(u,v)→(x,y,z), u e v de 0 a 1, com espessura: pano, papel, penas, chamas"""
    bm = bmesh.new(); V = [[bm.verts.new(f(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + (0 if fecha else 1))]
    for i in range(nu):
        for j in range(nv): a, b = V[i], V[(i + 1) % len(V)]; bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    if fecha: bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    o = poe(bm, c, loc, rot, **k); s = o.modifiers.new('e', 'SOLIDIFY'); s.thickness = esp; s.offset = 0; b = o.modifiers.new('bb', 'BEVEL'); b.width = esp * .3; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = R(50); o.modifiers.move(o.modifiers.find('w'), 2) if o.modifiers.find('w') >= 0 else None; return o
def helice(c, r, raio, voltas, h, loc=(0, 0, 0), rot=(0, 0, 0), n=28, r1=None, **k):
    m = int(voltas * n); return tubo(c, [((r + ((r1 or r) - r) * i / m) * math.cos(2 * math.pi * i / n), (r + ((r1 or r) - r) * i / m) * math.sin(2 * math.pi * i / n), h * (i / m - .5)) for i in range(m + 1)], raio, loc, rot, **k)
def ao_longo(pts, n):
    P = [Vector(p) for p in pts]; Q = []; g = lambda i: P[max(0, min(len(P) - 1, i))]; m = len(P) - 1
    for k in range(n + 1):
        t = k / n * m; i = min(m - 1, int(t)); t -= i; a, b, d, e = g(i - 1), g(i), g(i + 1), g(i + 2); Q.append(.5 * ((2 * b) + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3))
    return Q
def fio_mola(c, pts, r=.12, raio=.03, voltas=20, **k):
    """fio enrolado como o do telefone, ao longo de um caminho"""
    n = voltas * 18; Q = ao_longo(pts, n); O = []; u = Vector((0, 1, 0))
    for i, q in enumerate(Q):
        t = (Q[min(n, i + 1)] - Q[max(0, i - 1)]).normalized(); s = t.cross(u).normalized(); w = t.cross(s); a = 2 * math.pi * i / 18; O.append(tuple(q + (s * math.cos(a) + w * math.sin(a)) * r))
    return tubo(c, O, raio, **k)
def corda(c, pts, r=.07, c2=None, passo=.22, n=160):
    Q = ao_longo(pts, n); L = sum((b - a).length for a, b in zip(Q, Q[1:])); u = Vector((0, 1, .01)); O = []
    for f in (0, 1, 2):
        T = []
        for i, q in enumerate(Q): t = (Q[min(n, i + 1)] - Q[max(0, i - 1)]).normalized(); s = t.cross(u).normalized(); w = t.cross(s); a = 2 * math.pi * (i / n * L / passo / 3 + f / 3); T.append(tuple(q + (s * math.cos(a) + w * math.sin(a)) * r * .5))
        O.append(tubo(c if f else (c2 or c), T, r * .56))
    return O
def massas(c, L, res=.07, **k):
    """formas que se fundem umas nas outras (nuvens, fumo, chamas): L = [(x,y,z,raio)…]"""
    mb = bpy.data.metaballs.new('mb'); mb.resolution = mb.render_resolution = res; mb.threshold = .35; o = bpy.data.objects.new('mb', mb); bpy.context.collection.objects.link(o)
    for x, y, z, r in L: e = mb.elements.new(); e.co = (x, y, z); e.radius = r * 1.55
    bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return poe(me, c, **k)
def folhas(w, d, n, passo, loc=(0, 0, 0), c=('branco', 'papel'), r=.05, jogo=.02, s=3):
    """resma de papel deitada: cada folha um pouco fora do sítio"""
    q = random.Random(s); return [chapa(c[i % len(c)], arred(w + q.uniform(-jogo, 0), d + q.uniform(-jogo, 0), r), passo * .82, loc=(loc[0] + q.uniform(-jogo, jogo), loc[1] + q.uniform(-jogo, jogo), loc[2] + i * passo), rot=(90, 0, 0), bis=passo * .2) for i in range(n)]
def linhas(x, y, z, W, passo=.2, h=.09, c='cinza', t=.06): return [caixa(c, (w, t, h), (x + w / 2, y, z - i * passo), bis=h * .45) for i, w in enumerate(W)]
def visto(c, loc, e=1, t=.1, r=.07): return tubo(c, [(loc[0] - .28 * e, loc[1], loc[2]), (loc[0] - .06 * e, loc[1], loc[2] - .22 * e), (loc[0] + .32 * e, loc[1], loc[2] + .24 * e)], r)
def folha_louro(c, loc, a, e=1, esp=.05):
    F = redondo([(0, 0), (.13, .2), (0, .52), (-.13, .2)], .08, 6); return [chapa(c, [(x * e, z * e) for x, z in F], esp, loc=loc, rot=(0, a, 0), bis=esp * .4)]
def louro(c, r, y, z0=0, n=6, e=1, a0=205, a1=130, talo=True):
    O = []
    for s in (-1, 1):
        for i in range(n):
            a = R(a0 + (a1 - a0) * i / (n - 1)); x, z = r * math.cos(a), z0 + r * math.sin(a); d = 270 - math.degrees(a)
            for lado in (-28, 30): O += folha_louro(c, (-s * x * 1, y, z), -s * (d + lado) + 0, e * (1 - .05 * i))
        if talo: O.append(tubo(c, [(-s * r * math.cos(R(a)), y, z0 + r * math.sin(R(a))) for a in range(int(a1), int(a0) + 1, 6)], .022))
    return O
def gema(c, r, h, loc=(0, 0, 0), n=8, bis=.012):
    """pedra lapidada de cor sólida, vista de frente"""
    bm = bmesh.new(); A = [bm.verts.new((r * .56 * math.cos(2 * math.pi * (i + .5) / n), -h, r * .56 * math.sin(2 * math.pi * (i + .5) / n))) for i in range(n)]; B = [bm.verts.new((r * math.cos(2 * math.pi * i / n), -h * .35, r * math.sin(2 * math.pi * i / n))) for i in range(n)]; C = [bm.verts.new((r * .96 * math.cos(2 * math.pi * i / n), h * .3, r * .96 * math.sin(2 * math.pi * i / n))) for i in range(n)]
    bm.faces.new(A); bm.faces.new(list(reversed(C)))
    for i in range(n): j = (i + 1) % n; bm.faces.new((A[i], B[i], B[j])); bm.faces.new((A[i], B[j], A[j])); bm.faces.new((B[i], C[i], C[j], B[j]))
    return poe(bm, c, loc, liso=False, bis=bis, seg=2, ang=8, rug=.25, brilho=.6)
VIDRO = None
def vidro(c='#DDF1FF', a=.34):
    """vidro simples: deixa ver o que está dentro, sem reflexos complicados"""
    m = bpy.data.materials.new('vidro'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = cor(c); b.inputs['Roughness'].default_value = .12; b.inputs['Alpha'].default_value = a; b.inputs['Coat Weight'].default_value = .8; b.inputs['Coat Roughness'].default_value = .05; return m
def janela(w, h, cab=.34, t=.22, c='azul', y=0, r=.2, url=True):
    """janela de navegador com barra, separador, cadeado e endereço; devolve a altura útil"""
    chapa(c, arred(w, h, r), t, loc=(0, y, 0), bis=.06); chapa('branco', arred(w - .2, h - cab - .12, r * .6), .08, loc=(0, y - t / 2, -cab / 2 + .02), bis=.02)
    z = h / 2 - cab / 2 - .02
    for i, q in enumerate(('coral', 'sol', 'menta')): bola(q, .06, (-w / 2 + .2 + i * .18, y - t / 2 - .01, z), esc=(1, .6, 1))
    if url and w > 1.9: chapa('branco', arred(w - 1.2, cab * .52, cab * .26), .05, loc=(.22, y - t / 2 - .01, z), bis=.015); bola('menta', .045, (.22 - (w - 1.2) / 2 + .13, y - t / 2 - .05, z), esc=(1, .5, 1)); caixa('cinza', ((w - 1.2) * .5, .03, .05), (.22 - (w - 1.2) / 2 + .28 + (w - 1.2) * .25, y - t / 2 - .05, z), bis=.02)
    return z
def cursor(c='noite', loc=(0, 0, 0), e=1, bordo='branco'):
    F = [(0, 0), (0, -1), (.24, -.78), (.4, -1.14), (.57, -1.06), (.42, -.71), (.72, -.71)]; F = [(x * e, z * e) for x, z in F]
    return [chapa(bordo, forma(F).buffer(.07 * e, 8), .08, loc=loc, bis=.03), chapa(c, F, .1, loc=(loc[0], loc[1] - .05, loc[2]), bis=.02)]
def mao_fio(): pass
T = {}
def ob(f): T[f.__name__] = f; return f
