import sys; sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from solido import *
T = {}
def ob(f): T[f.__name__] = f; return f
@ob
def telemovel():
    chapa('azul', arred(1.5, 3, .34), .3, bis=.09); chapa('branco', arred(1.24, 2.7, .22), .06, loc=(0, -.15, 0), bis=.02)
    chapa('noite', arred(.42, .11, .055), .04, loc=(0, -.2, 1.18), bis=.01)
    bola('sol', .3, (0, -.2, .55), esc=(1, .35, 1)); caixa('noite', (.74, .06, .13), (0, -.2, .02), bis=.03); caixa('cinza', (.5, .06, .09), (0, -.2, -.2), bis=.03)
    for i, c in enumerate(('menta', 'ceu')): chapa(c, arred(.96, .3, .12), .1, loc=(0, -.22, -.56 - i * .4), bis=.035)
    return dict(yaw=-26, alt=.2)
@ob
def pasta():   # trabalhos
    caixa('coral', (3, 1.05, 2), bis=.26); caixa('vermelho', (3.06, 1.11, .16), (0, 0, .12), bis=.06)
    tubo('noite', [(-.62, 0, .9), (-.58, 0, 1.3), (-.34, 0, 1.52), (.34, 0, 1.52), (.58, 0, 1.3), (.62, 0, .9)], .11, suave=True)
    chapa('sol', arred(.62, .56, .14), .2, loc=(0, -.58, .12), bis=.06); bola('noite', .09, (0, -.7, .12), esc=(1, .4, 1))
    return dict(yaw=-24, alt=.34)
@ob
def lupa():
    toro('azul', 1, .17); cil('ceu', .93, .1, rot=(90, 0, 0), bis=.04, rug=.15, brilho=.8)
    a = math.radians(-45); d = Vector((math.cos(a), 0, math.sin(a))); tubo('noite', [tuple(d * 1.12), tuple(d * 1.4)], .13); tubo('sol', [tuple(d * 1.55), tuple(d * 2.45)], .21)
    tubo('branco', [(.62 * math.cos(math.radians(t)), -.1, .62 * math.sin(math.radians(t))) for t in range(110, 166, 6)], .055)
    return dict(yaw=-20, alt=.12)
@ob
def alvo():
    for i, (r, c) in enumerate(((1.45, 'coral'), (1.08, 'branco'), (.72, 'coral'), (.34, 'branco'))): cil(c, r, .34 + i * .08, rot=(90, 0, 0), bis=.06)
    s = [tubo('noite', [(0, -.35, 0), (0, -2.1, 0)], .065)]
    for a in (0, 90): s.append(chapa('azul', redondo([(-.36, -.1), (.36, -.1), (.36, .4), (0, .16), (-.36, .4)], .05), .07, loc=(0, -2.05, 0), rot=(90, 0, a), bis=.02))
    grupo([o for o in OBJ[4:] if o.parent is None], loc=(0, 0, 0), rot=(-30, 0, 30)); return dict(yaw=-28, alt=.16)
@ob
def cubo():   # modelação 3D
    caixa('menta', (2, 2, 2), bis=.22, seg=8)
    return dict(yaw=-32, alt=.5)
@ob
def janela():
    chapa('azul', arred(3.2, 2.4, .26), .34, bis=.09); chapa('branco', arred(2.9, 1.66, .14), .08, loc=(0, -.17, -.2), bis=.025)
    for i, c in enumerate(('coral', 'sol', 'menta')): bola(c, .085, (-1.32 + i * .27, -.19, .9))
    chapa('sol', arred(1.2, 1.06, .16), .16, loc=(-.68, -.25, -.2), bis=.05)
    caixa('noite', (1.05, .1, .2), (.72, -.24, .16), bis=.05); caixa('cinza', (1.05, .08, .12), (.72, -.23, -.12), bis=.04); chapa('coral', arred(.74, .3, .15), .14, loc=(.56, -.25, -.5), bis=.05)
    return dict(yaw=-26, alt=.22)

def lapis(c='sol', L=2.6, r=.2, ponta='coral'):
    """lápis deitado ao longo de z, ponta para baixo"""
    a = [cil(c, r, L, (0, 0, 0), bis=.03, n=6, ang=40), cil('papel', r * 1.04, .16, (0, 0, L / 2 + .08), bis=.02), cil(ponta, r, .3, (0, 0, L / 2 + .3), bis=.09)]
    a.append(cil('#FFD9A8', .02, .46, (0, 0, -L / 2 - .23), r2=r, bis=0, n=48)); a.append(cil('noite', .004, .17, (0, 0, -L / 2 - .39), r2=.075, bis=0, n=32)); return a
def balao(c, w, h, r, loc=(0, 0, 0), lado=-1, t=.5, **k):
    x = lado * w * .2; z = -h / 2; f = forma(arred(w, h, r, 14)).union(forma([(x - .3, z + .2), (x + lado * .22, z - .46), (x + .3, z + .2)])); f = f.buffer(.09, 16).buffer(-.18, 16).buffer(.09, 16)
    return chapa(c, f, t, loc=loc, bis=.14, **k)
