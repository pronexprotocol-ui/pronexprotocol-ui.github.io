from detalhe import *
from lote1 import estrela_
@ob
def bau():
    W, D, H = 2.5, 1.55, 1.05
    for i in range(3): caixa('terra' if i % 2 else '#D9824C', (W, D, H / 3 - .015), (0, 0, -1.0 + (i + .5) * H / 3), bis=.035)
    [caixa('#8F4A22', (.35 + .3 * (i % 3), .012, .014), (-.7 + (i * .53) % 1.5, -D / 2 - .004, -.88 + (i % 3) * .35 + .06 * (i % 2)), bis=.003) for i in range(8)]
    for x in (-1.0, 0, 1.0):
        caixa('sol', (.2, D + .1, H + .04), (x, 0, -.475), bis=.03); [bola('#D98E10', .045, (x + s * .05, -D / 2 - .055, z)) for s in (0,) for z in (-.86, -.62, -.2)]
    caixa('#8F4A22', (W - .2, D - .2, .04), (0, 0, .02), bis=.01)
    # tampa aberta: tábuas curvas com arcos
    g = []
    for i in range(7): a0, a1 = 180 / 7 * i, 180 / 7 * (i + 1); P = [(.78 * math.cos(R(a)), .62 * math.sin(R(a))) for a in (a0 + 1, (a0 + a1) / 2, a1 - 1)] + [(.66 * math.cos(R(a)), .5 * math.sin(R(a))) for a in (a1 - 1, (a0 + a1) / 2, a0 + 1)]; g.append(chapa('terra' if i % 2 else '#D9824C', P, W, rot=(0, 0, 90), bis=.015))
    for x in (-1.0, 0, 1.0): g.append(chapa('sol', [(.84 * math.cos(R(a)), .68 * math.sin(R(a))) for a in range(0, 181, 6)] + [(.7 * math.cos(R(a)), .54 * math.sin(R(a))) for a in range(180, -1, -6)], .2, loc=(x, 0, 0), rot=(0, 0, 90), bis=.03)); g += [bola('#D98E10', .045, (x, -.85 * math.cos(R(a)), .69 * math.sin(R(a)))) for a in (25, 60, 95, 130)]
    for s in (-1, 1): g.append(chapa('#8F4A22', [(.68 * math.cos(R(a)), .52 * math.sin(R(a))) for a in range(0, 181, 9)], .06, loc=(s * (W / 2 - .06), 0, 0), rot=(0, 0, 90), bis=.01))
    for o in g: o.location = Vector(o.location) + Vector((0, -.78, 0))
    p = grupo(g, loc=(0, .78, .06), rot=(-62, 0, 0))
    # moedas e pedras até acima
    q = random.Random(7)
    for i in range(46): x, y = q.uniform(-1.02, 1.02), q.uniform(-.56, .56); z = .02 + .34 * (1 - (x / 1.15) ** 2) * (1 - (y / .8) ** 2) + q.uniform(-.03, .05); roda(('sol', '#FFDC6B', '#F2B01E')[i % 3], .19, .05, 22, .06, (x, y, z), rot=(90 + q.uniform(-30, 30), 0, q.uniform(0, 180)), bis=.012)
    for x, y, z, r, c in ((-.55, -.35, .36, .17, 'coral'), (.5, -.42, .34, .15, 'menta'), (.05, -.3, .46, .19, '#7FE3F5'), (.85, -.2, .26, .13, 'rosa')): o = gema(c, r, r * 1.1, (x, y, z), 7); o.rotation_euler = (R(-35), 0, R(x * 30))
    chapa('sol', arred(.5, .52, .08), .16, loc=(0, -D / 2 - .08, -.16), bis=.04); disco('noite', .09, .05, (0, -D / 2 - .165, -.1), bis=.01); caixa('noite', (.06, .05, .18), (0, -D / 2 - .165, -.22), bis=.01); [paraf((x, -D / 2 - .17, z), .035, '#D98E10') for x in (-.18, .18) for z in (.03, -.35)]
    roda('sol', .22, .06, 22, .06, (1.1, -1.1, -.99), rot=(82, 0, 20), bis=.012); roda('#FFDC6B', .22, .06, 22, .06, (.62, -1.25, -.99), rot=(90, 0, 0), bis=.012); return dict(yaw=-26, alt=.5)
