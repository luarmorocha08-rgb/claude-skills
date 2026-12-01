/* mesa — "A mesa 3D" (8 s)
   Ideia: a faísca serve a mesa. Cada toque da faísca no tampo derruba um prato do alto, que cai
   com peso e assenta; a mesa gira devagar mostrando o pedido inteiro, no tamanho real. */
{
const SERVIDOS = [['salada', 'p2'], ['massa', 'p1'], ['bebida', 'p4'], ['sobremesa', 'p6'], ['bebida', 'p5'], ['burger', 'p3']];
Motion.cena('mesa', {
  render: (c) => `
    <div class="luz"></div>
    ${C3D.topo('Mesa 3D')}
    <h2 class="titulo c3-titulo frase">Seu pedido,<br><span class="destaque">servido na mesa</span></h2>
    <div class="palco">
      <div class="tampo"><i class="veio"></i></div>
      <div class="servidos">${SERVIDOS.map(([t, k]) => C3D.prato(c, t, k)).join('')}</div>
    </div>
    <div class="contador"><span>PEDIDO</span><b>6 itens</b><span>TAMANHO REAL</span></div>
    ${C3D.faisca('f-mesa')}`,
  poses: {
    inicio: (el, api) => {
      ['.p3', '.p4', '.p5', '.p6'].forEach((s) => api.set(el.$(s), { o: 0 }));
    },
  },
});
}
