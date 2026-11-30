# Relatório de revisão do código gerado na AP2

Todo o código da AP2 foi escrito com o Claude Code (`claude-opus-5-5`) e passou por quatro filtros antes de chegar à `main`: o CI, revisores automáticos (subagentes), a revisão cruzada da dupla em cada PR e testes de usabilidade. Este relatório reúne o que cada filtro achou e o que foi corrigido. Ficam em aberto três pontos de baixo risco, listados no fim.

Período: 17/11 a 30/11/2026. Repositório: `sandroccosta/dsai-ap2-reservei`.

## Como o código foi revisado

| Filtro | O que verifica | Onde |
| --- | --- | --- |
| CI do app | lint, tipos, 830 testes com cobertura, build | `.github/workflows/ci.yml`, job "App" |
| Cobertura das linhas novas | mínimo de 70% nas linhas que o PR muda (`diff-cover`); 91% no total da AP2 | job "App", só em PR |
| Servidor MCP | `pytest` do servidor MCP | job "Servidor MCP" |
| Segredos | `gitleaks` sobre o histórico do commit testado | job "Segredos" |
| Migrações | em PRs que mudam `supabase/`: sobe um Supabase local, aplica todas as migrações duas vezes (idempotência) e roda os 8 testes SQL de `supabase/tests/` (RLS, reserva atômica, login, eventos, avaliações, configurações, FAQ, Instagram) | `.github/workflows/supabase-migracoes.yml` |
| Subagentes revisores | três revisores independentes do Claude Code sobre JN-01, JN-02 e JN-03 (283.698 tokens) | sessão do Jonathan de 27/11 |
| Revisão cruzada | cada PR (#4 a #13) aprovado pelo outro integrante; o PR #5 recebeu pedido de mudança antes da aprovação | GitHub |
| Testes de mutação nas regras de acesso | cada regra de RLS foi quebrada de propósito para ver o teste SQL falhar | revisão do PR #11 |
| Usabilidade | roteiro de 14 tarefas (visitante, cliente, administrador) no site ligado ao banco de produção | 28/11 e 30/11 |

## O que foi achado e corrigido

| Data | Origem | Achado | Correção |
| --- | --- | --- | --- |
| 17/11 | Análise inicial (spec de fundação) | 28 erros de lint, alguns apontando defeito real | `298510a` |
| 17/11 | Análise inicial | URL e chave do Supabase dos autores embutidas no servidor MCP | `7dc711a`: credenciais só por variável de ambiente |
| 17/11 | Análise inicial | MCP dizia ao agente que a reserva foi gravada mesmo quando o banco recusava | spec `2026-11-17-fundacao-qualidade` |
| 17/11 | Análise inicial | Schema herdado não criava o banco do zero | `5602ba2` |
| 17/11 | Análise inicial | Teste do `HorarioGrid` dependia da data do dia | `a46329b`: relógio congelado no teste |
| 18/11 | CI | Script `test:coverage` sumiu do `src/package.json` | `3cf1031` |
| 18/11 e 24/11 | Análise das specs de segurança | Senha do painel fixa no código (`admin123`) e sessão de admin numa flag do navegador; senha do cliente em texto puro, legível por qualquer visitante; tabelas abertas para leitura e escrita com a chave pública | specs de login do admin, login do cliente e RLS |
| 27/11 | Subagentes (JN-01) | MCP no Python 3.10 lia errado a data de expiração e deixava a provisória vencida ocupando o horário; falha ao ler a agenda mostrava a grade livre | `79e44ba` |
| 27/11 | Subagentes (JN-02) | Download do CSV cancelado no Safari; gráfico de 7 dias com somas próprias, diferentes do resumo | `d53b406` |
| 27/11 | Subagentes (JN-03) | Horário ilegível liberava o cancelamento; prazo não era reavaliado ao abrir o modal | `052fc4a` |
| 27/11 | Commits `fix:` do Jonathan (JN-02) | Ocupação do dashboard com grade fixa e contando bloqueios; provisória ainda no prazo fora da ocupação | `8d3304b`, `3fd4d81` |
| 27/11 | Lint e regra do `AGENTS.md` | Hooks de eventos com `setState` síncrono dentro de efeitos | `54fa9c8` |
| 27/11 | CI (gitleaks) | Falsos positivos nas sessões salvas bloqueavam PRs | `65bfce3` e PR #9 |
| 27/11 | CI (migrações) | Job de aplicar migrações em produção pelo Actions falhou sem os segredos | revertido no PR #7; produção pela integração do Supabase |
| 27/11 | Revisão do PR #5 (Alexsandro) | Seções "em construção" ainda faltando, sessão do dia não salva, título do PR com markdown | pedido de mudança; resolvido nos PRs #8 e #11 |
| 28/11 | Revisão do PR #10 (Jonathan) | Caminho local com o nome de uma terceira pessoa numa sessão salva | script de ocultação corrigido com teste; commits refeitos antes do merge |
| 28/11 | Revisão do PR #11 (Alexsandro) | Link do Instagram com `#` aceito na tela e recusado no banco | `d59de9e` |
| 28/11 | Usabilidade | Confirmação de e-mail ligada e login anônimo desligado no Supabase de produção | ajuste no painel do Supabase |
| 28/11 | Usabilidade | Administrador logado não achava o caminho para o painel | PR #12 |
| 30/11 | Conferência da dupla | Nome de terceiro solto no texto das sessões novas | `3cab261` |

## Em aberto

| Ponto | Risco | O que fazer |
| --- | --- | --- |
| Três formatos de link do Instagram passam na tela e o banco recusa: `WWW.Instagram.com`, `#` vazio no fim e porta `:443`. O admin vê a mensagem genérica de erro ao salvar | Baixo: nada é gravado errado | Salvar `url.origin + url.pathname + url.search` na normalização do `instagramRepository` |
| O telefone do cadastro não é verificado. Quem se cadastra com o WhatsApp de outra pessoa vê as reservas ligadas a esse número, mas não consegue alterá-las nem cancelá-las | Médio | Verificação por SMS (provedor pago) |
| No checkout com Pix simulado, o navegador ainda informa os valores da reserva | Médio, até haver pagamento real | Calcular os valores no banco; item no `BACKLOG.md` |

O lint termina com zero erros e 94 avisos, mantidos porque nenhum aponta defeito conhecido.
