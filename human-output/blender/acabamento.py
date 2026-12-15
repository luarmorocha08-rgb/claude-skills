"""Acabamento dos quadros: brilho (bloom) nas luzes, vinheta leve e o texto da cena no alto.
Uso: python3 acabamento.py <entrada.png> <saida.png> <cena>"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONTES = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'motion-design', 'caminho-do-garcom', 'marca', 'fontes')
TEXTOS = {
    'c1': [('Sexta à noite,', None), ('casa cheia', 'casa cheia')],
    'm1': [('Sexta à noite,', None), ('casa cheia', 'casa cheia')],
    'c2': [('No tamanho real,', 'tamanho real'), ('em cima da mesa', None)],
    'm2': [('Da tela pra mesa,', 'mesa'), ('no tamanho real', None)],
    'c3': [('O garçom volta', None), ('a atender', 'atender')],
    'm3': [('Tempo pra atender', None), ('de verdade', 'de verdade')],
    'c4': [('Menos erro', None), ('Mesa girando', None), ('Equipe atendendo', 'atendendo')],
    'm4': [('Menos erro', None), ('Mesa girando', None), ('Equipe atendendo', 'atendendo')],
}
CREME = (246, 239, 230)
GRAD = [(255, 244, 223), (255, 216, 148), (255, 181, 71), (242, 134, 46)]

def bloom(img):
    a = np.asarray(img).astype(np.float32) / 255
    lum = a.max(axis=2, keepdims=True)
    alto = np.clip((lum - 0.86) / 0.14, 0, 1) * a
    alto_img = Image.fromarray((alto * 255).astype(np.uint8))
    w = img.width
    g1 = np.asarray(alto_img.filter(ImageFilter.GaussianBlur(w * 0.012))).astype(np.float32) / 255
    g2 = np.asarray(alto_img.filter(ImageFilter.GaussianBlur(w * 0.04))).astype(np.float32) / 255
    out = 1 - (1 - a) * (1 - np.clip(g1 * 0.4 + g2 * 0.32, 0, 1))  # screen
    # vinheta leve e escurecimento no alto para o texto respirar
    h, w_ = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w_]
    r = np.sqrt(((xx - w_ / 2) / (w_ * 0.75)) ** 2 + ((yy - h * 0.55) / (h * 0.75)) ** 2)
    vin = np.clip(1 - 0.35 * np.clip(r - 0.35, 0, 1) ** 1.5, 0, 1)[..., None]
    topo = np.clip(1 - 0.8 * np.clip(1 - yy / (h * 0.4), 0, 1) ** 1.4, 0, 1)[..., None]
    return Image.fromarray((np.clip(out * vin * topo, 0, 1) * 255).astype(np.uint8))

def gradiente(w, h):
    g = Image.new('RGB', (w, h))
    px = g.load()
    for x in range(w):
        t = x / max(1, w - 1) * (len(GRAD) - 1); i = min(int(t), len(GRAD) - 2); f = t - i
        c = tuple(int(GRAD[i][k] * (1 - f) + GRAD[i + 1][k] * f) for k in range(3))
        for y in range(h): px[x, y] = c
    return g

def texto(img, linhas):
    sombra, camada = camadas_texto(img.size, linhas)
    base = Image.alpha_composite(img.convert('RGBA'), sombra)
    return Image.alpha_composite(base, camada).convert('RGB')

def camadas_texto(tamanho, linhas, total=None, pular=0):
    """devolve (sombra, letras) como camadas RGBA, para animar a entrada do texto"""
    W, H = tamanho
    tam = int(W * (0.115 if (total or len(linhas)) < 3 else 0.098))
    fonte = ImageFont.truetype(os.path.join(FONTES, 'InterDisplay-Regular.otf'), tam)
    entre = int(tam * 1.08)
    y = int(H * 0.115) + pular * entre
    sombra = Image.new('L', tamanho, 0); ds = ImageDraw.Draw(sombra)
    camada = Image.new('RGBA', tamanho, (0, 0, 0, 0)); dc = ImageDraw.Draw(camada)
    for linha, dest in linhas:
        largura = dc.textlength(linha, font=fonte) - tam * 0.03 * len(linha) * 0  # tracking natural da Inter Display
        x = (W - largura) / 2
        ds.text((x, y + tam * 0.04), linha, font=fonte, fill=200)
        if dest and dest in linha:
            ini = linha.index(dest)
            antes = linha[:ini]
            dc.text((x, y), antes, font=fonte, fill=CREME + (255,))
            xd = x + dc.textlength(antes, font=fonte)
            wd = int(dc.textlength(dest, font=fonte)) + 4
            mask = Image.new('L', tamanho, 0); ImageDraw.Draw(mask).text((xd, y), dest, font=fonte, fill=255)
            gr = gradiente(wd, H)
            full = Image.new('RGBA', tamanho, (0, 0, 0, 0)); full.paste(gr, (int(xd), 0))
            full.putalpha(mask)
            camada = Image.alpha_composite(camada, full); dc = ImageDraw.Draw(camada)
            depois = linha[ini + len(dest):]
            if depois: dc.text((xd + dc.textlength(dest, font=fonte), y), depois, font=fonte, fill=CREME + (255,))
        else:
            dc.text((x, y), linha, font=fonte, fill=CREME + (255,))
        y += entre
    sombra = sombra.filter(ImageFilter.GaussianBlur(tam * 0.18))
    preto = Image.new('RGBA', tamanho, (8, 5, 3, 255)); preto.putalpha(sombra.point(lambda v: int(v * 0.75)))
    return preto, camada

if __name__ == '__main__':
    ent, sai, cena = sys.argv[1:4]
    img = bloom(Image.open(ent).convert('RGB'))
    if cena in TEXTOS: img = texto(img, TEXTOS[cena])
    img.save(sai)
