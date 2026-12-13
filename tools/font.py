import json,sys,os,struct
from PIL import Image,ImageDraw,ImageFont
root=sys.argv[1] if len(sys.argv)>1 else 'render'
os.chdir(os.path.dirname(os.path.dirname(os.path.realpath(__file__))))
fonts=['inter/Inter_400Regular','space-grotesk/SpaceGrotesk_700Bold','dm-mono/DMMono_400Regular']
f=open(root+'/text','wb')
for text,size,font,k in json.load(open(root+'/strings.json')):
 face=ImageFont.truetype('assets/fonts/'+fonts[font]+'.ttf',size)
 w,h=int(face.getlength(text)+len(text)*k+size),size*2
 im=Image.new('L',(w,h))
 d=ImageDraw.Draw(im)
 x=0.
 for c in text:
  d.text((round(x),size),c,font=face,anchor='ls',fill=255)
  x+=face.getlength(c)+k
 f.write(struct.pack('iii',w,h,size))
 f.write(im.tobytes())
