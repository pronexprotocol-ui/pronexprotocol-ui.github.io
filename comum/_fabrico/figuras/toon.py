# PRONEX · de 3D para desenho 2D: cor lisa em três tons, sombra recortada, traço a tinta e luz de contorno, no estilo dos desenhos do Kaizer.
from detalhe import *
import numpy as np, cv2, OpenEXR, Imath
def _le(f):
    r = {}
    with OpenEXR.File(f, separate_channels=True) as e:
        for p in e.parts:
            n = p.header.get('name', '') or ''
            for c, ch in p.channels.items(): r[c if '.' in c and c.count('.') > 1 else n + '.' + c] = np.array(ch.pixels, np.float32)
    return r
def _passe(C, nome, cs): 
    r = []
    for c in cs: k = [x for x in C if x.endswith(nome + '.' + c)]; r.append(C[k[0]])
    return np.stack(r, -1)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def srgb(x): x = np.clip(x, 0, 1); return np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - .055)
def fino(*L):
    """peças finas (linhas de texto, vapor, malha): desenham-se só com a sua cor, sem traço à volta"""
    P = list(L)
    while P:
        o = P.pop()
        if isinstance(o, (list, tuple)): P += o
        elif o: o['fino'] = 1
        if hasattr(o, 'children'): P += list(o.children)
    return L[0] if len(L) == 1 else L
def peca(n, *L):
    """várias peças que contam como uma só: sem traço entre elas"""
    P = list(L)
    while P:
        o = P.pop()
        if isinstance(o, (list, tuple)): P += o
        elif o: o['peca'] = 900 + n
    return L[0] if len(L) == 1 else L
