# A cena do início (9.2): um comando de jogos, peça a peça, que se monta e fica a ser o produto de uma página. Uma imagem por passo.
from detalhe import *
N = int(os.environ.get('N', 44)); PX = int(os.environ.get('PX', 960)); AM = int(os.environ.get('AM', 32)); so = [int(x) for x in sys.argv[1:] if x.isdigit()] or range(N)
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); L = lambda a, b, t: a + (b - a) * t
def mola(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return 0 if t == 0 else 1 if t == 1 else 2 ** (-9 * t) * math.sin((t * 7.2 - .75) * 2.0944) + 1
from shapely.geometry import Point, LineString
def corpo():
    f = forma(arred(3.0, 1.55, .62, 16)); 
    for s in (-1, 1): f = f.union(LineString([(s * 1.12, .1), (s * 1.42, -.75), (s * 1.5, -1.12)]).buffer(.42, 24))
    f = f.difference(forma(circ(1.0, 64, 0, -1.72))); return f.buffer(-.16, 16).buffer(.32, 16).buffer(-.16, 16)
C = corpo(); BT = ((.98, .46, 'sol', 'Y'), (.98, -.02, 'menta', 'A'), (.74, .22, 'azul', 'X'), (1.22, .22, 'coral', 'B'))
def comando(e):
    """e = afastamento das camadas (0 montado, 1 aberto)"""
    camadas = []
    furos = [Point(-.98, .22).buffer(.36, 24), Point(-.5, -.42).buffer(.36, 24), Point(.5, -.42).buffer(.36, 24)] + [Point(x, z).buffer(.17, 20) for x, z, _, _ in BT]
    fr = [chapa('branco', C, .34, loc=(0, -.17, 0), bis=.13), chapa('azul', C.intersection(forma(arred(.98, 3, .2))).buffer(-.07, 8), .06, loc=(0, -.335, .0), bis=.02)] + [disco('#28336F' if r > .2 else '#C5CEF2', r, .03, (x, -.345, z), bis=.008) for x, z, r in ((-.98, .22, .36), (-.5, -.42, .36), (.5, -.42, .36))] + [disco('#C5CEF2', .19, .03, (x, -.342, z), bis=.008) for x, z, _, _ in BT]
    for s in (-1, 1): g = LineString([(s * 1.28, -.55), (s * 1.44, -1.02)]).buffer(.26, 20); fr += [chapa('#DCE4FF', g, .05, loc=(0, -.335, 0), bis=.015)] + [tubo('cinza', [(s * 1.36 + dx, -.365, z), (s * 1.36 + dx + .1, -.365, z - .05)], .014) for dx in (-.16, -.02, .1) for z in (-.62, -.76, -.9)]
    fr += [anel('#C5CEF2', r + .05, r, .06, (x, -.345, z), bis=.015) for x, z, r in ((-.98, .22, .36), (-.5, -.42, .36), (.5, -.42, .36))] + [toro('#8FE3FF', .15, .03, (0, -.375, .42), luz=1.5), disco('noite', .12, .05, (0, -.37, .42), bis=.015), letra('branco', 'P', .16, .02, (0, -.4, .42), bis=.003)] + [chapa('noite', arred(.2, .09, .045), .05, loc=(s * .28, -.37, .12), bis=.015) for s in (-1, 1)]
    camadas.append((fr, -1.0))
    bt = []
    for x, z, c, t in BT: bt += [cil(c, .15, .3, (x, -.33, z), rot=(90, 0, 0), bis=.05), letra('branco' if c != 'sol' else 'noite', t, .17, .03, (x, -.485, z), bis=.004)]
    cr = forma(arred(.6, .2, .05)).union(forma(arred(.2, .6, .05))); bt += [chapa('noite', cr, .26, loc=(-.98, -.35, .22), bis=.05), disco('#28336F', .075, .28, (-.98, -.35, .22), bis=.02)] + [chapa('cinza', [(-.98 + a * .22 - .05 * b, .22 + b * .22 - .05 * a), (-.98 + a * .22 + .05 * b, .22 + b * .22 + .05 * a), (-.98 + a * .27, .22 + b * .27)], .03, loc=(0, -.485, 0), bis=.006) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    for x in (-.5, .5): bt += [cil('noite', .1, .4, (x, -.38, -.42), rot=(90, 0, 0), bis=.02), roda('noite', .27, .13, 34, .06, (x, -.6, -.42), bis=.04), anel('coral' if x > 0 else 'sol', .25, .2, .16, (x, -.6, -.42), bis=.02), disco('#28336F', .19, .13, (x, -.6, -.42), bis=.03)]
    camadas.append((bt, -2.15))
    pc = [chapa('menta', C.buffer(-.2, 12), .07, loc=(0, .06, 0), bis=.015)]; q = random.Random(9)
    pc += [caixa('noite', (.42, .09, .42), (0, .0, .0), bis=.015), letra('cinza', 'PX-1', .12, .02, (0, -.05, .0), bis=.002)] + [caixa('sol', (.03, .05, .07), (-.18 + i * .06, .0, s * .245), bis=.004) for i in range(7) for s in (-1, 1)] + [caixa('noite', (.22, .08, .14), (x, .0, z), bis=.01) for x, z in ((-.55, .5), (.52, .5), (0, .55))] + [cil(c, .055, .2, (x, -.05, z), rot=(90, 0, 0), bis=.015) for x, z, c in ((-.32, .3, 'azul'), (-.18, .32, 'azul'), (.3, -.02, 'coral'), (.36, .3, 'azul'))]
    pc += [tubo('#8FF0CB', [(a, .02, b) for a, b in P], .012) for P in (((-.21, .1), (-.45, .1), (-.6, .22), (-.78, .22)), ((-.21, 0), (-.4, 0), (-.62, .08), (-.78, .08)), ((.21, .1), (.4, .1), (.5, .22), (.6, .22)), ((.21, 0), (.42, 0), (.55, -.05), (.66, -.05)), ((-.1, -.24), (-.1, -.42), (-.24, -.42)), ((.1, -.24), (.1, -.42), (.24, -.42)))] + [anel('cinza', .2, .1, .08, (x, .0, z), bis=.015) for x, z in ((-.5, -.42), (.5, -.42))] + [disco('sol', .13, .05, (x, .01, z), bis=.01) for x, z, _, _ in BT]
    camadas.append((pc, .15))
    mo = []
    for s in (-1, 1): mo += [cil('cinza', .24, .3, (s * 1.36, .28, -.72), bis=.05), cil('coral', .2, .34, (s * 1.36, .28, -.72), bis=.04), cil('noite', .04, .5, (s * 1.36, .28, -.72), bis=.005), chapa('noite', forma(circ(.22, 32)).intersection(forma([(-1, 0), (1, 0), (1, 1), (-1, 1)])), .1, loc=(s * 1.36, .28, -.47), rot=(90, 0, 0), bis=.015), tubo('coral', [(s * 1.2, .25, -.55), (s * .9, .2, -.3), (s * .6, .14, -.15)], .018, suave=True), tubo('noite', [(s * 1.16, .28, -.6), (s * .85, .24, -.38), (s * .55, .16, -.22)], .018, suave=True)]
    mo += [chapa('azul', arred(1.1, .62, .1), .22, loc=(0, .3, .18), bis=.05), caixa('sol', (.12, .24, .64), (.4, .3, .18), bis=.02), letra('branco', '+  3,7 V', .15, .02, (-.12, .18, .18), bis=.002)]
    camadas.append((mo, .95))
    tr = [chapa('#2A43D6', C, .4, loc=(0, .42, 0), bis=.17)] + [caixa('#2A43D6', (.9, .44, .34), (s * .95, .3, .7), rot=(0, s * 8, 0), bis=.13) for s in (-1, 1)] + [caixa('noite', (.62, .3, .22), (s * .98, .62, .6), rot=(-20, s * 8, 0), bis=.08) for s in (-1, 1)] + [paraf((x, .2, z), .06) for x, z in ((-1.05, .35), (1.05, .35), (-.9, -.35), (.9, -.35))]
    camadas.append((tr, 1.9))
    return grupo([grupo(p, loc=(0, d * e, 0)) for p, d in camadas])
def monta(t):
    limpa(); solta = lambda: [o for o in bpy.data.objects if o.parent is None]
    ab = 1 - S(.05, .46, t); pg = S(.46, .62, t)
    g = comando(ab * .82); g.rotation_euler = (R(L(-8, 0, S(.1, .5, t))), 0, R(L(62, -4, S(0, .52, t)))); 
    k = L(1.0, .56, pg); g.scale = (k,) * 3; g.location = (L(0, 1.02, pg), L(0, -.62, pg), L(.06 * math.sin(t * 9) * ab, .22, pg)); X = []
    def pop(o, a, b, pai=None):
        u = S(a, b, t); m = u * (1 + .07 * math.sin(math.pi * min(1, u))); L_ = o if isinstance(o, list) else [o];  p = grupo(L_, loc=(0, 0, 0)); c = sum((Vector(q.location) for q in L_), Vector()) / len(L_)
        for q in L_: q.location = Vector(q.location) - c
        p.location = c; p.scale = (max(.001, m),) * 3
        for q in L_: q.hide_render = m < .01
        X.append(p)
    if t > .44:
        f = .1; pop([chapa('noite', arred(4.5, 3.05, .26), .24, loc=(0, f, 0), bis=.08), chapa('branco', arred(4.3, 2.55, .14), .08, loc=(0, f - .12, -.16), bis=.02)], .44, .62)
        y = f - .18; pop([bola(c, .075, (-2.02 + i * .22, f - .13, 1.31), esc=(1, .6, 1)) for i, c in enumerate(('coral', 'sol', 'menta'))], .52, .68); pop([chapa('#28336F', arred(2.4, .24, .12), .05, loc=(.1, f - .13, 1.31), bis=.015), bola('menta', .05, (-.96, f - .17, 1.31), esc=(1, .5, 1)), caixa('cinza', (1.0, .03, .05), (-.3, f - .16, 1.31), bis=.02)], .55, .7)
        pop([caixa('azul', (4.16, .06, .3), (0, y, .92), bis=.03)], .58, .72); pop([caixa('branco', (.34, .05, .06), (.35 + i * .5, y - .04, .92), bis=.02) for i in range(3)] + [bola('sol', .08, (-1.86, y - .04, .92), esc=(1, .5, 1))], .62, .76)
        pop([chapa('sol', arred(1.95, 1.62, .2), .1, loc=(1.0, y, -.08), bis=.03)], .52, .68)
        pop([caixa('noite', (1.6, .08, .22), (-1.1, y - .02, .42), bis=.07)], .64, .78); pop([caixa('noite', (1.1, .08, .22), (-1.35, y - .02, .1), bis=.07)], .67, .8); pop([caixa('cinza', (1.5, .06, .1), (-1.15, y - .01, -.2), bis=.035)], .7, .83); pop([caixa('cinza', (1.2, .06, .1), (-1.3, y - .01, -.38), bis=.035)], .72, .85)
        pop([chapa('coral', arred(1.0, .36, .18), .16, loc=(-1.4, y - .04, -.76), bis=.06), chapa('branco', redondo([(-.12, .06), (.12, .06), (.15, -.11), (-.15, -.11)], .02), .05, loc=(-1.6, y - .14, -.77), bis=.012), tubo('branco', [(-1.66, y - .14, -.71), (-1.65, y - .14, -.64), (-1.55, y - .14, -.64), (-1.54, y - .14, -.71)], .014), caixa('branco', (.42, .05, .07), (-1.22, y - .13, -.76), bis=.03)], .76, .9)
        for i, c in enumerate(('azul', 'menta', 'rosa')): pop([disco(c, .1, .1, (-.62 + i * .28, y - .02, -.76), bis=.03)], .78 + i * .02, .9 + i * .02)
        for i, c in enumerate(('ceu', 'rosa', 'menta')): pop([chapa(c, arred(1.28, .3, .08), .07, loc=(-1.42 + i * 1.42, y, -1.2), bis=.02)], .8 + i * .02, .94)
        if t > .84: m = mola(.86, .99, t); p = grupo(cursor('noite', (0, 0, 0), .5)); p.location = (L(.4, -1.12, S(.84, .96, t)), y - .5, L(-1.6, -.74, S(.84, .96, t))); X.append(p)
    raiz = bpy.data.objects.new('raiz', None); bpy.context.collection.objects.link(raiz)
    for o in solta():
        if o is not raiz and o.type in ('MESH', 'EMPTY'): o.parent = raiz
    raiz.rotation_euler = (0, 0, R(L(-26, -15, S(.4, .9, t))))
    cam = bpy.data.cameras.new('c'); cam.lens = 85; co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); bpy.context.scene.camera = co
    alt = L(.34, .14, S(.3, .7, t)); dv = Vector((0, -1, alt)).normalized(); d = L(14.2, 11.0, S(.05, .46, t)); d = L(d, 12.9, S(.36, .52, t)); co.location = dv * d + Vector((0, 0, L(-.18, 0, pg))); co.rotation_euler = (-dv).to_track_quat('-Z', 'Y').to_euler()
def publica():
    """os 44 fotogramas para comum/cena/g/ (computador) e os pares para comum/cena/p/ (telemóvel)"""
    from PIL import Image; import glob; D = os.path.join(AQUI, '../../cena')
    for i, f in enumerate(sorted(glob.glob('cena/*.png'))):
        a = Image.open(f).convert('RGBA'); a.save(f'{D}/g/{i:02d}.webp', quality=80, method=6, alpha_quality=88)
        if i % 2 == 0: a.resize((600, 504), Image.LANCZOS).save(f'{D}/p/{i:02d}.webp', quality=78, method=6, alpha_quality=86)
if __name__ == '__main__' and 'publica' in sys.argv: publica()
elif __name__ == '__main__':
    P = os.environ.get('PASTA', 'cena'); os.makedirs(P, exist_ok=True)
    for i in so: monta(i / (N - 1)); estudio(PX, AM); s = bpy.context.scene; s.render.resolution_y = int(PX * .84); s.render.filepath = f'{AQUI}/{P}/{i:03d}.png'; bpy.ops.render.render(write_still=True); print('quadro', i, flush=True)
