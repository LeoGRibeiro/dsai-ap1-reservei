/**
 * Tela "Instagram" do painel admin.
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */
import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";
import type { PostInstagram } from "@/lib/instagram/types";

const servico = { salvar: vi.fn(), excluir: vi.fn(), mover: vi.fn(), alternarAtivo: vi.fn() };
const uploadImagemInstitucional = vi.fn();
let itensMock: PostInstagram[] = [];

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/hooks/useInstagramPosts", () => ({
  useInstagramPosts: () => ({ itens: itensMock, carregando: false, erro: null, ...servico }),
}));
vi.mock("@/lib/supabase/institucionalRepository", () => ({
  uploadImagemInstitucional: (arquivo: File, pasta: string) => uploadImagemInstitucional(arquivo, pasta),
}));

import { AdminInstagramPage } from "@/components/admin/AdminInstagramPage";

function post(id: string, ordem: number, ativo = true): PostInstagram {
  return {
    id, ordem, ativo, legenda: `Legenda ${id}`, criadoEm: "",
    imagemUrl: `https://img.teste/${id}.jpg`, linkPost: `https://www.instagram.com/p/${id}/`,
  };
}

async function preencherNovo(link: string) {
  fireEvent.click(screen.getByRole("button", { name: /Novo post/ }));
  const arquivo = new File(["x"], "foto.jpg", { type: "image/jpeg" });
  fireEvent.change(screen.getByLabelText("Imagem do post"), { target: { files: [arquivo] } });
  await waitFor(() => expect(uploadImagemInstitucional).toHaveBeenCalledWith(arquivo, "instagram"));
  fireEvent.change(screen.getByLabelText("Link da postagem"), { target: { value: link } });
  fireEvent.change(screen.getByLabelText("Legenda"), { target: { value: "Final de sábado" } });
}

describe("AdminInstagramPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    itensMock = [post("a", 1), post("b", 2, false)];
    uploadImagemInstitucional.mockResolvedValue({ success: true, url: "https://img.teste/nova.jpg" });
    servico.salvar.mockResolvedValue({ ok: true, dado: post("novo", 3) });
  });

  it("cadastra o post com a imagem enviada, no fim da lista", async () => {
    render(<AdminInstagramPage />);
    await preencherNovo("https://www.instagram.com/p/Abc123/");
    expect(await screen.findByAltText("Prévia da imagem")).toHaveAttribute("src", "https://img.teste/nova.jpg");
    fireEvent.click(screen.getByRole("button", { name: /Salvar post/ }));

    await waitFor(() => expect(toast.success).toHaveBeenCalled());
    expect(servico.salvar).toHaveBeenCalledWith({
      imagemUrl: "https://img.teste/nova.jpg",
      linkPost: "https://www.instagram.com/p/Abc123/",
      legenda: "Final de sábado",
      ordem: 3,
      ativo: true,
    });
  });

  it("link inválido mostra o erro no campo e não salva", async () => {
    render(<AdminInstagramPage />);
    await preencherNovo("https://www.instagram.com/reservei/");
    fireEvent.click(screen.getByRole("button", { name: /Salvar post/ }));
    expect(servico.salvar).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Link da postagem")).toHaveAttribute("aria-invalid", "true");
  });

  it("upload que falhou (endereço blob:) não deixa salvar", async () => {
    uploadImagemInstitucional.mockResolvedValue({ success: true, url: "blob:http://localhost/1", error: "bucket" });
    render(<AdminInstagramPage />);
    await preencherNovo("https://www.instagram.com/p/Abc123/");
    fireEvent.click(screen.getByRole("button", { name: /Salvar post/ }));
    expect(servico.salvar).not.toHaveBeenCalled();
    expect(screen.getByText(/Envie a imagem do post/)).toBeInTheDocument();
  });

  it("lista com selo de inativo e ações de ordem", () => {
    render(<AdminInstagramPage />);
    const linhaB = screen.getByTestId("instagram-item-b");
    expect(within(linhaB).getByText("Inativo")).toBeInTheDocument();
    expect(within(screen.getByTestId("instagram-item-a")).getByRole("button", { name: /Subir/ })).toBeDisabled();
  });

  it("avisa quando há mais de 9 posts ativos", () => {
    itensMock = Array.from({ length: 10 }, (_, i) => post(`p${i}`, i));
    render(<AdminInstagramPage />);
    expect(screen.getByText("Só os 9 primeiros posts ativos aparecem no site.")).toBeInTheDocument();
  });
});
