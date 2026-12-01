# Reservei 🏟️

**Agendamento de quadras para complexos esportivos.** O cliente vê os horários livres, reserva pagando o sinal por Pix (simulado) e acompanha as reservas na própria conta. O complexo cuida da agenda, dos contratos fixos, do financeiro e do conteúdo do site num painel.

### Acesse: **<https://dsai-ap2-reservei.vercel.app/>**

[![CI](https://github.com/sandroccosta/dsai-ap2-reservei/actions/workflows/ci.yml/badge.svg)](https://github.com/sandroccosta/dsai-ap2-reservei/actions/workflows/ci.yml)

| Endereço | O que é |
| --- | --- |
| <https://dsai-ap2-reservei.vercel.app/> | O site e o agendamento (deploy da `main` na Vercel) |
| <https://dsai-ap2-reservei.vercel.app/cadastro> | Criação da conta do cliente (WhatsApp e senha) |
| <https://dsai-ap2-reservei.vercel.app/minha-conta> | Reservas, cancelamento, fidelidade e avaliações do cliente |
| <https://dsai-ap2-reservei.vercel.app/admin> | Painel do complexo (só contas cadastradas como administrador) |
| <https://github.com/sandroccosta/dsai-ap2-reservei> | Este repositório (fork do projeto da AP1) |

Projeto da disciplina **Desenvolvimento de Software Apoiado por IA** (UFPA, 2026), Prof. Gustavo Pinto.

| Etapa | Quem | Papel |
| --- | --- | --- |
| AP1 | Leonardo Ribeiro ([@LeoGRibeiro](https://github.com/LeoGRibeiro)) e Lucas Reis ([@Lucas-xps](https://github.com/Lucas-xps)) | Criaram o Reservei; na AP2, são os clientes |
| AP2 | Alexsandro Costa ([@sandroccosta](https://github.com/sandroccosta)) e Jonathan Fagundes ([@jonathanfufu](https://github.com/jonathanfufu)) | Evoluíram o projeto neste fork |

## O que mudou na AP2

A AP2 começou tornando confiável o que já existia: na AP1, os dados de clientes e as senhas ficavam legíveis para qualquer visitante com a chave pública do site, e só a tela, não o banco, evitava duas reservas no mesmo horário. Depois disso, completamos as seções do site que estavam "em construção" e o que faltava no painel. Escopo e regras de trabalho em [`SPEC/2026-11-17-fundacao-qualidade.md`](SPEC/2026-11-17-fundacao-qualidade.md); cada item abaixo tem a sua spec em [`SPEC/`](SPEC/).

- **Banco novo e migrações versionadas** ([correção do schema](SPEC/2026-11-17-correcao-schema-banco-novo.md), [migrações](SPEC/2026-11-17-pipeline-migracoes-supabase.md)): o schema herdado não criava o banco do zero. Agora toda mudança de banco é um arquivo em [`supabase/migrations/`](supabase/migrations/), validado no CI contra um Supabase local e aplicado em produção pela integração do Supabase quando o PR entra na `main`.
- **Login de verdade** ([admin](SPEC/2026-11-18-login-real-admin.md), [cliente](SPEC/2026-11-24-login-cliente-supabase-auth.md)): o cliente entra com WhatsApp e senha pelo Supabase Auth, em vez de uma senha em texto puro que qualquer visitante lia. O painel exige e-mail e senha de uma conta cadastrada como administrador.
- **Permissões no banco** ([RLS](SPEC/2026-11-24-rls-por-usuario-e-admin.md)): o banco decide quem lê e altera cada dado. O cliente vê só as próprias reservas, a grade pública não mostra nome, WhatsApp nem CPF de ninguém e só o administrador vê tudo.
- **Reserva sem conflito** ([reserva atômica](SPEC/2026-11-24-reserva-atomica.md)): o banco impede que o mesmo horário seja reservado duas vezes, libera sozinho os horários de pagamentos abandonados e o cliente recebe uma mensagem clara quando a reserva não pôde ser gravada.
- **Preço e financeiro corretos** ([preços](SPEC/2026-11-27-precos-fonte-unica.md), [financeiro e CSV](SPEC/2026-11-27-financeiro-correto-e-csv.md)): preço e sinal vêm de uma única regra; bloqueios e reservas provisórias deixaram de contar como receita; o financeiro exporta CSV.
- **Cancelamento pelo cliente** ([24 horas](SPEC/2026-11-27-cancelamento-24h-cliente.md)): na Minha Conta, com pelo menos 24 horas de antecedência.
- **Configurações do complexo** ([spec](SPEC/2026-11-27-configuracoes-complexo.md)): nome, contato, endereço, redes sociais e horário de funcionamento são editados no painel e usados pelo site inteiro.
- **Eventos e torneios** ([spec](SPEC/2026-11-27-eventos-e-torneios.md)): página pública de cada evento com inscrição de times, chave de mata-mata (com byes, pênaltis e W.O.), seção no site e tela no painel. Publicar um evento bloqueia a quadra no horário.
- **Avaliações de clientes** ([spec](SPEC/2026-11-27-avaliacoes-de-clientes.md)): só quem tem reserva concluída avalia, pela Minha Conta; o complexo modera no painel e as aprovadas aparecem no site.
- **Seções do site** ([contato com mapa](SPEC/2026-11-27-secao-contato-landing.md), [fidelidade](SPEC/2026-11-27-secao-fidelidade-landing.md), [perguntas frequentes](SPEC/2026-11-27-faq-gerenciado-admin.md), [Instagram](SPEC/2026-11-28-secao-instagram-landing.md)): as perguntas frequentes e os posts do Instagram são gerenciados pelo painel.
- **Acesso ao painel** ([spec](SPEC/2026-11-28-acesso-ao-painel-admin.md)): links no rodapé e no login do cliente, e um botão na Minha Conta quando quem está logado é administrador.
- **Servidor MCP corrigido** ([spec](SPEC/2026-11-17-fundacao-qualidade.md)): sem chave do Supabase no código, compatível com a chave nova do Supabase e sem dizer ao agente que a reserva foi gravada quando o banco recusou.
- **Qualidade e processo**: CI em todo PR e na `main` com lint, tipos, testes, build, cobertura das linhas novas (mínimo de 70%), testes do servidor MCP e varredura de segredos (`gitleaks`); `next` atualizado para 16.4.6 (alerta crítico de segurança).

### Quanto código entrou

Linhas adicionadas e removidas desde o último commit da AP1 (`dbbd51a`), por `git diff --numstat`, sem Markdown, JSON, YAML, CSV, texto, SVG, lockfiles e `prompts/`. A conta inclui linhas em branco e comentários. Medido em 30/11 na `main` (`bf4370f`):

| Parte | Arquivos novos ou alterados | Linhas adicionadas | Linhas removidas |
| --- | ---: | ---: | ---: |
| Aplicação, migrações e scripts | 107 | 7.832 | 1.192 |
| Testes (`tests/`) | 74 | 7.119 | 12 |
| **Total** | **181** | **14.951** | **1.204** |

```bash
git diff --numstat dbbd51a HEAD -- . ':!prompts' ':!*.md' ':!*.json' ':!*.jsonl' ':!*.yml' ':!*.yaml' ':!*.csv' ':!*.txt' ':!*.svg' ':!*lock*'
```

### Situação dos critérios na entrega (30/11)

Medido na `main` em 30/11, com os relatórios finais. Relatórios: [revisão do código gerado](docs/ap2/revisao-de-codigo.md), [relatório final](docs/ap2/relatorio-final.md) e [custo de uso](prompts/custos.md) (cerca de US$ 153 a preço de API).

| Critério | Mínimo | Medido |
| --- | --- | --- |
| Commits com `Agent:` e `Spec:` | 80% | 142 de 144 (98,6%); os dois sem são um revert e um ajuste de teste sem `Agent:` |
| Parcela de commits de cada integrante | 30% cada | Alexsandro 85 (59,0%), Jonathan 59 (41,0%) |
| Spec antes do código | 100% | 18 de 18 specs da AP2 num commit só delas, antes do primeiro commit de código que as cita |
| Mediana do tamanho dos commits | < 400 linhas | 91 linhas (138 contando os arquivos de sessão) |
| Dias com commit | 2 por semana | 17, 18, 24, 27, 28 e 30/11 |
| Cobertura das linhas novas | 70% | 91% (1.625 de 1.767 linhas executáveis novas desde `dbbd51a`, pelo `diff-cover`); o CI exige 70% em cada PR |
| Duplicação (`jscpd`) | até 5% | 2,74% (medido em 28/11) |
| CI | verde | `main` verde; 51 de 58 execuções verdes (88%) |
| Segredos | zero | `gitleaks` no CI sem vazamento |
| URL pública com a `main` | no ar | <https://dsai-ap2-reservei.vercel.app/> |
| Sessões registradas | 100% | [`prompts/sessoes/`](prompts/sessoes/), com os tokens de cada dia |

---

## 📖 Visão Geral do Sistema

O **Reservei** é uma plataforma web responsiva de alta performance projetada para digitalizar, automatizar e otimizar a operação completa de complexos esportivos com múltiplas quadras (Beach Tennis, Futevôlei, Futebol Society, Futsal, Tênis, etc.).

A aplicação elimina o problema clássico de conflito de horários (*double booking*), simplifica o fluxo de locação avulsa para clientes finais e oferece um backoffice administrativo robusto para gestão de mensalistas, escolinhas parceiras, controle financeiro de receitas realizadas e previstas, mural de busca de parceiros para partidas e programa de fidelidade gamificado.

> 📚 **Especificações Arquiteturais (SDD):** Toda a arquitetura foi desenhada previamente sob a metodologia *Spec-Driven Development*, versionada na pasta [`SPEC/`](./SPEC/).

---

## 🚀 Principais Módulos e Funcionalidades

### 1. Landing Page Institucional & Experiência de Navegação
* **Header Dinâmico:** Indicador visual de progresso de rolagem, detecção de seção ativa e menu mobile expansível.
* **Navegação Fluida:** Suporte a *Smooth Scroll* integrado via Lenis e atalho rápido "Voltar ao topo".
* **Galeria da Estrutura Física:** Vitrine interativa de fotos das instalações (quadras, vestiários, bar, iluminação LED) com filtros por categoria e modal de visualização em alta resolução (*lightbox*).
* **Escolinhas Esportivas Parceiras:** Exibição de turmas, professores, horários, faixas etárias e integração direta com WhatsApp para matrículas.
* **Localização e Informações de Contato:** Mapa interativo, horários de funcionamento, comodidades e links diretos para suporte.

### 2. Portal do Cliente & Agendamento Ágil
* **Seleção de Quadras & Modalidades:** Filtros inteligentes por tipo de piso e esporte.
* **Grade de Horários em Tempo Real:** Visualização dinâmica dos slots livres, ocupados ou bloqueados para a data selecionada.
* **Carrinho de Reservas & Checkout Transparente:** Agrupamento de horários contíguos ou múltiplos, cálculo automático de sinal mínimo para garantia de reserva.
* **Simulação de Pagamento Pix:** Geração instantânea de QR Code dinâmico e código "Copia-e-Cola", com simulação de aprovação em tempo real.
* **Autenticação Descomplicada:** Cadastro instantâneo atrelado ao número de WhatsApp com validação rápida e criação de conta sem atritos.
* **Área "Minha Conta":** Histórico detalhado de reservas, comprovantes, gestão de vouchers conquistados e atualização de dados cadastrais.

### 3. Mural de Vagas Abertas (Partidas & Jogadores)
* **Socialização & Completamento de Times:** O responsável por uma reserva pode abrir vagas para que outros atletas completem a partida.
* **Mural de Oportunidades:** Jogadores avulsos podem consultar partidas que precisam de parceiros e manifestar interesse em 1 clique.
* **Gestão do Organizador:** Painel para o criador da partida aprovar interessados e acioná-los diretamente pelo WhatsApp.

### 4. Programa de Fidelidade Campeão
* **Cartela de Selos Automática:** Contabilização de selos por hora de jogo concluída, com prazos de expiração dinâmicos.
* **Cálculo de Ticket Médio Ponderado:** Algoritmo que calcula o benefício baseado no valor efetivamente pago pelo usuário nas últimas horas acumuladas.
* **Emissão e Resgate de Vouchers:** Liberação automática de cupons de desconto e créditos para reservas gratuitas diretamente no carrinho.

### 5. Contratos Recorrentes & Mensalistas
* **Gestão de Escolinhas e Grupos Fixos:** Cadastro de mensalistas com reserva automática de múltiplos dias e horários semanais.
* **Materialização de Ocorrências:** Projeção contínua da agenda para até 6 meses no futuro.
* **Política de Aviso Prévio:** Liberação assistida de horários com cancelamento programado e auditoria.

### 6. Painel Administrativo Enterprise (`/admin`)
* **Dashboard Executivo:** Indicadores-chave de desempenho (KPIs), faturamento realizado vs. previsto, taxa de ocupação das quadras e volume de atendimentos.
* **Agenda Interativa:** Alternância entre visão de Grade Diária por quadra e Calendário Mensal completo.
* **Reserva Manual de Balcão:** Interface para atendentes lançarem reservas telefônicas ou presenciais com cálculo de sinal e dados do cliente.
* **Bloqueio Estrutural de Horários:** Interdição de slots para eventos, reformas ou manutenção preventiva.
* **Gestão Financeira:** Detalhamento de receitas por período, modalidade de pagamento (Pix, Dinheiro, Cartão), status de quitação e exportação de dados.
* **Gestão de Usuários & Bloqueio:** Listagem de clientes com histórico de no-shows, permitindo bloqueio preventivo motivado com registro de auditoria.
* **Gestão de Conteúdo Institucional:** Painel para upload e ativação de fotos da estrutura e cadastro das escolinhas parceiras, integrado ao Supabase Storage.

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologia | Descrição |
| :--- | :--- | :--- |
| **Framework Web** | [Next.js 16 (App Router)](https://nextjs.org/) | Renderização híbrida (SSR/CSR) e rotas modernas |
| **Linguagem** | [TypeScript 5](https://www.typescriptlang.org/) | Tipagem estrita de ponta a ponta |
| **Estilização** | [Tailwind CSS 4](https://tailwindcss.com/) | Design system utilitário de alta performance |
| **Componentes UI** | [shadcn/ui](https://ui.shadcn.com/) + Radix UI | Componentes acessíveis, responsivos e customizados |
| **Ícones** | [Lucide React](https://lucide.dev/) | Iconografia consistente e moderna |
| **Rolagem Suave** | [Lenis](https://lenis.darkroom.engineering/) | Rolagem inercial suave para a Landing Page |
| **Estado Global** | [Zustand](https://zustand-demo.pmnd.rs/) | Gestão de estado performática com persistência |
| **Backend & Banco de Dados** | [Supabase](https://supabase.com/) (PostgreSQL) | Persistência na nuvem, RLS, Storage e Realtime |
| **Testes Automatizados** | [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) | 830 testes unitários e de componentes; `pytest` no servidor MCP |
| **Notificações** | [Sonner](https://sonner.emilkowal.ski/) | Toasts intuitivos de feedback ao usuário |

---

## 🏗️ Arquitetura do Repositório

O projeto segue padrões de separação de responsabilidades corporativa (*Clean Architecture* e *Enterprise Layering*):

```text
reservei/
├── SPEC/                  # Especificações técnicas datadas (SDD)
├── prompts/
│   └── sessoes/           # Exportações brutas dos diálogos com agentes de IA
├── supabase/
│   └── migrations/        # Migrações versionadas do banco (aplicadas no merge da main)
├── tests/                 # Suíte de testes automatizados (88 arquivos do Vitest e os testes do MCP)
│   ├── components/        # Testes de componentes (Admin, Landing, Portal, Vagas)
│   ├── hooks/             # Testes de hooks customizados de navegação e domínio
│   ├── lib/               # Testes de serviços, regras de negócio e cálculos
│   └── store/             # Testes de gerenciamento de estado Zustand
└── src/                   # Código-fonte da aplicação Next.js
    ├── app/               # Rotas e páginas (App Router: /, /admin, /login, /minha-conta)
    ├── components/        # Componentes organizados por domínio (admin, portal, landing, etc.)
    ├── hooks/             # Custom hooks encapsulando lógica de negócio
    ├── lib/               # Regras de negócio, serviços, mappers e clientes
    │   ├── adminAgenda/   # Lógica e serviços da agenda administrativa
    │   ├── fidelidade/    # Cálculos de ticket médio, selos e regras de vouchers
    │   ├── institucional/ # Repositórios e helpers de conteúdo institucional
    │   ├── landingPage/   # Configurações de seções e navegação
    │   ├── recorrencia/   # Algoritmos de contratos contínuos e ocorrências
    │   ├── supabase/      # Clients Supabase, repositórios de dados
    │   └── vagas/         # Regras de negócio de vagas compartilhadas
    └── store/             # Stores Zustand (autenticação, reservas, contratos)
```

## 🤖 Integração com Assistentes de IA: Servidor MCP (Model Context Protocol)

O Reservei disponibiliza um **Servidor MCP Oficial** ([`mcp_server/`](./mcp_server/)) desenvolvido em Python com [FastMCP](https://github.com/jlowin/fastmcp), permitindo que agentes e assistentes de Inteligência Artificial (**Claude Desktop**, **Claude Code**, **Antigravity**, **Cursor**, etc.) consultem e operem o complexo esportivo diretamente via ferramentas (*tools*).

### Ferramentas Expostas ao Agente:
1. `consultar_disponibilidade`: Grade em tempo real de horários livres e ocupados por data (`AAAA-MM-DD`).
2. `buscar_reservas_cliente`: Orienta o cliente a consultar as próprias reservas em "Minha Conta", no site (a consulta por telefone foi desativada pela RLS).
3. `criar_reserva`: Agendamento seguro com bloqueio imediato e prevenção contra *double booking* (requer autorização humana `ask`).

### Como Usar em Qualquer Assistente (Zero-Config via `uvx`):
No arquivo de configuração do seu assistente de IA (ex.: Claude Desktop ou `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "reservei": {
      "command": "uvx",
      "args": [
        "--from",
        "git+https://github.com/sandroccosta/dsai-ap2-reservei.git#subdirectory=mcp_server",
        "reservei-mcp"
      ]
    }
  }
}
```

> 📖 **Guia Completo do MCP:** Consulte a documentação dedicada em [`mcp_server/README.md`](./mcp_server/README.md).

---

## 🤖 Ferramentas e Modelos de IA Utilizados

| Etapa | Ferramenta | Modelos |
| --- | --- | --- |
| AP1 | Google Antigravity IDE e Claude Code | Gemini 3.1 Pro, Gemini 3.8 Flash, Claude 3.5 Sonnet, Claude 3.7 Sonnet e GPT-4o |
| AP2 | Claude Code (extensão do VS Code) | Claude Opus 5.5 (`claude-opus-5-5`): specs, testes, implementação, revisão de PRs e deploy |

Os registros das sessões, com os tokens de cada dia, estão em [`prompts/sessoes/`](./prompts/sessoes/).

---

## 🧪 Qualidade de Software e Testes

A aplicação conta com **830 testes automatizados** em 88 arquivos (eram 339 em 32 arquivos ao fim da AP1), cobrindo fluxos críticos de negócio:
* Prevenção de conflito de horários (*double booking*), reserva atômica e expiração da reserva provisória.
* Login de cliente e de administrador, regras de acesso e cancelamento com 24 horas de antecedência.
* Preço e sinal, financeiro e exportação em CSV, eventos e torneios, avaliações e conteúdo gerenciado pelo painel.
* Projeção e materialização de contratos recorrentes de escolinhas e grupos.
* Cálculo de cancelamento com aviso prévio e regras de liberação de slots.
* Ticket médio ponderado e regras de expiração de selos da campanha de fidelidade.
* Interesses em vagas abertas e controle de capacidade máxima.
* Renderização de componentes, modais, acessibilidade e interações de interface.

Para executar a suíte de testes (com cobertura, como no CI):
```bash
npm test
npm run test:coverage
```

---

## 💻 Como Rodar o Projeto Localmente

### Pré-requisitos
* Node.js 18+ instalado
* NPM ou Yarn

### 1. Clonar o Repositório
```bash
git clone https://github.com/sandroccosta/dsai-ap2-reservei.git
cd dsai-ap2-reservei
```

### 2. Configurar as Variáveis de Ambiente
Crie um arquivo `.env.local` na pasta `src/`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://sua-url-supabase.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-key
```

### 3. Instalar Dependências e Executar
```bash
# Na raiz do projeto:
npm install
npm run dev
```

A aplicação estará disponível em [http://localhost:3000](http://localhost:3000).  
O painel administrativo pode ser acessado em [http://localhost:3000/admin](http://localhost:3000/admin).

---

## 📊 Contagem de Linhas de Código da AP1 (`cloc`)

Linha de base da AP1, antes deste fork. O código que entrou na AP2 está em [Quanto código entrou](#quanto-código-entrou). Contagem feita pelo `cloc` com os filtros exigidos na avaliação da AP1:

```bash
cloc . --vcs=git \
  --exclude-dir=node_modules,vendor,dist,build,prompts \
  --exclude-lang=Markdown,JSON,YAML,CSV,Text,SVG \
  --not-match-f='(lock|\.min\.)'
```

### 1. Código de Produção (`src/` + scripts)
```text
-------------------------------------------------------------------------------
Language                     files          blank        comment           code
-------------------------------------------------------------------------------
TypeScript                     116           2303           2382          21473
SQL                              1             66             50            340
JavaScript                       4             21             12            176
CSS                              1             13              4             87
-------------------------------------------------------------------------------
SUM:                           122           2403           2448          22076
-------------------------------------------------------------------------------
```

### 2. Testes Automatizados (`tests/`)
```text
-------------------------------------------------------------------------------
Language                     files          blank        comment           code
-------------------------------------------------------------------------------
TypeScript                      32            642             87           4310
-------------------------------------------------------------------------------
SUM:                            32            642             87           4310
-------------------------------------------------------------------------------
```

### 3. Consolidado Geral do Repositório
```text
-------------------------------------------------------------------------------
Language                     files          blank        comment           code
-------------------------------------------------------------------------------
TypeScript                     148           2945           2469          25783
SQL                              1             66             50            340
JavaScript                       4             21             12            176
CSS                              1             13              4             87
-------------------------------------------------------------------------------
SUM:                           154           3045           2535          26386
-------------------------------------------------------------------------------
```

| Métrica | Quantidade |
| :--- | :--- |
| **Linhas de Código Útil (code)** | **26.386** |
| **Linhas de Comentários e JSDoc** | **2.535** |
| **Linhas em Branco (formatação)** | **3.045** |
| **Total de Linhas Versionadas** | **31.966** |
| **Total de Arquivos Analisados** | **154** |



