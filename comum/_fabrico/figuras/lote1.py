from detalhe import *
@ob
def foto():
    chapa('azul', arred(3.3, 1.95, .34), 1.0, bis=.13); chapa('noite', arred(3.34, 1.02, .1), 1.03, loc=(0, 0, -.12), bis=.05)
    for i in range(13): caixa('tinta', (.045, .05, .82), (-1.52 + i * .062 + (.0 if i < 7 else 1.95), -.53, -.12), bis=.015)
    chapa('azul', redondo([(-.62, 0), (-.42, .5), (.42, .5), (.62, 0)], .1), .86, loc=(0, .02, .95), bis=.07); chapa('branco', arred(.62, .26, .05), .08, loc=(0, -.42, 1.17), bis=.02); [caixa('papel', (.03, .04, .22), (x, -.47, 1.17), bis=.005) for x in (-.2, -.1, 0, .1, .2)]
    caixa('cinza', (.5, .4, .07), (0, .06, 1.48), bis=.02); [caixa('noite', (.06, .42, .09), (s * .24, .06, 1.53), bis=.02) for s in (-1, 1)]
    # objetiva: anéis, serrilha, risco amarelo e vidros
    disco('cinza', .93, .16, (0, -.55, -.08)); disco('noite', .84, .5, (0, -.72, -.08), bis=.05); roda('noite', .9, .24, 46, .07, (0, -.82, -.08)); anel('sol', .86, .7, .05, (0, -.985, -.08), bis=.015); disco('noite', .8, .22, (0, -1.06, -.08), bis=.05)
    anel('cinza', .79, .68, .06, (0, -1.18, -.08), bis=.02); disco('azul', .66, .05, (0, -1.15, -.08), bis=.01); disco('ceu', .5, .06, (0, -1.17, -.08), bis=.02); anel('branco', .36, .3, .04, (0, -1.21, -.08), bis=.01); disco('noite', .24, .05, (0, -1.2, -.08), bis=.02); bola('branco', .13, (-.22, -1.2, .2), esc=(1, .3, 1)); bola('branco', .06, (.2, -1.21, -.32), esc=(1, .3, 1))
    for a in range(0, 360, 30): caixa('branco', (.02, .03, .07), (.74 * math.cos(R(a)), -1.215, -.08 + .74 * math.sin(R(a))), rot=(0, 90 - a, 0), bis=.004)
    # botões de cima
    roda('noite', .27, .2, 24, .08, (1.12, 0, 1.06), rot=(90, 0, 0)); cil('coral', .17, .16, (1.12, 0, 1.2), bis=.05); roda('cinza', .24, .16, 22, .09, (-1.1, 0, 1.05), rot=(90, 0, 0)); cil('noite', .15, .06, (-1.1, 0, 1.15), bis=.02); roda('cinza', .17, .12, 18, .1, (.72, .12, 1.03), rot=(90, 0, 0))
    disco('coral', .09, .06, (1.22, -.52, .66), bis=.02); chapa('ceu', arred(.42, .2, .05), .06, loc=(-1.15, -.52, .66), bis=.02); [paraf((x, -.52, z), .05) for x, z in ((1.42, .7), (-1.46, -.8), (1.42, -.8))]
    # fita com costura
    for s in (-1, 1): toro('cinza', .12, .03, (s * 1.72, 0, .62), rot=(0, 0, 90))
    f = lambda u, v: (-1.78 - .62 * math.sin(u * 2.6), -.05 + (v - .5) * .3, .6 - 2.05 * u + .25 * math.sin(u * 5)); superf('coral', f, 40, 4, .06); costura([f(i / 30, .16) for i in range(31)], 'sol', .16, .018); costura([f(i / 30, .84) for i in range(31)], 'sol', .16, .018)
    return dict(yaw=-24, alt=.34)
