from detalhe import *
from lote1 import estrela_
def letra_(*a, **k): return letra(*a, **k)
@ob
def outra():
    from shapely.geometry import Point
    def peca(c, d, loc, rot, L):
        f = forma(arred(1.5, 1.5, .1))
        for (x, z), k in zip(((0, .75), (.75, 0), (0, -.75), (-.75, 0)), L):
            if not k: continue
            b = Point(x * (1 + .2 * k), z * (1 + .2 * k)).buffer(.25, 24); p = Point(x, z).buffer(.17, 16); f = f.union(b).union(p) if k > 0 else f.difference(b).difference(p)
        f = f.buffer(-.04, 8).buffer(.08, 8).buffer(-.04, 8); grupo([chapa(d, f, .42, bis=.09), chapa(c, f.buffer(-.08, 12), .48, bis=.06)] + costura([(x, -.25, z) for x, z in circ(.27, 24)], 'branco', .15, .015, fecha=True), loc=loc, rot=rot)
    peca('laranja', '#E0761E', (-.62, 0, -.42), (0, 4, 0), (1, 1, 0, -1)); peca('azul', '#2A43D6', (1.12, -.06, -.36), (0, 4, 0), (1, 0, -1, -1)); peca('menta', '#0FA47C', (-.35, -.2, 1.4), (0, -16, 0), (1, 0, -1, 1)); return dict(yaw=-20, alt=.22)
@ob
def pagina_unica():
    janela(2.15, 3.5, .34, .26, 'azul', r=.2, url=True); y = -.19
    chapa('sol', arred(1.86, .86, .09), .06, loc=(0, y, .84), bis=.02); caixa('noite', (.8, .06, .13), (-.42, y - .04, 1.04), bis=.045); caixa('noite', (.56, .06, .13), (-.54, y - .04, .86), bis=.045); chapa('coral', arred(.46, .17, .08), .09, loc=(-.58, y - .05, .62), bis=.03); disco('laranja', .27, .08, (.52, y - .04, .84), bis=.03); disco('branco', .16, .11, (.52, y - .05, .84), bis=.03)
    for i, c in enumerate(('menta', 'ceu', 'rosa')): x = -.62 + i * .62; chapa(c, arred(.54, .46, .08), .07, loc=(x, y, .1), bis=.02); [caixa('cinza', (w, .05, .05), (x, y, -.23 - k * .09), bis=.02) for k, w in enumerate((.46, .34))]
    chapa('papel', arred(1.86, .56, .08), .05, loc=(0, y, -.72), bis=.015); disco('azul', .15, .07, (-.68, y - .03, -.72), bis=.02); [caixa('noite' if k == 0 else 'cinza', (w, .05, .06), (-.42 + w / 2, y - .03, -.6 - k * .12), bis=.02) for k, w in enumerate((.6, 1.1, .8))]
    chapa('noite', redondo([(-.94, -1.12), (.94, -1.12), (.94, -1.58), (-.94, -1.58)], .06), .06, loc=(0, y, 0), bis=.02); [bola('sol', .06, (-.7 + i * .2, y - .05, -1.35), esc=(1, .5, 1)) for i in range(3)]; caixa('cinza', (.5, .05, .06), (.5, y - .04, -1.35), bis=.02)
    caixa('cinza', (.05, .06, .8), (.98, y + .0, .7), bis=.02); g = [cil('sol', .17, .5, bis=.08)] ; bpy.data.objects.remove(g[0]); OBJ.pop(); cursor('noite', (.42, -.44, -.02), .55); return dict(yaw=-24, alt=.2)
@ob
def pista():
    g = [anel('sol', .72, .42, .24, (0, 0, 1.0), bis=.08), anel('#E9A914', .64, .5, .29, (0, 0, 1.0), bis=.03)] + [disco('sol', .2, .24, (.78 * math.cos(R(a)), 0, 1.0 + .78 * math.sin(R(a))), bis=.07) for a in (90, 180, 0)] + [disco('coral', .1, .29, (.78 * math.cos(R(a)), 0, 1.0 + .78 * math.sin(R(a))), bis=.03) for a in (90, 180, 0)]
    g += [torno('sol', [(0, .34), (.2, .32), (.24, .24), (.15, .16), (.22, .08), (.15, 0), (.12, -.1), (.12, -1.4), (.16, -1.46), (.12, -1.55), (0, -1.58)])] + [toro('#E9A914', .125, .02, (0, 0, -.2 - i * .1), rot=(90, 0, 0)) for i in range(4)]
    g += [chapa('sol', F, .15, bis=.04) for F in ([(.08, -.78), (.62, -.78), (.62, -.98), (.42, -.98), (.42, -1.06), (.62, -1.06), (.62, -1.38), (.36, -1.38), (.36, -1.24), (.24, -1.24), (.24, -1.38), (.08, -1.38)],)] + [bola('#E9A914', .05, (.52, -.08, -.88)), bola('#E9A914', .05, (.52, -.08, -1.22))]
    grupo(g, loc=(.1, 0, 0), rot=(0, 36, 0)); corda('coral', [(.55, 0, 1.25), (.3, -.2, 1.05), (-.2, -.3, .75), (-.75, -.3, .35)], .035, '#D94F35', .1, 80); g = [chapa('branco', redondo([(-.55, .42), (0, .72), (.55, .42), (.55, -.62), (-.55, -.62)], .1), .1, bis=.03, furos=[circ(.08, 20, 0, .48)]), letra('azul', '?', .75, .08, (0, -.08, -.12), bis=.02), toro('sol', .1, .025, (0, -.03, .48))]; grupo(g, loc=(-.9, -.32, -.18), rot=(0, 22, 0)); return dict(yaw=-18, alt=.2)
