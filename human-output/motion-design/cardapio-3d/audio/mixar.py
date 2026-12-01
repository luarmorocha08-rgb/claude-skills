"""Cola a narração no vídeo: cada fala entra logo depois do começo da cena dela.
Uso: python3 mixar.py <video.mp4> <filme.html> <saida.mp4>"""
import re, subprocess, sys, os
video, filme, saida = sys.argv[1:4]
aqui = os.path.dirname(os.path.abspath(__file__))
narr = os.path.join(aqui, 'narracao.mp3')
# início e fim de cada fala na narração (transcrição da ElevenLabs)
FALAS = [(0.0, 3.62), (3.66, 10.62), (10.66, 19.10), (19.20, 23.32), (23.42, 25.38), (25.43, 29.56),
         (29.67, 36.12), (36.19, 40.71), (40.74, 46.54), (46.61, 51.40), (51.46, 56.55)]
s = open(filme).read()
inicios = [float(m.group(2)) for m in re.finditer(r'"id":"(\w+)",[^{}]*?"inicio":([\d.]+)', s)]
assert len(inicios) == len(FALAS), inicios
partes, mix, fim_ant = [], [], 0
for i, ((a, b), ini) in enumerate(zip(FALAS, inicios)):
    pos = max(ini + 0.2, fim_ant + 0.08)
    fim_ant = pos + (b - a)
    partes.append(f"[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b - a - 0.04:.3f}:d=0.04,adelay={int(pos * 1000)}|{int(pos * 1000)}[f{i}]")
    mix.append(f"[f{i}]")
    print(f"fala {i + 1}: cena começa {ini:.2f} s, fala em {pos:.2f}–{fim_ant:.2f} s")
grafo = ';'.join(partes) + ';' + ''.join(mix) + f"amix=inputs={len(mix)}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,apad[a]"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', narr, '-filter_complex', grafo,
                '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', saida], check=True)
print('ok', saida)