@ob
def fones():
    arco = lambda r, y=0: [(r * math.cos(R(a)), y, .15 + r * 1.06 * math.sin(R(a))) for a in range(8, 173, 4)]
    superf('noite', lambda u, v: ((1.42) * math.cos(R(6 + 168 * u)), (v - .5) * .62, .15 + 1.5 * math.sin(R(6 + 168 * u))), 60, 6, .12)
    for i in range(9): a = 34 + i * 14; caixa('coral', (.3, .56, .16), (1.29 * math.cos(R(a)), 0, .15 + 1.37 * math.sin(R(a))), rot=(0, 90 - a, 0), bis=.07)
    for s in (-1, 1): costura([(1.485 * math.cos(R(a)), s * .24, .15 + 1.57 * math.sin(R(a))) for a in range(26, 155, 4)], 'coral', .17, .02)
    for s in (-1, 1):
        caixa('cinza', (.1, .26, .8), (s * 1.44, 0, .02), bis=.04); [caixa('noite', (.12, .28, .03), (s * 1.45, 0, .22 - i * .1), bis=.008) for i in range(4)]; tubo('noite', [(s * 1.44, -.52, -.62), (s * 1.5, -.5, -.3), (s * 1.48, 0, -.22), (s * 1.5, .5, -.3), (s * 1.44, .52, -.62)], .07, suave=True); [bola('cinza', .09, (s * 1.45, y, -.62)) for y in (-.56, .56)]
        g = [cil('coral', .66, .34, (0, 0, 0), bis=.1), cil('noite', .56, .4, bis=.05), roda('coral', .5, .43, 40, .05, rot=(90, 0, 0)), cil('noite', .37, .46, bis=.02), toro('noite', .56, .17, (0, 0, -.27), rot=(90, 0, 0)), cil('tinta', .44, .3, (0, 0, -.2), bis=.02)]
        g += [bola('cinza', .03, (x * .1, y * .1, .235)) for x in range(-3, 4) for y in range(-3, 4) if x * x + y * y < 11] + [toro('sol', .4, .022, (0, 0, .23), rot=(90, 0, 0))]
        # pregas da almofada
        g += [tubo('tinta', [P3(a, .43, -.33), P3(a, .56, -.445), P3(a, .7, -.33)], .012) for a in range(0, 360, 30)]
        grupo(g, loc=(s * 1.36, 0, -.62), rot=(0, s * 90, 0))
    tubo('noite', [(1.36, -.2, -1.3), (1.3, -.5, -1.75), (.5, -.8, -1.72), (-.2, -.6, -1.4), (-.75, -.75, -1.62)], .045, suave=True); cil('sol', .075, .3, (-.86, -.77, -1.68), rot=(0, 60, 0), bis=.02); cil('cinza', .04, .3, (-1.1, -.79, -1.81), rot=(0, 60, 0), bis=.012); cil('noite', .05, .4, (1.36, -.12, -1.24), rot=(20, 0, 0), bis=.02)
    return dict(yaw=-30, alt=.2)
@ob
def som():
    z = .75; bola('rosa', .74, (0, 0, z), esc=(1, 1, 1.12))
    for a in range(0, 180, 15): tubo('#E0559A', [(.75 * math.cos(R(a)) * math.cos(R(t)), .75 * math.sin(R(a)) * math.cos(R(t)), z + .84 * math.sin(R(t))) for t in range(0, 360, 8)], .016, fecha=True)
    for t in range(-60, 90, 15): r = .75 * math.cos(R(t)); toro('#E0559A', r, .016, (0, 0, z + .84 * math.sin(R(t))), rot=(90, 0, 0))
    cil('cinza', .78, .16, (0, 0, z - .1), bis=.04); roda('noite', .8, .07, 60, .03, (0, 0, z - .1), rot=(90, 0, 0)); torno('noite', [(0, -.95), (.4, -.95), (.46, -.9), (.6, -.35), (.68, .1), (.72, .16), (0, .17)], (0, 0, z - .28)); cil('sol', .62, .05, (0, 0, z - .52), bis=.02)
    chapa('branco', arred(.5, .18, .09), .06, loc=(0, -.62, z - .72), rot=(8, 0, 0), bis=.02); bola('coral', .055, (.12, -.66, z - .72)); disco('cinza', .09, .1, (0, -.56, z - .98), bis=.03)
    # suspensão com elásticos
    toro('noite', 1.12, .075, (0, 0, z - .1), rot=(90, 0, 0)); toro('noite', 1.05, .065, (0, 0, z - .72), rot=(90, 0, 0))
    for i in range(8): a = i * 45 + 22; tubo('sol', [P3(a - 14, 1.12, z - .1), P3(a, .72 if i % 2 else .7, z - .42), P3(a + 14, 1.05, z - .72)], .028)
    for s in (-1, 1): tubo('noite', [(s * 1.12, 0, z - .1), (s * 1.18, 0, z - .5), (s * 1.02, 0, z - 1.15), (s * .5, 0, z - 1.5), (0, 0, z - 1.55)], .085, suave=True)
    for s in (-1, 1): roda('cinza', .17, .16, 16, .1, (s * 1.16, -.06, z - .42), rot=(0, 0, 90))
    cil('cinza', .12, .75, (0, 0, -1.1), bis=.02); roda('noite', .2, .2, 18, .1, (0, 0, -1.02), rot=(90, 0, 0)); torno('noite', [(0, -.16), (.98, -.16), (1.02, -.1), (1.0, 0), (.8, .1), (.3, .17), (.16, .3), (0, .3)], (0, 0, -1.5)); toro('coral', .94, .03, (0, 0, -1.47), rot=(90, 0, 0))
    tubo('noite', [(0, .5, .05), (.2, .9, -.6), (.9, .8, -1.5), (1.5, .1, -1.6), (1.1, -.75, -1.62), (1.55, -1.05, -1.62)], .05, suave=True)
    return dict(yaw=-22, alt=.24)
