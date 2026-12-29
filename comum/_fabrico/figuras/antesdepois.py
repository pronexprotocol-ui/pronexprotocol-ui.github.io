# PRONEX · imagens de Modelação 3D com o antes e o depois, e de quatro resultados para escolher (9.10)
# Cada imagem é feita no Blender com a operação verdadeira (bmesh ou modificador); as contagens de vértices e faces ficam em contagens.json.
#   python3 antesdepois.py PASTA [figura…]      depois:  python3 antesdepois.py junta PASTA      (junta os painéis e grava em comum/obras/)
import sys, os, math, json
AQUI = os.path.dirname(os.path.abspath(__file__)); OBRAS = os.path.join(AQUI, '..', '..', 'obras')
FUNDO, TINTA = '#E6EAFF', '#0A0F2C'
if len(sys.argv) > 1 and sys.argv[1] != 'junta':
    import bpy, bmesh
    from mathutils import Vector, Matrix
    PASTA = sys.argv[1]; os.makedirs(PASTA, exist_ok=True); CONTA = {}
    lin = lambda h: tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))) + (1,)
    MAT = {}
    def mat(cor='#B2B9CE', rug=.62, metal=0., xadrez=0):
        k = (cor, rug, metal, xadrez)
        if k in MAT: return MAT[k]
        m = bpy.data.materials.new('m'); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = lin(cor); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
        if xadrez:
            N, L = m.node_tree.nodes, m.node_tree.links; u = N.new('ShaderNodeUVMap'); t = N.new('ShaderNodeTexChecker'); t.inputs['Scale'].default_value = xadrez; t.inputs['Color1'].default_value = lin('#3D5BFF'); t.inputs['Color2'].default_value = lin('#FFFFFF'); L.new(u.outputs[0], t.inputs['Vector']); L.new(t.outputs[0], b.inputs['Base Color'])
        MAT[k] = m; return m
    def limpa():
        for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
        for c in (bpy.data.meshes, bpy.data.curves, bpy.data.lights, bpy.data.cameras):
            for x in list(c): c.remove(x)
    def poe(bm, m=None, liso=False, nome='o'):
        me = bpy.data.meshes.new(nome); bm.normal_update(); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(o)
        for x in (m if isinstance(m, list) else [m or mat()]): me.materials.append(x)
        if liso: me.shade_smooth()
        return o
    def mod(o, tipo, **k):
        x = o.modifiers.new(tipo, tipo)
        for a, v in k.items(): setattr(x, a, v)
        return x
    def ev(o): bpy.context.view_layer.update(); return o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    def fio(o, r=.012, cor=TINTA, so=None, final=True, fundo=.0):
        """as arestas da malha, como no modo de edição"""
        me = ev(o) if final else o.data; c = bpy.data.curves.new('f', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 1
        for e in me.edges:
            if so and not so(me, e): continue
            a, b = (o.matrix_world @ me.vertices[i].co for i in e.vertices); s = c.splines.new('POLY'); s.points.add(1); s.points[0].co = (*a, 1); s.points[1].co = (*b, 1)
        w = bpy.data.objects.new('fio', c); bpy.context.collection.objects.link(w); w.data.materials.append(mat(cor, 1)); w['fio'] = 1; return w
    def conta(fig, k, o, final=True):
        me = ev(o) if final else o.data; CONTA.setdefault(fig, {})[k] = {'v': len(me.vertices), 'e': len(me.edges), 'f': len(me.polygons), 't': sum(len(p.vertices) - 2 for p in me.polygons)}
    def cubo(t=(2, 2, 2), c=(0, 0, 1)): bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=t, verts=bm.verts); bmesh.ops.translate(bm, vec=c, verts=bm.verts); return bm
    topo = lambda bm: max(bm.faces, key=lambda f: f.calc_center_median().z)
    LAR = mat('#FF9A2E', .6)
    def pinta(bm, F):
        for f in F: f.material_index = 1
    def puxa(bm, f, z): r = bmesh.ops.extrude_face_region(bm, geom=[f]); v = [x for x in r['geom'] if isinstance(x, bmesh.types.BMVert)]; bmesh.ops.translate(bm, vec=(0, 0, z), verts=v); bmesh.ops.delete(bm, geom=[f], context='FACES_ONLY'); bm.faces.ensure_lookup_table(); return next(x for x in r['geom'] if isinstance(x, bmesh.types.BMFace))
    # ---------- os painéis ----------
    def p_cubo(sel=1):
        bm = cubo(); (pinta(bm, [topo(bm)]) if sel else 0); o = poe(bm, [mat(), LAR]); fio(o, .016); return o
    def extr1(): return p_cubo()
    def extr2(): bm = cubo(); f = puxa(bm, topo(bm), 1.1); pinta(bm, [f]); o = poe(bm, [mat(), LAR]); fio(o, .016); return o
    def inse2(): bm = cubo(); f = topo(bm); bmesh.ops.inset_region(bm, faces=[f], thickness=.32); pinta(bm, [f]); o = poe(bm, [mat(), LAR]); fio(o, .016); return o
    def caixa2(): bm = cubo(); f = topo(bm); bmesh.ops.inset_region(bm, faces=[f], thickness=.26); f = puxa(bm, f, -1.5); pinta(bm, [f]); o = poe(bm, [mat(), LAR]); fio(o, .016); return o
    def beve2(): o = poe(cubo()); mod(o, 'BEVEL', width=.34, segments=4); fio(o, .012); return o
    def cortes(bm, n, eixo):
        for i in range(1, n + 1): t = -1 + 2 * i / (n + 1); co = [0, 0, 1]; co[eixo] = t + (1 if eixo == 2 else 0); no = [0, 0, 0]; no[eixo] = 1; bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
    def loop2(): bm = cubo(); cortes(bm, 2, 2); o = poe(bm); fio(o, .014); w = fio(o, .026, '#FF7A00', lambda me, e: all(.05 < me.vertices[i].co.z < 1.95 for i in e.vertices) and abs(me.vertices[e.vertices[0]].co.z - me.vertices[e.vertices[1]].co.z) < .01); return o
    def sub(n=2, apoio=0, vinco=0):
        bm = cubo()
        if apoio:
            for e in (0, 1, 2):
                for t in (-.86, .86): co = [0, 0, 1]; co[e] = t + (1 if e == 2 else 0); no = [0, 0, 0]; no[e] = 1; bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
        o = poe(bm, liso=True); mod(o, 'SUBSURF', levels=n, render_levels=n); return o
    def sub_liso(): o = sub(2); fio(o, .009); return o
    def sub_apoio(): o = sub(2, 1); fio(o, .009); return o
    def esf(): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=1.05); bmesh.ops.translate(bm, vec=(0, 0, 1.05), verts=bm.verts); return bm
    def esfera_uv(): o = poe(esf(), liso=True); fio(o, .009); return o
    def meio(bm): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(-1, 0, 0), clear_outer=True); return bm
    def cabeca():      # metade de uma cabeça de robô
        bm = cubo((2.2, 1.8, 1.9), (0, 0, 1)); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.3, segments=2, affect='EDGES'); 
        for x in (-.52, .52): b = cubo((.5, .3, .5), (x, -.92, 1.2)); me = bpy.data.meshes.new('x'); b.to_mesh(me); b.free(); bm.from_mesh(me)
        for x in (-1.2, 1.2): b = cubo((.3, .7, .7), (x, 0, 1.05)); me = bpy.data.meshes.new('x'); b.to_mesh(me); b.free(); bm.from_mesh(me)
        return bm
    def espe1(): o = poe(meio(cabeca())); fio(o, .012); return o
    def espe2(): o = poe(meio(cabeca())); mod(o, 'MIRROR', use_clip=True); fio(o, .012); return o
    def degrau(): return cubo((2.2, .6, .34), (0, -1.6, .17))
    def arr1(): o = poe(degrau()); fio(o, .014); return o
    def arr2(): o = poe(degrau()); mod(o, 'ARRAY', count=6, use_relative_offset=True, relative_offset_displace=(0, 1, 1)); fio(o, .014); return o
    def folha():
        bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=8, y_segments=1, size=1.4)
        for v in bm.verts: a = v.co.x / 1.4 * 1.35; v.co = Vector((1.25 * math.sin(a), v.co.y * .8, 1.25 * math.cos(a) + .1))
        return bm
    def soli1(): o = poe(folha()); fio(o, .014); return o
    def soli2(): o = poe(folha()); mod(o, 'SOLIDIFY', thickness=.26, offset=-1); fio(o, .014); return o
    def cil(r=.62, h=3.2, seg=32): bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=h); bmesh.ops.translate(bm, vec=(0, 0, 1.35), verts=bm.verts); return bm
    def boo(op, bev=0):
        o = poe(cubo()); c = poe(cil(), mat('#8FA6FF'))
        if bev == 1: mod(o, 'BEVEL', width=.14, segments=3)
        m = mod(o, 'BOOLEAN', object=c, operation=op, solver='EXACT')
        if bev == 2: mod(o, 'BEVEL', width=.1, segments=3, limit_method='ANGLE')
        me = bpy.data.meshes.new_from_object(o.evaluated_get((bpy.context.view_layer.update(), bpy.context.evaluated_depsgraph_get())[1])); bpy.data.objects.remove(o); bpy.data.objects.remove(c); n = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(n); fio(n, .012); return n
    def boo0(): o = poe(cubo()); c = poe(cil(), mat('#8FA6FF')); fio(o, .014); fio(c, .008); return o
    PERFIL = [(0, 0), (.62, 0), (.66, .06), (.5, .2), (.86, .62), (.98, 1.05), (.82, 1.5), (.46, 1.82), (.42, 2.05), (.62, 2.3)]
    def spin1(): c = bpy.data.curves.new('p', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .035; s = c.splines.new('POLY'); s.points.add(len(PERFIL) - 1); [setattr(p, 'co', (x, 0, z, 1)) for p, (x, z) in zip(s.points, PERFIL)]; o = bpy.data.objects.new('p', c); bpy.context.collection.objects.link(o); c.materials.append(mat('#FF7A00', 1)); eixo(); return o
    def eixo(): c = bpy.data.curves.new('e', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = .014; s = c.splines.new('POLY'); s.points.add(1); s.points[0].co = (0, 0, -.2, 1); s.points[1].co = (0, 0, 2.7, 1); o = bpy.data.objects.new('e', c); bpy.context.collection.objects.link(o); c.materials.append(mat('#3D5BFF', 1)); return o
    def spin2(liso=True):
        bm = bmesh.new(); V = [bm.verts.new((x, 0, z)) for x, z in PERFIL]; E = [bm.edges.new((V[i], V[i + 1])) for i in range(len(V) - 1)]; bmesh.ops.spin(bm, geom=V + E, cent=(0, 0, 0), axis=(0, 0, 1), angle=2 * math.pi, steps=24); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.001); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = poe(bm, liso=liso); fio(o, .008); return o
    def aneis(liga):
        bm = bmesh.new(); A = [bmesh.ops.create_circle(bm, segments=16, radius=r)['verts'] for r in (1.05, .7)]; bmesh.ops.translate(bm, vec=(0, 0, 2.1), verts=A[1]); bmesh.ops.translate(bm, vec=(0, 0, .05), verts=A[0])
        if liga: bmesh.ops.bridge_loops(bm, edges=bm.edges[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        o = poe(bm); (fio(o, .014) if liga else fio(o, .03, '#FF7A00')); return o
    def facetas(liso): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1.05); bmesh.ops.translate(bm, vec=(0, 0, 1.05), verts=bm.verts); return poe(bm, mat('#8E9BD0'), liso=liso)
    def flat(): return facetas(False)
    def smooth(): return facetas(True)
    def chapa(n=4): bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=n, y_segments=n, size=1.4); bmesh.ops.translate(bm, vec=(0, 0, .2), verts=bm.verts); return bm
    def diss(tipo):
        bm = chapa(); F = [f for f in bm.faces if abs(f.calc_center_median().x) < .7 and abs(f.calc_center_median().y) < .7]
        if tipo == 'sel': pinta(bm, F)
        if tipo == 'del': bmesh.ops.delete(bm, geom=F, context='FACES')
        if tipo == 'dis': E = list({e for f in F for e in f.edges if all(g in F for g in e.link_faces)}); bmesh.ops.dissolve_edges(bm, edges=E, use_verts=True)
        if tipo == 'ins': bmesh.ops.inset_region(bm, faces=F, thickness=.3); pinta(bm, F)
        if tipo == 'ext': r = bmesh.ops.extrude_face_region(bm, geom=F); v = [x for x in r['geom'] if isinstance(x, bmesh.types.BMVert)]; bmesh.ops.translate(bm, vec=(0, 0, .8), verts=v); bmesh.ops.delete(bm, geom=F, context='FACES'); pinta(bm, [x for x in r['geom'] if isinstance(x, bmesh.types.BMFace)])
        o = poe(bm, [mat(), LAR]); fio(o, .014); return o
    def escala(ap):        # a mesma caixa comprida: com a escala por aplicar, o Bevel estica com ela
        o = poe(cubo((3.4, 1.3, 1), (0, 0, .5)) if ap else cubo((1.3, 1.3, 1), (0, 0, .5)))
        if not ap: o.scale = (3.4 / 1.3, 1, 1)
        mod(o, 'BEVEL', width=.2, segments=3); fio(o, .011); return o
    def norm(mal): 
        o0 = cabeca(); az, vm = mat('#4F7BFF', .7), mat('#FF5A4A', .7); 
        if mal: pinta(o0, [f for i, f in enumerate(o0.faces) if f.calc_center_median().x > .1 and f.calc_center_median().z > .7])
        o = poe(o0, [az, vm]); fio(o, .01); return o
    def deci(r): 
        bm = bmesh.new(); bmesh.ops.create_monkey(bm); bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(-8), 3, 'Z'), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, 1), verts=bm.verts); bmesh.ops.triangulate(bm, faces=bm.faces); o = poe(bm)
        if r < 1: mod(o, 'DECIMATE', ratio=r)
        fio(o, .006); return o
    def monte(prop):
        bm = chapa(14); c = min(bm.verts, key=lambda v: v.co.xy.length)
        for v in bm.verts: d = (v.co.xy - c.co.xy).length; k = (math.cos(min(d / 1.15, 1) * math.pi) + 1) / 2 if prop else (1 if v is c else 0); v.co.z += 1.25 * k if v is not c else 0
        c.co.z += 1.25; o = poe(bm); fio(o, .009); return o
    def uvx(bom):
        o = poe(cubo((3.2, 1.4, 1.4), (0, 0, .7)), mat(xadrez=8)); me = o.data; uv = me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            n = p.normal; e = max(range(3), key=lambda i: abs(n[i])); a, b = [i for i in range(3) if i != e]
            for li in p.loop_indices: v = me.vertices[me.loops[li].vertex_index].co; T = (3.2, 1.4, 1.4); u, w = v[a], v[b]; uv.data[li].uv = (u / 1.4 / 2, w / 1.4 / 2) if bom else ((u / T[a]) / 2, (w / T[b]) / 2)
        return o
    def bola(rug, metal, cor='#E08A24'): bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=1.05); bmesh.ops.translate(bm, vec=(0, 0, 1.05), verts=bm.verts); return poe(bm, mat(cor, rug, metal), liso=True)
    def busto(cor='#D9DCE6'): bm = bmesh.new(); bmesh.ops.create_monkey(bm); bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(24), 3, 'Z'), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, 0, 1.05), verts=bm.verts); o = poe(bm, mat(cor, .5), liso=True); mod(o, 'SUBSURF', levels=2, render_levels=2); return o
    def simples(): o = poe(cubo()); mod(o, 'SUBSURF', levels=2, render_levels=2, subdivision_type='SIMPLE'); fio(o, .009); return o
    def topol(tipo):       # o mesmo remendo de malha, com e sem defeito
        bm = chapa(4); bm.faces.ensure_lookup_table(); F = {(round((f.calc_center_median().x + 1.05) / .7), round((f.calc_center_median().y + 1.05) / .7)): f for f in bm.faces}
        if tipo == 'tri': bmesh.ops.triangulate(bm, faces=[F[1, 1]]); 
        if tipo == 'ngon': a, b = F[1, 1], F[2, 1]; bmesh.ops.dissolve_edges(bm, edges=[e for e in a.edges if b in e.link_faces], use_verts=False)
        if tipo == 'buraco': bmesh.ops.delete(bm, geom=[F[2, 1]], context='FACES')
        o = poe(bm); fio(o, .018); return o
    def fila():            # a mesma cena para comparar lentes: um busto à frente e seis colunas a afastarem-se
        o = busto('#B2B9CE')
        for k in range(3):
            for x in (-2.05, 2.05): fio(poe(cubo((.6, .6, 2.6), (x, 1.6 + 2.6 * k, 1.3)), mat('#8FA6FF')), .012)
        return o
    def porta(p):
        o = poe(cubo((1.5, .12, 2.6), (0, 0, 1.3)), mat('#B9784A', .6)); m = poe(cubo((.1, .1, .1), (.6, -.1, 1.25)), mat('#F2C14E', .3, 1)); q = [poe(cubo((.14, .2, 2.67), (x, 0, 1.335)), mat('#8C93A8')) for x in (-.83, .83)] + [poe(cubo((1.8, .2, .14), (0, 0, 2.74)), mat('#8C93A8'))]
        if p is not None: M = Matrix.Translation((p, 0, 0)) @ Matrix.Rotation(math.radians(-62), 4, 'Z') @ Matrix.Translation((-p, 0, 0)); o.matrix_world = M; m.matrix_world = M
        for x in (o, *q): fio(x, .009)
        return o
    ESTUDIO = 'estudio'
    FIG = {  # nome: (painéis, direção da câmara, opções)
        'bl-extrude': ([extr1, extr2], (1.1, -1.7, 1.15), {'zoom': 1.14}), 'bl-inset': ([extr1, inse2], (1.1, -1.7, 1.5), {}), 'bl-caixa': ([extr1, caixa2], (.9, -1.5, 1.9), {}), 'bl-bevel': ([lambda: p_cubo(0), beve2], (1.1, -1.7, 1.15), {}), 'bl-loop': ([lambda: p_cubo(0), loop2], (1.1, -1.7, 1.0), {}),
        'bl-mirror': ([espe1, espe2], (.55, -1.8, .9), {}), 'bl-array': ([arr1, arr2], (1.7, -1.5, 1.0), {}), 'bl-solidify': ([soli1, soli2], (.75, -1.9, .75), {}), 'bl-spin': ([spin1, spin2], (.5, -1.9, .75), {}), 'bl-bridge': ([lambda: aneis(0), lambda: aneis(1)], (.8, -1.8, 1.0), {}),
        'bl-smooth': ([flat, smooth], (.8, -1.8, .8), {}), 'bl-escala': ([lambda: escala(0), lambda: escala(1)], (.75, -1.8, 1.1), {}), 'bl-normais': ([lambda: norm(1), lambda: norm(0)], (.8, -1.8, 1.0), {}), 'bl-monte': ([lambda: monte(0), lambda: monte(1)], (1.0, -1.7, 1.0), {}), 'bl-uv': ([lambda: uvx(0), lambda: uvx(1)], (1.0, -1.7, .95), {}),
        'bl-apoio': ([sub_liso, sub_apoio], (1.1, -1.7, 1.15), {}), 'bl-pilha': ([lambda: boo('DIFFERENCE', 1), lambda: boo('DIFFERENCE', 2)], (1.0, -1.6, 1.7), {}), 'bl-porta': ([lambda: porta(0.), lambda: porta(-.75)], (.35, -1.9, .95), {}),
        'bl-luz': ([busto, busto], (0, -1.9, .45), {'luz': ['dura', 'suave']}), 'bl-tres': ([busto, busto], (0, -1.9, .3), {'luz': ['uma', 'tres'], 'escuro': 1}), 'bl-lente': ([fila, fila], (.12, -1.9, .22), {'lente': [16, 100], 'alvo': (0, 0, 1.15), 'raio': 2.3}),
        'bl-sub4': ([beve2, sub_liso, esfera_uv, simples], (1.1, -1.7, 1.15), {}), 'bl-boo4': ([lambda: boo('UNION'), lambda: boo('INTERSECT'), lambda: boo('DIFFERENCE'), boo0], (1.0, -1.6, 1.5), {}), 'bl-mat4': ([lambda: bola(.08, 1), lambda: bola(.55, 1), lambda: bola(.08, 0), lambda: bola(.85, 0)], (0, -1.9, .3), {'luz': [ESTUDIO] * 4}), 'bl-diss4': ([lambda: diss('ins'), lambda: diss('del'), lambda: diss('ext'), lambda: diss('dis')], (.6, -1.5, 1.5), {}),
        'bl-topo4': ([lambda: topol('tri'), lambda: topol('buraco'), lambda: topol('quads'), lambda: topol('ngon')], (.5, -1.4, 1.8), {}), 'bl-lod4': ([lambda: deci(.5), lambda: deci(.08), lambda: deci(1), lambda: deci(.22)], (.25, -1.9, .35), {}),
    }
    def cam(D, alvo, raio, lente):
        c = bpy.data.cameras.new('c'); c.lens = lente; c.sensor_width = 36; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o); d = Vector(D).normalized(); fov = 2 * math.atan(18 / lente * min(1, RY / RX)); dist = raio / (math.tan if lente in (16, 100) else math.sin)(fov / 2) * 1.02; o.location = alvo + d * dist; o.rotation_euler = (alvo - o.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o
    def area(p, alvo, t, w, cor='#FFFFFF'): l = bpy.data.lights.new('l', 'AREA'); l.size = t; l.energy = w; l.color = lin(cor)[:3]; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(alvo) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
    def luzes(tipo, r):
        w = bpy.context.scene.world or bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = lin('#DDE4FF'); bg.inputs[1].default_value = {None: .62, 'dura': .22, 'suave': .22, 'uma': .02, 'tres': .02, ESTUDIO: .36}[tipo]
        if tipo is None: area((-3.2, -4.2, 6.2), (0, 0, .8), 3.2, 520)
        if tipo == 'dura': area((-3.4, -4, 4), (0, 0, 1), .12, 330)
        if tipo == 'suave': area((-3.4, -4, 4), (0, 0, 1), 4.6, 330)
        if tipo in ('uma', 'tres'): area((-5, -.9, 2.4), (0, 0, 1), 1.2, 380)
        if tipo == 'tres': area((3.2, -4.2, 1.8), (0, 0, 1), 3.4, 85); area((1.6, 3.2, 3.6), (0, 0, 1.1), 1.2, 380)
        if tipo == ESTUDIO: area((-3.4, -2.6, 4), (0, 0, 1), 2.4, 260); area((3.8, -2.2, 2.4), (0, 0, 1), 1.4, 120); area((0, 2.6, 4.4), (0, 0, 1), 3, 170)
    S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = int(os.environ.get('AM', 72)); S.cycles.use_denoising = True; S.cycles.max_bounces = 6; S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
    for nome in (sys.argv[2:] or FIG):
        P, D, op = FIG[nome]; RX, RY = (590, 440) if len(P) == 4 else (590, 540); S.render.resolution_x, S.render.resolution_y = RX, RY; B = []
        for f in P:
            limpa(); f(); bpy.context.view_layer.update()
            for o in bpy.data.objects: B += [o.matrix_world @ Vector(c) for c in o.bound_box]
        mn, mx = [Vector([g(v[i] for v in B) for i in range(3)]) for g in (min, max)]; alvo = Vector(op['alvo']) if 'alvo' in op else (mn + mx) / 2; raio = op.get('raio') or max((v - alvo).length for v in B) * op.get('zoom', 1.0)
        for k, f in enumerate(P):
            limpa(); o = f(); 
            if isinstance(o.data, bpy.types.Mesh): conta(nome, k, o)
            if not op.get('escuro'): bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=30); g = poe(bm, mat('#FFFFFF', 1)); g.location.z = min(mn.z, 0) - .002; g.is_shadow_catcher = True
            luzes(op.get('luz', [None] * 4)[k], raio); cam(D, alvo, raio, op.get('lente', [60] * 4)[k]); S.render.filepath = os.path.join(PASTA, nome + '-' + str(k) + '.png'); bpy.ops.render.render(write_still=True)
        json.dump({**(json.load(open(PASTA + '/contagens.json')) if os.path.exists(PASTA + '/contagens.json') else {}), **CONTA}, open(PASTA + '/contagens.json', 'w'), indent=1); print('feito', nome, CONTA.get(nome), flush=True)
