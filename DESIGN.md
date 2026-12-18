---
name: Use Azevedo Editorial Design System
colors:
  primary: "oklch(31.4% 0.065 157.8)"
  primary-hover: "oklch(34.9% 0.068 158.9)"
  on-primary: "oklch(98.0% 0.005 78.3)"
  surface: "oklch(98.0% 0.005 78.3)"
  surface-subtle: "oklch(95.6% 0.011 84.6)"
  on-surface: "oklch(24.0% 0.026 160.3)"
  on-surface-muted: "oklch(52.0% 0.027 161.0)"
  accent: "oklch(60.0% 0.088 82.6)"
  accent-subtle: "oklch(92.7% 0.025 83.4)"
  hairline: "oklch(88.5% 0.014 84.0)"
  focus-ring: "oklch(34.9% 0.068 158.9)"
  error: "oklch(46.8% 0.152 24.9)"
  on-error: "oklch(98.0% 0.005 78.3)"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: -0.02em
  h1:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: -0.015em
  h2:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.24
    letterSpacing: -0.01em
  h3:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.06em
  mono:
    fontFamily: "Geist Mono, monospace"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.45
spacing:
  2xs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  4xl: 96px
rounded:
  none: 0px
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
    height: 48px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
    height: 48px
  button-secondary:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
    height: 48px
  product-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.sm}"
  product-meta:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.body-sm}"
    padding: "{spacing.2xs}"
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.sm}"
    height: 48px
  editorial-badge:
    backgroundColor: "{colors.accent-subtle}"
    textColor: "{colors.on-surface}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
  hairline-divider:
    backgroundColor: "{colors.hairline}"
    height: 1px
  accent-rule:
    backgroundColor: "{colors.accent}"
    height: 2px
  focus-indicator:
    backgroundColor: "{colors.focus-ring}"
    rounded: "{rounded.sm}"
    height: 2px
  error-banner:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-error}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
---

# Use Azevedo Editorial Design System (`DESIGN.md`)

## Overview

A **Use Azevedo** é uma marca brasileira de moda feminina mid e plus size (grade real `44` a `56` e `G1` a `G3`) orientada por modelagem exclusiva, alfaiataria contemporânea e caimento impecável. A direção visual segue a estética **Quiet Luxury Editorial**: superfícies quentes de linho e marfim, tipografia serifada de revista de moda combinada a uma sans-serif técnica ultra-legível, verde-floresta profundo como âncora cromática e ouro-bronze cirúrgico nos detalhes.

A fotografia da peça no corpo é sempre a protagonista absoluta. A interface existe para emoldurar o tecido, dar segurança na escolha do tamanho (tabela de medidas em `cm` e provador virtual) e conduzir à sacola e ao checkout sem ruído visual, sem sombras artificiais pesadas e sem clichês genéricos.

## Colors

Toda a paleta oficial é expressa em espaço perceptual `oklch()`, preservando fielmente a assinatura Verde Floresta, Marfim e Bronze da marca com contraste auditado para **WCAG 2.2 AA**:

- **Marca e Ação Principal:**
  - `primary` (`oklch(31.4% 0.065 157.8)`, origem `#0B3B24`): verde-floresta profundo usado no CTA primário, cabeçalhos institucionais e seleção ativa de tamanho. Garante contraste **11.90:1** contra `on-primary` e `surface`.
  - `primary-hover` (`oklch(34.9% 0.068 158.9)`, origem `#12452D`): estado `hover`/`active` de ações primárias e superfícies verdes secundárias (contraste **10.35:1** contra `on-primary`).
  - `on-primary` (`oklch(98.0% 0.005 78.3)`): texto e ícones sobre `primary` e `primary-hover`.
