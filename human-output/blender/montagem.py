"""Finaliza a animação: quadros 540x960 -> 1080x1920 com brilho, vinheta e o texto entrando;
gera um MP4 por cena (limpo e com texto) e o filme de cada conceito.
Uso: python3 montagem.py <pasta_quadros> <pasta_saida> [cenas...]"""
import sys, os, subprocess, shutil
from multiprocessing import Pool
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import acabamento as A

FPS = 24
W, H = 1080, 1920
CONCEITOS = {'caminho-do-garcom': ['c1', 'c2', 'c3', 'c4'], 'maquete': ['m1', 'm2', 'm3', 'm4']}

def suave(x):
    x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3

def _quadro(job):
    ent, limpo, comtexto, cena, f = job
    img = Image.open(ent).convert('RGB').resize((W, H), Image.LANCZOS)
    img = A.bloom(img)
    img.save(limpo)
    sombra, linhas = _camadas[cena]
    t = (f - 1) / FPS
    base = img.convert('RGBA')
    # o texto entra subindo 24 px e acendendo, linha por linha (0,35 s de intervalo)
    k_s = suave((t - 0.3) / 0.7)
    if k_s > 0:
        s = sombra.copy(); s.putalpha(s.getchannel('A').point(lambda v: int(v * k_s)))
        base = Image.alpha_composite(base, s)
    for i, (camada, caixa) in enumerate(linhas):
        k = suave((t - 0.3 - 0.35 * i) / 0.6)
        if k <= 0: continue
        c = camada.copy(); c.putalpha(c.getchannel('A').point(lambda v: int(v * k)))
        dy = int(24 * (1 - k))
        tela = Image.new('RGBA', (W, H), (0, 0, 0, 0)); tela.paste(c, (0, dy))
        base = Image.alpha_composite(base, tela)
    base.convert('RGB').save(comtexto)

_camadas = {}
def preparar_camadas(cena):
    """separa as linhas do texto em camadas próprias, para entrarem uma de cada vez"""
    linhas = A.TEXTOS[cena]
    sombra, _ = A.camadas_texto((W, H), linhas)
    camadas = [(A.camadas_texto((W, H), [l], total=len(linhas), pular=i)[1], i) for i, l in enumerate(linhas)]
    return sombra, camadas

def ffmpeg(padrao, saida):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', padrao,
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', saida], check=True)

def concatenar(arquivos, saida):
    lista = saida + '.txt'
    with open(lista, 'w') as f:
        for a in arquivos: f.write(f"file '{os.path.abspath(a)}'\n")
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', saida], check=True)
    os.remove(lista)

if __name__ == '__main__':
    QUADROS, SAIDA = sys.argv[1], sys.argv[2]
    cenas = sys.argv[3:] or ['c1', 'c2', 'c3', 'c4', 'm1', 'm2', 'm3', 'm4']
    tmp = os.path.join(QUADROS, '_final')
    os.makedirs(os.path.join(SAIDA, 'cenas'), exist_ok=True)
    for cena in cenas:
        _camadas[cena] = preparar_camadas(cena)
        pl, pt = os.path.join(tmp, cena, 'limpo'), os.path.join(tmp, cena, 'texto')
        os.makedirs(pl, exist_ok=True); os.makedirs(pt, exist_ok=True)
        fs = sorted(x for x in os.listdir(os.path.join(QUADROS, cena)) if x.endswith('.png'))
        jobs = [(os.path.join(QUADROS, cena, x), os.path.join(pl, x), os.path.join(pt, x), cena, int(x[:4])) for x in fs]
        with Pool(4) as p: p.map(_quadro, jobs, chunksize=4)
        ffmpeg(os.path.join(pl, '%04d.png'), os.path.join(SAIDA, 'cenas', f'{cena}_limpo.mp4'))
        ffmpeg(os.path.join(pt, '%04d.png'), os.path.join(SAIDA, 'cenas', f'{cena}_texto.mp4'))
        print('ok', cena, len(fs), 'quadros', flush=True)
    for nome, cs in CONCEITOS.items():
        if all(os.path.exists(os.path.join(SAIDA, 'cenas', f'{c}_texto.mp4')) for c in cs):
            concatenar([os.path.join(SAIDA, 'cenas', f'{c}_texto.mp4') for c in cs], os.path.join(SAIDA, f'{nome}.mp4'))
            concatenar([os.path.join(SAIDA, 'cenas', f'{c}_limpo.mp4') for c in cs], os.path.join(SAIDA, f'{nome}_limpo.mp4'))
            print('filme', nome, flush=True)
