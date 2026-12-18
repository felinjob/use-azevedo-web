---
name: Use Azevedo Editorial Design System
colors:
  primary: "oklch(31.4% 0.065 157.8)"
  primary-hover: "oklch(34.9% 0.068 158.9)"
  primary-deep: "oklch(22.5% 0.048 158.2)"
  on-primary: "oklch(98.0% 0.005 78.3)"
  surface: "oklch(98.0% 0.005 78.3)"
  surface-subtle: "oklch(95.6% 0.011 84.6)"
  surface-editorial: "oklch(94.6% 0.013 84.4)"
  on-surface: "oklch(24.0% 0.026 160.3)"
  on-surface-muted: "oklch(50.0% 0.027 161.0)"
  accent: "oklch(60.0% 0.088 82.6)"
  accent-on-dark: "oklch(72.0% 0.088 82.6)"
  accent-subtle: "oklch(92.7% 0.025 83.4)"
  hairline: "oklch(88.5% 0.014 84.0)"
  focus-ring: "oklch(34.9% 0.068 158.9)"
  focus-ring-inverse: "oklch(92.7% 0.025 83.4)"
  error: "oklch(46.8% 0.152 24.9)"
  on-error: "oklch(98.0% 0.005 78.3)"
typography:
  display-editorial:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: 56px
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: -0.025em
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
  card-title:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.28
    letterSpacing: -0.005em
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
  hero-editorial-band:
    backgroundColor: "{colors.primary-deep}"
    textColor: "{colors.on-primary}"
    typography: "{typography.display-editorial}"
    rounded: "{rounded.none}"
    padding: "{spacing.2xl}"
  hero-index-pill:
    backgroundColor: "{colors.primary-deep}"
    textColor: "{colors.accent-on-dark}"
    typography: "{typography.mono}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
  editorial-story-block:
    backgroundColor: "{colors.surface-editorial}"
    textColor: "{colors.on-surface}"
    typography: "{typography.h2}"
    rounded: "{rounded.sm}"
    padding: "{spacing.2xl}"
  size-pill-rail:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
    height: 44px
  product-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.card-title}"
    rounded: "{rounded.sm}"
  product-meta:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.body-sm}"
    padding: "{spacing.2xs}"
  pdp-atelier-panel:
    backgroundColor: "{colors.surface-subtle}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: "{spacing.lg}"
  accordion-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
    padding: "{spacing.md}"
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
  focus-indicator-inverse:
    backgroundColor: "{colors.focus-ring-inverse}"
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

A **Use Azevedo** é uma marca brasileira de moda feminina mid e plus size (grade real `44` a `56` e `G1` a `G3`) nascida no Rio de Janeiro e orientada por modelagem autoral, alfaiataria contemporânea e caimento que respeita curvas sem apertar. A direção visual evolui na **Sprint 5** para uma estética de **Revista Editorial & Ateliê Caloroso (*Quiet Luxury Contemporâneo*)**: superfícies quentes de linho e marfim, tipografia serifada de presença editorial combinada a uma sans-serif técnica e dados numéricos tabulares, verde-floresta profundo como âncora cromática e ouro-bronze cirúrgico nos filetes e índices.

A fotografia da mulher real vestindo a peça é sempre a protagonista absoluta — jamais sufocada por botões centralizados sobre o corpo, grades monótonas idênticas ou faixas utilitárias genéricas. A interface emoldura o tecido com ritmo assimétrico de revista, integra o guia de medidas e caimento com naturalidade de ateliê e conduz à sacola e ao checkout com serenidade, precisão e conformidade rigorosa **WCAG 2.2 AA**.

## Colors

Toda a paleta oficial é expressa em espaço perceptual `oklch()`, preservando a assinatura **Verde Floresta, Marfim Quente e Ouro Bronze** com contraste matematicamente auditado em sRGB linear para **WCAG 2.2 AA**:

- **Marca e Ação Principal:**
  - `primary` (`oklch(31.4% 0.065 157.8)`, origem `#0B3B24`): verde-floresta profundo usado no CTA primário, cabeçalho, rodapé institucional e seleção ativa de tamanho (**11.90:1** contra `on-primary` e `surface`, **10.8:1** sobre `surface-editorial`).
  - `primary-hover` (`oklch(34.9% 0.068 158.9)`, origem `#12452D`): estado `hover`/`active` de ações primárias e superfícies verdes secundárias (**10.35:1** contra `on-primary`).
  - `primary-deep` (`oklch(22.5% 0.048 158.2)`): verde-floresta noturno profundo usado exclusivamente no *scrim* inferior de legibilidade do Hero editorial (`hero-editorial-band`), no backdrop de controles sobre fotografia (`hero-index-pill`) e em *scrims* modais (**15.91:1** contra `on-primary`).
  - `on-primary` (`oklch(98.0% 0.005 78.3)`): texto e ícones sobre `primary`, `primary-hover` e `primary-deep` (evitar modificadores `/opacity` que derrubem contraste abaixo de `4.5:1`).
