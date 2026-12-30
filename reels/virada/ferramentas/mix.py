"""Voz + musica (abaixa sozinha na fala) + efeitos -> out/mix.wav. Musica e efeitos que faltarem sao pulados com aviso."""
import json,os,subprocess
D=json.load(open('data.json'));W=D['warp'];DUR=D['dur']
def inv(t):                                   # tempo da cena -> tempo da voz
    for (a,b),(c,d) in zip(W,W[1:]):
        if t<=d:return a+(t-b)/(d-b)*(c-a)
    return W[-1][0]
G={'pop':2.6,'poof':1.5,'whoosh':.35,'slam':.75,'win':.75,'buzz':1}
tem=lambda n:os.path.exists(f'audio/{n}.mp3')
ev=json.load(open('out/sons.json'));falta=sorted({e[0] for e in ev if not tem(e[0])}|({'music'} if not tem('music') else set()))
if falta:print('sem arquivo, ficou de fora:',', '.join(falta))
ev=[e for e in ev if tem(e[0])];nm=['voz']+(['music'] if tem('music') else [])+sorted({e[0] for e in ev});cmd=['ffmpeg','-v','error','-y']
for n in nm:cmd+=['-i',f'audio/{n}.mp3']
f=[f"[0]aresample=48000,aformat=channel_layouts=stereo,highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2.6,apad=whole_dur={DUR}"+(",asplit=2[v][k]" if tem('music') else "[v]")];outs=['[v]']
if tem('music'):
    f+=[f"[1]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR},volume=.3,afade=t=out:st={DUR-2}:d=2[m0]","[m0][k]sidechaincompress=threshold=.03:ratio=5:attack=15:release=260[m]"];outs.append('[m]')
for n in sorted({e[0] for e in ev}):
    E=[e for e in ev if e[0]==n];f.append(f"[{nm.index(n)}]aresample=48000,aformat=channel_layouts=stereo,asplit={len(E)}"+''.join(f'[{n}{j}]' for j in range(len(E))))
    for j,e in enumerate(E):f.append(f"[{n}{j}]volume={e[2]*G.get(n,1)},adelay={int(inv(e[1])*1000)}:all=1[o{n}{j}]");outs.append(f'[o{n}{j}]')
f.append(''.join(outs)+f'amix=inputs={len(outs)}:normalize=0:duration=longest,atrim=0:{DUR},loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000[a]')
subprocess.run(cmd+['-filter_complex',';'.join(f),'-map','[a]','-c:a','pcm_s16le','out/mix.wav'],check=True)