@ob
def video():
    chapa('noite', arred(3.1, 2.05, .16), .2, loc=(0, 0, -.45), bis=.05); chapa('tinta', arred(2.86, 1.8, .08), .05, loc=(0, -.1, -.45), bis=.01)
    def ripa(z, rot, inv):
        g = [chapa('branco', arred(3.1, .46, .06), .24, bis=.03)]
        for i in range(5): x = -1.3 + i * .66; g.append(chapa('noite', forma([(x - .14, -.225), (x + .18, -.225), (x + .18 + (.2 if inv else -.2), .225), (x - .14 + (.2 if inv else -.2), .225)]).intersection(forma(arred(3.08, .45, .05))), .27, bis=.012))
        return grupo(g + [paraf((1.42, -.14, 0), .05)[0]], loc=(1.5, 0, z), rot=(0, rot, 0)) if False else (grupo([o for o in g], loc=(0, 0, z), rot=(0, rot, 0)))
    ripa(.86, 0, False); g = ripa(0, 0, True); g.location = (.13, 0, 1.72); g.rotation_euler = (0, R(13), 0)
    disco('sol', .15, .34, (-1.38, 0, 1.12), bis=.05); paraf((-1.38, -.18, 1.12), .08, 'cinza', 30); chapa('cinza', arred(.42, .5, .08), .28, loc=(-1.38, 0, 1.12), bis=.04)
    for t, x, z, s in (('CENA', -.95, .2, .24), ('TAKE', .05, .2, .24), ('SOM', 1.02, .2, .24)): letra('cinza', t, s, .05, (x, -.14, z), bis=.01)
    for t, x in (('8', -.95), ('3', .05), ('24', 1.02)): letra('sol' if x < 0 else 'branco', t, .62, .07, (x, -.15, -.22), bis=.015)
    for x in (-.46, .54): caixa('cinza', (.025, .04, .8), (x, -.13, -.08), bis=.005)
    caixa('cinza', (2.7, .04, .025), (0, -.13, -.62), bis=.005); chapa('coral', arred(.56, .4, .1), .1, loc=(-1.05, -.15, -.98), bis=.03); chapa('branco', redondo([(-.08, .12), (-.08, -.12), (.13, 0)], .03), .06, loc=(-1.04, -.21, -.98), bis=.012); linhas(-.6, -.13, -.88, (1.7, 1.2), .2, .07)
    [paraf((x, -.13, z), .045) for x, z in ((-1.42, .42), (1.42, .42), (-1.42, -1.33), (1.42, -1.33))]
    # um rolo de fita ao lado
    f = [(.62 * math.cos(a) * (1 + .0 * a), .62 * math.sin(a)) for a in ()]; b = [roda('cinza', .62, .1, 60, .02, (0, -.13, 0)), roda('cinza', .62, .1, 60, .02, (0, .13, 0)), disco('noite', .5, .3)]; b += [disco('noite', .11, .12, (.32 * math.cos(R(a)), -.15, .32 * math.sin(R(a))), bis=.01) for a in range(0, 360, 60)] + [disco('sol', .1, .38, bis=.03)]; grupo(b, loc=(1.35, -.5, -1.2)); 
    return dict(yaw=-24, alt=.2)
