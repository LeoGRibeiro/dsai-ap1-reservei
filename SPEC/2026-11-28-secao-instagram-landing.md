# Especificação: Seção Instagram na landing (JN-11)

## Objetivo
A seção "Siga a gente no Instagram" da landing deixa de ser placeholder e mostra uma grade com posts cadastrados pelo admin (imagem e link da postagem) e o botão "Siga nosso Instagram" com o perfil configurado.

## Problema comprovado
Instagram é placeholder em `PLACEHOLDERS_SECOES` (`src/lib/landingPage/secoes.ts`), com os itens planejados pelos autores: "Grid com os posts e reels mais recentes", "Clique leva à postagem original" e "Botão 'Siga nosso Instagram'". Não há tabela, tela nem componente de posts no código.

## Decisão de escopo
Puxar o feed real exige a API do Instagram (conta profissional, app na Meta e token que expira). Isso fica fora: os posts são **cadastrados pelo admin**, com imagem e link da postagem. A integração automática fica registrada no `BACKLOG.md`.

## Depende de
- JN-04: `instagramUrl` das configurações do complexo, usado no botão "Siga".
- JN-06: a reordenação e o repositório com modo local do FAQ, que esta spec torna genéricos (decisão 2).

## Banco
Migração nova `supabase/migrations/20261128120000_instagram_posts.sql`:
- Tabela `instagram_posts`: `id UUID PK DEFAULT gen_random_uuid()`, `imagem_url TEXT NOT NULL`, `link_post TEXT NOT NULL`, `legenda TEXT NOT NULL DEFAULT ''`, `ordem INTEGER NOT NULL DEFAULT 0`, `ativo BOOLEAN NOT NULL DEFAULT TRUE`, `criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()`.
- `CHECK` iguais à validação da tela: `imagem_url` começando com `https://`; `link_post` casando com `^https://(www\.)?instagram\.com/(p|reel)/[A-Za-z0-9_-]+/?(\?.*)?$`; legenda com até 300 caracteres.
- Sem linhas iniciais.
- RLS, seguindo a regra do Alexsandro para tabelas novas (`is_admin()`, no lugar da "gestão provisória permissiva" do documento-mestre): leitura `ativo OR is_admin()`; inserir, alterar e excluir só com `is_admin()`.
- Teste SQL `supabase/tests/instagram_posts.sql`: visitante lê só os ativos e não grava; cliente não grava; admin lê os inativos, cria, altera e exclui; os `CHECK` recusam link de outro domínio, `javascript:`, imagem `http://` e legenda com 301 caracteres.
- Imagens: **reutiliza** o bucket `institucional` e `uploadImagemInstitucional` (`src/lib/supabase/institucionalRepository.ts`), com a pasta nova `"instagram"`. O bucket já aceita envio só do admin. Nenhum mecanismo de upload novo.

## Decisões
1. **Regras puras** em `src/lib/instagram/`:
   - `types.ts`: `PostInstagram` (`id`, `imagemUrl`, `linkPost`, `legenda`, `ordem`, `ativo`, `criadoEm`) e `DadosPostInstagram`.
   - `validarPostInstagram(dados)`: link obrigatório, `https`, domínio `instagram.com` ou `www.instagram.com` (comparando o host exato, para recusar `instagram.com.golpe.com`), caminho `/p/<código>` ou `/reel/<código>`; imagem obrigatória com `https://` (recusa o `blob:` que o upload devolve quando falha, que só existe no navegador do admin); legenda com até 300 caracteres. Devolve os erros por campo.
   - `filtrarPostsVisiveis(posts)`: só os ativos, em ordem, no máximo 9 (`LIMITE_POSTS_LANDING`).
   - `perfilInstagramConfigurado(url)`: verdadeiro só para `https://(www.)instagram.com/<perfil>`. O padrão `https://www.instagram.com/`, sem perfil, conta como não configurado.
2. **Lista ordenada reaproveitada (refatoração localizada).** Para não duplicar a lógica do FAQ (meta de duplicação abaixo de 5%):
   - `src/lib/ordenacao/ordemManual.ts`: `ordenarPorOrdem`, `moverItem`, `filtrarAtivos` e `proximaOrdem` genéricos para itens com `id`, `ordem`, `ativo` e `criadoEm`. `src/lib/faq/regrasFaq.ts` passa a reexportá-los com os nomes atuais (`ordenarItensFaq`, `moverItem`, `filtrarAtivos`, `proximaOrdem`).
   - `src/lib/supabase/repositorioOrdenado.ts`: `criarRepositorioOrdenado({ tabela, chaveLocal, padrao, daLinha, paraLinha, validar, mensagens })` devolve `listar`, `salvar`, `excluir` e `salvarOrdem`, com o comportamento atual do `faqRepository` (lista vazia é `ok`; erro `42501` e exclusão sem linha afetada viram mensagem de permissão; dados inválidos não chegam ao banco; modo `localStorage` sem Supabase). O `faqRepository.ts` passa a ser uma configuração dessa fábrica, mantendo as mesmas funções exportadas.
   - `src/hooks/useListaOrdenada.ts`: o comportamento de `useFaqService` (padrão na landing, erro visível no admin, reordenação que volta atrás se o banco recusar) para qualquer repositório. `useFaqService` passa a usá-lo.
   - `src/components/admin/AcoesItemOrdenado.tsx`: os botões subir, descer, editar, ativar/desativar e excluir com confirmação, hoje dentro de `AdminFaqPage.tsx`, usados pelas duas telas.
   - Os testes existentes do FAQ (regras, repositório, hook e tela) continuam passando sem mudança: são a garantia de que a refatoração não altera comportamento.
