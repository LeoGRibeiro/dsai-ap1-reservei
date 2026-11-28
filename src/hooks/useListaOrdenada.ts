"use client";

/**
 * Lista com ordem manual para a landing e para o painel admin (FAQ, Instagram).
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 *
 * Na landing, falha de leitura mostra a lista padrão (o visitante nunca vê
 * erro). No admin, a falha aparece e a lista fica vazia, para ninguém editar
 * dados de demonstração achando que são os reais.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { filtrarAtivos, moverItem, ordenarPorOrdem, type DirecaoMovimento, type ItemOrdenavel } from "@/lib/ordenacao/ordemManual";
import type { ParaSalvar, ResultadoLista } from "@/lib/supabase/repositorioOrdenado";

export interface RepositorioLista<T extends ItemOrdenavel, E> {
  listar: () => Promise<ResultadoLista<T[], E>>;
  salvar: (item: ParaSalvar<T>) => Promise<ResultadoLista<T, E>>;
  excluir: (id: string) => Promise<ResultadoLista<undefined, E>>;
  salvarOrdem: (itens: T[]) => Promise<ResultadoLista<undefined, E>>;
}

const OK = { ok: true, dado: undefined } as const;

export function useListaOrdenada<T extends ItemOrdenavel, E>(
  repositorio: RepositorioLista<T, E>,
  modo: "landing" | "admin",
  padraoLanding: readonly T[]
) {
  const [itens, setItens] = useState<T[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    void repositorio.listar().then((resultado) => {
      if (!ativo) return;
      if (resultado.ok) setItens(resultado.dado);
      else if (modo === "landing") setItens([...padraoLanding]);
      else setErro(resultado.mensagem);
      setCarregando(false);
    });
    return () => {
      ativo = false;
    };
  }, [repositorio, modo, padraoLanding]);

  const ativos = useMemo(() => filtrarAtivos(itens), [itens]);

  const salvar = useCallback(
    async (entrada: ParaSalvar<T>): Promise<ResultadoLista<T, E>> => {
      const resultado = await repositorio.salvar(entrada);
      if (resultado.ok) {
        const salvo = resultado.dado;
        setItens((atual) => ordenarPorOrdem([...atual.filter((i) => i.id !== salvo.id), salvo]));
      }
      return resultado;
    },
    [repositorio]
  );

  const alternarAtivo = useCallback(
    async (id: string): Promise<ResultadoLista<T, E> | null> => {
      const item = itens.find((i) => i.id === id);
      return item ? salvar({ ...item, ativo: !item.ativo }) : null;
    },
    [itens, salvar]
  );

  const excluir = useCallback(
    async (id: string): Promise<ResultadoLista<undefined, E>> => {
      const resultado = await repositorio.excluir(id);
      if (resultado.ok) setItens((atual) => atual.filter((i) => i.id !== id));
      return resultado;
    },
    [repositorio]
  );

  /** Mostra a nova ordem na hora; se o banco recusar, volta à anterior. */
  const mover = useCallback(
    async (id: string, direcao: DirecaoMovimento): Promise<ResultadoLista<undefined, E>> => {
      const anterior = itens;
      const nova = moverItem(anterior, id, direcao);
      const ordemAnterior = ordenarPorOrdem(anterior);
      if (nova.every((item, i) => item.id === ordemAnterior[i]?.id)) return OK;
      setItens(nova);
      const resultado = await repositorio.salvarOrdem(nova);
      if (!resultado.ok) setItens(anterior);
      return resultado;
    },
    [itens, repositorio]
  );

  return { itens, ativos, carregando, erro, salvar, alternarAtivo, excluir, mover };
}
