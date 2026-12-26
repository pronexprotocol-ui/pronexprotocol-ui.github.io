from detalhe import *
from lote1 import estrela_
@ob
def python():
    chapa('#1B2460', arred(3.2, 2.45, .26), .34, bis=.09); chapa('noite', arred(3.02, 2.0, .14), .1, loc=(0, -.17, -.14), bis=.03)
    for i, c in enumerate(('coral', 'sol', 'menta')): bola(c, .08, (-1.38 + i * .23, -.18, 1.04), esc=(1, .6, 1))
    chapa('noite', arred(1.0, .26, .08), .08, loc=(-.18, -.17, 1.02), bis=.02); letra('branco', 'jogo.py', .19, .03, (-.18, -.22, 1.03), bis=.003); caixa('#141B4E', (.36, .04, 1.92), (-1.3, -.215, -.14), bis=.01)
    L = [[(.34, 'roxo'), (.5, 'sol')], [(0, 0), (.42, 'coral'), (.3, 'ceu'), (.5, 'menta')], [(0, 0), (0, 0), (.6, 'ceu'), (.22, 'branco')], [(0, 0), (0, 0), (.36, 'coral'), (.7, 'sol')], [(0, 0), (.5, 'roxo'), (.26, 'branco')], [(.72, 'menta'), (.4, 'ceu')]]
    for i, l in enumerate(L):
        z = .62 - i * .295; letra('cinza', str(i + 1), .16, .025, (-1.31, -.24, z), bis=.003); x = -.96
        for w, c in l:
            if not c: x += .26; continue
            caixa(c, (w, .07, .125), (x + w / 2, -.235, z), bis=.045); x += w + .1
    caixa('branco', (.035, .06, .2), (.4, -.24, -.86), bis=.01); caixa('#28336F', (.07, .05, 1.8), (1.4, -.215, -.14), bis=.02); caixa('cinza', (.07, .07, .6), (1.4, -.22, .4), bis=.03)
    for s, x in ((-1, .74), (1, 1.42)): tubo('ceu', [(x + s * -.14, -.62, -.62), (x + s * .16, -.62, -.95), (x + s * -.14, -.62, -1.28)], .085)
    tubo('sol', [(1.17, -.62, -.52), (.99, -.62, -1.38)], .085); return dict(yaw=-22, alt=.22)
@ob
def modelacao3d():
    # uma chávena: metade ainda em malha, metade acabada, com o manipulador dos três eixos
    N = 24; perf = [(.02, -.8), (.55, -.8), (.7, -.72), (.8, -.45), (.86, -.05), (.9, .35), (.92, .72)]; pt = lambda i, k: (perf[k][0] * math.cos(2 * math.pi * i / N), perf[k][0] * math.sin(2 * math.pi * i / N), perf[k][1])
    M = lambda u, v, d=0: ((lambda k, f: ((perf[k][0] * (1 - f) + perf[k + 1][0] * f - d), perf[k][1] * (1 - f) + perf[k + 1][1] * f))(min(len(perf) - 2, int(v * (len(perf) - 1))), v * (len(perf) - 1) - min(len(perf) - 2, int(v * (len(perf) - 1)))))
    superf('coral', lambda u, v: (lambda q, a: (q[0] * math.cos(a), q[0] * math.sin(a), q[1]))(M(u, v), R(-75 + 180 * u)), 48, 30, .09)
    for i in range(N + 1):
        a = i * 360 / N
        if 105 <= a <= 285:
            tubo('noite', [(p[0] * math.cos(R(a)), p[0] * math.sin(R(a)), p[1]) for p in perf], .018, reto=True); [bola('sol' if (i + k) % 5 == 0 else 'branco', .038, (perf[k][0] * math.cos(R(a)), perf[k][0] * math.sin(R(a)), perf[k][1])) for k in range(1, len(perf))]
    for k in range(1, len(perf)): tubo('noite', [(perf[k][0] * math.cos(R(a)), perf[k][0] * math.sin(R(a)), perf[k][1]) for a in range(105, 286, 6)], .018)
    [tubo('#D94F35', [(.95 * math.cos(R(a)), .95 * math.sin(R(a)), .74) for a in range(-75, 106, 6)], .05)]
    tubo('coral', [(.84, 0, .45), (1.3, 0, .5), (1.45, 0, 0), (1.2, 0, -.45), (.8, 0, -.45)], .1, suave=True); cil('#8A4B2A', .82, .03, (0, 0, .5), bis=.01); [superf('branco', lambda u, v, x=x: (x + .07 * math.sin(u * 7) + .05 * (v - .5), .1, 1.0 + .5 * u + .0 * v), 16, 2, .03) for x in (-.1, .3)]
    for c, d in (('vermelho', (1, 0, 0)), ('azul', (0, 0, 1)), ('menta', (0, -1, 0))):
        o = Vector((-1.15, -1.0, -.8)); e = o + Vector(d) * .75; tubo(c, [tuple(o), tuple(e)], .035); cil(c, .1, .22, tuple(e + Vector(d) * .1), rot={(1, 0, 0): (0, 90, 0), (0, 0, 1): (0, 0, 0), (0, -1, 0): (90, 0, 0)}[d], r2=.01, bis=.008)
    bola('branco', .09, (-1.15, -1.0, -.8)); chapa('#28336F', arred(3.3, 3.0, .1), .05, loc=(0, 0, -.9), rot=(90, 0, 0), bis=.015); [caixa('#4A5BB0', (3.2, .014, .02), (0, -1.35 + i * .45, -.875), bis=.002) for i in range(7)]; [caixa('#4A5BB0', (.014, 2.9, .02), (-1.5 + i * .5, 0, -.875), bis=.002) for i in range(7)]
    return dict(yaw=-26, alt=.52)
