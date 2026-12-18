---
name: sprint-verify-web
description: >-
  Executa o protocolo determinístico de verificação de fatias verticais e sprints
  no repositório use-azevedo-web (typecheck, lint, build, contrato DESIGN.md,
  testes Vitest/Playwright, auditoria ao vivo no /browser desktop e mobile para
  WCAG 2.2 AA e Core Web Vitals, e revisão adversarial) antes de marcar qualquer
  item como [VERIFIED] em tasks.md. Use sempre ao concluir uma tarefa ou sprint.
---

# Skill: Verificação Determinística de Fatia e Sprint (`sprint-verify-web`)

Nenhuma tarefa em `tasks.md` pode transitar de `[IN_PROGRESS]` para `[VERIFIED]` apenas com base em inspeção estática de código. Execute estes **5 portões sequenciais** e registre a evidência objetiva de cada um.

---

## Portão 1 — Verificação Estática, Build e Contrato Visual

1. **Typecheck estrito:**
   ```powershell
   npx tsc --noEmit
   ```
   *Critério:* código de saída `0` (zero erros de tipo).
2. **Linter ESLint 9:**
   ```powershell
   npm run lint
   ```
   *Critério:* zero erros e zero novos warnings.
3. **Validação do `DESIGN.md` (sempre que `DESIGN.md` ou tokens em `globals.css` forem tocados):**
   ```powershell
   npx -y @google/design.md lint DESIGN.md
   ```
   *Critério:* zero erros e zero warnings (`missing-primary`, `broken-ref`, `section-order`, `orphaned-tokens`, contraste).
4. **Build completo de produção (Turbopack / Next.js 16.3.4):**
   ```powershell
   npm run build
   ```
   *Critério:* compilação e geração de rotas concluídas sem falha.

---

## Portão 2 — Suítes Automatizadas e Integridade de Asserções

*(Obrigatório em todas as fatias a partir da instalação da Sprint 0 S0.1.)*

1. **Auditoria anti-adulteração de testes:**
   ```powershell
   git diff -- "**/*.test.*" "**/*.spec.*"
   ```
   *Critério:* nenhuma asserção pré-existente foi apagada, comentada (`it.skip` / `test.skip`) ou afrouxada para mascarar regressão.
2. **Testes unitários, domínio, Server Actions e Webhooks (Vitest):**
   ```powershell
   npm test
   ```
3. **Testes E2E e acessibilidade automatizada (Playwright + `@axe-core/playwright`):**
   ```powershell
   npm run test:e2e
   ```

---

## Portão 3 — Validação Real ao Vivo no Navegador (`/browser`)

Obrigatório para qualquer alteração em `.tsx`, `.css`, layouts, rotas ou fluxos visuais. Inicie o servidor local (`npm run dev`, se não estiver ativo) e delegue ao subagente `a11y-perf-auditor` (ou `browser`) a verificação nos **dois viewports canônicos**:

- **Desktop:** `1440x900`
- **Mobile:** `390x844`

### Checklist de Aceite no `/browser`
1. **Saúde de Execução:** zero erros no console (`console.error`), zero `pageerror` / falhas de hidratação React 19 e zero requisições `4xx`/`5xx` inesperadas.
2. **Estabilidade Espacial:** zero overflow horizontal (`document.documentElement.scrollWidth <= window.innerWidth`) em ambos os viewports e `CLS <= 0.1` ao carregar imagens de produtos/banners.
3. **Performance Percebida:** elemento LCP (Hero ou foto principal da PDP) renderizado sem `opacity: 0` inicial (`LCP <= 2.5s`) e interações responsivas (`INP <= 200ms`).
4. **Acessibilidade WCAG 2.2 AA ao Vivo:**
   - **2.4.11 (Foco Não Obscurecido):** navegar com `Tab` / `Shift+Tab` confirmando que `Topbar`, `MobileTabBar` e `MobileStickyCartBar` não encobrem o elemento focado.
   - **2.5.7 (Alternativa a Arraste):** confirmar controles por clique/teclado sempre que houver gesto de arraste (ex.: editor de enquadramento de Hero no Admin).
   - **2.5.8 (Tamanho de Alvo):** botões, *swatches* de cor e grade de tamanhos (`44`–`56`, `G1`–`G3`) com área `>= 24x24 CSS px` (`>= 44x44px` recomendado em mobile).
   - **3.3.7 & 3.3.8 (Sem Atrito):** autopreenchimento de CEP funcional e colagem (`paste`) liberada em todos os inputs (CPF, CEP, cupom, login).
   - **Zoom 200%:** sem truncamento destrutivo ou sobreposição de texto/CTAs.

---

## Portão 4 — Revisão Independente e Hostil

Para mudanças em fluxos críticos (Checkout, Webhook InfinitePay, Upload/Admin, refatoração de monolitos):

1. Invoque `architecture-guardian` (modelo Carbon) se houve alteração em Server Actions, API Routes, Prisma ou fronteiras de módulos.
2. Invoque `adversarial-verifier` (modelo Carbon) passando o `git diff` da fatia para caçar *race conditions*, regressões silenciosas e casos-limite.
3. Corrija qualquer bloqueador apontado e reexecute os portões afetados (respeitando o *circuit breaker* de 3 a 5 tentativas máximas no mesmo erro).

---

## Portão 5 — Consenso e Registro em `tasks.md`

Somente após os Portões 1 a 4 passarem sem ressalvas:
1. Atualize o item correspondente em `tasks.md` de `[IN_PROGRESS]` para `[VERIFIED]`.
2. Anexe em 1 linha concisa a evidência da verificação (comandos aprovados + viewports validados).
