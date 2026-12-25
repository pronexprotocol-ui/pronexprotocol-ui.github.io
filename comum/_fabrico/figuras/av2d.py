from toon import *
from mat2d import curva
A = {}
def disco(c, r, h, loc=(0, 0, 0), bis=.03, n=64, lado=0, giro=None, **k): return cil(c, r, h, loc, rot=giro or ((0, 90, 0) if lado else (90, 0, 0)), bis=bis, n=n, **k)
def av(cor_):
    def d(f): A[f.__name__] = (f, cor_); return f
    return d
def olhos(x, y, z, r=.2, iris='noite', branco='branco', ri=.62, dx=.0, esc=(1, .55, 1.15), rr=None):
    for s in (-1, 1): bola(branco, r, (s * x, y, z), esc=esc); bola(iris, r * ri, (s * x + dx, y - r * .42, z), esc=(1, .5, 1.1)); (bola('noite', r * rr, (s * x + dx, y - r * .62, z), esc=(1, .5, 1.1)) if rr else None); fino(bola('branco', r * .2, (s * x + dx - r * .18, y - r * .95, z + r * .3), esc=(1, .4, 1)))
def sobr(x, y, z, c='noite', a=10, w=.2, r=.045): [tubo(c, [tuple(q) for q in ao_longo([(s * (x + w), y + .06, z - math.tan(R(a)) * w * .2), (s * x, y, z + .05), (s * (x - w), y, z - math.tan(R(a)) * w)], 10)], r, raios=[.6 + .4 * math.sin(math.pi * i / 10) for i in range(11)]) for s in (-1, 1)]
def boca(z, y, w=.26, h=.1, c='noite', r=.032): tubo(c, [tuple(q) for q in ao_longo([(-w, y + .05, z + h), (-w * .5, y, z + .01), (0, y, z - .02), (w * .5, y, z + .01), (w, y + .05, z + h)], 20)], r)
def tronco(c, z=-1.55, w=1.35, d=.75, h=1.0): return bola(c, 1, (0, .12, z - .22), esc=(w, d, h))
def orelha(c, c2, s, x=.72, z=.95, h=.75, w=.42, inc=18, prof=.26):
    P = redondo([(-w, 0), (w, 0), (0, h)], .1); chapa(c, P, prof, loc=(s * x, .05, z), rot=(0, s * inc, 0), bis=.09); chapa(c2, redondo([(-w * .55, .06), (w * .55, .06), (0, h * .72)], .06), .08, loc=(s * x, -.11, z), rot=(0, s * inc, 0), bis=.03)
@av('#FF8CC6')
def gato():
    c, k = '#39407E', '#2A2F66'; tronco('azul'); toro('sol', .5, .07, (0, -.12, -1.0), rot=(78, 0, 0)); bola('sol', .13, (0, -.72, -1.14)); bola(c, 1, (0, 0, 0), esc=(1.08, .82, .92)); [orelha(c, 'rosa', s, .6, .52, .86, .44, 16) for s in (-1, 1)]
    [bola(c, .3, (s * .82, -.12, -.34), esc=(1, .9, .8)) for s in (-1, 1)]; olhos(.42, -.68, .12, .25, iris='menta', branco='#FFF3C4', ri=.8, rr=.42); [bola('#E8ECFF', .25, (s * .16, -.78, -.36), esc=(1, .7, .78)) for s in (-1, 1)]; chapa('rosa', redondo([(-.13, .08), (.13, .08), (0, -.08)], .04), .1, loc=(0, -.98, -.2), bis=.035)
    [tubo('#E8ECFF', [(s * .34, -.86, -.32 - i * .1), (s * 1.18, -.72, -.22 - i * .17)], .02) for s in (-1, 1) for i in range(3)]; [chapa(k, redondo([(-.07, 0), (.07, 0), (0, -.34)], .03), .06, loc=(x, -.6 - .05 * (x == 0), .84 - abs(x) * .25), rot=(-32, 0, 0), bis=.02) for x in (-.24, 0, .24)]; return dict(yaw=-10, alt=.05)
