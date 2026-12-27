# PRONEX · a rua da padaria, à noite: a loja (pecas_loja.py) no meio de prédios com varandas, janelas acesas, candeeiros, árvores, um banco, um carro e o relógio da rua nas onze.
# QUAL: cidade (deitado) ou cidade-v (ao alto). BORDA=1 desenha só a zona da loja (é a única que mexe): grade a descer, luzes a apagar, placa a virar
from detalhe import *
import pecas_loja as LJ
from shapely.geometry import Point, LineString, Polygon, box
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); L = lambda a, b, t: a + (b - a) * t
import os
QU = [a for a in sys.argv if a.startswith('cidade')]; ALTO = 16 / 9 if 'cidade-v' in QU else 9 / 16; F = -1.0
def janela(x, z, w, h, luz, moldura='branco', y=F, tipo=0, q=random, vidro_='#2B3BA0'):
    """janela com aro, travessas, parapeito, e cortina ou alguém lá dentro quando há luz"""
    m = AC[luz] if luz else vidro_; o = [caixa(moldura, (w + .18, .1, h + .18), (x, y - .02, z), bis=.02), LJ.poe_caixa(m, (w, .05, h), (x, y - .06, z)) if luz else caixa(m, (w, .05, h), (x, y - .06, z), bis=.008), caixa(moldura, (.055, .06, h), (x, y - .09, z), bis=.01), caixa(moldura, (w + .34, .24, .08), (x, y - .1, z - h / 2 - .1), bis=.02)]
    if tipo != 2: o.append(caixa(moldura, (w, .06, .05), (x, y - .09, z + h * .12), bis=.01))
    if luz and tipo == 1: o += [superf('#FFF1C9' if s < 0 else '#FFE9B0', lambda u, v, s=s: (x + s * w * (.5 - .17 * u), y - .1 - .02 * math.sin(u * 14), z + h * (.5 - v)), 14, 2, .015) for s in (-1, 1)]
    if not luz: o.append(chapa('#4458CC', [(x - w * .36, z - h * .4), (x - w * .16, z - h * .4), (x + w * .3, z + h * .4), (x + w * .1, z + h * .4)], .01, loc=(0, y - .09, 0), bis=.002))
    if tipo == 3: o += estore(x, z, w, h, y)
    return o
def estore(x, z, w, h, y): return [caixa('#C5CEF2', (w, .05, .06), (x, y - .1, z + h / 2 - .05 - i * .075), bis=.015) for i in range(int(h * .55 / .075))]
def floreira(x, z, w, y=F, q=random):
    o = [caixa('terra', (w, .24, .2), (x, y - .26, z), bis=.03)]
    for i in range(int(w * 16)): o.append(LJ.poe_folha(x + q.uniform(-w / 2.1, w / 2.1), y - .26 + q.uniform(-.1, .1), z + .1 + q.uniform(0, .14), q.uniform(0, 360), q.choice(['menta', 'folha', '#1DB88C'])))
    return o + [bola(q.choice(['rosa', 'sol', 'coral']), .04, (x + q.uniform(-w / 2.2, w / 2.2), y - .36, z + q.uniform(.12, .28))) for _ in range(int(w * 6))]
def varanda(x, z, w, c='noite', y=F):
    """laje, guarda de ferro com barras e corrimão, e as mísulas por baixo"""
    o = [caixa('#C5CEF2', (w, .8, .1), (x, y - .4, z), bis=.025), caixa(c, (w, .05, .06), (x, y - .78, z + .72), bis=.015), caixa(c, (w, .04, .04), (x, y - .78, z + .12), bis=.01)] + [caixa(c, (.03, .03, .62), (x - w / 2 + .03 + i * (w - .06) / round(w / .15), y - .78, z + .42), bis=.006) for i in range(round(w / .15) + 1)]
    return o + [caixa(c, (.04, .76, .05), (x + s * (w / 2 - .02), y - .4, z + .72), bis=.01) for s in (-1, 1)] + [caixa(c, (.03, .03, .62), (x + s * (w / 2 - .02), y - .2 - k * .18, z + .42), bis=.006) for s in (-1, 1) for k in range(3)] + [chapa('#AEBBF0', [(0, 0), (.42, 0), (0, -.34)], .1, loc=(x + s * w * .36, y - .05, z - .05), rot=(0, 0, -90), bis=.02) for s in (-1, 1)]
