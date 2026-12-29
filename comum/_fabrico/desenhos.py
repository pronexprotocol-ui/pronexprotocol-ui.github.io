# PRONEX · os desenhos de Desenho A para comparar, corrigir e completar (9.9). Tudo sai de contas: a perspetiva é projetada ponto a ponto, as elipses são círculos projetados e os erros são de propósito.
#   python3 desenhos.py            → comum/obras/des-*.svg (e des-*-ok.svg, o desenho certo ou completo) e as zonas em pronex_study/_aulas/exercicios/zonas.json
import json, math, os
AQUI = os.path.dirname(os.path.abspath(__file__)) + '/'; S = AQUI + '../obras/'; J = AQUI + '../../pronex_study/_aulas/exercicios/zonas.json'
T, PAP, FUN = '#1B1F3B', '#FFFFFF', '#E9EDFF'; CO, AZ, SO, ME, RO, CE = '#E2553A', '#3B5BFF', '#FFCC33', '#35C99A', '#8A6BFF', '#8CB8FF'; CZ = ['#FFFFFF', '#E3E6F1', '#C3C8DC', '#989FBE', '#6A7197', '#40466B', '#1F2445']
FO = 'font-family="Bricolage Grotesque,Inter,Segoe UI,system-ui,sans-serif" font-weight="800"'
ZON = {}; FEITOS = []
f1 = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')
def pt(L): return 'M' + 'L'.join(f1(x) + ' ' + f1(y) for x, y in L)
def lin(L, c=T, k=5, fecha=False, fill='none', e=''): return f'<path d="{pt(L)}{"Z" if fecha else ""}" fill="{fill}" stroke="{c}" stroke-width="{k}" {e}/>'
def pol(L, fill, c=T, k=5, e=''): return lin(L, c, k, True, fill, e)
def d_(d, fill='none', c=T, k=5, e=''): return f'<path d="{d}" fill="{fill}" stroke="{c}" stroke-width="{k}" {e}/>'
def cir(x, y, r, fill='none', c=T, k=5, e=''): return f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(r)}" fill="{fill}" stroke="{c}" stroke-width="{k}" {e}/>'
def eli(x, y, a, b, fill='none', c=T, k=5, rot=0): return f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(a)}" ry="{f1(b)}" fill="{fill}" stroke="{c}" stroke-width="{k}"' + (f' transform="rotate({f1(rot)} {f1(x)} {f1(y)})"' if rot else '') + '/>'
def ret(x, y, w, h, fill=PAP, c='none', k=0, rx=0): return f'<rect x="{f1(x)}" y="{f1(y)}" width="{f1(w)}" height="{f1(h)}" rx="{rx}" fill="{fill}" stroke="{c}" stroke-width="{k}"/>'
TR = 'stroke-dasharray="3 11"'
def aux(L, c=CO, k=3.5): return lin(L, c, k, e=TR)
def grupo(x, y, b): return f'<g transform="translate({f1(x)} {f1(y)})">{b}</g>'
def caixa_z(x, y, w, h, m=6): return f'M{f1(x+m)} {f1(y+m)}H{f1(x+w-m)}V{f1(y+h-m)}H{f1(x+m)}Z'
def grava(n, w, h, b, fundo=PAP): open(S + n + '.svg', 'w', encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><rect width="{w}" height="{h}" fill="{fundo}"/><g stroke-linejoin="round" stroke-linecap="round">{b}</g></svg>'); FEITOS.append(n)
def zonas(n, **Z): ZON[n + '.svg'] = {k: {'n': v[0], 'o': v[1], 'c': [round(v[2][0]), round(v[2][1])], 'd': v[3], **({'l': [round(v[4][0]), round(v[4][1])]} if len(v) > 4 else {})} for k, v in Z.items()}
SITIO = ['em cima, à esquerda', 'em cima, à direita', 'em baixo, à esquerda', 'em baixo, à direita']
def quatro(n, desenhos, nomes, lado=440, alt=None, ok=True):
    """quatro desenhos numa folha; cada um é f(correcao) → svg num quadro de lado × alt"""
    a = alt or lado; g = 12; W, H = 2 * lado + 3 * g, 2 * a + 3 * g; pos = [(g + (i % 2) * (lado + g), g + (i // 2) * (a + g)) for i in range(4)]
    for certo in (False, True):
        if certo and not ok: break
        b = ''.join(f'<svg x="{x}" y="{y}" width="{lado}" height="{a}" viewBox="0 0 {lado} {a}">' + ret(0, 0, lado, a, rx=18) + d(certo) + '</svg>' for (x, y), d in zip(pos, desenhos)); grava(n + ('-ok' if certo else ''), W, H, b, FUN)
    zonas(n, **{'p%d' % (i + 1): (nomes[i], 'desenho ' + SITIO[i], (x + 40, y + 40), caixa_z(x, y, lado, a, 2)) for i, (x, y) in enumerate(pos)})
# ---------- perspetiva: olho à altura A, a olhar para a frente (z); 1 unidade = 1 metro ----------
class Olho:
    def __init__(s, cx, lh, f, A=1.6): s.cx, s.lh, s.f, s.A = cx, lh, f, A
    def __call__(s, x, y, z): return (s.cx + s.f * x / z, s.lh + s.f * (s.A - y) / z)
    def fuga(s, dx, dz): return (s.cx + s.f * dx / dz, s.lh)
def cruza(a, b, c, d):
    x1, y1, x2, y2, x3, y3, x4, y4 = *a, *b, *c, *d; q = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4); p, r = x1 * y2 - y1 * x2, x3 * y4 - y3 * x4; return ((p * (x3 - x4) - (x1 - x2) * r) / q, (p * (y3 - y4) - (y1 - y2) * r) / q)
def ate(a, b, t): return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
def horizonte(x0, x1, y, pfs=()): return lin([(x0, y), (x1, y)], AZ, 3.5) + ''.join(cir(p[0], p[1], 7, AZ, 'none', 0) for p in pfs)

# 1 · caixas de frente, com um ponto de fuga
def cubo1(tipo):
    pf = (130, 110); x, y, l = 205, 215, 150; Fr = [(x, y), (x + l, y), (x + l, y + l), (x, y + l)]
    def g(certo):
        alvo = {'a': pf, 'c': (150, 20)}.get(tipo)
        if tipo in 'ac': Tr = [ate(p, alvo, .36) for p in Fr]
        elif tipo == 'b': Tr = [(p[0] - 62, p[1] - 58) for p in Fr]
        else: q = 1.24; cx, cy = x + l / 2 - 72, y + l / 2 - 82; Tr = [(cx + (p[0] - x - l / 2) * q, cy + (p[1] - y - l / 2) * q) for p in Fr]
        b = horizonte(20, 420, pf[1], [pf])
        if certo:
            for i in (0, 1, 3): b += aux([Fr[i], alvo] if alvo else [Fr[i], ate(Fr[i], Tr[i], 3.0 if tipo == 'b' else 2.1)])
        b += pol([Fr[0], Fr[1], Tr[1], Tr[0]], CZ[1]) + pol([Fr[0], Fr[3], Tr[3], Tr[0]], CZ[2]) + pol(Fr, PAP); return b
    return g
quatro('des-cubos', [cubo1('b'), cubo1('d'), cubo1('a'), cubo1('c')], ['As arestas que se afastam são paralelas', 'As arestas que se afastam vão-se abrindo', 'As arestas que se afastam juntam-se no ponto de fuga', 'As arestas que se afastam juntam-se acima do horizonte'])

# 2 · caixas de esquina, com dois pontos de fuga
def caixa2(tipo):
    lh = 130; F1, F2 = (18, lh), (422, lh); x0, a, b0 = 205, 178, 318   # aresta próxima
    def g(certo):
        E1, E2 = F1, F2
        if tipo == 'b': E2 = (422, 50)
        A, B = (x0, a), (x0, b0); xl, xr = 122, 308; y_ = lambda p, e, x: p[1] + (e[1] - p[1]) * (x - p[0]) / (e[0] - p[0])
        if tipo == 'd': La, Lb, Ra, Rb = (xl, a - 40), (xl, b0 + 28), (xr, a - 30), (xr, b0 + 34)
        else: La, Lb, Ra, Rb = (xl, y_(A, E1, xl)), (xl, y_(B, E1, xl)), (xr, y_(A, E2, xr)), (xr, y_(B, E2, xr))
        if tipo == 'c': Lb, Rb, B2 = (Lb[0] + 26, Lb[1] + 8), (Rb[0] - 32, Rb[1] + 10), (B[0] + 2, B[1])
        else: B2 = B
        topo = cruza(La, E2 if tipo != 'd' else (La[0] + 100, La[1] - 38), Ra, E1 if tipo != 'd' else (Ra[0] - 100, Ra[1] - 50)); s = horizonte(8, 432, lh, [F1, F2])
        if certo:
            if tipo == 'c': s += aux([La, (La[0] + (Lb[0] - La[0]) * 1.5, La[1] + (Lb[1] - La[1]) * 1.5)]) + aux([Ra, (Ra[0] + (Rb[0] - Ra[0]) * 1.5, Ra[1] + (Rb[1] - Ra[1]) * 1.5)])
            elif tipo == 'd': s += aux([A, ate(A, La, 2.0)]) + aux([B, ate(B, Lb, 2.0)]) + aux([A, ate(A, Ra, 1.9)]) + aux([B, ate(B, Rb, 1.9)])
            else: s += aux([A, E1]) + aux([B, E1]) + aux([A, E2]) + aux([B, E2]) + (cir(*E2, 7, CO, 'none', 0) if tipo == 'b' else '')
        return s + pol([A, La, topo, Ra], CZ[1]) + pol([A, B2, Lb, La], CZ[2]) + pol([A, B2, Rb, Ra], PAP)
    return g
quatro('des-esquina', [caixa2('c'), caixa2('a'), caixa2('d'), caixa2('b')], ['As arestas verticais inclinam-se', 'Cada lado foge para o seu ponto, e os dois pontos estão no horizonte', 'As arestas de trás são maiores do que a da frente', 'Um lado foge para um ponto acima do horizonte'])

# 3 · copos abaixo dos olhos
def copo(tipo):
    def g(certo):
        x, yt, yb, rt, rb = 220, 105, 345, 92, 72; at, ab = {'a': (20, 31), 'b': (20, 0), 'c': (24, 30), 'd': (36, 12)}[tipo]
        def elip(y, r, h, meia=False):
            if tipo == 'c': return d_(f'M{x-r} {y}Q{x} {y-2*h} {x+r} {y}' + ('' if meia else f'Q{x} {y+2*h} {x-r} {y}Z')) if not meia else d_(f'M{x-r} {y}Q{x} {y+2*h} {x+r} {y}')
            return (eli(x, y, r, h) if not meia else d_(f'M{x-r} {y}A{r} {h} 0 0 0 {x+r} {y}')) if h else lin([(x - r, y), (x + r, y)])
        s = ret(24, 262, 392, 154, CZ[1], rx=14) + pol([(x - rt, yt), (x + rt, yt), (x + rb, yb), (x - rb, yb)], PAP, 'none', 0) + (d_(f'M{x-rb} {yb}A{rb} {ab} 0 0 0 {x+rb} {yb}Z', PAP, 'none', 0) if tipo in 'ad' else '')
        s += elip(yt, rt, at) + lin([(x - rt, yt), (x - rb, yb)]) + lin([(x + rt, yt), (x + rb, yb)]) + elip(yb, rb, ab, True)
        if certo and tipo in 'ad': s += ''.join(aux([(x, y - h), (x, y + h)], CO, 5) + aux([(x - r, y), (x + r, y)], CO, 3) for y, r, h in ((yt, rt, at), (yb, rb, ab)))
        if certo and tipo == 'b': s += aux([(x - rb, yb), (x + rb, yb)], CO, 8)
        if certo and tipo == 'c': s += ''.join(cir(x + d * r, y, 20, 'none', CO, 5) for r, y in ((rt, yt), (rb, yb)) for d in (-1, 1))
        return s
    return g
quatro('des-copos', [copo('d'), copo('c'), copo('b'), copo('a')], ['A boca está mais aberta do que o fundo', 'As elipses acabam em bico', 'O fundo é uma linha reta', 'As duas elipses são redondas nas pontas e o fundo está mais aberto'])

# 4 · pratos numa estante, a várias alturas
def pratos(n, ab, certo=None):
    W, H = 700, 900; Y = [90, 230, 370, 510, 650, 800]; b = ret(60, 24, 14, 852, CZ[2], rx=7) + ret(626, 24, 14, 852, CZ[2], rx=7); Z = {}
    LUG = ['o primeiro a contar de cima', 'o segundo a contar de cima', 'o terceiro a contar de cima', 'o quarto a contar de cima', 'o quinto a contar de cima', 'o de baixo']
    for i, (y, h) in enumerate(zip(Y, ab)):
        b += (eli(370, y, 190, h, CZ[1]) + eli(370, y + (3 if y > 370 else -3), 122, h * .64, PAP, k=4)) if h > 3 else lin([(180, y), (560, y)], k=9)
        Z['r%d' % (i + 1)] = ((('Abre menos do que o prato de cima, e devia abrir mais' if h != certo[i] else 'A abertura está certa') if certo else 'Está à altura dos olhos: vê-se de lado, como uma linha' if h <= 3 else 'Está acima dos olhos' if y < 370 else 'Está abaixo dos olhos'), LUG[i], (122, y), f'M180 {y}A190 {max(h,24)} 0 0 1 560 {y}A190 {max(h,24)} 0 0 1 180 {y}Z')
    grava(n, W, H, b); zonas(n, **Z)
    if certo:
        pratos(n + '-ok', certo); del ZON[n + '-ok.svg']; q = open(S + n + '-ok.svg', encoding='utf8').read(); m = next(i for i in range(6) if ab[i] != certo[i])
        open(S + n + '-ok.svg', 'w', encoding='utf8').write(q.replace('</g></svg>', lin([(20, 370), (680, 370)], AZ, 3.5) + eli(370, Y[m], 190, certo[m], 'none', CO, 7) + '</g></svg>'))
AB = [44, 22, 0, 22, 44, 68]; pratos('des-pratos', AB); ER = AB[:]; ER[4] = 11; pratos('des-pratos-erro', ER, AB)

# 5 · postes iguais numa estrada reta
def postes():
    o = Olho(690, 210, 560, 1.6); zs = [2.9, 3.7, 4.9, 6.8, 10, 16.5]; h = 2.35; W, H = 900, 560; est = lambda b: b + pol([(690, 210), (0, 0 + 520), (0, 560), (900, 560), (900, 540)], CZ[1], 'none', 0) + lin([(0, 210), (900, 210)], CZ[3], 3)
    def des(mau):
        b = est('')
        for i, z in enumerate(zs):
            hh = h * (1.24 if mau and i == 2 else 1); p, q = o(-2.95, 0, z), o(-2.95, hh, z); k = max(6, 46 / z); b += lin([p, q], T, k) + lin([(q[0] - 60 / z, q[1]), (q[0] + 60 / z, q[1])], T, k * .8)
        return b
    grava('des-postes', W, H, des(True)); Z = {}
    for i, z in enumerate(zs): p, q = o(-2.95, 0, z), o(-2.95, h * (1.24 if i == 2 else 1), z); m = 70 / z + 8; Z['r%d' % (i + 1)] = (('O topo passa acima da linha dos outros' if i == 2 else 'O topo está na linha dos outros'), ['o mais próximo', 'o segundo', 'o terceiro', 'o quarto', 'o quinto', 'o mais afastado'][i], [(66, 330), (244, 508), (338, 440), (448, 398), (525, 104), (620, 330)][i], f'M{f1(q[0]-m)} {f1(q[1]-10)}H{f1(q[0]+m)}V{f1(p[1]+6)}H{f1(q[0]-m)}Z', *([(q[0], q[1] - 4)] if i == 4 else [(p[0], p[1])] if i in (3, 5) else [(p[0], 330)] if i == 0 else []))
    zonas('des-postes', **Z); a, c = o(-2.95, h, zs[0]), o(-2.95, 0, zs[0]); grava('des-postes-ok', W, H, des(False) + aux([a, (690, 210)]) + aux([c, (690, 210)]) + cir(690, 210, 8, AZ, 'none', 0))
postes()

# 6 · corredor com portas
def corredor():
    o = Olho(450, 270, 470, 1.6); W, H = 900, 600; L, A, F = 1.5, 2.75, 8.5; q = lambda x, y, z: o(x, y, z)
    def porta(x, z0, z1, h1, mau=False): a, b_, c, d = q(x, 0, z0), q(x, h1, z0), q(x, h1, z1), q(x, 0, z1); c = (c[0], b_[1] + 4) if mau else c; return [a, b_, c, d]
    P = [('r1', -L, 2.55, 3.35), ('r2', -L, 4.5, 6.3), ('r3', L, 2.55, 3.35), ('r4', L, 4.5, 6.3)]
    def des(mau, ok=False):
        z0 = 1.42; b = pol([q(-L, 0, z0), q(L, 0, z0), q(L, 0, F), q(-L, 0, F)], CZ[2], T, 4) + pol([q(-L, A, z0), q(L, A, z0), q(L, A, F), q(-L, A, F)], CZ[1], T, 4) + pol([q(-L, 0, F), q(L, 0, F), q(L, A, F), q(-L, A, F)], CZ[1], T, 4)
        for k, x, a, c in P: b += pol(porta(x, a, c, 2.05, mau and k == 'r3'), CE, T, 5)
        b += pol([q(-.45, 0, F), q(-.45, 2.05, F), q(.45, 2.05, F), q(.45, 0, F)], CE, T, 4)
        if ok: b += ''.join(aux([q(x, 2.05, 2.55), (450, 270)]) + aux([q(x, 0, 2.55), (450, 270)]) for x in (-L, L)) + cir(450, 270, 8, AZ, 'none', 0)
        return b
    grava('des-corredor', W, H, des(True)); grava('des-corredor-ok', W, H, des(False, True)); N = ['a porta mais próxima, à esquerda', 'a porta mais afastada, à esquerda', 'a porta mais próxima, à direita', 'a porta mais afastada, à direita']; Z = {}
    for i, (k, x, a, c) in enumerate(P): p = porta(x, a, c, 2.05, k == 'r3'); Z[k] = (('A linha de cima não vai ter ao ponto de fuga' if k == 'r3' else 'As linhas de cima e de baixo vão ter ao ponto de fuga'), N[i], (sum(t[0] for t in p) / 4, sum(t[1] for t in p) / 4), pt(p) + 'Z')
    p = [q(-.45, 0, F), q(-.45, 2.05, F), q(.45, 2.05, F), q(.45, 0, F)]; Z['r5'] = ('A porta do fundo está de frente e não foge', 'a porta do fundo, de frente', (450, 385), pt([(p[0][0] - 8, p[0][1] + 8), (p[1][0] - 8, p[1][1] - 8), (p[2][0] + 8, p[2][1] - 8), (p[3][0] + 8, p[3][1] + 8)]) + 'Z', (450, 300)); zonas('des-corredor', **Z)
corredor()

# 7 · pessoas na praia, todas com a altura de quem desenha
def pessoa(x, yp, yo, cor):
    """de pé, com os pés em yp e os olhos em yo"""
    h = (yp - yo) / .936; t = yp - h; c = h / 7.5; k = c * .5; s = eli(x, t + c / 2, c * .4, c / 2, cor, 'none', 0) + d_(f'M{f1(x-c*.95)} {f1(t+c*1.55)}Q{f1(x)} {f1(t+c*1.05)} {f1(x+c*.95)} {f1(t+c*1.55)}L{f1(x+c*.62)} {f1(t+c*3.9)}H{f1(x-c*.62)}Z', cor, cor, k * .5)
    s += lin([(x - c * .9, t + c * 1.6), (x - c * 1.12, t + c * 2.8), (x - c * .95, t + c * 3.9)], cor, k * .95) + lin([(x + c * .9, t + c * 1.6), (x + c * 1.12, t + c * 2.8), (x + c * .95, t + c * 3.9)], cor, k * .95) + lin([(x - c * .36, t + c * 3.9), (x - c * .42, yp - k * .5)], cor, k * 1.35) + lin([(x + c * .36, t + c * 3.9), (x + c * .42, yp - k * .5)], cor, k * 1.35); return s
def praia():
    lh = 210; W, H = 900, 560; G = [(150, 520, RO), (330, 400, CO), (500, 320, AZ), (650, 470, '#12946F'), (800, 285, T)]; mau = 2
    def des(e):
        b = ret(0, 0, W, lh, '#D9E8FF') + ret(0, lh, W, 34, CE) + ret(0, lh + 34, W, H - lh - 34, '#FFE7B0') + lin([(0, lh), (W, lh)], AZ, 3)
        for i, (x, y, c) in sorted(enumerate(G), key=lambda t: t[1][1]): b += pessoa(x, y, (lh + (y - lh) * .42 if e and i == mau else lh), c)
        return b
    grava('des-praia', W, H, des(True)); b = des(False) + aux([(0, lh), (W, lh)], CO, 5); grava('des-praia-ok', W, H, b); Z = {}
    for i, (x, y, c) in enumerate(G): yo = lh + (y - lh) * .42 if i == mau else lh; h = (y - yo) / .936; w = h * .2 + 6; Z['r%d' % (i + 1)] = (('Os olhos estão abaixo do horizonte: ficou baixa demais' if i == mau else 'Os olhos estão na linha do horizonte'), 'a pessoa ' + ['mais próxima, à esquerda', 'de tamanho médio, à esquerda do meio', 'do meio', 'grande, à direita do meio', 'mais afastada, à direita'][i], [(150, 365), (330, 300), (500, 424), (650, 330), (820, 390)][i], f'M{f1(x-w)} {f1(y-h-4)}H{f1(x+w)}V{f1(y+6)}H{f1(x-w)}Z', *([(x, y - 6)] if i in (2, 4) else []))
    zonas('des-praia', **Z)
praia()

# 8 · chão aos quadrados
def chao(tipo):
    def g(certo):
        pf = (220, 70); yb, x0, x1 = 400, 30, 410; n = 6; o = Olho(220, 70, 330, 1.0); b = lin([(16, 70), (424, 70)], AZ, 3.5) + cir(*pf, 7, AZ, 'none', 0); Zs = [1 + i * .3333 for i in range(n + 1)]; Y = [70 + 330 / z for z in Zs]
        if tipo == 'b': Y = [400 - i * (400 - Y[-1]) / n for i in range(n + 1)]
        if tipo == 'c': e = [1, 1.35, 1.8, 2.3, 2.9, 3.6]; t = sum(e); Y = [400]; [Y.append(Y[-1] - (400 - (70 + 330 / Zs[-1])) * k / t) for k in e]
        yt = Y[-1]; xs = [x0 + (x1 - x0) * i / 6 for i in range(7)]; top = lambda x, y: pf[0] + (x - pf[0]) * (y - 70) / 330
        if tipo == 'd': top = lambda x, y: pf[0] + (x - pf[0]) * (1 - .22 * (400 - y) / (400 - yt))
        for i in range(n):
            for j in range(6):
                if (i + j) % 2 == 0: b += pol([(top(xs[j], Y[i]), Y[i]), (top(xs[j + 1], Y[i]), Y[i]), (top(xs[j + 1], Y[i + 1]), Y[i + 1]), (top(xs[j], Y[i + 1]), Y[i + 1])], CZ[3], 'none', 0)
        for y in Y: b += lin([(top(x0, y), y), (top(x1, y), y)], k=4)
        for x in xs: b += lin([(x, yb), (top(x, yt), yt)], k=4)
        if certo:
            if tipo == 'd': b += ''.join(aux([(top(x, yt), yt), (top(x, yt) + (top(x, yt) - x) * .75, yt - (yb - yt) * .75)]) for x in (x0, x1))
            else: b += aux([(x0, yb), (top(x1, yt), yt)], CO, 5)
        return b
    return g
quatro('des-chao', [chao('a'), chao('b'), chao('d'), chao('c')], ['A diagonal passa pelos cantos de todos os quadrados', 'As filas têm sempre a mesma altura: a diagonal falha os cantos', 'As linhas que se afastam não vão ter ao ponto de fuga', 'As filas crescem com a distância'], alt=430)

# 9 · completar: o bico de um telhado de duas águas, numa parede em perspetiva
def casa():
    W, H = 900, 640; lh = 375; F1, F2 = (-300, lh), (900, lh); x0, a, b0 = 235, 280, 590; y_ = lambda p, e, x: p[1] + (e[1] - p[1]) * (x - p[0]) / (e[0] - p[0]); xr, xl = 735, 90
    A, B = (x0, a), (x0, b0); Ra, Rb, La, Lb = (xr, y_(A, F2, xr)), (xr, y_(B, F2, xr)), (xl, y_(A, F1, xl)), (xl, y_(B, F1, xl)); m = cruza(A, Rb, B, Ra); esc = (Ra[1] - lh, a - lh); bico = (m[0], 98)
    X = [330, 485, m[0], 795]; cand = {'r1': (X[0], 98), 'r2': (X[1], 98), 'r3': bico, 'r4': (X[3], 98)}; NM = {'r1': 'Fica perto demais da esquina', 'r2': 'É o meio medido na folha, não na parede', 'r3': 'Está por cima do cruzamento das diagonais da parede', 'r4': 'Fica fora da parede'}
    def des(ok):
        b = horizonte(0, W, lh) + pol([A, B, Lb, La], CZ[2]) + pol([A, B, Rb, Ra], PAP)
        if ok:
            r0 = cruza(bico, F1, (xl - 75, 0), (xl - 75, 10)); c2 = cruza(La, F2, (0, 0), (0, 1)); b = horizonte(0, W, lh) + pol([A, bico, r0, (xl - 22, y_(A, F1, xl - 22) + 6)], CO, T, 5) + b.replace(horizonte(0, W, lh), '') + pol([A, bico, Ra], PAP) + aux([A, Rb]) + aux([B, Ra]) + aux([(m[0], y_(B, F2, m[0])), bico]) + cir(*m, 8, CO, 'none', 0) + cir(*bico, 10, CO, 'none', 0)
        else: b += ''.join(cir(*c, 8, T, 'none', 0) for c in cand.values())
        return b
    grava('des-telhado', W, H, des(False)); grava('des-telhado-ok', W, H, des(True)); zonas('des-telhado', **{k: (NM[k], 'o ' + ['primeiro', 'segundo', 'terceiro', 'quarto'][i] + ' ponto, a contar da esquina da casa', (c[0], c[1] + 72), f'M{f1(c[0]-34)} {c[1]-40}H{f1(c[0]+34)}V{c[1]+40}H{f1(c[0]-34)}Z', (c[0], c[1] + 4)) for i, (k, c) in enumerate(cand.items())})
casa()

# 10 · completar: o canto que falta numa caixa de esquina
def canto():
    W, H = 1000, 640; lh = 120; F1, F2 = (24, lh), (976, lh); x0, a, b0 = 520, 340, 590; y_ = lambda p, e, x: p[1] + (e[1] - p[1]) * (x - p[0]) / (e[0] - p[0]); xl, xr = 260, 740
    A, B = (x0, a), (x0, b0); La, Lb, Ra, Rb = (xl, y_(A, F1, xl)), (xl, y_(B, F1, xl)), (xr, y_(A, F2, xr)), (xr, y_(B, F2, xr)); c = cruza(La, F2, Ra, F1); par = (La[0] + Ra[0] - x0, La[1] + Ra[1] - a)
    P = {'r1': (c[0] - 112, c[1] - 2), 'r2': (par[0], max(par[1], lh + 14)), 'r3': c, 'r4': (c[0] + 122, c[1] - 4)}; NM = {'r1': 'As linhas não vão ter aos pontos de fuga', 'r2': 'As arestas de trás ficam paralelas às da frente', 'r3': 'As duas arestas de trás vão ter aos pontos de fuga', 'r4': 'As linhas não vão ter aos pontos de fuga'}
    def des(ok):
        b = horizonte(0, W, lh, [F1, F2]) + pol([A, B, Lb, La], CZ[2]) + pol([A, B, Rb, Ra], PAP)
        if ok: b = horizonte(0, W, lh, [F1, F2]) + pol([A, La, c, Ra], CZ[1]) + pol([A, B, Lb, La], CZ[2]) + pol([A, B, Rb, Ra], PAP) + aux([La, F2]) + aux([Ra, F1]) + aux([A, F1]) + aux([A, F2]) + cir(*c, 10, CO, 'none', 0)
        else: b += ''.join(cir(*q, 8, T, 'none', 0) for q in P.values())
        return b
    grava('des-canto', W, H, des(False)); grava('des-canto-ok', W, H, des(True)); D = {'r1': (-86, -28), 'r2': (0, -78), 'r3': (0, 74), 'r4': (92, -28)}
    zonas('des-canto', **{k: (NM[k], ['o ponto da esquerda', 'o ponto de cima', 'o ponto do meio, em baixo', 'o ponto da direita'][i], (q[0] + D[k][0], q[1] + D[k][1]), f'M{f1(q[0]-24)} {f1(q[1])}A24 24 0 1 0 {f1(q[0]+24)} {f1(q[1])}A24 24 0 1 0 {f1(q[0]-24)} {f1(q[1])}Z', (q[0], q[1])) for i, (k, q) in enumerate(P.items())})
canto()

# 11 · completar: a ponta da sombra de uma vara, com um candeeiro
def candeeiro():
    W, H = 900, 600; L, P = (170, 95), (170, 400); v0, v1 = (420, 455), (420, 270); s = cruza(P, v0, L, v1); C = {'r1': (270, 422), 'r2': (560, 330), 'r3': s, 'r4': (560, 486)}
    NM = {'r1': 'Fica do lado da luz', 'r2': 'Não segue a direção que vem do pé do candeeiro', 'r3': 'É onde o raio que passa pela ponta da vara toca no chão', 'r4': 'Tem a direção certa, mas é curta demais'}
    def des(ok):
        b = ret(0, 300, W, 300, CZ[1]) + lin([(0, 300), (W, 300)], CZ[3], 3) + eli(170, 402, 44, 12, CZ[3], 'none', 0) + lin([P, (170, 110)], T, 9) + d_('M118 128L144 66H196L222 128Z', CO, T, 5) + cir(170, 128, 15, SO, T, 4)
        if ok: b += lin([v0, s], CZ[4], 13) + aux([L, s]) + aux([P, v0]) + cir(*s, 10, CO, 'none', 0)
        b += lin([v0, v1], T, 12)
        if not ok: b += ''.join(cir(*q, 8, T, 'none', 0) for q in C.values())
        return b
    grava('des-candeeiro', W, H, des(False)); grava('des-candeeiro-ok', W, H, des(True)); zonas('des-candeeiro', **{k: (NM[k], ['o ponto entre o candeeiro e a vara', 'o ponto para trás, à direita da vara', 'o ponto mais longe, à direita', 'o ponto perto da vara, à direita'][i], (q[0], q[1] + (62 if k in ('r1', 'r4') else -62)), f'M{f1(q[0]-26)} {f1(q[1])}A26 26 0 1 0 {f1(q[0]+26)} {f1(q[1])}A26 26 0 1 0 {f1(q[0]-26)} {f1(q[1])}Z', q) for i, (k, q) in enumerate(C.items())})
candeeiro()

# 12 · sombras à mesma hora do dia
def sombras():
    W, H = 960, 690; R = 1.15
    def arv(x, y, h, c='#12946F'): return lin([(x, y), (x, y - h * .5)], '#8A5A3A', h * .09) + cir(x, y - h * .67, h * .33, c, T, 5)
    def poste(x, y, h): return lin([(x, y), (x, y - h + 6)], T, 10) + cir(x, y - h + 12, 14, SO, T, 4)
    def casinha(x, y, h): w = h * .36; return pol([(x - w, y), (x - w, y - h * .6), (x, y - h), (x + w, y - h * .6), (x + w, y)], CO) + ret(x - w * .3, y - h * .34, w * .6, h * .34, PAP, T, 4)
    O = [('r1', poste, 120, 250, 165), ('r2', arv, 560, 235, 190), ('r3', casinha, 200, 440, 135), ('r4', poste, 560, 520, 205), ('r5', lambda x, y, h: pessoa(x, y, y - h * .936, AZ), 140, 620, 110)]; mau = 'r2'
    def des(e, ok=False):
        b = ret(0, 0, W, H, '#EAF3E4') + cir(56, 52, 30, SO, T, 5)
        for k, f, x, y, h in O:
            c = h * R * (.42 if e and k == mau else 1); b += lin([(x, y), (x + c, y)], CZ[4], h * .1 + 8)
        for k, f, x, y, h in O:
            b += f(x, y, h)
            if ok: b += aux([(x, y - h), (x + h * R, y)], CO, 4)
        return b
    grava('des-sombras', W, H, des(True)); grava('des-sombras-ok', W, H, des(False, True)); N = ['o candeeiro de cima, à esquerda', 'a árvore', 'a casa', 'o candeeiro alto, à direita', 'a pessoa, em baixo']; Z = {}
    for i, (k, f, x, y, h) in enumerate(O): c = h * R * (.42 if k == mau else 1); Z[k] = (('A sombra é muito mais curta do que a altura' if k == mau else 'A sombra é um pouco maior do que a altura'), 'a sombra d' + N[i], (x + c + 58, y), f'M{f1(x-4)} {f1(y-26)}H{f1(x+c+12)}V{f1(y+22)}H{f1(x-4)}Z')
    zonas('des-sombras', **Z)
sombras()

# 13 · a esfera e as zonas do claro-escuro (tons chapados, calculados com a direção da luz)
import numpy as np, cv2
def perfis(m, cx, cy, R, S_):
    L_, _ = cv2.findContours(cv2.copyMakeBorder(m.astype(np.uint8), 2, 2, 2, 2, cv2.BORDER_CONSTANT), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); return [[(cx + (a - 2) / (S_ - 1) * 2 * R - R, cy + (b - 2) / (S_ - 1) * 2 * R - R) for a, b in cv2.approxPolyDP(c, .6, True)[:, 0]] for c in L_ if cv2.contourArea(c) > 60]
def esfera(cx, cy, R, modo='a'):
    un = lambda v: np.array(v) / np.linalg.norm(v); L, Rf = un((-.56, .62, .55)), un((.62, -.62, .02)); N = 420; g = np.linspace(-1, 1, N); X, Y = np.meshgrid(g, -g); Q = X * X + Y * Y <= .998; Zc = np.sqrt(np.maximum(0, 1 - X * X - Y * Y)); luz = X * L[0] + Y * L[1] + Zc * L[2]; ref = X * Rf[0] + Y * Rf[1] + Zc * Rf[2]
    d = -1 if modo == 'd' else 1; s = eli(cx + d * R * .95, cy + R * .93, R * 1.12, R * .2, CZ[4], 'none', 0) + eli(cx + d * R * .22, cy + R * .965, R * .42, R * .075, CZ[6], 'none', 0); tinta = lambda m, c: ''.join(f'<path d="{"".join(pt(P) + "Z" for P in perfis(m, cx, cy, R, N))}" fill="{c}" fill-rule="evenodd"/>')
    s += cir(cx, cy, R, CZ[4] if modo == 'c' else CZ[5], 'none', 0)
    if modo == 'c':
        for c, k in ((.42, 3), (.62, 2), (.8, 1), (.95, 0)): s += tinta(Q & (Zc > c), CZ[k])
    else:
        s += tinta(Q & (ref > (.72 if modo == 'b' else .8)), CZ[0] if modo == 'b' else CZ[4])
        for c, k in ((.02, 4), (.24, 3), (.5, 2), (.76, 1), (.965, 0)): s += tinta(Q & (luz > c), CZ[k])
    cam = lambda m: ''.join(pt(P) + 'Z' for P in perfis(m, cx, cy, R, N)); Z = dict(br=cam(Q & (luz > .94)), mt=cam(Q & (luz > .02) & (luz <= .74)), se=cam(Q & (luz <= .02) & (ref <= .8)), lr=cam(Q & (luz <= .02) & (ref > .8))) if modo == 'a' else {}
    return s + cir(cx, cy, R, 'none', T, 4), Z
def bola_grande():
    W, H = 900, 640; cx, cy, R = 380, 300, 215; b, Z = esfera(cx, cy, R); b = ret(0, 420, W, 220, CZ[1]) + b + cir(70, 66, 30, SO, T, 5) + ''.join(lin([(70 + math.cos(a) * 42, 66 + math.sin(a) * 42), (70 + math.cos(a) * 58, 66 + math.sin(a) * 58)], T, 5) for a in (.2, .8, 1.4)); grava('des-esfera', W, H, b)
    P = lambda t, r=1: (cx + R * r * math.cos(math.radians(t)), cy - R * r * math.sin(math.radians(t)))
    zonas('des-esfera', br=('Brilho', 'a mancha pequena e branca, do lado da luz', (140, 200), Z['br'], (cx - R * .555, cy - R * .6)), mt=('Meio-tom', 'a faixa cinzenta clara, a meio da esfera', (640, 62), Z['mt'], (cx + R * .3, cy - R * .5)), se=('Sombra própria, junto à linha separatriz', 'a faixa mais escura da esfera', (700, 210), Z['se'], (cx + R * .86, cy - R * .1)), lr=('Luz refletida', 'a zona um pouco mais clara, no bordo do lado da sombra', (720, 345), Z['lr'], (cx + R * .72, cy + R * .58)), sp=('Sombra projetada', 'a mancha comprida no plano da mesa', (800, 545), f'M{f1(cx+R*.62)} {f1(cy+R*.8)}Q{f1(cx+R*2)} {f1(cy+R*.72)} {f1(cx+R*2.07)} {f1(cy+R*.93)}Q{f1(cx+R*1.9)} {f1(cy+R*1.16)} {f1(cx+R*.7)} {f1(cy+R*1.13)}Z', (cx + R * 1.5, cy + R * .95)), sc=('Sombra de contacto', 'a linha estreita e escura, onde a esfera toca na mesa', (300, 590), f'M{f1(cx-R*.2)} {f1(cy+R*.965)}A{f1(R*.42)} 24 0 1 0 {f1(cx+R*.64)} {f1(cy+R*.965)}A{f1(R*.42)} 24 0 1 0 {f1(cx-R*.2)} {f1(cy+R*.965)}Z', (cx + R * .1, cy + R * 1.0)))
bola_grande()
def bolinha(m):
    def g(certo): b, Z = esfera(205, 200, 118, m); return ret(0, 270, 440, 170, CZ[1]) + b + cir(122, 48, 17, SO, T, 4)
    return g
quatro('des-esferas', [bolinha('c'), bolinha('b'), bolinha('d'), bolinha('a')], ['O contorno está escuro a toda a volta: parece um disco', 'A luz refletida está mais clara do que os meios-tons', 'A sombra projetada está do lado da luz', 'A sombra cai do lado contrário à luz e a luz refletida é discreta'], ok=False, alt=400)

# 14 · cabeças de frente
def cabeca(olhos=.5, afast=1.0, orelha=0.0, r=1.0, inf=False, alt=330):
    """olhos: altura dos olhos (0 em cima, 1 no queixo); afast: distância entre os olhos em larguras de olho; orelha: desvio para baixo"""
    def g(certo, cx=220, topo=44):
        h = alt; w = h * .70 * r; y = lambda t: topo + h * t; ye = y(olhos); ol = w / 5; nariz = ye + (y(1) - ye) * (.46 if not inf else .42); boca = ye + (y(1) - ye) * (.68 if not inf else .66); k = 5
        s = ''.join(d_(f'M{f1(cx+d*w*.47)} {f1(ye-8+orelha*h)}q{d*22} -14 {d*22} 22t{f1(-d*18)} {f1((nariz-ye)*.9)}', PAP, T, k) for d in (-1, 1))
        s += d_(f'M{f1(cx-w/2)} {f1(y(.42))}C{f1(cx-w/2)} {f1(y(-.13))} {f1(cx+w/2)} {f1(y(-.13))} {f1(cx+w/2)} {f1(y(.42))}C{f1(cx+w/2)} {f1(y(.78))} {f1(cx+w*.24)} {f1(y(1))} {f1(cx)} {f1(y(1))}C{f1(cx-w*.24)} {f1(y(1))} {f1(cx-w/2)} {f1(y(.78))} {f1(cx-w/2)} {f1(y(.42))}Z', PAP, T, k)
        for d in (-1, 1):
            ex = cx + d * ol * (afast / 2 + .5); s += d_(f'M{f1(ex-ol/2)} {f1(ye)}Q{f1(ex)} {f1(ye-ol*.52)} {f1(ex+ol/2)} {f1(ye)}Q{f1(ex)} {f1(ye+ol*.4)} {f1(ex-ol/2)} {f1(ye)}Z', PAP, T, 4) + cir(ex, ye - 1, ol * .19, T, 'none', 0) + d_(f'M{f1(ex-ol*.6)} {f1(ye-ol*.72)}Q{f1(ex)} {f1(ye-ol*1.12)} {f1(ex+ol*.6)} {f1(ye-ol*.72)}', 'none', T, 6)
        s += d_(f'M{f1(cx-ol*.42)} {f1(nariz-6)}Q{f1(cx-ol*.3)} {f1(nariz+7)} {f1(cx)} {f1(nariz+3)}Q{f1(cx+ol*.3)} {f1(nariz+7)} {f1(cx+ol*.42)} {f1(nariz-6)}', 'none', T, 4.5) + d_(f'M{f1(cx-ol*.72)} {f1(boca)}Q{f1(cx)} {f1(boca+13)} {f1(cx+ol*.72)} {f1(boca)}', 'none', T, 5)
        if certo:
            s += aux([(cx - w * .72, y(.5)), (cx + w * .72, y(.5))], CO, 4.5) + ''.join(lin([(cx - w / 2 + i * ol, y(.5) - 13), (cx - w / 2 + i * ol, y(.5) + 13)], CO, 3.5) for i in range(6)) + aux([(cx - w * .72, y(0)), (cx + w * .72, y(0))], AZ, 3) + aux([(cx - w * .72, y(1)), (cx + w * .72, y(1))], AZ, 3)
        return s
    return g
quatro('des-cabecas', [cabeca(), cabeca(olhos=.36), cabeca(afast=2.1), cabeca(orelha=.2)], ['Os olhos estão a meio da altura, com um olho de intervalo', 'Os olhos estão altos demais: o crânio ficou curto', 'Os olhos estão afastados demais', 'As orelhas estão baixas demais: deviam ir dos olhos à base do nariz'], alt=420)
def idades():
    W, H = 1080, 430; P = [(180, cabeca(.5)), (540, cabeca(.6, 1.05, r=1.09, inf=True)), (900, cabeca(.5, r=.9))]
    for ok in (False, True): grava('des-idades' + ('-ok' if ok else ''), W, H, ''.join(f(ok, cx=x) for x, f in P) + lin([(360, 40), (360, 390)], CZ[2], 3) + lin([(720, 40), (720, 390)], CZ[2], 3))
    zonas('des-idades', r1=('Adulto: os olhos estão a meio', 'a cabeça da esquerda', (58, 372), caixa_z(0, 0, 360, H)), r2=('Criança: os olhos estão abaixo do meio e o crânio é grande', 'a cabeça do meio', (418, 372), caixa_z(360, 0, 360, H)), r3=('Adulto de cabeça mais estreita: os olhos estão a meio', 'a cabeça da direita', (778, 372), caixa_z(720, 0, 360, H)))
idades()

# 15 · figuras de pé e o cânone de oito cabeças
def boneco(x, topo, h, cab=8, braco=1.0, pub=.5, cor=PAP, pf=None):
    c = h / cab; y = lambda t: topo + h * t; k = h * .058; omb = topo + c * 1.55; pb = y(pub); L = h * .108; pulso = omb + (y(.5) - omb) * braco; p = lambda P, w=1.0: lin(P, T, k * w + 9) + lin(P, cor, k * w)
    s = p([(x - L * .5, pb), (x - L * .55, (pb + y(1)) / 2), (x - L * .5, y(1) - 12)], 1.25) + p([(x + L * .5, pb), (x + L * .55, (pb + y(1)) / 2), (x + L * .5, y(1) - 12)], 1.25) + ''.join(d_(f'M{f1(x+d*L*.5-14)} {f1(y(1))}h28q2 -16 -14 -17t-14 17Z', cor, T, 4.5) for d in (-1, 1))
    for d in (-1, 1): e = (omb + pulso) / 2; s += p([(x + d * L * 1.12, omb + 4), (x + d * L * 1.42, e), (x + d * L * 1.4, pulso)], .8) + cir(x + d * L * 1.4, pulso + k * .52, k * .5, cor, T, 4.5)
    s += lin([(x, topo + c * .9), (x, omb)], T, k + 7) + lin([(x, topo + c * .9), (x, omb)], cor, k - 2) + d_(f'M{f1(x-L*1.2)} {f1(omb-4)}Q{f1(x)} {f1(omb-20)} {f1(x+L*1.2)} {f1(omb-4)}L{f1(x+L*.78)} {f1(omb+(pb-omb)*.62)}L{f1(x+L*.98)} {f1(pb+8)}H{f1(x-L*.98)}L{f1(x-L*.78)} {f1(omb+(pb-omb)*.62)}Z', cor, T, 4.5) + eli(x, topo + c / 2, c * .37, c / 2, cor, T, 4.5); return s
def canones():
    W, H = 960, 640; h = 560; t = 50; X = [130, 363, 597, 830]; A = [dict(braco=.7), dict(cab=5.6), dict(), dict(pub=.64)]; N = [('Os braços são curtos: os pulsos ficam muito acima da púbis', 'a primeira figura a contar da esquerda'), ('A cabeça é grande: a figura tem pouco mais de cinco cabeças', 'a segunda figura a contar da esquerda'), ('Oito cabeças de altura, com a púbis a meio', 'a terceira figura a contar da esquerda'), ('As pernas são curtas: a púbis está muito abaixo do meio', 'a figura da direita')]
    for ok in (False, True):
        b = ''.join(lin([(20, t + h * i / 8), (W - 20, t + h * i / 8)], CO if i == 4 else CZ[2], 4 if i == 4 else 2.5) for i in range(9)) if ok else ''; grava('des-figuras' + ('-ok' if ok else ''), W, H, b + ''.join(boneco(x, t, h, **a) for x, a in zip(X, A)))
    zonas('des-figuras', **{'r%d' % (i + 1): (N[i][0], N[i][1], (X[i], 222), caixa_z(X[i] - 113, 6, 226, H - 12, 2)) for i in range(4)})
canones()

# 16 · a vertical do equilíbrio: peso todo numa perna
def apoio(dx, sentido):
    """dx: onde cai a vertical que desce da fossa jugular, medida a partir do pé de apoio, em larguras de pé"""
    def g(certo):
        x, y1 = 215, 412; pe = (x, y1); sol = (x + 104, y1 - 10); anca = (x + 26, 236); cor = PAP; k = 25; fj = (x + dx, 104); p = lambda P, w=1.0: lin(P, T, k * w + 9) + lin(P, cor, k * w)
        s = lin([(30, y1 + 12), (410, y1 + 12)], CZ[3], 5) + p([(anca[0] + 24, anca[1] + 8), (sol[0] - 6, 318), (sol[0], sol[1] - 14)], 1.1) + p([(anca[0] - 22, anca[1]), (x - 6, 322), (x, y1 - 14)], 1.15) + d_(f'M{x-20} {y1+4}h38q2 -18 -18 -19t-20 19Z', cor, T, 4.5) + d_(f'M{sol[0]-16} {y1+4}h38q2 -16 -16 -18t-22 18Z', cor, T, 4.5)
        eo, ed = (fj[0] - 46, fj[1] + 22), (fj[0] + 46, fj[1] + 8); s += p([eo, (eo[0] - 24, eo[1] + 62), (eo[0] - 14, eo[1] + 122)], .8) + p([ed, (ed[0] + 26, ed[1] + 60), (ed[0] + 18, ed[1] + 120)], .8) + lin([(fj[0], 78), fj], T, k + 4) + lin([(fj[0], 78), fj], cor, k - 6)
        s += d_(f'M{eo[0]-6} {eo[1]-10}Q{fj[0]} {fj[1]-8} {ed[0]+6} {ed[1]-10}L{anca[0]+36} {anca[1]-56}L{anca[0]+46} {anca[1]+18}L{anca[0]-46} {anca[1]+6}L{anca[0]-32} {anca[1]-60}Z', cor, T, 4.5) + eli(fj[0] + 1, 48, 25, 32, cor, T, 4.5)
        if certo: s += aux([(fj[0], fj[1]), (fj[0], y1 + 8)], CO, 5) + cir(fj[0], y1 + 8, 8, CO, 'none', 0)
        return s
    return g
quatro('des-apoio', [apoio(56, 1), apoio(-58, 1), apoio(104, 1), apoio(0, 1)], ['A vertical cai a meio dos dois pés', 'A vertical cai fora, do lado de lá do pé de apoio', 'A vertical cai no pé que não tem peso', 'A vertical cai no pé que segura o peso'])

# 17 · medir por visada: o modelo e o desenho
def garrafa(x, base, U, cp=2.6, om=.6, gg=1.0, gar=.36, cor='#BFE6D6'):
    """corpo, ombro e gargalo em larguras do corpo (U)"""
    w, g = U / 2, U * gar / 2; y1 = base - cp * U; y2 = y1 - om * U; y3 = y2 - gg * U; return d_(f'M{f1(x-w)} {f1(base-10)}Q{f1(x-w)} {f1(base)} {f1(x-w+10)} {f1(base)}H{f1(x+w-10)}Q{f1(x+w)} {f1(base)} {f1(x+w)} {f1(base-10)}V{f1(y1)}C{f1(x+w)} {f1(y1-om*U*.7)} {f1(x+g)} {f1(y2+om*U*.4)} {f1(x+g)} {f1(y2)}V{f1(y3)}H{f1(x-g)}V{f1(y2)}C{f1(x-g)} {f1(y2+om*U*.4)} {f1(x-w)} {f1(y1-om*U*.7)} {f1(x-w)} {f1(y1)}Z', cor, T, 5) + ret(x - g - 6, y3 - 4, 2 * g + 12, 20, cor, T, 5, 6) + ret(x - w, base - cp * U * .72, U, cp * U * .4, PAP, T, 4), (y1, y2, y3)
def visada():
    W, H = 900, 640; M = dict(x=235, base=590, U=122); D = dict(x=665, base=590, U=96)
    def des(e, ok=False):
        a, Y = garrafa(**M); b, Y2 = garrafa(**D, gg=1.0 if not e else 1.62); s = lin([(450, 30), (450, 610)], CZ[2], 3) + a + b
        for q, YY in ((M, Y), (D, Y2)):
            xx = q['x'] - q['U'] / 2 - 34; n = (q['base'] - YY[2]) / q['U']; i = 0
            while i <= n + .02: s += lin([(xx - 10, q['base'] - i * q['U']), (xx + 10, q['base'] - i * q['U'])], AZ, 4); i += 1
            s += lin([(xx, q['base']), (xx, YY[2])], AZ, 3)
        if ok: s += aux([(D['x'] + 30, Y2[1]), (D['x'] + 30, Y2[2])], CO, 6)
        return s, Y2
    s, Y = des(True); grava('des-visada', W, H, s); grava('des-visada-ok', W, H, des(False, True)[0]); x, U, w, g, b = 665, 96, 48, 18, 590
    zonas('des-visada', r1=('O gargalo está comprido demais: tem mais de uma largura e meia, e no modelo tem uma', 'o gargalo do desenho', (x + 96, (Y[1] + Y[2]) / 2), f'M{x-g-8} {f1(Y[2]-8)}H{x+g+8}V{f1(Y[1])}H{x-g-8}Z', (x + g, (Y[1] + Y[2]) / 2)), r2=('O ombro tem a mesma proporção nos dois', 'o ombro do desenho', (x + 126, (Y[0] + Y[1]) / 2 + 8), f'M{x-g} {f1(Y[1])}H{x+g}C{x+g} {f1(Y[1]+24)} {x+w} {f1(Y[0]-34)} {x+w} {f1(Y[0])}H{x-w}C{x-w} {f1(Y[0]-34)} {x-g} {f1(Y[1]+24)} {x-g} {f1(Y[1])}Z', (x + 32, (Y[0] + Y[1]) / 2 + 8)), r3=('O corpo tem a mesma proporção nos dois', 'o corpo do desenho', (x + 112, 555), f'M{x-w} {f1(Y[0])}H{x+w}V{b}H{x-w}Z', (x + w - 8, 555)), r4=('O rótulo tem a mesma proporção nos dois', 'o rótulo do desenho', (x, b - 2.6 * U * .52), f'M{x-w} {f1(b-2.6*U*.72)}H{x+w}V{f1(b-2.6*U*.32)}H{x-w}Z'))
visada()

# 18 · completar: a metade que falta num jarro
def metade():
    W, H = 940, 690; R0 = [(34, 0), (40, 14), (27, 44), (25, 70), (58, 112), (76, 158), (66, 206), (40, 238), (48, 254)]; esc = 1.05
    def lado(P, x, y, d, fecha=True, fill='#FFD9A8'):
        Q = [(x + d * r * esc, y + h * esc) for r, h in P]; c = f'M{x} {y}L{f1(Q[0][0])} {f1(Q[0][1])}'
        for i in range(len(Q) - 1): a, b, e, f = Q[max(0, i - 1)], Q[i], Q[i + 1], Q[min(len(Q) - 1, i + 2)]; c += f'C{f1(b[0]+(e[0]-a[0])/6)} {f1(b[1]+(e[1]-a[1])/6)} {f1(e[0]-(f[0]-b[0])/6)} {f1(e[1]-(f[1]-b[1])/6)} {f1(e[0])} {f1(e[1])}'
        return d_(c + f'L{x} {f1(y+254*esc)}Z', fill, T, 5)
    m = lambda f: [f(r, h) for r, h in R0]; V = [m(lambda r, h: (r * (.72 if 100 < h < 230 else 1), h)), m(lambda r, h: (r, h)), m(lambda r, h: (r + (26 if h > 230 else 0), h)), m(lambda r, h: ({112: 27, 158: 50, 206: 84}.get(h, r), h))]
    N = ['A barriga é mais estreita do que a da outra metade', 'Tem as mesmas larguras, à mesma altura', 'A base é mais larga do que a da outra metade', 'A barriga começa mais abaixo do que na outra metade']; X = [118, 353, 588, 823]; ex = lambda x, y: lin([(x, y - 18), (x, y + 254 * esc + 18)], AZ, 3.5, e=TR)
    b = lado(R0, 470, 38, -1) + ex(470, 38) + ''.join(ret(x - 106, 356, 212, 322, FUN, rx=18) + lado(P, x - 36, 388, 1) + ex(x - 36, 388) for x, P in zip(X, V)); grava('des-metade', W, H, b); grava('des-metade-ok', W, 340, lado(R0, 470, 38, -1) + lado(R0, 470, 38, 1) + ex(470, 38) + ''.join(aux([(470 - r * esc, 38 + h * esc), (470 + r * esc, 38 + h * esc)], CO, 3.5) for r, h in (R0[0], R0[2], R0[5], R0[7])))
    zonas('des-metade', **{'r%d' % (i + 1): (N[i], ['a primeira', 'a segunda', 'a terceira', 'a quarta'][i] + ' metade, a contar da esquerda', (x + 60, 404), caixa_z(x - 106, 356, 212, 322, 1)) for i, x in enumerate(X)})
metade()

# 19 · perspetiva atmosférica
def cristas(W, H, n, y0, y1, sem=0):
    L = []
    for i in range(n): y = y0 + (y1 - y0) * i / (n - 1); a = H * (.052 + .016 * i); L.append([(x, y + a * (math.sin(x / W * (7.5 - i) + i * 2.1 + sem) * .6 + math.sin(x / W * (17 - 2 * i) + i * 1.3) * .28)) for x in range(0, W + 1, W // 44)])
    return L
def serra(cores, W=440, H=400, sem=0): return ret(0, 0, W, H, '#EDF3FF') + ''.join(pol(P + [(W, H), (0, H)], c, 'none', 0) for P, c in zip(cristas(W, H, 4, 130, 330, sem), cores))
TOM = ['#C3D3F3', '#8EA6DC', '#5066AE', '#1E2A63']
quatro('des-serra', [lambda c: serra(TOM[::-1]), lambda c: serra([TOM[1]] * 1 + [TOM[3], TOM[0], TOM[2]]), lambda c: serra(TOM), lambda c: serra([TOM[2]] * 4) + ''.join(lin(P, TOM[0], 3) for P in cristas(440, 400, 4, 130, 330))], ['Os montes de trás são os mais escuros: vêm para a frente', 'Os tons estão sem ordem', 'Do mais escuro, à frente, para o mais claro, atrás', 'Todos os montes têm o mesmo tom'], ok=False, alt=400)
def planos():
    W, H = 900, 640; C = ['#DCE7FB', '#B9CAEF', '#8CA3DB', '#5A71B6', '#26346F']; P = cristas(W, H, 5, 190, 560, 1.2); mau = 1
    for ok in (False, True): b = ret(0, 0, W, H, '#F2F7FF') + cir(720, 80, 34, SO, 'none', 0) + ''.join(pol(q + [(W, H), (0, H)], (C[3] if i == mau and not ok else C[i]), 'none', 0) for i, q in enumerate(P)); grava('des-planos' + ('-ok' if ok else ''), W, H, b)
    Z = {}; xs = [120, 300, 470, 640, 800]
    for i, q in enumerate(P): prox = P[i + 1] if i < 4 else [(0, H), (W, H)]; at = lambda L, x: min(L, key=lambda t: abs(t[0] - x))[1]; x = max(range(60, 860, 20), key=lambda x: (at(prox, x) if i < 4 else H) - at(q, x) - (400 if any(abs(x - v[2][0]) < 100 and abs((at(prox, x) if i < 4 else H) + at(q, x) - 2 * v[2][1]) < 190 for v in Z.values()) else 0)); Z['r%d' % (i + 1)] = (('Está escuro demais para a distância a que está' if i == mau else 'O tom está certo para a distância'), ['o plano mais afastado', 'o segundo plano, a contar do fundo', 'o plano do meio', 'o segundo plano, a contar da frente', 'o plano mais próximo'][i], (x, ((at(prox, x) if i < 4 else H) + at(q, x)) / 2), pt(q + prox[::-1]) + 'Z')
    zonas('des-planos', **Z)
planos()

# 20 · rolos iguais que apontam em direções diferentes (escorço)
from shapely.geometry import MultiPoint, Polygon
def rolo(ang):
    def g(certo):
        o = Olho(220, 210, 700, 0); a = math.radians(ang); d = (math.cos(a), -math.sin(a)); R, C, D = .5, 2.5, 6.2; u = (-d[1], d[0]); circ = lambda t: [o(d[0] * t + u[0] * R * math.cos(q), R * math.sin(q) - .0, D + d[1] * t + u[1] * R * math.cos(q)) for q in [i * math.pi / 40 for i in range(80)]]
        f, t = circ(C / 2), circ(-C / 2); h = list(MultiPoint(f + t).convex_hull.exterior.coords)[:-1]; cx = sum(p[0] for p in h) / len(h); mv = lambda L: [(p[0] + 220 - (min(q[0] for q in h) + max(q[0] for q in h)) / 2, p[1]) for p in L]; return pol(mv(h), '#FFD9A8') + pol(mv(f), '#FFF3E0')
    return g
quatro('des-rolos', [rolo(38), rolo(80), rolo(8), rolo(60)], ['Está inclinado: ainda se vê muito do comprimento', 'Aponta quase para ti: a elipse abriu e o comprimento encurtou', 'Está quase de lado: a elipse é estreita e vê-se o comprimento todo', 'Aponta em parte para ti'], ok=False, alt=420)

# 21 · esquemas de harmonia no círculo das cores
RODA = ['#F7D21E', '#F9A61C', '#F47B20', '#EF4A23', '#D9202E', '#B0247B', '#6E2F91', '#3E3F9E', '#1F6FC0', '#179BB0', '#2AA35A', '#9CC53B']
def roda(sel, giro=0):
    def g(certo):
        cx, cy, R, r = 220, 220, 178, 92; b = ''; S_ = [(s + giro) % 12 for s in sel]; P = lambda q, i: (cx + q * math.sin(math.radians(30 * i)), cy - q * math.cos(math.radians(30 * i)))
        for i in range(12): a, c, d, e = P(R, i - .5), P(R, i + .5), P(r, i + .5), P(r, i - .5); b += d_(f'M{f1(a[0])} {f1(a[1])}A{R} {R} 0 0 1 {f1(c[0])} {f1(c[1])}L{f1(d[0])} {f1(d[1])}A{r} {r} 0 0 0 {f1(e[0])} {f1(e[1])}Z', RODA[i] if i in S_ else CZ[1], T if i in S_ else CZ[3], 5 if i in S_ else 3)
        q = [P(74, i) for i in S_]; return b + (pol(q, 'none', T, 5) if len(q) > 2 and sel != [0, 1, 2] else lin(q, T, 5)) + ''.join(cir(*x, 9, T, 'none', 0) for x in q)
    return g
quatro('des-harmonias', [roda([0, 4, 8], 0), roda([0, 1, 2], 8), roda([0, 5, 7], 2), roda([0, 6], 4)], ['Tríade: três cores à mesma distância', 'Análogas: três cores vizinhas', 'Complementares divididas: uma cor e as duas vizinhas da oposta', 'Complementares: duas cores opostas'], ok=False)

# 22 · leis da Gestalt
def gestalt(q):
    def g(certo):
        b = ''
        if q == 'prox':
            for k, x in enumerate((95, 220, 345)): b += ''.join(cir(x + dx, 100 + 40 * i * 1.5, 13, T, 'none', 0) for dx in (-19, 19) for i in range(5))
        if q == 'seme':
            for i in range(5):
                for j in range(5): x, y = 92 + j * 64, 92 + i * 64; b += cir(x, y, 16, AZ, 'none', 0) if i % 2 else ret(x - 15, y - 15, 30, 30, CO)
        if q == 'cont': b += ''.join(cir(50 + i * 26, 330 - 200 * math.sin(i / 13 * math.pi * .95), 10, T, 'none', 0) for i in range(14)) + ''.join(cir(50 + i * 26, 105 + i * 18, 10, T, 'none', 0) for i in range(14))
        if q == 'fecho':
            V = [(220, 95), (95, 325), (345, 325)]; R = 56
            for i, v in enumerate(V): A = [math.atan2(w[1] - v[1], w[0] - v[0]) for w in V if w != v]; a, c = sorted(A); a, c = (a, c) if c - a < math.pi else (c, a + 2 * math.pi); b += d_(f'M{v[0]} {v[1]}L{f1(v[0]+R*math.cos(c))} {f1(v[1]+R*math.sin(c))}A{R} {R} 0 1 1 {f1(v[0]+R*math.cos(a))} {f1(v[1]+R*math.sin(a))}Z', T, 'none', 0)
        return b
    return g
quatro('des-gestalt', [gestalt('seme'), gestalt('fecho'), gestalt('cont'), gestalt('prox')], ['Semelhança: juntas as formas iguais', 'Fecho: completas o triângulo que não está desenhado', 'Continuidade: segues as duas linhas que se cruzam', 'Proximidade: juntas os pontos que estão perto'], ok=False)

# 23 · uma tangência numa natureza-morta
def pera(x, y, h, c='#B8D86B'): w = h * .36; return d_(f'M{x} {y}C{f1(x-w*1.5)} {f1(y)} {f1(x-w*1.2)} {f1(y-h*.52)} {f1(x-w*.52)} {f1(y-h*.66)}C{f1(x-w*.42)} {f1(y-h*.98)} {f1(x+w*.42)} {f1(y-h*.98)} {f1(x+w*.52)} {f1(y-h*.66)}C{f1(x+w*1.2)} {f1(y-h*.52)} {f1(x+w*1.5)} {f1(y)} {x} {y}Z', c, T, 5) + d_(f'M{x} {f1(y-h*.9)}q4 -16 16 -22', 'none', T, 6)
def natureza():
    W, H = 900, 640; pei = 236
    def des(topo):
        base = 536; U = 112; alt_ = base - topo; k = alt_ / U; g, Y = garrafa(355, base, U, cp=k * .56, om=k * .13, gg=k * .31 - 4 / U, gar=.34)
        b = ret(0, 0, W, 448, '#E6ECFF') + ret(440, 40, 340, pei - 40, '#BBDDFF', T, 5) + lin([(610, 40), (610, pei)], T, 5) + ret(0, 448, W, 192, '#E8C79B') + lin([(0, 448), (W, 448)], T, 5) + lin([(60, pei), (840, pei)], T, 5)
        b += d_('M500 560H640L664 392Q666 372 648 372H492Q474 372 476 392Z', '#F08C6C', T, 5) + eli(570, 374, 88, 15, '#C96347', T, 5) + g + pera(455, 590, 130); return b
    grava('des-tangencia', W, H, des(pei)); grava('des-tangencia-ok', W, H, des(178) + aux([(300, pei), (410, pei)], CO, 6)); C = lambda x, y, r: f'M{x-r} {y}A{r} {r} 0 1 0 {x+r} {y}A{r} {r} 0 1 0 {x-r} {y}Z'
    zonas('des-tangencia', r1=('A boca da garrafa toca mesmo na linha do peitoril: parecem estar à mesma distância', 'onde acaba a garrafa, em cima', (240, 170), C(355, pei, 40), (338, 226)), r2=('A pera tapa parte da garrafa: percebe-se o que está à frente', 'onde a pera encontra a garrafa', (250, 590), C(412, 545, 40), (400, 552)), r3=('A pera tapa parte do vaso: percebe-se o que está à frente', 'onde a pera encontra o vaso', (600, 588), C(500, 545, 38), (512, 555)), r4=('A linha da mesa passa por trás da garrafa', 'onde a linha da mesa encontra a garrafa', (200, 400), C(299, 448, 36), (290, 440)), r5=('O vaso fica todo abaixo do peitoril, com espaço', 'entre o vaso e o peitoril da janela', (760, 340), C(620, 340, 40), (650, 340)))
natureza()

# 24 · o olho cortado ao meio
def olho():
    W, H = 900, 600; cx, cy, R = 470, 300, 220; P = lambda a, r=R: (cx + r * math.cos(math.radians(a)), cy - r * math.sin(math.radians(a))); arc = lambda a0, a1, r: [P(a0 + (a1 - a0) * i / 60, r) for i in range(61)]
    b = pol([(cx + 190, cy + 62), (cx + 330, cy + 112), (cx + 330, cy + 184), (cx + 176, cy + 132)], '#FFD27A', T, 5) + cir(cx, cy, R, '#FFFFFF', T, 5) + d_(f'M{f1(P(146)[0])} {f1(P(146)[1])}C{cx-300} {cy-88} {cx-300} {cy+88} {f1(P(-146)[0])} {f1(P(-146)[1])}', '#CFE8FF', T, 5) + cir(cx, cy, R - 20, '#EAF6FF', 'none', 0)
    ret_ = pol(arc(-112, 112, R - 10) + arc(112, -112, R - 32), '#FF9A84', T, 4); iris = ''.join(pol([(cx - 176, cy + s * 122), (cx - 160, cy + s * 122), (cx - 152, cy + s * 40), (cx - 172, cy + s * 40)], '#7B5BE0', T, 4) for s in (-1, 1)); lente = eli(cx - 118, cy, 38, 82, '#BFE3FF', T, 5)
    fo = P(0, R - 24); nv = P(-19, R - 18); b += ret_ + eli(*nv, 13, 26, '#FFD27A', T, 4, 19) + d_(f'M{f1(fo[0]+6)} {cy-20}Q{f1(fo[0]-18)} {cy} {f1(fo[0]+6)} {cy+20}', '#B93464', T, 4) + iris + lente; grava('des-olho', W, H, b); C = lambda x, y, r: f'M{f1(x-r)} {f1(y)}A{r} {r} 0 1 0 {f1(x+r)} {f1(y)}A{r} {r} 0 1 0 {f1(x-r)} {f1(y)}Z'
    zonas('des-olho', co=('Córnea', 'a película curva e transparente, à frente', (110, 200), f'M{f1(P(146)[0])} {f1(P(146)[1])}C{cx-300} {cy-88} {cx-300} {cy+88} {f1(P(-146)[0])} {f1(P(-146)[1])}L{cx-186} {cy+100}Q{cx-214} {cy} {cx-186} {cy-100}Z', (cx - 246, cy - 34)), ir=('Íris', 'a peça que abre e fecha, à frente da peça oval', (150, 510), pt([(cx - 180, cy - 126), (cx - 154, cy - 126), (cx - 146, cy - 36), (cx - 178, cy - 36)]) + 'Z' + pt([(cx - 180, cy + 126), (cx - 154, cy + 126), (cx - 146, cy + 36), (cx - 178, cy + 36)]) + 'Z', (cx - 164, cy + 96)), cr=('Cristalino', 'a peça oval, por trás da abertura', (430, 300), f'M{cx-156} {cy}A38 82 0 1 0 {cx-80} {cy}A38 82 0 1 0 {cx-156} {cy}Z', (cx - 100, cy)), re=('Retina, longe do centro', 'a camada do fundo, em cima', (640, 60), pt(arc(28, 110, R - 8) + arc(110, 28, R - 34)) + 'Z', P(62, R - 20)), fo=('Fóvea', 'a cova pequena, no centro do fundo', (800, 250), C(fo[0], cy, 27), (fo[0], cy)), pc=('Ponto cego', 'onde o nervo sai do olho', (560, 470), C(*nv, 31), nv))
olho()

# 25 · a espessura da linha
def contornada(W_):
    def g(certo):
        N = 240; Q = []
        for i in range(N): t = 2 * math.pi * i / N; r = 118 * (1 + .10 * math.cos(2 * t) - .07 * math.sin(t) + .05 * math.cos(3 * t - math.pi / 2)); Q.append((220 + r * math.cos(t), 238 - r * math.sin(t) * .98))
        Fo, De = [], []
        for i in range(N): a, c = Q[i - 1], Q[(i + 1) % N]; nx, ny = (a[1] - c[1]), -(a[0] - c[0]); l = math.hypot(nx, ny) or 1; nx, ny = -nx / l, -ny / l; w = W_(nx, ny, 2 * math.pi * i / N) / 2; Fo.append((Q[i][0] + nx * w, Q[i][1] + ny * w)); De.append((Q[i][0] - nx * w, Q[i][1] - ny * w))
        return pol(Q, '#FFE3DA', 'none', 0) + f'<path d="{pt(Fo)}Z{pt(De)}Z" fill="{T}" fill-rule="evenodd"/>' + d_('M220 128Q216 92 246 70', 'none', T, 10) + d_('M182 138Q220 158 258 136', 'none', T, 6) + cir(122, 48, 17, SO, T, 4)
    return g
LZ = (-.62, -.78); esc_ = lambda nx, ny: nx * LZ[0] + ny * LZ[1]
quatro('des-linha', [contornada(lambda x, y, t: 4 + 13 * max(0, esc_(x, y)) ** 1.1), contornada(lambda x, y, t: 7), contornada(lambda x, y, t: 4 + 13 * max(0, -esc_(x, y)) ** 1.1), contornada(lambda x, y, t: 9 + 7 * math.sin(t * 9))], ['Engrossa do lado da sombra e junto ao apoio', 'Tem sempre a mesma espessura', 'Engrossa do lado da luz', 'Engrossa e afina ao acaso'], ok=False)

# 26 · latas deitadas
def lata(erro):
    def g(certo):
        o = Olho(220, -20, 640, 2.0); a = math.radians(52); d = (math.cos(a), math.sin(a)); u = (-d[1], d[0]); R, C, X0, D = .55, 1.75, -.42, 5.0
        circ = lambda t: [o(X0 + d[0] * t + u[0] * R * math.cos(q), R + R * math.sin(q), D + d[1] * t + u[1] * R * math.cos(q)) for q in [i * math.pi / 60 for i in range(120)]]
        f, t = circ(0), circ(C); ce = lambda L: (sum(p[0] for p in L) / len(L), sum(p[1] for p in L) / len(L)); cf, ct = ce(f), ce(t); k = (max(p[1] for p in t) - min(p[1] for p in t)) / (max(p[1] for p in f) - min(p[1] for p in f))
        (mx, my), (w, h), an = cv2.fitEllipse(np.array(f, np.float32)); A, B = max(w, h) / 2, min(w, h) / 2; ax = math.degrees(math.atan2(ct[1] - cf[1], ct[0] - cf[0]))
        el = lambda c, s, A, B, r: [(c[0] + s * (A * math.cos(q) * math.cos(r) - B * math.sin(q) * math.sin(r)), c[1] + s * (A * math.cos(q) * math.sin(r) + B * math.sin(q) * math.cos(r))) for q in [i * math.pi / 60 for i in range(120)]]
        if erro == 'pe': f, t = el(cf, 1, A, B * .8, math.radians(8)), el(ct, k, A, B * .8, math.radians(8))
        if erro == 'roda': r = math.radians(ax + 42); f, t = el(cf, 1, A, B, r), el(ct, k, A, B, r)
        if erro == 'bico':
            r = math.radians(ax + 90); lente_ = lambda c, s: [(c[0] + s * (u_ * math.cos(r) - v * math.sin(r)), c[1] + s * (u_ * math.sin(r) + v * math.cos(r))) for u_, v in [(-A + 2 * A * i / 30, B * (1 - ((i - 15) / 15) ** 2)) for i in range(31)] + [(A - 2 * A * i / 30, -B * (1 - ((i - 15) / 15) ** 2)) for i in range(1, 30)]]; f, t = lente_(cf, 1), lente_(ct, k)
        h_ = list(MultiPoint(f + t).convex_hull.exterior.coords)[:-1]; b = pol(h_, '#A9DCCB') + pol(f, PAP)
        if certo: v = (math.cos(math.radians(ax)), math.sin(math.radians(ax))); b += aux([(cf[0] - v[0] * 90, cf[1] - v[1] * 90), (ct[0] + v[0] * 60, ct[1] + v[1] * 60)], AZ, 4) + (lambda e: aux([(e[0][0] - math.sin(math.radians(e[2])) * e[1][1] / 2, e[0][1] + math.cos(math.radians(e[2])) * e[1][1] / 2), (e[0][0] + math.sin(math.radians(e[2])) * e[1][1] / 2, e[0][1] - math.cos(math.radians(e[2])) * e[1][1] / 2)], CO, 5) if e[1][0] < e[1][1] else '')(cv2.fitEllipse(np.array(f, np.float32)))
        return ret(0, 96, 440, 330, CZ[1]) + grupo(0, 82, b)
    return g
quatro('des-latas', [lata('roda'), lata('bico'), lata('pe'), lata('')], ['As elipses estão torcidas em relação ao eixo da lata', 'As elipses acabam em bico', 'As elipses estão deitadas, como se a lata estivesse de pé', 'O eixo menor de cada elipse segue o eixo da lata'], alt=420)

if __name__ == '__main__':
    A = json.load(open(J, encoding='utf8')) if os.path.exists(J) else {}; A = {k: v for k, v in A.items() if not k.startswith('des-')}; A.update(ZON); json.dump(A, open(J, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    print(len(FEITOS), 'desenhos,', len(ZON), 'com zonas,', sum(os.path.getsize(S + f + '.svg') for f in FEITOS) // 1024, 'KB')
