# Sessão de 28/11/2026: Claude Code (Jonathan)

- **Data:** 28/11/2026, das 18:37 às 19:21 (horário de Brasília). Cópia feita durante a sessão; o restante do dia, se houver, vai num arquivo seguinte.
- **Agente e modelo:** Claude Code, `claude-opus-5-5`.
- **Branch:** `jonathan/jn-11-instagram`, criada da `main` atualizada.

## Tarefas trabalhadas
- Revisão do PR #10 do Alexsandro (sessões dele): um caminho local com o nome de uma terceira pessoa na sessão de 24/11; recomendação de corrigir o próprio commit na branch antes do merge.
- **JN-11** (`SPEC/2026-11-28-secao-instagram-landing.md`): tabela `instagram_posts` com RLS `is_admin()` e teste SQL, tela "Instagram" no admin com o upload institucional e grade de até 9 posts na landing.
- Refatoração para não duplicar código: ordem manual, repositório, hook e ações de linha do admin passam a ser compartilhados pelo FAQ e pelo Instagram (testes do FAQ sem alteração; duplicação do projeto em 2,74% no `jscpd`).
- Sessões da tarde de 27/11 e de 28/11.

## Tokens (sessão principal, até 19:21)
| Tipo | Tokens |
|---|---|
| Entrada | 136 |
| Saída | 76.940 |
| Leitura de cache | 22.403.845 |
| Escrita de cache | 378.226 |

Sem subagentes neste dia.

## Observações
- Mesmos critérios de contagem e de ocultação da segunda parte de 27/11. O nome da terceira pessoa citado na revisão do PR #10 também foi ocultado (`<nome-de-terceiro>`).
