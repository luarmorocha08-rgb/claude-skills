---
name: edicao-2
description: Faz um reel vertical (9:16, PT-BR, ~30 a 36 s) na "EDIÇÃO 2" do Kaio, a edição do reel do @opusjake sobre os mods do Claude (instagram.com/reel/De6vxpANdgK), aprovada em 25/10/2026. Fundo off-white com grade; no alto, um cartão de animação com pixel art desenhada em código (o caranguejo do Claude com acessórios, cartuchos, escritório, cofrinho) alternando com telas do app refeitas em português (janelas de chat, planilha, e-mail, painel de uso, dashboard); embaixo, o rosto do Kaio gravado no celular, com punch-in a cada corte; a legenda num chip escuro em JetBrains Mono, caixa alta, 1 a 3 palavras, na emenda; cortes secos e, em 2 ou 3 momentos, a animação toma a tela inteira; fecho com card "Seguir" (foto do Instagram em pixel) e "Comenta PALAVRA". Enquanto o rosto não é gravado, sai uma prévia com o boneco pixel falando e voz edge-tts. Quando o Kaio não pode narrar, a narração sai com a VOZ DELE CLONADA (VoxCPM2 local a partir de uma narração que ele gravou, scripts/voz_kaio.py, aprovada em 25/11/2026), e o vídeo pode ser todo em animação (tela cheia, sem rosto), inclusive com telas reais de um sistema dele (molde: reel TESTE). Use sempre que o Kaio pedir "edição 2", "na edição 2", "igual ao reel dos mods", "cartão em cima e eu embaixo", "animação em cima e meu rosto embaixo", ou mandar a gravação do rosto de um reel desse formato. Não é a edição 1 (reel-blocos-papel, faceless), nem a antiga "pixel tipo jogo" (edicao-pixel-jogo).
---

# Edição 2 · cartão em cima, rosto embaixo

Nasceu em 25/10/2026 no reel `mod`. O Kaio pediu "o mesmo vídeo que esse de referência, mesma edição,
mesmo roteiro, mesmo tudo" (o reel do @opusjake sobre os mods do Claude), avisou "essa edição que iremos
fazer será a edição 2" e, ao ver a prévia: "Gostei da edição, torne ela uma skill". Ele grava o rosto;
a prévia sai com o boneco pixel no lugar e voz de IA.

## O que define o formato

- **Tela fixa em dois modos, trocados em corte seco.** `cartao`: o cartão de animação (900 × 440) no
  alto, o rosto de y 770 até o fim, o chip na emenda. `cheia`: a animação toma a tela (900 × 1090) e o
  rosto some; vale para 2 ou 3 momentos de tela de app ou cenário alto.
- **Uma batida por cena, de 1 a 2,5 s**, cortes secos. No reel de origem: 19 cenas em 36 s.
- **No cartão, pixel art + telas reais em PT.** O caranguejo do Claude atua (de capacete, carteiro,
  gerente, de fone); as telas do app são refeitas em HTML, legíveis, com exemplos brasileiros.
- **Movimento discreto dentro do cartão**: cada coisa entra numa palavra (estala, digita, desce), com um
  zoom lento contínuo. Nada de câmera tremida: quem dá ritmo são os cortes.
- **Embaixo, o rosto**, com zoom diferente a cada corte (punch-in). Sem gravação: o boneco pixel falando.
- **O chip**: escuro, JetBrains Mono Bold, caixa alta, a linha inteira de uma vez, quebrada sem
  terminar em artigo (`legenda.ts`).
- **Fecho**: card "1 Seguir" com a foto do Instagram em pixel e "2 Comenta PALAVRA" digitando.
- **Som**: efeitos presos às palavras (`sons.json`) e trilha com ducking.

**Variante sem rosto (IDEIA 16/11, ACHA 23/11, TESTE 25/11):** quando ele só narra, ou nem narra, o vídeo
inteiro é animação. Todas as cenas vão em `"cheia"`: o cartão alto, o chip embaixo e nada de boneco. A capa
segue o padrão de sempre, sem rosto (molde `assets/exemplo-teste/Capa.tsx`).