3. **Repositório** `src/lib/supabase/instagramRepository.ts`: configuração da fábrica para `instagram_posts`, com padrão de lista vazia. Mensagem de permissão: "Sem permissão para alterar os posts. Entre novamente no painel."
4. **Hook** `src/hooks/useInstagramPosts.ts`, sobre `useListaOrdenada`.
5. **Admin**: `src/components/admin/AdminInstagramPage.tsx`, menu "Instagram" com o ícone `Camera` (o lucide removeu os ícones de marca; `Camera` já é o ícone da seção no catálogo da landing).
   - Formulário: enviar imagem (upload institucional, pasta `instagram`) com prévia, link da postagem e legenda, com erros por campo (`aria-invalid`).
   - Lista em ordem, com miniatura, legenda, selo "Inativo" e as ações de `AcoesItemOrdenado`.
   - Aviso quando há mais de 9 posts ativos: "Só os 9 primeiros posts ativos aparecem no site."
6. **Landing**: `src/components/landing/SecaoInstagram.tsx` com `SecaoLanding` e `id={SECAO_IDS.INSTAGRAM}`:
   - Grade de 3 colunas (2 no celular). Cada imagem tem `alt` igual à legenda, ou "Post do Instagram" sem legenda; o link abre a postagem em nova aba com `rel="noopener noreferrer"`.
   - Botão "Siga nosso Instagram" com a URL das configurações, com o ícone de `IconeRedeSocial`, só quando `perfilInstagramConfigurado`.
   - Sem posts e sem perfil: a seção não aparece. Sem posts, com perfil: só o botão.
   - Falha de leitura: lista vazia (o visitante nunca vê erro).
7. **Registro na landing**: remover Instagram de `PLACEHOLDERS_SECOES` (a lista fica vazia) e passar `<SecaoInstagram />` pela prop `implementadas` em `PortalCliente.tsx`.

## Casos de borda
- Link `http://`, de outro domínio, `instagram.com.golpe.com`, `javascript:alert(1)`, perfil (`/reservei/`) em vez de post: recusados.
- Link de reel (`/reel/abc123/`) e link com parâmetros (`?igsh=...`): aceitos.
- Upload falhou e devolveu `blob:`: o post não é salvo e o campo da imagem mostra o erro.
- 12 posts ativos: a landing mostra os 9 primeiros pela ordem; o admin vê o aviso.
- Configuração com o padrão `https://www.instagram.com/`: sem botão "Siga".
- Legenda com `<script>`: exibida como texto (o React escapa), nunca como HTML.
- Excluir o post não apaga a imagem do bucket (fora do escopo).

## Testes
- Vitest `tests/lib/instagram/regrasInstagram.test.ts`: validação do link (aceita `/p/` e `/reel/`, com e sem `www` e parâmetros; recusa `http`, outro domínio, domínio parecido, `javascript:` e perfil), imagem `https` (recusa `blob:` e vazia), legenda de 300 e 301 caracteres, limite de 9, `perfilInstagramConfigurado`.
- Vitest `tests/lib/ordenacao/ordemManual.test.ts`: as funções genéricas com um tipo que não é FAQ.
- Vitest `tests/lib/supabase/instagramRepository.test.ts`: post inválido não chama o banco; erro `42501` vira a mensagem de permissão.
- Vitest `tests/components/landing/SecaoInstagram.test.tsx`: no máximo 9 posts, `alt` e link com `rel` correto, botão só com perfil configurado, seção oculta sem dados.
- Vitest `tests/components/admin/AdminInstagramPage.test.tsx`: cadastra post com a imagem enviada; link inválido mostra o erro e não salva; aviso com mais de 9 ativos.
- Os testes atuais do FAQ, sem alteração.
- SQL `supabase/tests/instagram_posts.sql` (acima).

## Critérios de aceitação
- O admin cadastra, reordena, desativa e exclui posts, e a landing mostra os ativos na ordem, até 9.
- Visitante não lê post inativo nem grava nada, comprovado pelo teste SQL.
- `npm run lint`, `npm run typecheck` e `npm test` sem erros.

## Fora do escopo
- Integração automática com a API do Instagram (registrada no `BACKLOG.md`).
- Apagar do bucket a imagem de um post excluído.
- Recorte ou compressão da imagem no envio.