@av('#35D6A4')
def raposa():
    c = '#FF8A3D'; tronco(c); bola('branco', .62, (0, -.48, -1.5), esc=(.9, .5, 1)); bola(c, 1, (0, 0, .05), esc=(1.06, .8, .9)); [orelha(c, 'noite', s, .62, .6, 1.0, .44, 14) for s in (-1, 1)]
    for s in (-1, 1): bola('branco', .5, (s * .52, -.36, -.28), esc=(1, .75, .72)); [chapa('branco', redondo([(0, -.12), (.42, .05 + i * .12), (.1, .16)], .04), .1, loc=(s * .86, -.2, -.42 + i * .2), rot=(0, 0 if s > 0 else 180, 0), bis=.03) for i in range(2)]
    torno(c, [(0, -.62), (.12, -.55), (.3, -.2), (.44, .15), (0, .3)], (0, -.72, -.12), rot=(-82, 0, 0)); bola('noite', .13, (0, -1.34, -.2), esc=(1.15, .8, .85)); olhos(.42, -.7, .2, .19, iris='#7A3A12', ri=.78, rr=.4); sobr(.42, -.76, .5, '#8F3C10', 14); boca(-.52, -.98, .2, .06); return dict(yaw=-14, alt=.05)
@av('#A78BFF')
def coruja():
    c, k = '#9A6238', '#7A4A28'; bola(c, 1, (0, .05, -.9), esc=(1.15, .8, 1.3)); bola('#F3DDBB', .85, (0, -.35, -1.2), esc=(.9, .62, 1.05)); [chapa(k, redondo([(-.12, .06), (.12, .06), (0, -.14)], .04), .05, loc=(x + (.14 if j % 2 else 0), -.89 + abs(x) * .22 + j * .02, -.95 - j * .24), bis=.015) for j in range(4) for x in (-.42, -.14, .14, .42)[:4 - j % 2]]
    bola(c, 1, (0, 0, .15), esc=(1.12, .82, .92)); [chapa(k, curva([(-.3, -.1), (.2, .02), (.32, .62), (0, .36)], 6), .22, loc=(s * .78, -.05, .72), rot=(0, 0 if s > 0 else 180, 0), bis=.07) for s in (-1, 1)]
    for s in (-1, 1): disco('#F3DDBB', .5, .16, (s * .43, -.62, .2), giro=(86, 0, s * -20), bis=.06)
    olhos(.42, -.74, .2, .26, iris='sol', ri=.86, rr=.5, esc=(1, .5, 1)); torno('laranja', [(0, -.36), (.05, -.3), (.17, -.02), (.13, .14), (0, .18)], (0, -.92, -.08), rot=(-14, 0, 0)); [chapa(k, curva([(-.2, .9), (.35, .5), (.4, -.3), (0, -.9), (-.3, -.1)], 8), .3, loc=(s * 1.05, -.1, -1.05), rot=(0, 0 if s > 0 else 180, 0), bis=.1) for s in (-1, 1)]; return dict(yaw=0, alt=.05)
@av('#5B7CFF')
def dragao():
    c, k, b = '#2FC98F', '#15936A', '#D7F7C2'; tronco(c); bola(b, .75, (0, -.42, -1.55), esc=(.8, .55, 1)); [tubo(k, [(-.42 + .03 * i, -.86 + .02 * i, -1.18 - i * .2), (0, -.93, -1.22 - i * .2), (.42 - .03 * i, -.86 + .02 * i, -1.18 - i * .2)], .02) for i in range(4)]
    bola(c, 1, (0, 0, .25), esc=(1.0, .82, .92)); bola(c, .72, (0, -.55, -.22), esc=(1.12, .85, .7)); bola(b, .6, (0, -.62, -.45), esc=(1.1, .85, .45)); [bola(k, .06, (s * .22, -1.13, -.02)) for s in (-1, 1)]; [bola(c, .16, (s * .24, -1.0, .03)) for s in (-1, 1)]
    [torno('#FFE9B8', [(0, 0), (.2, 0), (.16, .3), (.08, .62), (0, .8)], (s * .52, .1, .98), rot=(0, s * 20, 0)) for s in (-1, 1)]; [toro('#D9B679', .17 - i * .035, .022, (s * (.56 + i * .07), .1, 1.1 + i * .17), rot=(90, s * 20, 0)) for s in (-1, 1) for i in range(3)]
    [chapa('coral', redondo([(-.2, 0), (.2, 0), (0, .42 - .05 * i)], .06), .16, loc=(0, -.42 + i * .3, 1.02 + .08 * (i == 1) - .04 * i), rot=(0, 0, 90) if False else (0, 0, 0), bis=.05) for i in range(3)]; [chapa(k, curva([(0, -.16), (.5, .22), (.38, -.02), (.52, -.22), (.1, -.3)], 6), .12, loc=(s * .86, .05, .3), rot=(0, 0 if s > 0 else 180, 0), bis=.04) for s in (-1, 1)]
    olhos(.42, -.68, .42, .24, iris='#FFB000', ri=.78, rr=.4); sobr(.42, -.74, .78, k, 16, .22, .06); boca(-.32, -1.16, .4, .1); [chapa('branco', redondo([(-.06, 0), (.06, 0), (0, -.16)], .02), .07, loc=(s * .3, -1.12, -.28), bis=.02) for s in (-1, 1)]; [bola(k, .06, p) for p in ((-.75, -.5, .1), (-.82, -.42, .3), (.78, -.46, .12))]; return dict(yaw=-14, alt=.06)
