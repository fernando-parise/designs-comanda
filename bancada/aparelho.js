// Um aparelho da bancada: o app de verdade, montado como em teste-github/js/app.js, com fila na memória e GitHub de mentira.
import { ITENS } from '../ferramentas/catalogo.js';
import { noBotao } from '../site/js/arte.js';
import { criarRascunhos } from '../site/js/rascunho.js';
import { criarSaida } from '../site/js/saida.js';
import { montarInstrutor } from '../site/js/tela-instrutor.js';
import { montarRecepcao } from '../site/js/tela-recepcao.js';
import { criarArquivo } from '../teste-github/js/arquivo.js';
import { criarBanco } from '../teste-github/js/banco.js';
import { REPO } from '../teste-github/js/config.js';
import { criarEdicoes } from '../teste-github/js/edicoes.js';
import { DESENHOS } from './desenhos.js';
import { pedir } from './ligacao.js';

const PESSOAS = {
  instrutor: { uid: 'carlos', nome: 'Carlos', papel: 'instrutor' },
  recepcao: { uid: 'balcao', nome: 'Balcão', papel: 'recepcao' },
};
// Quantas vezes a figura ao lado da quantidade é maior que a da tecla.
const AUMENTO = 2.5;
const pedido = new URLSearchParams(location.search);
const usuario = Object.hasOwn(PESSOAS, pedido.get('papel')) ? PESSOAS[pedido.get('papel')] : PESSOAS.instrutor;
const raiz = document.getElementById('app');
let design = Object.hasOwn(DESENHOS, pedido.get('design')) ? pedido.get('design') : 'atual';
let querSempre = pedido.get('sempre') !== 'false';
let semSinal = false;

// ---------- Os dois quadros dividem o navegador: histórico, foco e sinal de cada um ficam separados ----------

const pilha = [null];
history.pushState = (s) => { pilha.push(s); };
history.back = () => {
  if (pilha.length < 2) return;
  pilha.pop();
  setTimeout(() => dispatchEvent(new PopStateEvent('popstate', { state: pilha.at(-1) })));
};
Object.defineProperty(history, 'state', { get: () => pilha.at(-1) });

const focar = HTMLElement.prototype.focus;
HTMLElement.prototype.focus = function focus(...a) { if (document.hasFocus()) focar.apply(this, a); };
// Abrir a comanda leva o foco para dentro dela; se ninguém está neste aparelho, só aparece.
const mostrarDialogo = HTMLDialogElement.prototype.show;
HTMLDialogElement.prototype.show = function show() {
  if (sozinha || !document.hasFocus()) this.setAttribute('open', '');
  else mostrarDialogo.call(this);
};
Object.defineProperty(navigator, 'onLine', { get: () => !semSinal });

// ---------- Designs ----------

// Todos ficam carregados e só um vale: trocar não recarrega nem perde o que está na tela.
const folhas = Object.entries(DESENHOS).map(([nome, { css }]) => {
  const link = document.createElement('link');
  Object.assign(link, { rel: 'stylesheet', href: css, media: nome === design ? 'all' : 'not all' });
  document.head.append(link);
  return [nome, link];
});

// Figura grande ao lado da quantidade. Os outros designs a escondem.
function porFiguras() {
  for (const painel of raiz.querySelectorAll('.quantidade:not(:has(>.figura-grande))')) {
    const item = Object.entries(ITENS).find(([, i]) => i.nome === painel.getAttribute('aria-label'));
    const figura = item && noBotao(item[0]);
    if (!figura) continue;
    for (const lado of ['width', 'height']) figura.setAttribute(lado, figura.getAttribute(lado) * AUMENTO);
    figura.setAttribute('class', 'arte');
    const caixa = document.createElement('div');
    caixa.className = 'figura-grande';
    caixa.hidden = !DESENHOS[design].figura;
    caixa.append(figura);
    painel.prepend(caixa);
  }
}

// ---------- Caixa com uma comanda sempre aberta: olhar não segura a comanda, tocar segura ----------

