/* _comum.js — peças que atravessam o filme inteiro, na identidade @ramosraul.ia:
   a moldura (RR + @ramosraul.ia à esquerda, etiqueta mono à direita), a faísca dourada (o fio
   condutor: é ela que risca, escaneia, serve os pratos e leva o pedido até a cozinha) e os pratos
   vistos de cima, desenhados em CSS (sem foto de banco). */
(function () {
  const ESTRELA = 'M50 0 C53 34 66 47 100 50 C66 53 53 66 50 100 C47 66 34 53 0 50 C34 47 47 34 50 0 Z';

  window.C3D = {
    /** a moldura de marca: assinatura e etiqueta da cena */
    topo: (etiqueta) => `
      <div class="c3-topo">
        <div class="c3-assina"><span class="c3-rr">RR</span><span class="c3-arroba">@ramosraul.ia</span></div>
        <div class="c3-etiqueta">${etiqueta}</div>
      </div>`,

    /** a faísca: estrela de quatro pontas com luz macia (sem borda) */
    faisca: (classe = '', ponte = 'faisca') => `
      <div class="c3-faisca ${classe}" data-ponte="${ponte}">
        <span class="c3-faisca-luz"></span>
        <svg viewBox="0 0 100 100" aria-hidden="true"><path d="${ESTRELA}"/></svg>
      </div>`,

    estrela: (classe = '') => `<svg class="${classe}" viewBox="0 0 100 100" aria-hidden="true"><path d="${ESTRELA}"/></svg>`,

    /** um prato visto de cima: massa, salada, burger, bebida, sobremesa */
    prato: (tipo, classe = '') => {
      if (tipo === 'bebida') {
        return `<div class="c3-prato c3-copo ${classe}"><i class="c3-sombra"></i><i class="c3-liquido"></i><i class="c3-gelo g1"></i><i class="c3-gelo g2"></i><i class="c3-canudo"></i><i class="c3-borda"></i></div>`;
      }
      if (tipo === 'burger') {
        return `<div class="c3-prato c3-tabua ${classe}"><i class="c3-sombra"></i><i class="c3-madeira"></i><i class="c3-fritas"></i><i class="c3-pao"></i></div>`;
      }
      return `<div class="c3-prato c3-loucaprato c3-${tipo} ${classe}"><i class="c3-sombra"></i><i class="c3-louca"></i><i class="c3-comida"></i><i class="c3-detalhe"></i></div>`;
    },

    /** a comanda do pedido (a mesma peça no celular, no voo e no painel) */
    comanda: (classe = '', ponte = '') => `
      <div class="c3-comanda ${classe}" ${ponte ? `data-ponte="${ponte}"` : ''}>
        <div class="c3-com-topo"><b>MESA 07</b><span>agora</span></div>
        <ul>
          <li><em>2×</em> Massa da casa</li>
          <li><em>1×</em> Salada verde</li>
          <li><em>1×</em> Burger artesanal</li>
          <li><em>2×</em> Suco natural</li>
        </ul>
        <div class="c3-com-obs">Obs.: burger sem cebola</div>
      </div>`,
  };
})();