@av('#FFCC33')
def grifo():
    tronco('#C98A4B'); [chapa('branco' if i % 2 else '#E6EAFF', curva([(-.2, .1), (.2, .1), (.12, -.4), (0, -.55), (-.12, -.4)], 6), .1, loc=(math.sin(R(a)) * .74, -.12 - math.cos(R(a)) * .5, -.72 - .12 * (i % 2)), rot=(-14, 0, a), bis=.03) for i, a in enumerate(range(-75, 76, 25))]
    bola('branco', 1, (0, 0, .1), esc=(1.0, .84, .92)); [chapa('branco' if i % 2 else '#E6EAFF', curva([(-.16, 0), (.16, 0), (.26, .5), (.02, .72)], 6), .14, loc=((i - 2) * .2, .1 + abs(i - 2) * .05, .82 - abs(i - 2) * .1), rot=(0, (i - 2) * 24, 0), bis=.04) for i in range(5)]
    [chapa('#E6EAFF', curva([(0, -.18), (.62, .12), (.5, -.1), (.66, -.32), (.4, -.34), (.4, -.56), (0, -.4)], 6), .16, loc=(s * .72, -.05, .12), rot=(0, 0 if s > 0 else 180, 0), bis=.05) for s in (-1, 1)]
    olhos(.42, -.66, .22, .22, iris='#FF9F2E', ri=.82, rr=.42); sobr(.42, -.76, .52, '#8C93C4', 26, .26, .08); torno('laranja', [(0, -.68), (.1, -.56), (.27, -.2), (.31, .1), (0, .26)], (0, -.86, -.08), rot=(-52, 0, 0)); torno('#E07A10', [(0, -.34), (.12, -.24), (.2, .05), (0, .1)], (0, -.8, -.36), rot=(-50, 0, 0)); [bola('noite', .035, (s * .13, -1.04, -.02)) for s in (-1, 1)]; return dict(yaw=-14, alt=.05)
@av('#6DBBFF')
def robo():
    c, k = 'branco', 'cinza'; tronco(c, w=1.2); disco('azul', .26, .16, (0, -.66, -1.42), bis=.05); disco('sol', .13, .2, (0, -.68, -1.42), bis=.04); cil(k, .28, .3, (0, 0, -.82), bis=.03); [toro('azul', .3, .035, (0, 0, -.74 - i * .1), rot=(90, 0, 0)) for i in range(2)]
    chapa(c, arred(2.1, 1.62, .42, 12), 1.3, loc=(0, 0, .12), bis=.26); chapa('#1A2150', arred(1.66, 1.12, .3, 12), .12, loc=(0, -.66, .12), bis=.05); [fino(chapa('#5BF0D0', arred(.26, .38, .12, 10), .06, loc=(s * .38, -.76, .2), bis=.02)) for s in (-1, 1)]; fino(tubo('#5BF0D0', [tuple(q) for q in ao_longo([(-.28, -.76, -.14), (-.14, -.76, -.24), (.14, -.76, -.24), (.28, -.76, -.14)], 16)], .04)); fino(tubo('branco', [(-.66, -.76, .44), (-.58, -.76, .56), (-.44, -.76, .58)], .025))
    [disco('sol', .3, .22, (s * 1.12, 0, .12), lado=1, bis=.07) for s in (-1, 1)]; [disco('laranja', .15, .3, (s * 1.16, 0, .12), lado=1, bis=.05) for s in (-1, 1)]; cil(k, .05, .4, (0, 0, 1.1), bis=.01); bola('coral', .17, (0, 0, 1.38)); [bola(k, .05, (sx * .88, -.6, sz * .6 + .12)) for sx in (-1, 1) for sz in (-1, 1)]; [caixa(k, (.5, .04, .04), (0, -.68, -1.02 - 0 * i), bis=.01) for i in range(1)]; return dict(yaw=-16, alt=.08)
