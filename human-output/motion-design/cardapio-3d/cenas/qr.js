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
        ${PRATOS.map(([t, n]) => `<div class="item"><div class="thumb">${C3D.prato(c, t)}</div><div class="nome"><b>${n}</b><span>ver em 3D</span></div><i class="mais">+</i></div>`).join('')}
      </div>` })}</div>
    ${C3D.faisca('f-qr')}`,
  poses: {
    inicio: (el, api) => {
      api.set(el.$('.aparelho'), { y: 40, o: 0 });
      api.set(el.$('.feixe'), { y: -8 });
    },
  },
});
}
