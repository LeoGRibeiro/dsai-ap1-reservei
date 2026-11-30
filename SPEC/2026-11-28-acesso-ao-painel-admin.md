# Especificação: Acesso ao painel do administrador

## Objetivo
O administrador chega ao painel sem precisar digitar `/admin` na barra de endereço.

## Problema comprovado
No teste de usabilidade de 28/11, o admin entrou pelo `/login` e foi para a Minha Conta, sem caminho até o painel. Nenhuma página do site tem link para `/admin`: o único jeito de chegar lá é digitar o endereço.

## Decisão
Links visíveis, sem redirecionamento automático. Motivos:
- O `/login` entra só com telefone (`<telefone>@clientes.reservei.app`). Um admin com e-mail de verdade nunca passaria por ele, então um redirecionamento ali não resolveria o caso normal.
- O dono do complexo também pode ser cliente. Mandar sempre para o painel impediria o uso da Minha Conta.
- Juntar os dois logins numa tela muda o fluxo de autenticação; o risco não vale a 2 dias do prazo.

Mostrar o link não enfraquece a segurança: o `/admin` já recusa quem não está em `administradores` (`is_admin()`).

## Mudanças
1. **Rodapé da landing** (`src/components/landing/LandingFooter.tsx`): link "Área do administrador" para `/admin`, na faixa do copyright.
2. **Login do cliente** (`src/app/login/page.tsx`): abaixo do formulário, "É da administração? Entrar no painel", com link para `/admin`.
3. **Minha Conta** (`src/app/minha-conta/page.tsx`): botão "Painel do administrador" no topo, ao lado de "Sair", só quando a sessão é de admin. Usa o hook existente `useAdminAuth` (`autenticado === true`); enquanto verifica (`null`) ou sem permissão (`false`), o botão não aparece.

Sem mudança no banco.

## Casos de borda
- Cliente comum na Minha Conta: sem botão.
- Falha de rede ao verificar `is_admin()`: `verificarSessaoAdmin` devolve `false`, sem botão (falha fechada).
- Sem Supabase configurado (modo local): `verificarSessaoAdmin` devolve `false`, sem botão.
- Cliente comum que clica em "Área do administrador": vê o login do painel, que recusa a conta com a mensagem de sem permissão já existente.

## Testes
- `tests/components/landing/LandingFooter.test.tsx`: o link "Área do administrador" aponta para `/admin`.
- `tests/app/login/acessoAdminLogin.test.tsx`: o link "Entrar no painel" aponta para `/admin`.
- `tests/app/minha-conta/cancelamentoMinhaConta.test.tsx` (bloco novo, reaproveitando os mocks da página): com `useAdminAuth` devolvendo `true`, o botão aponta para `/admin`; com `false` ou `null`, o botão não aparece.

## Critérios de aceitação
- Do rodapé, do `/login` e (para admin) da Minha Conta, um clique leva ao `/admin`.
- `npm run lint`, `npm run typecheck` e `npm test` sem erros.

## Fora do escopo
- Redirecionamento automático para o painel após o login.
- Login único que aceite e-mail ou telefone.