def estrela(R, r, n=5, a0=90): return [((R if i % 2 == 0 else r) * math.cos(math.radians(a0) + math.pi * i / n), (R if i % 2 == 0 else r) * math.sin(math.radians(a0) + math.pi * i / n)) for i in range(2 * n)]
@ob
def estudar():   # o chapéu de quem acaba o curso
    cil('noite', .78, .62, (0, 0, -.36), r2=.7, bis=.1); chapa('azul', redondo([(-1.45, 0), (0, -1.45), (1.45, 0), (0, 1.45)], .16), .17, rot=(90, 0, 0), bis=.06)
    cil('sol', .11, .1, (0, 0, .12), bis=.04); tubo('sol', [(0, 0, .14), (.6, -.36, .15), (.98, -.6, .08), (1.02, -.62, -.5)], .045, suave=True); cil('sol', .09, .42, (1.02, -.62, -.72), r2=.045, bis=.02); bola('laranja', .085, (1.02, -.62, -.5))
    return dict(yaw=-18, alt=.62)
@ob
def comunidade():
    balao('roxo', 2.1, 1.5, .44, (.55, .35, .45), 1); balao('sol', 2.1, 1.45, .44, (-.45, -.35, -.35), -1)
    for i in range(3): bola('noite', .135, (-.97 + i * .52, -.63, -.35), esc=(1, .55, 1))
    return dict(yaw=-22, alt=.24)
@ob
def perfil():
    bola('azul', .74, (0, 0, .95)); torno('sol', [(0, -1.25), (1.18, -1.22), (1.28, -1.02), (1.2, -.5), (.92, -.04), (.45, .16), (0, .2)]); return dict(yaw=-20, alt=.3)
@ob
def matematica():
    from shapely.geometry import LineString
    P = forma(arred(2.7, .5, .2)); P = P.__class__([(x, z + .85) for x, z in P.exterior.coords]).union(LineString([(-.5, .8), (-.52, .1), (-.66, -.95)]).buffer(.25, 24)).union(LineString([(.48, .8), (.46, -.45), (.55, -.85), (.86, -.98), (1.08, -.86)]).buffer(.25, 24)).buffer(-.04, 16).buffer(.04, 16).buffer(.05).buffer(-.05)
    chapa('sol', P, .56, bis=.13); return dict(yaw=-26, alt=.26)
@ob
def desenho(): grupo(lapis('sol', 2.5, .34, 'rosa'), rot=(0, 38, 0)); return dict(yaw=-16, alt=.2)
@ob
def python():
    chapa('noite', arred(2.9, 2.3, .4), .5, bis=.14)
    for s in (-1, 1): tubo('ceu', [(s * .52, -.32, .44), (s * .98, -.32, 0), (s * .52, -.32, -.44)], .1)
    tubo('sol', [(.18, -.32, .56), (-.18, -.32, -.56)], .1); return dict(yaw=-24, alt=.24)
@ob
def modelacao3d():
    caixa('menta', (1.9, 1.9, 1.9), bis=.03); v = [(x, y, z) for x in (-.95, .95) for y in (-.95, .95) for z in (-.95, .95)]
    for a in v:
        bola('branco', .15, a)
        for b in v:
            if a < b and sum(abs(p - q) > .1 for p, q in zip(a, b)) == 1: tubo('noite', [a, b], .055, reto=1)
    return dict(yaw=-32, alt=.5)
@ob
def ofensiva():
    E = redondo([(0, 1.7), (.42, 1.05), (.98, .5), (1.12, -.3), (.86, -1.02), (.3, -1.34), (-.3, -1.34), (-.86, -1.02), (-1.12, -.3), (-.86, .34), (-.5, .16), (-.38, .82)], .34, 10)
    D = redondo([(.05, .42), (.34, -.02), (.56, -.5), (.38, -.98), (0, -1.12), (-.38, -.98), (-.56, -.5), (-.3, -.16)], .24, 10)
    chapa('coral', E, .7, bis=.26); chapa('sol', D, .5, loc=(0, -.26, 0), bis=.18); return dict(yaw=-24, alt=.18)
@ob
def trofeu():
    torno('sol', [(0, -.42), (.22, -.4), (.5, -.16), (.86, .3), (1.0, .82), (1.02, 1.3), (1.08, 1.36), (1.0, 1.42), (.9, 1.34), (.84, .9), (0, .7)]); cil('laranja', .15, .5, (0, 0, -.62), bis=.03); cil('sol', .46, .16, (0, 0, -.9), bis=.06); caixa('noite', (1.3, 1.3, .5), (0, 0, -1.22), bis=.12)
    for s in (-1, 1): tubo('sol', [(s * .95, 0, 1.1), (s * 1.5, 0, 1.05), (s * 1.42, 0, .42), (s * .72, 0, .12)], .1, suave=True)
    chapa('branco', redondo(estrela(.36, .17), .04), .1, loc=(0, -.98, .78), rot=(-10, 0, 0), bis=.04); return dict(yaw=-20, alt=.26)
