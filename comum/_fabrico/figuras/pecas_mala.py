# PRONEX · mala rígida de quem sabe fazer: fechos, cantoneiras, espuma recortada e cinco ferramentas verdadeiras, uma por cada tipo de trabalho.
from detalhe import *
import lote1, solido
from shapely.geometry import Point, LineString, Polygon, box
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); L = lambda a, b, t: a + (b - a) * t
def mola(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return 0 if t == 0 else 1 if t == 1 else 2 ** (-8 * t) * math.sin((t * 6.2 - .75) * 2.0944) + 1
ALTO = .92; W, D, A = 5.4, 3.3, .82
def apanha(f, esc, cent=True):
    """corre um dos objetos da casa e devolve-o num grupo, centrado, para o pôr onde for preciso"""
    antes = set(bpy.data.objects); f(); novos = [o for o in bpy.data.objects if o not in antes]; tops = [o for o in novos if o.parent is None]; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    vs = [o.matrix_world @ v.co for o in novos if o.type == 'MESH' for v in o.evaluated_get(dg).data.vertices][::7]; c = Vector([(min(v[i] for v in vs) + max(v[i] for v in vs)) / 2 for i in range(3)])
    g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g)
    for o in tops: o.parent = g; o.location = Vector(o.location) - c
    p = bpy.data.objects.new('p', None); bpy.context.collection.objects.link(p); g.parent = p; g.scale = (esc,) * 3; return p
def casco(h, tampa=False):
    """metade da mala, de boca para cima: paredes com nervuras, cantoneiras com rebites, vedante"""
    o = [chapa('azul', arred(W, D, .32), h, loc=(0, 0, h / 2), rot=(-90, 0, 0), bis=.022, furos=[arred(W - .3, D - .3, .22)]), chapa('#2A43D6', arred(W - .1, D - .1, .28), .16, loc=(0, 0, .08), rot=(-90, 0, 0), bis=.05), chapa('noite', arred(W - .1, D - .1, .28), .06, loc=(0, 0, h - .01), rot=(-90, 0, 0), bis=.02, furos=[arred(W - .24, D - .24, .22)])]
    for x in [-2.0 + i * .5 for i in range(9)]:
        for s in (-1, 1): o.append(caixa('#2A43D6', (.14, .07, h * .62), (x, s * (D / 2 + .01), h * .42), bis=.03))
    for y in (-.9, -.3, .3, .9):
        for s in (-1, 1): o.append(caixa('#2A43D6', (.07, .14, h * .62), (s * (W / 2 + .01), y, h * .42), bis=.03))
    for sx in (-1, 1):
        for sy in (-1, 1):
            c = forma(arred(W + .1, D + .1, .36)).intersection(box(*(sorted([sx * (W / 2 - .42), sx * (W / 2 + .2)])[:1] + sorted([sy * (D / 2 - .42), sy * (D / 2 + .2)])[:1] + sorted([sx * (W / 2 - .42), sx * (W / 2 + .2)])[1:] + sorted([sy * (D / 2 - .42), sy * (D / 2 + .2)])[1:]))).difference(forma(arred(W - .06, D - .06, .3)))
            o.append(chapa('sol', c, .3, loc=(0, 0, .16), rot=(-90, 0, 0), bis=.03)); o += [bola('#E0A915', .035, (sx * (W / 2 + .055), sy * (D / 2 - .3), .2)), bola('#E0A915', .035, (sx * (W / 2 - .3), sy * (D / 2 + .055), .2))]
    return o
