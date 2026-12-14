/* prato — "A virada" (9 s) · conceito 2: a maquete
   Ideia: a câmera mergulha numa mesa da maquete até o celular deitado nela; o prato salta da tela
   para a mesa, no tamanho real, e pousa com peso. Camadas: a luz, a mesa e o celular, o prato, a frase. */
{
const FRASE = 'Da tela pra <span class="destaque">mesa</span>,<br>no tamanho real';
const TELA = () => `<div class="tela-menu"><i class="tela-foto"></i><i class="tela-l1"></i><i class="tela-l2"></i><i class="tela-l3"></i></div>`;

Motion.cena('prato', {
  render: (c) => `
    <div class="camada c-longe"><div class="luz"></div></div>
    <div class="camada c-meio">
      <div class="mesa-palco"><div class="mesa-tampo"><i class="mesa-luz-ar"></i>
        <div class="celular-deitado">${c.mockup('celular', { tela: TELA(), classe: 'fone' })}<i class="feixe"></i></div>
      </div></div>
      <div class="prato-ar" data-ponte="prato"><i class="prato-sombra-mesa"></i>${R3.prato()}</div>
    </div>
    <div class="camada c-perto"><div class="bloco-texto"><h2 class="titulo frase">${FRASE}</h2></div></div>`,
  poses: {
    inicio: (el, api) => {
      api.set(el.$('.prato-ar'), { o: 0 });
      api.set(el.$('.feixe'), { o: 0 });
      api.set(el.$('.frase'), { o: 0 });
      api.set(el.$('.mesa-palco'), { s: 1.5, y: 10 });
    },
    meio: (el, api) => {
      api.set(el.$('.prato-ar'), { y: 14, s: 0.62, o: 0.95 });
      api.set(el.$('.frase'), { o: 0 });
    },
  },
});
}