- **Planos e Superfícies Quentes (Zero Branco Puro `#FFFFFF` de Fundo Geral):**
  - `surface` (`oklch(98.0% 0.005 78.3)`, origem `#FAF8F5`): fundo canvas principal da loja, modais, `CartDrawer` e campos `input-field`.
  - `surface-subtle` (`oklch(95.6% 0.011 84.6)`, origem `#F4F0E8`): marfim editorial para alternância de seções, capítulos de categoria, trilho de numeração (`size-pill-rail`), painel de caimento da PDP (`pdp-atelier-panel`) e `button-secondary`.
  - `surface-editorial` (`oklch(94.6% 0.013 84.4)`): linho quente mais encorpado reservado para o bloco de manifesto/curadoria mid & plus size (`editorial-story-block`).
  - `on-surface` (`oklch(24.0% 0.026 160.3)`, origem `#14231B`): tinta principal quase-preta botânica para títulos, nomes de peça, preços e leitura longa (**15.40:1** sobre `surface`, **14.37:1** sobre `surface-subtle` e **14.0:1** sobre `surface-editorial`).
  - `on-surface-muted` (`oklch(50.0% 0.027 161.0)`): texto de apoio, legendas de medidas, parcelamento, prazos de frete e metadados com margem robusta (**5.58:1** sobre `surface`, **5.20:1** sobre `surface-subtle` e **5.05:1** sobre `surface-editorial`, cumprindo `>= 4.5:1` sem usar `/opacity` translúcido).
- **Acento Cirúrgico, Linhas e Estados:**
  - `accent` (`oklch(60.0% 0.088 82.6)`, origem `#9A7B3E`): ouro-bronze editorial (**3.75:1** sobre `surface`, **3.50:1** sobre `surface-subtle`, **3.39:1** sobre `surface-editorial`, **3.17:1** sobre `primary`, **4.24:1** sobre `primary-deep`). Restrito **exclusivamente** a filetes decorativos (`accent-rule`), ícones não-textuais, bordas de destaque ou tipografia `>= 18pt` — **proibido** em qualquer texto `< 18pt`, inclusive sobre fundos escuros.
  - `accent-on-dark` (`oklch(72.0% 0.088 82.6)`): ouro-bronze luminoso calibrado para rótulos e índices numéricos `mono 14px` sobre superfícies escuras (`hero-index-pill`, `Footer` institucional), atingindo **5.05:1** sobre `primary` e **6.76:1** sobre `primary-deep`.
  - `accent-subtle` (`oklch(92.7% 0.025 83.4)`, origem `#EFE6D5`): superfície suave para selos de curadoria (`editorial-badge`, "Sob Encomenda", "Modelagem Exclusiva") sempre combinada com texto `on-surface`.
  - `hairline` (`oklch(88.5% 0.014 84.0)`): linhas divisórias de `1px` entre planos, bordas de cards, acordeões limpos da PDP (`accordion-row`) e contornos de campos em repouso.
  - `focus-ring` (`oklch(34.9% 0.068 158.9)`): anel de foco visível de `2px` com `outline-offset: 2px` em controles sobre superfícies claras (`surface`, `surface-subtle`, `surface-editorial`).
  - `focus-ring-inverse` (`oklch(92.7% 0.025 83.4)`): anel de foco visível de `2px` com `outline-offset: 2px` obrigatório para links, ícones e botões sobre superfícies escuras (`primary` **10.16:1**, `primary-deep` **13.59:1**). Sobre fotografias no Hero, combinar obrigatoriamente com backdrop `primary-deep/90` ou halo duplo (`shadow-[0_0_0_4px_var(--color-primary-deep)]`) para manter contraste `>= 3:1` contra áreas claras da foto (WCAG 2.4.7 & 1.4.11).
  - `error` (`oklch(46.8% 0.152 24.9)`) e `on-error` (`oklch(98.0% 0.005 78.3)`): feedback semântico de validação de formulário, estoque insuficiente e `error-banner` (**7.03:1** sobre `surface`).

