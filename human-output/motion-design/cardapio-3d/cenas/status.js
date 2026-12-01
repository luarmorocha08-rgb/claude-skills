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
        <div class="notif">${C3D.estrela('mini')}<div><b>Seu pedido está pronto</b><span>Mesa 07 · agora</span></div></div>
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
  montar(el, api) {
    A3.montar(api, el);
    el.fone = el.$('.fone');
    const e = ['.e0 .ponto', '.e1 .ponto', '.e2 .ponto'].map((s) => A3.ponto(api, el, s));
    el.chaves = [[0, e[0][0], e[0][1] - 20, 0.8, 0], [0.5, e[0][0], e[0][1], 0.8], [0.9, e[0][0], e[0][1] + 2, 0.9], [1.4, e[1][0], e[1][1], 0.85], [1.9, e[1][0], e[1][1] + 2, 0.9], [2.4, e[2][0], e[2][1], 0.9], [4.6, 0, 0, 1]];
  },
  quadro(t, el, api) {
    const { prog, ease, suave, spring } = api;
    const p = spring(t, { freq: 1.3, damp: 6 });
    api.midia.mockup(el.fone, { rx: 12 * (1 - p), ry: 1.4 * Math.sin(t * 0.8), s: 0.92 + 0.08 * Math.min(1.02, p) });
    api.set(el.$('.aparelho'), { y: 24 * (1 - ease.outExpo(prog(t, 0, 0.8))), o: suave(prog(t, 0, 0.15)) });
    A3.titulo(api, t, el.tit, 0.1, { brilho: 3.0 });
    const enche = 0.05 + 0.45 * ease.forte(prog(t, 0.9, 1.4)) + 0.5 * ease.forte(prog(t, 1.9, 2.4));
    api.set(el.$('.enche'), { sy: enche });
    api.set(el.$('.e1'), { o: 0.35 + 0.65 * suave(prog(t, 1.3, 1.5)) });
    api.set(el.$('.e2'), { o: 0.35 + 0.65 * suave(prog(t, 2.3, 2.5)) });
    api.set(el.$('.e2 b'), { bright: 1 + 0.6 * Math.sin(Math.PI * prog(t, 2.4, 3.0)) });
    A3.entra(api, el.$('.s1'), t, 0.85, { r: -24, s: 0.7, y: -2 });
    A3.entra(api, el.$('.s2'), t, 1.85, { r: 24, s: 0.7, y: -2 });
    A3.entra(api, el.$('.notif'), t, 2.45, { y: -8, s: 0.96 });
    A3.caminho(api, el.f, t, el.chaves);
    A3.fim(api, el, t);
  },
});
}
