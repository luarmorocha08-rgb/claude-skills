/* qr — "Escaneou, abriu" (5 s)
   Ideia: a faísca vira o feixe do leitor. O QR Code dourado se desenha na placa da mesa, o feixe
   desce por ele e o celular sobe com o cardápio já aberto, cada prato girando em 3D. */
{
const PRATOS = [['massa', 'Massa da casa'], ['burger', 'Burger artesanal'], ['salada', 'Salada verde']];
const QR = (() => { // um QR desenhado (padrão fixo, só ilustração)
  const n = 13, cel = [];
  const fixo = (x, y) => { const q = (a, b) => x >= a && x < a + 4 && y >= b && y < b + 4; return q(0, 0) || q(9, 0) || q(0, 9); };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (fixo(x, y)) continue;
    const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; if (v - Math.floor(v) > 0.52) cel.push(`<i style="left:${(x / n) * 100}%;top:${(y / n) * 100}%"></i>`);
  }
  return `<div class="qr">${cel.join('')}<b class="olho o1"></b><b class="olho o2"></b><b class="olho o3"></b><span class="feixe"></span></div>`;
})();
Motion.cena('qr', {
  render: (c) => `
    <div class="luz"></div>
    ${C3D.topo('QR Code da mesa')}
    <h2 class="titulo c3-titulo frase">Escaneou,<br><span class="destaque">abriu</span></h2>
    <div class="placa">${QR}<span class="placa-txt">Aponte a câmera</span></div>
    <div class="aparelho">${c.mockup('celular', { classe: 'fone', tela: `
      <div class="app">
        <div class="app-topo"><span>Cardápio</span><b>3D</b></div>
        <div class="cats"><i class="on">Pratos</i><i>Saladas</i><i>Bebidas</i><i>Doces</i></div>
        ${PRATOS.map(([t, n]) => `<div class="item"><div class="thumb">${C3D.prato(c, t)}</div><div class="nome"><b>${n}</b><span>ver em 3D</span></div><i class="mais">+</i></div>`).join('')}
        <div class="barra-pedido"><span><b>3</b> itens</span><em>Ver pedido</em></div>
      </div>` })}</div>
    <div class="toque"><i></i></div>
    ${C3D.faisca('f-qr')}`,
  poses: {
    inicio: (el, api) => {
      api.set(el.$('.aparelho'), { y: 40, o: 0 });
      api.set(el.$('.feixe'), { y: -8 });
    },
  },
  montar(el, api) {
    A3.montar(api, el);
    el.fone = el.$('.fone');
    el.celulas = el.$$('.qr i');
    el.olhos = el.$$('.olho');
    el.itens = el.$$('.item');
    el.qrA = api.caixaNaTela(el.$('.qr')).a;
    const top = A3.ponto(api, el, '.qr', 0.5, 0.02), bas = A3.ponto(api, el, '.qr', 0.5, 0.98);
    const M = el.$$('.mais').map((m) => A3.ponto(api, el, m));
    const mais = M[0];
    const bar = A3.ponto(api, el, '.barra-pedido', 0.82, 0.5);
    el.chaves = [[0, 0, 0, 1], [0.6, top[0], top[1], 0.9], [1.5, bas[0], bas[1], 0.9], [2.0, M[0][0] - 4, M[0][1] - 6, 1], [2.45, M[0][0], M[0][1], 0.8], [3.15, M[1][0] + 2, M[1][1] - 4, 1], [3.5, M[1][0], M[1][1], 0.8], [4.15, M[2][0] + 2, M[2][1] - 4, 1], [4.5, M[2][0], M[2][1], 0.8], [5.3, bar[0], bar[1] - 2, 0.8], [7, bar[0] + 1, bar[1] - 4, 0.9]];
    el.toqueBase = A3.ponto(api, el, el.$$('.mais')[0]);
  },
  quadro(t, el, api) {
    const { prog, ease, suave, spring } = api;
    A3.entra(api, el.$('.placa'), t, 0.0, { y: 4, r: -4, s: 0.94 });
    el.celulas.forEach((c, i) => { const d = (parseFloat(c.style.left) + parseFloat(c.style.top)) / 200; const t0 = 0.12 + d * 0.5; api.set(c, { o: suave(prog(t, t0, t0 + 0.12)), s: 0.6 + 0.4 * ease.outBack(1.6)(prog(t, t0, t0 + 0.2)) }); });
    el.olhos.forEach((o, i) => A3.entra(api, o, t, 0.08 + i * 0.06, { s: 0.7 }));
    const fp = ease.inOutCubic(prog(t, 0.6, 1.5));
    api.set(el.$('.feixe'), { y: el.qrA * (-0.62 + fp), o: suave(prog(t, 0.55, 0.65)) * (1 - suave(prog(t, 1.5, 1.7))) });
    A3.titulo(api, t, el.tit, 1.0, { brilho: 1.6 });
    const p = spring(t - 1.15, { freq: 1.3, damp: 6 });
    api.midia.mockup(el.fone, { ry: -28 * (1 - p) + 1.5 * Math.sin(t * 0.9), rx: 14 * (1 - p), s: 0.88 + 0.12 * Math.min(1.02, p) });
    api.set(el.$('.aparelho'), { y: 34 * (1 - Math.min(1, ease.outExpo(prog(t, 1.15, 1.9)))) + 0.4 * Math.sin(t * 1.3), o: suave(prog(t, 1.15, 1.3)) });
    A3.entra(api, el.$('.cats'), t, 1.55, { y: 1.5, s: 1, mola: false });
    el.itens.forEach((it, i) => A3.entra(api, it, t, 1.65 + i * 0.11, { y: 3, s: 0.94 }));
    el.$$('.thumb .c3-prato').forEach((pr, i) => api.set(pr, { r: 3 * Math.sin(t * 1.4 + i), y: -0.3 * Math.sin(t * 2 + i) }));
    const toques = [2.45, 3.5, 4.5];
    el.$$('.mais').forEach((m, i) => { const pm = prog(t, toques[i], toques[i] + 0.3); api.set(m, { s: 1 + 0.3 * Math.sin(Math.PI * pm), bright: 1 + 0.6 * Math.sin(Math.PI * pm) }); });
    el.itens.forEach((it, i) => api.set(it.querySelector('.thumb'), { s: 1 + 0.12 * Math.sin(Math.PI * prog(t, toques[i], toques[i] + 0.4)) }));
    A3.entra(api, el.$('.barra-pedido'), t, 2.6, { y: 4, s: 0.96 });
    const n = toques.filter((x) => t >= x + 0.1).length;
    el.$('.barra-pedido b').textContent = String(Math.max(1, n));
    el.$('.barra-pedido span').lastChild.textContent = n > 1 ? ' itens' : ' item';
    const pb = prog(t, 5.35, 5.65);
    api.set(el.$('.barra-pedido em'), { s: 1 + 0.15 * Math.sin(Math.PI * pb) });
    api.set(el.$('.toque'), { x: 0, y: 0, o: 0 });
    A3.caminho(api, el.f, t, el.chaves);
    A3.fim(api, el, t);
  },
});
}
