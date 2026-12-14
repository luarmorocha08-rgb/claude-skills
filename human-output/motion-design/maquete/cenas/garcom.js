/* garcom — "O novo papel" (8 s) · conceito 2: a maquete
   Ideia: a câmera sai da mesa e volta à maquete, agora de perto: o garçom parado numa mesa,
   conversando com os clientes, e a mesa acesa. Nada corre mais. */
{
const FRASE = 'Tempo pra atender<br><span class="destaque">de verdade</span>';
const COLS = [30, 54, 78], LINHAS = [38, 60, 82];
const MESAS = [];
LINHAS.forEach((y, j) => COLS.forEach((x, i) => MESAS.push({ x, y, lugares: (i + j) % 2 ? 2 : 4, pratos: 2, id: `${i}-${j}`, acesa: i === 1 && j === 1 })));
const PESSOAS = [];
MESAS.forEach((m, k) => {
  PESSOAS.push({ x: m.x - 7, y: m.y + 1, papel: 'cliente', i: k });
  if (m.lugares === 4) PESSOAS.push({ x: m.x + 7, y: m.y + 1, papel: 'cliente', i: k + 2 });
});
PESSOAS.push({ x: 54, y: 69, papel: 'garcom' });

Motion.cena('garcom', {
  render: () => `
    <div class="camada c-longe"><div class="luz"></div></div>
    <div class="camada c-meio">${R3.maquete({ mesas: MESAS, pessoas: PESSOAS })}</div>
    <div class="camada c-perto"><div class="bloco-texto"><h2 class="titulo frase">${FRASE}</h2></div></div>`,
  poses: {
    inicio: (el, api) => {
      api.set(el.$('.frase'), { o: 0 });
      el.$('.r3-mesa.acesa')?.classList.remove('acesa');
      api.set(el.$('.r3-maq-palco'), { s: 1.4, y: -6 });
    },
  },
});
}
