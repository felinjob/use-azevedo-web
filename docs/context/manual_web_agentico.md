# Manual Agnóstico de Engenharia e Web Design Agêntico no Google Antigravity

Este manual estabelece uma arquitetura completa, agnóstica de stack e orientada à verificação para conceber, construir, testar e refatorar sítios web de qualquer complexidade no Google Antigravity. A abordagem combina seis camadas complementares:

1. Revelação progressiva de contexto (`AGENTS.md`, `.agents/rules/`, `.agents/skills/`).
2. Identidade visual determinística (`DESIGN.md` e protocolo anti-"AI slop").
3. Regras estritas de MVP e de servidores MCP.
4. Orquestração multi-agente isolada por Git worktrees (`/swarm`, `/teamwork`, `/boost` e subagentes personalizados).
5. Portões de segurança mecânicos (`.agents/hooks.json` em modo *fail-closed* e *Terminal Sandbox*).
6. Validação real no navegador (`/browser`) segundo as metas oficiais de Core Web Vitals e WCAG 2.2 AA.

A premissa central é que a fiabilidade de um sistema agêntico nasce de **engenharia de contexto e contrapressão mecânica (*backpressure*)**.

---

## 1. Arquitetura do Ambiente Agêntico e Estrutura Agnóstica de Projeto

Para projetos web robustos, utilize o modelo de **Projects** no Google Antigravity (em vez de *Workspace* único) com **New Worktree Mode** habilitado. Esse modo cria automaticamente *Git worktrees* independentes para cada conversa ou subagente paralelo, mantendo intacta a pasta de trabalho ativa.

A organização separa **zona quente (*hot head*)** (ficheiros de topo curtos e estáveis para cache) de **zona fria (*cold tail*)** (guias, scripts e auditorias carregados sob demanda):

| Caminho no Repositório | Primitiva Antigravity | Modo de Carregamento | Responsabilidade Única | Regra de Ouro / Limite |
| :--- | :--- | :--- | :--- | :--- |
| `AGENTS.md` (ou `GEMINI.md`) | Regra Raiz Global do Repo | Sempre ativo (`always_on`) | Mapa do projeto, comandos de build/teste, limites de segurança e ponteiros para documentos profundos | Manter **< 100 linhas**; nunca embutir tutoriais longos |
| `DESIGN.md` | Contrato Visual Aberto | Referenciado via `AGENTS.md` e lido antes de qualquer tarefa de UI | Design tokens em YAML + racional estético em 8 secções canónicas | Validar com `npx @google/design.md lint DESIGN.md` |
| `.agents/rules/*.md` | Regras Modulares | `glob`, `model_decision`, `always_on` ou `manual` via frontmatter YAML | Invariantes e restrições ("Sempre / Nunca") por linguagem, pasta ou domínio | Leitura plana; máx. 24 KB/ficheiro; frontmatter em `snake_case` |
| `.agents/skills/<nome>/SKILL.md` | Agent Skill (Padrão Aberto) | Revelação progressiva: metadados sempre visíveis; corpo sob demanda ou `/` | Procedimentos repetíveis multi-passo com `scripts/`, `references/` e `examples/` | Teto de leitura: 800 linhas ou 45 KiB |
| `.agents/agents/<nome>.md` | Custom Subagent | Invocado via `invoke_subagent` ou painel `/agents` | Papéis especializados com restrição de ferramentas (`tools`) e modelo próprio | Leitura até 1 nível (`<nome>.md` ou `<nome>/agent.md`) |
| `.agents/hooks.json` | Lifecycle Hooks | Interceção determinística (`PreToolUse`, `PostToolUse`, etc.) | Portões de segurança, formatação automática, linting e redação de segredos | *Safety gates* devem sair `0` com `deny` (modo *fail-closed*) |
| `.agents/mcp_config.json` | Conectores MCP do Projeto | Sob demanda (`call_mcp_tool`) | Servidores MCP específicos do projeto (sem chaves de API) | Guardar chaves de API apenas no global `~/.gemini/config/mcp_config.json` ou env vars |
| `tasks.md` | Registo Único de Estado | Lido e atualizado por agentes durante sprints | Fonte única de verdade para fatias de MVP e consenso multi-agente | Estados explícitos: `[PENDING]`, `[IN_PROGRESS]`, `[BLOCKED]`, `[VERIFIED]` |
| `docs/adr/` e `docs/context/` | Conhecimento Profundo | Carregado sob demanda via ponteiros no `AGENTS.md` | Registos de Decisão Arquitetural (ADRs), *gotchas* e mapas de domínio | Auditar caminhos citados em CI para impedir *context rot* |