@ob
def moeda():
    cil('sol', 1.4, .4, rot=(90, 0, 0), bis=.1); cil('laranja', 1.1, .42, rot=(90, 0, 0), bis=.02); cil('sol', 1.06, .44, rot=(90, 0, 0), bis=.02); chapa('laranja', redondo(estrela(.7, .33), .07), .2, loc=(0, -.24, 0), bis=.06); return dict(yaw=-30, alt=.18)
@ob
def etiqueta():   # orçamento
    F = [(.17 * math.cos(math.radians(a)) - .98, .17 * math.sin(math.radians(a))) for a in range(0, 360, 12)]
    a = [chapa('coral', redondo([(-1.5, 0), (-.8, .88), (1.5, .88), (1.5, -.88), (-.8, -.88)], .22), .4, bis=.12, furos=[F]), letra('branco', '€', 1.5, .2, (.42, -.24, 0), bis=.05), toro('noite', .2, .045, (-.98, -.2, 0))]
    grupo(a, rot=(0, 28, 0)); tubo('noite', [(-.86, -.2, .5), (-1.3, -.1, 1.05), (-.75, 0, 1.35), (-.72, .1, .75)], .045, suave=True); return dict(yaw=-22, alt=.22)
@ob
def bau():
    caixa('terra', (2.4, 1.6, 1.05), (0, 0, -.5), bis=.12); 
    P = [(.8 * math.cos(math.radians(a)), .72 * math.sin(math.radians(a))) for a in range(0, 181, 9)]
    o = chapa('barro', redondo(P + [(-.8, 0)], .02, 2), 2.4, rot=(0, 0, 90), loc=(0, 0, .06), bis=.1)
    for x in (-.78, .78): caixa('sol', (.24, 1.68, 1.1), (x, 0, -.5), bis=.05); chapa('sol', [(.85 * math.cos(math.radians(a)), .78 * math.sin(math.radians(a))) for a in range(0, 181, 9)], .24, rot=(0, 0, 90), loc=(x, 0, .06), bis=.04)
    chapa('sol', arred(.5, .56, .12), .2, loc=(0, -.86, 0), bis=.06); bola('noite', .09, (0, -.97, 0), esc=(1, .4, 1)); return dict(yaw=-26, alt=.36)
@ob
def xp(): chapa('sol', redondo([(.35, 1.6), (-.95, -.2), (-.12, -.2), (-.42, -1.6), (.95, .32), (.12, .32), (.75, 1.6)], .1), .6, bis=.18); return dict(yaw=-26, alt=.18)
def medalha(a, b, n):
    for s in (-1, 1): chapa('azul' if s < 0 else 'coral', redondo([(s * .15, .2), (s * .95, 1.75), (s * .3, 1.75), (-s * .25, .6)], .05), .12, loc=(0, .1 + .06 * s, 0), bis=.04)
    cil(b, 1.05, .34, (0, 0, -.45), rot=(90, 0, 0), bis=.1); cil(a, .82, .4, (0, 0, -.45), rot=(90, 0, 0), bis=.05); chapa('branco', redondo(estrela(.5, .24 if n < 5 else .3, 5 if n < 5 else 8), .05), .16, loc=(0, -.22, -.45), bis=.05); return dict(yaw=-20, alt=.16)
@ob
def liga_bronze(): return medalha('#D98A56', '#B4663A', 1)
@ob
def liga_prata(): return medalha('#C9D3F2', '#97A4D3', 2)
@ob
def liga_ouro(): return medalha('sol', 'laranja', 3)
@ob
def liga_safira(): return medalha('azul', '#2239C9', 4)
@ob
def liga_diamante(): return medalha('#7FE3F5', '#37B7D9', 5)
@ob
def cartoes():   # cartões de memória
    chapa('coral', arred(1.5, 2.1, .22), .16, loc=(.55, .3, -.05), rot=(0, 16, 0), bis=.05); chapa('azul', arred(1.5, 2.1, .22), .16, loc=(-.25, 0, 0), rot=(0, -8, 0), bis=.05); o = letra('branco', '?', 1.35, .12, (-.25, -.12, 0), rot=(0, -8, 0), bis=.04); return dict(yaw=-24, alt=.2)
@ob
def calendario():
    chapa('branco', arred(2.4, 2.3, .3), .42, bis=.1); chapa('coral', [(x, z) for x, z in arred(2.42, 2.32, .3) if z > .45] + [(-1.21, .45), (1.21, .45)], .46, bis=.08)
    for x in (-.62, .62): tubo('noite', [(x, -.1, .95), (x, -.1, 1.42)], .1)
    for i in range(3):
        for j in range(4): caixa('azul' if (i, j) == (1, 2) else 'papel', (.38, .12, .34), (-.78 + j * .52, -.22, .12 - i * .48), bis=.05)
    return dict(yaw=-24, alt=.24)
