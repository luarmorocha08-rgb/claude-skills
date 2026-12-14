/* livre — "O novo papel" (8 s) · conceito 1: o caminho do garçom
   Ideia: o nó de luz se desfaz e vira um caminho curto e calmo, do passe até uma mesa só; o
   garçom para ali e conversa com os clientes, e a mesa acende. A câmera desce até o salão. */
{
const FRASE = 'O garçom volta<br>a <span class="destaque">atender</span>';
const COLS = [22, 50, 78], LINHAS = [26, 46, 66, 86];
const MESAS = [];
LINHAS.forEach((y, j) => COLS.forEach((x, i) => MESAS.push({
  x, y, lugares: (i + j) % 3 === 0 ? 2 : 4, pratos: (i + j) % 2 ? 2 : 0, id: `${i}-${j}`, acesa: i === 1 && j === 1,
})));
const PESSOAS = [];
MESAS.forEach((m, k) => {
  PESSOAS.push({ x: m.x - 8.5, y: m.y + 1, papel: 'cliente', i: k });
  if (m.lugares === 4) PESSOAS.push({ x: m.x + 8.5, y: m.y + 1, papel: 'cliente', i: k + 1 });
});
PESSOAS.push({ x: 50, y: 56, papel: 'garcom' });
// o caminho curto: do passe direto para a mesa do meio, sem volta
const CAMINHO = 'M50 6 C 50 20, 42 30, 40 44 C 38 58, 46 66, 50 72';

Motion.cena('livre', {
  render: () => `
    <div class="camada c-longe"><div class="luz"></div></div>
    <div class="camada c-meio">${R3.salao({ mesas: MESAS, pessoas: PESSOAS, caminhos: [{ d: CAMINHO }], classe: 'perto' })}</div>
    <div class="camada c-perto"><div class="bloco-texto"><h2 class="titulo frase">${FRASE}</h2></div></div>`,
  poses: {
    inicio: (el, api) => {
      el.$$('.r3-caminhos path').forEach((p) => { p.style.strokeDasharray = '0 1000'; });
      api.set(el.$('.frase'), { o: 0 });
      el.$('.r3-mesa.acesa')?.classList.remove('acesa');
    },
  },
});
}
