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
        <div class="total"><span>Mesa</span><b>07</b><span>Itens</span><b>6</b></div>
        <div class="enviar">Enviar para a cozinha</div>
      </div>` })}</div>
    <div class="aviso">✓ Pedido enviado</div>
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
  montar(el, api) {
    A3.montar(api, el);
    el.fone = el.$('.fone');
    el.voo = el.$('.voo');
    const V = api.caixaNaTela(el.voo), T = api.caixaNaTela(el.$('.resumo ul'));
    el.de = [T.cx - V.cx, T.cy - V.cy];
    const bt = A3.ponto(api, el, '.enviar', 0.6, 0.5);
    el.chaves = [[0, bt[0] + 20, bt[1] + 10, 0.7, 0], [0.7, bt[0] + 4, bt[1] - 3, 1], [0.95, bt[0], bt[1], 0.8], [1.2, bt[0] + 2, bt[1] - 6, 1], [2.25, 0, 0, 1.1], [4.3, 1, -2, 1]];
  },
  quadro(t, el, api) {
    const { prog, ease, suave, spring, lerp } = api;
    const p = spring(t, { freq: 1.3, damp: 6 });
    api.midia.mockup(el.fone, { ry: 24 * (1 - p) + 1.2 * Math.sin(t), s: 0.92 + 0.08 * Math.min(1.02, p) });
    api.set(el.$('.aparelho'), { x: -24 * (1 - ease.outExpo(prog(t, 0, 0.8))), o: suave(prog(t, 0, 0.15)) });
    A3.titulo(api, t, el.tit, 0.15, { brilho: 1.7 });
    const pb = prog(t, 0.95, 1.2);
    api.set(el.$('.enviar'), { s: 1 - 0.06 * Math.sin(Math.PI * pb), bright: 1 + 0.5 * Math.sin(Math.PI * pb) });
    const pv = ease.forte(prog(t, 1.05, 2.25));
    const vida = suave(prog(t, 2.2, 2.8));
    api.set(el.voo, { x: lerp(el.de[0], 0, pv), y: lerp(el.de[1], 0, pv) + vida * 0.5 * Math.sin(t * 2.1), s: lerp(0.5, 1, pv), r: lerp(-12, 0, pv) + vida * 1.2 * Math.sin(t * 1.6), o: suave(prog(t, 1.05, 1.2)), blur: 0.35 * Math.sin(Math.PI * pv) });
    api.set(el.$('.rastro'), { o: suave(prog(t, 1.2, 1.9)) * (0.75 + 0.25 * Math.sin(t * 2.4)) });
    A3.entra(api, el.$('.aviso'), t, 1.35, { y: 3, s: 0.9 });
    A3.caminho(api, el.f, t, el.chaves);
    A3.fim(api, el, t);
  },
});
}
