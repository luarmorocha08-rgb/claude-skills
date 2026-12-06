"""Plano da edição 2: falas da gravação → cortes, modos de tela, legendas e o trecho da animação 3D de cada corte.
Gera plano.json (um registro por quadro a 30 qps), voz.wav e cortes.json."""
import json, subprocess, os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
W = json.load(open('palavras.json'))  # palavras do Whisper por clipe: [ini, fim, palavra]
# as falas como foram ditas (texto corrigido do Whisper), com o clipe e o trecho
FALAS = [
    (1, 0.00, 3.98, "Esse cliente nunca mais volta / no seu restaurante / e a culpa não foi da comida"),
    (1, 4.35, 5.98, "Foi a mão levantada / esperando o garçom"),
    (1, 6.00, 10.14, "E quando ele veio / anotou errado / pedido sem cebola / veio com cebola"),
    (2, 0.00, 8.20, "Agora vamos voltar no tempo / e olha a mesma noite / com o cardápio virtual / fica até o final / que o último botão / é o que o cliente mais ama"),
    (2, 8.60, 12.80, "O cliente escaneia / o QR Code da mesa / e pede na hora / pelo celular / sem esperar ninguém"),
    (2, 13.20, 17.75, "E antes de confirmar / ele vê o pedido inteiro / em 3D na mesa / no tamanho real"),
    (3, 0.00, 6.55, "A comanda cai direto / no painel da cozinha / com mesa itens e observações / do jeitinho / que o cliente pediu"),
    (3, 7.00, 11.65, "E o cliente ainda acompanha / tudo pelo celular / em preparo / pronto / e chegando"),
    (3, 12.15, 18.95, "Na hora de ir embora / é só o cliente tocar / em pedir a conta / a comanda aparece no painel / pronta para fechar / e o garçom já chega / com a maquininha"),
    (4, 0.00, 5.30, "Menos espera / pedido sem erro / cozinha organizada / e mesa girando / mais rápido"),
    (4, 5.85, 14.25, "Esse cliente volta / quer o mesmo / no seu restaurante / comenta 3D / aqui embaixo / que eu te mando / uma demonstração / do cardápio / do seu restaurante"),
]
CHEIA = {4, 6, 8, 9}            # telas do celular, do painel e dos benefícios tomam a tela inteira
CTA_EM = 9.40                    # "Comenta" (clipe 4): o cartão vira o card de seguir/comentar
# trecho da animação 3D (render a 30 qps) de cada fala, e o recorte vertical no cartão baixo
L3D = [0.3, 4.34, 7.841, 12.634, 20.82, 27.202, 33.167, 39.949, 45.06, 53.297, 58.547, 62.0]
Y0 = [950, 640, 700, 640, 440, 720, 440, 700, 440, 440, 950]

def silencios(c):
    r = subprocess.run(['ffmpeg', '-i', f'rosto/g{c}.wav', '-af', 'silencedetect=noise=-35dB:d=0.3', '-f', 'null', '-'], capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r)]
    fim = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r)]
    return list(zip(ini, fim + [1e9] * (len(ini) - len(fim))))
SIL = {c: silencios(c) for c in range(1, 5)}

# trechos de fala (sem os silêncios acima de 0,3 s), com 0,08 s de folga
trechos = []
for k, (c, a, b, txt) in enumerate(FALAS):
    cur = a
    for s, e in SIL[c]:
        if e <= a or s >= b: continue
        if s > cur + 0.05: trechos.append([c, max(a, cur - 0.08) if cur > a else a, min(b, s + 0.08), k])
        cur = max(cur, e)
    if b > cur + 0.05: trechos.append([c, max(a, cur - 0.08) if cur > a else a, b, k])
# cortes: cada trecho é um corte; trecho longo se divide numa fronteira de palavra perto do meio
cortes = []
for c, a, b, k in trechos:
    pals = [w for w in W[str(c)] if a <= w[0] < b]
    partes, ini = [], a
    while b - ini > 2.6:
        alvo = ini + min(2.2, (b - ini) / 2)
        cand = [w[0] for w in pals if ini + 1.0 < w[0] < b - 0.8]
        if not cand: break
        cut = min(cand, key=lambda x: abs(x - alvo)) - 0.02
        partes.append((ini, cut)); ini = cut
    partes.append((ini, b))
    for x, y in partes: cortes.append({'clipe': c, 'a': round(x, 3), 'b': round(y, 3), 'fala': k})
# tempo de saída
t = 0
for i, ct in enumerate(cortes):
    ct['ini'] = round(t, 3); t += ct['b'] - ct['a']; ct['fim'] = round(t, 3); ct['n'] = i
TOTAL = t + 0.6  # respiro no fim (o card do CTA segura)

def _x(): pass
def saida(c, ts):  # tempo de um ponto do clipe na linha de saída
    for ct in cortes:
        if ct['clipe'] == c and ct['a'] - 0.001 <= ts <= ct['b'] + 0.001: return ct['ini'] + ts - ct['a']
    best = min((ct for ct in cortes if ct['clipe'] == c), key=lambda ct: min(abs(ts - ct['a']), abs(ts - ct['b'])))
    return best['ini'] if ts < best['a'] else best['fim']

