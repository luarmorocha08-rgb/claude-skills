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
});
}