## Typography

O sistema tipográfico estabelece contraste editorial de revista entre a serifa clássica (`Playfair Display`), a interface contemporânea (`Geist`) e a precisão métrica (`Geist Mono`):

- **Títulos Editoriais e Catálogo (`Playfair Display`):**
  - `display-editorial` (`56px`, peso `600`, entrelinha `1.06`, tracking `-0.025em`): manchete de capa no Hero desktop e frases-manifesto de coleção (escala fluida `clamp(2.25rem, 4.5vw, 3.5rem)`).
  - `display` (`44px`, peso `600`, entrelinha `1.12`, tracking `-0.02em`): chamadas editoriais secundárias e abertura de vitrine.
  - `h1` (`36px`, peso `600`, entrelinha `1.18`, tracking `-0.015em`): nome da peça na PDP (`/produto/[slug]`) e título principal da Home/curadoria filtrada (garantir exatamente 1 `<h1>` por página).
  - `h2` (`28px`, peso `600`, entrelinha `1.24`, tracking `-0.01em`): cabeçalhos de seção da vitrine alinhados à esquerda com linha editorial ("Novidades da Estação", "Curadoria em Destaque", "Ateliê 44–56+").
  - `card-title` (`18px` desktop / `15px` fluido `< 640px`, peso `400`, entrelinha `1.28`, tracking `-0.005em`): nome da peça em `ProductCard` com `line-clamp-2` para preservar o substantivo da peça sem amputar títulos em cards de `171px` no mobile.
- **Interface, Corpo e Comércio (`Geist`):**
  - `h3` (`20px`, peso `600`, entrelinha `1.35`): subtítulos de painéis de checkout, `CartDrawer`, `pdp-atelier-panel` e seções do Admin.
  - `body` (`16px`, peso `400`, entrelinha `1.6`): narrativa de caimento/tecido, itens de `accordion-row` e campos/selects mobile (`text-base` `>= 16px` inclusive no `MobileStickyCartBar` para impedir auto-zoom no Safari iOS).
  - `body-sm` (`14px`, peso `400`, entrelinha `1.5`): especificações técnicas, opções de frete (`PAC`, `SEDEX`, `Motoboy`, `Retirada`), parcelamento e linhas de tabela administrativa.
  - `caption` (`12px`, peso `500`, entrelinha `1.4`, tracking `0.06em`, caixa alta opcional): *eyebrows* editoriais, rótulos de disponibilidade discreta e tags de categoria.
- **Dados Tabulares, Índices e Códigos (`Geist Mono`):**
  - `mono` (`14px`, peso `500`, entrelinha `1.45`, `font-variant-numeric: tabular-nums`): preços alinhados, contadores editoriais (`01 / 04` em `on-primary` ou `accent-on-dark` sobre `primary-deep` e `primary` sobre `surface-editorial`), medidas em `cm` da grade `44`–`56` / `G1`–`G3`, SKUs (`UA-...`), CEPs e chaves PIX.

## Layout

A composição espacial abandona a simetria repetitiva de template em favor de **ritmo editorial assimétrico**, ancorado em base de **8 px** com meio-passo cirúrgico de **4 px**:

- **Escala de Espaçamento:** `2xs` (`4px`), `xs` (`8px`), `sm` (`12px`), `md` (`16px`), `lg` (`24px`), `xl` (`32px`), `2xl` (`48px`), `3xl` (`64px`) e `4xl` (`96px`).
- **Grelha e Contentores:** largura máxima de vitrine `1280px` (`max-w-7xl`) com *gutters* laterais de `md` (`16px`) no mobile (`390x844`) e `xl` (`32px`) no desktop (`1440x900`).
- **Coreografia Editorial da Home (`/`):**
  1. **Hero de Capa (`hero-editorial-band` & `hero-index-pill`):** imagem protagonista com proporção respeitosa no mobile (`aspect-[4/5] sm:aspect-auto sm:h-[72vh] md:h-[80vh]`, honrando `fit === 'contain'` sem decepar arte tipográfica). **Nunca** estampar CTA no centro sobre a modelo. Em modo **arte limpa** (`!hasText && !framing.showButton`), não aplicar *scrim* inferior nem texto extra — exibir apenas um controle compacto `bg-primary-deep/90` no canto inferior direito (`01 / N` + setas `>= 44x44px`). Quando houver `hasText || framing.showButton`, ancorar no canto inferior esquerdo sobre *scrim* gradual `primary-deep/95 -> primary-deep/75 -> transparent`. Garantir exatamente 1 `<h1>` na página (`idx === 0 && slide.title` ou cabeçalho principal da vitrine).
  2. **Capítulos de Categoria + Trilho Horizontal de Numeração (`size-pill-rail`):** substituir círculos estilo Instagram Stories por **capítulos editoriais retangulares compactos** (`rounded-sm` com miniatura limpa em `surface-subtle` + `hairline`, sem `border-white` nem `shadow-sm`). Integrar a grade inclusiva `44`–`56` / `G1`–`G3` em um **trilho horizontal de linha única no mobile** (`flex-nowrap overflow-x-auto snap-x md:flex-wrap`, eliminando a pirâmide órfã `7 + 3`) com alvos `min-w-[44px] min-h-[44px]` (`rounded-sm`).
  3. **Vitrine de Coleção com Cabeçalho Assimétrico:** título à esquerda + ordenação/contagem à direita sobre filete `hairline`. Grade de 2 colunas no mobile (`gap-x: 16px`, `gap-y: 28px`, `padding: 0` nos cards para preservar `171px` úteis), 3 colunas em tablet e 4 colunas no desktop (`gap-x: 24px`, `gap-y: 40px`).
  4. **Destaques em Composição Assimétrica (Zero Coluna Órfã):** malha adaptativa `lg:grid-cols-12` (peça âncora + satélites sem lacunas vazias quando houver 3 peças) sobre `surface-subtle`, com CTA em `button-primary`.
  5. **Manifesto & Diferenciais do Ateliê (`editorial-story-block`):** bloco assimétrico `5 / 7` em `surface-editorial` (narrativa autoral `44`–`56+` RJ à esquerda; 4 pilares de serviço numerados `01`–`04` em `mono` com tinta `primary` separados por filetes `1px` `hairline` à direita), eliminando completamente as 4 colunas simétricas de ícones em círculos sobre `#FFFFFF`.
- **Arquitetura Editorial da PDP (`/produto/[slug]`):**
  - **Dobra Superior (`lg:grid-cols-12`, `gap-10 lg:gap-14`):** **7 colunas** para a galeria editorial (`aspect-[3/4]`, contador `01 / N`, navegação acessível e miniaturas limpas) e **5 colunas** para o **painel compacto de decisão** (`lg:sticky lg:top-28 self-start`: categoria, `h1`, preço, cores, `#size-selector`, atalho integrado de Consultor de Caimento & Tabela em cm, nota limpa de disponibilidade e CTAs — mantendo altura menor que a galeria para o *sticky* deslizar com naturalidade).
  - **Banda Editorial de Caimento & Dúvidas (abaixo da dobra superior):** separada por `1px` `hairline` em `lg:grid-cols-12` (`lg:col-span-7` para descrição, composição sensorial e comportamento no corpo em `pdp-atelier-panel`; `lg:col-span-5` para `ProductFAQ` em `accordion-row` e garantias de entrega/troca).
  - Seção `"Complete o Seu Closet"` sobre `surface-subtle` com cabeçalho editorial à esquerda e link `"Ver Coleção Completa"` à direita.
- **Zonas Seguras contra Barras Fixas (WCAG 2.4.11):** páginas públicas reservam `padding-bottom` compatível com `MobileTabBar` e `MobileStickyCartBar`, além de `scroll-margin-top` e `scroll-margin-bottom` (`>= 88px` na Home/Footer e `scroll-mb-44` na PDP) em âncoras e focáveis.

## Elevation & Depth

A hierarquia de profundidade prioriza **arquitetura tonal de papel e tecido**, sem sombras pesadas ou fundos `#FFFFFF`:

- **Plano 0 (`surface`):** fundo base contínuo da página e dos cards de produto.
- **Plano 1 (`surface-subtle` / `surface-editorial` + `hairline`):** faixas de alternância da Home, `editorial-story-block`, `pdp-atelier-panel`, cartões de resumo do checkout e seletores usam degrau tonal quente delimitado por filete `1px solid` em `hairline`, sem `box-shadow`.
- **Plano 2 (Barras Sticky):** `Header`, `Topbar`, `MobileTabBar` e `MobileStickyCartBar` usam superfície sólida ou translúcida `>= 94%` com `backdrop-blur-md` separada por `1px solid` `hairline` (ou `primary-hover` no `Header` escuro), sem `shadow-[0_-4px_12px_rgba(...)]`.
- **Plano 3 (Camadas Modais, Dropdowns e Drawers):** apenas elementos sobrepostos ao fluxo (`CartDrawer`, dropdown do `Header`, `SearchModal`, `MobileNavDrawer`, `FitFinderModal`, `GlobalSizeGuideModal`) recebem sombra suave direcional (`0 20px 40px -15px oklch(24% 0.02 160 / 0.16)`) acompanhada de *scrim* translúcido em `primary-deep`.

