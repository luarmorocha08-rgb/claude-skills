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
    <div class="etq e1">Massa da casa</div><div class="etq e2">Salada verde</div><div class="etq e3">Burger artesanal</div>
    <div class="gesto"><span>↻ girar</span><i></i><span>⤢ aproximar</span></div>
    <div class="contador"><span>PEDIDO</span><b>6 itens</b><span>TAMANHO REAL</span></div>
    ${C3D.faisca('f-mesa')}`,
  poses: {
    inicio: (el, api) => {
      ['.p3', '.p4', '.p5', '.p6'].forEach((s) => api.set(el.$(s), { o: 0 }));
    },
  },
  montar(el, api) {
    A3.montar(api, el);
    el.ordem = ['.p1', '.p2', '.p6', '.p4', '.p5', '.p3'].map((s) => el.$(s));
    el.t0 = [0.55, 1.25, 1.95, 2.55, 2.9, 3.55];
    const pts = el.ordem.map((p) => A3.ponto(api, el, p, 0.5, 0.55));
    el.chaves = [[0, 0, -30, 0.6, 0]];
    pts.forEach((q, i) => { el.chaves.push([el.t0[i] - 0.22, q[0], q[1] - 7, 1]); el.chaves.push([el.t0[i] - 0.04, q[0], q[1] - 1, 0.85]); });
    el.chaves.push([4.4, 0, 0, 1], [8.6, -2, -2, 1]);
    el.tampo = el.$('.tampo');
    el.num = el.$('.contador b');
  },
  quadro(t, el, api) {
    const { prog, ease, suave, spring } = api;
    A3.titulo(api, t, el.tit, 0.05, { brilho: 1.0 });
    const pt = ease.forte(prog(t, 0, 0.9));
    api.set(el.tampo, { o: suave(prog(t, 0, 0.3)), post: `rotateZ(${-10 * (1 - pt)}deg) scale(${0.92 + 0.08 * pt})` });
    const gira = ease.inOutSine(prog(t, 4.2, 8.5));
    api.set(el.$('.palco'), { r: -5 * Math.sin(gira * Math.PI * 1.2), y: -2 * gira });
    let n = 0;
    el.ordem.forEach((p, i) => {
      const t0 = el.t0[i];
      if (t >= t0) n++;
      const k = spring(t - t0, { freq: 1.7, damp: 7 });
      api.set(p, { y: -26 * (1 - k), s: 1.08 - 0.08 * Math.min(1, k), o: suave(prog(t, t0 - 0.02, t0 + 0.12)), blur: 0.5 * (1 - suave(prog(t, t0, t0 + 0.25))) });
    });
    el.num.textContent = `${Math.max(1, n)} ${n === 1 ? 'item' : 'itens'}`;
    A3.entra(api, el.$('.contador'), t, 0.6, { y: 2, s: 1, mola: false });
    A3.entra(api, el.$('.e1'), t, 1.0, { y: 1.5, s: 0.9 });
    A3.entra(api, el.$('.e2'), t, 1.7, { y: 1.5, s: 0.9 });
    A3.entra(api, el.$('.e3'), t, 4.0, { y: 1.5, s: 0.9 });
    A3.entra(api, el.$('.gesto'), t, 4.6, { y: 1.5, s: 1, mola: false });
    A3.caminho(api, el.f, t, el.chaves);
    A3.fim(api, el, t, { zoom: 1 + 0.12 * ease.inOutSine(prog(t, 4.3, 8.4)) });
  },
});
}