@ob
def ofensiva():
    # fogueira: chamas em línguas, lenha com cascas e pedras à volta
    def lingua(c, x, y, z, h, w, a, b, esp=.34):
        P = [(.1, 1.12), (.13, .84), (.2, .66), (.36, .56), (.37, .78), (.46, .46), (.43, .16), (.26, -.05), (0, -.12), (-.27, -.05), (-.43, .17), (-.42, .42), (-.29, .33), (-.24, .52), (-.12, .74), (-.02, .9)]; P = [(px * w + a * max(0, pz) ** 2, pz * h) for px, pz in P]; return chapa(c, redondo(P, .055, 8), esp, loc=(x, y, z), rot=(0, b, 0), bis=esp * .42)
    lingua('coral', 0, .12, -.55, 2.15, 2.5, .22, 0, .6); lingua('coral', -.72, .0, -.5, 1.3, 1.5, -.25, -10, .5); lingua('coral', .74, .02, -.5, 1.45, 1.5, .2, 8, .5); lingua('laranja', .02, -.22, -.55, 1.55, 1.9, .12, 0, .5); lingua('laranja', -.5, -.24, -.52, .85, 1.0, -.12, -6, .4); lingua('laranja', .55, -.24, -.52, .95, 1.0, .15, 6, .4); lingua('sol', .02, -.45, -.55, 1.02, 1.3, -.08, 0, .36); lingua('branco', .03, -.6, -.52, .5, .62, .05, 0, .26)
    [bola(c, r, p) for c, r, p in (('coral', .09, (-.75, 0, 1.25)), ('sol', .07, (.8, -.1, 1.45)), ('laranja', .06, (-.35, -.1, 1.75)))]
    def tronco(loc, rz, ry, L=2.0, r=.19): grupo([cil('terra', r, L, bis=.03), cil('#FFD9A8', r * .86, L + .02, bis=.01), toro('#D9A066', r * .56, .014, (0, 0, L / 2 + .012), rot=(90, 0, 0)), toro('#D9A066', r * .3, .014, (0, 0, L / 2 + .012), rot=(90, 0, 0)), toro('#D9A066', r * .56, .014, (0, 0, -L / 2 - .012), rot=(90, 0, 0))] + [tubo('#8F4A22', [(r * math.cos(R(a)), r * math.sin(R(a)), -L * .42 + (a % 70) / 200), (r * math.cos(R(a + 5)), r * math.sin(R(a + 5)), L * .36 - (a % 50) / 160)], .014) for a in range(0, 360, 36)] + [cil('terra', .07, .24, (r * .9, 0, L * .2), rot=(0, 60, 0), bis=.02)], loc=loc, rot=(0, ry, rz))
    tronco((0, -.35, -.92), 18, 90); tronco((0, .1, -.86), -26, 90); tronco((.05, -.15, -.66), 78, 90, 1.7)
    q = random.Random(3)
    for i in range(13): a = i * 360 / 13; r = .23 + q.uniform(-.04, .05); bola(('cinza', '#7F8CC4', '#B9C2E8')[i % 3], r, (1.35 * math.cos(R(a)), 1.2 * math.sin(R(a)) - .1, -1.12), rot=(q.uniform(0, 40), 0, a), esc=(1.15, .9, .72))
    return dict(yaw=-18, alt=.3)
@ob
def feito():
    P = [((1.35 if i % 2 == 0 else 1.2) * math.cos(math.pi * i / 16), (1.35 if i % 2 == 0 else 1.2) * math.sin(math.pi * i / 16) + .2) for i in range(32)]
    for s in (-1, 1): F = [(s * .1, .1), (s * .75, -.1), (s * 1.05, -1.55), (s * .72, -1.38), (s * .52, -1.68)]; chapa('#0FA47C' if s > 0 else 'menta', F, .1, loc=(0, .22 + .03 * s, 0), bis=.03); costura([(s * .84, .15 + .03 * s, -.4), (s * .94, .15 + .03 * s, -1.3)], 'branco', .14, .013)
    chapa('#0FA47C', redondo(P, .12, 6), .42, bis=.12); disco('menta', 1.1, .46, (0, 0, .2), bis=.06); anel('branco', 1.0, .94, .5, (0, 0, .2), bis=.012); costura([(.84 * math.cos(R(a)), -.24, .2 + .84 * math.sin(R(a))) for a in range(0, 360, 6)], 'branco', .17, .016, fecha=True)
    G = forma([(-.62, .22), (-.42, .42), (-.14, .12), (.42, .74), (.64, .54), (-.12, -.32)]).buffer(.05, 12); chapa('branco', G, .26, loc=(0, -.26, .05), bis=.08); return dict(yaw=-24, alt=.18)
