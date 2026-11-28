/**
 * Ordem definida pelo admin (botões subir e descer), comum ao FAQ e ao Instagram.
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */

export interface ItemOrdenavel {
  id: string;
  ordem: number;
  ativo: boolean;
  criadoEm: string;
}

export type DirecaoMovimento = "cima" | "baixo";

/** Por `ordem`; empate por data de criação e depois id, para a ordem não variar entre cargas. */
export function ordenarPorOrdem<T extends ItemOrdenavel>(itens: readonly T[]): T[] {
  return [...itens].sort(
    (a, b) =>
      a.ordem - b.ordem ||
      a.criadoEm.localeCompare(b.criadoEm) ||
      a.id.localeCompare(b.id)
  );
}

/**
 * Troca o item com o vizinho na lista ordenada e renumera `ordem` de 1 a N.
 * O primeiro não sobe, o último não desce; id desconhecido não muda nada.
 */
export function moverItem<T extends ItemOrdenavel>(itens: readonly T[], id: string, direcao: DirecaoMovimento): T[] {
  const lista = ordenarPorOrdem(itens);
  const indice = lista.findIndex((i) => i.id === id);
  const alvo = direcao === "cima" ? indice - 1 : indice + 1;
  if (indice === -1 || alvo < 0 || alvo >= lista.length) return lista;
  [lista[indice], lista[alvo]] = [lista[alvo], lista[indice]];
  return lista.map((i, posicao) => ({ ...i, ordem: posicao + 1 }));
}

export function filtrarAtivos<T extends ItemOrdenavel>(itens: readonly T[]): T[] {
  return ordenarPorOrdem(itens.filter((i) => i.ativo));
}

export function proximaOrdem(itens: readonly ItemOrdenavel[]): number {
  return itens.reduce((maior, i) => Math.max(maior, i.ordem), 0) + 1;
}