# legendas: as palavras corrigidas, no tempo das palavras do Whisper, em blocos de 1 a 3 palavras
ARTIGOS = {'o', 'a', 'os', 'as', 'e', 'de', 'do', 'da', 'no', 'na', 'em', 'um', 'uma', 'que', 'com', 'pelo', 'seu', 'é'}
blocos = []
for k, (c, a, b, txt) in enumerate(FALAS):
    ws = [w for w in W[str(c)] if a - 0.05 <= w[0] < b]
    frases = [f.split() for f in txt.split('/')]
    cor = [p for f in frases for p in f]
    tempos = [saida(c, ws[min(len(ws) - 1, round(i * len(ws) / len(cor)))][0]) for i in range(len(cor))]
    base = 0
    for fr in frases:
        i = 0
        while i < len(fr):
            j, letras = i, 0
            while j < len(fr) and (j == i or (letras + len(fr[j]) + 1 <= 18 and j - i < 3)):
                letras += len(fr[j]) + 1; j += 1
            if j < len(fr) and len(fr) - j == 1 and letras + len(fr[j]) <= 22: j += 1   # sem palavra sozinha no fim
            while j - 1 > i and fr[j - 1].lower() in ARTIGOS and j < len(fr) and any(len(w) > 3 for w in fr[i:j - 1]): j -= 1
            blocos.append({'txt': ' '.join(fr[i:j]).upper(), 'ini': tempos[base + i], 'fala': k})
            i = j
        base += len(fr)
for i, bl in enumerate(blocos):
    bl['fim'] = blocos[i + 1]['ini'] if i + 1 < len(blocos) and blocos[i + 1]['fala'] == bl['fala'] else max(bl['ini'] + 0.4, max(ct['fim'] for ct in cortes if ct['fala'] == bl['fala']))
cta_t = saida(4, CTA_EM)

# por quadro
ZOOMS = [1, 1.07, 1.02, 1.1, 1.04, 1.08]
falaIni = {k: min(ct['ini'] for ct in cortes if ct['fala'] == k) for k in range(len(FALAS))}
falaFim = {k: max(ct['fim'] for ct in cortes if ct['fala'] == k) for k in range(len(FALAS))}
quadros = []
for f in range(round(TOTAL * FPS)):
    tt = f / FPS
    ct = next((x for x in cortes if x['ini'] <= tt < x['fim']), cortes[-1])
    k = ct['fala']
    src = ct['a'] + (tt - ct['ini']) if tt < ct['fim'] else ct['b']
    face = min(round(src * FPS) + 1, {1: 304, 2: 544, 3: 577, 4: 427}[ct['clipe']])
    u = (tt - falaIni[k]) / max(0.01, falaFim[k] - falaIni[k])
    t3 = L3D[k] + min(1, u) * (L3D[k + 1] - L3D[k])
    bl = next((b for b in blocos if b['ini'] <= tt < b['fim']), None)
    quadros.append({
        'modo': 'cheia' if k in CHEIA else 'cartao',
        'q3d': min(2129, round(t3 * FPS)), 'y0': Y0[k],
        'clipe': ct['clipe'], 'face': face, 'zoom': ZOOMS[ct['n'] % len(ZOOMS)] + min(1, (tt - ct['ini']) / 10) * 0.03,
        'push': 1 + 0.03 * min(1, (tt - falaIni[k]) / 6),
        'chip': bl['txt'] if bl else '', 'cta': round(tt - cta_t, 3) if tt >= cta_t else None,
    })
json.dump({'fps': FPS, 'total': TOTAL, 'quadros': quadros}, open('plano.json', 'w'), ensure_ascii=False)
json.dump({'cortes': cortes, 'blocos': blocos, 'cta': cta_t}, open('cortes.json', 'w'), ensure_ascii=False, indent=1)
# voz: os trechos colados, com micro fade
partes = ';'.join(f"[{ct['clipe'] - 1}:a]atrim={ct['a']}:{ct['b']},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={ct['b'] - ct['a'] - 0.015:.3f}:d=0.015[p{i}]" for i, ct in enumerate(cortes))
grafo = partes + ';' + ''.join(f'[p{i}]' for i in range(len(cortes))) + f"concat=n={len(cortes)}:v=0:a=1,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=9,apad=pad_dur=1[a]"
cmd = ['ffmpeg', '-v', 'error', '-y'] + sum([['-i', f'rosto/g{c}.wav'] for c in range(1, 5)], []) + ['-filter_complex', grafo, '-map', '[a]', '-t', f'{TOTAL:.3f}', 'voz.wav']
subprocess.run(cmd, check=True)
print(f'{len(cortes)} cortes, {len(blocos)} legendas, {TOTAL:.2f} s, CTA em {cta_t:.2f} s')