@ob
def ficha():
    chapa('papel', arred(2.1, 2.8, .14), .08, loc=(.16, .22, -.08), rot=(0, 4, 0), bis=.025); chapa('ceu', arred(2.1, 2.8, .14), .08, loc=(.08, .12, -.04), rot=(0, 2, 0), bis=.025)
    F = redondo([(-1.05, 1.4), (.5, 1.4), (1.05, .85), (1.05, -1.4), (-1.05, -1.4)], .1); chapa('branco', F, .1, bis=.03); superf('cinza', lambda u, v: (.5 + .55 * u * (1 - v) + .02, -.07 - .1 * math.sin(math.pi * v) * u, 1.4 - .55 * (u * 0 + 1) * (1 - 0) + .55 * v + .55 * (1 - v) * (1 - u) * 0), 8, 8, .03) if False else chapa('cinza', redondo([(.5, 1.36), (.5, .85), (1.01, .85)], .06), .05, loc=(0, -.08, 0), bis=.015)
    y = -.07; caixa('azul', (.95, .06, .17), (-.36, y, 1.06), bis=.05); caixa('ceu', (.55, .05, .09), (-.56, y, .84), bis=.03)
    [caixa('cinza', (w, .05, .08), (-.84 + w / 2, y, .56 - i * .19), bis=.03) for i, w in enumerate((1.68, 1.6, 1.68, 1.2))]
    for i in range(3):
        for j in range(3): chapa('sol' if i == 0 else ('papel' if (i + j) % 2 else '#D3DCFF'), arred(.52, .17, .03), .04, loc=(-.56 + j * .56, y, -.3 - i * .2), bis=.01)
    tubo('azul', [tuple(q) for q in ao_longo([(-.8, -.09, -1.15), (-.66, -.09, -.95), (-.56, -.09, -1.2), (-.4, -.09, -.98), (-.3, -.09, -1.16), (-.12, -.09, -1.05), (.1, -.09, -1.12)], 40)], .022); caixa('cinza', (1.0, .04, .018), (-.34, y, -1.24), bis=.004)
    P = [((.34 if i % 2 == 0 else .29) * math.cos(math.pi * i / 12), (.34 if i % 2 == 0 else .29) * math.sin(math.pi * i / 12)) for i in range(24)]; [chapa('#D94F35', [(s * .02, 0), (s * .22, -.06), (s * .26, -.56), (s * .13, -.47), (s * .02, -.55)], .04, loc=(.68, -.1, -1.05), bis=.012) for s in (-1, 1)]; chapa('coral', P, .1, loc=(.68, -.13, -1.02), bis=.03); chapa('branco', redondo(estrela_(.17, .08), .01), .05, loc=(.68, -.2, -1.02), bis=.015)
    tubo('noite', [(-.62, -.1, 1.05), (-.62, -.1, 1.5), (-.76, -.1, 1.58), (-.9, -.1, 1.5), (-.9, -.1, .92), (-.79, -.1, .84), (-.68, -.1, .92), (-.68, -.1, 1.36)], .032, suave=True) if False else tubo('cinza', [(-.86, .14, 1.0), (-.86, .14, 1.52), (-.74, .0, 1.62), (-.62, -.12, 1.52), (-.62, -.12, .98), (-.72, -.12, .88), (-.82, -.12, .98), (-.82, -.12, 1.38)], .034, suave=True); return dict(yaw=-22, alt=.22)
@ob
def teste():
    chapa('#E0761E', arred(2.35, 3.0, .24), .2, bis=.07); chapa('laranja', arred(2.25, 2.9, .2), .24, bis=.03); chapa('papel', arred(1.95, 2.5, .08), .05, loc=(.03, -.15, -.17), rot=(0, 1.5, 0), bis=.015); chapa('branco', arred(1.95, 2.5, .08), .06, loc=(0, -.19, -.15), bis=.015)
    chapa('cinza', arred(1.05, .3, .08), .12, loc=(0, -.2, 1.24), bis=.03); chapa('noite', redondo([(-.36, 1.28), (-.2, 1.62), (.2, 1.62), (.36, 1.28)], .08), .2, loc=(0, -.12, 0), bis=.04, furos=[circ(.075, 24, 0, 1.5)]); helice('#7F8CC4', .075, .02, 7, .74, (0, -.24, 1.32), rot=(0, 90, 0)); [paraf((s * .42, -.27, 1.2), .045) for s in (-1, 1)]
    caixa('azul', (.8, .05, .13), (-.42, -.23, .82), bis=.04)
    for i, w in enumerate((1.05, .86, .98, .7)):
        z = .42 - i * .46; chapa('#0FA47C' if i < 3 else 'cinza', arred(.34, .34, .07), .06, loc=(-.68, -.22, z), bis=.015); chapa('menta' if i < 3 else 'branco', arred(.27, .27, .05), .08, loc=(-.68, -.23, z), bis=.015)
        if i < 3: visto('branco', (-.69, -.3, z), .38, r=.028)
        caixa('cinza', (w, .05, .09), (-.4 + w / 2, -.23, z + .07), bis=.03); caixa('papel', (w * .7, .045, .07), (-.4 + w * .35, -.23, z - .09), bis=.02)
    disco('coral', .27, .05, (.68, -.23, .8), bis=.015); disco('branco', .22, .06, (.68, -.235, .8), bis=.01); letra('coral', '20', .24, .04, (.68, -.28, .8), bis=.006)
    g = [cil('azul', .12, 1.6, bis=.02, n=6, ang=40), cil('cinza', .125, .14, (0, 0, .86), bis=.02), cil('coral', .12, .2, (0, 0, 1.02), bis=.05), cil('#FFD9A8', .02, .3, (0, 0, -.95), r2=.12, bis=0), cil('noite', .004, .1, (0, 0, -1.06), r2=.04, bis=0)]; grupo(g, loc=(1.22, -.42, -.72), rot=(0, 28, 0)); return dict(yaw=-22, alt=.22)
