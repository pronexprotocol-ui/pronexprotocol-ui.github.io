# PRONEX · um relógio de pulso feito peça a peça: caixa, luneta, vidro, mostrador, ponteiros, rodas dentadas, tampa e pulseira cosida.
# Serve para explicar a modelação 3D: malha de linhas, vista explodida, montagem e volta completa.
from detalhe import *
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); L = lambda a, b, t: a + (b - a) * t
def mola(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return 0 if t == 0 else 1 if t == 1 else 2 ** (-9 * t) * math.sin((t * 7.2 - .75) * 2.0944) + 1
def dentada(c, r, n, h, loc=(0, 0, 0), raios=5, eixo='cinza', pedra='rosa', **k):
    """roda dentada com dentes, raios, cubo, eixo e rubi; devolve um grupo que roda no próprio eixo"""
    P = []
    for i in range(n):
        for d, q in ((-.32, .86), (-.16, 1), (.16, 1), (.32, .86)): a = 2 * math.pi * (i + d) / n; P.append((r * q * math.cos(a), r * q * math.sin(a)))
    F = []
    for i in range(raios):
        a0, a1 = 360 * i / raios + 9, 360 * (i + 1) / raios - 9; F.append(circ(r * .7, 12, 0, 0, a0, a1) + list(reversed(circ(r * .3, 8, 0, 0, a0 + 8, a1 - 8))))
    o = [chapa(c, P, h, bis=h * .22, furos=F if raios else (), **k), anel(c, r * .3, r * .1, h * 1.5, bis=h * .2), disco(eixo, r * .1 + .012, h * 4.2, bis=.008, n=24), disco('cinza', max(.028, r * .2), h * 1.9, bis=.01, n=28), disco(pedra, max(.018, r * .11), h * 2.3, bis=.006, n=20)]
    return grupo(o, loc=loc)
def rot2(p, a): a = R(a); return (p[0] * math.cos(a) - p[1] * math.sin(a), p[0] * math.sin(a) + p[1] * math.cos(a))
def correia(s, n, x=0, f=0.0, lado=1):
    """ponto da pulseira: s de 0 a 1 ao longo do comprimento, x na largura, f para fora"""
    rb, a = 1.42, R(6 + 92 * s); return (x, .12 + rb * (1 - math.cos(a)) - f * math.cos(a), lado * (1.5 + rb * math.sin(a) + f * math.sin(a)))
def pulseira(lado):
    W = lambda s: L(.56, .44, s); O = [superf('coral', lambda u, v: correia(v, 0, (u - .5) * 2 * W(v), 0, lado), 10, 34, esp=.17), superf('#D9553B', lambda u, v: correia(v * .98 + .01, 0, (u - .5) * 1.7 * W(v), -.1, lado), 8, 30, esp=.05)]
    for q in (-1, 1): O += costura([correia(.03 + .94 * i / 26, 0, q * (W(i / 26) - .09), .092, lado) for i in range(27)], 'sol', passo=.135, r=.017)
    O += costura([correia(.03, 0, x, .092, lado) for x in (-.44, .44)], 'sol', passo=.12, r=.017)
    def pin(s, x, c, r, h, f): p = correia(s, 0, x, f, lado); return cil(c, r, h, p, rot=(90 + lado * (6 + 92 * s), 0, 0), bis=.008, n=28)
    if lado < 0:
        for i in range(6): O += [pin(.36 + i * .105, 0, '#8E2F1D', .062, .05, .075), pin(.36 + i * .105, 0, '#3E120A', .042, .06, .078)]
    else:
        for s0, c in ((.6, '#D9553B'), (.74, '#D9553B')): O.append(tubo(c, [correia(s0, 0, x, f, 1) for x, f in ((-.55, .02), (-.55, .16), (.55, .16), (.55, .02), (.55, -.16), (-.55, -.16))], .055, fecha=True))
        a = [correia(s1, 0, x, .03, 1) for x, s1 in ((-.6, .96), (.6, .96), (.6, 1.16), (-.6, 1.16))]; O.append(tubo('cinza', a, .06, fecha=True)); O += [tubo('cinza', [correia(.97, 0, 0, .06, 1), correia(1.17, 0, 0, .12, 1)], .035), tubo('#C5CEF2', [correia(.96, 0, -.62, .03, 1), correia(.96, 0, .62, .03, 1)], .045)]
    return O
def relogio():
    G = {}; az, azc = '#2F4BE8', '#6C86FF'
    # caixa: anel, degrau, asas com parafusos, coroa e dois botões
    o = [chapa(az, circ(1.5, 96), .5, bis=.1, furos=[circ(1.27, 96)]), anel(azc, 1.43, 1.29, .54, bis=.03), anel('noite', 1.29, 1.2, .3, (0, .06, 0), bis=.02)]
    for sx in (-1, 1):
        for sz in (-1, 1): o += [chapa(az, redondo([(sx * .56, sz * 1.2), (sx * .98, sz * 1.02), (sx * .92, sz * 1.66), (sx * .6, sz * 1.72)], .12), .42, loc=(0, .05, 0), bis=.09)] + paraf((sx * .77, -.17, sz * 1.46), .055, 'cinza', 30 * sx + 20 * sz)
    for sz in (-1, 1): o.append(cil('cinza', .05, 1.25, (0, .1, sz * 1.56), rot=(0, 90, 0), bis=.01, n=24))
    o += [cil('cinza', .13, .16, (1.54, 0, 0), rot=(0, 90, 0), bis=.02), roda('sol', .21, .2, 26, .1, (1.72, 0, 0), rot=(0, 0, 90), bis=.02), cil('#E0A915', .12, .03, (1.835, 0, 0), rot=(0, 90, 0), bis=.008)]
    for a in (32, -32): x, z = 1.6 * math.cos(R(a)), 1.6 * math.sin(R(a)); o += [cil('cinza', .085, .22, (x * .96, 0, z * .96), rot=(0, 90 - a, 0), bis=.015), cil('coral', .125, .13, (x * 1.07, 0, z * 1.07), rot=(0, 90 - a, 0), bis=.03)]
    G['caixa'] = grupo(o)
    # luneta com 60 traços e números
    o = [roda('noite', 1.52, .17, 72, .035, bis=.03, furo=1.16), anel('#28336F', 1.44, 1.2, .19, bis=.02)]
    for i in range(60):
        a = 90 - i * 6; r = 1.32
        if i % 5: o.append(caixa('#AEBBF0', (.07, .03, .018), (r * math.cos(R(a)), -.1, r * math.sin(R(a))), rot=(0, -a, 0), bis=.004))
        elif i: o.append(letra('sol', str(i), .155, .03, (r * math.cos(R(a)), -.1, r * math.sin(R(a))), rot=(0, 90 - a, 0), bis=.004))
    o += [chapa('sol', [(-.09, 1.41), (.09, 1.41), (0, 1.25)], .04, loc=(0, -.1, 0), bis=.008), disco('#8FE3FF', .03, .05, (0, -.115, 1.35), bis=.008, luz=1.2)]; G['luneta'] = grupo(o)
    G['vidro'] = grupo([anel('#C5CEF2', 1.2, 1.11, .1, bis=.02), chapa(vidro('#FFFFFF', .62), redondo([(.62, -.86), (.74, -.76), (.92, -.42), (.84, -.4)], .03), .02, loc=(0, -.04, 0), bis=.004), chapa(vidro('#FFFFFF', .62), redondo([(-.95, .2), (-.62, .75), (-.42, .86), (-.86, .02)], .05), .02, loc=(0, -.04, 0), bis=.004)])
    # mostrador
    o = [disco('branco', 1.2, .07, bis=.012, n=96), anel('#DCE4FF', 1.18, 1.03, .09, bis=.01)]
    for i in range(60): a = R(i * 6); o.append(caixa('noite' if i % 5 == 0 else 'cinza', (.012 if i % 5 else .02, .02, .07), (1.105 * math.sin(a), -.05, 1.105 * math.cos(a)), rot=(0, i * 6, 0), bis=.003))
    for i in range(12):
        if i in (3, 6): continue
        a = R(i * 30); d = (.3 if i % 3 == 0 else .21); r = 1.0 - d / 2
        for dx in ((-.045, .045) if i == 0 else (0,)): o += [caixa('noite', (.075, .06, d), (r * math.sin(a) + dx * math.cos(a), -.06, r * math.cos(a)), rot=(0, i * 30, 0), bis=.015), caixa('menta', (.032, .06, d - .06), (r * math.sin(a) + dx * math.cos(a), -.068, r * math.cos(a)), rot=(0, i * 30, 0), bis=.008)]
    o += [letra('noite', 'AUTOMÁTICO', .085, .02, (0, -.05, .4), bis=.002), chapa('coral', redondo([(-.09, .5), (0, .66), (.09, .5), (0, .55)], .012), .03, loc=(0, -.05, 0), bis=.004), chapa('noite', arred(.33, .25, .05), .05, loc=(.79, -.045, 0), bis=.012), chapa('branco', arred(.26, .18, .03), .05, loc=(.79, -.055, 0), bis=.008), letra('coral', '25', .15, .02, (.79, -.085, 0), bis=.002)]
    o += [anel('noite', .36, .33, .04, (0, -.05, -.53), bis=.008), disco('#DCE4FF', .33, .02, (0, -.04, -.53), bis=.005)] + [caixa('noite', (.012, .02, .05 if i % 3 else .08), (.27 * math.sin(R(i * 30)), -.055, -.53 + .27 * math.cos(R(i * 30))), rot=(0, i * 30, 0), bis=.003) for i in range(12)]
    G['mostrador'] = grupo(o); G['pequeno'] = grupo([chapa('coral', redondo([(-.022, -.07), (.022, -.07), (.01, .25), (-.01, .25)], .008), .025, bis=.006), disco('coral', .045, .035, bis=.01, n=24)], loc=(0, -.09, -.53)); G['pequeno'].parent = G['mostrador']
    # ponteiros
    def pont(c, w, cp, y, ct=.2, lume='menta'): return grupo([chapa(c, redondo([(-w * .5, -ct), (w * .5, -ct), (w * .62, cp * .55), (0, cp), (-w * .62, cp * .55)], w * .2), .035, bis=.01), chapa(lume, redondo([(-w * .2, cp * .2), (w * .2, cp * .2), (w * .26, cp * .56), (0, cp * .82), (-w * .26, cp * .56)], w * .08), .04, bis=.008), disco(c, w * 1.05, .05, bis=.012, n=32)], loc=(0, y, 0))
    h, m = pont('noite', .15, .62, -.02), pont('noite', .12, .96, -.075); sg = grupo([chapa('coral', redondo([(-.02, -.3), (.02, -.3), (.008, 1.0), (-.008, 1.0)], .006), .022, bis=.005), disco('coral', .065, .05, bis=.012, n=32), disco('branco', .025, .07, bis=.006, n=20), chapa('coral', circ(.055, 28, 0, -.24), .03, bis=.008)], loc=(0, -.125, 0))
    G['ponteiros'] = grupo([h, m, sg]); G.update(h=h, m=m, sg=sg)
    # movimento: platina, pontes, rodas, balanço com espiral, mola principal
    pl = forma(circ(1.16, 96)); o = [chapa('#1E9E7C', pl, .1, loc=(0, .1, 0), bis=.02), anel('#25CFA0', 1.13, 1.04, .13, (0, .1, 0), bis=.015)]
    from shapely.geometry import Point, LineString
    o += [chapa('menta', LineString([(-.95, .35), (-.35, .78), (.25, .86)]).buffer(.14, 12), .09, loc=(0, -.2, 0), bis=.025), chapa('menta', LineString([(.98, .12), (.72, -.5), (.35, -.86)]).buffer(.12, 12), .09, loc=(0, -.2, 0), bis=.025), chapa('#8FF0CB', LineString([(-.96, -.32), (-.5, -.5)]).buffer(.1, 12), .08, loc=(0, -.26, 0), bis=.02)]
    for x, z, a in ((-.95, .35, 20), (.25, .86, 70), (.98, .12, 0), (.35, -.86, 110), (-.96, -.32, 45), (-.05, -1.02, 15), (.72, .72, 60), (-.72, .8, 5)): o += paraf((x, -.27 if (x, z) not in ((-.05, -1.02), (.72, .72), (-.72, .8)) else .03, z), .06, 'lilas', a)
    for x, z in ((-.35, .78), (.72, -.5), (-.5, -.5)): o += [anel('sol', .06, .035, .03, (x, -.26, z), bis=.006), disco('rosa', .034, .035, (x, -.262, z), bis=.008, n=20)]
    o += [caixa('#8A6BFF', (.34, .12, .2), (.12, .0, -.58), bis=.02), letra('branco', '21 RUBIS', .055, .012, (.12, -.066, -.58), bis=.001)] + [caixa('sol', (.03, .04, .05), (-.02 + i * .055, .0, -.7), bis=.004) for i in range(6)]
    G['movimento'] = grupo(o); D = [((-.42, .28), .47, 46, 'sol', 1), ((.3, .42), .33, 32, 'lilas', -1.42), ((.52, -.12), .27, 26, 'coral', 1.74), ((.12, -.1), .2, 18, 'ceu', -2.35)]; G['rodas'] = []
    for (x, z), r, n, c, v in D: g = dentada(c, r, n, .055, (x, -.06 - (.05 if r < .4 else 0), z), 5 if r > .22 else 4); g.parent = G['movimento']; G['rodas'].append((g, v))
    bal = grupo([anel('sol', .36, .3, .06, bis=.015), caixa('sol', (.62, .05, .05), bis=.015), caixa('sol', (.05, .05, .62), bis=.015), disco('cinza', .05, .12, bis=.015, n=24), disco('rosa', .028, .15, bis=.006, n=20)] + [disco('coral', .034, .05, (.33 * math.cos(R(a)), -.03, .33 * math.sin(R(a))), bis=.01, n=20) for a in range(0, 360, 45)], loc=(-.5, -.17, -.5)); bal.parent = G['movimento']; G['balanco'] = bal
    es = tubo('#8FE3FF', [((.04 + .19 * i / 150) * math.cos(i * .21), 0, (.04 + .19 * i / 150) * math.sin(i * .21)) for i in range(151)], .009, (-.5, -.1, -.5)); es.parent = G['movimento']
    # tampa de trás
    o = [disco(az, 1.42, .16, bis=.05, n=96), anel(azc, 1.3, 1.16, .2, (0, .02, 0), bis=.02), disco('#1E33B8', .98, .19, (0, .02, 0), bis=.02, n=80)] + [caixa('noite', (.2, .1, .12), (1.36 * math.cos(R(a)), .07, 1.36 * math.sin(R(a))), rot=(0, -a, 0), bis=.02) for a in range(0, 360, 60)]
    for a in range(30, 390, 60): x, z = 1.23 * math.cos(R(a)), 1.23 * math.sin(R(a)); o += [disco('cinza', .06, .05, (x, .125, z), bis=.015, n=24), caixa('noite', (.09, .02, .02), (x, .15, z), rot=(0, a, 0), bis=.003)]
    # rosa dos ventos em relevo, com o friso recartilhado à volta
    for i in range(8): a = i * 45; k = 1 if i % 2 == 0 else .62; o += [chapa(c, redondo([rot2((x_ * k, z_ * k), a) for x_, z_ in P_], .008), .05, loc=(0, .13, 0), bis=.008) for c, P_ in (('sol', [(0, .1), (.11, .17), (0, .74)]), ('#E0A915', [(0, .1), (-.11, .17), (0, .74)]))]
    o += [disco('coral', .13, .08, (0, .13, 0), bis=.02, n=40), disco('sol', .06, .1, (0, .13, 0), bis=.015, n=28), roda('#6C86FF', .95, .035, 90, .02, (0, .125, 0), bis=.006, furo=.86)]; G['tampa'] = grupo(o)
    G['cima'], G['baixo'] = grupo(pulseira(1)), grupo(pulseira(-1)); return G
CAM = [('vidro', -2.75), ('luneta', -2.1), ('ponteiros', -1.5), ('mostrador', -.98), ('movimento', -.1), ('tampa', 1.75), ('caixa', .82)]
FIM = dict(vidro=-.2, luneta=-.24, ponteiros=-.13, mostrador=-.02, movimento=.18, tampa=.3, caixa=0)
def pose(G, t, monta=True, gira=None):
    """t de 0 a 1: aberto, a montar, montado de frente. gira = ângulo da volta completa"""
    ordem = ['caixa', 'tampa', 'movimento', 'mostrador', 'ponteiros', 'luneta', 'vidro']; e = {}
    for i, k in enumerate(ordem): a = .36 + i * .062; e[k] = 1 - mola(a, a + .2, t) if monta else 0
    e = {k: v if v >= 0 else -v * .4 for k, v in e.items()}   # quando chega ao sítio bate e recua um pouco; nunca atravessa a peça de trás
    for k, d in CAM: G[k].location = (0, L(FIM[k], d, e[k]), 0)
    G['movimento'].scale = (1, L(.5, 1, max(0, min(1, e['movimento']))), 1)
    y = G['caixa'].location.y; ab = 1 - mola(.3, .52, t) if monta else 0; ab = ab if ab >= 0 else -ab * .4
    G['cima'].location = (0, y, ab * .42); G['baixo'].location = (0, y, -ab * .42)
    u = min(1, t / .92) if monta else 1; q = min(1, (1 - u) / .68) ** 1.4
    G['h'].rotation_euler = (0, R(305 - 170 * q), 0); G['m'].rotation_euler = (0, R(48 - 900 * q), 0); G['sg'].rotation_euler = (0, R(180 + 1300 * q if monta else 210 + (gira or 0) * .5), 0); G['pequeno'].rotation_euler = (0, R(40 + 500 * q), 0)
    for g, v in G['rodas']: g.rotation_euler = (0, R(v * 300 * max(0, t - .3)), 0)
    G['balanco'].rotation_euler = (0, R(70 * math.sin(max(0, t - .3) * 44)), 0)
ALTO = 1.0
def cenario(qual, camara, mira):
    limpa()
    G = relogio(); raiz = bpy.data.objects.new('raiz', None); bpy.context.collection.objects.link(raiz)
    for k in ('vidro', 'luneta', 'ponteiros', 'mostrador', 'movimento', 'tampa', 'caixa', 'cima', 'baixo'): G[k].parent = raiz
    if qual == 'relogio-volta':
        pose(G, 1, False); cam = camara(19, .05, (0, .55, 0))
        def q(t, i, n): a = 360 * i / n; pose(G, 1, False, a); raiz.rotation_euler = (0, 0, R(a)); raiz.location = (0, 0, 0)
        return q
    cam = camara(17, .3)
    def q(t, i, n):
        pose(G, t); raiz.rotation_euler = (R(L(-6, 0, S(.5, 1, t))), 0, R(L(L(-66, -54, S(0, .5, t)), 0, S(.5, .97, t)))); mira(cam, L(18.4, 19, S(.4, .95, t)), L(.3, .05, S(.4, .95, t)), (0, L(0, .55, S(.4, .95, t)), 0))
    return q
def malha(sai, aberto=True):
    """as arestas do relógio aberto, para o vídeo desenhar a malha de linhas por cima da mesma vista"""
    import json, base64, numpy as np
    limpa(); G = relogio(); pose(G, 0) if aberto else pose(G, 1, False); dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in list(bpy.data.objects):
        if o.type != 'MESH': continue
        for q in list(o.modifiers):
            if q.type in ('BEVEL', 'WEIGHTED_NORMAL', 'SUBSURF'): o.modifiers.remove(q)
        d = o.modifiers.new('d', 'DECIMATE'); d.decimate_type = 'DISSOLVE'; d.angle_limit = R(14)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    for o in list(bpy.data.objects):
        if o.type != 'MESH': continue
        me = o.evaluated_get(dg).data; M = o.matrix_world; V = [M @ v.co for v in me.vertices]
        for e in me.edges:
            a, b = V[e.vertices[0]], V[e.vertices[1]]
            if (a - b).length > .02: P.append((*a, *b))
    A = np.array(P); A = A[np.argsort(A[:, 1] + A[:, 4])]; q = np.clip(np.round(A * 5000), -32768, 32767).astype('<i2'); json.dump(dict(n=len(q), b=base64.b64encode(q.tobytes()).decode()), open(sai, 'w')); print(len(q), 'arestas')
if __name__ == '__main__': malha(sys.argv[1], len(sys.argv) < 3)
