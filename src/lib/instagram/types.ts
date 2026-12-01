/**
 * Posts do Instagram cadastrados pelo admin para a landing.
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */
import type { ItemOrdenavel } from "@/lib/ordenacao/ordemManual";

/** Campos que o admin edita no formulário. */
export interface DadosPostInstagram {
  imagemUrl: string;
  linkPost: string;
  legenda: string;
}

export interface PostInstagram extends DadosPostInstagram, ItemOrdenavel {}

export type ErrosPostInstagram = Partial<Record<keyof DadosPostInstagram, string>>;