@ob
def design():
    # um aparo de caneta com a curva que está a desenhar
    F = redondo([(0, -1.35), (-.16, -.95), (-.62, -.1), (-.5, .62), (-.3, .8), (.3, .8), (.5, .62), (.62, -.1), (.16, -.95)], .12, 8); g = [chapa('sol', F, .2, bis=.07), chapa('#F0AE1E', [(x * .78, z * .8 + .03) for x, z in F], .24, bis=.03), chapa('sol', [(x * .68, z * .71 + .05) for x, z in F], .27, bis=.03)]
    g += [disco('noite', .13, .3, (0, 0, .02), bis=.02), caixa('noite', (.032, .3, 1.15), (0, 0, -.62), bis=.005)] + [tubo('#C98712', [(s * .13, -.14, .55), (s * .4, -.14, .3), (s * .36, -.14, -.05), (s * .2, -.14, -.18)], .02, suave=True) for s in (-1, 1)] + [bola('#C98712', .035, (s * .16, -.14, .42)) for s in (-1, 1)]
    g += [cil('noite', .42, .34, (0, 0, .94), bis=.05), helice('cinza', .4, .035, 4, .26, (0, 0, .94)), cil('sol', .46, .1, (0, 0, 1.16), bis=.03), torno('roxo', [(0, 0), (.44, 0), (.5, .1), (.54, .6), (.5, 1.3), (.44, 1.42), (0, 1.43)], (0, 0, 1.2)), cil('sol', .5, .07, (0, 0, 2.3), bis=.02), torno('lilas', [(0, 0), (.43, 0), (.4, .16), (.24, .26), (0, .28)], (0, 0, 2.62)), caixa('sol', (.12, .1, .85), (0, -.55, 1.85), bis=.04), bola('sol', .09, (0, -.57, 1.42))]
    grupo(g, loc=(.52, -.15, .1), rot=(0, 34, 0))
    c = [(-1.85, 0, -.6), (-1.2, 0, .55), (-.55, 0, -.9), (-.24, 0, -1.02)]; tubo('coral', [tuple(q) for q in ao_longo([(-1.95, 0, -.75), (-1.55, 0, .3), (-.95, 0, -.05), (-.62, 0, -.85), (-.24, 0, -1.05)], 40)], .055)
    for x, z in ((-1.95, -.75), (-1.02, .06), (-.24, -1.05)): caixa('branco', (.2, .2, .2), (x, 0, z), bis=.03); caixa('azul', (.13, .23, .13), (x, 0, z), bis=.01)
    tubo('ceu', [(-1.75, 0, .52), (-.3, 0, -.4)], .025); [bola('ceu', .085, p) for p in ((-1.75, 0, .52), (-.3, 0, -.4))]
    return dict(yaw=-18, alt=.16)
@ob
def desenho():
    g = [cil('sol', .34, 2.1, (0, 0, .05), bis=.03, n=6, ang=40)] + []
    g += [cil('cinza', .355, .36, (0, 0, 1.24), bis=.03)] + [toro('#7F8CC4', .355, .028, (0, 0, 1.12 + i * .08), rot=(90, 0, 0)) for i in range(4)] + [torno('rosa', [(0, 0), (.33, 0), (.335, .3), (.29, .42), (.15, .48), (0, .49)], (0, 0, 1.4)), cil('azul', .345, .2, (0, 0, .86), bis=.02, n=6, ang=40)]
    # madeira afiada em ondas e o bico
    bm = bmesh.new(); n = 96; A = []; B = []
    for i in range(n): a = 2 * math.pi * i / n; o = abs(math.sin(3 * a + math.pi / 2 * 0)); A.append(bm.verts.new((.338 * math.cos(a) * (1 - .1 * (1 - abs(math.cos(3 * a)))), .338 * math.sin(a) * (1 - .1 * (1 - abs(math.cos(3 * a)))), -1.02 + .1 * abs(math.sin(3 * a))))); B.append(bm.verts.new((.085 * math.cos(a), .085 * math.sin(a), -1.72)))
    for i in range(n): j = (i + 1) % n; bm.faces.new((A[i], A[j], B[j], B[i]))
    g += [poe(bm, '#FFD9A8'), torno('noite', [(0, -.24), (.03, -.2), (.09, .02), (0, .03)], (0, 0, -1.73))]
    l = letra('noite', 'HB', .3, .05, (0, -.31, .45), rot=(0, 90, 0), bis=.008); g.append(l)
    grupo(g, loc=(.35, 0, .42), rot=(0, 38, 0))
    tubo('noite', [tuple(q) for q in ao_longo([(-.85, .1, -1.12), (-1.3, .1, -1.4), (-.7, .1, -1.72), (-.1, .1, -1.35), (.35, .1, -1.72), (.85, .1, -1.35), (1.3, .1, -1.62), (1.75, .1, -1.45)], 60)], .05)
    # aparas
    for x, z, e in ((-1.55, -1.02, .8), (1.5, -.95, 1)): superf('#FFD9A8', lambda u, v: (x + e * (.1 + .16 * u) * math.cos(u * 7) * (.7 + .5 * v), -.1 + .2 * v, z + e * (.1 + .16 * u) * math.sin(u * 7) * (.7 + .5 * v)), 40, 4, .025)
    return dict(yaw=-14, alt=.18)
