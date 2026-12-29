# PRONEX · o neurónio e a sinapse em 3D de cor sólida, para as perguntas em que se toca na figura (9.9). Uso igual ao de anatomia.py:  python3 neuronio.py neuronio sinapse
from anatomia import *
import random
def funde(objs, c, zona, passo=.035, alisa=8):
    """junta tubos e bolas numa só pele, sem costuras"""
    dg = bpy.context.evaluated_depsgraph_get(); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new()
    P = [x for o in objs for x in [o, *o.children]]
    for o in P: m = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); m.transform(o.matrix_world); bm.from_mesh(m)
    for o in P: OBJ.remove(o); bpy.data.objects.remove(o)
    me = bpy.data.meshes.new('j'); bm.to_mesh(me); bm.free(); t = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(t); r = t.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = passo; r.adaptivity = 0; a = t.modifiers.new('a', 'SMOOTH'); a.iterations = alisa; a.factor = .5
    bpy.context.view_layer.update(); m2 = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); o = poe(m2, c); o['zona'] = zona or ''; return o
def separa(o, dentro, zona):
    """passa para outra zona as faces cujo centro cumpre a condição (a cor fica igual; muda só o mapa)"""
    bm = bmesh.new(); bm.from_mesh(o.data); b2 = bm.copy(); 
    for b, q in ((bm, True), (b2, False)): bmesh.ops.delete(b, geom=[f for f in b.faces if dentro(f.calc_center_median()) == q], context='FACES')
    bm.to_mesh(o.data); bm.free(); me = o.data.copy(); b2.to_mesh(me); b2.free(); n = bpy.data.objects.new('s', me); bpy.context.collection.objects.link(n); OBJ.append(n); n['zona'] = zona; return n
def ramo(p, d, r, comp, niv, rnd, O, c):
    """um ramo que serpenteia, afina e se divide"""
    P = [Vector(p)]; d = Vector(d).normalized(); n = 7
    for i in range(n): d = (d + Vector((rnd.uniform(-.24, .24), rnd.uniform(-.05, .05), rnd.uniform(-.24, .24)))).normalized(); P.append(P[-1] + d * comp / n)
    O.append(tubo(c, [tuple(x) for x in P], r, raios=[1 - .52 * i / n for i in range(n + 1)], suave=True))
    if niv:
        for s in (-1, 1): e = Euler((0, s * rnd.uniform(.35, .72), rnd.uniform(-.25, .25))); ramo(P[-1], e.to_matrix() @ d, r * .5, comp * rnd.uniform(.62, .82), niv - 1, rnd, O, c)
        if rnd.random() < .7: e = Euler((0, rnd.choice((-1, 1)) * rnd.uniform(.7, 1.0), 0)); ramo(P[n // 2], e.to_matrix() @ d, r * .42, comp * .5, niv - 1 if niv > 1 else 0, rnd, O, c)
def f_neuronio():
    rnd = random.Random(int(os.environ.get('SEM', 9))); C = '#FF8F78'; O = [bola(C, .72, (-3.1, 0, 0), esc=(1.08, .9, 1))]
    for a, k in ((98, 1.0), (62, .9), (142, 1.05), (184, 1.0), (222, 1.05), (262, 1.0), (300, .85)):
        z = math.radians(a); d = (math.cos(z), rnd.uniform(-.02, .08), math.sin(z)); ramo((-3.1 + d[0] * .5, 0, d[2] * .46), d, .22, 1.02 * k, 2, rnd, O, C)
    O.append(tubo(C, [(-2.6, 0, 0), (-2.15, 0, -.02), (-1.75, 0, -.04)], .3, raios=[1.25, .72, .42], suave=True))
    cel = funde(O, C, 'de', .03, 10); bm = bmesh.new(); bm.from_mesh(cel.data)   # uma janela no corpo celular mostra o núcleo
    for f in bm.faces: f.smooth = True
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, -.46, 0), plane_no=(0, -1, 0), clear_outer=True); r = bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    for f in r['faces']: f.smooth = False
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.link_faces[0].smooth != e.link_faces[1].smooth: e.smooth = False
    bm.to_mesh(cel.data); bm.free(); w = [m for m in cel.modifiers]; [cel.modifiers.remove(m) for m in w]; nu = bola('#8F2F4A', .27, (-3.1, -.4, 0)); nu['zona'] = 'co'
    separa(cel, lambda v: (v - Vector((-3.1, 0, 0))).length < .92 or v.x > -2.35, 'co')
    # o axónio, com a bainha em troços e os intervalos entre eles
    eixo = lambda t: (-1.8 + 4.75 * t, 0, -.04 + .26 * math.sin(t * 5.2))
    pts = [eixo(i / 60) for i in range(61)]; ax = tubo('#FFC94A', pts, .125); ax['zona'] = 'no'
    for x in ax.children: x['zona'] = 'no'
    N = 5; g = .066
    for i in range(N):
        a, b = .05 + i * .9 / N + g / 2, .05 + (i + 1) * .9 / N - g / 2; q = [eixo(a + (b - a) * j / 14) for j in range(15)]; m = tubo('#8FB4FF', q, .3, raios=[.5, .84, .97] + [1] * 9 + [.97, .84, .5], reto=False); m['zona'] = 'mi'
        for x in m.children: x['zona'] = 'mi'
    # terminais
    T = [bola('#35C99A', .15, eixo(1))]; e = Vector(eixo(1))
    for a, k in ((58, 1.0), (28, 1.12), (0, 1.0), (-30, 1.12), (-60, .95)):
        z = math.radians(a); d = Vector((math.cos(z), 0, math.sin(z))); f = e + d * 1.05 * k; T += [tubo('#35C99A', [tuple(e), tuple(e + Vector((.3, 0, d.z * .2))), tuple(e + d * .75 * k), tuple(f)], .085, suave=True), bola('#35C99A', .235, tuple(f), esc=(1.05, 1, 1.05))]
    funde(T, '#35C99A', 'te', .028, 6); return (0, -1, .0), .5
