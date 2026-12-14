/* casa — "O resultado" (7 s) · conceito 1: o caminho do garçom
   Ideia: a câmera sobe e mostra o salão inteiro; o fio de luz vira um caminho só, liso, que passa
   por todas as mesas, e cada mesa acende quando ele passa. As três conquistas entram em pilha. */
{
const LINHAS_TXT = ['Menos erro', 'Mesa girando', 'Equipe <span class="destaque">atendendo</span>'];
const COLS = [22, 50, 78], LINHAS = [26, 46, 66, 86];
const MESAS = [];
LINHAS.forEach((y, j) => COLS.forEach((x, i) => MESAS.push({
  x, y, lugares: (i + j) % 3 === 0 ? 2 : 4, pratos: 2, id: `${i}-${j}`, acesa: true,
})));
const PESSOAS = [];
MESAS.forEach((m, k) => {
  PESSOAS.push({ x: m.x - 8.5, y: m.y + 1, papel: 'cliente', i: k });
  if (m.lugares === 4) PESSOAS.push({ x: m.x + 8.5, y: m.y + 1, papel: 'cliente', i: k + 1 });
});
PESSOAS.push({ x: 36, y: 56, papel: 'garcom' }, { x: 64, y: 36, papel: 'garcom' });
// um caminho só, em serpentina, que visita as 12 mesas sem cruzar (viewBox 100 × 131)
const SERPENTINA = 'M50 6 C 50 14, 36 16, 30 24 C 24 34, 36 40, 50 40 C 66 40, 78 32, 86 40 C 94 50, 84 62, 70 64 C 56 66, 42 62, 30 64 C 14 68, 14 86, 30 90 C 44 94, 58 88, 70 90 C 86 94, 92 110, 80 118 C 70 124, 50 120, 40 120 C 26 120, 16 116, 14 112';

Motion.cena('casa', {
  render: () => `
    <div class="camada c-longe"><div class="luz"></div></div>
    <div class="camada c-meio">${R3.salao({ mesas: MESAS, pessoas: PESSOAS, caminhos: [{ d: SERPENTINA }], classe: 'longe' })}</div>
    <div class="camada c-perto"><div class="bloco-texto">${LINHAS_TXT.map((l) => `<h2 class="titulo linha">${l}</h2>`).join('')}</div></div>`,
  poses: {
    inicio: (el, api) => {
      el.$$('.r3-caminhos path').forEach((p) => { p.style.strokeDasharray = '80 1000'; });
      el.$$('.r3-mesa').forEach((m, i) => { if (i > 2) m.classList.remove('acesa'); });
      el.$$('.linha').forEach((l, i) => api.set(l, { o: i ? 0 : 1 }));
    },
    meio: (el, api) => {
      el.$$('.r3-caminhos path').forEach((p) => { p.style.strokeDasharray = '260 1000'; });
      el.$$('.r3-mesa').forEach((m, i) => { if (i > 7) m.classList.remove('acesa'); });
      el.$$('.linha').forEach((l, i) => api.set(l, { o: i > 1 ? 0 : 1 }));
    },
  },
});
}