@ob
def livro():
    w, d, h = 2.0, 2.6, .52
    for z in (h / 2 + .06, -h / 2 - .06): chapa('azul', arred(w, d, .1), .12, loc=(0, 0, z), rot=(90, 0, 0), bis=.04)
    superf('azul', lambda u, v: (-w / 2 - .16 * math.sin(math.pi * u), (v - .5) * d, (u - .5) * (h + .2)), 20, 4, .1)
    [superf('#2A43D6', lambda u, v, y=y: (-w / 2 - .2 * math.sin(math.pi * u) - .02, y + (v - .5) * .12, (u - .5) * (h + .14)), 20, 2, .07) for y in (-.85, -.3, .3, .85)]
    folhas(w - .14, d - .16, 13, h / 13, (.03, 0, -h / 2 + .02), jogo=.025)
    zt = h / 2 + .13; anel_ = chapa('sol', arred(w - .3, d - .34, .1), .03, loc=(.02, 0, zt), rot=(90, 0, 0), bis=.008, furos=[arred(w - .4, d - .44, .07)])
    for sx in (-1, 1):
        for sy in (-1, 1): chapa('sol', redondo([(0, 0), (.42, 0), (.0, .42)], .04), .17, loc=(sx * (w / 2 + .012), sy * (d / 2 + .012), zt - .06), rot=(90, 0, {(-1, 1): 0, (-1, -1): 90, (1, -1): 180, (1, 1): 270}[(sx, sy)]), bis=.02)
    g = [chapa('sol', redondo(estrela_(.42, .2), .04), .07, bis=.02)]; o = g[0]; o.rotation_euler = (R(-90) + math.pi, 0, 0); o.location = (.02, .2, zt + .02)
    toro('sol', .62, .02, (.02, .2, zt), rot=(90, 0, 0)); [caixa('ceu', (x, .1, .04), (.02, -.72 - i * .19, zt), bis=.015) for i, x in enumerate((1.0, .66))]
    f = lambda u, v: (.45 + (v - .5) * .2, -d / 2 + .1 - .75 * u, .02 - .5 * u * u + .06 * math.sin(u * 7)); superf('coral', f, 30, 3, .035)
    return dict(yaw=-32, alt=.85)
def estrela_(R1, r, n=5, a0=90): return [((R1 if i % 2 == 0 else r) * math.cos(R(a0) + math.pi * i / n), (R1 if i % 2 == 0 else r) * math.sin(R(a0) + math.pi * i / n)) for i in range(2 * n)]
@ob
def aula():
    d = 2.0; perf = lambda u, s, k: (s * (.05 + 1.75 * u), 0, .42 * math.sin(math.pi * min(1, u * 1.02) ** .62) * k + .05 - .06 * u)
    for s in (-1, 1):
        chapa('azul', arred(1.95, 2.3, .1), .1, loc=(s * .97, 0, -.12), rot=(90, 0, 0), bis=.03)
        for i in range(7): superf('branco' if i % 2 else 'papel', lambda u, v: (perf(u, s, .35 + i * .11)[0] * (1 - .012 * (6 - i)), (v - .5) * d * (1 - .004 * i), perf(u, s, .35 + i * .11)[2] - .05), 36, 4, .028)
        z = lambda u: perf(u, s, .35 + 6 * .11)[2] - .02; X = lambda u: perf(u, s, 1)[0]
        def risco(c, u0, u1, y, r=.028): tubo(c, [(X(u0 + (u1 - u0) * i / 14), y, z(u0 + (u1 - u0) * i / 14) + .012) for i in range(15)], r)
        if s < 0:
            risco('coral', .78, .3, .72, .05); [risco('cinza', .86, a, .45 - i * .19) for i, a in enumerate((.16, .2, .16, .4, .16, .24, .5))]
        else:
            Q = [superf('ceu', lambda u, v: (X(.2 + .62 * u), .1 + .7 * v, z(.2 + .62 * u) + .025), 20, 3, .03)]; superf('sol', lambda u, v: (X(.62 + .11 * v * math.cos(u * 6.283)), .62 + .19 * v * math.sin(u * 6.283), z(.62 + .11 * v * math.cos(u * 6.283)) + .05), 24, 3, .02, fecha=True)
            for c, P in (('azul', ((.2, .1), (.38, .5), (.56, .1))), ('menta', ((.44, .1), (.6, .36), (.82, .1)))): superf(c, lambda u, v: (X(P[0][0] + (P[2][0] - P[0][0]) * u), .1 + (P[1][1] - .1) * v * (1 - abs(2 * u - 1)), z(P[0][0] + (P[2][0] - P[0][0]) * u) + .055), 16, 4, .02)
            [risco('cinza', .16, a, -.1 - i * .19) for i, a in enumerate((.86, .8, .86, .56))]
    superf('coral', lambda u, v: (.0 + (v - .5) * .16 + .1 * u, -1.0 - .75 * u, .12 - .5 * u * u), 24, 3, .03); superf('coral', lambda u, v: ((v - .5) * .14, 1.0 - 2 * u, .13), 10, 3, .03)
    caixa('#2A43D6', (.24, 2.3, .14), (0, 0, -.13), bis=.05); return dict(yaw=-24, alt=.95)
