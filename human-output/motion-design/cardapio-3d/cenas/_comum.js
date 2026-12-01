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

    /** um prato modelado e renderizado em 3D (midia/prato-<tipo>.png), visto em 3/4, com sombra de contato */
    prato: (c, tipo, classe = '') => `<div class="c3-prato c3-${tipo} ${classe}">${c.foto('prato-' + tipo)}</div>`,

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

/* ─── animação comum (funções puras do tempo) ─── */
(function () {
  const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  window.A3 = {
    /** objeto que chega de um deslocamento e assenta com mola curta (só objeto) */
    entra(api, el, t, t0, { x = 0, y = 0, s = 0.94, r = 0, blur = 0, mola = true, freq = 1.5, damp = 6.5, extra = {} } = {}) {
      if (!el) return 0;
      const p = mola ? api.spring(t - t0, { freq, damp }) : api.ease.forte(api.prog(t, t0, t0 + 0.7));
      const o = api.suave(api.prog(t, t0, t0 + 0.16));
      api.set(el, { x: x * (1 - p), y: y * (1 - p), s: s + (1 - s) * p, r: r * (1 - p), blur: blur * (1 - Math.min(1, p)), o, ...extra });
      return p;
    },
    /** caminho por chaves [[t, x, y, s]] (deslocamentos em cqw a partir do lugar do CSS) */
    caminho(api, el, t, chaves, { girar = 30, pulso = 0.07 } = {}) {
      if (!el) return;
      let a = chaves[0], b = chaves[chaves.length - 1], u = 0;
      if (t <= chaves[0][0]) { b = a; }
      else if (t >= b[0]) { a = b; }
      else for (let i = 0; i < chaves.length - 1; i++) if (t >= chaves[i][0] && t <= chaves[i + 1][0]) { a = chaves[i]; b = chaves[i + 1]; u = io((t - a[0]) / Math.max(1e-6, b[0] - a[0])); break; }
      const L = (i, d) => (a[i] ?? d) + ((b[i] ?? d) - (a[i] ?? d)) * u;
      const s = L(3, 1) * (1 + pulso * Math.sin(t * 5.3));
      api.set(el, { x: L(1, 0), y: L(2, 0), s, r: t * girar, o: L(4, 1) });
    },
    /** título: palavra a palavra do desfoque, brilho no destaque */
    titulo(api, t, partes, ini, { brilho } = {}) {
      api.tipo.focar(t, partes, { inicio: ini });
      const d = partes.filter((p) => p.destaque);
      if (d.length && brilho != null) api.tipo.brilho(t, d, { inicio: brilho, dur: 0.7, forca: 0.45 });
    },
    /** moldura: assinatura e etiqueta entram no começo e ficam */
    topo(api, el, t) {
      const topo = el.$('.c3-topo'); if (!topo) return;
      api.set(topo, { o: api.suave(api.prog(t, 0, 0.35)), y: -0.6 * (1 - api.ease.forte(api.prog(t, 0, 0.5))) });
    },
    /** quando a faísca toca, um anel de luz macia (sem borda) se abre a partir dela */
    toque(api, el, t, t0) {
      if (!el) return;
      const p = api.prog(t, t0, t0 + 0.5);
      api.set(el, { s: 0.6 + 1.6 * api.ease.outExpo(p), o: (t < t0 ? 0 : 1) * (1 - p) * 0.9 });
    },
  };
})();
(function () {
  /** deslocamento (cqw) da faísca até um ponto de um elemento (fx, fy = fração da caixa) */
  A3.ponto = (api, el, alvo, fx = 0.5, fy = 0.5, dx = 0, dy = 0) => {
    const a = typeof alvo === 'string' ? el.$(alvo) : alvo;
    if (!a || !el.F) return [0, 0];
    const b = api.caixaNaTela(a);
    return [b.x + b.l * fx - el.F.cx + dx, b.y + b.a * fy - el.F.cy + dy];
  };
  /** preparo comum de toda cena: título dividido, faísca medida, câmera, luz */
  A3.montar = (api, el) => {
    const fr = el.$('.frase');
    if (fr) { api.tipo.semViuva(fr); el.tit = api.tipo.dividir(fr, { por: 'palavra' }); }
    el.f = el.$('.c3-faisca');
    el.F = el.f ? api.caixaNaTela(el.f) : null;
    el.luz = el.$('.luz');
    el.cam = api.camera();
  };
  /** fim comum de todo quadro: moldura, câmera viva, luz que respira */
  A3.fim = (api, el, t, { zoom = 1, periodo = 4.6 } = {}) => {
    A3.topo(api, el, t);
    el.cam.pose({ zoom: api.viva(t) * zoom });
    if (el.luz) api.fx.respirar(t, el.luz, { periodo, amp: 0.08 });
  };
})();