@ob
def texto():
    # máquina de escrever
    c, d = 'azul', '#2A43D6'
    P = redondo([(.95, -.62), (-1.0, -.62), (-1.05, -.1), (-.5, .4), (.5, .62), (.95, .5)], .16); o = chapa(d, [(z, x) for z, x in P], 2.9, rot=(0, 0, 90), bis=.12)
    Q = [(y * .97, z * .97) for y, z in P]; chapa(c, Q, 2.66, rot=(0, 0, 90), bis=.06); [cil('noite', .13, .12, (x, y, -.68), bis=.03) for x in (-1.15, 1.15) for y in (-.7, .7)]
    # teclado em degraus
    T_ = ('QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM')
    for i, l in enumerate(T_):
        y0, z0 = -.62 - i * .24 + .12, .36 - i * .23
        for j, t in enumerate(l): x = (j - (len(l) - 1) / 2) * .255; cil('cinza', .03, .14, (x, y0, z0 - .06), bis=.005); cil('noite', .108, .05, (x, y0, z0), rot=(28, 0, 0), bis=.015); cil('branco' if (i + j) % 7 else 'sol', .088, .07, (x, y0 - .004, z0 + .006), rot=(28, 0, 0), bis=.015); o = letra('noite', t, .12, .02, (x, y0 - .024, z0 + .046), rot=(-62, 0, 0), bis=.002)
    caixa('noite', (1.5, .16, .07), (0, -1.2, -.3), rot=(28, 0, 0), bis=.03); chapa('noite', arred(1.5, .34, .1), .1, loc=(0, -.16, .6), rot=(60, 0, 0), bis=.03); [tubo('cinza', [(x * .09, -.3, .56), (x * .035, .02, .74)], .012) for x in range(-7, 8)]; [toro('coral', .2, .05, (s * .82, -.06, .68), rot=(70, 0, 0)) for s in (-1, 1)]; [cil('noite', .16, .06, (s * .82, -.06, .68), rot=(-20, 0, 0), bis=.02) for s in (-1, 1)]
    cil('noite', .2, 3.1, (0, .42, .92), rot=(0, 90, 0), bis=.03); [roda('sol', .27, .16, 20, .08, (s * 1.66, .42, .92), rot=(0, 0, 90)) for s in (-1, 1)]; tubo('cinza', [(-1.62, .3, 1.0), (-1.95, .0, 1.2), (-2.05, -.1, 1.22)], .04); bola('coral', .08, (-2.08, -.12, 1.22)); [caixa('cinza', (.1, .3, .34), (s * 1.42, .42, .84), bis=.03) for s in (-1, 1)]
    f = lambda u, v: ((u - .5) * 1.9, .24 + .16 * v + .22 * math.sin(v * 2.2), .95 + 1.75 * v); superf('branco', f, 6, 24, .035); [cil('coral', .05, .06, (x, .2, 1.08), rot=(0, 90, 0), bis=.01) for x in (-.5, .5)]; letra('azul', 'Era uma vez', .24, .03, (-.12, .53, 2.36), rot=(-8, 0, 0), bis=.003)
    for i, w in enumerate((1.5, 1.42, 1.5, .8)): v = .62 - i * .11; p = f(0, v); caixa('cinza', (w, .03, .055), (-.76 + w / 2, p[1] - .035, p[2]), bis=.015)
    letra('branco', 'PRONEX', .15, .02, (1.02, -1.0, -.44), rot=(8, 0, 0), bis=.002) if False else None; return dict(yaw=-24, alt=.5)
