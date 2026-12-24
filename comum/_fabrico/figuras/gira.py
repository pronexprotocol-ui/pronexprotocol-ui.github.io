# a peça «Modelação 3D» a rodar: 36 imagens, para se arrastar com o dedo no site
import sys,os; sys.path.insert(0,'.')
import objetos as O
from solido import *
os.makedirs('gira',exist_ok=True)
for i in ([int(x) for x in sys.argv[1:]] or range(36)):
    limpa(); O.T['modelacao3d'](); estudio(560,26); enquadra(yaw=i*10-24,alt=.5,zoom=.86); s=bpy.context.scene; s.render.filepath=os.path.abspath(f'gira/{i:03d}.png'); bpy.ops.render.render(write_still=True); print('gira',i,flush=True)