@ob
def cadeado():
    for i, c in enumerate(('#E9A914', 'sol', '#E9A914', 'sol', '#E9A914')): chapa('sol' if i % 2 else '#F5B921', arred(2.0 - .03 * (i in (0, 4)), 1.72 - .03 * (i in (0, 4)), .3), .17, loc=(0, -.34 + i * .17, -.45), bis=.045)
    chapa('sol', arred(1.56, 1.26, .2), .06, loc=(0, -.44, -.45), bis=.025); costura(em3(arred(1.36, 1.06, .16), -.475), '#C98712', .14, .014, (0, 0, -.45), True)
    disco('cinza', .4, .1, (0, -.48, -.45), bis=.03); roda('#7F8CC4', .3, .12, 30, .05, (0, -.5, -.45)); disco('noite', .13, .1, (0, -.54, -.38), bis=.01); chapa('noite', [(-.05, 0), (.05, 0), (.085, -.3), (-.085, -.3)], .1, loc=(0, -.54, -.4), bis=.01)
    [paraf((x, -.48, z), .065, '#C98712', 35) for x, z in ((-.72, .12), (.72, .12), (-.72, -1.02), (.72, -1.02))]
    tubo('cinza', [(-.6, 0, .35), (-.6, 0, .95)] + [(-.6 * math.cos(R(a)), 0, .95 + .62 * math.sin(R(a))) for a in range(10, 171, 10)] + [(.6, 0, .95), (.6, 0, .35)], .165); [cil('#7F8CC4', .24, .1, (x, 0, .45), bis=.03) for x in (-.6, .6)]; [toro('#7F8CC4', .168, .014, (x, 0, z), rot=(90, 0, 0)) for x in (-.6, .6) for z in (.62, .7, .78)]
    letra('#C98712', 'PRONEX', .15, .03, (0, -.485, -.87), bis=.004); return dict(yaw=-24, alt=.22)
@ob
def caixa_vazia():
    W, D, H = 1.9, 1.5, 1.15; c, b = 'laranja', '#FFB163'
    for s in (-1, 1): caixa(c, (W, .07, H), (0, s * D / 2, 0), bis=.015); caixa(c, (.07, D, H), (s * W / 2, 0, 0), bis=.015)
    caixa('#D9762A', (W, D, .07), (0, 0, -H / 2 + .03), bis=.01)
    def aba(w, d, loc, rz, inc):
        o = [caixa(b, (w, d, .035), (0, -d / 2, .022), bis=.008), caixa(b, (w, d, .035), (0, -d / 2, -.022), bis=.008)] + [caixa('#C8661C', (.02, .012, .03), (x * .07 - w / 2 + .05, -d + .002, 0), bis=.002) for x in range(int(w / .07) - 1)]; grupo(o, loc=loc, rot=(0, 0, rz)); g = o[0].parent; g.rotation_euler = (R(inc), 0, R(rz)); g.rotation_mode = 'XYZ'
    aba(W - .05, .7, (0, -D / 2 - .02, H / 2), 0, 38); aba(W - .05, .7, (0, D / 2 + .02, H / 2), 180, -32); aba(D - .06, .72, (W / 2 + .02, 0, H / 2), 90, 25); aba(D - .06, .72, (-W / 2 - .02, 0, H / 2), 270, 30)
    y = -D / 2 - .045; caixa('#FFE3C2', (.3, .02, H - .02), (0, y, 0), bis=.004); [caixa('#E8C79E', (.3, .024, .012), (0, y, z), bis=.002) for z in (-.3, .1, .42)]
    for x in (-.68, -.42): tubo('noite', [(x, y, -.42), (x, y, -.08)], .022); chapa('noite', redondo([(x - .1, -.14), (x + .1, -.14), (x, .04)], .01), .02, loc=(0, y, .03), bis=.004)
    caixa('noite', (.44, .02, .03), (-.55, y, -.46), bis=.004); chapa('branco', arred(.56, .4, .03), .02, loc=(.58, y, -.28), bis=.005); [caixa('noite', (.012 + .014 * (i % 3 == 0), .024, .16), (.38 + i * .034, y - .012, -.23), bis=.001) for i in range(12)]; caixa('cinza', (.4, .024, .03), (.58, y - .012, -.4), bis=.004)
    return dict(yaw=-30, alt=.62)