@ob
def foguetao():
    g = [torno('branco', [(.38, -1.0), (.56, -.8), (.7, -.3), (.72, .2), (.6, .78), (.42, 1.15), (.4, 1.18), (0, 1.2)]), torno('coral', [(.41, 1.17), (.27, 1.5), (.1, 1.76), (0, 1.82)]), cil('cinza', .02, .3, (0, 0, 1.95), bis=.004), bola('sol', .06, (0, 0, 2.1)), toro('#D94F35', .405, .03, (0, 0, 1.18), rot=(90, 0, 0))]
    g += [toro('azul', .705, .05, (0, 0, -.28), rot=(90, 0, 0)), toro('azul', .66, .035, (0, 0, -.46), rot=(90, 0, 0)), toro('cinza', .635, .012, (0, 0, .7), rot=(90, 0, 0)), toro('cinza', .725, .012, (0, 0, .05), rot=(90, 0, 0))]
    g += [bola('cinza', .022, P3(a, .642, .77)) for a in range(0, 360, 20)] + [bola('cinza', .022, P3(a, .5, -.86)) for a in range(0, 360, 24)] + [tubo('cinza', [P3(a, .727, .05), P3(a, .642, .7)], .01) for a in range(20, 380, 60)]
    g += [toro('azul', .27, .07, (0, -.68, .36)), disco('noite', .25, .1, (0, -.66, .36)), disco('ceu', .22, .14, (0, -.66, .36), bis=.04), bola('branco', .06, (-.08, -.74, .45), esc=(1, .4, 1))] + [bola('sol', .024, (.27 * math.cos(R(a)), -.755, .36 + .27 * math.sin(R(a)))) for a in range(0, 360, 45)] + [toro('azul', .13, .04, (0, -.72, -.1)), disco('ceu', .12, .1, (0, -.7, -.1), bis=.03)]
    for a in (0, 120, 240): F = redondo([(.5, -.2), (.95, -.72), (1.12, -1.35), (.98, -1.38), (.72, -1.05), (.42, -.95)], .07); g.append(grupo([chapa('coral', F, .14, bis=.045), chapa('#D94F35', redondo([(.72, -.62), (.9, -.85), (.98, -1.14), (.76, -.92), (.64, -.86)], .04), .17, bis=.02)], rot=(0, 0, a - 60)))
    g += [torno('noite', [(0, -.98), (.36, -.98), (.3, -1.08), (.38, -1.3), (.42, -1.33), (.36, -1.35), (.24, -1.12), (0, -1.1)]), toro('cinza', .33, .02, (0, 0, -1.14), rot=(90, 0, 0)), toro('cinza', .37, .02, (0, 0, -1.24), rot=(90, 0, 0))]
    g += [torno('laranja', [(0, -2.15), (.12, -1.92), (.3, -1.6), (.34, -1.4), (.28, -1.3), (0, -1.28)]), torno('sol', [(0, -1.94), (.1, -1.75), (.22, -1.52), (.24, -1.36), (0, -1.3)], (0, -.12, .0))]
    grupo(g, loc=(.25, 0, .25), rot=(0, 28, 0)); massas('branco', [(-1.0, 0, -1.72, .3), (-1.35, .05, -1.85, .26), (-.62, -.05, -1.92, .28), (-1.0, -.15, -2.02, .27), (-1.6, 0, -2.05, .2), (-.3, 0, -2.05, .2)]); [chapa('sol', redondo(estrela_(.15, .05, 4), .01), .08, loc=p, bis=.025) for p in ((-1.15, 0, 1.2), (1.6, 0, -.6), (-.75, 0, 1.75))]
    return dict(yaw=-16, alt=.16)
@ob
def ideia():
    V = vidro('#FFE08A', .62); torno(V, [(0, 1.5), (.3, 1.46), (.68, 1.22), (.92, .78), (.96, .4), (.84, 0), (.6, -.34), (.46, -.62), (.43, -.8)][::-1])
    cil('cinza', .1, .5, (0, 0, -.55), bis=.02); tubo('noite', [(-.1, 0, -.4), (-.36, 0, .2), (-.34, 0, .52)], .025); tubo('noite', [(.1, 0, -.4), (.36, 0, .2), (.34, 0, .52)], .025); helice('laranja', .11, .035, 6, .68, (0, 0, .54), rot=(0, 90, 0), luz=1.2); [bola('noite', .05, (s * .35, 0, .54)) for s in (-1, 1)]
    cil('cinza', .47, .1, (0, 0, -.85), bis=.03); torno('#B9C2E8', [(0, -.88), (.43, -.88), (.43, -1.36), (.3, -1.46), (0, -1.46)], suave=0); helice('#8A97CE', .43, .05, 4.2, .4, (0, 0, -1.1), n=48); torno('noite', [(0, -1.44), (.3, -1.44), (.24, -1.56), (.1, -1.62), (0, -1.63)]); bola('sol', .07, (0, 0, -1.63), esc=(1, 1, .6))
    for a in (-62, -31, 0, 31, 62): x, z = math.sin(R(a)), math.cos(R(a)); tubo('sol', [(1.24 * x, 0, .5 + 1.24 * z), ((1.62 if a % 2 == 0 else 1.5) * x, 0, .5 + (1.62 if a % 2 == 0 else 1.5) * z)], .06)
    tubo('branco', [(-.72 * math.cos(R(a)), -.5, .5 + .72 * math.sin(R(a))) for a in range(5, 56, 6)], .035); return dict(yaw=-16, alt=.16)
