/* pacote — "O pacote completo" (5,5 s)
   Ideia: a faísca acende a pilha. Três cards de vidro escuro chegam empilhados e a faísca desce
   por eles, acendendo o fio dourado de cada um: delivery, reservas, site. */
{
const ICONES = {
  chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  agenda: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  site: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 9h18"/><circle cx="6" cy="6.8" r=".6"/><circle cx="8.2" cy="6.8" r=".6"/></svg>',
};
const CARDS = [['chat', 'Delivery pelo', 'WhatsApp', 'PEDIDO PRONTO NA MENSAGEM'], ['agenda', 'Reservas em', 'poucos toques', 'DATA · HORA · PESSOAS'], ['site', 'Site completo,', 'com a sua marca', 'CARDÁPIO · LOCAL · CONTATO']];
Motion.cena('pacote', {
  render: () => `
    <div class="luz"></div>
    ${C3D.topo('O pacote')}
    <h2 class="titulo c3-titulo frase">Tudo com a cara<br><span class="destaque">do seu restaurante</span></h2>
    <div class="cards">
      ${CARDS.map(([ic, a, b, d], i) => `<div class="card k${i}"><span class="ic">${ICONES[ic]}</span><div><p>${a} <em>${b}</em></p><small>${d}</small></div></div>`).join('')}
    </div>
    ${C3D.faisca('f-pacote')}`,
  poses: {
    meio: (el, api) => {
      api.set(el.$('.k2'), { o: 0, y: 12 });
      api.set(el.$('.c3-faisca'), { x: -6, y: -14 });
    },
    inicio: (el, api) => {
      api.set(el.$('.k1'), { o: 0, y: 6 });
      api.set(el.$('.k2'), { o: 0, y: 12 });
    },
  },
  montar(el, api) {
    A3.montar(api, el);
    el.k = ['.k0', '.k1', '.k2'].map((s) => el.$(s));
    el.t0 = { '.k2': 0.75, '.k0': 1.6, '.k1': 3.05 };
    const ic = (s) => A3.ponto(api, el, el.$(s + ' .ic'));
    const a = ic('.k2'), b = ic('.k0'), c = ic('.k1');
    el.chaves = [[0, a[0], a[1] - 25, 0.8, 0], [0.6, a[0], a[1], 0.9], [1.45, b[0], b[1], 0.9], [2.9, c[0], c[1], 0.9], [3.6, 0, 0, 1], [6, -1, -1, 1]];
  },
  quadro(t, el, api) {
    const { prog, ease } = api;
    A3.titulo(api, t, el.tit, 0.1, { brilho: 4.6 });
    Object.entries(el.t0).forEach(([s, t0]) => {
      A3.entra(api, el.$(s), t, t0, { y: 5, s: 0.94, r: s === '.k1' ? 2 : -2 });
      api.set(el.$(s + ' .ic'), { bright: 1 + 0.8 * Math.sin(Math.PI * prog(t, t0 + 0.05, t0 + 0.6)), s: 1 + 0.12 * Math.sin(Math.PI * prog(t, t0 + 0.05, t0 + 0.6)) });
    });
    A3.caminho(api, el.f, t, el.chaves);
    A3.fim(api, el, t);
  },
});
}
