/**
 * Seção "Siga a gente no Instagram" da landing: posts cadastrados pelo admin.
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */

"use client";

import { useConfiguracoesComplexo } from "@/hooks/useConfiguracoesComplexo";
import { useInstagramPosts } from "@/hooks/useInstagramPosts";
import { filtrarPostsVisiveis, perfilInstagramConfigurado } from "@/lib/instagram/regrasInstagram";
import { SECAO_IDS } from "@/lib/landingPage/secoes";
import { getSecaoPorId } from "@/lib/landingPage/navegacao";
import { IconeRedeSocial } from "./IconeRedeSocial";
import { SecaoLanding } from "./SecaoLanding";

export function SecaoInstagram() {
  const secao = getSecaoPorId(SECAO_IDS.INSTAGRAM);
  const { itens } = useInstagramPosts("landing");
  const { configuracoes } = useConfiguracoesComplexo();
  const posts = filtrarPostsVisiveis(itens);
  const comPerfil = perfilInstagramConfigurado(configuracoes.instagramUrl);
  if (!secao || (posts.length === 0 && !comPerfil)) return null;

  return (
    <SecaoLanding secao={secao}>
      {posts.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {posts.map((post) => (
            <li key={post.id}>
              <a
                href={post.linkPost}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-2xl border border-slate-800"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- imagem do bucket do Supabase, tamanho variável */}
                <img
                  src={post.imagemUrl}
                  alt={post.legenda || "Post do Instagram"}
                  loading="lazy"
                  className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                />
              </a>
            </li>
          ))}
        </ul>
      )}

      {comPerfil && (
        <a
          href={configuracoes.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
        >
          <IconeRedeSocial rede="instagram" className="h-4 w-4" />
          Siga nosso Instagram
        </a>
      )}
    </SecaoLanding>
  );
}
