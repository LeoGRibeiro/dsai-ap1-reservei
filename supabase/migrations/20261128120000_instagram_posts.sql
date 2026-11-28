-- ==============================================================================
-- Posts do Instagram exibidos na landing, cadastrados pelo admin
-- Spec: SPEC/2026-11-28-secao-instagram-landing.md
--
-- Leitura pública só dos posts ativos; o admin lê todos e é o único que grava.
-- Os CHECK repetem a validação de src/lib/instagram/regrasInstagram.ts.
-- As imagens ficam no bucket `institucional` (pasta instagram/), que já existe.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.instagram_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  imagem_url TEXT NOT NULL CHECK (imagem_url LIKE 'https://%'),
  link_post TEXT NOT NULL CHECK (link_post ~ '^https://(www\.)?instagram\.com/(p|reel)/[A-Za-z0-9_-]+/?(\?.*)?$'),
  legenda TEXT NOT NULL DEFAULT '' CHECK (char_length(btrim(legenda)) <= 300),
  ordem INTEGER NOT NULL DEFAULT 0,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.instagram_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Instagram: leitura dos ativos" ON public.instagram_posts;
CREATE POLICY "Instagram: leitura dos ativos"
  ON public.instagram_posts FOR SELECT USING (ativo OR public.is_admin());

DROP POLICY IF EXISTS "Instagram: admin gerencia" ON public.instagram_posts;
CREATE POLICY "Instagram: admin gerencia"
  ON public.instagram_posts FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());