@ob
def calculadora():
    chapa('noite', arred(2.15, 3.2, .3), .5, bis=.13); chapa('#1B2460', arred(1.96, 3.02, .22), .06, loc=(0, -.25, 0), bis=.02); chapa('tinta', arred(1.8, .84, .12), .08, loc=(0, -.28, .98), bis=.03); chapa('menta', arred(1.66, .54, .07), .06, loc=(0, -.32, .9), bis=.02)
    letra('noite', '3,1415', .36, .03, (.22, -.36, .9), bis=.006); [chapa('#0B3A5E', arred(.18, .15, .02), .05, loc=(.36 + i * .2, -.33, 1.28), bis=.01) for i in range(3)]; letra('cinza', 'CÁLCULO', .13, .03, (-.5, -.33, 1.28), bis=.004)
    K = [['C', '(', ')', '÷'], ['7', '8', '9', '×'], ['4', '5', '6', '−'], ['1', '2', '3', '+'], ['0', ',', '%', '=']]
    for i, l in enumerate(K):
        for j, t in enumerate(l):
            c = 'coral' if t in 'C' else 'sol' if j == 3 else '#2C3A8C' if i == 0 or t == '%' else 'branco'; x, z = -.69 + j * .46, .2 - i * .365
            caixa('tinta', (.42, .1, .33), (x, -.27, z), bis=.03); caixa(c, (.37, .16, .28), (x, -.36, z), bis=.055); letra('branco' if c in ('coral', '#2C3A8C') else 'noite', t, .22, .03, (x, -.445, z), bis=.004)
    [paraf((x, -.27, z), .04) for x, z in ((-.93, 1.44), (.93, 1.44), (-.93, -1.46), (.93, -1.46))]
    return dict(yaw=-24, alt=.24)
@ob
def calendario():
    for i in range(3): chapa('papel' if i % 2 else 'branco', arred(2.5, 2.6, .12), .06, loc=(.02 * i, .28 - i * .08, -.03 * (2 - i)), bis=.02)
    chapa('noite', arred(2.62, .3, .1), .46, loc=(0, .08, 1.36), bis=.05); chapa('branco', arred(2.5, 2.6, .12), .08, loc=(0, 0, 0), bis=.025); chapa('coral', arred(2.5, .62, .1), .12, loc=(0, -.02, .96), bis=.04); letra('branco', 'AGENDA', .32, .05, (0, -.11, .93), bis=.01)
    for i in range(9): x = -1.08 + i * .27; disco('noite', .05, .15, (x, -.03, 1.18), bis=.01); tubo('cinza', [(x, -.04, 1.18), (x, -.2, 1.32), (x, -.12, 1.55), (x, .12, 1.56), (x, .24, 1.36)], .028, suave=True)
    for j, t in enumerate('STQQSSD'): letra('coral' if j > 4 else 'cinza', t, .16, .03, (-.99 + j * .33, -.07, .5), bis=.004)
    n = 1
    for i in range(5):
        for j in range(7):
            if (i == 0 and j < 1) or n > 31: continue
            x, z = -.99 + j * .33, .24 - i * .3
            if n == 24: disco('azul', .15, .08, (x, -.08, z), bis=.03)
            letra('branco' if n == 24 else 'coral' if j > 4 else 'noite', str(n), .165, .03, (x, -.07 if n != 24 else -.14, z), bis=.004); n += 1
    toro('coral', .19, .022, (.99, -.08, -.06)); tubo('menta', [(-.75, -.09, -.36 + .3), (-.67, -.09, -.13), (-.52, -.09, .05)], .025) if False else None
    superf('papel', lambda u, v: (1.25 - .55 * u * (1 - v), -.05 - .34 * math.sin(u * (1 - v) * 1.9), -1.3 + .5 * v + .42 * u * (1 - v)), 16, 12, .025)
    return dict(yaw=-22, alt=.24)
