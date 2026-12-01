/* ar — "Na mesa de verdade" (4 s)
   Ideia: a faísca toca o botão e a tela do celular vira janela para a mesa real: a madeira aparece
   pela câmera e os pratos pousam nela, com sombra de verdade. */
{
Motion.cena('ar', {
  render: (c) => `
    <div class="luz"></div>
    ${C3D.topo('Realidade aumentada')}
    <h2 class="titulo c3-titulo frase">Na mesa<br><span class="destaque">de verdade</span></h2>
    <div class="aparelho">${c.mockup('celular', { classe: 'fone', tela: `
      <div class="camera">
        <div class="parede"></div>
        <div class="mundo"><div class="madeira"></div></div>
        <div class="pratos">${C3D.prato(c, 'bebida', 'a2')}${C3D.prato(c, 'massa', 'a1')}${C3D.prato(c, 'salada', 'a3')}</div>
        <div class="selo">${C3D.estrela('mini')}<span>Ver na minha mesa</span></div>
      </div>` })}</div>
    ${C3D.faisca('f-ar')}`,
  poses: {
    inicio: (el, api) => {
      api.set(el.$$('.pratos .c3-prato'), { o: 0 });
    },
  },
});
}