- **Planos e Superfícies Quentes (Zero Branco Puro `#FFFFFF` de Fundo Geral):**
  - `surface` (`oklch(98.0% 0.005 78.3)`, origem `#FAF8F5`): fundo canvas principal da loja, modais e campos `input-field`.
  - `surface-subtle` (`oklch(95.6% 0.011 84.6)`, origem `#F4F0E8`): marfim editorial para alternância de seções, rodapé, *drawers* secundários, cabeçalhos de tabela e `button-secondary`.
  - `on-surface` (`oklch(24.0% 0.026 160.3)`, origem `#14231B`): tinta principal quase-preta botânica para títulos, preços e leitura longa (**15.40:1** sobre `surface` e **14.37:1** sobre `surface-subtle`).
  - `on-surface-muted` (`oklch(52.0% 0.027 161.0)`, origem `#5C6E64`): texto de apoio, legendas de medidas, prazos de frete e metadados (**5.12:1** sobre `surface` e **4.77:1** sobre `surface-subtle`, cumprindo `>= 4.5:1`).
- **Acento Cirúrgico, Linhas e Estados:**
  - `accent` (`oklch(60.0% 0.088 82.6)`, origem `#9A7B3E`): ouro-bronze editorial (**3.75:1** sobre `surface`). Deve ser aplicado apenas em filetes decorativos, ícones não-textuais, bordas de destaque, indicadores `>= 18pt` ou sobre fundo escuro `primary` — **nunca** em texto corrido pequeno sobre fundo claro.
  - `accent-subtle` (`oklch(92.7% 0.025 83.4)`, origem `#EFE6D5`): superfície suave para selos de curadoria (`editorial-badge`, "Sob Encomenda", "Modelagem Exclusiva") sempre combinada com texto `on-surface`.
  - `hairline` (`oklch(88.5% 0.014 84.0)`): linhas divisórias de `1px` entre planos, bordas de cards e contornos de campos em repouso.
  - `focus-ring` (`oklch(34.9% 0.068 158.9)`): anel de foco visível de `2px` com `outline-offset: 2px` em navegação por teclado (WCAG 2.4.7 e 2.4.11).
  - `error` (`oklch(46.8% 0.152 24.9)`) e `on-error` (`oklch(98.0% 0.005 78.3)`): feedback semântico de validação de formulário, estoque insuficiente e `error-banner` (**7.03:1** sobre `surface`).

## Typography

O sistema tipográfico equilibra autoridade editorial de moda e clareza transacional:

- **Títulos Editoriais (`Playfair Display`):**
  - `display` (`44px`, peso `600`, entrelinha `1.12`, tracking `-0.02em`): chamadas principais de coleção no Hero desktop.
  - `h1` (`36px`, peso `600`, entrelinha `1.18`, tracking `-0.015em`): nome da peça na PDP (`/produto/[slug]`) e título de páginas principais.
  - `h2` (`28px`, peso `600`, entrelinha `1.24`, tracking `-0.01em`): cabeçalhos de seção da vitrine ("Novidades", "Alfaiataria", "Destaques").
- **Interface, Corpo e Comércio (`Geist`):**
  - `h3` (`20px`, peso `600`, entrelinha `1.35`): subtítulos de painéis de checkout, drawers (`CartDrawer`) e seções do Admin.
  - `body` (`16px`, peso `400`, entrelinha `1.6`): descrição de caimento/tecido e campos de entrada (mantém `>= 16px` em inputs mobile para impedir auto-zoom intrusivo no iOS).
  - `body-sm` (`14px`, peso `400`, entrelinha `1.5`): especificações técnicas, opções de frete (`PAC`, `SEDEX`, `Motoboy`, `Retirada`) e linhas de tabela administrativa.
  - `caption` (`12px`, peso `500`, entrelinha `1.4`, tracking `0.06em`, caixa alta opcional): *eyebrows* editoriais, rótulos de disponibilidade e tags de categoria.
