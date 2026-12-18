#!/usr/bin/env node
/**
 * Script de Blindagem Arquitetural Contínua (S4.2 — use-azevedo-web)
 *
 * Valida automaticamente:
 * 1. Presença dos contratos raiz (AGENTS.md, DESIGN.md, tasks.md) e ponteiros citados em AGENTS.md.
 * 2. Integridade do .agents/hooks.json (JSON válido, portões ativos e scripts existentes).
 * 3. Orçamento de linhas (<= 200 linhas) em todos os componentes .tsx novos/refatorados
 *    (com teto congelado apenas para componentes legados pré-existentes não fatiados).
 * 4. Varredura estática de zero segredos hardcoded e ausência de .env rastreado no git.
 */

import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')

const MAX_TSX_LINES = 200

const REQUIRED_ROOT_CONTRACTS = [
  'AGENTS.md',
  'DESIGN.md',
  'tasks.md',
  'prisma/schema.prisma',
  'docs/context/manual_web_agentico.md',
  '.agents/hooks.json',
  '.agents/rules/web-craft-and-a11y.md',
  '.agents/rules/architecture-and-security.md',
  '.agents/skills/safe-refactor/SKILL.md',
  '.agents/skills/sprint-verify-web/SKILL.md',
  '.agents/agents/design-director.md',
  '.agents/agents/frontend-craft.md',
  '.agents/agents/architecture-guardian.md',
  '.agents/agents/a11y-perf-auditor.md',
  '.agents/agents/adversarial-verifier.md',
]

// Componentes legados anteriores à refatoração com teto congelado (não podem crescer)
const FROZEN_LEGACY_TSX_CEILINGS = {
  'src/app/page.tsx': 404,
  'src/app/pedido/[orderNumber]/page.tsx': 234,
  'src/app/rastreio/page.tsx': 226,
  'src/components/admin/ImageUploader.tsx': 245,
  'src/components/admin/PersonalizacaoClient.tsx': 347,
  'src/components/cart/CartDrawer.tsx': 214,
  'src/components/layout/MobileNavDrawer.tsx': 238,
  'src/components/layout/SearchModal.tsx': 222,
  'src/components/products/FitFinderModal.tsx': 426,
}

const SECRET_SCAN_DIRS = ['src', 'scripts', 'tests', 'prisma', '.agents']
const SECRET_SCAN_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.css', '.prisma'])
const SECRET_SCAN_SKIP_FILES = new Set([
  'scripts/verify-architecture.mjs',
  '.agents/hooks/pre-tool-safety.mjs',
  '.agents/hooks/post-tool-verify.mjs',
])

const HARDCODED_SECRET_PATTERNS = [
  {
    name: 'PEM private key literal',
    regex: /-----BEGIN\s+(?:RSA\s+|EC\s+|OPENSSH\s+)?PRIVATE\s+KEY-----/,
  },
  {
    name: 'Hardcoded SUPABASE_SERVICE_ROLE_KEY JWT',
    regex: /SUPABASE_SERVICE_ROLE_KEY\s*[:=]\s*['"]eyJ[a-zA-Z0-9_-]{15,}/,
  },
  {
    name: 'Hardcoded INFINITEPAY_WEBHOOK_SECRET literal',
    regex: /INFINITEPAY_WEBHOOK_SECRET\s*[:=]\s*['"][^'"\s]{12,}['"]/,
  },
  {
    name: 'Hardcoded PostgreSQL connection string with credentials',
    regex: /postgres(?:ql)?:\/\/[^:\s'"]+:(?!\[|YOUR_|<)[^@\s'"]+@[^/\s'"]+/i,
  },
  {
    name: 'Hardcoded Stripe/GitHub/Google API key',
    regex: /\b(?:sk_live_[a-zA-Z0-9]{16,}|ghp_[a-zA-Z0-9]{30,}|AIzaSy[a-zA-Z0-9_-]{30,})\b/,
  },
]

const CLIENT_FORBIDDEN_ENV_REGEX = /\b(?:SUPABASE_SERVICE_ROLE_KEY|INFINITEPAY_WEBHOOK_SECRET)\b/

const failures = []
const notes = []

function toRelPosix(absPath) {
  return path.relative(ROOT, absPath).replace(/\\/g, '/')
}

function walkFiles(dirAbs, out = []) {
  if (!fs.existsSync(dirAbs)) return out
  for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === '.git' || entry.name === '.logs') {
      continue
    }
    const full = path.join(dirAbs, entry.name)
    if (entry.isDirectory()) {
      walkFiles(full, out)
    } else {
      out.push(full)
    }
  }
  return out
}

function checkRootContracts() {
  let verifiedCount = 0
  for (const relPath of REQUIRED_ROOT_CONTRACTS) {
    const absPath = path.join(ROOT, relPath)
    if (!fs.existsSync(absPath)) {
      failures.push(`[CONTRACT] Arquivo obrigatório ausente: ${relPath}`)
      continue
    }
    const stat = fs.statSync(absPath)
    if (stat.size === 0) {
      failures.push(`[CONTRACT] Arquivo obrigatório vazio: ${relPath}`)
      continue
    }
    verifiedCount += 1
  }
  notes.push(`Contratos raiz e ponteiros AGENTS.md: ${verifiedCount}/${REQUIRED_ROOT_CONTRACTS.length} presentes`)
}

