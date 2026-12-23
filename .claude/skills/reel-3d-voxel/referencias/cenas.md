# Cenas

`scenes.js` exporta `titles`, `scenes` e `sons`. O modelo criado pelo `novo-reel.sh` já roda; troque as cenas dele.

## Contrato

```js
{t0, bg, build(s){ /* monta uma vez */ return (t,{e})=>{ /* posiciona no instante t */
  return {cam:[[t,px,py,pz,ax,ay,az,corte]], rng, shake, fl} }}}
```

- `t` é o segundo do filme e `e` o volume da voz (0 a 1). A cena é função pura de `t`: nada de `Math.random` nem de guardar estado; use `rnd(semente)`. O render roda em 4 processos, e qualquer estado vira salto na emenda.
- `cam`: posição e alvo da câmera em cada instante, com movimento suave entre eles. `1` no fim da linha faz corte seco.
- `rng`: faixa em foco (menor desfoca mais o fundo). `shake`: tremor. `fl`: clarão branco (0 a 1).
- Escala: personagem com 6 de altura. Câmera a uns 20 a 25 de distância, olhando para y 3,7.

## Tempo

`quando('trecho da fala')` dá o segundo em que o trecho começa; `quando('site',2)` é a segunda vez; `ate(...)` é o fim. Use sempre, em vez de número fixo. `fim` é o final do filme.

## Peças

| De `lib.js` | Para quê |
|---|---|
| `human(o)`, `site()` | personagem; mascote janela de navegador |
| `card(s,l,a,desenho,{glow,d,edge})` | placa ou cartão desenhado em canvas (`T` texto, `rr` retângulo) |
| `puff`, `confetti`, `heart`, `cloud`, `motes` | nuvem que estoura, confete, coração, nuvem, poeira |
| `rig`, `floor`, `city`, `beam`, `lights` | luz, chão, cidade, holofote, varal de luzes |
| `pop`, `sm`, `out`, `win`, `lerp` | entrada com quique, transição suave, desaceleração, janela, mistura |

| De `pecas.js` | Para quê |
|---|---|
| `talk(r,t,e,gesto,rosto)` | personagem falando: boca, cabeça e gesto |
| `idle(c,t)`, `CL` | coadjuvante vivo; o cliente de moletom amarelo |
| `phone`, `perfil`, `reel`, `phoneProp` | celular gigante, telas de perfil e reel, celular na mão |
| `shop`, `at` | loja acesa ou apagada; mostrar um objeto com escala |

Gesto: `lz/rz` abre o braço, `lx/rx` leva para a frente, `le/re` dobra o cotovelo, `lf/rf` aponta o dedo. Rosto: `brow`, `ang`, `mouth`, `blink`, `hood`, `lx`, `ly`, `smirk`.

## Enquadramento

- Título: y 170 a 400. Legenda: y perto de 1418. Nada importante atrás deles.
- Evite texto nos 300 px de baixo e na coluna direita, onde ficam os botões do Instagram.
- Objeto coberto pelo título ou cabelo: afaste a câmera ou mova o objeto antes de diminuir a fonte.
- Tela ou placa não fica vazia mais de meio segundo.

## Armadilhas já resolvidas

- Branco puro estoura com o brilho. `card` já escurece; `glow` acima de 1 é só para neon.
- Holofote na frente do personagem clareia o cabelo: coloque com `z` negativo.
- Posição de luz: `luz.position.set(...)`, nunca `Object.assign`.
- Letra fora da fonte 3D dá erro com o nome do título. A fonte tem maiúsculas acentuadas, números e pontuação básica, já com contornos corrigidos.

## Personagem

O padrão (`kind:'eu'`) é o dono deste perfil: cachos pretos, degradê, bigode fino, pinta, jaqueta preta com zíper, calça de barra dobrada, tênis de sola creme. Roupa e pele mudam por `projeto.json` em `personagem` na capa e por `human({...})` nas cenas: `skin`, `skinD`, `top`, `topL`, `topD`, `pants`, `shoe`, `sole`, `hair`.

Para outra pessoa, com foto e autorização: liste 6 a 8 traços que a identificam (cabelo, barba, óculos, marca, roupa) e desenhe em `human()` um novo `kind`, começando pelo cabelo e pela silhueta. Compare de frente com a foto antes de seguir.

Referência de estilo de outro criador ensina ritmo e linguagem. Crie mascote e personagens próprios, sem copiar os dele.
