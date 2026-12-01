/* cozinha — "Direto no painel da cozinha" (7 s)
   Ideia: a comanda pousa no painel. Ela chega voando da cena anterior, encaixa na coluna "Novos"
   com um clique, acende em dourado e os itens e a observação aparecem um a um, legíveis. */
{
const OUTROS = { preparo: [['MESA 03', '3 itens', '08:12'], ['MESA 12', '5 itens', '04:40']], prontos: [['BALCÃO 21', '2 itens', '✓ pronto']] };
const mini = ([m, n, t]) => `<div class="mini"><b>${m}</b><span>${n}</span><i>${t}</i></div>`;
Motion.cena('cozinha', {
  render: () => `
    <div class="luz"></div>
    ${C3D.topo('Painel da cozinha')}
    <h2 class="titulo c3-titulo frase">Direto no<br><span class="destaque">painel da cozinha</span></h2>
    <div class="painel">
      <div class="p-barra"><span>Cozinha</span><b class="sino">● novo pedido</b><i></i><span class="hora">● AO VIVO</span></div>
      <div class="colunas">
        <div class="col novos"><h4>NOVOS <em>1</em></h4>
          <div class="nova" data-ponte="comanda">
            <div class="n-topo"><b>MESA 07</b><span>00:00</span></div>
            <ul><li><em>2×</em> Massa da casa</li><li><em>1×</em> Salada verde</li><li><em>1×</em> Burger artesanal</li><li><em>2×</em> Suco natural</li></ul>
            <div class="n-obs">Burger sem cebola</div>
          </div>
        </div>
        <div class="col"><h4>EM PREPARO <em>2</em></h4>${OUTROS.preparo.map(mini).join('')}</div>
        <div class="col"><h4>PRONTOS <em>1</em></h4>${OUTROS.prontos.map(mini).join('')}</div>
      </div>
    </div>
    <div class="legenda"><span>sem comanda de papel</span>${C3D.estrela('sep')}<span>sem anotar errado</span></div>
    ${C3D.faisca('f-cozinha')}`,
  poses: {
    meio: (el, api) => {
      api.set(el.$$('.nova li:nth-child(n+3), .n-obs'), { o: 0 });
      api.set(el.$('.legenda'), { o: 0 });
    },
    inicio: (el, api) => {
      api.set(el.$('.nova'), { o: 0, y: -12, s: 1.2 });
      api.set(el.$$('.nova li, .n-obs'), { o: 0 });
      api.set(el.$('.legenda'), { o: 0 });
    },
  },
  montar(el, api) {
    A3.montar(api, el);
    el.itens = el.$$('.nova li');
    el.minis = el.$$('.mini');
    el.relogio = el.$('.n-topo span');
    const nv = A3.ponto(api, el, '.nova', 0.96, 0.04), ob = A3.ponto(api, el, '.n-obs', 1.0, 0.5), lg = A3.ponto(api, el, '.legenda .sep');
    el.chaves = [[0, nv[0], nv[1] - 20, 0.8, 0], [0.35, nv[0], nv[1], 1], [1.45, ob[0] + 2, ob[1] - 2, 0.9], [1.9, ob[0] + 3, ob[1] - 3, 1], [3.9, lg[0], lg[1] - 5, 1], [4.3, lg[0], lg[1], 0.75], [6.6, lg[0], lg[1] - 1, 0.8]];
  },
  quadro(t, el, api) {
    const { prog, ease, suave } = api;
    A3.entra(api, el.$('.painel'), t, 0.0, { y: 4, s: 0.96, mola: false });
    el.minis.forEach((m, i) => A3.entra(api, m, t, 0.15 + i * 0.07, { y: 1.5, s: 0.96, mola: false, extra: {} }));
    el.minis.forEach((m) => api.set(m, { o: 0.75 * suave(prog(t, 0.15, 0.4)) }));
    A3.entra(api, el.$('.nova'), t, 0.05, { y: -8, s: 1.12, freq: 1.6, damp: 7 });
    api.set(el.$('.nova'), { bright: 1 + 0.5 * (1 - ease.outCubic(prog(t, 0.3, 1.0))) });
    const ps = prog(t, 0.2, 1.4);
    A3.entra(api, el.$('.sino'), t, 0.2, { s: 0.7 });
    api.set(el.$('.sino'), { r: 10 * Math.sin(ps * Math.PI * 6) * (1 - ps) });
    el.itens.forEach((li, i) => A3.entra(api, li, t, 0.55 + i * 0.18, { x: -2, s: 1, mola: false }));
    A3.entra(api, el.$('.n-obs'), t, 1.45, { y: 1, s: 0.96 });
    api.set(el.$('.n-obs'), { bright: 1 + 0.6 * Math.sin(Math.PI * prog(t, 1.6, 2.2)) });
    const seg = Math.max(0, Math.floor(t - 0.6));
    el.relogio.textContent = `00:${String(seg).padStart(2, '0')}`;
    A3.titulo(api, t, el.tit, 0.25, { brilho: 2.4 });
    const sp = el.$$('.legenda span');
    A3.entra(api, sp[0], t, 2.85, { y: 1.5, s: 1, mola: false });
    A3.entra(api, el.$('.legenda .sep'), t, 3.9, { s: 0.5 });
    A3.entra(api, sp[1], t, 4.0, { y: 1.5, s: 1, mola: false });
    A3.caminho(api, el.f, t, el.chaves);
    A3.fim(api, el, t, { zoom: 1 + 0.035 * ease.inOutSine(prog(t, 0.5, 6.5)) });
  },
});
}
