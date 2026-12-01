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
    <div class="assina-fim"><span class="c3-rr">RR</span><span class="c3-arroba">@ramosraul.ia</span></div>
    ${C3D.faisca('f-cta')}`,
  poses: {
    inicio: (el, api) => {
      api.set(el.$('.comentario'), { o: 0, y: 4 });
      api.set(el.$('.apoio-cta'), { o: 0 });
      api.set(el.$('.assina-fim'), { o: 0 });
    },
  },
});
}
