/**
 * Regras dos posts do Instagram: link, imagem, legenda, limite e perfil.
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */
import { describe, expect, it } from "vitest";
import {
  LIMITE_POSTS_LANDING,
  filtrarPostsVisiveis,
  perfilInstagramConfigurado,
  validarPostInstagram,
} from "@/lib/instagram/regrasInstagram";
import type { PostInstagram } from "@/lib/instagram/types";

const valido = {
  imagemUrl: "https://abc.supabase.co/storage/v1/object/public/institucional/instagram/1.jpg",
  linkPost: "https://www.instagram.com/p/C1a2B3c4D5e/",
  legenda: "Final do torneio de sábado",
};

function post(id: string, ordem: number, ativo = true): PostInstagram {
  return { ...valido, id, ordem, ativo, criadoEm: "2026-11-28T10:00:00Z" };
}

describe("validarPostInstagram - link", () => {
  it.each([
    "https://www.instagram.com/p/C1a2B3c4D5e/",
    "https://instagram.com/p/C1a2B3c4D5e",
    "https://www.instagram.com/reel/Cx_9-ab/",
    "https://www.instagram.com/p/C1a2B3c4D5e/?igsh=MWQ1ZGUxMzBkMA==",
  ])("aceita %s", (linkPost) => {
    expect(validarPostInstagram({ ...valido, linkPost }).linkPost).toBeUndefined();
  });

  it.each([
    ["vazio", ""],
    ["http", "http://www.instagram.com/p/C1a2B3c4D5e/"],
    ["outro domínio", "https://www.facebook.com/p/C1a2B3c4D5e/"],
    ["domínio parecido", "https://instagram.com.golpe.com/p/C1a2B3c4D5e/"],
    ["javascript", "javascript:alert(1)"],
    ["perfil em vez de post", "https://www.instagram.com/reservei/"],
    ["post sem código", "https://www.instagram.com/p/"],
    ["com # no fim (o banco recusa)", "https://www.instagram.com/p/C1a2B3c4D5e/#comentario"],
  ])("recusa %s", (_caso, linkPost) => {
    expect(validarPostInstagram({ ...valido, linkPost }).linkPost).toBeDefined();
  });
});

describe("validarPostInstagram - imagem e legenda", () => {
  it("aceita post válido", () => {
    expect(validarPostInstagram(valido)).toEqual({});
  });

  it.each(["", "http://x.com/a.jpg", "blob:http://localhost:3000/123-abc"])("recusa imagem %j", (imagemUrl) => {
    expect(validarPostInstagram({ ...valido, imagemUrl }).imagemUrl).toBeDefined();
  });

  it("legenda vai até 300 caracteres", () => {
    expect(validarPostInstagram({ ...valido, legenda: "a".repeat(300) }).legenda).toBeUndefined();
    expect(validarPostInstagram({ ...valido, legenda: "a".repeat(301) }).legenda).toBeDefined();
  });
});

describe("filtrarPostsVisiveis", () => {
  it("só ativos, em ordem, no máximo 9", () => {
    const posts = Array.from({ length: 12 }, (_, i) => post(`p${i}`, 12 - i));
    posts.push(post("inativo", 0, false));
    const visiveis = filtrarPostsVisiveis(posts);
    expect(LIMITE_POSTS_LANDING).toBe(9);
    expect(visiveis).toHaveLength(9);
    expect(visiveis[0].id).toBe("p11");
    expect(visiveis.some((p) => p.id === "inativo")).toBe(false);
  });
});

describe("perfilInstagramConfigurado", () => {
  it.each([
    ["https://www.instagram.com/reservei", true],
    ["https://instagram.com/reservei/", true],
    ["https://www.instagram.com/", false],
    ["https://www.instagram.com", false],
    ["", false],
    ["https://www.facebook.com/reservei", false],
    ["http://www.instagram.com/reservei", false],
  ])("%s → %s", (url, esperado) => {
    expect(perfilInstagramConfigurado(url)).toBe(esperado);
  });
});
