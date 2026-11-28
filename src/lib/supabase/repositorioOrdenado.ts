/**
 * Repositório de uma lista com ordem manual gerida pelo admin (FAQ, Instagram).
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 *
 * A RLS decide quem lê e quem grava. Sem Supabase configurado, lê e grava no
 * `localStorage`, começando pela lista padrão. Tabela vazia é uma lista vazia,
 * não um erro: se o admin apagou tudo, a seção some.
 */
import { supabase, isSupabaseConfigured } from "./client";
import { ordenarPorOrdem, type ItemOrdenavel } from "@/lib/ordenacao/ordemManual";

/** Código do Postgres para recusa de permissão (RLS). */
const ERRO_PERMISSAO = "42501";

export type ResultadoLista<T = undefined, E = Record<string, string>> =
  | { ok: true; dado: T }
  | { ok: false; mensagem: string; erros?: E };

/** O que a tela envia: sem `id`, cria um item. */
export type ParaSalvar<T extends ItemOrdenavel> = Omit<T, "id" | "criadoEm"> & Partial<Pick<T, "id" | "criadoEm">>;

export interface ConfiguracaoRepositorio<T extends ItemOrdenavel, L, E extends object> {
  /** Nome usado nos logs. */
  modulo: string;
  tabela: string;
  chaveLocal: string;
  padrao: readonly T[];
  daLinha: (linha: L) => T;
  paraLinha: (item: T) => L;
  /** Apara textos antes de validar e gravar. */
  normalizar: (item: T) => T;
  validar: (item: T) => E;
  mensagens: { leitura: string; gravacao: string; permissao: string };
}

export function criarRepositorioOrdenado<T extends ItemOrdenavel, L, E extends object>(
  cfg: ConfiguracaoRepositorio<T, L, E>
) {
  type Resultado<D = undefined> = ResultadoLista<D, E>;

  function falhaGravacao(contexto: string, erro: unknown): Resultado<never> {
    console.error(`[${cfg.modulo}] ${contexto}:`, erro);
    const codigo = (erro as { code?: string } | null)?.code;
    return { ok: false, mensagem: codigo === ERRO_PERMISSAO ? cfg.mensagens.permissao : cfg.mensagens.gravacao };
  }

  function lerLocal(): T[] {
    try {
      const salvo = localStorage.getItem(cfg.chaveLocal);
      return salvo ? (JSON.parse(salvo) as T[]) : [...cfg.padrao];
    } catch {
      return [...cfg.padrao];
    }
  }

  function gravarLocal(itens: T[]): Resultado {
    try {
      localStorage.setItem(cfg.chaveLocal, JSON.stringify(itens));
      return { ok: true, dado: undefined };
    } catch {
      return { ok: false, mensagem: "Não foi possível salvar neste navegador." };
    }
  }

  async function listar(): Promise<Resultado<T[]>> {
    if (!isSupabaseConfigured()) return { ok: true, dado: ordenarPorOrdem(lerLocal()) };
    try {
      const { data, error } = await supabase.from(cfg.tabela).select("*").order("ordem", { ascending: true });
      if (error) throw error;
      return { ok: true, dado: ordenarPorOrdem(((data ?? []) as L[]).map(cfg.daLinha)) };
    } catch (erro) {
      console.warn(`[${cfg.modulo}] Leitura falhou:`, erro);
      return { ok: false, mensagem: cfg.mensagens.leitura };
    }
  }

  /** Normaliza, valida e grava (cria quando não há `id`). Dados inválidos não chegam ao banco. */
  async function salvar(entrada: ParaSalvar<T>): Promise<Resultado<T>> {
    const item = cfg.normalizar({
      ...entrada,
      id: entrada.id ?? crypto.randomUUID(),
      criadoEm: entrada.criadoEm ?? new Date().toISOString(),
    } as T);
    const erros = cfg.validar(item);
    if (Object.keys(erros).length > 0) return { ok: false, mensagem: "Corrija os campos destacados.", erros };

    if (!isSupabaseConfigured()) {
      const resultado = gravarLocal([...lerLocal().filter((i) => i.id !== item.id), item]);
      return resultado.ok ? { ok: true, dado: item } : resultado;
    }

    try {
      const { data, error } = await supabase.from(cfg.tabela).upsert(cfg.paraLinha(item) as Record<string, unknown>).select();
      if (error) return falhaGravacao("Gravação recusada", error);
      const gravado = (data as L[] | null)?.[0];
      return { ok: true, dado: gravado ? cfg.daLinha(gravado) : item };
    } catch (erro) {
      return falhaGravacao("Falha ao gravar", erro);
    }
  }

  async function excluir(id: string): Promise<Resultado> {
    if (!isSupabaseConfigured()) return gravarLocal(lerLocal().filter((i) => i.id !== id));
    try {
      const { data, error } = await supabase.from(cfg.tabela).delete().eq("id", id).select("id");
      if (error) return falhaGravacao("Exclusão recusada", error);
      // A RLS não gera erro ao filtrar a exclusão: nenhuma linha afetada é falta de permissão.
      if (!data || (data as unknown[]).length === 0) return { ok: false, mensagem: cfg.mensagens.permissao };
      return { ok: true, dado: undefined };
    } catch (erro) {
      return falhaGravacao("Falha ao excluir", erro);
    }
  }

  /** Grava a ordem de todos os itens num único `upsert`. */
  async function salvarOrdem(itens: T[]): Promise<Resultado> {
    if (!isSupabaseConfigured()) return gravarLocal(itens);
    try {
      const { error } = await supabase.from(cfg.tabela).upsert(itens.map(cfg.paraLinha) as Record<string, unknown>[]).select();
      return error ? falhaGravacao("Ordem recusada", error) : { ok: true, dado: undefined };
    } catch (erro) {
      return falhaGravacao("Falha ao salvar a ordem", erro);
    }
  }

  return { listar, salvar, excluir, salvarOrdem };
}
