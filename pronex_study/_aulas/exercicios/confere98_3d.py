# Confirma no Blender (python com bpy) as contagens usadas nas perguntas de Modelação 3D da 9.8.
import bpy,bmesh,math,os,tempfile
def limpa(): bpy.ops.wm.read_factory_settings(use_empty=True)
def n(o,ev=False):
    if ev: o=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=o.to_mesh()
    else: me=o.data
    me.calc_loop_triangles(); return len(me.vertices),len(me.edges),len(me.polygons),len(me.loop_triangles)
limpa(); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1); print('icosaedro',n(bpy.context.object))
bpy.ops.mesh.primitive_cylinder_add(vertices=32); print('cilindro 32',n(bpy.context.object))
bpy.ops.mesh.primitive_cube_add(); c=bpy.context.object; bm=bmesh.new(); bm.from_mesh(c.data)
def topo(): bm.faces.ensure_lookup_table(); return max(bm.faces,key=lambda f:f.calc_center_median().z)
def sobe(d):
    f=topo(); r=bmesh.ops.extrude_discrete_faces(bm,faces=[f]) if 0 else bmesh.ops.extrude_face_region(bm,geom=[f]); 
    v=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]; bmesh.ops.translate(bm,vec=(0,0,d),verts=v); bmesh.ops.delete(bm,geom=[f],context='FACES_ONLY') if f.is_valid else None
sobe(1); sobe(1); print('cubo com 2 extrusões',len(bm.verts),len(bm.edges),len(bm.faces))
bpy.ops.mesh.primitive_cube_add(); c=bpy.context.object; a=c.modifiers.new('a','ARRAY'); a.count=3; a.relative_offset_displace=(2,0,0); s=c.modifiers.new('s','SUBSURF'); s.levels=1; print('Array 3 + Subsurf 1',n(c,True))
bpy.ops.mesh.primitive_cube_add(); c=bpy.context.object; s=c.modifiers.new('s','SUBSURF'); s.levels=3; print('Subsurf 3',n(c,True))
print('focal 18 / sensor 36:',round(math.degrees(2*math.atan(36/36)),1),' 50:',round(math.degrees(2*math.atan(36/100)),1),' 9:',round(math.degrees(2*math.atan(36/18)),1),' 36:',round(math.degrees(2*math.atan(.5)),1))
limpa(); bpy.ops.mesh.primitive_cube_add(); c=bpy.context.object; o=bpy.data.materials.new('Ouro'); c.data.materials.append(o); c.material_slots[0].material=bpy.data.materials.new('Prata'); f=os.path.join(tempfile.mkdtemp(),'a.blend'); bpy.ops.wm.save_as_mainfile(filepath=f); bpy.ops.wm.open_mainfile(filepath=f); print('materiais depois de gravar',[m.name for m in bpy.data.materials])
# bevel em Edit Mode com Scale (1,1,3): medida na cena
bpy.ops.mesh.primitive_cube_add(size=2); c=bpy.context.object; c.scale=(1,1,3); bpy.ops.object.mode_set(mode='EDIT'); bm=bmesh.from_edit_mesh(c.data)
for e in bm.edges: e.select_set(all(v.co.z>.9 for v in e.verts))
bpy.ops.mesh.bevel(offset=.1,segments=1); bm=bmesh.from_edit_mesh(c.data); zs=sorted({round(v.co.z,3) for v in bm.verts}); xs=sorted({round(v.co.x,3) for v in bm.verts}); print('bevel local z',zs,'x',xs,'na cena z:',round((zs[-1]-zs[-2])*3,3)); bpy.ops.object.mode_set(mode='OBJECT')
