"use client";

/**
 * Tela "Instagram" do painel: posts exibidos na landing (imagem + link da postagem).
 * Spec: SPEC/2026-11-28-secao-instagram-landing.md
 */
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Camera, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useInstagramPosts } from "@/hooks/useInstagramPosts";
import { LIMITE_LEGENDA, LIMITE_POSTS_LANDING, validarPostInstagram } from "@/lib/instagram/regrasInstagram";
import type { DadosPostInstagram, ErrosPostInstagram, PostInstagram } from "@/lib/instagram/types";
import { proximaOrdem } from "@/lib/ordenacao/ordemManual";
import { uploadImagemInstitucional } from "@/lib/supabase/institucionalRepository";
import { AcoesItemOrdenado } from "./AcoesItemOrdenado";

const VAZIO: DadosPostInstagram = { imagemUrl: "", linkPost: "", legenda: "" };

function MensagemErro({ texto }: { texto?: string }) {
  return texto ? <p className="text-xs text-red-400">{texto}</p> : null;
}

export function AdminInstagramPage() {
  const { itens, carregando, erro, salvar, excluir, mover, alternarAtivo } = useInstagramPosts("admin");
  const [editando, setEditando] = useState<PostInstagram | "novo" | null>(null);
  const [dados, setDados] = useState<DadosPostInstagram>(VAZIO);
  const [erros, setErros] = useState<ErrosPostInstagram>({});
  const [enviandoImagem, setEnviandoImagem] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const ativos = itens.filter((p) => p.ativo).length;

  function abrir(post: PostInstagram | "novo") {
    setEditando(post);
    setDados(post === "novo" ? VAZIO : { imagemUrl: post.imagemUrl, linkPost: post.linkPost, legenda: post.legenda });
    setErros({});
  }

  async function enviarImagem(arquivo: File | undefined) {
    if (!arquivo) return;
    setEnviandoImagem(true);
    const resultado = await uploadImagemInstitucional(arquivo, "instagram");
    setEnviandoImagem(false);
    if (!resultado.success || !resultado.url) {
      toast.error(resultado.error ?? "Não foi possível enviar a imagem.");
      return;
    }
    setDados((atual) => ({ ...atual, imagemUrl: resultado.url as string }));
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    const encontrados = validarPostInstagram(dados);
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0 || !editando) return;

    setSalvando(true);
    const novo = editando === "novo";
    const resultado = await salvar(novo ? { ...dados, ordem: proximaOrdem(itens), ativo: true } : { ...editando, ...dados });
    setSalvando(false);
    if (resultado.ok) {
      toast.success(novo ? "Post adicionado." : "Post atualizado.");
      setEditando(null);
    } else {
      setErros(resultado.erros ?? {});
      toast.error(resultado.mensagem);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Camera className="h-6 w-6 text-emerald-400" aria-hidden="true" />
          <div>
            <h1 className="text-xl font-black text-white">Instagram</h1>
            <p className="text-sm text-slate-400">Posts exibidos na seção Instagram do site, nesta ordem.</p>
          </div>
        </div>
        <Button onClick={() => abrir("novo")}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Novo post
        </Button>
      </header>

      {ativos > LIMITE_POSTS_LANDING && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
          Só os {LIMITE_POSTS_LANDING} primeiros posts ativos aparecem no site.
        </p>
      )}

      {editando && (
        <form onSubmit={enviar} noValidate className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-[160px_1fr]">
          <div className="space-y-2">
            <Label htmlFor="insta-imagem">Imagem do post</Label>
            {dados.imagemUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- prévia da imagem recém-enviada
              <img src={dados.imagemUrl} alt="Prévia da imagem" className="aspect-square w-40 rounded-xl object-cover" />
            )}
            <input
              id="insta-imagem"
              type="file"
              accept="image/*"
              aria-invalid={!!erros.imagemUrl}
              className="block w-40 text-xs text-slate-300"
              onChange={(e) => void enviarImagem(e.target.files?.[0])}
            />
            {enviandoImagem && <p className="text-xs text-slate-400">Enviando…</p>}
            <MensagemErro texto={erros.imagemUrl} />
          </div>
          <div className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="insta-link">Link da postagem</Label>
              <Input
                id="insta-link"
                type="url"
                placeholder="https://www.instagram.com/p/..."
                value={dados.linkPost}
                aria-invalid={!!erros.linkPost}
                onChange={(e) => setDados({ ...dados, linkPost: e.target.value })}
              />
              <MensagemErro texto={erros.linkPost} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="insta-legenda">Legenda</Label>
              <Input
                id="insta-legenda"
                value={dados.legenda}
                maxLength={LIMITE_LEGENDA}
                aria-invalid={!!erros.legenda}
                onChange={(e) => setDados({ ...dados, legenda: e.target.value })}
              />
              <MensagemErro texto={erros.legenda} />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={salvando || enviandoImagem}>
                {salvando && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Salvar post
              </Button>
              <Button type="button" variant="outline" onClick={() => setEditando(null)}>Cancelar</Button>
            </div>
          </div>
        </form>
      )}

      {erro && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{erro}</p>
      )}

      {carregando ? (
        <p className="text-sm text-slate-400">Carregando posts…</p>
      ) : (
        <ol className="space-y-2">
          {itens.map((post, indice) => (
            <li
              key={post.id}
              data-testid={`instagram-item-${post.id}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-3"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- miniatura do bucket do Supabase */}
                <img src={post.imagemUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0">
                  <p className="truncate text-sm text-white">{post.legenda || "Sem legenda"}</p>
                  <p className="truncate text-xs text-slate-500">{post.linkPost}</p>
                  {!post.ativo && <span className="rounded bg-slate-700 px-1.5 text-xs text-slate-200">Inativo</span>}
                </div>
              </div>
              <AcoesItemOrdenado
                item={post}
                primeiro={indice === 0}
                ultimo={indice === itens.length - 1}
                aoEditar={() => abrir(post)}
                mover={mover}
                alternarAtivo={alternarAtivo}
                excluir={excluir}
                confirmacaoExclusao="Excluir este post do site? Esta ação não pode ser desfeita."
                avisoExcluido="Post excluído."
              />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
