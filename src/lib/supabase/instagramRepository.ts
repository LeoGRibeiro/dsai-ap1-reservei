/**
 * Acesso à tabela `instagram_posts`. A RLS deixa o visitante ler só os ativos e
 * só o admin gravar. Sem Supabase configurado, usa o `localStorage` (lista vazia).
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */
import { validarPostInstagram } from "@/lib/instagram/regrasInstagram";
import type { ErrosPostInstagram, PostInstagram } from "@/lib/instagram/types";
import { criarRepositorioOrdenado, type ResultadoLista } from "./repositorioOrdenado";

export type ResultadoInstagram<T = undefined> = ResultadoLista<T, ErrosPostInstagram>;

interface LinhaPost {
  id: string;
  imagem_url: string;
  link_post: string;
  legenda: string;
  ordem: number;
  ativo: boolean;
  criado_em?: string;
}

const repositorio = criarRepositorioOrdenado<PostInstagram, LinhaPost, ErrosPostInstagram>({
  modulo: "Instagram",
  tabela: "instagram_posts",
  chaveLocal: "reservei_instagram_posts",
  padrao: [],
  daLinha: (linha) => ({
    id: linha.id,
    imagemUrl: linha.imagem_url,
    linkPost: linha.link_post,
    legenda: linha.legenda ?? "",
    ordem: Number(linha.ordem) || 0,
    ativo: linha.ativo,
    criadoEm: linha.criado_em ?? "",
  }),
  paraLinha: (post) => ({
    id: post.id,
    imagem_url: post.imagemUrl,
    link_post: post.linkPost,
    legenda: post.legenda,
    ordem: post.ordem,
    ativo: post.ativo,
    ...(post.criadoEm ? { criado_em: post.criadoEm } : {}),
  }),
  normalizar: (post) => ({
    ...post,
    imagemUrl: post.imagemUrl.trim(),
    linkPost: post.linkPost.trim(),
    legenda: post.legenda.trim(),
  }),
  validar: validarPostInstagram,
  mensagens: {
    leitura: "Não foi possível carregar os posts do Instagram.",
    gravacao: "Não foi possível salvar os posts. Tente novamente.",
    permissao: "Sem permissão para alterar os posts. Entre novamente no painel.",
  },
});

export const {
  listar: listarPostsInstagram,
  salvar: salvarPostInstagram,
  excluir: excluirPostInstagram,
  salvarOrdem: salvarOrdemInstagram,
} = repositorio;
