r"""A gravação do ROSTO na edição 2: corta vídeo e voz nos MESMOS pontos (as tomadas boas), aperta as
pausas longas com corte seco, corrige a cor (HDR do iPhone), enquadra no painel de baixo e trata a voz.

    python montar_rosto.py <slug> <gravacao> <tomadas.json> [opções] [--projeto caminho]

    <gravacao>      o vídeo do celular (MOV/MP4), vertical
    <tomadas.json>  as tomadas boas no formato da skill voz-gravada:
                    {"tomadas": [{"de": 0.75, "ate": 7.90, "texto": "a frase como foi dita"}, ...]}
                    (escolha com o analisar.py da voz-gravada, que também abre vídeo)

Enquadramento: com o OpenCV ("opencv-python-headless<5", que traz o detector de rosto), o script acha o
rosto em ~12 quadros e enquadra como na referência (rosto com ~40% da largura do painel, olhos a 36% da
altura). Ele imprime os valores que usou; para corrigir, passe só o que quer mudar:
    --largura 0.8      largura da janela, em fração da largura do vídeo (menor = rosto maior)
    --topo 0.25        onde a janela começa, em fração da altura do vídeo (maior = rosto mais alto no painel)
    --centro 0.5       centro horizontal da janela (0.45 = puxa para a esquerda)

Opções
    --apertar 0.45     pausa dentro de uma tomada maior que isso (s) vira corte seco; 0 = não corta
    --cauda 1.0        segundos de imagem depois da última tomada (o reel tem ~1 s de respiro no fim)
    --cor "filtros"    troca a correção de cor (ffmpeg -vf)
    --so-audio         refaz só a voz e os tempos, sem gerar os quadros

Saídas (no projeto Remotion)
    public/<slug>/rosto/0000.jpg ...   um quadro por frame do reel, 1188 x 1266 (o painel com folga para o zoom)
    src/reels/<slug>/rosto.ts          { pasta, quadros }: o painel de baixo passa a mostrar a gravação
    audio/<slug>/voz.wav, voz_16k.wav, falas.json, cortes.json
    out/<slug>/rosto_previa.jpg        8 quadros para conferir o enquadramento

Depois: alinhar.py (reel-blocos-papel) -> sons.py -> audio.py -> render.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path.home() / ".claude" / "skills" / "reel-blocos-papel" / "scripts"))
from comum import FPS, SR, Reel, argumentos, ffmpeg  # noqa: E402

slug, projeto, resto = argumentos("<gravacao> <tomadas.json> [opções]")
if len(resto) < 2:
    sys.exit(__doc__)
GRAV = Path(resto[0]).resolve()
TOMADAS = json.loads(Path(resto[1]).read_text(encoding="utf-8-sig"))["tomadas"]  # -sig: o PowerShell grava com BOM
opc, k = {}, 2
while k < len(resto):
    if resto[k] == "--so-audio":
        opc[resto[k]], k = "1", k + 1
    else:
        opc[resto[k]], k = (resto[k + 1] if k + 1 < len(resto) else ""), k + 2
SO_AUDIO = "--so-audio" in opc
APERTAR = float(opc.get("--apertar", 0.45))
CAUDA = float(opc.get("--cauda", 1.0))
reel = Reel(slug, projeto)
FF = ffmpeg(projeto)
SAIDA_W, SAIDA_H = 1188, 1266  # o painel (1080 x 1150) com 10% de folga para o zoom; par (o zscale exige)

# HLG/PQ (BT.2020, 10 bit) -> SDR BT.709 com tone mapping, depois contraste e cor (o do reel gemini2,
# aprovado pelo Kaio). desat dessatura os realces estourados (sem isso a camiseta branca sai rosa).
COR_HDR = ("zscale=t=linear:npl=330,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0.5,"
           "zscale=t=bt709:m=bt709:r=tv,format=yuv420p,"
           "curves=all='0/0 0.22/0.14 0.5/0.50 0.78/0.85 1/1',eq=saturation=1.3")
COR_SDR = "format=yuv420p,eq=contrast=1.04:saturation=1.08"

# A voz: sem redutor de ruído (deixa metálica). Corta o médio embolado da sala, devolve presença e
# brilho, segura o sibilo, abafa o eco entre as palavras e nivela (cadeia do reel gemini2).
VOZ = ("highpass=f=80,equalizer=f=450:t=q:w=1.1:g=-4,equalizer=f=900:t=q:w=1.4:g=-1.5,"
       "equalizer=f=3200:t=q:w=1.2:g=3,highshelf=f=7500:g=4.5,deesser=i=0.3:m=0.5:f=0.5,"
       "agate=threshold=0.012:ratio=1.6:attack=4:release=160:range=0.35,"
       "acompressor=threshold=-22dB:ratio=3:attack=12:release=140:makeup=4,alimiter=limit=0.89")


def roda(args, saida=False):
    p = subprocess.run([FF, "-hide_banner", *args], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if p.returncode:
        sys.exit(p.stderr[-3000:])
    return p.stderr if saida else None


# 1. o que é a gravação: tamanho já girado, HDR ou não, duração
info = subprocess.run([FF, "-hide_banner", "-i", str(GRAV)], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
mv = re.search(r"Stream #\S+.*Video: .*?, (\d{2,5})x(\d{2,5})", info)
if not mv:
    sys.exit(f"não achei o vídeo em {GRAV}")
W, H = int(mv.group(1)), int(mv.group(2))
rot = re.search(r"rotation of (-?[\d.]+)", info)
if rot and abs(abs(float(rot.group(1))) - 90) < 1:
    W, H = H, W  # o ffmpeg gira sozinho ao decodificar (vídeo de celular em pé vem deitado com rotação)
hdr = bool(re.search(r"arib-std-b67|smpte2084", info))
md = re.search(r"Duration: (\d+):(\d+):([\d.]+)", info)
DUR_GRAV = int(md.group(1)) * 3600 + int(md.group(2)) * 60 + float(md.group(3))
COR = opc.get("--cor", COR_HDR if hdr else COR_SDR)
print(f"gravação {W}x{H} (já em pé), {DUR_GRAV:.1f} s, {'HDR -> tone mapping' if hdr else 'SDR'}")

# 2. os trechos: cada tomada, partida nas pausas longas (corte seco no vídeo e na voz juntos)
silencios = []
if APERTAR > 0:
    sd = roda(["-i", str(GRAV), "-vn", "-af", "silencedetect=noise=-32dB:d=0.3", "-f", "null", "-"], saida=True)
    ini = None
    for linha in sd.splitlines():
        if "silence_start" in linha:
            ini = float(linha.split("silence_start:")[1].split()[0])
        elif "silence_end" in linha and ini is not None:
            silencios.append((ini, float(linha.split("silence_end:")[1].split("|")[0])))
            ini = None
trechos = []  # (de, ate, texto ou None)
for t in TOMADAS:
    a, b = float(t["de"]), float(t["ate"])
    pedacos, cur = [], a
    for s0, s1 in silencios:
        if s0 > a + 0.1 and s1 < b - 0.1 and s1 - s0 >= APERTAR:
            pedacos.append((cur, s0 + 0.06))
            cur = s1 - 0.06
    pedacos.append((cur, b))
    for k, (x, y) in enumerate(pedacos):
        if y - x >= 3 / FPS:
            trechos.append((x, y, t.get("texto") if k == 0 else None))

# 3. o enquadramento: acha o rosto (OpenCV) e põe como na referência; as opções da linha de comando mandam
# a caixa do detector (Haar) é ~20% mais larga que o rosto: 0.47 dela = rosto com ~40% da largura do
# painel, como na referência; olhos a 36% da altura do painel (acertado na gravação do reel gemini2)
ALVO_LARGURA, ALVO_OLHOS = 0.47, 0.36


def acha_rosto():
    """caixa mediana do rosto (x, y, l, a em fração do quadro em pé) em ~12 quadros das tomadas"""
    try:
        import cv2
    except ImportError:
        print("  (sem OpenCV: enquadramento padrão; para o automático, pip install \"opencv-python-headless<5\")")
        return None
    cascata = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    png = reel.aud / "_quadro_rosto.png"
    reel.aud.mkdir(parents=True, exist_ok=True)
    instantes = [de + (ate - de) * f for de, ate, _ in trechos for f in (0.3, 0.7)][:12]
    caixas = []
    for t in instantes:
        roda(["-loglevel", "error", "-y", "-ss", f"{t:.2f}", "-i", str(GRAV), "-frames:v", "1", "-vf", "scale=540:-2", str(png)])
        img = cv2.imread(str(png), cv2.IMREAD_GRAYSCALE)
        if img is None:
            continue
        rostos = cascata.detectMultiScale(img, scaleFactor=1.1, minNeighbors=6, minSize=(50, 50))
        if len(rostos):
            x, y, l, a = max(rostos, key=lambda r: r[2] * r[3])
            caixas.append((x / img.shape[1], y / img.shape[0], l / img.shape[1], a / img.shape[0]))
    png.unlink(missing_ok=True)
    if len(caixas) < 3:
        print(f"  rosto achado em só {len(caixas)} quadro(s): enquadramento padrão")
        return None
    med = lambda k: sorted(c[k] for c in caixas)[len(caixas) // 2]  # noqa: E731
    return med(0), med(1), med(2), med(3)


rosto = None if SO_AUDIO else acha_rosto()
if rosto:
    fx, fy, fl, fa = rosto
    larg_auto = min(1.0, max(0.45, fl / ALVO_LARGURA))
    ch_frac = larg_auto * W * 1150 / 1080 / H  # altura da janela em fração da altura do vídeo
    topo_auto = (fy + 0.40 * fa) - ALVO_OLHOS * ch_frac  # os olhos ficam a ~40% da caixa do detector
    auto = {"--largura": larg_auto, "--topo": topo_auto, "--centro": fx + fl / 2}
    print(f"  rosto em x {fx:.2f} y {fy:.2f} ({fl:.2f} x {fa:.2f} do quadro) -> --largura {larg_auto:.2f} --topo {topo_auto:.3f} --centro {fx + fl / 2:.2f}")
else:
    auto = {"--largura": 0.8, "--topo": 0.25, "--centro": 0.5}
LARG = float(opc.get("--largura", auto["--largura"]))
TOPO = float(opc.get("--topo", auto["--topo"]))
CENTRO = float(opc.get("--centro", auto["--centro"]))

# 4. tempos em frames inteiros: vídeo e voz ficam exatamente do mesmo tamanho
plano, pos = [], 0
for de, ate, texto in trechos:
    n = round((ate - de) * FPS)
    plano.append({"de": round(de, 3), "n": n, "inicio": pos, "texto": texto})
    pos += n
total = pos
cauda = min(round(CAUDA * FPS), max(0, int((DUR_GRAV - trechos[-1][1]) * FPS) - 1))
print(f"{len(TOMADAS)} tomadas -> {len(trechos)} trechos (pausas acima de {APERTAR} s viraram corte), {total / FPS:.2f} s de fala")

# 5. os quadros do rosto
pasta = reel.projeto / "public" / slug / "rosto"
if not SO_AUDIO:
    pasta.mkdir(parents=True, exist_ok=True)
    for velho in pasta.glob("*.jpg"):
        velho.unlink()
    cw = min(W, int(W * LARG) // 2 * 2)
    ch = min(H, int(cw * 1150 / 1080) // 2 * 2)
    cx = max(0, min(W - cw, int(W * CENTRO - cw / 2)))
    cy = max(0, min(H - ch, int(H * TOPO)))
    janela = f"crop={cw}:{ch}:{cx}:{cy},scale={SAIDA_W}:{SAIDA_H}:flags=lanczos,fps={FPS},{COR}"
    for k, p in enumerate(plano):
        n = p["n"] + (cauda if k == len(plano) - 1 else 0)
        roda(["-loglevel", "error", "-y", "-ss", f"{p['de']:.3f}", "-i", str(GRAV), "-an", "-vf", janela,
              "-frames:v", str(n), "-q:v", "3", "-start_number", str(p["inicio"]), str(pasta / "%04d.jpg")])
        print(f"  trecho {k + 1:2d}/{len(plano)}: {p['de']:7.2f} s, {n:3d} quadros", flush=True)
    quadros = len(list(pasta.glob("*.jpg")))
    if quadros < total:
        print(f"  ATENÇÃO: {quadros} quadros para {total} frames de fala (a gravação acabou antes?)")
    (reel.src / "rosto.ts").write_text(
        "/**\n * A gravação do rosto que vai no painel de baixo. GERADO por montar_rosto.py (skill edicao-2).\n"
        " * `quadros` = 0: sem gravação, o painel mostra o boneco pixel falando (prévia).\n */\n"
        f'export const ROSTO = {{ pasta: "{slug}/rosto", quadros: {quadros} }};\n', encoding="utf-8", newline="\n")
    # folha para conferir o enquadramento
    (reel.out / slug).mkdir(parents=True, exist_ok=True)
    passo = max(1, quadros // 8)
    roda(["-loglevel", "error", "-y", "-framerate", str(FPS), "-start_number", "0", "-i", str(pasta / "%04d.jpg"),
          "-vf", f"select='not(mod(n\\,{passo}))',scale=297:-1,tile=4x2", "-frames:v", "1", str(reel.out / slug / "rosto_previa.jpg")])
    print(f"ok: {quadros} quadros em {pasta} | prévia: {reel.out / slug / 'rosto_previa.jpg'}")

# 6. a voz: os mesmos trechos, com fade de 8 ms em cada emenda (sem clique), tratada e em -16 LUFS
reel.aud.mkdir(parents=True, exist_ok=True)
fc = []
for k, p in enumerate(plano):
    d = p["n"] / FPS
    fc.append(f"[0:a]atrim=start={p['de']:.3f}:duration={d:.4f},asetpts=PTS-STARTPTS,"
              f"afade=t=in:d=0.008,afade=t=out:st={d - 0.008:.4f}:d=0.008[a{k}]")
fc.append("".join(f"[a{k}]" for k in range(len(plano))) + f"concat=n={len(plano)}:v=0:a=1,{VOZ}[o]")
bruta = reel.aud / "voz_rosto_bruta.wav"
roda(["-loglevel", "error", "-y", "-i", str(GRAV), "-filter_complex", ";".join(fc), "-map", "[o]", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", str(bruta)])
med = roda(["-i", str(bruta), "-af", "loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"], saida=True)
med = json.loads(med[med.rindex("{"):med.rindex("}") + 1])
roda(["-loglevel", "error", "-y", "-i", str(bruta), "-af",
      f"loudnorm=I=-16:TP=-1.5:LRA=7:measured_I={med['input_i']}:measured_TP={med['input_tp']}:measured_LRA={med['input_lra']}:measured_thresh={med['input_thresh']}:linear=true",
      "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", str(reel.aud / "voz.wav")])
roda(["-loglevel", "error", "-y", "-i", str(reel.aud / "voz.wav"), "-ar", "16000", str(reel.aud / "voz_16k.wav")])
falas = [{"inicio": round(p["inicio"] / FPS, 3), "fim": round((p["inicio"] + p["n"]) / FPS, 3), "texto": p["texto"]} for p in plano if p["texto"]]
(reel.aud / "falas.json").write_text(json.dumps({"duracao": round(total / FPS, 3), "falas": falas}, ensure_ascii=False, indent=1), encoding="utf-8")
(reel.aud / "cortes.json").write_text(json.dumps({"gravacao": str(GRAV), "trechos": plano}, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"ok: voz {total / FPS:.2f} s em {reel.aud / 'voz.wav'}  ->  agora: alinhar.py {slug}, sons.py, audio.py")