@ob
def ficha():
    chapa('branco', redondo([(-1.05, 1.4), (.55, 1.4), (1.05, .9), (1.05, -1.4), (-1.05, -1.4)], .16), .26, bis=.08); chapa('ceu', redondo([(.5, 1.42), (.5, .85), (1.07, .85)], .06), .12, loc=(0, -.12, 0), bis=.03)
    for i, (w, c) in enumerate(((.8, 'azul'), (1.4, 'cinza'), (1.4, 'cinza'), (1.1, 'cinza'))): caixa(c, (w, .1, .14), (-.72 + w / 2, -.15, .92 - i * .5), bis=.05)
    return dict(yaw=-24, alt=.22)
@ob
def teste():   # a prancheta do teste
    chapa('laranja', arred(2.3, 2.9, .3), .26, bis=.09); chapa('branco', arred(1.9, 2.4, .14), .1, loc=(0, -.16, -.1), bis=.03); chapa('noite', arred(.95, .4, .13), .3, loc=(0, -.14, 1.32), bis=.08)
    for i in range(3):
        z = .62 - i * .72; chapa('menta' if i < 2 else 'papel', arred(.42, .42, .1), .1, loc=(-.55, -.24, z), bis=.03); caixa('cinza', (.86, .08, .14), (.32, -.22, z), bis=.05)
        if i < 2: tubo('branco', [(-.66, -.31, z), (-.57, -.31, z - .09), (-.42, -.31, z + .1)], .032)
    return dict(yaw=-24, alt=.2)
@ob
def rever():   # rever os erros: volta-se atrás e faz-se outra vez
    for k in (0, 180):
        a = [toro('azul' if k else 'menta', 1.05, .19, a0=28, a1=172)]
        r = math.radians(20); a.append(chapa('azul' if k else 'menta', redondo([(-.5, .1), (.5, .1), (0, -.62)], .1), .38, loc=(1.05 * math.cos(r), 0, 1.05 * math.sin(r)), rot=(0, 14, 0), bis=.12)); grupo(a, rot=(0, k, 0))
    return dict(yaw=-22, alt=.16)
@ob
def design():   # aparo de desenho vetorial
    P = redondo([(-.55, 1.05), (.55, 1.05), (.98, -.25), (0, -1.75), (-.98, -.25)], .14); chapa('roxo', P, .46, bis=.15); chapa('sol', arred(1.3, .5, .14), .56, loc=(0, 0, 1.34), bis=.1); cil('noite', .23, .12, (0, -.26, -.08), rot=(90, 0, 0), bis=.03); tubo('noite', [(0, -.25, -.2), (0, -.2, -1.5)], .04); return dict(yaw=-24, alt=.2)
@ob
def video():
    chapa('noite', arred(2.8, 1.7, .2), .44, loc=(0, 0, -.35), bis=.1); a = [chapa('branco', arred(2.8, .46, .1), .44, loc=(1.4, 0, .23), bis=.06)]
    for i in range(4): a.append(chapa('noite', [(.3 + i * .68, 0), (.62 + i * .68, 0), (.42 + i * .68, .46), (.1 + i * .68, .46)], .47, bis=.02))
    grupo(a, loc=(-1.4, 0, .56), rot=(0, -13, 0)); chapa('sol', redondo([(-.32, .42), (.45, 0), (-.32, -.42)], .1), .16, loc=(0, -.28, -.35), bis=.05); return dict(yaw=-24, alt=.2)
@ob
def foto():
    caixa('azul', (2.9, 1, 1.8), bis=.26); caixa('noite', (1.05, .7, .34), (-.05, 0, .98), bis=.12); cil('noite', .72, .5, (0, -.62, 0), rot=(90, 0, 0), bis=.08); cil('ceu', .5, .1, (0, -.9, 0), rot=(90, 0, 0), bis=.04, rug=.15, brilho=.8); bola('branco', .11, (-.18, -.95, .2), esc=(1, .4, 1)); bola('sol', .15, (1.02, -.48, .52), esc=(1, .5, 1)); cil('coral', .2, .2, (1, 0, .96), bis=.06); return dict(yaw=-26, alt=.28)
@ob
def som():
    cil('rosa', .62, .7, (0, 0, .75), bis=.02); bola('rosa', .62, (0, 0, 1.1)); bola('rosa', .62, (0, 0, .4))
    for z in (.92, .66, .4): toro('noite', .62, .035, (0, 0, z), rot=(90, 0, 0))
    tubo('noite', [(-.95, 0, .72), (-.95, 0, .2), (-.6, 0, -.42), (0, 0, -.62), (.6, 0, -.42), (.95, 0, .2), (.95, 0, .72)], .095, suave=True); cil('noite', .1, .62, (0, 0, -.9), bis=.02); cil('noite', .7, .18, (0, 0, -1.28), bis=.07); return dict(yaw=-20, alt=.24)
@ob
def texto():
    chapa('branco', arred(2.1, 2.7, .24), .26, bis=.08); letra('azul', 'A', 1.25, .16, (-.38, -.18, .56), bis=.05)
    for i, w in enumerate((1.45, 1.45, .95)): caixa('cinza', (w, .1, .15), (-.72 + w / 2, -.16, -.3 - i * .36), bis=.05)
    return dict(yaw=-24, alt=.22)