@ob
def podio():
    for x, h, c, d, n in ((-1.05, 1.15, 'ceu', '#5FB0F2', '2'), (0, 1.75, 'sol', '#F0AE1E', '1'), (1.05, .8, 'coral', '#D94F35', '3')):
        caixa(c, (1.02, 1.05, h), (x, 0, -1.3 + h / 2), bis=.05); caixa(d, (1.08, 1.12, .1), (x, 0, -1.3 + h), bis=.035); chapa('branco', arred(.56, .56, .28), .05, loc=(x, -.54, -1.3 + h - .46), bis=.015); letra('noite', n, .46, .07, (x, -.6, -1.3 + h - .46), bis=.015); caixa(d, (1.04, 1.07, .1), (x, 0, -1.24), bis=.02)
    superf('#D94F35', lambda u, v: (-.3 + .6 * v, -.62 - 1.0 * u, -1.29 + .0 * u), 6, 3, .04); [costura([(x, -.64, -1.265), (x, -1.6, -1.265)], 'sol', .16, .013) for x in (-.24, .24)]
    torno('sol', [(0, 0), (.24, 0), (.24, .05), (.08, .1), (.06, .22), (.2, .32), (.34, .56), (.38, .82), (.4, .86), (.34, .86), (.28, .6), (0, .45)], (0, 0, .5)); [tubo('sol', [(s * .34, 0, 1.28), (s * .56, 0, 1.24), (s * .5, 0, .98), (s * .22, 0, .88)], .035, suave=True) for s in (-1, 1)]; chapa('branco', redondo(estrela_(.13, .06), .01), .04, loc=(0, -.36, 1.08), bis=.012)
    q = random.Random(5); K = ('azul', 'menta', 'rosa', 'coral', 'branco', 'roxo'); [caixa(K[i % 6], (.13, .02, .07), (q.uniform(-1.6, 1.6), q.uniform(-.5, .4), q.uniform(.75, 1.75)), rot=(q.uniform(0, 180), q.uniform(0, 180), q.uniform(0, 180)), bis=.006) for i in range(18)]; return dict(yaw=-20, alt=.3)
@ob
def quadro():
    F = arred(2.36, 1.62, .03); chapa('#E9A914', arred(3.1, 2.36, .08), .22, bis=.06, furos=[F]); chapa('sol', arred(2.94, 2.2, .06), .32, bis=.07, furos=[arred(2.56, 1.82, .03)]); costura(em3(arred(2.42, 1.68, .03), -.12), '#C98712', .12, .02, fecha=True)
    for sx in (-1, 1):
        for sz in (-1, 1): bola('#E9A914', .17, (sx * 1.38, -.12, sz * 1.02), esc=(1, .55, 1)); bola('sol', .1, (sx * 1.38, -.2, sz * 1.02), esc=(1, .55, 1)); [chapa('sol', redondo([(0, 0), (.32 * sx, .05 * sz), (.1 * sx, .16 * sz)], .04), .1, loc=(sx * 1.3 - sx * .42, -.14, sz * 1.02 - (0 if k else 0)), bis=.03) for k in (0,)]
    cl = forma(arred(2.3, 1.56, .02)); chapa('ceu', cl, .05, loc=(0, .06, 0), bis=.008); disco('sol', .24, .06, (.62, 0, .34), bis=.02); [chapa('branco', forma([(x + a, z + b) for a, b in redondo([(-.3, -.06), (-.18, .06), (0, .14), (.18, .05), (.3, -.06)], .05)]), .06, loc=(0, -.0, 0), bis=.02) for x, z in ((-.62, .46), (.05, .56))]
    for c, P, y in (('#8FA6FF', [(-1.2, -.8), (-1.0, -.1), (-.55, .28), (-.1, -.12), (.3, .1), (.8, -.16), (1.2, .02), (1.2, -.8)], 0), ('azul', [(-1.2, -.8), (-1.2, -.3), (-.7, -.02), (-.2, -.4), (.35, -.16), (1.2, -.42), (1.2, -.8)], -.04), ('menta', [(-1.2, -.8), (-1.2, -.46), (-.4, -.56), (.4, -.42), (1.2, -.6), (1.2, -.8)], -.08)): chapa(c, forma(redondo(P, .06)).intersection(cl), .06, loc=(0, y, 0), bis=.015)
    for x, z, e in ((-.82, -.42, 1), (-.58, -.5, .75), (.86, -.45, .9)): [chapa('#0FA47C', [(x - .13 * e * k, z + .16 * e * (2 - i)), (x + .13 * e * k, z + .16 * e * (2 - i)), (x, z + .16 * e * (2 - i) + .24 * e)], .06, loc=(0, -.13 - .01 * i, 0), bis=.015) for i, k in enumerate((.7, 1, 1.25))]
    tubo('noite', [(-1.0, .02, 1.16), (0, .02, 1.62), (1.0, .02, 1.16)], .025); disco('cinza', .08, .12, (0, 0, 1.64), bis=.02); tubo('noite', [(0, .1, 1.2), (0, -.4, 1.5), (0, -.62, 1.42)], .035, suave=True) if False else None
    chapa('noite', arred(.62, .17, .03), .05, loc=(0, -.17, -1.09), bis=.015); [paraf((s * .24, -.2, -1.09), .03, 'sol', 30) for s in (-1, 1)]; caixa('sol', (.28, .02, .03), (0, -.2, -1.09), bis=.005); return dict(yaw=-24, alt=.18)
