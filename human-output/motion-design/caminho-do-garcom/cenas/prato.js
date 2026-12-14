/* prato — "A virada" (9 s) · conceito 1: o caminho do garçom
   Ideia: o fio de luz que estava embolado é puxado para dentro do celular; o cliente aponta a
   câmera para o QR e o fio sai da tela e desenha o prato em cima da mesa, no tamanho real.
   Camadas: a luz (longe), a mesa em perspectiva com o prato em AR (meio), o celular (perto), a frase. */
{
const FRASE = 'No <span class="destaque">tamanho real</span>,<br>em cima da mesa';
const TELA = () => `<div class="tela-ar"><div class="tela-mesa"></div>${R3.prato({ classe: 'prato-mini' })}</div>`;

Motion.cena('prato', {
  render: (c) => `
    <div class="camada c-longe"><div class="luz"></div></div>
    <div class="camada c-meio">
      <div class="mesa-palco"><div class="mesa-tampo"><i class="mesa-luz-ar"></i></div></div>
      <div class="qr-cartao"><i class="qr-pe"></i><div class="qr-face">${R3.qr(11)}</div></div>
      <div class="prato-ar" data-ponte="prato">${R3.prato()}</div>
      <svg class="fio-ar" viewBox="0 0 100 177.78" preserveAspectRatio="none">
        <path class="fio-ar-rastro" d="M64 113 C 62 108, 70 100, 82 96"/>
        <path class="fio-ar-linha" d="M64 113 C 62 108, 70 100, 82 96"/>
      </svg>
    </div>
    <div class="camada c-perto">
      <div class="aparelho">${c.mockup('celular', { tela: TELA(), classe: 'fone' })}</div>
      <div class="bloco-texto"><h2 class="titulo frase">${FRASE}</h2></div>
    </div>`,
  poses: {
    inicio: (el, api) => {
      api.set(el.$('.prato-ar'), { o: 0 });
      api.set(el.$('.fio-ar'), { o: 0 });
      api.set(el.$('.mesa-luz-ar'), { o: 0 });
      api.set(el.$('.frase'), { o: 0 });
      api.set(el.$('.aparelho'), { y: 24, r: -4 });
    },
    meio: (el, api) => {
      el.$$('.fio-ar path').forEach((p) => { p.style.strokeDasharray = '14 100'; });
      api.set(el.$('.prato-ar'), { o: 0.35, s: 0.9, blur: 0.6 });
      api.set(el.$('.frase'), { o: 0 });
    },
  },
});
}