- **Dados Tabulares e Códigos (`Geist Mono`):**
  - `mono` (`14px`, peso `500`, entrelinha `1.45`, `font-variant-numeric: tabular-nums`): SKUs (`UA-...`), valores monetários alinhados em resumos de pedido, CEPs, códigos de rastreio e chaves PIX Copia-e-Cola.

## Layout

A composição espacial adota base de **8 px** com meio-passo cirúrgico de **4 px**:

- **Escala de Espaçamento:** `2xs` (`4px`), `xs` (`8px`), `sm` (`12px`), `md` (`16px`), `lg` (`24px`), `xl` (`32px`), `2xl` (`48px`), `3xl` (`64px`) e `4xl` (`96px`).
- **Grelha e Contentores:** largura máxima de vitrine `1280px` (`max-w-7xl`) com *gutters* laterais de `md` (`16px`) no mobile (`390x844`) e `xl` (`32px`) no desktop (`1440x900`).
- **Ritmo Editorial Assimétrico:** vitrines combinam fotografia vertical dominante (`aspect-[3/4]`) com respiro generoso (`3xl` a `4xl` entre seções). No catálogo, 2 colunas no mobile (`gap: 12px`) e 3 a 4 colunas no desktop (`gap: 24px`).
- **Zonas Seguras contra Barras Fixas (WCAG 2.4.11):** páginas públicas devem reservar `padding-bottom` compatível com `MobileTabBar` e `MobileStickyCartBar`, além de `scroll-margin-top` e `scroll-margin-bottom` (`>= 88px`) em âncoras e campos focáveis (como `#size-selector` e inputs do checkout) para que o elemento em foco nunca fique encoberto.

## Elevation & Depth

A hierarquia de profundidade prioriza **arquitetura tonal de papel e tecido**, não sombras plásticas:

- **Plano 0 (`surface`):** fundo base contínuo da página.
- **Plano 1 (`surface-subtle` + `hairline`):** cartões de resumo de pedido, blocos de provador/medidas e seções destacadas usam transição de tom para marfim `surface-subtle` delimitada por filete `1px solid` em `hairline`, sem `box-shadow`.
- **Plano 2 (Barras Sticky):** `Topbar`, `MobileTabBar` e `MobileStickyCartBar` usam `surface` opaco (ou translúcido `>= 94%` com `backdrop-blur-md`) separado por `1px solid` `hairline`.
- **Plano 3 (Camadas Modais e Drawers):** apenas elementos sobrepostos ao fluxo (`CartDrawer`, `SearchModal`, `MobileNavDrawer`, `FitFinderModal`, `GlobalSizeGuideModal`) recebem sombra suave direcional (`0 20px 40px -15px oklch(24% 0.02 160 / 0.18)`) acompanhada de *scrim* escuro translúcido.

## Shapes

A geometria reflete o corte preciso de alfaiataria — firme, limpa e sem arredondamentos infantis:

- `none` (`0px`): imagens editoriais sangradas (*full-bleed*) no Hero.
- `sm` (`4px`): raio padrão de alfaiataria para `button-primary`, `button-secondary`, `product-card`, `input-field` e seletores retangulares de tamanho (`44`–`56`, `G1`–`G3`).
- `md` (`8px`): cartões de resumo de checkout, alertas `error-banner` e containers internos de modais.
- `lg` (`12px`): janelas de diálogo centralizadas no desktop e *bottom sheets* no mobile.
- `full` (`9999px`): reservado estritamente para *swatches* de cor da variante, círculos de *Stories* (`STORY_CIRCLE`) e pílulas `editorial-badge`.

## Components

Todos os componentes interativos devem implementar estados explícitos (`default`, `hover`, `focus-visible`, `active`, `disabled` e, quando aplicável, `loading`/`error`):