def candeeiro(x, y, h=4.1):
    return [cil('noite', .17, .3, (x, y, .18), r2=.11, bis=.03), cil('noite', .06, h, (x, y, h / 2), bis=.01, n=32), toro('sol', .075, .022, (x, y, 1.1), rot=(90, 0, 0)), toro('sol', .075, .022, (x, y, h - .5), rot=(90, 0, 0)), tubo('noite', [(x, y, h - .1), (x, y - .1, h + .32), (x, y - .45, h + .42), (x, y - .72, h + .2)], .045, suave=True), torno('noite', [(0, .26), (.06, .26), (.24, .04), (.24, 0), (0, 0)], (x, y - .72, h - .02), suave=0, n=36), bola(AC['rua'], .14, (x, y - .72, h - .04))]
def arvore(x, y, e=1, q=random):
    o = [caixa('#8E9CDB', (1.15 * e, 1.0 * e, .1), (x, y, .06), bis=.03), caixa('#5C2A1A', (.95 * e, .8 * e, .08), (x, y, .1), bis=.02), tubo('#8F4A22', [(x, y, .1), (x + .03, y, .9 * e), (x - .02, y, 1.7 * e)], .1 * e, suave=True), tubo('#8F4A22', [(x, y, 1.2 * e), (x + .3 * e, y - .05, 1.75 * e)], .055 * e), tubo('#8F4A22', [(x, y, 1.1 * e), (x - .3 * e, y - .05, 1.7 * e)], .05 * e)]
    o.append(massas('#0FA47C', [(x, y, 2.3 * e, .62 * e), (x - .45 * e, y, 2.0 * e, .46 * e), (x + .48 * e, y, 2.05 * e, .48 * e), (x + .1 * e, y, 2.8 * e, .46 * e), (x - .2 * e, y - .2, 2.45 * e, .42 * e)], .08))
    for _ in range(90): a, b = q.uniform(0, 360), q.uniform(-50, 80); r = q.uniform(.5, .78) * e; o.append(LJ.poe_folha(x + r * math.cos(R(a)) * math.cos(R(b)), y - .1 + r * .7 * math.sin(R(a)) * math.cos(R(b)), 2.3 * e + r * .85 * math.sin(R(b)), a, q.choice(['menta', '#1DB88C', '#25CFA0'])))
    return o
def relogio_rua(x, y):
    """poste com relógio de duas faces: marca as onze"""
    o = [cil('noite', .2, .34, (x, y, .2), r2=.13, bis=.03), cil('noite', .07, 3.1, (x, y, 1.7), bis=.01, n=32), toro('sol', .09, .026, (x, y, .9), rot=(90, 0, 0)), toro('sol', .09, .026, (x, y, 2.9), rot=(90, 0, 0)), caixa('noite', (.24, .2, .2), (x, y, 3.2), bis=.04)]
    f = [disco('noite', .74, .34, bis=.06, n=80), anel('sol', .74, .66, .4, bis=.02), disco(AC['mostr'], .655, .37, bis=.01, n=80)] + [caixa('noite', (.05 if i % 3 == 0 else .03, .03, .14 if i % 3 == 0 else .08), (.55 * math.sin(R(i * 30)), -.2, .55 * math.cos(R(i * 30))), rot=(0, i * 30, 0), bis=.006) for i in range(12)]
    f += [grupo([chapa('noite', redondo([(-.045, -.08), (.045, -.08), (.03, .33), (-.03, .33)], .015), .03, bis=.008)], loc=(0, -.215, 0), rot=(0, 330, 0)), grupo([chapa('noite', redondo([(-.035, -.1), (.035, -.1), (.02, .49), (-.02, .49)], .012), .03, bis=.008)], loc=(0, -.235, 0)), disco('coral', .055, .06, (0, -.24, 0), bis=.015, n=28)]
    f += [chapa('noite', redondo([(-.34, .7), (0, .98), (.34, .7)], .06), .2, bis=.04), bola('sol', .07, (0, 0, 1.0))]; return o + [grupo(f, loc=(x, y, 3.98))]
