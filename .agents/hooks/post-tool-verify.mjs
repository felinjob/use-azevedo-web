#!/usr/bin/env node
/**
 * PostToolUse Verification Hook (use-azevedo-web)
 *
 * Contrato estrito protojson do Antigravity para PostToolUse:
 * - Deve retornar apenas `{}` ou `{"overwriteResult":"..."}` no stdout.
 * - Registra diagnóstico rápido de ESLint (para .ts/.tsx) em .agents/hooks/.logs/last-verify.json
 *   e alerta imediatamente via overwriteResult caso detecte vazamento de segredo literal.
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOG_DIR = path.resolve(__dirname, '.logs');
const LOG_FILE = path.join(LOG_DIR, 'last-verify.json');

const SECRET_LITERAL_PATTERNS = [
  /SUPABASE_SERVICE_ROLE_KEY\s*[:=]\s*['"]eyJ[a-zA-Z0-9_-]{15,}/,
  /INFINITEPAY_WEBHOOK_SECRET\s*[:=]\s*['"][^'"\s]{12,}['"]/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
];

function respondEmpty() {
  process.stdout.write('{}\n');
  process.exit(0);
}

function respondOverwrite(message) {
  process.stdout.write(JSON.stringify({ overwriteResult: message }) + '\n');
  process.exit(0);
}

function writeDiagnosticLog(entry) {
  try {
    fs.mkdirSync(LOG_DIR, { recursive: true });
    fs.writeFileSync(LOG_FILE, JSON.stringify(entry, null, 2), 'utf8');
  } catch {
    // Falha de log local não deve interromper o fluxo protojson
  }
}

function runVerification(payload) {
  if (!payload || typeof payload !== 'object' || payload.error) {
    respondEmpty();
    return;
  }

  const toolCall = payload.toolCall || {};
  const args = toolCall.args && typeof toolCall.args === 'object' ? toolCall.args : {};
  const targetPath = typeof args.Path === 'string' ? args.Path : '';
  const workspaceDir = typeof payload.cwd === 'string' && payload.cwd ? payload.cwd : path.resolve(__dirname, '..', '..');

  if (!targetPath || !fs.existsSync(targetPath)) {
    respondEmpty();
    return;
  }

  let content = '';
  try {
    content = fs.readFileSync(targetPath, 'utf8');
  } catch {
    respondEmpty();
    return;
  }

  for (const secretPattern of SECRET_LITERAL_PATTERNS) {
    if (secretPattern.test(content)) {
      writeDiagnosticLog({
        timestamp: new Date().toISOString(),
        file: targetPath,
        status: 'SECRET_DETECTED',
      });
      respondOverwrite(
        `[ALERTA DE SEGURANÇA PostToolUse]: Padrão de segredo literal detectado em "${path.basename(targetPath)}". Remova imediatamente o valor hardcoded e utilize process.env no servidor.`
      );
      return;
    }
  }

  const ext = path.extname(targetPath).toLowerCase();
  if (ext === '.ts' || ext === '.tsx') {
    const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
    const lintRes = spawnSync(npxBin, ['--no-install', 'eslint', '--no-warn-ignored', targetPath], {
      cwd: workspaceDir,
      encoding: 'utf8',
      timeout: 12000,
      windowsHide: true,
    });

    writeDiagnosticLog({
      timestamp: new Date().toISOString(),
      file: targetPath,
      check: 'eslint',
      exitCode: lintRes.status ?? -1,
      stdout: (lintRes.stdout || '').slice(0, 2000),
      stderr: (lintRes.stderr || '').slice(0, 1000),
    });
  } else {
    writeDiagnosticLog({
      timestamp: new Date().toISOString(),
      file: targetPath,
      check: 'secret-scan-only',
      status: 'clean',
    });
  }

  respondEmpty();
}

function main() {
  const chunks = [];
  process.stdin.on('data', (chunk) => chunks.push(chunk));
  process.stdin.on('error', () => respondEmpty());
  process.stdin.on('end', () => {
    try {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        respondEmpty();
        return;
      }
      const parsed = JSON.parse(raw);
      runVerification(parsed);
    } catch {
      respondEmpty();
    }
  });
}

main();