@ob
def quimica():
    torno('#D9F4FF', [(0, -1.3), (.95, -1.28), (1.12, -1.1), (1.0, -.8), (.36, .35), (.32, 1.1)], rug=.12, brilho=.9); torno('menta', [(0, -1.24), (.93, -1.23), (1.17, -1.09), (1.05, -.79), (.72, -.24), (0, -.24)]); toro('#BFE6F7', .36, .09, (0, 0, 1.14), rot=(90, 0, 0))
    for p, r in (((.1, -.5, .2), .12), ((-.12, -.42, .55), .08), ((.05, -.3, .85), .06)): bola('menta', r, p)
    return dict(yaw=-20, alt=.18)
@ob
def outra():   # outra área: a peça que falta
    from shapely.geometry import Point
    c = lambda x, z, r=.38: Point(x, z).buffer(r, 32); P = forma(arred(2, 2, .12)).union(c(0, 1.2)).union(c(1.2, 0)).difference(c(0, -.78)).difference(c(-.78, 0)).difference(forma([(-.16, -.8), (.16, -.8), (.16, -1.2), (-.16, -1.2)])).difference(forma([(-.8, -.16), (-.8, .16), (-1.2, .16), (-1.2, -.16)])).buffer(-.05, 16).buffer(.1, 16).buffer(-.05, 16)
    chapa('laranja', P, .6, bis=.13); return dict(yaw=-24, alt=.26)
@ob
def sino():
    torno('sol', [(0, 1.15), (.34, 1.1), (.66, .82), (.78, .3), (.84, -.3), (1.02, -.66), (1.26, -.86), (1.24, -.98), (0, -.98)]); bola('coral', .3, (0, 0, -1.06)); toro('laranja', .17, .07, (0, 0, 1.3)); return dict(yaw=-20, alt=.16)
@ob
def cadeado():
    caixa('sol', (2.1, .8, 1.65), (0, 0, -.5), bis=.24); tubo('noite', [(-.66, 0, .2), (-.66, 0, .8)] + [(-.66 * math.cos(math.radians(a)), 0, .8 + .66 * math.sin(math.radians(a))) for a in range(12, 180, 12)] + [(.66, 0, .8), (.66, 0, .2)], .16); cil('noite', .2, .1, (0, -.42, -.38), rot=(90, 0, 0), bis=.03); caixa('noite', (.16, .1, .46), (0, -.42, -.62), bis=.05); return dict(yaw=-24, alt=.24)
@ob
def foguetao():
    a = [torno('branco', [(0, -1.1), (.5, -1.08), (.68, -.6), (.72, 0), (.6, .72), (.34, 1.3), (0, 1.72)]), torno('coral', [(.485, 1.0), (.36, 1.3), (.2, 1.58), (0, 1.76)]), toro('noite', .3, .075, (0, -.68, .28)), bola('ceu', .28, (0, -.68, .28), esc=(1, .35, 1), rug=.15, brilho=.8), cil('noite', .4, .22, (0, 0, -1.18), r2=.5, bis=.05)]
    for k in (90, 210, 330): a.append(grupo([chapa('coral', redondo([(.55, -.1), (1.25, -.95), (1.2, -1.35), (.5, -.95)], .1), .16, bis=.06)], rot=(0, 0, k)))
    a.append(torno('sol', [(0, -2.0), (.16, -1.72), (.3, -1.42), (.26, -1.26), (0, -1.24)])); grupo(a, rot=(0, 26, 0)); return dict(yaw=-14, alt=.14)
@ob
def feito(): chapa('menta', redondo(estrela(1.5, 1.27, 12), .12), .5, bis=.14); tubo('branco', [(-.6, -.32, -.02), (-.16, -.32, -.44), (.64, -.32, .42)], .15); return dict(yaw=-24, alt=.18)
@ob
def aviao():
    bm = bmesh.new(); V = [bm.verts.new(p) for p in ((1.7, 0, .15), (-1.5, 1.15, .42), (-1.05, .16, 0), (-1.05, -.16, 0), (-1.5, -1.15, .42), (-1.2, 0, -.62))]
    for f in ((0, 1, 2), (0, 4, 3), (0, 2, 5), (0, 5, 3)): bm.faces.new([V[i] for i in f])
    me = bpy.data.meshes.new('a'); bm.to_mesh(me); bm.free(); me.materials.append(mat('branco')); me.materials.append(mat('cinza')); o = bpy.data.objects.new('a', me); bpy.context.collection.objects.link(o)
    s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05; s.offset = 0; b = o.modifiers.new('b', 'BEVEL'); b.width = .018; b.segments = 3
    for i in (2, 3): me.polygons[i].material_index = 1
    OBJ.append(o); grupo([o], rot=(-32, -28, 8)); return dict(yaw=-8, alt=.3)
@ob
def nuvem():
    for r, x, z in ((.72, 0, .22), (.55, -.85, -.08), (.5, .86, -.1), (.42, .42, .3)): bola('branco', r, (x, 0, z), esc=(1, .8, 1))
    caixa('branco', (2.1, .84, .84), (0, 0, -.22), bis=.41); return dict(yaw=-20, alt=.26)