@ob
def alvo():
    for i, (r, c) in enumerate(((1.42, 'coral'), (1.13, 'branco'), (.85, 'coral'), (.57, 'branco'), (.29, 'coral'))): disco(c, r, .34 + i * .05, (0, 0, .15), bis=.05); toro('#D94F35' if c == 'coral' else 'cinza', r - .03, .014, (0, -.17 - i * .025, .15))
    toro('noite', 1.42, .05, (0, 0, .15)); [caixa('terra', (.15, .15, 2.1), (s * .78, .35, -.85), rot=(0, -s * 16, 0), bis=.03) for s in (-1, 1)]; caixa('terra', (.15, .13, 2.2), (0, .85, -.75), rot=(-22, 0, 0), bis=.03); caixa('barro', (1.5, .12, .14), (0, .36, -1.2), bis=.03); [paraf((s * .84, .24, -1.2), .05) for s in (-1, 1)]
    def seta(x, z, c1, c2, rx, rz):
        g = [cil('noite', .035, 1.7, (0, 0, .85), bis=.005), cil('cinza', .05, .14, (0, 0, .1), bis=.01), cil('sol', .06, .08, (0, 0, 1.72), bis=.015)]
        for a in (90, 210, 330): F = redondo([(.02, 1.12), (.24, 1.34), (.26, 1.62), (.02, 1.6)], .04); o = chapa(c1 if a == 90 else c2, F, .025, bis=.006); q = grupo([o], rot=(0, 0, a)); g.append(q); g += [grupo([caixa('noite', (.2, .03, .012), (.13, 0, 1.3 + k * .09), rot=(0, -40, 0), bis=.002)], rot=(0, 0, a)) for k in range(3)]
        grupo(g, loc=(x, -.36, z), rot=(rx, 0, rz))
    seta(.02, .17, 'azul', 'ceu', 74, -20); seta(-.62, -.35, 'sol', 'laranja', 80, 14); return dict(yaw=-24, alt=.2)
@ob
def aviao():
    def pl(c, V, esp=.035):
        bm = bmesh.new(); bm.faces.new([bm.verts.new(v) for v in V]); o = poe(bm, c, liso=False); s = o.modifiers.new('e', 'SOLIDIFY'); s.thickness = esp; s.offset = 0; b = o.modifiers.new('q', 'BEVEL'); b.width = .01; b.segments = 2; return o
    N, T = (1.75, 0, .55), -1.45
    pl('branco', [N, (T, -1.05, .5), (T, -.16, .32)]); pl('branco', [N, (T, .16, .32), (T, 1.05, .5)]); pl('papel', [N, (T, -.16, .32), (T - .05, 0, -.42)]); pl('papel', [N, (T - .05, 0, -.42), (T, .16, .32)])
    pl('papel', [N, (-.35, -.62, .475), (T, -.55, .47), (T, -.24, .40), (.3, -.18, .47)], .02); pl('papel', [N, (.3, .18, .47), (T, .24, .4), (T, .55, .47), (-.35, .62, .475)], .02)
    pl('coral', [(T, -1.05, .53), (T + .42, -.9, .535), (T + .42, -.55, .505), (T, -.62, .5)], .02); pl('coral', [(T, 1.05, .53), (T, .62, .5), (T + .42, .55, .505), (T + .42, .9, .535)], .02)
    Q = ao_longo([(-1.7, 0, -.25), (-2.2, .1, -.7), (-1.7, .1, -1.25), (-1.0, 0, -1.1), (-1.15, -.1, -.65), (-1.75, -.1, -.85), (-2.5, 0, -1.5), (-3.1, 0, -1.55)], 66)
    for i in range(0, 64, 3): tubo('ceu', [tuple(Q[i]), tuple(Q[i + 1])], .04)
    return dict(yaw=-52, alt=.6)
