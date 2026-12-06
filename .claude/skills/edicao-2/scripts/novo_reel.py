r"""Cria um reel novo na EDIÇÃO 2 dentro do projeto Remotion.

    python novo_reel.py <slug> [--projeto caminho] [--exemplo] [--atualizar-kit]

Copia o kit (assets/kit) para src/reels/<slug>/, mais o roteiro de modelo, e põe em public/ as
fontes, o boneco pixel e a foto de perfil em pixel (só o que faltar). Cria src/edicao2-<slug>.tsx,
o ponto de entrada do render.

    --exemplo        copia também as 19 cenas, o roteiro e os sons do reel de origem (os mods do Claude)
    --atualizar-kit  só recopia o kit num reel que já existe (não toca em cenas, roteiro, sons.json,
                     Capa.tsx nem rosto.ts). Peças novas de um reel ficam em pecas.tsx, fora do kit.
"""
import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path.home() / ".claude" / "skills" / "reel-blocos-papel" / "scripts"))
from comum import Reel, argumentos  # noqa: E402

SKILL = Path(__file__).resolve().parent.parent
KIT = SKILL / "assets" / "kit"
EXEMPLO = SKILL / "assets" / "exemplo-mod"
PUBLICO = SKILL / "assets" / "public"
PREVIA = Path.home() / ".claude" / "skills" / "reel-blocos-papel" / "scripts" / "previa-blocos.mjs"
POR_REEL = {"Capa.tsx", "rosto.ts"}  # o kit traz um modelo, mas cada reel edita o seu

slug, projeto, resto = argumentos("[--exemplo] [--atualizar-kit]")
reel = Reel(slug, projeto)
atualizar = "--atualizar-kit" in resto

if atualizar:
    if not reel.src.exists():
        sys.exit(f"{reel.src} não existe")
    for arq in KIT.iterdir():
        if arq.is_file() and arq.name not in POR_REEL:
            shutil.copy2(arq, reel.src / arq.name)
    print(f"kit atualizado em {reel.src}")
    sys.exit(0)

if reel.src.exists():
    sys.exit(f"{reel.src} já existe (para só renovar o kit: --atualizar-kit)")
reel.cenas.mkdir(parents=True)
for arq in KIT.iterdir():
    if arq.is_file():
        shutil.copy2(arq, reel.src / arq.name)
if "--exemplo" in resto:
    shutil.copy2(EXEMPLO / "roteiro.json", reel.src / "roteiro.json")
    shutil.copy2(EXEMPLO / "sons.json", reel.src / "sons.json")
    for cena in (EXEMPLO / "cenas").glob("*.tsx"):
        shutil.copy2(cena, reel.cenas / cena.name)
else:
    shutil.copy2(SKILL / "assets" / "modelos" / "roteiro.json", reel.src / "roteiro.json")
    (reel.src / "sons.json").write_text("{}\n", encoding="utf-8")

# public/: fontes, boneco e foto de perfil, só o que faltar (outros reels usam os mesmos arquivos)
novos = 0
for arq in PUBLICO.rglob("*"):
    if arq.is_file():
        destino = projeto / "public" / arq.relative_to(PUBLICO)
        if not destino.exists():
            destino.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(arq, destino)
            novos += 1
if not (projeto / "previa-blocos.mjs").exists() and PREVIA.exists():
    shutil.copy2(PREVIA, projeto / "previa-blocos.mjs")

entrada = projeto / "src" / f"edicao2-{slug}.tsx"
entrada.write_text(
    f"""// Ponto de entrada só do reel "{slug}" (skill edicao-2).
//   npx remotion render src/edicao2-{slug}.tsx Reel out/reel_{slug}.mp4 --gl=angle --concurrency=1
//   npx remotion still  src/edicao2-{slug}.tsx Capa out/capa_reel_{slug}.png --gl=angle
import {{ Composition, Still, registerRoot }} from "remotion";
import {{ Capa }} from "./reels/{slug}/Capa";
import {{ DURACAO, Reel }} from "./reels/{slug}/Reel";

registerRoot(() => (
  <>
    <Composition id="Reel" component={{Reel}} fps={{30}} durationInFrames={{DURACAO}} width={{1080}} height={{1920}} defaultProps={{{{ voiceover: "vo/{slug}_tech.wav" }}}} />
    <Still id="Capa" component={{Capa}} width={{1080}} height={{1920}} />
  </>
));
""",
    encoding="utf-8",
    newline="\n",
)
print(f"ok: {reel.src} ({'com o exemplo dos mods' if '--exemplo' in resto else 'roteiro de modelo'}), {novos} arquivo(s) novo(s) em public/, entrada {entrada.name}")
print("próximo: escreva o roteiro.json -> narracao.py (reel-blocos-papel) -> alinhar.py -> rascunhos.py")
