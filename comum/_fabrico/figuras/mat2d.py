from toon import *
from mathutils import noise
import lote1, lote3
M = {}
def mt(f): M[f.__name__] = f; return f
def curva(P, n=14):
    """contorno fechado e suave que passa por todos os pontos"""
    Q = []; m = len(P)
    for i in range(m):
        a, b, d, e = (Vector(P[(i + k) % m]) for k in (-1, 0, 1, 2))
        for q in range(n): t = q / n; Q.append(tuple(.5 * ((2 * b) + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3)))
    return Q
def cerebro(c, r=1.0, esc=(1.22, .86, .95), loc=(0, 0, 0), rot=(0, 0, 0), f=2.1, fundo=.13, n=(420, 280), linha=.030, forma_=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n[0], v_segments=n[1], radius=1); G = {}
    for v in bm.verts:
        p = v.co.copy(); q = p * f; w = Vector((noise.noise(q * .8 + Vector((3, 1, 7))), noise.noise(q * .8 + Vector((9, 4, 2))), noise.noise(q * .8 + Vector((1, 8, 5))))) * 1.15; g = abs(noise.noise(q + w)); G[v.index] = g; s = min(1, g / .15) ** .5
        base = 1 - .20 * max(0, -p.z) ** 2; base *= forma_(p) if forma_ else 1; k = r * base * (1 - fundo * (1 - s)); v.co = Vector((p.x * k * esc[0], p.y * k * esc[1], p.z * k * esc[2]))
    bm.verts.ensure_lookup_table(); esc_ = [f_.index for f_ in bm.faces if sum(G[v.index] for v in f_.verts) / len(f_.verts) < linha]; o = poe(bm, c, loc, rot); o.data.materials.append(mat('#3A0F2E')); P = o.data.polygons
    for i in esc_: P[i].material_index = 1
    return o
@mt
def psicologia():
    # uma pessoa de perfil, com o cérebro à vista (circunvoluções, cerebelo e tronco), o que sente e a peça que falta
    P = [(-.62, -2.0), (-.60, -1.5), (-.92, -1.0), (-1.38, -.35), (-1.52, .5), (-1.2, 1.35), (-.4, 1.86), (.45, 1.84), (1.12, 1.4), (1.36, .82), (1.34, .42), (1.5, .12), (1.78, -.26), (1.6, -.42), (1.52, -.52), (1.62, -.7), (1.5, -.82), (1.56, -.96), (1.42, -1.1), (1.4, -1.36), (1.12, -1.5), (.72, -1.5), (.62, -1.7), (.66, -2.0)]
    chapa('#D9CCFF', curva(P, 10), .9, bis=.2); chapa('#2A1C5E', curva([(-1.18, .2), (-1.12, .95), (-.55, 1.5), (.3, 1.56), (.98, 1.1), (1.06, .5), (.55, .12), (-.3, -.16), (-.95, -.2)], 10), .92, bis=.03)
    cerebro('#FF7F9C', 1.0, (1.02, .52, .80), (-.02, -.46, .74), f=2.6, linha=.034, forma_=lambda p: 1 - .10 * max(0, p.x) ** 3)
    cerebro('#FF9A85', .36, (1.15, .7, .8), (-.66, -.56, .02), f=5.5, linha=.05, n=(200, 130)); tubo('#FFB4A3', [(-.34, -.6, .1), (-.3, -.62, -.22), (-.42, -.6, -.62)], .15, suave=True, raios=[1, .95, .55] if False else None) if False else tubo('#FFB4A3', [tuple(q) for q in ao_longo([(-.28, -.56, .16), (-.28, -.58, -.2), (-.42, -.56, -.62)], 20)], .15, raios=[1 - i / 20 * .4 for i in range(21)])
    tubo('noite', [tuple(q) for q in ao_longo([(1.0, -.5, .02), (1.14, -.5, .1), (1.3, -.5, .04)], 12)], .045); tubo('noite', [tuple(q) for q in ao_longo([(1.02, -.5, -.2), (1.14, -.5, -.27), (1.26, -.5, -.2)], 12)], .032); tubo('noite', [tuple(q) for q in ao_longo([(1.2, -.49, -.78), (1.34, -.49, -.8), (1.5, -.47, -.72)], 12)], .032); tubo('#A98CFF', [tuple(q) for q in ao_longo([(-.1, -.48, -.5), (.1, -.5, -.36), (.28, -.5, -.55), (.16, -.5, -.82), (.04, -.5, -.95)], 24)], .055)
    H = curva([(0, -.4), (-.3, -.12), (-.46, .14), (-.34, .38), (-.12, .36), (0, .2), (.12, .36), (.34, .38), (.46, .14), (.3, -.12)], 8); chapa('vermelho', H, .26, loc=(2.02, -.3, 1.3), rot=(0, 14, 0), bis=.09)
    f = forma(arred(.7, .7, .05)).union(forma(circ(.15, 24, .42, 0))).union(forma(circ(.15, 24, 0, .42))).difference(forma(circ(.15, 24, -.27, 0))); chapa('azul', f, .24, loc=(-2.0, -.3, 1.4), rot=(0, -16, 0), bis=.05); tubo('sol', [tuple(q) for q in ao_longo([(1.9, -.3, .5), (2.05, -.3, .38), (1.92, -.3, .24), (2.08, -.3, .1)], 24)], .05); tubo('sol', [tuple(q) for q in ao_longo([(2.22, -.3, .56), (2.37, -.3, .42), (2.24, -.3, .28), (2.4, -.3, .14)], 24)], .05)
    return dict(yaw=-6, alt=.06)