**Fronteira operacional:**
- Define um invariante ("nunca / sempre") -> **Rule** (`.agents/rules/`).
- Descreve um procedimento repetível multi-passo ("como executar X") -> **Skill** (`.agents/skills/`).
- Exige isolamento de contexto, restrição de ferramentas ou revisão independente -> **Subagent** (`.agents/agents/`).

---

## 2. Engenharia de Contexto, Regras, MVP e Governança de MCP

O Antigravity descobre regras de forma cumulativa com um orçamento combinado de **20.000 tokens** (máximo de **24 KB por ficheiro**).

### Governança de MCP
Instale apenas os servidores efetivamente utilizados (3 a 5 por projeto) e reduza a superfície exposta com `enabledTools` ou `disabledTools`:
- **Google Stitch MCP** (`https://stitch.googleapis.com/mcp`): exploração visual rápida e extração de `DESIGN.md`.
- **Figma MCP**: bibliotecas, variáveis e *Code Connect* em equipa.
- **Chrome DevTools MCP / `/browser`**: depuração de DOM, consola, rede e desempenho.
- **Context7 MCP**: documentação exata da versão de cada dependência no *lockfile*.
- **Playwright MCP**: testes E2E repetíveis em CI e cross-browser.

---

## 3. Web Design de Alta Craft: `DESIGN.md` e Protocolo Anti-"AI Slop"

Desacople o pensamento criativo da implementação de código, cristalizando a identidade visual no ficheiro `DESIGN.md` na raiz do repositório.

### As 8 Secções Canónicas do `DESIGN.md` (`@google/design.md` v0.4.0)
As secções presentes devem manter esta ordem exata (sem repetir cabeçalhos):
1. `Overview` (alias: `Brand & Style`) — Atmosfera, densidade visual e personalidade.
2. `Colors` — Papéis semânticos em `oklch()` (`primary`, `surface`, `on-surface`, `hairline`, `error`), nunca nomes genéricos.
3. `Typography` — Famílias tipográficas, escala modular por papel, peso, entrelinha e tracking.
4. `Layout` (alias: `Layout & Spacing`) — Grelha, escala de espaçamento (base 8 px) e gutters.
5. `Elevation & Depth` (alias: `Elevation`) — Separação de planos (degraus de tom, linhas hairline, sombras).
6. `Shapes` — Raios de canto e geometria de contentores.
7. `Components` — Anatomia de botões, campos, cartões e navegação com estados (`hover`, `focus`, `disabled`).
8. `Do's and Don'ts` — Proibições explícitas anti-slop e regras de acessibilidade.

Comandos de validação:
```bash
npx @google/design.md lint DESIGN.md
npx @google/design.md diff DESIGN.md DESIGN-v2.md
npx @google/design.md export --format json-tailwind DESIGN.md
```

### Protocolo Anti-"AI Slop" (Cinco Alavancas)
- **Tipografia:** Proibir Inter, Roboto, Arial ou fontes de sistema genéricas. Usar par intencional (*display* expressiva + corpo legível) com saltos claros de escala e peso.
- **Cor e Tema:** Proibir gradientes roxos/índigo sobre branco. Usar tokens semânticos em `oklch()` com base neutra coesa e um único acento cirúrgico.
- **Composição Espacial:** Proibir hero centrado genérico + 3 cartões de ícones simétricos. Usar assimetria controlada, ritmos de espaçamento contrastantes e 1 CTA principal.
- **Atmosfera e Planos:** Proibir fundo branco plano com sombras `0.1` em todos os cartões. Preferir degraus de tom e separadores `hairline`.
- **Movimento:** Proibir *fade-in-up* genérico em tudo. Criar no máximo um momento coreografado, sem iniciar texto LCP em `opacity: 0`, respeitando `prefers-reduced-motion`.

