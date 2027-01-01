// O dia de exemplo com que a bancada começa. Os clientes são inventados, com nome de quem não existe.
const ABERTAS = [
  ['Fulano de Tal', 8, [['c9mm', '9mm', 50, 'Carlos'], ['alvo', 'Alvo', 2, 'Carlos']]],
  ['Beltrana Reis', 19, [['c380', '.380', 30, 'Renata'], ['c22', '.22', 50, 'Carlos'], ['alvo', 'Alvo', 1, 'Carlos']]],
  ['Sicrano Alves', 32, [['c12ga', '12 GA', 15, 'Carlos']]],
  ['Dona Fulana Lima', 54, [['c40', '.40', 50, 'Carlos'], ['c40', '.40', 50, 'Renata'], ['alvo', 'Alvo', 3, 'Renata']]],
];
const COBRADAS = [
  ['Zé Exemplo', 95, [['c38', '.38', 50, 'Renata'], ['alvo', 'Alvo', 1, 'Renata']]],
  ['Maria Exemplo', 120, [['c9mm', '9mm', 100, 'Carlos']]],
];

export function criarExemplo() {
  const ha = (minutos) => new Date(Date.now() - minutos * 60000).toISOString();
  const estado = { versao: 1, id: crypto.randomUUID(), rev: 1, pessoas: {}, comandas: {}, lancamentos: {} };
  const por = ([cliente, minutos, itens], cobranca) => {
    const comandaId = crypto.randomUUID();
    estado.comandas[comandaId] = { cliente, criadoPor: 'carlos', criadoEm: ha(minutos + 2) };
    for (const [itemId, itemNome, qtd, quem] of itens) {
      estado.lancamentos[crypto.randomUUID()] = {
        comandaId, itemId, itemNome, qtd, autorUid: quem.toLowerCase(), autorNome: quem, criadoEm: ha(minutos), recebidoEm: ha(minutos), situacao: 'aberto', ...cobranca,
      };
    }
  };
  ABERTAS.forEach((c) => por(c));
  COBRADAS.forEach((c) => por(c, { situacao: 'cobrado', cobrancaId: crypto.randomUUID(), cobradoPor: 'balcao', cobradoEm: ha(c[1] - 10) }));
  return estado;
}