def mat_():
    # eleições, finanças e estatística: a urna, o voto, as barras e as moedas
    caixa('azul', (2.1, 1.3, 1.5), (-.35, 0, -.55), bis=.08); caixa('#2A43D6', (2.24, 1.44, .2), (-.35, 0, .26), bis=.05); caixa('tinta', (1.0, .2, .06), (-.35, -.05, .37), bis=.02); chapa('branco', arred(1.1, .78, .07), .06, loc=(-.35, -.67, -.52), bis=.02); letra('azul', '%', .72, .08, (-.35, -.72, -.52), bis=.02)
    g = [chapa('branco', arred(.86, 1.05, .05), .05, bis=.015), chapa('papel', arred(.24, .24, .03), .07, loc=(-.2, 0, .2), bis=.01), caixa('cinza', (.36, .07, .06), (.16, 0, .22), bis=.02), caixa('cinza', (.36, .07, .06), (.16, 0, -.08), bis=.02), chapa('papel', arred(.24, .24, .03), .07, loc=(-.2, 0, -.1), bis=.01), visto('menta', (-.2, -.06, .22), .46, r=.045)]; grupo(g, loc=(-.35, -.05, .98), rot=(0, -9, 0))
    for i, (h, c) in enumerate(((.7, 'ceu'), (1.15, 'sol'), (1.7, 'coral'))): caixa(c, (.4, .5, h), (1.2 + i * .5, .25, -1.3 + h / 2), bis=.05)
    tubo('menta', [(1.05, -.1, -.1), (1.5, -.1, .35), (1.85, -.1, .3), (2.3, -.1, 1.05)], .06); chapa('menta', redondo([(0, .24), (.2, -.12), (-.2, -.12)], .03), .12, loc=(2.38, -.1, 1.2), rot=(0, 34, 0), bis=.03)
    for i in range(4): roda('sol' if i % 2 else '#F0AE1E', .34, .13, 28, .06, (1.45, -.78, -1.23 + i * .135), rot=(90, 0, 0), bis=.02)
    roda('sol', .4, .13, 30, .06, (.78, -.95, -.9), rot=(12, 0, 10), bis=.03); o = letra('#C98712', '€', .5, .06, (.79, -1.04, -.9), rot=(12, 0, 10), bis=.015); return dict(yaw=-18, alt=.3)