@ob
def quimica():
    V = vidro('#DDF1FF', .3); torno('menta', [(0, -1.22), (.98, -1.2), (1.1, -1.08), (1.02, -.8), (.72, -.28), (0, -.27)]); torno('#7FF0CC', [(0, -.28), (.72, -.28), (.68, -.2), (0, -.19)]); torno(V, [(1.06, -1.28), (1.18, -1.12), (1.1, -.82), (.62, .02), (.36, .42), (.33, .6), (.33, 1.25)])
    toro('branco', .35, .06, (0, 0, 1.27), rot=(90, 0, 0)); torno('terra', [(0, 1.2), (.26, 1.2), (.32, 1.55), (.3, 1.6), (0, 1.6)]); [bola('#8F4A22', .02, P3(a, .3, 1.42 + .07 * (a % 3 - 1))) for a in range(0, 360, 41)]
    q = random.Random(2); [bola('branco' if i % 3 else '#7FF0CC', r, (q.uniform(-.5, .5), q.uniform(-.75, -.45), z)) for i, (r, z) in enumerate(((.1, -.95), (.07, -.7), (.05, -.55), (.12, -.62), (.06, -1.0), (.08, -.82)))]; [bola('#7FF0CC', r, (x, 0, z)) for r, x, z in ((.12, -.18, .02), (.08, .14, .24), (.06, -.04, .5), (.045, .08, .78))]
    for i in range(5): z = -1.0 + i * .2; r = 1.17 - max(0, z + .85) * .56; tubo('branco', [(r * math.sin(R(a)), -r * math.cos(R(a)), z) for a in range(28, 28 + (26 if i % 2 == 0 else 15), 3)], .02)
    # suporte com argola e lamparina
    toro('noite', 1.06, .055, (0, 0, -1.36), rot=(90, 0, 0)); [tubo('noite', [(1.02 * math.cos(R(a)), 1.02 * math.sin(R(a)), -1.36), (1.3 * math.cos(R(a)), 1.3 * math.sin(R(a)), -2.3)], .055) for a in (30, 150, 270)]; torno('azul', [(0, -2.34), (.46, -2.34), (.5, -2.24), (.42, -2.06), (.16, -1.98), (.14, -1.9), (0, -1.9)]); cil('cinza', .17, .08, (0, 0, -1.94), bis=.02); torno('laranja', [(0, -1.9), (.13, -1.82), (.15, -1.7), (.06, -1.5), (0, -1.42)]); torno('sol', [(0, -1.88), (.07, -1.82), (.08, -1.74), (0, -1.58)], (0, -.1, 0)); return dict(yaw=-18, alt=.24)
