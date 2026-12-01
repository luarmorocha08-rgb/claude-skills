/* gancho — "O gancho" (3,5 s)
   Ideia: a faísca risca o cardápio antigo. Um cardápio de fotinhas aparece pequeno e sem graça;
   a faísca passa por cima e risca "foto pequena", e a resposta acende ao lado: "prato em 3D". */
{
Motion.cena('gancho', {
  render: () => `
    <div class="luz"></div>
    ${C3D.topo('O problema')}
    <div class="pilha-g">
      <h1 class="titulo c3-titulo frase">Ainda escolhem<br>pela <span class="destaque">foto</span>?</h1>
      <div class="velho">
        ${[0, 1, 2].map(() => `<div class="linha"><i class="miniatura"></i><span><b></b><b class="curta"></b></span></div>`).join('')}
      </div>
      <div class="troca">
        <span class="chip riscado">foto pequena<i class="risco"></i></span>
        <span class="seta">→</span>
        <span class="chip novo">prato em 3D</span>
      </div>
    </div>
    ${C3D.faisca('f-gancho')}`,
  poses: {
    inicio: (el, api) => {
      api.set(el.$('.risco'), { sx: 0 });
      api.set([el.$('.seta'), el.$('.novo')], { o: 0 });
      api.set(el.$('.c3-faisca'), { x: -26, y: 0 });
    },
  },
  montar(el, api) {
    A3.montar(api, el);
    el.linhas = el.$$('.linha');
    const L = A3.ponto(api, el, '.riscado', 0.04, 0.55), R = A3.ponto(api, el, '.riscado', 0.98, 0.55);
    el.chaves = [[0, L[0] - 40, L[1] + 6, 0.5, 0], [0.75, L[0] - 6, L[1], 0.8, 1], [0.95, L[0], L[1], 1], [1.35, R[0], R[1], 1.05], [2.1, 0, 0, 1], [3.9, 0, -3, 1]];
  },
  quadro(t, el, api) {
    const { prog, ease, suave } = api;
    A3.titulo(api, t, el.tit, 0.05, { brilho: 2.0 });
    el.linhas.forEach((l, i) => A3.entra(api, l, t, 0.32 + i * 0.09, { y: 2.4, s: 0.98, mola: false }));
    A3.entra(api, el.$('.riscado'), t, 0.62, { y: 2.2, s: 0.95 });
    api.set(el.$('.risco'), { sx: ease.inOutCubic(prog(t, 0.95, 1.35)) });
    A3.entra(api, el.$('.seta'), t, 1.4, { x: -2, s: 1, mola: false });
    const pn = A3.entra(api, el.$('.novo'), t, 1.5, { x: -3, s: 0.92 });
    api.set(el.$('.novo'), { bright: 1 + 0.7 * (1 - ease.outCubic(prog(t, 1.5, 2.2))) });
    A3.caminho(api, el.f, t, el.chaves);
    A3.fim(api, el, t);
  },
});
}