M['mat'] = mat_
@mt
def filosofia():
    # a balança em cima de um capitel jónico: pesar uma ideia contra um coração
    for i in range(12): a = i * 30 + 15; cil('branco', .17, 1.5, (.62 * math.cos(R(a)), .62 * math.sin(R(a)), -1.35), bis=.03, n=20)
    cil('papel', .64, 1.5, (0, 0, -1.35), bis=.02); cil('branco', .92, .14, (0, 0, -2.12), bis=.05); caixa('branco', (2.1, 2.0, .2), (0, 0, -2.28), bis=.05); cil('branco', .84, .14, (0, 0, -.56), bis=.05); caixa('branco', (2.0, 1.3, .3), (0, 0, -.36), bis=.06); caixa('papel', (2.3, 1.6, .16), (0, 0, -.13), bis=.05)
    for s in (-1, 1): disco('branco', .36, 1.4, (s * .98, 0, -.52), bis=.06); tubo('cinza', [(s * .98 + s * -(.29 - .0065 * a * .14) * math.cos(R(a * 1.0)) * 1, -.74, -.52 + (.29 - .0065 * a * .14) * math.sin(R(a))) for a in range(0, 640, 20)] if False else [(s * (.98 - (.3 - a * .00042) * math.cos(R(a))), -.74, -.52 + (.3 - a * .00042) * math.sin(R(a))) for a in range(0, 620, 18)], .035)
    torno('sol', [(0, -.06), (.42, -.06), (.44, .0), (.2, .08), (.08, .2), (.06, 1.5), (.12, 1.58), (.05, 1.68), (0, 1.7)], (0, 0, 0)); bola('sol', .13, (0, 0, 1.78)); g = [cil('sol', .055, 2.7, (0, 0, 0), rot=(0, 90, 0), bis=.02), bola('laranja', .1, (0, 0, 0))]; grupo(g, loc=(0, 0, 1.5), rot=(0, 9, 0))
    for s, z in ((-1, 1.71), (1, 1.29)):
        x = s * 1.33; [tubo('laranja', [(x, 0, z), (x + .42 * math.cos(R(a)), .42 * math.sin(R(a)), z - .92)], .022) for a in (20, 140, 260)]; torno('sol', [(0, -.2), (.3, -.16), (.5, .0), (.52, .03), (.46, .03), (0, -.1)], (x, 0, z - .94)); bola('laranja', .06, (x, 0, z))
    H = redondo([(0, -.3), (-.33, .03), (-.3, .25), (-.14, .3), (0, .17), (.14, .3), (.3, .25), (.33, .03)], .07); chapa('vermelho', H, .24, loc=(1.33, 0, .62), bis=.08); g = [bola('#FFE08A', .24, (0, 0, .1)), cil('cinza', .13, .16, (0, 0, -.18), bis=.03), toro('#7F8CC4', .13, .02, (0, 0, -.18), rot=(90, 0, 0))]; grupo(g, loc=(-1.33, 0, 1.08)); [tubo('sol', [(-1.33 + .36 * math.cos(R(a)), 0, 1.18 + .36 * math.sin(R(a))), (-1.33 + .5 * math.cos(R(a)), 0, 1.18 + .5 * math.sin(R(a)))], .03) for a in (30, 60, 90, 120, 150)]
    return dict(yaw=-14, alt=.16)
@mt
def portugues():
    # livro aberto, pena no tinteiro e letras a sair da página
    d = 2.0; perf = lambda u, s, k: (s * (.05 + 1.55 * u), .42 * math.sin(math.pi * min(1, u * 1.02) ** .62) * k + .05 - .06 * u)
    for s in (-1, 1):
        chapa('coral', arred(1.75, 2.3, .1), .1, loc=(s * .87, 0, -1.02), rot=(90, 0, 0), bis=.03)
        for i in range(5): superf('branco' if i % 2 else 'papel', lambda u, v: (perf(u, s, .35 + i * .16)[0] * (1 - .014 * (4 - i)), (v - .5) * d, perf(u, s, .35 + i * .16)[1] - .95), 36, 4, .03)
        z = lambda u: perf(u, s, .99)[1] - .92; X = lambda u: perf(u, s, 1)[0]; [fino(tubo('coral' if (s < 0 and i == 0) else '#8C93C4', [(X(.14 + (b - .14) * q / 12), .7 - i * .2, z(.14 + (b - .14) * q / 12) + .012) for q in range(13)], .028)) for i, b in enumerate((.6, .86, .8, .86, .7, .84, .5))]
    for t, c, x, y, zz, r, e in (('ã', 'azul', -1.55, .1, .55, -14, 1.35), ('ç', 'vermelho', -.35, .3, 1.15, 6, 1.5), ('é', 'menta', -1.15, .2, 1.85, 10, 1.15)): letra(c, t, e, .24, (x, y, zz), rot=(0, r, 0), bis=.025)
    torno('azul', [(0, -.98), (.42, -.98), (.5, -.9), (.5, -.55), (.3, -.38), (.26, -.2), (.33, -.16), (.33, -.1), (.2, -.1), (.2, -.2), (0, -.2)], (1.55, -.9, .0)); toro('sol', .3, .035, (1.55, -.9, -.13), rot=(90, 0, 0)); chapa('branco', arred(.5, .3, .04), .03, loc=(1.55, -1.4, -.72), bis=.01); fino(chapa('azul', curva([(0, .1), (-.06, -.02), (0, -.09), (.06, -.02)], 6), .03, loc=(1.55, -1.43, -.72), bis=.005))
    ax = ao_longo([(1.5, -.9, -.35), (1.56, -.88, .5), (1.85, -.85, 1.5), (2.55, -.8, 2.45)], 60); V = []
    for lado in (-1, 1):
        B = []; D = []
        for i in range(17, 61):
            q = ax[i]; t = (ax[min(60, i + 1)] - ax[i - 1]).normalized(); p = Vector((t.z, 0, -t.x)) * lado; u = (i - 17) / 43; w = .5 * math.sin(math.pi * min(1, u * .93 + .07)) ** .7 * (1 - .25 * u); c = .11 if (lado > 0 and i in (30, 43)) or (lado < 0 and i in (37,)) else 0; b = q + p * max(.02, w - c * 1.6) + t * .3 * w * 1.6; B.append((b.x, b.z)); D.append((q.x, q.z))
        chapa('ceu' if lado < 0 else 'branco', B + D[::-1], .05, loc=(0, -.85 + .012 * lado, 0), bis=.012)
        [fino(tubo('azul', [(ax[k].x, -.885, ax[k].z), tuple(Vector((B[min(43, k - 17 + 4)][0], -.885, B[min(43, k - 17 + 4)][1])).lerp(Vector((ax[k].x, -.885, ax[k].z)), .3))], .010)) for k in range(21, 56, 4)]
    tubo('#FFE3C2', [tuple(q) for q in ax], .035, raios=[1.2 - i / 60 * .8 for i in range(61)])
    return dict(yaw=-14, alt=.5)