LUG = dict(foto=(-1.6, .55, 1.02), video=(.35, .6, .92), fones=(1.75, .35, .9), design=(-.55, -.95, .8), som=(1.65, -.95, .0))
def cenario(qual, camara, mira):
    limpa(); base = casco(A)
    # espuma em camadas com os recortes
    cort = [forma(arred(1.75, 1.1, .16)).buffer(0)]; from shapely import affinity as af
    rec = [af.translate(forma(arred(1.7, 1.2, .2)), -1.62, -.62), af.translate(forma(arred(1.45, 1.15, .14)), .2, -.62), af.translate(forma(circ(.78, 48)), 1.72, -.36), af.translate(af.rotate(forma(arred(2.9, .56, .24)), 0), -.95, .92), af.translate(forma(arred(1.2, .5, .2)), 1.6, .95)]
    base += [chapa('noite', arred(W - .34, D - .34, .2), .1, loc=(0, 0, .2), rot=(-90, 0, 0), bis=.01)]
    for i, c in enumerate(('#28336F', '#323F86', '#28336F')): base.append(chapa(c, arred(W - .34, D - .34, .2), .14, loc=(0, 0, .33 + i * .145), rot=(-90, 0, 0), bis=.025, furos=rec))
    for x, y, t in ((-1.62, 1.33, 'FOTOGRAFIA'), (.2, 1.33, 'VÍDEO'), (1.72, 1.33, 'SOM'), (-1.62, -1.33, 'DESIGN'), (1.6, -1.33, 'PROGRAMAÇÃO')): base += [caixa('sol', (.13 * len(t) + .14, .2, .03), (x, y * .985 - (.06 if y > 0 else -.05), .7), bis=.012), grupo([letra('noite', t, .13, .02, bis=.002)], loc=(x, y * .985 - (.06 if y > 0 else -.05), .72), rot=(-90, 0, 0))]
    # fechos, asa e pés
    fe = []
    for s in (-1, 1): base += [caixa('cinza', (.62, .1, .36), (s * 1.45, -D / 2 - .06, .5), bis=.03)] + [cil('noite', .03, .11, (s * 1.45 + dx, -D / 2 - .07, .4), rot=(90, 0, 0), bis=.006, n=20) for dx in (-.24, .24)]; g = grupo([caixa('sol', (.44, .09, .5), (0, -.03, .16), bis=.04), caixa('#E0A915', (.3, .06, .12), (0, -.09, .26), bis=.03), cil('cinza', .05, .5, (0, 0, -.06), rot=(0, 90, 0), bis=.01, n=24)], loc=(s * 1.45, -D / 2 - .13, .5)); fe.append(g)
    base += [caixa('cinza', (.16, .2, .26), (s * .62, -D / 2 - .1, .46), bis=.03) for s in (-1, 1)] + [tubo('noite', [(-.62, -D / 2 - .16, .46), (-.6, -D / 2 - .5, .44), (-.42, -D / 2 - .62, .43), (.42, -D / 2 - .62, .43), (.6, -D / 2 - .5, .44), (.62, -D / 2 - .16, .46)], .075, suave=True)] + [tubo('coral', [(-.36, -D / 2 - .62, .43), (.36, -D / 2 - .62, .43)], .11)] + [toro('#D9553B', .11, .014, (-.3 + i * .1, -D / 2 - .62, .43), rot=(0, 0, 90)) for i in range(7)]
    G = grupo(base + fe)
    # tampa com dobradiças, bolsa e autocolantes
    ta = casco(.5); ta += [chapa('#323F86', arred(W - .34, D - .34, .2), .1, loc=(0, 0, .24), rot=(-90, 0, 0), bis=.02)] + [grupo([caixa('noite', (.42, .07, .3), bis=.02), cil('cinza', .06, .46, (0, 0, -.16), rot=(0, 90, 0), bis=.01, n=24)], loc=(s * 1.4, -D / 2 - .04, .46)) for s in (-1, 1)]
    x = [grupo([chapa('coral', arred(2.5, 1.5, .1), .06, bis=.02)] + costura(em3(arred(2.36, 1.36, .08), -.045), 'sol', .14, .016, fecha=True) + [chapa('branco', arred(1.0, 1.24, .04), .05, loc=(-.5, .06, .3), bis=.01), chapa('ceu', arred(1.0, 1.24, .04), .05, loc=(.4, .09, .42), rot=(0, 6, 0), bis=.01)] + [caixa('cinza', (.5, .02, .05), (-.55, .02, .8 - i * .1), bis=.01) for i in range(2)], loc=(-.95, .05, -.1)),
         grupo([disco('menta', .46, .05, bis=.015), chapa('branco', forma(circ(.4, 48)).difference(forma(circ(.36, 48))), .06, bis=.008), visto('branco', (0, -.05, 0), .8, .05, .05)], loc=(1.75, 0, .85), rot=(0, 12, 0))]
    ta += [grupo([chapa('#6C86FF', arred(W - .9, D - .9, .2), .03, bis=.01, furos=[arred(W - 1.05, D - 1.05, .16)]), letra('branco', 'TRABALHOS', .62, .05, (0, 0, .16), bis=.01), letra('sol', 'PRONEX', .34, .05, (0, 0, -.5), bis=.008)], loc=(0, 0, -.015), rot=(90, 0, 0))]; xx = grupo(x, loc=(0, 0, .32), rot=(-90, 0, 0)); ta.append(xx); T_ = grupo(ta); piv = bpy.data.objects.new('piv', None); bpy.context.collection.objects.link(piv); piv.location = (0, D / 2, A); T_.parent = piv; T_.location = (0, D / 2, 0)
    # as ferramentas
    IT = dict(foto=apanha(lote1.foto, .42), video=apanha(lote1.video, .4), fones=apanha(lote1.fones, .43), design=apanha(lote1.design, .5), som=None); import lote3; IT['som'] = apanha(lote3.python, .36)
    BA = dict(foto=((-1.62, .62), .62, (0, 0, 0)), video=((.2, .62), .6, (0, 0, 0)), fones=((1.72, .36), .6, (0, 0, 0)), design=((-1.0, -.92), .6, (0, 0, 0)), som=((1.6, -.95), .55, (0, 0, 0)))
    SO = dict(foto=((-1.95, -.1, 2.35), -8, .30), video=((.0, .55, 3.25), 6, .36), fones=((1.95, .0, 2.55), 10, .42), design=((-.85, -1.0, 1.42), -6, .48), som=((1.25, -1.05, 1.2), 8, .54))
    raiz = bpy.data.objects.new('raiz', None); bpy.context.collection.objects.link(raiz)
    for o in [G, piv] + list(IT.values()): o.parent = raiz
    cam = camara(20, .5)
    def fam(o):
        yield o
        for f in o.children: yield from fam(f)
    def q(t, i, n):
        for k, g in enumerate(fe): u = mola(.04 + k * .04, .14 + k * .04, t); g.rotation_euler = (R(115 * u), 0, 0)
        ab = S(.14, .34, t) + .05 * math.sin(math.pi * S(.3, .46, t)); piv.rotation_euler = (R(180 - 0 - 108 * ab) if False else 0, 0, 0); piv.rotation_euler = (R(L(180, 72, ab)), 0, 0); T_.location = (0, -D / 2 * -1, 0)
        for g in IT.values():
            for o in fam(g): o.hide_render = ab < .06
        for nome, g in IT.items():
            (bx, by), bz, _ = BA[nome]; (fx, fy, fz), yw, d = SO[nome]; u = mola(d, d + .26, t); v = S(d, d + .2, t); bal = S(d + .2, d + .3, t) * .05 * math.sin((t - d) * 16 + fx)
            g.location = (L(bx, fx, u), L(by, fy, u), L(bz, fz, u) + bal); g.rotation_euler = (R(L(-90, 0, v)), 0, R(L(0, yw + 14, v) + 3 * math.sin((t - d) * 11) * v)); k = L(.86, 1.06, v); g.scale = (k,) * 3
        raiz.rotation_euler = (0, 0, R(L(-30, -14, S(0, .8, t)))); mira(cam, L(17.6, 20.6, S(.02, .2, t)), L(.62, .36, S(.12, .6, t)), (0, L(0, .3, S(.1, .5, t)), L(.35, 1.76, S(.05, .24, t))))
    return q