let sozinha = false;
let olhando = null;
let ultimo = null;
// Em tela estreita a comanda cobre a lista: abrir sozinha prenderia a pessoa nela.
const larga = matchMedia('(min-width: 1024px)');
const sempreUma = () => usuario.papel === 'recepcao' && querSempre && larga.matches && DESENHOS[design].sempreUma;

function manterUma() {
  document.documentElement.classList.toggle('sempre-uma', sempreUma());
  ultimo = raiz.querySelector('.comandas>.aberta') ?? ultimo;
  if (!sempreUma() || raiz.querySelector('dialog')) return;
  const cartao = ultimo?.isConnected ? ultimo : raiz.querySelector('.comandas>.abre');
  if (!cartao) return;
  sozinha = true;
  cartao.querySelector('.abrir').click();
  sozinha = false;
}
function tocou(e) {
  if (!olhando || !e.target.closest?.('dialog,.comandas>.aberta')) return;
  banco.ocupar(olhando);
  olhando = null;
}

// ---------- O app ----------

const memoria = new Map();
const guarda = { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, v), removeItem: (k) => memoria.delete(k) };
const saida = criarSaida(guarda, usuario.uid);
const rascunhos = criarRascunhos(guarda, usuario.uid);

const buscar = (url, opcoes) => (semSinal ? Promise.reject(new TypeError('Failed to fetch')) : pedir(url, opcoes));
const arquivo = criarArquivo({ buscar, repo: REPO, chave: 'bancada' });
const edicoes = criarEdicoes({ aparelho: crypto.randomUUID(), usuario });
const banco = criarBanco({ arquivo, usuario, saida, itens: ITENS, edicoes });
const daTela = {
  ...banco,
  ocupar(id) {
    if (sozinha) olhando = id;
    else banco.ocupar(id);
  },
  soltar(id) {
    olhando = null;
    banco.soltar(id);
  },
};
for (const evento of ['pointerdown', 'keydown', 'input']) window.addEventListener(evento, banco.tocar, true);
for (const evento of ['pointerdown', 'keydown']) window.addEventListener(evento, tocou, true);
window.addEventListener('online', banco.consultar);
larga.addEventListener('change', () => window.bancada.sempre(querSempre));

let desmontar;
function mostrar(montar, extras) {
  desmontar?.();
  desmontar = montar(raiz, { banco: daTela, saida, rascunhos, usuario, aoSair: () => location.reload(), ...extras });
}
function lancar(extras) {
  history.pushState({ lancar: true });
  mostrar(montarInstrutor, { aoVoltar: recepcao, ...extras });
}
function recepcao(destaque = null) {
  mostrar(montarRecepcao, { destaque, aoLancar: () => lancar({ direta: true }), aoVerPendentes: () => lancar() });
}

new MutationObserver(() => {
  porFiguras();
  manterUma();
}).observe(raiz, { childList: true, subtree: true });
if (usuario.papel === 'recepcao') recepcao();
else mostrar(montarInstrutor);
manterUma();

// ---------- O que a página de fora comanda ----------

window.bancada = {
  design(novo) {
    design = novo;
    for (const [nome, link] of folhas) link.media = nome === novo ? 'all' : 'not all';
    for (const f of raiz.querySelectorAll('.figura-grande')) f.hidden = !DESENHOS[novo].figura;
    bancada.sempre(querSempre);
    (raiz.querySelector('.quantidade') ?? raiz.querySelector('.comandas>.aberta'))?.scrollIntoView({ block: 'nearest' });
  },
  sempre(quer) {
    querSempre = quer;
    // Estava aberta só para olhar: sem o "sempre aberta", volta a esperar a escolha do caixa.
    if (!sempreUma() && olhando) raiz.querySelector('dialog .cabeca .texto').click();
    manterUma();
  },
  semSinal(sem) {
    semSinal = sem;
    dispatchEvent(new Event(sem ? 'offline' : 'online'));
  },
  voltar: () => history.back(),
};