@mt
def ingles():
    # cabine telefónica, o Big Ben e um «Hello!»
    v, d = 'vermelho', '#C22A45'; caixa(d, (1.5, 1.5, .2), (.5, 0, -2.0), bis=.04); caixa(v, (1.3, 1.3, 3.2), (.5, 0, -.35), bis=.05); caixa(d, (1.44, 1.44, .14), (.5, 0, 1.12), bis=.03); caixa(v, (1.36, 1.36, .4), (.5, 0, 1.38), bis=.05); chapa('branco', arred(1.12, .27, .03), .05, loc=(.5, -.69, 1.38), bis=.01); [caixa('noite', (.09 if i != 4 else .09, .02, .11), (.5 + (i - 3.5) * .125, -.72, 1.38), bis=.004) for i in ()]; fino(letra('noite', 'PHONE', .25, .012, (.5, -.722, 1.375), bis=0)); torno(v, [(0, 0), (.72, 0), (.66, .12), (.4, .24), (0, .3)], (.5, 0, 1.58)); chapa('sol', redondo([(-.16, -.05), (.16, -.05), (.18, .1), (.08, .03), (0, .13), (-.08, .03), (-.18, .1)], .015), .05, loc=(.5, -.55, 1.7), bis=.01)
    caixa(d, (1.04, .06, 2.5), (.5, -.645, -.52), bis=.02); [[caixa('#BFE3FF', (.44 if j == 1 else .2, .08, .32), (.5 + (j - 1) * .36, -.66, .5 - i * .42), bis=.015) for j in range(3)] for i in range(6)]; [caixa('#BFE3FF', (.08, .44 if j == 1 else .2, .32), (1.15, (j - 1) * .36, .5 - i * .42), bis=.015) for i in range(6) for j in range(3)]; caixa('cinza', (.05, .1, .4), (.94, -.7, -.45), bis=.015)
    p, q = '#F2C98A', '#D9A35B'; x = -1.25; caixa(p, (.8, .8, 3.4), (x, .6, -.4), bis=.03); [caixa(q, (.07, .07, 3.3), (x + a * .37, .6 - .4, -.4), bis=.01) for a in (-1, -.33, .33, 1)]; [caixa(q, (.9, .9, .1), (x, .6, z), bis=.02) for z in (-1.5, -.5, .5, 1.28)]; caixa(p, (.98, .98, .95), (x, .6, 1.8), bis=.03); disco('noite', .4, .06, (x, .09, 1.8), bis=.02); disco('branco', .35, .08, (x, .08, 1.8), bis=.02); [caixa('noite', (.03, .04, .07), (x + .28 * math.cos(R(a)), .03, 1.8 + .28 * math.sin(R(a))), rot=(0, 90 - a, 0), bis=.004) for a in range(0, 360, 30)]; caixa('noite', (.04, .04, .26), (x, .02, 1.9), bis=.01); caixa('noite', (.2, .04, .04), (x + .08, .02, 1.8), bis=.01); caixa(q, (1.08, 1.08, .1), (x, .6, 2.32), bis=.02); bm = cil('#5E7F8F', .68, .8, (x, .6, 2.75), rot=(0, 0, 45), r2=.12, n=4, bis=.02, ang=20); cil('sol', .03, .5, (x, .6, 3.3), bis=.005)
    f = forma(arred(1.7, .86, .3, 12)).union(forma([(-.35, -.3), (-.62, -.82), (.05, -.36)])).buffer(-.04).buffer(.08).buffer(-.04); chapa('azul', f, .24, loc=(1.95, -.5, 2.05), bis=.08); letra('branco', 'Hello!', .5, .08, (1.95, -.66, 2.07), bis=.02); return dict(yaw=-22, alt=.14)