def toon(nome, px=560, S=1500, yaw=-20, alt=.2, zoom=1.0, sol=(-3.2, -4.2, 5.2), sai='mat2d', traco=1.0, rim=('#FF9AD5', .85), fundo=None):
    enquadra(yaw=yaw, alt=alt, zoom=zoom * .97); s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 10; s.cycles.use_denoising = False; s.cycles.max_bounces = 0; s.cycles.use_adaptive_sampling = False; s.render.resolution_x = s.render.resolution_y = S; s.render.resolution_percentage = 100; s.render.film_transparent = True
    w = s.world or bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = 3.14159; l.angle = .02; o = bpy.data.objects.new('sol', l); bpy.context.collection.objects.link(o); o.rotation_euler = (-Vector(sol)).to_track_quat('-Z', 'Y').to_euler()
    for i, q in enumerate([q for q in bpy.data.objects if q.type in ('MESH', 'CURVE', 'FONT', 'META')]): q.pass_index = 0 if q.get('fino') else int(q.get('peca') or i + 1)
    v = s.view_layers[0]; v.use_pass_diffuse_color = v.use_pass_diffuse_direct = v.use_pass_normal = v.use_pass_z = v.use_pass_object_index = True
    s.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'; s.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; s.render.image_settings.color_depth = '32'; f = f'/tmp/toon_{nome}.exr'; s.render.filepath = f; bpy.ops.render.render(write_still=True)
    C = _le(f); print(sorted(C)) if os.environ.get('VER') else None; os.remove(f); A = [C[c] for c in C if c.endswith('Combined.A')][0]; cor_ = _passe(C, 'Diffuse Color', 'RGB') if any('Diffuse Color' in c for c in C) else _passe(C, 'DiffCol', 'RGB'); luz = _passe(C, 'Diffuse Direct', 'RGB') if any('Diffuse Direct' in c for c in C) else _passe(C, 'DiffDir', 'RGB'); N = _passe(C, 'Normal', 'XYZ'); Z = [C[c] for c in C if '.Depth.' in c or c.endswith('Depth.Z') or c.endswith('.Z') and 'Normal' not in c][0]; I = [C[c] for c in C if 'IndexOB' in c or 'Object Index' in c][0]
    a = np.clip(A, 0, 1); base = srgb(cor_ / np.maximum(a, 1e-3)[..., None]); lz = luz.mean(-1); lz = cv2.GaussianBlur(lz, (0, 0), 1.6)
    n = N / np.maximum(1e-4, np.linalg.norm(N, axis=-1, keepdims=True)); cam = s.camera.matrix_world.to_3x3(); R3 = np.array(cam.transposed()); nc = n @ R3.T   # normais vistas da câmara
    L = np.array((R3 @ np.array(Vector(sol).normalized())))
    # três tons, com a sombra puxada para o azul-violeta
    t1 = ss(.30, .36, lz)[..., None]; t0 = ss(.05, .10, lz)[..., None]
    lum = base.mean(-1, keepdims=True); somb = base * np.array([.66, .62, .82]) + np.array([.0, .0, .035]); esc = base * np.array([.50, .46, .68]) + np.array([.0, .0, .05]); im = esc * (1 - t0) + somb * t0; im = im * (1 - t1) + base * t1
    H = L + np.array([0, 0, 1]); H = H / np.linalg.norm(H); sp = np.clip((nc * H).sum(-1), 0, 1); sp = cv2.GaussianBlur(sp.astype(np.float32), (0, 0), 1.4); br = ss(.972, .979, sp) * ss(.3, .4, lz); im = im + (1 - im) * (br * .62)[..., None]; cl = ss(.80, .815, sp) * ss(.3, .4, lz); im = im + (1 - im) * (cl * .13)[..., None]
    # contornos: silhueta (grosso), objetos (médio), arestas e pregas (fino)
    k = S / 1500 * traco; def_ = lambda e, r: cv2.dilate(e.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(r) | 1,) * 2))
    tem = (a > .5).astype(np.uint8); sem = ((np.round(I) < .5) & (tem > 0)); al = (tem & ~sem).astype(np.uint8); fora = cv2.morphologyEx(al, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))
    dif = lambda X: np.maximum(np.abs(X - np.roll(X, 1, 0)), np.abs(X - np.roll(X, 1, 1)))
    Zc = np.where(al > 0, np.minimum(Z, 1e3), 0); ob = (dif(np.round(I)) > .5) & (al > 0); zz = dif(Zc); obz = ob & (zz > .012); dz = (zz > .055) & (al > 0)
    nd = np.maximum(1 - (nc * np.roll(nc, 2, 0)).sum(-1), 1 - (nc * np.roll(nc, 2, 1)).sum(-1)); cr = (nd > .24) & (al > 0)
    m = np.maximum.reduce([def_(fora, 13 * k).astype(np.float32), def_((obz | dz) & (al > 0), 8 * k).astype(np.float32), def_(ob, 5 * k).astype(np.float32) * .92, def_(cr, 3.4 * k).astype(np.float32) * .8]); m = cv2.GaussianBlur(m, (0, 0), 2.2 * k); m = ss(.34, .66, m)
    m = m * (1 - cv2.GaussianBlur((sem & (a > .5)).astype(np.float32), (0, 0), .8 * k + .3))
    # luz de contorno do lado direito, por dentro do traço
    ld = ss(.5, .62, nc[..., 0] * .9 + (1 - np.clip(nc[..., 2], 0, 1)) * .35) * ss(.62, .3, nc[..., 2]) * (al > 0); ri = np.array([int(rim[0][i:i + 2], 16) / 255 for i in (1, 3, 5)]); im = im * (1 - (ld * rim[1])[..., None]) + (im * .35 + ri * .65) * (ld * rim[1])[..., None]
    tinta = np.array([9, 12, 38]) / 255; im = im * (1 - m[..., None]) + tinta * m[..., None]
    al2 = ss(.34, .66, cv2.GaussianBlur(np.maximum(def_(al, 9 * k).astype(np.float32), 0), (0, 0), 2.0 * k)); im = np.where((al2 > .02)[..., None] & (tem == 0)[..., None], tinta, im); al2 = np.maximum(al2, a)
    out = np.dstack([(np.clip(im, 0, 1) * 255)[..., ::-1], al2 * 255]).astype(np.uint8); os.makedirs(sai, exist_ok=True); cv2.imwrite(f'{sai}/{nome}.png', out); return out
