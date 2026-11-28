-- Testes da tabela instagram_posts (leitura pública só dos ativos, gestão só pelo admin).
-- Rodam no workflow de migrações, numa transação desfeita no final.
-- Spec: SPEC/2026-11-28-secao-instagram-landing.md

\set ON_ERROR_STOP on
BEGIN;

CREATE FUNCTION pg_temp.sessao(p_uid UUID) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claim.sub', COALESCE(p_uid::text, ''), true);
  PERFORM set_config('request.jwt.claims',
    CASE WHEN p_uid IS NULL THEN '{"role":"anon"}' ELSE json_build_object('sub', p_uid, 'role', 'authenticated')::text END,
    true);
END;
$$;

CREATE FUNCTION pg_temp.linhas(p_sql TEXT) RETURNS INTEGER LANGUAGE plpgsql AS $$
DECLARE n INTEGER;
BEGIN
  EXECUTE p_sql;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END;
$$;

CREATE FUNCTION pg_temp.falha(p_sql TEXT) RETURNS BOOLEAN LANGUAGE plpgsql AS $$
BEGIN
  EXECUTE p_sql;
  RETURN FALSE;
EXCEPTION WHEN OTHERS THEN
  RETURN TRUE;
END;
$$;

GRANT EXECUTE ON FUNCTION pg_temp.sessao(UUID), pg_temp.linhas(TEXT), pg_temp.falha(TEXT)
  TO anon, authenticated;

INSERT INTO auth.users (id, email, raw_user_meta_data) VALUES
  ('00000000-0000-4000-8000-0000000001a1', 'cliente-insta@teste.invalid', '{}'),
  ('00000000-0000-4000-8000-0000000001ad', 'admin-insta@teste.invalid', '{}');
INSERT INTO public.administradores (user_id) VALUES ('00000000-0000-4000-8000-0000000001ad');

-- Dono da tabela: um post ativo, um inativo e os CHECK.
INSERT INTO public.instagram_posts (id, imagem_url, link_post, legenda, ordem, ativo) VALUES
  ('00000000-0000-4000-8000-0000000001b1', 'https://img.teste.invalid/1.jpg', 'https://www.instagram.com/p/Abc123/', 'Ativo', 1, TRUE),
  ('00000000-0000-4000-8000-0000000001b2', 'https://img.teste.invalid/2.jpg', 'https://instagram.com/reel/Xyz_9-a/?igsh=abc', '', 2, FALSE);

DO $$
BEGIN
  ASSERT pg_temp.falha($q$INSERT INTO public.instagram_posts (imagem_url, link_post) VALUES ('https://img.teste.invalid/a.jpg', 'https://www.facebook.com/p/Abc123/')$q$),
    'link de outro domínio é recusado';
  ASSERT pg_temp.falha($q$INSERT INTO public.instagram_posts (imagem_url, link_post) VALUES ('https://img.teste.invalid/a.jpg', 'javascript:alert(1)')$q$),
    'link javascript: é recusado';
  ASSERT pg_temp.falha($q$INSERT INTO public.instagram_posts (imagem_url, link_post) VALUES ('https://img.teste.invalid/a.jpg', 'https://instagram.com.golpe.com/p/Abc123/')$q$),
    'domínio parecido é recusado';
  ASSERT pg_temp.falha($q$INSERT INTO public.instagram_posts (imagem_url, link_post) VALUES ('http://img.teste.invalid/a.jpg', 'https://www.instagram.com/p/Abc123/')$q$),
    'imagem sem https é recusada';
  ASSERT pg_temp.falha($q$INSERT INTO public.instagram_posts (imagem_url, link_post, legenda) VALUES ('https://img.teste.invalid/a.jpg', 'https://www.instagram.com/p/Abc123/', repeat('a', 301))$q$),
    'legenda com 301 caracteres é recusada';
END $$;

-- ---------------------------------------------------------------- visitante
SET LOCAL ROLE anon;
SELECT pg_temp.sessao(NULL);
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM public.instagram_posts) = 1, 'visitante lê só os ativos';
  ASSERT pg_temp.falha($q$INSERT INTO public.instagram_posts (imagem_url, link_post) VALUES ('https://img.teste.invalid/a.jpg', 'https://www.instagram.com/p/Abc123/')$q$),
    'visitante não cria';
  ASSERT pg_temp.linhas($q$UPDATE public.instagram_posts SET ativo = FALSE$q$) = 0, 'visitante não altera';
  ASSERT pg_temp.linhas($q$DELETE FROM public.instagram_posts$q$) = 0, 'visitante não apaga';
END $$;
RESET ROLE;

-- ---------------------------------------------------------------- cliente logado
SET LOCAL ROLE authenticated;
SELECT pg_temp.sessao('00000000-0000-4000-8000-0000000001a1');
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM public.instagram_posts) = 1, 'cliente lê só os ativos';
  ASSERT pg_temp.falha($q$INSERT INTO public.instagram_posts (imagem_url, link_post) VALUES ('https://img.teste.invalid/a.jpg', 'https://www.instagram.com/p/Abc123/')$q$),
    'cliente não cria';
  ASSERT pg_temp.linhas($q$UPDATE public.instagram_posts SET legenda = 'alterada'$q$) = 0, 'cliente não altera';
  ASSERT pg_temp.linhas($q$DELETE FROM public.instagram_posts$q$) = 0, 'cliente não apaga';
END $$;
RESET ROLE;

-- ---------------------------------------------------------------- admin
SET LOCAL ROLE authenticated;
SELECT pg_temp.sessao('00000000-0000-4000-8000-0000000001ad');
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM public.instagram_posts) = 2, 'admin lê também os inativos';
  ASSERT pg_temp.linhas($q$INSERT INTO public.instagram_posts (imagem_url, link_post, legenda, ordem) VALUES ('https://img.teste.invalid/3.jpg', 'https://www.instagram.com/p/Nov0/', 'Novo', 3)$q$) = 1,
    'admin cria';
  ASSERT pg_temp.linhas($q$UPDATE public.instagram_posts SET ativo = TRUE WHERE id = '00000000-0000-4000-8000-0000000001b2'$q$) = 1,
    'admin altera';
  ASSERT pg_temp.linhas($q$DELETE FROM public.instagram_posts WHERE legenda = 'Novo'$q$) = 1, 'admin apaga';
END $$;
RESET ROLE;

DO $$ BEGIN RAISE NOTICE 'instagram_posts: todos os testes passaram'; END $$;
ROLLBACK;