@ob
def caixa_vazia():
    c = 'barro'
    for x in (-1, 1): caixa(c, (.1, 2, 1.4), (x, 0, 0), bis=.03)
    for y in (-1, 1): caixa(c, (2.1, .1, 1.4), (0, y, 0), bis=.03)
    caixa('terra', (2, 2, .1), (0, 0, -.65), bis=.02)
    for x in (-1, 1): grupo([caixa('laranja', (.95, 2.04, .09), (x * .46, 0, 0), bis=.035)], loc=(x * 1.02, 0, .7), rot=(0, x * 32, 0))
    for y in (-1, 1): grupo([caixa('laranja', (2.04, .8, .09), (0, y * .4, 0), bis=.035)], loc=(0, y * 1.02, .7), rot=(-y * 40, 0, 0))
    return dict(yaw=-30, alt=.62)
T['cartao_digital'] = telemovel; T['trabalhos'] = pasta; T['inicio'] = janela
@ob
def pagina_unica():
    chapa('azul', arred(2.1, 3.1, .26), .3, bis=.09); chapa('branco', arred(1.84, 2.5, .14), .08, loc=(0, -.15, -.12), bis=.025)
    for i, c in enumerate(('coral', 'sol', 'menta')): bola(c, .07, (-.8 + i * .22, -.17, 1.34))
    chapa('sol', arred(1.5, .86, .14), .14, loc=(0, -.22, .52), bis=.05); caixa('noite', (1.1, .09, .17), (-.2, -.21, -.2), bis=.05); caixa('cinza', (1.5, .08, .11), (0, -.2, -.48), bis=.04); caixa('cinza', (1.5, .08, .11), (0, -.2, -.7), bis=.04); chapa('coral', arred(.8, .28, .14), .14, loc=(-.35, -.22, -1.05), bis=.05); return dict(yaw=-26, alt=.2)
@ob
def renovar():   # o rolo de pintar: o mesmo site, com cara nova
    a = [cil('coral', .46, 2.1, (0, 0, .9), rot=(0, 90, 0), bis=.12)]
    for s in (-1, 1): a.append(cil('noite', .2, .1, (s * 1.08, 0, .9), rot=(0, 90, 0), bis=.03))
    a.append(tubo('noite', [(1.12, 0, .9), (1.44, 0, .82), (1.46, 0, .45), (1.42, 0, .1), (1.1, 0, .02), (.3, 0, .02), (.03, 0, -.08), (0, 0, -.5)], .085, suave=True)); a.append(cil('sol', .21, 1.25, (0, 0, -1.05), bis=.1)); grupo(a, rot=(0, 18, 0)); return dict(yaw=-20, alt=.24)
@ob
def site_pro():   # o portátil com o site aberto
    caixa('papel', (3.3, 2.1, .2), (0, -.2, -1.05), bis=.09); caixa('cinza', (2.7, 1.05, .06), (0, -.05, -.95), bis=.02); caixa('cinza', (.95, .5, .05), (0, -.92, -.95), bis=.02)
    a = [chapa('noite', arred(3.1, 2.1, .18), .16, loc=(0, 0, 1.02), bis=.05), chapa('ceu', arred(2.84, 1.8, .1), .05, loc=(0, -.09, 1.04), bis=.015), chapa('sol', arred(1.05, 1, .14), .12, loc=(.72, -.14, .98), bis=.04), caixa('noite', (1.1, .08, .2), (-.66, -.13, 1.34), bis=.05), caixa('branco', (1.1, .08, .13), (-.66, -.13, 1.04), bis=.05), chapa('coral', arred(.72, .28, .14), .12, loc=(-.85, -.14, .66), bis=.04)]
    grupo(a, loc=(0, .82, -.98), rot=(-14, 0, 0)); return dict(yaw=-26, alt=.36)
@ob
def marca_site():   # as cores da marca, em leque
    for i, c in enumerate(('azul', 'menta', 'sol', 'coral', 'rosa')):
        grupo([chapa(c, arred(.86, 2.9, .14), .1, loc=(0, 0, 1.2), bis=.035), chapa('branco', arred(.86, .72, .14), .11, loc=(0, -.005, .12), bis=.035)], loc=(0, -.12 * i, -1.2), rot=(0, -44 + 22 * i, 0))
    cil('noite', .13, .78, (0, -.24, -1.2), rot=(90, 0, 0), bis=.04); return dict(yaw=-12, alt=.18)
@ob
def barras():
    for i, (h, c) in enumerate(((.9, 'ceu'), (1.5, 'azul'), (2.3, 'menta'))): caixa(c, (.72, .72, h), (-.95 + i * .95, 0, h / 2 - 1.1), bis=.13)
    return dict(yaw=-28, alt=.36)
def paginas(c1='branco', c2='papel'):
    for s in (-1, 1):
        P = [(0, 0), (.3, .17), (.75, .22), (1.2, .14), (1.55, 0), (1.55, .1), (1.2, .26), (.75, .34), (.3, .3), (0, .12)]
        o = chapa(c1, [(s * x, z) for x, z in P], 2.1, bis=.02)
