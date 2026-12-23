"""Efeitos presos às palavras + trilha com ducking + voz da gravação -> audio/final.wav"""
import json,subprocess,unicodedata
import numpy as np
SR=48000; t=json.load(open("audio/tempos.json")); N=t["fim"]*1600
nz=lambda s:unicodedata.normalize("NFKD",s).encode("ascii","ignore").decode().lower()
def le(p):
    return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).copy()
S={k:le(f"audio/{k}.mp3") for k in("pop","slam","whoosh","win","poof","buzz")}
def corta(x):
    i=np.argmax(np.abs(x)>.04*np.abs(x).max()); x=x[i:]; return x/np.abs(x).max()
S={k:corta(v) for k,v in S.items()}
W=json.load(open("blocos/data.json"))["warp"]
def inv(x):
    for (a,b),(c,d) in zip(W,W[1:]):
        if x<=d: return a+(x-b)/(d-b)*(c-a)
    return W[-1][0]
G=dict(pop=.30,poof=.26,whoosh=.5,slam=.36,win=.42,buzz=.8)
fx=np.zeros(N+SR*3); n=0
for som,x,g in json.load(open("blocos/sons.json")):
    i=max(0,int(inv(x)*SR)); y=S[som]*G[som]*g; fx[i:i+len(y)]+=y[:len(fx)-i]; n+=1
fx=np.clip(fx[:N],-1,1).astype(np.float32); fx.tofile("audio/fx.f32"); print(n,"efeitos")
dur=N/SR
subprocess.run(["ffmpeg","-v","error","-y","-i","audio/voz.wav","-f","f32le","-ar",str(SR),"-ac","1","-i","audio/fx.f32","-i","audio/music.mp3","-filter_complex",
f"[0]loudnorm=I=-16:TP=-2,aresample={SR},aformat=channel_layouts=stereo,asplit[v][k];[1]aformat=channel_layouts=stereo[f];[2]loudnorm=I=-29,aresample={SR},aformat=channel_layouts=stereo,atrim=0:{dur},afade=t=out:st={dur-0.8}:d=0.8[m0];[m0][k]sidechaincompress=threshold=0.03:ratio=4:attack=15:release=300[m];[v][f][m]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9,aresample={SR},apad,atrim=0:{dur}[o]","-map","[o]","audio/final.wav"],check=True)
