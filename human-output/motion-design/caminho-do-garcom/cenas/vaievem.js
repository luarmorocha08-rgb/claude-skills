/* vaievem — "O problema" (7 s) · conceito 1: o caminho do garçom
   Ideia: o caminho do garçom se desenha em luz sobre o salão lotado e, de tanto ir e voltar,
   vira um nó embolado. Camadas: a luz (longe), o salão em perspectiva (plano focal), a frase (perto). */
{
const FRASE = 'Sexta à noite,<br><span class="destaque">casa cheia</span>';
const COLS = [22, 50, 78], LINHAS = [26, 46, 66, 86];
const MESAS = [];
LINHAS.forEach((y, j) => COLS.forEach((x, i) => MESAS.push({ x, y, lugares: (i + j) % 3 === 0 ? 2 : 4, pratos: (i + j) % 2 ? 0 : 2, id: `${i}-${j}` })));
const PESSOAS = [];
MESAS.forEach((m, k) => {
  PESSOAS.push({ x: m.x - 8.5, y: m.y + 1, papel: 'cliente', i: k });
  if (m.lugares === 4) PESSOAS.push({ x: m.x + 8.5, y: m.y + 1, papel: 'cliente', i: k + 1 });
});
PESSOAS.push({ x: 64, y: 57, papel: 'garcom' });
// o nó: ida, volta, ida de novo — o caminho cruza o salão várias vezes (viewBox 100 × 131)
const NO = 'M50 6 C 40 14, 26 22, 30 30 C 34 40, 44 22, 50 10 C 56 0, 70 44, 70 54 C 70 66, 56 70, 44 64 C 30 58, 26 70, 30 80 C 34 92, 60 30, 54 10 C 50 -2, 90 70, 84 96 C 80 112, 58 118, 58 104 C 58 90, 80 76, 86 66 C 92 54, 66 18, 50 6';

Motion.cena('vaievem', {
  render: () => `
    <div class="camada c-longe"><div class="luz"></div></div>
    <div class="camada c-meio">${R3.salao({ mesas: MESAS, pessoas: PESSOAS, caminhos: [{ d: NO }] })}</div>
    <div class="camada c-perto"><div class="bloco-texto"><h2 class="titulo frase">${FRASE}</h2></div></div>`,
  poses: {
    inicio: (el, api) => {
      el.$$('.r3-caminhos path').forEach((p) => { p.style.strokeDasharray = '60 1000'; });
      api.set(el.$('.frase'), { o: 0 });
    },
    meio: (el) => {
      el.$$('.r3-caminhos path').forEach((p) => { p.style.strokeDasharray = '230 1000'; });
    },
  },
});
}