@ob
def inicio():
    z = janela(3.3, 2.6, .42, .26, 'azul', r=.24); y = -.19
    chapa('#DCE4FF', arred(3.0, 1.02, .1), .05, loc=(0, y + .02, .34), bis=.015); caixa('noite', (.95, .06, .15), (-.85, y - .03, .6), bis=.05); caixa('noite', (.7, .06, .15), (-.975, y - .03, .4), bis=.05); caixa('cinza', (.86, .05, .07), (-.895, y - .03, .2), bis=.025); chapa('coral', arred(.56, .2, .1), .1, loc=(-1.04, y - .04, -.02), bis=.03)
    # figura: montes, sol e casa
    chapa('ceu', arred(1.24, .86, .1), .07, loc=(.78, y - .02, .34), bis=.02); disco('sol', .15, .08, (1.08, y - .05, .56), bis=.03); chapa('menta', forma([(-.6, -.42), (-.3, .1), (0, -.2), (.25, .05), (.6, -.42)]).buffer(.0).intersection(forma(arred(1.2, .82, .08))), .1, loc=(.78, y - .05, .34), bis=.02); chapa('branco', [(-.16, -.36), (.16, -.36), (.16, -.12), (-.16, -.12)], .16, loc=(.72, y - .07, .34), bis=.02); chapa('coral', [(-.24, -.13), (.24, -.13), (0, .08)], .2, loc=(.72, y - .07, .34), bis=.02)
    for i, c in enumerate(('sol', 'rosa', 'menta')): x = -.99 + i * .99; chapa('papel', arred(.9, .74, .1), .05, loc=(x, y, -.68), bis=.015); chapa(c, arred(.78, .34, .07), .09, loc=(x, y - .03, -.52), bis=.025); caixa('noite', (.5, .05, .07), (x - .13, y - .03, -.8), bis=.02); caixa('cinza', (.66, .04, .05), (x - .05, y - .03, -.93), bis=.015)
    caixa('cinza', (.05, .05, .5), (1.58, y + .02, .3), bis=.02); cursor('noite', (1.02, -.42, -.62), .62); return dict(yaw=-22, alt=.2)
@ob
def lupa():
    # página por baixo, com uma palavra aumentada
    chapa('branco', arred(2.3, 2.7, .14), .08, loc=(-.35, .5, -.05), rot=(0, -8, 0), bis=.02); [caixa('cinza', (w, .05, .1), (-1.22 + w / 2 + i * .035, .44, 1.0 - i * .26), rot=(0, -8, 0), bis=.03) for i, w in enumerate((1.2, 1.75, 1.6, 1.75, 1.3, 1.7, 1.5, .9))]
    g = [toro('azul', .98, .13), roda('#2A43D6', 1.03, .16, 60, .03, furo=.93, bis=.02), disco('#CFE6FF', .9, .1, bis=.03), toro('ceu', .89, .03, (0, -.06, 0))]; g.append(letra('noite', 'Aa', 1.0, .1, (0, -.09, -.02), bis=.02)); g += [tubo('branco', [(.72 * math.cos(R(a)), -.09, .72 * math.sin(R(a))) for a in range(112, 163, 6)], .04), bola('branco', .045, (.72 * math.cos(R(100)), -.09, .72 * math.sin(R(100))))]
    g += [cil('cinza', .12, .32, (0, 0, -1.22), bis=.03), cil('sol', .17, .1, (0, 0, -1.4), bis=.03), torno('noite', [(0, -2.6), (.13, -2.58), (.19, -2.45), (.17, -2.1), (.19, -1.7), (.16, -1.45), (0, -1.44)])] + [toro('#28336F', .182, .022, (0, 0, -1.68 - i * .12), rot=(90, 0, 0)) for i in range(6)] + [cil('sol', .15, .07, (0, 0, -2.6), bis=.025)]
    grupo(g, loc=(.18, -.2, .3), rot=(0, -42, 0)); return dict(yaw=-18, alt=.2)