Medidas, peças do kit e moldes de cena: `references/kit.md` (leia antes da primeira cena).

## Antes de começar

Combine numa mensagem só o que não estiver dito:

1. **O assunto**, ou a referência a copiar (link do reel).
2. **O CTA**: a palavra-chave e o material da DM. O material precisa existir antes de postar.
3. **Se ele grava o rosto** (o padrão é sim). Enquanto não grava, a prévia sai com boneco e voz de IA.

Se for cópia de uma referência, siga a referência: mesma ordem de batidas, mesmos modos de tela,
traduzida para o português com exemplos brasileiros e enxugada para ~35 s.

## Ambiente

O mesmo da `reel-blocos-papel` (projeto `reel-v5`, Python da `.venv`, ffmpeg do `ffmpeg-static`). Esta
skill usa os scripts de lá (`narracao.py`, `alinhar.py`, `audio.py`, `previa-blocos.mjs`) e o
`analisar.py` da `voz-gravada`. Para o enquadramento automático do rosto: `opencv-python-headless<5`
(já instalado na `.venv` do Kaio).

```powershell
$E2 = "$env:USERPROFILE\.claude\skills\edicao-2"
$SK = "$env:USERPROFILE\.claude\skills\reel-blocos-papel"
$VG = "$env:USERPROFILE\.claude\skills\voz-gravada"
$PY = "..\.venv\Scripts\python.exe"      # de dentro de reel-v5
```

## Passo a passo

### 1. Referência (quando houver)

Baixe com o yt-dlp (`python -m yt_dlp <link>`; sem login funciona para reel público), transcreva com o
Whisper e tire uma folha de contato a 2 quadros por segundo. Anote, para cada batida: o que aparece no
cartão, o modo da tela e a palavra em que cada coisa entra.

### 2. Criar o reel

```powershell
& $PY "$E2\scripts\novo_reel.py" <slug>              # --exemplo traz as 19 cenas dos mods como molde
```

Cria `src/reels/<slug>/`, põe fontes, boneco e foto em pixel em `public/` e cria `src/edicao2-<slug>.tsx`.

### 3. Roteiro

`src/reels/<slug>/roteiro.json`, no formato da `reel-blocos-papel` (frases divididas em segmentos; cada
cena cobre segmentos seguidos), com duas regras daqui: `mundo` é sempre `"papel"` e **`faixa` é o modo
da tela**, `"cartao"` ou `"cheia"`. Voz `rate +26%`. Mostre o roteiro antes de narrar, a não ser que
seja cópia fiel de uma referência que o Kaio já mandou.

### 4. Voz provisória e tempos

```powershell
& $PY "$SK\scripts\narracao.py" <slug>
& $PY "$SK\scripts\alinhar.py" <slug>
& $PY "$E2\scripts\rascunhos.py" <slug>             # troca os rascunhos de blocos e papel pelos daqui
```

Confira no `alinhar.py`: ~30 a 36 s no total, nenhuma cena muito abaixo de 1 s.

### 4b. A voz do Kaio clonada (quando ele não pode narrar)

Aprovada em 25/11/2026 no reel TESTE. Ele pediu "usa a voz de IA (se conseguir usar minha voz…)" e, ao ver
o vídeo, disse que a voz estava ótima. Use no lugar da voz provisória quando ele pedir voz de IA ou disser
que não vai conseguir narrar. A VoxCPM2 local clona a voz dele a partir de `assets/voz/ref_kaio.wav`: 14,7 s
da narração do PROMO, com a transcrição exata por extenso em `ref_kaio.txt`.

