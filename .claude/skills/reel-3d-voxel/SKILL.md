---
name: reel-3d-voxel
description: Cria reels verticais (1080x1920) com personagem 3D em blocos, narração com a voz clonada da pessoa (ElevenLabs), título em letras 3D, legenda palavra por palavra, trilha e efeitos, mais capa na identidade do perfil e legenda do post. Vai do roteiro ao MP4 pronto. Use quando pedirem reel com personagem 3D, boneco voxel, "no estilo do reel do site", vídeo narrado com a minha voz, transformar roteiro em vídeo animado, ou trocar roteiro, voz, título ou capa de um reel feito assim. Não é para motion de marca sem personagem (use human-motion-design) nem para vídeo gerado por IA.
---

# Reel 3D em blocos com a voz da pessoa

Entrada: um roteiro ou uma ideia. Saída: `reel.mp4`, `capa.jpg` e a legenda do post.

As cenas são desenhadas em código e não gastam crédito. Só voz, trilha e efeitos usam o ElevenLabs.

## Com a pessoa

- Português do Brasil, conversa de criador: cena, ritmo, gancho. Nada de código, arquivo ou comando.
- Não pare para aprovar cada etapa. Pergunte só o que muda o resultado e não dá para deduzir.
- Você não ouve áudio. Diga isso uma vez na entrega e peça que ela escute antes de postar.
- Nunca invente número, cliente ou depoimento. Exemplo fictício leva "SIMULAÇÃO" na tela e é avisado na entrega.

## Fluxo

`<skill>` é esta pasta. Rode os comandos de dentro da pasta do reel.

1. **Roteiro.** Leia `referencias/roteiro.md`. Se ela trouxe um texto, mantenha o gancho e a chamada dela e encorpe o miolo.
2. **Projeto.** `bash <skill>/scripts/novo-reel.sh reels/<nome>`. Escreva a fala em `roteiro.txt`.
3. **Rascunho sem voz.** `python3 ferramentas/prep.py --rascunho` estima os tempos de graça. Desenhe as cenas antes de gastar crédito.
4. **Cenas.** Leia `referencias/cenas.md` e escreva `scenes.js`. Ajuste `projeto.json`: palavras em destaque, trocas de legenda, cores e capa. Confira com `node ferramentas/quadros.cjs` e **abra** `out/folha.jpg`.
5. **Voz e sons.** Leia `referencias/narracao.md`. Gere com a voz clonada, baixe os arquivos em `audio/` e rode `python3 ferramentas/prep.py`. Corrija todo aviso `CONFERIR`.
6. **Filme.** Olhe a folha de novo com os tempos reais. Depois `node ferramentas/render.cjs` (perto de 4 minutos para 1 minuto de vídeo, com 4 núcleos; rode em segundo plano) e `bash ferramentas/entregar.sh <nome>`.
7. **Capa e legenda do post.** Leia `referencias/capa-e-post.md`. `node ferramentas/capa.cjs`.
8. **Entrega.** Envie `entrega/<nome>.mp4` e `entrega/capa.jpg`, a legenda pronta para copiar e, em poucas linhas, o que é fictício e quantos créditos foram gastos.

## O que define o estilo

- **Título:** letras 3D no topo, entram girando uma a uma, com a palavra-chave em amarelo. Nunca adesivo ou papel rasgado: a pessoa pediu para tirar.
- **Legenda:** texto limpo com contorno, até 3 palavras, subindo do desfoque. A palavra falada cresce e acende. Também sem adesivo.
- **Cenário:** noite, cidade ao fundo, holofote, brilho, leve desfoque de lente.
- **Personagem:** a pessoa em blocos, apresentando. A boca segue o volume da voz.
- **Cena:** uma ideia visual por frase; algo novo na tela a cada 2 ou 3 segundos.
- **Capa:** fundo claro quadriculado do perfil, etiqueta preta, título 3D e personagem grande.

## Ajustes depois de pronto

- **Mudou uma cena:** edite e refaça só o trecho, `node ferramentas/render.cjs 12.4 15`, depois `entregar.sh`.
- **Mudou a voz, mesmo texto:** troque `audio/voz.mp3` e `audio/words.json`, rode `prep.py` e renderize tudo. Cenas escritas com `quando()` se ajustam sozinhas. Se o filme usa segundos fixos, guarde o `words.json` antigo e rode `prep.py --base audio/words_antiga.json`.
- **Mudou o texto:** nova voz, `prep.py` e revisão das cenas daquele trecho.
- **Outro estilo de personagem:** ver "Personagem" em `referencias/cenas.md`.

## Conferência antes de entregar

- [ ] Folha de quadros do filme todo olhada: nada cortado, vazio ou coberto pelo título ou pela legenda.
- [ ] Um título de perto, em tamanho real.
- [ ] `prep.py` sem `CONFERIR` pendente.
- [ ] 1080x1920, vídeo e áudio com a mesma duração, cerca de -14 LUFS.
- [ ] Capa conferida no corte da grade (`out/capa-grade.jpg`).

## Privacidade

Voz, foto, código da voz e áudios ficam só na pasta do reel (o `.gitignore` já cobre `audio/`). Nunca os coloque nesta skill nem em repositório público. Clone apenas a voz da própria pessoa ou de quem autorizou.

## Exemplo completo

`exemplos/foi-o-site/`: as 9 cenas de um reel aprovado de 57 segundos. Abra a cena parecida com a que você vai fazer. Para rodar, crie um projeto, copie `scenes.js`, `projeto.json` e `roteiro.txt` para ele e `words.json` para `audio/words_base.json`. Sem gerar voz: `python3 ferramentas/prep.py --rascunho` serve só para ver os quadros, porque as cenas usam os segundos da voz original.
