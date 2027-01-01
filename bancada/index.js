// A página de fora: escolhe o design e as condições do teste. Os aparelhos são dois quadros com o app de verdade.
import { DESENHOS } from './desenhos.js';
import { recomecar } from './ligacao.js';

const por = (id) => document.getElementById(id);
const quadros = { instrutor: por('instrutor'), recepcao: por('recepcao') };
const APARELHO = new URL('aparelho.html', import.meta.url);
const CAIXA = [1280, 800];
// Menor que isto, os botões do caixa ficam pequenos para o dedo: a tela passa a rolar.
const MENOR_CAIXA = 0.62;
// Em tela estreita, ou no celular deitado, cabe um aparelho por vez, e o celular ocupa a tela como no uso de verdade.
const estreita = matchMedia('(max-width: 900px), (pointer: coarse) and (max-height: 500px)');
const estado = { design: 'atual', semSinal: false, sempre: true, celular: [390, 844], ver: 'instrutor' };

const avisar = (papel, nome, valor) => quadros[papel].contentWindow.bancada?.[nome](valor);

function pintar() {
  for (const b of por('designs').children) b.setAttribute('aria-pressed', String(b.dataset.design === estado.design));
  por('tamanho').setAttribute('aria-pressed', String(estado.celular[0] === 360));
  por('sinal').setAttribute('aria-pressed', String(estado.semSinal));
  por('sempre').setAttribute('aria-pressed', String(estado.sempre));
  por('sempre').hidden = !DESENHOS[estado.design].sempreUma;
  for (const b of por('ver').children) b.setAttribute('aria-pressed', String(b.dataset.ver === estado.ver));
  document.body.dataset.ver = estado.ver;
}

function encaixar(quadro, [largura, altura], escala) {
  Object.assign(quadro.style, { width: `${largura}px`, height: `${altura}px`, transform: `scale(${escala})` });
  Object.assign(quadro.parentElement.style, { width: `${largura * escala}px`, height: `${altura * escala}px` });
}
function medir() {
  const main = document.querySelector('main');
  if (estreita.matches) {
    encaixar(quadros.instrutor, [main.clientWidth, main.clientHeight], 1);
    encaixar(quadros.recepcao, CAIXA, Math.max(MENOR_CAIXA, Math.min(main.clientWidth / CAIXA[0], main.clientHeight / CAIXA[1])));
    return;
  }
  // Fora da moldura ficam o título e, no celular, o botão Voltar.
  const altura = main.clientHeight - 24 - 28;
  const doCelular = Math.min(1, (altura - 52) / estado.celular[1]);
  const sobra = main.clientWidth - 40 - 28 - estado.celular[0] * doCelular;
  encaixar(quadros.instrutor, estado.celular, doCelular);
  encaixar(quadros.recepcao, CAIXA, Math.min(1, altura / CAIXA[1], sobra / CAIXA[0]));
}

async function comecar() {
  // Sem quadro aberto, nada do uso anterior grava por cima do recomeço.
  for (const q of Object.values(quadros)) q.contentWindow.location.replace('about:blank');
  estado.semSinal = false;
  pintar();
  await recomecar();
  for (const [papel, q] of Object.entries(quadros)) q.contentWindow.location.replace(`${APARELHO}?${new URLSearchParams({ papel, design: estado.design, sempre: estado.sempre })}`);
}

for (const [design, { nome }] of Object.entries(DESENHOS)) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.design = design;
  b.textContent = nome;
  b.addEventListener('click', () => {
    estado.design = design;
    for (const papel of Object.keys(quadros)) avisar(papel, 'design', design);
    pintar();
  });
  por('designs').append(b);
}
// O Sair recarrega o aparelho com o endereço de quando ele abriu: o que foi escolhido depois vale de novo.
for (const [papel, q] of Object.entries(quadros)) {
  q.addEventListener('load', () => {
    avisar(papel, 'design', estado.design);
    if (papel === 'instrutor') avisar(papel, 'semSinal', estado.semSinal);
    else avisar(papel, 'sempre', estado.sempre);
  });
}
por('tamanho').addEventListener('click', () => {
  estado.celular = estado.celular[0] === 390 ? [360, 640] : [390, 844];
  medir();
  pintar();
});
por('sinal').addEventListener('click', () => {
  estado.semSinal = !estado.semSinal;
  avisar('instrutor', 'semSinal', estado.semSinal);
  pintar();
});
por('sempre').addEventListener('click', () => {
  estado.sempre = !estado.sempre;
  avisar('recepcao', 'sempre', estado.sempre);
  pintar();
});
for (const b of por('ver').children) {
  b.addEventListener('click', () => {
    estado.ver = b.dataset.ver;
    pintar();
  });
}
por('recomecar').addEventListener('click', comecar);
por('voltar').addEventListener('click', () => avisar('instrutor', 'voltar'));
// Tocar nos botões daqui não tira o cursor de onde a pessoa estava escrevendo no aparelho.
document.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
window.addEventListener('resize', medir);

medir();
comecar();
