# PRONEX · o livro que se abre e onde as matérias se levantam do papel: capa, miolo folha a folha, folhas a virar e dez peças de cartão com dobras.
from detalhe import *
from shapely.geometry import Point, LineString, Polygon, box
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); L = lambda a, b, t: a + (b - a) * t
def mola(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return 0 if t == 0 else 1 if t == 1 else 2 ** (-8 * t) * math.sin((t * 6.2 - .75) * 2.0944) + 1
ALTO = .86; W, H = 2.55, 3.5   # cada página
def deita(objs): return grupo(objs, rot=(-90, 0, 0))   # do plano de pé para o plano da mesa
def metade(lado):
    """capa, miolo e o que está impresso na página; a origem é a dobra do livro, com a página à altura zero"""
    o = [caixa('azul', (W + .2, H + .3, .13), (lado * (W / 2 + .1), 0, -.42), bis=.05), caixa('#2A43D6', (W + .05, H + .15, .02), (lado * (W / 2 + .05), 0, -.35), bis=.008)]
    q = random.Random(4 + lado)
    for i in range(16): o.append(caixa('branco' if i % 2 else '#DCE4FF', (W - .02 - .006 * i + q.uniform(-.012, 0), H - q.uniform(0, .02), .0165), (lado * (W / 2 - .003 * i), 0, -.01 - .0205 * i), bis=.004))
    o += [caixa('#C5CEF2', (.02, H - .2, .006), (lado * .16, 0, .001), bis=.002)]
    for sy in (-1, 1): o.append(chapa('sol', redondo([(0, 0), (-.5, 0), (0, .5)], .05), .17, loc=(lado * (W + .2), sy * (H / 2 + .15), -.42), rot=(90 if sy < 0 else -90, 0, 0) if lado > 0 else (90 if sy < 0 else -90, 0, 0), bis=.02) if False else None)
    o = [x for x in o if x]
    for sy in (-1, 1):   # cantos de metal
        P = [(lado * (W + .22), sy * (H / 2 + .17)), (lado * (W - .28), sy * (H / 2 + .17)), (lado * (W + .22), sy * (H / 2 - .33))]; c = chapa('sol', redondo(P, .06), .17, bis=.03); g = grupo([c], loc=(0, 0, -.42), rot=(-90, 0, 0)); g.scale = (1, 1, -1); o.append(g)
        for d in (.12, .3): o.append(cil('#E0A915', .028, .19, (lado * (W + .22 - d), sy * (H / 2 + .1), -.42), bis=.008, n=20))
    # pauta do caderno: as linhas vão de ponta a ponta da página, iguais dos dois lados
    n = 26; z = H - .3
    for i in range(n): o.append(caixa('#C9D3F5', (W - .22 - .1, .018, .006), (lado * (W / 2 + .06), -z / 2 + z * i / (n - 1), .002), bis=.001))
    return o
def pecas():
    """as peças que se levantam: (nome, objetos, x, y, quando). A origem de cada uma é a dobra, no papel"""
    P = []; e = .05
    def aba(c, w): return [caixa(c, (w, .3, .05), (0, 0, .02), bis=.02)]   # a base onde a peça assenta
    # Filosofia e História da Arte: templo com colunas caneladas
    o = []
    for i in range(3): o.append(caixa('#DCE4FF' if i % 2 else 'branco', (1.75 - i * .13, .5 - i * .07, .07), (0, 0, .035 + i * .07), bis=.012))
    for i in range(5):
        x = -.62 + i * .31; o += [cil('branco', .085, .8, (x, 0, .64), r2=.075, bis=.01, n=32), cil('#C5CEF2', .12, .05, (x, 0, .235), bis=.015, n=32), caixa('#C5CEF2', (.24, .24, .06), (x, 0, 1.07), bis=.015)] + [caixa('#C5CEF2', (.012, .012, .76), (x + .082 * math.cos(R(a)), .082 * math.sin(R(a)), .64), bis=.003) for a in range(200, 341, 28)]
    o += [caixa('branco', (1.62, .42, .13), (0, 0, 1.165), bis=.015)] + [caixa('coral', (.07, .44, .07), (-.7 + i * .2, 0, 1.165), bis=.01) for i in range(8)] + [chapa('branco', [(-.88, 1.23), (.88, 1.23), (0, 1.66)], .42, bis=.02), chapa('ceu', [(-.62, 1.28), (.62, 1.28), (0, 1.57)], .44, bis=.008), chapa('sol', circ(.09, 24, 0, 1.385), .47, bis=.01)]
    o += [caixa('#AEBBF0', (1.36, .05, .82), (0, .13, .63), bis=.008), caixa('#5B6FD6', (.24, .03, .56), (0, .1, .5), bis=.01), caixa('#7F92E8', (.32, .03, .05), (0, .1, .8), bis=.008)]   # parede de trás e porta
    P.append(('templo', o, -1.62, 1.3, .47))
    # Matemática: quadro com eixos, parábola e o pi
    o = [chapa('noite', arred(1.75, 1.3, .09), e, loc=(0, 0, .8), bis=.015), chapa('sol', arred(1.87, 1.42, .13), e, loc=(0, .05, .8), bis=.015)] + [caixa('#28336F', (1.6, .02, .009), (0, -.03, .3 + i * .125), bis=.002) for i in range(9)] + [caixa('#28336F', (.009, .02, 1.15), (-.75 + i * .1666, -.03, .8), bis=.002) for i in range(10)]
    o += [caixa('branco', (1.55, .03, .022), (0, -.04, .42), bis=.004), caixa('branco', (.022, .03, 1.1), (-.42, -.04, .82), bis=.004), tubo('menta', [(-.7 + i * .043, -.06, .36 + 2.0 * (-.7 + i * .043 + .03) ** 2) for i in range(33)], .02)] + [bola('coral', .045, (x, -.07, .36 + 2.0 * (x + .03) ** 2)) for x in (-.55, .2, .5)] + [letra('sol', 'π', .42, .06, (.5, -.05, .66), bis=.01), letra('ceu', 'y = x²', .17, .03, (-.1, -.05, 1.27), bis=.004)]
    o += [caixa('#E0A915', (.09, .07, .3), (s * .72, .05, .1), bis=.015) for s in (-1, 1)] + [caixa('sol', (1.87, .16, .05), (0, -.06, .1), bis=.015), caixa('coral', (.24, .08, .07), (.5, -.08, .16), bis=.015)] + [cil(c, .02, .16, (x, -.09, .145), rot=(0, 90, 0), bis=.004, n=16) for c, x in (('branco', -.4), ('ceu', -.18))]
    P.append(('mat', o + aba('sol', 1.6), 1.42, 1.4, .38))
    # Psicologia: cabeça de perfil com rodas dentadas
    from pecas_relogio import dentada
    cab = redondo([(-.42, 0), (-.36, .34), (-.56, .62), (-.58, 1.0), (-.36, 1.36), (.02, 1.48), (.4, 1.36), (.58, 1.06), (.56, .82), (.7, .56), (.56, .5), (.56, .3), (.46, .2), (.2, .22), (.2, 0)], .12, 8)
    o = [chapa('coral', cab, .07, bis=.02), chapa('#FFB5A2', forma(cab).buffer(-.09, 8), .05, loc=(0, -.035, 0), bis=.012), chapa('#8E2F1D', forma(cab).buffer(.03, 8), .03, loc=(0, .045, 0), bis=.008)]
    gs = [((-.17, 1.02), .29, 18, 'sol', 1), ((.22, 1.12), .19, 12, 'menta', -1.5), ((.16, .76), .22, 14, 'azul', -1.3)]; rs = []
    for (x, z), r, n, c, v in gs: g = dentada(c, r, n, .06, (x, -.09, z), 5 if r > .2 else 4); rs.append((g, v)); o.append(g)
    P.append(('mente', o + aba('coral', .6), -.5, .62, .50)); PECA['rodas'] = rs
    # Python: janela de código
    o = [chapa('noite', arred(1.3, .92, .08), .06, loc=(0, 0, .56), bis=.015), chapa('#28336F', arred(1.3, .16, .07), .07, loc=(0, -.005, .94), bis=.01)] + [bola(c, .032, (-.54 + i * .1, -.05, .94), esc=(1, .5, 1)) for i, c in enumerate(('coral', 'sol', 'menta'))]
    for i, (a, bs) in enumerate(((0, (('lilas', .2), ('sol', .32), ('ceu', .12))), (.12, (('coral', .16), ('branco', .26))), (.24, (('menta', .3), ('sol', .16), ('lilas', .2))), (.12, (('ceu', .22), ('branco', .14))), (0, (('coral', .14), ('menta', .4))))):
        x = -.52 + a
        for c, w in bs: o.append(caixa(c, (w, .03, .055), (x + w / 2, -.045, .8 - i * .115), bis=.015)); x += w + .05
    o += [caixa('cinza', (.2, .06, .16), (0, .02, .08), bis=.015), cil('cinza', .26, .035, (0, 0, .03), bis=.01, n=40)]
    P.append(('python', o, 1.72, -.78, .52))
    # Inglês: balões
    f = forma(arred(.95, .52, .16)).union(Polygon([(-.25, -.2), (-.02, -.22), (-.3, -.46)])); f2 = forma(arred(.7, .42, .14)).union(Polygon([(.2, -.15), (.0, -.16), (.24, -.38)]))
    o = [caixa('roxo', (.07, .05, .66), (-.2, .03, .33), bis=.012), caixa('#E0A915', (.07, .05, .42), (.42, .07, .2), bis=.012), grupo([chapa('roxo', f, .06, bis=.02), letra('branco', 'Hello!', .23, .03, (0, -.045, 0), bis=.004)], loc=(-.12, 0, .86)), grupo([chapa('sol', f2, .06, bis=.02), letra('noite', 'Olá!', .2, .03, (0, -.045, 0), bis=.004)], loc=(.42, .06, .52))]
    P.append(('ingles', o + [caixa('roxo', (.95, .3, .05), (.1, .04, .02), bis=.02)], -1.86, .02, .54))
    # Português: pena e tinteiro
    ob_ = [torno('azul', [(0, 0), (.3, 0), (.32, .06), (.3, .26), (.16, .34), (.15, .42), (.19, .44), (.19, .5), (0, .5)], (0, 0, 0), suave=0, n=48, bis=.012), torno('tinta', [(0, .44), (.14, .44), (.14, .455), (0, .455)], suave=0, n=32), anel('sol', .335, .3, .04, (0, 0, .0), bis=.008) if False else cil('sol', .325, .04, (0, 0, .17), bis=.01), chapa('branco', arred(.3, .17, .03), .03, loc=(0, -.31, .16), bis=.006), letra('noite', 'Aa', .13, .015, (0, -.33, .16), bis=.002)]
    pena = lambda u, v: (.05 + .62 * u + .16 * math.sin(v * 3.14) * 0, 0, .5 + 1.0 * u); F = redondo([(0, 0), (.1, .22), (.15, .6), (.05, 1.02), (-.06, .7), (-.09, .3)], .05); o = ob_ + [grupo([chapa('coral', F, .025, bis=.008), tubo('#8E2F1D', [(0, -.02, -.28), (.01, -.02, .3), (.04, -.02, .95)], .012)] + [tubo('#D9553B', [(.0 + .02 * k / 8, -.018, .1 + k * .1), (.1 + .02 * math.sin(k), -.018, .2 + k * .1)], .005) for k in range(7)] + [tubo('#D9553B', [(.0 + .02 * k / 8, -.018, .1 + k * .1), (-.055, -.018, .19 + k * .1)], .005) for k in range(6)], loc=(.02, 0, .55), rot=(0, 24, 0))]
    P.append(('portugues', o, .5, -1.1, .60))
    # Modelação 3D: cubo de arestas com um cubo cheio lá dentro
    def arestas(c, s, r):
        O = []
        for a in (-1, 1):
            for b in (-1, 1): O += [tubo(c, [(-s, a * s, b * s), (s, a * s, b * s)], r), tubo(c, [(a * s, -s, b * s), (a * s, s, b * s)], r), tubo(c, [(a * s, b * s, -s), (a * s, b * s, s)], r)]
        return O + [bola('sol', r * 2.1, (a * s, b * s, d * s)) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]
    g = grupo(arestas('ceu', .3, .016) + [caixa('azul', (.34, .34, .34), bis=.03)], loc=(0, 0, .62)); PECA['cubo'] = g
    P.append(('cubo', [g, caixa('noite', (.62, .62, .06), (0, 0, .03), bis=.015), cil('cinza', .03, .22, (0, 0, .16), bis=.005, n=20)] + [tubo(c, [(0, -.33, .07), q_], .012) for c, q_ in (('coral', (.3, -.33, .07)), ('menta', (0, -.33, .3)))], -.64, -1.08, .56))
    # Desenho: lápis e compasso cruzados por trás do esquadro
    lap = [chapa('sol', [(-.07, .16), (.07, .16), (.07, 1.1), (-.07, 1.1)], .12, bis=.03), chapa('barro', [(-.07, .16), (.07, .16), (0, 0)], .1, bis=.01), chapa('noite', [(-.022, .05), (.022, .05), (0, 0)], .11, bis=.004), caixa('cinza', (.15, .13, .1), (0, 0, 1.13), bis=.015), caixa('rosa', (.14, .12, .13), (0, 0, 1.23), bis=.04)] + [caixa('#E0A915', (.012, .13, .9), (x, 0, .63), bis=.003) for x in (-.03, .03)]
    esq = [chapa('menta', redondo([(-.5, 0), (.62, 0), (-.5, .95)], .03), .04, loc=(0, -.06, 0), bis=.008, furos=[redondo([(-.33, .15), (.16, .15), (-.33, .56)], .03)])] + [caixa('noite', (.006, .02, .07 if i % 5 == 0 else .04), (-.42 + i * .045, -.085, .04 if i % 5 else .05), bis=.001) for i in range(21)]
    P.append(('desenho', esq + [grupo(lap, loc=(.42, -.0, .02), rot=(0, 16, 0))] + [caixa('menta', (1.2, .3, .04), (.06, -.02, .015), bis=.015)], .72, .2, .43))
    # Teologia: vitral em arco
    arco_ = lambda w, h: [(-w, 0), (w, 0), (w, h)] + [(w * math.cos(R(a)), h + w * 1.15 * math.sin(R(a))) for a in range(10, 171, 10)] + [(-w, h)]
    o = [chapa('lilas', arco_(.42, .62), .1, bis=.02), chapa('#6B4FE0', arco_(.35, .62), .11, bis=.01)]; vq = random.Random(3); base = forma(arco_(.32, .62)); cs = ['coral', 'sol', 'menta', 'ceu', 'rosa', 'azul']
    for i in range(8):
        a0, a1 = i * 45 + 22, (i + 1) * 45 + 22; s = Polygon([(0, .62), (1.5 * math.cos(R(a0)), .62 + 1.5 * math.sin(R(a0))), (1.5 * math.cos(R(a1)), .62 + 1.5 * math.sin(R(a1)))]).intersection(base).buffer(-.014); o.append(chapa(cs[i % 6], s.difference(Point(0, .62).buffer(.13)), .125, bis=.006))
    o += [disco('branco', .11, .14, (0, 0, .62), bis=.012), chapa('sol', redondo([(0, .7), (.03, .65), (.08, .62), (.03, .59), (0, .54), (-.03, .59), (-.08, .62), (-.03, .65)], .008), .16, bis=.004)]
    P.append(('teologia', o + aba('lilas', .9), 2.1, .42, .47)); return P
PECA = {}; ESC = dict(python=.84, desenho=.84, mente=.94, teologia=.95, ingles=.95)
def cenario(qual, camara, mira):
    limpa(); esq, dir = grupo(metade(-1)), grupo(metade(1))
    # título na capa (a capa é o lado de baixo da metade esquerda)
    tit = [letra('branco', 'ESTUDAR', .5, .05, (0, 0, .75), bis=.008), anel('sol', .72, .66, .04, (0, 0, -.18), bis=.01)] + [chapa('sol', redondo([(math.cos(R(90 + i * 36)) * (.46 if i % 2 == 0 else .2), -.18 + math.sin(R(90 + i * 36)) * (.46 if i % 2 == 0 else .2)) for i in range(10)], .03), .06, bis=.015)] + [chapa('#6C86FF', arred(W - .1, H - .1, .1), .02, bis=.004, furos=[arred(W - .2, H - .2, .07)])]
    g = grupo(tit, loc=(-(W / 2 + .1), 0, -.5), rot=(90, 0, 180)); g.parent = esq
    lom = caixa('#2A43D6', (.5, H + .3, .1), (0, 0, -.44), bis=.04)
    folhas_ = []
    for k in range(3):
        o = superf('branco', lambda u, v: (u * W * .985, (v - .5) * (H - .05), .0), 26, 2, .014); sk = o.shape_key_add(name='b') if False else None; folhas_.append(o); PECA.setdefault('fl', []).append([v.co.copy() for v in o.data.vertices])
    P = []
    for n, ob_, x, y, q in pecas():
        g = grupo(ob_, loc=(x, y, .015)); g.scale = (ESC.get(n, 1),) * 3; P.append((g, q, ob_))
    F0 = H / (H + .66); fio = lambda u, v: ((v - .5) * .17, H / 2 - .02 - u * (H + .66), .022 - .62 * max(0, (u - F0) / (1 - F0)) ** 1.35); fita = superf('coral', fio, 70, 3, .018)
    mesa = []
    raiz = bpy.data.objects.new('raiz', None); bpy.context.collection.objects.link(raiz)
    for o in [esq, dir, lom, fita] + folhas_ + [g for g, _, _ in P]: o.parent = raiz
    def todos(o):
        yield o
        for f in o.children: yield from todos(f)
    cam = camara(20, .8)
    def q(t, i, n):
        a = S(.0, .26, t); th = L(180, 0, a); esq.rotation_euler = (0, R(th), 0); lom.hide_render = a < .15; lom.scale = (L(.3, 1, a), 1, 1); fu = S(.27, .5, t); fita.hide_render = fu <= .01; [setattr(v, 'co', fio(k // 4 / 70 * max(fu, .01), k % 4 / 3)) for k, v in enumerate(fita.data.vertices)]
        for k, o in enumerate(folhas_):   # folhas a virar, da direita para a esquerda, a dobrar com o ar
            u = S(.13 + k * .055, .36 + k * .055, t); o.hide_render = u <= 0 or u >= 1; an = L(0, math.pi, u); cur = .75 * math.sin(math.pi * u)
            for v, c in zip(o.data.vertices, PECA['fl'][k]): s = c.x / W; b = an - cur * s * s * 1.1 + cur * .25; v.co = (c.x * math.cos(b), c.y, c.x * math.sin(b) + .03 + k * .004)
        for g, d, ob_ in P:
            m = mola(d, d + .2, t); g.rotation_euler = (R(L(86, 0, m)), 0, 0); vis = t > d
            for o in todos(g): o.hide_render = not vis
        for g, v in PECA['rodas']: g.rotation_euler = (0, R(v * 260 * t), 0)
        PECA['cubo'].rotation_euler = (R(18), R(20), R(320 * t))
        raiz.rotation_euler = (0, 0, R(L(-34, -13, S(0, .8, t)))); raiz.location = (L(-W / 2 * .8, .05, a), L(.8, 0, a), 0)
        mira(cam, L(16.4, 17.2, S(.1, .5, t)), L(1.15, .78, S(.12, .6, t)), (0, L(0, .12, S(.2, .6, t)), L(-.1, .3, S(.2, .6, t))))
    return q