@ob
def renovar():
    # parede: metade antiga com fendas, metade acabada de pintar
    chapa('cinza', arred(3.1, 2.5, .12), .14, loc=(0, .5, 0), bis=.04); [tubo('#6672AE', [(x + a, .42, z + b) for a, b in P], .018) for x, z, P in ((-1.1, .7, ((0, 0), (.12, -.2), (.02, -.4), (.2, -.6))), (-1.3, -.6, ((0, 0), (.2, .1), (.3, -.1), (.5, 0))))]
    D = [(-.35, 1.18), (1.48, 1.18), (1.48, -.55)]; x = 1.48; import itertools
    B = [(1.48, -.6), (1.32, -.95), (1.2, -.62), (1.0, -.55), (.88, -1.05), (.74, -.6), (.45, -.52), (.36, -.8), (.22, -.55), (-.05, -.5), (-.16, -.72), (-.28, -.45), (-.35, -.4)]; chapa('menta', redondo([(-.35, 1.18), (1.48, 1.18)] + B, .07), .1, loc=(0, .4, 0), bis=.03); [bola('menta', .06, (x, .36, z), esc=(1, .6, 1.4)) for x, z in ((.9, -1.14), (1.31, -1.05))]
    g = [cil('coral', .34, 1.5, rot=(0, 90, 0), bis=.06)] + [toro('#D94F35', .343, .012, (x, 0, 0), rot=(0, 0, 90)) for x in (-.6, -.4, -.2, 0, .2, .4, .6)] + [cil('cinza', .2, 1.62, rot=(0, 90, 0), bis=.03), cil('noite', .08, 1.74, rot=(0, 90, 0), bis=.02)]
    g += [tubo('noite', [(.86, 0, 0), (1.14, 0, 0), (1.14, -.1, -.62), (.0, -.2, -.72), (0, -.24, -1.0)], .05), bola('noite', .06, (.86, 0, 0)), cil('cinza', .1, .12, (0, -.26, -1.06), bis=.03), torno('sol', [(0, -2.05), (.1, -2.04), (.15, -1.95), (.13, -1.6), (.15, -1.3), (.1, -1.12), (0, -1.1)], (0, -.26, 0))] + [toro('#E9A914', .145, .016, (0, -.26, -1.35 - i * .11), rot=(90, 0, 0)) for i in range(4)] + [bola('noite', .05, (0, -.4, -1.95))]
    grupo(g, loc=(.2, -.12, .3), rot=(0, -10, 0)); return dict(yaw=-24, alt=.22)
@ob
def rever():
    # os cartões que voltam: duas setas à volta de um cartão
    for k, (c, d, a0) in enumerate((('menta', '#0FA47C', 18), ('azul', '#2A43D6', 198))):
        P = [(1.42 * math.cos(R(a)), 1.42 * math.sin(R(a))) for a in range(a0, a0 + 128, 4)] + [(1.12 * math.cos(R(a)), 1.12 * math.sin(R(a))) for a in range(a0 + 124, a0 - 1, -4)]; e = a0 + 124; u = (math.cos(R(e)), math.sin(R(e))); t = (-u[1], u[0]); m = (1.27 * u[0], 1.27 * u[1]); S = [(m[0] + u[0] * .36 - t[0] * .02, m[1] + u[1] * .36 - t[1] * .02), (m[0] + t[0] * .52, m[1] + t[1] * .52), (m[0] - u[0] * .36 - t[0] * .02, m[1] - u[1] * .36 - t[1] * .02)]
        f = forma(P).union(forma(S)).buffer(-.03, 8).buffer(.06, 8).buffer(-.03, 8); chapa(d, f, .34, bis=.09); chapa(c, f.buffer(-.07, 10), .4, bis=.06)
    grupo([chapa('ceu', arred(1.0, 1.32, .14), .08, loc=(.1, .1, .02), rot=(0, 10, 0), bis=.025), chapa('branco', arred(1.0, 1.32, .14), .1, bis=.03), chapa('sol', arred(.84, .5, .09), .12, loc=(0, 0, .32), bis=.03), letra('noite', '?', .4, .05, (0, -.08, .32), bis=.01), caixa('cinza', (.66, .12, .08), (0, 0, -.08), bis=.03), caixa('cinza', (.5, .12, .08), (-.08, 0, -.26), bis=.03), disco('menta', .1, .13, (.3, 0, -.48), bis=.03)], loc=(0, -.05, 0), rot=(0, -6, 0)); return dict(yaw=-20, alt=.16)
@ob
def sino():
    g = [torno('sol', [(0, 1.02), (.2, 1.02), (.5, .84), (.62, .46), (.68, .0), (.78, -.42), (.98, -.72), (1.14, -.9), (1.16, -1.0), (1.06, -1.04), (.9, -.92), (.7, -.55), (0, -.5)][::-1])] + [toro('#E9A914', r, w, (0, 0, z), rot=(90, 0, 0)) for r, w, z in ((.625, .035, .42), (.66, .025, .28), (.9, .04, -.64), (1.13, .05, -.95))]
    g += [cil('#E9A914', .16, .14, (0, 0, 1.08), bis=.04), toro('sol', .17, .06, (0, 0, 1.3)), bola('#D98E10', .24, (0, 0, -1.08)), cil('#D98E10', .06, .4, (0, 0, -.8))] + [chapa('branco', redondo(estrela_(.11, .05), .01), .04, loc=(.735 * math.sin(R(a)), -.735 * math.cos(R(a)), -.14), rot=(-8, 0, a), bis=.012) for a in range(-60, 61, 40)]
    for s in (-1, 1): g += [chapa('coral', redondo([(s * .08, 1.12), (s * .62, 1.42), (s * .7, .98)], .1), .16, loc=(0, -.16, 0), bis=.06), chapa('#D94F35', redondo([(s * .04, 1.06), (s * .3, 1.02), (s * .46, .5), (s * .3, .58), (s * .18, .46)], .03), .08, loc=(0, -.42 + .0 * s, 0), rot=(0, 0, 0), bis=.025)]
    g.append(bola('#D94F35', .13, (0, -.28, 1.1))); grupo(g, rot=(0, 14, 0))
    for s in (-1, 1): [tubo('branco', [(s * r * math.cos(R(a)), 0, -.35 + r * math.sin(R(a))) for a in range(-14, 31, 5)], .045) for r in (1.42, 1.66)]
    return dict(yaw=-16, alt=.2)