```powershell
& $PY "$E2\scripts\voz_kaio.py" <slug> falas          # 1 tomada por frase + o Whisper confere cada uma
& $PY "$E2\scripts\voz_kaio.py" <slug> uma 1,4,7 37   # refaz só as frases marcadas "<- refaça" (depois 51)
& $PY "$E2\scripts\voz_kaio.py" <slug> juntar         # voz.wav + voz_16k.wav + falas.json
& $PY "$SK\scripts\alinhar.py" <slug>                 # e segue: rascunhos.py (se for reel novo), cenas, sons...
```

- **Tempo:** cada tomada leva ~1,5 min com a GPU livre e passa de 3 min se uma prévia do Remotion rodar
  junto. Por isso sai 1 tomada por frase, e só as reprovadas são refeitas. Enquanto gera, adiante o
  material, a legenda e as cenas, mas sem prévia.
- **Confira à mão** a palavra do CTA na transcrição. "Comenta TESTE" saiu "até a" com nota alta, e o
  script já escreve "Comenta... teste!" para a voz.
- **Pronúncia:** as trocas comuns estão no script (Claude → Clóud, checklist → chéclist…). As do reel vão
  em `src/reels/<slug>/falado.json` (`[["regex", "troca"]]`). Se uma palavra sair no gênero errado, mude o
  roteiro para a voz acertar: "Caixa fechado" saía "fechada", e "O caixa fechado" resolveu.
- **Trocar a amostra:** `voz_kaio.py <slug> ref <wav> <ini> <fim> "<texto exato>"`, com 10 a 15 s de uma
  narração limpa dele (`audio\<reel>\voz.wav`, depois da `voz-gravada`). Escreva os números por extenso.

### 5. Encenar

Uma cena por vez, a partir do molde mais parecido (`references/kit.md`). Momentos presos às palavras
com `T.quando(...)`, nunca frame fixo. Prévia e conferência:

```powershell
node previa-blocos.mjs <slug> <ID> 5,20,40 0.5
```

Olhe: texto legível no cartão, nada importante atrás do chip, a ação acontecendo na palavra certa.

### 6. Sons, áudio, capa e render

```powershell
& $PY src\reels\<slug>\sons.py                     # depois de escrever sons.json
& $PY "$SK\scripts\audio.py" <slug>
node previa-blocos.mjs <slug> REEL 30,150,300,450,600,750,900 0.33
npx remotion render src/edicao2-<slug>.tsx Reel out/reel_<slug>.mp4 --gl=angle --concurrency=1
npx remotion still  src/edicao2-<slug>.tsx Capa out/capa_reel_<slug>.png --gl=angle
```

Com pouca memória livre (o PC tem 7,3 GB), o render longo em segundo plano é morto. Nesse caso, renderize em
primeiro plano em duas partes `--muted --frames=0-449` e `--frames=450-<fim>`, junte com o ffmpeg de
`..\tools\node_modules\ffmpeg-static` (`-f concat -c copy`) e rode o `audio_cc0.py <slug> mux` da
`sons-reais`, que põe o áudio.

`sons.json`: `{"A": [["palavra", deslocamento, "som"], ["@12", 0, "pop"], ["fim", -10, "ding"]]}`. Sons:
whoosh, whoosh_grande, pop, pop_grave, tique, tecla, risco, carimbo, ding, ding_agudo. Capa: edite
`CAPA` em `Capa.tsx`. Depois do render, folha de contato a 1 quadro por segundo, e confira duração e áudio.

### 7. O roteiro para o Kaio gravar