def carro(x, y):
    perfil = redondo([(-1.5, .28), (-1.52, .62), (-1.36, .86), (-.86, .96), (-.5, 1.42), (.52, 1.44), (.94, .98), (1.42, .88), (1.56, .6), (1.52, .28)], .12, 8); o = [chapa('coral', perfil, 1.24, bis=.12, furos=[circ(.36, 40, -.92, .28), circ(.36, 40, .92, .28)]), chapa('#D9553B', redondo([(-1.5, .28), (1.52, .28), (1.54, .42), (-1.5, .42)], .05), 1.28, bis=.03, furos=[circ(.36, 40, -.92, .28), circ(.36, 40, .92, .28)])]
    o += [chapa('#2B3BA0', redondo(P, .06), 1.265, bis=.02) for P in ([(-.72, .98), (-.42, 1.33), (-.02, 1.34), (-.02, .98)], [(.05, .98), (.05, 1.34), (.45, 1.34), (.76, .98)])] + [caixa('#D9553B', (.02, 1.262, .56), (.015, 0, .68), bis=.004), caixa('cinza', (.2, .05, .045), (-.16, -.64, .84), bis=.015), caixa('cinza', (.2, .05, .045), (.58, -.64, .84), bis=.015), caixa('cinza', (.14, 1.0, .1), (-1.55, 0, .4), bis=.03), caixa('cinza', (.14, 1.0, .1), (1.57, 0, .4), bis=.03)]
    o += [bola('#FFE9A8', .1, (1.5, s * .42, .68), esc=(.5, 1, 1)) for s in (-1, 1)] + [caixa('vermelho', (.05, .2, .12), (-1.5, s * .44, .7), bis=.02) for s in (-1, 1)]
    for wx in (-.92, .92): o += [grupo([disco('noite', .31, .2, bis=.05), disco('cinza', .18, .23, bis=.02), disco('noite', .05, .26, bis=.01, n=24)] + [caixa('noite', (.03, .245, .15), (.11 * math.sin(R(a)), 0, .11 * math.cos(R(a))), rot=(0, a, 0), bis=.004) for a in range(0, 360, 60)], loc=(wx, -.52, .28)), disco('noite', .31, .2, (wx, .52, .28), bis=.05)]
    return [grupo(o, loc=(x, y, -.12))]
def banco(x, y):
    o = [caixa('#C9703F', (1.7, .13, .05), (0, -.16 + i * .16, .46), bis=.015) for i in range(3)] + [caixa('#C9703F', (1.7, .05, .13), (0, .24 + i * .02, .66 + i * .17), bis=.015) for i in range(2)]
    for s in (-1, 1): o += [tubo('noite', [(s * .68, -.2, .02), (s * .68, -.2, .42), (s * .68, .2, .42), (s * .68, .3, .92)], .035), tubo('noite', [(s * .68, .2, .42), (s * .68, .26, .02)], .035)]
    return [grupo(o, loc=(x, y, .02), rot=(0, 0, 0))]
