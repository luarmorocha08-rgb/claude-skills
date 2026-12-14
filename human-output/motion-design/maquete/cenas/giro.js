/* giro — "O resultado" (7 s) · conceito 2: a maquete
   Ideia: a câmera recua e a maquete inteira gira devagar, como uma vitrine; as mesas acendem uma a
   uma, os garçons parados nas mesas, e as três conquistas entram em pilha. */
{
const LINHAS_TXT = ['Menos erro', 'Mesa girando', 'Equipe <span class="destaque">atendendo</span>'];
const COLS = [30, 54, 78], LINHAS = [38, 60, 82];
const MESAS = [];
LINHAS.forEach((y, j) => COLS.forEach((x, i) => MESAS.push({ x, y, lugares: (i + j) % 2 ? 2 : 4, pratos: 2, id: `${i}-${j}`, acesa: true })));
const PESSOAS = [];
MESAS.forEach((m, k) => {
  PESSOAS.push({ x: m.x - 7, y: m.y + 1, papel: 'cliente', i: k });
  if (m.lugares === 4) PESSOAS.push({ x: m.x + 7, y: m.y + 1, papel: 'cliente', i: k + 2 });
});
PESSOAS.push({ x: 30, y: 47, papel: 'garcom' }, { x: 78, y: 69, papel: 'garcom' });

Motion.cena('giro', {
  render: () => `
    <div class="camada c-longe"><div class="luz"></div></div>
    <div class="camada c-meio">${R3.maquete({ mesas: MESAS, pessoas: PESSOAS })}</div>
    <div class="camada c-perto"><div class="bloco-texto">${LINHAS_TXT.map((l) => `<h2 class="titulo linha">${l}</h2>`).join('')}</div></div>`,
  poses: {
    inicio: (el, api) => {
      el.$$('.r3-mesa').forEach((m, i) => { if (i > 1) m.classList.remove('acesa'); });
      el.$$('.linha').forEach((l, i) => api.set(l, { o: i ? 0 : 1 }));
    },
    meio: (el, api) => {
      el.$$('.r3-mesa').forEach((m, i) => { if (i > 5) m.classList.remove('acesa'); });
      el.$$('.linha').forEach((l, i) => api.set(l, { o: i > 1 ? 0 : 1 }));
    },
  },
});
}
