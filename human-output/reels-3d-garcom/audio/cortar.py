"""Corta os silêncios da narração: cada pausa entre palavras vira no máximo 0,10 s (0,22 s entre frases).
Gera narracao-jovem.mp3 e tempos.json (início de cada fala no áudio cortado)."""
import json, subprocess, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
W = [w for w in json.load(open('palavras-jovem.json'))['words'] if w['type'] == 'word']
FIM_FRASE = ('.', '?', ':', '…', '!')
# o primeiro texto de cada uma das 11 falas
INICIOS = ['Esse', 'Foi', 'E', 'Agora', 'O', 'E', 'A', 'E', 'Na', 'Menos', 'Esse']
segs = []  # (ini, fim) no áudio original
a, b = W[0]['start'], W[0]['end']
for w0, w1 in zip(W, W[1:]):
    gap = w1['start'] - w0['end']
    lim = 0.22 if w0['text'].rstrip('"').endswith(FIM_FRASE) else 0.10
    if gap > lim + 0.02:
        segs.append((a, w0['end'] + lim / 2)); a = w1['start'] - lim / 2
    b = w1['end']
segs.append((a, b + 0.15))
def mapa(t):  # tempo original → tempo cortado
    acc = 0
    for s, e in segs:
        if t < s: return acc
        if t <= e: return acc + (t - s)
        acc += e - s
    return acc
ORIG = [0, 4.145, 7.918, 13.096, 21.943, 28.99, 35.572, 42.805, 48.553, 57.109, 62.682]  # transcrição
falas = [round(mapa(x), 3) for x in ORIG]
total = round(sum(e - s for s, e in segs), 3)
assert len(falas) == 11, falas
filtro = ''.join(f"[0:a]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS[s{i}];" for i, (s, e) in enumerate(segs))
filtro += ''.join(f"[s{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1[a]"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'narracao-jovem-bruta.mp3', '-filter_complex', filtro, '-map', '[a]', '-b:a', '192k', 'narracao-jovem.mp3'], check=True)
json.dump({'falas': falas, 'total': total}, open('tempos.json', 'w'))
print('falas', falas, 'total', total)
