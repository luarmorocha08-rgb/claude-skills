/* status — "O cliente acompanha" (5,5 s)
   Ideia: a faísca corre pela linha do pedido. Na cozinha alguém marca "em preparo" e "pronto";
   no celular do cliente a faísca desce pela linha, acendendo cada etapa até "Pronto". */
{
const ETAPAS = [['Recebido', 'a cozinha viu seu pedido'], ['Em preparo', 'saindo do fogão'], ['Pronto', 'o garçom já está levando']];
Motion.cena('status', {
  render: (c) => `
    <div class="luz"></div>
    ${C3D.topo('Em tempo real')}
    <h2 class="titulo c3-titulo frase">O cliente<br><span class="destaque">acompanha</span></h2>
    <div class="aparelho">${c.mockup('celular', { classe: 'fone', tela: `
      <div class="acomp">
        <div class="a-topo"><span>Mesa 07</span><b>AO VIVO</b></div>
        <div class="linha-tempo"><i class="trilho"></i><i class="enche"></i>
          ${ETAPAS.map(([t, s], i) => `<div class="etapa e${i}"><i class="ponto"></i><div><b>${t}</b><span>${s}</span></div></div>`).join('')}
        </div>
      </div>` })}</div>
    <div class="selos"><span class="s1">EM PREPARO</span><span class="s2">PRONTO</span></div>
    ${C3D.faisca('f-status')}`,
  poses: {
    meio: (el, api) => {
      api.set(el.$('.enche'), { sy: 0.5 });
      api.set(el.$('.e2'), { o: 0.35 });
      api.set(el.$('.s2'), { o: 0 });
      api.set(el.$('.c3-faisca'), { y: -12 });
    },
    inicio: (el, api) => {
      api.set(el.$('.enche'), { sy: 0.05 });
      api.set(el.$$('.e1, .e2'), { o: 0.35 });
      api.set(el.$$('.selos span'), { o: 0 });
    },
  },
});
}
