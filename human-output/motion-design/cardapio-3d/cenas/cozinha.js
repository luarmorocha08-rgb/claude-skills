/* cozinha — "Direto no painel da cozinha" (7 s)
   Ideia: a comanda pousa no painel. Ela chega voando da cena anterior, encaixa na coluna "Novos"
   com um clique, acende em dourado e os itens e a observação aparecem um a um, legíveis. */
{
const OUTROS = { preparo: [['MESA 03', '3 itens'], ['MESA 12', '5 itens']], prontos: [['BALCÃO 21', '2 itens']] };
const mini = ([m, n]) => `<div class="mini"><b>${m}</b><span>${n}</span></div>`;
Motion.cena('cozinha', {
  render: () => `
    <div class="luz"></div>
    ${C3D.topo('Painel da cozinha')}
    <h2 class="titulo c3-titulo frase">Direto no<br><span class="destaque">painel da cozinha</span></h2>
    <div class="painel">
      <div class="p-barra"><span>Cozinha</span><i></i><span class="hora">AO VIVO</span></div>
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
});
}
