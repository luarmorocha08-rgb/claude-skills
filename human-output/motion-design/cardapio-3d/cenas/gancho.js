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
});
}
