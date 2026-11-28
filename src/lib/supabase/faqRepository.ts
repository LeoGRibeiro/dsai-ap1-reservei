/**
 * Acesso à tabela `faq_itens`. A RLS deixa o visitante ler só as ativas e só o
 * admin gravar. Sem Supabase configurado, lê e grava no `localStorage`.
 * Spec: SPEC/2026-11-27-faq-gerenciado-admin.md
 */
import { FAQ_PADRAO } from "@/lib/faq/faqPadrao";
import { validarItemFaq } from "@/lib/faq/regrasFaq";
import type { CategoriaFaq, ErrosItemFaq, ItemFaq } from "@/lib/faq/types";
import { criarRepositorioOrdenado, type ParaSalvar, type ResultadoLista } from "./repositorioOrdenado";

export type ResultadoFaq<T = undefined> = ResultadoLista<T, ErrosItemFaq>;

/** O que o admin envia: os campos do formulário, a posição e o estado; `id` ausente cria um item. */
export type ItemFaqParaSalvar = ParaSalvar<ItemFaq>;

interface LinhaFaq {
  id: string;
  pergunta: string;
  resposta: string;
  categoria: CategoriaFaq;
  ordem: number;
  ativo: boolean;
  criado_em?: string;
}

function daLinha(linha: LinhaFaq): ItemFaq {
  return {
    id: linha.id,
    pergunta: linha.pergunta,
    resposta: linha.resposta,
    categoria: linha.categoria,
    ordem: Number(linha.ordem) || 0,
    ativo: linha.ativo,
    criadoEm: linha.criado_em ?? "",
  };
}

function paraLinha(item: ItemFaq): LinhaFaq {
  return {
    id: item.id,
    pergunta: item.pergunta,
    resposta: item.resposta,
    categoria: item.categoria,
    ordem: item.ordem,
    ativo: item.ativo,
    ...(item.criadoEm ? { criado_em: item.criadoEm } : {}),
  };
}

const repositorio = criarRepositorioOrdenado<ItemFaq, LinhaFaq, ErrosItemFaq>({
  modulo: "FAQ",
  tabela: "faq_itens",
  chaveLocal: "reservei_faq_itens",
  padrao: FAQ_PADRAO,
  daLinha,
  paraLinha,
  normalizar: (item) => ({ ...item, pergunta: item.pergunta.trim(), resposta: item.resposta.trim() }),
  validar: validarItemFaq,
  mensagens: {
    leitura: "Não foi possível carregar as perguntas frequentes.",
    gravacao: "Não foi possível salvar as perguntas. Tente novamente.",
    permissao: "Sem permissão para alterar as perguntas. Entre novamente no painel.",
  },
});

export const {
  listar: listarItensFaq,
  salvar: salvarItemFaq,
  excluir: excluirItemFaq,
  salvarOrdem: salvarOrdemFaq,
} = repositorio;