@mt
def hca():
    # da ânfora ao ecrã: templo, ânfora com meandro e uma película
    for i in range(3): caixa('branco' if i % 2 else 'papel', (3.3 - i * .2, 1.4 - i * .12, .16), (-.2, .7, -1.75 + i * .16), bis=.025)
    for i in range(4): x = -1.4 + i * .8; cil('branco', .19, 1.9, (x, .55, -.36), bis=.02, n=40); [caixa('cinza', (.02, .03, 1.7), (x + .185 * math.cos(R(a)), .55 + .185 * math.sin(R(a)), -.36), rot=(0, 0, a), bis=.004) for a in range(200, 341, 28)]; caixa('branco', (.5, .5, .1), (x, .55, .62), bis=.02); cil('branco', .23, .08, (x, .55, -1.3), bis=.02)
    caixa('papel', (3.1, 1.1, .3), (-.2, .7, .84), bis=.03); [caixa('coral' if i % 2 else 'azul', (.16, .06, .2), (-1.5 + i * .29, .13, .84), bis=.01) for i in range(10)]; chapa('branco', redondo([(-1.75, 0), (1.35, 0), (-.2, .72)], .04), 1.1, loc=(0, .7, 1.0), bis=.04); chapa('ceu', redondo([(-1.25, .1), (.85, .1), (-.2, .56)], .03), 1.14, loc=(0, .7, 1.0), bis=.01); disco('sol', .15, .08, (-.2, .1, 1.24), bis=.03)
    c, e = '#E0683A', 'noite'; o = (1.15, -.75, -.55); torno(c, [(0, -1.25), (.34, -1.25), (.38, -1.16), (.2, -1.02), (.24, -.9), (.56, -.4), (.72, .15), (.66, .55), (.4, .82), (.24, .92), (.22, 1.22), (.4, 1.3), (.4, 1.38), (.28, 1.38), (0, 1.2)], o); [tubo(c, [(o[0] + s * .24, o[1], o[2] + 1.12), (o[0] + s * .62, o[1], o[2] + 1.16), (o[0] + s * .78, o[1], o[2] + .8), (o[0] + s * .6, o[1], o[2] + .5)], .07, suave=True) for s in (-1, 1)]
    rr = lambda z: .72 - .30 * abs(z - .15) ** 1.7; [toro(e, rr(z) + .005, .022, (o[0], o[1], o[2] + z), rot=(90, 0, 0)) for z in (-.12, .4)]; [toro('#FFE3C2', rr(z), .03, (o[0], o[1], o[2] + z), rot=(90, 0, 0)) for z in (-.55, .62)]
    for i in range(13):
        a = -170 + i * 13; G = [(0, 0), (0, .32), (.75, .32), (.75, .1), (.38, .1), (.38, .2)]; r = rr(.14) + .012; tubo('#FFE3C2', [(o[0] + r * math.cos(R(a + g[0] * 11)), o[1] + r * math.sin(R(a + g[0] * 11)), o[2] - .02 + g[1]) for g in G], .022, reto=True)
    F = lambda u, v: (-2.0 + 3.0 * u, -1.0 - .15 * math.sin(u * 5), -1.75 + .62 * v + .22 * math.sin(u * 6.2)); superf('noite', F, 50, 6, .05); [superf(k, lambda u, v: tuple(Vector(F(.06 + i * .185 + .15 * u, .2 + .6 * v)) + Vector((0, -.045, 0))), 10, 4, .02) for i, k in enumerate(('sol', 'ceu', 'menta', 'rosa', 'lilas'))]; [superf('branco', lambda u, v: tuple(Vector(F(.03 + i * .06 + .025 * u, y + .07 * v)) + Vector((0, -.045, 0))), 2, 2, .015) for i in range(16) for y in (.06, .87)]
    return dict(yaw=-16, alt=.2)
