# Refúgio Container Beach

Estudo preliminar de hospedagem com dois containers em terreno de 5 × 25 m.

- `apresentacao-A3.pdf`: capa, planta e renders.
- `planta-baixa-A2.pdf` / `.svg`: planta cotada e corte, 1:50 em A2.
- `imagens/`: renders e planta em imagem.
- `index.html`: apresentação com a análise de viabilidade.
- `ambiente3d/`: passeio 3D para navegador (caminhar, dia/noite, vista de cima). Precisa ser aberto por um servidor: `python -m http.server`.
- `blender/refugio.blend`: modelo 3D. `medidas.py` guarda todas as medidas; `modelo.py` gera o modelo e os renders; `planta.py` gera a planta.

```
pip install bpy==5.3.1            # Python 3.13
python blender/modelo.py saida 0.87 64            # todas as vistas
python blender/modelo.py saida 0.3 14 05 blend    # teste rápido de uma vista + .blend
python blender/planta.py planta-baixa.svg
python blender/texturas.py ambiente3d                # exige numpy, scipy e pillow
python blender/web3d.py ambiente3d 48 3072           # geometria e luz do passeio 3D
```

Ao mudar `medidas.py`, revise móveis e câmeras em `modelo.py` e obstáculos em `ambiente3d/mundo.js`: parte deles usa posição fixa.
Sem valor de projeto legal ou executivo.
