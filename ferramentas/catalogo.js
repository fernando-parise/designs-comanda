const municao = (nome, ordem) => ({ nome, tipo: 'municao', ordem, ativo: true });
export const ITENS = {
  c22: municao('.22', 1),
  c38: municao('.38', 2),
  c380: municao('.380', 3),
  c38tpc: municao('.38 TPC', 4),
  c9mm: municao('9mm', 5),
  c40: municao('.40', 6),
  c45: municao('.45', 7),
  c12ga: { ...municao('12 GA', 8), tipo: 'cartucho' },
  alvo: { nome: 'Alvo', tipo: 'alvo', ordem: 9, ativo: true },
};