else:
    from PIL import Image, ImageDraw, ImageFont
    import glob, re
    PASTA = sys.argv[2]; saida = sys.argv[3] if len(sys.argv) > 3 else OBRAS; F = ImageFont.truetype(os.path.join(AQUI, 'letra.ttf'), 34); W, G = 1200, 20; tot = 0
    try: F.set_variation_by_axes([800])
    except Exception: pass
    for n in sorted({re.sub(r'-\d\.png$', '', os.path.basename(f)) for f in glob.glob(PASTA + '/bl-*-0.png')}):
        P = [Image.open(f).convert('RGBA') for f in sorted(glob.glob(PASTA + '/' + n + '-?.png'))]; w, h = P[0].size; quatro = len(P) == 4; esc = n == 'bl-tres'
        im = Image.new('RGB', (W, h * 2 + G if quatro else h), '#FFFFFF' if not esc else '#FFFFFF'); d = ImageDraw.Draw(im)
        for k, p in enumerate(P):
            x, y = (k % 2) * (w + G), (k // 2) * (h + G); b = Image.new('RGBA', p.size, '#161B33' if esc else FUNDO); b.alpha_composite(p); im.paste(b.convert('RGB'), (x, y))
            if not quatro: t = ('1', '2')[k] if n in ('bl-luz', 'bl-lente', 'bl-tres', 'bl-pilha', 'bl-escala', 'bl-porta', 'bl-smooth', 'bl-monte', 'bl-apoio') else ('Antes', 'Depois')[k]; L = d.textlength(t, font=F); d.rounded_rectangle((x + 18, y + 18, x + 18 + L + 36, y + 74), 28, fill='#FFFFFF' if esc else TINTA); d.text((x + 36, y + 46), t, font=F, fill=TINTA if esc else '#FFFFFF', anchor='lm')
        s = os.path.join(saida, n + '.webp'); im.save(s, quality=86, method=6); tot += os.path.getsize(s)
    # as quatro zonas de cada figura de escolher, para as perguntas em que se toca (ver zonas.py)
    N = {'bl-sub4': ['Bevel nas quinas', 'Subdivision Surface', 'Esfera UV', 'Subdivision em modo Simple'], 'bl-boo4': ['Union', 'Intersect', 'Difference', 'Dois objetos, sem Boolean'], 'bl-mat4': ['Metal polido', 'Metal baço', 'Plástico brilhante', 'Plástico baço'],
         'bl-diss4': ['Inset', 'Delete › Faces', 'Extrude', 'Dissolve Faces'], 'bl-topo4': ['Tem dois triângulos', 'Tem um buraco', 'Só tem quads', 'Tem um n-gon'], 'bl-lod4': ['484 triângulos', '76 triângulos', '968 triângulos', '212 triângulos']}
    O = ['imagem em cima, à esquerda', 'imagem em cima, à direita', 'imagem em baixo, à esquerda', 'imagem em baixo, à direita']; fz = os.path.join(AQUI, '..', '..', '..', 'pronex_study', '_aulas', 'exercicios', 'zonas.json'); Z = json.load(open(fz, encoding='utf8'))
    for n, L in N.items(): Z[n + '.webp'] = {'p%d' % (k + 1): {'n': x, 'o': O[k], 'c': [66 + 610 * (k % 2), 66 + 460 * (k // 2)], 'd': 'M%d %dh580v430h-580z' % (5 + 610 * (k % 2), 5 + 460 * (k // 2))} for k, x in enumerate(L)}
    if saida == OBRAS: json.dump(Z, open(fz, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    print(tot // 1024, 'KB')
