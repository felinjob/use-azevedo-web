<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Use Azevedo Web — Guia Raiz de Engenharia Agêntica

E-commerce **Use Azevedo** (moda feminina mid e plus size, alfaiataria editorial *Quiet Luxury*).
**Stack:** Next.js 16.3.4 (App Router, Turbopack), React 19.2.8, TypeScript 5 (`strict`), Tailwind CSS v4, Prisma 6.19 + Supabase (PostgreSQL/PgBouncer, Auth SSR `@supabase/ssr`, Storage buckets `products` e `banners`), Zustand 5, React Hook Form + Zod e InfinitePay (`/links` + Webhook HMAC-SHA256).

## Comandos Reais do Repositório

- **Servidor de desenvolvimento:** `npm run dev`
- **Build de produção:** `npm run build`
- **Servidor de produção:** `npm run start`
- **Linter (ESLint 9):** `npm run lint`
- **Typecheck estrito:** `npm run typecheck` (`npx tsc --noEmit`)
- **Testes unitários e integração (Vitest):** `npm test` (modo watch: `npm run test:watch`)
- **Testes E2E, visual e A11y (Playwright + Axe):** `npm run test:e2e`
- **Cliente Prisma:** `npx prisma generate`

## Invariantes Inegociáveis (MVP, Design & Segurança)

- **NUNCA** invente cores, fontes, raios, sombras ou espaçamentos fora de `DESIGN.md`. Leia `DESIGN.md` antes de qualquer tarefa de UI.
- **NUNCA** altere, apague ou enfraqueça asserções de teste para forçar uma suíte a passar; corrija sempre a causa raiz.
- **NUNCA** leia, imprima, edite ou commite `.env`, `.env.local`, chaves privadas ou exponha `SUPABASE_SERVICE_ROLE_KEY` / `INFINITEPAY_WEBHOOK_SECRET` ao cliente.
- **NUNCA** confie em preços, frete ou descontos enviados pelo frontend, nem execute chamadas HTTP externas (`fetch`) dentro de `prisma.$transaction`.
- **NUNCA** crie novos monolitos de interface: componentes novos ou extraídos devem respeitar responsabilidade única (`<= 200` linhas).
- **SEMPRE** trabalhe por fatias verticais de MVP rastreadas em `tasks.md` (`[PENDING]` -> `[IN_PROGRESS]` -> `[VERIFIED]`), com 1 objetivo verificável por ciclo.
- **SEMPRE** aplique *circuit breaker*: pare após 3 a 5 tentativas falhadas no mesmo erro e reporte o diagnóstico raiz ao usuário.
- **SEMPRE** valide UI alterada ao vivo com `/browser` em desktop (`1440x900`) e mobile (`390x844`), exigindo zero erros de console, zero overflow horizontal e conformidade WCAG 2.2 AA antes de marcar `[VERIFIED]`.

## Mapa de Contexto e Ponteiros (Zona Fria — Carregar Sob Demanda)

- **Contrato Visual & Tokens OKLCH:** `DESIGN.md`
- **Estado Único das Sprints e Backlog:** `tasks.md`
- **Manual Arquitetural de Referência:** `docs/context/manual_web_agentico.md`
- **Schema de Dados Oficial:** `prisma/schema.prisma`
- **Regras Modulares:**
  - `.agents/rules/web-craft-and-a11y.md` (ativada via glob em `*.tsx` e `*.css`)
  - `.agents/rules/architecture-and-security.md` (arquitetura, Prisma, Supabase e InfinitePay)
- **Skills Operacionais (Procedimentos Multi-Passo):**
  - `.agents/skills/safe-refactor/SKILL.md` (playbook de refatoração segura em 5 passos)
  - `.agents/skills/sprint-verify-web/SKILL.md` (verificação determinística de fatia/sprint)
  - `.agents/skills/supabase/SKILL.md` e `.agents/skills/supabase-postgres-best-practices/SKILL.md`
- **Esquadrão de Subagentes (Privilégio Mínimo):**
  - `.agents/agents/design-director.md` | `.agents/agents/frontend-craft.md` | `.agents/agents/architecture-guardian.md` | `.agents/agents/a11y-perf-auditor.md` | `.agents/agents/adversarial-verifier.md`
- **Portões Mecânicos de Ciclo de Vida:** `.agents/hooks.json`
