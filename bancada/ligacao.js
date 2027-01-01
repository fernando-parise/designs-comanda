// O GitHub de mentira dentro do navegador: os dois aparelhos da página dividem este, e nada sai daqui.
import { REPO } from '../teste-github/js/config.js';
import { criarExemplo } from './exemplo.js';

const API = `https://api.github.com/repos/${REPO}`;
// Tempo parecido com o do GitHub, para o "Enviando ao caixa" aparecer.
const LER_MS = 60;
const GRAVAR_MS = 400;
const esperar = (ms) => new Promise((r) => { setTimeout(r, ms); });
const resposta = (status, corpo, headers = {}) => new Response(corpo && JSON.stringify(corpo), { status, headers });

function criarFalso() {
  // O conteúdo fica como o app manda, em base64; a versão só precisa mudar a cada gravação.
  let conteudo;
  let sha;
  let rodada = 0;
  const guardar = (novo) => {
    conteudo = novo;
    sha = crypto.randomUUID();
  };
  const recomecar = () => {
    rodada += 1;
    guardar(btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(criarExemplo())))));
  };
  recomecar();
  return {
    recomecar,
    get rodada() { return rodada; },
    async pedir(url, { method = 'GET', headers = {}, body } = {}) {
      await esperar(method === 'PUT' ? GRAVAR_MS : LER_MS);
      if (url === API) return resposta(200, { private: true });
      if (url !== `${API}/contents/comandas.json`) return resposta(404, { message: 'Not Found' });
      if (method === 'PUT') {
        const p = JSON.parse(body);
        if (p.sha !== sha) return resposta(409, { message: 'does not match' });
        guardar(p.content);
        return resposta(200, { content: { sha } });
      }
      const etag = `"${sha}"`;
      if (headers['If-None-Match'] === etag) return resposta(304, null, { etag });
      return resposta(200, { sha, encoding: 'base64', content: conteudo }, { etag });
    },
  };
}

// A página de fora cria e os quadros usam o dela. Aparelho aberto sozinho, ou dentro de outro site, cria o próprio.
function doPai() {
  try {
    return parent.falso;
  } catch {
    return undefined;
  }
}
window.falso = doPai() ?? criarFalso();

export const recomecar = async () => window.falso.recomecar();
// Com internet lenta, o aparelho de antes do Recomeçar ainda fica vivo por um instante: ele não grava mais.
const { rodada } = window.falso;
export const pedir = (url, opcoes) => (window.falso.rodada === rodada ? window.falso.pedir(url, opcoes) : Promise.reject(new TypeError('Failed to fetch')));
