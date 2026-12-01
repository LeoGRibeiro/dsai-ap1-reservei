# Custo de uso do Claude Code na AP2

As 10 sessões registradas em [`sessoes/`](sessoes/) somam **cerca de US$ 153** a preço de API do `claude-opus-5-5`: US$ 85 do Alexsandro (7 sessões) e US$ 69 do Jonathan (3 sessões). Quase todo o volume é leitura de cache (466 milhões de tokens), cobrada a 5% do preço de entrada.

Medido em 30/11/2026, a partir das tabelas de tokens dos arquivos `.md` de cada sessão.

## Por sessão

| Sessão | Quem | Entrada | Saída | Leitura de cache | Escrita de cache | US$ |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| [17/11](sessoes/2026-11-17-0207-claude-code-alexsandro.md) | Alexsandro | 312 | 202.611 | 46.290.724 | 550.801 | 16,07 |
| [18/11](sessoes/2026-11-18-1132-claude-code-alexsandro.md) | Alexsandro | 48 | 31.776 | 10.807.503 | 461.179 | 5,10 |
| [24/11](sessoes/2026-11-24-1230-claude-code-alexsandro.md) | Alexsandro | 306 | 195.000 | 43.279.317 | 498.230 | 15,05 |
| [27/11, tarde](sessoes/2026-11-27-1332-claude-code-alexsandro.md) | Alexsandro | 602 | 320.238 | 106.480.105 | 938.350 | 32,39 |
| [27/11, noite](sessoes/2026-11-27-2135-claude-code-alexsandro.md) | Alexsandro | 52 | 20.078 | 9.087.042 | 28.508 | 2,36 |
| [28/11](sessoes/2026-11-28-1845-claude-code-alexsandro.md) | Alexsandro | 236 | 66.426 | 17.510.127 | 184.276 | 5,75 |
| [30/11, até 15:35](sessoes/2026-11-30-1144-claude-code-alexsandro.md) | Alexsandro | 270 | 78.794 | 21.714.498 | 396.463 | 7,90 |
| [27/11, 13:59](sessoes/2026-11-27-1359-claude-code-jonathan.md) | Jonathan | 1.260 | 669.874 | 156.937.198 | 1.159.563 | 50,59 |
| [27/11, 16:13](sessoes/2026-11-27-1613-claude-code-jonathan.md) | Jonathan | 360 | 134.455 | 31.463.046 | 261.797 | 10,29 |
| [28/11](sessoes/2026-11-28-1837-claude-code-jonathan.md) | Jonathan | 136 | 76.940 | 22.403.845 | 378.226 | 7,91 |
| **Total** | | **3.582** | **1.796.192** | **465.973.405** | **4.857.393** | **153,42** |

## Como a conta foi feita

Preços de lista da API da Anthropic para o `claude-opus-5-5`, por milhão de tokens:

| Tipo | US$ por milhão |
| --- | ---: |
| Entrada | 4,00 |
| Saída | 20,00 |
| Leitura de cache | 0,20 |
| Escrita de cache (cache de 5 minutos, 1,25 vez a entrada) | 5,00 |

Com a escrita de cache de 1 hora (2 vezes a entrada, US$ 8 por milhão), o total sobe para cerca de **US$ 168**.

## Fora da conta

- **Subagentes.** Dois de busca no `claude-haiku-5-5` (17/11 e 27/11, cerca de 30 mil tokens no total, menos de 1 centavo) e três revisores de código do Jonathan em 27/11 (283.698 tokens no total, no máximo US$ 6 mesmo que todos fossem de saída).
- **O resto do dia 30/11.** A sessão foi copiada às 15:35; o trabalho depois disso (relatórios finais) não entra nesta tabela.

## Custo real e custo a preço de API

Com assinatura do Claude, o valor pago é a mensalidade do plano, não o preço por token. Os US$ 153 são o equivalente se as mesmas sessões fossem cobradas pela API, e servem para comparar o custo do trabalho com o que ele entregou: 18 funcionalidades com spec, 830 testes e 91% de cobertura das linhas novas.
