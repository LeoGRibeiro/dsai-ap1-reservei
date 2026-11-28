/**
 * Repositório dos posts do Instagram com o cliente Supabase simulado.
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const estado = {
  configurado: true,
  leitura: { data: [] as unknown, error: null as unknown },
  gravacao: { data: null as unknown, error: null as unknown },
};
const upsert = vi.fn(() => ({ select: () => Promise.resolve(estado.gravacao) }));

vi.mock("@/lib/supabase/client", () => ({
  supabase: {
    from: () => ({ select: () => ({ order: () => Promise.resolve(estado.leitura) }), upsert }),
  },
  isSupabaseConfigured: () => estado.configurado,
}));

import { listarPostsInstagram, salvarPostInstagram } from "@/lib/supabase/instagramRepository";

const linha = {
  id: "00000000-0000-4000-8000-000000000001",
  imagem_url: "https://img.teste/1.jpg",
  link_post: "https://www.instagram.com/p/Abc123/",
  legenda: "Final",
  ordem: 1,
  ativo: true,
  criado_em: "2026-11-28T10:00:00Z",
};

const novo = { imagemUrl: "https://img.teste/2.jpg", linkPost: " https://www.instagram.com/reel/Xyz/ ", legenda: "  Reel  ", ordem: 2, ativo: true };

describe("instagramRepository", () => {
  beforeEach(() => {
    estado.configurado = true;
    estado.leitura = { data: [], error: null };
    estado.gravacao = { data: [linha], error: null };
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("converte as linhas do banco", async () => {
    estado.leitura = { data: [linha], error: null };
    await expect(listarPostsInstagram()).resolves.toEqual({
      ok: true,
      dado: [{
        id: linha.id, imagemUrl: linha.imagem_url, linkPost: linha.link_post, legenda: "Final",
        ordem: 1, ativo: true, criadoEm: "2026-11-28T10:00:00Z",
      }],
    });
  });

  it("apara os campos e grava com os nomes das colunas", async () => {
    await salvarPostInstagram(novo);
    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({ link_post: "https://www.instagram.com/reel/Xyz/", legenda: "Reel", imagem_url: novo.imagemUrl })
    );
  });

  it("post inválido não chama o banco", async () => {
    const resultado = await salvarPostInstagram({ ...novo, imagemUrl: "blob:http://localhost/1" });
    expect(upsert).not.toHaveBeenCalled();
    expect(resultado).toMatchObject({ ok: false, erros: { imagemUrl: expect.any(String) } });
  });

  it("recusa da RLS vira a mensagem de permissão dos posts", async () => {
    estado.gravacao = { data: null, error: { code: "42501" } };
    await expect(salvarPostInstagram(novo)).resolves.toEqual({
      ok: false,
      mensagem: "Sem permissão para alterar os posts. Entre novamente no painel.",
    });
  });

  it("sem Supabase começa com lista vazia", async () => {
    estado.configurado = false;
    await expect(listarPostsInstagram()).resolves.toEqual({ ok: true, dado: [] });
  });
});
