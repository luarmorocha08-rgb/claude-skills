# O kit da edição 2

Tudo em `src/reels/<slug>/`, copiado de `assets/kit/` pelo `novo_reel.py`.

## Arquivos

| arquivo | o que tem | mexer? |
|---|---|---|
| `base.ts` | FPS, `COR` (paleta), `FT` (fontes), `clamp`, `lerp`, `rev`, `suave`, `sai`, `estala`, `rnd`, `quadro` (patinha alternando), `digita` (texto sendo digitado), `voz(abs)`, `cena(...segs)` com `t()` e `quando()` | não |
| `Quadro.tsx` | a tela: `CARTAO`, `CHEIA`, `EMENDA`, `Fundo`, `Moldura`, `ChipTexto`, `Chip`, `PainelBaixo` (gravação ou boneco), `Sobre`, `fazPrevia` | não (`ZOOMS` e `POSES` só se pedirem) |
| `legenda.ts` | redistribui as palavras do chip para a linha não terminar em artigo nem sobrar palavra sozinha | não |
| `pixel.tsx` | `Px`, `Q`, `celulas`, `Sprite`; `Caranguejo` (acessórios `capacete`, `carteiro`, `bone`, `gravata`, `fone`); objetos `PICARETA`, `ENVELOPE`, `MALETA`, `PRANCHETA`, `NOTA`, `SACO`, `PLANTA`, `CANECA`; `Moeda`, `Estrela` (o asterisco do Claude), `Balao`, `Cartucho` (`CARTUCHOS` 1 a 6), `Console` | peças novas vão em `pecas.tsx` do reel |
| `cenarios.tsx` | `Cidade` (praça à noite), `Caixote` (versão + barra de download), `Pessoa`, `Duvida`, `Sala`, `Estante`, `Mesa`, `Monitor`, `Escritorio` (cartão alto), `Tijolos` | idem |
| `ui.tsx` | `Entrada`, `JanelaClaude`, `MsgClaude`, `MsgVoce`, `Pensando`, `pisca`, `Planilha`, `EmailNovo`, `EmailEnviado`, `Aviso`, `PainelUso`, `InicioClaude`, `Painel`, `CardCTA` | idem |
| `Reel.tsx`, `roteiro.ts` | a montagem (cortes secos, chip e rosto por cima) | não |
| `Capa.tsx` | `CAPA = { cena, frame, linhas, rosto }` | sim, a cada reel |
| `rosto.ts` | gerado pelo `montar_rosto.py` (`quadros: 0` = boneco) | não à mão |
| `sons.py` + `sons.json` | efeitos presos às palavras | `sons.json` sim |
| `cenas/Cena<ID>.tsx` | uma por cena | sim |

`novo_reel.py <slug> --atualizar-kit` recopia o kit num reel existente (não toca em cenas, roteiro,
`sons.json`, `Capa.tsx` nem `rosto.ts`), por isso peça nova de um reel não vai dentro dos arquivos do kit.

## Medidas

- Tela 1080 × 1920, 30 fps. Fundo `#EEEDE9` com grade de 90 px.
- Cartão (modo `cartao`): x 90, y 256, 900 × 440, cantos de 26 px. A cena desenha em coordenadas do cartão.
- Cartão (modo `cheia`): x 90, y 250, 900 × 1090. O rosto some.
- Emenda (topo do rosto): y 770. Painel do rosto: 1080 × 1150. Zoom por corte: 1,0 a 1,1 (`ZOOMS`) e
  aproximação lenta de 3% por cena.
- Chip: centro em y 763 (`cartao`) ou 1423 (`cheia`); JetBrains Mono Bold 50 px, espaçamento 0,12 em,
  fundo `#353432`, cantos 12, a linha inteira de uma vez (até ~23 letras).
- Pixel art: células de 6 px nos cenários (150 × 74 no cartão, 150 × 182 no alto). Caranguejo de 12 × 8
  células, `cel` de 6 (pequeno) a 13 (protagonista).
- Telas do app: Inter na interface, Lora nas respostas do Claude, 21 a 28 px. Janela com semáforo,
  título com ⌄, "Compartilhar"; caixa "Responder ao Claude…", Chat | Cowork, "Opus 5.5".
- Fecho (`CardCTA`): foto do Instagram em pixel numa bolinha de 132 px com anel verde (`public/perfil/kaio_pixel.png`).

## Moldes (assets/exemplo-mod/cenas)