def predio(x, w, h, c, c2, andares, luzes, q, porta=None, extra=None, base=None, jw=.82, jh=1.12, n=3, moldura='branco', var=()):
    """prédio com embasamento, cunhais, cornijas entre andares, janelas e telhado com pormenor"""
    o = [caixa(c, (w, 2.2, h), (x, .1, h / 2), bis=.05), caixa(base or c2, (w + .06, 2.26, .5), (x, .1, .25), bis=.03), caixa(c2, (w + .3, 2.5, .22), (x, .1, h + .02), bis=.05), caixa(moldura, (w + .2, 2.4, .1), (x, .1, h - .16), bis=.02)] + [caixa(c2, (.2, .06, .34), (x + s * (w / 2 - .1), F - .02, .75 + i * .42), bis=.02) for s in (-1, 1) for i in range(int((h - 1) / .42)) if i % 2 == 0]
    o += [caixa(c2, (.14, .3, .16), (x - w / 2 + .3 + i * (w - .6) / 9, F - .1, h - .28), bis=.02) for i in range(10)]
    e = (h - 3.0) / andares
    for k in range(andares):
        z = 3.0 + e * (k + .5) - .1; o.append(caixa(moldura, (w + .1, .1, .09), (x, F - .02, 3.0 + e * k - .12), bis=.02))
        for i in range(n):
            xi = x - w / 2 + w * (i + .5) / n; l = luzes[k][i]; o += janela(xi, z, jw, jh, {'0': None, 'a': 'quente', 'b': 'rosa', 'c': 'azul'}[l], moldura, tipo=q.choice([0, 1, 1, 0]) if l != '0' else q.choice([0, 3, 0]), q=q)
            if (k, i) in var: o += varanda(xi, z - jh / 2 - .14, w / n * .94)
            elif q.random() < .4: o += floreira(xi, z - jh / 2 - .02, jw, q=q)
    return o + (extra or [])
def loja_vizinha(x, w, nome, c, cl, fechada=True):
    """rés do chão com montra tapada pela grade, letreiro e porta"""
    o = [caixa(c, (w - .3, .14, 2.5), (x, F - .02, 1.28), bis=.03), caixa('noite', (w - .3, .2, .52), (x, F - .08, 2.72), bis=.04), letra(cl, nome, .36, .06, (x, F - .22, 2.72), bis=.01)]
    for sx, ww in ((-w * .16, w * .48),): o += [caixa('#AEBBF0', (ww, .05, .105), (x + sx, F - .12, .56 + i * .112), bis=.016) for i in range(15)] + [caixa('#8E9CDB', (ww + .1, .12, .1), (x + sx, F - .12, .46), bis=.02)]
    d = x + w * .3; return o + [caixa(cl, (.98, .1, 2.1), (d, F - .08, 1.1), bis=.03), caixa('#2B3BA0', (.7, .05, 1.0), (d, F - .13, 1.45), bis=.015), caixa(cl, (.05, .06, 1.0), (d, F - .15, 1.45), bis=.01), tubo('sol', [(d - .36, F - .15, .75), (d - .36, F - .24, .8), (d - .36, F - .24, 1.0), (d - .36, F - .15, 1.05)], .024, suave=True), caixa('#C5CEF2', (1.2, .4, .1), (d, F - .2, .05), bis=.02)]