@ob
def mapa():
    Z = lambda x: .16 * abs(((x + 1.65) / 1.1) % 2 - 1); W = 3.3
    superf('#DDF5E6', lambda u, v: (-W / 2 + W * u, -1.15 + 2.3 * v, -1.1 + Z(-W / 2 + W * u)), 60, 4, .05)
    est = lambda c, P, r: tubo(c, [(q.x, q.y, -1.06 + Z(q.x)) for q in ao_longo([(x, y, 0) for x, y in P], 60)], r)
    est('branco', [(-1.6, .55), (-.8, .4), (-.2, -.1), (.6, .1), (1.6, -.4)], .07); est('branco', [(-.5, -1.1), (-.35, -.4), (-.1, .3), (.1, 1.1)], .06); est('ceu', [(-1.6, -.75), (-1.0, -.5), (-.75, -1.1)], .11)
    superf('menta', lambda u, v: (.5 + .95 * u, .42 + .58 * v, -1.065 + Z(.5 + .95 * u)), 30, 3, .03); [(cil('#8F4A22', .03, .14, (x, y, -.95 + Z(x)), bis=.004), cil('#0FA47C', .13, .3, (x, y, -.76 + Z(x)), r2=.01, bis=.015)) for x, y in ((.75, .72), (1.05, .85), (1.25, .6))]
    for x, y, h, c in ((-1.2, -.1, .3, 'sol'), (-.95, -.12, .44, 'laranja'), (1.05, -.85, .36, 'roxo'), (1.32, -.8, .24, 'rosa')): caixa(c, (.2, .22, h), (x, y, -1.05 + Z(x) + h / 2), bis=.025); [caixa('branco', (.05, .01, .05), (x + s * .05, y - .115, -1.05 + Z(x) + k), bis=.004) for s in (-1, 1) for k in (.1, .2)]
    Q = [q for q in ao_longo([(-1.1, .75, 0), (-.5, .55, 0), (-.25, .1, 0), (.02, -.06, 0)], 26)]; [tubo('coral', [(Q[i].x, Q[i].y, -1.02 + Z(Q[i].x)), (Q[i + 1].x, Q[i + 1].y, -1.02 + Z(Q[i + 1].x))], .03) for i in range(0, 25, 3)]
    torno('coral', [(0, -.96), (.05, -.8), (.22, -.42), (.5, .02), (.66, .44), (.6, .86), (.36, 1.12), (0, 1.2)], (.06, -.08, .05)); disco('#D94F35', .38, .3, (.06, -.62, .64), bis=.04); disco('branco', .31, .36, (.06, -.63, .64), bis=.04); chapa('azul', redondo(estrela_(.2, .095), .015), .08, loc=(.06, -.84, .64), bis=.02); toro('noite', .16, .03, (.06, -.08, -1.0), rot=(90, 0, 0)); return dict(yaw=-24, alt=.5)
@ob
def marca_site():
    C = (('azul', 'AZ'), ('menta', 'VE'), ('sol', 'AM'), ('coral', 'CO'), ('rosa', 'RO'))
    for i, (c, n) in enumerate(C): grupo([chapa('branco', arred(.82, 2.45, .1), .07, loc=(0, 0, 1.0), bis=.02), chapa(c, arred(.74, 1.7, .07), .09, loc=(0, 0, 1.32), bis=.02), caixa('noite', (.34, .1, .07), (-.16, 0, .3), bis=.02), caixa('cinza', (.5, .1, .045), (-.08, 0, .17), bis=.015)], loc=(-.1, .3 - i * .1, -1.1), rot=(0, -54 + i * 27, 0))
    disco('noite', .15, .75, (-.1, .1, -1.1), bis=.03); paraf((-.1, -.3, -1.1), .1)
    # logótipo inventado num cartão, com a grelha de construção
    chapa('branco', arred(1.7, 1.15, .12), .12, loc=(.95, -.62, -1.02), rot=(0, 6, 0), bis=.035); g = [chapa('menta', redondo([(-.3, -.32), (-.3, .1), (.12, .34), (.12, -.08)], .1), .09, bis=.03), chapa('azul', redondo([(.62, -.32), (.62, .1), (.2, .34), (.2, -.08)], .1), .09, bis=.03), chapa('sol', redondo([(.16, .44), (.3, .3), (.16, .16), (.02, .3)], .03), .13, bis=.03)] + [caixa('ceu', (1.5, .02, .012), (.15, -.045, z), bis=.001) for z in (-.3, .3)] + [caixa('ceu', (.012, .02, 1.0), (x, -.045, 0), bis=.001) for x in (-.3, .6)]; grupo(g, loc=(.8, -.72, -1.0), rot=(0, 6, 0)); return dict(yaw=-14, alt=.2)
@ob
def marcador():
    F = redondo([(-.68, 1.45), (.68, 1.45), (.68, -1.45), (0, -.85), (-.68, -1.45)], .08); chapa('#D94F35', F, .16, bis=.05); chapa('coral', [(x * .93, z * .965) for x, z in F], .2, bis=.03); costura(em3(redondo([(-.53, 1.3), (.53, 1.3), (.53, -1.12), (0, -.64), (-.53, -1.12)], .06), -.115), 'sol', .15, .016, fecha=True)
    toro('sol', .13, .04, (0, -.1, 1.12)); chapa('sol', redondo(estrela_(.38, .18), .03), .12, loc=(0, -.14, .28), bis=.045); [caixa('sol', (w, .05, .06), (0, -.12, -.3 - i * .15), bis=.02) for i, w in enumerate((.62, .38))]
    corda('azul', [(0, -.14, 1.12), (.15, -.2, 1.45), (.55, -.2, 1.55), (.92, -.2, 1.25), (1.0, -.2, .8)], .05, 'ceu', .14, 90); bola('azul', .1, (1.0, -.2, .74)); [tubo('azul' if i % 2 else 'ceu', [(1.0 + .06 * math.cos(R(a)), -.2 + .06 * math.sin(R(a)), .68), (1.0 + .13 * math.cos(R(a)), -.2 + .13 * math.sin(R(a)), .2)], .018) for i, a in enumerate(range(0, 360, 20))]; cil('sol', .085, .06, (1.0, -.2, .64), bis=.02); return dict(yaw=-24, alt=.18)
