import json,subprocess
V=json.load(open("blocos/vistas.json")); L=[]
for v in V: L+=[(v["id"],v["a"]+int((v["b"]-v["a"])*.45)),(v["id"],v["b"]-4)]
from PIL import Image,ImageDraw
W=4*480; cel=[]; x=y=0; S=Image.new("RGB",(W,3000)); d=ImageDraw.Draw(S); hl=0
for i,(k,f) in enumerate(L):
    im=Image.open(f"out/amostra/{f:04d}.jpg"); w=480 if im.height<600 else 240; im=im.resize((w,int(im.height*w/im.width)))
    if x+w>W: x=0;y+=hl;hl=0
    S.paste(im,(x,y)); d.text((x+6,y+4),k,fill="yellow"); x+=w; hl=max(hl,im.height)
S.crop((0,0,W,y+hl)).save("out/amostra.jpg")
