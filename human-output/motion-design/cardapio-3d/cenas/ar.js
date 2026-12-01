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
        <div class="mundo"><div class="madeira"><div class="grade"></div></div></div>
        <div class="detectada">${C3D.estrela('mini')} Mesa detectada</div>
        <div class="pratos">${C3D.prato(c, 'bebida', 'a2')}${C3D.prato(c, 'massa', 'a1')}${C3D.prato(c, 'salada', 'a3')}</div>
        <div class="selo">${C3D.estrela('mini')}<span>Ver na minha mesa</span></div>
      </div>` })}</div>
    ${C3D.faisca('f-ar')}`,
  poses: {
    inicio: (el, api) => {
      api.set(el.$$('.pratos .c3-prato'), { o: 0 });
    },
  },
  montar(el, api) {
    A3.montar(api, el);
    el.fone = el.$('.fone');
    el.pratos = ['.a1', '.a3', '.a2'].map((s) => el.$(s));
    const selo = A3.ponto(api, el, '.selo', 0.5, 0.5);
    el.chaves = [[0, selo[0] + 10, selo[1] + 14, 0.7, 0], [0.32, selo[0], selo[1], 0.85], [0.7, selo[0] + 6, selo[1] - 4, 1], [4.3, 0, 0, 1]];
  },
  quadro(t, el, api) {
    const { prog, ease, suave, spring } = api;
    const p = spring(t, { freq: 1.3, damp: 6 });
    api.midia.mockup(el.fone, { rx: 16 * (1 - p) + 1.2 * Math.sin(t * 0.8), ry: 1.5 * Math.sin(t * 0.6), s: 0.92 + 0.08 * Math.min(1.02, p) });
    api.set(el.$('.aparelho'), { y: 22 * (1 - ease.outExpo(prog(t, 0, 0.8))), o: suave(prog(t, 0, 0.15)) });
    const ps = prog(t, 0.32, 0.6);
    api.set(el.$('.selo'), { s: 1 - 0.08 * Math.sin(Math.PI * ps), bright: 1 + 0.4 * Math.sin(Math.PI * ps) });
    api.set(el.$('.madeira'), { o: 0.15 + 0.85 * suave(prog(t, 0.4, 0.9)) });
    api.set(el.$('.grade'), { o: 0.55 * suave(prog(t, 0.6, 0.9)) * (1 - 0.6 * suave(prog(t, 1.8, 2.6))) });
    A3.entra(api, el.$('.detectada'), t, 0.6, { y: -1.5, s: 0.9 });
    el.pratos.forEach((pr, i) => { const t0 = 1.0 + i * 0.28; const k = spring(t - t0, { freq: 1.7, damp: 7 }); api.set(pr, { y: -9 * (1 - k), o: suave(prog(t, t0, t0 + 0.12)) }); });
    A3.titulo(api, t, el.tit, 0.85, { brilho: 2.4 });
    A3.caminho(api, el.f, t, el.chaves);
    A3.fim(api, el, t);
  },
});
}
