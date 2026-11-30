/**
 * Caminho do login do cliente até o painel do administrador.
 * Spec: SPEC/2026-11-28-acesso-ao-painel-admin.md
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import LoginPage from "@/app/login/page";
import { CONFIGURACOES_PADRAO } from "@/lib/configuracoes/configuracoesComplexo";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/hooks/useUserAuth", () => ({ useUserAuth: () => ({ login: vi.fn(), loading: false }) }));
vi.mock("@/hooks/useConfiguracoesComplexo", () => ({
  useConfiguracoesComplexo: () => ({ configuracoes: CONFIGURACOES_PADRAO }),
}));

describe("Login do cliente: acesso ao painel", () => {
  it("oferece o caminho para o painel a quem é da administração", () => {
    render(<LoginPage />);
    expect(screen.getByText(/É da administração\?/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Entrar no painel" })).toHaveAttribute("href", "/admin");
  });
});