@ob
def site_pro():
    # portátil com teclado a sério e um site aberto
    chapa('cinza', arred(3.3, 2.2, .18), .13, loc=(0, -.35, -1.0), rot=(90, 0, 0), bis=.045); chapa('#C5CEF2', arred(3.2, 2.1, .15), .05, loc=(0, -.35, -.93), rot=(90, 0, 0), bis=.01); chapa('noite', arred(2.86, 1.08, .06), .03, loc=(0, -.02, -.9), rot=(90, 0, 0), bis=.008)
    for i in range(5):
        n = (13, 13, 12, 11, 7)[i]; L = [1] * n if i < 4 else [1.1, 1.1, 1.1, 5.2, 1.1, 1.1, 1.1]; T_ = sum(L); x = -1.38
        for l in L: w = 2.76 * l / T_; caixa('#28336F' if not (i == 1 and l == 1 and abs(x) < .1) else 'sol', (w - .035, .165, .05), (x + w / 2, .4 - i * .205, -.875), bis=.016); x += w
    chapa('#AEB9E8', arred(1.0, .62, .07), .03, loc=(0, -.98, -.9), rot=(90, 0, 0), bis=.008); caixa('#8A97CE', (.5, .04, .03), (0, -1.44, -.95), bis=.01); [cil('noite', .07, .05, (x, y, -1.09), bis=.01) for x in (-1.45, 1.45) for y in (-1.25, .55)]
    g = [chapa('noite', arred(3.3, 2.16, .16), .12, loc=(0, 0, 1.1), bis=.04), chapa('branco', arred(3.08, 1.88, .05), .06, loc=(0, -.05, 1.12), bis=.01), disco('cinza', .025, .04, (0, -.07, 2.12), bis=.005)]; Y = -.09
    g += [caixa('azul', (3.04, .05, .22), (0, Y, 1.94), bis=.01), bola('sol', .06, (-1.38, Y - .03, 1.94), esc=(1, .5, 1))] + [caixa('branco', (.26, .04, .05), (.35 + i * .36, Y - .03, 1.94), bis=.015) for i in range(3)] + [chapa('coral', arred(.32, .14, .06), .06, loc=(1.34, Y - .02, 1.94), bis=.02)]
    g += [caixa('noite', (1.1, .05, .15), (-.88, Y, 1.62), bis=.05), caixa('noite', (.8, .05, .15), (-1.03, Y, 1.42), bis=.05), caixa('cinza', (.95, .04, .06), (-.955, Y, 1.23), bis=.02), chapa('coral', arred(.52, .18, .09), .08, loc=(-1.17, Y - .01, 1.04), bis=.025), chapa('sol', arred(1.34, .84, .1), .07, loc=(.74, Y, 1.34), bis=.02), disco('laranja', .27, .06, (.55, Y - .05, 1.34), bis=.02), chapa('branco', redondo([(-.09, .13), (-.09, -.13), (.14, 0)], .03), .06, loc=(.56, Y - .09, 1.34), bis=.012), caixa('noite', (.36, .04, .07), (1.12, Y - .04, 1.44), bis=.02), caixa('#C98712', (.44, .04, .05), (1.16, Y - .04, 1.29), bis=.015)]
    for i, c in enumerate(('menta', 'rosa', 'ceu')): x = -1.0 + i * 1.0; g += [chapa(c, arred(.9, .34, .06), .06, loc=(x, Y, .62), bis=.02), caixa('cinza', (.6, .04, .05), (x - .13, Y, .36), bis=.015)]
    grupo(g, loc=(0, .72, -.96), rot=(-14, 0, 0)); cil('noite', .06, 2.4, (0, .72, -.9), rot=(0, 90, 0), bis=.02); return dict(yaw=-28, alt=.42)