## Shapes

A geometria reflete o corte preciso de alfaiataria — firme, limpa e sem arredondamentos infantis:

- `none` (`0px`): fotografias editoriais sangradas (*full-bleed*) no `hero-editorial-band`.
- `sm` (`4px`): raio padrão de alfaiataria para `button-primary`, `button-secondary`, capítulos de categoria, `product-card`, `size-pill-rail`, `hero-index-pill`, `pdp-atelier-panel`, `input-field` e seletores retangulares de tamanho (`44`–`56`, `G1`–`G3`).
- `md` (`8px`): cartões de resumo de checkout, painel dropdown de navegação, alertas `error-banner` e containers internos de modais.
- `lg` (`12px`): janelas de diálogo centralizadas no desktop e *bottom sheets* no mobile.
- `full` (`9999px`): reservado estritamente para *swatches* de cor da variante e pílulas `editorial-badge`.

## Components

Todos os componentes interativos implementam estados explícitos (`default`, `hover`, `focus-visible`, `active`, `disabled` e, quando aplicável, `loading`/`error`), com transições discretas (`180ms–320ms cubic-bezier(0.22, 1, 0.36, 1)`) anuladas sob `prefers-reduced-motion: reduce`:

- **Botões (`button-primary` e `button-secondary`):** altura mínima de `48px` em CTAs principais ("Adicionar à Sacola", "Finalizar Compra") e alvo mínimo de `44x44px` no mobile (nunca inferior ao piso `24x24px` da WCAG 2.5.8). Foco via teclado exibe `focus-ring` em fundos claros ou `focus-ring-inverse` em fundos escuros. Apenas **1 CTA primário (`button-primary`)** por dobra visual.
- **Cartão de Produto (`product-card`):** estruturado como `<article className="group relative flex flex-col">` com `<Link href="/produto/...">` limpo (**nunca** aninhar `<button>` dentro de `<a>`!). Moldura `aspect-[3/4]` (`CLS = 0`); troca de foto via cross-fade suave apenas na 2ª imagem sobreposta com `scale-[1.02]` desativado em `motion-reduce`; badges discretas no canto superior esquerdo; gaveta *Adicionar Rápido* (`ProductCardQuickAdd`) como irmã com `pointer-events-none group-hover:pointer-events-auto group-focus-within:pointer-events-auto` e botões `>= 32x32px`; nome da peça em `card-title` fluido (`15px` mobile / `18px` `sm:+`, `line-clamp-2`), preço tabular em `on-surface` e parcelamento em `product-meta`. Em `ProductCardColorSwatches`, exibir no máximo 4 *swatches* (`32x32px` mobile / `28x28px` desktop, `>= 24x24px` WCAG 2.5.8) + indicador `+N` em uma única linha limpa, com o nome da cor ativa em legenda dedicada logo abaixo (sem quebrar em 2 fileiras de bolinhas no card de `171px`).
- **Seletor de Variantes e Painel de Ateliê na PDP (`pdp-atelier-panel` & `accordion-row`):** preserva `#size-selector` com grade `div.flex-wrap` acessível (`READY_TO_SHIP`, `MADE_TO_ORDER` com prazo em dias, ou esgotado com traço diagonal sutil e `disabled`), integra Consultor de Caimento + Tabela de Medidas em cm em faixa de ateliê (`surface-subtle` + `hairline`), e renderiza `ProductFAQ` em linhas limpas de acordeão (`accordion-row`, `aria-expanded`, `1px` `hairline`, zero `bg-white`/`bg-gray-*`).
- **Navegação, Rodapé e Sacola (`Header`, `Topbar`, `Footer`, `CartDrawer`, `MobileStickyCartBar`):**
  - `Header`: zero hexadecimais hardcoded no dropdown (`surface`, `hairline`, `primary`), abertura acessível por clique/hover/teclado (`aria-expanded`, `focus-within`, `Escape`), alvos `>= 44x44px` e `focus-ring-inverse`.
  - `Topbar`: transição de avisos silenciada automaticamente via `useReducedMotion()`.
  - `CartDrawer` + `CartDrawerItem`: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, foco gerenciado na abertura e devolvido no `Escape`, 100% tokens `oklch()` (zero `bg-white`/`bg-gray-*`/`bg-green-50`), controles `-`/`+`/remover com alvo `>= 36x36px` (`min-w-9 min-h-9`) e `aria-label` explícito, preços em `tabular-nums`, barra de Frete Grátis tonal limpa e botão primário em `primary`.
  - `Footer`: hierarquia tipográfica serena sobre `primary`, texto em `on-primary` (sem `/70` translúcido), índices/destaques em `accent-on-dark`, divisórias sutis e `focus-ring-inverse` em todos os links/botões.
  - `MobileStickyCartBar`: `<select>` com `text-base sm:text-xs` (`>= 16px` no mobile contra auto-zoom iOS), alvos `min-h-[44px]`, zero `bg-gray-100` e zero sombra hardcoded.