function checkHooksJson() {
  const hooksJsonPath = path.join(ROOT, '.agents/hooks.json')
  if (!fs.existsSync(hooksJsonPath)) return

  let parsed
  try {
    parsed = JSON.parse(fs.readFileSync(hooksJsonPath, 'utf8'))
  } catch (err) {
    failures.push(`[HOOKS] .agents/hooks.json inválido: ${err.message}`)
    return
  }

  const requiredGates = [
    { key: 'security-and-env-gate', phase: 'PreToolUse' },
    { key: 'post-edit-verifier', phase: 'PostToolUse' },
  ]

  let checkedScripts = 0
  for (const gate of requiredGates) {
    const cfg = parsed[gate.key]
    if (!cfg || cfg.enabled !== true) {
      failures.push(`[HOOKS] Portão "${gate.key}" ausente ou desabilitado em .agents/hooks.json`)
      continue
    }
    const rules = Array.isArray(cfg[gate.phase]) ? cfg[gate.phase] : []
    if (rules.length === 0) {
      failures.push(`[HOOKS] Portão "${gate.key}" sem entradas em ${gate.phase}`)
      continue
    }
    for (const rule of rules) {
      const hooks = Array.isArray(rule.hooks) ? rule.hooks : []
      for (const hook of hooks) {
        const match = typeof hook.command === 'string' ? hook.command.match(/node\s+([^\s]+)/) : null
        if (!match) {
          failures.push(`[HOOKS] Comando inválido em ${gate.key}.${gate.phase}: ${String(hook.command)}`)
          continue
        }
        const scriptRel = match[1].replace(/^\.\//, '')
        const scriptAbs = path.join(ROOT, '.agents', scriptRel)
        if (!fs.existsSync(scriptAbs)) {
          failures.push(`[HOOKS] Script referenciado em .agents/hooks.json não encontrado: .agents/${scriptRel}`)
        } else {
          checkedScripts += 1
        }
      }
    }
  }
  notes.push(`Hooks (.agents/hooks.json): válido, ${checkedScripts} script(s) ativos verificados`)
}

function checkTsxLineBudget() {
  const srcFiles = walkFiles(path.join(ROOT, 'src')).filter((f) => f.endsWith('.tsx'))
  let modernCount = 0
  let maxModernLines = 0
  let maxModernFile = ''

  for (const absPath of srcFiles) {
    const rel = toRelPosix(absPath)
    const content = fs.readFileSync(absPath, 'utf8')
    const lineCount = content.split(/\r?\n/).length

    if (Object.prototype.hasOwnProperty.call(FROZEN_LEGACY_TSX_CEILINGS, rel)) {
      const ceiling = FROZEN_LEGACY_TSX_CEILINGS[rel]
      if (lineCount > ceiling) {
        failures.push(
          `[LINE-BUDGET] Componente legado "${rel}" cresceu acima do teto congelado (${lineCount} > ${ceiling} linhas). Fatie para <= ${MAX_TSX_LINES} linhas.`
        )
      }
      continue
    }

    modernCount += 1
    if (lineCount > maxModernLines) {
      maxModernLines = lineCount
      maxModernFile = rel
    }
    if (lineCount > MAX_TSX_LINES) {
      failures.push(
        `[LINE-BUDGET] Componente "${rel}" excede o limite de ${MAX_TSX_LINES} linhas (${lineCount} linhas).`
      )
    }
  }

  notes.push(
    `Orçamento .tsx (<= ${MAX_TSX_LINES}L): ${modernCount} novos/refatorados OK (máx ${maxModernLines}L em ${maxModernFile || 'N/A'}), ${Object.keys(FROZEN_LEGACY_TSX_CEILINGS).length} legados dentro do teto`
  )
}

function checkSecrets() {
  let scannedFiles = 0

  for (const dir of SECRET_SCAN_DIRS) {
    const files = walkFiles(path.join(ROOT, dir))
    for (const absPath of files) {
      const rel = toRelPosix(absPath)
      if (SECRET_SCAN_SKIP_FILES.has(rel)) continue
      if (!SECRET_SCAN_EXTENSIONS.has(path.extname(absPath).toLowerCase())) continue

      scannedFiles += 1
      const content = fs.readFileSync(absPath, 'utf8')

      for (const pattern of HARDCODED_SECRET_PATTERNS) {
        if (pattern.regex.test(content)) {
          failures.push(`[SECRET] ${pattern.name} detectado em ${rel}`)
        }
      }

      if (rel.startsWith('src/') && /^\s*['"]use client['"]/m.test(content)) {
        if (CLIENT_FORBIDDEN_ENV_REGEX.test(content)) {
          failures.push(`[SECRET] Referência a segredo server-only em Client Component: ${rel}`)
        }
      }
    }
  }

  const gitEnvCheck = spawnSync('git', ['ls-files', '.env', '.env.local', '.env.production'], {
    cwd: ROOT,
    encoding: 'utf8',
    windowsHide: true,
  })
  if (gitEnvCheck.status === 0 && gitEnvCheck.stdout.trim().length > 0) {
    failures.push(`[SECRET] Arquivo .env sensível rastreado no git: ${gitEnvCheck.stdout.trim()}`)
  }

  notes.push(`Varredura de segredos: ${scannedFiles} arquivo(s) auditados, 0 segredos hardcoded`)
}

function main() {
  checkRootContracts()
  checkHooksJson()
  checkTsxLineBudget()
  checkSecrets()

  console.log('=== verify:arch — Blindagem Arquitetural Use Azevedo ===')
  for (const note of notes) {
    console.log(`  [OK] ${note}`)
  }

  if (failures.length > 0) {
    console.error(`\n[FAIL] ${failures.length} violação(ões) encontrada(s):`)
    for (const failure of failures) {
      console.error(`  - ${failure}`)
    }
    process.exit(1)
  }

  console.log('\n[PASS] Todos os invariantes arquiteturais e de segurança validados com sucesso.')
  process.exit(0)
}

main()