- **Botões (`button-primary` e `button-secondary`):** altura mínima de `48px` em CTAs principais ("Adicionar à Sacola", "Finalizar Pedido") e alvo de toque mínimo de `44x44px` no mobile (nunca inferior ao piso `24x24px` da WCAG 2.5.8). Foco via teclado exibe `focus-ring` de `2px` com offset de `2px`. Apenas **1 CTA primário (`button-primary`)** por dobra visual.
- **Cartão de Produto (`product-card`):** moldura `aspect-[3/4]` obrigatória na imagem para eliminar *Cumulative Layout Shift* (`CLS = 0`), *swatches* de cor em `rounded.full` com `aria-label` do nome da cor, nome da peça em `body` (`on-surface`), preço à vista em destaque e parcelamento discreto em `body-sm` (`on-surface-muted`).
- **Seletor de Variantes (Cor & Tamanho Inclusivo):** botões de tamanho exibem claramente disponibilidade (`READY_TO_SHIP`, `MADE_TO_ORDER` com prazo em dias ou esgotado com traço diagonal sutil e `aria-disabled`), sem esconder a grade plus size.
- **Campos de Formulário (`input-field`):** fundo `surface`, borda `1px` `hairline` (`focus-ring` no foco, `error` na falha com mensagem textual vinculada por `aria-describedby`), `fontSize >= 16px`, `autocomplete` apropriado e colagem (`paste`) sempre liberada para CPF, CEP, telefone, e-mail e cupom.
- **Selos e Alertas (`editorial-badge` e `error-banner`):** `editorial-badge` usa `accent-subtle` + `on-surface` em `caption` para comunicar produção sob encomenda ou destaque de caimento; `error-banner` usa `error` + `on-error` com `role="alert"` para falhas críticas de checkout ou estoque.

## Do's and Don'ts

### Protocolo Anti-"AI Slop"
- **DO:** Usar exclusivamente o par `Playfair Display` + `Geist` (+ `Geist Mono` para dados tabulares) sobre os planos quentes `surface` e `surface-subtle`.
- **DON'T:** Introduzir `Inter`, `Roboto`, `Arial`, gradientes roxos/índigo/neon, fundos `#FFFFFF` chapados com cards cheios de `shadow-md`, ou seções genéricas de "3 colunas simétricas com ícones em círculos coloridos".
- **DO:** Manter a imagem LCP do Hero e da PDP visível imediatamente no HTML inicial (`opacity: 1`), limitando animações a transições discretas de *drawer*/modal que respeitem `@media (prefers-reduced-motion: reduce)`.
- **DON'T:** Aplicar *fade-in-up* genérico em cascata nos cards de produto ou iniciar títulos/imagens LCP com `opacity: 0`.

### Acessibilidade WCAG 2.2 AA e Performance Real
- **DO (WCAG 2.4.11 — Foco Não Obscurecido):** Garantir que nenhum elemento focado via `Tab` fique escondido atrás de `Topbar`, `MobileTabBar` ou `MobileStickyCartBar`.
- **DO (WCAG 2.5.7 — Movimentos de Arraste):** Oferecer botões clicáveis/teclado equivalentes para qualquer interação de arraste (como o enquadramento *drag-to-pan* de banners no Admin).
- **DO (WCAG 2.5.8 — Tamanho de Alvo):** Garantir área clicável mínima de `24x24 CSS px` (preferencialmente `44x44px` em mobile) com espaçamento seguro em *swatches* de cor, botões de fechar modal e controles de quantidade na sacola.
- **DO (WCAG 3.3.7 & 3.3.8 — Checkout e Autenticação Sem Atrito):** Preencher endereço automaticamente via CEP sem exigir redigitação redundante e jamais bloquear gerenciadores de senha ou colagem (`Ctrl+V`) em login admin, CPF, CEP ou cupom.
- **DON'T:** Usar `accent` (`oklch(60.0% 0.088 82.6)`) para texto corrido abaixo de `18pt` sobre fundos claros (`surface` ou `surface-subtle`), pois seu contraste (`3.75:1`) é válido apenas para elementos gráficos de UI e tipografia de grande porte.
