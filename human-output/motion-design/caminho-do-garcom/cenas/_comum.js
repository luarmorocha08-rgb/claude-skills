/* _comum.js — peças 3D do restaurante, desenhadas em código (sem foto de banco).
   R3.salao   piso de restaurante em perspectiva, com balcão, mesas, pessoas e um caminho de luz
   R3.mesa    mesa redonda vista de cima (tampo de madeira, pratos, cadeiras)
   R3.pessoa  figura de pé, sempre de frente para a câmera (billboard: --bb no CSS)
   R3.prato   o prato herói (massa ao sugo com manjericão), em 2.5D
   R3.qr      um código QR desenhado (padrão determinístico, só ilustração)
   Todas as cores vêm dos tokens da marca. */
(function () {
  const R3 = {};

  // pessoa: cabeça + tronco. papel: 'garcom' | 'cliente' (variação de cor por i)
  R3.pessoa = ({ x, y, papel = 'cliente', i = 0, classe = '' }) =>
    `<div class="r3-pessoa r3-${papel} r3-c${i % 4} ${classe}" style="left:${x}%;top:${y}%">` +
    `<i class="r3-sombra"></i><b class="r3-corpo"></b><b class="r3-cabeca"></b>` +
    (papel === 'garcom' ? `<b class="r3-avental"></b><b class="r3-bandeja"></b>` : '') +
    `</div>`;

  // mesa redonda com 2 a 4 lugares
  R3.mesa = ({ x, y, lugares = 4, acesa = false, pratos = 0, classe = '', id = '' }) => {
    const cadeiras = [0, 90, 180, 270].slice(0, lugares)
      .map((a) => `<i class="r3-cadeira" style="--a:${a}deg"></i>`).join('');
    const pr = [45, 225, 135, 315].slice(0, pratos)
      .map((a) => `<i class="r3-pratinho" style="--a:${a}deg"></i>`).join('');
    return `<div class="r3-mesa ${acesa ? 'acesa' : ''} ${classe}" ${id ? `data-mesa="${id}"` : ''} style="left:${x}%;top:${y}%">` +
      `${cadeiras}<i class="r3-tampo">${pr}</i><i class="r3-brilho-mesa"></i></div>`;
  };

  /* salão em perspectiva
     op.mesas   [{ x, y, lugares, acesa, pratos, id }] em % do piso
     op.pessoas [{ x, y, papel, i }]
     op.caminhos [{ d, classe }] no viewBox 0 0 100 131 (o piso é 1 : 1,31)
     op.balcao  true para o passe da cozinha no alto */
  R3.salao = (op = {}) => {
    const caminhos = (op.caminhos || []).map((c) => `<path class="r3-fio ${c.classe || ''}" d="${c.d}"/>`).join('');
    const rastros = (op.caminhos || []).map((c) => `<path class="r3-rastro ${c.classe || ''}" d="${c.d}"/>`).join('');
    return `<div class="r3-palco ${op.classe || ''}"><div class="r3-piso">` +
      `<i class="r3-tabuas"></i><i class="r3-luz-piso"></i>` +
      (op.balcao !== false ? `<div class="r3-balcao"><i></i></div>` : '') +
      `<svg class="r3-caminhos r3-rastros" viewBox="0 0 100 131" preserveAspectRatio="none">${rastros}</svg>` +
      `<svg class="r3-caminhos" viewBox="0 0 100 131" preserveAspectRatio="none">${caminhos}</svg>` +
      (op.mesas || []).map(R3.mesa).join('') +
      (op.pessoas || []).map(R3.pessoa).join('') +
      `</div></div>`;
  };

  // o prato herói em 2.5D (vista de 3/4): prato, massa, molho, manjericão, vapor
  R3.prato = ({ classe = '' } = {}) => {
    const fios = Array.from({ length: 9 }, (_, i) => `<i class="r3-fio-massa" style="--i:${i}"></i>`).join('');
    const folhas = [[-12, -14, -20], [12, -16, 30], [0, -24, 70]]
      .map(([x, y, r]) => `<i class="r3-folha" style="--x:${x}%;--y:${y}%;--r:${r}deg"></i>`).join('');
    const vapor = [0, 1, 2].map((i) => `<i class="r3-vapor" style="--i:${i}"></i>`).join('');
    return `<div class="r3-prato ${classe}"><i class="r3-prato-sombra"></i><i class="r3-prato-aba"></i><i class="r3-prato-fundo"></i>` +
      `<div class="r3-massa">${fios}<i class="r3-molho"></i>${folhas}<i class="r3-queijo"></i></div>${vapor}</div>`;
  };

  // QR desenhado: 21 x 21 módulos com os três olhos; o miolo vem de uma semente fixa
  R3.qr = (semente = 7) => {
    let s = semente;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const n = 21; let m = '';
    const olho = (x, y) => x < 7 && y < 7 || x >= n - 7 && y < 7 || x < 7 && y >= n - 7;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let on;
      if (olho(x, y)) {
        const ox = x >= n - 7 ? x - (n - 7) : x, oy = y >= n - 7 ? y - (n - 7) : y;
        on = ox === 0 || ox === 6 || oy === 0 || oy === 6 || (ox >= 2 && ox <= 4 && oy >= 2 && oy <= 4);
      } else on = r() > 0.52;
      if (on) m += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`;
    }
    return `<svg class="r3-qr" viewBox="-1 -1 23 23"><rect x="-1" y="-1" width="23" height="23" class="r3-qr-fundo"/>${m}</svg>`;
  };

  /* maquete isométrica: piso quadrado + duas paredes + balcão; os filhos usam o mesmo
     sistema de % do piso. op.mesas, op.pessoas como no salão. */
  R3.maquete = (op = {}) =>
    `<div class="r3-maq-palco ${op.classe || ''}"><div class="r3-maq">` +
    `<i class="r3-maq-chao"></i><i class="r3-maq-parede r3-pa"></i><i class="r3-maq-parede r3-pb"></i>` +
    `<i class="r3-maq-luminaria" style="--x:30%;--y:34%"></i><i class="r3-maq-luminaria" style="--x:66%;--y:58%"></i>` +
    `<div class="r3-maq-balcao"><i class="r3-tampo-balcao"></i><i class="r3-frente-balcao"></i></div>` +
    (op.mesas || []).map(R3.mesa).join('') +
    (op.pessoas || []).map(R3.pessoa).join('') +
    (op.extra || '') +
    `</div></div>`;

  window.R3 = R3;
})();