Escreva `SEMANA CONTEUDOS\Reel <data> <dia> - <TEMA> (edicao 2) - roteiro para gravar.md` (modelo:
`Reel 2026-10-25 domingo - MODS (edicao 2) - roteiro para gravar.md`): como gravar (vertical, do peito
para cima, HDR desligado se der, silêncio, pode repetir a frase que errou) e o texto, uma frase por linha.
Mande ao celular. Ele salva em `EDITOR DE VIDEO - AGENTE\midia\`.

### 8. Quando a gravação do rosto chegar

```powershell
& $PY "$VG\scripts\analisar.py" "..\midia\<gravacao>.mov"      # fala, repetições, silêncios
# escreva audio\<slug>\tomadas.json: a última tentativa completa de cada frase (regras da voz-gravada)
& $PY "$E2\scripts\montar_rosto.py" <slug> "..\midia\<gravacao>.mov" audio\<slug>\tomadas.json
```

O `montar_rosto.py` corta vídeo e voz nos mesmos pontos (as tomadas; pausa acima de 0,45 s dentro de uma
tomada vira corte seco), converte o HDR do iPhone, acha o rosto e enquadra como na referência, grava os
quadros em `public/<slug>/rosto/`, o `rosto.ts` e a voz tratada em `audio/<slug>/`. Olhe
`out/<slug>/rosto_previa.jpg`; se o rosto ficou pequeno, alto ou de lado, rode de novo com `--largura`,
`--topo` ou `--centro` (ele imprime os valores que usou).

Se ele falou diferente do roteiro, atualize o `roteiro.json` com o que foi dito (a legenda segue a fala).
Depois: `alinhar.py` → `sons.py` → `audio.py` → prévia → render → capa (em `CAPA.rosto`, um frame com o
rosto bem).

### 9. Entregar

Copie para `VIDEOS\` (`reel_<slug>.mp4`, `capa_reel_<slug>.png`, legenda e DM em `.txt`), mande ao
celular e diga o que foi conferido e o que ficou para ele decidir (trilha, material da DM).

## A foto do Instagram em pixel

`public/perfil/kaio_pixel.png` (26 × 26, da foto de 25/10/2026). Se ele trocar a foto:

```powershell
& $PY "$E2\scripts\perfil_pixel.py" --baixar kaiooliveira.ia <pasta>
& $PY "$E2\scripts\perfil_pixel.py" <pasta>\foto_instagram.jpg public\perfil\kaio_pixel.png
```

Confira de perto: o rosto tem de ocupar uns 60% do quadrado (ajuste `--recorte`).

## Quando algo muda

| mudou | refaça |
|---|---|
| uma frase do roteiro (voz provisória) | `narracao.py` → `alinhar.py` → prévia das cenas → `sons.py` → `audio.py` → render |
| uma frase do roteiro (voz clonada) | `voz_kaio.py <slug> uma K` → `escolher` → `juntar` → `alinhar.py` → `sons.py` → `audio.py` → render |
| a gravação, ou a escolha de tomadas | `montar_rosto.py` → `alinhar.py` → `sons.py` → `audio.py` → render |
| só o enquadramento do rosto | `montar_rosto.py` com `--largura`/`--topo`/`--centro` → render (a voz não muda) |
| uma animação | prévia da cena → `sons.json` se o momento mudou → `sons.py` → `audio.py` → render |
| só um som ou a trilha | `sons.py` → `audio.py <slug> mux` |
| o kit desta skill melhorou | `novo_reel.py <slug> --atualizar-kit` |

## Arquivos da skill

- `scripts/`: `novo_reel.py`, `rascunhos.py`, `montar_rosto.py`, `perfil_pixel.py`, `voz_kaio.py` (a voz dele clonada).
- `assets/kit/`: o código de cada reel. `assets/modelos/roteiro.json`: o roteiro de partida.
- `assets/exemplo-mod/`: o reel de origem (roteiro, sons e as 19 cenas).
- `assets/exemplo-teste/`: o reel TESTE (25/11), sem rosto e com telas reais de um sistema: `fotos_painel.py`,
  `pecas.tsx` (Foto, Destaque, Janela, Marca, Rec, Carimbo), as 14 cenas, `sons.json` e `Capa.tsx`.
- `assets/voz/`: `ref_kaio.wav` + `ref_kaio.txt`, a amostra da voz dele para a clonagem.
- `assets/public/`: fontes, o boneco pixel (`avatar/kaiov`) e a foto em pixel (`perfil/`).
- `references/kit.md`: medidas, peças, moldes de cena e armadilhas.