| batida da fala | molde |
|---|---|
| novidade chegando, lançamento | A: o caixote cai do céu, a barra de download enche |
| "ninguém sabe", dúvida | B: a multidão com "?" estourando |
| o nome revelado | C: o fone cai no caranguejo, o título estala |
| "N formas", "N dicas" | D: cartuchos na estante + coroa, depois o console |
| "a primeira", "a segunda"... | E, K, P: o cartucho do número + o caranguejo |
| duas coisas conversando | F (dois monitores, cabo, envelope) e G (duas janelas, tela cheia) |
| uma tarefa sendo feita | H (planilha enchendo), I (e-mail digitando e enviado) |
| equipe, gerente | J: escritório em tela cheia, balões |
| uso, economia | K (painel de uso), L (cofrinho), O (torre de moedas + recibo) |
| configurar algo | M: a tela inicial do Claude com o pedido sendo digitado |
| escolher o melhor/mais barato | N: tamanhos de caranguejo + tabela de preço com medalha |
| personalizar | P: o rolo de tinta muda o tema da janela |
| painel, dashboard | Q: chat escuro → painel com abas, a setinha clicando |
| "e mais" | R: a estante enchendo |
| CTA | S: Seguir → Seguindo, comenta PALAVRA |

## Reel de tela: telas reais de um sistema (assets/exemplo-teste)

O reel TESTE (25/11/2026, I03 do Instagram OS) conta uma história real dentro do painel da barbearia, sem
rosto e todo em `cheia`. As telas são **fotos de verdade** da página: `fotos_painel.py` abre o HTML num
Chromium de 390 px a 3x, com data e hora fixas, e tira a página inteira em `public/<slug>/<versao>.jpg`. Ele
grava a altura e os retângulos dos elementos em `fotos.ts`. Para mostrar um defeito, gere duas versões
(`limpo` e `bug`, uma sem a linha da correção) e corte de uma para a outra.

Peças (`pecas.tsx` do exemplo, copie para o reel novo):

| peça | o que faz |
|---|---|
| `Foto` | recorta a página (`{x, y, w}` em px de CSS) dentro do cartão ou de uma caixa |
| `centra`, `entre`, `ret` | recorte centrado num elemento, câmera indo de um recorte a outro, retângulo medido |
| `Destaque` | moldura vermelha que estala em volta de um elemento (coordenadas da página) |
| `Janela` | janela de app ou de navegador (com barra de endereço), com a página dentro |
| `Marca` | o ✓ verde ou o ✕ vermelho que estala |
| `Rec` | o visor gravando: cantos e "REC 00:0X" piscando (`embaixo` quando o topo tem o título) |
| `Carimbo` | carimbo grande ("TUDO ABERTO") |
| `SeloFora` | "DADOS DE EXEMPLO" acima do cartão nas cenas com números do sistema |

Moldes de cena do exemplo:

| batida da fala | molde |
|---|---|
| "fui gravar / abri o sistema" | A: a tela limpa no visor com REC |
| "e apareceu…" (o problema) | B: falha (glitch de 6 quadros + flash) e a tela com o defeito |
| o detalhe do problema | C: zoom no elemento + relógio; D: a câmera desce de um elemento ao outro, com moldura em cada um |
| "no teste dava certo / fora quebrou" | E e F: a mesma página na janela de prévia (✓) e no navegador (✕, tremida) |
| "a correção foi…" | G: o código com a linha nova digitada, o selo "+1 LINHA" e a cortina do defeito para o limpo |
| "se eu não acho…" | H: a lupa passando pela tela escurecida |
| quem sofre com o problema | I: a barbearia em pixel (cadeira, cliente de capa, o dono com o celular e o "!!!") |
| uma lista de cuidados | J e K: a prancheta com 3 itens marcando ✓ na palavra (`cenas/lista.tsx`) |
| pergunta para o público | L: os letreiros de pequenos negócios e o "?" |
| CTA e material | M: `CardCTA` ampliado no meio da tela cheia; N: as páginas do PDF chegando com NA SUA DM |

## Armadilhas

- `T.quando(seg, trecho)` acha a PRIMEIRA palavra que CONTÉM o trecho: "um" casa com "uma". Use uma
  palavra que só aparece uma vez no segmento.
- `<Freeze>` não serve na capa (numa imagem parada o Remotion limita o quadro a 0): use
  `<Sequence from={-n}>`, como o `Capa.tsx` já faz.
- O `alinhar.py` cria rascunhos do kit de blocos e papel, que não compilam aqui: rode o `rascunhos.py` depois.
- Dimensão ímpar quebra o tone mapping do HDR (zscale): o `montar_rosto.py` grava 1188 × 1266.
- JSON gravado pelo PowerShell vem com BOM: os scripts leem com `utf-8-sig`.
- O OpenCV 5 tirou o detector Haar: use `pip install "opencv-python-headless<5"` (4.14 no `.venv` do Kaio).
- O render é leve (sem 3D): o dos mods rodou com 0,8 GB de RAM livre. Mesmo assim, render longo em
  segundo plano já foi morto por falta de memória (24/11). Em primeiro plano e em partes, passa.
- Peças feitas para o cartão baixo (900 × 440), como `CardCTA` e os letreiros, ficam pequenas no alto da
  tela cheia. Monte-as numa caixa menor e amplie com `scale`, centralizando no cartão de 900 × 1090
  (`CenaM` e `CenaL` do exemplo-teste). Antes de ampliar, confira a largura: ampliar demais corta as laterais.
- Na tela cheia, a primeira coisa da cena entra já no frame 0. Se ela esperar a palavra, o cartão fica
  vazio por quase 1 s depois do corte.
