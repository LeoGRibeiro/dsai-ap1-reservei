"use client";

/**
 * Botões de uma linha de lista com ordem manual no admin (FAQ, Instagram):
 * subir, descer, editar, ativar/desativar e excluir com confirmação.
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */
import type { ComponentType } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DirecaoMovimento } from "@/lib/ordenacao/ordemManual";

type Resultado = { ok: true } | { ok: false; mensagem: string };

/** Mostra o erro em toast; devolve se deu certo. */
export function avisarFalha(resultado: Resultado | null): boolean {
  if (resultado && !resultado.ok) toast.error(resultado.mensagem);
  return !!resultado?.ok;
}

export interface AcoesItemOrdenadoProps {
  item: { id: string; ativo: boolean };
  primeiro: boolean;
  ultimo: boolean;
  aoEditar: () => void;
  mover: (id: string, direcao: DirecaoMovimento) => Promise<Resultado>;
  alternarAtivo: (id: string) => Promise<Resultado | null>;
  excluir: (id: string) => Promise<Resultado>;
  /** Ex.: "Excluir esta pergunta? Esta ação não pode ser desfeita." */
  confirmacaoExclusao: string;
  /** Ex.: "Pergunta excluída." */
  avisoExcluido: string;
}

export function AcoesItemOrdenado({
  item,
  primeiro,
  ultimo,
  aoEditar,
  mover,
  alternarAtivo,
  excluir,
  confirmacaoExclusao,
  avisoExcluido,
}: AcoesItemOrdenadoProps) {
  async function confirmarExclusao() {
    if (!window.confirm(confirmacaoExclusao)) return;
    if (avisarFalha(await excluir(item.id))) toast.success(avisoExcluido);
  }

  return (
    <div className="flex gap-1">
      <BotaoIcone rotulo="Subir" icone={ArrowUp} desabilitado={primeiro}
        aoClicar={async () => avisarFalha(await mover(item.id, "cima"))} />
      <BotaoIcone rotulo="Descer" icone={ArrowDown} desabilitado={ultimo}
        aoClicar={async () => avisarFalha(await mover(item.id, "baixo"))} />
      <BotaoIcone rotulo="Editar" icone={Pencil} aoClicar={aoEditar} />
      <BotaoIcone rotulo={item.ativo ? "Desativar" : "Ativar"} icone={item.ativo ? EyeOff : Eye}
        aoClicar={async () => avisarFalha(await alternarAtivo(item.id))} />
      <BotaoIcone rotulo="Excluir" icone={Trash2} aoClicar={confirmarExclusao} />
    </div>
  );
}

function BotaoIcone({
  rotulo,
  icone: Icone,
  aoClicar,
  desabilitado = false,
}: {
  rotulo: string;
  icone: ComponentType<{ className?: string }>;
  aoClicar: () => unknown;
  desabilitado?: boolean;
}) {
  return (
    <Button type="button" variant="ghost" size="icon" aria-label={rotulo} title={rotulo}
      disabled={desabilitado} onClick={() => void aoClicar()}>
      <Icone className="h-4 w-4" />
    </Button>
  );
}