@ob
def cronometro():
    disco('azul', 1.3, .5, bis=.13); anel('#2A43D6', 1.24, 1.1, .56, bis=.05); disco('branco', 1.1, .54, bis=.02); anel('papel', 1.08, .86, .56, bis=.01)
    for i in range(60): a = 90 - i * 6; g = i % 5 == 0; caixa('noite' if g else 'cinza', (.045 if g else .022, .04, .15 if g else .08), (.98 * math.cos(R(a)), -.29, .98 * math.sin(R(a))), rot=(0, 90 - a, 0), bis=.006)
    for t, a in (('60', 90), ('15', 0), ('30', 270), ('45', 180)): letra('noite', t, .26, .04, (.71 * math.cos(R(a)), -.29, .71 * math.sin(R(a))), bis=.006)
    chapa('sol', [(0, 0)] + circ(.56, 24, 0, 0, 90, 18), .03, loc=(0, -.285, 0), bis=.008); anel('cinza', .24, .2, .03, (0, -.29, -.34), bis=.008); caixa('coral', (.02, .04, .17), (.03, -.31, -.29), rot=(0, 25, 0), bis=.005)
    g = [chapa('coral', redondo([(-.05, -.26), (.05, -.26), (.022, .86), (-.022, .86)], .02), .06, bis=.02), disco('coral', .1, .07, (0, 0, -.28), bis=.02)]; grupo(g, loc=(0, -.36, 0), rot=(0, 72, 0)); disco('noite', .1, .12, (0, -.38, 0), bis=.03); disco('sol', .04, .16, (0, -.4, 0), bis=.01)
    cil('noite', .15, .3, (0, 0, 1.4), bis=.03); roda('coral', .3, .26, 22, .09, (0, 0, 1.62), rot=(90, 0, 0), bis=.04); toro('cinza', .42, .05, (0, 0, 1.62))
    for s in (-1, 1): grupo([cil('noite', .1, .2, (0, 0, 1.36), bis=.02), roda('coral' if s > 0 else 'cinza', .17, .2, 16, .1, (0, 0, 1.5), rot=(90, 0, 0), bis=.03)], rot=(0, s * 42, 0))
    chapa('ceu', [(1.0 * math.cos(R(a)), 1.0 * math.sin(R(a))) for a in range(118, 160, 3)] + [(.93 * math.cos(R(a)), .93 * math.sin(R(a))) for a in range(157, 117, -3)], .02, loc=(0, -.32, 0), bis=.005); return dict(yaw=-24, alt=.2)
@ob
def ampulheta():
    for z in (1.42, -1.42): cil('roxo', .98, .16, (0, 0, z), bis=.05); cil('lilas', .84, .09, (0, 0, z * .915), bis=.03); toro('sol', .93, .025, (0, 0, z), rot=(90, 0, 0))
    for a in (35, 145, 215, 325):
        x, y, _ = P3(a, .8); torno('sol', [(.07, -1.28), (.1, -1.2), (.055, -1.1), (.075, -.9), (.05, -.55), (.09, -.2), (.1, 0), (.09, .2), (.05, .55), (.075, .9), (.055, 1.1), (.1, 1.2), (.07, 1.28)], (x, y, 0), n=28); [bola('laranja', .12, (x, y, z)) for z in (1.55, -1.55)]
    V = vidro(a=.24); torno(V, [(.6, -1.24), (.68, -1.1), (.66, -.75), (.42, -.35), (.1, -.06), (.075, 0), (.1, .06), (.42, .35), (.66, .75), (.68, 1.1), (.6, 1.24)])
    torno('#FF8A1F', [(0, -1.22), (.6, -1.21), (.62, -1.08), (.55, -.95), (.3, -.72), (.06, -.5), (0, -.48)]); torno('#FF8A1F', [(0, .05), (.06, .07), (.36, .36), (.56, .66), (.4, .62), (.12, .5), (0, .48)]); cil('laranja', .022, .62, (0, 0, -.2), bis=.004, n=16)
    q = random.Random(4); [bola('#E07B1F', .03, (q.uniform(-.3, .3), q.uniform(-.5, -.2), q.uniform(-1.0, -.85))) for _ in range(14)]; toro('sol', .12, .045, (0, 0, 0), rot=(90, 0, 0)); return dict(yaw=-20, alt=.24)
@ob
def trofeu():
    torno('sol', [(0, -.42), (.2, -.4), (.46, -.2), (.82, .22), (1.0, .8), (1.02, 1.2), (1.1, 1.32), (1.12, 1.4), (1.04, 1.45), (.95, 1.38), (.9, 1.0), (.6, .5), (0, .4)]); toro('laranja', 1.02, .035, (0, 0, 1.12), rot=(90, 0, 0)); toro('laranja', .99, .02, (0, 0, .98), rot=(90, 0, 0))
    for i in range(18): a = 20 * i; tubo('#F0AE1E', [P3(a, .26, -.36), P3(a, .5, -.17), P3(a, .75, .13)], .05, suave=True, raios=(.6, 1, .5))
    torno('laranja', [(0, -.8), (.32, -.8), (.36, -.76), (.2, -.68), (.13, -.6), (.24, -.54), (.13, -.47), (.18, -.4), (0, -.4)]); torno('sol', [(0, -.98), (.6, -.98), (.62, -.92), (.5, -.86), (.3, -.8), (0, -.79)])
    cil('noite', .74, .2, (0, 0, -1.06), bis=.04); cil('#1B2460', .82, .34, (0, 0, -1.3), bis=.04); cil('noite', .92, .14, (0, 0, -1.52), bis=.04); toro('sol', .83, .025, (0, 0, -1.15), rot=(90, 0, 0)); g = chapa('sol', arred(.72, .24, .05), .06, loc=(0, -.82, -1.3), bis=.02); letra('noite', '1.º LUGAR', .125, .03, (0, -.865, -1.3), bis=.004); [paraf((x, -.85, -1.3), .022) for x in (-.32, .32)]
    for s in (-1, 1):
        tubo('sol', [(s * .96, 0, 1.12), (s * 1.38, 0, 1.24), (s * 1.62, 0, .86), (s * 1.34, 0, .34), (s * .86, 0, .16)], .095, suave=True, raios=(1, 1, 1.15, 1, .8)); tubo('laranja', [(s * 1.34, 0, 1.2), (s * 1.52, 0, 1.44), (s * 1.38, 0, 1.52), (s * 1.3, 0, 1.4)], .05, suave=True); bola('laranja', .1, (s * 1.56, 0, .8))
    louro('laranja', .52, -.97, .72, 5, .52); chapa('branco', redondo(estrela_(.32, .15), .03), .1, loc=(0, -.98, .74), rot=(-8, 0, 0), bis=.035); return dict(yaw=-18, alt=.26)