@ob
def telefone():
    # telefone de disco com fio enrolado
    P = redondo([(-1.0, -.75), (1.0, -.75), (.98, -.45), (.4, .42), (-.5, .5), (-.95, -.4)], .16); superfic = chapa('coral', P, 2.1, rot=(0, 0, 90), bis=.16); caixa('#D94F35', (2.3, 2.12, .16), (0, 0, -.76), bis=.07); [cil('noite', .13, .1, (x, y, -.87), bis=.02) for x in (-.85, .85) for y in (-.8, .8)]
    g = [cil('noite', .72, .08, bis=.03), cil('branco', .66, .12, bis=.02), cil('noite', .27, .2, bis=.03), cil('sol', .2, .23, bis=.03), chapa('coral', circ(.63, 72), .07, loc=(0, 0, .1), rot=(90, 0, 0), bis=.02, furos=[circ(.098, 24, .46 * math.cos(R(a)), .46 * math.sin(R(a))) for a in range(0, 300, 30)] + [circ(.25, 40)])]
    for i, a in enumerate(range(0, 300, 30)): n = letra('noite', str((i + 1) % 10), .15, .02, (.46 * math.cos(R(a)), -.46 * math.sin(R(a)) * -1 * -1, .075), rot=(-90, 0, 0), bis=.002); g.append(n)
    g.append(tubo('cinza', [(.42, -.6, .15), (.58, -.42, .15), (.6, -.3, .15)], .03)); grupo(g, loc=(0, -.72, .02), rot=(57, 0, 0))
    for s in (-1, 1): caixa('#D94F35', (.2, .34, .34), (s * .52, .02, .56), bis=.07); tubo('#D94F35', [(s * .52, -.26, .6), (s * .52, -.2, .78)], .07); tubo('#D94F35', [(s * .52, .3, .6), (s * .52, .24, .78)], .07)
    a = [tubo('coral', [(-1.2, 0, .8), (-.8, 0, 1.03), (0, 0, 1.12), (.8, 0, 1.03), (1.2, 0, .8)], .17, suave=True)]
    for s in (-1, 1): a += [cil('coral', .4, .34, (s * 1.24, 0, .74), rot=(0, s * -10, 0), bis=.1), cil('noite', .36, .12, (s * 1.27, 0, .54), rot=(0, s * -10, 0), bis=.04), toro('sol', .4, .025, (s * 1.24, 0, .72), rot=(90, 0, s * 10))]
    fio_mola('noite', [(-1.35, 0, .5), (-1.75, -.2, .1), (-1.8, -.4, -.5), (-1.5, -.6, -.8), (-1.05, -.4, -.72)], .085, .026, 30); chapa('branco', arred(.6, .2, .05), .04, loc=(.0, -1.05, -.55), rot=(-8, 0, 0), bis=.01); return dict(yaw=-24, alt=.42)
