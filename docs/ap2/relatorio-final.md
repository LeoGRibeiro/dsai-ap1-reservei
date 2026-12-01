# Relatório final da AP2: Reservei

A AP2 tornou o Reservei confiável e completou o que estava "em construção": 18 funcionalidades com spec, todas em produção em <https://dsai-ap2-reservei.vercel.app>, com 830 testes, 91% das linhas novas cobertas e CI verde na `main`. O custo foi de cerca de US$ 153 a preço de API.

| | |
| --- | --- |
| Projeto original (AP1) | Leonardo Ribeiro e Lucas Reis, `LeoGRibeiro/dsai-ap1-reservei` |
| Evolução (AP2) | Alexsandro Costa e Jonathan Fagundes, `sandroccosta/dsai-ap2-reservei` |
| Período | 17/11 a 30/11/2026 |
| Disciplina | Desenvolvimento de Software Apoiado por IA, UFPA, Prof. Gustavo Pinto |
| Agente | Claude Code com `claude-opus-5-5` |

## 1. Ponto de partida

O Reservei agenda quadras de um complexo esportivo: o cliente reserva e paga o sinal, e o complexo administra agenda, contratos fixos e financeiro. A análise do código herdado, registrada em [`SPEC/2026-11-17-fundacao-qualidade.md`](../../SPEC/2026-11-17-fundacao-qualidade.md) e nas specs de segurança, achou problemas que vinham antes de qualquer funcionalidade nova:

- a senha do painel estava fixa no código (`admin123`) e a sessão de administrador era uma flag no navegador;
- a senha do cliente ficava em texto puro, legível por qualquer visitante com a chave pública do site;
- todas as tabelas aceitavam leitura e escrita com essa chave;
- só a tela evitava duas reservas no mesmo horário;
- o schema não criava o banco do zero, não havia CI de qualidade e o servidor MCP tinha credenciais embutidas e informava sucesso quando o banco recusava a reserva.

Os autores também pediram as seções do site que estavam "em construção" (contato, perguntas frequentes, fidelidade e Instagram).

## 2. O que foi entregue

| Funcionalidade | Quem | Spec |
| --- | --- | --- |
| Correção do schema e migrações versionadas | Alexsandro | [correção](../../SPEC/2026-11-17-correcao-schema-banco-novo.md), [migrações](../../SPEC/2026-11-17-pipeline-migracoes-supabase.md) |
| Fundação de qualidade (CI, lint, cobertura, MCP sem credenciais) | Alexsandro | [spec](../../SPEC/2026-11-17-fundacao-qualidade.md) |
| Login real do administrador | Alexsandro | [spec](../../SPEC/2026-11-18-login-real-admin.md) |
| Login do cliente com Supabase Auth | Alexsandro | [spec](../../SPEC/2026-11-24-login-cliente-supabase-auth.md) |
| Permissões no banco (RLS) | Alexsandro | [spec](../../SPEC/2026-11-24-rls-por-usuario-e-admin.md) |
| Reserva atômica e expiração da provisória | Alexsandro | [spec](../../SPEC/2026-11-24-reserva-atomica.md) |
| Eventos e torneios | Alexsandro | [spec](../../SPEC/2026-11-27-eventos-e-torneios.md) |
| Avaliações de clientes | Alexsandro | [spec](../../SPEC/2026-11-27-avaliacoes-de-clientes.md) |
| Acesso ao painel do administrador | Alexsandro | [spec](../../SPEC/2026-11-28-acesso-ao-painel-admin.md) |
| JN-01 Preço e sinal com fonte única | Jonathan | [spec](../../SPEC/2026-11-27-precos-fonte-unica.md) |
| JN-02 Financeiro correto e CSV | Jonathan | [spec](../../SPEC/2026-11-27-financeiro-correto-e-csv.md) |
| JN-03 Cancelamento pelo cliente com 24 horas | Jonathan | [spec](../../SPEC/2026-11-27-cancelamento-24h-cliente.md) |
| JN-04 Configurações do complexo | Jonathan | [spec](../../SPEC/2026-11-27-configuracoes-complexo.md) |
| JN-05 Contato com mapa | Jonathan | [spec](../../SPEC/2026-11-27-secao-contato-landing.md) |
| JN-06 Perguntas frequentes pelo painel | Jonathan | [spec](../../SPEC/2026-11-27-faq-gerenciado-admin.md) |
| JN-10 Fidelidade no site | Jonathan | [spec](../../SPEC/2026-11-27-secao-fidelidade-landing.md) |
| JN-11 Instagram pelo painel | Jonathan | [spec](../../SPEC/2026-11-28-secao-instagram-landing.md) |

Não foram feitas as tarefas opcionais JN-07 (comprovante da reserva), JN-08 (confirmação pelo WhatsApp) e JN-09 (notificações no site).

## 3. Decisões técnicas

A regra que protege dados e dinheiro mora no banco, porque a chave do Supabase vai no código do site e qualquer pessoa pode chamar a API sem passar pela tela.

