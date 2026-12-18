---
name: safe-refactor
description: >-
  Aplica o Playbook de Refatoração Segura em 5 Passos para decompor monolitos de
  UI e Server Actions no repositório use-azevedo-web (como ProductForm.tsx,
  HighlightModal.tsx, checkout/page.tsx, ProductDetailsView.tsx, create-order.ts
  e manage-products.ts) sem regressão funcional ou visual. Use antes e durante
  qualquer fatiamento estrutural.
---

# Skill: Playbook de Refatoração Segura em 5 Passos (`safe-refactor`)

Use este procedimento sempre que for fatiar um monolito ou reestruturar módulos existentes em `use-azevedo-web`. A regra cardinal é: **nunca misture mudança de comportamento/redesign com fatiamento estrutural no mesmo ciclo**.

---

## Passo 1 — Congelar Linha de Base Funcional e Visual

Antes de mover ou extrair uma única linha do arquivo-alvo:

1. **Separar Contratos Reais de Defeitos Conhecidos:**
   - Verifique em `tasks.md` se há *bugs reais* catalogados no módulo (ex.: no webhook da InfinitePay, `order.status !== 'PAID'` fora da `$transaction` e decremento de estoque em `MADE_TO_ORDER`).
   - **Nunca** escreva testes de caracterização que congelem um bug conhecido como comportamento obrigatório; corrija defeitos catalogados em fatias isoladas com teste de regressão próprio.
2. **Garantir Cobertura de Caracterização (Vitest / Playwright):**
   - Para Server Actions e Route Handlers (`create-order.ts`, `manage-products.ts`, `/api/webhooks/infinitepay`, `/api/upload`): garanta testes cobrindo caminho feliz, validação/autorização, erros de banco (`P2002`, FKs de `OrderItem`) e falhas de rede externa.
   - Para páginas e componentes críticos (`checkout/page.tsx`, `ProductDetailsView.tsx`, `ProductForm.tsx`, `HighlightModal.tsx`): capture *screenshots* de referência via `/browser` ou Playwright em **desktop (`1440x900`)** e **mobile (`390x844`)**.

---

## Passo 2 — Mapear Contratos Públicos Invioláveis

Liste explicitamente o que **não pode mudar** para os consumidores externos do módulo:

- **Assinaturas e Tipos Públicos:** nomes exportados, formato de retorno `{ success, error, ... }` das Server Actions e URLs/rotas públicas (`/produto/[slug]`, `/pedido/[orderNumber]`, `/api/webhooks/infinitepay`).
- **Persistência e Integridade Prisma:** formato de SKUs (`UA-...`), serialização de `fabricDetails` (`parseFabricAndFitMeta` / `serializeFabricAndFitMeta`), parâmetros de enquadramento em `imageUrl` (`parseHeroImage` / `buildHeroImageUrl`) e arquivamento lógico de `ProductVariant` vinculadas a `OrderItem`.
- **Critério de Reversão:** se a extração quebrar um contrato público e não for resolvida em até 3 tentativas, reverta a fatia no worktree e redivida em passos menores.

---

## Passo 3 — Execução Isolada por Camadas (De Dentro para Fora)

Trabalhe preferencialmente em *Git worktree* isolado, extraindo uma responsabilidade por vez na seguinte ordem segura:

1. **Camada Pura (`src/lib/`):** extraia primeiro cálculos determinísticos, máscaras (`formatters.ts`), normalizadores, builders de payload e schemas Zod (`src/lib/validations/`). Teste isoladamente com Vitest.
2. **Camada de Estado e Efeitos (`src/hooks/`):** extraia estados agrupados, filas de upload, *autofill* de CEP, cupom ou *drag-to-pan* para *custom hooks* tipados.
3. **Camada de Subcomponentes Coesos (`src/components/...`):** extraia blocos visuais independentes respeitando o teto estrito de **`<= 200` linhas por arquivo** e os tokens `oklch()` de `DESIGN.md`.
4. **Fachada Compatível:** mantenha o componente ou Server Action de entrada como orquestrador enxuto, preservando exatamente as mesmas props/assinaturas externas.

---

## Passo 4 — Prova Comparativa Antes/Depois (*Before/After*)

Execute a skill `sprint-verify-web` exigindo:

1. **Delta Estrutural:** redução comprovada de linhas/acoplamento no monolito original e todos os novos arquivos `<= 200` linhas.
2. **Paridade Funcional:** 100% da suíte de caracterização (Passo 1) passando sem edição oportunista nas asserções.
3. **Paridade Visual e Acessibilidade no `/browser`:** comparação *before/after* em `1440x900` e `390x844` comprovando zero regressão estética, zero `console.error`, zero overflow horizontal e conformidade WCAG 2.2 AA.

---

## Passo 5 — Promover Lições para Automação (Contrapressão Mecânica)

Sempre que o fatiamento revelar uma armadilha recorrente (ex.: máscara duplicada, acoplamento indevido entre Client Component e tipo de Server Action, falta de `scroll-margin` contra barras fixas):

- Converta a descoberta em **teste automatizado**, **regra de lint** ou **verificação mecânica** (não apenas comentário em código), impedindo que a dívida retorne nas próximas sprints.
