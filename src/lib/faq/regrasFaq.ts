/**
 * Regras puras do FAQ: validação, ordem de exibição e reordenação.
 * Spec: SPEC/2026-11-27-faq-gerenciado-admin.md
 */
import { CATEGORIAS_FAQ, type DadosItemFaq, type ErrosItemFaq } from "./types";

// A ordem manual é a mesma do Instagram (SPEC/2026-11-28-secao-instagram-landing.md).
export {
  filtrarAtivos,
  moverItem,
  ordenarPorOrdem as ordenarItensFaq,
  proximaOrdem,
} from "@/lib/ordenacao/ordemManual";

/** Limites iguais aos CHECK da tabela `faq_itens`. */
export const LIMITES_FAQ = {
  pergunta: { min: 5, max: 200 },
  resposta: { min: 10, max: 2000 },
} as const;

function erroTamanho(rotulo: string, texto: string, limite: { min: number; max: number }): string | undefined {
  const tamanho = texto.trim().length;
  if (tamanho < limite.min) return `${rotulo} precisa ter pelo menos ${limite.min} caracteres.`;
  if (tamanho > limite.max) return `${rotulo} pode ter no máximo ${limite.max} caracteres.`;
  return undefined;
}

export function validarItemFaq(dados: DadosItemFaq): ErrosItemFaq {
  const erros: ErrosItemFaq = {};
  const pergunta = erroTamanho("A pergunta", dados.pergunta ?? "", LIMITES_FAQ.pergunta);
  const resposta = erroTamanho("A resposta", dados.resposta ?? "", LIMITES_FAQ.resposta);
  if (pergunta) erros.pergunta = pergunta;
  if (resposta) erros.resposta = resposta;
  if (!Object.hasOwn(CATEGORIAS_FAQ, dados.categoria)) erros.categoria = "Escolha uma categoria.";
  return erros;
}
