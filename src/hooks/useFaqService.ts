"use client";

/**
 * Perguntas frequentes para a landing e para o painel admin.
 * Spec: SPEC/2026-11-27-faq-gerenciado-admin.md
 *
 * Comportamento de `useListaOrdenada`: na landing, falha de leitura mostra as
 * perguntas padrão; no admin, a falha aparece e a lista fica vazia.
 */
import { FAQ_PADRAO } from "@/lib/faq/faqPadrao";
import { excluirItemFaq, listarItensFaq, salvarItemFaq, salvarOrdemFaq } from "@/lib/supabase/faqRepository";
import { useListaOrdenada } from "./useListaOrdenada";

const REPOSITORIO_FAQ = {
  listar: listarItensFaq,
  salvar: salvarItemFaq,
  excluir: excluirItemFaq,
  salvarOrdem: salvarOrdemFaq,
};

export function useFaqService(modo: "landing" | "admin") {
  return useListaOrdenada(REPOSITORIO_FAQ, modo, FAQ_PADRAO);
}