@ob
def bandeira():
    cil('cinza', .06, 3.1, (0, 0, .1), bis=.01); bola('sol', .15, (0, 0, 1.75)); cil('sol', .1, .08, (0, 0, 1.6), bis=.02); torno('noite', [(0, -.12), (.62, -.12), (.66, -.05), (.55, .06), (.2, .12), (.12, .3), (0, .3)], (0, 0, -1.45)); toro('sol', .58, .025, (0, 0, -1.42), rot=(90, 0, 0)); [paraf((.42 * math.cos(R(a)), .42 * math.sin(R(a)) - .02, -1.36), .04) for a in ()]
    f = lambda u, v: (.07 + 1.95 * u, .2 * math.sin(u * 6.4 + .3) * (.25 + u) + .05 * math.sin(v * 5 + u * 8), .42 + 1.12 * v + .1 * math.sin(u * 5.5) * u - .16 * u)
    superf('coral', f, 60, 26, .055); [superf('#D94F35', lambda u, v, k=k: tuple(Vector(f(u, k + v * .055))), 60, 2, .075) for k in (.0, .945)]; superf('#D94F35', lambda u, v: f(u * .045, v), 3, 20, .075)
    for y in (.03, .97): costura([(lambda p: (p[0], p[1] - .05, p[2]))(f(i / 40, y)) for i in range(2, 40)], 'sol', .12, .012)
    # estrela que acompanha a onda
    E = redondo(estrela_(.34, .16), .03, 4); f2 = lambda x, z: f((x + .98) / 1.95, (z + .0) / 1.12 + .5); bm = bmesh.new(); vs = [bm.verts.new(Vector(f2(x, z)) + Vector((0, -.055, 0))) for x, z in E]; c = bm.verts.new(Vector(f2(0, 0)) + Vector((0, -.06, 0))); [bm.faces.new((c, vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))]; o = poe(bm, 'branco'); s = o.modifiers.new('e', 'SOLIDIFY'); s.thickness = .05; s.offset = 0
    for z in (.5, 1.5): toro('sol', .1, .03, (.03, 0, z), rot=(90, 0, 0))
    corda('branco', [(-.09, -.06, 1.5), (-.13, -.08, .4), (-.11, -.08, -.5), (-.1, -.06, -.62)], .035, None, .12, 90); caixa('noite', (.09, .2, .05), (-.05, -.08, -.55), bis=.015); return dict(yaw=-18, alt=.2)
@ob
def barras():
    chapa('noite', arred(3.3, 1.5, .14), .14, loc=(0, 0, -1.3), rot=(90, 0, 0), bis=.045); chapa('#1B2460', arred(3.1, 1.3, .1), .04, loc=(0, 0, -1.21), rot=(90, 0, 0), bis=.01)
    for i, (h, c, d) in enumerate(((.75, 'ceu', '#5FB0F2'), (1.25, 'azul', '#2A43D6'), (1.0, 'roxo', '#6A4BE0'), (2.0, 'menta', '#0FA47C'))):
        x = -1.14 + i * .76; caixa(c, (.52, .62, h), (x, 0, -1.19 + h / 2), bis=.05); caixa(d, (.54, .64, .06), (x, 0, -1.19 + h * .5), bis=.012); chapa('branco', arred(.3, .13, .06), .03, loc=(x, -.325, -1.19 + h - .16), bis=.01); [caixa(d, (.04, .02, h * .32), (x + k * .13, -.31, -1.19 + h * .25), bis=.006) for k in (-1, 0, 1)]
    P = [(-1.14, -.35, -.05), (-.38, -.35, .5), (.38, -.35, .28), (1.14, -.35, 1.3)]; tubo('sol', P, .05); [bola('branco', .115, p) for p in P]; [bola('coral', .075, (p[0], p[1] - .07, p[2])) for p in P]
    chapa('sol', redondo([(0, .24), (.2, -.12), (-.2, -.12)], .04), .1, loc=(1.42, -.35, 1.68), rot=(0, 37, 0), bis=.03); tubo('sol', [P[-1], (1.36, -.35, 1.6)], .05); return dict(yaw=-24, alt=.3)
