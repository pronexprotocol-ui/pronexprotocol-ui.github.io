from PIL import Image
import sys
N=sys.argv[2:]; W=400; C=min(5,len(N)); K=['#5B7CFF','#FFCC33','#35D6A4','#A48BFF','#FF8CC6']
im=Image.new('RGB',(W*C,W*((len(N)+C-1)//C)))
for i,n in enumerate(N):
    x,y=(i%C)*W,(i//C)*W; im.paste(K[(i+i//C)%5],(x,y,x+W,y+W))
    try: a=Image.open(f'out/{n}.png').convert('RGBA').resize((W-20,W-20),Image.LANCZOS); im.paste(a,(x+10,y+10),a)
    except Exception as e: print(n,e)
im.save(sys.argv[1],quality=90)
