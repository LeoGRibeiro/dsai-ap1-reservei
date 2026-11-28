/**
 * Ordem manual genérica (FAQ e Instagram), testada com um tipo que não é FAQ.
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */
import { describe, expect, it } from "vitest";
import { filtrarAtivos, moverItem, ordenarPorOrdem, proximaOrdem } from "@/lib/ordenacao/ordemManual";

interface Foto {
  id: string;
  ordem: number;
  ativo: boolean;
  criadoEm: string;
  url: string;
}

function foto(id: string, ordem: number, extra: Partial<Foto> = {}): Foto {
  return { id, ordem, ativo: true, criadoEm: "2026-11-28T10:00:00Z", url: `https://x/${id}.jpg`, ...extra };
}

const ids = (lista: Foto[]) => lista.map((f) => f.id);

describe("ordemManual", () => {
  it("ordena por ordem, depois criação e id, sem alterar a lista recebida", () => {
    const lista = [foto("c", 2), foto("b", 1), foto("a", 1), foto("z", 1, { criadoEm: "2026-11-28T09:00:00Z" })];
    expect(ids(ordenarPorOrdem(lista))).toEqual(["z", "a", "b", "c"]);
    expect(ids(lista)).toEqual(["c", "b", "a", "z"]);
  });

  it("move preservando os outros campos e renumera de 1 a N", () => {
    const resultado = moverItem([foto("a", 10), foto("b", 20)], "b", "cima");
    expect(resultado).toEqual([
      { ...foto("b", 1) },
      { ...foto("a", 2) },
    ]);
  });

  it("bordas da lista e id desconhecido não mudam nada", () => {
    const lista = [foto("a", 1), foto("b", 2)];
    expect(ids(moverItem(lista, "a", "cima"))).toEqual(["a", "b"]);
    expect(ids(moverItem(lista, "b", "baixo"))).toEqual(["a", "b"]);
    expect(ids(moverItem(lista, "x", "baixo"))).toEqual(["a", "b"]);
  });

  it("filtra ativos em ordem e calcula a próxima ordem", () => {
    const lista = [foto("b", 3), foto("x", 1, { ativo: false }), foto("a", 2)];
    expect(ids(filtrarAtivos(lista))).toEqual(["a", "b"]);
    expect(proximaOrdem(lista)).toBe(4);
    expect(proximaOrdem([])).toBe(1);
  });
});