def cenario(qual, camara, mira):
    alto = qual.endswith('-v'); q0 = LJ.cenario('loja', camara, mira); raiz = [o for o in bpy.data.objects if o.name.startswith('raiz')][0]; q_ = random.Random(21); antes = set(bpy.data.objects)
    global AC; AC = {k: mat(c, luz=e) for k, c, e in (('quente', '#FFD27A', 1.25), ('rosa', '#FFB38A', 1.1), ('azul', '#A9D4FF', .9), ('rua', '#FFE9A8', 9), ('mostr', '#FFF3CF', 1.0))}
    O = []
    # chão: passeio a todo o comprimento, lancil, estrada com traços e uma passadeira
    O += [caixa('#8FA0DC', (44, 4.7, .16), (0, -.65, -.11), bis=.03), caixa('#3D4A94', (44, 7.2, .1), (0, -6.62, -.2), bis=.02), caixa('#8FA0DC', (44, 3.0, .16), (0, -11.6, -.13), bis=.03)]
    for i in range(-24, 25):
        if abs(i * .8) > 3.2: O += [caixa('#C9D3F5' if (i + j) % 2 else '#B9C5EE', (.79, .59, .06), (i * .8, -2.62 + j * .6, .0), bis=.015) for j in range(3)]
    O += [caixa('#DCE4FF', (1.08, .18, .16), (-19.3 + i * 1.1, -2.96, -.03), bis=.025) for i in range(36) if abs(-19.3 + i * 1.1) > 3.3] + [caixa('#DCE4FF', (1.3, .16, .02), (-16 + i * 2.6, -6.6, -.14), bis=.004) for i in range(13) if not (-3 < i - 6.4 < 1)] + [caixa('#F4F5FF', (.52, 2.7, .02), (-3.9 + i * .98, -6.3, -.14), bis=.004) for i in range(4)]
    # os dois prédios ao lado da padaria e os que se seguem
    O += predio(-5.75, 5.9, 9.4, '#5B6FE8', '#3E50CC', 4, ['a0b', '0a0', 'a0a', '0b0'], q_, var={(1, 1), (2, 0), (3, 1)}); O += loja_vizinha(-5.75, 5.9, 'LIVRARIA', '#2F3FB4', 'sol')
    O += predio(5.6, 5.6, 7.9, '#E58BB0', '#C9668F', 3, ['0a0', 'b0a', '0a0'], q_, var={(1, 0), (0, 2)}); O += loja_vizinha(5.6, 5.6, 'FLORES', '#A84B73', 'menta')
    O += predio(-11.6, 5.4, 7.2, '#F0A54A', '#D98A2C', 3, ['a00', '0a0', '00a'], q_, var={(1, 2)}); O += loja_vizinha(-11.6, 5.4, 'BICICLETAS', '#B56A1C', 'ceu')
    O += predio(11.4, 5.6, 10.2, '#4FB7A2', '#2E9783', 4, ['0b0', 'a00', '0a0', 'b0a'], q_, var={(2, 1), (0, 0)}); O += loja_vizinha(11.4, 5.6, 'CAFÉ', '#1C6E60', 'coral')
    O += predio(-17.2, 5.4, 9.8, '#8A6BE8', '#6B4FCC', 4, ['a00', '0b0', '00a', 'a00'], q_); O += predio(17.2, 5.6, 7.6, '#5B8BE8', '#3E6CCC', 3, ['0a0', '00b', 'a00'], q_)
    # telhados: antena, depósito, chaminés, caixa de escada
    O += [caixa('#C5CEF2', (1.3, 1.1, 1.0), (-6.9, .3, 10.0), bis=.04), caixa('#3E50CC', (1.5, 1.3, .12), (-6.9, .3, 10.55), bis=.03), caixa('#2B3BA0', (.5, .06, .74), (-6.9, -.27, 9.92), bis=.01)] + [cil('#C9703F', .56, .95, (-4.6, .3, 10.25), bis=.03, n=48), cil('#8F4A22', .62, .4, (-4.6, .3, 10.9), r2=.05, bis=.02, n=48)] + [toro('noite', .565, .02, (-4.6, .3, 9.95 + i * .25), rot=(90, 0, 0)) for i in range(3)] + [cil('noite', .045, .6, (-4.6 + .4 * math.cos(R(a)), .3 + .4 * math.sin(R(a)), 9.72), bis=.005, n=16) for a in (45, 135, 225, 315)]
    O += [cil('noite', .03, 1.5, (4.3, .3, 8.75), bis=.004, n=16)] + [cil('noite', .018, .9 - i * .16, (4.3, .3, 9.35 - i * .2), rot=(0, 90, 0), bis=.003, n=12) for i in range(4)] + [caixa('#C9668F', (.7, .6, .95), (6.9, .3, 8.45), bis=.03), caixa('#8E3F63', (.84, .74, .1), (6.9, .3, 8.95), bis=.02)] + [cil('cinza', .09, .2, (6.75 + i * .3, .3, 9.08), bis=.02, n=24) for i in range(2)]
    # tubo de queda, aparelhos de ar condicionado
    O += [tubo('#3E50CC', [(-2.98, F - .08, 9.1), (-2.98, F - .08, .3)], .05), tubo('#C9668F', [(2.96, F - .08, 7.6), (2.96, F - .08, .3)], .05)] + [q for x, z in ((8.0, 3.6), (-8.35, 4.0)) for q in (caixa('#DCE4FF', (.62, .3, .42), (x, F - .16, z), bis=.04), disco('noite', .15, .04, (x - .08, F - .32, z), bis=.01), anel('cinza', .16, .13, .06, (x - .08, F - .33, z), bis=.008))]
    # ao fundo: silhuetas de outros prédios, com algumas luzes
    for i in range(19):
        x, w, h = -20 + i * 2.25 + q_.uniform(-.3, .3), q_.uniform(1.7, 2.6), q_.uniform(5.5, 10.2); O.append(caixa(q_.choice(['#2A3690', '#313FA0', '#26317F']), (w, 1.5, h), (x, 7.5 + (i % 3) * 1.2, h / 2), bis=.04))
        for a in range(int(h / .85)):
            for b in range(3):
                if q_.random() < .2: O.append(LJ.poe_caixa(AC['quente'], (.26, .04, .36), (x - w * .3 + b * w * .3, 7.5 + (i % 3) * 1.2 - .77, 1.2 + a * .85)))
    # mobiliário da rua
    for x in (-3.3, 10.6, -14.2): O += candeeiro(x, -2.55)
    O += relogio_rua(3.55, -2.45); O += arvore(-9.0, -2.0, 1.12, q_); O += arvore(8.1, -2.05, .95, q_); O += arvore(14.2, -2.05, 1.1, q_); O += banco(-6.2, -1.95); O += carro(6.4, -4.4)
    O += [cil('#0FA47C', .24, .74, (-4.4, -2.1, .4), bis=.03, n=44), toro('#25CFA0', .245, .03, (-4.4, -2.1, .76), rot=(90, 0, 0))] + [caixa('#25CFA0', (.035, .02, .56), (-4.4 + .245 * math.sin(R(a)), -2.1 - .245 * math.cos(R(a)), .4), rot=(0, 0, a), bis=.004) for a in range(-80, 81, 20)]
    O += [caixa('coral', (.52, .42, .92), (4.75, -1.75, .52), bis=.08), caixa('#D9553B', (.56, .46, .14), (4.75, -1.75, 1.0), bis=.05), caixa('noite', (.34, .03, .05), (4.75, -1.97, .82), bis=.01), caixa('branco', (.3, .02, .18), (4.75, -1.97, .58), bis=.02)]
    for x in (-1.1, 0, 1.1): O += [cil('noite', .07, .62, (x * 1.5 - 9.8, -2.8, .32), bis=.02, n=28), bola('sol', .08, (x * 1.5 - 9.8, -2.8, .66))]
    for o in list(bpy.data.objects):
        if o not in antes and o.parent is None and o.type in ('MESH', 'EMPTY'): o.parent = raiz
    cam = bpy.context.scene.camera; cam.data.lens = 60 if alto else 46; luzes = []
    for x, y, e in ((-3.3, -3.3, 95), (10.6, -3.3, 95), (-14.2, -3.3, 95), (2.66, -1.45, 18)):
        l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.color = (1, .82, .5); l.shadow_soft_size = .16; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = (x, y, 3.95 if y < -2 else 1.9); luzes.append(o)
    mont = bpy.data.lights.new('m', 'AREA'); mont.energy = 0; mont.size = 2.6; mont.color = (1, .85, .58); mo = bpy.data.objects.new('m', mont); bpy.context.collection.objects.link(mo); mo.location = (-.5, -1.7, 1.7); mo.rotation_euler = (R(62), 0, 0); feito = []; LJ.PARTES.update(mont=mont, raiz=raiz)
    def q(t, i, n):
        if not feito:   # de noite: a luz do estúdio fica fraca e azul, e quem ilumina são os candeeiros
            feito.append(1); s = bpy.context.scene; bg = s.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.2, .27, .78, 1); bg.inputs[1].default_value = .62
            for o in bpy.data.objects:
                if o.type == 'LIGHT' and o.data.type == 'AREA' and o is not mo: o.data.energy *= .9; o.data.color = (.45, .56, 1); o.location = o.location * 2.4; o.data.size *= 2.4
            if os.environ.get('BORDA'): r = s.render; r.use_border = True; r.use_crop_to_border = False; (r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y) = (.08, .9, .05, .56) if alto else (.32, .68, .02, .64)
        q0(1 - t, i, n); mont.energy = 170 * S(.42, .58, 1 - t); raiz.rotation_euler = (0, 0, R(-7)); mira(cam, *((25.5, .13, (.1, -.6, 5.0)) if alto else (25, .15, (.15, -.6, 3.9))))
    return q