@mt
def desenho():
    # o boneco articulado, uma esfera com luz e sombra e o lápis que a desenhou
    c, d = '#F0B878', '#C98A4B'; J = lambda p, r=.13: bola(d, r, p); M_ = lambda a, b, r1, r2: tubo(c, [tuple(Vector(a).lerp(Vector(b), t)) for t in (0, .15, .5, .85, 1)], r1, raios=(.7, 1, 1.05, (r2 / r1), .6 * r2 / r1), suave=True)
    X = -.75; bola(c, .36, (X, 0, 1.95), esc=(.82, .82, 1.12)); J((X, 0, 1.5), .1); torno(c, [(0, -.42), (.3, -.36), (.42, .0), (.46, .32), (.24, .46), (0, .47)], (X, 0, .95)); J((X, 0, .45), .16); torno(c, [(0, -.24), (.26, -.2), (.33, .02), (.2, .2), (0, .21)], (X, 0, .18))
    J((X - .5, 0, 1.25)); M_((X - .56, 0, 1.18), (X - .95, -.1, .62), .13, .1); J((X - 1.0, -.1, .55), .1); M_((X - .98, -.14, .5), (X - .5, -.3, .22), .11, .08); bola(c, .13, (X - .42, -.32, .18), esc=(1.3, .7, .9))
    J((X + .5, 0, 1.25)); M_((X + .55, 0, 1.3), (X + 1.0, -.15, 1.75), .13, .1); J((X + 1.06, -.15, 1.82), .1); M_((X + 1.1, -.18, 1.86), (X + 1.42, -.3, 2.4), .11, .08); bola(c, .13, (X + 1.47, -.32, 2.5), esc=(.8, .7, 1.25))
    for s, kx, fx in ((-1, -.28, -.2), (1, .42, .3)): J((X + s * .2, 0, -.05), .13); M_((X + s * .2, 0, -.12), (X + kx, -.12, -.85), .15, .11); J((X + kx, -.12, -.92), .11); M_((X + kx, -.12, -.98), (X + fx, .05, -1.62), .13, .09); bola(c, .17, (X + fx + .06, -.1, -1.74), esc=(.85, 1.5, .55))
    cil('terra', .85, .16, (X, 0, -1.92), bis=.04); cil('cinza', .035, 1.9, (X, .35, -.95), bis=.005); chapa('branco', arred(2.0, 1.5, .06), .05, loc=(1.35, -.15, -1.95), rot=(90, 0, 0), bis=.015); bola('ceu', .62, (1.35, -.1, -1.28)); [tubo('azul', [(1.35 + .3 + .1 * k, -.62 - .08 * k + .0, -1.72 + .0 * k), (1.35 + .52 + .1 * k, -.45, -1.6 + .1 * k)], .014) for k in range(0)]
    g = [cil('sol', .15, 1.7, (0, 0, 0), bis=.015, n=6, ang=40), cil('cinza', .16, .2, (0, 0, .92), bis=.02), cil('rosa', .15, .26, (0, 0, 1.12), bis=.06), cil('#FFD9A8', .02, .34, (0, 0, -1.02), r2=.15, bis=0), cil('noite', .004, .12, (0, 0, -1.14), r2=.05, bis=0)]; grupo(g, loc=(2.1, -.75, -.75), rot=(18, 30, 0)); return dict(yaw=-10, alt=.18)
