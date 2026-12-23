"""Folha de contato: 2 quadros por cena (meio e fim)."""
import json,subprocess,sys
t=json.load(open("audio/tempos.json")); fr=[]
for c in t["cenas"]:
    a,b=t["blocos"][c["segs"][0]][0],t["blocos"][c["segs"][-1]][1]
    fr+=[a+int((b-a)*.45),b-3]
s="+".join(f"eq(n,{x})" for x in fr)
subprocess.run(["ffmpeg","-v","error","-y","-i",sys.argv[1],"-vf",f"select='{s}',crop=iw:ih*0.80:0:ih*0.08,scale=330:-2,tile=6x2","-fps_mode","passthrough","out/folha%d.jpg"],check=True)