def f_sinapse():
    rnd = random.Random(4); H = [((0, 0, 0), (0, -1, 0))]   # cortada ao meio para se ver o que está dentro
    def meio(o, z, topo=None):
        bm = bmesh.new(); bm.from_mesh(o.data); 
        for f in bm.faces: f.smooth = True
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, -1, 0), clear_outer=True); bm.to_mesh(o.data); bm.free(); o['zona'] = z; return o
    # terminal de quem envia: casca com espessura (perfil fechado, rodado)
    fora = [(.62, 3.1), (.62, 2.35), (.78, 1.95), (1.35, 1.55), (1.86, 1.12), (1.98, .72), (1.72, .42), (1.2, .34), (.6, .33), (.001, .33)]; dentro = [(.001, .47), (.6, .47), (1.16, .48), (1.6, .55), (1.82, .78), (1.72, 1.06), (1.27, 1.43), (.68, 1.84), (.5, 2.3), (.5, 3.1)]
    def casca(perf_f, perf_d, c, z, mexe=None):
        def liso(P): 
            R_ = []
            for i in range(len(P) - 1):
                g = lambda k: Vector((*P[max(0, min(len(P) - 1, k))], 0)); a, b, d, e = g(i - 1), g(i), g(i + 1), g(i + 2)
                for j in range(8): t = j / 8; q = .5 * ((2 * b) + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3); R_.append((max(q.x, .001), q.y))
            return R_ + [P[-1]]
        F, D = liso(perf_f), liso(perf_d); o = torno(c, F, suave=0, bis=0); o2 = torno(c, D, suave=0, bis=0); meio(o, z); meio(o2, z)
        # a face do corte: a espessura da membrana
        from shapely.geometry import Polygon; from shapely.ops import unary_union
        G = unary_union([Polygon([(s * x, y) for x, y in F] + [(s * x, y) for x, y in D]).buffer(.004) for s in (-1, 1)]); G = mexe(G) if mexe else G; k = chapa(c, G, .02, (0, 0, 0), bis=.004); k['zona'] = z
    from shapely.geometry import Point, box
    XA = -.26; ab = lambda G: G.difference(box(XA - .15, .2, XA + .15, .5))   # uma vesícula já aberta para a fenda
    casca(fora, dentro, '#8FB4FF', 'pr', ab)
    v = toro('#FFC94A', .215, .034, (XA, .0, .59), a0=-52, a1=232); v['zona'] = 've'; [c.__setitem__('zona', 've') for c in v.children]; f = caixa('#2B45A8', (.4, .02, .3), (XA, .05, .485), bis=.001); f['zona'] = 'pr'
    for i, (dx, z) in enumerate(((-.06, .62), (.07, .55), (0, .4), (-.02, .24), (.1, .13), (-.14, .1))): b = bola('#FF6F52', .052, (XA + dx, -.03, z)); b['zona'] = 'fe' if z < .3 else 've'
    fpos = [(.001, -.42), (.7, -.42), (1.5, -.42), (2.0, -.5), (2.2, -.85), (2.05, -1.3), (1.5, -1.62), (1.05, -1.95), (.98, -2.5)]; dpos = [(.84, -2.5), (.9, -1.86), (1.4, -1.5), (1.9, -1.22), (2.05, -.86), (1.88, -.64), (1.45, -.57), (.7, -.57), (.001, -.57)]
    casca(fpos, dpos, '#FFB39F', 'po')
    # vesículas com o neurotransmissor dentro
    for x, z in ((-1.22, .95), (-.74, 1.32), (-.8, .84), (-.2, 1.22), (.12, 1.62), (.4, .84), (.62, 1.3), (1.06, .92), (-.12, 2.12)):
        q = toro('#FFC94A', .21, .034, (x, .1, z)); q['zona'] = 've'; q = bola('#C98A1E', .2, (x, .24, z), esc=(1, .6, 1)); q['zona'] = 've'
        for k in range(6): a = k * 1.05 + x; b = bola('#FF6F52', .05, (x + (.1 * math.cos(a) if k else 0), .09, z + (.1 * math.sin(a) if k else 0))); b['zona'] = 've'
    # moléculas na fenda
    for i in range(15): b = bola('#FF6F52', .052, (-1.35 + i * .193 + rnd.uniform(-.05, .05), .02 + rnd.uniform(0, .2), -.02 + rnd.uniform(-.17, .2))); b['zona'] = 'fe'
    # recetores: duas metades que deixam um encaixe em cima
    for x in (-1.3, -.78, -.26, .26, .78, 1.3):
        for s in (-1, 1): r = tubo('#7B5BE0', [(x + s * .06, .0, -.72), (x + s * .06, .0, -.42), (x + s * .115, .0, -.3), (x + s * .12, .0, -.22)], .058, suave=True); r['zona'] = 're'; [c.__setitem__('zona', 're') for c in r.children]
    # transportador que recolhe o que sobrou, na membrana de quem envia
    for s in (-1, 1): r = tubo('#12A67E', [(1.52 + s * .085, .0, .28), (1.5 + s * .07, .0, .46), (1.46 + s * .12, .0, .72)], .072, suave=True); r['zona'] = 'rc'; [c.__setitem__('zona', 'rc') for c in r.children]
    b = bola('#FF6F52', .052, (1.5, -.02, .5)); b['zona'] = 'rc'
    return (0, -1, 0), 1.12
if __name__ == '__main__':
    for n in sys.argv[1:] or ('neuronio', 'sinapse'):
        t = time.time(); limpa(); v, prop = globals()['f_' + n](); bpy.context.view_layer.update(); estudio(PX, AM); luzes(camara(v, prop)); revela(n); print('feito', n, round(time.time() - t), flush=True)