@mt
def modelacao3d():
    # a chávena: metade em malha, metade acabada, com os três eixos do manipulador
    perf = [(.02, -.8), (.55, -.8), (.7, -.72), (.8, -.45), (.86, -.05), (.9, .35), (.92, .72)]; pf = lambda v: (lambda k, f: (perf[k][0] * (1 - f) + perf[k + 1][0] * f, perf[k][1] * (1 - f) + perf[k + 1][1] * f))(min(5, int(v * 6)), v * 6 - min(5, int(v * 6)))
    superf('coral', lambda u, v: (lambda q, a: (q[0] * math.cos(a), q[0] * math.sin(a), q[1]))(pf(v), R(-75 + 180 * u)), 48, 30, .09); superf('#24307E', lambda u, v: (lambda q, a: (q[0] * .97 * math.cos(a), q[0] * .97 * math.sin(a), q[1]))(pf(v), R(105 + 180 * u)), 48, 30, .02)
    P = lambda a, z, r=1.02: (pf((z))[0] * r * math.cos(R(a)), pf(z)[0] * r * math.sin(R(a)), pf(z)[1])
    [fino(tubo('ceu', [P(a, .12 + .88 * k / 10) for k in range(11)], .02)) for a in range(105, 286, 20)]; [fino(tubo('ceu', [P(a, z) for a in range(105, 286, 6)], .02)) for z in (.34, .5, .67, .84, 1)]; [fino(bola('sol' if (i + j) % 3 == 0 else 'branco', .05, P(a, z, 1.04))) for i, a in enumerate(range(105, 286, 20)) for j, z in enumerate((.34, .5, .67, .84, 1))]
    tubo('#D94F35', [(.95 * math.cos(R(a)), .95 * math.sin(R(a)), .74) for a in range(-75, 106, 6)], .055); tubo('coral', [(.84, 0, .45), (1.3, 0, .5), (1.45, 0, 0), (1.2, 0, -.45), (.8, 0, -.45)], .1, suave=True); cil('#8A4B2A', .84, .03, (0, 0, .5), bis=.01); [tubo('branco', [tuple(q) for q in ao_longo([(x, .1, .8), (x + .09, .1, 1.02), (x - .05, .1, 1.24), (x + .06, .1, 1.5)], 30)], .06, raios=[math.sin(math.pi * (i + 2) / 34) for i in range(31)]) for x in (-.2, .12, .42)]
    o = Vector((-1.2, -1.05, -.82))
    for c, d in (('vermelho', (1, 0, 0)), ('azul', (0, 0, 1)), ('menta', (0, -1, 0))): e = o + Vector(d) * .8; tubo(c, [tuple(o), tuple(e)], .05); cil(c, .15, .3, tuple(e + Vector(d) * .12), rot={(1, 0, 0): (0, 90, 0), (0, 0, 1): (0, 0, 0), (0, -1, 0): (90, 0, 0)}[d], r2=.01, bis=.008)
    bola('branco', .13, tuple(o)); chapa('#3A4AA8', arred(3.3, 3.0, .1), .08, loc=(0, 0, -.9), rot=(90, 0, 0), bis=.02); [fino(caixa('#8AA4FF', (3.2, .022, .02), (0, -1.35 + i * .45, -.855), bis=.002)) for i in range(7)]; [fino(caixa('#8AA4FF', (.022, 2.9, .02), (-1.5 + i * .5, 0, -.855), bis=.002)) for i in range(7)]
    return dict(yaw=-26, alt=.42)
@mt
def python():
    # uma cobra enrolada a uma janela de código
    chapa('#2A43D6', arred(2.9, 2.2, .2), .26, loc=(0, .25, .35), bis=.07); chapa('noite', arred(2.7, 1.74, .1), .08, loc=(0, .1, .18), bis=.02); [bola(q, .08, (-1.2 + i * .25, .1, 1.24), esc=(1, .6, 1)) for i, q in enumerate(('coral', 'sol', 'menta'))]
    for i, l in enumerate(((0, (.5, 'roxo'), (.5, 'sol')), (1, (.45, 'ceu'), (.6, 'menta')), (1, (.7, 'coral'),), (0, (.6, 'menta'), (.35, 'branco')))):
        x = -1.15 + l[0] * .3
        for w, q in l[1:]: caixa(q, (w, .06, .13), (x + w / 2, .04, .78 - i * .3), bis=.05); x += w + .12
    c, b = 'sol', '#E9A914'; P = ao_longo([(2.0, -.1, -1.0), (1.4, -.7, -1.25), (.3, -.85, -1.2), (-1.0, -.7, -1.1), (-1.8, -.05, -.85), (-1.75, .6, -.5), (-.9, .9, -.3), (.6, .9, -.2), (1.65, .7, .0), (1.95, .0, .35), (1.55, -.55, .7), (1.15, -.75, 1.1), (1.2, -.6, 1.6), (1.0, -.65, 2.0)], 150)
    raio = lambda i: .3 * min(1, .18 + i / 45) * (1 if i < 128 else 1 - (i - 128) / 22 * .28); tubo(c, [tuple(p) for p in P], .3, raios=[raio(i) / .3 for i in range(151)])
    for i in range(14, 144, 7): p = P[i]; t = (P[i + 1] - P[i - 1]).normalized(); u = Vector((0, 0, 1)); s_ = t.cross(u).normalized(); n = s_.cross(t).normalized(); r = raio(i); q = p + (n * .8 + (-s_ if s_.y > 0 else s_) * .45).normalized() * r * .9; bola('azul', r * .42, tuple(q), esc=(1, 1, .8))
    h = P[150]; bola(c, .46, (h.x - .22, h.y - .14, h.z + .12), esc=(1.3, 1.0, .78), rot=(0, 10, 0)); [bola('branco', .16, (h.x - .34 + s * .0, h.y - .5 if s < 0 else h.y + .25, h.z + .3)) for s in (-1, 1)]; bola('noite', .085, (h.x - .42, h.y - .64, h.z + .31)); tubo('vermelho', [(h.x - .75, h.y - .2, h.z + .02), (h.x - 1.05, h.y - .25, h.z - .02), (h.x - 1.2, h.y - .28, h.z + .1)], .03); tubo('vermelho', [(h.x - 1.05, h.y - .25, h.z - .02), (h.x - 1.22, h.y - .28, h.z - .12)], .03); [bola(b, .03, (h.x - .74, h.y - .42 + .16 * k, h.z + .2)) for k in (0, 1)]
    return dict(yaw=-10, alt=.22)