@ob
def trabalhos():
    # pasta de trabalho aberta: a pala levantada, o forro, o bolso, e os papéis, o portátil e os lápis a sair de dentro
    [chapa(c, arred(3.0, 1.5, .24), .1, loc=(0, y, -.7), bis=.04) for c, y in (('#D94F35', .48), ('coral', -.46))]; [caixa('#D94F35', (.12, .98, 1.32), (s * 1.44, 0, -.72), bis=.05) for s in (-1, 1)]; caixa('#B83E27', (2.9, .98, .14), (0, 0, -1.38), bis=.05); caixa('#5C2A1A', (2.78, .82, .06), (0, 0, -1.2), bis=.01)
    for s in (-1, 1): [caixa('#C2452C', (.05, .1, 1.24), (s * 1.505, y, -.72), bis=.02) for y in (-.26, 0, .26)]   # foles dos lados
    tubo('#F2806A', [(-1.42, -.46, .02), (1.42, -.46, .02)], .055); tubo('#F2806A', [(-1.42, .48, .02), (1.42, .48, .02)], .055)
    costura(em3(redondo([(-1.36, .55), (1.36, .55), (1.36, -.6), (1.2, -.62), (-1.2, -.62), (-1.36, -.6)], .1), -.525), 'sol', .15, .017, (0, 0, -.7), True)
    # bolso da frente, com a pala pequena e o fecho
    chapa('#E86650', arred(1.9, .86, .16), .14, loc=(0, -.56, -.92), bis=.05); costura(em3(arred(1.74, .7, .12), -.64), 'sol', .14, .015, (0, 0, -.92), True); chapa('sol', arred(.42, .3, .06), .1, loc=(0, -.65, -.62), bis=.03); disco('noite', .05, .06, (0, -.71, -.59), bis=.01); caixa('noite', (.035, .05, .1), (0, -.71, -.66), bis=.005)
    for s in (-1, 1): x = s * 1.16; chapa('terra', arred(.24, .7, .06), .08, loc=(x, -.55, -.44), bis=.025); chapa('sol', arred(.4, .34, .07), .1, loc=(x, -.6, -.6), bis=.03, furos=[arred(.25, .19, .03)]); caixa('sol', (.045, .06, .22), (x, -.65, -.58), bis=.012); [bola('sol', .07, (s * 1.36, -.5, -1.3))]
    # a pala, aberta para trás, com o forro à vista
    g = [chapa('coral', redondo([(-1.5, 0), (1.5, 0), (1.5, .98), (1.22, 1.24), (-1.22, 1.24), (-1.5, .98)], .16), .12, loc=(0, .06, 0), bis=.045), chapa('#FFD08A', redondo([(-1.36, .06), (1.36, .06), (1.36, .92), (1.14, 1.11), (-1.14, 1.11), (-1.36, .92)], .12), .05, loc=(0, -.02, 0), bis=.015)] + costura(em3(redondo([(-1.27, .14), (1.27, .14), (1.27, .88), (1.08, 1.03), (-1.08, 1.03), (-1.27, .88)], .1), -.05), '#D98F2C', .14, .014, fecha=True)
    for s in (-1, 1): g += [chapa('terra', arred(.24, .5, .06), .06, loc=(s * 1.0, -.03, 1.2), bis=.02), disco('#8F4A22', .03, .04, (s * 1.0, -.07, 1.3), bis=.004)]
    g += [tubo('terra', [(-.5, .1, 1.2), (-.46, .14, 1.46), (-.18, .16, 1.6), (.18, .16, 1.6), (.46, .14, 1.46), (.5, .1, 1.2)], .085, suave=True)] + [toro('#8F4A22', .086, .02, (x, .16, 1.6), rot=(0, 0, 90)) for x in (-.12, 0, .12)]; grupo(g, loc=(0, .5, .02), rot=(-24, 0, 0))
    # o que sai de dentro
    def folha(x, y, z, r, c, h, W, extra=None): o = [chapa(c, arred(.96, h, .06), .04, bis=.012)] + [caixa('azul' if k == 0 else 'cinza', (w, .03, .055), (-.36 + w / 2, -.03, h / 2 - .2 - k * .15), bis=.018) for k, w in enumerate(W)]; o += extra or []; grupo(o, loc=(x, y, z), rot=(0, r, 0))
    folha(-.86, .18, .36, -12, 'branco', 1.7, (.42, .66, .6, .5)); folha(-.02, .26, .56, 3, 'ceu', 1.86, (.4, .66), [chapa('branco', arred(.72, .6, .05), .03, loc=(0, -.03, .1), bis=.008), disco('sol', .09, .04, (.2, -.05, .24), bis=.01, n=28), chapa('menta', redondo([(-.3, -.14), (-.06, .16), (.08, .02), (.18, .12), (.32, -.14)], .03), .04, loc=(0, -.045, .02), bis=.008)])
    folha(.8, .1, .3, 13, 'branco', 1.6, (.34, .64, .56), [chapa(c, [(-.3 + i * .16, -.36), (-.18 + i * .16, -.36), (-.18 + i * .16, -.36 + h_), (-.3 + i * .16, -.36 + h_)], .05, loc=(0, -.03, .02), bis=.01) for i, (c, h_) in enumerate((('coral', .2), ('sol', .34), ('menta', .28), ('azul', .46)))])
    grupo([chapa('#28336F', arred(1.5, 1.05, .09), .08, bis=.025), chapa('noite', arred(1.38, .93, .06), .06, loc=(0, -.03, 0), bis=.01)] + [caixa(c, (w, .03, .05), (x + w / 2, -.07, .3 - i * .12), bis=.015) for i, (x, c, w) in enumerate(((-.56, 'lilas', .3), (-.44, 'sol', .52), (-.44, 'menta', .4), (-.32, 'coral', .46)))], loc=(-.3, -.12, .06), rot=(0, -5, 0))
    for x, c, r, h in ((.72, 'sol', 9, .5), (.94, 'coral', 15, .4), (1.12, 'menta', 21, .28)): grupo([cil(c, .075, 1.2, n=6, bis=.01), cil('#FFE3B8', .075, .16, (0, 0, .68), r2=.02, bis=.004, n=24), cil('noite', .022, .05, (0, 0, .765), r2=.004, bis=.001, n=16)], loc=(x, -.24, h - .18), rot=(0, r, 0))
    grupo([caixa('#C5CEF2', (.24, .035, 1.25), bis=.01)] + [caixa('noite', (.1 if i % 5 == 0 else .06, .02, .012), (.07 if i % 5 else .05, -.022, .52 - i * .05), bis=.001) for i in range(18)], loc=(.46, -.2, .42), rot=(0, 5, 0)); return dict(yaw=-20, alt=.42)
@ob
def xp():
    F = [(.35, 1.55), (-.98, -.22), (-.16, -.22), (-.46, -1.6), (1.0, .34), (.16, .34), (.78, 1.55)]; f = forma(redondo(F, .07)); chapa('#E9A914', f.buffer(.07, 12), .5, bis=.12); chapa('sol', f.buffer(-.02), .58, bis=.09); chapa('#FFE38A', f.buffer(-.17, 12), .62, bis=.04)
    toro('azul', 1.62, .05, (0, 0, -.05), rot=(66, 0, -14)); toro('ceu', 1.62, .025, (0, 0, .06), rot=(66, 0, -14)); 
    for a, c, r in ((200, 'coral', .17), (330, 'menta', .13), (75, 'roxo', .12)): m = Euler((R(66), 0, R(-14))).to_matrix() @ Vector((1.62 * math.cos(R(a)), 0, 1.62 * math.sin(R(a)))); bola(c, r, (m.x, m.y, m.z - .05)); bola('branco', r * .28, (m.x - r * .4, m.y - r * .75, m.z - .05 + r * .4))
    g = [chapa('noite', arred(.92, .5, .16), .16, bis=.05), letra('sol', '+XP', .34, .06, (0, -.1, 0), bis=.01)]; grupo(g, loc=(.95, -.42, -1.0), rot=(0, -8, 0)); [chapa('branco', redondo(estrela_(.16, .05, 4), .01), .07, loc=p, bis=.02) for p in ((-1.05, -.2, 1.05), (1.25, -.1, .95))]; return dict(yaw=-20, alt=.2)
