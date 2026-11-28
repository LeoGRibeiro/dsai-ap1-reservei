/**
 * Seção Instagram da landing: grade de até 9 posts e botão do perfil.
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */
import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CONFIGURACOES_PADRAO } from "@/lib/configuracoes/configuracoesComplexo";
import type { PostInstagram } from "@/lib/instagram/types";

const listarPostsInstagram = vi.fn();
let instagramUrl = "https://www.instagram.com/reservei";

vi.mock("@/lib/supabase/instagramRepository", () => ({
  listarPostsInstagram: () => listarPostsInstagram(),
  salvarPostInstagram: vi.fn(),
  excluirPostInstagram: vi.fn(),
  salvarOrdemInstagram: vi.fn(),
}));
vi.mock("@/hooks/useConfiguracoesComplexo", () => ({
  useConfiguracoesComplexo: () => ({ configuracoes: { ...CONFIGURACOES_PADRAO, instagramUrl }, carregando: false }),
}));

import { SecaoInstagram } from "@/components/landing/SecaoInstagram";

function post(id: string, ordem: number, legenda = `Legenda ${id}`): PostInstagram {
  return {
    id, ordem, legenda, ativo: true, criadoEm: "2026-11-28T10:00:00Z",
    imagemUrl: `https://img.teste/${id}.jpg`, linkPost: `https://www.instagram.com/p/${id}/`,
  };
}

describe("SecaoInstagram", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    instagramUrl = "https://www.instagram.com/reservei";
    listarPostsInstagram.mockResolvedValue({ ok: true, dado: [post("a", 1), post("b", 2, "")] });
  });

  it("mostra cada post com alt da legenda e link seguro para a postagem", async () => {
    render(<SecaoInstagram />);
    const imagem = await screen.findByAltText("Legenda a");
    const link = imagem.closest("a");
    expect(link).toHaveAttribute("href", "https://www.instagram.com/p/a/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByAltText("Post do Instagram")).toHaveAttribute("src", "https://img.teste/b.jpg");
  });

  it("mostra no máximo 9 posts", async () => {
    listarPostsInstagram.mockResolvedValue({ ok: true, dado: Array.from({ length: 12 }, (_, i) => post(`p${i}`, i)) });
    const { container } = render(<SecaoInstagram />);
    await screen.findByAltText("Legenda p0");
    expect(container.querySelectorAll("img")).toHaveLength(9);
  });

  it("botão 'Siga' usa o perfil configurado, em nova aba", async () => {
    render(<SecaoInstagram />);
    const botao = await screen.findByRole("link", { name: /Siga nosso Instagram/ });
    expect(botao).toHaveAttribute("href", "https://www.instagram.com/reservei");
    expect(botao).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("sem perfil configurado (padrão sem nome) não mostra o botão", async () => {
    instagramUrl = "https://www.instagram.com/";
    render(<SecaoInstagram />);
    await screen.findByAltText("Legenda a");
    expect(screen.queryByRole("link", { name: /Siga nosso Instagram/ })).toBeNull();
  });

  it("sem posts e com perfil mostra só o botão", async () => {
    listarPostsInstagram.mockResolvedValue({ ok: true, dado: [] });
    const { container } = render(<SecaoInstagram />);
    const secao = await waitFor(() => {
      const s = container.querySelector("section#instagram");
      if (!s) throw new Error("sem seção");
      return s as HTMLElement;
    });
    expect(within(secao).getByRole("link", { name: /Siga nosso Instagram/ })).toBeInTheDocument();
    expect(secao.querySelector("img")).toBeNull();
  });

  it("sem posts e sem perfil a seção não aparece, mesmo com falha de leitura", async () => {
    instagramUrl = "";
    listarPostsInstagram.mockResolvedValue({ ok: false, mensagem: "offline" });
    const { container } = render(<SecaoInstagram />);
    await waitFor(() => expect(listarPostsInstagram).toHaveBeenCalled());
    expect(container.querySelector("section")).toBeNull();
  });
});
