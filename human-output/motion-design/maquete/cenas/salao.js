/* salao — "O problema" (7 s) · conceito 2: a maquete
   Ideia: o restaurante inteiro como uma maquete de madeira girando devagar no escuro; três garçons
   correm de um lado para o outro, deixando rastros de pressa no chão. */
{
const FRASE = 'Sexta à noite,<br><span class="destaque">casa cheia</span>';
const COLS = [30, 54, 78], LINHAS = [38, 60, 82];
const MESAS = [];
LINHAS.forEach((y, j) => COLS.forEach((x, i) => MESAS.push({ x, y, lugares: (i + j) % 2 ? 2 : 4, pratos: (i + j) % 2 ? 0 : 2, id: `${i}-${j}` })));
const PESSOAS = [];
MESAS.forEach((m, k) => {
  PESSOAS.push({ x: m.x - 7, y: m.y + 1, papel: 'cliente', i: k });
  if (m.lugares === 4) PESSOAS.push({ x: m.x + 7, y: m.y + 1, papel: 'cliente', i: k + 2 });
});
const GARCONS = [[42, 48, -30], [66, 70, 40], [20, 66, -70]];
GARCONS.forEach(([x, y]) => PESSOAS.push({ x, y, papel: 'garcom' }));
// rastros de pressa no chão: uma faixa de luz borrada atrás de cada garçom
const RASTROS = GARCONS.map(([x, y, a]) => `<i class="pressa" style="left:${x}%;top:${y}%;--a:${a}deg"></i>`).join('');

Motion.cena('salao', {
  render: () => `
    <div class="camada c-longe"><div class="luz"></div></div>
    <div class="camada c-meio">${R3.maquete({ mesas: MESAS, pessoas: PESSOAS, extra: RASTROS })}</div>
    <div class="camada c-perto"><div class="bloco-texto"><h2 class="titulo frase">${FRASE}</h2></div></div>`,
  poses: {
    inicio: (el, api) => {
      api.set(el.$('.r3-maq-palco'), { s: 0.86, o: 0.85, blur: 0.25 });
      api.set(el.$('.frase'), { o: 0 });
    },
  },
});
}
