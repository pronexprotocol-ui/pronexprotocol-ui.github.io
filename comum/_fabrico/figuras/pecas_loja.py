# PRONEX · a loja: tijolo a tijolo, toldo às riscas, grade que sobe, montra com pão e bolos, luzes que se acendem, passeio e esplanada.
from detalhe import *
import lote5
from pecas_mala import apanha
from shapely.geometry import Point, LineString, Polygon, box
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); L = lambda a, b, t: a + (b - a) * t
def mola(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return 0 if t == 0 else 1 if t == 1 else 2 ** (-8 * t) * math.sin((t * 6.2 - .75) * 2.0944) + 1
PARTES = {}; ALTO = .98; W, F = 5.0, -1.0   # largura e plano da fachada
def cenario(qual, camara, mira):
    limpa(); q_ = random.Random(7); O = []
    # passeio de lajes, lancil e estrada
    O += [caixa('#8FA0DC', (6.6, 4.7, .16), (0, -.65, -.1), bis=.04)] + [caixa('#C9D3F5' if (i + j) % 2 else '#B9C5EE', (.79, .59, .06), (-2.8 + i * .8, -2.62 + j * .6, .0), bis=.02) for i in range(8) for j in range(3)] + [caixa('#DCE4FF', (1.08, .18, .16), (-2.75 + i * 1.1, -2.96, -.03), bis=.03) for i in range(6)]
    # corpo e fachada com tijolos à vista
    O += [caixa('#F0A98F', (W, 1.9, 3.7), (0, 0, 1.87), bis=.04), caixa('#D9553B', (W + .16, 2.06, .2), (0, 0, 3.76), bis=.04)]
    livre = lambda x, z: not (-2.2 < x < .78 and .5 < z < 2.35) and not (.98 < x < 2.2 and z < 2.42)
    for k in range(21):
        z = .13 + k * .172; d = .17 if k % 2 else 0
        for i in range(16):
            x = -W / 2 + .16 + i * .34 + d - .1
            if x > W / 2 - .12 or x < -W / 2 + .12 or z > 3.62: continue
            if livre(x, z): O.append(caixa(('#E98B6C', '#E07C5C', '#EE9A7E', '#DB7352')[q_.randrange(4)], (.31, .06, .145), (x, F + .035, z), bis=.018))
    # platibanda com cornija e letreiro com lâmpadas
    O += [caixa('noite', (4.5, .22, .74), (0, F - .1, 3.18), bis=.06), caixa('sol', (4.62, .14, .86), (0, F - .04, 3.18), bis=.07), letra('branco', 'PÃO DA VILA', .52, .1, (0, F - .25, 3.18), bis=.02)]
    lam = mat('#FFE9A8', luz=.0001); LU = [bola(lam, .042, (x, F - .235, z)) for x in [-2.1 + i * .3 for i in range(15)] for z in (2.88, 3.48)]
    # telhado: chaminé, claraboia, ventilação
    O += [caixa('#D9553B', (.5, .5, .9), (1.75, .3, 4.2), bis=.03), caixa('#8E2F1D', (.62, .62, .12), (1.75, .3, 4.68), bis=.03)] + [cil('cinza', .1, .22, (1.62 + i * .26, .3, 4.82), bis=.02, n=28) for i in range(2)] + [caixa('cinza', (.9, .7, .44), (-1.5, .25, 4.08), bis=.05), roda('noite', .16, .05, 20, .1, (-1.7, -.11, 4.08))] + [caixa('noite', (.34, .03, .03), (-1.28, -.11, 3.96 + i * .07), bis=.008) for i in range(4)]
    # montra: caixilho, interior, prateleiras com pão, bolos e café
    O += [caixa('noite', (2.95, .1, 1.82), (-.72, F + .0, 1.43), bis=.02), caixa('sol', (3.12, .2, .12), (-.72, F - .06, .5), bis=.03), caixa('#0FA47C', (3.12, .3, .09), (-.72, F - .1, .42), bis=.03)] + [caixa('#0FA47C', (.11, .18, 1.94), (x, F - .06, 1.45), bis=.03) for x in (-2.24, .8)] + [caixa('#0FA47C', (3.12, .18, .11), (-.72, F - .06, 2.4), bis=.03)]
    dentro = mat('#FFDFA0', luz=.0001); O += [poe_caixa(dentro, (2.8, .04, 1.72), (-.72, F - .045, 1.45))]
    for z in (.98, 1.62): O.append(caixa('#C9703F', (2.8, .34, .05), (-.72, F - .16, z), bis=.012))
    def pao(x, z, c='#E2A04A', e=1): return [bola(c, .17 * e, (x, F - .2, z + .1 * e), esc=(1.35, .8, .62))] + [tubo('#F7DDA6', [(x - .1 * e + i * .1 * e - .03, F - .335 * 1, z + .1 * e - .03), (x - .1 * e + i * .1 * e + .03, F - .33, z + .1 * e + .05)], .014) for i in range(3)]
    def baguete(x, z): return [tubo('#D88F38', [(x, F - .22, z + .02), (x + .1, F - .1, z + .52)], .062)] + [tubo('#F7DDA6', [(x + .02 + i * .022 - .03, F - .285 + i * .02, z + .1 + i * .1), (x + .02 + i * .022 + .04, F - .285 + i * .02, z + .14 + i * .1)], .01) for i in range(4)]
    for i in range(6): O += pao(-1.95 + i * .43, .54, ('#E2A04A', '#D88F38')[i % 2]) if i < 5 else []
    for i in range(5): O += baguete(-2.0 + i * .13, 1.02)
    O += [caixa('#B8622F', (.8, .3, .2), (-1.72, F - .19, 1.1), bis=.03)]
    for i, c in enumerate(('rosa', '#7A4327', 'menta')):   # bolos em pratos
        x = -.95 + i * .55; O += [cil('branco', .23, .03, (x, F - .18, 1.05), bis=.01, n=40), cil(c, .18, .16, (x, F - .18, 1.15), bis=.03, n=48), cil('branco', .185, .05, (x, F - .18, 1.23), bis=.02, n=48), bola('vermelho', .045, (x, F - .2, 1.29))] + [bola('branco', .028, (x + .13 * math.cos(R(a)), F - .18 + .13 * math.sin(R(a)), 1.265)) for a in range(0, 360, 60)]
    for i in range(4): O += [torno('coral' if i % 2 else 'azul', [(0, 0), (.075, 0), (.1, .06), (.11, .16), (0, .16)], (-1.95 + i * .3, F - .18, 1.645), suave=0, n=32, bis=.006), toro('coral' if i % 2 else 'azul', .045, .013, (-1.84 + i * .3, F - .18, 1.73))]
    for i in range(3): O += [torno('#F2C46B', [(0, 0), (.13, 0), (.15, .05), (.15, .3), (.1, .36), (0, .36)], (-.55 + i * .4, F - .18, 1.645), suave=0, n=36, bis=.008), cil('coral', .11, .07, (-.55 + i * .4, F - .18, 2.03), bis=.02, n=36), caixa('branco', (.17, .02, .12), (-.55 + i * .4, F - .335, 1.8), bis=.008)]
    O += [caixa('#0FA47C', (.05, .16, 1.8), (-.72, F - .1, 1.45), bis=.015)] + [chapa(vidro('#FFFFFF', .42), redondo([(x, .62), (x + .16, .62), (x + .62, 2.26), (x + .46, 2.26)], .02), .01, loc=(0, F - .36, 0), bis=.002) for x in (-2.0, -.45)]
    # porta com vidro, puxador, campainha e degrau
    O += [caixa('#0FA47C', (1.28, .16, 2.36), (1.6, F - .02, 1.2), bis=.03), caixa('coral', (1.08, .14, 2.2), (1.6, F - .07, 1.13), bis=.03), caixa('#D9553B', (.78, .04, .55), (1.6, F - .15, .45), bis=.02), poe_caixa(dentro, (.78, .05, 1.12), (1.6, F - .13, 1.5)), caixa('coral', (.05, .07, 1.12), (1.6, F - .15, 1.5), bis=.01), caixa('coral', (.78, .07, .05), (1.6, F - .15, 1.5), bis=.01), tubo('sol', [(1.17, F - .17, .84), (1.17, F - .27, .88), (1.17, F - .27, 1.12), (1.17, F - .17, 1.16)], .028, suave=True), caixa('#DCE4FF', (1.5, .5, .12), (1.6, F - .25, .06), bis=.03), caixa('#8E2F1D', (.95, .34, .03), (1.6, F - .27, .13), bis=.01)]
    # placa que roda: FECHADO / ABERTO
    pl = grupo([chapa('noite', arred(.78, .3, .06), .04, bis=.012), chapa('menta', arred(.72, .24, .05), .03, loc=(0, -.018, 0), bis=.006), letra('branco', 'ABERTO', .15, .02, (0, -.04, 0), bis=.002), chapa('vermelho', arred(.72, .24, .05), .03, loc=(0, .018, 0), bis=.006), letra('branco', 'FECHADO', .135, .02, (0, .04, 0), rot=(0, 0, 180), bis=.002)], loc=(1.6, F - .26, 1.78)); O += [tubo('cinza', [(1.35, F - .2, 1.93), (1.6, F - .2, 2.02), (1.85, F - .2, 1.93)], .01)]
    # toldo às riscas com aba recortada
    n = 14; tw = 5.1 / n
    for i in range(n):
        x = -2.55 + tw * (i + .5); c = 'coral' if i % 2 == 0 else 'branco'; O.append(superf(c, lambda u, v, x=x: (x + (u - .5) * tw * .995, F - .12 - 1.15 * v, 2.82 - .42 * v - .06 * math.sin(v * 3.14)), 2, 10, .045)); O.append(chapa(c, forma([(-tw / 2, 0), (tw / 2, 0), (tw / 2, -.12), (-tw / 2, -.12)]).union(Point(0, -.12).buffer(tw / 2, 16)).buffer(-.004), .045, loc=(x, F - 1.28, 2.4), bis=.01))
    O += [tubo('cinza', [(-2.55, F - 1.27, 2.4), (2.55, F - 1.27, 2.4)], .025)] + [tubo('cinza', [(s * 2.5, F - .05, 1.95), (s * 2.5, F - 1.2, 2.38)], .025) for s in (-1, 1)]
    # grade: 18 réguas que sobem
    GR = []
    for i in range(18): GR.append(grupo([caixa('#AEBBF0', (2.98, .05, .118), (-.72, F - .42, 0), bis=.018), caixa('#8E9CDB', (2.98, .03, .02), (-.72, F - .445, -.05), bis=.004)]))
    O += [caixa('cinza', (3.16, .3, .26), (-.72, F - .4, 2.5), bis=.05)] + [caixa('cinza', (.08, .12, 2.0), (x, F - .42, 1.45), bis=.015) for x in (-2.24, .8)]; GR.append(grupo([caixa('noite', (3.0, .07, .1), (-.72, F - .43, 0), bis=.02), caixa('sol', (.34, .06, .07), (-.72, F - .48, 0), bis=.02)]))
    # candeeiro de parede, vasos, caixote, cavalete e mesa da esplanada
    O += [tubo('noite', [(2.42, F, 2.05), (2.62, F - .1, 2.22), (2.66, F - .3, 2.16)], .028, suave=True), torno('noite', [(0, .2), (.05, .2), (.17, .02), (.17, 0), (0, 0)], (2.66, F - .32, 1.95), suave=0, n=32)]; LU.append(bola(lam, .085, (2.66, F - .32, 1.93)))
    for x in (-2.62, .9):
        O.append(torno('terra', [(0, 0), (.17, 0), (.24, .36), (.27, .36), (.27, .44), (0, .44)], (x, F - .5, .03), suave=0, n=40, bis=.01))
        for i in range(34):
            a, e = q_.uniform(0, 360), q_.uniform(.25, 1); r = .26 * e; O.append(poe_folha(x + r * math.cos(R(a)), F - .5 + r * math.sin(R(a)) * .9, .5 + .46 * (1 - e * .7) + q_.uniform(0, .12), a, q_.choice(['menta', 'folha', '#1DB88C'])))
        O += [bola(q_.choice(['rosa', 'sol']), .045, (x + q_.uniform(-.22, .22), F - .5 - q_.uniform(.05, .22), q_.uniform(.62, .98))) for _ in range(6)]
    cv = [chapa('#C9703F', arred(.7, .98, .05), .05, bis=.015), chapa('noite', arred(.58, .8, .03), .06, loc=(0, -.005, .02), bis=.008), letra('sol', 'HOJE', .17, .015, (0, -.04, .28), bis=.002), letra('branco', 'pão quente', .1, .012, (0, -.04, .1), bis=.001)] + [caixa('ceu', (w, .015, .022), (0, -.04, -.04 - i * .09), bis=.004) for i, w in enumerate((.38, .3, .4))] + [bola('#E2A04A', .08, (0, -.05, -.3), esc=(1.4, .4, .7))]
    O.append(grupo([grupo(cv, rot=(-14, 0, 0)), grupo([chapa('#8E4A25', arred(.7, .98, .05), .04, bis=.012)], loc=(0, .24, 0), rot=(14, 0, 0))], loc=(-1.55, F - 1.1, .53), rot=(0, 0, -10)))
    mesa = [cil('branco', .42, .05, (0, 0, .78), bis=.015, n=56), cil('coral', .43, .025, (0, 0, .755), bis=.008, n=56), cil('noite', .035, .74, (0, 0, .4), bis=.005, n=24), cil('noite', .24, .04, (0, 0, .05), r2=.2, bis=.01, n=40)]
    for s, rz in ((-1, 25), (1, -30)): mesa.append(grupo([cil('azul', .22, .06, (0, 0, .48), bis=.02, n=40)] + [tubo('noite', [(.12 * math.cos(R(a)), .12 * math.sin(R(a)), .46), (.2 * math.cos(R(a)), .2 * math.sin(R(a)), .03)], .018) for a in (45, 135, 225, 315)] + [tubo('noite', [(-.18, .12, .48), (-.2, .2, .92), (.2, .2, .92), (.18, .12, .48)], .02, suave=True), caixa('azul', (.36, .04, .16), (0, .215, .84), bis=.02)], loc=(s * .72, .08, 0), rot=(0, 0, s * 80 + rz)))
    ch = apanha(lote5.cafe, .16); ch.location = (0, 0, 1.0); mesa.append(ch); O.append(grupo(mesa, loc=(1.2, F - 1.25, .03)))
    raiz = bpy.data.objects.new('raiz', None); bpy.context.collection.objects.link(raiz)
    for o in list(bpy.data.objects):
        if o.parent is None and o is not raiz and o.type in ('MESH', 'EMPTY'): o.parent = raiz
    cam = camara(24, .3); PARTES.update(grade=GR, placa=pl, lam=lam, dentro=dentro)
    def q(t, i, n):
        u = S(.06, .52, t); z1 = .52 + 1.86 * u
        for k, g in enumerate(GR):   # as réguas enrolam na caixa de cima
            z = z1 + (18 - k) * .108 + (.0 if k < 18 else -.02); z = z1 if k == 18 else z1 + .07 + (17 - k) * .108; v = z < 2.47; g.location = (0, 0, min(z, 2.47)); g.scale = (1, 1, 1)
            for o in g.children: o.hide_render = not v
        a = max(0, S(.5, .56, t) - .7 * S(.56, .59, t)) + .7 * S(.59, .64, t) if t < .64 else 1   # as luzes piscam uma vez antes de ficar
        for m_, e in ((lam, 5), (dentro, 1.05)): b = m_.node_tree.nodes['Principled BSDF']; b.inputs['Emission Strength'].default_value = max(0, a) * e
        pl.rotation_euler = (R(5 * math.sin(t * 30) * (1 - S(.8, 1, t)) * S(.6, .66, t)), 0, R(180 - 180 * mola(.6, .8, t)))
        raiz.rotation_euler = (0, 0, R(L(-34, -20, S(0, 1, t)))); mira(cam, L(23.4, 22.4, S(0, 1, t)), .3, (0, -.5, 1.95))
    return q
def poe_caixa(m_, s, loc):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * s[0], v.co.y * s[1], v.co.z * s[2]))
    return poe(bm, m_, loc, bis=.005)
def poe_folha(x, y, z, a, c): return chapa(c, redondo([(0, 0), (.055, .1), (0, .22), (-.055, .1)], .03), .014, loc=(x, y, z), rot=(-35, 0, a - 90), bis=.004)