@ob
def dado():
    F = {'f': 5, 'r': 3, 't': 1}
    def um(c, d, loc, rot, faces, e):
        g = [caixa(c, (2, 2, 2), bis=.3, seg=9)]; S = {1: [(0, 0)], 2: [(-1, 1), (1, -1)], 3: [(-1, 1), (0, 0), (1, -1)], 4: [(-1, 1), (1, 1), (-1, -1), (1, -1)], 5: [(-1, 1), (1, 1), (0, 0), (-1, -1), (1, -1)], 6: [(-1, 1), (1, 1), (-1, 0), (1, 0), (-1, -1), (1, -1)]}
        for k, n in faces.items():
            for a, b in S[n]:
                a *= .52; b *= .52; q = {'f': ((a, -1.0, b), (0, 0, 0)), 'r': ((1.0, a, b), (0, 0, 90)), 't': ((a, b, 1.0), (-90, 0, 0))}[k]; r = .3 if n == 1 else .2
                g += [cil(d, r * 1.14, .02, q[0], rot={'f': (90, 0, 0), 'r': (0, 90, 0), 't': (0, 0, 0)}[k], bis=.006), bola('branco' if c != 'branco' else ('coral' if n == 1 else 'noite'), r, q[0], esc={'f': (1, .16, 1), 'r': (.16, 1, 1), 't': (1, 1, .16)}[k])]
        grupo(g, loc=loc, rot=rot, esc=e)
    um('coral', '#D94F35', (-.55, .1, .15), (0, 0, -4), F, .86); um('branco', 'cinza', (1.05, -1.05, -.33), (0, 0, 32), {'f': 6, 'r': 2, 't': 1}, .52); return dict(yaw=-28, alt=.5)
@ob
def degraus():
    C = (('ceu', '#5FB0F2'), ('azul', '#2A43D6'), ('roxo', '#6A4BE0'), ('coral', '#D94F35'))
    for i, (c, d) in enumerate(C):
        h = .5 * (i + 1); x = -1.2 + i * .74; caixa(c, (.72, 1.5, h), (x, 0, -1.3 + h / 2), bis=.035); caixa(d, (.78, 1.58, .09), (x, 0, -1.3 + h), bis=.03); [caixa('branco', (.05, 1.3, .02), (x - .28 + k * .07, 0, -1.3 + h + .05), bis=.006) for k in (0, 1)]; caixa('#FFD9A8', (.6, .7, .015), (x + .06, 0, -1.3 + h + .05), bis=.004); [paraf((x, -.765, -1.3 + h * .35), .04)]
    for i in range(4): x = -1.2 + i * .74; h = .5 * (i + 1); cil('noite', .035, .7, (x, .68, -1.3 + h + .36), bis=.008)
    tubo('sol', [(-1.45, .68, -.15), (-1.2, .68, -.08), (1.02, .68, 1.42), (1.25, .68, 1.44)], .055)
    cil('cinza', .035, 1.15, (1.0, -.1, 1.25), bis=.008); bola('sol', .07, (1.0, -.1, 1.85)); f = lambda u, v: (1.03 + .72 * u, -.1 + .1 * math.sin(u * 6), 1.32 + .46 * v * (1 - .0 * u) + .05 * math.sin(u * 5)); superf('sol', f, 30, 8, .04); toro('noite', .09, .03, (1.0, -.1, .74), rot=(90, 0, 0)); return dict(yaw=-24, alt=.36)
