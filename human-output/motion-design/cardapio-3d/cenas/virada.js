/* virada — "O loop aberto" (2,5 s)
   Ideia: a faísca acelera e escreve a promessa. A frase gigante nasce do brilho, e "agora" acende
   em dourado no instante em que a faísca para em cima dela. */
{
Motion.cena('virada', {
  render: () => `
    <div class="luz"></div>
    ${C3D.topo('Espera')}
    <h2 class="titulo c3-titulo frase">A melhor<br>parte vem<br><span class="destaque">agora</span></h2>
    ${C3D.faisca('f-virada')}`,
  poses: { inicio: (el, api) => api.set(el.$('.frase'), { o: 0.25, blur: 0.4 }) },
  montar(el, api) {
    A3.montar(api, el);
    const a = A3.ponto(api, el, el.$('.frase .destaque') || el.$('.frase'), -0.1, 0.5);
    el.chaves = [[0, a[0] - 40, a[1], 0.6, 0], [0.35, a[0] - 8, a[1], 0.9], [0.85, 0, 0, 1.15], [2.1, 0, -1, 1]];
    el.dest = el.tit.filter((p) => p.destaque);
  },
  quadro(t, el, api) {
    const { prog, ease } = api;
    api.tipo.focar(t, el.tit, { inicio: 0.0, cascata: 0.06 });
    api.set(el.dest.map((p) => p.el), { bright: 1 + 0.9 * (1 - ease.outCubic(prog(t, 0.8, 1.4))) });
    A3.caminho(api, el.f, t, el.chaves, { girar: 60 });
    A3.fim(api, el, t, { zoom: 1 + 0.05 * ease.inOutSine(prog(t, 0, 2.1)) });
  },
});
}
