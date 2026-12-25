from PIL import Image,ImageDraw
import sys
N=sys.argv[2:]; w=640; h=int(1280*w/1560); im=Image.new('RGB',(w*3,h*((len(N)+2)//3)),(40,90,240)); d=ImageDraw.Draw(im); C=[(40,90,240),(255,196,40),(12,16,34),(255,110,90),(150,90,250),(240,244,250)]
for i,n in enumerate(N):
    x,y=(i%3)*w,(i//3)*h; d.rectangle((x,y,x+w,y+h),fill=C[i%6]); a=Image.open(f'pose/{n}.png').resize((w,h),Image.LANCZOS); im.paste(a,(x,y),a)
im.save(sys.argv[1],quality=90)
