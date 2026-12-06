r"""A foto de perfil do Instagram em pixel art, para o card do CTA ("Seguir @...") da edição 2.

    python perfil_pixel.py --baixar <usuario> <pasta>          baixa a foto atual do perfil
    python perfil_pixel.py <foto> <saida.png> [--celulas 26] [--cores 16] [--recorte x0,y0,x1,y1] [--brilho 1.3]

--baixar lê a prévia de link do perfil (a mesma que o WhatsApp mostra) e grava <pasta>/foto_instagram.jpg.
Ela vem em 100 x 100, o que basta: o avatar final tem 26 x 26 pixels. A API do Instagram responde 401
sem login, e trocar o tamanho no endereço da imagem dá 403 (o endereço é assinado).

O recorte é em frações da foto (0 a 1). O padrão foi acertado na foto do Kaio de 25/10/2026 (rosto
um pouco à esquerda do centro, ombros embaixo); para outra foto, confira e ajuste. A saída tem N x N
pixels e o reel mostra com image-rendering: pixelated, numa bolinha de ~130 px: com 26 células cada
pixel vira um quadradinho de 5 px, que aparece no celular. Mais células = mais detalhe, mas o efeito
de pixel some; menos de 22 o rosto deixa de ser reconhecível.
"""
import re
import sys
import urllib.request
from html import unescape
from pathlib import Path

UA = "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)"


def baixar(usuario, pasta):
    pasta = Path(pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    pedido = urllib.request.Request(f"https://www.instagram.com/{usuario}/", headers={"User-Agent": UA})
    html = urllib.request.urlopen(pedido, timeout=30).read().decode("utf-8", "replace")
    m = re.search(r'og:image"\s+content="([^"]+)"|content="([^"]+)"\s+property="og:image"', html)
    if not m:
        sys.exit("o Instagram não mandou a prévia do perfil (og:image); peça a foto para a pessoa")
    url = unescape(m.group(1) or m.group(2))
    destino = pasta / "foto_instagram.jpg"
    destino.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=30).read())
    print(f"ok: {destino} ({destino.stat().st_size} bytes)")


def pixelar(foto, saida, celulas=26, cores=16, recorte=(0.18, 0.02, 0.76, 0.60), brilho=1.3):
    from PIL import Image, ImageEnhance, ImageFilter, ImageOps

    img = Image.open(foto).convert("RGB")
    w, h = img.size
    x0, y0, x1, y1 = recorte
    img = img.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)))
    # foto de perfil costuma ser escura: estica o histograma e clareia os meios-tons
    img = ImageOps.autocontrast(img, cutoff=1)
    if brilho != 1.0:
        img = img.point(lambda v: round(255 * (v / 255) ** (1 / brilho)))
    img = ImageEnhance.Color(img).enhance(1.15)
    # alisa antes de reduzir: as áreas viram manchas chapadas, que é o que lê como pixel art
    img = img.resize((celulas * 4, celulas * 4), Image.Resampling.LANCZOS).filter(ImageFilter.MedianFilter(5))
    img = img.resize((celulas, celulas), Image.Resampling.BOX)
    img = img.quantize(colors=cores, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
    Path(saida).parent.mkdir(parents=True, exist_ok=True)
    img.save(saida)
    print(f"ok: {saida} ({celulas} x {celulas}, {cores} cores)")


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["--baixar"] and len(args) == 3:
        baixar(args[1], args[2])
    elif len(args) >= 2:
        opc = {"--celulas": 26, "--cores": 16}
        rec = (0.18, 0.02, 0.76, 0.60)
        brilho = 1.3
        for k, v in zip(args[2::2], args[3::2]):
            if k == "--recorte":
                rec = tuple(float(x) for x in v.split(","))
            elif k == "--brilho":
                brilho = float(v)
            elif k in opc:
                opc[k] = int(v)
        pixelar(args[0], args[1], opc["--celulas"], opc["--cores"], rec, brilho)
    else:
        sys.exit(__doc__)