def cabeca(pele, somb, nariz=True):
    cil(pele, .3, .7, (0, .08, -.95), bis=.05); setattr(torno(pele, [(max(0, q.x), q.y) for q in ao_longo([(0, -1.02, 0), (.24, -.98, 0), (.52, -.80, 0), (.72, -.46, 0), (.82, -.02, 0), (.84, .32, 0), (.74, .70, 0), (.42, .98, 0), (0, 1.06, 0)], 60)], (0, .0, .06)), 'scale', (1, .92, 1)); [(bola(pele, .2, (s * .84, .06, -.02), esc=(.5, .8, 1.15)), bola(somb, .1, (s * .9, -.02, -.02), esc=(.5, .7, 1.1))) for s in (-1, 1)]; bola(somb, .085, (0, -.80, -.16), esc=(1, .8, .8))
@av('#FF7A6B')
def tomas():
    p, s_ = '#8A5434', '#6E3F25'; tronco('sol'); toro('#E9A914', .42, .08, (0, .0, -1.02), rot=(80, 0, 0)); cabeca(p, s_); olhos(.33, -.66, .06, .17, iris='#3A1F10', ri=.74); sobr(.33, -.74, .34, 'noite', 12, .17, .05); boca(-.46, -.72, .26, .1); chapa('branco', curva([(-.2, .04), (0, .0), (.2, .04), (0, -.09)], 6), .05, loc=(0, -.715, -.43), bis=.015)
    torno('azul', [(0, .95), (.3, .9), (.7, .62), (.9, .2), (.92, .0), (0, .0)], (0, .05, .28)); superf('#2A43D6', lambda u, v: ((-.86 + 1.72 * u) * (1 + .06 * v), -.62 - .78 * v * math.sin(math.pi * (.12 + .76 * u)) - .1, .36 - .12 * v + .10 * math.sin(math.pi * u)), 30, 10, .08); [tubo('#2A43D6', [tuple(q) for q in ao_longo([(0, .05, 1.23), (.5 * math.cos(R(a)), .05 + .5 * math.sin(R(a)), 1.02), (.9 * math.cos(R(a)), .05 + .9 * math.sin(R(a)), .42)], 14)], .018) for a in range(-90, 270, 60)]; bola('#2A43D6', .08, (0, .05, 1.24)); chapa('sol', redondo([(0, .18), (.13, 0), (0, -.18), (-.13, 0)], .02), .08, loc=(0, -.74, .72), rot=(-24, 0, 0), bis=.025)
    [massas('#1B1430', [(s * .78, .15, .16, .2), (s * .74, .4, .1, .24)], .05) for s in (-1, 1)]; return dict(yaw=-14, alt=.05, sol=(-3.2, -7, .9))
