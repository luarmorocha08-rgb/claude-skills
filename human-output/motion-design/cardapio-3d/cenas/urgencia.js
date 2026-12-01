/* urgencia — "Quem chega primeiro" (5 s)
   Ideia: a cidade inteira apagada, e uma luz só. Uma grade de restaurantes (fachadas mínimas)
   aparece em ondas, todos iguais e foscos; a faísca pousa em um, que acende dourado. */
{
const COLS = 6, LINHAS = 7, ACESO = 3 * COLS + 3;
Motion.cena('urgencia', {
  render: () => `
    <div class="luz"></div>
    ${C3D.topo('Na sua cidade')}
    <h2 class="titulo c3-titulo frase">Quem chega primeiro<br>vira <span class="destaque">referência</span></h2>
    <div class="cidade">
      ${Array.from({ length: COLS * LINHAS }, (_, i) => `<i class="loja${i === ACESO ? ' acesa' : ''}"><b></b></i>`).join('')}
    </div>
    ${C3D.faisca('f-urg')}`,
  poses: {
    inicio: (el, api) => api.set(el.$('.acesa'), { vars: { '--aceso': 0 } }),
  },
});
}