@ob
def cartao_digital():
    chapa('cinza', arred(1.82, 3.5, .32), .3, bis=.07); chapa('noite', arred(1.76, 3.44, .29), .33, bis=.04); chapa('branco', arred(1.6, 3.28, .22), .06, loc=(0, -.16, 0), bis=.015); chapa('noite', arred(.5, .13, .06), .05, loc=(0, -.185, 1.5), bis=.02); [caixa('#7F8CC4', (.05, .14, h), (.92, 0, z), bis=.015) for h, z in ((.4, .8),)]; [caixa('#7F8CC4', (.05, .14, .3), (-.92, 0, z), bis=.015) for z in (.95, .55)]
    y = -.2; chapa('azul', redondo([(-.8, 1.36), (.8, 1.36), (.8, .62), (-.8, .62)], .08), .05, loc=(0, y, 0), bis=.015); [disco(c, r, .03, (x, y - .03, z), bis=.005) for c, r, x, z in (('ceu', .16, -.52, 1.12), ('menta', .1, .56, .86), ('sol', .08, .5, 1.2))]
    disco('branco', .42, .1, (0, y - .02, .62), bis=.03); chapa('sol', circ(.36, 48), .13, loc=(0, y - .02, .62), bis=.03); chapa('coral', forma(circ(.26, 40, 0, -.3)).intersection(forma(circ(.35, 48))), .17, loc=(0, y - .03, .62), bis=.03); bola('#C97A4A', .145, (0, y - .1, .68), esc=(1, .55, 1.1)); chapa('noite', forma(circ(.165, 32, 0, .1)).difference(forma(arred(.4, .2, .02)).buffer(0)), .16, loc=(0, y - .06, .64), bis=.03)
    caixa('noite', (.74, .06, .12), (0, y, .06), bis=.045); caixa('cinza', (1.02, .05, .07), (0, y, -.12), bis=.025)
    for i, c in enumerate(('menta', 'azul', 'coral')):
        z = -.44 - i * .38; chapa(c, arred(1.32, .3, .13), .12, loc=(0, y, z), bis=.04); disco('branco', .1, .05, (-.48, y - .07, z), bis=.015); caixa('branco', (.56, .05, .07), (.02, y - .06, z), bis=.025)
        if i == 0: tubo(c, [(-.51, y - .11, z + .035), (-.51, y - .11, z - .01), (-.45, y - .11, z - .035)], .017)
        if i == 1: bola(c, .032, (-.48, y - .11, z + .015)); caixa(c, (.02, .03, .05), (-.48, y - .11, z - .03), bis=.004)
        if i == 2: disco(c, .045, .03, (-.48, y - .1, z), bis=.005)
    caixa('noite', (.5, .05, .04), (0, y + .01, -1.54), bis=.015); g = [chapa('#25CFA0', forma(arred(.82, .62, .22, 12)).union(forma([(-.2, -.2), (-.32, -.5), (.1, -.24)])), .22, bis=.07), disco('branco', .06, .06, (-.18, -.12, .02), bis=.01), disco('branco', .06, .06, (0, -.12, .02), bis=.01), disco('branco', .06, .06, (.18, -.12, .02), bis=.01)]; grupo(g, loc=(1.02, -.32, -.75), rot=(0, 6, 0)); return dict(yaw=-24, alt=.16)
@ob
def cartoes():
    def c_(c, d, loc, rot, s): g = [chapa('branco', arred(1.5, 2.1, .18), .1, bis=.035), chapa(c, arred(1.32, 1.92, .13), .13, bis=.03), chapa(d, arred(1.14, 1.74, .1), .14, bis=.01, furos=[arred(1.06, 1.66, .08)])] + [disco(d, .07, .15, (sx * .43, 0, sz * .7), bis=.01) for sx in (-1, 1) for sz in (-1, 1)] + (s or []); grupo(g, loc=loc, rot=rot)
    c_('sol', '#E9A914', (1.05, .5, -.18), (0, 27, 0), None); c_('coral', '#D94F35', (.62, .28, -.04), (0, 15, 0), None)
    c_('azul', '#8FA6FF', (-.3, 0, 0), (0, -7, 0), [letra('branco', '?', 1.2, .12, (0, -.12, .1), bis=.035), caixa('ceu', (.62, .17, .07), (0, 0, -.62), bis=.025)])
    g = [chapa('branco', arred(1.05, .72, .12), .1, bis=.03)]; g.append(visto('menta', (-.26, -.1, 0), .62, r=.05)); g += [caixa('cinza', (.42, .12, .08), (.24, 0, .1), bis=.03), caixa('cinza', (.3, .12, .08), (.18, 0, -.1), bis=.03)]; grupo(g, loc=(.62, -.62, -.98), rot=(0, 6, 0)); return dict(yaw=-20, alt=.18)
