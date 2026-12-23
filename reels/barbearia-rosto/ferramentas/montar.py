"""Corta a gravação (imagem e voz nos mesmos pontos), enquadra cada tomada e gera os tempos do reel."""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
R=Path(__file__).resolve().parents[1]; FPS=30
MANTEM=[(7,176),(188,712),(722,986),(1060,1393)]            # frames da gravação [de, até)
# (até o frame, x, y, largura): enquadramento por tomada; altura = largura*1150/1080
TOMADAS=[(177,0,470,480),(303,240,395,440),(412,248,318,450),(522,276,458,440),(722,0,287,620),(1006,0,278,640),(1295,92,232,520),(9999,0,293,520)]
SRC=str(R/"audio/gravacao.mp4")
def ff(*a): subprocess.run(["ffmpeg","-v","error","-y",*map(str,a)],check=True)
def reel(fr):
    n=0
    for a,b in MANTEM:
        if fr<a: return n
        if fr<b: return n+fr-a
        n+=b-a
    return n
FIM=sum(b-a for a,b in MANTEM)
if "--so-tempos" not in sys.argv:
    pasta=R/"public/rosto"; [p.unlink() for p in pasta.glob("*.jpg")]
    n=0
    for a,b in MANTEM:
        ini=a
        for ate,x,y,w in TOMADAS:
            f=min(b,ate)
            if f<=ini: continue
            h=round(w*1150/1080/2)*2
            ff("-i",SRC,"-vf",f"trim=start_frame={ini}:end_frame={f},setpts=PTS-STARTPTS,crop={w}:{h}:{x}:{y},scale=1188:1266:flags=lanczos,unsharp=5:5:0.5","-an","-fps_mode","passthrough","-start_number",n,"-q:v",2,pasta/"%04d.jpg")
            n+=f-ini; ini=f
    q=len(list(pasta.glob("*.jpg"))); print("quadros",q,"de",FIM); assert q==FIM
(R/"src/rosto.ts").write_text(f'export const ROSTO = {{ pasta: "rosto", quadros: {FIM} }};\n')
partes=";".join(f"[0:a]atrim={a/30:.4f}:{b/30:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={(b-a)/30-.01:.4f}:d=0.01[a{i}]" for i,(a,b) in enumerate(MANTEM))
ff("-i",SRC,"-filter_complex",partes+";"+"".join(f"[a{i}]" for i in range(len(MANTEM)))+f"concat=n={len(MANTEM)}:v=0:a=1,highpass=f=80[o]","-map","[o]","-ac",1,"-ar",48000,R/"audio/voz.wav")
W=wave.open(str(R/"audio/voz.wav")); s=np.frombuffer(W.readframes(W.getnframes()),np.int16)/32768
amp=[float(np.sqrt(np.mean(s[i*1600:(i+1)*1600]**2))) if len(s[i*1600:(i+1)*1600]) else 0 for i in range(FIM)]; m=np.percentile(amp,97)
# segmentos: texto do roteiro, palavra a palavra na ordem da transcrição
rot=json.loads((R/"src/roteiro.json").read_text()); pal=json.loads((R/"audio/palavras.json").read_text())
# "Se esse artágio tá" (transcrição) = "Se terça à tarde tá": tempos repartidos
k=next(i for i,p in enumerate(pal) if p["w"]=="artágio"); t=pal[k-1]["s"]
pal[k-1:k+1]=[dict(w="terça",s=30.08),dict(w="à",s=30.3),dict(w="tarde",s=30.36)]
segs=[(s,t.split(" ")) for f in rot["frases"] for s,t in f]
assert sum(len(t) for _,t in segs)==len(pal),(sum(len(t) for _,t in segs),len(pal))
CORTES=[reel(x) for x in (188,303,412,522,722,1060,1295)]
i=0; bl={}; linhas=[]; ini=[]
for sg,t in segs:
    a=reel(round(pal[i]["s"]*30))
    perto=[c for c in CORTES if abs(c-a)<=8]
    ini.append(perto[0] if perto else max(0,a-2)); i+=len(t)
ini[0]=0; ini.append(FIM); i=0
for j,(sg,t) in enumerate(segs):
    bl[sg]=[ini[j],ini[j+1]]
    ps=[dict(w=w.strip(".,:;!?"),at=min(max(ini[j],reel(round(pal[i+n]["s"]*30))),ini[j+1]-1),chave=False) for n,w in enumerate(t)]
    ps[0]["at"]=ini[j]; i+=len(t)
    linhas.append(dict(seg=sg,at=ini[j],end=ini[j+1],palavras=ps))
(R/"src/dados.ts").write_text("// GERADO por ferramentas/montar.py\n"+f"export const FIM = {FIM};\nexport const AMP: number[] = {json.dumps([round(min(1,a/m),2) for a in amp])};\nexport const BLOCOS: Record<string, [number, number]> = {json.dumps(bl)};\nexport const LINHAS: {{ seg: string; at: number; end: number; palavras: {{ w: string; at: number; chave: boolean }}[] }}[] = {json.dumps(linhas,ensure_ascii=False)};\nexport const CENAS: {{ id: string; segs: string[]; mundo: '3d' | 'papel'; faixa: string }}[] = {json.dumps(rot['cenas'])};\n")
(R/"audio/tempos.json").write_text(json.dumps(dict(blocos=bl,linhas=linhas,cenas=rot["cenas"],fim=FIM),ensure_ascii=False))
for c in rot["cenas"]:
    a,b=bl[c["segs"][0]][0],bl[c["segs"][-1]][1]; print(c["id"],c["faixa"],a,b,f"{(b-a)/30:.2f}s"," ".join(f"{p['w']}@{p['at']-a}" for l in linhas if l["seg"] in c["segs"] for p in l["palavras"]))