@ob
def aula():
    for s in (-1, 1):
        a = [caixa('azul', (1.62, 2.2, .12), (s * .82, 0, 0), bis=.05), caixa('papel', (1.5, 2.04, .2), (s * .77, 0, .15), bis=.05), caixa('branco', (1.5, 2.04, .06), (s * .77, 0, .28), bis=.025)]
        for i, w in enumerate((.95, 1.1, 1.1, .7)): a.append(caixa('coral' if i == 0 and s < 0 else 'cinza', (w, .13, .03), (s * .77 - (1.1 - w) / 2, .62 - i * .36, .32), bis=.012))
        grupo(a, rot=(0, -s * 14, 0))
    tubo('sol', [(0, -1.08, .12), (.05, -1.3, -.05), (.02, -1.42, -.42)], .06, suave=True); return dict(yaw=-22, alt=1.0)
@ob
def pista():
    a = [toro('sol', .56, .19, (0, 0, .95)), tubo('sol', [(0, 0, .5), (0, 0, -1.5)], .16), caixa('sol', (.56, .28, .24), (.34, 0, -1.36), bis=.08), caixa('sol', (.42, .28, .24), (.28, 0, -.92), bis=.08)]; grupo(a, rot=(0, 40, 0)); return dict(yaw=-20, alt=.2)
@ob
def degraus():
    for i in range(4): caixa(('ceu', 'azul', 'roxo', 'coral')[i], (.78, 1.5, .55 * (i + 1)), (-1.2 + i * .8, 0, .275 * (i + 1) - 1.1), bis=.1)
    return dict(yaw=-30, alt=.42)
@ob
def cuidado(): chapa('sol', redondo([(0, 1.45), (1.6, -1.2), (-1.6, -1.2)], .42, 14), .5, bis=.15); caixa('noite', (.27, .14, .98), (0, -.28, .1), bis=.1); bola('noite', .17, (0, -.26, -.75), esc=(1, .5, 1)); return dict(yaw=-24, alt=.2)
@ob
def ideia():
    torno('sol', [(.42, -.62), (.5, -.35), (.86, .12), (1.06, .7), (.9, 1.3), (.45, 1.68), (0, 1.76)], rug=.3, brilho=.6)
    for i, z in enumerate((-.72, -.92, -1.12)): cil('noite' if i % 2 else 'cinza', .44 - i * .02, .17, (0, 0, z), bis=.06)
    bola('noite', .24, (0, 0, -1.24), esc=(1, 1, .6)); tubo('branco', [(-.62, -.62, .45), (-.72, -.6, .85), (-.55, -.62, 1.22)], .06, suave=True); return dict(yaw=-18, alt=.14)
@ob
def pergunta(): balao('azul', 2.6, 2.05, .56, (0, 0, .2), -1, .6); letra('branco', '?', 1.6, .2, (0, -.34, .2), bis=.06); return dict(yaw=-24, alt=.2)
@ob
def marcador(): chapa('coral', redondo([(-.8, 1.5), (.8, 1.5), (.8, -1.5), (0, -.85), (-.8, -1.5)], .14), .4, bis=.13); return dict(yaw=-26, alt=.18)
@ob
def ampulheta():
    for z in (-1.42, 1.42): cil('roxo', .98, .24, (0, 0, z), bis=.09)
    torno('#DDF1FF', [(.8, -1.28), (.82, -.9), (.6, -.4), (.14, 0), (.6, .4), (.82, .9), (.8, 1.28)], rug=.1, brilho=.9); torno('sol', [(0, -1.27), (.84, -1.27), (.85, -.95), (.6, -.72), (0, -.48)]); torno('sol', [(.17, .05), (.63, .4), (.78, .68), (0, .7)])
    for k in (45, 135, 225, 315): cil('noite', .07, 2.8, (.86 * math.cos(math.radians(k)), .86 * math.sin(math.radians(k)), 0), bis=.02)
    return dict(yaw=-10, alt=.26)
@ob
def mapa():   # o alfinete que marca onde estás
    P = [(0, -1.55), (.36, -.72), (.8, -.05), (1.02, .55), (.86, 1.15), (.4, 1.56), (0, 1.64)]; torno('coral', P); bola('branco', .4, (0, -.72, .62), esc=(1, .6, 1)); cil('noite', .62, .1, (0, 0, -1.6), bis=.04); return dict(yaw=-18, alt=.22)
@ob
def calculadora():
    chapa('noite', arred(2, 2.8, .3), .42, bis=.11); chapa('menta', arred(1.6, .62, .12), .1, loc=(0, -.22, .92), bis=.03)
    for i in range(4):
        for j in range(3): chapa('sol' if j == 2 else 'branco', arred(.42, .36, .1), .16, loc=(-.55 + j * .55, -.24, .3 - i * .48), bis=.05)
    return dict(yaw=-24, alt=.22)