@ob
def euro_(c, loc=(0, 0, 0), e=1.0, h=.1, sai=.58):
    """o símbolo do euro em relevo"""
    from shapely.ops import unary_union
    A = redondo([(.46 * math.cos(R(a)), .46 * math.sin(R(a))) for a in range(50, 311, 6)] + [(.29 * math.cos(R(a)), .29 * math.sin(R(a))) for a in range(310, 49, -6)], .03)
    B = [redondo([(-sai, z - .05), (.1, z - .05), (.14, z + .05), (-sai + .04, z + .05)], .015) for z in (.095, -.095)]
    return [chapa(c, unary_union([forma([(x * e, z * e) for x, z in q]).buffer(0) for q in [A] + B]), h, loc=loc, bis=.035 * e)]
def moeda_(rosto):
    def m(loc, rot, c1='sol', c2='#F0AE1E'): grupo([roda(c1, 1.05, .24, 64, .035, bis=.03), anel(c2, .93, .86, .27, bis=.02), disco(c2, .85, .2, bis=.02)] + rosto() + [bola(c1, .03, (.79 * math.cos(R(a)), -.105, .79 * math.sin(R(a)))) for a in range(0, 360, 15)], loc=loc, rot=rot)
    for i in range(6): q = (.03 * (-1) ** i, .02 * (i % 3), -1.35 + i * .235); roda('sol' if i % 2 else '#F0AE1E', .98, .22, 60, .04, (.25 + q[0], .35 + q[1], q[2]), rot=(90, 0, 0), bis=.03)
    cil('#F0AE1E', .8, .03, (.25, .35, -.05), bis=.01); m((-.35, -.75, -.3), (12, 0, -6)); return dict(yaw=-16, alt=.42)
@ob
def moeda():
    def m(loc, rot, c1='sol', c2='#F0AE1E'): grupo([roda(c1, 1.05, .24, 64, .035, bis=.03), anel(c2, .93, .86, .27, bis=.02), disco(c2, .85, .2, bis=.02), chapa('branco', redondo(estrela_(.46, .22), .04), .3, bis=.05), chapa('#FFE9A6', redondo(estrela_(.3, .145), .02), .34, bis=.04)] + [bola(c1, .03, (.79 * math.cos(R(a)), -.105, .79 * math.sin(R(a)))) for a in range(0, 360, 15)] + louro(c1, .66, -.12, -.02, 5, .34, talo=False), loc=loc, rot=rot)
    for i in range(6): q = (.03 * (-1) ** i, .02 * (i % 3), -1.35 + i * .235); roda('sol' if i % 2 else '#F0AE1E', .98, .22, 60, .04, (.25 + q[0], .35 + q[1], q[2]), rot=(90, 0, 0), bis=.03)
    cil('#F0AE1E', .8, .03, (.25, .35, -.05), bis=.01); m((-.35, -.75, -.3), (12, 0, -6)); [chapa('branco', redondo(estrela_(.17, .05, 4), .01), .07, loc=p, bis=.02) for p in ((-1.25, -.9, .75), (.85, -.8, .55))]; return dict(yaw=-16, alt=.42)
@ob
def euro(): return moeda_(lambda: euro_('branco', (.06, -.12, 0), 1.25, .16))
@ob
def gratis(): return moeda_(lambda: [chapa('branco', [(.25 * math.cos(R(a)), .42 * math.sin(R(a))) for a in range(0, 360, 6)], .16, loc=(-.4, -.12, 0), bis=.035, furos=[[(.1 * math.cos(R(a)), .26 * math.sin(R(a))) for a in range(0, 360, 6)]])] + euro_('branco', (.32, -.12, 0), .78, .16, .5))
@ob
def nuvem():
    massas('branco', [(0, 0, .25, .82), (-.85, .05, -.12, .56), (.85, .05, -.08, .62), (-1.35, .05, -.34, .36), (1.42, .05, -.32, .38), (0, 0, -.22, .7), (-.45, -.1, .55, .5), (.52, -.1, .5, .5)], .06)
    massas('ceu', [(1.25, -.55, -.62, .36), (.85, -.55, -.72, .3), (1.65, -.55, -.72, .26), (1.2, -.6, -.8, .3)], .05)
    tubo('azul', [(-.42, -.85, .3), (-.42, -.85, -.42)], .085); chapa('azul', redondo([(-.42, .62), (-.12, .24), (-.72, .24)], .05), .17, loc=(0, -.85, 0), bis=.05); tubo('menta', [(.22, -.85, .42), (.22, -.85, -.3)], .085); chapa('menta', redondo([(.22, -.6), (-.08, -.22), (.52, -.22)], .05), .17, loc=(0, -.85, 0), bis=.05)
    [bola('ceu', .06, (x, -.3, z)) for x, z in ((-1.1, -.95), (-.75, -1.12), (-.3, -1.0))]; return dict(yaw=-16, alt=.2)