@ob
def cuidado():
    T0 = redondo([(0, 1.32), (1.42, -1.1), (-1.42, -1.1)], .34, 12); chapa('noite', T0, .22, bis=.06); chapa('sol', [(x * .92, z * .92 - .025) for x, z in T0], .27, bis=.04); chapa('noite', [(x * .8, z * .8 - .06) for x, z in T0], .285, bis=.01); chapa('sol', [(x * .755, z * .755 - .075) for x, z in T0], .3, bis=.02)
    chapa('noite', redondo([(-.13, .42), (.13, .42), (.07, -.42), (-.07, -.42)], .05), .12, loc=(0, -.17, .0), bis=.04); bola('noite', .13, (0, -.18, -.64), esc=(1, .55, 1)); [paraf((x, -.17, z), .05, 'cinza', 20) for x, z in ((0, .72), (-.78, -.76), (.78, -.76))]
    caixa('cinza', (.2, .2, 1.1), (0, .2, -1.35), bis=.03); caixa('branco', (2.7, .16, .4), (0, .02, -1.55), bis=.06); [chapa('coral', forma([(x, -.2), (x + .24, -.2), (x + .5, .2), (x + .26, .2)]).intersection(forma(arred(2.68, .38, .05))), .18, loc=(0, .02, -1.55), bis=.01) for x in [-1.6 + i * .56 for i in range(6)]]; [bola('laranja', .12, (s * 1.18, .02, -1.28), esc=(1, .7, 1)) for s in (-1, 1)]; [cil('noite', .13, .07, (s * 1.18, .02, -1.36), bis=.02) for s in (-1, 1)]
    return dict(yaw=-22, alt=.18)
@ob
def estudar():
    torno('noite', [(.0, -.5), (.72, -.5), (.78, -.46), (.82, -.05), (.84, .02), (0, .03)], (0, 0, -.12)); toro('sol', .765, .03, (0, 0, -.55), rot=(90, 0, 0)); [toro('#1B2460', .8, .012, (0, 0, -.42 + k * .07), rot=(90, 0, 0)) for k in range(3)]
    Q = redondo([(-1.5, 0), (0, -1.5), (1.5, 0), (0, 1.5)], .1); chapa('azul', Q, .15, rot=(90, 0, 0), bis=.05); chapa('#2A43D6', [(x * .93, z * .93) for x, z in Q], .17, rot=(90, 0, 0), bis=.02); costura([(x * .85, z * .85, .09) for x, z in redondo([(-1.5, 0), (0, -1.5), (1.5, 0), (0, 1.5)], .1)], 'ceu', .16, .014, fecha=True)
    cil('sol', .15, .07, (0, 0, .11), bis=.025); [caixa('laranja', (.02, .24, .02), (0, 0, .15), rot=(0, 0, a), bis=.004) for a in (0, 60, 120)]
    corda('sol', [(0, -.05, .14), (.5, -.35, .15), (.98, -.62, .1), (1.04, -.68, -.1), (1.05, -.7, -.5)], .055, 'laranja', .16, 120); bola('laranja', .11, (1.05, -.7, -.52)); cil('sol', .1, .08, (1.05, -.7, -.62), bis=.02)
    for i in range(26): a = i * 360 / 26; r = .085; tubo('sol' if i % 3 else 'laranja', [(1.05 + r * .8 * math.cos(R(a)), -.7 + r * .8 * math.sin(R(a)), -.64), (1.05 + r * 1.7 * math.cos(R(a)), -.7 + r * 1.7 * math.sin(R(a)), -1.12 - .04 * (i % 2))], .017)
    # o diploma, enrolado, com laço
    g = [cil('branco', .24, 2.0, (0, 0, 0), bis=.015), cil('papel', .19, 2.04, bis=.01), cil('branco', .13, 2.07, bis=.01), cil('papel', .075, 2.09, bis=.01), toro('coral', .25, .05, rot=(90, 0, 0)), toro('#D94F35', .255, .02, (0, 0, .09), rot=(90, 0, 0))]
    for s in (-1, 1): g += [tubo('coral', [(0, -.27, 0), (.0, -.42, s * .26), (.0, -.3, s * .38), (0, -.25, s * .02)], .045, suave=True), tubo('coral', [(0, -.27, 0), (.16 * 0, -.4, s * .12 - .08), (.0, -.52, s * .3 - .2)], .04, suave=True)]
    g.append(bola('#D94F35', .085, (0, -.28, 0))); grupo(g, loc=(-.35, -1.15, -.98), rot=(0, 90, 14)); return dict(yaw=-18, alt=.56)
