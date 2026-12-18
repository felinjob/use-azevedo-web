---
trigger: glob
globs: "*.tsx, *.css, **/*.tsx, **/*.css"
description: "Invariantes de Web Design anti-AI slop, fidelidade estrita a DESIGN.md, acessibilidade WCAG 2.2 AA e Core Web Vitals para componentes React/Next.js e folhas de estilo."
---

# Regra Modular: Web Craft, Anti-"AI Slop", WCAG 2.2 AA & Core Web Vitals

Esta regra governa todo arquivo `.tsx` e `.css` do repositório `use-azevedo-web`.

## 1. Fidelidade Estrita ao Contrato Visual (`DESIGN.md`)

- **SEMPRE** consulte `DESIGN.md` antes de criar, estilizar ou refatorar qualquer componente ou folha de estilo.
- **NUNCA** introduza valores hexadecimais avulsos, gradientes roxos/índigo/neon, fundos `#FFFFFF` puros chapados ou famílias tipográficas fora da tríade oficial (`Playfair Display`, `Geist` e `Geist Mono`).
- **SEMPRE** utilize os papéis semânticos em `oklch()` definidos em `DESIGN.md` (`primary`, `primary-hover`, `on-primary`, `surface`, `surface-subtle`, `on-surface`, `on-surface-muted`, `accent`, `accent-subtle`, `hairline`, `focus-ring`, `error`, `on-error`).
- **NUNCA** aplique `accent` (`oklch(60.0% 0.088 82.6)`) em texto corrido menor que `18pt` sobre superfícies claras (`surface` ou `surface-subtle`); restrinja-o a filetes, ícones gráficos, bordas ou sobre `primary` escuro.
- **SEMPRE** separe planos com degraus tonais (`surface` -> `surface-subtle`) e filetes de `1px` (`hairline`), reservando sombras difusas exclusivamente para modais e *drawers* flutuantes.

## 2. Modularidade e Prevenção de Novos Monolitos

- **NUNCA** crie componentes `.tsx` novos (ou extraídos durante fatiamento) com mais de **200 linhas**.
- **SEMPRE** extraia lógica de estado complexa, chamadas assíncronas e gestos para *custom hooks* em `src/hooks/` e funções puras/máscaras/formatadores para `src/lib/`.
- **SEMPRE** preserve Server Components como padrão no App Router; adicione `'use client'` apenas nas folhas interativas que realmente exijam estado, efeitos ou eventos de navegador.

## 3. Core Web Vitals 2026 (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`)

- **NUNCA** inicie elementos ou imagens candidatas a LCP (Hero principal, foto principal da PDP em `/produto/[slug]`, título `h1`) com `opacity: 0` ou atrasos de entrada em JavaScript/Framer Motion.
- **SEMPRE** defina proporção explícita (`aspect-[3/4]` em cards/galeria de peças ou `width`/`height` intrínsecos) em todas as imagens (`next/image` opera com `unoptimized: true` servindo direto do CDN do Supabase conforme `next.config.ts`) para garantir `CLS = 0`.
- **SEMPRE** respeite `@media (prefers-reduced-motion: reduce)` (e `useReducedMotion` no Framer Motion), desativando deslocamentos espaciais para usuários que solicitam redução de movimento.
- **NUNCA** bloqueie a *main thread* em handlers `onChange` / `onPointerMove` (`INP <= 200ms`).

## 4. Acessibilidade Obrigatória (WCAG 2.2 Nível AA)

- **Contraste (1.4.3 & 1.4.11):** Texto normal `>= 4.5:1`; texto grande (`>= 18pt` regular ou `>= 14pt` bold) e bordas/controles de UI `>= 3:1`.
- **Foco Visível e Não Obscurecido (2.4.7 & 2.4.11):** Todo controle interativo deve exibir anel `:focus-visible` nítido (`2px` em `focus-ring` com offset `2px`). Elementos focados via `Tab` **nunca** podem ficar escondidos atrás de `Topbar`, `MobileTabBar` ou `MobileStickyCartBar` (use `scroll-margin-top` / `scroll-margin-bottom >= 88px`).
- **Alternativa a Arraste (2.5.7):** Toda interação baseada em *drag* (como o enquadramento *drag-to-pan* de banners no Admin) **deve** oferecer controles equivalentes por clique simples/teclado.
- **Tamanho Mínimo de Alvo (2.5.8):** Nenhum botão, *swatch* de cor, seletor de tamanho (`44`–`56`, `G1`–`G3`) ou ícone clicável pode ter alvo inferior a `24x24 CSS px` (preferencialmente `>= 44x44px` em viewports touch).
- **Entrada Sem Redundância e Autenticação Acessível (3.3.7 & 3.3.8):** Nunca peça redigitação de dados já preenchidos no mesmo fluxo e **nunca** bloqueie colagem (`onPaste`) ou *autofill* em campos de login, CPF, CEP, telefone, e-mail ou cupom.
- **Semântica e Modais:** Modais e *drawers* (`CartDrawer`, `SearchModal`, `FitFinderModal`, `HighlightModal`) exigem `role="dialog"`, `aria-modal="true"`, título acessível, fechamento por `Escape` e devolução de foco ao gatilho.
