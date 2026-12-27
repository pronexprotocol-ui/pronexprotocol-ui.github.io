# PRONEX · um cérebro a sério: dois hemisférios com circunvoluções, a fissura entre eles, o sulco lateral, o lobo temporal, o cerebelo com as suas lâminas e o tronco. Balança devagar, em ciclo.
from detalhe import *
import numpy as np
ALTO = .86
def esfera(n):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1); bm.verts.ensure_lookup_table(); V = np.array([v.co[:] for v in bm.verts]); Fa = [[v.index for v in f.verts] for f in bm.faces]; bm.free(); return V, Fa
def raio(D, c, e):
    """de dentro para fora, a que distância a direção D sai do elipsoide de centro c e semieixos e"""
    a = D / e; b = np.array(c) / e; A = (a * a).sum(1); B = -2 * (a * b).sum(1); C = (b * b).sum() - 1; d = B * B - 4 * A * C; return np.where(d > 0, (-B + np.sqrt(np.maximum(d, 0))) / (2 * A), 0)
def liso_max(a, b, k): h = np.clip(.5 + .5 * (a - b) / k, 0, 1); return b + (a - b) * h + k * h * (1 - h)
def ondas(P, k, n, sem, larg=.16):
    """linhas que serpenteiam sempre com a mesma distância entre si: a distância de cada ponto à linha mais próxima"""
    q = np.random.default_rng(sem); d = q.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); K = d * k * q.uniform(1 - larg, 1 + larg, (n, 1)); f = q.uniform(0, 6.283, n); A = P @ K.T + f; v = np.cos(A).sum(1); g = -(np.sin(A) @ K); gt = np.linalg.norm(g, axis=1); return np.abs(v) / np.maximum(gt, .35 * np.median(gt))
def a_linha(P, L):
    m = np.full(len(P), 9.)
    for a, b in zip(L, L[1:]): a, b = np.array(a, float), np.array(b, float); u = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); m = np.minimum(m, np.linalg.norm(P - a - u[:, None] * (b - a), axis=1))
    return m
def tecido(claro, fundo):
    m = bpy.data.materials.new('tecido' + claro); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; a = n.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'sulco'; r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = cor(claro); r.color_ramp.elements[1].color = cor(fundo); r.color_ramp.elements[0].position = .12; r.color_ramp.elements[1].position = .95
    n.links.new(a.outputs['Fac'], r.inputs['Fac']); n.links.new(r.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .36; b.inputs['Coat Weight'].default_value = .35; b.inputs['Coat Roughness'].default_value = .16; return m
def malha(V, Fa, sulco, m):
    me = bpy.data.meshes.new('c'); me.from_pydata(V.tolist(), [], Fa); a = me.attributes.new('sulco', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.clip(sulco, 0, 1).astype(np.float32)); o = bpy.data.objects.new('c', me); bpy.context.collection.objects.link(o); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); return o
def cenario(qual, camara, mira):
    limpa(); O = []; S0, Fa = esfera(int(os.environ.get('SUB', 7))); rosa, cbl = tecido('#FF93A8', '#B93464'), tecido('#FF8295', '#A92C58')
    for s in (-1, 1):
        D = S0.copy(); D[:, 1] = np.abs(D[:, 1]) * 1.0; r = raio(D, (0, .05, 0), np.array([1.3, .93, .95])); lob = raio(D, (.42, .5, -.42), np.array([.78, .36, .36])); r = liso_max(r * (1 - .16 * np.clip(-D[:, 2] - .25, 0, 1)), lob, .09)
        P = D * r[:, None]; P[:, 1] = np.where(S0[:, 1] < 0, .035, .035 + P[:, 1]); P[:, 0] *= 1 - .07 * np.clip(P[:, 0], 0, 2) * np.clip(P[:, 1], 0, 1)
        dist = ondas(P * [1, 1.05, 1] + .06 * np.sin(P[:, [1, 2, 0]] * 5.1), 11.2, 70, 11 + s); lat = a_linha(P, [(1.0, .5, -.28), (.62, .86, -.16), (.1, .95, -.02), (-.35, .9, .14)]); cen_ = a_linha(P, [(.02, .1, .96), (.06, .5, .84), (.16, .86, .42), (.2, .95, .1)]); mid = P[:, 1] - .035
        g = .092 * np.exp(-(dist / .034) ** 1.7) + .05 * np.exp(-(dist / .075) ** 2); g = np.maximum(g, .16 * np.exp(-(lat / .045) ** 2)); g = np.maximum(g, .12 * np.exp(-(cen_ / .04) ** 2)); g += .1 * np.exp(-(mid / .07) ** 2) * (np.abs(D[:, 2]) > .05)
        n = D / np.array([1.3, .93, .95]) ** 2; n /= np.linalg.norm(n, axis=1, keepdims=True); P = P - n * g[:, None]; P[:, 1] *= s; F2 = Fa if s > 0 else [f[::-1] for f in Fa]; O.append(malha(P, F2, g / .125, rosa))
        E = S0 * [.52, .44, .34]; E[:, 2] += .05 * np.cos(E[:, 0] * 3); v = E[:, 2] * 1.0 + .10 * np.abs(E[:, 1]) + .16 * E[:, 0] + .012 * np.sin(E[:, 0] * 17); fo = np.abs(np.sin(v * 46)) ; gg = .034 * (1 - fo) ** 1.6; ne = S0 / [.52, .44, .34]; ne /= np.linalg.norm(ne, axis=1, keepdims=True); E = E - ne * gg[:, None] + [-.86, s * .36, -.66]; O.append(malha(E, Fa, gg / .036, cbl))
    O += [tubo('#FFB3A6', [(-.22, 0, -.45), (-.32, 0, -.78), (-.46, 0, -1.06), (-.5, 0, -1.36)], .2, raios=[1.25, 1.2, .84, .74], suave=True)] + [toro('#F28E86', .222 - i * .008, .017, (-.3 - i * .035, 0, -.74 - i * .085), rot=(68, 0, 90)) for i in range(4)]
    raiz = bpy.data.objects.new('raiz', None); bpy.context.collection.objects.link(raiz)
    for o in list(bpy.data.objects):
        if o.parent is None and o is not raiz and o.type in ('MESH', 'EMPTY'): o.parent = raiz
    cam = camara(12, .26, (-.02, 0, -.2), 128)
    def q(t, i, n): a = 2 * math.pi * i / n; raiz.rotation_euler = (R(2.5 * math.sin(a * 2)), R(-6), R(-24 + 24 * math.sin(a))); raiz.location = (0, 0, .03 * math.sin(a * 2))
    return q