@ob
def comunidade():
    def bal(c, c2, w, h, loc, lado):
        x = lado * w * .2; f = forma(arred(w, h, .42, 14)).union(forma([(x - .3, -h / 2 + .2), (x + lado * .24, -h / 2 - .46), (x + .3, -h / 2 + .2)])); f = f.buffer(.09, 16).buffer(-.18, 16).buffer(.09, 16); chapa(c2, f, .42, loc=loc, bis=.12); chapa(c, f.buffer(-.09, 16), .47, loc=loc, bis=.08)
    bal('roxo', '#6A4BE0', 2.35, 1.6, (.62, .42, .55), 1); bal('sol', '#F0AE1E', 2.35, 1.55, (-.5, -.4, -.4), -1)
    y = -.67; disco('coral', .27, .06, (-1.2, y, -.32), bis=.02); bola('#8A4B2A', .1, (-1.2, y - .05, -.25), esc=(1, .5, 1)); chapa('azul', [(-.17, -.1)] + [(.17 * math.cos(R(a)), -.1 + .15 * math.sin(R(a))) for a in range(0, 181, 15)], .07, loc=(-1.2, y - .04, -.38), bis=.02); caixa('noite', (.62, .07, .12), (-.44, y, -.18), bis=.04); caixa('#C98712', (1.02, .06, .085), (-.24, y, -.42), bis=.03); caixa('#C98712', (.76, .06, .085), (-.37, y, -.62), bis=.03)
    y = .16; [caixa('branco', (w, .07, .11), (1.02 - (1.3 - w) / 2, y, .86 - i * .24), bis=.04) for i, w in enumerate((1.3, .9))]
    H = redondo([(0, -.3), (-.33, .03), (-.3, .25), (-.14, .3), (0, .17), (.14, .3), (.3, .25), (.33, .03)], .06); disco('branco', .33, .2, (1.62, -.0, .02), bis=.06); chapa('coral', [(x * .62, z * .62) for x, z in H], .14, loc=(1.62, -.12, .02), bis=.05); return dict(yaw=-20, alt=.22)
