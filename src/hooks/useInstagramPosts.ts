"use client";

/**
 * Posts do Instagram para a landing e para o painel admin.
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */
import {
  excluirPostInstagram,
  listarPostsInstagram,
  salvarOrdemInstagram,
  salvarPostInstagram,
} from "@/lib/supabase/instagramRepository";
import type { PostInstagram } from "@/lib/instagram/types";
import { useListaOrdenada } from "./useListaOrdenada";

const REPOSITORIO_INSTAGRAM = {
  listar: listarPostsInstagram,
  salvar: salvarPostInstagram,
  excluir: excluirPostInstagram,
  salvarOrdem: salvarOrdemInstagram,
};

/** Falha de leitura na landing: sem posts (a seção mostra só o botão, se houver perfil). */
const SEM_POSTS: readonly PostInstagram[] = [];

export function useInstagramPosts(modo: "landing" | "admin") {
  return useListaOrdenada(REPOSITORIO_INSTAGRAM, modo, SEM_POSTS);
}