def liga(m1, m2, m3, centro):
    # fita com riscas e dobra, argola, medalha serrilhada com louro
    for s in (-1, 1):
        rot = s * 24; g = []
        for i, c in enumerate(('azul', 'branco', 'coral')): g.append(chapa(c, redondo([(-.27 + i * .18, 0), (-.27 + (i + 1) * .18, 0), (-.27 + (i + 1) * .18, 1.5), (-.27 + i * .18, 1.5)], .004), .09, bis=.008))
        g += costura([(-.23, -.06, .1), (-.23, -.06, 1.45)], 'ceu', .14, .012) + costura([(.23, -.06, .1), (.23, -.06, 1.45)], 'sol', .14, .012); grupo(g, loc=(s * .1, .05 + .06 * s, .55), rot=(0, rot, 0))
    toro('cinza', .17, .045, (0, -.02, .62)); disco(m2, .16, .16, (0, 0, .52), bis=.04)
    roda(m2, 1.1, .3, 44, .05, (0, 0, -.5), bis=.04); anel(m1, .98, .84, .38, (0, 0, -.5), bis=.05); disco(m3, .85, .32, (0, 0, -.5), bis=.02); [bola(m1, .032, (.77 * math.cos(R(a)), -.165, -.5 + .77 * math.sin(R(a)))) for a in range(0, 360, 12)]
    centro(-.18, -.5); return dict(yaw=-20, alt=.16)
@ob
def liga_bronze(): return liga('#E39B66', '#A95C31', '#C77A48', lambda y, z: [chapa('#FFD7B5', redondo([(-.4, -.12 + k), (0, .2 + k), (.4, -.12 + k), (.4, -.32 + k), (0, 0 + k), (-.4, -.32 + k)], .03), .1, loc=(0, y, z), bis=.03) for k in (.05,)] + louro('#F0B98F', .55, y, z - .02, 5, .42))
@ob
def liga_prata(): return liga('#E3E9FB', '#8C99CB', '#B5C0E6', lambda y, z: [chapa('branco', redondo([(-.4, -.12 + k), (0, .2 + k), (.4, -.12 + k), (.4, -.28 + k), (0, .04 + k), (-.4, -.28 + k)], .03), .1, loc=(0, y, z), bis=.03) for k in (.2, -.1)] + louro('branco', .57, y, z - .02, 5, .4))
@ob
def liga_ouro(): return liga('#FFE07A', '#E79A12', 'sol', lambda y, z: [chapa('branco', redondo(estrela_(.4, .19), .03), .14, loc=(0, y, z + .02), bis=.05), chapa('#FFE9A6', redondo(estrela_(.24, .115), .02), .18, loc=(0, y - .02, z + .02), bis=.04)] + louro('#E79A12', .57, y, z - .02, 6, .44))
@ob
def liga_safira(): return liga('#8FA6FF', '#1F37C4', 'azul', lambda y, z: [anel('sol', .42, .34, .16, (0, y, z), bis=.04), gema('#5E7BFF', .36, .2, (0, y - .04, z), 8)] + [disco('sol', .05, .16, (.4 * math.cos(R(a)), y - .03, z + .4 * math.sin(R(a))), bis=.02) for a in (45, 135, 225, 315)] + louro('#C6D2FF', .6, y, z - .02, 6, .4))
@ob
def liga_diamante(): return liga('#C5F6FF', '#1E9CC2', '#4FC8E4', lambda y, z: [anel('branco', .47, .38, .16, (0, y, z), bis=.04), gema('#A8F1FF', .4, .26, (0, y - .04, z), 10)] + [chapa('branco', redondo(estrela_(.13, .05, 4), .01), .1, loc=(q[0], y - .06, z + q[1]), bis=.03) for q in ((-.5, .42), (.52, .36))] + louro('branco', .62, y, z - .02, 6, .42))
