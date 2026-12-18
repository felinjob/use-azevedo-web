---
trigger: model_decision
description: "Invariantes de arquitetura, segurança, Prisma/PostgreSQL, Supabase Auth/Storage e gateway/webhooks InfinitePay ao criar, revisar ou refatorar Server Actions, API Route Handlers, schemas Zod e lógica de domínio."
---

# Regra Modular: Arquitetura, Segurança Transacional, Supabase & InfinitePay

Aplique estas restrições sempre que tocar em `src/app/actions/`, `src/app/api/`, `src/lib/`, `prisma/` ou fluxos de autenticação, upload, pedido, estoque e pagamento.

## 1. Fronteiras de Módulos e Tipagem Estrita

- **NUNCA** importe o cliente Prisma (`@/lib/prisma`) dentro de Client Components (`'use client'`) ou componentes visuais em `src/components/`.
- **NUNCA** acople contratos de Server Actions a interfaces declaradas dentro de componentes `.tsx` de UI; schemas Zod e tipos compartilhados devem residir em `src/lib/validations/` ou módulos de domínio dedicados.
- **SEMPRE** valide e sanitize entradas externas (Server Actions, Route Handlers, `searchParams`, payloads de webhook) na borda com **Zod** em TypeScript `strict` (zero `any` implícito ou *type assertions* inseguras sem validação em tempo de execução).

## 2. Autoridade Server-Side em Preços, Frete, Cupons e Estoque

- **NUNCA** confie em `price`, `subtotal`, `shippingCost`, `discount` ou `total` enviados pelo cliente; o servidor deve recalcular todos os valores a partir dos registros oficiais do Prisma (`ProductVariant` + `Product`), `calculateShippingOptions` e `Coupon`.
- **NUNCA** execute chamadas HTTP externas (`fetch` para InfinitePay `/links`, ViaCEP ou Supabase Storage) **dentro** de `prisma.$transaction`. Conexões presas em I/O de rede esgotam o pooler PgBouncer do Supabase em produção.
- **SEMPRE** implemente compensação explícita e auditável caso a chamada externa ao gateway falhe após o commit da transação local (ex.: estornar `coupon.usageCount` e marcar o `Order` como `CANCELED`).

## 3. Segurança e Idempotência no Webhook InfinitePay

- **SEMPRE** leia o corpo bruto (`await req.text()`) antes de qualquer `JSON.parse` para calcular o HMAC-SHA256 com `INFINITEPAY_WEBHOOK_SECRET`.
- **SEMPRE** compare assinaturas com `crypto.timingSafeEqual` verificando previamente a igualdade de tamanho dos `Buffer`s (prevenindo exceções `RangeError` e *timing attacks*).
- **SEMPRE** garanta idempotência **dentro** da transação de banco na transição `PENDING -> PAID` (usando guarda atômica condicional no banco) para impedir baixa duplicada de estoque sob entregas simultâneas do mesmo webhook.
- **NUNCA** decremente `stockQuantity` físico para itens cujo produto possua `availability === 'MADE_TO_ORDER'`.

## 4. Supabase Auth SSR, Storage e Segredos

- **SEMPRE** autentique Server Actions administrativas (`manage-products.ts`, `manage-highlights.ts`, `manage-coupons.ts`, `manage-orders.ts`) e rotas protegidas (`/api/upload`) chamando `await supabase.auth.getUser()` no servidor — **nunca** use `getSession()` como prova de autorização no backend.
- **NUNCA** exponha `SUPABASE_SERVICE_ROLE_KEY`, `INFINITEPAY_WEBHOOK_SECRET`, `DATABASE_URL` ou `DIRECT_URL` em variáveis `NEXT_PUBLIC_*`, bundles cliente, logs ou respostas de erro HTTP.
- **SEMPRE** imponha no `/api/upload` *whitelist* estrita de buckets (`products`, `banners`), validação de MIME real (`image/jpeg`, `image/png`, `image/webp`) e limite máximo de bytes (`<= 5 MB`).

## 5. Integridade Referencial Histórica (Prisma)

- **NUNCA** apague fisicamente (`delete` / `deleteMany`) registros de `Product` ou `ProductVariant` que possuam vínculos históricos em `OrderItem`; utilize desativação (`active: false`) ou arquivamento lógico para preservar a auditoria de pedidos passados.