@av('#FFB072')
def rita():
    p, s_, h = '#F2BE96', '#D99A6E', '#2B1B3D'; tronco('branco'); [superf('coral', lambda u, v, i=i: ((1.1 * math.sin(R(-80 + 160 * u))), -.05 - .72 * math.cos(R(-80 + 160 * u)), -1.62 - i * .22 + .08 * v), 24, 2, .03) for i in range(2)]; cabeca(p, s_); olhos(.33, -.66, .04, .18, iris='#5B3A1E', ri=.78, rr=.4); sobr(.33, -.73, .33, h, 6, .17, .04); boca(-.46, -.72, .24, .11); [bola('#FF9A85', .1, (s * .52, -.62, -.24), esc=(1.3, .4, .7)) for s in (-1, 1)]
    massas(h, [(0, .3, .62, .62), (-.45, .3, .45, .5), (.45, .3, .45, .5), (-.72, .3, -.1, .42), (.72, .3, -.1, .42), (-.8, .34, -.7, .4), (.8, .34, -.7, .4), (-.82, .3, -1.2, .34), (.82, .3, -1.2, .34), (0, .5, -.2, .7)], .06); [tubo(h, [tuple(q) for q in ao_longo(P, 16)], .2, raios=[.35 + .65 * math.sin(math.pi * min(1, (k + 5) / 18)) for k in range(17)]) for P in ([(.1, -.35, 1.02), (-.3, -.72, .78), (-.68, -.62, .42), (-.86, -.36, .0)], [(.1, -.3, 1.04), (-.05, -.76, .82), (-.42, -.8, .56), (-.72, -.58, .26)], [(.1, -.35, 1.02), (.4, -.72, .76), (.7, -.58, .42), (.86, -.34, .0)], [(.1, -.3, 1.04), (.2, -.8, .82), (.46, -.78, .58), (.7, -.6, .3)])]
    tubo('azul', [(1.02 * math.cos(R(a)), .06, .16 + 1.02 * math.sin(R(a))) for a in range(0, 181, 6)], .085); [(disco('#2A43D6', .34, .22, (s * 1.0, .02, .06), lado=1, bis=.09), disco('azul', .27, .3, (s * 1.06, .02, .06), lado=1, bis=.09), disco('sol', .1, .34, (s * 1.09, .02, .06), lado=1, bis=.03)) for s in (-1, 1)]; return dict(yaw=-14, alt=.05)
@av('#C0B2FF')
def astronauta():
    p, s_ = '#E0A27A', '#C27F56'; tronco('branco', w=1.45, d=.9); chapa('cinza', arred(.95, .5, .1), .2, loc=(0, -.78, -1.5), rot=(-12, 0, 0), bis=.05); [bola(c, .075, (x, -.92, -1.44)) for x, c in ((-.3, 'coral'), (-.08, 'sol'), (.14, 'menta'))]; caixa('azul', (.24, .1, .12), (.34, -.92, -1.46), bis=.02); [(toro('cinza', .3, .06, (s * 1.2, -.1, -1.35), rot=(0, 0, 60 * s))) for s in (-1, 1)]; toro('azul', .74, .1, (0, .02, -.96), rot=(90, 0, 0)); toro('cinza', .78, .06, (0, .02, -.82), rot=(90, 0, 0))
    bola('branco', 1.16, (0, .22, .12), esc=(1, .92, 1)); disco('#1A2150', .92, .3, (0, -.72, .1), bis=.1); toro('sol', .9, .085, (0, -.86, .1)); bola(p, .72, (0, -.62, .02), esc=(.92, .6, .95)); olhos(.26, -1.0, .06, .14, iris='#3A1F10', ri=.76); sobr(.26, -1.05, .27, '#5B2C14', 8, .13, .035); boca(-.34, -.99, .18, .08); [tubo('#5B2C14', [tuple(q) for q in ao_longo(P, 14)], .15, raios=[.4 + .6 * math.sin(math.pi * min(1, (k + 4) / 16)) for k in range(15)]) for P in ([(.12, -.9, .66), (-.2, -1.02, .54), (-.46, -.96, .34), (-.6, -.86, .06)], [(.12, -.9, .66), (.36, -1.0, .5), (.54, -.94, .32), (.62, -.86, .06)], [(.1, -.95, .62), (0, -1.06, .46), (-.16, -1.06, .36)])]; bola(s_, .06, (0, -1.09, -.12))
    [disco('coral', .22, .2, (s * 1.14, .2, .1), lado=1, bis=.06) for s in (-1, 1)]; tubo('cinza', [(-1.18, .1, .1), (-1.1, -.6, -.32), (-.62, -1.12, -.4)], .035, suave=True); bola('noite', .075, (-.58, -1.14, -.4)); fino(tubo('branco', [tuple(q) for q in ao_longo([(-.68, -.98, .3), (-.52, -.98, .58), (-.28, -.98, .74)], 12)], .035)); return dict(yaw=-12, alt=.05)
if __name__ == '__main__':
    for n in ([a for a in sys.argv[1:] if a in A] or A):
        try: limpa(); f, c = A[n]; k = f(); toon(n, S=1300, sai='av2d', traco=1.35, **dict(dict(sol=(-2.8, -5.2, 3.0)), **k)); print('feito', n, flush=True)
        except Exception as e: import traceback; print('ERRO', n, repr(e), flush=True); traceback.print_exc(limit=-3)
