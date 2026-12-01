/**
 * Regras dos posts do Instagram: validação, posts visíveis e perfil configurado.
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */
import { filtrarAtivos } from "@/lib/ordenacao/ordemManual";
import type { DadosPostInstagram, ErrosPostInstagram, PostInstagram } from "./types";

export const LIMITE_POSTS_LANDING = 9;
export const LIMITE_LEGENDA = 300;

const HOSTS_INSTAGRAM = new Set(["instagram.com", "www.instagram.com"]);
/** Caminho de uma postagem ou reel: /p/<código> ou /reel/<código>. */
const CAMINHO_POST = /^\/(p|reel)\/[A-Za-z0-9_-]+\/?$/;

/** URL `https` do Instagram, comparando o host exato (recusa `instagram.com.golpe.com`). */
function urlInstagram(texto: string): URL | null {
  try {
    const url = new URL(texto.trim());
    return url.protocol === "https:" && HOSTS_INSTAGRAM.has(url.hostname) ? url : null;
  } catch {
    return null;
  }
}

export function validarPostInstagram(dados: DadosPostInstagram): ErrosPostInstagram {
  const erros: ErrosPostInstagram = {};
  const link = urlInstagram(dados.linkPost ?? "");
  // Sem `#`: o CHECK da tabela só aceita parâmetros (`?...`) depois do código.
  if (!link || !CAMINHO_POST.test(link.pathname) || link.hash) {
    erros.linkPost = "Cole o link de uma postagem ou reel do Instagram (https://www.instagram.com/p/...).";
  }
  // O upload devolve um endereço `blob:` quando falha; ele só existe no navegador do admin.
  if (!(dados.imagemUrl ?? "").trim().startsWith("https://")) {
    erros.imagemUrl = "Envie a imagem do post. Se o envio falhou, tente de novo.";
  }
  if ((dados.legenda ?? "").trim().length > LIMITE_LEGENDA) {
    erros.legenda = `A legenda pode ter no máximo ${LIMITE_LEGENDA} caracteres.`;
  }
  return erros;
}

export function filtrarPostsVisiveis(posts: readonly PostInstagram[]): PostInstagram[] {
  return filtrarAtivos(posts).slice(0, LIMITE_POSTS_LANDING);
}

/** Só um perfil de fato (`instagram.com/<perfil>`); o padrão sem perfil não conta. */
export function perfilInstagramConfigurado(url: string): boolean {
  const perfil = urlInstagram(url ?? "");
  return !!perfil && perfil.pathname.replace(/\//g, "") !== "";
}