- **RLS no Postgres.** O banco decide por usuário (`auth.uid()`) e por administrador (`is_admin()`, tabela `administradores`). A grade pública lê a visão `reservas_publicas`, sem nome, WhatsApp e CPF.
- **Reserva atômica.** A tabela `reservas_horarios` tem uma linha por horário ocupado, com chave primária em (quadra, data, horário), mantida por trigger. A segunda reserva do mesmo horário falha no Postgres por qualquer caminho: site, painel, contrato ou MCP. A reserva provisória vence em 10 minutos e o horário vencido é liberado quando alguém precisa dele.
- **Login sem mudar a experiência.** O cliente continua entrando com WhatsApp e senha; por baixo, o Supabase Auth usa o e-mail `<telefone>@clientes.reservei.app` e guarda a senha com hash. O visitante sem conta recebe uma sessão anônima para ser dono da própria reserva.
- **Migrações versionadas.** Toda mudança de banco é um arquivo em `supabase/migrations/`, idempotente, validado no CI num Supabase local com testes SQL e aplicado em produção pela integração do Supabase no merge. A aplicação pelo GitHub Actions foi tentada e revertida (PR #7).
- **Avaliações próprias.** Ligadas a uma reserva concluída, em vez da API do Google Places, que é paga, exige Place ID e devolve só 5 avaliações.
- **Hospedagem.** Vercel com a pasta `src`, deploy automático da `main` e variáveis próprias, sem a integração Supabase da Vercel.

## 4. Processo

As regras ficaram no [`AGENTS.md`](../../AGENTS.md) desde 17/11: sem reescrita, spec datada antes do código, teste antes da implementação, commits pequenos com `Agent:` e `Spec:`, PR aprovado pela dupla com CI verde, nunca `push --force` na `main`, segredos fora do repositório e sessões registradas. O que "por enquanto não terá" foi para o [`BACKLOG.md`](../../BACKLOG.md).

O código foi revisado em quatro camadas (CI, subagentes revisores, revisão cruzada nos PRs #4 a #13 e testes de usabilidade); o detalhe está no [relatório de revisão](revisao-de-codigo.md).

## 5. Resultados medidos

Medido em 30/11 na `main`.

| Critério | Mínimo | Medido |
| --- | --- | --- |
| Linhas novas (sem Markdown, JSON, YAML e sessões) | — | 14.951 adicionadas e 1.204 removidas em 181 arquivos (7.832 na aplicação, 7.119 nos testes), por `git diff --numstat` desde `dbbd51a` |
| Testes | — | 830 em 88 arquivos (eram 339 em 32), mais o `pytest` do MCP e 8 testes SQL |
| Cobertura das linhas novas | 70% | 91% (1.625 de 1.767 linhas executáveis) |
| Commits com `Agent:` e `Spec:` | 80% | 98,6% (142 de 144) |
| Parcela de commits | 30% cada | Alexsandro 59,0%, Jonathan 41,0% |
| Spec antes do código | 100% | 18 de 18 |
| Mediana do tamanho dos commits | < 400 linhas | 91 (138 contando as sessões) |
| Dias com commit | 2 por semana | 17, 18, 24, 27, 28 e 30/11 |
| Duplicação (`jscpd`) | até 5% | 2,74% (28/11) |
| CI | verde | `main` verde; 51 de 58 execuções verdes |
| Segredos | zero | `gitleaks` sem vazamento |

As 7 execuções vermelhas do CI barraram problemas antes do merge: 4 falsos positivos do `gitleaks` nas sessões salvas (corrigidos no PR #9 e em `65bfce3`), 1 versão instável da CLI do Supabase (fixada no PR #9), 1 job de produção sem os segredos (revertido no PR #7) e 1 script de cobertura ausente (`3cf1031`).

## 6. Custo

Cerca de **US$ 153** a preço de API em 10 sessões: 1,80 milhão de tokens de saída, 466 milhões de leitura de cache, 4,86 milhões de escrita de cache e 3.582 de entrada. Detalhe por sessão e método em [`prompts/custos.md`](../../prompts/custos.md).

## 7. O que deu errado e o que aprendemos

| O que aconteceu | Como foi tratado | O que faríamos diferente |
| --- | --- | --- |
| Nove commits das avaliações chegaram à `main` sem PR (27/11) | Registrado no PR #9, sem reescrever a `main` | Criar branches com `--no-track` desde o primeiro dia |
| Dado pessoal de terceiro nos arquivos de sessão (PRs #10 e #13) | Script de ocultação corrigido com teste e arquivos refeitos; a segunda correção foi direto na `main` (`3cab261`) por decisão da dupla | Ter o teste do script de ocultação antes da primeira sessão salva |
| Configuração do Supabase de produção bloqueava cadastro e reserva | Achado no teste de usabilidade e corrigido antes do deploy | Publicar na Vercel no primeiro dia, e não no último |

## 8. Limitações conhecidas e próximos passos

- Pagamento Pix simulado e valores da reserva ainda informados pelo navegador no checkout.
- Nenhuma mensagem é enviada de fato pelo WhatsApp.
- O telefone do cadastro não é verificado por SMS.
- Três formatos de link do Instagram passam na tela e o banco recusa (detalhe no relatório de revisão).

Os itens com o que falta para cada um estão no [`BACKLOG.md`](../../BACKLOG.md).

## 9. Passagem para os autores

- **Banco.** As migrações criam o schema do zero e são idempotentes. Use um projeto Supabase novo ou faça backup do atual antes de aplicar.
- **Supabase Auth.** Login anônimo ligado, confirmação de e-mail desligada, Site URL e Redirect URLs apontando para o domínio publicado.
- **Administrador.** Inserir o id do usuário em `public.administradores`.
- **Vercel.** Raiz `src`, variáveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` e um novo deploy depois de mudar qualquer uma delas.
- **Rollback.** Código: `git revert -m 1` do merge. Site: "Instant Rollback" na Vercel. Banco: as migrações só andam para frente; volte pelo backup ou apontando o site para o projeto antigo.
