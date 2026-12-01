/* cta — "O convite" (6 s)
   Ideia: a faísca vira o comentário. "Comenta 3D" nasce grande; embaixo, um comentário chega
   como num post e a faísca pousa nele; a assinatura fecha o filme. */
{
Motion.cena('cta', {
  render: () => `
    <div class="luz"></div>
    ${C3D.topo('Comenta aí')}
    <h2 class="titulo c3-titulo frase">Comenta<br><span class="destaque gigante">3D</span></h2>
    <p class="apoio-cta">que eu te mando uma demonstração<br>com os pratos do seu restaurante</p>
    <div class="comentario">
      <div class="c-topo"><span>COMENTÁRIOS</span><i>♡</i></div>
      <div class="c-linha"><span class="avatar"></span><div class="balao">3D ${C3D.estrela('mini')}</div></div>
    </div>
    <div class="seta-baixo">↓ comenta aqui</div>
    <div class="assina-fim"><span class="c3-rr">RR</span><span class="c3-arroba">@ramosraul.ia</span></div>
    ${C3D.faisca('f-cta')}`,
  poses: {
    inicio: (el, api) => {
      api.set(el.$('.comentario'), { o: 0, y: 4 });
      api.set(el.$('.apoio-cta'), { o: 0 });
      api.set(el.$('.assina-fim'), { o: 0 });
    },
  },
  montar(el, api) {
    A3.montar(api, el);
    const ap = el.$('.apoio-cta');
    el.apoio = api.tipo.dividir(ap, { por: 'palavra' });
    const bl = A3.ponto(api, el, '.balao .mini');
    el.chaves = [[0, 0, -10, 0.6, 0], [0.6, 0, 0, 1.1], [1.25, bl[0] + 6, bl[1] - 8, 1], [1.55, bl[0], bl[1], 0.7], [6.9, bl[0], bl[1] - 0.6, 0.75]];
    el.d3 = el.tit.filter((p) => p.destaque);
  },
  quadro(t, el, api) {
    const { prog, ease, suave } = api;
    api.tipo.focar(t, el.tit, { inicio: 0.05, cascata: 0.35 });
    api.set(el.d3.map((p) => p.el), { bright: 1 + 0.9 * (1 - ease.outCubic(prog(t, 0.4, 1.2))) });
    api.tipo.brilho(t, el.d3, { inicio: 3.5, dur: 0.8, forca: 0.5 });
    api.tipo.focar(t, el.apoio, { inicio: 1.55, cascata: 0.04 });
    A3.entra(api, el.$('.comentario'), t, 0.95, { y: 5, s: 0.94 });
    A3.entra(api, el.$('.seta-baixo'), t, 1.1, { y: -1, s: 1, mola: false });
    api.set(el.$('.seta-baixo'), { y: 0.5 * Math.sin(t * 4) });
    A3.entra(api, el.$('.assina-fim'), t, 2.6, { y: 2, s: 0.96 });
    A3.caminho(api, el.f, t, el.chaves);
    A3.fim(api, el, t);
  },
});
}