@ob
def dado():   # misturado
    caixa('coral', (1.9, 1.9, 1.9), bis=.34); f = lambda p, r: cil('branco', .19, .06, p, rot=r, bis=.03)
    for x, z in ((-.46, .46), (0, 0), (.46, -.46)): f((x, -.94, z), (90, 0, 0))
    for y, z in ((-.46, .46), (.46, .46), (-.46, -.46), (.46, -.46)): f((.94, y, z), (0, 90, 0)); f((-.94, y, z), (0, 90, 0))
    for x, y in ((-.42, -.42), (.42, .42)): f((x, y, .94), (0, 0, 0))
    return dict(yaw=-32, alt=.5)
@ob
def cronometro():
    cil('azul', 1.3, .5, rot=(90, 0, 0), bis=.12); cil('branco', 1.03, .54, rot=(90, 0, 0), bis=.03); cil('noite', .17, .3, (0, 0, 1.46), bis=.04); cil('coral', .27, .22, (0, 0, 1.68), bis=.08)
    for k in range(12): r = math.radians(k * 30); bola('cinza' if k % 3 else 'noite', .06, (.84 * math.sin(r), -.27, .84 * math.cos(r)), esc=(1, .5, 1))
    tubo('coral', [(0, -.33, 0), (.42, -.33, .5)], .06); bola('noite', .12, (0, -.33, 0), esc=(1, .6, 1)); return dict(yaw=-24, alt=.18)
@ob
def podio():
    for x, h, c, t in ((0, 1.9, 'sol', '1'), (-1.1, 1.35, 'ceu', '2'), (1.1, 1, 'coral', '3')): caixa(c, (1.06, 1.1, h), (x, 0, h / 2 - 1), bis=.09); letra('branco', t, .72, .1, (x, -.57, h - 1.48), bis=.03)
    return dict(yaw=-24, alt=.36)
@ob
def fones():
    tubo('noite', [(-1.1, 0, -.2)] + [(-1.1 * math.cos(math.radians(a)), 0, .1 + 1.15 * math.sin(math.radians(a))) for a in range(0, 181, 10)] + [(1.1, 0, -.2)], .12)
    for s in (-1, 1): cil('coral', .56, .36, (s * 1.05, 0, -.4), rot=(0, 90, 0), bis=.14); cil('noite', .46, .22, (s * .84, 0, -.4), rot=(0, 90, 0), bis=.09)
    return dict(yaw=-32, alt=.24)
@ob
def bandeira():
    cil('noite', .08, 3.2, (-1, 0, 0), bis=.02); bola('sol', .16, (-1, 0, 1.66)); P = [(0, .55), (.6, .62), (1.2, .5), (1.9, .62), (1.6, 0), (1.9, -.62), (1.2, -.7), (.6, -.56), (0, -.62)]; chapa('coral', redondo(P, .14), .2, loc=(-.94, 0, .88), bis=.07); cil('azul', .6, .2, (-1, 0, -1.6), bis=.08); return dict(yaw=-22, alt=.24)
@ob
def quadro():   # portfólio: uma moldura com um trabalho dentro
    F = arred(2.5, 1.7, .08); chapa('sol', arred(3, 2.2, .18), .34, bis=.1, furos=[F[::-1]]); chapa('ceu', arred(2.6, 1.8, .06), .06, loc=(0, .05, 0), bis=.01); chapa('azul', [(-1.28, -.86), (-.5, .22), (.1, -.42), (.5, .02), (1.28, -.86)], .08, loc=(0, 0, 0), bis=.02); bola('branco', .22, (.72, -.02, .42), esc=(1, .3, 1)); return dict(yaw=-24, alt=.2)
@ob
def telefone():   # contacto
    a = [tubo('coral', [(-1.12, 0, 0), (-.72, 0, .42), (0, 0, .56), (.72, 0, .42), (1.12, 0, 0)], .27, suave=True)]
    for s in (-1, 1): a.append(caixa('coral', (.72, .78, .5), (s * 1.12, 0, -.22), rot=(0, s * 14, 0), bis=.18)); a.append(caixa('noite', (.5, .56, .12), (s * 1.18, 0, -.5), rot=(0, s * 14, 0), bis=.05))
    grupo(a, rot=(0, -42, 0)); return dict(yaw=-24, alt=.3)
@ob
def livro():   # livro fechado
    caixa('azul', (1.9, 2.5, .16), (0, 0, .3), bis=.07); caixa('azul', (1.9, 2.5, .16), (0, 0, -.3), bis=.07); caixa('azul', (.16, 2.5, .72), (-.9, 0, 0), bis=.07); caixa('branco', (1.7, 2.34, .46), (.02, 0, 0), bis=.03); caixa('sol', (1, .24, .05), (.1, .5, .39), bis=.02); caixa('ceu', (.7, .16, .05), (.1, .1, .39), bis=.02); return dict(yaw=-30, alt=.8)
if __name__ == '__main__':
    px = int(os.environ.get('PX', 420)); am = int(os.environ.get('AM', 32)); lista = sys.argv[1:] or list(T)
    for n in lista: limpa(); k = T[n]() or {}; estudio(px, am); revela(n, **k); print('feito', n, flush=True)