@ob
def perfil():
    # crachá com fita, mola e retrato
    for s in (-1, 1): superf('azul', lambda u, v: (s * (.06 + .62 * u) + (v - .5) * .2, .1 + .1 * s + .0 * v, 1.22 + 1.05 * u + .1 * (v - .5) * s), 14, 3, .05); costura([(s * (.06 + .62 * i / 12), .06 + .1 * s, 1.22 + 1.05 * i / 12) for i in range(1, 12)], 'ceu', .16, .014)
    chapa('cinza', arred(.42, .24, .06), .16, loc=(0, .05, 1.18), bis=.04); tubo('cinza', [(0, 0, 1.1), (.13, 0, 1.0), (.1, 0, .8), (-.08, 0, .8), (-.12, 0, .95)], .035, suave=True)
    chapa('branco', arred(2.0, 2.6, .24), .16, loc=(0, 0, -.45), bis=.05, furos=[[(x, z + 1.0) for x, z in arred(.5, .14, .06)]]); chapa('#2A43D6', [(x, z) for x, z in arred(2.0, 2.6, .24) if z < -.88] + [(1.0, -.88), (-1.0, -.88)][::1], .19, loc=(0, 0, -.45), bis=.04)
    chapa('sol', arred(1.2, 1.12, .16), .1, loc=(0, -.1, -.02), bis=.03); chapa('azul', forma(circ(.5, 48, 0, -.66)).intersection(forma(arred(1.16, 1.08, .14))), .16, loc=(0, -.12, -.02), bis=.04); cil('#C97A4A', .12, .2, (0, -.16, -.16), bis=.03); bola('#D98A56', .27, (0, -.18, .1), esc=(1, .55, 1.12)); chapa('noite', forma(circ(.3, 40, 0, .16)).difference(forma(arred(.66, .3, .05)).buffer(0)), .17, loc=(0, -.16, .02), bis=.04)
    [bola('noite', .03, (s * .1, -.325, .1)) for s in (-1, 1)]; tubo('noite', [(-.08, -.32, -.0), (0, -.33, -.03), (.08, -.32, -.0)], .014)
    caixa('noite', (1.1, .06, .14), (0, -.1, -.84), bis=.04); caixa('cinza', (.76, .05, .09), (0, -.1, -1.08), bis=.03); [caixa('branco', (.02 + .022 * (i % 3 == 0), .04, .2), (-.62 + i * .052, -.11, -1.53), bis=.002) for i in range(16)]; chapa('sol', redondo(estrela_(.15, .07), .015), .06, loc=(.62, -.12, -1.53), bis=.02); return dict(yaw=-20, alt=.18)
@ob
def pergunta():
    f = forma(arred(2.75, 2.15, .5, 16)).union(forma([(-.95, -.9), (-.95, -1.55), (-.2, -.95)])).buffer(.08, 16).buffer(-.16, 16).buffer(.08, 16); chapa('#2A43D6', f, .52, bis=.13); chapa('azul', f.buffer(-.1, 16), .58, bis=.08)
    letra('branco', '?', 2.0, .2, (-.25, -.38, .05), bis=.06); [caixa(c, (w, .07, .12), (.78 - (.7 - w) / 2, -.32, .52 - i * .3), bis=.04) for i, (w, c) in enumerate(((.7, 'ceu'), (.52, 'ceu'), (.62, 'ceu'), (.36, 'ceu')))]
    f2 = forma(arred(1.15, .84, .26, 12)).union(forma([(.2, -.3), (.42, -.68), (.42, -.2)])).buffer(-.04).buffer(.04); chapa('sol', f2, .3, loc=(1.25, -.48, -.98), bis=.09); visto('noite', (1.22, -.68, -.95), .72, r=.06); return dict(yaw=-22, alt=.2)
@ob
def matematica():
    from shapely.geometry import LineString
    P = forma(arred(2.5, .46, .16)); P = P.__class__([(x, z + .78) for x, z in P.exterior.coords]).union(LineString([(-.46, .8), (-.5, .1), (-.66, -.95)]).buffer(.23, 24)).union(LineString([(.44, .8), (.42, -.45), (.52, -.82), (.8, -.94), (1.0, -.82)]).buffer(.23, 24)).buffer(-.04, 16).buffer(.08, 16).buffer(-.04)
    chapa('#F0AE1E', P, .5, loc=(-.15, -.25, 0), bis=.1); chapa('sol', P.buffer(-.075, 16), .56, loc=(-.15, -.25, 0), bis=.06)
    # esquadro com marcas e compasso atrás
    chapa('menta', redondo([(-1.7, -1.35), (1.75, -1.35), (1.75, 1.6)], .06), .1, loc=(.1, .28, 0), bis=.03, furos=[redondo([(-.1, -.95), (1.32, -.95), (1.32, .28)], .06)]); [caixa('noite', (.02, .03, .22 if i % 5 == 0 else .13), (-1.2 + i * .14, .215, -1.24 + (.045 if i % 5 == 0 else 0)), bis=.003) for i in range(20)]; [letra('noite', str(i), .17, .03, (-1.2 + i * .7, .215, -.98), bis=.003) for i in (1, 2, 3)]
    return dict(yaw=-22, alt=.2)
