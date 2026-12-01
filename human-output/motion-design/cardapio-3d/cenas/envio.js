/* envio — "Um toque, o pedido sai" (5 s)
   Ideia: a faísca aperta o botão e arranca a comanda de dentro do celular: o papel sai da tela,
   ganha corpo e voa para cima, puxado pela faísca, rumo à cozinha. */
{
Motion.cena('envio', {
  render: (c) => `
    <div class="luz"></div>
    ${C3D.topo('O pedido')}
    <h2 class="titulo c3-titulo frase">Um toque,<br>o pedido <span class="destaque">sai</span></h2>
    <div class="aparelho">${c.mockup('celular', { classe: 'fone', tela: `
      <div class="resumo">
        <div class="r-topo"><span>Seu pedido</span><b>Mesa 07</b></div>
        <ul>
          <li><em>2×</em> Massa da casa</li>
          <li><em>1×</em> Salada verde</li>
          <li><em>1×</em> Burger artesanal</li>
          <li><em>2×</em> Suco natural</li>
        </ul>
        <div class="enviar">Enviar para a cozinha</div>
      </div>` })}</div>
    <div class="rastro"></div>
    ${C3D.comanda('voo', 'comanda')}
    ${C3D.faisca('f-envio')}`,
  poses: {
    meio: (el, api) => {
      api.set(el.$('.voo'), { o: 0.9, x: -30, y: 12, s: 0.75, r: -8 });
      api.set(el.$('.enviar'), { s: 0.96, bright: 1.25 });
      api.set(el.$('.c3-faisca'), { x: -50, y: 22 });
    },
    inicio: (el, api) => {
      api.set(el.$('.voo'), { o: 0, x: -14, y: 20, s: 0.6 });
      api.set(el.$('.rastro'), { o: 0 });
    },
  },
});
}