@mt
def teologia():
    # a Bíblia aberta, a cruz, o ramo de oliveira e a luz
    d = 2.1; perf = lambda u, s, k: (s * (.05 + 1.65 * u), .42 * math.sin(math.pi * min(1, u * 1.02) ** .62) * k + .05 - .06 * u)
    for s in (-1, 1):
        chapa('#2A43D6', arred(1.86, 2.4, .1), .1, loc=(s * .92, 0, -1.32), rot=(90, 0, 0), bis=.03)
        for i in range(5): superf('branco' if i % 2 else '#FFE9A6', lambda u, v: (perf(u, s, .35 + i * .16)[0] * (1 - .014 * (4 - i)), (v - .5) * d, perf(u, s, .35 + i * .16)[1] - 1.25), 36, 4, .03)
        z = lambda u: perf(u, s, .99)[1] - 1.22; X = lambda u: perf(u, s, 1)[0]
        for col in (0, 1): [fino(tubo('#B79A5A', [(X(a + (b - a) * q / 8), .78 - i * .17, z(a + (b - a) * q / 8) + .012) for q in range(9)], .024)) for i in range(10) for a, b in (((.12, .46), (.54, .9))[col],)]
    superf('vermelho', lambda u, v: ((v - .5) * .16 + .1 * u, 1.0 - 2.9 * u if u < .7 else -1.03 - .5 * (u - .7), -1.1 - (0 if u < .7 else 1.6 * (u - .7))), 30, 3, .03)
    cr = forma(arred(.42, 2.7, .08)).union(forma([(x, z + .5) for x, z in arred(1.7, .42, .08)])); chapa('#C9703F', cr, .34, loc=(0, .5, .95), bis=.08); chapa('#E2874F', cr.buffer(-.09, 8), .39, loc=(0, .5, .95), bis=.03); [tubo('#A95C31', [(x, .3, a), (x + .02, .3, b)], .012) for x, a, b in ((-.06, .2, .9), (.08, 1.6, 2.1), (.04, -.1, .5))]
    [tubo('sol', [(1.25 * math.cos(R(a)), .8, 1.45 + 1.25 * math.sin(R(a))), ((1.75 if i % 2 else 1.55) * math.cos(R(a)), .8, 1.45 + (1.75 if i % 2 else 1.55) * math.sin(R(a)))], .065) for i, a in enumerate(range(-20, 201, 22))]
    ax = ao_longo([(-1.9, -.95, -1.05), (-1.2, -1.15, -.75), (-.4, -1.25, -.7), (.35, -1.2, -.95)], 40); tubo('#8F4A22', [tuple(q) for q in ax], .035)
    for i in range(3, 40, 4):
        q = ax[i]; t = (ax[min(40, i + 1)] - ax[i - 1]); a = math.degrees(math.atan2(t.x, t.z)); 
        for lado in (-1, 1): chapa('menta' if (i // 4) % 2 else '#0FA47C', redondo([(0, 0), (.13, .22), (0, .5), (-.13, .22)], .06), .05, loc=tuple(q), rot=(0, a + lado * 48, 0), bis=.018)
    [bola('#7D8F2E', .1, tuple(ax[i] + Vector((.0, -.08, -.12)))) for i in (9, 21, 31)]; return dict(yaw=-12, alt=.34)
def publica():
    """dos PNG para comum/materias/, em WebP de 560 px, com a figura ao meio e inteira"""
    from PIL import Image; import glob; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../materias')
    for f in glob.glob('mat2d/*.png'): im = Image.open(f).convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); l = int(max(im.size) * 1.04); o = Image.new('RGBA', (l, l)); o.paste(im, ((l - im.width) // 2, (l - im.height) // 2)); o.resize((560, 560), Image.LANCZOS).save(f'{D}/{os.path.basename(f)[:-4]}.webp', quality=86, method=6, alpha_quality=92)
if __name__ == '__main__' and 'publica' in sys.argv: publica()
elif __name__ == '__main__':
    for n in ([a for a in sys.argv[1:] if a in M] or M):
        try: limpa(); k = M[n](); toon(n, **k); print('feito', n, flush=True)
        except Exception as e: import traceback; print('ERRO', n, repr(e), flush=True); traceback.print_exc(limit=-3)
