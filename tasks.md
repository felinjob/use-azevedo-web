# Use Azevedo Web — Registro Único de Estado e Sprints (`tasks.md`)

Fonte única de verdade para execução agêntica por fatias verticais de MVP, alinhada a `docs/context/manual_web_agentico.md`, `AGENTS.md` e `DESIGN.md`.

## Legenda de Estados Canônicos

- `[PENDING]` — Fatia planejada, aguardando início.
- `[IN_PROGRESS]` — Em execução ativa (no máximo 1 objetivo verificável por agente/worktree).
- `[BLOCKED]` — Pausada por bloqueio externo ou *circuit breaker* (3–5 falhas no mesmo erro), aguardando decisão.
- `[VERIFIED]` — Aprovada nos 5 portões da skill `sprint-verify-web` (estático, testes, `/browser` `1440x900` + `390x844`, revisor adversarial e evidência registrada).

---

## Inventário Inicial de Dívida e Monolitos Mapeados

| Alvo no Repositório | Tamanho Atual | Diagnóstico Principal | Sprint Alvo |
| :--- | :--- | :--- | :--- |
| `src/app/api/webhooks/infinitepay/route.ts` | 120 linhas | **2 bugs reais de produção:** (1) guarda `order.status !== 'PAID'` fora da `$transaction` (*race condition* sob entregas duplicadas simultâneas); (2) baixa física de `stockQuantity` aplicada mesmo a peças `MADE_TO_ORDER`. | Sprint 0 (P0) |
| `src/app/fonts/tan-pearl.woff2` | 7 bytes | Arquivo de fonte corrompido / placeholder inválido de apenas 6–7 bytes sem uso real. | Sprint 1 |
| `public/logo-use-azevedo.png` & `.png.jfif` | ~1 MB cada | Duplicata binária exata (`1.008.066` bytes cada) + SVGs boilerplate órfãos do `create-next-app` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`). | Sprint 1 |
| `src/app/globals.css` | 41 linhas | Paleta oficial em hexadecimais sem papéis semânticos `oklch()` sincronizados com `DESIGN.md`. | Sprint 1 |
| `src/app/actions/create-order.ts` | 368 linhas | Monolito transacional misturando validação de estoque, frete, cupom, persistência Prisma, montagem de payload InfinitePay `/links` e rollback compensatório. | Sprint 2 |
| `src/app/checkout/page.tsx` | 533 linhas | Monolito Client Component com máscaras duplicadas (`applyCpfMask`, `applyPhoneMask`, `applyCepMask`), *autofill* ViaCEP, cupom e resumo acoplados. | Sprint 2 |
| `src/components/products/ProductDetailsView.tsx` | 507 linhas | Monolito da PDP acumulando galeria/zoom, seleção cor/tamanho, integração `fit-meta`, WhatsApp e modais. | Sprint 2 |
| `src/app/actions/manage-products.ts` | 299 linhas | Server Action acoplada ao tipo Client `ProductFormState`, geração/colisão de SKU e lógica crítica de arquivamento de variantes com histórico em `OrderItem`. | Sprint 3 |
| `src/components/admin/ProductForm.tsx` | 1.193 linhas | Maior monolito de UI do projeto (`51,7 KB`), concentrando dados básicos, preço/prazo, metadados de caimento, matriz de blocos de cor x tamanho e tabela de medidas em `cm`. | Sprint 3 |
| `src/components/admin/HighlightModal.tsx` | 853 linhas | Monolito de personalização de banners/stories (`38,5 KB`) com compressão, upload, preview responsivo e *drag-to-pan* sem alternativa de botão/teclado (WCAG 2.5.7). | Sprint 3 |

---

## Sprint 0 — Infraestrutura de Testes, Baseline Visual & Blindagem P0 de Receita

> **Objetivo da Sprint:** Instalar a stack **Vitest + Playwright + `@axe-core/playwright`**, congelar a linha de base visual (`1440x900` e `390x844`), travar o fluxo financeiro P0 (**Checkout + Webhook InfinitePay**) e corrigir isoladamente os 2 defeitos reais do webhook sem congelar bug como contrato.

- `[VERIFIED]` **S0.1 — Setup de Runners (`Vitest` + `Playwright` + `@axe-core/playwright`):** Instalar dependências de dev, configurar `vitest.config.ts` (alias `@/*`) e `playwright.config.ts` (viewports `1440x900` desktop e `390x844` mobile), adicionar scripts `test`, `test:watch`, `test:e2e` e `typecheck` em `package.json` e atualizar seção de comandos em `AGENTS.md`. *(Verificado: `vitest@4.0.18`, `@playwright/test@1.66.1`, `@axe-core/playwright@4.14.1`; `npx tsc --noEmit` exit=0, `npm run lint` exit=0 com 0 erros, `npm test` exit=0).*
- `[VERIFIED]` **S0.2 — Baseline Visual de Referência (`/browser` & Playwright):** Capturar *screenshots* de linha de base em `1440x900` e `390x844` para `/`, `/produto/[slug]`, `/checkout`, `/rastreio` e `/admin/login`, validando zero erros iniciais de console. *(Verificado: `tests/e2e/baseline.spec.ts` 2/2 passed em `desktop-1440x900` e `mobile-390x844`; 10 PNGs gravados em `docs/visual/baseline/`, zero `console.error`, zero `pageerror` e zero overflow horizontal).*
- `[VERIFIED]` **S0.3 (P0) — Testes de Caracterização de Criação de Pedido e Frete/Cupom:** Cobrir com Vitest `src/lib/shipping.ts`, `src/app/actions/validate-coupon.ts` e `src/app/actions/create-order.ts` (preço autoritativo do banco, estoque `READY_TO_SHIP` vs `MADE_TO_ORDER`, limite de uso de cupom, chamada `fetch` InfinitePay fora da `$transaction` e rollback compensatório em falha HTTP). *(Verificado: `tests/unit/shipping.test.ts` 7/7, `tests/unit/validate-coupon.test.ts` 5/5, `tests/unit/create-order.test.ts` 8/8; `npm test`, `npx tsc --noEmit` e `npm run lint` com `exit=0`, zero edições em `src/`).*
- `[VERIFIED]` **S0.4 (P0) — Testes de Caracterização de Segurança HMAC do Webhook InfinitePay:** Cobrir `src/app/api/webhooks/infinitepay/route.ts` com `NextRequest` assinado via `crypto.createHmac('sha256', ...)` (assinatura válida `200`, assinatura ausente/inválida/tamanho distinto `401`, ausência de `INFINITEPAY_WEBHOOK_SECRET` `500`, payload sem `order_nsu` `400`). *(Verificado: `tests/unit/infinitepay-webhook.test.ts` 9 passed + 2 `it.todo` explícitos para S0.5/S0.6; `npm test`, `npx tsc --noEmit` e `npm run lint` com `exit=0`, zero edições em `src/`).*
- `[VERIFIED]` **S0.5 (P0 — Bug Fix Isolado #1: Idempotência Atômica do Webhook):** Mover a guarda `order.status !== 'PAID'` para **dentro** da transação em `src/app/api/webhooks/infinitepay/route.ts` usando atualização condicional atômica (`updateMany` com `where: { id: order.id, status: { not: 'PAID' } }`), impedindo dupla baixa de estoque sob entregas concorrentes do webhook, com teste dedicado de idempotência concorrente. *(Verificado: `tests/unit/infinitepay-webhook.test.ts` `[S0.5]` + suíte completa 31/31; `npm test`, `npx tsc --noEmit` e `npm run lint` com `exit=0`).*
- `[VERIFIED]` **S0.6 (P0 — Bug Fix Isolado #2: Preservação de Estoque em `MADE_TO_ORDER`):** Ajustar a baixa de estoque no webhook `src/app/api/webhooks/infinitepay/route.ts` para decrementar `stockQuantity` apenas em itens cujo produto seja `READY_TO_SHIP` (nunca negativar peças `MADE_TO_ORDER`), com teste de regressão dedicado. *(Verificado: `tests/unit/infinitepay-webhook.test.ts` `[S0.6]` + suíte completa 31/31; `npm test`, `npx tsc --noEmit` e `npm run lint` com `exit=0`).*
- `[VERIFIED]` **S0.7 (P0 E2E) — Jornada Crítica Vitrine -> Sacola -> Checkout:** Criar especificação Playwright validando adição à sacola, preenchimento de CEP/endereço/cliente, aplicação de cupom e submissão do checkout (interceptando apenas a borda externa `api.checkout.infinitepay.io/links`). *(Verificado: `tests/e2e/checkout-journey.spec.ts` 2/2 passed em `desktop-1440x900` e `mobile-390x844`, plus baseline `@axe-core/playwright` salva em `docs/visual/baseline/axe-baseline-{desktop,mobile}.json`; `npm run test:e2e`, `npm test`, `npx tsc --noEmit` e `npm run lint` com `exit=0`).*

---

## Sprint 1 — Higiene de Ativos Estáticos & Sincronização de Tokens `oklch()`

> **Objetivo da Sprint:** Eliminar arquivos corrompidos/redundantes em `src/app/fonts/` e `public/`, e alinhar `src/app/globals.css` aos papéis semânticos `oklch()` de `DESIGN.md` mantendo paridade visual 100% fiel à baseline da Sprint 0.

- `[VERIFIED]` **S1.1 — Saneamento de Fonte Inválida (`tan-pearl.woff2`):** Confirmar ausência de importações de `src/app/fonts/tan-pearl.woff2` (placeholder inválido de 6–7 bytes) e remover o arquivo/diretório órfão sem afetar `Playfair Display`, `Geist` e `Geist Mono`. *(Verificado: varredura `rg` com zero referências em `src/`/`tests/`; `src/app/fonts/tan-pearl.woff2` e diretório `src/app/fonts/` removidos; `tsc --noEmit`, `eslint`, `npm run build`, `npm test` e `npm run test:e2e` com `exit=0`).*
- `[VERIFIED]` **S1.2 — Deduplicação e Otimização de Logos e SVGs em `public/`:** Remover a duplicata binária `public/logo-use-azevedo.png.jfif` (`1,0 MB`), otimizar `public/logo-use-azevedo.png` e `public/logo-ua.png` preservando nitidez, e remover SVGs boilerplate órfãos (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) após varredura de referências. *(Verificado: SHA256 idêntico confirmado entre `.png` e `.png.jfif`; duplicata `.png.jfif` e 5 SVGs boilerplate removidos após zero referências; `public/logo-ua.png` otimizado sem perda de pixels `50.716 -> 38.366 bytes`; proporção `410:381` ajustada em `Header.tsx` e `Footer.tsx`; `public/logo-use-azevedo.png` preservado intacto).*
- `[VERIFIED]` **S1.3 — Tokens Semânticos `oklch()` em `src/app/globals.css`:** Declarar as variáveis semânticas de `DESIGN.md` (`--color-primary`, `--color-surface`, `--color-surface-subtle`, `--color-on-surface`, `--color-on-surface-muted`, `--color-accent`, `--color-hairline`, `--color-focus-ring`, `--color-error`) em `oklch()`, preservando compatibilidade com os tokens `brand-*` atuais e comprovando diff visual zero no `/browser`. *(Verificado: 13 tokens semânticos `oklch()` + aliases `brand-*` em `src/app/globals.css`; `npx -y @google/design.md lint DESIGN.md` 0 erros/0 warnings, `npm run build` exit=0, `npm test` 31/31 e `npm run test:e2e` 4/4 em `desktop-1440x900` e `mobile-390x844` com zero erros de console e zero overflow).*

---

## Sprint 2 — Fatiamento de Monolitos da Loja Pública e Checkout

> **Objetivo da Sprint:** Decompor os monolitos voltados ao cliente final aplicando `safe-refactor` (componentes extraídos `<= 200` linhas, zero regressão nos testes P0 da Sprint 0 e conformidade WCAG 2.2 AA ao vivo).

- `[VERIFIED]` **S2.1 — Decomposição de `src/app/actions/create-order.ts` (368 -> 239 linhas):** Extrair cálculo puro de itens/frete/cupom (`src/lib/orders/calculate-order-totals.ts`, 197 linhas) e cliente/compensação InfinitePay (`src/lib/payments/infinitepay-client.ts`, 150 linhas), deixando `create-order.ts` como Server Action orquestradora enxuta com assinatura intacta e `fetch` estritamente fora de `$transaction`. *(Verificado: `tests/unit/create-order.test.ts` 8/8 intocado + `calculate-order-totals.test.ts` 12/12 + `infinitepay-client.test.ts` 9/9; `npm test` 61/61, `npx tsc --noEmit`, `npm run lint`, `npm run build` e `@verifier` Carbon `APPROVED` com `exit=0`).*
- `[VERIFIED]` **S2.2 — Fatiamento de `src/app/checkout/page.tsx` (533 -> 194 linhas):** Consolidar máscaras de CPF/Telefone/CEP em `src/lib/formatters.ts` (removendo duplicata em `src/app/rastreio/page.tsx`), extrair hooks `useCepAutofill` (75 linhas) e `useCouponController` (73 linhas), e dividir a UI em `CustomerFieldsCard` (146 linhas), `AddressShippingCard` (191 linhas) e `CheckoutOrderSummary` (192 linhas), corrigindo os 5 inputs sem `label` no Axe, o contraste do subtítulo `"Checkout"`, eliminando o warning de `watch()` via `useWatch` e garantindo WCAG 3.3.7 e 3.3.8. *(Verificado: `tests/unit/formatters.test.ts` 9/9, `npm run lint` 0 warnings, `npm run test:e2e` 4/4 em `desktop-1440x900` e `mobile-390x844` com 0 violações críticas `label` no Axe em `/checkout`, `npx tsc --noEmit`, `npm run build` e `@verifier` Carbon `APPROVED`).*
- `[VERIFIED]` **S2.3 — Fatiamento de `src/components/products/ProductDetailsView.tsx` (507 -> 197 linhas):** Extrair `ProductImageGallery` (125 linhas), `ProductVariantSelector` (170 linhas), `ProductFitDetails` (147 linhas) e `ProductCtaBlock` (64 linhas), garantindo `CLS = 0`, LCP imediato sem `opacity: 0` e foco visível não obscurecido por `MobileStickyCartBar` / `MobileTabBar` (`pb-44 md:pb-12` + `scroll-mt-28 scroll-mb-44`) conforme WCAG 2.4.11. *(Verificado: todos os `.tsx <= 200` linhas; `npm run test:e2e` 4/4 em `desktop-1440x900` e `mobile-390x844` com zero erros de console e zero overflow, `npx tsc --noEmit`, `npm run lint`, `npm run build` e `@verifier` Carbon `APPROVED`).*

---

## Sprint 3 — Travamento e Fatiamento dos Monolitos do Backoffice (Admin)

> **Objetivo da Sprint:** Congelar com testes o contrato de catálogo e upload administrativo antes de fatiar os dois maiores monolitos do repositório (`ProductForm.tsx` e `HighlightModal.tsx`).

- `[PENDING]` **S3.1 (Pré-condição Obrigatória) — Testes de Caracterização de Admin (`manage-products.ts` & `/api/upload`):** Cobrir com Vitest autenticação `supabase.auth.getUser()`, criação/edição transacional, tratamento de colisão `P2002` (SKU/slug), exclusão física de variantes sem pedidos vs. arquivamento lógico de variantes vinculadas a `OrderItem`, e limites de segurança do `/api/upload` (buckets `products`/`banners`, MIME types e teto de 5 MB).
- `[PENDING]` **S3.2 — Modularização de `src/app/actions/manage-products.ts` (299 linhas):** Desacoplar `ProductFormState` movendo o contrato Zod para `src/lib/validations/product.ts`, extrair utilitário puro de SKU/hex (`src/lib/products/sku.ts`) e serviço transacional de sincronização de variantes.
- `[PENDING]` **S3.3 — Fatiamento de `src/components/admin/ProductForm.tsx` (1.193 linhas):** Extrair gerenciamento de estado para `src/hooks/useProductForm.ts` e decompor a interface em subcomponentes `<= 200` linhas (`ProductGeneralFields`, `ProductPricingAndAvailability`, `ProductFitMetadataFields`, `ColorVariantBlockEditor` e `VariantDimensionsTable`).
- `[PENDING]` **S3.4 — Fatiamento de `src/components/admin/HighlightModal.tsx` (853 linhas) + WCAG 2.5.7:** Extrair `src/hooks/useHeroFraming.ts`, `HeroFramingPreview` (adicionando botões direcionais clicáveis/teclado equivalentes ao *drag-to-pan* para cumprir WCAG 2.2 AA 2.5.7) e `HighlightFormFields` (`<= 200` linhas cada).

---

## Sprint 4 — Auditoria Final WCAG 2.2 AA, Core Web Vitals & Blindagem Contínua

> **Objetivo da Sprint:** Validar o repositório refatorado de ponta a ponta com o esquadrão completo de subagentes e automatizar invariantes contra *context rot* e regressão estrutural.

- `[PENDING]` **S4.1 — Auditoria Completa Ao Vivo (`a11y-perf-auditor` + `/browser` + `@axe-core/playwright`):** Validar todas as rotas públicas e administrativas em `1440x900` e `390x844` contra Core Web Vitals (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`), zoom 200% e critérios WCAG 2.2 AA (1.4.3, 1.4.11, 2.4.11, 2.5.7, 2.5.8, 3.3.7, 3.3.8).
- `[PENDING]` **S4.2 — Revisão Arquitetural e Verificação Hostil Final (`architecture-guardian` & `adversarial-verifier`):** Executar auditoria completa de segurança, fronteiras Server/Client, integridade Prisma/Supabase/InfinitePay e cobertura de testes em modelo Carbon.
- `[PENDING]` **S4.3 — Script de Governança Contínua (`scripts/verify-architecture.mjs`):** Automatizar verificação de existência de todos os caminhos citados em `AGENTS.md`, execução de `npx @google/design.md lint DESIGN.md` e alerta mecânico de orçamento de linhas para componentes novos/refatorados.
