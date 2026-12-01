/* pacote — "O pacote completo" (5,5 s)
   Ideia: a faísca acende a pilha. Três cards de vidro escuro chegam empilhados e a faísca desce
   por eles, acendendo o fio dourado de cada um: delivery, reservas, site. */
{
const ICONES = {
  chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  agenda: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  site: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 9h18"/><circle cx="6" cy="6.8" r=".6"/><circle cx="8.2" cy="6.8" r=".6"/></svg>',
};
const CARDS = [['chat', 'Delivery pelo', 'WhatsApp'], ['agenda', 'Reservas em', 'poucos toques'], ['site', 'Site completo,', 'com a sua marca']];
Motion.cena('pacote', {
  render: () => `
    <div class="luz"></div>
    ${C3D.topo('O pacote')}
    <h2 class="titulo c3-titulo frase">Tudo com a cara<br><span class="destaque">do seu restaurante</span></h2>
    <div class="cards">
      ${CARDS.map(([ic, a, b], i) => `<div class="card k${i}"><span class="ic">${ICONES[ic]}</span><p>${a} <em>${b}</em></p></div>`).join('')}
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
});
}