- **Campos de Formulário (`input-field`), Selos (`editorial-badge`) e Alertas (`error-banner`):** fundo `surface`, borda `1px` `hairline` (`focus-ring` no foco, `error` na falha com `aria-describedby`), `fontSize >= 16px`, `autocomplete` apropriado e colagem (`paste`) sempre liberada.

## Do's and Don'ts

### Protocolo Anti-"AI Slop" e Direção Editorial
- **DO:** Usar exclusivamente `Playfair Display` + `Geist` + `Geist Mono` sobre os planos quentes `surface`, `surface-subtle` e `surface-editorial`, alternando seções assimétricas com cabeçalhos alinhados à esquerda e respiro de revista.
- **DON'T:** Introduzir `Inter`, `Roboto`, `Arial`, `bg-white`, `bg-gray-*`, `bg-green-50`, gradientes roxos/índigo/neon, sombras pesadas em cards, botões centralizados atravessando o corpo da modelo no Hero, círculos estilo Instagram Stories ou seções genéricas de "3 ou 4 colunas simétricas com ícones em círculos coloridos".
- **DO:** Manter a imagem LCP do Hero e a foto principal da PDP visíveis imediatamente no HTML inicial (`opacity: 1`), restringindo movimento a micro-transições que respeitem `@media (prefers-reduced-motion: reduce)` e `useReducedMotion()`.
- **DON'T:** Aninhar `<button>` dentro de `<Link>`/`<a>`, aplicar *fade-in-up* genérico em cascata nos cards de produto, iniciar títulos/imagens LCP com `opacity: 0`, ou usar `/opacity` sobre `on-surface-muted` e `on-primary`.

### Acessibilidade WCAG 2.2 AA e Performance Real
- **DO (WCAG 1.4.3 & 1.4.11 — Contraste e Foco Inverso):** Garantir texto `>= 4.5:1`, UI `>= 3:1`, `focus-ring` em superfícies claras, `focus-ring-inverse` em superfícies escuras (com backdrop `primary-deep/90` ou halo duplo sobre fotos) e `accent-on-dark` para rótulos/índices `mono` sobre fundos escuros.
- **DO (WCAG 2.4.11 — Foco Não Obscurecido):** Garantir que nenhum elemento focado via `Tab` fique escondido atrás de `Header`, `MobileTabBar` ou `MobileStickyCartBar` (`scroll-margin >= 88px`).
- **DO (WCAG 2.5.7 — Movimentos de Arraste):** Oferecer botões clicáveis/teclado equivalentes para qualquer interação de arraste.
- **DO (WCAG 2.5.8 — Tamanho de Alvo):** Garantir área clicável `>= 24x24 CSS px` no desktop e confortável (`>= 32–44px`) no mobile em *swatches* de cor, controles do Hero, seletores de tamanho, fechar modais e controles de quantidade (`-`/`+`/remover) na sacola.
- **DO (WCAG 3.3.7 & 3.3.8 — Checkout e Autenticação Sem Atrito):** Preencher endereço automaticamente via CEP sem redigitação redundante e jamais bloquear gerenciadores de senha ou colagem (`Ctrl+V`).
- **DON'T:** Usar `accent` (`oklch(60.0% 0.088 82.6)`) para **qualquer** texto abaixo de `18pt`, tanto sobre superfícies claras (`surface`, `surface-subtle`, `surface-editorial`) quanto sobre fundos escuros (`primary`, `primary-deep`) — usar `accent-on-dark` ou `on-primary` sobre fundos escuros e `primary` sobre fundos claros.