### Portões de Qualidade Web (Core Web Vitals 2026 & WCAG 2.2 AA)
- **Core Web Vitals (p75):** `LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`.
- **WCAG 2.2 AA:** Contraste texto normal `>= 4.5:1`, texto grande/UI `>= 3:1`, alvo interativo `>= 24x24 CSS px` (2.5.8), zoom 200% sem perda.
- **Validação ao vivo obrigatória no `/browser`:** Foco não obscurecido por cabeçalhos/banners (2.4.11), alternativa a arrastar (2.5.7), entrada redundante (3.3.7) e autenticação acessível sem bloquear colagem (3.3.8).

---

## 4. Arquitetura Multi-Agente no Antigravity

Comece sempre numa conversa única (*Single Thread*) com `/grill-me` e `/plan`. Escale apenas conforme a geometria do problema:
- **Profundidade (1 problema difícil / bug complexo):** `/boost`
- **Largura (peças independentes em paralelo):** `/swarm` (2 a 3 workers + `@verifier` num modelo distinto)
- **Longo horizonte (migrações / múltiplos marcos):** `/teamwork`
- **Repetitivo em massa (auditoria em dezenas de ficheiros):** `/run-workflow`

### Esquadrão Multi-Agente (Privilégio Mínimo em `.agents/agents/`)
Nenhum agente de auditoria deve ter permissão de escrita no código-fonte:

| Subagente | Papel Principal | Permissão de Escrita |
| :--- | :--- | :--- |
| `design-director.md` | Guardião do `DESIGN.md`, direção anti-slop e Stitch/Figma | Apenas `DESIGN.md` e docs visuais |
| `frontend-craft.md` | Implementação de UI responsiva, semântica HTML, CSS e interações | Sim (código de UI em worktree) |
| `architecture-guardian.md` | Revisão de fronteiras de módulos, contratos de API, bundle e segurança | Não (somente leitura) |
| `a11y-perf-auditor.md` | Auditoria ao vivo de WCAG 2.2 AA, teclado, viewports e Core Web Vitals | Não (somente leitura + `/browser`) |
| `adversarial-verifier.md` | Verificador hostil (modelo distinto) que testa casos-limite e diffs de teste | Não (somente leitura + execução de testes) |

---

## 5. Playbook de Refatoração Segura em 5 Passos

1. **Congelar Linha de Base Funcional e Visual:** Criar testes de caracterização (se em falta) e gravar *screenshots* de referência dos fluxos e viewports críticos via `/browser` (desktop 1440x900 e mobile 390x844).
2. **Entrevista de Compatibilidade (`/plan /grill-me`):** Alinhar contratos públicos invioláveis, estratégia de migração e critérios de reversão antes de aprovar o plano.
3. **Execução Isolada:** Trabalhar sempre em *Git worktree* novo. Aplicar `/boost` em lógica cirúrgica, `/swarm` em módulos paralelos e `/teamwork` em migrações multi-marco.
4. **Prova Comparativa Antes/Depois:** Exigir deltas de lint, testes verdes e comparação visual *before/after* no `/browser` (zero erros de consola, zero overflow horizontal).
5. **Promover Lições para Automação:** Converter erros recorrentes em regras de linter, testes estruturais ou hooks determinísticos (não apenas prosa).

---

## 6. Templates de Referência para Bootstrap

### Invariantes Globais para `AGENTS.md`
- **NUNCA** invente cores, fontes, raios ou espaçamentos fora de `DESIGN.md`.
- **NUNCA** altere ou enfraqueça asserções de teste para forçar uma suíte a passar; corrija a causa raiz.
- **NUNCA** faça commit de segredos, chaves de API ou ficheiros `.env`.
- **SEMPRE** trabalhe por fatias verticais de MVP: 1 objetivo verificável por ciclo, sem abstrações especulativas.
- **SEMPRE** pare após 3–5 tentativas falhadas no mesmo erro e reporte o diagnóstico raiz.
- **SEMPRE** valide UI alterada ao vivo com `/browser` (desktop e mobile, zero erros de consola, zero overflow horizontal) antes de marcar `[VERIFIED]`.

### Frontmatter de Regra Modular (`.agents/rules/web-craft-and-a11y.md`)
```yaml
---
trigger: glob
globs: "*.html, *.css, *.scss, *.jsx, *.tsx, *.vue, *.svelte, *.astro"
description: "Invariantes de Web Design anti-AI slop, fidelidade a DESIGN.md, acessibilidade WCAG 2.2 AA e Core Web Vitals para ficheiros de interface."
---
```