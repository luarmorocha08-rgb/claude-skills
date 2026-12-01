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
    <div class="marcador">seu restaurante</div>
    ${C3D.faisca('f-urg')}`,
  poses: {
    inicio: (el, api) => api.set(el.$('.acesa'), { vars: { '--aceso': 0 } }),
  },
  montar(el, api) {
    A3.montar(api, el);
    el.lojas = el.$$('.loja');
    el.acesa = el.$('.acesa');
    const A = api.caixaNaTela(el.acesa);
    el.dist = el.lojas.map((l) => { const b = api.caixaNaTela(l); return Math.hypot(b.cx - A.cx, b.cy - A.cy); });
    const mx = Math.max(...el.dist);
    el.dist = el.dist.map((d) => d / mx);
    const q = (i) => A3.ponto(api, el, el.lojas[i]);
    const ac = A3.ponto(api, el, el.acesa, 0.5, 0.5);
    el.chaves = [[0, q(0)[0], q(0)[1] - 18, 0.7, 0], [0.9, q(7)[0], q(7)[1], 0.8], [1.5, q(28)[0], q(28)[1], 0.8], [2.1, q(16)[0], q(16)[1], 0.8], [2.55, ac[0], ac[1] - 6, 1], [2.8, ac[0], ac[1], 0.75], [5, ac[0] + 0.5, ac[1] - 0.5, 0.8]];
  },
  quadro(t, el, api) {
    const { prog, ease, suave } = api;
    A3.titulo(api, t, el.tit, 0.15, { brilho: 3.6 });
    el.lojas.forEach((l, i) => { const t0 = 0.1 + (1 - el.dist[i]) * 0.1 + el.dist[i] * 0.7; api.set(l, { o: suave(prog(t, t0, t0 + 0.2)) * (l === el.acesa ? 1 : 0.95 - 0.35 * suave(prog(t, 2.8, 3.4))), s: 0.9 + 0.1 * ease.forte(prog(t, t0, t0 + 0.4)) }); });
    const ac = ease.forte(prog(t, 2.8, 3.3));
    api.set(el.acesa, { vars: { '--aceso': (ac * (0.92 + 0.08 * Math.sin(t * 3))).toFixed(4) } });
    A3.entra(api, el.$('.marcador'), t, 3.05, { y: 1.5, s: 0.9 });
    A3.caminho(api, el.f, t, el.chaves);
    A3.fim(api, el, t, { zoom: 1 + 0.05 * ease.inOutSine(prog(t, 2.6, 4.9)) });
  },
});
}
